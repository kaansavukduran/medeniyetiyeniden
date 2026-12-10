/*
 * Su defteri sehpası: bench `stock` values [başlangıç 0..30 L, eklenen 0..20 L, kullanılan 0..50 L]
 * to group values. Each column's float rides at its value; the tank float shows what the ledger says is
 * left (start + added - used, held to 0..50 L). Pure and DOM-free.
 */
/** Height of one litre on every scale, and the litres a scale holds. */
export const PER_LITRE = 0.5
export const FULL = 50
/** What the reader measured in the can (the brass mark on the tank scale). */
export const MEASURED = 10

const litres = (value: number | undefined, max: number) => Math.max(0, Math.min(max, Number(value) || 0))

export const states: number[][] = [[12, 4, 0], [12, 4, 3], [12, 4, 6], [12, 4, 16], [30, 20, 50], [0, 0, 0]]

export function follow(values: number[]) {
  const start = litres(values[0], 30)
  const added = litres(values[1], 20)
  const used = litres(values[2], FULL)
  const left = Math.max(0, Math.min(FULL, start + added - used))
  return { start: start * PER_LITRE, added: added * PER_LITRE, used: used * PER_LITRE, left: left * PER_LITRE }
}

const fmt = (value: number) => String(Math.round(value * 10) / 10).replace('.', ',')
export function readout(values: number[]) {
  const [start, added, used] = [litres(values[0], 30), litres(values[1], 20), litres(values[2], FULL)]
  return fmt(start) + ' + ' + fmt(added) + ' − ' + fmt(used) + ' = ' + fmt(start + added - used) + ' L · ölçülen ' + MEASURED + ' L'
}
