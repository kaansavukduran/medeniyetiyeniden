import type { Page, Theme } from './content'

export const artBase = import.meta.env.BASE_URL + 'art/'
const showGrid = import.meta.env.DEV && new URLSearchParams(location.search).has('izgara')
export const pixelGrid = showGrid ? '<span class="plate-grid" aria-hidden="true"></span>' : ''

const locations: Record<Theme, string> = {
  river: 'Dere kıyısı', shelter: 'Kamp krokisi', fire: 'Isınma alanı', supplies: 'Saha deposu',
  field: 'Deneme tarlası', workshop: 'Atölye', watermill: 'Su değirmeni', power: 'Enerji istasyonu',
  optics: 'Optik masası', digital: 'Devre atölyesi', chip: 'Üretim laboratuvarı',
}

const backgrounds: Record<Theme, string> = {
  river: 'river', shelter: 'river', fire: 'river', supplies: 'field', field: 'field', workshop: 'workshop',
  watermill: 'mill', power: 'power', optics: 'optics', digital: 'digital', chip: 'chip',
}

export const guides = { aion: new Image(), omer: new Image() }
export const guideSize = (image: HTMLImageElement) => image.naturalHeight || 192
export const guideFoot = (image: HTMLImageElement) => guideSize(image) - 13

export function landscape(page: Page) {
  return '<img class="plate-landscape" width="720" height="440" src="' + artBase + 'atlas/' + backgrounds[page.theme] +
    '.webp" alt="" decoding="async">'
}

export function guideName(page: Page) {
  return page.guide === 'omer' ? 'Baykuş Ömer' : 'Aion'
}

export function portrait(page: Page) {
  return '<img class="guide-face" width="256" height="256" src="' + artBase + 'atlas/' + (page.guide ?? 'aion') +
    '-portrait.png" loading="lazy" decoding="async" alt="">'
}

export function plateLocation(page: Page) {
  return locations[page.theme]
}

export function stampGuide(ctx: CanvasRenderingContext2D, guide: HTMLImageElement, frame: number, x: number, y: number, size: number) {
  const cell = guideSize(guide)
  if (!guide.naturalWidth || guide.naturalWidth < cell) return
  const column = frame % Math.floor(guide.naturalWidth / cell)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(guide, column * cell, 0, cell, cell, x, y, size, size)
}
