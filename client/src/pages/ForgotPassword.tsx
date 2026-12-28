import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { motion } from 'framer-motion'
import { Mail } from 'lucide-react'

export default function ForgotPassword() {
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setError('Please enter your email')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
      toast({ type: 'success', title: 'Email sent', message: 'Check your inbox for reset instructions' })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl p-8 border border-charcoal-100 shadow-premium">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-violet-600 flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              N
            </div>
            <h1 className="text-2xl font-bold text-charcoal-900">Forgot password?</h1>
            <p className="text-charcoal-500 text-sm mt-2">Enter your email and we'll send a reset link.</p>
          </div>

          {sent ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-charcoal-900 font-medium mb-2">Check your email</p>
              <p className="text-charcoal-500 text-sm mb-6">
                We've sent a password reset link to <span className="font-medium text-charcoal-700">{email}</span>.
              </p>
              <Link
                to="/login"
                className="text-violet-600 hover:text-violet-700 font-medium text-sm"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-charcoal-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-charcoal-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-white border border-charcoal-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-charcoal-900 text-white py-3 rounded-xl font-semibold hover:bg-violet-600 transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <div className="mt-6 text-center text-sm text-charcoal-500">
                Remember your password?{' '}
                <Link to="/login" className="text-violet-600 hover:text-violet-700 font-medium">
                  Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
