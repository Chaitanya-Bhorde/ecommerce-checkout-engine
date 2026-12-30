import { motion } from 'framer-motion'
import { ShieldCheck, Truck, RefreshCw, Headset } from 'lucide-react'

export default function TrustStrip() {
  const features = [
    { icon: ShieldCheck, label: 'Secure Checkout', desc: 'Encrypted Razorpay payments' },
    { icon: Truck, label: 'Fast Delivery', desc: 'Quick shipping to your door' },
    { icon: RefreshCw, label: 'Easy Returns', desc: 'Hassle-free 30-day policy' },
    { icon: Headset, label: '24/7 Support', desc: 'Dedicated customer care' },
  ]

  return (
    <section className="bg-charcoal-900 text-white py-12 border-b border-charcoal-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="flex items-start gap-4 p-4 rounded-2xl bg-charcoal-800/50 border border-charcoal-700/50"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400">
                <feature.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white text-sm mb-1">{feature.label}</h3>
                <p className="text-xs text-charcoal-400">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}