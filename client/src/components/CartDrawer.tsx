import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { X, Trash2, ChevronRight, RefreshCw } from 'lucide-react'
import type { CartItem } from '@/types'
import { formatPrice } from '@/lib/utils'

const drawerVariants = {
  hidden: { x: '100%', opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: '100%', opacity: 0 },
}

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
}

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!isOpen || !user) return
    fetchCart()
  }, [isOpen, user])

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

  const handleCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  if (!isOpen) return null

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        initial={drawerVariants.hidden}
        animate={drawerVariants.visible}
        exit={drawerVariants.exit}
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-premium border-l border-charcoal-100 flex flex-col"
      >
        <div className="px-6 py-4 flex items-center justify-between border-b border-charcoal-100">
          <h2 className="text-lg font-bold text-charcoal-900">Your Cart</h2>
          <button onClick={onClose} className="text-charcoal-400 hover:text-charcoal-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-32 gap-2">
              <RefreshCw className="w-6 h-6 text-charcoal-400 animate-spin" />
              <p className="text-sm text-charcoal-500">Loading cart...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-charcoal-100 flex items-center justify-center mb-3 text-charcoal-400">
                <ShoppingCartIcon className="w-5 h-5" />
              </div>
              <p className="text-charcoal-900 font-medium">Your cart is empty</p>
              <p className="text-charcoal-500 text-sm mt-1">Looks like you haven't added anything yet.</p>
              <button
                onClick={() => { onClose(); navigate('/products') }}
                className="mt-4 bg-charcoal-900 text-white px-6 py-2 rounded-xl hover:bg-violet-600 transition-colors text-sm font-medium"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const product = item.product as any
                const image = product?.images?.[0]
                return (
                  <motion.div
                    key={item._id}
                    initial={itemVariants.hidden}
                    animate={itemVariants.visible}
                    className="flex items-center gap-4 bg-charcoal-50 rounded-xl p-3 border border-charcoal-100"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-white flex-shrink-0">
                      {image ? (
                        <img src={image} alt={product?.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-charcoal-300">📦</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-charcoal-900 truncate">{product?.name || 'Product'}</p>
                      <p className="text-xs text-charcoal-500">{formatPrice(item.price)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1, product?.stock || 0)}
                        disabled={updating[item._id] || item.quantity <= 1}
                        className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-100 disabled:opacity-50 transition-colors"
                        title="Decrease"
                      >
                        <span className="text-sm font-bold">−</span>
                      </button>
                      <span className="w-6 text-center text-sm font-medium text-charcoal-900">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1, product?.stock || 0)}
                        disabled={updating[item._id] || item.quantity >= (product?.stock || 1)}
                        className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-100 disabled:opacity-50 transition-colors"
                        title="Increase"
                      >
                        <span className="text-sm font-bold">+</span>
                      </button>
                      <button
                        onClick={() => removeItem(item._id)}
                        className="p-2 text-charcoal-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-charcoal-100 bg-charcoal-50">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-charcoal-600">Subtotal</span>
            <span className="text-lg font-bold text-charcoal-900">{formatPrice(subtotal)}</span>
          </div>
          {items.length > 0 && (
            <button
              disabled={loading}
              onClick={handleCheckout}
              className="w-full bg-violet-600 text-white py-3 rounded-xl font-medium hover:bg-violet-700 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ChevronRight className="w-4 h-4" /> Checkout
            </button>
          )}
        </div>
      </motion.div>
    </>
  )
}

function ShoppingCartIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  )
}
