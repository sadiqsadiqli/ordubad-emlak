import { notFound } from 'next/navigation'
import { OwnerRow } from '@/components/owner-row'
import { withImages } from '@/lib/data'
import { getProfile, serverClient } from '@/lib/supabase/server'

export const metadata = { title: 'Yoxlama növbəsi', robots: { index: false } }
export default async function Page() {
  if ((await getProfile())?.role !== 'admin') notFound()
  const { data, error } = await (await serverClient()).from('properties').select('*, property_images(key, position)').eq('status', 'pending').order('created_at').limit(50)
  if (error) throw new Error(error.message)
  return <div className="wrap max-w-5xl pt-12"><h1 className="text-5xl">Yoxlama növbəsi</h1>{data.length ? <ul className="mt-10">{data.map(r => <OwnerRow key={r.id} l={withImages(r)} admin />)}</ul> : <p className="mt-6 text-lg text-muted">Yoxlanacaq elan yoxdur.</p>}</div>
}
