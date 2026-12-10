import { campMaps, roleKeys, siteKeys, type CampDraft, type CampMapId, type CampRole, type CampSite } from '../camp.ts'
import type { Point, Rig } from './geometry.ts'

type Scene = (rig: Rig, values: number[], state: { branch: number, angle: number, memory: number }) => void
type Material = NonNullable<Parameters<Rig['box']>[6]>

function nameplate(r: Rig, text: string, x: number, y: number, z: number, w = 34) {
  r.box(x - w / 2, y - 5, z, w, 10, 2, 'brass')
  r.screw(x - w / 2 + 4, y, z + 2)
  r.screw(x + w / 2 - 4, y, z + 2)
  r.label(text, [x, y, z + 2], 'dark')
}

function canister(r: Rig, x: number, y: number, z: number, level: number, closed: boolean, body: Material, fluid: Material) {
  const w = 38
  const d = 34
  const h = 53
  for (const dx of [2, w - 8]) r.box(x + dx, y + 1, z, 6, d - 2, 3, 'dark')
  r.box(x, y, z + 3, w, d, 4, body)
  r.box(x, y, z + 7, 3, d, h - 7, body)
  r.box(x + w - 3, y, z + 7, 3, d, h - 7, body)
  r.box(x + 3, y, z + 7, w - 6, 3, h - 7, body)
  // The exposed measurement face represents a transparent sight window in the canister wall.
  if (level > 0) r.box(x + 3, y + 3, z + 7, w - 6, d - 4, Math.min(level, 1) * 43, fluid)
  r.box(x + 3, y + d - 3, z + 7, 9, 3, h - 7, body)
  r.box(x + w - 12, y + d - 3, z + 7, 9, 3, h - 7, body)
  r.box(x + 12, y + d - 3, z + 7, w - 24, 3, 2, body)
  r.box(x + 12, y + d - 3, z + h - 3, w - 24, 3, 3, body)
  r.box(x - 1, y - 1, z + h, w + 2, 3, 3, 'steel')
  r.box(x - 1, y + d - 2, z + h, w + 2, 3, 3, 'steel')
  if (closed) {
    r.box(x - 1, y - 1, z + h + 3, w + 2, d + 2, 3, 'steel')
    r.rod([x + 11, y + 17, z + h + 7], [x + w - 11, y + 17, z + h + 7], 2, 'brass')
  } else {
    r.solid([[x, y, z + h + 3], [x + w, y, z + h + 3], [x + w, y, z + h + 19], [x, y, z + h + 19]], [0, -2, 0], 'steel')
  }
  r.box(x + 6, y + d, z + 9, 6, 2, h - 13, 'paper')
  for (let t = 0; t < 9; t++) {
    const height = z + 11 + t * 4.5
    r.line([[x + 6, y + d + 2, height], [x + (t % 2 ? 9 : 12), y + d + 2, height]], 'dark')
  }
}

function fieldSprout(r: Rig, x: number, y: number, z: number, h: number, material: Material = 'green') {
  const stem: Point = [x - 1, y, z + h]
  r.rod([x, y, z], stem, 0.75, material)
  r.solid([stem, [x - 6, y - 3, z + h + 2], [x - 5, y - 4, z + h - 2]], [0, 0, 0.6], material)
  r.solid([stem, [x + 4, y + 3, z + h + 1], [x + 5, y + 1, z + h + 4]], [0, 0, 0.6], material)
}

function branchSample(r: Rig, x: number, y: number, stained: boolean, selected: boolean) {
  r.box(x - 25, y - 21, 0, 50, 42, 5, 'steel')
  for (const a of [-18, 18]) for (const b of [-14, 14]) r.screw(x + a, y + b, 5)
  r.disc(x, y, 5, 8, 5, 'iron')
  r.rod([x, y, 10], [x + 5, y - 2, 80], 4, 'wood')
  r.rod([x + 3, y - 1, 34], [x - 26, y + 4, 66], 3.5, 'wood')
  r.rod([x + 4, y - 2, 48], [x + 24, y + 3, 70], 3.4, 'wood')
  r.rod([x - 16, y + 2, 55], [x - 22, y - 8, 66], 1.7, 'wood')
  r.rod([x + 18, y + 2, 63], [x + 24, y + 11, 75], 1.6, 'wood')
  if (stained) {
    const stain: Material = selected ? 'accent' : 'earth'
    r.rod([x - 13, y + 4, 52], [x - 5, y + 4, 44], 3, stain)
    for (let i = 0; i < 5; i++) {
      r.rod([x - 13 + 1.6 * i, y + 4, 52 - 1.6 * i], [x - 15 + 2 * i, y + 5, 56 - i], 0.7, stain)
    }
  }
  r.box(x - 34, y - 18, 6, 3, 4, 54, 'steel')
  r.box(x - 34, y - 18, 60, 3, 4, 2, 'brass')
  for (let z = 11; z <= 57; z += 4.6) r.line([[x - 34, y - 14, z], [x - 31, y - 14, z]], 'paper')
}

