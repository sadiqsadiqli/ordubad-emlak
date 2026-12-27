import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { MAX_IMAGES } from '@/lib/constants'
import { presignPut, r2Ready } from '@/lib/r2'
import { getUser } from '@/lib/supabase/server'

const Body = z.object({
  files: z.array(z.object({
    size: z.number().int().positive().max(3_000_000),
    thumbSize: z.number().int().positive().max(500_000),
  })).min(1).max(MAX_IMAGES),
})

/**
 * POST /api/upload/presign
 * Brauzer artıq WebP-yə sıxdığı faylların ölçüsünü göndərir, cavabda hər biri üçün 5 dəqiqəlik iki PUT ünvanı alır
 * və şəkilləri birbaşa R2-yə yükləyir. Fayl Vercel-dən keçmir.
 */
export async function POST(req: Request) {
  const user = await getUser()
  if (!user) return NextResponse.json({ error: 'Şəkil yükləmək üçün hesabınıza daxil olun.' }, { status: 401 })
  if (!r2Ready) return NextResponse.json({ error: 'Şəkil yaddaşı qoşulmayıb. R2 açarlarını .env.local faylına yazın.' }, { status: 503 })

  const body = Body.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Fayl siyahısı düzgün deyil.' }, { status: 400 })

  const uploads = await Promise.all(body.data.files.map(async f => {
    const key = `properties/${user.id}/${randomUUID()}`
    const [url, thumbUrl] = await Promise.all([presignPut(`${key}.webp`, f.size), presignPut(`${key}-thumb.webp`, f.thumbSize)])
    return { key, url, thumbUrl }
  }))
  return NextResponse.json({ uploads })
}
