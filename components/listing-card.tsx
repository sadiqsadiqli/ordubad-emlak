import Link from 'next/link'
import { distance, place, price, specs } from '@/lib/format'
import type { Listing } from '@/lib/types'
import { Favorite } from './favorite'
import { Photo } from './photo'

export function ListingCard({ l, eager, sizes = '(min-width: 1200px) 320px, (min-width: 640px) 45vw, 92vw' }: { l: Listing; eager?: boolean; sizes?: string }) {
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
        <Photo src={l.images[0]} alt="" sizes={sizes} eager={eager} />
        <div className="absolute right-2.5 top-2.5 z-10"><Favorite slug={l.slug} /></div>
      </div>
      <p className="mt-3.5 text-xl font-semibold tracking-[-0.02em]">{price(l)}</p>
      <h3 className="mt-1 text-base leading-snug tracking-normal">
        <Link href={`/elan/${l.slug}`} className="line-clamp-2 after:absolute after:inset-0 after:rounded-[22px] group-hover:underline">{l.title}</Link>
      </h3>
      <p className="mt-1.5 text-[15px] text-muted">{specs(l).join(', ')}</p>
      <p className="text-[15px] text-muted">{place(l)}{l.distance_m != null && ` (${distance(l.distance_m)} məsafədə)`}</p>
    </article>
  )
}
