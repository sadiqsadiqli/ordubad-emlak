'use client'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CITIES, DEFAULT_VIEW, KINDS } from '@/lib/constants'
import { listingsHref } from '@/lib/filters'
import type { Deal, Kind, Pin } from '@/lib/types'
import { MapView } from './map-view'
import { PinCard } from './pin-card'

/** Əsas ekran: üstdəki seçim dəyişdikcə altdakı xəritə dərhal cavab verir. */
export function HeroSearch({ pins }: { pins: Pin[] }) {
  const router = useRouter()
  const [deal, setDeal] = useState<Deal>('sale')
  const [kind, setKind] = useState<Kind | ''>('')
  const [city, setCity] = useState('ordubad')
  const [active, setActive] = useState<string | null>(null)
  const shown = pins.filter(p => p.deal === deal && (!kind || p.kind === kind))
  const pin = shown.find(p => p.id === active)
  const [stable, setStable] = useState({ key: '', pins: shown })
  const key = `${deal}-${kind}`
  if (stable.key !== key) setStable({ key, pins: shown })
  const c = CITIES[city]
  const cell = 'chip-select h-14 w-full min-w-0 rounded-full bg-white pl-5 text-base font-medium hover:bg-mist'

  return (
    <>
      <form onSubmit={e => { e.preventDefault(); router.push(listingsHref({ deal, kind: kind || undefined, city })) }}
        className="relative z-10 mx-auto mt-9 grid max-w-3xl gap-1.5 rounded-[32px] bg-white p-2 shadow-[0_2px_20px_rgb(28_43_51/.14)] md:grid-cols-[auto_1fr_1fr_auto] md:rounded-full">
        <fieldset className="grid grid-cols-2 rounded-full bg-mist p-1">
          <legend className="sr-only">Elan növü</legend>
          {([['sale', 'Almaq'], ['rent', 'Kirayə']] as const).map(([v, t]) => (
            <label key={v} className="grid h-12 cursor-pointer place-items-center rounded-full px-5 font-medium has-checked:bg-white has-checked:text-blue-deep has-focus-visible:outline-3 has-focus-visible:outline-blue">
              <input type="radio" name="nov" className="sr-only" checked={deal === v} onChange={() => setDeal(v)} />{t}
            </label>
          ))}
        </fieldset>
        <select aria-label="Şəhər" value={city} onChange={e => setCity(e.target.value)} className={cell}>
          {Object.entries(CITIES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
        </select>
        <select aria-label="Əmlak növü" value={kind} onChange={e => setKind(e.target.value as Kind | '')} className={cell}>
          <option value="">Hər növ əmlak</option>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn btn-blue h-14 px-7 text-base"><Search size={19} />Axtar</button>
      </form>
      <div className="relative -mx-2 mt-8 h-[min(560px,68vh)] overflow-hidden rounded-[32px] sm:mx-0">
        <MapView pins={stable.pins} activeId={active} onPin={setActive} wheel={false} label="Elanların xəritəsi"
          view={{ center: city === 'ordubad' ? DEFAULT_VIEW.center : [c.lat, c.lng], zoom: c.zoom, key: city }} />
        {pin && <PinCard pin={pin} onClose={() => setActive(null)} />}
      </div>
    </>
  )
}
