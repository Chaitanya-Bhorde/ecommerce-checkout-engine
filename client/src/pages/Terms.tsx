import { motion } from 'framer-motion'

export default function Terms() {
  return (
    <div className="py-12 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-charcoal-900 mb-6 tracking-tight">Terms of Service</h1>
        <div className="prose prose-charcoal max-w-none space-y-4 text-charcoal-600 leading-relaxed">
          <p>By using NovaCart, you agree to these terms. Please read them carefully.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Use of Service</h2>
          <p>You may use our service for lawful purposes only. You are responsible for maintaining the security of your account.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Orders and Payments</h2>
          <p>All orders are subject to availability. Payment is processed securely via Razorpay. Prices are in Indian Rupees (INR).</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Returns and Refunds</h2>
          <p>We offer a 30-day return policy for eligible items. Refunds are processed according to our return policy.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Contact Us</h2>
          <p>For questions about these terms, contact us at support@novacart.com.</p>
        </div>
      </motion.div>
    </div>
  )
}
