import { FavoritesList } from '@/components/favorites-list'
export const metadata = { title: 'Seçilmişlər', robots: { index: false } }
export default function Page() { return <div className="wrap pt-12"><h1 className="text-5xl">Seçilmişlər</h1><FavoritesList /></div> }
