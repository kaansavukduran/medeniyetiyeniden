/**
 * First frames of the neighbouring lessons' guided 3D scenes. The live scene draws them once, shortly
 * after it opens (src/guides/player.ts), so the page curl (src/turning.ts) can show the next or
 * previous page's model rather than an empty stage frame. Only the current page's neighbours are kept.
 * A page turned before that idle moment asks the live scene for the frame there and then (`frameSource`),
 * so the curl shows the model from the first turn on; only a turn before the scene itself opened, or on
 * a device without WebGL 2, still shows the empty frame.
 */
const frames = new Map<string, HTMLCanvasElement>()
type Source = (key: string) => HTMLCanvasElement | undefined
let source: Source | undefined

/** The live guided scene, while it can draw a neighbour's first frame on demand. `undefined` clears `owner`'s. */
export function frameSource(draw: Source | undefined, owner?: Source) {
  if (draw) source = draw
  else if (!owner || source === owner) source = undefined
}

export function keepFrames(keys: string[]) {
  frames.forEach((_, key) => { if (keys.indexOf(key) < 0) frames.delete(key) })
}

export function storeFrame(key: string, frame: HTMLCanvasElement) {
  frames.set(key, frame)
}

export const hasFrame = (key: string) => frames.has(key)

/** Paints a stored first frame into an empty stage of a static page copy. */
export function paintFrame(key: string, surface: HTMLElement) {
  if (surface.querySelector('canvas')) return false
  let frame = frames.get(key)
  if (!frame && source) {
    frame = source(key)
    if (frame) frames.set(key, frame)
  }
  if (!frame) return false
  const canvas = document.createElement('canvas')
  canvas.className = 'exhibit-canvas'
  canvas.width = frame.width
  canvas.height = frame.height
  canvas.getContext('2d')?.drawImage(frame, 0, 0)
  surface.append(canvas)
  return true
}
