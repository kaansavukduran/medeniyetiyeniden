/*
 * The scene banner ("plate") at the top of every right leaf. It shows the illustrated place
 * (public/art/atlas/<plate>.webp, 768 x 469). Pages with a guide (`guide: 'omer'`) also show
 * Baykuş Ömer standing in it, drawn from the 192 px sheet; other pages show the place alone,
 * cropped to its subject. The art is cropped and scaled by whole numbers only, so neither the
 * painting nor the guide is resampled. When a plate cannot be loaded, or a theme has none, the
 * procedural 720 x 440 pixel scene from src/scene.ts is drawn instead. A solved quest lights
 * the banner with a short warm pulse and pixel sparkles (never under reduced motion).
 */
import type { Page, Theme } from './content'
import { atlas, type GuideAction, type GuideName, type SpriteAnimation, type SpriteSheet } from './atlas'
import { drawScene, sceneHeight, sceneWidth, type GuideStamp, type Outcome } from './scene'
import { sceneCrop } from './spread'

export type Sprites = Record<GuideName, HTMLImageElement>
export const artBase = import.meta.env.BASE_URL + 'art/'
export const plateWidth = 768
export const plateHeight = 469

/** Where the guide stands (feet, in world pixels) and which column the crop centres on. */
interface Spot { x: number; foot: number; center: number }
/** The subject of a scene without a guide: the column and the band of rows the crop keeps. */
interface View { center: number; keep: [number, number] }
interface Placement { plate?: string; art: Spot; drawn: Spot; view: View; drawnView: View }

const drawn = (x: number, center: number): Spot => ({ x: x * 2, foot: 372, center })
const indoors = drawn(145, 380)
// Without a guide the drawn scene centres on its props: the tent, the shelves, the water.
const drawnView = (center: number): View => ({ center, keep: [150, 390] })
// Theme to illustration, as in v1.6.0; the art spots and subject bands were read off the paintings.
const river: View = { center: 384, keep: [150, 372] }
const field: View = { center: 470, keep: [60, 300] }
const placements: Record<Theme, Placement> = {
  river: { plate: 'river', art: { x: 196, foot: 447, center: 340 }, drawn: drawn(185, 346), view: river, drawnView: drawnView(400) },
  shelter: { plate: 'river', art: { x: 196, foot: 447, center: 340 }, drawn: drawn(185, 442), view: river, drawnView: drawnView(520) },
  fire: { plate: 'river', art: { x: 196, foot: 447, center: 340 }, drawn: drawn(185, 436), view: river, drawnView: drawnView(520) },
  supplies: { plate: 'field', art: { x: 214, foot: 432, center: 380 }, drawn: drawn(185, 408), view: field, drawnView: drawnView(440) },
  field: { plate: 'field', art: { x: 214, foot: 432, center: 380 }, drawn: drawn(107, 388), view: field, drawnView: drawnView(400) },
  workshop: { plate: 'workshop', art: { x: 214, foot: 410, center: 384 }, drawn: indoors, view: { center: 384, keep: [70, 320] }, drawnView: drawnView(420) },
  watermill: { plate: 'mill', art: { x: 150, foot: 460, center: 340 }, drawn: drawn(148, 388), view: { center: 470, keep: [180, 420] }, drawnView: drawnView(420) },
  power: { plate: 'power', art: { x: 214, foot: 410, center: 384 }, drawn: indoors, view: { center: 384, keep: [70, 300] }, drawnView: drawnView(420) },
  optics: { plate: 'optics', art: { x: 300, foot: 416, center: 400 }, drawn: indoors, view: { center: 384, keep: [90, 330] }, drawnView: drawnView(420) },
  digital: { plate: 'digital', art: { x: 214, foot: 410, center: 384 }, drawn: indoors, view: { center: 384, keep: [50, 300] }, drawnView: drawnView(420) },
  chip: { plate: 'chip', art: { x: 214, foot: 410, center: 384 }, drawn: indoors, view: { center: 384, keep: [30, 290] }, drawnView: drawnView(420) },
}

// ------------------------------------------------------------------ plate images
const images = new Map<string, Promise<HTMLImageElement | null>>()
const decoded = new Map<string, HTMLImageElement | null>()

export function plateUrl(name: string) {
  return artBase + 'atlas/' + name + '.webp'
}

/** Starts (once) loading the page's plate. Resolves to null when there is none or it failed. */
export function loadPlate(page: Page): Promise<HTMLImageElement | null> {
  const name = placements[page.theme].plate
  if (!name) return Promise.resolve(null)
  let pending = images.get(name)
  if (!pending) {
    const image = new Image()
    image.decoding = 'async'
    image.src = plateUrl(name)
    pending = image.decode().then(() => image, () => null).then(result => {
      decoded.set(name, result)
      return result
    })
    images.set(name, pending)
  }
  return pending
}

