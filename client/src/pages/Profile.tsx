import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { User, Mail, Lock, ShoppingBag, Heart, Edit3 } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
    }
  }, [user])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/auth/profile', { name, email })
      toast({ type: 'success', title: 'Profile updated' })
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed', message: err.response?.data?.message || 'Could not update profile' })
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <h3 className="text-lg font-medium text-charcoal-900 mb-2">Please sign in</h3>
        <p className="text-charcoal-500 text-sm mb-6">You need to be logged in to view your profile.</p>
        <Link to="/login" className="bg-charcoal-900 text-white px-6 py-2.5 rounded-xl hover:bg-violet-600 transition-colors text-sm font-medium">
          Sign In
        </Link>
      </div>
    )
  }

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-2xl shadow-[0_0_20px_rgba(168,85,247,0.4)]">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-charcoal-900 tracking-tight">{user.name}</h1>
            <p className="text-charcoal-500 text-sm">{user.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-charcoal-100 text-charcoal-700 text-xs font-medium capitalize">
              {user.role}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
            <h2 className="text-lg font-bold text-charcoal-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-charcoal-400" /> Account Details
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-charcoal-900 text-white py-3 rounded-xl font-semibold hover:bg-violet-600 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
              >
                <Edit3 className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-charcoal-100 shadow-sm">
            <h2 className="text-lg font-bold text-charcoal-900 mb-4">Quick Links</h2>
            <div className="space-y-3">
              <Link
                to="/orders"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-charcoal-50 transition-colors"
              >
                <ShoppingBag className="w-5 h-5 text-charcoal-400" />
                <span className="text-sm font-medium text-charcoal-700">My Orders</span>
              </Link>
              <Link
                to="/wishlist"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-charcoal-50 transition-colors"
              >
                <Heart className="w-5 h-5 text-charcoal-400" />
                <span className="text-sm font-medium text-charcoal-700">Wishlist</span>
              </Link>
              <Link
                to="/change-password"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-charcoal-50 transition-colors"
              >
                <Lock className="w-5 h-5 text-charcoal-400" />
                <span className="text-sm font-medium text-charcoal-700">Change Password</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
