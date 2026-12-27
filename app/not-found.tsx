import Link from 'next/link'

export default function NotFound() {
  return <div className="wrap py-28 text-center"><h1 className="text-5xl">Bu elan artıq yoxdur</h1><p className="mx-auto mt-4 max-w-md text-lg text-muted">Elan bağlanıb və ya ünvan səhv yazılıb. Oxşar elanlara siyahıda baxa bilərsiniz.</p><Link href="/elanlar" className="btn btn-blue mt-8">Elanlara bax</Link></div>
}
