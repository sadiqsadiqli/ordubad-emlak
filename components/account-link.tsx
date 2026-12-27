'use client'
import { UserRound } from 'lucide-react'
import Link from 'next/link'

/** /kabinet daxil olmayan istifadəçini özü /giris-ə yönləndirir, ona görə başlıq statik (və ISR-ə uyğun) qalır. */
export const AccountLink = () => (
  <Link href="/kabinet" prefetch={false} aria-label="Kabinet" className="grid size-11 place-items-center rounded-full hover:bg-mist"><UserRound size={21} /></Link>
)
