import type { Filters, ListingDetail, SearchResult } from './types'

// Nümunə elanlar. Yalnız Supabase qoşulmayanda göstərilir; ünvan, qiymət və əlaqə uydurmadır.
const P = (id: string) => `https://images.unsplash.com/photo-${id}`
const HOUSE = [P('1570129477492-45c003edd2be'), P('1564013799919-ab600027ffc6'), P('1512917774080-9991f1c4c750'), P('1568605114967-8130f3a36994'), P('1580587771525-78b9dba3b914')]
const FLAT = [P('1545324418-cc1a3fa10c00'), P('1460317442991-0ec209397118')]
const IN = [P('1502672260266-1c1ef2d93688'), P('1522708323590-d24dbb6b0267'), P('1560448204-e02f11c3d0e2'), P('1493809842364-78817add7ffb')]
const KITCHEN = P('1556911220-bff31c812dba')

type Seed = Pick<ListingDetail, 'title' | 'deal' | 'kind' | 'price' | 'city' | 'district' | 'lat' | 'lng' | 'images' | 'features' | 'description'>
  & Partial<Pick<ListingDetail, 'rooms' | 'area_m2' | 'land_sot' | 'floor' | 'floors_total'>>

const seeds: Seed[] = [
  { title: 'Meyvə bağı olan ikimərtəbəli həyət evi', deal: 'sale', kind: 'house', price: 145000, rooms: 5, area_m2: 180, land_sot: 8, city: 'ordubad', district: 'Sərşəhər', lat: 38.9122, lng: 46.0251, images: [HOUSE[0], IN[0], KITCHEN, IN[2], IN[3]], features: ['kupca', 'heyet', 'bag', 'qaz', 'su'], description: 'Köhnə şəhərə piyada məsafədə, sakit küçədə ikimərtəbəli ev. Həyətdə ərik, tut və limon ağacları var, su daimidir.\n\nBirinci mərtəbədə mətbəx və qonaq otağı, ikinci mərtəbədə üç yataq otağı yerləşir. Dam örtüyü və pəncərələr yenilənib.' },
  { title: 'Şəhər mərkəzində təmirli 3 otaqlı mənzil', deal: 'sale', kind: 'apartment', price: 78000, rooms: 3, area_m2: 86, floor: 3, floors_total: 5, city: 'ordubad', district: 'Mərkəz', lat: 38.9069, lng: 46.0219, images: [IN[1], FLAT[0], KITCHEN, IN[3]], features: ['kupca', 'temirli', 'ipoteka', 'kombi', 'qaz'], description: 'Beşmərtəbəli binanın üçüncü mərtəbəsində işıqlı mənzil. Pəncərələr həyətə və dağlara baxır.\n\nMətbəx mebeli və kombi qalır. Məktəb, bazar və avtobus dayanacağı yaxındadır.' },
  { title: 'Kənd yolunun kənarında tikinti üçün torpaq', deal: 'sale', kind: 'land', price: 24000, land_sot: 12, city: 'ordubad', district: 'Vənənd', lat: 38.9446, lng: 45.9361, images: [], features: ['kupca', 'su'], description: 'Fərdi yaşayış evi tikmək üçün düz sahə. Asfalt yola çıxışı var, işıq xətti sahənin sərhədindən keçir.' },
  { title: 'Ailə üçün aylıq kirayə 2 otaqlı mənzil', deal: 'rent', kind: 'apartment', price: 350, rooms: 2, area_m2: 58, floor: 2, floors_total: 4, city: 'ordubad', district: 'Mərkəz', lat: 38.9047, lng: 46.0272, images: [IN[3], IN[2], KITCHEN], features: ['mebel', 'kombi', 'kondisioner'], description: 'Mebelli və tam yaşayışa hazır mənzil. Uzunmüddətli kirayə üstünlük təşkil edir, kommunal xərclər kirayəyə daxil deyil.' },
  { title: 'Dağ mənzərəli yeni tikilmiş həyət evi', deal: 'sale', kind: 'house', price: 210000, rooms: 6, area_m2: 240, land_sot: 10, city: 'ordubad', district: 'Əylis', lat: 38.9538, lng: 45.9813, images: [HOUSE[2], IN[2], KITCHEN, IN[0]], features: ['kupca', 'temirli', 'heyet', 'qaraj', 'kombi'], description: 'Üç il əvvəl tikilmiş, geniş terraslı ev. İsitmə sistemi bütün otaqlara çəkilib.\n\nHəyətdə iki avtomobillik qaraj və kiçik hovuz var.' },
  { title: 'Bazarın yaxınlığında vitrinli kommersiya obyekti', deal: 'rent', kind: 'commercial', price: 700, area_m2: 64, floor: 1, floors_total: 2, city: 'ordubad', district: 'Mərkəz', lat: 38.9087, lng: 46.0189, images: [], features: ['su', 'kondisioner'], description: 'Piyada axını olan küçədə, birinci mərtəbədə obyekt. Mağaza, aptek və ya xidmət sahəsi üçün uyğundur.' },
  { title: 'Köhnə şəhərdə bərpa üçün həyət evi', deal: 'sale', kind: 'house', price: 62000, rooms: 4, area_m2: 120, land_sot: 4, city: 'ordubad', district: 'Köhnə şəhər', lat: 38.9104, lng: 46.0212, images: [HOUSE[3], IN[0]], features: ['heyet', 'su'], description: 'Qalın divarlı, hündür tavanlı ev. Daşıyıcı konstruksiya möhkəmdir, daxili təmirə ehtiyac var. Qonaq evi üçün də uyğundur.' },
  { title: 'Lifti olan yeni binada 2 otaqlı mənzil', deal: 'sale', kind: 'apartment', price: 92000, rooms: 2, area_m2: 72, floor: 6, floors_total: 9, city: 'naxcivan', district: 'Mərkəz', lat: 39.2098, lng: 45.4141, images: [FLAT[1], IN[1], KITCHEN], features: ['kupca', 'lift', 'ipoteka', 'kombi'], description: 'Yeni təhvil verilmiş binada, altıncı mərtəbədə mənzil. Həyətdə uşaq meydançası və qapalı dayanacaq var.' },
  { title: 'Geniş həyətli bir mərtəbəli ev', deal: 'sale', kind: 'house', price: 88000, rooms: 4, area_m2: 130, land_sot: 15, city: 'naxcivan', district: 'Əliabad', lat: 39.2267, lng: 45.4356, images: [HOUSE[1], IN[3], KITCHEN], features: ['kupca', 'heyet', 'bag', 'qaz'], description: 'On beş sot torpaqda dörd otaqlı ev. Həyətin yarısı bağdır, arxa tərəfdə anbar var.' },
  { title: 'Mərkəzdə 3 otaqlı ofis sahəsi', deal: 'rent', kind: 'office', price: 900, rooms: 3, area_m2: 95, floor: 2, floors_total: 6, city: 'naxcivan', district: 'Mərkəz', lat: 39.2061, lng: 45.4087, images: [IN[2], IN[0]], features: ['temirli', 'kondisioner', 'lift'], description: 'Ayrı girişi olan, üç kabinetli ofis. İnternet xətti çəkilib.' },
  { title: 'Araz sahilinə yaxın bağ evi', deal: 'sale', kind: 'house', price: 110000, rooms: 3, area_m2: 105, land_sot: 20, city: 'culfa', district: 'Gülüstan', lat: 38.9689, lng: 45.5947, images: [HOUSE[4], IN[2]], features: ['heyet', 'bag', 'su'], description: 'İyirmi sot bağın içində üç otaqlı ev. Bağda üzüm və nar yetişir, suvarma sistemi işləkdir.' },
  { title: 'Metroya yaxın 3 otaqlı mənzil', deal: 'rent', kind: 'apartment', price: 1100, rooms: 3, area_m2: 98, floor: 11, floors_total: 16, city: 'baki', district: 'Nərimanov', lat: 40.4025, lng: 49.8706, images: [IN[0], IN[1], KITCHEN, FLAT[0]], features: ['temirli', 'mebel', 'lift', 'kombi', 'kondisioner'], description: 'Tam mebelli, on birinci mərtəbədə mənzil. Metro stansiyasına təxminən beş dəqiqəlik yoldur.' },
]

