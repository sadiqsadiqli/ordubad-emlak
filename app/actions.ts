'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { CITIES, FEATURES, KINDS, MAX_IMAGES } from '@/lib/constants'
import { normalizePhone } from '@/lib/format'
import { deleteImages } from '@/lib/r2'
import { getProfile, getUser, serverClient } from '@/lib/supabase/server'

const opt = <T extends z.ZodType>(s: T) => z.preprocess(v => (v === '' || v == null ? null : v), s.nullable())
const Listing = z.object({
  deal: z.enum(['sale', 'rent']),
  kind: z.string().refine(k => Object.hasOwn(KINDS, k)),
  title: z.string().trim().min(10, 'Başlıq ən azı 10 simvol olsun.').max(120, 'Başlıq 120 simvoldan uzun olmasın.'),
  description: z.string().trim().min(20, 'Təsvirdə ən azı bir-iki cümlə yazın.').max(4000, 'Təsvir 4000 simvoldan uzun olmasın.'),
  price: z.coerce.number('Qiyməti rəqəmlə yazın.').int('Qiyməti tam ədədlə yazın.').positive('Qiyməti yazın.').max(1e9),
  rooms: opt(z.coerce.number().int().min(1).max(50, 'Otaq sayını yoxlayın.')),
  area_m2: opt(z.coerce.number().positive('Sahəni yoxlayın.').max(1e6)),
  land_sot: opt(z.coerce.number().positive('Torpaq sahəsini yoxlayın.').max(1e6)),
  floor: opt(z.coerce.number().int().min(-2).max(100)),
  floors_total: opt(z.coerce.number().int().min(1).max(100)),
  city: z.string().refine(c => Object.hasOwn(CITIES, c), 'Şəhəri seçin.'),
  district: z.string().trim().max(80), address: z.string().trim().max(120),
  lat: z.number('Yeri xəritədə işarələyin.').min(38.3).max(42), lng: z.number('Yeri xəritədə işarələyin.').min(44.7).max(50.7),
  features: z.array(z.string()).transform(a => a.filter(f => Object.hasOwn(FEATURES, f))),
  contact_name: z.string().trim().min(2, 'Adınızı yazın.').max(80),
  contact_phone: z.string().transform(normalizePhone).pipe(z.string().regex(/^\+994\d{9}$/, 'Nömrəni 050 123 45 67 formasında yazın.')),
}).superRefine((v, c) => {
  if (v.kind === 'land' ? !v.land_sot : !v.area_m2) c.addIssue({ code: 'custom', path: [v.kind === 'land' ? 'land_sot' : 'area_m2'], message: 'Sahəni yazın.' })
  if (v.floor && v.floors_total && v.floor > v.floors_total) c.addIssue({ code: 'custom', path: ['floor'], message: 'Mərtəbə binanın mərtəbə sayından çoxdur.' })
})

export type SaveResult = { ok: true; id: string } | { ok: false; message: string; errors?: Record<string, string> }

export async function saveListing(id: string | null, input: unknown, images: string[]): Promise<SaveResult> {
  const user = await getUser()
  if (!user) return { ok: false, message: 'Elanı göndərmək üçün hesabınıza daxil olun.' }
  const parsed = Listing.safeParse(input)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message
    return { ok: false, message: 'Qırmızı ilə göstərilən sahələri düzəldin.', errors }
  }
  if (!Array.isArray(images) || images.length > MAX_IMAGES || images.some(k => typeof k !== 'string')) return { ok: false, message: `Ən çoxu ${MAX_IMAGES} şəkil əlavə etmək olar.` }

  const db = await serverClient()
  const failed: SaveResult = { ok: false, message: 'Elan yadda saxlanmadı. Bir azdan yenidən göndərin.' }
  let old: string[] = []
  if (id) {
    const { data, error } = await db.from('properties').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', id).eq('owner_id', user.id).select('slug, property_images(key)').maybeSingle()
    if (error || !data) { console.error(error); return failed }
    old = data.property_images.map((i: { key: string }) => i.key)
    revalidatePath(`/elan/${data.slug}`)
  } else {
    const { data, error } = await db.from('properties').insert(parsed.data).select('id').single()
    if (error) { console.error(error); return failed }
    id = data.id as string
  }
  if (images.length) {
    const { error } = await db.from('property_images').upsert(images.map((key, position) => ({ property_id: id, key, position })), { onConflict: 'property_id,key' })
    if (error) {
      console.error(error)
      if (!old.length) await db.from('properties').delete().eq('id', id)
      return failed
    }
  }
  const gone = old.filter(k => !images.includes(k))
  if (gone.length) {
    await db.from('property_images').delete().eq('property_id', id).in('key', gone)
    await deleteImages(gone).catch(console.error)
  }
  revalidatePath('/kabinet')
  return { ok: true, id: id! }
}

const refresh = (l: { slug: string; city: string }) => { revalidatePath('/'); revalidatePath(`/elan/${l.slug}`); revalidatePath(`/emlak/${l.city}`); revalidatePath('/kabinet'); revalidatePath('/admin') }

export async function setStatus(form: FormData) {
  const id = z.uuid().parse(form.get('id')), status = z.enum(['active', 'paused', 'closed', 'rejected']).parse(form.get('status'))
  if (!(await getUser())) redirect('/giris')
  if (status === 'rejected' && (await getProfile())?.role !== 'admin') return
  // Kimin nəyi dəyişə biləcəyinə RLS və properties_before_write trigger-i qərar verir
  const { data, error } = await (await serverClient()).from('properties').update({ status }).eq('id', id).select('slug, city').maybeSingle()
  if (error) console.error(error)
  if (data) refresh(data)
}

export async function deleteListing(form: FormData) {
  const id = z.uuid().parse(form.get('id'))
  if (!(await getUser())) redirect('/giris')
  const db = await serverClient()
  const { data: imgs } = await db.from('property_images').select('key').eq('property_id', id)
  const { data } = await db.from('properties').delete().eq('id', id).select('slug, city').maybeSingle()
  if (!data) return // elan bu istifadəçinin deyil: şəkillərə də toxunmuruq
  await deleteImages((imgs ?? []).map(i => i.key)).catch(console.error)
  refresh(data)
}

export async function signOut() {
  await (await serverClient()).auth.signOut()
  redirect('/')
}
