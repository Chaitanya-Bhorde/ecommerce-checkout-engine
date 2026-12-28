export interface Product {
  _id: string
  name: string
  description: string
  price: number
  stock: number
  images: string[]
  category: {
    _id: string
    name: string
    slug: string
  }
  isActive: boolean
  rating?: number
  reviews?: number
  createdAt?: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  image?: string
  isActive: boolean
}

export interface CartItem {
  _id: string
  product: Product | string
  quantity: number
  price: number
}

export interface Cart {
  _id: string
  user: string
  items: CartItem[]
  totalAmount: number
  totalItems: number
}

export interface Order {
  _id: string
  user: string
  items: Array<{
    _id?: string
    product: Product | string
    name: string
    quantity: number
    price: number
    image?: string | null
  }>
  subtotal: number
  tax: number
  shipping: number
  total: number
  status: string
  paymentMethod: 'razorpay' | 'cod'
  payment: {
    method?: string
    razorpayOrderId?: string
    razorpayPaymentId?: string
    status?: string
  }
  shippingAddress: {
    address: string
    city: string
    state: string
    zipCode: string
    country: string
    phone: string
  }
  deliveryProgress: number
  statusHistory: Array<{
    status: string
    changedAt: string
    note?: string
    deliveryProgress: number
  }>
  createdAt: string
  updatedAt: string
}

export interface User {
  _id: string
  name: string
  email: string
  role: 'customer' | 'admin'
}

export interface NotificationItem {
  _id: string
  type: string
  title: string
  message: string
  read: boolean
  createdAt: string
  data?: Record<string, any>
}

export interface ApiResponse<T = any> {
  success?: boolean
  data?: T
  message?: string
  errors?: any[]
}