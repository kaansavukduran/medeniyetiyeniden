/*
 * Markup of the book's leaves. Every function builds the leaf of ANY entry, so the page curl can
 * show real copies of the neighbouring pages. Live behaviour (quests, scene loop, walkthrough) is
 * attached in main.ts; static copies are prepared in turning.ts.
 */
import { chapters, plannedChapters, type Chapter, type Page } from './content'
import { sceneNames } from './scene'
import { artBase, plateHeight, plateWidth, sheetOf } from './plate'
import { campMarkup } from './camp-board'
import { labMarkup } from './workbench'
import { curriculum, nextRoutes } from './curriculum'
import { folios, type LeafKind } from './spread'
import type { Progress } from './state'

export const entries = chapters.flatMap(chapter => chapter.pages.map(page => ({ chapter, page, key: chapter.id + '/' + page.id })))
export type Entry = typeof entries[number]

export const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]!))
export const href = (index: number) => '#/' + entries[index].key
export const indexOfKey = (key: string) => entries.findIndex(entry => entry.key === key)
const firstOf = (chapter: Chapter) => entries.findIndex(entry => entry.chapter === chapter)

/** Camp map id for camp pages, undefined for bench pages. */
export function campOf(page: Page) {
  return page.lab === 'camp' ? 'practice' as const : page.lab === 'night' ? 'transfer' as const : undefined
}

export function navigation(current: Entry, progress: Progress) {
  return plannedChapters.map((name, index) => {
    const chapter = chapters[index]
    const number = String(index + 1).padStart(2, '0')
    if (!chapter) return '<li class="planned"><span class="chapter-number">' + number + '</span><span>' + escape(name) + '</span><span class="chapter-progress">Hazırlanıyor</span></li>'
    // quest progress: begin
    const done = chapter.pages.filter(candidate => progress.solved.includes(chapter.id + '/' + candidate.id)).length
    const tally = done === chapter.pages.length ? '<span class="chapter-progress is-complete"><span aria-hidden="true">✓</span><span class="sr-only">Tamamlandı</span></span>'
      : '<span class="chapter-progress"><span class="sr-only">Tamamlanan </span>' + done + ' / ' + chapter.pages.length + '</span>'
    // quest progress: end
    const isCurrent = chapter === current.chapter
    const pages = !isCurrent ? '' : '<ol class="page-list">' + chapter.pages.map(candidate => {
      const entry = entries.findIndex(value => value.page === candidate)
      const solved = progress.solved.includes(chapter.id + '/' + candidate.id) // quest progress
      return '<li><a href="' + href(entry) + '"' + (candidate === current.page ? ' aria-current="page"' : '') + '><span class="page-dot' + (solved ? ' is-solved' : '') +
        '" aria-hidden="true"></span><span>' + escape(candidate.title) + (solved ? '<span class="sr-only"> · tamamlandı</span>' : '') + '</span></a></li>'
    }).join('') + '</ol>'
    return '<li class="chapter-group' + (isCurrent ? ' current' : '') + '"><a class="chapter-link" href="' + href(firstOf(chapter)) + '"' + (isCurrent ? ' aria-current="true"' : '') +
      '><span class="chapter-number">' + number + '</span><span>' + escape(chapter.title) + '</span>' + tally + '</a>' + pages + '</li>'
  }).join('')
}

function chapterRouteMarkup(chapter: Chapter) {
  const route = curriculum[chapter.id]
  if (!route) return ''
  const links = (keys: string[]) => keys.map(id => {
    const index = entries.findIndex(entry => entry.chapter.id === id)
    return index < 0 ? '' : '<a href="' + href(index) + '">' + escape(entries[index].chapter.title) + '</a>'
  }).filter(Boolean).join(', ')
  const prerequisites = links(route.prerequisites)
  const next = links(nextRoutes(chapter.id))
  return '<details class="chapter-route"><summary>Bölüm yol haritası</summary><dl>' +
    (prerequisites ? '<dt>Önce öğren</dt><dd>' + prerequisites + '</dd>' : '') +
    '<dt>Kuracağın düzen</dt><dd>' + escape(route.result) + '</dd><dt>Bakım</dt><dd>' + escape(route.upkeep) + '</dd>' +
    (next ? '<dt>Sonraki uygulamalar</dt><dd>' + next + '</dd>' : '') + '</dl></details>'
}

function sourceMarkup(page: Page) {
  const link = (source: { label: string; url: string }) => '<a href="' + escape(source.url) + '" target="_blank" rel="noopener noreferrer">' + escape(source.label) + ' <span aria-hidden="true">↗</span></a>'
  const links = page.sources?.length ? '<ul class="source-list">' + page.sources.map(source => '<li>' + link(source) + '</li>').join('') + '</ul>' : ''
  const history = page.history ? '<details class="history"><summary>Tarihten bir not</summary><p>' + escape(page.history.text) + '</p><p class="source-list">' + link(page.history.source) + '</p></details>' : ''
  return history + (links ? '<details><summary>Kaynaklar</summary>' + links + '</details>' : '')
}

