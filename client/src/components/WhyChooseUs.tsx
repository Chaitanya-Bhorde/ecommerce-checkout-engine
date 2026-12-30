import { motion } from 'framer-motion'
import { ShieldCheck, Truck, RefreshCw, Headset } from 'lucide-react'

interface Feature {
  icon: React.ElementType
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: ShieldCheck,
    title: 'Secure Checkout',
    description: 'Encrypted payments powered by Razorpay with instant order confirmation.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Track your order from placement to delivery with live status updates.',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: 'Hassle-free 30-day return policy on all eligible orders.',
  },
  {
    icon: Headset,
    title: '24/7 Support',
    description: 'AI-powered assistant and dedicated customer care whenever you need help.',
  },
]

export default function WhyChooseUs() {
  return (
    <section className="py-20 bg-white border-y border-charcoal-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-charcoal-900 tracking-tight mb-4">
            Why Choose NovaCart
          </h2>
          <p className="text-charcoal-500 text-lg max-w-2xl mx-auto">
            Built for shoppers who value quality, speed, and peace of mind.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="p-8 rounded-2xl border border-charcoal-100 bg-white hover:shadow-premium transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 mb-5 group-hover:bg-violet-600 group-hover:text-white transition-colors duration-300">
                <feature.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-charcoal-900 mb-3">{feature.title}</h3>
              <p className="text-charcoal-500 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}