import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Truck, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'

export default function Hero() {

  const cards = [
    {
      label: 'New Arrival',
      name: 'Lumina Watch',
      price: 12990,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
    },
    {
      label: 'Best Seller',
      name: 'Aurora Headphones',
      price: 8990,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
    },
    {
      label: 'Limited',
      name: 'Nebula Backpack',
      price: 5490,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80',
    },
  ]

  return (
    <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden pt-16">
      {/* Decorative gradient shapes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute top-1/4 right-0 w-[600px] h-[400px] bg-charcoal-900/30 rounded-full blur-[100px] -z-10"></div>
      <div className="absolute bottom-0 left-1/4 -translate-x-1/4 w-[500px] h-[350px] bg-violet-500/10 rounded-full blur-[90px] -z-10"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold border border-violet-100"
            >
              <Star className="w-3 h-3 fill-yellow-400" />
              Spring Collection — Now Live
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-display text-4xl md:text-6xl font-bold text-charcoal-900 leading-tight tracking-tight"
            >
              Everything You Love.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-charcoal-900">
                One Smart Shopping Experience.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-charcoal-500 text-lg md:text-xl max-w-lg leading-relaxed"
            >
              Curated essentials, seamless checkout, and real-time order updates — all in one
              premium shopping experience designed for you.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                to="/products"
                className="bg-charcoal-900 text-white px-8 py-4 rounded-xl font-semibold text-base hover:bg-violet-600 hover:shadow-[0_0_25px_rgba(168,85,247,0.35)] transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" /> Shop Now
              </Link>
              <Button variant="outline" size="lg">
                Explore Categories
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-4 pt-4"
            >
              <div className="flex items-center gap-2 text-sm text-charcoal-600">
                <Truck className="w-4 h-4 text-violet-600" />
                <span>Free delivery on orders over ₹500</span>
              </div>
              <div className="w-px h-5 bg-charcoal-200 mx-2"></div>
              <div className="flex items-center gap-2 text-sm text-charcoal-600">
                <Star className="w-4 h-4 text-amber-500" />
                <span>Rated 4.8/5 by 10k+ customers</span>
              </div>
            </motion.div>
          </div>

          <motion.div
            className="relative group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex justify-center">
              <img
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                alt="Premium product"
                className="relative z-10 w-full max-w-md rounded-2xl shadow-premium border border-charcoal-100 transform hover:scale-105 transition-transform duration-500"
              />
            </div>
            {cards.map((card, i) => (
              <motion.div
                key={card.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className={`absolute rounded-xl p-4 bg-white border border-charcoal-100 shadow-premium flex items-center gap-3 transition-all duration-300 ${
                  i === 0 ? '-top-6 left-1/4 w-48' : i === 1 ? 'bottom-8 right-1/4 w-48' : 'bottom-20 left-1/10 w-44'
                }`}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-charcoal-900 flex items-center justify-center text-white text-xs font-bold">
                  {i === 0 ? 'NEW' : i === 1 ? 'HOT' : 'LTD'}
                </div>
                <div>
                  <div className="text-[10px] text-charcoal-400 uppercase tracking-wider font-semibold">{card.label}</div>
                  <div className="text-sm font-semibold text-charcoal-900 leading-tight">{card.name}</div>
                  <div className="text-xs text-violet-600 font-bold">{formatPrice(card.price)}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
