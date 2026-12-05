import './atlas-preview.css'
import { atlas, type GuideName, type SpriteAnimation } from './atlas'

const guideLabels: Record<GuideName, string> = { aion: 'Aion', omer: 'Baykuş Ömer' }
const animationLabels: Record<string, string> = {
  idle: 'Bekleme', talk: 'Konuşma', walk: 'Yürüme', celebrate: 'Kutlama', work: 'Çalışma',
}
const sheetScale = 2
const animationScale = 3
const headroom = 16

interface Player {
  canvas: HTMLCanvasElement
  name: GuideName
  animation: SpriteAnimation
  index: number
  carry: number
  label: HTMLElement
}

/**
 * Developer page for the guide atlas: every sheet with its cell grid, foot line
 * and pivot, every animation playing, an onion-skin view that overlays all
 * frames of an animation so drift is visible, and play, pause and step controls.
 */
export function mountAtlasPreview(root: HTMLElement, sprites: Record<GuideName, HTMLImageElement>) {
  root.classList.add('atlas-preview')
  root.innerHTML = '<header class="atlas-preview-bar"><h1>Atlas önizlemesi</h1>' +
    '<button type="button" class="atlas-play">Duraklat</button>' +
    '<button type="button" class="atlas-step">Bir kare ilerle</button>' +
    '<label><input type="checkbox" class="atlas-onion"> Soğan zarı görünümü</label>' +
    '<p class="atlas-legend"><span class="atlas-key atlas-key-foot"></span>Ayak çizgisi ' +
    '<span class="atlas-key atlas-key-pivot"></span>Yatay eksen ' +
    '<span class="atlas-key atlas-key-grid"></span>Hücre sınırı</p></header>'
  const play = root.querySelector<HTMLButtonElement>('.atlas-play')!
  const stepButton = root.querySelector<HTMLButtonElement>('.atlas-step')!
  const onion = root.querySelector<HTMLInputElement>('.atlas-onion')!
  const players: Player[] = []

  for (const name of Object.keys(atlas.sheets) as GuideName[]) {
    const sheet = atlas.sheets[name]
    const image = sprites[name]
    const section = document.createElement('section')
    section.className = 'atlas-sheet'
    const title = document.createElement('h2')
    title.textContent = `${guideLabels[name]}: ${sheet.frames} kare, ${sheet.colors} renk, ` +
      `${sheet.block} piksellik blok, sahnede ${sheet.scale} kat`
    section.append(title)

    const scroller = document.createElement('div')
    scroller.className = 'atlas-scroll'
    const canvas = document.createElement('canvas')
    const cell = atlas.cell * sheetScale
    canvas.width = sheet.frames * cell
    canvas.height = cell + 20
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#c8dcc8'
    ctx.fillRect(0, 0, canvas.width, cell)
    ctx.drawImage(image, 0, 0, sheet.frames * atlas.cell, atlas.cell, 0, 0, canvas.width, cell)
    for (let frame = 0; frame < sheet.frames; frame++) {
      const x = frame * cell
      ctx.fillStyle = '#5a5a5a'
      ctx.fillRect(x, 0, 1, cell)
      ctx.fillStyle = '#2f6fd6'
      for (let y = 0; y < cell; y += 4) ctx.fillRect(x + sheet.pivotX * sheetScale, y, 1, 2)
      ctx.fillStyle = '#1d2b24'
      ctx.font = '12px sans-serif'
      ctx.fillText(`${frame} ${sheet.frameNames[frame]}`, x + 4, cell + 14)
    }
    ctx.fillStyle = '#d6332a'
    ctx.fillRect(0, sheet.foot * sheetScale, canvas.width, 1)
    scroller.append(canvas)
    section.append(scroller)

    const list = document.createElement('div')
    list.className = 'atlas-animations'
    for (const [key, animation] of Object.entries(sheet.animations)) {
      if (!animation) continue
      const figure = document.createElement('figure')
      const view = document.createElement('canvas')
      view.width = atlas.cell * animationScale
      view.height = (atlas.cell + headroom) * animationScale
      const caption = document.createElement('figcaption')
      const label = document.createElement('span')
      caption.textContent = `${animationLabels[key] ?? key} · ${animation.fps} kare/sn · ` +
        `kareler ${animation.frames.join(', ')}${animation.loop === false ? ' · tek sefer' : ''} · `
      caption.append(label)
      figure.append(view, caption)
      list.append(figure)
      players.push({ canvas: view, name, animation, index: 0, carry: 0, label })
    }
    section.append(list)
    root.append(section)
  }

  const draw = (player: Player) => {
    const { canvas, name, animation } = player
    const sheet = atlas.sheets[name]
    const ctx = canvas.getContext('2d')!
    const s = animationScale
    ctx.imageSmoothingEnabled = false
    ctx.globalAlpha = 1
    ctx.fillStyle = '#c8dcc8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const paint = (index: number) => {
      const frame = animation.frames[index]
      const [dx, dy] = animation.offsets?.[index] ?? [0, 0]
      ctx.drawImage(sprites[name], frame * atlas.cell, 0, atlas.cell, atlas.cell,
        dx * s, (headroom + dy) * s, atlas.cell * s, atlas.cell * s)
    }
    const current = player.index % animation.frames.length
    if (onion.checked) {
      ctx.globalAlpha = .22
      animation.frames.forEach((_, index) => paint(index))
      ctx.globalAlpha = .9
    }
    paint(current)
    ctx.globalAlpha = 1
    ctx.fillStyle = '#d6332a'
    ctx.fillRect(0, (headroom + sheet.foot) * s, canvas.width, 1)
    ctx.fillStyle = '#2f6fd6'
    for (let y = 0; y < canvas.height; y += 6) ctx.fillRect(sheet.pivotX * s, y, 1, 3)
    player.label.textContent = `şu an ${current + 1}/${animation.frames.length} (hücre ${animation.frames[current]})`
  }

  let playing = true
  let last = 0
  let raf = 0
  const tick = (now: number) => {
    raf = 0
    if (!root.isConnected) return
    const dt = last ? Math.min(250, now - last) : 0
    last = now
    if (playing) {
      for (const player of players) {
        player.carry += dt
        const span = 1000 / player.animation.fps
        while (player.carry >= span) {
          player.carry -= span
          player.index++
        }
      }
    }
    players.forEach(draw)
    if (playing) raf = requestAnimationFrame(tick)
  }
  const resume = () => {
    if (!raf) {
      last = 0
      raf = requestAnimationFrame(tick)
    }
  }
  play.addEventListener('click', () => {
    playing = !playing
    play.textContent = playing ? 'Duraklat' : 'Oynat'
    if (playing) resume()
  })
  stepButton.addEventListener('click', () => {
    playing = false
    play.textContent = 'Oynat'
    for (const player of players) {
      player.index++
      player.carry = 0
    }
    players.forEach(draw)
  })
  onion.addEventListener('change', () => players.forEach(draw))
  players.forEach(draw)
  resume()
}
