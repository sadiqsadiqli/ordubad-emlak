import { NextResponse } from 'next/server'
import { searchListings, searchPins } from '@/lib/data'
import { parseFilters } from '@/lib/filters'

/** Xəritə hərəkət edəndə və filtr dəyişəndə siyahını və nişanları yeniləyir. */
export async function GET(req: Request) {
  const f = parseFilters(new URL(req.url).searchParams)
  try {
    const [result, pins] = await Promise.all([searchListings(f), searchPins(f)])
    return NextResponse.json({ ...result, pins }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Axtarış alınmadı' }, { status: 500 })
  }
}
