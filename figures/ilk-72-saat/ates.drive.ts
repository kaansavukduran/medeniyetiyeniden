/*
 * Ateş güvenliği standı: bench `fire` values [rüzgâr kuvvetli, kuru yalıtım, rüzgâr siperi, ateş yakıldı]
 * (each 0/1) to group values. Pure and DOM-free.
 */
export const MAT_TRAVEL = 15
export const SHIELD_TRAVEL = 30
export const LID_TRAVEL = 18
/** How far the wind flag climbs its mast in strong wind. */
export const WIND_UP = 3

const bit = (value: number | undefined) => (Number(value) ? 1 : 0)

export const states: number[][] = [[1, 0, 0, 1], [1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [0, 1, 1, 1], [0, 0, 1, 0]]

export function follow(values: number[]) {
  const [wind, dry, shield, fire] = [0, 1, 2, 3].map((i) => bit(values[i]))
  return { wind: wind * WIND_UP, mat: dry * MAT_TRAVEL, shield: shield * SHIELD_TRAVEL, lid: fire * LID_TRAVEL }
}

export function readout(values: number[]) {
  const [wind, dry, shield, fire] = [0, 1, 2, 3].map((i) => bit(values[i]))
  return 'rüzgâr ' + (wind ? 'kuvvetli' : 'hafif') + ' · yalıtım ' + (dry ? 'serili' : 'yok') + ' · siper ' + (shield ? 'kurulu' : 'yok') + ' · ateş ' + (fire ? 'yanıyor' : 'sönük')
}
