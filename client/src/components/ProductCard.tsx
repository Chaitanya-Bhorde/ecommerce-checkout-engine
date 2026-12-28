import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'

export const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80'

interface ProductCardProps {
  product: Product
  isInWishlist?: boolean
  isInCart?: boolean
  onToggleWishlist?: (id: string) => void
  onAddToCart?: (id: string) => void
}

export default function ProductCard({
  product,
  isInWishlist = false,
  isInCart = false,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const image = product.images?.[0] || FALLBACK_IMAGE
  const inStock = product.stock && product.stock > 0

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group relative flex flex-col rounded-2xl overflow-hidden border border-charcoal-100 bg-white transition-all duration-300 hover:shadow-premium"
    >
      <div className="relative h-64 overflow-hidden">
        <Link to={`/products/${product._id}`}>
          <img
            src={image}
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
        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleWishlist?.(product._id)
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isInWishlist
                ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-white/90 text-charcoal-600 border border-charcoal-200 hover:bg-violet-600 hover:text-white'
            }`}
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4" fill={isInWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.5} />
          </button>
          {isInCart && (
            <div className="w-9 h-9 rounded-full bg-charcoal-900 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              ✓
            </div>
          )}
        </div>
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-full text-xs font-semibold text-charcoal-900 border border-white/40">
          {formatPrice(product.price)}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2">
        <Link
          to={`/products/${product._id}`}
          className="text-charcoal-900 font-medium text-base leading-snug group-hover:text-violet-600 transition-colors hover:underline"
        >
          {product.name}
        </Link>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-charcoal-900">{formatPrice(product.price)}</span>
          {onAddToCart && inStock && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddToCart(product._id)
              }}
              className="w-8 h-8 rounded-full bg-charcoal-900 flex items-center justify-center text-white text-xs hover:bg-violet-600 hover:shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all"
              aria-label="Add to cart"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {!inStock && (
          <span className="text-xs text-red-500 font-medium flex items-center gap-1">
            Out of stock
          </span>
        )}
      </div>
    </motion.div>
  )
}
