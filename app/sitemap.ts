import type { MetadataRoute } from 'next'
import { CITIES } from '@/lib/constants'
import { sitemapListings } from '@/lib/data'
import { SITE_URL } from '@/lib/env'

export const dynamic = 'force-static'
export const revalidate = 3600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 }, { url: `${SITE_URL}/elanlar`, changeFrequency: 'hourly', priority: .9 },
    ...Object.keys(CITIES).map(c => ({ url: `${SITE_URL}/emlak/${c}`, changeFrequency: 'daily' as const, priority: .8 })),
    ...(await sitemapListings()).map(l => ({ url: `${SITE_URL}/elan/${l.slug}`, lastModified: l.updated_at ?? undefined })),
  ]
}
