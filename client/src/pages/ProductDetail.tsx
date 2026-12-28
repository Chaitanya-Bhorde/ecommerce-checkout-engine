import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { ShoppingCart, Heart, Mail, Phone, Truck, Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import type { Product } from '@/types'
import { formatPrice, formatDate } from '@/lib/utils'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [inWishlist, setInWishlist] = useState(false)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!user || !id) return
    api.get(`/wishlist/check/${id}`)
      .then((res) => setInWishlist(!!res.data?.inWishlist))
      .catch(() => setInWishlist(false))
  }, [user, id])

  const toggleWishlist = async () => {
    if (!user) { navigate('/login'); return }
    try {
      if (inWishlist) {
        await api.delete(`/wishlist/remove/${id}`)
        setInWishlist(false)
        toast({ type: 'success', title: 'Removed from wishlist' })
      } else {
        await api.post('/wishlist/add', { productId: id })
        setInWishlist(true)
        toast({ type: 'success', title: 'Added to wishlist' })
      }
    } catch {
      toast({ type: 'error', title: 'Failed', message: 'Could not update wishlist' })
    }
  }

  const addToCart = async () => {
    if (!user) { navigate('/login'); return }
    if (!product || quantity < 1) return
    setAdding(true)
    try {
      await api.post('/cart', { productId: id, quantity })
      toast({ type: 'success', title: 'Added to cart' })
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed', message: err.response?.data?.message || 'Could not add to cart' })
    } finally {
      setAdding(false)
    }
  }

  const inStock = product ? product.stock && product.stock > 0 : false

  if (loading) {
    return (
      <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <LoadingSkeleton width="100%" height="400px" className="rounded-2xl" />
          </div>
          <div className="lg:col-span-5">
            <LoadingSkeleton width="100%" height="40px" className="mb-4" />
            <LoadingSkeleton width="60%" height="24px" className="mb-2" />
            <LoadingSkeleton width="40%" height="16px" className="mb-6" />
            <LoadingSkeleton width="100%" height="48px" className="rounded-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
          <ShoppingCart className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Product not found</h3>
        <p className="text-charcoal-500 text-sm mb-6">The product you're looking for doesn't exist.</p>
        <Link to="/products" className="text-violet-600 hover:text-violet-700 font-medium">
          Back to shop
        </Link>
      </div>
    )
  }

  const images = product.images && product.images.length > 0 ? product.images : [
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80',
  ]

  return (
    <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="relative h-[500px] rounded-2xl overflow-hidden border border-charcoal-100 bg-white shadow-sm">
            <motion.img
              src={images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
              initial={{ scale: 1 }}
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              loading="lazy"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur text-xs font-semibold text-charcoal-900 border border-charcoal-200">
                {formatPrice(product.price)}
              </span>
              {product.stock && product.stock <= 5 && (
                <span className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-semibold border border-red-100">
                  Low stock
                </span>
              )}
            </div>
            <div className="flex gap-2 p-2 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => {}}
                  className="w-16 h-16 rounded-lg border border-charcoal-200 overflow-hidden flex-shrink-0"
                >
                  <img src={img} alt="" className="w-full h-full object-cover opacity-50 hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-700 border border-violet-100">
                {product.category?.name || 'Category'}
              </span>
              <div className="flex items-center gap-1 text-sm text-charcoal-500">
                <Star className="w-3 h-3 fill-yellow-400" />
                <span className="font-medium">{product.rating ?? 4.8}</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-charcoal-900 tracking-tight leading-tight">{product.name}</h1>
            <p className="text-charcoal-500 text-lg leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-bold text-charcoal-900">{formatPrice(product.price)}</span>
              {product.stock !== undefined && product.stock <= 5 && (
                <span className="text-sm font-medium text-red-600">Only {product.stock} left in stock</span>
              )}
            </div>

            <div className="border-t border-charcoal-100 pt-6">
              <p className="text-sm font-semibold text-charcoal-700 mb-3">Quantity</p>
              <div className="flex items-center gap-2 w-32">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-8 h-8 rounded-lg border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-50 disabled:opacity-50 transition-colors"
                >
                  −
                </button>
                <span className="w-6 text-center text-charcoal-900 font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  disabled={!inStock || quantity >= (product.stock || 1)}
                  className="w-8 h-8 rounded-lg border border-charcoal-200 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-50 disabled:opacity-50 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={addToCart}
                disabled={adding || !inStock}
                className="flex-1 bg-charcoal-900 text-white px-6 py-4 rounded-xl font-semibold text-base hover:bg-violet-600 hover:shadow-[0_0_25px_rgba(168,85,247,0.35)] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
              >
                {adding ? (
                  <ShoppingCart className="w-4 h-4 animate-spin" />
                ) : (
                  <ShoppingCart className="w-4 h-4" />
                )}
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                onClick={toggleWishlist}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                  inWishlist
                    ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                    : 'bg-charcoal-50 text-charcoal-600 border border-charcoal-200 hover:bg-violet-600 hover:text-white'
                }`}
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.5} />
              </button>
            </div>

            {!inStock && (
              <div className="rounded-xl bg-red-50 border border-red-100 p-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center text-red-600 mt-0.5 shrink-0">
                    <span className="text-xs font-bold">!</span>
                  </div>
                  <p className="text-sm text-red-700">This item is currently out of stock.</p>
                </div>
              </div>
            )}
          </motion.div>

          <div className="mt-10 rounded-2xl border border-charcoal-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-charcoal-900 mb-4">Shipping & Support</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-charcoal-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-charcoal-900">Free Delivery</p>
                  <p className="text-xs text-charcoal-500">On orders over ₹500</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <HeadsetIcon className="w-5 h-5 text-charcoal-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-charcoal-900">Customer Support</p>
                  <p className="text-xs text-charcoal-500">24/7 assistance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function HeadsetIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a4 4 0 004 4h0v-3m0 0h10M7 20h.01M12 20h.01M17 20h.01M3 7h10a4 4 0 004-4V3a4 4 0 00-4-4H7a4 4 0 00-4 4v3z" />
    </svg>
  )
}
