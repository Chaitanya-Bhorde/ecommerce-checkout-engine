import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

interface CategoryCardProps {
  category: { _id: string; name: string; image?: string; slug?: string }
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="group relative rounded-2xl overflow-hidden border border-charcoal-100 bg-white cursor-pointer aspect-square"
    >
      <div className="relative h-full">
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-charcoal-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <img
          src={category.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80'}
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-end p-4">
          <div className="flex justify-between items-end w-full">
            <span className="text-sm font-semibold text-white shadow-sm">{category.name}</span>
            <ChevronRight className="w-4 h-4 text-white/80 group-hover:text-violet-300 transition-colors" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

interface ShopByCategoryProps {
  categories: Array<{ _id: string; name: string; image?: string; slug?: string }>
}

export default function ShopByCategory({ categories }: ShopByCategoryProps) {
  if (!categories || categories.length === 0) return null

  return (
    <section className="py-12 bg-charcoal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-charcoal-900 tracking-tight">Shop by Category</h2>
            <p className="text-charcoal-500 text-sm mt-1">Browse curated collections</p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1 transition-colors"
          >
            View all <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/categories/${category._id}`}
              className="block"
            >
              <CategoryCard category={category} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
