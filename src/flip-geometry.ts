// Pure page-curl geometry for src/flip.ts. No DOM access, so node's test runner can import it.
//
// Coordinates are page-local pixels of the sheet being turned: x in [0, w], y in [0, h], y down.
// The spine is the vertical edge at x = spineX (0 for a forward turn of a right-hand page,
// w for a backward turn of a left-hand page). The opposite edge is the outer edge.
//
// Model: a flat sheet folded along a straight line. The grabbed point (normally a corner) is
// carried to the pointer; the fold line is the perpendicular bisector of the grab point's rest
// position and its current position. Everything on the grab side of that line is reflected
// across it and shows its reverse face.

export interface Pt { x: number; y: number }
export type Poly = Pt[]
/** CSS matrix(a, b, c, d, e, f): (x, y) -> (a x + c y + e, b x + d y + f). */
export type Matrix = [number, number, number, number, number, number]

export interface FoldInput {
  w: number
  h: number
  spineX: number
  /** Rest position of the grabbed point (on the outer edge). */
  grab: Pt
  /** Requested current position of the grabbed point (already offset from the pointer). */
  target: Pt
  /** Horizontal extent of the open book in page coordinates; cast shadows are clipped to it. */
  bookLeft: number
  bookRight: number
}

export interface Fold {
  /** Clamped position of the grabbed point. */
  corner: Pt
  /** 0 at rest, 1 when the grab point has reached its mirror position on the far side. */
  progress: number
  /** Midpoint of the fold line and its unit normal pointing from the grab rest point toward the corner. */
  origin: Pt
  normal: Pt
  /** Part of the front face still lying flat (page coordinates). */
  front: Poly
  /** Folded-over flap as it appears on screen (page coordinates). */
  flap: Poly
  /** The same flap in the back face's own coordinates (clip-path for the back element). */
  backClip: Poly
  /** Maps back-face coordinates to page coordinates. Proper rotation, so text reads correctly. */
  backMatrix: Matrix
  /** Book area on the flap side of the fold, the region the flap may shade (page coordinates). */
  castClip: Poly
  /** A point on the flap's free outer edge and the direction pointing away from the flap. */
  edgeOrigin: Pt
  edgeNormal: Pt
  /** Fold line expressed in back-face coordinates, with the normal pointing into the flap. */
  backOrigin: Pt
  backNormal: Pt
}

const EPS = 1e-6

export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y })
export const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y
export const len = (a: Pt) => Math.hypot(a.x, a.y)
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

export function rect(left: number, top: number, right: number, bottom: number): Poly {
  return [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }]
}

/** Sutherland-Hodgman against one half-plane: keeps points with (p - origin) . normal >= 0. */
export function clipHalfPlane(poly: Poly, origin: Pt, normal: Pt): Poly {
  const out: Poly = []
  const n = poly.length
  for (let i = 0; i < n; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % n]
    const da = dot(sub(a, origin), normal)
    const db = dot(sub(b, origin), normal)
    if (da >= 0) out.push(a)
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  return out
}

/** Reflection across the line through `origin` with unit normal `normal`. */
export function reflect(p: Pt, origin: Pt, normal: Pt): Pt {
  const d = 2 * dot(sub(p, origin), normal)
  return { x: p.x - d * normal.x, y: p.y - d * normal.y }
}

export function applyMatrix(m: Matrix, p: Pt): Pt {
  return { x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] }
}

/**
 * Keeps the sheet attached to the spine: a point of the spine may never end up on the folded
 * side, i.e. for both spine anchors S, |corner - S| <= |grab - S|. Also keeps a grabbed corner
 * from being dragged past its own horizontal edge (a bottom corner never drops below the page).
 */
export function clampCorner(target: Pt, grab: Pt, w: number, h: number, spineX: number): Pt {
  let p = { x: target.x, y: target.y }
  if (grab.y >= h - EPS) p.y = Math.min(p.y, h)
  else if (grab.y <= EPS) p.y = Math.max(p.y, 0)
  else p.y = clamp(p.y, 0, h)
  const anchors = [{ x: spineX, y: 0 }, { x: spineX, y: h }]
  const radii = anchors.map(anchor => len(sub(grab, anchor)))
  const inside = (q: Pt, i: number) => len(sub(q, anchors[i])) <= radii[i] + 1e-7
  if (inside(p, 0) && inside(p, 1)) return p
  // Nearest point of the intersection of two discs: a projection onto one circle if it lies in
  // the other disc, otherwise one of the two circle intersection points.
  for (let i = 0; i < 2; i++) {
    const v = sub(p, anchors[i])
    const distance = len(v) || 1
    const q = { x: anchors[i].x + v.x * radii[i] / distance, y: anchors[i].y + v.y * radii[i] / distance }
    if (inside(q, 1 - i)) return q
  }
  // Both anchors share x = spineX, so the circles meet symmetrically about a horizontal line.
  const r0 = radii[0]
  const r1 = radii[1]
  const y = (r0 * r0 - r1 * r1 + h * h) / (2 * h)
  const dx = Math.sqrt(Math.max(0, r0 * r0 - y * y))
  const a = { x: spineX + dx, y }
  const b = { x: spineX - dx, y }
  return len(sub(a, p)) <= len(sub(b, p)) ? a : b
}

