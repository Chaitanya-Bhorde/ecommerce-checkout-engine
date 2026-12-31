import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useWishlist } from '@/contexts/WishlistContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import {
  Menu,
  X,
  Search,
  ShoppingCart,
  ChevronDown,
  Heart,
} from 'lucide-react'

const NAV_LINKS = [
  { name: 'Shop', href: '/products' },
  { name: 'Categories', href: '/categories' },
  { name: 'New Arrivals', href: '/products?sort=newest' },
  { name: 'Deals', href: '/products?sort=price_asc' },
  { name: 'Best Sellers', href: '/products?sort=bestselling' },
]

export default function Navbar() {
  const { user, logout, loading: authLoading } = useAuth()
  const { wishlistCount, toggleWishlist, isInWishlist } = useWishlist()
  const { toast } = useToast()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const fetchCartCount = async () => {
      if (!user) return
      try {
        const res = await api.get('/cart')
        setCartCount((res.data.items || []).reduce((acc: number, item: any) => acc + item.quantity, 0))
      } catch {
        setCartCount(0)
      }
    }
    fetchCartCount()
  }, [user])

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      toast({ type: 'error', title: 'Logout failed', message: 'Please try again' })
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setSearchOpen(false)
      setIsOpen(false)
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`
    }
  }

  const authLinks = user ? (
    <button
      onClick={handleLogout}
      className="text-charcoal-600 hover:text-violet-600 transition-colors px-4 py-2 rounded-lg text-sm font-medium hover:bg-charcoal-100"
    >
      Sign out
    </button>
  ) : (
    <>
      <Link to="/login" className="text-sm font-medium text-charcoal-600 hover:text-violet-600 transition-colors">
        Sign in
      </Link>
      <Link
        to="/register"
        className="bg-charcoal-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-violet-600 hover:shadow-[0_0_20px_rgba(168,85,247,0.35)] transition-all"
      >
        Join
      </Link>
    </>
  )

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/85 backdrop-blur-md border-b border-charcoal-100 shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 lg:h-24">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-charcoal-900 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)] group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-xl">N</span>
              </div>
              <span className="font-display font-bold text-xl tracking-tight group-hover:text-violet-600 transition-colors">
                NovaCart
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === link.href || location.pathname.startsWith(link.href + '?')
                      ? 'text-violet-600'
                      : 'text-charcoal-600 hover:text-violet-600'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <button
                onClick={() => setSearchOpen(true)}
                className="text-charcoal-400 hover:text-charcoal-900 transition-colors p-2 rounded-lg hover:bg-charcoal-100"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
              <Link
                to="/wishlist"
                className="relative group text-charcoal-600 hover:text-violet-600 transition-colors p-2 rounded-lg hover:bg-charcoal-100"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                to="/cart"
                className="relative group text-charcoal-600 hover:text-violet-600 transition-colors p-2 rounded-lg hover:bg-charcoal-100"
                aria-label="Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
              {authLinks}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="lg:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-charcoal-600 hover:text-charcoal-900 p-2 rounded-lg hover:bg-charcoal-100"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-charcoal-100"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 text-base font-medium text-charcoal-700 hover:bg-charcoal-50 hover:text-violet-600 rounded-xl transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="px-4 py-3 border border-charcoal-200 rounded-xl">
                  <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 px-4 py-2 text-charcoal-900 placeholder:text-charcoal-400 border border-charcoal-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                    />
                    <button type="submit" className="bg-charcoal-900 text-white px-4 py-2 rounded-lg hover:bg-violet-600 transition-colors">
                      <Search className="w-4 h-4" />
                    </button>
                  </form>
                </div>
                <div className="px-4 py-3 border-t border-charcoal-200">
                  <Link
                    to="/wishlist"
                    className="block px-4 py-3 text-base font-medium text-charcoal-700 hover:bg-charcoal-50 rounded-xl transition-colors flex items-center gap-2"
                  >
                    <Heart className="w-4 h-4" /> Wishlist
                  </Link>
                  {user ? (
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-base font-medium text-charcoal-700 hover:bg-charcoal-50 rounded-xl transition-colors"
                    >
                      Sign out
                    </button>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block px-4 py-3 text-base font-medium text-charcoal-700 hover:bg-charcoal-50 rounded-xl transition-colors"
                      >
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        className="block px-4 py-3 text-base font-medium text-charcoal-900 bg-charcoal-900 text-white text-center rounded-xl hover:bg-violet-600 transition-all"
                      >
                        Join
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        />
      )}
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-0 left-0 right-0 z-[61] bg-white border-b border-charcoal-100 p-4 sm:p-6"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 text-charcoal-900 placeholder:text-charcoal-400 text-lg border-b-2 border-charcoal-200 focus:border-violet-500 focus:outline-none transition-all"
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-3 text-charcoal-400 hover:text-charcoal-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        </motion.div>
      )}

      {/* Auth loading spacer - prevents layout shift */}
      {authLoading && (
        <div className="h-20 lg:h-24" />
      )}
    </>
  )
}
