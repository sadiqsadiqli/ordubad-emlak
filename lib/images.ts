import { R2_PUBLIC_URL } from './env'

/**
 * Hər şəkil R2-də iki hazır WebP variantı ilə saxlanılır: `<key>.webp` (1920 px) və `<key>-thumb.webp` (640 px).
 * Buna görə Vercel-in ödənişli limitə düşən şəkil optimizatoruna ehtiyac qalmır.
 */
export function imageUrl(key: string, size: 'full' | 'thumb' = 'full') {
  if (key.startsWith('https://')) return `${key}?auto=format&fit=crop&q=75&w=${size === 'thumb' ? 640 : 1920}` // demo fotoları
  return `${R2_PUBLIC_URL}/${key}${size === 'thumb' ? '-thumb' : ''}.webp`
}
export const srcSet = (key: string) => `${imageUrl(key, 'thumb')} 640w, ${imageUrl(key)} 1920w`
