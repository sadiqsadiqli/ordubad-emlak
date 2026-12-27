import 'server-only'
import { cache } from 'react'
import { PAGE_SIZE } from './constants'
import { DEMO_LISTINGS, demoSearch } from './demo'
import { DEMO } from './env'
import { publicClient } from './supabase/server'
import type { Filters, Listing, ListingDetail, Pin, SearchResult } from './types'

const PIN_FIELDS = 'id,slug,title,price,deal,lat,lng,images,kind,rooms,area_m2,land_sot'

const params = (f: Filters, limit: number, offset: number) => ({
  p_deal: f.deal, p_kind: f.kind, p_city: f.city, p_q: f.q, p_price_min: f.priceMin, p_price_max: f.priceMax,
  p_rooms: f.rooms, p_area_min: f.areaMin, p_area_max: f.areaMax,
  p_min_lng: f.bbox?.[0], p_min_lat: f.bbox?.[1], p_max_lng: f.bbox?.[2], p_max_lat: f.bbox?.[3],
  p_lat: f.center?.[0], p_lng: f.center?.[1], p_radius_m: f.radius,
  p_sort: f.sort ?? 'new', p_limit: limit, p_offset: offset,
})

export async function searchListings(f: Filters, limit = PAGE_SIZE): Promise<SearchResult> {
  const offset = ((f.page ?? 1) - 1) * limit
  if (DEMO) return demoSearch(f, limit, offset)
  const { data, error } = await publicClient().rpc('search_properties', params(f, limit, offset))
  if (error) throw new Error(`search_properties: ${error.message}`)
  const rows = data as (Listing & { total_count: number })[]
  return { items: rows.map(({ total_count: _, ...l }) => l), total: rows[0]?.total_count ?? 0 }
}

/** Xəritə nişanları: səhifələməsiz, ən çoxu 500 elan. */
export async function searchPins(f: Filters): Promise<Pin[]> {
  if (DEMO) return demoSearch(f, 500, 0).items
  const { data, error } = await publicClient().rpc('search_properties', params(f, 500, 0)).select(PIN_FIELDS)
  if (error) throw new Error(`search_properties: ${error.message}`)
  return data as unknown as Pin[]
}

export const getListing = cache(async (slug: string): Promise<ListingDetail | null> => {
  if (DEMO) return DEMO_LISTINGS.find(l => l.slug === slug) ?? null
  const { data, error } = await publicClient().from('properties')
    .select('*, property_images(key, position)').eq('slug', slug).eq('status', 'active').maybeSingle()
  if (error) throw new Error(error.message)
  return data && withImages(data)
})

type Row = Omit<ListingDetail, 'images'> & { property_images: { key: string; position: number }[] }
export const withImages = ({ property_images, ...row }: Row): ListingDetail =>
  ({ ...row, images: [...property_images].sort((a, b) => a.position - b.position).map(i => i.key) })

export async function similarListings(l: ListingDetail) {
  const { items } = await searchListings({ deal: l.deal, center: [l.lat, l.lng], radius: 50_000, sort: 'near' }, 5)
  return items.filter(i => i.id !== l.id).slice(0, 4)
}

export async function sitemapListings(): Promise<{ slug: string; updated_at: string | null }[]> {
  if (DEMO) return DEMO_LISTINGS.map(l => ({ slug: l.slug, updated_at: l.published_at }))
  const all: { slug: string; updated_at: string }[] = []
  for (let from = 0; from < 45_000; from += 1000) { // Supabase bir sorğuda ən çoxu 1000 sətir qaytarır
    const { data } = await publicClient().from('properties').select('slug, updated_at').eq('status', 'active')
      .order('published_at', { ascending: false }).range(from, from + 999)
    all.push(...(data ?? []))
    if ((data?.length ?? 0) < 1000) break
  }
  return all
}
