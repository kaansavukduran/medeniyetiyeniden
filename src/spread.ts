/*
 * Pure page bookkeeping for the turning book. No DOM, no Vite globals, so tests can import it.
 * A book entry is one spread: the manual on the left leaf, the scene and quest on the right leaf.
 * On narrow screens both leaves of an entry are shown as one single page.
 */
export type Direction = -1 | 1
export type LeafKind = 'notes' | 'play' | 'single'

/** Where a flip face comes from: a leaf of some entry (live = the leaf on screen now) or blank paper. */
export type FaceSource = { entry: number; leaf: LeafKind; live: boolean } | { paper: true }

export interface FacePlan { front: FaceSource; back: FaceSource; under: FaceSource }

/** Next entry a turn in `direction` lands on, or -1 when the book ends there. */
export function neighbour(index: number, direction: Direction, count: number) {
  const target = index + direction
  return target >= 0 && target < count ? target : -1
}

/** Direction of a jump from `from` to `to`, or 0 for the same entry. */
export function directionOf(from: number, to: number): Direction | 0 {
  return to > from ? 1 : to < from ? -1 : 0
}

/**
 * Which leaves feed the flip engine's three faces when turning from entry `index` towards entry
 * `target` (an adjacent entry, or a farther one for a jump that lands after a single curl).
 */
export function facePlan(index: number, target: number, double: boolean): FacePlan {
  const direction = directionOf(index, target)
  if (!direction) throw new Error('A turn needs a different target entry')
  if (!double) {
    return {
      front: { entry: index, leaf: 'single', live: true },
      back: { paper: true },
      under: { entry: target, leaf: 'single', live: false },
    }
  }
  return direction > 0
    ? {
      front: { entry: index, leaf: 'play', live: true },
      back: { entry: target, leaf: 'notes', live: false },
      under: { entry: target, leaf: 'play', live: false },
    }
    : {
      front: { entry: index, leaf: 'notes', live: true },
      back: { entry: target, leaf: 'play', live: false },
      under: { entry: target, leaf: 'notes', live: false },
    }
}

/** Printed page numbers: two folios per spread, starting at 1 on the first left leaf. */
export function folios(index: number) {
  return { left: index * 2 + 1, right: index * 2 + 2 }
}

/** Page-edge stack ratio for the flip engine: 0 at the first entry, 1 at the last. */
export function stackRatio(index: number, count: number) {
  return count > 1 ? Math.min(1, Math.max(0, index / (count - 1))) : 0
}

/** Width of the flip engine's grab strip for a page of the given width (see src/flip.ts). */
export function edgeWidth(pageWidth: number) {
  return Math.round(Math.max(44, pageWidth * 0.12))
}

/**
 * Integer-scaled crop of the 720 x 440 scene for a banner of the given device-pixel size.
 * Keeps at least `minimumView` scene pixels across (the guide and the subject), and when the
 * banner is shorter than the scene keeps the guide's head and feet (rows `keep`) in view.
 */
export function sceneCrop(options: {
  pixelsWide: number; pixelsHigh: number; sceneWidth: number; sceneHeight: number
  center: number; minimumView: number; keep: [number, number]
}) {
  const { pixelsWide, pixelsHigh, sceneWidth, sceneHeight, center, minimumView, keep } = options
  const scale = Math.max(1, Math.floor(pixelsWide / minimumView))
  const visible = Math.min(sceneWidth, Math.max(minimumView, Math.floor(pixelsWide / scale)))
  const x = Math.max(0, Math.min(sceneWidth - visible, center - Math.floor(visible / 2)))
  const width = Math.min(pixelsWide, visible * scale)
  // Narrow, low-density screens show the minimum view slightly reduced, as before.
  const factor = width / visible
  const rows = Math.min(sceneHeight, Math.max(1, Math.floor(pixelsHigh / factor)))
  const [top, bottom] = keep
  const wanted = bottom - top
  const y = rows >= wanted
    ? Math.max(0, Math.min(sceneHeight - rows, Math.round((top + bottom - rows) / 2)))
    : Math.max(0, Math.min(sceneHeight - rows, top))
  return { x, y, visible, rows, width, height: Math.max(1, Math.round(rows * factor)) }
}
