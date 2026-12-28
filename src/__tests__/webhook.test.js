const crypto = require('crypto');
const mongoose = require('mongoose');

jest.mock('../config/razorpay', () => {
  const crypto = require('crypto');
  let seq = 0;
  const orders = new Map();
  const payments = new Map();

  const createRazorpayOrder = async (amount, currency = 'INR', receipt = '') => {
    const id = `order_mock_${++seq}${crypto.randomBytes(4).toString('hex')}`;
    const order = { id, amount: Math.round(amount * 100), currency, receipt, notes: {} };
    orders.set(id, order);
    return order;
  };

  const fetchRazorpayPayment = async (paymentId) => payments.get(paymentId) || null;

  const registerPayment = (paymentId, orderId, amountPaise) => {
    payments.set(paymentId, {
      id: paymentId,
      order_id: orderId,
      amount: amountPaise,
      currency: 'INR',
      status: 'captured',
      method: 'upi',
      notes: {},
    });
  };

  const actual = jest.requireActual('../config/razorpay');
  return {
    getRazorpay: () => ({
      orders: { create: jest.fn(createRazorpayOrder) },
      payments: { fetch: jest.fn(fetchRazorpayPayment) },
    }),
    createRazorpayOrder,
    fetchRazorpayPayment,
    registerPayment,
    verifyPaymentSignature: actual.verifyPaymentSignature,
    verifyWebhookSignature: actual.verifyWebhookSignature,
  };
});

const app = require('../app');
const Order = require('../models/Order');
const Ledger = require('../models/Ledger');
const {
  startDb,
  stopDb,
  clearDb,
  registerAndLogin,
  createProduct,
  VALID_ADDRESS,
  uuid,
  request,
} = require('./helpers');

jest.setTimeout(90000);

beforeAll(async () => {
  await startDb();
});
beforeEach(async () => {
  await clearDb();
});
afterAll(async () => {
  await stopDb();
});

const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

const signPayload = (body) =>
  crypto.createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');

const sendWebhook = (agent, bodyStr, signature) =>
  agent
    .post('/api/webhooks/razorpay')
    .set('x-razorpay-signature', signature)
    .set('Content-Type', 'application/json')
    .send(bodyStr);

const capturedPayload = (rzOrderId, payId, amountPaise) =>
  JSON.stringify({
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: payId,
          order_id: rzOrderId,
          amount: amountPaise,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        },
      },
    },
  });

