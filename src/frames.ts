/**
 * First frames of the neighbouring lessons' guided 3D scenes. The live scene draws them once, shortly
 * after it opens (src/guides/player.ts), so the page curl (src/turning.ts) can show the next or
 * previous page's model rather than an empty stage frame. Only the current page's neighbours are kept.
 */
const frames = new Map<string, HTMLCanvasElement>()

export function keepFrames(keys: string[]) {
  frames.forEach((_, key) => { if (keys.indexOf(key) < 0) frames.delete(key) })
}

export function storeFrame(key: string, frame: HTMLCanvasElement) {
  frames.set(key, frame)
}

export const hasFrame = (key: string) => frames.has(key)

/** Paints a stored first frame into an empty stage of a static page copy. */
export function paintFrame(key: string, surface: HTMLElement) {
  const frame = frames.get(key)
  if (!frame || surface.querySelector('canvas')) return false
  const canvas = document.createElement('canvas')
  canvas.className = 'exhibit-canvas'
  canvas.width = frame.width
  canvas.height = frame.height
  canvas.getContext('2d')?.drawImage(frame, 0, 0)
  surface.append(canvas)
  return true
}
