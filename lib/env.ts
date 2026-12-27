export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
export const R2_PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? '').replace(/\/$/, '')

/** Supabase açarları verilməyibsə, sayt nümunə elanlarla açılır. */
export const DEMO = !SUPABASE_URL || !SUPABASE_KEY

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000')).replace(/\/$/, '')
export const SITE_NAME = 'Ordubad Əmlak'

export const CONTACT = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? '',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? '',
}
