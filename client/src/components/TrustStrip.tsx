import { motion } from 'framer-motion'
import { ShieldCheck, Truck, RefreshCw, Headset } from 'lucide-react'

export default function TrustStrip() {
  const features = [
    { icon: ShieldCheck, label: 'Secure Checkout', desc: 'Encrypted payments with Razorpay' },
    { icon: Truck, label: 'Fast Delivery', desc: 'Quick, reliable shipping to your door' },
    { icon: RefreshCw, label: 'Easy Returns', desc: 'Hassle-free 30-day return policy' },
    { icon: Headset, label: 'Customer Support', desc: '24/7 assistance whenever you need' },
  ]

  return (
    <div className="bg-charcoal-900 border-y border-charcoal-800 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {features.map((feature, i) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-violet-600/20 flex items-center justify-center text-violet-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                <feature.icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-white">{feature.label}</h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
