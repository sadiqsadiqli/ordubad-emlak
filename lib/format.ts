import { CITIES, KINDS } from './constants'
import type { Listing } from './types'

// Intl az-AZ dəstəyi bütün brauzerlərdə eyni deyil; server və brauzer nəticəsi fərqlənməsin deyə əl ilə yazılıb.
export const num = (n: number) => String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

export const price = (l: { price: number; deal: string }) => `${num(l.price)} ₼${l.deal === 'rent' ? '/ay' : ''}`

/** Xəritə nişanı üçün qısa qiymət: 145 min, 1,2 mln */
export function shortPrice(n: number) {
  if (n >= 1_000_000) return `${num(Math.round(n / 100_000) / 10)} mln`
  if (n >= 10_000) return `${num(Math.round(n / 1000))} min`
  return `${num(n)} ₼`
}

export function specs(l: Pick<Listing, 'rooms' | 'area_m2' | 'land_sot' | 'floor' | 'floors_total'>) {
  return [
    l.rooms && `${l.rooms} otaq`,
    l.area_m2 && `${num(l.area_m2)} m²`,
    l.land_sot && `${num(l.land_sot)} sot`,
    l.floor && l.floors_total && `${l.floor}/${l.floors_total} mərtəbə`,
  ].filter(Boolean) as string[]
}

export const cityName = (slug: string) => CITIES[slug]?.name ?? slug
export const place = (l: { city: string; district: string }) => [l.district, cityName(l.city)].filter(Boolean).join(', ')
export const kindName = (l: { kind: Listing['kind'] }) => KINDS[l.kind]

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
export function date(iso: string | null) {
  if (!iso) return ''
  const d = new Date(new Date(iso).getTime() + 4 * 3600_000) // Bakı vaxtı, UTC+4
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}
export const phone = (p: string) => p.replace(/^\+994(\d{2})(\d{3})(\d{2})(\d{2})$/, '0$1 $2 $3 $4')
/** "050 123 45 67", "+994501234567", "501234567" → "+994501234567" */
export const normalizePhone = (raw: string) => '+994' + raw.replace(/\D/g, '').replace(/^(00994|994|0)/, '')
export const distance = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${num(Math.round(m / 100) / 10)} km`)
