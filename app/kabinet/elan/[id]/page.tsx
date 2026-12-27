import { notFound, redirect } from 'next/navigation'
import { ListingForm } from '@/components/listing-form'
import { withImages } from '@/lib/data'
import { getUser, serverClient } from '@/lib/supabase/server'

export const metadata = { title: 'Elanı dəyiş', robots: { index: false } }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, user = await getUser()
  if (!user) redirect('/giris')
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const { data } = await (await serverClient()).from('properties').select('*, property_images(key, position)').eq('id', id).eq('owner_id', user.id).maybeSingle()
  if (!data) notFound()
  return <div className="wrap pt-10"><ListingForm listing={withImages(data)} /></div>
}
