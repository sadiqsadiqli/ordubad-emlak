import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'Giriş' }
export default function Page() { return <div className="wrap pt-16"><AuthForm next="/kabinet" /></div> }
