import { parseFilters } from './filters'
import type { Listing, Pin, SearchResult } from './types'

/** GitHub Pages-də server yoxdur: STATIC versiyada axtarış nümunə elanlar üzərində brauzerdə gedir. */
export const STATIC = process.env.NEXT_PUBLIC_STATIC === '1'
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export type ListingsData = SearchResult & { pins: Pin[] }

export async function fetchListings(query: string, signal?: AbortSignal): Promise<ListingsData> {
  if (STATIC) {
    const { demoSearch } = await import('./demo'), f = parseFilters(new URLSearchParams(query))
    return { ...demoSearch(f, 24, ((f.page ?? 1) - 1) * 24), pins: demoSearch(f, 500, 0).items }
  }
  const r = await fetch(`/api/elanlar?${query}`, { signal })
  if (!r.ok) throw new Error('Axtarış alınmadı')
  return r.json()
}

export async function fetchFavorites(slugs: string, signal?: AbortSignal): Promise<Listing[]> {
  if (STATIC) return (await import('./demo')).DEMO_LISTINGS.filter(l => slugs.split(',').includes(l.slug))
  const r = await fetch(`/api/elanlar/secilmis?s=${slugs}`, { signal })
  return (await r.json()).items
}

/** Explorer-in ünvan sətrinə özünün yazdığı son sorğu (statik versiya bunu naviqasiyadan ayırır). */
export const own = { query: null as string | null }
