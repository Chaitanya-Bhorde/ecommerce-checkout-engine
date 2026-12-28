import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '@/services/api'
import { motion } from 'framer-motion'
import { CheckCircle2, Package, MapPin, CreditCard } from 'lucide-react'
import type { Order } from '@/types'
import { formatPrice } from '@/lib/utils'

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    api.get(`/orders/${id}`)
      .then((res) => {
        setOrder(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 bg-charcoal-50 rounded-2xl animate-pulse mb-8" />
        <div className="h-64 bg-charcoal-50 rounded-2xl animate-pulse" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Order not found</h3>
        <p className="text-charcoal-500 text-sm mb-6">The order you're looking for doesn't exist.</p>
        <Link to="/orders" className="text-violet-600 hover:text-violet-700 font-medium">
          View all orders
        </Link>
      </div>
    )
  }

  const subtotal = order.subtotal
  const tax = order.tax
  const shipping = order.shipping
  const total = order.total

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-charcoal-900 mb-2">Order Confirmed!</h1>
        <p className="text-charcoal-500">Thank you for your purchase. Your order has been placed successfully.</p>
        <p className="text-sm text-charcoal-400 mt-2">
          Order ID: <span className="font-mono text-charcoal-600">#{order._id.slice(-8)}</span>
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
          <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-charcoal-400" /> Shipping Address
          </h2>
          <div className="text-sm text-charcoal-600 space-y-1">
            <p>{order.shippingAddress?.address}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}</p>
            <p>{order.shippingAddress?.country}</p>
            <p className="text-charcoal-500">{order.shippingAddress?.phone}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
          <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-charcoal-400" /> Payment
          </h2>
          <div className="text-sm text-charcoal-600 space-y-1">
            <p>Method: <span className="capitalize font-medium text-charcoal-900">{order.payment?.method || 'N/A'}</span></p>
            <p>Status: <span className="font-medium text-charcoal-900 capitalize">{order.payment?.status || 'N/A'}</span></p>
            {order.payment?.razorpayPaymentId && (
              <p className="font-mono text-xs text-charcoal-500">Payment ID: {order.payment.razorpayPaymentId}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm mb-8">
        <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-charcoal-400" /> Order Items
        </h2>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item._id} className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-charcoal-50 flex-shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-charcoal-300">📦</div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-charcoal-900">{item.name}</p>
                <p className="text-xs text-charcoal-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-bold text-charcoal-900">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-charcoal-100 space-y-2 text-sm">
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
          <div className="flex justify-between text-charcoal-900 font-bold pt-2 border-t border-charcoal-100">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/orders"
          className="bg-charcoal-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-violet-600 transition-colors text-center"
        >
          View All Orders
        </Link>
        <Link
          to="/products"
          className="bg-white text-charcoal-700 border border-charcoal-200 px-6 py-3 rounded-xl font-medium hover:bg-charcoal-50 transition-colors text-center"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}
