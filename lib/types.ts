import type { Database } from '@/lib/supabase/database.types'

type Enums = Database['public']['Enums']
export type Condition = Enums['card_condition']
export type Language = Enums['card_language']
export type Finish = Enums['card_finish']
export type Grader = Enums['grader']
export type OrderStatus = Enums['order_status']
export type PaymentMethod = Enums['payment_method']

export type Paged<T> = { total: number; items: T[] }

export type CardTileData = {
  id: string
  slug: string
  name: string
  number: string
  rarity: string | null
  image_url: string | null
  set_code: string
  set_name: string
  set_slug: string
  game_slug: string
  game_name: string
  game_color: string
  price: number
  condition: Condition
  language: Language
  finish: Finish
  available: number
  variants: number
}

export type ProductTileData = {
  id: string
  slug: string
  name: string
  kind: 'sealed' | 'accessory'
  image_url: string | null
  game_slug: string | null
  game_name: string | null
  game_color: string | null
  set_code: string | null
  price: number
  available: number
}

export type GradedTileData = {
  id: string
  grader: Grader
  grade: number
  cert_number: string
  price: number
  status: 'available' | 'reserved'
  language: Language
  front_image_url: string | null
  name: string
  number: string
  card_slug: string
  image_url: string | null
  rarity: string | null
  set_code: string
  set_name: string
  game_slug: string
  game_name: string
  game_color: string
}

export type CardDetail = {
  id: string
  slug: string
  name: string
  number: string
  rarity: string | null
  image_url: string | null
  set: {
    code: string
    slug: string
    name: string
    release_date: string | null
    total_cards: number | null
  }
  game: { slug: string; name: string; color: string }
  listings: {
    id: string
    condition: Condition
    language: Language
    finish: Finish
    first_edition: boolean
    price: number
    compare_at_price: number | null
    available: number
    max_per_customer: number | null
  }[]
  graded: {
    id: string
    grader: Grader
    grade: number
    cert_number: string
    price: number
    status: 'available' | 'reserved'
    front_image_url: string | null
  }[]
  other_printings: {
    slug: string
    name: string
    number: string
    rarity: string | null
    set_code: string
    set_name: string
    image_url: string | null
  }[]
}

export type ProductDetail = {
  id: string
  slug: string
  name: string
  kind: 'sealed' | 'accessory'
  description: string | null
  image_url: string | null
  game: { slug: string; name: string; color: string } | null
  set: { code: string; name: string; release_date: string | null } | null
  listings: {
    id: string
    language: Language
    price: number
    compare_at_price: number | null
    available: number
    max_per_customer: number | null
  }[]
}

export type GradedDetail = {
  id: string
  grader: Grader
  grade: number
  cert_number: string
  language: Language
  price: number
  status: 'available' | 'reserved' | 'sold'
  note: string | null
  front_image_url: string | null
  back_image_url: string | null
  card: {
    slug: string
    name: string
    number: string
    rarity: string | null
    image_url: string | null
  }
  set: { code: string; name: string }
  game: { slug: string; name: string; color: string }
}

export type Facets = {
  rarities: string[]
  sets: { slug: string; code: string; name: string }[]
  max_price: number | null
}

export type Suggestion = {
  type: 'card' | 'product'
  name: string
  slug: string
  meta: string
  image_url: string | null
}

export type Game = { id: string; slug: string; name: string; color: string }

export type OrderSnapshot = {
  kind: 'single' | 'sealed' | 'accessory' | 'graded'
  name: string
  slug?: string
  set_code?: string
  number?: string
  condition?: Condition
  language?: Language
  finish?: Finish
  first_edition?: boolean
  grader?: Grader
  grade?: number
  cert_number?: string
  image_url?: string
}
