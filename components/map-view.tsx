'use client'
import type * as Leaflet from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_VIEW } from '@/lib/constants'
import { shortPrice } from '@/lib/format'
import type { Pin } from '@/lib/types'

export type Bbox = [number, number, number, number]
type Props = {
  pins?: Pin[]; activeId?: string | null; onPin?: (id: string | null) => void
  /** İlkin görünüş; `key` dəyişəndə xəritə yeni yerə keçir. */
  view?: { center: [number, number]; zoom: number; key?: string }
  fitPins?: string; bbox?: Bbox
  onMove?: (b: Bbox) => void
  circle?: { center: [number, number]; radius: number }
  marker?: [number, number] | null; onPick?: (p: [number, number]) => void
  wheel?: boolean; label: string; className?: string
}

export function MapView(props: Props) {
  const { pins, activeId, view = DEFAULT_VIEW as NonNullable<Props['view']>, fitPins, circle, marker, className = '' } = props
  const box = useRef<HTMLDivElement>(null)
  const cb = useRef(props); cb.current = props
  const markers = useRef(new Map<string, Leaflet.Marker>())
  const [ctx, setCtx] = useState<{ L: typeof Leaflet; map: Leaflet.Map } | null>(null)

  useEffect(() => {
    let dead = false, map: Leaflet.Map | undefined, ro: ResizeObserver | undefined
    ;(async () => {
      const L = (await import('leaflet')).default as typeof Leaflet
      ;(window as unknown as { L: typeof Leaflet }).L = L // markercluster qlobal L axtarır
      await import('leaflet.markercluster')
      if (dead || !box.current) return
      const p = cb.current
      map = L.map(box.current, { zoomControl: false, scrollWheelZoom: p.wheel ?? true, minZoom: 6 })
      if (p.bbox) map.fitBounds([[p.bbox[1], p.bbox[0]], [p.bbox[3], p.bbox[2]]], { animate: false })
      else map.setView(view.center, view.zoom)
      L.control.zoom({ position: 'topright', zoomInTitle: 'Yaxınlaşdır', zoomOutTitle: 'Uzaqlaşdır' }).addTo(map)
      map.attributionControl.setPrefix(false)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map)
      // Yalnız istifadəçinin hərəkəti axtarışı dəyişir, proqramın öz sürüşdürməsi yox
      let byUser = false
      const mark = () => { byUser = true }
      map.on('dragstart', mark)
      for (const e of ['wheel', 'keydown', 'dblclick', 'touchmove']) box.current.addEventListener(e, mark, { passive: true })
      box.current.querySelector('.leaflet-control-zoom')?.addEventListener('click', mark, true)
      map.on('moveend', () => {
        if (!byUser) return
        byUser = false
        const b = map!.getBounds()
        cb.current.onMove?.([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()])
      })
      map.on('click', e => { cb.current.onPick?.([e.latlng.lat, e.latlng.lng]); cb.current.onPin?.(null) })
      let hidden = !box.current.clientWidth
      ro = new ResizeObserver(([e]) => {
        map!.invalidateSize({ pan: false })
        const now = !e.contentRect.width
        if (hidden && !now) setCtx({ L, map: map! }) // telefonda xəritə sonradan açılır: kadr yenidən qurulur
        hidden = now
      })
      ro.observe(box.current)
      setCtx({ L, map })
    })()
    return () => { dead = true; ro?.disconnect(); map?.remove(); setCtx(null) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { // elan nişanları
    if (!ctx || !pins) return
    const { L, map } = ctx
    const group = L.markerClusterGroup({
      showCoverageOnHover: false, maxClusterRadius: 46, chunkedLoading: true,
      iconCreateFunction: c => L.divIcon({ html: `<span class="pin-group">${c.getChildCount()}</span>`, className: '', iconSize: [44, 44] }),
    })
    markers.current.clear()
    for (const p of pins) {
      const m = L.marker([p.lat, p.lng], { icon: L.divIcon({ html: `<span class="pin">${shortPrice(p.price)}</span>`, className: 'pin-wrap', iconSize: [0, 0] }), alt: p.title, title: p.title, riseOnHover: true })
      m.on('click', () => cb.current.onPin?.(p.id))
      markers.current.set(p.id, m); group.addLayer(m)
    }
    map.addLayer(group)
    return () => { map.removeLayer(group) }
  }, [ctx, pins])

  useEffect(() => { // seçilmiş nişan
    if (!activeId) return
    const el = () => markers.current.get(activeId)?.getElement()
    el()?.classList.add('on')
    return () => el()?.classList.remove('on')
  }, [ctx, pins, activeId])

  useEffect(() => { // filtr dəyişəndə nəticələri kadra sal
    if (!ctx || !fitPins || !cb.current.pins?.length || cb.current.bbox) return
    const b = ctx.L.latLngBounds(cb.current.pins.map(p => [p.lat, p.lng]))
    ctx.map.fitBounds(b, { padding: [60, 60], maxZoom: 15, animate: false })
  }, [ctx, fitPins])

  useEffect(() => { if (ctx && view.key && !cb.current.bbox) ctx.map.setView(view.center, view.zoom) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx, view.key])

  const cLat = circle?.center[0], cLng = circle?.center[1], cR = circle?.radius
  useEffect(() => {
    if (!ctx || cLat === undefined || cLng === undefined || !cR) return
    const g = ctx.L.featureGroup([
      ctx.L.circle([cLat, cLng], { radius: cR, color: '#0064e0', weight: 2, fillOpacity: .08, interactive: false }),
      ctx.L.marker([cLat, cLng], { icon: ctx.L.divIcon({ html: '<div class="pin-dot"></div>', className: '', iconSize: [22, 22] }), interactive: false }),
    ]).addTo(ctx.map)
    ctx.map.fitBounds(g.getBounds(), { padding: [20, 20] })
    return () => { g.remove() }
  }, [ctx, cLat, cLng, cR])

  const mLat = marker?.[0], mLng = marker?.[1]
  useEffect(() => {
    if (!ctx || mLat === undefined || mLng === undefined) return
    const drag = Boolean(cb.current.onPick)
    const m = ctx.L.marker([mLat, mLng], { draggable: drag, alt: 'Əmlakın yeri', icon: ctx.L.divIcon({ html: '<div class="pin-dot"></div>', className: '', iconSize: [22, 22] }) }).addTo(ctx.map)
    m.on('dragend', () => { const p = m.getLatLng(); cb.current.onPick?.([p.lat, p.lng]) })
    return () => { m.remove() }
  }, [ctx, mLat, mLng])

  return <div ref={box} role="region" aria-label={props.label} className={`size-full ${className}`} />
}
