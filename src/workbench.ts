import './quest.css'
import { benches, format, questValues, type Bench, type LabName } from './labs'
import type { connectAlignmentView } from './anatomy/alignment-view'
import './anatomy/alignment-view.css'
import { reloadIfStale } from './update'
import type { BenchStage } from './exhibits/bench'

/**
 * The bench's own rotatable 3D scene (see "Kendin dene sahneleri" in README.md). It is opened only
 * while the practice half is shown, so a page never holds more than one live WebGL context.
 */
export const benchStageMarkup = '<figure class="bench-stage" hidden aria-busy="true"><div class="exhibit-surface bench-surface"></div>' +
  '<figcaption class="exhibit-toolbar"><span class="exhibit-hint"><span class="hint-long">Kumandalar düzeneği değiştirir · sürükleyerek veya oklarla döndür</span>' +
  '<span class="hint-short">Sürükleyerek döndür</span></span><span class="bench-cue" aria-hidden="true"></span></figcaption></figure>'

/**
 * A screen reader hears a 3D canvas as one picture with a short name. The texts that say what the scene
 * shows now (the task, the live reading, the inspected camp site, a guide's step) describe it, so the
 * reader gets the same facts as the picture. A replacement canvas (WebGL lost, src/exhibits/stage.ts)
 * copies the attribute.
 */
export function describeScene(canvas: Element | null, root: Element | null, selectors: string[]) {
  if (!canvas || !root) return
  const ids: string[] = []
  selectors.forEach(selector => {
    const element = root.querySelector(selector)
    if (!element) return
    if (!element.id) element.id = 'scene-text-' + selector.replace(/\W+/g, '')
    ids.push(element.id)
  })
  if (ids.length) canvas.setAttribute('aria-describedby', ids.join(' '))
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))

/** Opens the page's bench scene into `figure`. Without a scene for this page the figure goes away. */
export function connectBenchStage(figure: HTMLElement, key: string, values: () => { values: number[]; extra: number[]; solved: boolean }) {
  let stage: BenchStage | undefined
  let active = false
  let loading = false
  let failed = false
  const surface = figure.querySelector<HTMLElement>('.bench-surface')!
  const hint = figure.querySelector<HTMLElement>('.exhibit-hint')!
  function unavailable() {
    stage?.dispose()
    stage = undefined
    failed = true
    figure.hidden = false
    figure.removeAttribute('aria-busy')
    surface.classList.add('is-unavailable')
    surface.innerHTML = '<p class="exhibit-missing">Bu cihazda 3B düzenek açılamadı. Kumandalar, ölçüm ve görev aşağıda çalışmaya devam eder.</p>'
    hint.textContent = '3B düzenek açılamadı'
  }
  function open() {
    if (stage || loading || failed || !active) return
    loading = true
    void import('./exhibits/studio').then(({ openBench }) => {
      loading = false
      if (!active || stage || failed) return
      const now = values()
      try {
        stage = openBench(surface, key, now.values, unavailable)
      } catch {
        unavailable()
        return
      }
      if (!stage) {
        // This page has no bench scene yet: the practice stays controls only.
        figure.remove()
        failed = true
        return
      }
      figure.hidden = false
      figure.removeAttribute('aria-busy')
      describeScene(surface.querySelector('canvas'), figure.closest('fieldset'), ['.quest-text', '.bench-reading', '.camp-inspect'])
      stage.set(now.values, now.extra, now.solved)
    }).catch(() => { loading = false; if (active && !reloadIfStale()) unavailable() })
  }
  return {
    show(on: boolean) {
      active = on
      if (on) open()
      else if (stage) {
        stage.dispose()
        stage = undefined
      }
    },
    update() {
      const now = values()
      stage?.set(now.values, now.extra, now.solved)
    },
    miss() { stage?.miss() },
    dispose() {
      active = false
      stage?.dispose()
      stage = undefined
    },
  }
}

// The shaft alignment bench is the one bench whose apparatus is a rotatable 3D model driven by its dials.
const alignmentViewMarkup = '<figure class="alignment-orbit" aria-busy="true">' +
  '<div class="orbit-title"><strong>Mil hizalama düzeneği</strong><span class="bench-cue" aria-hidden="true"></span><span class="orbit-turns">360°</span></div>' +
  '<p class="orbit-loading" role="status">3B model yükleniyor…</p>' +
  '<canvas class="orbit-canvas" width="302" height="200" tabindex="0" role="img" aria-label="Döndürülebilir mil ve rulman modeli" aria-describedby="orbit-instructions"></canvas>' +
  '<div class="orbit-tools" role="group" aria-label="Üç boyutlu model kontrolleri">' +
  '<button type="button" data-orbit-turn="-1" aria-label="Sola çevir">↶</button>' +
  '<button type="button" data-orbit-turn="1" aria-label="Sağa çevir">↷</button>' +
  '<button type="button" class="orbit-explode" aria-pressed="false">Parçaları ayır</button>' +
  '<button type="button" class="orbit-reset" aria-label="Başlangıç açısına dön">Sıfırla</button></div>' +
  '<figcaption id="orbit-instructions">Modeli sürükle veya ok tuşlarını kullan. İkinci yatağın yüksekliği değişince mil ve ibre birlikte hareket eder.</figcaption>' +
  '<div class="orbit-feedback"></div></figure>'

