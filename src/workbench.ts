import './quest.css'
import { benches, format, questValues, type Bench, type LabName } from './labs'
import type { connectAlignmentView } from './anatomy/alignment-view'
import './anatomy/alignment-view.css'

// The shaft alignment bench is the one bench whose apparatus is a rotatable 3D model driven by its dials.
const alignmentViewMarkup = '<figure class="alignment-orbit" aria-busy="true">' +
  '<div class="orbit-title"><strong>Mil hizalama düzeneği</strong><span>360°</span></div>' +
  '<p class="orbit-loading" role="status">3B model yükleniyor…</p>' +
  '<canvas class="orbit-canvas" tabindex="0" role="img" aria-label="Döndürülebilir mil ve rulman modeli" aria-describedby="orbit-instructions"></canvas>' +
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
  saveStock: (stock: number) => void
  /** Called when the reader changes the apparatus; the page then counts as practised. */
  onWork?: () => void
}

export function labMarkup(name: LabName) {
  const bench: Bench = benches[name]
  const orbit = name === 'alignment'
  return '<fieldset class="bench"><legend>' + bench.title + '</legend>' +
    (orbit ? alignmentFallback + alignmentViewMarkup : '') + modelActions(name) +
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
    }).join('') + '</div><div class="form-actions">' +
    '<button class="secondary bench-reset" type="button">Örneğe dön</button>' +
    (bench.saveStock ? '<button class="secondary bench-save" type="button">Su defterine yaz</button><span class="bench-saved" role="status"></span>' : '') +
    '</div></fieldset>'
}

export function connectLab(root: HTMLElement, name: LabName, options: LabOptions) {
  const bench: Bench = benches[name]
  const inputs = [...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.bench-controls input, .bench-controls select')]
  const result = root.querySelector<HTMLElement>('.bench-reading')!
  const saved = root.querySelector<HTMLElement>('.bench-saved')
  const save = root.querySelector<HTMLButtonElement>('.bench-save')
  const isCheckbox = (input: HTMLInputElement | HTMLSelectElement): input is HTMLInputElement => input.type === 'checkbox'
  const values = () => inputs.map(input => isCheckbox(input) ? Number(input.checked) : Number(input.value))
  const defaults = bench.controls.map(control => control.value)
  let memory = 0
  let branch = -1
  const branches = [...root.querySelectorAll<HTMLButtonElement>('[data-branch]')]
  const record = root.querySelector<HTMLElement>('.field-record')
  const couplings = [...root.querySelectorAll<HTMLButtonElement>('.coupling')]
  const work = () => options.onWork?.()
  const regularReadout = root.querySelector('.bench-feedback')!
  const orbit = root.querySelector<HTMLElement>('.alignment-orbit')
  const orbitReadout = orbit?.querySelector('.orbit-feedback')
  const orbitVisible = () => !!orbit && !orbit.hidden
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
      if (isCheckbox(input)) input.checked = !!value
      else input.value = String(value)
    })
  }

  function paint() {
    if (orbitVisible()) viewer?.update(questValues(bench, values(), memory))
  }

  function update() {
    const v = values()
    if (bench.memory) memory = bench.memory(v, memory)
    const all = questValues(bench, v, memory)
    const reading = bench.reading(all)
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

  inputs.forEach(input => {
    input.addEventListener('input', () => { update(); work() })
  })
  branches.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.branch)
    branch = index
    // Inspecting the second branch is the notebook's "second trace".
    if (index === 1) setValues(values().map((value, control) => control === 2 ? 1 : value))
    update()
    work()
  }))
  couplings.forEach(button => button.addEventListener('click', () => {
    if (inputs[1].disabled) return
    setValues(values().map((value, control) => control === 1 ? 1 - value : value))
    update()
    work()
  }))
  root.querySelector('.bench-reset')?.addEventListener('click', () => {
    setValues(defaults)
    memory = 0
    branch = -1
    update()
  })
  save?.addEventListener('click', () => {
    const stock = bench.saveStock?.(values())
    if (stock === undefined || stock < 0) return
    options.saveStock(stock)
    if (saved) saved.textContent = format(stock) + ' L güncel krokinin su kaydına yazıldı.'
  })
  setValues(name === 'alignment' ? [22, 15] : defaults)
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
    }).catch(() => { if (!disposed) showOrbitFallback() })
  }
  return {
    setExample(next: number[]) {
      setValues(next)
      update()
    },
    dispose() {
      disposed = true
      viewer?.dispose()
    },
  }
}
