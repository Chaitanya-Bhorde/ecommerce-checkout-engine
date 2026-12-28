import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, ChevronRight } from 'lucide-react'
import type { CartItem } from '@/types'
import { formatPrice } from '@/lib/utils'

export default function Cart() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!user) return
    fetchCart()
  }, [user])

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart')
      setItems(res.data.items || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, quantity: number, stock: number) => {
    if (quantity < 1 || quantity > stock) return
    setUpdating((prev) => ({ ...prev, [itemId]: true }))
    try {
      await api.put(`/cart/${itemId}`, { quantity })
      setItems((prev) => prev.map((item) => (item._id === itemId ? { ...item, quantity } : item)))
    } catch {
      toast({ type: 'error', title: 'Update failed', message: 'Could not update quantity' })
    } finally {
      setUpdating((prev) => { const { [itemId]: _, ...rest } = prev; return rest })
    }
  }

  const removeItem = async (itemId: string) => {
    setItems((prev) => prev.filter((item) => item._id !== itemId))
    try {
      await api.delete(`/cart/${itemId}`)
      toast({ type: 'success', title: 'Removed', message: 'Item removed from cart' })
    } catch {
      fetchCart()
      toast({ type: 'error', title: 'Failed', message: 'Could not remove item' })
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  if (loading) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-charcoal-900 mb-8 tracking-tight">Shopping Cart</h1>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-charcoal-50 rounded-2xl animate-pulse" />
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="h-64 bg-charcoal-50 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Your cart is empty</h3>
        <p className="text-charcoal-500 text-sm mb-6">Looks like you haven't added anything yet.</p>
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
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-charcoal-900 tracking-tight">Shopping Cart</h1>
        <span className="text-sm text-charcoal-500">{items.length} item{items.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => {
              const product = item.product as any
              const image = product?.images?.[0]
              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-charcoal-100 shadow-sm"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-charcoal-50 flex-shrink-0">
                    {image ? (
                      <img src={image} alt={product?.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-charcoal-300">📦</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-charcoal-900 truncate">{product?.name || 'Product'}</p>
                    <p className="text-sm text-charcoal-500">{formatPrice(item.price)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1, product?.stock || 0)}
                      disabled={updating[item._id] || item.quantity <= 1}
                      className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-50 disabled:opacity-50 transition-colors"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-charcoal-900 font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1, product?.stock || 0)}
                      disabled={updating[item._id] || item.quantity >= (product?.stock || 1)}
                      className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-50 disabled:opacity-50 transition-colors"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item._id)}
                      className="p-2 text-charcoal-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-charcoal-900">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-charcoal-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Shipping</span>
                <span className={subtotal >= 500 ? 'text-green-600 font-medium' : ''}>
                  {subtotal >= 500 ? 'FREE' : formatPrice(40)}
                </span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Tax (18% GST)</span>
                <span>{formatPrice(Math.round(subtotal * 0.18))}</span>
              </div>
              <div className="flex justify-between text-charcoal-900 font-bold pt-3 border-t border-charcoal-100">
                <span>Total</span>
                <span>{formatPrice(subtotal + Math.round(subtotal * 0.18) + (subtotal >= 500 ? 0 : 40))}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-violet-600 text-white py-3 rounded-xl font-semibold hover:bg-violet-700 hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/products')}
              className="w-full mt-3 bg-white text-charcoal-700 border border-charcoal-200 py-3 rounded-xl font-medium hover:bg-charcoal-50 transition-all"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
