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
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/categories?isActive=true')
      .then((res) => {
        const data = res.data
        // Handle both array and {categories} response shapes
        const arr = Array.isArray(data) ? data : data?.categories || []
        setCategories(arr)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <section className="py-12 bg-charcoal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnnouncementBar />
          <TrustStrip />
          <div className="flex flex-col items-center justify-center py-20 gap-8">
            <LoadingSkeleton width="60%" height="32px" className="rounded-full" />
            <LoadingSkeleton width="40%" height="200px" className="rounded-2xl" />
            <LoadingSkeleton width="100%" height="320px" className="rounded-2xl" />
            <LoadingSkeleton width="100%" height="240px" className="rounded-2xl" />
          </div>
        </div>
      </section>
    )
  }

  const displayCategories = categories.slice(0, 6)

  return (
    <section className="bg-charcoal-50 min-h-screen">
      <AnnouncementBar />
      <TrustStrip />
      <Hero />
      <ShopByCategory categories={displayCategories} />
      <FeaturedProducts />
      <SpecialOfferBanner />
      <WhyChooseUs />
      <CustomerExperience />
    </section>
  )
}
