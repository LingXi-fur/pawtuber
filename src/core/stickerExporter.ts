/**
 * Serialize a live SVGElement into a crisp transparent-background PNG Blob (e.g. 1024x1024 sticker).
 */
export async function exportSvgElementToPngBlob(
  svgEl: SVGSVGElement,
  size = 1024,
): Promise<Blob> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(size))
  clone.setAttribute('height', String(size))

  const serialized = new XMLSerializer().serializeToString(clone)
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Failed to rasterize SVG sticker'))
      el.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')

    // Keep background 100% transparent for QQ/WeChat/Telegram stickers & OBS!
    const vb = svgEl.viewBox.baseVal
    const srcRatio = vb && vb.width > 0 && vb.height > 0 ? vb.width / vb.height : 600 / 520
    let drawW = size
    let drawH = size
    if (srcRatio > 1) {
      drawH = Math.round(size / srcRatio)
    } else {
      drawW = Math.round(size * srcRatio)
    }
    const dx = Math.round((size - drawW) / 2)
    const dy = Math.round((size - drawH) / 2)
    ctx.drawImage(img, dx, dy, drawW, drawH)

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b)
        else reject(new Error('PNG export failed'))
      }, 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}
