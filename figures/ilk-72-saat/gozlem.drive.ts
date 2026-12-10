/*
 * Gözlem istasyonu: bench `observation` values [gözlem satırı 0..2, yorum satırı 0..2, ikinci dal 0/1]
 * to group values. Pure and DOM-free: the build samples it for poses, the page imports it lazily.
 */
export const SLOT = 11
/** How far the marker on the second gauge climbs, to just under its debris line (matches gozlem.mjs). */
export const FLOOD_RISE = 9.6
const step = (value: number | undefined) => Math.max(0, Math.min(2, Math.round(Number(value) || 0)))

/** Bench states the build samples (every pair is also sampled in between). */
export const states: number[][] = [[0, 0, 0], [1, 1, 0], [1, 1, 1], [2, 2, 1], [0, 2, 1], [2, 0, 0]]

export function follow(values: number[]) {
  const [seen, meaning, other] = [0, 1, 2].map((i) => step(values[i]))
  return { seen: SLOT * seen, meaning: SLOT * meaning, gauge: other ? FLOOD_RISE : 0 }
}

const seenWords = ['açıklama', 'görülen', 'tarih']
const meaningWords = ['kesin', 'olasılık', 'tekrar']
export function readout(values: number[]) {
  const [seen = 0, meaning = 0, other = 0] = values
  return 'gözlem ' + (seenWords[seen] ?? '') + ' · yorum ' + (meaningWords[meaning] ?? '') + ' · ' + (other ? '2 iz' : '1 iz')
}

/** Parts the reader can press in the figure: the two staff gauges (rest-world points). */
export const targets: Record<string, [number, number, number]> = {
  branch1: [-22, -14, 28],
  branch2: [12, -13, 28],
}
