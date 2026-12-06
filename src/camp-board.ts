import './quest.css'
import { campExamples, campMaps, campPhase, campQuestMet, campQuests, campRoles, campVerdict, checkCamp, roleKeys, siteKeys, type CampDraft, type CampMapId, type CampRole, type CampSite } from './camp'
import { trackDrag } from './drag'
import { polygon, rectangle, sceneHeight, sceneWidth } from './scene'
import { format } from './labs'
import { celebrate } from './workbench'
import { anatomyMarkup, anatomySwitch, connectAnatomy } from './anatomy/view'
import { campScene } from './anatomy/field'
import { Rig } from './anatomy/geometry'

export interface CampOptions {
  saved: CampDraft | undefined
  stock: number | undefined
  persist: (draft: CampDraft) => void
  /** The page's quest was completed earlier. */
  solved: boolean
  /** Called once when the player completes the quest. */
  onSolved: () => void
  /** Called when a plan is tested: true when the quest is met, false when the rain test finds a problem. */
  onChecked?: (ok: boolean) => void
  /** Called when the reader moves a piece, so the scene banner can react. */
  onWork?: () => void
}

const points: Record<CampSite, [number, number]> = { A: [60, 76], B: [180, 76], C: [300, 76], D: [60, 166], E: [180, 166], F: [300, 166] }
const placements = campExamples

export function campMarkup(id: CampMapId) {
  const map = campMaps[id]
  const anatomyControls = '<div class="iso-actions" role="group" aria-label="Taşınacak parça">' +
    roleKeys.map(role => '<button type="button" data-iso-piece="' + role + '" aria-pressed="false">' + campRoles[role] + '</button>').join('') +
    '</div><div class="iso-actions iso-camp-sites" role="group" aria-label="Kamp alanları">' + siteKeys.map(site => '<button type="button" data-iso-site="' +
    site + '" aria-pressed="false">' + site + ' · ' + map.sites[site].label + '</button>').join('') + '</div>'
  return '<fieldset class="camp-board quest-open"><legend>' + map.title + '</legend>' +
    '<div class="quest-head"><p class="quest-task"><span class="quest-badge">Görev</span> <span class="quest-text">' + campQuests[id].task + '</span></p>' +
    '<p class="quest-free" hidden>Serbest dene. Krokiyi dilediğin gibi değiştir.</p></div>' +
    '<p class="camp-help" id="camp-help">Krokide nesneleri taşı veya bir nesneyle yeni yerini sırayla seç. Nokta adları arazi ipuçlarını açar.</p>' +
    anatomySwitch() + '<div class="camp-map" role="group" aria-label="' + map.title + '" aria-describedby="camp-help">' +
    '<canvas class="camp-land" width="' + sceneWidth + '" height="' + sceneHeight + '" aria-hidden="true"></canvas>' +
    siteKeys.map(site => '<button class="camp-site" type="button" data-site="' + site + '"><span>' +
      site + ' · ' + map.sites[site].label + '</span></button>').join('') +
    roleKeys.map(role => '<button class="camp-piece drag-handle" data-piece="' + role + '" type="button" aria-pressed="false" aria-label="' + campRoles[role] +
      '"><canvas width="128" height="128" aria-hidden="true"></canvas></button>').join('') +
    '</div>' + anatomyMarkup(map.title, false, undefined, anatomyControls) + '<p class="camp-inspect" role="status"></p><p class="quest-status" role="status"></p><div class="form-actions">' +
    '<button class="primary camp-rain" type="button" aria-pressed="false">Yağmurla dene</button>' +
    (id === 'transfer' ? '<button class="primary camp-handoff-send" type="button" hidden>Nöbete devret</button>' : '') +
    '<button class="secondary quest-retry" type="button" hidden>Görevi yeniden dene</button>' +
    '<button class="secondary camp-reset" type="button">Örneğe dön</button></div>' +
    (id === 'transfer' ? '<section class="camp-handoff" aria-labelledby="camp-handoff-title"><h3 id="camp-handoff-title">Gece nöbetine bırakılan not</h3><ul></ul></section>' : '') +
    '</fieldset>'
}

