import { motion } from 'framer-motion'
import { Truck, Shield, Sparkles } from 'lucide-react'

export default function AnnouncementBar() {
  return (
    <div className="bg-charcoal-900 text-white text-xs font-medium py-2.5 px-4 overflow-hidden border-b border-charcoal-800">
      <div className="max-w-7xl mx-auto flex items-center justify-center">
        <motion.div
          animate={{ x: [0, -100, 0] }}
          transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
          className="flex items-center gap-8 whitespace-nowrap"
        >
          <span className="flex items-center gap-2 text-violet-300">
            <Sparkles className="w-3.5 h-3.5" />
            Spring Collection 2026 is Live
          </span>
          <span className="text-charcoal-600">•</span>
          <span className="flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 text-violet-400" />
            Free Shipping on orders over ₹500
          </span>
          <span className="text-charcoal-600">•</span>
          <span className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-violet-400" />
            Secure Razorpay Payments
          </span>
        </motion.div>
      </div>
    </div>
  )
}