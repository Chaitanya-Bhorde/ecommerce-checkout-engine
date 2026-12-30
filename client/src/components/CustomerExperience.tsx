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
    name: 'Aarav Sharma',
    role: 'Verified Customer',
    text: 'The checkout experience is incredibly smooth. I love the real-time order updates and secure Razorpay payment flow.',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Verified Customer',
    text: 'Great product curation and fast delivery. The wishlist feature makes it easy to save items for later.',
    rating: 5,
  },
  {
    name: 'Rahul Verma',
    role: 'Verified Customer',
    text: 'NovaCart makes online shopping effortless. The design is stunning and customer service is top-tier.',
    rating: 5,
  },
]

export default function CustomerExperience() {
  return (
    <section className="py-20 bg-charcoal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-charcoal-900 tracking-tight mb-4">
            Loved by Thousands
          </h2>
          <p className="text-charcoal-500 text-lg max-w-2xl mx-auto">
            Here's what our community has to say about their shopping experience.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="p-8 rounded-2xl border border-charcoal-100 bg-white shadow-sm hover:shadow-premium transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= t.rating ? 'text-amber-500 fill-amber-500' : 'text-charcoal-200'}`}
                    />
                  ))}
                </div>
                <p className="text-charcoal-600 text-base leading-relaxed mb-8 italic">"{t.text}"</p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-charcoal-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-charcoal-900 flex items-center justify-center text-sm font-bold text-white shadow-md">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-display font-semibold text-charcoal-900">{t.name}</div>
                  <div className="text-xs text-charcoal-400">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}