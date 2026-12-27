'use client'
import { ImagePlus, LoaderCircle, RotateCw, Star, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toWebp } from '@/lib/compress'
import { MAX_IMAGES } from '@/lib/constants'
import { DEMO } from '@/lib/env'
import { imageUrl } from '@/lib/images'

export type Item = { id: string; preview: string; key?: string; file?: File; progress: number; error?: string }
export const itemsFromKeys = (keys: string[]): Item[] => keys.map(k => ({ id: k, key: k, preview: imageUrl(k, 'thumb'), progress: 1 }))

const put = (url: string, blob: Blob, onProgress?: (p: number) => void) => new Promise<void>((ok, fail) => {
  const x = new XMLHttpRequest()
  x.open('PUT', url)
  x.setRequestHeader('Content-Type', 'image/webp'); x.setRequestHeader('Cache-Control', 'public, max-age=31536000, immutable')
  x.upload.onprogress = e => onProgress?.(e.loaded / e.total)
  x.onload = () => (x.status < 300 ? ok() : fail(new Error('Yükləmə qəbul edilmədi')))
  x.onerror = () => fail(new Error('Bağlantı kəsildi'))
  x.send(blob)
})

export function Uploader({ items, setItems }: { items: Item[]; setItems: React.Dispatch<React.SetStateAction<Item[]>> }) {
  const input = useRef<HTMLInputElement>(null)
  const queue = useRef(Promise.resolve()) // telefonun yaddaşı dolmasın deyə şəkillər növbə ilə işlənir
  const urls = useRef<string[]>([])
  const [drag, setDrag] = useState(false)
  useEffect(() => () => urls.current.forEach(u => URL.revokeObjectURL(u)), [])
  const patch = (id: string, p: Partial<Item>) => setItems(l => l.map(i => (i.id === id ? { ...i, ...p } : i)))

  async function upload(id: string, file: File) {
    try {
      const { full, thumb } = await toWebp(file).catch(() => { throw new Error('Bu şəkil formatı açılmır') })
      if (DEMO) return patch(id, { progress: 1, key: `demo/${id}` })
      const r = await fetch('/api/upload/presign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ files: [{ size: full.size, thumbSize: thumb.size }] }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      const u = j.uploads[0]
      await Promise.all([put(u.url, full, p => patch(id, { progress: Math.min(p, .98) })), put(u.thumbUrl, thumb)])
      patch(id, { progress: 1, key: u.key })
    } catch (e) { patch(id, { error: e instanceof Error ? e.message : 'Yüklənmədi' }) }
  }
  const run = (id: string, file: File) => { queue.current = queue.current.then(() => upload(id, file)) }
  function add(list: FileList | null) {
    const files = [...(list ?? [])].filter(f => f.type.startsWith('image/') || /\.hei[cf]$/i.test(f.name)).slice(0, MAX_IMAGES - items.length)
    const next = files.map(file => { const preview = URL.createObjectURL(file); urls.current.push(preview); return { id: crypto.randomUUID(), preview, file, progress: 0 } })
    setItems(l => [...l, ...next]); next.forEach(i => run(i.id, i.file))
  }

  return (
    <div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => { add(e.target.files); e.target.value = '' }} />
      {items.length < MAX_IMAGES && (
        <button type="button" onClick={() => input.current?.click()} onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}
          className={`flex w-full flex-col items-center gap-2 rounded-[22px] px-6 py-9 text-blue-deep transition-colors ${drag ? 'bg-[#cfe4ff]' : 'bg-sky hover:bg-[#d9eaff]'}`}>
          <ImagePlus size={30} strokeWidth={1.700} /><span className="font-semibold">Şəkil əlavə et</span><span className="text-sm">{items.length} / {MAX_IMAGES}. Seçin və ya bura sürükləyin</span>
        </button>
      )}
      {items.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {items.map((i, n) => (
            <li key={i.id} className="relative aspect-square overflow-hidden rounded-[16px] bg-mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.preview} alt={`Şəkil ${n + 1}`} loading="lazy" className={`size-full object-cover ${i.key ? '' : 'opacity-50'}`} />
              {!i.key && !i.error && <span role="status" aria-label="Yüklənir" className="absolute inset-0 grid place-items-center"><LoaderCircle className="animate-spin text-blue-deep" /></span>}
              {i.error && <button type="button" onClick={() => { patch(i.id, { error: undefined, progress: 0 }); if (i.file) run(i.id, i.file) }} className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/90 p-2 text-center text-xs font-medium text-danger"><RotateCw size={18} />{i.error}. Təkrarla</button>}
              {n === 0 ? <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">Əsas şəkil</span>
                : i.key && <button type="button" aria-label="Əsas şəkil et" title="Əsas şəkil et" onClick={() => setItems(l => [i, ...l.filter(x => x.id !== i.id)])} className="absolute bottom-1.5 left-1.5 grid size-9 place-items-center rounded-full bg-white"><Star size={16} /></button>}
              <button type="button" aria-label={`Şəkil ${n + 1}, sil`} onClick={() => setItems(l => l.filter(x => x.id !== i.id))} className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-white"><X size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
