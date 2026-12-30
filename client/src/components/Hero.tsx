import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Truck, Play, Shield, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'
import { api } from '@/services/api'

interface HeroProductCardProps {
  product: Product
  label: string
  position: 'top-left' | 'bottom-right' | 'bottom-left'
  delay: number
}

const HeroProductCard: React.FC<HeroProductCardProps> = ({ product, label, position, delay }) => {
  const positionStyles: Record<string, string> = {
    'top-left': '-top-10 left-8 w-56 md:w-64',
    'bottom-right': 'bottom-12 right-8 w-56 md:w-64',
    'bottom-left': 'bottom-24 left-8 w-52 md:w-60',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6 }}
      whileHover={{ y: -4 }}
      className={`absolute rounded-2xl p-5 bg-white border border-white/80 shadow-premium flex items-center gap-4 transition-all duration-300 ${positionStyles[position]}`}
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-charcoal-900 flex items-center justify-center text-white text-sm font-bold shadow-lg">
        {label === 'New Arrival' ? 'NEW' : label === 'Best Seller' ? 'HOT' : 'LTD'}
      </div>
      <div>
        <div className="text-[10px] text-charcoal-400 uppercase tracking-wider font-semibold mb-0.5">{label}</div>
        <Link
          to={`/products/${product._id}`}
          className="text-sm font-semibold text-charcoal-900 leading-tight hover:text-violet-600 transition-colors"
        >
          {product.name}
        </Link>
        <div className="text-xs text-violet-600 font-bold mt-0.5">{formatPrice(product.price)}</div>
      </div>
    </motion.div>
  )
}

export default function Hero() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/products?limit=3&sort=newest')
      .then((res) => {
        const data = res.data.products || []
        setProducts(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] -z-10"></div>
        <div className="absolute top-1/4 right-0 w-[600px] h-[400px] bg-charcoal-900/30 rounded-full blur-[100px] -z-10"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-8">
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
                className="font-display text-4xl md:text-7xl font-bold text-charcoal-900 leading-tight tracking-tight text-balance"
              >
                Shopping, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-charcoal-900">
                  Reimagined.
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-charcoal-500 text-lg md:text-xl max-w-xl leading-relaxed"
              >
                Discover exceptional products. Experience effortless shopping. Enjoy every moment.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link
                  to="/products"
                  className="bg-charcoal-900 text-white px-10 py-5 rounded-2xl font-semibold text-base hover:bg-violet-600 hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-3 text-balance"
                >
                  <Play className="w-5 h-5" /> Explore Collection
                </Link>
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Discover What's New
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-6 pt-6 border-t border-charcoal-100/50"
              >
                <div className="flex items-center gap-3 text-sm text-charcoal-600">
                  <Truck className="w-4 h-4 text-violet-600" />
                  <div>
                    <div className="font-medium text-charcoal-900">Free Delivery</div>
                    <div className="text-xs text-charcoal-400">On orders over ₹500</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-charcoal-600">
                  <Shield className="w-4 h-4 text-violet-600" />
                  <div>
                    <div className="font-medium text-charcoal-900">Secure Payment</div>
                    <div className="text-xs text-charcoal-400">100% safe checkout</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-charcoal-600">
                  <Zap className="w-4 h-4 text-violet-600" />
                  <div>
                    <div className="font-medium text-charcoal-900">Express Shipping</div>
                    <div className="text-xs text-charcoal-400">Fast delivery</div>
                  </div>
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
                <div className="relative w-full max-w-md">
                  <div className="absolute inset-0 bg-gradient-to-b from-violet-500/20 to-charcoal-500/10 rounded-3xl blur-xl -z-10"></div>
                  <img
                    src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                    alt="Premium product"
                    className="relative z-10 w-full max-w-md rounded-2xl shadow-premium-lg border border-charcoal-100/50 transform hover:scale-105 transition-transform duration-700 object-cover object-center aspect-[4/5] h-[560px]"
                  />
                </div>
              </div>
              <HeroProductCard
                product={products[0]}
                label="New Arrival"
                position="top-left"
                delay={0.5}
              />
              <HeroProductCard
                product={products[1] || products[0]}
                label="Best Seller"
                position="bottom-right"
                delay={0.6}
              />
              <HeroProductCard
                product={products[2] || products[0]}
                label="Limited"
                position="bottom-left"
                delay={0.7}
              />
            </motion.div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute top-1/4 right-0 w-[600px] h-[400px] bg-charcoal-900/30 rounded-full blur-[100px] -z-10"></div>
      <div className="absolute bottom-0 left-1/4 -translate-x-1/4 w-[500px] h-[350px] bg-violet-500/10 rounded-full blur-[90px] -z-10"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-8">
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
              className="font-display text-4xl md:text-7xl font-bold text-charcoal-900 leading-tight tracking-tight text-balance"
            >
              Shopping, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-charcoal-900">
                Reimagined.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-charcoal-500 text-lg md:text-xl max-w-xl leading-relaxed"
            >
              Discover exceptional products. Experience effortless shopping. Enjoy every moment.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                to="/products"
                className="bg-charcoal-900 text-white px-10 py-5 rounded-2xl font-semibold text-base hover:bg-violet-600 hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-3 text-balance"
              >
                <Play className="w-5 h-5" /> Explore Collection
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Discover What's New
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-6 pt-6 border-t border-charcoal-100/50"
            >
              <div className="flex items-center gap-3 text-sm text-charcoal-600">
                <Truck className="w-4 h-4 text-violet-600" />
                <div>
                  <div className="font-medium text-charcoal-900">Free Delivery</div>
                  <div className="text-xs text-charcoal-400">On orders over ₹500</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-charcoal-600">
                <Shield className="w-4 h-4 text-violet-600" />
                <div>
                  <div className="font-medium text-charcoal-900">Secure Payment</div>
                  <div className="text-xs text-charcoal-400">100% safe checkout</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-charcoal-600">
                <Zap className="w-4 h-4 text-violet-600" />
                <div>
                  <div className="font-medium text-charcoal-900">Express Shipping</div>
                  <div className="text-xs text-charcoal-400">Fast delivery</div>
                </div>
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
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-gradient-to-b from-violet-500/20 to-charcoal-500/10 rounded-3xl blur-xl -z-10"></div>
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                  alt="Premium product"
                  className="relative z-10 w-full max-w-md rounded-2xl shadow-premium-lg border border-charcoal-100/50 transform hover:scale-105 transition-transform duration-700 object-cover object-center aspect-[4/5] h-[560px]"
                />
              </div>
            </div>
            <HeroProductCard
              product={products[0]}
              label="New Arrival"
              position="top-left"
              delay={0.5}
            />
            <HeroProductCard
              product={products[1] || products[0]}
              label="Best Seller"
              position="bottom-right"
              delay={0.6}
            />
            <HeroProductCard
              product={products[2] || products[0]}
              label="Limited"
              position="bottom-left"
              delay={0.7}
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
