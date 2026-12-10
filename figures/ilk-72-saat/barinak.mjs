/*
 * Dere kıyısı krokisi (page ilk-72-saat/barinak, bench `camp`, practice map).
 * Concept and parts list: figures/lib/camp.mjs. This map: A and E are low (they flood), F is the ridge trail.
 */
import { campFigure } from '../lib/camp.mjs'
import * as drive from './barinak.drive.ts'

export default campFigure({
  id: 'ilk-72-saat/barinak',
  bench: 'camp',
  map: 'practice',
  title: 'Dere kıyısı kamp maketi',
  label: 'Döner tabla üstünde bir arazi maketi: altı yükseltide düzlük, aralarında bir dere, önde barınak, su kapları, atık noktası ve çıkış tabelası. Yağmur ölçeri sağanakta yükselir.',
  drive,
  drivePath: './barinak.drive.ts',
  trails: ['F'],
  poor: [],
})