describe('Razorpay webhook — bounded retry', () => {
  it('valid payment.captured confirms order and completes ledger', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-ok@example.com' });
    const product = await createProduct({ price: 100, stock: 10 });
    await agent.post('/api/cart').send({ productId: product._id.toString(), quantity: 2 });

    const checkoutRes = await agent
      .post('/api/orders')
      .set('Idempotency-Key', uuid())
      .send({ shippingAddress: VALID_ADDRESS });
    expect(checkoutRes.status).toBe(201);
    const orderId = checkoutRes.body._id;

    const paymentRes = await agent.post('/api/payments/create/' + orderId).send({});
    expect(paymentRes.status).toBe(200);
    const razorpayOrderId = paymentRes.body.razorpayOrderId;

    const realStartSession = mongoose.startSession.bind(mongoose);

    const bodyStr = capturedPayload(razorpayOrderId, 'pay_test_123', paymentRes.body.amount);
    const signature = signPayload(bodyStr);

    const res = await sendWebhook(agent, bodyStr, signature);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('received');

    await new Promise((resolve) => setTimeout(resolve, 500));

    const order = await Order.findById(orderId);
    expect(order).toBeTruthy();
    expect(order.status).toBe('confirmed');
    expect(order.payment.razorpayPaymentId).toBe('pay_test_123');

    const entry = await Ledger.findOne({ razorpayOrderId });
    expect(entry).toBeTruthy();
    expect(entry.status).toBe('completed');
  });

  it('invalid signature returns 400 and takes no action', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-bad-sig@example.com' });
    const product = await createProduct({ price: 100, stock: 10 });
    await agent.post('/api/cart').send({ productId: product._id.toString(), quantity: 1 });

    const checkoutRes = await agent
      .post('/api/orders')
      .set('Idempotency-Key', uuid())
      .send({ shippingAddress: VALID_ADDRESS });
    expect(checkoutRes.status).toBe(201);
    const orderId = checkoutRes.body._id;

    const paymentRes = await agent.post('/api/payments/create/' + orderId).send({});
    expect(paymentRes.status).toBe(200);
    const razorpayOrderId = paymentRes.body.razorpayOrderId;

    const realStartSession = mongoose.startSession.bind(mongoose);

    const bodyStr = capturedPayload(razorpayOrderId, 'pay_bad', paymentRes.body.amount);
    const res = await sendWebhook(agent, bodyStr, 'f'.repeat(64));
    expect(res.status).toBe(400);

    await new Promise((resolve) => setTimeout(resolve, 300));
    const order = await Order.findById(orderId);
    expect(order.status).toBe('pending');
  });

  it('missing signature returns 400', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-no-sig@example.com' });
    const res = await agent.post('/api/webhooks/razorpay').send('{}');
    expect(res.status).toBe(400);
  });

  it('duplicate payment.captured is idempotent — no duplicate order', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-dup@example.com' });
    const product = await createProduct({ price: 100, stock: 10 });
    await agent.post('/api/cart').send({ productId: product._id.toString(), quantity: 1 });

    const checkoutRes = await agent
      .post('/api/orders')
      .set('Idempotency-Key', uuid())
      .send({ shippingAddress: VALID_ADDRESS });
    expect(checkoutRes.status).toBe(201);
    const orderId = checkoutRes.body._id;

    const paymentRes = await agent.post('/api/payments/create/' + orderId).send({});
    expect(paymentRes.status).toBe(200);
    const razorpayOrderId = paymentRes.body.razorpayOrderId;

    const realStartSession = mongoose.startSession.bind(mongoose);

    const bodyStr = capturedPayload(razorpayOrderId, 'pay_dup', paymentRes.body.amount);
    const signature = signPayload(bodyStr);

    const r1 = await sendWebhook(agent, bodyStr, signature);
    expect(r1.status).toBe(200);

    const r2 = await sendWebhook(agent, bodyStr, signature);
    expect(r2.status).toBe(200);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const count = await Order.countDocuments({ _id: orderId });
    expect(count).toBe(1);

    const order = await Order.findById(orderId);
    expect(order.status).toBe('confirmed');
    expect(order.payment.razorpayPaymentId).toBe('pay_dup');
  });

  it('transient DB failure retries and eventually succeeds', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-retry@example.com' });
    const product = await createProduct({ price: 100, stock: 10 });
    await agent.post('/api/cart').send({ productId: product._id.toString(), quantity: 1 });

    const checkoutRes = await agent
      .post('/api/orders')
      .set('Idempotency-Key', uuid())
      .send({ shippingAddress: VALID_ADDRESS });
    expect(checkoutRes.status).toBe(201);
    const orderId = checkoutRes.body._id;

    const paymentRes = await agent.post('/api/payments/create/' + orderId).send({});
    expect(paymentRes.status).toBe(200);
    const razorpayOrderId = paymentRes.body.razorpayOrderId;

    const realStartSession = mongoose.startSession.bind(mongoose);

    const sessionStartSpy = jest
      .spyOn(mongoose, 'startSession')
      .mockImplementationOnce(() => {
        throw new Error('MongoServerSelectionError: connection timed out');
      })
      .mockImplementationOnce(() => {
        throw new Error('MongoTimeoutError: lock timeout');
      })
      .mockImplementation(() => {
        return realStartSession();
      });

    const bodyStr = capturedPayload(razorpayOrderId, 'pay_retry', paymentRes.body.amount);
    const signature = signPayload(bodyStr);

    const res = await sendWebhook(agent, bodyStr, signature);
    expect(res.status).toBe(200);

    await new Promise((resolve) => setTimeout(resolve, 4500));

    sessionStartSpy.mockRestore();

    const order = await Order.findById(orderId);
    expect(order).toBeTruthy();
    expect(order.status).toBe('confirmed');

    const entry = await Ledger.findOne({ razorpayOrderId });
    expect(entry).toBeTruthy();
    expect(entry.status).toBe('completed');
  });

  it('permanent failure does not loop infinitely', async () => {
    const agent = await registerAndLogin(app, { email: 'webhook-permanent@example.com' });
    const product = await createProduct({ price: 100, stock: 10 });
    await agent.post('/api/cart').send({ productId: product._id.toString(), quantity: 1 });

    const checkoutRes = await agent
      .post('/api/orders')
      .set('Idempotency-Key', uuid())
      .send({ shippingAddress: VALID_ADDRESS });
    expect(checkoutRes.status).toBe(201);
    const orderId = checkoutRes.body._id;

    const paymentRes = await agent.post('/api/payments/create/' + orderId).send({});
    expect(paymentRes.status).toBe(200);
    const razorpayOrderId = paymentRes.body.razorpayOrderId;

    const realStartSession = mongoose.startSession.bind(mongoose);

    jest.spyOn(Order, 'findOneAndUpdate').mockRejectedValue(new Error('CastError: Invalid ObjectId'));

    const bodyStr = capturedPayload(razorpayOrderId, 'pay_permanent', paymentRes.body.amount);
    const signature = signPayload(bodyStr);

    const res = await sendWebhook(agent, bodyStr, signature);
    expect(res.status).toBe(200);

    await new Promise((resolve) => setTimeout(resolve, 500));

    Order.findOneAndUpdate.mockRestore();

    const order = await Order.findById(orderId);
    expect(order.status).toBe('pending');
  });
});


