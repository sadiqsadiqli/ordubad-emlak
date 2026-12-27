import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ListingCard } from '@/components/listing-card'
import { CITIES, KINDS } from '@/lib/constants'
import { searchListings } from '@/lib/data'

export const revalidate = 600
export const dynamicParams = false
export const generateStaticParams = () => Object.keys(CITIES).map(city => ({ city }))
type Props = { params: Promise<{ city: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params, c = CITIES[city]
  return { title: `${c.in} satılan və kirayə evlər`, description: `${c.in} həyət evi, mənzil, torpaq və obyekt elanları. Qiymətlərə və yerə xəritədə baxın.`, alternates: { canonical: `/emlak/${city}` } }
}

export default async function Page({ params }: Props) {
  const { city } = await params, c = CITIES[city]
  if (!c) notFound()
  const { items, total } = await searchListings({ city })
  return (
    <div className="wrap pt-12">
      <h1 className="max-w-3xl text-[clamp(2.250rem,5vw,4rem)] leading-[1.06]">{c.in} satılan və kirayə verilən əmlak</h1>
      <div className="mt-8 flex flex-wrap gap-2.5">
        <Link href={`/elanlar?seher=${city}`} className="btn btn-blue">Xəritədə bax</Link>
        {Object.entries(KINDS).map(([k, v]) => <Link key={k} href={`/elanlar?seher=${city}&emlak=${k}`} className="chip">{v}</Link>)}
      </div>
      {items.length ? <div className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{items.map((l, i) => <ListingCard key={l.id} l={l} eager={i < 2} />)}</div>
        : <div className="mt-12 rounded-[28px] bg-mist p-8"><p className="text-xl font-semibold">{c.in} hələ elan yoxdur</p><p className="mt-1 text-muted">İlk elanı siz yerləşdirə bilərsiniz.</p><Link href="/elan-yerlesdir" className="btn btn-blue mt-5">Elan yerləşdir</Link></div>}
      {total > items.length && <Link href={`/elanlar?seher=${city}&sehife=2`} className="btn btn-soft mt-12">Daha çox elan</Link>}
    </div>
  )
}
