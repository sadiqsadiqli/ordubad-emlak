import { CITIES, DEALS, KINDS, SORTS } from './constants'
import type { Deal, Filters, Kind, Sort } from './types'

type Raw = Record<string, string | string[] | undefined>

const int = (v?: string) => { const n = Number(v); return v && Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), 2_000_000_000) : undefined }
const nums = (v: string | undefined, len: number) => {
  const a = v?.split(',').map(Number)
  return a?.length === len && a.every(n => Number.isFinite(n) && Math.abs(n) <= 180) ? a : undefined
}

/** URL parametrlərini təhlükəsiz filtrə çevirir; yanlış dəyərlər sadəcə atılır. */
export function parseFilters(raw: Raw | URLSearchParams): Filters {
  const get = (k: string) => { const v = raw instanceof URLSearchParams ? raw.get(k) ?? undefined : raw[k]; return Array.isArray(v) ? v[0] : v }
  const has = <T extends string>(map: object, v?: string) => (v && Object.hasOwn(map, v) ? (v as T) : undefined)
  const rooms = get('otaq')?.split(',').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 5)
  const center = nums(get('merkez'), 2) as Filters['center']
  const sort = has<Sort>(SORTS, get('sira'))
  return {
    deal: has<Deal>(DEALS, get('nov')), kind: has<Kind>(KINDS, get('emlak')), city: has<string>(CITIES, get('seher')),
    q: get('q')?.trim().slice(0, 80) || undefined,
    priceMin: int(get('qmin')), priceMax: int(get('qmax')), areaMin: int(get('smin')), areaMax: int(get('smax')),
    rooms: rooms?.length ? rooms : undefined,
    bbox: center ? undefined : (nums(get('erazi'), 4) as Filters['bbox']),
    center, radius: center ? Math.min(int(get('radius')) ?? 3000, 50_000) : undefined,
    sort: sort === 'near' && !center ? undefined : sort,
    page: Math.min(int(get('sehife')) ?? 1, 1000),
  }
}

export function toQuery(f: Filters) {
  const p = new URLSearchParams()
  const set = (k: string, v: unknown) => { if (v !== undefined && v !== '') p.set(k, String(v)) }
  set('nov', f.deal); set('emlak', f.kind); set('seher', f.city); set('q', f.q)
  set('qmin', f.priceMin); set('qmax', f.priceMax); set('otaq', f.rooms?.join(',')); set('smin', f.areaMin); set('smax', f.areaMax)
  set('erazi', f.bbox?.map(n => n.toFixed(5)).join(','))
  set('merkez', f.center?.map(n => n.toFixed(5)).join(',')); set('radius', f.center && f.radius)
  if (f.sort && f.sort !== 'new') set('sira', f.sort)
  if (f.page && f.page > 1) set('sehife', f.page)
  return p.toString().replaceAll('%2C', ',')
}
export const listingsHref = (f: Filters) => { const q = toQuery(f); return `/elanlar${q ? `?${q}` : ''}` }
