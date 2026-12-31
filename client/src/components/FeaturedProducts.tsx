import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '@/services/api'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import PremiumProductCard from '@/components/PremiumProductCard'
import { useAuth } from '@/contexts/AuthContext'
import { useWishlist } from '@/contexts/WishlistContext'
import type { Product, Category } from '@/types'
import { formatPrice } from '@/lib/utils'
import { ScrollReveal } from '@/components/ScrollReveal'

const SORT_OPTIONS = [
  { value: '', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'name_asc', label: 'Name: A to Z' },
]

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { wishlistItems, toggleWishlist, isInWishlist } = useWishlist()
  const navigate = useNavigate()

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/products?limit=8&sort=newest')
      setProducts(res.data.products || [])
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories?isActive=true')
      const data = res.data
      setCategories(Array.isArray(data) ? data : data?.categories || [])
    } catch {
      setCategories([])
    }
  }, [])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [fetchProducts, fetchCategories])

  const addToCart = async (productId: string) => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      await api.post('/cart', { productId, quantity: 1 })
    } catch {
      // handled by PremiumProductCard toast
    }
  }

  return (
    <section className="py-20 bg-white border-y border-charcoal-100">
      <ScrollReveal variant="slide-up" delay={0.1} className="mb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-charcoal-900 tracking-tight mb-3">
                Featured Products
              </h2>
              <p className="text-charcoal-500 text-sm">Hand-picked favorites just for you</p>
            </div>
            <Link
              to="/products"
              className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 py-20">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex flex-col items-center justify-center h-[520px] rounded-3xl bg-charcoal-50 border border-charcoal-100"
                >
                  <div className="w-32 h-32 rounded-2xl bg-charcoal-100/50 animate-pulse mb-4" />
                  <div className="w-full h-4 rounded-full bg-charcoal-100/50 animate-pulse mb-2" />
                  <div className="w-24 h-4 rounded-full bg-charcoal-100/50 animate-pulse" />
                </motion.div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="col-span-full py-24 text-center">
              <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
                <ArrowRight className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-medium text-charcoal-900 mb-2">No featured products</h3>
              <p className="text-charcoal-500 text-sm mb-8">Check back soon for new arrivals.</p>
              <Link to="/products" className="text-violet-600 hover:text-violet-700 font-medium">
                Browse all products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: products.indexOf(product) * 0.04 }}
                >
                  <PremiumProductCard
                    product={product}
                    variant="featured"
                    isInWishlist={wishlistItems.has(product._id)}
                    isInCart={false}
                    onToggleWishlist={() => toggleWishlist(product._id)}
                    onAddToCart={addToCart}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </ScrollReveal>
    </section>
  )
}
