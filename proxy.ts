import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/** Yalnız şəxsi səhifələrdə işləyir: sessiyanı yeniləyir və daxil olmayanı /giris-ə yönləndirir. */
export async function proxy(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.next()
  let res = NextResponse.next({ request: req })
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: list => {
        list.forEach(c => req.cookies.set(c.name, c.value))
        res = NextResponse.next({ request: req })
        list.forEach(c => res.cookies.set(c.name, c.value, c.options))
      },
    },
  })
  const { data: { user } } = await supabase.auth.getUser()
  if (user) return res
  const to = new URL('/giris', req.url)
  to.searchParams.set('davam', req.nextUrl.pathname)
  return NextResponse.redirect(to)
}
export const config = { matcher: ['/kabinet/:path*', '/elan-yerlesdir', '/admin/:path*'] }
