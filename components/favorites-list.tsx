'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { fetchFavorites } from '@/lib/api'
import type { Listing } from '@/lib/types'
import { useFavorites } from './favorite'
import { ListingCard } from './listing-card'

export function FavoritesList() {
  const slugs = useFavorites(), key = slugs.slice(0, 48).join(',')
  const [items, setItems] = useState<Listing[] | null>(null)
  useEffect(() => {
    if (!key) return setItems([])
    const c = new AbortController()
    fetchFavorites(key, c.signal).then(setItems).catch(() => {})
    return () => c.abort()
  }, [key])
  if (!items) return <p role="status" className="mt-8 text-muted">Yüklənir…</p>
  const shown = items.filter(i => slugs.includes(i.slug))
  if (!shown.length) return <div className="mt-10 rounded-[28px] bg-mist p-8"><p className="text-xl font-semibold">Hələ heç nə seçməmisiniz</p><p className="mt-1 text-muted">Bəyəndiyiniz elanda ürəyə toxunun, burada görünəcək.</p><Link href="/elanlar" className="btn btn-blue mt-5">Elanlara bax</Link></div>
  return <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{shown.map(l => <ListingCard key={l.id} l={l} />)}</div>
}
