'use client'
import { MapView } from './map-view'

export const StaticMap = ({ lat, lng }: { lat: number; lng: number }) => (
  <MapView view={{ center: [lat, lng], zoom: 15 }} marker={[lat, lng]} wheel={false} label="Əmlakın xəritədə yeri" />
)
