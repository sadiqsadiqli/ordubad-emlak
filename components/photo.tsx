'use client'
import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { imageUrl, srcSet } from '@/lib/images'

/** Hazır WebP variantlarını göstərir. `eager` yalnız ilk ekrandakı şəkil üçündür, qalanları lazy yüklənir. */
export function Photo({ src, alt, sizes, eager, className = '' }: { src?: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  const [bad, setBad] = useState(false)
  if (!src || bad) return (
    <span className={`grid size-full place-items-center bg-sky text-blue-deep ${className}`}>
      <span className="flex flex-col items-center gap-2 text-sm font-medium"><ImageOff size={26} aria-hidden="true" />{src ? 'Şəkil açılmadı' : 'Şəkil əlavə edilməyib'}</span>
    </span>
  )
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl(src, 'thumb')} srcSet={srcSet(src)} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async"
      onError={() => setBad(true)} ref={el => { if (el?.complete && !el.naturalWidth) setBad(true) }} className={`size-full bg-mist object-cover ${className}`} />
  )
}
