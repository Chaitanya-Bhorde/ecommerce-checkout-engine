import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Tag } from 'lucide-react'

export default function SpecialOfferBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-charcoal-900 border border-charcoal-800 py-16 px-6 md:px-12 text-white">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80')] bg-cover bg-center opacity-10"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/90 via-charcoal-900/60 to-transparent"></div>
      <div className="relative z-10 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-200 text-xs font-semibold border border-violet-500/30 mb-6"
        >
          <Tag className="w-3 h-3" />
          Limited Time Offer
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-4"
        >
          Up to 40% off<br />
          <span className="text-violet-400">Spring Essentials</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-charcoal-300 text-lg max-w-md mb-8 leading-relaxed"
        >
          Refresh your wardrobe with our curated spring collection. Elevate your style
          with premium pieces at unbeatable prices.
        </motion.p>
        <Link
          to="/products"
          className="bg-violet-500 text-white px-8 py-3.5 rounded-xl font-semibold text-base hover:bg-violet-400 hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] transition-all inline-block"
        >
          Shop Collection <span className="ml-2">→</span>
        </Link>
      </div>
      <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-violet-500/20 rounded-full blur-[100px] pointer-events-none"></div>
    </section>
  )
}
