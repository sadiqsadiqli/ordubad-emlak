'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DEMO } from '@/lib/env'
import { normalizePhone } from '@/lib/format'
import { browserClient } from '@/lib/supabase/client'

type Mode = 'login' | 'signup' | 'reset'
const T: Record<Mode, [string, string]> = { login: ['Hesabınıza daxil olun', 'Daxil ol'], signup: ['Hesab yaradın', 'Hesab yarat'], reset: ['Şifrəni yeniləyin', 'Link göndər'] }
const ERR: Record<string, string> = {
  invalid_credentials: 'E-poçt və ya şifrə səhvdir.', email_not_confirmed: 'E-poçtunuza göndərilən linkə daxil olub hesabı təsdiqləyin.',
  user_already_exists: 'Bu e-poçtla hesab var. Daxil olun.', weak_password: 'Şifrə ən azı 8 simvol olsun.', over_email_send_rate_limit: 'Çox sorğu göndərildi. Bir neçə dəqiqə gözləyin.',
}

export function AuthForm({ next }: { next: string }) {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('login')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(DEMO ? { ok: true, text: 'Demo rejimi: giriş Supabase açarları qoşulandan sonra işləyəcək.' } : null)
  const [busy, setBusy] = useState(false)
  const swap = (m: Mode) => { setMode(m); setMsg(null) }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (DEMO) return
    const d = new FormData(e.currentTarget), email = String(d.get('email')).trim(), password = String(d.get('password') ?? '')
    const auth = browserClient().auth, back = (to: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(to)}`
    setBusy(true); setMsg(null)
    const { data, error } = mode === 'login' ? await auth.signInWithPassword({ email, password })
      : mode === 'signup' ? await auth.signUp({ email, password, options: { emailRedirectTo: back(next), data: { full_name: String(d.get('name')).trim(), phone: d.get('phone') ? normalizePhone(String(d.get('phone'))) : '' } } })
      : { ...(await auth.resetPasswordForEmail(email, { redirectTo: back('/kabinet/parol') })), data: null }
    setBusy(false)
    if (error) return setMsg({ ok: false, text: ERR[error.code ?? ''] ?? 'Əməliyyat alınmadı. Bir azdan yenidən yoxlayın.' })
    if (data && 'session' in data && data.session) { router.replace(next); router.refresh(); return }
    setMsg({ ok: true, text: mode === 'signup' ? 'E-poçtunuza təsdiq linki göndərdik. Linkə daxil olandan sonra elan yerləşdirə bilərsiniz.' : 'Bu e-poçtla hesab varsa, şifrə linki göndərildi.' })
  }
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-center text-4xl leading-tight">{T[mode][0]}</h1>
      <form onSubmit={submit} className="mt-9 grid gap-4">
        {mode === 'signup' && <><label className="grid gap-2 font-medium">Adınız<input name="name" required minLength={2} maxLength={80} autoComplete="name" className="field font-normal" /></label>
          <label className="grid gap-2 font-medium">Telefon<input name="phone" type="tel" autoComplete="tel" placeholder="050 123 45 67" className="field font-normal" /></label></>}
        <label className="grid gap-2 font-medium">E-poçt<input name="email" type="email" required autoComplete="email" className="field font-normal" /></label>
        {mode !== 'reset' && <label className="grid gap-2 font-medium">Şifrə<input name="password" type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="field font-normal" /></label>}
        {msg && <p role="alert" className={msg.ok ? 'rounded-2xl bg-sky p-4 text-blue-deep' : 'font-medium text-danger'}>{msg.text}</p>}
        <button disabled={busy || DEMO} className="btn btn-blue min-h-14 text-base">{busy ? 'Gözləyin…' : T[mode][1]}</button>
      </form>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {mode !== 'login' && <button type="button" className="btn btn-soft" onClick={() => swap('login')}>Daxil ol</button>}
        {mode !== 'signup' && <button type="button" className="btn btn-soft" onClick={() => swap('signup')}>Hesab yarat</button>}
        {mode === 'login' && <button type="button" className="btn hover:bg-mist" onClick={() => swap('reset')}>Şifrəni unutmusunuz?</button>}
      </div>
    </div>
  )
}
