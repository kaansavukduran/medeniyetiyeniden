/*
 * Learnable parts of the "Kendin dene" bench scenes (README.md, "Kendin dene sahneleri").
 * No imports, so the unit tests can load this file and the part lists on their own.
 */
type Point = [number, number, number]

/** One part a reader can name, take apart, colour code and select. */
export interface BenchPart {
  /** Unique within its scene; the scene marks its meshes with `kit.part(id)`. */
  id: string
  name: string
  /** Parts of one group share a hue family in the colour code. */
  group: string
  /** Flat colour of the colour code, also the list swatch and the label edge. */
  color: string
  /** Where the part goes at full separation, in scene units, along the way it really comes off. */
  explode: Point
  /** Order of separation: 0 leaves first. Each stage starts when the one before is half way. */
  stage: number
  /** The part that holds the others (table, ground, frame) stays put: explode [0, 0, 0]. */
  carrier?: boolean
  /**
   * A drawing, not a thing: an arrow between two readings, a line that links a record to its summary.
   * It is exempt from the support and balance checks (it is drawn, nothing holds it up) but still
   * must not run into a part. Every use carries a comment that says why it is a drawing.
   */
  annotation?: boolean
  /** Mass of the part as the bench's tabletop version builds it, in kg (an estimate); the balance check weighs the model with it. */
  mass: number
  /** One plain sentence: what it is and what it does. */
  plain: string
  /** An everyday comparison. */
  like: string
  /** What happens without it. */
  without: string
  /** A short extra, shown when the card is opened further. */
  detail: string
}

/** How a part is had: made at home (Kendin yap), a ready core adapted (Uyarla) or bought ready (Hazır al). */
export type MakeMode = 'diy' | 'mod' | 'buy'

/** Where a bought or adapted part is found. Never a store name, a price or an unverified link. */
export interface MakeSource {
  /** Its market names: Turkish, then English; a model code only as "Örnek: …". */
  names: string[]
  /** Alırken bak: what to check so the wrong part is not bought (size, voltage, range, fit). */
  spec?: string
  /** Search terms; the card shows them as copyable chips. */
  search?: string[]
  /** Seller types, never store names. */
  where: string[]
  /** Another way to have it. */
  alt?: string
  /** Only official pages that were checked. */
  links?: { t: string; url: string }[]
  /** Required whenever a price is written (prices are not written by default). */
  priceDate?: string
}

/** "Yapılabilir mi": how to make the part, or where to find it, and how it joins the rest (exploded-3d-q). */
export interface Make {
  mode: MakeMode
  /** 1: hands and a pen are enough · 3: measuring, cutting, tying · 5: needs a trained person. */
  difficulty: 1 | 2 | 3 | 4 | 5
  /** A realistic time, a range is fine. */
  time: string
  /** How many, when more than one. */
  qty?: string
  /**
   * The short noun the Malzeme listesi shows for it ("Kontrplak", "El telsizi"). Optional: without it the
   * table shortens the market name or the first material (learn.ts `bomName`); the card keeps the full text.
   */
  bomName?: string
  /** Why this way; required for a bought part, with what the bench's version cannot do. */
  why?: string
  /** diy and mod: materials with sizes. */
  materials?: string[]
  /** diy and mod: tools. */
  tools?: string[]
  /** diy and mod: at least three imperative steps, one job each, units written out. */
  steps?: string[]
  /** "Doğru oldu mu": a test by eye or by measuring. */
  check?: string
  /** How it is joined to the rest, written as an assembly instruction (the Montaj steps show it). */
  joins: string
  /** Ids of the parts it joins; the card shows them as buttons. */
  connects: string[]
  /** buy and mod: required. */
  source?: MakeSource
  /** Shown in a red box. Required for fire, heat, cutting, turning parts, water, electricity, lithium, chemicals, optics and loads. */
  safety?: string
}

/** A part with its making data: what the Parçalar, Malzeme listesi and Montaj sırası views read. */
export type LearnPart = BenchPart & { make?: Make }

/** One step of a build guide: a plain sentence and the parts that are put in place in it. */
export interface BuildStep {
  text: string
  /** Part ids of the scene's part list; each part is put in place in exactly one step. */
  parts: string[]
}

/** "Montaj sırası": how to put the real tool or setup the bench shows together, step by step. */
export interface BuildGuide {
  /** Gerekenler: what a reader needs, each a short noun phrase. */
  needs: string[]
  /** 3 to 8 steps, in build order: the reverse of the separation order. */
  steps: BuildStep[]
  /** Kontrol: one sentence, how to know it works. */
  check: string
  /** Durma koşulu: the page's own stop line, word for word. */
  stop: string
}

/** Time one build step takes to fly its parts in, in milliseconds. */
export const buildMs = 760

/**
 * Colour families for the colour code. Light enough to read on the dark stage; within a family the
 * shades differ in lightness so neighbouring parts of one group stay apart.
 */
export const hue = {
  red: ['#f0715f', '#f7a08c', '#d9574a'],
  orange: ['#f28d3c', '#f8b673', '#dd7a2a'],
  yellow: ['#f2c94c', '#f8e08a', '#d8ae33'],
  green: ['#72cf7f', '#a8e6a0', '#4fb066'],
  teal: ['#4cc3b6', '#8ddfd2', '#33a598'],
  blue: ['#5eaaf2', '#97c9f8', '#4a8fdc'],
  violet: ['#ab8df0', '#cab6f8', '#9070e2'],
  pink: ['#ef82ba', '#f6add2', '#d8649f'],
  sand: ['#d9c8a2', '#bcae92', '#e9dcc0'],
} as const

/** Relative luminance (WCAG) of a #rrggbb colour. */
export function luminance(hex: string) {
  const channel = (at: number) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
  }
  return .2126 * channel(1) + .7152 * channel(3) + .0722 * channel(5)
}

/** Distance between two #rrggbb colours, 0..441. */
export function colorDistance(a: string, b: string) {
  let sum = 0
  for (const at of [1, 3, 5]) sum += (parseInt(a.slice(at, at + 2), 16) - parseInt(b.slice(at, at + 2), 16)) ** 2
  return Math.sqrt(sum)
}

/** Time one stage takes to separate, in milliseconds. */
const stageMs = 620

/** The distinct stages of a part list in order, so stage numbers may skip. */
export function stageOrder(parts: BenchPart[]) {
  return [...new Set(parts.map(part => part.stage))].sort((a, b) => a - b)
}

/** Length of a full separation with `stages` stages, each starting when the one before is half done. */
export function explodeMs(stages: number) {
  return stages ? stageMs * (stages + 1) / 2 : 0
}

/** Smooth start and stop for a part's move, 0..1 to 0..1. */
export const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2

/**
 * Eased separation of the stage at position `rank` (0 = first to leave) when the separation clock
 * reads `ms`. Stage r runs from r × half a stage for one stage length.
 */
export function stageProgress(ms: number, rank: number) {
  const t = (ms - rank * stageMs / 2) / stageMs
  return ease(Math.max(0, Math.min(1, t)))
}
