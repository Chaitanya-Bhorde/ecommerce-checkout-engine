import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Sparkles } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border border-charcoal-100 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-charcoal-900 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-300" />
                <span className="text-sm font-semibold">NovaCart Assistant</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-1 hover:bg-white/10 transition-colors"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex h-80 flex-col items-center justify-center gap-3 bg-charcoal-50 p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <MessageCircle className="w-7 h-7" />
              </div>
              <p className="text-sm font-medium text-charcoal-800">
                {user ? 'How can we help you today?' : 'Sign in to chat with our team'}
              </p>
              <Link
                to="/chat"
                onClick={() => setOpen(false)}
                className="w-full rounded-xl bg-charcoal-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-violet-600"
              >
                Open live chat
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-white shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-colors hover:bg-violet-700"
        aria-label="Open chat"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>
    </>
  )
}