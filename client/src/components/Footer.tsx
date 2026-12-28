import { Link } from 'react-router-dom'
import { Mail, Phone, Globe, Share2, MessageCircle } from 'lucide-react'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-charcoal-900 text-white border-t border-charcoal-800 mt-auto">
      <div className="section-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                <span className="text-white font-bold text-sm">N</span>
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">NovaCart</span>
            </div>
            <p className="text-charcoal-400 text-sm leading-relaxed max-w-xs mb-6">
              Discover. Shop. Experience. Premium e-commerce with intelligent checkout and real-time updates.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center hover:bg-violet-600 transition-colors">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center hover:bg-violet-600 transition-colors">
                <Share2 className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center hover:bg-violet-600 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-charcoal-200 uppercase tracking-wider mb-6">Shop</h4>
            <ul className="space-y-3">
              <li><Link to="/products" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">All Products</Link></li>
              <li><Link to="/categories" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">Categories</Link></li>
              <li><Link to="/cart" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">Cart</Link></li>
              <li><Link to="/wishlist" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-charcoal-200 uppercase tracking-wider mb-6">Support</h4>
            <ul className="space-y-3">
              <li>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-charcoal-500 mt-0.5" />
                  <span className="text-charcoal-400 text-sm">support@novacart.com</span>
                </div>
              </li>
              <li>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-charcoal-500 mt-0.5" />
                  <span className="text-charcoal-400 text-sm">+1 (555) 123-4567</span>
                </div>
              </li>
              <li><Link to="/chat" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">AI Assistant</Link></li>
              <li><Link to="/privacy" className="text-charcoal-400 text-sm hover:text-violet-400 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-charcoal-200 uppercase tracking-wider mb-6">Newsletter</h4>
            <p className="text-charcoal-400 text-sm mb-4">Subscribe for exclusive offers and early access to new collections.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-charcoal-800 border border-charcoal-600 rounded-xl text-white placeholder:text-charcoal-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
              <button className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-3 rounded-xl transition-colors">
                →
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-charcoal-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-charcoal-500 text-sm">
            © {currentYear} NovaCart. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-charcoal-400 text-sm hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="text-charcoal-400 text-sm hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer