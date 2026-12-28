import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '@/services/api'
import { MapPin, CreditCard, CheckCircle2, Loader2 } from 'lucide-react'
import type { Cart } from '@/types'
import { formatPrice } from '@/lib/utils'

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir',
]

const CITIES_BY_STATE: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Aurangabad', 'Nashik', 'Solapur', 'Kolhapur', 'Amravati', 'Navi Mumbai'],
  'Delhi': ['New Delhi', 'Dwarka', 'Rohini', 'Saket', 'Connaught Place', 'Karol Bagh', 'Lajpat Nagar', 'Pitampura', 'Janakpuri', 'Vasant Kunj'],
  'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Davangere', 'Bellary', 'Gulbarga', 'Shimoga', 'Tumkur'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore', 'Erode', 'Thoothukudi', 'Dindigul'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Navsari'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Bhilwara', 'Alwar', 'Sikar', 'Pali'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad', 'Bareilly', 'Aligarh', 'Moradabad', 'Ghaziabad'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Baharampur', 'Habra', 'Kharagpur'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Batala', 'Pathankot', 'Moga'],
  'Haryana': ['Chandigarh', 'Faridabad', 'Gurugram', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat'],
}

const generateUUID = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2)

export default function Checkout() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  })
  const [selectedPayment, setSelectedPayment] = useState('razorpay')
  const [paymentMode, setPaymentMode] = useState('online')
  const [cart, setCart] = useState<Cart | null>(null)
  const [fetchingCart, setFetchingCart] = useState(true)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [addressCompleted, setAddressCompleted] = useState(false)

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await api.get('/cart')
        setCart(res.data)
      } catch {
        setCart(null)
      } finally {
        setFetchingCart(false)
      }
    }
    fetchCart()
  }, [])

  useEffect(() => {
    const isComplete = formData.fullName && formData.phone && formData.address &&
      formData.city && formData.state && formData.pincode
    setAddressCompleted(!!isComplete)
  }, [formData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const updated = { ...prev, [name]: value }
      if (name === 'state') updated.city = ''
      return updated
    })
  }

  const handlePlaceOrder = async () => {
    if (!addressCompleted) {
      setError('Please complete all address fields before placing order')
      return
    }
    if (!selectedPayment) {
      setError('Please select a payment method')
      return
    }
    setError('')
    setLoading(true)

    const formattedPhone = formData.phone.replace(/[\s+()-]/g, '')
    const shippingAddress = {
      address: formData.address,
      city: formData.city,
      state: formData.state,
      zipCode: formData.pincode,
      country: formData.country,
      phone: formattedPhone,
    }

    try {
      if (selectedPayment === 'cod') {
        const idempotencyKey = generateUUID()
        const orderRes = await api.post('/orders', {
          shippingAddress,
          paymentMethod: 'cod',
        }, {
          headers: { 'Idempotency-Key': idempotencyKey },
        })
        const order = orderRes.data
        if (order._id) {
          setOrderId(order._id)
          handleOrderSuccess(order._id)
        } else {
          setError('Order creation failed. Please try again.')
          setLoading(false)
        }
      } else if (selectedPayment === 'razorpay') {
        await handleRazorpayPayment(shippingAddress)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process order. Please try again.')
      setLoading(false)
    }
  }

  const handleRazorpayPayment = async (shippingAddress: any) => {
    try {
      const payRes = await api.post('/payments/create', { shippingAddress })
      const { razorpayOrderId, amount, currency, keyId } = payRes.data

      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'NovaCart',
        description: `Order ${razorpayOrderId.slice(-8)}`,
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              shippingAddress,
            })
            const newOrderId = verifyRes.data.order?._id || verifyRes.data.orderId
            if (newOrderId) {
              setOrderId(newOrderId)
              handleOrderSuccess(newOrderId)
            }
          } catch (verifyErr: any) {
            setError(verifyErr.response?.data?.message || 'Payment verification failed. Please contact support.')
            setLoading(false)
          }
        },
        modal: {
          ondismiss: () => {
            setError('Payment cancelled. No order was placed. You can try again.')
            setLoading(false)
          },
        },
        prefill: {
          name: formData.fullName,
          email: '',
          contact: formData.phone,
        },
        theme: { color: '#9333ea' },
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.open()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to initiate payment. Please try again.')
      setLoading(false)
    }
  }

  const handleOrderSuccess = (oid: string) => {
    setSuccess(true)
    setTimeout(() => {
      navigate(`/order-confirmation/${oid}`)
    }, 2000)
  }

  if (fetchingCart) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-charcoal-400" />
        <p className="text-charcoal-500">Loading your cart...</p>
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
          <ShoppingBagIcon className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Your cart is empty</h3>
        <p className="text-charcoal-500 text-sm mb-6">Add some products before checkout.</p>
        <Link to="/products" className="bg-charcoal-900 text-white px-6 py-2.5 rounded-xl hover:bg-violet-600 transition-colors text-sm font-medium">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const subtotal = cart.totalAmount
  const tax = Math.round(subtotal * 0.18)
  const shipping = subtotal >= 500 ? 0 : 40
  const total = subtotal + tax + shipping
  const availableCities = CITIES_BY_STATE[formData.state] || []

  if (success) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-charcoal-900 mb-2">Order Placed Successfully!</h2>
        <p className="text-charcoal-500 text-sm mb-4">Order ID: {orderId}</p>
        <p className="text-charcoal-500 text-sm">Redirecting to order confirmation...</p>
      </div>
    )
  }

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-charcoal-900 mb-8 tracking-tight">Checkout</h1>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
            <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-charcoal-400" /> Shipping Address
            </h2>
            <form className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  placeholder="400001"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Street address, apartment, suite, etc."
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">State *</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">City *</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  disabled={!formData.state}
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all disabled:opacity-50"
                >
                  <option value="">{formData.state ? 'Select City' : 'Select State First'}</option>
                  {availableCities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </form>
          </div>

          {addressCompleted && (
            <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
              <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-charcoal-400" /> Payment Method
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => { setSelectedPayment('razorpay'); setPaymentMode('online'); setError('') }}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    selectedPayment === 'razorpay' ? 'border-violet-600 bg-violet-50' : 'border-charcoal-200 hover:border-charcoal-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-xl">🏦</div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-charcoal-900">Netbanking</p>
                    <p className="text-xs text-charcoal-500">Pay securely via Razorpay</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === 'razorpay' ? 'border-violet-600' : 'border-charcoal-300'}`}>
                    {selectedPayment === 'razorpay' && <div className="w-2.5 h-2.5 rounded-full bg-violet-600" />}
                  </div>
                </button>
                <button
                  onClick={() => { setSelectedPayment('cod'); setPaymentMode('cod'); setError('') }}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    selectedPayment === 'cod' ? 'border-violet-600 bg-violet-50' : 'border-charcoal-200 hover:border-charcoal-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-xl">💵</div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-charcoal-900">Cash on Delivery</p>
                    <p className="text-xs text-charcoal-500">Pay when you receive your order</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === 'cod' ? 'border-violet-600' : 'border-charcoal-300'}`}>
                    {selectedPayment === 'cod' && <div className="w-2.5 h-2.5 rounded-full bg-violet-600" />}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-charcoal-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {cart.items.map((item) => {
                const product = item.product as any
                const image = product?.images?.[0]
                return (
                <div key={item._id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-charcoal-50 flex-shrink-0">
                    {image ? (
                      <img src={image} alt={product?.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-charcoal-300">📦</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal-900 truncate">{product?.name || 'Product'}</p>
                    <p className="text-xs text-charcoal-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-charcoal-900">{formatPrice(item.price * item.quantity)}</p>
                </div>
              )})}
            </div>
            <div className="space-y-2 text-sm border-t border-charcoal-100 pt-4">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Tax (18% GST)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-charcoal-900 font-bold pt-3 border-t border-charcoal-100">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={loading || !addressCompleted || !selectedPayment}
              className="w-full mt-6 bg-charcoal-900 text-white py-3 rounded-xl font-semibold hover:bg-violet-600 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                </>
              ) : paymentMode === 'online' ? (
                `Pay ${formatPrice(total)}`
              ) : paymentMode === 'cod' ? (
                'Place Order (COD)'
              ) : (
                `Pay ${formatPrice(total)}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShoppingBagIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  )
}
