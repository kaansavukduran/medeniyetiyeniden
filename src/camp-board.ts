import { campMaps, campPhase, campRoles, checkCamp, roleKeys, siteKeys, type CampDraft, type CampMapId, type CampRole, type CampSite } from './camp'
import { polygon, rectangle, sceneHeight, sceneWidth } from './scene'

const points = { A: [60, 63], B: [180, 63], C: [300, 63], D: [60, 156], E: [180, 156], F: [300, 156] }
const marks: Record<CampRole, string> = { shelter: 'Kamp', water: 'Su', waste: 'Atık', exit: 'Çıkış' }
const placementLabels: Record<CampRole, string> = {
  shelter: 'Barınağı yerleştir', water: 'İçme suyunu yerleştir', waste: 'Atık noktasını yerleştir', exit: 'Çıkışı işaretle',
}

export function campMarkup(prompt: string, id: CampMapId, feedback: string) {
  const map = campMaps[id]
  return '<form id="camp-form"><fieldset><legend id="tatbikat" tabindex="-1">' + prompt + '</legend>' +
    '<div class="camp-planner"><p class="camp-help" id="camp-help">Krokide bir nokta seçip arazi ipucunu oku. Uygunsa işareti yerleştir.</p>' +
    '<div class="camp-tools" role="group" aria-label="Yerleştirme işaretleri">' +
    roleKeys.map(role => '<button class="secondary camp-tool" type="button" data-tool="' + role + '" aria-pressed="false">' +
      '<span>' + campRoles[role] + '</span><small></small></button>').join('') +
    '</div><div class="camp-map" role="group" aria-label="' + map.title + '" aria-describedby="camp-help">' +
    '<canvas width="' + sceneWidth + '" height="' + sceneHeight + '" aria-hidden="true"></canvas>' +
    siteKeys.map(site => '<button class="camp-site" type="button" data-site="' + site + '" aria-pressed="false"><span>' +
      site + ' · ' + map.sites[site].label + '</span><small aria-hidden="true"></small></button>').join('') +
    '</div><p class="camp-inspect" role="status">Bir nokta seçerek araziyi incele.</p>' +
    '<button class="secondary camp-place" type="button" disabled>İşareti yerleştir</button></div>' +
    '<section class="camp-handoff" aria-labelledby="handoff-title" hidden></section>' + feedback +
    '<div class="form-actions"><button class="primary" type="submit">Yağmuru başlat</button>' +
    '<button class="secondary camp-edit" type="button" hidden>Planı düzenle</button></div></fieldset></form>'
}

function paintMap(canvas: HTMLCanvasElement, id: CampMapId, guide: HTMLImageElement, wet: boolean, wave = 0, pose = 0) {
  const ctx = canvas.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, path: [number, number][]) => polygon(ctx, color, path)
  ctx.save()
  if (id === 'transfer') {
    ctx.translate(sceneWidth, 0)
    ctx.scale(-1, 1)
  }
  rect(wet ? '#566f55' : '#7d9864', 0, 0, 360, 220)
  shape(wet ? '#879272' : '#b1b889', [[111, 0], [360, 0], [360, 220], [230, 220],
    [237, 159], [203, 125], [180, 109], [161, 62], [96, 25]])
  shape(wet ? '#6e7d5d' : '#95a771', [[126, 15], [214, 6], [300, 12], [360, 2], [360, 32], [285, 50], [210, 28], [153, 45]])
  shape(wet ? '#69775c' : '#93a277', [[238, 193], [275, 181], [360, 194], [360, 220], [240, 220]])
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
  // The wider painted flood covers the same cells the activity evaluates.
  for (const [x, y] of [[36, 56], [62, 68], [82, 86], [105, 114], [148, 137], [171, 155], [181, 178], [181, 195], [178, 210]]) {
    rect(wet ? '#bfd4bc' : '#8fb1a2', x + wave % 5, y, 10, 1)
    rect(wet ? '#8bb9b1' : '#72958b', x + 6, y + 3, 14, .5)
  }
  for (const [x, y, size] of [[15, 19, 21], [35, 23, 16], [12, 112, 22], [35, 125, 18], [20, 205, 26], [94, 214, 21],
    [112, 197, 14], [124, 20, 19], [234, 29, 22], [271, 22, 20], [321, 28, 18], [347, 101, 25], [324, 201, 23]]) {
    rect('#594c39', x - 1.5, y - 7, 3, 8)
    shape('#325649', [[x, y - size], [x + size * .52, y - 1], [x + 2, y - 4], [x - size * .47, y]])
    shape('#557757', [[x - .5, y - size + 2], [x - 1, y - 5], [x - size * .35, y - 3]])
  }
  for (let i = 0; i < 104; i++) {
    const x = (i * 79 + 31) % 358
    const y = (i * 61 + 17) % 218
    if ((y > 42 && y < 81 && x < 99) || (x > 135 && x < 216 && y > 130)) continue
    rect(i % 3 ? '#364d332b' : '#e6cf8c48', x, y, 1 + i % 5, .5)
  }
  if (wet) {
    for (let i = 0; i < 55; i++) {
      const x = (i * 47 + wave) % 360
      const y = (i * 31 + wave * 2) % 218
      rect('#aecdc68a', x, y, .5, 2)
    }
  }
  ctx.restore()
  const x = id === 'practice' ? 194 : 460
  rect('#253c3240', x / 2 - 1, 203, 42, 2.5)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(guide, pose * 128, 0, 128, 128, x - 34, 294, 128, 128)
}

