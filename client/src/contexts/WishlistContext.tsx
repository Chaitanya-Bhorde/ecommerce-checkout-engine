import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'

interface WishlistContextType {
  wishlistItems: Set<string>
  wishlistCount: number
  loading: boolean
  fetchWishlist: () => Promise<void>
  toggleWishlist: (productId: string) => Promise<void>
  isInWishlist: (productId: string) => boolean
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth()
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const wishlistCount = wishlistItems.size

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlistItems(new Set())
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await api.get('/wishlist')
      const items = res.data?.wishlist?.items || []
      setWishlistItems(new Set(items.map((i: any) => i.product?._id || i._id)))
    } catch {
      setWishlistItems(new Set())
    } finally {
      setLoading(false)
    }
  }, [user])

  const toggleWishlist = useCallback(async (productId: string) => {
    if (!user) return
    const currentlyInWishlist = wishlistItems.has(productId)
    const optimistic = new Set(wishlistItems)
    if (currentlyInWishlist) optimistic.delete(productId)
    else optimistic.add(productId)
    setWishlistItems(optimistic)

    try {
      if (currentlyInWishlist) {
        await api.delete(`/wishlist/remove/${productId}`)
        toast({ type: 'success', title: 'Removed from wishlist' })
      } else {
        await api.post('/wishlist/add', { productId: productId })
        toast({ type: 'success', title: 'Added to wishlist' })
      }
    } catch {
      // Revert optimistic update on failure
      setWishlistItems(wishlistItems)
      toast({ type: 'error', title: 'Failed', message: 'Could not update wishlist' })
    }
  }, [wishlistItems])

  const isInWishlist = useCallback((productId: string) => wishlistItems.has(productId), [wishlistItems])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  return (
    <WishlistContext.Provider value={{ wishlistItems, wishlistCount, loading, fetchWishlist, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
