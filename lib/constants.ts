import type { Deal, Kind, Sort, Status } from './types'

export const DEALS: Record<Deal, string> = { sale: 'Satış', rent: 'Kirayə' }
export const KINDS: Record<Kind, string> = {
  house: 'Həyət evi', apartment: 'Mənzil', land: 'Torpaq', commercial: 'Obyekt', office: 'Ofis',
}
export const SORTS: Record<Sort, string> = {
  new: 'Əvvəlcə yenilər', price_asc: 'Əvvəlcə ucuzlar', price_desc: 'Əvvəlcə bahalılar', near: 'Əvvəlcə yaxınlar',
}
export const STATUSES: Record<Status, string> = {
  pending: 'Yoxlanılır', active: 'Yayımda', paused: 'Dayandırılıb', closed: 'Bağlanıb', rejected: 'Qəbul edilməyib',
}
export const FEATURES: Record<string, string> = {
  kupca: 'Kupça var', temirli: 'Təmirli', ipoteka: 'İpotekaya yararlı', qaz: 'Qaz', su: 'Daimi su',
  kombi: 'Kombi', mebel: 'Mebelli', lift: 'Lift', heyet: 'Həyət', bag: 'Meyvə bağı', qaraj: 'Qaraj', kondisioner: 'Kondisioner',
}

/** `in` yerlik haldır: "Ordubadda satılan evlər". */
export type City = { name: string; in: string; lat: number; lng: number; zoom: number }
export const CITIES: Record<string, City> = {
  ordubad:    { name: 'Ordubad',    in: 'Ordubadda',    lat: 38.9081, lng: 46.0228, zoom: 14 },
  naxcivan:   { name: 'Naxçıvan',   in: 'Naxçıvanda',   lat: 39.2089, lng: 45.4122, zoom: 13 },
  culfa:      { name: 'Culfa',      in: 'Culfada',      lat: 38.9558, lng: 45.6308, zoom: 14 },
  babek:      { name: 'Babək',      in: 'Babəkdə',      lat: 39.1508, lng: 45.4483, zoom: 13 },
  serur:      { name: 'Şərur',      in: 'Şərurda',      lat: 39.5556, lng: 44.9797, zoom: 13 },
  sahbuz:     { name: 'Şahbuz',     in: 'Şahbuzda',     lat: 39.4072, lng: 45.5739, zoom: 14 },
  kengerli:   { name: 'Kəngərli',   in: 'Kəngərlidə',   lat: 39.3874, lng: 45.1639, zoom: 13 },
  sederek:    { name: 'Sədərək',    in: 'Sədərəkdə',    lat: 39.7186, lng: 44.8756, zoom: 14 },
  baki:       { name: 'Bakı',       in: 'Bakıda',       lat: 40.4093, lng: 49.8671, zoom: 12 },
  sumqayit:   { name: 'Sumqayıt',   in: 'Sumqayıtda',   lat: 40.5897, lng: 49.6686, zoom: 13 },
  xirdalan:   { name: 'Xırdalan',   in: 'Xırdalanda',   lat: 40.4486, lng: 49.7564, zoom: 14 },
  gence:      { name: 'Gəncə',      in: 'Gəncədə',      lat: 40.6828, lng: 46.3606, zoom: 13 },
  mingecevir: { name: 'Mingəçevir', in: 'Mingəçevirdə', lat: 40.7703, lng: 47.0496, zoom: 13 },
  lenkeran:   { name: 'Lənkəran',   in: 'Lənkəranda',   lat: 38.7543, lng: 48.8506, zoom: 13 },
  seki:       { name: 'Şəki',       in: 'Şəkidə',       lat: 41.1919, lng: 47.1706, zoom: 13 },
  quba:       { name: 'Quba',       in: 'Qubada',       lat: 41.3611, lng: 48.5126, zoom: 14 },
  qebele:     { name: 'Qəbələ',     in: 'Qəbələdə',     lat: 40.9814, lng: 47.8458, zoom: 14 },
}
export const PAGE_SIZE = 24
export const MAX_IMAGES = 20
export const DEFAULT_VIEW = { center: [CITIES.ordubad.lat, CITIES.ordubad.lng] as [number, number], zoom: 14 }