function cargoCrate(r: Rig, x: number, y: number, z: number, content: Material, open: boolean, label?: string) {
  r.box(x, y, z, 46, 32, 12, content)
  for (const dx of [0, 43]) r.box(x + dx, y, z, 3, 32, 16, 'wood')
  for (const dy of [0, 29]) r.box(x + 3, y + dy, z, 40, 3, 16, 'wood')
  for (let i = 0; i < 3; i++) r.box(x + 2, y + 32, z + 1 + i * 5, 42, 1, 3.5, 'wood')
  for (const dx of [2, 39]) {
    r.box(x + dx, y + 33, z, 5, 2, 16, 'wood')
    r.disc(x + dx + 2, y + 35, z + 13, 1, 0.6, 'steel', 'y')
  }
  if (open) {
    r.solid([[x + 2, y, z + 16], [x + 44, y, z + 16], [x + 44, y + 13, z + 22], [x + 2, y + 13, z + 22]], [0, 0, 1.5], 'wood')
    for (const [a, b] of [[14, 17], [20, 24], [28, 18], [35, 23]]) r.disc(x + a, y + b, z + 12, 1.3, 0.6, 'brass')
  } else {
    for (let i = 0; i < 4; i++) r.box(x + 2, y + 2 + i * 7, z + 16, 42, 6, 2, 'wood')
  }
  if (label) {
    r.box(x + 5, y + 27, z + 16, 36, 10, 1, 'wood')
    nameplate(r, label, x + 23, y + 32, z + 17, 36)
  }
}

