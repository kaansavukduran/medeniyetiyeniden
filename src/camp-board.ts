import './quest.css'
import { campExamples, campMaps, campPhase, campQuestMet, campQuests, campRoles, checkCamp, roleKeys, siteKeys, type CampDraft, type CampMapId, type CampRole, type CampSite } from './camp'
import { format } from './labs'
import { benchStageMarkup, connectBenchStage } from './workbench'

export interface CampOptions {
  /** Page key; selects the bench scene. */
  key: string
  saved: CampDraft | undefined
  stock: number | undefined
  persist: (draft: CampDraft) => void
  /** Called when the reader moves a piece or tries the rain; the page then counts as practised. */
  onWork?: () => void
}

const placements = campExamples

/** The camp plan as two rows of buttons: the pieces to move and the six sites they can go to. */
export function campMarkup(id: CampMapId) {
  const map = campMaps[id]
  return '<fieldset class="camp-board"><legend>' + map.title + '</legend>' +
    '<div class="quest-head"><p class="quest-task"><span class="quest-badge">Görev</span> <span class="quest-text">' + campQuests[id].task + '</span></p></div>' +
    benchStageMarkup +
    '<p class="camp-help" id="camp-help">Önce taşınacak nesneyi, sonra yeni yerini seç. Bir yere dokunmak arazi ipucunu açar.</p>' +
    '<div class="model-actions camp-pieces" role="group" aria-label="Taşınacak parça">' +
    roleKeys.map(role => '<button type="button" data-piece="' + role + '" aria-pressed="false"></button>').join('') + '</div>' +
    '<div class="camp-sites" role="group" aria-label="' + map.title + ' · kamp alanları" aria-describedby="camp-help">' +
    siteKeys.map(site => '<button class="camp-site" type="button" data-site="' + site + '" aria-pressed="false"><span class="camp-site-name">' +
      site + ' · ' + map.sites[site].label + '</span><small class="camp-site-pieces"></small></button>').join('') + '</div>' +
    '<p class="camp-inspect" role="status"></p><p class="quest-status" role="status"></p><div class="form-actions">' +
    '<button class="primary camp-rain" type="button" aria-pressed="false">Yağmurla dene</button>' +
    (id === 'transfer' ? '<button class="primary camp-handoff-send" type="button" hidden>Nöbete devret</button>' : '') +
    '<button class="secondary camp-reset" type="button">Örneğe dön</button></div>' +
    (id === 'transfer' ? '<section class="camp-handoff" aria-labelledby="camp-handoff-title"><h3 id="camp-handoff-title">Gece nöbetine bırakılan not</h3><ul></ul></section>' : '') +
    '</fieldset>'
}

export function connectCamp(root: HTMLElement, id: CampMapId, options: CampOptions) {
  const { saved, stock, persist } = options
  const map = campMaps[id]
  const draft: CampDraft = { ...saved, rain: saved?.rain ?? false,
    placements: { ...placements.practice, ...saved?.placements } }
  const status = root.querySelector<HTMLElement>('.quest-status')!
  const badge = root.querySelector<HTMLElement>('.quest-badge')!
  const send = root.querySelector<HTMLButtonElement>('.camp-handoff-send')
  const inspect = root.querySelector<HTMLElement>('.camp-inspect')!
  const rain = root.querySelector<HTMLButtonElement>('.camp-rain')!
  const note = root.querySelector<HTMLUListElement>('.camp-handoff ul')
  const pieces = [...root.querySelectorAll<HTMLButtonElement>('[data-piece]')]
  const sites = [...root.querySelectorAll<HTMLButtonElement>('[data-site]')]
  let tool: CampRole | undefined
  let siteOfInterest = draft.placements.shelter!
  const figure = root.querySelector<HTMLElement>('.bench-stage')!
  // Scene values: the site of each piece (0 = A … 5 = F) and the rain; extras: selected piece, inspected site, the piece in trouble, handed off.
  const scene = connectBenchStage(figure, options.key, () => {
    const issue = draft.rain ? checkCamp(id, draft) : null
    return {
      values: [...roleKeys.map(role => siteKeys.indexOf(draft.placements[role]!)), Number(draft.rain)],
      extra: [tool ? roleKeys.indexOf(tool) : -1, siteKeys.indexOf(siteOfInterest), issue ? roleKeys.indexOf(issue.role) : -1, Number(!!draft.handedOff)],
      solved: campQuestMet(id, draft),
    }
  })

  function update() {
    for (const button of pieces) {
      const role = button.dataset.piece as CampRole
      const site = draft.placements[role]!
      button.textContent = campRoles[role] + ' · ' + site
      button.setAttribute('aria-pressed', String(tool === role))
      button.setAttribute('aria-label', campRoles[role] + ' · ' + map.sites[site].label + '. Taşımak için seç.')
    }
    const issue = draft.rain ? checkCamp(id, draft) : null
    const issueSite = issue && draft.placements[issue.role]
    for (const button of sites) {
      const site = button.dataset.site as CampSite
      const flooded = draft.rain && map.sites[site].flooded
      const here = roleKeys.filter(role => draft.placements[role] === site).map(role => campRoles[role])
      button.toggleAttribute('data-flooded', !!flooded)
      button.toggleAttribute('data-issue', issueSite === site)
      button.setAttribute('aria-pressed', String(site === siteOfInterest))
      button.querySelector('.camp-site-pieces')!.textContent = (flooded ? 'Su altında' + (here.length ? ' · ' : '') : '') + here.join(', ')
      button.setAttribute('aria-label', site + ' · ' + map.sites[site].label + (flooded ? ' · Su altında' : '') + (here.length ? ' · ' + here.join(', ') : ''))
    }
    const details = map.sites[siteOfInterest]
    inspect.textContent = details.label + '. ' + details.clue +
      (tool ? ' Yeni yerini seç · ' + campRoles[tool] + '.' : '') +
      (draft.rain ? ' Mavi işaretli yerler su altında.' : '')
    rain.setAttribute('aria-pressed', String(draft.rain))
    rain.textContent = draft.rain ? 'Yağmuru kapat' : 'Yağmuru göster'
    if (send) send.hidden = campPhase(id, draft) !== 'review'
    const met = campQuestMet(id, draft)
    status.textContent = !draft.rain ? '' : issue ? issue.message : met ? campQuests[id].praise :
      draft.handedOff ? 'Nöbet notu bu yerleşimle kaydedildi.' : 'Bu yerleşimde çıkış açık ve kaplar kuru kalıyor.'
    status.dataset.tone = issue ? 'hint' : met ? 'praise' : ''
    root.classList.toggle('quest-done', met)
    badge.textContent = met ? 'Görev tamam' : 'Görev'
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
    scene.update()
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
    update()
  }

  for (const button of sites) {
    const site = button.dataset.site as CampSite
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
    button.addEventListener('click', () => {
      tool = tool === role ? undefined : role
      siteOfInterest = draft.placements[role]!
      update()
    })
  }
  rain.addEventListener('click', () => {
    options.onWork?.()
    draft.rain = !draft.rain
    persist(draft)
    update()
    // Trying the rain is the camp's check: a plan that fails shakes the model.
    if (draft.rain && checkCamp(id, draft)) scene.miss()
  })
  send?.addEventListener('click', () => {
    if (campPhase(id, draft) !== 'review') return
    draft.handedOff = true
    draft.handoffStock = stock ?? null
    persist(draft)
    update()
  })
  root.querySelector('.camp-reset')?.addEventListener('click', () => {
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
  })
  update()
  return scene
}
