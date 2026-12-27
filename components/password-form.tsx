'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { browserClient } from '@/lib/supabase/client'

export function PasswordForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  return (
    <form className="mx-auto grid max-w-md gap-4" onSubmit={async e => {
      e.preventDefault()
      const { error } = await browserClient().auth.updateUser({ password: String(new FormData(e.currentTarget).get('password')) })
      if (error) setError('Şifrə dəyişmədi. Əvvəlkindən fərqli, ən azı 8 simvollu şifrə yazın.'); else router.replace('/kabinet')
    }}>
      <h1 className="mb-5 text-center text-4xl">Yeni şifrə</h1>
      <label className="grid gap-2 font-medium">Şifrə<input name="password" type="password" required minLength={8} autoComplete="new-password" className="field font-normal" /></label>
      {error && <p role="alert" className="font-medium text-danger">{error}</p>}
      <button className="btn btn-blue min-h-14">Şifrəni saxla</button>
    </form>
  )
}
