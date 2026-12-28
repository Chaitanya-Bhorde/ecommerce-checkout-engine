import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'

interface WishlistItem {
  product: Product
}

export default function Wishlist() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchWishlist()
  }, [user])

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlist')
      setItems(res.data?.wishlist?.items || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (productId: string) => {
    try {
      await api.delete(`/wishlist/remove/${productId}`)
      setItems((prev) => prev.filter((i) => i.product._id !== productId))
      toast({ type: 'success', title: 'Removed from wishlist' })
    } catch {
      toast({ type: 'error', title: 'Failed', message: 'Could not remove item' })
    }
  }

  const addToCart = async (productId: string) => {
    try {
      await api.post('/cart', { productId, quantity: 1 })
      toast({ type: 'success', title: 'Added to cart' })
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed', message: err.response?.data?.message || 'Could not add to cart' })
    }
  }

  if (loading) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-charcoal-900 mb-8 tracking-tight">Wishlist</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 bg-charcoal-50 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
          <Heart className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Your wishlist is empty</h3>
        <p className="text-charcoal-500 text-sm mb-6">Save items you love for later.</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-charcoal-900 text-white px-6 py-2.5 rounded-xl hover:bg-violet-600 transition-colors text-sm font-medium"
        >
          Browse Products
        </button>
      </div>
    )
  }

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-charcoal-900 tracking-tight">Wishlist</h1>
        <span className="text-sm text-charcoal-500">{items.length} item{items.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((item) => {
          const product = item.product
          const image = product?.images?.[0]
          const inStock = product?.stock && product.stock > 0
          return (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative flex flex-col rounded-2xl overflow-hidden border border-charcoal-100 bg-white transition-all duration-300 hover:shadow-premium"
            >
              <div className="relative h-64 overflow-hidden">
                <Link to={`/products/${product._id}`}>
                  <img
                    src={image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </Link>
                {!inStock && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-sm font-semibold text-white bg-red-600/80 px-3 py-1 rounded-full backdrop-blur-sm">Out of Stock</span>
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => removeItem(product._id)}
                    className="w-9 h-9 rounded-full bg-white/90 text-red-500 flex items-center justify-center border border-charcoal-200 hover:bg-red-50 transition-colors"
                    aria-label="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-4 flex flex-col gap-2">
                <Link to={`/products/${product._id}`} className="text-charcoal-900 font-medium text-base leading-snug group-hover:text-violet-600 transition-colors">
                  {product.name}
                </Link>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-lg font-bold text-charcoal-900">{formatPrice(product.price)}</span>
                  {inStock && (
                    <button
                      onClick={() => addToCart(product._id)}
                      className="w-8 h-8 rounded-full bg-charcoal-900 flex items-center justify-center text-white text-xs hover:bg-violet-600 hover:shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all"
                      aria-label="Add to cart"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
