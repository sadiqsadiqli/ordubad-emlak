'use client'
import Link from 'next/link'
import { useRef, useState, useTransition } from 'react'
import { saveListing } from '@/app/actions'
import { CITIES, DEALS, FEATURES, KINDS } from '@/lib/constants'
import { DEMO } from '@/lib/env'
import { place, price, specs } from '@/lib/format'
import type { Deal, Kind, ListingDetail } from '@/lib/types'
import { MapView } from './map-view'
import { itemsFromKeys, Uploader } from './uploader'

type Props = { listing?: ListingDetail; name?: string; tel?: string }

export function ListingForm({ listing: l, name = '', tel = '' }: Props) {
  const [items, setItems] = useState(() => itemsFromKeys(l?.images ?? []))
  const [v, setV] = useState({
    deal: (l?.deal ?? 'sale') as Deal, kind: (l?.kind ?? 'house') as Kind, title: l?.title ?? '', description: l?.description ?? '', price: String(l?.price ?? ''),
    rooms: String(l?.rooms ?? ''), area_m2: String(l?.area_m2 ?? ''), land_sot: String(l?.land_sot ?? ''), floor: String(l?.floor ?? ''), floors_total: String(l?.floors_total ?? ''),
    city: l?.city ?? 'ordubad', district: l?.district ?? '', address: l?.address ?? '', features: l?.features ?? ([] as string[]), contact_name: l?.contact_name ?? name, contact_phone: l?.contact_phone ?? tel,
  })
  const [point, setPoint] = useState<[number, number] | null>(l ? [l.lat, l.lng] : null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const [busy, start] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const set = (k: keyof typeof v, x: unknown) => { setV(o => ({ ...o, [k]: x })); setErrors(({ [k]: _, ...e }) => e) }

  const show = { rooms: v.kind !== 'land' && v.kind !== 'commercial', area: v.kind !== 'land', land: v.kind === 'land' || v.kind === 'house', floor: v.kind !== 'land' && v.kind !== 'house' }
  const clean = { ...v, rooms: show.rooms ? v.rooms : '', area_m2: show.area ? v.area_m2.replace(',', '.') : '', land_sot: show.land ? v.land_sot.replace(',', '.') : '', floor: show.floor ? v.floor : '', floors_total: show.floor ? v.floors_total : '' }
  const uploading = items.some(i => !i.key && !i.error)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (DEMO) return setMessage('Sayt hazırda demo rejimindədir. Elan göndərmək üçün Supabase və R2 açarlarını qoşun.')
    if (items.some(i => i.error)) return setMessage('Yüklənməyən şəkilləri təkrarlayın və ya silin.')
    start(async () => {
      const r = await saveListing(l?.id ?? null, { ...clean, lat: point?.[0], lng: point?.[1] }, items.map(i => i.key!))
      if (r.ok) { setDone(true); scrollTo({ top: 0 }); return }
      setMessage(r.message); setErrors(r.errors ?? {})
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.scrollIntoView({ block: 'center' }))
    })
  }
  if (done) return (
    <div className="mx-auto max-w-xl py-20 text-center"><h1 className="text-5xl">Elan yoxlamaya göndərildi</h1><p className="mt-4 text-lg text-muted">Təsdiqlənən kimi saytda və xəritədə görünəcək. Vəziyyətini kabinetdən izləyə bilərsiniz.</p><Link href="/kabinet" className="btn btn-blue mt-8">Elanlarıma bax</Link></div>
  )

  const input = (k: keyof typeof v, label: string, extra: React.ComponentProps<'input'> = {}) => (
    <label className="grid content-start gap-2 font-medium">{label}
      <input {...extra} name={k} value={v[k] as string} onChange={e => set(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-x` : undefined} className="field font-normal" />
      {errors[k] && <span id={`${k}-x`} className="text-sm font-normal text-danger">{errors[k]}</span>}
    </label>
  )
  const digits: React.ComponentProps<'input'> = { inputMode: 'decimal', autoComplete: 'off' }
  const preview = { price: Number(v.price) || 0, deal: v.deal }
  const c = CITIES[v.city]

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,640px)_minmax(0,1fr)] lg:gap-20">
      <form ref={form} onSubmit={submit} noValidate className="grid gap-12">
        <div><h1 className="text-[clamp(2.250rem,4.500vw,3.500rem)] leading-tight">{l ? 'Elanı dəyiş' : 'Elan yerləşdir'}</h1>
          {l?.status === 'active' && <p className="mt-3 rounded-2xl bg-sky p-4 text-blue-deep">Başlığı, təsviri, yeri və ya şəkilləri dəyişsəniz, elan yenidən yoxlanacaq. Yalnız qiymət dəyişəndə yayımda qalır.</p>}
          {DEMO && <p className="mt-3 rounded-2xl bg-sky p-4 text-blue-deep">Demo rejimi: formanı sınaya bilərsiniz, elan göndərilməyəcək.</p>}</div>

        <section className="grid gap-4"><h2 className="text-2xl">Şəkillər</h2><Uploader items={items} setItems={setItems} /></section>

        <section className="grid gap-5"><h2 className="text-2xl">Əmlak haqqında</h2>
          <Chips legend="Elan növü" options={DEALS} value={v.deal} onChange={x => set('deal', x)} />
          <Chips legend="Əmlak növü" options={KINDS} value={v.kind} onChange={x => set('kind', x)} />
          {input('title', 'Başlıq', { maxLength: 120, placeholder: 'Məsələn: bağı olan 4 otaqlı həyət evi' })}
          <div className="grid gap-4 sm:grid-cols-2">
            {input('price', v.deal === 'rent' ? 'Aylıq qiymət, ₼' : 'Qiymət, ₼', { ...digits, inputMode: 'numeric' })}
            {show.rooms && input('rooms', 'Otaq sayı', { ...digits, inputMode: 'numeric' })}
            {show.area && input('area_m2', 'Sahə, m²', digits)}
            {show.land && input('land_sot', 'Torpaq, sot', digits)}
            {show.floor && input('floor', 'Mərtəbə', { ...digits, inputMode: 'numeric' })}
            {show.floor && input('floors_total', 'Binanın mərtəbə sayı', { ...digits, inputMode: 'numeric' })}
          </div>
          <label className="grid gap-2 font-medium">Təsvir
            <textarea name="description" rows={7} maxLength={4000} value={v.description} onChange={e => set('description', e.target.value)} aria-invalid={!!errors.description} placeholder="Təmir, sənəd, həyət, yaxınlıqdakı məktəb və yol haqqında yazın" className="field font-normal" />
            {errors.description && <span className="text-sm font-normal text-danger">{errors.description}</span>}</label>
          <fieldset><legend className="mb-2 font-medium">Üstünlüklər</legend><div className="flex flex-wrap gap-2">{Object.entries(FEATURES).map(([k, t]) => <button key={k} type="button" className="chip" aria-pressed={v.features.includes(k)} onClick={() => set('features', v.features.includes(k) ? v.features.filter(x => x !== k) : [...v.features, k])}>{t}</button>)}</div></fieldset>
        </section>

        <section className="grid gap-5"><h2 className="text-2xl">Yeri</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid content-start gap-2 font-medium">Şəhər<select value={v.city} onChange={e => { set('city', e.target.value); setPoint(null) }} className="field font-normal">{Object.entries(CITIES).map(([k, x]) => <option key={k} value={k}>{x.name}</option>)}</select></label>
            {input('district', 'Məhəllə və ya kənd', { maxLength: 80 })}
          </div>
          {input('address', 'Küçə, ev (istəyə bağlı)', { maxLength: 120 })}
          <div data-invalid={!!(errors.lat || errors.lng)}>
            <p className="mb-2 font-medium">Xəritədə nöqtə</p>
            <div className={`h-96 overflow-hidden rounded-[22px] [&_.leaflet-container]:cursor-crosshair ${errors.lat || errors.lng ? 'ring-2 ring-danger' : ''}`}>
              <MapView view={{ center: point ?? [c.lat, c.lng], zoom: point ? 16 : c.zoom, key: v.city }} marker={point} onPick={p => { setPoint(p); setErrors(({ lat: _a, lng: _b, ...e }) => e) }} wheel={false} label="Əmlakın yerini seçin" />
            </div>
            <p className={`mt-2 text-sm ${errors.lat || errors.lng ? 'text-danger' : 'text-muted'}`}>{point ? `Seçildi: ${point[0].toFixed(5)}, ${point[1].toFixed(5)}. Dəyişmək üçün nöqtəni sürüşdürün.` : 'Əmlakın yerinə toxunun.'}</p>
          </div>
        </section>

        <section className="grid gap-5"><h2 className="text-2xl">Əlaqə</h2><div className="grid gap-4 sm:grid-cols-2">{input('contact_name', 'Adınız', { autoComplete: 'name', maxLength: 80 })}{input('contact_phone', 'Telefon', { type: 'tel', autoComplete: 'tel', placeholder: '050 123 45 67' })}</div></section>

        <div>{message && <p role="alert" className="mb-4 font-medium text-danger">{message}</p>}
          <button disabled={busy || uploading} className="btn btn-blue min-h-14 px-9 text-base">{uploading ? 'Şəkillər yüklənir…' : busy ? 'Göndərilir…' : l ? 'Dəyişiklikləri saxla' : 'Yoxlamaya göndər'}</button></div>
      </form>

      <aside className="hidden lg:block"><div className="sticky top-28 rounded-[32px] bg-mist p-8">
        <h2 className="mb-5 text-lg">Alıcı belə görəcək</h2>
        <div className="mx-auto max-w-sm rounded-[28px] bg-white p-4">
          <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-[20px] bg-sky text-blue-deep">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {items[0] ? <img src={items[0].preview} alt="" className="size-full object-cover" /> : 'Əsas şəkil'}</div>
          <div className="p-2 pb-3"><p className="mt-3 text-xl font-semibold tracking-tight">{preview.price ? price(preview) : 'Qiymət'}</p><p className="mt-1 break-words leading-snug">{v.title || 'Elanın başlığı'}</p>
            <p className="mt-1.5 text-[15px] text-muted">{specs({ rooms: +clean.rooms || null, area_m2: +clean.area_m2 || null, land_sot: +clean.land_sot || null, floor: +clean.floor || null, floors_total: +clean.floors_total || null }).join(', ')}</p><p className="text-[15px] text-muted">{place(v)}</p></div>
        </div></div></aside>
    </div>
  )
}

function Chips<T extends string>({ legend, options, value, onChange }: { legend: string; options: Record<T, string>; value: T; onChange: (v: T) => void }) {
  return <fieldset><legend className="mb-2 font-medium">{legend}</legend><div className="flex flex-wrap gap-2">{(Object.entries(options) as [T, string][]).map(([k, t]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className="chip">{t}</button>)}</div></fieldset>
}
