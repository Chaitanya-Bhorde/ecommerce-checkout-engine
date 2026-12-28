import { motion } from 'framer-motion'
import { Star } from 'lucide-react'

interface Testimonial {
  name: string
  role: string
  text: string
  rating: number
}

const testimonials: Testimonial[] = [
  {
    name: 'Demo Shopper',
    role: 'Verified Customer',
    text: 'The checkout experience is incredibly smooth. I love the real-time order updates and secure payment flow.',
    rating: 5,
  },
  {
    name: 'Demo Shopper',
    role: 'Verified Customer',
    text: 'Great product curation and fast delivery. The wishlist feature makes it easy to save items for later.',
    rating: 5,
  },
  {
    name: 'Demo Shopper',
    role: 'Verified Customer',
    text: 'NovaCart makes online shopping effortless. The AI assistant helped me find exactly what I needed.',
    rating: 4,
  },
]

export default function CustomerExperience() {
  return (
    <section className="py-16 bg-charcoal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-charcoal-900 tracking-tight">Customer Experience</h2>
          <p className="text-charcoal-500 text-lg mt-3 max-w-2xl mx-auto">Hear from our community. Content shown is illustrative demo data.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="p-8 rounded-2xl border border-charcoal-100 bg-white"
            >
              <div className="flex items-center gap-2 mb-5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${star <= t.rating ? 'text-amber-500 fill-amber-500' : 'text-charcoal-200'}`}
                  />
                ))}
              </div>
              <p className="text-charcoal-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-charcoal-200 flex items-center justify-center text-xs font-semibold text-charcoal-700">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-charcoal-900">{t.name}</div>
                  <div className="text-xs text-charcoal-500">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
