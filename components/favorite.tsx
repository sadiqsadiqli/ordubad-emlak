'use client'
import { Heart } from 'lucide-react'
import { useSyncExternalStore } from 'react'

const KEY = 'ordubad-secilmisler'
const read = () => { try { return localStorage.getItem(KEY) ?? '[]' } catch { return '[]' } }
const parse = (s: string): string[] => { try { const a = JSON.parse(s); return Array.isArray(a) ? a : [] } catch { return [] } }
const subscribe = (cb: () => void) => {
  addEventListener('storage', cb); addEventListener(KEY, cb)
  return () => { removeEventListener('storage', cb); removeEventListener(KEY, cb) }
}
export const useFavorites = () => parse(useSyncExternalStore(subscribe, read, () => '[]'))

function toggle(slug: string) {
  const list = parse(read())
  try { localStorage.setItem(KEY, JSON.stringify(list.includes(slug) ? list.filter(s => s !== slug) : [slug, ...list].slice(0, 100))) } catch { return }
  dispatchEvent(new Event(KEY))
}

export function Favorite({ slug, label }: { slug: string; label?: boolean }) {
  const on = useFavorites().includes(slug)
  return (
    <button type="button" aria-pressed={on} aria-label={label ? undefined : 'Seçilmişlərə əlavə et'} onClick={() => toggle(slug)}
      className={label ? 'btn btn-soft' : 'grid size-11 place-items-center rounded-full bg-white/95 hover:bg-white'}>
      <Heart size={20} className={on ? 'fill-blue text-blue' : ''} />{label && (on ? 'Seçilib' : 'Seçilmişlərə at')}
    </button>
  )
}
