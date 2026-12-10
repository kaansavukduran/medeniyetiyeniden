/*
 * Köz tezgâhı: bench `ember` values [incelenen örnek 0..2 (A, B, C), defter kaydı 0..2] to group values.
 * Pure and DOM-free.
 */
/** Spacing of the three sample dishes on the tray; the tray slides one spacing per sample. */
export const DISH = 10
/** Pointer angle of each ledger record: kararmış toz, köz, alev. */
export const RECORD_ANGLE = [50, 0, -50]

const step = (value: number | undefined) => Math.max(0, Math.min(2, Math.round(Number(value) || 0)))

export const states: number[][] = [[0, 1], [1, 1], [2, 1], [2, 2], [0, 0], [1, 2]]

export function follow(values: number[]) {
  return { tray: step(values[0]) * DISH, record: RECORD_ANGLE[step(values[1])] }
}

const samples = ['A', 'B', 'C']
const records = ['kararmış toz', 'köz', 'alev']
export function readout(values: number[]) {
  return 'mercek altında ' + samples[step(values[0])] + ' örneği · kayıt ' + records[step(values[1])]
}
