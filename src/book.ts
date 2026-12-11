/*
 * Markup of the book's leaves. Every function builds the leaf of ANY entry, so the page curl can
 * show real copies of the neighbouring pages. Live behaviour (3D scene, quests, manual tabs) is
 * attached in main.ts; static copies are prepared in turning.ts and show the default tab.
 */
import { chapters, plannedChapters, themeNames, type Chapter, type Page } from './content'
import { guideMarkup, guides } from './guides/player'
import { campMarkup } from './camp-board'
import { labMarkup } from './workbench'
import { curriculum, nextRoutes } from './curriculum'
import { folios, type LeafKind } from './spread'
import type { Progress } from './state'

export const entries = chapters.flatMap(chapter => chapter.pages.map(page => ({ chapter, page, key: chapter.id + '/' + page.id })))
export type Entry = typeof entries[number]

const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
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
    const number = String(index + 1)
    if (!chapter) return '<li class="planned"><span class="chapter-number">' + number + '</span><span>' + escape(name) + '</span><span class="chapter-progress">Hazırlanıyor</span></li>'
    // quest progress: begin
    const done = chapter.pages.filter(candidate => progress.solved.includes(chapter.id + '/' + candidate.id)).length
    const tally = done === chapter.pages.length ? '<span class="chapter-progress is-complete"><span aria-hidden="true">✓</span><span class="sr-only">Tüm sayfalarda deneme yapıldı</span></span>'
      : '<span class="chapter-progress"><span class="sr-only">Uygulaması denenmiş sayfa </span>' + done + ' / ' + chapter.pages.length + '</span>'
    // quest progress: end
    const isCurrent = chapter === current.chapter
    // Every chapter lists its pages; nothing in the contents opens or folds.
    const pages = '<ol class="page-list">' + chapter.pages.map(candidate => {
      const entry = entries.findIndex(value => value.page === candidate)
      const solved = progress.solved.includes(chapter.id + '/' + candidate.id) // quest progress
      return '<li><a href="' + href(entry) + '"' + (candidate === current.page ? ' aria-current="page"' : '') + '><span class="page-dot' + (solved ? ' is-solved' : '') +
        '" aria-hidden="true"></span><span>' + escape(candidate.title) + (solved ? '<span class="sr-only"> · uygulaması denendi</span>' : '') + '</span></a></li>'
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
  return '<dl class="chapter-route">' +
    (prerequisites ? '<dt>Önce öğren</dt><dd>' + prerequisites + '</dd>' : '') +
    '<dt>Kuracağın düzen</dt><dd>' + escape(route.result) + '</dd><dt>Bakım</dt><dd>' + escape(route.upkeep) + '</dd>' +
    (next ? '<dt>Sonraki uygulamalar</dt><dd>' + next + '</dd>' : '') + '</dl>'
}

const sourceLink = (source: { label: string; url: string }) => '<a href="' + escape(source.url) + '" target="_blank" rel="noopener noreferrer">' + escape(source.label) + ' <span aria-hidden="true">↗</span></a>'

/** Chapter line, title, lead and the always visible stop condition. */
function headMarkup(index: number, withStop = true) {
  const { chapter, page } = entries[index]
  const chapterNumber = chapters.indexOf(chapter) + 1
  const pageNumber = chapter.pages.indexOf(page) + 1
  // The section number (chapter.page) is drawn by CSS from data-sec, so the heading's text stays the page title.
  return '<div class="context"><a href="' + href(firstOf(chapter)) + '">Bölüm ' + chapterNumber + ' · ' + escape(chapter.title) + '</a><span>' +
    pageNumber + ' / ' + chapter.pages.length + '</span></div>' +
    '<h1 tabindex="-1" data-sec="' + chapterNumber + '.' + pageNumber + '">' + escape(page.title) + '</h1><p class="lead">' + escape(page.lesson) + '</p>' + (withStop ? stopMarkup(page) : '')
}

const stopMarkup = (page: Page) => '<p class="stop-line"><strong>Durma koşulu</strong> ' + escape(page.card.stop) + '</p>'

/** One tab of the manual: its label and panel content. Tabs without content are not built. */
export interface ManualTab { id: string; label: string; body: string }

function manualTabs(index: number): ManualTab[] {
  const { chapter, page } = entries[index]
  const tabs: ManualTab[] = [{
    id: 'adimlar', label: 'Adımlar',
    body: '<p class="materials"><strong>Gerekenler</strong> ' + escape(page.card.materials) + '</p><ol class="steps">' +
      page.card.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol>' +
      '<section class="example"><h3>Kurulmuş örnek</h3><p>' + escape(page.example) + '</p></section>',
  }, {
    id: 'kontroller', label: 'Kontroller',
    body: '<dl class="checks"><dt>Çalışan düzende gözleyeceğin şey</dt><dd>' + escape(page.card.measure) + '</dd><dt>Sorun çıkarsa</dt><dd>' +
      escape(page.card.troubleshoot) + '</dd></dl>',
  }]
  if (page.history) tabs.push({ id: 'tarih', label: 'Tarih', body: '<p>' + escape(page.history.text) + '</p><p class="source-list">' + sourceLink(page.history.source) + '</p>' })
  if (page.sources?.length) tabs.push({ id: 'kaynaklar', label: 'Kaynaklar', body: '<ul class="source-list">' + page.sources.map(source => '<li>' + sourceLink(source) + '</li>').join('') + '</ul>' })
  if (chapter.pages.indexOf(page) === 0) {
    const route = chapterRouteMarkup(chapter)
    if (route) tabs.push({ id: 'yol-haritasi', label: 'Yol haritası', body: route })
  }
  return tabs
}

/**
 * The manual below the stop condition: an in-place tab strip over a fixed panel area.
 * The first tab ("Adımlar") is selected; main.ts wires the keys, turning.ts shows this default.
 */
function manualMarkup(index: number, withStop = false) {
  const { page } = entries[index]
  const tabs = manualTabs(index)
  const id = (tab: ManualTab, part: 'tab' | 'panel') => 'manual-' + part + '-' + tab.id
  return (withStop ? stopMarkup(page) : '') + '<section class="manual" aria-label="Uygulama kılavuzu bölümleri"><div class="manual-tabs" role="tablist" aria-label="Kılavuz">' +
    tabs.map((tab, number) => '<button class="manual-tab" type="button" role="tab" id="' + id(tab, 'tab') + '" aria-controls="' + id(tab, 'panel') +
      '" aria-selected="' + (number === 0) + '" tabindex="' + (number === 0 ? '0' : '-1') + '" data-tab="' + tab.id + '">' + tab.label + '</button>').join('') +
    '</div><div class="tab-frame"><div class="tab-stage">' +
    tabs.map((tab, number) => '<div class="tab-panel' + (number === 0 ? ' is-active' : '') + '" role="tabpanel" id="' + id(tab, 'panel') + '" aria-labelledby="' + id(tab, 'tab') +
      '" tabindex="0" data-panel="' + tab.id + '">' + tab.body + '</div>').join('') +
    '</div></div></section>'
}

/** Guided 3D lesson; its "Kendin dene" half holds the quest and the page's story line. */
function playMarkup(index: number) {
  const { page } = entries[index]
  const camp = campOf(page)
  const story = '<p class="voice"><span class="location">' + escape(themeNames[page.theme]) + '</span> ' + escape(page.story) + '</p>'
  const activity = '<section class="activity" id="duzenek" aria-label="Serbest uygulama">' + (camp ? campMarkup(camp) : labMarkup(page.lab as Exclude<Page['lab'], 'camp' | 'night'>)) + '</section>'
  if (!guides[entries[index].key]) return activity + story
  return guideMarkup(entries[index].key) + '<div class="lesson-free" hidden>' + activity + story + '</div>'
}

/** The book's one credit line, at its end: the typefaces and their licence (CREDITS.md has the full list). */
function colophon(index: number) {
  if (index !== entries.length - 1) return ''
  const base = import.meta.env.BASE_URL
  const licence = (file: string, name: string) => '<a href="' + base + 'fonts/' + file + '" target="_blank" rel="noopener">' + name + '</a>'
  return '<p class="colophon">Yazı tipleri: ' + licence('OFL-source-serif-4.txt', 'Source Serif 4') + ' (Source Serif 4 Project Authors) ve ' +
    licence('OFL-ibm-plex-sans-condensed.txt', 'IBM Plex Sans Condensed') + ' (IBM), SIL Open Font License 1.1.</p>'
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
    return '<section class="leaf leaf-play" aria-label="Üç boyutlu anlatım ve uygulama"><div class="leaf-body">' + playMarkup(index) + colophon(index) + '</div>' + folio(numbers.right, 'right') + '</section>'
  }
  return '<section class="leaf leaf-single"><div class="leaf-body">' + headMarkup(index, false) + playMarkup(index) + manualMarkup(index, true) + colophon(index) + '</div></section>'
}

/** Corner controls; they sit over the page corners the reader can also drag or tap. */
export function pagerMarkup(index: number) {
  const prior = index > 0 ? '<a class="corner corner-prev" rel="prev" href="' + href(index - 1) + '" aria-label="Önceki sayfa" draggable="false"><span aria-hidden="true">‹</span></a>' : ''
  const next = index + 1 < entries.length ? '<a class="corner corner-next" rel="next" href="' + href(index + 1) + '" aria-label="Sonraki sayfa" draggable="false"><span aria-hidden="true">›</span></a>' : ''
  return '<nav class="pager" aria-label="Sayfa çevir">' + prior + next + '</nav>'
}
