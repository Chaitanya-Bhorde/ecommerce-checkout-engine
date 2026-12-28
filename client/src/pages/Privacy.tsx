import { motion } from 'framer-motion'

export default function Privacy() {
  return (
    <div className="py-12 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-charcoal-900 mb-6 tracking-tight">Privacy Policy</h1>
        <div className="prose prose-charcoal max-w-none space-y-4 text-charcoal-600 leading-relaxed">
          <p>At NovaCart, we value your privacy. This policy describes how we collect, use, and protect your personal information.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Information We Collect</h2>
          <p>We collect information you provide when creating an account, placing an order, or contacting us. This includes name, email, shipping address, and payment details.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">How We Use Your Information</h2>
          <p>We use your information to process orders, provide customer support, and improve our services. We do not sell your personal information to third parties.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Data Security</h2>
          <p>We implement industry-standard security measures to protect your data. Payment information is processed securely via Razorpay.</p>
          <h2 className="text-xl font-semibold text-charcoal-900 mt-6">Contact Us</h2>
          <p>If you have questions about this privacy policy, please contact us at support@novacart.com.</p>
        </div>
      </motion.div>
    </div>
  )
}
