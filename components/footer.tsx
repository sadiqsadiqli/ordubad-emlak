import Link from 'next/link'
import { CITIES, KINDS } from '@/lib/constants'
import { CONTACT, SITE_NAME } from '@/lib/env'
import { phone } from '@/lib/format'
import { Logo } from './logo'

const col = 'flex flex-col items-start gap-3 text-[15px] text-muted [&_a:hover]:text-ink [&_a:hover]:underline'

export function Footer() {
  const contact = CONTACT.phone || CONTACT.email || CONTACT.address
  return (
    <footer className="mt-24 bg-mist pb-24 pt-14 sm:pb-6">
      <div className="wrap grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><Logo /><p className="mt-4 max-w-xs text-[15px] text-muted">Ordubadda, Naxçıvanda və Azərbaycanın digər şəhərlərində ev, mənzil, torpaq və obyekt elanları.</p></div>
        <nav aria-label="Əmlak növləri" className={col}>
          <h2 className="text-base text-ink">Əmlak növləri</h2>
          {Object.entries(KINDS).map(([k, v]) => <Link key={k} href={`/elanlar?emlak=${k}`}>{v}</Link>)}
        </nav>
        <nav aria-label="Şəhərlər" className={col}>
          <h2 className="text-base text-ink">Şəhərlər</h2>
          {['ordubad', 'naxcivan', 'culfa', 'serur', 'baki'].map(c => <Link key={c} href={`/emlak/${c}`}>{CITIES[c].name}</Link>)}
        </nav>
        <div className={col}>
          <h2 className="text-base text-ink">{contact ? 'Əlaqə' : 'Elan sahibləri üçün'}</h2>
          {CONTACT.phone && <a href={`tel:${CONTACT.phone}`}>{phone(CONTACT.phone)}</a>}
          {CONTACT.email && <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>}
          {CONTACT.address && <span>{CONTACT.address}</span>}
          <Link href="/elan-yerlesdir">Elan yerləşdir</Link>
          <Link href="/kabinet" prefetch={false}>Elanlarım</Link>
        </div>
      </div>
      <div className="wrap mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <span className="ml-auto text-right"><a href="https://sadigsadigli.com" target="_blank" rel="noopener" className="font-medium text-ink underline underline-offset-2">Sadiq Sadiqli</a> tərəfindən hazırlanıb</span>
      </div>
    </footer>
  )
}