export function connectCamp(
  form: HTMLFormElement, id: CampMapId, guide: HTMLImageElement, saved: CampDraft | undefined, stock: number | undefined,
  persist: (draft: CampDraft) => void, respond: (ok: boolean, message: string) => void, clearFeedback: () => void,
) {
  const map = campMaps[id]
  const draft: CampDraft = saved ? { ...saved, placements: { ...saved.placements } } : { placements: {}, rain: false }
  let tool = roleKeys.find(role => !draft.placements[role]) ?? roleKeys[0]
  let selected: CampSite | undefined
  let issue: CampSite | undefined
  let animation = 0
  const canvas = form.querySelector('canvas')!
  const planner = form.querySelector<HTMLElement>('.camp-planner')!
  const inspect = form.querySelector<HTMLElement>('.camp-inspect')!
  const place = form.querySelector<HTMLButtonElement>('.camp-place')!
  const handoff = form.querySelector<HTMLElement>('.camp-handoff')!
  const edit = form.querySelector<HTMLButtonElement>('.camp-edit')!
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!
  const tools = [...form.querySelectorAll<HTMLButtonElement>('[data-tool]')]
  const keys = [...form.querySelectorAll<HTMLButtonElement>('[data-site]')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')

  function update() {
    for (const button of tools) {
      const role = button.dataset.tool as CampRole
      const placed = draft.placements[role]
      button.setAttribute('aria-pressed', String(role === tool))
      button.querySelector('small')!.textContent = placed ? placed + ' · ' + map.sites[placed].label : ''
    }
    for (const button of keys) {
      const site = button.dataset.site as CampSite
      const roles = roleKeys.filter(role => draft.placements[role] === site)
      const flooded = draft.rain && map.sites[site].flooded
      const occupancy = roles.length > 1 ? marks[roles[0]] + ' +' + (roles.length - 1) : roles.map(role => marks[role]).join('')
      button.querySelector('small')!.textContent = [flooded ? 'Su altında' : '', occupancy].filter(Boolean).join(' · ')
      button.setAttribute('aria-label', [site + ' · ' + map.sites[site].label, flooded ? 'Su altında' : '',
        issue === site ? 'Yeniden değerlendir' : '', ...roles.map(role => campRoles[role])].filter(Boolean).join(', '))
      button.setAttribute('aria-pressed', String(selected === site))
      button.toggleAttribute('data-flooded', !!flooded)
      button.toggleAttribute('data-issue', issue === site)
    }
    place.disabled = !selected || draft.placements[tool] === selected
    place.textContent = placementLabels[tool]
    const phase = campPhase(id, draft)
    const planning = phase === 'planning'
    planner.hidden = !planning
    handoff.hidden = planning
    edit.hidden = planning
    submit.hidden = phase === 'handed-off'
    submit.textContent = phase === 'review' ? 'Planı devret' : draft.rain ? 'Planı sına' : 'Yağmuru başlat'
    if (phase !== 'planning') {
      const heading = document.createElement('h3')
      heading.id = 'handoff-title'
      heading.tabIndex = -1
      heading.textContent = phase === 'handed-off' ? 'Devredilen kamp kaydı' : 'Devredilecek kamp kaydı'
      const list = document.createElement('ul')
      for (const role of roleKeys) {
        const item = document.createElement('li')
        item.textContent = campRoles[role] + ' · ' + map.sites[draft.placements[role]!].label
        list.append(item)
      }
      const item = document.createElement('li')
      const recordedStock = phase === 'handed-off' && draft.handoffStock !== undefined ? draft.handoffStock : stock
      item.textContent = (recordedStock == null ? 'Tatbikat stoku · 13 L' : 'Su defterindeki stok · ' + recordedStock + ' L') +
        '. Gece nöbeti yağmur dinince güzergâhı ve kapları yeniden kontrol edecek.'
      list.append(item)
      handoff.replaceChildren(heading, list)
    }
  }

  tools.forEach(button => button.addEventListener('click', () => {
    tool = button.dataset.tool as CampRole
    update()
  }))
  keys.forEach(button => {
    const site = button.dataset.site as CampSite
    const [x, y] = points[site]
    button.style.left = (x / 3.6) + '%'
    button.style.top = (y / 2.2) + '%'
    button.addEventListener('click', () => {
      selected = site
      inspect.textContent = map.sites[site].label + '. ' + map.sites[site].clue
      update()
    })
  })
  place.addEventListener('click', () => {
    if (!selected) return
    const site = selected
    draft.placements[tool] = site
    draft.reviewed = false
    issue = undefined
    selected = undefined
    clearFeedback()
    persist(draft)
    const next = roleKeys.find(role => !draft.placements[role])
    inspect.textContent = campRoles[tool] + ' işareti “' + map.sites[site].label + '” noktasına yerleştirildi.' +
      (next ? ' Sıradaki işaret ' + campRoles[next].toLocaleLowerCase('tr') + '.' : '')
    if (next) tool = next
    update()
    keys.find(button => button.dataset.site === site)?.focus({ preventScroll: true })
  })
  edit.addEventListener('click', () => {
    draft.reviewed = false
    delete draft.handedOff
    delete draft.handoffStock
    clearFeedback()
    persist(draft)
    update()
    form.querySelector<HTMLElement>('#tatbikat')?.focus()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const phase = campPhase(id, draft)
    if (phase === 'handed-off') return
    const missing = roleKeys.find(role => !draft.placements[role])
    if (missing) {
      tool = missing
      update()
      respond(false, campRoles[missing] + ' için krokide bir nokta seç.')
      tools.find(button => button.dataset.tool === missing)?.focus()
      return
    }
    const firstRain = !draft.rain
    draft.rain = true
    const failure = checkCamp(id, draft)
    const pose = failure ? 1 : 2
    issue = failure ? draft.placements[failure.role] : undefined
    if (failure) {
      tool = failure.role
      selected = issue
      if (issue) inspect.textContent = map.sites[issue].label + '. ' + map.sites[issue].clue
    }
    if (id === 'transfer') {
      draft.reviewed = !failure
      if (phase === 'review' && !failure) {
        draft.handedOff = true
        draft.handoffStock = stock ?? null
      }
    }
    persist(draft)
    update()
    if (failure) {
      respond(false, failure.message)
    } else if (id === 'transfer' && phase === 'planning') {
      clearFeedback()
      handoff.querySelector('h3')?.focus()
    } else {
      respond(true, id === 'transfer' ? 'Gece nöbeti güncel planı devraldı.' : 'Dört nokta sağanak sınamasını geçti. Kroki kaydedildi.')
      if (id === 'transfer') handoff.querySelector('h3')?.focus()
    }
    cancelAnimationFrame(animation)
    paintMap(canvas, id, guide, true, 0, pose)
    if (firstRain && !motion.matches) {
      const start = performance.now()
      const animate = (now: number) => {
        if (!canvas.isConnected || motion.matches) return
        const elapsed = now - start
        paintMap(canvas, id, guide, true, Math.floor(elapsed / 36), pose)
        if (elapsed < 540) animation = requestAnimationFrame(animate)
      }
      animation = requestAnimationFrame(animate)
    }
  })
  update()
  paintMap(canvas, id, guide, draft.rain, 0, draft.handedOff ? 2 : 0)
}
