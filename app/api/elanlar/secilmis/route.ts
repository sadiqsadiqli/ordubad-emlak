import { NextResponse } from 'next/server'
import { getListing } from '@/lib/data'

/** Brauzerdə saxlanan seçilmiş elanların kartları. Bağlanmış elanlar cavaba düşmür. */
export async function GET(req: Request) {
  const slugs = (new URL(req.url).searchParams.get('s') ?? '').split(',').filter(s => /^[a-z0-9-]{3,90}$/.test(s)).slice(0, 48)
  const items = (await Promise.all(slugs.map(s => getListing(s).catch(() => null)))).filter(l => l !== null)
    .map(({ contact_phone: _p, contact_name: _n, owner_id: _o, description: _d, ...l }) => l)
  return NextResponse.json({ items })
}
