export interface Progress {
  lastPage: string
  solved: string[]
}

export const storageKey = 'medeniyet-progress-v1'

export function decodeProgress(raw: string | null): Progress {
  try {
    const data: unknown = JSON.parse(raw ?? 'null')
    if (data && typeof data === 'object' && 'lastPage' in data && 'solved' in data) {
      return {
        lastPage: typeof data.lastPage === 'string' ? data.lastPage : '',
        solved: Array.isArray(data.solved) ? [...new Set(data.solved.filter((value): value is string => typeof value === 'string'))] : [],
      }
    }
  } catch {
    // A corrupt local record must never block opening the book.
  }
  return { lastPage: '', solved: [] }
}

export function readAnswer(value: string): number | null {
  const cleaned = value.trim().replace(',', '.')
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(cleaned)) return null
  const number = Number(cleaned)
  return Number.isFinite(number) ? number : null
}
