import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-[19px] font-semibold tracking-[-0.02em]">
      <svg viewBox="0 0 40 40" className="size-8" aria-hidden="true">
        <path d="M11 33.5C7.4 33.5 5 31 5 27.4V18c0-2 .9-3.9 2.5-5.1L16.6 6a5.5 5.5 0 0 1 6.800 0l9.100 6.900A6.400 6.400 0 0 1 35 18v9.400c0 3.600-2.400 6.100-6 6.100-7 0-7-12-9-12s-2 12-9 12Z" fill="none" stroke="var(--color-blue)" strokeWidth="5" strokeLinejoin="round" />
      </svg>
      Ordubad Əmlak
    </Link>
  )
}
