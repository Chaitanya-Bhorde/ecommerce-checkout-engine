import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { Button } from '@/components/ui/Button'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import type { Product, Category } from '@/types'
import { formatPrice } from '@/lib/utils'

const SORT_OPTIONS = [
  { value: '', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'name_asc', label: 'Name: A to Z' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, hasNextPage: false, hasPrevPage: false })
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || '',
    inStock: searchParams.get('inStock') === 'true',
    page: Number(searchParams.get('page')) || 1,
  })
  const [loading, setLoading] = useState(true)
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set())
  const [cartItems, setCartItems] = useState<Set<string>>(new Set())
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const isCancelled = useRef(false)

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories?isActive=true')
      const data = res.data
      setCategories(Array.isArray(data) ? data : data?.categories || [])
    } catch {
      setCategories([])
    }
  }, [])

  const fetchWishlist = useCallback(async () => {
    if (!user) return
    try {
      const res = await api.get('/wishlist')
      const items = res.data?.wishlist?.items || []
      setWishlistItems(new Set(items.map((i: any) => i.product?._id || i._id)))
    } catch {
      setWishlistItems(new Set())
    }
  }, [user])

  const fetchCart = useCallback(async () => {
    if (!user) return
    try {
      const res = await api.get('/cart')
      const items = res.data?.items || []
      setCartItems(new Set(items.map((item: any) => item.product?._id)))
    } catch {
      setCartItems(new Set())
    }
  }, [user])

  const fetchProducts = useCallback(async () => {
    isCancelled.current = false
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.search) params.set('search', filters.search)
      if (filters.category) params.set('category', filters.category)
      if (filters.sort) params.set('sort', filters.sort)
      if (filters.inStock) params.set('inStock', 'true')
      params.set('page', String(filters.page))
      params.set('limit', '12')

      const res = await api.get(`/products?${params.toString()}`)
      if (!isCancelled.current) {
        setProducts(res.data.products || [])
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 })
      }
    } catch {
      if (!isCancelled.current) setProducts([])
    } finally {
      if (!isCancelled.current) setLoading(false)
    }
  }, [filters.search, filters.category, filters.sort, filters.inStock, filters.page])

  useEffect(() => {
    fetchCategories()
    fetchWishlist()
    fetchCart()
  }, [fetchCategories, fetchWishlist, fetchCart, user])

  useEffect(() => {
    fetchProducts()
    return () => { isCancelled.current = true }
  }, [fetchProducts])

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      if (wishlistItems.has(productId)) {
        await api.delete(`/wishlist/remove/${productId}`)
        setWishlistItems((prev) => { const next = new Set(prev); next.delete(productId); return next })
        toast({ type: 'success', title: 'Removed from wishlist' })
      } else {
        await api.post('/wishlist/add', { productId })
        setWishlistItems((prev) => new Set(prev).add(productId))
        toast({ type: 'success', title: 'Added to wishlist' })
      }
    } catch {
      toast({ type: 'error', title: 'Failed', message: 'Could not update wishlist' })
    }
  }

  const addToCart = async (productId: string) => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      await api.post('/cart', { productId, quantity: 1 })
      setCartItems((prev) => new Set(prev).add(productId))
      toast({ type: 'success', title: 'Added to cart' })
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed', message: err.response?.data?.message || 'Could not add to cart' })
    }
  }

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.set('page', '1')
    setSearchParams(params)
  }

  return (
    <div className="min-h-[calc(100vh-200px)]">
      <section className="py-8 bg-charcoal-50 border-b border-charcoal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-charcoal-900 tracking-tight">Discover Products</h1>
              <p className="text-charcoal-500 text-sm mt-1">Find everything you need in one place.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-charcoal-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
              </div>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
                className="px-4 py-2.5 bg-white border border-charcoal-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}
                className="px-4 py-2.5 bg-white border border-charcoal-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button
                onClick={() => setFilters({ ...filters, inStock: !filters.inStock, page: 1 })}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  filters.inStock
                    ? 'bg-violet-600 text-white'
                    : 'bg-white text-charcoal-700 border border-charcoal-200 hover:bg-charcoal-50'
                }`}
              >
                <Filter className="w-4 h-4" /> In Stock
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-charcoal-500 text-sm">
                Showing {products.length} of {pagination.total} products
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 py-20">
              {[...Array(8)].map((_, i) => (
                <LoadingSkeleton key={i} width="100%" height="360px" className="rounded-2xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-24 text-center">
              <div className="w-16 h-16 rounded-full bg-charcoal-100 flex items-center justify-center mx-auto mb-4 text-charcoal-400">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-medium text-charcoal-900 mb-2">No products found</h3>
              <p className="text-charcoal-500 text-sm mb-6">Try adjusting your search or filters.</p>
              <Button asChild>
                <Link to="/products">Clear Filters</Link>
              </Button>
            </div>
          ) : (
            <AnimatePresence>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: products.indexOf(product) * 0.04 }}
                  >
                    <ProductCard
                      product={product}
                      isInWishlist={wishlistItems.has(product._id)}
                      isInCart={cartItems.has(product._id)}
                      onToggleWishlist={toggleWishlist}
                      onAddToCart={addToCart}
                    />
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}

          {pagination.pages > 1 && (
            <div className="mt-12 flex items-center justify-between">
              <button
                onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
                disabled={pagination.page <= 1}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                Previous
              </button>
              <span className="text-sm text-charcoal-500">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
                disabled={!pagination.hasNextPage}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
