/*
 * Shared builder for the book's 3D figures (see figures/README.md for the contract).
 *
 * A page figure module calls `figure(spec)` and default-exports the result. This file owns what
 * every figure has in common: the camera and fit, the static plinth with its degree ring and index
 * mark, the turning platter (the root `turn` group the reader orbits), the pose sampling for
 * T.build, the kit audit plus the orbit audit, and the packed output the generator writes.
 * Geometry of the object itself lives in the page module's `parts(ctx)`.
 */
import * as k from '../../vendor/anatomy/kit/iso-kit.mjs'
import * as G from '../../vendor/anatomy/kit/lathe.mjs'
import * as A from '../../vendor/anatomy/kit/audit.mjs'
import { turning } from '../../vendor/anatomy/kit/turn-build.mjs'
import * as TA from '../../vendor/anatomy/kit/turn-audit.mjs'

export { k, G, A }

export const ROOT = 'turn'
const D2R = Math.PI / 180

/** A frame for an upright round at (x, y). */
export const VERT = (x, y) => G.frameOf([x, y, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0])
/** A frame along any axis with an explicit first radial direction. */
export const frameOf = (o, a, u) => {
  const axis = G.unit3(a)
  const uu = u ? G.unit3(G.sub3(u, G.mul3(axis, G.dot3(u, axis)))) : G.frameAlong(o, axis).u
  return { o, a: axis, u: uu, v: G.cross3(axis, uu) }
}
/** World frame for T.prism({ F, polygon }) with an upright axis. */
export const UP = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }

/** Every combination of the given value lists (a small grid for poses()). */
export function grid(lists) {
  return lists.reduce((all, list) => all.flatMap(prefix => list.map(value => [...prefix, value])), [[]])
}

/** `count + 1` evenly spaced values from `from` to `to`. */
export const span = (from, to, count) => Array.from({ length: count + 1 }, (_, i) => from + (to - from) * i / count)

/** Group values between two states: numbers lerp, free values lerp their translation. */
export function mix(from, to, t) {
  const out = {}
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[key]
    const b = to[key]
    if (typeof b === 'number' || typeof a === 'number') out[key] = (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t
    else if (b && a) out[key] = { ...b, t: a.t.map((value, i) => value + (b.t[i] - value) * t) }
    else out[key] = t < 1 ? a ?? null : b ?? null
  }
  return out
}

const smooth = (x) => x * x * (3 - 2 * x)

/**
 * spec: {
 *   id: 'chapter/page', bench, title, label, hint,
 *   width = 640, height = 430, azimuth = 40, elevation = 30,
 *   radius: platter radius, height3: tallest point above the platter top (for the fit),
 *   drive: the imported drive module ({ follow, readout?, states, motion? }), drivePath: './x.drive.ts',
 *   parts(ctx): build every live part on ctx.root (and child groups); may return { crowd, fittings, clips }
 * }
 */
export function figure(spec) {
  const [chapter, page] = spec.id.split('/')
  return {
    id: spec.id,
    chapter,
    page,
    bench: spec.bench,
    title: spec.title,
    label: spec.label,
    hint: spec.hint ?? 'Sürükleyip döndür. Ok tuşları da çevirir.',
    drive: spec.drivePath,
    build: (options = {}) => buildFigure(spec, options),
  }
}

