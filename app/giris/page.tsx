import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { safePath } from '@/lib/safe-path'
import { getUser } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Giriş', robots: { index: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ davam?: string }> }) {
  const next = safePath((await searchParams).davam)
  if (await getUser()) redirect(next)
  return <div className="wrap pt-16"><AuthForm next={next} /></div>
}
