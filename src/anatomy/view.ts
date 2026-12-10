import { Rig, frame, project, type Point } from './geometry.ts'
import { alignment, alignmentHeight, focus, opticsScreen, wheel } from './pilots.ts'
import { fieldScenes } from './field.ts'
import { mechanicalScenes } from './mechanical.ts'
import { scienceScenes } from './science.ts'
import { digitalScenes } from './digital.ts'
import { trackDrag } from '../drag.ts'
import type { LabName } from '../labs.ts'

export type SceneState = { branch: number; angle: number; memory: number }
export const anatomyScenes = { ...fieldScenes, ...mechanicalScenes, ...scienceScenes, ...digitalScenes, alignment, focus, wheel } satisfies
  Record<LabName, (rig: Rig, values: number[], state: SceneState) => void>

export function makeRig(name: LabName, values: number[], state: SceneState) {
  const rig = new Rig()
  const draw: (rig: Rig, values: number[], state: SceneState) => void = anatomyScenes[name]
  draw(rig, values, state)
  return rig
}

const highlight = (n: string) => n.replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]!)

export function anatomyFirst(name: LabName) { return name === 'alignment' || name === 'focus' || name === 'wheel' }

export function anatomySwitch(first = false, orbit = false) {
  return '<div class="atlas-views" role="group" aria-label="Görünüm">' +
    (orbit ? '<button type="button" data-atlas-view="orbit" aria-pressed="true">3B model</button>' : '') +
    '<button type="button" data-atlas-view="scene" aria-pressed="' + (!first && !orbit) +
    '">Saha sahnesi</button><button type="button" data-atlas-view="anatomy" aria-pressed="' + first + '">Teknik levha</button></div>'
}

const grips = {
  alignment: { text: 'İkinci yatağı ayarla. Yukarı ve aşağı okları da kullanabilirsin.', point: (v: number): Point => [70,13,alignmentHeight(v)-9], step: [0,-2.59] },
  focus: { text: 'Ekranı ray boyunca taşı. Sol ve sağ okları da kullanabilirsin.', point: (v: number): Point => [opticsScreen(v),17,54], step: [2.4255,1.155] },
} as const

type Grip = typeof grips[keyof typeof grips]

export function anatomyMarkup(title: string, first = false, name?: LabName, controls = '') {
  const grip = name === 'alignment' || name === 'focus' ? grips[name] : undefined
  return '<figure class="anatomy-plate"' + (first ? '' : ' hidden') + '><div class="anatomy-drawing">' +
    '<svg class="anatomy-svg" viewBox="0 ' + frame.top + ' ' + frame.width + ' ' + frame.height + '" role="img" aria-label="' + highlight(title) + ' · İzometrik düzenek"><g class="iso-model"></g></svg>' +
    (grip ? '<button type="button" class="iso-grip drag-handle" aria-label="' + grip.text + '"><span aria-hidden="true"></span></button>' : '') +
    '</div><figcaption>' + (grip ? (name === 'alignment' ? 'İkinci yatağı taşı ve göstergenin sıfırına bak.' : 'Ekranı ray boyunca sürükle ve görüntünün nerede birleştiğini gör.') :
      name === 'observation' ? 'Bir dal seç ve su izinin konumuna bak.' : name === 'wheel' ? 'Kaplini ayır ve çıkışın durduğunu izle.' :
        controls ? 'Krokideki parçaları ve yerleri buradan da seçebilirsin.' :
        'Aşağıdaki kontrollerle düzeneği değiştir ve sonucu izle.') + '</figcaption>' + (name ? '<div class="iso-feedback"></div>' : '') + controls + '</figure>'
}

export function connectAnatomy(root: HTMLElement, legacy: HTMLElement, onChange: () => void) {
  const figure = root.querySelector<HTMLElement>('.anatomy-plate')!
  const model = figure.querySelector<SVGGElement>('.iso-model')!
  const svg = figure.querySelector<SVGSVGElement>('svg')!
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-atlas-view]')]
  const orbit = root.querySelector<HTMLElement>('.alignment-orbit')
  let previous = ''
  let rotors: NodeListOf<SVGGElement> | undefined
  function select(view: 'scene' | 'anatomy' | 'orbit') {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.atlasView === view)))
    figure.hidden = view !== 'anatomy'
    legacy.hidden = view !== 'scene'
    if (orbit) orbit.hidden = view !== 'orbit'
    onChange()
  }
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.atlasView as Parameters<typeof select>[0]))
  return {
    get visible() { return !figure.hidden },
    select,
    figure,
    svg,
    draw(signature: string, draw: () => Rig) {
      if (figure.hidden || signature === previous) return
      previous = signature
      const rig = draw()
      model.innerHTML = rig.render()
      model.dataset.parts = String(rig.partCount)
      rotors = model.querySelectorAll<SVGGElement>('[data-iso-rotor]')
    },
    turn(angle: number, shaftAngle: number) {
      if (figure.hidden) return
      rotors?.forEach(rotor => {
        const bearing = (rotor.dataset.isoRotor === 'wheel' ? angle : shaftAngle) * 180 / Math.PI
        rotor.setAttribute('transform', 'rotate(' + bearing.toFixed(2) + ')')
      })
    },
  }
}

export function connectGrip(figure: HTMLElement, name: LabName, input: HTMLInputElement) {
  if (name !== 'alignment' && name !== 'focus') return
  const config: Grip = grips[name]
  const control = figure.querySelector<HTMLButtonElement>('.iso-grip')!
  const svg = figure.querySelector('svg')!
  const [dx,dy] = config.step
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function set(value: number) {
    if (input.disabled) return
    const step = Number(input.step) || 1
    const min = Number(input.min), max = Number(input.max)
    const next = String(Math.min(max, Math.max(min, min + Math.round((value-min)/step)*step)))
    if (input.value === next) return
    input.value = next
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  trackDrag(control, down => {
    const start = input.valueAsNumber
    const pixels = svg.getBoundingClientRect().width / frame.width
    let current = start
    let target = start
    let request = 0
    let last = performance.now()
    function follow(now: number) {
      request = 0
      if (!control.isConnected) return
      const dt = Math.min(32, Math.max(0, now-last))
      last = now
      current += (target-current) * (1-Math.exp(-dt/72))
      if (Math.abs(target-current) < .12 || reduced.matches) current = target
      set(current)
      if (current !== target) request = requestAnimationFrame(follow)
    }
    return (event, done, cancelled) => {
      if (pixels > 0) target = start + ((event.clientX-down.clientX)*dx + (event.clientY-down.clientY)*dy) / (pixels*(dx*dx+dy*dy))
      if (done || reduced.matches) {
        cancelAnimationFrame(request)
        request = 0
        set(cancelled ? start : target)
      } else if (!request) {
        last = performance.now()
        request = requestAnimationFrame(follow)
      }
      if (done && !cancelled) {
        if (input.valueAsNumber !== start) input.dispatchEvent(new Event('change', { bubbles: true }))
        control.focus({ preventScroll: true })
      }
    }
  })
  control.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp','Home','End'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'Home') set(Number(input.min))
    else if (event.key === 'End') set(Number(input.max))
    else set(input.valueAsNumber + (event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 1 : -1) * Number(input.step || 1))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  return () => {
    const value = input.valueAsNumber
    const [x,y] = project(config.point(value))
    control.disabled = input.disabled
    control.style.left = 100 * x / frame.width + '%'
    control.style.top = 100 * (y - frame.top) / frame.height + '%'
    control.setAttribute('aria-label', config.text + ' ' + value.toLocaleString('tr-TR') + (name === 'alignment' ? ' mm.' : ' cm.'))
  }
}
