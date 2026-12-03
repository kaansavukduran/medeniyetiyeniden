import { decodeCamp, type CampDraft, type CampMapId } from './camp.ts'

export interface Progress {
  lastPage: string
  solved: string[]
  camp?: Partial<Record<CampMapId, CampDraft>> & { stock?: number }
}

export const storageKey = 'medeniyet-progress-v1'

export function decodeProgress(raw: string | null): Progress {
  try {
    const data: unknown = JSON.parse(raw ?? 'null')
    if (data && typeof data === 'object' && 'lastPage' in data && 'solved' in data) {
      const progress: Progress = {
        lastPage: typeof data.lastPage === 'string' ? data.lastPage : '',
        solved: Array.isArray(data.solved) ? [...new Set(data.solved.filter((value): value is string => typeof value === 'string'))] : [],
      }
      if ('camp' in data && data.camp && typeof data.camp === 'object') {
        const { practice, transfer, stock } = data.camp as Record<string, unknown>
        const practiceDraft = decodeCamp(practice)
        const transferDraft = decodeCamp(transfer)
        progress.camp = {
          ...(practiceDraft ? { practice: practiceDraft } : {}),
          ...(transferDraft ? { transfer: transferDraft } : {}),
          ...(typeof stock === 'number' && Number.isFinite(stock) && stock >= 0 ? { stock } : {}),
        }
      }
      return progress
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
