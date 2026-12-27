import type { MetadataRoute } from 'next'
import { DEMO, SITE_URL } from '@/lib/env'

export const dynamic = 'force-static'
export default function robots(): MetadataRoute.Robots {
  if (DEMO) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/kabinet', '/admin', '/giris', '/auth/'] }, sitemap: `${SITE_URL}/sitemap.xml` }
}
