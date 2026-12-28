import { motion } from 'framer-motion'
import { Truck } from 'lucide-react'

export default function AnnouncementBar() {
  return (
    <motion.div
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      className="h-8 overflow-hidden bg-violet-600 border-b border-violet-500 flex items-center justify-center gap-2 text-white text-xs font-medium tracking-wide uppercase letter-spacing-wide px-4"
    >
      <motion.div
        animate={{ x: [0, '100%'] }}
        transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
        className="flex items-center gap-4 whitespace-nowrap"
      >
        <span className="flex items-center gap-1">
          <Truck className="w-3 h-3" />
          Free shipping on all orders over ₹500
        </span>
        <span className="w-px h-4 bg-white/40 mx-2"></span>
        <span className="flex items-center gap-1">
          Secure checkout with Razorpay
        </span>
        <span className="w-px h-4 bg-white/40 mx-2"></span>
        <span className="flex items-center gap-1">
          Easy 30-day returns
        </span>
        <span className="w-px h-4 bg-white/40 mx-2"></span>
        <span className="flex items-center gap-1">
          24/7 customer support
        </span>
      </motion.div>
    </motion.div>
  )
}