const alignmentFallback = '<p class="orbit-fallback" hidden role="status">Bu cihazda 3B görünüm açılamadı. Düzeneği aşağıdaki kontrollerle kullanabilirsin.</p>'

/** Buttons for the controls marked `inModel`: the two branches of the observation, the shaft coupling. */
function modelActions(name: LabName) {
  if (name === 'observation') {
    return '<div class="model-actions" role="group" aria-label="İncelenecek dal">' +
      ['Birinci dalı incele', 'İkinci dalı incele'].map((label, index) => '<button type="button" data-branch="' + index + '" aria-pressed="false">' + label + '</button>').join('') + '</div>'
  }
  if (name === 'wheel') return '<div class="model-actions" role="group" aria-label="Kaplin"><button type="button" class="coupling" aria-pressed="false">Mili çarka bağla</button></div>'
  return ''
}

export interface LabOptions {
  /** Page key, e.g. `ilk-72-saat/su`; selects the bench scene. */
  key: string
  saveStock: (stock: number) => void
  /** Called when the reader changes the apparatus; the page then counts as practised. */
  onWork?: () => void
}

export function labMarkup(name: LabName) {
  const bench: Bench = benches[name]
  const orbit = name === 'alignment'
  return '<fieldset class="bench quest-open"><legend>' + bench.title + '</legend>' +
    '<div class="quest-head"><p class="quest-task"><span class="quest-badge">Görev</span> <span class="quest-text">' + escapeHtml(bench.quest.task) + '</span></p>' +
    '<p class="quest-free" hidden>Serbest dene. Ayarları dilediğin gibi değiştir.</p></div>' +
    (orbit ? alignmentFallback + alignmentViewMarkup : benchStageMarkup) + modelActions(name) +
    (name === 'observation' ? '<dl class="field-record"><div><dt>Gördüğüm iz</dt><dd></dd></div><div><dt>Olası açıklama</dt><dd></dd></div></dl>' : '') +
    '<div class="bench-feedback"><p class="bench-reading" role="status"></p></div>' +
    '<div class="bench-controls">' + bench.controls.map((control, index) => {
      const id = 'dial-' + index
      // Set by the buttons above; the form control stays in the DOM for the read-outs but is not shown.
      if (bench.inModel?.includes(index)) {
        return '<label class="bench-toggle" data-control="' + index + '" data-in-model hidden><input type="checkbox" id="' + id + '" tabindex="-1"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      if (control.options) {
        return '<label class="bench-toggle" for="' + id + '" data-control="' + index + '"><span>' + control.label + '</span><select id="' + id + '">' +
          control.options.map((label, step) => '<option value="' + step + '"' + (step === control.value ? ' selected' : '') + '>' + label + '</option>').join('') +
          '</select></label>'
      }
      if (control.max === 1 && control.min === 0) {
        return '<label class="bench-toggle" data-control="' + index + '"><input type="checkbox" id="' + id + '"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      return '<label class="model-control" for="' + id + '" data-control="' + index + '"><span>' + control.label + '</span><input type="range" id="' + id +
        '" min="' + control.min + '" max="' + control.max + '" step="' + (control.step ?? 1) + '" value="' + control.value +
        '"><output for="' + id + '"></output></label>'
    }).join('') + '</div><p class="quest-status" role="status"></p><div class="form-actions">' +
    '<button class="primary quest-check" type="button">Dene</button>' +
    '<button class="secondary quest-retry" type="button" hidden>Görevi yeniden dene</button>' +
    '<button class="secondary bench-reset" type="button">Örneğe dön</button>' +
    (bench.saveStock ? '<button class="secondary bench-save" type="button">Su defterine yaz</button><span class="bench-saved" role="status"></span>' : '') +
    '</div></fieldset>'
}

export function connectLab(root: HTMLElement, name: LabName, options: LabOptions) {
  const bench: Bench = benches[name]
  const { quest } = bench
  const inputs = [...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.bench-controls input, .bench-controls select')]
  const wrappers = [...root.querySelectorAll<HTMLElement>('[data-control]')]
  const result = root.querySelector<HTMLElement>('.bench-reading')!
  const status = root.querySelector<HTMLElement>('.quest-status')!
  const badge = root.querySelector<HTMLElement>('.quest-badge')!
  const freeNote = root.querySelector<HTMLElement>('.quest-free')!
  const check = root.querySelector<HTMLButtonElement>('.quest-check')!
  const retry = root.querySelector<HTMLButtonElement>('.quest-retry')!
  const saved = root.querySelector<HTMLElement>('.bench-saved')
  const save = root.querySelector<HTMLButtonElement>('.bench-save')
  const isCheckbox = (input: HTMLInputElement | HTMLSelectElement): input is HTMLInputElement => input.type === 'checkbox'
  const values = () => inputs.map(input => isCheckbox(input) ? Number(input.checked) : Number(input.value))
  const defaults = bench.controls.map(control => control.value)
  const start = quest.start ?? defaults
  const locked = new Set(quest.lock ?? [])
  const hidden = new Set(quest.hide ?? [])
  let questMode = true
  let solved = false
  let solvedAt = 0
  let changes = 0
  let memory = 0
  let branch = -1
  const branches = [...root.querySelectorAll<HTMLButtonElement>('[data-branch]')]
  const record = root.querySelector<HTMLElement>('.field-record')
  const couplings = [...root.querySelectorAll<HTMLButtonElement>('.coupling')]
  const full = () => questValues(bench, values(), memory)
  const work = () => options.onWork?.()
  const regularReadout = root.querySelector('.bench-feedback')!
  const orbit = root.querySelector<HTMLElement>('.alignment-orbit')
  const orbitReadout = orbit?.querySelector('.orbit-feedback')
  const orbitVisible = () => !!orbit && !orbit.hidden
  const figure = root.querySelector<HTMLElement>('.bench-stage')
  // The scene shows the solved state while the checked answer still holds.
  const scene = figure ? connectBenchStage(figure, options.key, () => ({ values: full(), extra: [branch], solved: solved && quest.met(full()) })) : undefined
  let viewer: ReturnType<typeof connectAlignmentView>
  let disposed = false
  function showOrbitFallback() {
    if (!orbit) return
    const hadFocus = orbit.contains(document.activeElement)
    orbit.hidden = true
    root.querySelector<HTMLElement>('.orbit-fallback')!.hidden = false
    moveReadout()
    if (hadFocus) inputs[1]?.focus()
  }
  function moveReadout() {
    (orbitVisible() ? orbitReadout! : regularReadout).append(result)
  }
  moveReadout()

  function setValues(next: number[]) {
    next.forEach((value, index) => {
      const input = inputs[index]
      if (!input) return
      if (isCheckbox(input)) input.checked = !!value
      else input.value = String(value)
    })
  }

  // The shaft model has no bench scene of its own; its cue sits in the model's title bar, like the benches' bar.
  const orbitCue = orbit?.querySelector<HTMLElement>('.bench-cue')
  let missUntil = 0
  let missTimer = 0
  function cueOrbit() {
    if (!orbitCue) return
    const tone = solved && quest.met(full()) ? 'good' : performance.now() < missUntil ? 'bad' : ''
    if (orbitCue.dataset.tone === tone) return
    orbitCue.dataset.tone = tone
    orbitCue.textContent = tone === 'good' ? '✓ Görev tamam' : tone === 'bad' ? 'Henüz değil' : ''
  }

  function paint() {
    if (orbitVisible()) viewer?.update(full())
    scene?.update()
    cueOrbit()
  }

  function update() {
    const v = values()
    if (bench.memory) memory = bench.memory(v, memory)
    const all = questValues(bench, v, memory)
    const reading = questMode && quest.live ? quest.live(all) : bench.reading(all)
    result.textContent = name === 'alignment' ? reading + ' Yükseklik farkı · ' + format(v[1] - v[0]) + ' mm.' : reading
    inputs.forEach((input, index) => {
      const output = input.parentElement!.querySelector('output')
      if (output) {
        const unit = bench.controls[index].unit
        output.textContent = format(v[index]) + (unit ? ' ' + unit : '')
        input.setAttribute('aria-valuetext', output.textContent)
      }
    })
    if (saved) saved.textContent = ''
    if (save && bench.saveStock) save.disabled = bench.saveStock(v) < 0
    if (record) {
      // The field record keeps what was seen apart from what it may mean, like the notebook.
      const [seen, meaning] = record.querySelectorAll('dd')
      // Always on the page, so opening a branch fills it in place instead of pushing the controls down.
      record.classList.toggle('is-empty', branch < 0)
      branches.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.branch) === branch)))
      seen.textContent = branch < 0 ? 'İncelemek için bir dal seç.' : branch === 1 ? 'İkinci dalda da aynı hizada çamur çizgisi ve kuru ot var.' : 'Birinci dalda çamur çizgisi ve kuru ot var.'
      meaning.textContent = branch < 0 ? 'Gördüğün izi yazdıktan sonra açıklamayı ayrı düşün.' : v[2] ? 'İki daldaki iz aynı yükseklikte. Su buraya kadar yükselmiş olabilir.'
        : 'Tek bir iz suyun seviyesini kesinleştirmez. Yakındaki dallarla karşılaştır.'
    }
    for (const coupling of couplings) {
      coupling.setAttribute('aria-pressed', String(!!v[1]))
      coupling.textContent = v[1] ? 'Mili çarktan ayır' : 'Mili çarka bağla'
    }
    paint()
  }

  function applyMode() {
    root.classList.toggle('quest-open', questMode)
    root.classList.toggle('quest-done', !questMode)
    badge.textContent = questMode ? 'Görev' : 'Görev tamam'
    freeNote.hidden = questMode
    check.hidden = !questMode
    retry.hidden = questMode
    inputs.forEach((input, index) => {
      input.disabled = questMode && locked.has(index)
      wrappers[index].hidden = (questMode && hidden.has(index)) || wrappers[index].hasAttribute('data-in-model')
      wrappers[index].classList.toggle('quest-given', questMode && locked.has(index))
    })
  }

  function say(text: string, tone: 'hint' | 'praise' | '') {
    status.textContent = text
    status.dataset.tone = tone
  }

  const hintText = () => quest.hint?.(full()) ?? 'Henüz olmadı. Düzenekte neyin değiştiğine bak ve yeniden dene.'

  function attempt() {
    if (!questMode) return
    changes = 0
    if (quest.met(full())) {
      const hadFocus = document.activeElement === check
      questMode = false
      solved = true
      solvedAt = performance.now()
      applyMode()
      update()
      say(quest.praise, 'praise')
      if (hadFocus) retry.focus({ preventScroll: true })
    } else {
      say(hintText(), 'hint')
      scene?.miss()
      if (orbitCue) {
        missUntil = performance.now() + 1100
        window.clearTimeout(missTimer)
        missTimer = window.setTimeout(cueOrbit, 1130)
        cueOrbit()
      }
    }
  }

  function committed() {
    if (!questMode) return
    changes++
    if (status.dataset.tone === 'hint') say('', '')
    if (changes >= 3 && !quest.met(full())) {
      changes = 0
      say('İpucu · ' + hintText(), 'hint')
    }
  }

  inputs.forEach(input => {
    input.addEventListener('input', () => { update(); work() })
    input.addEventListener('change', committed)
  })
  branches.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.branch)
    branch = index
    // Inspecting the second branch is the notebook's "second trace".
    if (index === 1) setValues(values().map((value, control) => control === 2 ? 1 : value))
    update()
    work()
    if (index === 1) committed()
  }))
  couplings.forEach(button => button.addEventListener('click', () => {
    if (inputs[1].disabled) return
    setValues(values().map((value, control) => control === 1 ? 1 - value : value))
    update()
    work()
    committed()
  }))
  check.addEventListener('click', attempt)
  retry.addEventListener('click', () => {
    // A second press of the key that solved the quest must not reopen it at once.
    if (performance.now() - solvedAt < 700) return
    questMode = true
    solved = false
    memory = 0
    changes = 0
    branch = -1
    setValues(start)
    applyMode()
    update()
    say('', '')
    check.focus({ preventScroll: true })
  })
  root.querySelector('.bench-reset')?.addEventListener('click', () => {
    // Örneğe dön restores the worked example; the givens of an open task keep their start value.
    setValues(defaults.map((value, index) => questMode && locked.has(index) ? start[index] : value))
    memory = 0
    changes = 0
    branch = -1
    if (questMode) say('', '')
    update()
  })
  save?.addEventListener('click', () => {
    const stock = bench.saveStock?.(values())
    if (stock === undefined || stock < 0) return
    options.saveStock(stock)
    if (saved) saved.textContent = format(stock) + ' L güncel krokinin su kaydına yazıldı.'
  })
  setValues(start)
  applyMode()
  update()
  if (orbit) {
    void import('./anatomy/alignment-view').then(({ connectAlignmentView }) => {
      if (disposed) return
      viewer = connectAlignmentView(orbit, showOrbitFallback)
      if (!viewer) showOrbitFallback()
      else {
        orbit.removeAttribute('aria-busy')
        paint()
      }
    }).catch(() => { if (!disposed && !reloadIfStale()) showOrbitFallback() })
  }
  return {
    setExample(next: number[]) {
      setValues(next.map((value, index) => questMode && locked.has(index) ? start[index] : value))
      update()
    },
    /** The practice half became visible (true) or was hidden (false). */
    show(on: boolean) {
      scene?.show(on)
    },
    dispose() {
      disposed = true
      window.clearTimeout(missTimer)
      viewer?.dispose()
      scene?.dispose()
    },
  }
}
