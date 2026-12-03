import type { CampMapId } from './camp.ts'

export type Theme = 'river' | 'shelter' | 'fire' | 'supplies' | 'field' | 'workshop' | 'watermill' | 'power' | 'optics' | 'digital' | 'chip'

export interface Source {
  label: string
  url: string
}

export interface Card {
  materials: string
  steps: string[]
  measure: string
  troubleshoot: string
  stop: string
}

export interface Control {
  label: string
  unit: string
  min: number
  max: number
  value: number
  target: number
}

export type Challenge =
  | { kind: 'choice'; prompt: string; options: { text: string; correct: boolean; feedback: string }[] }
  | { kind: 'order'; prompt: string; items: string[]; feedback: string; hint: string }
  | { kind: 'model'; model: 'alignment' | 'focus'; prompt: string; controls: Control[]; feedback: string; hint: string }
  | { kind: 'number'; prompt: string; answer: number; unit: string; feedback: string; hint: string; ledger?: { label: string; amount: number }[] }
  | { kind: 'camp'; prompt: string; map: CampMapId }

export interface Page {
  id: string
  title: string
  theme: Theme
  story: string
  guide?: 'omer'
  lesson: string
  card: Card
  history?: { text: string; source: Source }
  diagrams?: { image: string; caption: string }[]
  sources?: Source[]
  challenge: Challenge
}

export interface Chapter {
  id: string
  title: string
  description: string
  pages: Page[]
}

const modules = import.meta.glob<{ default: Chapter }>('./chapters/*.ts', { eager: true })
export const chapters = Object.entries(modules).sort(([first], [second]) => first.localeCompare(second)).map(([, module]) => module.default)
export const plannedChapters = [
  'İlk 72 Saat', 'İlk Araçlar ve Ortak Ölçü', 'Gıda Üretimi ve Depolama',
  'Çark ve Makine Yapımı', 'Atölye, Su Gücü ve Altyapı', 'Elektrik ve Haberleşme',
  'Bilim, Optik, Sağlık ve Endüstri', 'Dijital Sistemler', 'Çipler, Yapay Zekâ ve İleri Üretim',
]