export const fieldScenes = {
  // The observation and interpretation choices change the notebook readout. Only looking at a branch changes the sample view.
  observation(r, [, , other], { branch }) {
    r.base('wood')
    branchSample(r, -47, -3, true, branch === 0)
    branchSample(r, 41, -3, Boolean(other), branch === 1)
    nameplate(r, '1', -47, 32, 0)
    nameplate(r, '2', 41, 32, 0)
  },
  water(r, [fuel, lid, creek]) {
    r.base('wood')
    for (const x of [-55, 37]) {
      r.box(x - 26, -25, 0, 52, 61, 4, 'wood')
      for (const a of [-21, 21]) for (const b of [-20, 28]) r.screw(x + a, b, 4)
    }
    canister(r, -74, -18, 4, creek === 1 ? 0.67 : 0, fuel !== 0 && creek === 2, fuel ? 'earth' : 'steel', fuel ? 'earth' : 'water')
    canister(r, 18, -18, 4, creek === 0 ? 0.93 : 0.77, Boolean(lid), creek === 0 ? 'earth' : 'green', creek === 0 ? 'earth' : 'water')
    nameplate(r, creek === 2 ? 'BIRAKILDI' : fuel ? 'YAKIT İZİ' : 'DERE SUYU', -55, 28, 4, 47)
    nameplate(r, creek === 0 ? 'KARIŞTI' : 'İÇME SUYU', 37, 28, 4, 45)
    if (fuel) r.box(-73, 20, 4, 36, 3, 2, 'copper')
    r.box(-10, -24, 0, 3, 51, 20, 'iron')
    r.box(-13, -22, 0, 9, 6, 3, 'steel')
    r.box(-13, 19, 0, 9, 6, 3, 'steel')
    r.screw(-8, -19, 3)
    r.screw(-8, 22, 3)
  },
  fire(r, [wind, dry, shield, fire]) {
    r.base('earth')
    // The pan reports the selected observation. It has no ignition procedure.
    r.disc(-42, -6, 0, 25, 5, 'iron')
    r.disc(-42, -6, 5, 21, 2, 'ash')
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      r.disc(-42 + Math.cos(a) * 23, -6 + Math.sin(a) * 23, 6, 2.3, 2, 'steel')
    }
    r.disc(-42, -6, 7, 11, 1, 'ash')
    if (fire) {
      const lean = wind ? 11 : 0
      r.solid([[-50, -5, 8], [-46 + lean, -5, 23], [-41 + lean, -5, 37], [-39 + lean, -5, 23], [-33, -5, 8]], [0, 4, 0], 'copper')
      r.solid([[-47, -1, 9], [-43 + lean, -1, 20], [-39 + lean, -1, 25], [-37, -1, 9]], [0, 1, 0], 'accent')
    }
    canister(r, 51, -26, 0, 0.66, true, 'steel', 'water')
    r.box(-19, 22, 0, 59, 20, 4, 'wood')
    for (let i = 0; i < 5; i++) r.box(-17 + i * 11, 23, 4, 10, 18, 1.4, 'wood')
    if (dry) {
      for (let i = 0; i < 3; i++) r.box(-15, 25, 6 + i * 3, 52, 14, 3, i === 2 ? 'paper' : 'earth')
    }
    if (shield) {
      for (const y of [17, 36]) {
        r.box(-23, y - 2, 0, 7, 6, 3, 'steel')
        r.box(-21, y, 3, 3, 3, 35, 'wood')
      }
      for (let i = 0; i < 8; i++) r.box(-20, 17, 4 + i * 4, 2, 22, 3.6, 'wood')
    }
    r.disc(17, -22, 0, 8, 5, 'iron')
    r.rod([17, -22, 5], [17, -22, 77], 2.4, 'steel')
    r.disc(17, -22, 77, 3.2, 2, 'brass')
    r.solid([[18, -22, 74], [wind ? 54 : 33, -22, wind ? 73 : 57], [wind ? 54 : 33, -22, wind ? 67 : 52], [18, -22, 63]], [0, 1, 0], wind ? 'accent' : 'paper')
    nameplate(r, 'KURU KATMAN', 12, 47, 0, 51)
  },
  // The notebook choice is readout-only, so an incorrect record cannot alter the observed sample.
  ember(r, [sample]) {
    r.base('iron')
    for (const [i, x] of [-65, 0, 65].entries()) {
      r.disc(x, -2, 0, 26, 5, i === sample ? 'accent' : 'steel')
      r.disc(x, -2, 5, 22, 2, 'iron')
      r.disc(x, -2, 7, 15, 2, 'ash')
      for (let dot = 0; dot < 8; dot++) {
        const angle = dot * Math.PI / 4
        r.disc(x + Math.cos(angle) * 22, -2 + Math.sin(angle) * 22, 7, 1.5, 2, 'brass')
      }
      for (const [dx, dy] of [[-7, 3], [-3, -4], [-1, 2], [3, -2], [5, 4], [8, 1]]) r.disc(x + dx, dy - 2, 9, 2, 2, i === 2 ? 'copper' : 'dark')
      if (i === 1) {
        r.solid([[x - 6, -1, 11], [x - 3, -1, 23], [x + 4, -1, 36], [x + 5, -1, 21], [x + 9, -1, 17], [x + 6, -1, 11]], [0, 3, 0], 'copper')
        r.solid([[x - 3, 2, 11], [x - 1, 2, 19], [x + 4, 2, 26], [x + 6, 2, 12]], [0, 1, 0], 'accent')
      } else if (i === 2) r.disc(x + 1, -1, 10, 3, 1.4, 'accent')
      nameplate(r, ['A', 'B', 'C'][i], x, 31, 0, 33)
    }
  },
  stock(r, [start, added, used]) {
    r.base('wood')
    const remainder = start + added - used
    for (const [index, amount] of [start, added, used, remainder].entries()) {
      const x = -94 + index * 53
      canister(r, x, -16, 0, Math.max(0, amount) / 50, true, index === 3 ? 'green' : 'steel', index === 3 ? 'accent' : 'water')
      nameplate(r, ['İLK', 'GİRİŞ', 'ÇIKIŞ', 'KALAN'][index], x + 19, 31, 0, 42)
    }
  },
  field(r, [cover, water, seed]) {
    r.base('earth')
    for (const [i, x] of [-96, 8].entries()) {
      r.box(x, -32, 0, 88, 72, 5, 'wood')
      r.box(x + 3, -29, 5, 82, 66, 9, 'earth')
      r.box(x + 4, -28, 14, 80, 64, 3, i && water ? 'water' : 'earth')
      for (const dx of [5, 83]) for (const dy of [-28, 36]) r.screw(x + dx, dy, 6)
      for (let row = 0; row < 2; row++) {
        const y = -14 + row * 31
        r.box(x + 10, y - 4, 17, 68, 8, 2, 'earth')
        for (let j = 0; j < 4; j++) fieldSprout(r, x + 18 + j * 17, y, 19, 12)
      }
      if (i && cover) {
        for (const dx of [13, 40, 67]) {
          const a = x + dx
          const path: Point[] = [[a, -27, 17], [a, -21, 34], [a, -7, 44], [a, 7, 44], [a, 21, 34], [a, 29, 17]]
          for (let k = 1; k < path.length; k++) r.rod(path[k - 1], path[k], 1.2, 'steel')
        }
        r.solid([[x + 11, -22, 34], [x + 69, -22, 34], [x + 69, -7, 44], [x + 11, -7, 44]], [0, 0, 1.2], 'paper')
        r.box(x + 11, -7, 44, 58, 14, 1.4, 'paper')
      }
      nameplate(r, i && seed ? 'PARTİ 2' : 'PARTİ 1', x + 44, 47, 0, 50)
    }
  },
  germination(r, [seed, emerged]) {
    r.base('wood')
    r.box(-81, -37, 0, 162, 74, 5, 'iron')
    r.box(-79, -35, 5, 158, 70, 2, 'steel')
    for (const x of [-77, 77]) for (const y of [-33, 33]) r.disc(x, y, 7, 1.4, 0.8, 'brass')
    for (let cell = 0; cell < 30; cell++) {
      const x = -64 + cell % 6 * 25.6
      const y = -26 + Math.floor(cell / 6) * 13
      r.disc(x, y, 7, 5.2, 3, 'dark')
      if (cell >= seed) continue
      r.disc(x, y, 10, 4.1, 1, 'earth')
      if (cell < emerged) {
        r.rod([x, y, 11], [x - 1, y, 20], 0.72, 'green')
        r.solid([[x - 1, y, 20], [x - 5, y, 23], [x + 4, y, 21], [x - 1, y, 18]], [0, 0.8, 0], 'green')
      } else r.disc(x + 0.5, y, 11, 1.5, 0.8, 'brass')
    }
    nameplate(r, emerged > seed ? 'SAYIMI KONTROL ET' : 'FİDE TEPSİSİ', 0, 45, 0, emerged > seed ? 77 : 58)
  },
  batches(r, [labels, separate, open]) {
    r.base('wood')
    for (const x of [-84, 77]) for (const y of [-28, 19]) {
      r.box(x, y, 0, 7, 7, 64, 'wood')
      r.box(x - 2, y - 2, 0, 11, 11, 3, 'iron')
      r.screw(x + 3.5, y + 3.5, 64)
    }
    for (const z of [6, 33, 61]) {
      for (let board = 0; board < 5; board++) r.box(-77, -27 + board * 10, z, 154, 9, 3, 'wood')
      for (const y of [-27, 19]) r.box(-80, y, z - 3, 160, 4, 3, 'wood')
    }
    for (const x of [-76, 76]) r.rod([x, -23, 10], [x, 20, 58], 1.4, 'steel')
    cargoCrate(r, -63, -18, 9, 'earth', open === 1, labels ? '12 AĞU' : undefined)
    cargoCrate(r, 12, -18, separate ? 36 : 9, 'green', open === 2, labels ? '15 AĞU' : undefined)
    nameplate(r, 'TÜKETİM', -41, 36, 0, 51)
    nameplate(r, 'TOHUMLUK', 40, 36, 0, 51)
  },
  harvest(r, [total, seed, loss]) {
    r.base('wood')
    for (const [i, quantity] of [total, seed, loss, total - seed - loss].entries()) {
      const x = -76 + i * 49
      const level = Math.max(0, quantity) / 80
      r.box(x - 21, -23, 0, 42, 50, 4, 'iron')
      for (const dx of [-17, 17]) for (const y of [-20, 23]) r.screw(x + dx, y, 4)
      r.box(x - 19, -20, 4, 38, 40, 4, 'steel')
      r.box(x - 17, -17, 8, 34, 34, 4, 'wood')
      if (level) {
        const material = i === 2 ? 'ash' : i === 3 ? 'accent' : 'earth'
        const fill = Math.max(0.25, level * 10)
        r.box(x - 15, -15, 12, 30, 30, fill, material)
        for (const [dx, dy] of [[-9, -7], [-3, -3], [4, -5], [8, 1], [1, 5], [-6, 8]]) {
          r.disc(x + dx, dy, 12 + fill, 1, 0.28, i === 2 ? 'earth' : 'brass')
        }
      }
      r.box(x - 17, -17, 12, 34, 2, 11, 'wood')
      r.box(x - 17, -15, 12, 2, 31, 11, 'wood')
      r.box(x + 15, -15, 12, 2, 31, 11, 'wood')
      r.box(x - 17, 16, 12, 34, 1, 6, 'wood')
      nameplate(r, ['HASAT', 'TOHUM', 'KAYIP', quantity < 0 ? 'AŞIM' : 'KALAN'][i], x, 35, 0, 42)
    }
  },
} satisfies Record<string, Scene>

