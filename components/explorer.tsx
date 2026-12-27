'use client'
import { CircleDot, List, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CITIES, DEFAULT_VIEW, KINDS, PAGE_SIZE, SORTS } from '@/lib/constants'
import { listingsHref, toQuery } from '@/lib/filters'
import { distance, num } from '@/lib/format'
import { BASE, STATIC, fetchListings, own, type ListingsData } from '@/lib/api'
import type { Deal, Filters, Kind, Sort } from '@/lib/types'
import { ListingCard } from './listing-card'
import { MapView, type Bbox } from './map-view'
import { PinCard } from './pin-card'

export function Explorer({ initial, filters }: { initial: ListingsData; filters: Filters }) {
  const [f, setF] = useState(filters)
  const [data, setData] = useState(initial)
  const [state, setState] = useState<'ok' | 'loading' | 'error'>('ok')
  const [active, setActive] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [fit, setFit] = useState('ilk')
  const loaded = useRef(toQuery(filters))
  const top = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDialogElement>(null)

  const query = toQuery(f)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (query === loaded.current && !retry) return
    const ctrl = new AbortController()
    setState('loading')
    const t = setTimeout(async () => {
      try {
        const next = await fetchListings(query, ctrl.signal)
        if (ctrl.signal.aborted) return
        setData(next); setState('ok'); setFit(query); loaded.current = query
        own.query = query
        window.history.replaceState(null, '', BASE + (STATIC ? listingsHref(f).replace('/elanlar', '/elanlar/') : listingsHref(f)))
      } catch { if (!ctrl.signal.aborted) setState('error') }
    }, 250)
    return () => { clearTimeout(t); ctrl.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, retry])

  /** Filtr dəyişəndə səhifə 1-ə qayıdır. Şəhər dəyişəndə köhnə ərazi də silinir. */
  const patch = useCallback((p: Partial<Filters>) => setF(o => ({ ...o, page: 1, ...('city' in p ? { bbox: undefined, center: undefined, radius: undefined } : {}), ...p })), [])
  const goto = (page: number) => { setF(o => ({ ...o, page })); top.current?.scrollIntoView() }
  const onMove = useCallback((bbox: Bbox) => { setF(o => (o.center ? o : { ...o, bbox, page: 1 })) }, [])
  const pick = (c: [number, number]) => { if (picking || f.center) { patch({ center: c, radius: f.radius ?? 3000, bbox: undefined, sort: 'near' }); setPicking(false) } }

  const pin = data.pins.find(p => p.id === active)
  const pages = Math.ceil(data.total / PAGE_SIZE), page = f.page ?? 1
  const more = [f.areaMin || f.areaMax, f.rooms, f.q, f.priceMin || f.priceMax].filter(Boolean).length
  const view = useMemo(() => {
    const c = f.center ? { lat: f.center[0], lng: f.center[1], zoom: 13 } : f.city ? CITIES[f.city] : null
    return c ? { center: [c.lat, c.lng] as [number, number], zoom: c.zoom, key: f.center ? undefined : f.city } : { ...DEFAULT_VIEW, key: undefined }
  }, [f.city, f.center])
  const clear = () => setF({ sort: f.sort === 'near' ? undefined : f.sort })
  const any = Boolean(toQuery({ ...f, sort: undefined, page: undefined }))
  const title = !f.city && !f.kind && !f.deal ? 'Bütün elanlar' : `${f.city ? CITIES[f.city].in + ' ' : ''}${f.deal === 'rent' ? 'kirayə' : f.deal === 'sale' ? 'satılan' : ''} ${f.kind ? KINDS[f.kind].toLocaleLowerCase('az') : 'əmlak'}`.trim()

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,44%)]">
      <div className="px-[clamp(16px,3vw,40px)]">
        <div className="no-bar sticky top-[72px] z-20 -mx-4 flex gap-2 overflow-x-auto bg-white px-4 py-3" role="search">
          <Seg value={f.deal} onChange={deal => patch({ deal })} />
          <select aria-label="Şəhər" value={f.city ?? ''} data-on={!!f.city} onChange={e => patch({ city: e.target.value || undefined })} className="chip chip-select">
            <option value="">Bütün şəhərlər</option>{Object.entries(CITIES).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}
          </select>
          <select aria-label="Əmlak növü" value={f.kind ?? ''} data-on={!!f.kind} onChange={e => patch({ kind: (e.target.value || undefined) as Kind })} className="chip chip-select">
            <option value="">Əmlak növü</option>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="button" data-on={more > 0} onClick={() => panel.current?.showModal()} className="chip gap-2 max-lg:order-first"><SlidersHorizontal size={17} />Filtrlər{more > 0 && ` (${more})`}</button>
        </div>

        <div ref={top} className="scroll-mt-36 pt-3">
          <h1 className="text-3xl leading-tight first-letter:uppercase">{title}</h1>
          <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p role="status" className="text-muted">
              {state === 'loading' ? 'Axtarılır…' : data.total ? `${num(data.total)} elan${f.center ? `, seçilmiş nöqtədən ${distance(f.radius ?? 3000)} radiusda` : f.bbox ? ', xəritədə görünən ərazidə' : ''}` : 'Elan tapılmadı'}
              {any && <button type="button" onClick={clear} className="ml-3 font-medium text-blue-deep hover:underline">Filtrləri sil</button>}
            </p>
            <select aria-label="Sıralama" value={f.sort ?? 'new'} onChange={e => patch({ sort: e.target.value as Sort })} className="chip-select min-h-11 rounded-full pl-3 font-medium hover:bg-mist">
              {Object.entries(SORTS).filter(([k]) => k !== 'near' || f.center).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        {state === 'error' ? (
          <div className="mt-6 rounded-[28px] bg-mist p-8"><p className="text-xl font-semibold">Elanlar yüklənmədi</p><p className="mt-1 text-muted">İnternet bağlantısını yoxlayıb yenidən cəhd edin.</p>
            <button type="button" className="btn btn-blue mt-5" onClick={() => setRetry(n => n + 1)}>Yenidən yüklə</button></div>
        ) : data.items.length ? (
          <div className={`mt-5 grid gap-x-5 gap-y-9 sm:grid-cols-2 ${state === 'loading' ? 'opacity-50' : ''}`}>
            {data.items.map((l, i) => <div key={l.id} onMouseEnter={() => setActive(l.id)}><ListingCard l={l} eager={i < 2} sizes="(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 92vw" /></div>)}
          </div>
        ) : (
          <div className="mt-6 rounded-[28px] bg-mist p-8">
            <p className="text-xl font-semibold">Bu şərtlərə uyğun elan yoxdur</p>
            <p className="mt-1 max-w-md text-muted">Xəritəni uzaqlaşdırın, qiymət aralığını genişləndirin və ya filtrləri silib hamısına baxın.</p>
            <button type="button" className="btn btn-blue mt-5" onClick={clear}>Filtrləri sil</button>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Səhifələr" className="mt-12 flex items-center justify-center gap-3">
            {page > 1 && <Link className="btn btn-soft" href={listingsHref({ ...f, page: page - 1 })} onClick={e => { e.preventDefault(); goto(page - 1) }}>Əvvəlki</Link>}
            <span className="text-muted">{page} / {pages}</span>
            {page < pages && <Link className="btn btn-soft" href={listingsHref({ ...f, page: page + 1 })} onClick={e => { e.preventDefault(); goto(page + 1) }}>Növbəti</Link>}
          </nav>
        )}
      </div>

      <div className={`${mapOpen ? 'fixed inset-x-0 bottom-0 top-[72px] z-30 bg-white' : 'hidden'} lg:sticky lg:top-[72px] lg:z-0 lg:block lg:h-[calc(100dvh-72px)] lg:p-3 lg:pl-0`}>
        <div className={`relative size-full overflow-hidden lg:rounded-[28px] ${picking ? '[&_.leaflet-container]:cursor-crosshair' : ''}`}>
          <MapView pins={data.pins} activeId={active} onPin={setActive} view={view} bbox={f.bbox} fitPins={f.city || f.center ? undefined : fit}
            onMove={onMove} onPick={pick} circle={f.center && { center: f.center, radius: f.radius ?? 3000 }} label="Axtarış nəticələrinin xəritəsi" />
          <div className="absolute left-3 top-3 z-10 max-w-[calc(100%-76px)]">
            {f.center ? (
              <div className="w-72 max-w-full rounded-[22px] bg-white p-4 pr-12 shadow-[0_1px_8px_rgb(28_43_51/.2)]">
                <label className="block text-[15px] font-medium">Radius: {distance(f.radius ?? 3000)}
                  <input type="range" min={500} max={20000} step={500} value={f.radius ?? 3000} onChange={e => patch({ radius: +e.target.value })} className="mt-2 block w-full accent-blue" /></label>
                <p className="mt-1 text-sm text-muted">Mərkəzi dəyişmək üçün xəritəyə toxunun.</p>
                <button type="button" aria-label="Radius axtarışını bağla" className="absolute right-2 top-2 grid size-10 place-items-center rounded-full hover:bg-mist" onClick={() => patch({ center: undefined, radius: undefined, sort: undefined })}><X size={18} /></button>
              </div>
            ) : (
              <button type="button" aria-pressed={picking} onClick={() => setPicking(v => !v)} className="btn whitespace-normal bg-white text-left shadow-[0_1px_8px_rgb(28_43_51/.2)] hover:bg-mist"><CircleDot size={18} className="shrink-0" />{picking ? 'Xəritədə nöqtə seçin' : 'Radiusla axtar'}</button>
            )}
          </div>
          {pin && <PinCard pin={pin} onClose={() => setActive(null)} />}
        </div>
      </div>

      <button type="button" onClick={() => setMapOpen(v => !v)} className="btn fixed bottom-5 left-1/2 z-40 -translate-x-1/2 bg-ink text-white shadow-lg lg:hidden">
        {mapOpen ? <><List size={18} />Siyahı</> : <><MapIcon size={18} />Xəritə</>}
      </button>

      <dialog ref={panel} aria-labelledby="filtr" onClick={e => { if (e.target === panel.current) panel.current?.close() }} className="w-[min(560px,calc(100vw-24px))] rounded-[28px] p-0 text-ink">
        <FilterForm key={query} f={f} onDone={p => { panel.current?.close(); if (p) patch(p) }} />
      </dialog>
    </div>
  )
}