/** The plate if it is decoded, null if it failed or there is none, undefined while loading. */
function readyPlate(page: Page) {
  const name = placements[page.theme].plate
  return name ? decoded.get(name) : null
}

export function preloadPlates(pages: Page[]) {
  pages.forEach(page => void loadPlate(page))
}

// ------------------------------------------------------------------ guide
/** The page's guide sheet and image, or undefined for a page that shows the scene alone. */
interface Guide { image: HTMLImageElement; sheet: SpriteSheet }
const guideOf = (page: Page, sprites: Sprites): Guide | undefined => page.guide ? { image: sprites[page.guide], sheet: atlas[page.guide] } : undefined

/** Draws one cell with its feet at (x, y). Sizes other than the cell size are for small maps only. */
export function stampFrame(ctx: CanvasRenderingContext2D, image: HTMLImageElement, sheet: SpriteSheet, frame: number, x: number, y: number, size = sheet.cell) {
  if (!image.complete || image.naturalWidth < (frame + 1) * sheet.cell) return
  const scale = size / sheet.cell
  // Whole-pixel placement; a reduced copy is smoothed instead of dropping pixel rows.
  ctx.imageSmoothingEnabled = scale < 1
  if (scale < 1) ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, frame * sheet.cell, 0, sheet.cell, sheet.cell,
    Math.round(x - sheet.pivotX * scale), Math.round(y - sheet.foot * scale), size, size)
  ctx.imageSmoothingEnabled = false
}

interface Pose { frame: number; dx: number; dy: number }

function poseAt(animation: SpriteAnimation, step: number): Pose {
  const index = animation.loop === false ? Math.min(step, animation.frames.length - 1) : step % animation.frames.length
  const offset = animation.offsets?.[index] ?? [0, 0]
  return { frame: animation.frames[index], dx: offset[0], dy: offset[1] }
}

const lastPose = (animation: SpriteAnimation): Pose => ({ frame: animation.frames[animation.frames.length - 1], dx: 0, dy: 0 })
/** Reduced motion keeps the most telling still of each action and no hop. */
const stillPose = (sheet: SpriteSheet, action: GuideAction): Pose => {
  const animation = sheet.animations[action]
  if (action === 'celebrate') return { frame: animation.frames[Math.max(0, animation.frames.length - 2)], dx: 0, dy: 0 }
  if (action === 'point' || action === 'tool') return { frame: animation.frames[2] ?? animation.frames[0], dx: 0, dy: 0 }
  return lastPose(animation)
}

// ------------------------------------------------------------------ painting
/** `pending`: the illustration is still loading; the banner keeps its size and backdrop colour. */
interface World { canvas: HTMLCanvasElement; spot: Spot; view: View; mode: 'art' | 'drawn' | 'pending' }

function world(page: Page, art: HTMLImageElement | null | undefined): World {
  const canvas = document.createElement('canvas')
  const placement = placements[page.theme]
  const mode = art ? 'art' : art === undefined && placement.plate ? 'pending' : 'drawn'
  canvas.width = mode === 'drawn' ? sceneWidth : plateWidth
  canvas.height = mode === 'drawn' ? sceneHeight : plateHeight
  return mode === 'drawn' ? { canvas, spot: placement.drawn, view: placement.drawnView, mode } : { canvas, spot: placement.art, view: placement.view, mode }
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, lift: number) {
  const half = Math.round(46 * Math.max(.6, 1 - lift / 30))
  ctx.fillStyle = '#1d2a2152'
  for (let row = -3; row <= 3; row++) {
    const width = Math.round(half * Math.sqrt(1 - (row / 4) ** 2))
    ctx.fillRect(x - width, y + row * 2, width * 2, 2)
  }
}

function paint(target: World, page: Page, art: HTMLImageElement | null | undefined, guide: Guide | undefined, pose: Pose, outcome: Outcome, tick?: number) {
  const stamp: GuideStamp | undefined = guide && ((ctx, x, y) => stampFrame(ctx, guide.image, guide.sheet, pose.frame, x + pose.dx, y + pose.dy))
  if (target.mode === 'pending') {
    const ctx = target.canvas.getContext('2d')!
    ctx.fillStyle = '#26382e'
    ctx.fillRect(0, 0, target.canvas.width, target.canvas.height)
  } else if (target.mode === 'art' && art) {
    const ctx = target.canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(art, 0, 0)
    if (stamp) {
      const { x, foot } = target.spot
      shadow(ctx, x - 6, foot - 2, -pose.dy)
      stamp(ctx, x, foot)
    }
  } else {
    drawScene(target.canvas, page, outcome, { tick, stamp })
  }
}