function campObject(r: Rig, role: CampRole, x: number, y: number, z: number) {
  if (role === 'shelter') {
    r.box(x - 10, y - 8, z, 20, 16, 1.6, 'wood')
    r.solid([[x - 10, y - 8, z + 1.6], [x, y - 8, z + 18], [x + 10, y - 8, z + 1.6]], [0, 16, 0], 'paper')
    r.solid([[x - 5, y + 8, z + 1.6], [x, y + 8, z + 11], [x + 5, y + 8, z + 1.6]], [0, 0.4, 0], 'dark')
    for (const xx of [-10, 10]) for (const yy of [-8, 8]) r.disc(x + xx, y + yy, z, 0.9, 2.2, 'brass')
  } else if (role === 'water') {
    r.box(x - 7, y - 6, z, 14, 13, 2, 'wood')
    r.disc(x, y, z + 2, 5, 13, 'water')
    r.disc(x, y, z + 15, 5.4, 2, 'steel')
    r.disc(x, y, z + 17, 2.4, 2, 'brass')
  } else if (role === 'waste') {
    r.box(x - 6, y - 6, z, 12, 12, 10, 'earth')
    r.box(x - 7, y - 7, z + 10, 14, 14, 2, 'iron')
    r.rod([x - 3, y, z + 13], [x + 3, y, z + 13], 1, 'steel')
  } else {
    r.box(x - 3, y - 2, z, 6, 4, 2, 'wood')
    r.box(x - 1, y - 1, z + 2, 2, 2, 16, 'wood')
    r.solid([[x - 7, y - 2, z + 18], [x + 4, y - 2, z + 18], [x + 8, y - 2, z + 15], [x + 4, y - 2, z + 12], [x - 7, y - 2, z + 12]], [0, 2, 0], 'green')
  }
}

