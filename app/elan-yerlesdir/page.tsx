import type { Metadata } from 'next'
import { ListingForm } from '@/components/listing-form'
import { getProfile } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Elan yerləşdir', description: 'Evinizi, mənzilinizi və ya torpağınızı satın, kirayə verin. Şəkilləri əlavə edin, yeri xəritədə işarələyin.' }

export default async function Page() {
  const p = await getProfile()
  return <div className="wrap pt-10"><ListingForm name={p?.full_name} tel={p?.phone} /></div>
}