// ------------------------------------------------------------------ fitting
function geometry(target: World, canvas: HTMLCanvasElement, sheet: SpriteSheet | undefined) {
  const { spot, view, canvas: source } = target
  const viewport = canvas.parentElement!
  const dpr = window.devicePixelRatio || 1
  const maxHeight = parseFloat(getComputedStyle(viewport).maxHeight)
  const pixelsWide = Math.floor(viewport.clientWidth * dpr)
  const pixelsHigh = Math.floor((Number.isFinite(maxHeight) && maxHeight > 0 ? maxHeight : 1e4) * dpr)
  if (!pixelsWide) return null
  const crop = (center: number, keep: [number, number]) => sceneCrop({ pixelsWide, pixelsHigh, sceneWidth: source.width, sceneHeight: source.height, center, minimumView: 480, keep })
  // A scene without a guide is framed on its own subject.
  if (!sheet) return { dpr, ...crop(view.center, view.keep) }
  // Rows from a little above the guide's head to just below its feet stay in view.
  const keep: [number, number] = [spot.foot - sheet.foot + 8, Math.min(source.height, spot.foot + 10)]
  let box = crop(spot.center, keep)
  // Narrow banners slide the crop so the whole guide, tail included, stays in view.
  const left = Math.floor(spot.x - sheet.pivotX) - 4
  const right = Math.ceil(spot.x - sheet.pivotX) + sheet.cell
  if (box.x > left) box = crop(left + Math.floor(box.visible / 2), keep)
  else if (box.x + box.visible < right) box = crop(right - Math.floor(box.visible / 2), keep)
  return { dpr, ...box }
}

function blit(target: World, canvas: HTMLCanvasElement, sheet: SpriteSheet | undefined, glow = -1) {
  const box = geometry(target, canvas, sheet)
  if (!box) return
  if (canvas.width !== box.width || canvas.height !== box.height) {
    canvas.width = box.width
    canvas.height = box.height
  }
  canvas.style.width = box.width / box.dpr + 'px'
  canvas.style.height = box.height / box.dpr + 'px'
  const screen = canvas.getContext('2d')!
  screen.imageSmoothingEnabled = false
  screen.drawImage(target.canvas, box.x, box.y, box.visible, box.rows, 0, 0, canvas.width, canvas.height)
  if (glow >= 0 && glow < 1) sparkle(screen, canvas.width, canvas.height, Math.max(1, Math.round(box.width / box.visible)), glow)
}

// ------------------------------------------------------------------ success light
const glowLength = 1100
// Fixed spots (fractions of the banner) so the sparkle reads the same on every page.
const sparks = Array.from({ length: 16 }, (_, index) => ({
  x: .08 + ((index * 37) % 84) / 100,
  y: .12 + ((index * 53) % 70) / 100,
  phase: (index * 29 % 16) / 16 * .55,
  bright: index % 3 !== 0,
}))

/**
 * A solved quest: the banner warms up and fades back while pixel sparkles twinkle over it.
 * `progress` runs 0..1; drawn in whole blocks of the banner's own pixel scale.
 */
function sparkle(ctx: CanvasRenderingContext2D, width: number, height: number, scale: number, progress: number) {
  const warmth = Math.sin(Math.PI * progress)
  ctx.fillStyle = 'rgba(255, 214, 140, ' + (.2 * warmth).toFixed(3) + ')'
  ctx.fillRect(0, 0, width, height)
  const block = scale * 3
  for (const spark of sparks) {
    const local = (progress - spark.phase) / .45
    if (local <= 0 || local >= 1) continue
    const x = Math.round(spark.x * width / block) * block
    const y = Math.round((spark.y - local * .06) * height / block) * block
    const arm = local > .25 && local < .75 ? 2 : 1
    ctx.fillStyle = spark.bright ? '#fff4c8' : '#f2c76a'
    ctx.fillRect(x - block * arm, y, block * (arm * 2 + 1), block)
    ctx.fillRect(x, y - block * arm, block, block * (arm * 2 + 1))
  }
}

/** One still frame, for the copies of neighbouring pages shown during a page turn. */
export function drawPlate(page: Page, canvas: HTMLCanvasElement, sprites: Sprites) {
  // A plate still loading is shown as the procedural scene rather than an empty banner.
  const art = readyPlate(page) ?? null
  const target = world(page, art)
  const guide = guideOf(page, sprites)
  paint(target, page, art, guide, { frame: guide ? guide.sheet.animations.idle.frames[0] : 0, dx: 0, dy: 0 }, 'idle')
  blit(target, canvas, guide?.sheet)
}

