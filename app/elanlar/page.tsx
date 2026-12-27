import type { Metadata } from 'next'
import { Explorer } from '@/components/explorer'
import { searchListings, searchPins } from '@/lib/data'
import { parseFilters, toQuery } from '@/lib/filters'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseFilters(await searchParams)
  // Şəhər səhifələrinin öz ünvanı var (/emlak/ordubad); filtr kombinasiyaları indeksə düşməsin.
  return {
    title: 'Əmlak elanları və xəritə', description: 'Qiymət, otaq sayı, sahə və şəhər üzrə seçin, elanlara xəritədə baxın.',
    alternates: { canonical: '/elanlar' }, robots: toQuery(f) ? { index: false, follow: true } : undefined,
  }
}

export default async function Page({ searchParams }: Props) {
  const filters = parseFilters(await searchParams)
  const [result, pins] = await Promise.all([searchListings(filters), searchPins(filters)])
  // key: başlıqdakı "Satış / Kirayə" linkləri eyni səhifədə yeni filtrlə açılanda vəziyyət sıfırlansın
  return <Explorer key={toQuery(filters)} filters={filters} initial={{ ...result, pins }} />
}
