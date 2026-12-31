// Premium Product Card Component
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Plus, Eye } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'

export const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80'

interface PremiumProductCardProps {
  product: Product
  isInWishlist?: boolean
  isInCart?: boolean
  onToggleWishlist?: (id: string) => void
  onAddToCart?: (id: string) => void
  variant?: 'default' | 'featured' | 'compact'
}

export default function PremiumProductCard({
  product,
  isInWishlist = false,
  isInCart = false,
  onToggleWishlist,
  onAddToCart,
  variant = 'default',
}: PremiumProductCardProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  const image = product.images?.[0] || FALLBACK_IMAGE
  const inStock = product.stock && product.stock > 0
  const discount = product.price > 0 ? Math.floor(((product.price * 1.5 - product.price) / (product.price * 1.5)) * 100) : 0

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    if (!inStock) return
    setIsAdding(true)
    try {
      await api.post('/cart', { productId: product._id, quantity: 1 })
      onAddToCart?.(product._id)
      toast({ type: 'success', title: 'Added to cart' })
    } catch {
      toast({ type: 'error', title: 'Failed', message: 'Could not add to cart' })
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <motion.div
      whileHover={{ y: variant === 'featured' ? -12 : -8 }}
      whileTap={{ scale: 0.98 }}
      className={`
        group relative flex flex-col rounded-3xl overflow-hidden border border-charcoal-100 bg-white transition-all duration-300
        ${variant === 'featured' ? 'hover:shadow-product-hover' : 'hover:shadow-premium'}
      `}
    >
      <div className={`relative h-[360px] ${variant === 'featured' ? 'h-[500px]' : ''} overflow-hidden`}>
        <Link to={`/products/${product._id}`}>
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-premium"
            loading="lazy"
          />
        </Link>

        {!inStock && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="text-sm font-semibold text-white bg-red-600/80 px-3 py-1.5 rounded-full backdrop-blur-sm">Out of Stock</span>
          </div>
        )}

        {discount > 0 && (
          <div className="absolute top-4 left-4 z-20">
            <span className="px-2 py-1 rounded-lg bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              -{discount}%
            </span>
          </div>
        )}

        <div className="absolute inset-0 z-30 bg-black/20 backdrop-blur-sm flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleAddToCart}
            disabled={isAdding || !inStock}
            className="w-10 h-10 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center text-charcoal-900 hover:bg-violet-600 hover:text-white transition-all shadow-md border border-white/20"
            aria-label="Add to cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`p-5 ${variant === 'featured' ? 'p-6' : ''} flex flex-col gap-3`}>
        <Link
          to={`/products/${product._id}`}
          className={`text-charcoal-900 font-medium leading-snug group-hover:text-violet-600 transition-colors ${
            variant === 'featured' ? 'text-lg' : 'text-base'
          }`}
        >
          {product.name}
        </Link>
        <div className="flex items-center justify-between">
          <span className="font-bold text-charcoal-900 text-lg">
            {formatPrice(product.price)}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