const map: Record<string, string> = { ə: 'e', ı: 'i', ğ: 'g', ö: 'o', ü: 'u', ş: 's', ç: 'c' }
const slugify = (s: string) => s.toLocaleLowerCase('az').replace(/[əığöüşç]/g, c => map[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const DEMO_LISTINGS: ListingDetail[] = seeds.map((s, i) => {
  const at = new Date(Date.UTC(2026, 11, 26 - i * 2, 9)).toISOString()
  return {
    rooms: null, area_m2: null, land_sot: null, floor: null, floors_total: null, ...s,
    id: `demo-${i + 1}`, slug: `${slugify(s.title)}-demo${i + 1}`, address: '', contact_name: 'Nümunə elan', contact_phone: '+994500000000',
    status: 'active', views: 0, created_at: at, published_at: at, owner_id: 'demo',
  }
})

function meters(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2
  return 12_742_000 * Math.asin(Math.sqrt(h))
}

/** search_properties RPC-nin yaddaşda işləyən qarşılığı. */
export function demoSearch(f: Filters, limit: number, offset: number): SearchResult {
  const q = f.q?.toLocaleLowerCase('az')
  const hits = DEMO_LISTINGS.map(l => ({ ...l, distance_m: f.center ? meters(f.center, [l.lat, l.lng]) : null })).filter(l =>
    (!f.deal || l.deal === f.deal) && (!f.kind || l.kind === f.kind) && (!f.city || l.city === f.city)
    && (!f.priceMin || l.price >= f.priceMin) && (!f.priceMax || l.price <= f.priceMax)
    && (!f.areaMin || (l.area_m2 ?? 0) >= f.areaMin) && (!f.areaMax || (l.area_m2 !== null && l.area_m2 <= f.areaMax))
    && (!f.rooms || (l.rooms !== null && (f.rooms.includes(l.rooms) || (f.rooms.includes(5) && l.rooms >= 5))))
    && (!q || `${l.title} ${l.district}`.toLocaleLowerCase('az').includes(q))
    && (!f.bbox || (l.lng >= f.bbox[0] && l.lat >= f.bbox[1] && l.lng <= f.bbox[2] && l.lat <= f.bbox[3]))
    && (!f.center || l.distance_m! <= (f.radius ?? 3000)))
  if (f.sort === 'price_asc') hits.sort((a, b) => a.price - b.price)
  if (f.sort === 'price_desc') hits.sort((a, b) => b.price - a.price)
  if (f.sort === 'near' && f.center) hits.sort((a, b) => a.distance_m! - b.distance_m!)
  return { items: hits.slice(offset, offset + limit), total: hits.length }
}