export interface PlateHandle {
  stop(): void
  /** Result of a press of Dene: success lights the banner (and the guide celebrates), retry has the guide take a note. */
  react(kind: 'success' | 'retry'): void
  /** The reader changed the model: the guide points, or handles a tool on handled benches. */
  work(): void
}

// Benches the guide handles with a tool rather than points at.
const handled = new Set(['wheel', 'focus', 'alignment', 'gears', 'lever', 'straightedge', 'ruler', 'jig', 'fixture', 'layers', 'fit', 'wafer', 'generator'])

/** Live banner: idle by default, poses for work, failed and passed checks, re-crops on resize. */
export function connectPlate(page: Page, canvas: HTMLCanvasElement, sprites: Sprites): PlateHandle {
  const guide = guideOf(page, sprites)
  const sheet = guide?.sheet
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const workAction: GuideAction = handled.has(page.lab) ? 'tool' : 'point'
  let art = readyPlate(page)
  let target = world(page, art)
  let action: GuideAction = 'idle'
  let started = 0
  let until = 0
  let outcome: Outcome = 'idle'
  let raf = 0
  let timer = 0
  let stopped = false
  let onScreen = true
  let glowFrom = -1

  const pose = (now: number): Pose => {
    if (!sheet) return { frame: 0, dx: 0, dy: 0 }
    if (action === 'idle') return poseAt(sheet.animations.idle, 0)
    if (reduced.matches) return stillPose(sheet, action)
    const animation = sheet.animations[action]
    return poseAt(animation, Math.floor((now - started) * animation.fps / 1000))
  }
  const draw = (now: number) => {
    if (action !== 'idle' && now >= until) action = 'idle'
    // The procedural fallback keeps its small ambient loop (water, lamps) at about 12 fps.
    const tick = target.mode === 'drawn' && !reduced.matches ? Math.floor(now / 83) : undefined
    const glow = glowFrom >= 0 && !reduced.matches ? (now - glowFrom) / glowLength : -1
    if (glow >= 1) glowFrom = -1
    paint(target, page, art, guide, pose(now), outcome, tick)
    blit(target, canvas, sheet, glow)
  }
  const animating = () => !reduced.matches && (action !== 'idle' || glowFrom >= 0 || target.mode === 'drawn')
  const loop = (now: number) => {
    raf = 0
    if (stopped || !canvas.isConnected) return
    draw(now)
    schedule()
  }
  const schedule = () => {
    if (!raf && !stopped && onScreen && !document.hidden && animating()) raf = requestAnimationFrame(loop)
  }
  const play = (next: GuideAction, hold: number) => {
    if (stopped || !sheet) return
    action = next
    started = performance.now()
    const animation = sheet.animations[next]
    const length = animation.frames.length * 1000 / animation.fps
    until = started + (animation.loop === false ? length + hold : Math.max(length, hold))
    draw(started)
    schedule()
    // Reduced motion: a still pose, swapped back to idle once the moment has passed.
    window.clearTimeout(timer)
    timer = window.setTimeout(() => { if (!stopped) draw(performance.now()) }, until - started + 30)
  }

  if (art === undefined) {
    // Plain backdrop colour until the illustration arrives; it was pre-loaded with the page before.
    void loadPlate(page).then(result => {
      if (stopped) return
      art = result
      target = world(page, art)
      draw(performance.now())
      schedule()
    })
  }
  draw(performance.now())
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => blit(target, canvas, sheet)) : undefined
  observer?.observe(canvas.parentElement!)
  const visibility = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    onScreen = entries.some(entry => entry.isIntersecting)
    schedule()
  }) : undefined
  visibility?.observe(canvas)
  const onVisibility = () => schedule()
  document.addEventListener('visibilitychange', onVisibility)
  schedule()

  return {
    stop() {
      stopped = true
      if (raf) cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      observer?.disconnect()
      visibility?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    },
    react(kind) {
      outcome = kind
      if (kind === 'success' && !reduced.matches) glowFrom = performance.now()
      if (sheet) play(kind === 'success' ? 'celebrate' : 'note', kind === 'success' ? 600 : 1800)
      else {
        draw(performance.now())
        schedule()
      }
    },
    work() {
      if (!sheet) return
      // Keep a running gesture going rather than restarting it on every slider step.
      if (action === workAction) until = Math.max(until, performance.now() + 1800)
      else if (action !== 'celebrate' && action !== 'note') play(workAction, 2400)
    },
  }
}
