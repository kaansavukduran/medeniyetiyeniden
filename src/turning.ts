/*
 * Page-curl wiring between the book and src/flip.ts. Builds static copies of the leaves the
 * engine shows while a sheet turns: the live leaf as it looks now (scroll position, selected tab
 * and canvases included) and real renders of the neighbouring entry, with a still scene, a first
 * bench frame and the manual on its default "Adımlar" tab.
 */
import { connectFlip, type Flip, type FlipDirection } from './flip'
import { campOf, entries, leafMarkup } from './book'
import { connectCamp } from './camp-board'
import { connectLab } from './workbench'
import { drawPlate, type Sprites } from './plate'
import { figureStage } from './figure3d'
import { edgeWidth, facePlan, neighbour, stackRatio, type FaceSource } from './spread'

export interface TurnerHost {
  spread: HTMLElement
  index: number
  double: () => boolean
  reducedMotion: () => boolean
  sprites: Sprites
  solved: (index: number) => boolean
  /** Entry a turn in this direction lands on. Defaults to the adjacent entry. */
  target: (direction: FlipDirection) => number
  /** Called once a turn completed; render the target entry without any extra animation. */
  land: (target: number) => void
}

const noop = () => undefined

function liveLeaf(spread: HTMLElement, kind: string) {
  return spread.querySelector<HTMLElement>('.leaf-' + kind)!
}

function stripIds(root: HTMLElement) {
  root.removeAttribute('id')
  root.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
  root.querySelectorAll('[for]').forEach(element => element.removeAttribute('for'))
}

/** Static copy of a leaf that is on screen now. Canvases are copied pixel for pixel. */
function copyLive(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement
  stripIds(copy)
  const sourceCanvases = source.querySelectorAll('canvas')
  copy.querySelectorAll('canvas').forEach((canvas, index) => {
    const from = sourceCanvases[index]
    if (!from.width || !from.height) return
    canvas.getContext('2d')?.drawImage(from, 0, 0)
  })
  // Keep the reader's place inside a scrolling leaf (and its tab panel) once the copy is in the overlay.
  for (const selector of ['.leaf-body', '.tab-stage']) {
    const box = source.querySelector<HTMLElement>(selector)
    const top = box && box.scrollHeight > box.clientHeight ? box.scrollTop : 0
    const inner = copy.querySelector<HTMLElement>(selector)
    if (top && inner) queueMicrotask(() => { inner.scrollTop = top })
  }
  return asFace(copy)
}

function asFace(leaf: HTMLElement) {
  leaf.classList.add('is-face')
  leaf.style.height = '100%'
  return leaf
}

function paper() {
  const leaf = document.createElement('div')
  leaf.className = 'leaf leaf-paper'
  return asFace(leaf)
}

/** Real render of another entry's leaf, laid out at page size inside a hidden stage. */
function render(spread: HTMLElement, index: number, kind: 'notes' | 'play' | 'single', host: TurnerHost, pageWidth: number) {
  const stage = document.createElement('div')
  stage.className = 'flip-stage'
  stage.style.width = pageWidth + 'px'
  if (kind !== 'single') stage.style.height = spread.clientHeight + 'px'
  stage.innerHTML = leafMarkup(index, kind)
  spread.append(stage)
  const leaf = stage.firstElementChild as HTMLElement
  const { page } = entries[index]
  const plate = leaf.querySelector<HTMLCanvasElement>('.plate-canvas')
  if (plate) drawPlate(page, plate, host.sprites)
  // A 3D figure shows its rest picture (preloaded with the neighbours); it never runs in a face.
  const figure = leaf.querySelector<HTMLElement>('.fig3d-stage')
  if (figure && !figure.firstElementChild) figure.innerHTML = figureStage(entries[index].key) ?? ''
  const bench = leaf.querySelector<HTMLElement>('.bench')
  const board = leaf.querySelector<HTMLElement>('.camp-board')
  const camp = campOf(page)
  const solved = host.solved(index)
  try {
    if (bench) connectLab(bench, page.lab as Parameters<typeof connectLab>[1], { solved, onSolved: noop, saveStock: noop })
    else if (board && camp) connectCamp(board, camp, { saved: undefined, stock: undefined, persist: noop, solved, onSolved: noop })
  } catch {
    // A face is decoration; a failed preview must never block the turn.
  }
  stripIds(leaf)
  stage.remove()
  return asFace(leaf)
}

export function connectTurner(host: TurnerHost): Flip {
  const { spread } = host
  const pageWidth = () => host.double() ? spread.clientWidth / 2 : spread.clientWidth
  const face = (source: FaceSource) => {
    if ('paper' in source) return paper()
    if (source.live) return copyLive(source.leaf === 'single' ? liveLeaf(spread, 'single') : liveLeaf(spread, source.leaf))
    return render(spread, source.entry, source.leaf, host, pageWidth())
  }
  const flip = connectFlip({
    spread,
    double: host.double,
    canTurn: direction => neighbour(host.index, direction, entries.length) >= 0,
    faces: direction => {
      const plan = facePlan(host.index, host.target(direction), host.double())
      return { front: face(plan.front), back: face(plan.back), under: face(plan.under) }
    },
    commit: direction => host.land(host.target(direction)),
    reducedMotion: host.reducedMotion,
  })
  flip.setStack(stackRatio(host.index, entries.length))
  const edge = () => spread.style.setProperty('--flip-edge', edgeWidth(pageWidth()) + 'px')
  edge()
  window.addEventListener('resize', edge)
  // The grab strips cover the outer margins; let the wheel still scroll the leaf beneath them.
  const wheel = (event: WheelEvent) => {
    const zone = (event.target as HTMLElement).closest('.flip-zone')
    if (!zone) return
    const body = spread.querySelector<HTMLElement>(host.double() ? (zone.classList.contains('flip-zone-next') ? '.leaf-play .leaf-body' : '.leaf-notes .leaf-body') : '.leaf-body')
    if (body && body.scrollHeight > body.clientHeight) body.scrollTop += event.deltaY
  }
  spread.addEventListener('wheel', wheel, { passive: true })
  return {
    ...flip,
    destroy() {
      window.removeEventListener('resize', edge)
      spread.removeEventListener('wheel', wheel)
      flip.destroy()
    },
  }
}