function paintPiece(canvas: HTMLCanvasElement, role: CampRole) {
  const ctx = canvas.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, path: [number, number][]) => polygon(ctx, color, path)
  shape('#26382e55', [[8,48],[42,46],[59,52],[47,59],[14,57]])
  if (role === 'shelter') {
    shape('#3b473b', [[5,48],[28,8],[44,14],[59,47],[38,54]])
    shape('#d9bb76', [[8,47],[28,11],[40,49]])
    shape('#a18352', [[28,11],[44,17],[56,46],[40,49]])
    shape('#514737', [[20,48],[28,28],[35,48]])
    shape('#f0d798', [[10,46],[28,12],[28,16],[13,46]])
    rect('#b0935f', 42, 42, 7, 1)
  } else if (role === 'exit') {
    rect('#59442f', 28, 12, 6, 44)
    rect('#a78451', 29, 17, 2, 36)
    shape('#395647', [[10,15],[43,15],[55,24],[43,34],[10,34]])
    shape('#e5d39a', [[12,17],[42,17],[51,24],[42,31],[12,31]])
    shape('#3f6251', [[21,23],[36,23],[36,19],[44,25],[36,30],[36,27],[21,27]])
  } else {
    const water = role === 'water'
    shape('#364d43', [[14,18],[20,13],[44,13],[50,21],[46,52],[42,56],[17,54]])
    shape(water ? '#5a9994' : '#aa834f', [[16,23],[47,23],[44,51],[18,52]])
    shape(water ? '#8db8a6' : '#d2a96c', [[17,23],[32,23],[31,51],[19,50]])
    rect(water ? '#32726d' : '#70553e', 16, 36, 31, 5)
    rect('#e3d6a2', 21, 36, 10, 2)
    rect(water ? '#b0d1bb' : '#c7a36d', 13, 18, 38, 6)
    rect(water ? '#35645e' : '#725b41', 21, 14, 23, 4)
  }
}

function paintMap(canvas: HTMLCanvasElement, id: CampMapId, wet: boolean, wave = 0) {
  const ctx = canvas.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, path: [number, number][]) => polygon(ctx, color, path)
  ctx.save()
  if (id === 'transfer') {
    ctx.translate(sceneWidth, 0)
    ctx.scale(-1, 1)
  }
  rect(wet ? '#465f4d' : '#798d60', 0, 0, 360, 220)
  shape(wet ? '#879272' : '#b1b889', [[111, 0], [360, 0], [360, 220], [230, 220],
    [237, 159], [203, 125], [180, 109], [161, 62], [96, 25]])
  shape(wet ? '#6e7d5d' : '#95a771', [[126, 15], [214, 6], [300, 12], [360, 2], [360, 32], [285, 50], [210, 28], [153, 45]])
  shape(wet ? '#69775c' : '#93a277', [[238, 193], [275, 181], [360, 194], [360, 220], [240, 220]])
  for (const [x, y, size] of [[115, 13, 18], [152, 43, 19], [203, 15, 20], [245, 81, 25], [287, 21, 23], [323, 56, 34],
    [287, 120, 24], [344, 136, 19], [302, 204, 16], [228, 209, 22], [107, 170, 14], [72, 210, 17]]) {
    shape('#283e3659', [[x - size, y], [x, y - 4], [x + size, y + 1], [x + size * .7, y + 9], [x - size * .5, y + 8]])
    shape(wet ? '#7d897b' : '#aeaa88', [[x - size, y], [x - size * .66, y - 7], [x + size * .3, y - 8], [x + size, y - 2], [x + size * .7, y + 5], [x - size * .5, y + 4]])
    shape(wet ? '#6a7667' : '#818965', [[x - size, y], [x, y + 2], [x + size, y - 2], [x + size * .7, y + 5], [x - size * .5, y + 4]])
  }
  shape('#a79a69', [[130, 41], [170, 39], [214, 57], [240, 122], [271, 144], [318, 153], [360, 144],
    [360, 155], [320, 165], [267, 155], [231, 131], [206, 65], [168, 48], [126, 51]])
  if (id === 'transfer') {
    shape('#b6a975', [[342, 60], [302, 57], [270, 81], [239, 141], [238, 157], [257, 155],
      [266, 126], [281, 91], [308, 67], [343, 70]])
    shape('#8f9278', [[150, 36], [174, 27], [210, 41], [221, 75], [188, 88], [159, 78]])
  }
  shape(wet ? '#497e82' : '#a49d72', [[0, 28], [55, 33], [101, 55], [108, 82], [147, 111], [189, 128],
    [220, 169], [215, 220], [146, 220], [157, 173], [139, 148], [84, 122], [55, 93], [39, 81], [0, 78]])
  shape(wet ? '#619fa0' : '#587d7d', [[0, 48], [38, 50], [77, 66], [92, 92], [134, 125], [174, 142],
    [195, 168], [193, 220], [168, 220], [174, 172], [157, 151], [113, 130], [75, 101], [63, 79], [34, 65], [0, 64]])
  // The wider painted flood covers the same cells the activity evaluates; the shoreline
  // strokes stay aligned with those flood zones as the surface moves.
  for (const [x, y] of [[36, 56], [62, 68], [82, 86], [105, 114], [148, 137], [171, 155], [181, 178], [181, 195], [178, 210]]) {
    for (let i = 0; i < 5; i++) {
      const dx = wave % 5 - i * 3
      rect(i % 3 ? '#9cbbae' : '#cbddc1', x + dx, y + i * 2, 3 + i * 2, i % 2 ? .5 : 1)
    }
  }
  for (const [x, y, size] of [[15, 19, 21], [35, 23, 16], [12, 112, 22], [35, 125, 18], [20, 205, 26], [94, 214, 21],
    [112, 197, 14], [124, 20, 19], [234, 29, 22], [271, 22, 20], [321, 28, 18], [347, 101, 25], [324, 201, 23]]) {
    shape('#283e3666', [[x - size * .4, y], [x + 1, y - 4], [x + size * .65, y + 2], [x + size * .5, y + 4], [x - 4, y + 3]])
    rect('#594c39', x - 1.5, y - 7, 3, 8)
    for (const [tier, tone, bright] of [[0, '#27483c', '#496d53'], [.28, '#315743', '#59805d'], [.54, '#43684d', '#779166']] as const) {
      const dy = y - size * tier
      const width = size * (1 - tier) * .5
      shape(tone, [[x, y - size], [x + width, dy], [x + 1, dy - 2], [x - width, dy + 1]])
      shape(bright, [[x, y - size + 2], [x - 1, dy - 2], [x - width * .64, dy - .5]])
    }
  }
  for (let i = 0; i < 300; i++) {
    const x = (i * 79 + 31) % 358
    const y = (i * 61 + 17) % 218
    if ((y > 42 && y < 81 && x < 99) || (x > 135 && x < 216 && y > 130)) continue
    rect(i % 3 ? '#364d3339' : '#e6cf8c59', x, y, 1 + i % 5, .5)
  }
  if (wet) {
    for (let i = 0; i < 55; i++) {
      const x = (i * 47 + wave) % 360
      const y = (i * 31 + wave * 2) % 218
      rect('#aecdc68a', x, y, .5, 2)
    }
  }
  ctx.restore()
  // The team's pennant at the foot of the map, drawn in the map's own pixel blocks.
  const x = id === 'practice' ? 112 : 245
  shape('#253c3247', [[x - 7, 204], [x + 9, 202.5], [x + 12, 204.5], [x - 4, 206]])
  rect('#3b2e22', x, 179, 1.5, 25)
  rect('#a78451', x + .5, 181, .5, 21)
  shape('#8f4331', [[x + 1.5, 180.5], [x + 15, 184.5], [x + 1.5, 188.5]])
  shape('#c8694a', [[x + 1.5, 180.5], [x + 10, 183], [x + 1.5, 185]])
  rect('#e3d6a2', x - 1, 178, 3.5, 1.5)
}