function diagramsMarkup(page: Page) {
  return (page.diagrams ?? []).map(diagram => '<figure class="technical-diagram"><img src="' + import.meta.env.BASE_URL +
    'art/diagrams/' + escape(diagram.image) + '" alt="' + escape(diagram.caption) + '" loading="lazy" width="620" height="92"></figure>').join('')
}

/** Chapter line, title, lead and the always visible stop condition. */
function headMarkup(index: number, withStop = true) {
  const { chapter, page } = entries[index]
  return '<div class="context"><a href="' + href(firstOf(chapter)) + '">' + escape(chapter.title) + '</a><span>' +
    (chapter.pages.indexOf(page) + 1) + ' / ' + chapter.pages.length + '</span></div>' +
    '<h1 tabindex="-1">' + escape(page.title) + '</h1><p class="lead">' + escape(page.lesson) + '</p>' + (withStop ? stopMarkup(page) : '')
}

const stopMarkup = (page: Page) => '<p class="stop-line"><strong>Durma koşulu</strong> ' + escape(page.card.stop) + '</p>'

/** Materials, steps, worked example and the collapsed reading. */
function manualMarkup(index: number, withStop = false) {
  const { chapter, page } = entries[index]
  return (withStop ? stopMarkup(page) : '') + '<section class="manual-steps" aria-labelledby="steps-title"><h2 id="steps-title">Uygulama adımları</h2><p class="materials"><strong>Gerekenler</strong> ' +
    escape(page.card.materials) + '</p><ol>' + page.card.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol></section>' +
    '<section class="example" aria-labelledby="example-title"><h2 id="example-title">Kurulmuş örnek</h2><p>' + escape(page.example) + '</p></section>' +
    '<div class="reading"><details><summary>Kontroller ve sorun giderme</summary><div class="card-body"><dl><dt>Çalışan düzende gözleyeceğin şey</dt><dd>' +
    escape(page.card.measure) + '</dd><dt>Sorun çıkarsa</dt><dd>' + escape(page.card.troubleshoot) + '</dd><dt>Durma koşulu</dt><dd>' + escape(page.card.stop) +
    '</dd></dl>' + diagramsMarkup(page) + '</div></details>' +
    (chapter.pages.indexOf(page) === 0 ? chapterRouteMarkup(chapter) : '') + sourceMarkup(page) + '</div>'
}

/** Scene banner, quest and the optional walkthrough. */
function playMarkup(index: number) {
  const { page } = entries[index]
  const camp = campOf(page)
  return '<figure class="plate"><div class="plate-view"><canvas class="plate-canvas" width="' + plateWidth + '" height="' + plateHeight +
    '" aria-hidden="true"></canvas><span class="location">' + escape(sceneNames[page.theme]) + '</span></div>' +
    '<figcaption class="voice">' + escape(page.story) + '</figcaption></figure>' +
    '<section class="activity" id="duzenek" aria-label="Görev">' + (camp ? campMarkup(camp) : labMarkup(page.lab as Exclude<Page['lab'], 'camp' | 'night'>)) + '</section>' +
    '<details class="walkthrough"><summary>Adımları göster</summary><div class="guide-steps"><img class="guide-face" src="' + artBase + sheetOf(page).portrait +
    '" width="256" height="256" alt="" loading="lazy" decoding="async"><div>' +
    '<p class="guide-speaker">' + (page.guide === 'omer' ? 'Baykuş Ömer' : 'Aion') + '</p><p class="guide-line" role="status"></p><div class="form-actions"><button class="secondary guide-back" type="button">Önceki adım</button>' +
    '<button class="secondary guide-play" type="button">Oynat</button><button class="secondary guide-next" type="button">Sonraki adım</button></div></div></div></details>'
}

const folio = (number: number, side: 'left' | 'right') => '<span class="folio folio-' + side + '" aria-hidden="true">' + number + '</span>'

/** One leaf of an entry. `single` holds both halves in reading order for narrow screens. */
export function leafMarkup(index: number, kind: LeafKind) {
  const numbers = folios(index)
  if (kind === 'notes') {
    return '<section class="leaf leaf-notes" aria-label="Uygulama kılavuzu"><div class="leaf-body">' + headMarkup(index) + manualMarkup(index) +
      '</div>' + folio(numbers.left, 'left') + '</section>'
  }
  if (kind === 'play') {
    return '<section class="leaf leaf-play" aria-label="Sahne ve görev"><div class="leaf-body">' + playMarkup(index) + '</div>' + folio(numbers.right, 'right') + '</section>'
  }
  return '<section class="leaf leaf-single"><div class="leaf-body">' + headMarkup(index, false) + playMarkup(index) + manualMarkup(index, true) + '</div></section>'
}

/** Corner controls; they sit over the page corners the reader can also drag or tap. */
export function pagerMarkup(index: number) {
  const prior = index > 0 ? '<a class="corner corner-prev" rel="prev" href="' + href(index - 1) + '" aria-label="Önceki sayfa" draggable="false"><span aria-hidden="true">‹</span></a>' : ''
  const next = index + 1 < entries.length ? '<a class="corner corner-next" rel="next" href="' + href(index + 1) + '" aria-label="Sonraki sayfa" draggable="false"><span aria-hidden="true">›</span></a>' : ''
  return '<nav class="pager" aria-label="Sayfa çevir">' + prior + next + '</nav>'
}
