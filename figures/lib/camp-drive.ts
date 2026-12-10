/*
 * Shared drive for the camp dioramas (ilk-72-saat/barinak and ilk-72-saat/ilk-gece).
 * Bench values come from campValues() in src/camp-board.ts:
 *   [shelter site, water site, waste site, exit site, rain], a site is 0..5 (A..F) or -1 (still on the tray).
 * Each piece is a free group that hops: it rises off its pad, crosses above everything and drops onto the
 * new pad. When several pieces move at once they go one after another, so two pieces never meet in the air.
 * The site levels here mirror campMaps in src/camp.ts (tests/figures.test.ts checks they agree).
 */
type Vec = [number, number, number]
type Free = { t: number[] } | null
export type CampValues = Record<string, number | Free>

/** Pad level (0..3) of sites A..F on each map; level 0 sites flood in rain. */
export const LEVELS = {
  practice: [0, 2, 3, 1, 0, 3],
  transfer: [3, 3, 0, 2, 0, 1],
} as const
export type CampMap = keyof typeof LEVELS

export const ROLES = ['shelter', 'water', 'waste', 'exit'] as const
export const SITES = ['A', 'B', 'C', 'D', 'E', 'F'] as const

/** Geometry shared with figures/lib/camp.mjs (world units, platter top at z = 3). */
export const TOP = 3
export const PAD = { w: 24, d: 20 }
export const padCenter = (site: number): [number, number] => [(site % 3 - 1) * 28, site < 3 ? -14 : 14]
export const padTop = (level: number) => TOP + 3 + 3 * level
export const TRAY = { y: 37, top: TOP + 2 }
/** Each role's footprint offset inside a pad, and its slot on the tray. */
export const OFFSET: Record<string, [number, number]> = { shelter: [-4.5, -2.5], water: [6, -4], waste: [6, 5], exit: [-5, 6] }
export const SLOT: Record<string, number> = { shelter: -17, water: -4, waste: 6, exit: 16 }
/** Altitude of a piece's base while it crosses: above the highest pad, its tallest piece and the rain gauge. */
export const HOP = TOP + 3 + 3 * 3 + 12

const clampSite = (value: number | undefined) => {
  const site = Math.round(Number(value))
  return Number.isFinite(site) && site >= 0 && site <= 5 ? site : -1
}
/** The rest (tray) anchor of a role: the point that lands on a pad centre. */
export const restAnchor = (role: string): Vec => [SLOT[role] - OFFSET[role][0], TRAY.y - OFFSET[role][1], TRAY.top]

function offsetOf(map: CampMap, role: string, site: number): Vec {
  if (site < 0) return [0, 0, 0]
  const [x, y] = padCenter(site)
  const rest = restAnchor(role)
  return [x - rest[0], y - rest[1], padTop(LEVELS[map][site]) - rest[2]]
}

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.max(0, Math.min(1, t))

function hop(a: number[], b: number[], p: number): number[] {
  const lift = HOP - TRAY.top
  if (p <= 0) return a.slice()
  if (p >= 1) return b.slice()
  if (p < .3) {
    const s = smooth(p / .3)
    return [a[0], a[1], a[2] + (lift - a[2]) * s]
  }
  if (p < .7) {
    const s = smooth((p - .3) / .4)
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, lift]
  }
  const s = smooth((p - .7) / .3)
  return [b[0], b[1], lift + (b[2] - lift) * s]
}

const same = (a: number[], b: number[]) => a.every((value, i) => Math.abs(value - b[i]) < 1e-9)
const tOf = (value: number | Free | undefined): number[] => (value && typeof value === 'object' ? value.t : [0, 0, 0])

export function campDrive(map: CampMap) {
  const follow = (values: number[]): CampValues => {
    const out: CampValues = {}
    ROLES.forEach((role, i) => {
      const site = clampSite(values[i])
      out[role] = site < 0 ? null : { t: offsetOf(map, role, site) }
    })
    out.rain = values[4] ? 13 : 0
    return out
  }

  /** Pieces that change hop one after another; the rain gauge float eases over the whole change. */
  const motion = (from: CampValues, to: CampValues, t: number): CampValues => {
    const moving = ROLES.filter((role) => !same(tOf(from[role]), tOf(to[role])))
    const out: CampValues = { ...to }
    ROLES.forEach((role) => {
      const index = moving.indexOf(role)
      if (index < 0) return
      const p = clamp01(t * moving.length - index)
      const point = hop(tOf(from[role]), tOf(to[role]), p)
      out[role] = p >= 1 ? to[role] : p <= 0 ? from[role] : { t: point }
    })
    const r0 = Number(from.rain) || 0
    const r1 = Number(to.rain) || 0
    out.rain = r0 + (r1 - r0) * smooth(clamp01(t))
    return out
  }

  const readout = (values: number[]) => {
    const names = ['barınak', 'su', 'atık', 'çıkış']
    const parts = ROLES.map((_, i) => {
      const site = clampSite(values[i])
      return names[i] + ' ' + (site < 0 ? '–' : SITES[site])
    })
    return parts.join(' · ') + (values[4] ? ' · sağanak' : '')
  }

  const targets: Record<string, [number, number, number]> = {}
  SITES.forEach((site, i) => {
    const [x, y] = padCenter(i)
    targets[site] = [x, y, padTop(LEVELS[map][i])]
  })

  /** Bench states the build samples: the tray, a plan on the low ground, a sound plan, each with rain. */
  const plans: Record<CampMap, number[][]> = {
    practice: [[-1, -1, -1, -1, 0], [0, 4, 0, 4, 0], [1, 2, 3, 5, 0], [1, 2, 3, 5, 1], [0, 4, 0, 4, 1], [2, 1, 5, 3, 0]],
    transfer: [[-1, -1, -1, -1, 0], [2, 4, 2, 4, 0], [3, 1, 5, 0, 0], [3, 1, 5, 0, 1], [2, 4, 2, 4, 1], [1, 3, 0, 5, 0]],
  }
  const attributes = (values: number[]) => ({ rain: values[4] ? '1' : '0' })
  return { follow, motion, readout, targets, attributes, states: plans[map], duration: 1.6 }
}
