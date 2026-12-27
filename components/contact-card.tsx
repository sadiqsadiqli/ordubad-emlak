'use client'
import { Check, MessageCircle, Phone, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DEMO } from '@/lib/env'
import { phone } from '@/lib/format'
import { Favorite } from './favorite'

export function ContactCard({ id, slug, title, name, tel }: { id: string; slug: string; title: string; name: string; tel: string }) {
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (DEMO) return
    try { if (sessionStorage.getItem(`b-${id}`)) return; sessionStorage.setItem(`b-${id}`, '1') } catch { /* gizli rejim */ }
    import('@/lib/supabase/client').then(m => m.browserClient().rpc('increment_views', { p_id: id }))
  }, [id])
  async function share() {
    const url = location.href
    if (navigator.share) { await navigator.share({ title, url }).catch(() => {}); return }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* icazə yoxdur */ }
  }
  const text = encodeURIComponent(`Salam, "${title}" elanı ilə bağlı yazıram.`)
  return (
    <div className="grid gap-2.5">
      <p className="mb-1 font-medium">{name}</p>
      {DEMO ? <p className="rounded-2xl bg-sky p-4 text-[15px] text-blue-deep">Bu, nümunə elandır. Real elanlarda burada sahibin nömrəsi və WhatsApp düyməsi görünür.</p> : <>
        {shown ? <a href={`tel:${tel}`} className="btn btn-blue min-h-13 text-lg"><Phone size={19} />{phone(tel)}</a>
          : <button type="button" onClick={() => setShown(true)} className="btn btn-blue min-h-13"><Phone size={19} />Nömrəni göstər</button>}
        <a href={`https://wa.me/${tel.slice(1)}?text=${text}`} target="_blank" rel="noopener nofollow" className="btn btn-line min-h-13"><MessageCircle size={19} />WhatsApp-da yaz</a>
      </>}
      <div className="grid grid-cols-2 gap-2.5 max-xs:grid-cols-1"><Favorite slug={slug} label /><button type="button" onClick={share} className="btn btn-soft">{copied ? <><Check size={18} />Kopyalandı</> : <><Share2 size={18} />Paylaş</>}</button></div>
    </div>
  )
}