export function connectCamp(root: HTMLElement, id: CampMapId, options: CampOptions) {
  const { saved, stock, persist } = options
  const map = campMaps[id]
  const quest = campQuests[id]
  let solved = options.solved
  // A new player starts from the quest plan. Saved drafts and solved pages keep their own plan.
  const base = saved || solved ? placements[id] : quest.start
  const draft: CampDraft = { ...saved, rain: saved?.rain ?? false, placements: { ...base, ...saved?.placements } }
  if (!solved && campQuestMet(id, draft)) {
    // Drafts from earlier versions that already pass count as done.
    solved = true
    options.onSolved()
  }
  let questMode = !solved
  let solvedAt = 0
  let stopCelebration: (() => void) | undefined
  const status = root.querySelector<HTMLElement>('.quest-status')!
  const badge = root.querySelector<HTMLElement>('.quest-badge')!
  const freeNote = root.querySelector<HTMLElement>('.quest-free')!
  const retry = root.querySelector<HTMLButtonElement>('.quest-retry')!
  const send = root.querySelector<HTMLButtonElement>('.camp-handoff-send')
  const board = root.querySelector<HTMLElement>('.camp-map')!
  const canvas = root.querySelector<HTMLCanvasElement>('.camp-land')!
  const inspect = root.querySelector<HTMLElement>('.camp-inspect')!
  const rain = root.querySelector<HTMLButtonElement>('.camp-rain')!
  const note = root.querySelector<HTMLUListElement>('.camp-handoff ul')
  const pieces = [...root.querySelectorAll<HTMLButtonElement>('[data-piece]')]
  const sites = [...root.querySelectorAll<HTMLButtonElement>('[data-site]')]
  let tool: CampRole | undefined
  let siteOfInterest = draft.placements.shelter!
  let animation = 0
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const isoPieces = [...root.querySelectorAll<HTMLButtonElement>('[data-iso-piece]')]
  const isoSites = [...root.querySelectorAll<HTMLButtonElement>('[data-iso-site]')]
  const anatomy = connectAnatomy(root, board, () => {
    if (anatomy.visible) cancelAnimationFrame(animation)
    else paintMap(canvas, id, draft.rain)
    update()
  })
  isoPieces.forEach((button, index) => button.addEventListener('click', () => pieces[index].click()))
  isoSites.forEach((button, index) => button.addEventListener('click', () => sites[index].click()))

  function update() {
    for (const button of pieces) {
      const role = button.dataset.piece as CampRole
      const site = draft.placements[role]!
      const [x,y] = points[site]
      const offset = roleKeys.filter(key => draft.placements[key] === site).indexOf(role)
      button.style.left = (x + offset * 12) / 3.6 + '%'
      button.style.top = (y - 43 - offset * 6) / 2.2 + '%'
      button.setAttribute('aria-pressed', String(tool === role))
      button.setAttribute('aria-label', campRoles[role] + ' · ' + map.sites[site].label + '. Taşımak için seç.')
    }
    const issue = draft.rain ? checkCamp(id, draft) : null
    const issueSite = issue && draft.placements[issue.role]
    for (const button of sites) {
      const site = button.dataset.site as CampSite
      const flooded = draft.rain && map.sites[site].flooded
      button.toggleAttribute('data-flooded', !!flooded)
      button.toggleAttribute('data-issue', issueSite === site)
      button.setAttribute('aria-label', map.sites[site].label + (flooded ? ' · Su altında' : ''))
    }
    const details = map.sites[siteOfInterest]
    isoPieces.forEach((button, index) => {
      const legacy = pieces[index]
      button.setAttribute('aria-pressed', String(tool === roleKeys[index]))
      button.setAttribute('aria-label', legacy.getAttribute('aria-label')!)
      button.disabled = legacy.disabled
    })
    isoSites.forEach((button, index) => {
      const legacy = sites[index]
      button.setAttribute('aria-pressed', String(siteKeys[index] === siteOfInterest))
      button.setAttribute('aria-label', legacy.getAttribute('aria-label')!)
      button.disabled = legacy.disabled
    })
    anatomy.draw(JSON.stringify([draft.rain, draft.placements, siteOfInterest]), () => {
      const rig = new Rig()
      campScene(rig, id, draft, siteOfInterest)
      return rig
    })
    inspect.textContent = details.label + '. ' + details.clue +
      (tool ? ' Yeni yerini seç · ' + campRoles[tool] + '.' : '') +
      (draft.rain ? ' Krokide mavi işaretli yerler su altında.' : '')
    rain.setAttribute('aria-pressed', String(draft.rain))
    rain.textContent = draft.rain ? 'Yağmuru kapat' : questMode ? 'Yağmurla dene' : 'Yağmuru göster'
    root.classList.toggle('quest-open', questMode)
    root.classList.toggle('quest-done', !questMode)
    badge.textContent = questMode ? 'Görev' : 'Görev tamam'
    freeNote.hidden = questMode
    retry.hidden = questMode
    if (send) send.hidden = campPhase(id, draft) !== 'review'
    if (status.dataset.tone !== 'praise') {
      const verdict = campVerdict(id, draft)
      status.textContent = verdict.message
      status.dataset.tone = verdict.tone
    }
    if (note) {
      const items = roleKeys.map(role => campRoles[role] + ' · ' + map.sites[draft.placements[role]!].label)
      items.push((stock === undefined ? 'Örnek su stoku · 13 L' : 'Su defterindeki stok · ' + format(stock) + ' L') +
        '. Yağmur dinince çıkışı ve kapları yeniden kontrol et.')
      note.textContent = ''
      note.append(...items.map(item => {
        const li = document.createElement('li')
        li.textContent = item
        return li
      }))
    }
  }

  function succeed() {
    const hadFocus = document.activeElement
    questMode = false
    solvedAt = performance.now()
    status.textContent = quest.praise
    status.dataset.tone = 'praise'
    update()
    stopCelebration?.()
    if (!anatomy.visible) stopCelebration = celebrate(canvas, () => paintMap(canvas, id, draft.rain))
    if (hadFocus && (hadFocus as HTMLElement).hidden) retry.focus({ preventScroll: true })
    if (!solved) {
      solved = true
      options.onSolved()
    }
    options.onChecked?.(true)
  }

  function evaluate() {
    if (status.dataset.tone === 'praise') status.dataset.tone = ''
    if (questMode && campQuestMet(id, draft)) succeed()
    else update()
  }

  function place(role: CampRole, site: CampSite) {
    siteOfInterest = site
    draft.placements[role] = site
    tool = undefined
    delete draft.handedOff
    delete draft.reviewed
    delete draft.handoffStock
    persist(draft)
    options.onWork?.()
    evaluate()
  }

  for (const button of sites) {
    const site = button.dataset.site as CampSite
    const [x,y] = points[site]
    button.style.left = x / 3.6 + '%'
    button.style.top = y / 2.2 + '%'
    button.addEventListener('click', () => {
      if (tool) place(tool, site)
      else {
        siteOfInterest = site
        update()
      }
    })
  }
  for (const button of pieces) {
    const role = button.dataset.piece as CampRole
    paintPiece(button.querySelector('canvas')!, role)
    button.addEventListener('click', () => {
      tool = tool === role ? undefined : role
      siteOfInterest = draft.placements[role]!
      update()
    })
    trackDrag(button, down => {
      const box = board.getBoundingClientRect()
      const rect = button.getBoundingClientRect()
      const x = rect.x + rect.width / 2 - box.x
      const y = rect.y + rect.height / 2 - box.y
      button.classList.add('dragging')
      return (event, ended, cancelled) => {
        if (!ended) {
          button.style.left = 100 * Math.max(0, Math.min(box.width, x + event.clientX - down.clientX)) / box.width + '%'
          button.style.top = 100 * Math.max(0, Math.min(box.height, y + event.clientY - down.clientY)) / box.height + '%'
          return
        }
        button.classList.remove('dragging')
        if (cancelled || event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
          update()
          return
        }
        let nearest = siteKeys[0]
        let distance = Infinity
        for (const site of siteKeys) {
          const [sx,sy] = points[site]
          const delta = Math.hypot((event.clientX - box.left) / box.width * 360 - sx,
            (event.clientY - box.top) / box.height * 220 - sy)
          if (delta < distance) {
            nearest = site
            distance = delta
          }
        }
        place(role, nearest)
      }
    })
  }
  rain.addEventListener('click', () => {
    cancelAnimationFrame(animation)
    stopCelebration?.()
    draft.rain = !draft.rain
    persist(draft)
    evaluate()
    if (draft.rain && questMode && checkCamp(id, draft)) options.onChecked?.(false)
    paintMap(canvas, id, draft.rain)
    if (!draft.rain || motion.matches || anatomy.visible) return
    const start = performance.now()
    const animate = (now: number) => {
      if (!canvas.isConnected || motion.matches) return
      const elapsed = now - start
      paintMap(canvas, id, true, Math.floor(elapsed / 36))
      if (elapsed < 540) animation = requestAnimationFrame(animate)
    }
    animation = requestAnimationFrame(animate)
  })
  send?.addEventListener('click', () => {
    if (campPhase(id, draft) !== 'review') return
    draft.handedOff = true
    draft.handoffStock = stock ?? null
    persist(draft)
    evaluate()
    if (!questMode && document.activeElement === document.body) retry.focus({ preventScroll: true })
  })
  retry.addEventListener('click', () => {
    if (performance.now() - solvedAt < 700) return
    cancelAnimationFrame(animation)
    stopCelebration?.()
    questMode = true
    draft.placements = { ...quest.start }
    draft.rain = false
    tool = undefined
    siteOfInterest = draft.placements.shelter!
    delete draft.handedOff
    delete draft.reviewed
    delete draft.handoffStock
    status.dataset.tone = ''
    persist(draft)
    update()
    paintMap(canvas, id, false)
    rain.focus({ preventScroll: true })
  })
  root.querySelector('.camp-reset')?.addEventListener('click', () => {
    cancelAnimationFrame(animation)
    stopCelebration?.()
    if (status.dataset.tone === 'praise') status.dataset.tone = ''
    draft.placements = { ...placements[id] }
    draft.rain = false
    tool = undefined
    siteOfInterest = draft.placements.shelter!
    delete draft.handedOff
    delete draft.reviewed
    delete draft.handoffStock
    persist(draft)
    update()
    paintMap(canvas, id, false)
  })
  update()
  if (solved && questMode === false && !status.textContent) {
    status.textContent = 'Bu görevi tamamladın.'
  }
  paintMap(canvas, id, draft.rain)
}
