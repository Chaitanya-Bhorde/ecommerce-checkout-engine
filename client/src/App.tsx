import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { WishlistProvider } from '@/contexts/WishlistContext'
import { ToastProvider } from '@/components/ui/Toast'
import { AuthProvider } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProtectedRoute from '@/components/ProtectedRoute'
import AdminRoute from '@/components/AdminRoute'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import ForgotPassword from '@/pages/ForgotPassword'
import ResetPassword from '@/pages/ResetPassword'
import Home from '@/pages/Home'
import Products from '@/pages/Products'
import ProductDetail from '@/pages/ProductDetail'
import Cart from '@/pages/Cart'
import Checkout from '@/pages/Checkout'
import Orders from '@/pages/Orders'
import OrderConfirmation from '@/pages/OrderConfirmation'
import Wishlist from '@/pages/Wishlist'
import Chat from '@/pages/Chat'
import ChatWidget from '@/components/ChatWidget'
import ChangePassword from '@/pages/ChangePassword'
import Profile from '@/pages/Profile'
import AdminDashboard from '@/pages/AdminDashboard'
import AdminOrders from '@/pages/AdminOrders'
import AdminProducts from '@/pages/AdminProducts'
import AdminCategories from '@/pages/AdminCategories'
import AdminCustomers from '@/pages/AdminCustomers'
import AdminLedger from '@/pages/AdminLedger'
import AdminSupportTickets from '@/pages/AdminSupportTickets'
import Privacy from '@/pages/Privacy'
import Terms from '@/pages/Terms'

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
}

export default function App() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-charcoal-50 text-charcoal-900 flex flex-col">
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <NotificationProvider>
              <Navbar />
          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.key}
                className="min-h-screen"
                initial={pageVariants.initial}
                animate={pageVariants.animate}
                exit={pageVariants.exit}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                  <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                  <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                  <Route path="/order-confirmation/:orderId" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
                  <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
                  <Route path="/chat" element={<Chat />} />
                  <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                  <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                  <Route path="/admin/orders/:orderId" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                  <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
                  <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
                  <Route path="/admin/customers" element={<AdminRoute><AdminCustomers /></AdminRoute>} />
                  <Route path="/admin/ledger" element={<AdminRoute><AdminLedger /></AdminRoute>} />
                  <Route path="/admin/support-tickets" element={<AdminRoute><AdminSupportTickets /></AdminRoute>} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </main>
          <Footer />
          <ChatWidget />
        </NotificationProvider>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </div>
  )
}


