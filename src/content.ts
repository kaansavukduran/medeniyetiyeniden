import type { LabName } from './labs.ts'

export type Theme = 'river' | 'shelter' | 'fire' | 'supplies' | 'field' | 'workshop' | 'watermill' | 'power' | 'optics' | 'digital' | 'chip'

/** Place name shown before a page's story line. */
export const themeNames: Record<Theme, string> = {
  river: 'Dere kıyısı', shelter: 'İlk kamp', fire: 'Isınma alanı', supplies: 'Saha deposu',
  field: 'Deneme tarlası', workshop: 'Atölye', watermill: 'Su değirmeni', power: 'Enerji istasyonu',
  optics: 'Optik masası', digital: 'Devre atölyesi', chip: 'Üretim laboratuvarı',
}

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

export interface Page {
  id: string
  title: string
  theme: Theme
  story: string
  lesson: string
  card: Card
  history?: { text: string; source: Source }
  /** Comparison plates for the technical PDF and Markdown only (scripts/book.mjs); the interactive book does not show them. */
  diagrams?: { image: string; caption: string }[]
  sources?: Source[]
  example: string
  lab: LabName | 'camp' | 'night'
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