const campGround = ['earth', 'green', 'green', 'steel'] as const

export function campScene(r: Rig, id: CampMapId, draft: CampDraft, selected: CampSite) {
  const map = campMaps[id]
  r.base('wood')
  for (const [index, site] of siteKeys.entries()) {
    const data = map.sites[site]
    const x = -103 + index % 3 * 70
    const y = index < 3 ? -49 : 3
    const z = 6 + data.level * 8
    const flooded = draft.rain && data.flooded
    const material = campGround[data.level]
    r.box(x, y, 0, 66, 47, z - 4, 'earth')
    r.box(x, y, z - 4, 66, 47, 4, data.poorShelter ? 'earth' : material)
    if (data.poorShelter) r.box(x + 22, y + 7, z, 20, 28, 3, material)
    if (data.flooded) {
      r.box(x + 6, y + 2, z, 56, 43, flooded ? 3 : 0.8, flooded ? 'water' : 'earth')
      if (flooded) {
        for (let i = 0; i < 3; i++) r.box(x + 18 + 9 * i, y + 9 + 6 * i, z + 3, 10, 0.7, 0.3, 'glass')
      }
    }
    for (const [dx, dy, size] of [[11, 7, 3.3], [54, 10, 2.4], [57, 33, 2.1]]) {
      r.disc(x + dx, y + dy, z, size, 1.6, flooded ? 'water' : 'steel')
    }
    if (data.trail) {
      for (let i = 0; i < 4; i++) r.box(x + 60 - i * 5, y + 5 + i * 4, z, 5, 3, 0.9, 'paper')
    }
    const present = roleKeys.filter(role => draft.placements[role] === site)
    present.forEach((role, i) => {
      const dx = present.length === 1 ? 35 : i % 2 ? 46 : 23
      const dy = i > 1 ? 29 : 17
      const surface = flooded || (data.poorShelter && dx >= 22 && dx <= 42) ? 3 : data.flooded ? 0.8 : 0
      campObject(r, role, x + dx, y + dy, z + surface)
    })
    r.box(x + 25, y + 35, z + (flooded ? 3 : data.flooded ? 0.8 : 0), 15, 9, 1.5, selected === site ? 'accent' : 'brass')
    r.label(site, [x + 32.5, y + 39.5, z + (flooded ? 4.5 : data.flooded ? 2.3 : 1.5)], 'dark')
  }
}
