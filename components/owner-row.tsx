import Link from 'next/link'
import { setStatus } from '@/app/actions'
import { STATUSES } from '@/lib/constants'
import { num, place, price, specs } from '@/lib/format'
import type { ListingDetail, Status } from '@/lib/types'
import { ConfirmDelete } from './confirm-delete'
import { Photo } from './photo'

const TONE: Record<Status, string> = { active: 'bg-[#dff3e4] text-[#14532d]', pending: 'bg-[#fdeccb] text-[#6b4300]', rejected: 'bg-[#fbe0dc] text-[#8c1420]', paused: 'bg-mist text-ink', closed: 'bg-mist text-ink' }

export function OwnerRow({ l, admin }: { l: ListingDetail; admin?: boolean }) {
  const act = (status: Status, text: string, cls = 'btn-soft') => <form action={setStatus}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value={status} /><button className={`btn ${cls}`}>{text}</button></form>
  return (
    <li className="grid gap-5 border-t border-line py-6 sm:grid-cols-[200px_1fr]">
      <div className="aspect-[4/3] overflow-hidden rounded-[18px]"><Photo src={l.images[0]} alt="" sizes="200px" /></div>
      <div className="min-w-0">
        <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${TONE[l.status]}`}>{STATUSES[l.status]}</span>
        <h2 className="mt-2 text-xl leading-snug">{l.status === 'active' ? <Link href={`/elan/${l.slug}`} className="hover:underline">{l.title}</Link> : l.title}</h2>
        <p className="mt-1 text-muted">{[price(l), ...specs(l), place(l)].join(', ')}</p>
        {admin ? <><p className="mt-3 max-w-[70ch] whitespace-pre-line text-[15px]">{l.description}</p><p className="mt-2 text-[15px] text-muted">{l.contact_name}, {l.contact_phone}. <a className="underline" target="_blank" rel="noopener" href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=17/${l.lat}/${l.lng}`}>Xəritədə yoxla</a></p></>
          : <p className="mt-1 text-[15px] text-muted">{num(l.views)} baxış</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {admin ? <>{act('active', 'Yayımla', 'btn-blue')}{act('rejected', 'Qəbul etmə')}</> : <>
            <Link href={`/kabinet/elan/${l.id}`} className="btn btn-soft">Dəyiş</Link>
            {l.status === 'active' && <>{act('paused', 'Dayandır')}{act('closed', l.deal === 'sale' ? 'Satıldı' : 'Kirayə verildi')}</>}
            {l.status === 'paused' && act('active', 'Yenidən yayımla', 'btn-blue')}
            <ConfirmDelete id={l.id} title={l.title} /></>}
        </div>
      </div>
    </li>
  )
}