function Seg({ value, onChange }: { value?: Deal; onChange: (d?: Deal) => void }) {
  return (
    <div role="group" aria-label="Elan növü" className="flex shrink-0 rounded-full bg-mist">
      {([[undefined, 'Hamısı'], ['sale', 'Satış'], ['rent', 'Kirayə']] as const).map(([v, t]) => <button key={t} type="button" className="chip" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  )
}

function FilterForm({ f, onDone }: { f: Filters; onDone: (p?: Partial<Filters>) => void }) {
  const [rooms, setRooms] = useState(f.rooms ?? [])
  const n = (d: FormData, k: string) => { const v = Number(d.get(k)); return v > 0 ? Math.round(v) : undefined }
  return (
    <form onSubmit={e => {
      e.preventDefault()
      const d = new FormData(e.currentTarget)
      onDone({ q: String(d.get('q')).trim() || undefined, priceMin: n(d, 'qmin'), priceMax: n(d, 'qmax'), areaMin: n(d, 'smin'), areaMax: n(d, 'smax'), rooms: rooms.length ? rooms : undefined })
    }}>
      <div className="flex items-center justify-between px-6 pt-5"><h2 id="filtr" className="text-2xl">Filtrlər</h2>
        <button type="button" aria-label="Bağla" onClick={() => onDone()} className="grid size-11 place-items-center rounded-full hover:bg-mist"><X size={20} /></button></div>
      <div className="grid gap-6 px-6 py-5">
        <label className="grid gap-2 font-medium">Açar söz<input name="q" defaultValue={f.q} maxLength={80} placeholder="Məhəllə, kənd və ya küçə" className="field font-normal" /></label>
        <Range title="Qiymət, ₼" a="qmin" b="qmax" x={f.priceMin} y={f.priceMax} />
        <fieldset><legend className="mb-2 font-medium">Otaq sayı</legend>
          <div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map(r => <button key={r} type="button" aria-pressed={rooms.includes(r)} onClick={() => setRooms(o => (o.includes(r) ? o.filter(x => x !== r) : [...o, r].sort()))} className="chip min-w-14">{r === 5 ? '5 və çox' : r}</button>)}</div>
        </fieldset>
        <Range title="Sahə, m²" a="smin" b="smax" x={f.areaMin} y={f.areaMax} />
      </div>
      <div className="flex justify-between gap-3 border-t border-line px-6 py-4">
        <button type="button" className="btn btn-soft" onClick={() => onDone({ q: undefined, priceMin: undefined, priceMax: undefined, areaMin: undefined, areaMax: undefined, rooms: undefined })}>Sil</button>
        <button className="btn btn-blue">Elanları göstər</button>
      </div>
    </form>
  )
}
function Range({ title, a, b, x, y }: { title: string; a: string; b: string; x?: number; y?: number }) {
  return (
    <fieldset><legend className="mb-2 font-medium">{title}</legend><div className="grid grid-cols-2 gap-3">
      <input type="number" min={0} inputMode="numeric" name={a} defaultValue={x} placeholder="Ən azı" aria-label={`${title}, ən azı`} className="field" />
      <input type="number" min={0} inputMode="numeric" name={b} defaultValue={y} placeholder="Ən çoxu" aria-label={`${title}, ən çoxu`} className="field" />
    </div></fieldset>
  )
}
