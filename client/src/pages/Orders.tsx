import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { Package, ChevronRight, Clock, CheckCircle2, XCircle, Truck, RefreshCw } from 'lucide-react'
import type { Order } from '@/types'
import { formatPrice, formatDate } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-violet-100 text-violet-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  received: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-700',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  received: 'Received',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export default function Orders() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    fetchOrders()
  }, [user])

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders')
      setOrders(res.data.orders || [])
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const cancelOrder = async (orderId: string) => {
    setCancelling(orderId)
    try {
      await api.put(`/orders/${orderId}/cancel`)
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: 'cancelled' } : o)))
      toast({ type: 'success', title: 'Order cancelled' })
    } catch {
      toast({ type: 'error', title: 'Failed', message: 'Could not cancel order' })
    } finally {
      setCancelling(null)
    }
  }

  if (loading) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-charcoal-900 mb-8 tracking-tight">My Orders</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-charcoal-50 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
          <Package className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">No orders yet</h3>
        <p className="text-charcoal-500 text-sm mb-6">When you place an order, it will appear here.</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-charcoal-900 text-white px-6 py-2.5 rounded-xl hover:bg-violet-600 transition-colors text-sm font-medium"
        >
          Start Shopping
        </button>
      </div>
    )
  }

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-charcoal-900 mb-8 tracking-tight">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm hover:shadow-premium transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-charcoal-500">Order ID</p>
                <p className="text-base font-semibold text-charcoal-900 font-mono">#{order._id.slice(-8)}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm text-charcoal-500 mb-4">
              <span>{formatDate(order.createdAt)}</span>
              <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {order.status === 'pending' || order.status === 'confirmed' ? (
                  <button
                    onClick={() => cancelOrder(order._id)}
                    disabled={cancelling === order._id}
                    className="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                  >
                    {cancelling === order._id ? 'Cancelling...' : 'Cancel Order'}
                  </button>
                ) : null}
              </div>
              <Link
                to={`/order-confirmation/${order._id}`}
                className="flex items-center gap-1 text-sm font-medium text-violet-600 hover:text-violet-700"
              >
                View Details <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
