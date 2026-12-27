import { Heart, Plus } from 'lucide-react'
import Link from 'next/link'
import { AccountLink } from './account-link'
import { Logo } from './logo'

const NAV = [['/elanlar?nov=sale', 'Satış'], ['/elanlar?nov=rent', 'Kirayə'], ['/elanlar', 'Bütün elanlar']]

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
      <a href="#esas" className="btn btn-blue absolute left-4 top-3 -translate-y-24 focus:translate-y-0">Əsas məzmuna keç</a>
      <div className="wrap flex h-[72px] items-center gap-2">
        <Logo />
        <nav aria-label="Əsas" className="mx-auto hidden md:flex">
          {NAV.map(([href, label]) => <Link key={href} href={href} className="btn px-4 hover:bg-mist">{label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/secilmisler" aria-label="Seçilmişlər" className="grid size-11 place-items-center rounded-full hover:bg-mist"><Heart size={21} /></Link>
          <AccountLink />
          <Link href="/elan-yerlesdir" className="btn btn-blue ml-1 max-sm:hidden"><Plus size={18} />Elan yerləşdir</Link>
          <Link href="/elan-yerlesdir" aria-label="Elan yerləşdir" className="ml-1 grid size-11 place-items-center rounded-full bg-blue text-white sm:hidden"><Plus size={21} /></Link>
        </div>
      </div>
    </header>
  )
}
