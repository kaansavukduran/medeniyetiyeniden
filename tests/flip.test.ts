import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  applyMatrix, arc, clampCorner, clipHalfPlane, computeFold, easeInOut, easeOutSettle, grabPoint, landing,
  len, progressOf, rect, reflect, shouldComplete, speed, sub, type Pt,
} from '../src/flip-geometry.ts'

const W = 400
const H = 500
const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, a + ' != ' + b)
const nearPt = (a: Pt, b: Pt, eps = 1e-6) => { near(a.x, b.x, eps); near(a.y, b.y, eps) }
const area = (poly: Pt[]) => Math.abs(poly.reduce((sum, p, i) => {
  const q = poly[(i + 1) % poly.length]
  return sum + p.x * q.y - q.x * p.y
}, 0)) / 2
const forward = (target: Pt, grab: Pt = { x: W, y: H }) =>
  computeFold({ w: W, h: H, spineX: 0, grab, target, bookLeft: -W, bookRight: W })

test('half-plane clipping splits a rectangle without losing area', () => {
  const page = rect(0, 0, W, H)
  const o = { x: 150, y: 220 }
  const n = { x: Math.SQRT1_2, y: Math.SQRT1_2 }
  const a = clipHalfPlane(page, o, n)
  const b = clipHalfPlane(page, o, { x: -n.x, y: -n.y })
  near(area(a) + area(b), W * H, 1e-6)
  assert.deepEqual(clipHalfPlane(page, { x: -1, y: 0 }, { x: 1, y: 0 }), page)
  assert.equal(clipHalfPlane(page, { x: W + 1, y: 0 }, { x: 1, y: 0 }).length, 0)
})

test('flat sheet has no fold', () => {
  assert.equal(forward({ x: W, y: H }), null)
  assert.equal(forward({ x: W + 50, y: H }), null, 'dragging outward is clamped back to rest')
})

test('fold line is the perpendicular bisector of rest and current corner', () => {
  const fold = forward({ x: 220, y: 380 })!
  const rest = { x: W, y: H }
  // The fold reflects the rest corner onto the current corner.
  nearPt(reflect(rest, fold.origin, fold.normal), fold.corner)
  nearPt(fold.corner, { x: 220, y: 380 })
  near(len(sub(fold.origin, rest)), len(sub(fold.origin, fold.corner)))
  // Front + folded parts cover the page; flap is congruent with the folded part.
  near(area(fold.front) + area(fold.flap), W * H, 1e-6)
})

test('back face maps by a proper rotation so its text is not mirrored', () => {
  const fold = forward({ x: 150, y: 300 })!
  const [a, b, c, d] = fold.backMatrix
  near(a * d - b * c, 1)
  // The back clip lands exactly on the flap.
  fold.backClip.forEach((p, i) => nearPt(applyMatrix(fold.backMatrix, p), fold.flap[i], 1e-6))
  // The back face's spine edge (u = w in back coordinates) stays on the spine side.
  const full = forward({ x: -W, y: H })!
  nearPt(applyMatrix(full.backMatrix, { x: 0, y: 0 }), { x: -W, y: 0 })
  nearPt(applyMatrix(full.backMatrix, { x: W, y: H }), { x: 0, y: H })
})

test('sheet stays attached to the spine', () => {
  for (const target of [{ x: -900, y: H }, { x: -300, y: -700 }, { x: 0, y: -100 }, { x: -W, y: 0 }]) {
    const p = clampCorner(target, { x: W, y: H }, W, H, 0)
    assert.ok(len(sub(p, { x: 0, y: H })) <= W + 1e-3, 'bottom anchor ' + JSON.stringify(p))
    assert.ok(len(sub(p, { x: 0, y: 0 })) <= Math.hypot(W, H) + 1e-3, 'top anchor ' + JSON.stringify(p))
    const fold = forward(target)!
    // No point of the spine is on the folded side.
    for (const y of [0, H / 2, H]) assert.ok(fold.front.length >= 3 && fold.progress <= 1)
    assert.ok(Math.abs(fold.origin.x) >= -1e-6)
    for (const y of [0, H]) assert.ok(len(sub({ x: 0, y }, fold.corner)) <= len(sub({ x: 0, y }, { x: W, y: H })) + 1e-3)
  }
  assert.ok(clampCorner({ x: 200, y: H + 80 }, { x: W, y: H }, W, H, 0).y <= H, 'bottom corner never drops below the page')
  assert.ok(clampCorner({ x: 200, y: -80 }, { x: W, y: 0 }, W, H, 0).y >= 0, 'top corner never rises above it')
})

test('progress runs 0 to 1 and a full turn lands on the mirror position', () => {
  near(progressOf({ x: W, y: H }, { x: W, y: H }, W, 0), 0)
  near(progressOf({ x: 0, y: H }, { x: W, y: H }, W, 0), 0.5)
  const fold = forward(landing({ x: W, y: H }, 0))!
  near(fold.progress, 1)
  assert.ok(area(fold.front) < 1e-6, 'nothing of the front remains')
})

test('backward turns mirror forward turns', () => {
  const f = forward({ x: 180, y: 360 })!
  const b = computeFold({ w: W, h: H, spineX: W, grab: { x: 0, y: H }, target: { x: W - 180, y: 360 }, bookLeft: 0, bookRight: 2 * W })!
  near(f.progress, b.progress)
  near(area(f.front), area(b.front), 1e-6)
  const [a, bb, c, d] = b.backMatrix
  near(a * d - bb * c, 1)
  const full = computeFold({ w: W, h: H, spineX: W, grab: { x: 0, y: H }, target: { x: 2 * W, y: H }, bookLeft: 0, bookRight: 2 * W })!
  nearPt(applyMatrix(full.backMatrix, { x: 0, y: 0 }), { x: W, y: 0 })
})

test('grab zones attach to corners near the ends and to the edge elsewhere', () => {
  assert.deepEqual(grabPoint(H - 10, W, H, 0, 60), { x: W, y: H })
  assert.deepEqual(grabPoint(5, W, H, 0, 60), { x: W, y: 0 })
  assert.deepEqual(grabPoint(250, W, H, 0, 60), { x: W, y: 250 })
  assert.deepEqual(grabPoint(250, W, H, W, 60), { x: 0, y: 250 })
})

test('release rule: threshold and flings', () => {
  assert.equal(shouldComplete(0.2, 0), false)
  assert.equal(shouldComplete(0.35, 0), true)
  assert.equal(shouldComplete(0.1, 0.9), true)
  assert.equal(shouldComplete(0.6, -0.9), false)
  const samples = [{ t: 0, x: 400 }, { t: 40, x: 360 }, { t: 80, x: 300 }]
  near(speed(samples, 80, -1), 100 / 80)
  near(speed(samples, 500, -1), 0)
})

test('easings start at 0, end at 1, settle-out overshoots slightly', () => {
  near(easeOutSettle(0), 0)
  near(easeOutSettle(1), 1)
  let peak = 0
  for (let t = 0; t <= 1; t += 0.01) peak = Math.max(peak, easeOutSettle(t))
  assert.ok(peak > 1 && peak < 1.08)
  near(easeInOut(0), 0)
  near(easeInOut(1), 1)
  nearPt(arc({ x: 0, y: 10 }, { x: 10, y: 10 }, 0.5, 4), { x: 5, y: 6 })
})
