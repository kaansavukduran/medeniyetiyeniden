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

/** Page key used in `progress.solved`: chapter id and page id joined by a slash. */
export const solvedKey = (chapterId: string, pageId: string) => chapterId + '/' + pageId

/** Records a completed page quest. Returns true when the record changed and should be saved. */
export function markSolved(progress: Progress, key: string) {
  if (progress.solved.includes(key)) return false
  progress.solved.push(key)
  return true
}
