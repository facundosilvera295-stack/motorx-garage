export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  original_price: number | null
  image_url: string | null
  category_id: string | null
  stock: number
  is_available: boolean
  is_offer: boolean
  offer_label: string | null
  created_at: string
  updated_at: string
  category?: Category
}

export interface SiteConfig {
  id: string
  key: string
  value: string
  updated_at: string
}

export interface Order {
  id: string
  customer_name: string | null
  customer_phone: string | null
  customer_email: string | null
  items: { product: Pick<Product, 'id' | 'name' | 'price'>; quantity: number }[]
  total: number
  status: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}
