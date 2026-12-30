import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Tag, ArrowRight } from 'lucide-react'

export default function SpecialOfferBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-charcoal-900 py-0 px-0">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80')] bg-cover bg-center opacity-20"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/95 via-charcoal-900/70 to-transparent"></div>
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-white">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-200 text-xs font-semibold border border-violet-500/30 mb-8 backdrop-blur-sm"
          >
            <Tag className="w-3 h-3" />
            Limited Time Offer
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-tight"
          >
            Up to 40% off<br />
            <span className="text-violet-400">Spring Essentials</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-charcoal-300 text-lg md:text-xl max-w-xl mb-10 leading-relaxed"
          >
            Refresh your wardrobe with our curated spring collection. Elevate your style
            with premium pieces at unbeatable prices.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to="/products"
              className="bg-violet-500 text-white px-10 py-4 rounded-2xl font-semibold text-base hover:bg-violet-400 hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-2"
            >
              Shop Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
        <div className="absolute -right-12 -bottom-12 w-72 h-72 bg-violet-500/15 rounded-full blur-[120px] pointer-events-none"></div>
      </div>
    </section>
  )
}