'use client'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { imageUrl } from '@/lib/images'
import { Photo } from './photo'

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const box = useRef<HTMLDialogElement>(null)
  const [i, setI] = useState(0)
  const open = (n: number) => { setI(n); box.current?.showModal() }
  const step = (d: number) => setI(v => (v + d + images.length) % images.length)
  if (!images.length) return <div className="h-64 overflow-hidden rounded-[28px] sm:h-80"><Photo alt="" sizes="100vw" /></div>
  const rest = images.length >= 5 ? images.slice(1, 5) : images.length >= 3 ? images.slice(1, 3) : images.slice(1, 2)
  const cols = rest.length === 4 ? 'md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2' : rest.length === 2 ? 'md:grid-cols-[2fr_1fr] md:grid-rows-2' : rest.length ? 'md:grid-cols-2' : ''
  return (
    <>
      <div className={`relative grid h-[min(68vw,520px)] gap-2 overflow-hidden rounded-[28px] ${cols}`}>
        {[images[0], ...rest].map((src, n) => (
          <button key={src} type="button" onClick={() => open(n)} aria-label={`Şəkil ${n + 1}, böyüt`} className={`min-h-0 overflow-hidden -outline-offset-4 ${n ? 'max-md:hidden' : rest.length > 1 ? 'md:row-span-2' : ''}`}>
            <Photo src={src} alt={`${title}, şəkil ${n + 1}`} eager={!n} sizes={n ? '30vw' : '(min-width: 768px) 60vw, 100vw'} />
          </button>
        ))}
        {images.length > 1 && <button type="button" onClick={() => open(0)} className="btn absolute bottom-4 right-4 bg-white hover:bg-mist">{images.length} şəkil</button>}
      </div>
      <dialog ref={box} aria-label="Şəkil qalereyası" onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#0a1317] text-white">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-3 pl-6"><span>{i + 1} / {images.length}</span>
            <button type="button" aria-label="Qalereyanı bağla" onClick={() => box.current?.close()} className="grid size-12 place-items-center rounded-full hover:bg-white/15"><X /></button></div>
          <div className="relative min-h-0 flex-1 px-2 pb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={i} src={imageUrl(images[i])} alt={`${title}, şəkil ${i + 1}`} loading="lazy" className="size-full object-contain" />
            {images.length > 1 && <>
              <button type="button" aria-label="Əvvəlki şəkil" onClick={() => step(-1)} className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink"><ChevronLeft /></button>
              <button type="button" aria-label="Növbəti şəkil" onClick={() => step(1)} className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink"><ChevronRight /></button>
            </>}
          </div>
        </div>
      </dialog>
    </>
  )
}
