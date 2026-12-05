export const campRoles = {
  shelter: 'Barınak',
  water: 'Kapalı içme suyu',
  waste: 'Atık noktası',
  exit: 'Çıkış',
} as const

export type CampRole = keyof typeof campRoles
export const roleKeys = Object.keys(campRoles) as CampRole[]
export type CampSite = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
export type CampMapId = 'practice' | 'transfer'
export const siteKeys: CampSite[] = ['A', 'B', 'C', 'D', 'E', 'F']

type Site = {
  label: string
  clue: string
  flooded?: boolean
  poorShelter?: boolean
  level: number
  trail?: boolean
}

export const campMaps: Record<CampMapId, { title: string; sites: Record<CampSite, Site> }> = {
  practice: {
    title: 'Dere kıyısı krokisi',
    sites: {
      A: { label: 'Kuru dere yatağı', clue: 'Dallarda birikinti var. Sağanakta su buradan geçer.', level: 0, flooded: true },
      B: { label: 'Üst düzlük', clue: 'Sağlam, açık zemin. Kuru patika sırt yoluna bağlanıyor.', level: 2 },
      C: { label: 'Taş teras', clue: 'Düz ve yüksek bir sekidir. Kaplar sağlam zeminde durabilir.', level: 3 },
      D: { label: 'Alt seki', clue: 'Taşkın izinin dışında kalıyor. Yüzey akışı üst düzlükten uzağa gidiyor.', level: 1 },
      E: { label: 'Sığ geçit', clue: 'Kuru havada geçiliyor. Dere yükselince yol suyun altında kalır.', level: 0, flooded: true },
      F: { label: 'Sırt yolu', clue: 'Yerleşimden yukarı çıkar. Dereyi geçmeden bölgeden ayrılabilirsin.', level: 3, trail: true },
    },
  },
  transfer: {
    title: 'Taş sırt krokisi',
    sites: {
      A: { label: 'Kuzey patikası', clue: 'Patika kuru sırt üzerinden bölge dışına uzanıyor.', level: 3, trail: true },
      B: { label: 'Dar kaya sekisi', clue: 'Kamp için dar, kap koymak için yeterli. Su bu seviyeden aşağı akar.', level: 3, poorShelter: true },
      C: { label: 'Alçak kumluk', clue: 'Toprakta bir akış çizgisi var. Sağanakta çukur dolacak.', level: 0, flooded: true },
      D: { label: 'Çayırlık düzlük', clue: 'Geniş, sağlam zemin. Kuru patikası kuzey sırtına ulaşıyor.', level: 2 },
      E: { label: 'Dere geçidi', clue: 'Yol alçaktan gidiyor. Su yükselince geçit kapanır.', level: 0, flooded: true },
      F: { label: 'Güney sahanlığı', clue: 'Suyun erişmediği bir seki. Yüzey akışı üst yerleşimden uzağa gidiyor.', level: 1 },
    },
  },
}

export interface CampDraft {
  placements: Partial<Record<CampRole, CampSite>>
  rain: boolean
  reviewed?: boolean
  handedOff?: boolean
  handoffStock?: number | null
}

export function campPhase(map: CampMapId, draft: CampDraft): 'planning' | 'review' | 'handed-off' {
  if (map !== 'transfer' || !draft.rain || checkCamp(map, draft)) return 'planning'
  if (draft.handedOff) return 'handed-off'
  return draft.reviewed === false ? 'planning' : 'review'
}

export function checkCamp(map: CampMapId, draft: CampDraft): { role: CampRole; message: string } | null {
  const sites = campMaps[map].sites
  const { placements } = draft
  const seen = new Set<CampSite>()
  for (const role of roleKeys) {
    const cell = placements[role]
    if (!cell) return { role, message: campRoles[role] + ' için bir nokta seç.' }
    if (seen.has(cell)) return { role, message: sites[cell].label + ' birden fazla işaret taşıyor. Dört iş için ayrı noktalar seç.' }
    seen.add(cell)
    if (sites[cell].flooded) return { role, message: sites[cell].label + ' sağanakta su altında kaldı. ' + campRoles[role] + ' için kuru bir nokta seç.' }
  }
  const shelter = sites[placements.shelter!]
  const water = sites[placements.water!]
  const waste = sites[placements.waste!]
  const exit = sites[placements.exit!]
  if (shelter.poorShelter) return { role: 'shelter', message: shelter.label + ' kamp için dar. Barınağı geniş, sağlam zemine taşı.' }
  if (waste.level >= water.level) return { role: 'waste', message: 'Bu krokide yüzey akışı atıktan su stokuna ulaşabilir. Atık noktasını daha alçakta, taşkın hattının dışında seç.' }
  if (!exit.trail) return { role: 'exit', message: exit.label + ' bölge dışına bağlanan bir yol değil. Dereyi geçmeden yüksek zeminden ayrılan patikayı bul.' }
  return null
}

