import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import AnnouncementBar from '@/components/AnnouncementBar'
import TrustStrip from '@/components/TrustStrip'
import Hero from '@/components/Hero'
import ShopByCategory from '@/components/CategoryCard'
import FeaturedProducts from '@/components/FeaturedProducts'
import SpecialOfferBanner from '@/components/SpecialOfferBanner'
import WhyChooseUs from '@/components/WhyChooseUs'
import CustomerExperience from '@/components/CustomerExperience'
import type { Category } from '@/types'

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/categories?isActive=true')
      .then((res) => {
        const data = res.data
        const arr = Array.isArray(data) ? data : data?.categories || []
        setCategories(arr)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const displayCategories = categories.slice(0, 6)

  return (
    <div className="bg-charcoal-50 min-h-screen flex flex-col">
      <AnnouncementBar />
      <Hero />
      <TrustStrip />
      <ShopByCategory categories={displayCategories} />
      <FeaturedProducts />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <SpecialOfferBanner />
      </div>
      <WhyChooseUs />
      <CustomerExperience />
    </div>
  )
}