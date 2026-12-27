import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { signOut } from '@/app/actions'
import { OwnerRow } from '@/components/owner-row'
import { withImages } from '@/lib/data'
import { getProfile, getUser, serverClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Elanlarım', robots: { index: false } }

export default async function Page() {
  const user = await getUser()
  if (!user) redirect('/giris')
  const profile = await getProfile()
  const { data, error } = await (await serverClient()).from('properties').select('*, property_images(key, position)').eq('owner_id', user.id).order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (
    <div className="wrap max-w-5xl pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-5xl">Elanlarım</h1>
        <div className="flex flex-wrap gap-2">{profile?.role === 'admin' && <Link href="/admin" className="btn btn-soft">Yoxlama növbəsi</Link>}<Link href="/elan-yerlesdir" className="btn btn-blue">Elan yerləşdir</Link><form action={signOut}><button className="btn hover:bg-mist">Çıxış</button></form></div></div>
      {data.length ? <ul className="mt-10">{data.map(r => <OwnerRow key={r.id} l={withImages(r)} />)}</ul>
        : <div className="mt-10 rounded-[28px] bg-mist p-8"><p className="text-xl font-semibold">Hələ elanınız yoxdur</p><p className="mt-1 text-muted">Şəkilləri və yeri əlavə edin, yoxlamadan sonra elan xəritədə görünəcək.</p></div>}
    </div>
  )
}
