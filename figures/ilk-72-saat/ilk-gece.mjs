/*
 * Taş sırt krokisi (page ilk-72-saat/ilk-gece, bench `night`, transfer map).
 * Concept and parts list: figures/lib/camp.mjs. This map: C and E are low (they flood), A is the north
 * trail, B is a narrow rock ledge (rocks behind it).
 */
import { campFigure } from '../lib/camp.mjs'
import * as drive from './ilk-gece.drive.ts'

export default campFigure({
  id: 'ilk-72-saat/ilk-gece',
  bench: 'night',
  map: 'transfer',
  title: 'Taş sırt kamp maketi',
  label: 'Döner tabla üstünde taş sırt maketi: altı yükseltide düzlük, kuzeye çıkan patika, dar bir kaya sekisi ve önde dört kamp parçası. Gece sağanağında alçak düzlükler su altında kalır.',
  drive,
  drivePath: './ilk-gece.drive.ts',
  trails: ['A'],
  poor: ['B'],
})
