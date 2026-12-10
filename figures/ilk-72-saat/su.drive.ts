/*
 * Su istasyonu: bench `water` values [kıyıda yakıt izi 0/1, içme kabı kapalı 0/1, dere suyu 0..2]
 * to group values. Pure and DOM-free.
 */
/** Distance between the pail's three stations on its track. */
export const STATION = 16
/** How far the lid slides open, and how far the warning flag climbs its pole. */
export const LID_OPEN = 4.3
export const FLAG_UP = 9

const bit = (value: number | undefined) => (Number(value) ? 1 : 0)
const step = (value: number | undefined) => Math.max(0, Math.min(2, Math.round(Number(value) || 0)))

export const states: number[][] = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 1, 2], [0, 0, 2], [0, 1, 1]]

export function follow(values: number[]) {
  return { flag: bit(values[0]) * FLAG_UP, lid: bit(values[1]) ? 0 : LID_OPEN, pail: step(values[2]) * STATION }
}

const creekWords = ['içme kabına', 'ayrı kapta', 'kullanılmıyor']
export function readout(values: number[]) {
  return (bit(values[0]) ? 'yakıt izi var' : 'iz yok') + ' · kap ' + (bit(values[1]) ? 'kapalı' : 'açık') + ' · dere suyu ' + creekWords[step(values[2])]
}
