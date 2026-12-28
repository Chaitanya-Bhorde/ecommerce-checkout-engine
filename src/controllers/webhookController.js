const mongoose = require('mongoose');
const Order = require('../models/Order');
const Ledger = require('../models/Ledger');
const { verifyWebhookSignature } = require('../config/razorpay');

// ── Bounded retry configuration for background webhook processing ──
// Max 3 attempts: initial + 2 retries.
// Initial delay 1s, exponential backoff: 1s → 2s → 4s between attempts.
// Only transient errors are retried; permanent errors are logged for review.
const WEBHOOK_MAX_ATTEMPTS = 3;
const WEBHOOK_BASE_DELAY_MS = 1000;

const delay = (ms) =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    if (typeof timer.unref === 'function') timer.unref();
  });

const isTransientError = (error) => {
  const message = String(error?.message ?? '').toLowerCase();
  return (
    message.includes('connection') ||
    message.includes('timeout') ||
    message.includes('locktimeout') ||
    message.includes('econnrefused') ||
    message.includes('enotfound') ||
    error?.name === 'MongoServerSelectionError' ||
    error?.name === 'MongoTimeoutError'
  );
};

/**
 * Runs the background webhook business logic with bounded retries.
 * Retries only on transient errors. On exhaustion, logs for manual review.
 * Idempotency is preserved by the database-level guards inside each case branch.
 */
const processWebhookWithRetry = async (event, eventPayload) => {
  let lastError = null;

  for (let attempt = 1; attempt <= WEBHOOK_MAX_ATTEMPTS; attempt++) {
    try {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          switch (event) {
            case 'payment.captured': {
              const payment = eventPayload.payment.entity;
              const razorpayOrderId = payment.order_id;
              const razorpayPaymentId = payment.id;

              const order = await Order.findOneAndUpdate(
                {
                  'payment.razorpayOrderId': razorpayOrderId,
                  status: { $ne: 'confirmed' },
                },
                {
                  $set: {
                    'payment.razorpayPaymentId': razorpayPaymentId,
                    'payment.paidAt': new Date(),
                    status: 'confirmed',
                  },
                  $push: {
                    statusHistory: {
                      status: 'confirmed',
                      changedAt: new Date(),
                      note: 'Payment captured securely via Razorpay Webhook',
                    },
                  },
                },
                { new: true, session }
              );

              if (!order) {
                console.warn(
                  `payment.captured for unknown or already-confirmed order (razorpayOrderId: ${razorpayOrderId}) — skipping`
                );
                return;
              }

              await Ledger.findOneAndUpdate(
                { razorpayOrderId, type: 'payment' },
                {
                  order: order._id,
                  user: order.user,
                  type: 'payment',
                  amount: order.total,
                  currency: 'INR',
                  paymentMethod: 'razorpay',
                  razorpayPaymentId,
                  status: 'completed',
                  description: 'Payment captured via Razorpay webhook',
                },
                { session, upsert: true, new: true, setDefaultsOnInsert: true }
              );

              break;
            }

            case 'payment.failed': {
              const failedPayment = eventPayload.payment.entity;
              const failedOrderId = failedPayment.order_id;

              const failedLedger = await Ledger.findOneAndUpdate(
                { razorpayOrderId: failedOrderId, type: 'payment' },
                {
                  status: 'failed',
                  description: `Payment failed: ${failedPayment.error_description || 'Unknown error'}`,
                }
              );

              if (!failedLedger) {
                console.warn(
                  `payment.failed received for razorpayOrderId ${failedOrderId} with no ledger entry — nothing to reconcile`
                );
              }

              break;
            }

            default:
              break;
          }
        });
      } finally {
        await session.endSession();
      }

      return;
    } catch (error) {
      lastError = error;

      if (attempt === WEBHOOK_MAX_ATTEMPTS) {
        break;
      }

      if (!isTransientError(error)) {
        break;
      }

      const backoffMs = WEBHOOK_BASE_DELAY_MS * Math.pow(2, attempt - 1);
      console.warn(
        `Webhook processing attempt ${attempt}/${WEBHOOK_MAX_ATTEMPTS} failed: ${error.message}. Retrying in ${backoffMs}ms...`
      );
      await delay(backoffMs);
    }
  }

  console.error(
    `CRITICAL: Webhook processing exhausted all ${WEBHOOK_MAX_ATTEMPTS} attempts for event "${event}". Last error: ${lastError?.message ?? String(lastError)}`
  );
};

const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret) {
      console.error('RAZORPAY_WEBHOOK_SECRET is not configured — rejecting webhook');
      return res.status(500).json({ message: 'Webhook not configured' });
    }

    if (!signature) {
      return res.status(400).json({ message: 'Missing webhook signature' });
    }

    // The webhook route is mounted with express.raw(), so req.body is a Buffer.
    // Guard against misconfiguration: if a JSON parser ever ran first, fall back
    // to the stashed rawBody and reject when neither is available.
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : (req.rawBody ? req.rawBody.toString('utf8') : null);
    if (!rawBody) {
      return res.status(400).json({ message: 'Webhook body must be raw JSON' });
    }
    const isValid = verifyWebhookSignature(rawBody, signature, webhookSecret);

    if (!isValid) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const eventPayload = payload.payload;

    // RULE 1: Acknowledge Razorpay IMMEDIATELY — within < 2 seconds
    // Prevents Razorpay from retrying the webhook for 24 hours
    res.status(200).json({ status: 'received' });

    // RULE 2: Process heavy business logic asynchronously in background
    // Uses setImmediate — not setTimeout. Guarantees execution after I/O callbacks.
    // Bounded retry: transient failures are retried; exhausted attempts are logged.
    setImmediate(async () => {
      await processWebhookWithRetry(event, eventPayload);
    });
  } catch (error) {
    console.error('Webhook structural error:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
};

module.exports = { handleRazorpayWebhook };