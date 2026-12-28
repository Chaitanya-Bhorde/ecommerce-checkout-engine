import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { motion } from 'framer-motion'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/types'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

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
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-charcoal-900 mb-10 tracking-tight">Featured Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <LoadingSkeleton key={i} width="100%" height="320px" className="rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-charcoal-900 tracking-tight">Featured Products</h2>
            <p className="text-charcoal-500 text-sm mt-1">Hand-picked favorites just for you</p>
          </div>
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
            <div className="col-span-full py-12 text-center text-charcoal-500">
              No featured products available.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
