import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import {
  Menu,
  X,
  ShoppingCart,
  Search,
  User,
  Heart,
  Sun,
  Moon,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const mobileMenuVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

const navLinkVariants = {
  hidden: { y: 10, opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
  }),
}

const NAV_LINKS = [
  { name: 'Home', to: '/' },
  { name: 'Shop', to: '/products' },
  { name: 'Categories', to: '/categories' },
  { name: 'About', to: '/about' },
]

export default function Navbar() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const fetchCartCount = useCallback(async () => {
    if (!user) {
      setCartCount(0)
      return
    }
    try {
      const res = await fetch('/api/cart', { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setCartCount(data?.items?.length || 0)
      }
    } catch {
      setCartCount(0)
    }
  }, [user])

  useEffect(() => {
    fetchCartCount()
  }, [fetchCartCount, user])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // ignore
    }
    setMobileOpen(false)
    setUserDropdownOpen(false)
    toast({
      type: 'success',
      title: 'Logged out',
      message: 'You have been logged out successfully',
    })
  }

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))

  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(to + '/')

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/[0.85] backdrop-blur-md border-b border-charcoal-100 shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="w-full border-b border-charcoal-100/50 bg-white/[0.6] backdrop-blur-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <Link
                to="/"
                className="flex items-center gap-2"
                onClick={() => setMobileOpen(false)}
              >
                <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                  <span className="text-white font-bold text-lg">N</span>
                </div>
                <span className="font-display font-bold text-xl text-charcoal-900 tracking-tight">NovaCart</span>
              </Link>

              <div className="hidden md:flex items-center gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.name}
                    to={link.to}
                    className={`text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
                      isActive(link.to)
                        ? 'bg-violet-50 text-violet-700'
                        : 'text-charcoal-600 hover:text-violet-600 hover:bg-charcoal-100'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="relative">
                  <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="w-48 pl-10 pr-4 py-2 bg-charcoal-50 border border-charcoal-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  />
                </div>
              </div>

              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="relative p-2 text-charcoal-600 hover:text-charcoal-900 transition-colors group"
                >
                  <Heart className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full group-hover:bg-violet-600"></span>
                </button>
                <Link
                  to="/cart"
                  className="relative p-2 text-charcoal-600 hover:text-charcoal-900 transition-colors group"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-violet-600 rounded-full text-[10px] text-white font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="text-xs font-medium text-charcoal-600 hover:text-violet-600 hover:bg-charcoal-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Sign out
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="text-xs font-medium text-charcoal-600 hover:text-violet-600 hover:bg-charcoal-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                )}
                <button
                  onClick={toggleTheme}
                  className="p-2 text-charcoal-600 hover:text-charcoal-900 transition-colors"
                  title="Toggle theme"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
              </div>

              <button
                className="md:hidden p-2 text-charcoal-600 hover:text-charcoal-900 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={mobileMenuVariants.hidden}
              animate={mobileMenuVariants.visible}
              exit={mobileMenuVariants.exit}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="md:hidden border-t border-charcoal-100/50 bg-white/[0.9] backdrop-blur-xl"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="space-y-2">
                  {NAV_LINKS.map((link, i) => (
                    <motion.div
                      key={link.name}
                      initial={navLinkVariants.hidden}
                      animate={navLinkVariants.visible(i)}
                      transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 25 }}
                      className="block"
                    >
                      <Link
                        to={link.to}
                        onClick={() => setMobileOpen(false)}
                        className="block text-sm font-medium text-charcoal-600 hover:text-violet-600 px-3 py-2.5 rounded-lg hover:bg-charcoal-50 transition-colors"
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  ))}
                  <div className="pt-4 border-t border-charcoal-100/50">
                    <div className="relative mb-4">
                      <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search products..."
                        className="w-full pl-10 pr-4 py-2 bg-charcoal-50 border border-charcoal-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-charcoal-600 hover:text-violet-600 hover:bg-charcoal-100 px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Sign out
                      </button>
                      <button onClick={toggleTheme} className="p-2 text-charcoal-600 hover:text-charcoal-900 transition-colors">
                        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AnimatePresence>
        {userDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed hidden md:block top-20 right-4 w-48 mt-2 bg-white rounded-xl border border-charcoal-100 shadow-premium z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-2">
              <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-charcoal-700 hover:bg-charcoal-50 hover:text-violet-600 transition-colors border-b border-charcoal-50 last:border-0"
              >
                <User className="w-4 h-4 text-charcoal-400" />
                My Account
              </Link>
              <Link
                to="/orders"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-charcoal-700 hover:bg-charcoal-50 hover:text-violet-600 transition-colors border-b border-charcoal-50 last:border-0"
              >
                <ShoppingCart className="w-4 h-4 text-charcoal-400" />
                My Orders
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-charcoal-700 hover:bg-charcoal-50 hover:text-violet-600 transition-colors"
              >
                <User className="w-4 h-4 text-charcoal-400" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
