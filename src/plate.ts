/*
 * The scene banner ("plate") at the top of every right leaf: an integer-scaled crop of the
 * 720 x 440 pixel scene, animated with animateScene on the live page and drawn once for the
 * static copies the page curl shows.
 */
import type { Page } from './content'
import type { GuideName } from './atlas'
import { animateScene, drawScene, sceneHeight, sceneWidth, type SceneAnimation } from './scene'
import { sceneCrop } from './spread'

export type Sprites = Record<GuideName, HTMLImageElement>

// Horizontal centre that keeps the guide and the page's subject in view on narrow screens.
const centers: Partial<Record<Page['theme'], number>> = { river: 346, shelter: 442, fire: 436, supplies: 408, field: 388, watermill: 388 }
// Scene rows from the top of the tallest guide's head to its ground shadow.
const keep: [number, number] = [178, 414]

function geometry(page: Page, canvas: HTMLCanvasElement) {
  const viewport = canvas.parentElement!
  const dpr = window.devicePixelRatio || 1
  const maxHeight = parseFloat(getComputedStyle(viewport).maxHeight)
  const pixelsWide = Math.floor(viewport.clientWidth * dpr)
  const pixelsHigh = Math.floor((Number.isFinite(maxHeight) && maxHeight > 0 ? maxHeight : 1e4) * dpr)
  if (!pixelsWide) return null
  return { dpr, ...sceneCrop({ pixelsWide, pixelsHigh, sceneWidth, sceneHeight, center: centers[page.theme] ?? 380, minimumView: 480, keep }) }
}

function fit(page: Page, canvas: HTMLCanvasElement) {
  const box = geometry(page, canvas)
  if (!box) return null
  if (canvas.width !== box.width || canvas.height !== box.height) {
    canvas.width = box.width
    canvas.height = box.height
  }
  canvas.style.width = box.width / box.dpr + 'px'
  canvas.style.height = box.height / box.dpr + 'px'
  return box
}

function blit(world: HTMLCanvasElement, canvas: HTMLCanvasElement, box: ReturnType<typeof geometry>) {
  if (!box) return
  const screen = canvas.getContext('2d')!
  screen.imageSmoothingEnabled = false
  screen.drawImage(world, box.x, box.y, box.visible, box.rows, 0, 0, canvas.width, canvas.height)
}

function worldCanvas() {
  const world = document.createElement('canvas')
  world.width = sceneWidth
  world.height = sceneHeight
  return world
}

/** One still frame, for the copies of neighbouring pages shown during a page turn. */
export function drawPlate(page: Page, canvas: HTMLCanvasElement, sprites: Sprites) {
  const world = worldCanvas()
  drawScene(world, page, sprites[page.guide ?? 'aion'], 'idle')
  blit(world, canvas, fit(page, canvas))
}

/** Live banner: ambient loop, reactions to quest results, re-crops when the leaf resizes. */
export function connectPlate(page: Page, canvas: HTMLCanvasElement, sprites: Sprites): SceneAnimation {
  const world = worldCanvas()
  let box = fit(page, canvas)
  const animation = animateScene(world, page, sprites, {
    onFrame: () => blit(world, canvas, box),
    visibilityTarget: canvas,
  })
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    box = fit(page, canvas)
    blit(world, canvas, box)
  }) : undefined
  observer?.observe(canvas.parentElement!)
  return {
    stop() {
      observer?.disconnect()
      animation.stop()
    },
    react: kind => animation.react(kind),
  }
}
