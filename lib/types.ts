export type Deal = 'sale' | 'rent'
export type Kind = 'apartment' | 'house' | 'land' | 'commercial' | 'office'
export type Status = 'pending' | 'active' | 'paused' | 'closed' | 'rejected'
export type Sort = 'new' | 'price_asc' | 'price_desc' | 'near'

/** Kart və xəritə üçün lazım olan sahələr (search_properties RPC-nin nəticəsi). */
export type Listing = {
  id: string; slug: string; title: string; deal: Deal; kind: Kind; price: number
  rooms: number | null; area_m2: number | null; land_sot: number | null
  floor: number | null; floors_total: number | null
  city: string; district: string; lat: number; lng: number
  features: string[]; published_at: string | null; images: string[]; distance_m?: number | null
}

export type ListingDetail = Listing & {
  description: string; address: string; contact_name: string; contact_phone: string
  status: Status; views: number; created_at: string; owner_id: string
}

export type Pin = Pick<Listing, 'id' | 'slug' | 'title' | 'price' | 'deal' | 'lat' | 'lng' | 'images' | 'kind' | 'rooms' | 'area_m2' | 'land_sot'>

export type Filters = {
  deal?: Deal; kind?: Kind; city?: string; q?: string
  priceMin?: number; priceMax?: number; rooms?: number[]; areaMin?: number; areaMax?: number
  /** [minLng, minLat, maxLng, maxLat] */
  bbox?: [number, number, number, number]
  center?: [number, number]; radius?: number
  sort?: Sort; page?: number
}
export type SearchResult = { items: Listing[]; total: number }