function buildFigure(spec, { verify = false, audit = false, quick = false, only = null, log = null, argv = process.argv } = {}) {
  const W = spec.width ?? 640
  const H = spec.height ?? 430
  const azimuth = spec.azimuth ?? 40
  const elevation = spec.elevation ?? 30
  const RAD = spec.radius
  const PLINTH_R = RAD + 7
  const PLINTH_H = 7
  const PLATTER_H = 3
  const TOP = PLATTER_H
  const fit = []
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    fit.push([PLINTH_R * Math.cos(a), PLINTH_R * Math.sin(a), -PLINTH_H - 3])
    fit.push([(spec.reach ?? RAD) * Math.cos(a), (spec.reach ?? RAD) * Math.sin(a), TOP + spec.tall])
  }
  const P = k.fitProjection(fit, W, H, { pad: spec.pad ?? 8, azimuth, elevation })
  const R = A.recorder(P)
  const T = turning(P, { recorder: R })
  const root = T.group(ROOT, { turn: { pivot: [0, 0] } })
  const layer = T.layer('live')
  T.stack(['back', 'live'])
  const at = (p) => k.iso(p, P)
  const S = (paths, style) => k.solidSvg(paths, style)
  const L = (d, style) => k.lineSvg(d, style)
  const D = (points, style) => k.dotsSvg(points, style)

  // Static plinth: a low round base with a degree ring and a brass index wedge at the front.
  const back = [`<path class="iso-halo" d="${k.haloOf({ x: -PLINTH_R, y: -PLINTH_R, w: 2 * PLINTH_R, d: 2 * PLINTH_R, r: PLINTH_R }, -PLINTH_H, PLINTH_H, P)}"/>`]
  const plinth = S(k.cylinder(0, 0, PLINTH_R, -PLINTH_H, PLINTH_H, P, 96, 0.8), { tone: 'mid', inner: L(k.sideArc(0, 0, PLINTH_R, -PLINTH_H + 2.2, P, 64), { tone: 'faint' }) })
  const ticks = k.radialTicks(0, 0, PLINTH_R - 0.6, 72, 6, 0, [1.6, 3.4], P)
  const rim = L(k.ring(0, 0, PLINTH_R - 0.6, 0, P, 120), { tone: 'lo' })
  const front = (azimuth + 180) * D2R
  const ix = Math.cos(azimuth * D2R)
  const iy = Math.sin(azimuth * D2R)
  const tx = -iy
  const ty = ix
  const wedge = [[PLINTH_R - 4.8, -0.6], [PLINTH_R - 4.8, 0.6], [PLINTH_R - 0.4, 2], [PLINTH_R - 0.4, -2]].map(([r, t]) => [ix * r + tx * t, iy * r + ty * t])
  void front
  const index = `<g data-mat="brass">${S(k.extrude(wedge, 0, 1.4, P, { bevel: 0.25 }), { tone: 'hi', lit: true })}</g>`
  back.push(plinth + rim + L(ticks.minor, { tone: 'lo', free: true }) + L(ticks.major, { tone: 'mid', free: true }) + index)
  R.put({ name: 'stand.plinth', layer: 'back', at: [0, 0, -PLINTH_H], svg: back.join(''), shapes: [R.solid(A.cylinder(0, 0, PLINTH_R, -PLINTH_H, PLINTH_H, { name: 'stand.plinth', ground: true }))] })

  // The platter: the root turn group's base, with a groove, a bolt circle and four rubber pads' screws.
  const platterDots = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.13
    return { at: [TOP, (RAD - 3) * Math.cos(a), (RAD - 3) * Math.sin(a)], normal: [0, 0, 1], size: 0.42, tone: 'mid' }
  })
  const platter = T.round({ name: 'platter', group: root, layer, F: VERT(0, 0), s0: 0, s1: TOP, r: RAD, tone: 'lo', crease: 'lo', details: { seams: [1.1], dots: platterDots } })
  T.plane({ part: platter, o: [0, 0, TOP], u: [1, 0, 0], v: [0, 1, 0], svg: `<path class="iso-line" data-tone="faint" d="${circlePath(RAD - 5.6, 160)}"/>` })

  const ctx = { k, G, A, T, R, P, root, layer, top: TOP, radius: RAD, at, S, L, D, VERT, UP, frameOf }
  const base = (o) => ({ group: o.group ?? root, layer, tone: o.tone ?? 'mid', crease: o.crease ?? 'faint', lit: o.lit, material: o.material, details: o.details, owner: o.owner })
  /** An upright rounded box on the floor plan. */
  ctx.box = (name, plan, z, h, o = {}) => T.prism({ name, ...base(o), plan, z, h, steps: o.steps ?? 3, bevel: o.bevel ?? 0.4 })
  /** An upright convex polygon prism. */
  ctx.poly = (name, polygon, z, h, o = {}) => T.prism({ name, ...base(o), F: UP, polygon, s0: z, s1: z + h, round: o.round ?? 0, steps: o.steps ?? 3, bevel: o.bevel ?? 0.3 })
  /** A convex polygon prism in any frame. */
  ctx.plate = (name, F, polygon, s0, s1, o = {}) => T.prism({ name, ...base(o), F, polygon, s0, s1, round: o.round ?? 0, steps: o.steps ?? 3, bevel: o.bevel ?? 0.3 })
  /** An upright round (a fixed picture on the platter). */
  ctx.post = (name, x, y, z, h, r, o = {}) => T.round({ name, ...base(o), F: VERT(x, y), s0: z, s1: z + h, r, ends: o.ends })
  /** A round along any frame. */
  ctx.rod = (name, F, s0, s1, r, o = {}) => T.round({ name, ...base(o), F, s0, s1, r, ends: o.ends })
  /** Lines in a plane of a part (rules, ticks, grooves), in that plane's own units. */
  ctx.lines = (part, o, u, v, svg) => T.plane({ part, o, u, v, svg })
  ctx.circlePath = circlePath
  const extra = spec.parts(ctx) ?? {}

  const drive = spec.drive
  const states = drive.states
  const values = (bench) => ({ [ROOT]: 0, ...drive.follow(bench) })
  const poses = () => {
    const out = []
    for (const a of states) for (const b of states) {
      for (const t of span(0, 1, 6)) out.push(transition(drive, values(a), values(b), t))
    }
    return out
  }
  const out = T.build({ statics: R.items, poses, verify })
  A.settle(R, P)

  let auditRun = null
  if (audit) {
    auditRun = () => {
      A.auditOrExit(R, P, { argv: ['--audit'], crowd: extra.crowd ?? [] })
      const clips = []
      states.forEach((a, i) => {
        const b = states[(i + 1) % states.length]
        if (a === b) return
        clips.push({ name: 'state ' + i, at: (t) => ({ ...transition(drive, values(a), values(b), Math.min(1, t / 0.6)), [ROOT]: 30 + 61 * i + 20 * t }), from: 0, to: 0.6, frame: 1 / 60 })
      })
      TA.orbitOrExit(T, R, P, {
        argv: ['--audit'],
        sweep: { at: (x) => ({ ...values(states[0]), [ROOT]: x }), from: 0, to: 360, frame: 0.3 },
        clips: [...clips, ...(extra.clips ?? [])],
        poses: states.flatMap((s) => [0, 90, 180, 270].map((a) => ({ ...values(s), [ROOT]: a }))),
        crowd: extra.crowd ?? [],
        fittings: extra.fittings ?? [],
        quick,
        only,
        log,
      })
    }
  }
  void argv

  const label = spec.label
  const backSvg = k.figureSvg({ width: W, height: H, label, body: R.items.filter((item) => item.layer === 'back').sort((a, b) => a.key - b.key).map((item) => item.svg), className: 'fig3d-back' })
  const stage = backSvg + out.layerSvg('live', { width: W, height: H })
  const report = {
    id: spec.id,
    parts: out.report.parts,
    groups: out.report.groups,
    weight: weightOf(T),
    layers: out.report.layers,
    seconds: out.report.seconds,
  }
  return { id: spec.id, width: W, height: H, stage, data: out.data, css: out.css, report, verify: out.verify, audit: auditRun, T, R, P, out }
}

/** The values drawn between two states at progress t (0..1, already eased by the caller). */
export function transition(drive, from, to, t) {
  return drive.motion ? drive.motion(from, to, t) : mix(from, to, smooth(Math.max(0, Math.min(1, t))))
}

const COST = { prism: 1, fixed: 0.5, round: 3, ball: 9, lathe: 25, tube: 2.5, plane: 0, billboard: 0 }
function weightOf(T) {
  return Math.round(T.parts.reduce((sum, part) => sum + (part.spec && part.spec.fixed ? 0.5 : COST[part.kind] ?? 1), 0) * 10) / 10
}

function circlePath(r, steps) {
  return Array.from({ length: steps }, (_, j) => `${j ? 'L' : 'M'}${(r * Math.cos((j / steps) * Math.PI * 2)).toFixed(3)} ${(r * Math.sin((j / steps) * Math.PI * 2)).toFixed(3)}`).join('') + 'Z'
}
export { circlePath }