export function decodeCamp(raw: unknown): CampDraft | undefined {
  if (!raw || typeof raw !== 'object' || !('placements' in raw) || !raw.placements || typeof raw.placements !== 'object') return
  const placements: CampDraft['placements'] = {}
  for (const role of roleKeys) {
    const original: unknown = Reflect.get(raw.placements, role)
    if (siteKeys.includes(original as CampSite)) placements[role] = original as CampSite
  }
  const draft: CampDraft = { placements, rain: 'rain' in raw && raw.rain === true }
  if ('reviewed' in raw && typeof raw.reviewed === 'boolean') draft.reviewed = raw.reviewed
  if ('handedOff' in raw && raw.handedOff === true) draft.handedOff = true
  if ('handoffStock' in raw && (raw.handoffStock === null ||
    (typeof raw.handoffStock === 'number' && Number.isFinite(raw.handoffStock) && raw.handoffStock >= 0))) {
    draft.handoffStock = raw.handoffStock
  }
  return draft
}

/** The worked example of each map ("Kurulmuş örnek"). */
export const campExamples: Record<CampMapId, Record<CampRole, CampSite>> = {
  practice: { shelter: 'B', water: 'C', waste: 'D', exit: 'F' },
  transfer: { shelter: 'D', water: 'B', waste: 'F', exit: 'A' },
}

export const campQuests: Record<CampMapId, { task: string; praise: string; start: Record<CampRole, CampSite> }> = {
  practice: {
    task: 'Örnekteki plandan farklı, sağanağa dayanan bir yerleşim kur ve yağmurla dene.',
    praise: 'Kuru zemin, atığın sudan alçakta durması ve dereyi geçmeyen çıkış korundu. Kural aynı kaldı, yerleşim değişti.',
    start: campExamples.practice,
  },
  transfer: {
    task: 'Dere kıyısındaki planı taş sırta taşıdın. Planı bu araziye uyarla, yağmurla dene ve nöbete devret.',
    praise: 'Plan yeni arazide yeniden sınandı ve nedenleriyle birlikte devredildi. Sonraki görevli neyi neden kontrol edeceğini biliyor.',
    start: campExamples.practice,
  },
}

const sameAs = (draft: CampDraft, target: Record<CampRole, CampSite>) => roleKeys.every(role => draft.placements[role] === target[role])

/** Practice: a plan other than the worked example that survives the rain. Night: a tested plan that has been handed off. */
export function campQuestMet(map: CampMapId, draft: CampDraft) {
  if (map === 'transfer') return campPhase(map, draft) === 'handed-off'
  return draft.rain && !checkCamp(map, draft) && !sameAs(draft, campExamples.practice)
}

/** What the rain test says about the current plan, for the quest status line. */
export function campVerdict(map: CampMapId, draft: CampDraft): { tone: 'hint' | 'praise' | ''; message: string } {
  if (!draft.rain) return { tone: '', message: '' }
  const issue = checkCamp(map, draft)
  if (issue) return { tone: 'hint', message: 'Plan sağanakta tutmadı. ' + issue.message }
  if (map === 'practice' && sameAs(draft, campExamples.practice)) {
    return { tone: 'hint', message: 'Bu plan sağanağa dayanıyor ama örnekteki plan. Barınağı veya su kabını başka bir kuru noktaya taşıyıp yeniden dene.' }
  }
  if (map === 'transfer' && campPhase(map, draft) !== 'handed-off') {
    return { tone: 'hint', message: 'Plan sağanağa dayanıyor. Nöbet notunu kontrol et ve planı nöbete devret.' }
  }
  return { tone: '', message: 'Plan sağanağa dayanıyor.' }
}
