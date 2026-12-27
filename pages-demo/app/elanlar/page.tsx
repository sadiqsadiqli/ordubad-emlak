import type { Metadata } from 'next'
import { Suspense } from 'react'
import { StaticExplorer } from './static-explorer'

export const metadata: Metadata = { title: 'Əmlak elanları və xəritə' }
export default function Page() { return <Suspense fallback={<div className="min-h-dvh" />}><StaticExplorer /></Suspense> }
