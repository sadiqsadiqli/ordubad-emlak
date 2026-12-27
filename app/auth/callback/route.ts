import { NextResponse } from 'next/server'
import { safePath } from '@/lib/safe-path'
import { serverClient } from '@/lib/supabase/server'

export async function GET(req: Request) {
  const url = new URL(req.url), code = url.searchParams.get('code')
  const ok = code && !(await (await serverClient()).auth.exchangeCodeForSession(code)).error
  return NextResponse.redirect(new URL(ok ? safePath(url.searchParams.get('next')) : '/giris', url.origin))
}
