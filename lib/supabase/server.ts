import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { DEMO, SUPABASE_KEY, SUPABASE_URL } from '../env'

/** Sessiyalı klient: kabinet, admin və server action-lar üçün. */
export async function serverClient() {
  const jar = await cookies()
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => { try { list.forEach(c => jar.set(c.name, c.value, c.options)) } catch { /* Server Component: proxy.ts yeniləyir */ } },
    },
  })
}

/** Cookie oxumayan klient: açıq səhifələr ISR ilə keşlənə bilsin deyə. */
export const publicClient = () => createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

export const getUser = cache(async () => {
  if (DEMO) return null
  const { data } = await (await serverClient()).auth.getUser()
  return data.user
})

export const getProfile = cache(async () => {
  const user = await getUser()
  if (!user) return null
  const { data } = await (await serverClient()).from('profiles').select('full_name, phone, role').eq('id', user.id).single()
  return data as { full_name: string; phone: string; role: 'user' | 'admin' } | null
})
