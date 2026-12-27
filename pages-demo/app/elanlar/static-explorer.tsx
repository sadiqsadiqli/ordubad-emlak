'use client'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Explorer } from '@/components/explorer'
import { fetchListings, own, type ListingsData } from '@/lib/api'
import { parseFilters, toQuery } from '@/lib/filters'

export function StaticExplorer() {
  const query = toQuery(parseFilters(new URLSearchParams(useSearchParams().toString())))
  const [view, setView] = useState<{ query: string; data: ListingsData } | null>(null)
  useEffect(() => {
    if (own.query === query) return // ünvanı Explorer özü dəyişib
    own.query = null
    fetchListings(query).then(data => setView({ query, data }))
  }, [query])
  useEffect(() => () => { own.query = null }, [])
  return view ? <Explorer key={view.query} filters={parseFilters(new URLSearchParams(view.query))} initial={view.data} /> : <div className="min-h-dvh" />
}
