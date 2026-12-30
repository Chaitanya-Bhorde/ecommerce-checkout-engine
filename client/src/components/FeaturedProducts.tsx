import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@/services/api'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/types'

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/products?limit=8&sort=newest')
      .then((res) => {
        setProducts(res.data.products || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <section className="py-16 bg-charcoal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-charcoal-900 tracking-tight">Featured Products</h2>
              <p className="text-charcoal-500 text-sm mt-1">Hand-picked favorites just for you</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center justify-center h-[500px] rounded-3xl bg-charcoal-100/50 border border-charcoal-200/50"
              >
                <div className="w-24 h-24 rounded-2xl bg-charcoal-200 animate-pulse mb-4"></div>
                <div className="w-32 h-4 rounded-full bg-charcoal-200 animate-pulse mb-2"></div>
                <div className="w-24 h-4 rounded-full bg-charcoal-200 animate-pulse"></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white border-y border-charcoal-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-display text-3xl font-bold text-charcoal-900 tracking-tight">Featured Products</h2>
            <p className="text-charcoal-500 text-sm mt-1">Hand-picked favorites just for you</p>
          </div>
          <Link
            to="/products"
            className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: products.indexOf(product) * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full py-16 text-center text-charcoal-500">
              No featured products available.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}