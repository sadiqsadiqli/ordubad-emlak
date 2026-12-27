/**
 * Şəkli brauzerdə 1920 px və 640 px WebP-yə çevirir. EXIF istiqaməti nəzərə alınır, GPS və digər metadata silinir.
 * Safari canvas-dan WebP çıxara bilmir, orada WASM kodlayıcı işə düşür.
 */
async function encode(bmp: ImageBitmap, max: number, quality: number): Promise<Blob> {
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height)
  const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', quality))
  if (blob?.type === 'image/webp') return blob
  const { encode: wasm } = await import('@jsquash/webp')
  return new Blob([await wasm(g.getImageData(0, 0, c.width, c.height), { quality: quality * 100 })], { type: 'image/webp' })
}

export async function toWebp(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    let full = await encode(bmp, 1920, .8)
    if (full.size > 2_900_000) full = await encode(bmp, 1600, .65)
    return { full, thumb: await encode(bmp, 640, .72) }
  } finally { bmp.close() }
}
