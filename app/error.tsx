'use client'
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-28 text-center"><h1 className="text-5xl">Səhifə açılmadı</h1><p className="mx-auto mt-4 max-w-md text-lg text-muted">Serverlə əlaqə kəsildi. Bir neçə saniyədən sonra yenidən yoxlayın.</p><button type="button" onClick={reset} className="btn btn-blue mt-8">Yenidən yüklə</button></div>
}
