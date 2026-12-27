import { Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ContactCard } from '@/components/contact-card'
import { Gallery } from '@/components/gallery'
import { ListingCard } from '@/components/listing-card'
import { StaticMap } from '@/components/static-map'
import { CITIES, DEALS, FEATURES, KINDS } from '@/lib/constants'
import { getListing, similarListings } from '@/lib/data'
import { DEMO_LISTINGS } from '@/lib/demo'
import { DEMO, SITE_URL } from '@/lib/env'
import { cityName, date, num, place, price, specs } from '@/lib/format'
import { imageUrl } from '@/lib/images'

// ISR: səhifə ilk açılışda yaradılır, 5 dəqiqədən bir yenilənir; elan dəyişəndə revalidatePath dərhal təzələyir.
export const revalidate = 300
export const generateStaticParams = async () => (DEMO ? DEMO_LISTINGS.map(l => ({ slug: l.slug })) : [])

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await getListing((await params).slug)
  if (!l) return { title: 'Elan tapılmadı', robots: { index: false } }
  const title = `${l.title}, ${price(l)}`
  const description = [KINDS[l.kind], DEALS[l.deal], ...specs(l), place(l)].join(', ') + '. ' + l.description.replace(/\s+/g, ' ').slice(0, 90)
  return {
    title, description, alternates: { canonical: `/elan/${l.slug}` },
    openGraph: { title, description, url: `/elan/${l.slug}`, type: 'article', images: l.images[0] ? [{ url: imageUrl(l.images[0]) }] : undefined },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function Page({ params }: Props) {
  const l = await getListing((await params).slug)
  if (!l) notFound()
  const similar = await similarListings(l)
  const url = `${SITE_URL}/elan/${l.slug}`
  const city = CITIES[l.city]
  const jsonLd = [{
    '@context': 'https://schema.org', '@type': 'RealEstateListing', name: l.title, description: l.description, url, datePosted: l.published_at,
    image: l.images.map(i => imageUrl(i)),
    offers: { '@type': 'Offer', price: l.price, priceCurrency: 'AZN', availability: 'https://schema.org/InStock', businessFunction: `http://purl.org/goodrelations/v1#${l.deal === 'sale' ? 'Sell' : 'LeaseOut'}` },
    contentLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: cityName(l.city), streetAddress: l.address || l.district || undefined, addressCountry: 'AZ' }, geo: { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng } },
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Elanlar', item: `${SITE_URL}/elanlar` },
      { '@type': 'ListItem', position: 2, name: cityName(l.city), item: `${SITE_URL}/emlak/${l.city}` },
      { '@type': 'ListItem', position: 3, name: l.title, item: url }],
  }]
  const facts = [
    ['Əmlak növü', KINDS[l.kind]], ['Elan növü', DEALS[l.deal]], ['Otaq sayı', l.rooms], ['Sahə', l.area_m2 && `${num(l.area_m2)} m²`],
    ['Torpaq', l.land_sot && `${num(l.land_sot)} sot`], ['Mərtəbə', l.floor && (l.floors_total ? `${l.floor} / ${l.floors_total}` : l.floor)],
    ['1 m² qiyməti', l.deal === 'sale' && l.area_m2 && l.kind !== 'land' && `${num(Math.round(l.price / l.area_m2))} ₼`], ['Yerləşdirilib', date(l.published_at)],
  ].filter(f => f[1])

  const contact = <>
    <ContactCard id={l.id} slug={l.slug} title={l.title} name={l.contact_name} tel={l.contact_phone} />
    <p className="mt-5 text-sm text-muted">Əmlaka baxmadan və sənədi yoxlamadan beh göndərməyin.</p>
  </>

  return (
    <article className="wrap pt-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Yol" className="mb-4 flex gap-2 text-[15px] text-muted [&_a:hover]:underline"><Link href="/elanlar">Elanlar</Link>/<Link href={`/emlak/${l.city}`}>{cityName(l.city)}</Link></nav>
      <Gallery images={l.images} title={l.title} />
      <div className="mt-9 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h1 className="text-[clamp(1.750rem,3.600vw,2.750rem)] leading-[1.12]">{l.title}</h1>
          <p className="mt-3 text-lg text-muted">{[l.address, place(l)].filter(Boolean).join(', ')}</p>
          <div className="mt-6 lg:hidden"><p className="mb-4 text-3xl font-semibold tracking-[-0.02em]">{price(l)}</p>{contact}</div>
          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-6 rounded-[28px] bg-mist p-7 sm:grid-cols-4">
            {facts.map(([k, v]) => <div key={String(k)}><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 text-lg font-semibold tracking-[-0.01em]">{v}</dd></div>)}
          </dl>
          <section className="mt-12"><h2 className="text-2xl">Təsvir</h2><p className="mt-4 max-w-[68ch] whitespace-pre-line text-[17px] leading-relaxed">{l.description}</p></section>
          {l.features.length > 0 && <section className="mt-12"><h2 className="text-2xl">Üstünlüklər</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">{l.features.map(f => <li key={f} className="flex items-center gap-3 text-[17px]"><Check size={20} className="text-blue" aria-hidden="true" />{FEATURES[f] ?? f}</li>)}</ul></section>}
          <section className="mt-12"><h2 className="text-2xl">Yeri</h2>
            <div className="mt-4 h-96 overflow-hidden rounded-[28px]"><StaticMap lat={l.lat} lng={l.lng} /></div>
            <Link className="btn btn-soft mt-4" href={`/elanlar?merkez=${l.lat},${l.lng}&radius=3000&sira=near`}>3 km radiusda digər elanlar</Link></section>
        </div>
        <aside className="max-lg:hidden"><div className="rounded-[28px] p-6 shadow-[0_2px_24px_rgb(28_43_51/.14)] lg:sticky lg:top-24">
          <p className="mb-5 text-4xl font-semibold tracking-[-0.03em]">{price(l)}</p>
          {contact}
        </div></aside>
      </div>
      {similar.length > 0 && <section className="mt-20"><h2 className="text-3xl">Yaxınlıqda {l.deal === 'rent' ? 'kirayə verilənlər' : 'satılanlar'}</h2>
        <div className="mt-7 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{similar.map(s => <ListingCard key={s.id} l={s} />)}</div></section>}
      {city && <Link href={`/emlak/${l.city}`} className="btn btn-soft mt-12">{city.in} bütün elanlar</Link>}
    </article>
  )
}
