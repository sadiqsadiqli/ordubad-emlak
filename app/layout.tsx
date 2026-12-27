import '@fontsource-variable/onest'
import 'leaflet/dist/leaflet.css'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { DEMO, SITE_NAME, SITE_URL } from '@/lib/env'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Ev, mənzil və torpaq elanları`, template: `%s | ${SITE_NAME}` },
  description: 'Ordubadda, Naxçıvanda və bütün Azərbaycanda satılan və kirayə verilən ev, mənzil, torpaq və obyektlər. Xəritədə axtarın, sahibi ilə birbaşa danışın.',
  openGraph: { siteName: SITE_NAME, locale: 'az_AZ', type: 'website' },
  robots: DEMO ? { index: false } : undefined, // nümunə elanlar axtarış sisteminə düşməsin
}
export const viewport: Viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" data-scroll-behavior="smooth">
      <body>
        <Header />
        <main id="esas">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