export function progressOf(corner: Pt, grab: Pt, w: number, spineX: number) {
  const towardSpine = spineX < grab.x ? -1 : 1
  return clamp((corner.x - grab.x) * towardSpine / (2 * w), 0, 1)
}

/** Returns null when the sheet is (practically) flat. */
export function computeFold(input: FoldInput): Fold | null {
  const { w, h, spineX, grab } = input
  const corner = clampCorner(input.target, grab, w, h, spineX)
  const delta = sub(corner, grab)
  const distance = len(delta)
  if (distance < 0.5) return null
  const normal = { x: delta.x / distance, y: delta.y / distance }
  const origin = { x: (grab.x + corner.x) / 2, y: (grab.y + corner.y) / 2 }
  const page = rect(0, 0, w, h)
  const front = clipHalfPlane(page, origin, normal)
  const folded = clipHalfPlane(page, origin, { x: -normal.x, y: -normal.y })
  const flap = folded.map(p => reflect(p, origin, normal))
  // Back-face coordinates: the reverse of the sheet, mirrored about the page's vertical centre.
  const mirror = (p: Pt): Pt => ({ x: w - p.x, y: p.y })
  const backClip = folded.map(mirror)
  // backMatrix = Reflect o Mirror. Reflect: p - 2((p - o).n)n = (I - 2nn^T)p + 2(o.n)n.
  const a11 = 1 - 2 * normal.x * normal.x
  const a12 = -2 * normal.x * normal.y
  const a22 = 1 - 2 * normal.y * normal.y
  const k = 2 * dot(origin, normal)
  // Mirror: (u, v) -> (-u + w, v)
  const backMatrix: Matrix = [-a11, -a12, a12, a22, a11 * w + k * normal.x, a12 * w + k * normal.y]
  const castClip = clipHalfPlane(rect(input.bookLeft, 0, input.bookRight, h), origin, normal)
  const outerX = spineX < w / 2 ? w : 0
  const outward = { x: outerX > spineX ? 1 : -1, y: 0 }
  const edgeOrigin = reflect({ x: outerX, y: grab.y }, origin, normal)
  const edgeNormal = {
    x: a11 * outward.x + a12 * outward.y,
    y: a12 * outward.x + a22 * outward.y,
  }
  return {
    corner, progress: progressOf(corner, grab, w, spineX), origin, normal,
    front, flap, backClip, backMatrix, castClip, edgeOrigin, edgeNormal,
    backOrigin: mirror(origin),
    backNormal: { x: normal.x, y: -normal.y },
  }
}

/** Where a press inside an outer grab zone attaches: a corner near the top/bottom, else the edge. */
export function grabPoint(localY: number, w: number, h: number, spineX: number, corner: number): Pt {
  const x = spineX < w / 2 ? w : 0
  if (localY >= h - corner) return { x, y: h }
  if (localY <= corner) return { x, y: 0 }
  return { x, y: clamp(localY, 0, h) }
}

/** Mirror image of the grab point across the spine: where it lands after a full turn. */
export function landing(grab: Pt, spineX: number): Pt {
  return { x: 2 * spineX - grab.x, y: grab.y }
}

/** Path for automatic turns: straight from `from` to `to` with a lift that peaks halfway. */
export function arc(from: Pt, to: Pt, t: number, lift: number): Pt {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - lift * Math.sin(Math.PI * t),
  }
}

/**
 * Release rule. velocity is horizontal pointer speed in px/ms, positive when moving toward the spine.
 * A clear fling in either direction wins over the position.
 */
export function shouldComplete(progress: number, velocity: number) {
  if (velocity > 0.45) return true
  if (velocity < -0.45) return false
  return progress > 0.3
}

/** Least-squares-free speed estimate from recent samples: displacement over the last ~100 ms. */
export function speed(samples: { t: number; x: number }[], now: number, towardSpine: number) {
  const recent = samples.filter(sample => now - sample.t <= 100)
  if (recent.length < 2) return 0
  const first = recent[0]
  const last = recent[recent.length - 1]
  const dt = last.t - first.t
  return dt > 0 ? (last.x - first.x) * towardSpine / dt : 0
}

/** Ease-out with a small overshoot that settles back (back-out, gentle). */
export function easeOutSettle(t: number) {
  const s = 1.15
  const u = t - 1
  return 1 + (s + 1) * u * u * u + s * u * u
}

export function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function polygonCss(poly: Poly) {
  if (poly.length < 3) return 'polygon(0 0, 0 0, 0 0)'
  return 'polygon(' + poly.map(p => p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px').join(', ') + ')'
}

export function matrixCss(m: Matrix) {
  return 'matrix(' + m.map(value => +value.toFixed(5)).join(', ') + ')'
}

/**
 * Transform for a strip element of `length` x 100 px (transform-origin 0 0) whose top edge lies on
 * the line through `origin` and whose +y axis points along `normal`; scaled to `depth` px deep.
 */
export function stripCss(origin: Pt, normal: Pt, length: number, depth: number) {
  const angle = Math.atan2(-normal.x, normal.y) * 180 / Math.PI
  return 'translate(' + origin.x.toFixed(1) + 'px, ' + origin.y.toFixed(1) + 'px) rotate(' + angle.toFixed(3) +
    'deg) translate(' + (-length / 2).toFixed(1) + 'px, 0) scale(1, ' + (Math.max(depth, 0.01) / 100).toFixed(4) + ')'
}
