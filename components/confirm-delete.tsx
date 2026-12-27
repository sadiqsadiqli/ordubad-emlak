'use client'
import { useRef } from 'react'
import { deleteListing } from '@/app/actions'

export function ConfirmDelete({ id, title }: { id: string; title: string }) {
  const d = useRef<HTMLDialogElement>(null)
  return <>
    <button type="button" className="btn text-danger hover:bg-mist" onClick={() => d.current?.showModal()}>Sil</button>
    <dialog ref={d} aria-label="Elanı sil" className="w-[min(440px,calc(100vw-24px))] rounded-[28px] p-7 text-ink">
      <h2 className="text-2xl">Elan silinsin?</h2><p className="mt-2 text-muted">“{title}” və şəkilləri birdəfəlik silinəcək.</p>
      <form action={deleteListing} className="mt-6 flex justify-end gap-2"><input type="hidden" name="id" value={id} /><button type="button" className="btn btn-soft" onClick={() => d.current?.close()}>Saxla</button><button className="btn bg-danger text-white">Elanı sil</button></form>
    </dialog>
  </>
}
