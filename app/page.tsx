import { Building2, House, Landmark, Store, Trees } from 'lucide-react'
import Link from 'next/link'
import { HeroSearch } from '@/components/hero-search'
import { ListingCard } from '@/components/listing-card'
import { CITIES, KINDS } from '@/lib/constants'
import { searchListings, searchPins } from '@/lib/data'
import { SITE_NAME, SITE_URL } from '@/lib/env'
import type { Kind } from '@/lib/types'

export const revalidate = 300

const TILES: { kind: Kind; text: string; icon: typeof House; cls: string }[] = [
  { kind: 'house', text: 'Həyəti, bağı və öz qapısı olan evlər', icon: House, cls: 'bg-[#dcebff] lg:col-span-2' },
  { kind: 'apartment', text: 'Yeni və köhnə tikili binalarda', icon: Building2, cls: 'bg-[#dff3e4]' },
  { kind: 'land', text: 'Tikinti və təsərrüfat üçün', icon: Trees, cls: 'bg-[#fdeccb]' },
  { kind: 'commercial', text: 'Mağaza, anbar və xidmət sahələri', icon: Store, cls: 'bg-[#fbe0dc]' },
  { kind: 'office', text: 'Komandanız üçün iş yeri', icon: Landmark, cls: 'bg-[#e6e2fa]' },
]
const STEPS = [
  ['Şəkilləri seçin', 'Telefondan 20-yə qədər şəkil əlavə edin, sayt onları özü kiçildir.'],
  ['Yeri işarələyin', 'Alıcılar evi xəritədə axtarır, ona görə nöqtəni dəqiq qoyun.'],
  ['Yoxlamaya göndərin', 'Elan yoxlanandan sonra yayımlanır və zənglər birbaşa sizə gəlir.'],
]

export default async function Home() {
  const [pins, latest] = await Promise.all([searchPins({}), searchListings({}, 8)])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'az' }) }} />
      <section className="wrap pt-12 sm:pt-16">
        <h1 className="mx-auto max-w-4xl text-center text-[clamp(2.5rem,6.200vw,5rem)] leading-[1.04] tracking-[-0.035em]">Ordubadda evinizi xəritədən seçin</h1>
        <p className="mx-auto mt-5 max-w-xl text-center text-lg text-muted">Satılan və kirayə verilən əmlakı yerində görün, qiymətini müqayisə edin, sahibinə birbaşa zəng edin.</p>
        <HeroSearch pins={pins} />
      </section>

      <section className="wrap mt-24">
        <h2 className="text-[clamp(1.75rem,3.400vw,2.75rem)] leading-tight">Nə axtarırsınız?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TILES.map(({ kind, text, icon: Icon, cls }) => (
            <Link key={kind} href={`/elanlar?emlak=${kind}`} className={`group flex min-h-52 flex-col justify-between rounded-[28px] p-7 ${cls}`}>
              <Icon size={38} strokeWidth={1.6} aria-hidden="true" />
              <span><span className="block text-2xl font-semibold tracking-[-0.02em] group-hover:underline">{KINDS[kind]}</span><span className="mt-1 block text-ink/80">{text}</span></span>
            </Link>
          ))}
        </div>
      </section>

      {latest.items.length > 0 && (
        <section className="wrap mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[clamp(1.75rem,3.400vw,2.75rem)] leading-tight">Yeni elanlar</h2>
            <Link href="/elanlar" className="btn btn-soft">Hamısına bax</Link>
          </div>
          <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{latest.items.map(l => <ListingCard key={l.id} l={l} />)}</div>
        </section>
      )}

      <section className="wrap mt-24">
        <div className="grid gap-12 rounded-[32px] bg-blue p-8 text-white sm:p-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3.250rem)] leading-[1.08]">Əmlakınızı satırsınız? Elanı özünüz yerləşdirin.</h2>
            <Link href="/elan-yerlesdir" className="btn mt-8 bg-white px-7 text-blue-deep hover:bg-sky">Elan yerləşdir</Link>
          </div>
          <ol className="grid gap-7">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white font-semibold text-blue-deep">{i + 1}</span>
                <span><span className="block text-xl font-semibold">{t}</span><span className="mt-1 block text-white/95">{d}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap mt-24">
        <h2 className="text-[clamp(1.75rem,3.400vw,2.75rem)] leading-tight">Şəhər üzrə baxın</h2>
        <div className="mt-7 flex flex-wrap gap-2.5">
          {Object.entries(CITIES).map(([k, c]) => <Link key={k} href={`/emlak/${k}`} className="chip px-5">{c.name}</Link>)}
        </div>
      </section>
    </>
  )
}
