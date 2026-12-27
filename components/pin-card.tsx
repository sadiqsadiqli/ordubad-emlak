import { X } from 'lucide-react'
import Link from 'next/link'
import { price, specs } from '@/lib/format'
import type { Pin } from '@/lib/types'
import { Photo } from './photo'

/** Xəritədə nişana toxunanda açılan kiçik kart. */
export function PinCard({ pin, onClose }: { pin: Pin; onClose: () => void }) {
  return (
    <div className="absolute inset-x-3 bottom-7 z-10 mx-auto flex max-w-md gap-4 rounded-[22px] bg-white p-2.5 pr-12 shadow-[0_4px_24px_rgb(28_43_51/.22)]">
      <div className="size-24 shrink-0 overflow-hidden rounded-[14px] [&_span]:text-[0px]"><Photo src={pin.images[0]} alt="" sizes="96px" /></div>
      <div className="min-w-0 self-center">
        <p className="text-lg font-semibold tracking-tight">{price(pin)}</p>
        <Link href={`/elan/${pin.slug}`} className="line-clamp-2 text-[15px] leading-snug after:absolute after:inset-0 hover:underline">{pin.title}</Link>
        <p className="mt-0.5 truncate text-sm text-muted">{specs({ floor: null, floors_total: null, ...pin }).join(', ')}</p>
      </div>
      <button type="button" onClick={onClose} aria-label="Kartı bağla" className="absolute right-1.5 top-1.5 z-10 grid size-10 place-items-center rounded-full hover:bg-mist"><X size={18} /></button>
    </div>
  )
}
