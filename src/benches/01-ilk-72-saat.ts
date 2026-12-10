// "Kendin dene" scenes of chapter 1. Contract: README.md, "Kendin dene sahneleri".
import { MeshStandardMaterial, type Mesh, type Object3D } from 'three'
import { blend, type BenchExhibit, type BenchView, type Kit } from '../exhibits/kit'
import {
  aqua, bark, board, brass, coals, copper, cyan, dark, elevation, flame, ivory, mint, muted,
  red, reservoir, ring, riverX, shore, soil, steel, tent, tube, twig, wood,
} from '../exhibits/field'
import { campMaps, siteKeys, type CampMapId } from '../camp'

type P = [number, number, number]

/** A mesh with its own material, so its colour can change without touching shared parts. */
function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}
/** The mesh most recently added to the scene root, e.g. the pipe `tube` just built. */
const latest = (k: Kit) => k.root.children[k.root.children.length - 1]
/** Marks along a path showing where water or air goes; they travel along it as `seconds` runs. */
function marks(k: Kit, route: ReturnType<typeof tube>, color: string, count: number, parent?: Object3D) {
  const dots = Array.from({ length: count }, (_, i) => {
    const dot = k.sphere(0, 0, 0, .05, color, parent)
    dot.position.copy(route.getPointAt((i + .5) / count))
    return dot
  })
  return (on: boolean, seconds = 0) => dots.forEach((dot, i) => {
    dot.visible = on
    if (on) dot.position.copy(route.getPointAt(((i + .5) / count + seconds * .25) % 1))
  })
}

const observation: BenchExhibit = k => {
  const water = shore(k)
  k.part('dal-a')
  const a = twig(k, -1.46, -.29, 0, -1)
  k.part('dal-b')
  const b = twig(k, .64, .29, 1, 1)
  k.assign('iz-a', a.band)
  k.assign('iz-b', b.band)
  k.part('hat')
  const datum = k.group()
  const line = k.rod(a.trace, b.trace, .03, mint, datum)
  const lineColor = own(line)
  for (const [x, y, z] of [a.trace, b.trace]) k.rod([x, y - .15, z], [x, y + .16, z], .024, brass, datum)
  k.part('defter')
  const ledger = k.group(3.15, elevation(3.15, 1.66) + .045, 1.66)
  k.box(0, .04, 0, 1.57, .07, 1.04, bark, ledger)
  k.box(0, .08, 0, 1.43, .03, .92, ivory, ledger)
  k.box(0, .105, 0, .025, .026, .9, wood, ledger)
  const seenSign = k.sign(-.6, 1.25, .2, .34, ledger)
  const meaningSign = k.sign(-.6, .72, .2, .34, ledger)
  const seen = ['Su buraya kadar yükseldi', 'Dalda çamur ve kuru ot var', 'Taşkın dün gece oldu']
  const meaning = ['Burada kesin taşkın oldu', 'Su bu yüksekliğe ulaşmış olabilir', 'Dalda çamur ve kuru ot var']
  return view => {
    const [line1, line2] = view.values
    const branch = view.extra[0] ?? -1
    // The creek flows past the branches the whole time.
    view.live = true
    water(.32, view.seconds)
    // The marker sits on the branch being inspected; the second trace appears once it was examined.
    a.inspect.visible = branch === 0
    b.inspect.visible = branch === 1
    for (const ringMesh of [a.inspect, b.inspect]) ringMesh.scale.setScalar(1 + .06 * Math.sin(view.seconds * 4))
    b.band.visible = view.shown[2] > .02
    b.band.scale.setScalar(Math.max(.02, view.shown[2]))
    datum.visible = view.shown[2] > .5
    lineColor.color.set(view.solved > .5 ? mint : brass)
    const tone = view.solved > .5 ? 'good' : 'note'
    seenSign.set('GÖZLEM · ' + seen[line1], tone)
    meaningSign.set('YORUM · ' + meaning[line2], tone)
  }
}

const water: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.45, 4.32)
  k.part('dere')
  const source = k.group(-3.54, .46, -.35)
  k.cylinder(0, .1, 0, .82, .95, .2, muted, source, 20)
  k.cylinder(0, .18, 0, .72, .72, .03, cyan, source, 20)
  for (let i = 0; i < 10; i++) {
    const angle = i * 2 * Math.PI / 10
    k.sphere(Math.cos(angle) * .77, .2, Math.sin(angle) * .77, .142, i % 2 ? steel : '#92897a', source).scale.set(.153, .088, .124)
  }
  k.label('DERE', -.2, .5, -.95, 1.0, source)
  // The fuel sheen on the creek: a given of the task.
  k.part('yakit')
  const film = k.group(-3.54, .67, -.35)
  const sheen = k.cylinder(0, 0, 0, .62, .62, .03, copper, film, 24)
  sheen.scale.z *= .7
  k.cylinder(.15, .02, .1, .3, .3, .03, '#6d4fa0', film, 18).scale.z *= .6
  k.label('YAKIT İZİ', 0, .75, .7, 1.25, film)
  k.part('icme')
  const drink = reservoir(k, 2.75, .25, 'İÇME SUYU', 0)
  k.assign('kapak', drink.cap)
  k.part('ayri')
  const held = reservoir(k, .05, -.85, 'AYRI KAP', 0, .55, 1.45)
  const drinkLiquid = own(drink.liquid)
  const heldLiquid = own(held.liquid)
  k.part('hortum')
  const toDrink = tube(k, [[-2.9, .82, -.3], [-1.6, 1.5, .55], [1.2, 2.1, .7], [2.3, 2.35, .3]], .05, steel)
  const drinkPipe = latest(k)
  const toHeld = tube(k, [[-2.9, .82, -.35], [-2.0, 1.25, -.75], [-.7, 1.95, -.95], [-.2, 2.1, -.85]], .05, steel)
  const heldPipe = latest(k)
  const routes = [toDrink, toHeld].map(route => marks(k, route, cyan, 9))
  const pipes = [drinkPipe, heldPipe]
  // Option 3: the creek is left alone and a closed can from another source is used.
  k.part('kullanma')
  const refuse = k.group(-1.85, 1.35, 1.2)
  k.rod([-.3, -.3, 0], [.3, .3, 0], .07, red, refuse)
  k.rod([-.3, .3, 0], [.3, -.3, 0], .07, red, refuse)
  k.label('KULLANMA', 0, .62, 0, 1.4, refuse)
  k.part('icme')
  const verdict = k.sign(2.75, 3.05, .25, .4)
  return view => {
    const [fuel, , creek] = view.values
    film.visible = fuel > 0
    // The lid of the drinking-water can: on its rim when closed, tilted aside when open.
    const open = 1 - view.shown[1]
    drink.cap.position.set(open * .95, 2.05 - open * .55, 0)
    drink.cap.rotation.z = -open * 1.25
    const poured = creek === 0 ? view.progress[2] : view.from[2] === 0 ? 1 - view.progress[2] : 0
    drink.fill(.55 + .18 * poured)
    drinkLiquid.color.set(creek === 0 ? (fuel ? copper : '#7f8f6a') : aqua)
    held.fill(creek === 1 ? .55 * view.progress[2] : view.from[2] === 1 ? .55 * (1 - view.progress[2]) : 0)
    heldLiquid.color.set(fuel ? copper : aqua)
    routes.forEach((show, route) => show(creek === route, view.seconds))
    // Water runs along the chosen pipe; with the creek left alone nothing flows.
    view.live = creek < 2
    pipes.forEach((pipe, route) => { pipe.visible = creek === route })
    refuse.visible = creek === 2
    refuse.scale.setScalar(creek === 2 ? .4 + .6 * view.progress[2] : 1)
    verdict.set(view.solved > .5 ? 'GÜVENİLİR SU' : open > .5 ? 'KAP AÇIK' : '', view.solved > .5 ? 'good' : 'bad')
  }
}

/** Site places on the river terrain, in the order A–F of each camp map. */
const sitePlaces: Record<CampMapId, [number, number][]> = (() => {
  const bed: [number, number] = [riverX(-1.7) + .15, -1.7]
  const crossing: [number, number] = [riverX(1.7) - .1, 1.7]
  const lowTerrace: [number, number] = [1.88, .9]
  const upperFlat: [number, number] = [2.05, -.75]
  const stoneTerrace: [number, number] = [3.85, 1.45]
  const ridge: [number, number] = [3.7, -1.95]
  return {
    practice: [bed, upperFlat, stoneTerrace, lowTerrace, crossing, ridge],
    transfer: [ridge, stoneTerrace, bed, upperFlat, crossing, lowTerrace],
  }
})()
/** Width of each piece across the reader's view at full size: shelter, water can, waste point, exit. */
const pieceWidth = [1.08, .5, .52, .52]
const pieceScale = [1, 1.3, 1.3, 1.3]
// Across and toward the reader at the scene's opening camera angle.
const across: [number, number] = [Math.cos(.37), -Math.sin(.37)]
const toward: [number, number] = [Math.sin(.37), Math.cos(.37)]

/**
 * Where each piece stands on its site, as [dx, dz, size]. A piece alone stands in the middle. Pieces
 * that share a site stand side by side across the view, a little smaller; from three pieces on, the
 * shelter stands behind the row.
 */
function arrange(sites: number[]) {
  const spots = sites.map((): [number, number, number] => [0, 0, 1])
  for (const site of new Set(sites)) {
    const here = sites.map((at, role) => at === site ? role : -1).filter(role => role >= 0)
    if (here.length < 2) continue
    const size = [1, 1, .8, .7, .62][here.length]
    const behind = here.length >= 3 && here[0] === 0 ? [0] : []
    const row = here.filter(role => behind.indexOf(role) < 0)
    const span = row.reduce((sum, role) => sum + pieceWidth[role] * size, 0) + .08 * (row.length - 1)
    let at = -span / 2
    const depth = behind.length ? .34 : 0
    for (const role of row) {
      const middle = at + pieceWidth[role] * size / 2
      at += pieceWidth[role] * size + .08
      spots[role] = [across[0] * middle + toward[0] * depth, across[1] * middle + toward[1] * depth, size]
    }
    for (const role of behind) spots[role] = [-toward[0] * .42, -toward[1] * .42, size]
  }
  return spots
}

function campScene(map: CampMapId): BenchExhibit {
  return k => {
    const night = map === 'transfer'
    const water = shore(k, true, !night)
    const places = sitePlaces[map]
    const ground = (x: number, z: number) => elevation(x, z)
    const pads = places.map(([x, z], index) => {
      k.part('yerler')
      const y = ground(x, z)
      const pad = k.group(x, y, z)
      const base = k.cylinder(0, .02, 0, .5, .5, .04, ivory, pad, 24)
      const color = own(base)
      color.transparent = true
      color.opacity = .55
      const focus = ring(.58, .03, brass, [0, .06, 0], pad)
      focus.rotation.x = Math.PI / 2
      const alert = ring(.66, .055, red, [0, .08, 0], pad)
      alert.rotation.x = Math.PI / 2
      const fine = ring(.62, .04, mint, [0, .07, 0], pad)
      fine.rotation.x = Math.PI / 2
      const site = campMaps[map].sites[siteKeys[index]]
      k.label(siteKeys[index], 0, 1.05, 0, .46, pad)
      if (site.trail) {
        // The trail that leaves the area without crossing the creek.
        k.part('patika')
        const trail = k.group()
        for (let i = 0; i < 6; i++) {
          const t = i / 6, u = (i + 1) / 6
          const from: P = [x + t * 1.0, ground(x + t * 1.0, z - t * .55) + .1, z - t * .55]
          const to: P = [x + u * 1.0, ground(x + u * 1.0, z - u * .55) + .1, z - u * .55]
          if (i % 2 === 0) k.rod(from, to, .04, mint, trail)
        }
      }
      return { pad, focus, alert, fine, y }
    })
    k.part('barinak')
    const shelter = k.group()
    const tentModel = tent(k)
    shelter.add(tentModel)
    tentModel.scale.setScalar(.72)
    k.part('su-kabi')
    const can = k.group()
    k.cylinder(0, .2, 0, .17, .19, .4, aqua, can, 14)
    k.cylinder(0, .43, 0, .18, .18, .06, brass, can, 14)
    k.part('atik')
    const waste = k.group()
    k.box(0, .17, 0, .36, .34, .32, wood, waste)
    k.box(0, .36, 0, .4, .05, .36, steel, waste)
    k.part('cikis')
    const exit = k.group()
    k.cylinder(0, .45, 0, .025, .035, .9, steel, exit, 8)
    k.box(.19, .78, 0, .36, .2, .04, red, exit)
    k.label('ÇIKIŞ', 0, 1.12, 0, .62, exit)
    const pieces = [shelter, can, waste, exit]
    k.part('kiyi')
    const trouble = k.sign(0, 0, 0, .4)
    const pick = ring(.34, .03, brass, [0, .03, 0], k.root)
    pick.rotation.x = Math.PI / 2
    k.part('yagmur')
    const drops = Array.from({ length: 46 }, (_, i) => {
      const x = -4.3 + ((i * 37) % 86) / 10, z = -2.3 + ((i * 53) % 46) / 10
      const group = k.group(x, 2.2 + (i % 5) * .35, z)
      k.rod([0, 0, 0], [.05, -.32, .02], .012, cyan, group)
      // Each drop falls from 3.9 down to the ground under it, then starts again at the top.
      return { group, floor: elevation(x, z) + .3, start: (i * .37) % 1 }
    })
    k.part('not')
    const note = k.group(-3.2, elevation(-3.2, 1.6), 1.6)
    k.box(0, .08, 0, 1.48, .15, 1.04, bark, note)
    k.box(0, .163, 0, 1.33, .035, .9, ivory, note)
    k.label('NÖBET NOTU', 0, .55, .41, 1.5, note)
    k.part('kiyi')
    if (night) k.sphere(3.15, 3.35, -2.05, .24, ivory).scale.z *= .7
    return (view: BenchView) => {
      const rain = view.shown[4]
      water(rain * .59, view.seconds)
      const [tool, focus, issue, handed] = view.extra
      view.live = rain > .5
      for (const { group, floor, start } of drops) {
        group.visible = rain > .5
        const top = 3.9, fall = (start + view.seconds * 2.6 / (top - floor)) % 1
        group.position.y = top - (top - floor) * fall
      }
      const sites = view.values.slice(0, 4)
      // Above the flood line, so a problem under water is still marked.
      const flood = .47 + 1.01 * .62 - .02
      pads.forEach(({ focus: marker, alert, fine, y }, index) => {
        marker.visible = index === focus
        alert.visible = view.values[4] > 0 && issue >= 0 && sites[issue] === index
        alert.position.y = Math.max(.08, flood - y + .04)
        alert.scale.setScalar(1 + .12 * view.miss)
        fine.visible = view.solved > .5 && sites.includes(index)
      })
      const where = issue >= 0 && view.values[4] > 0 ? places[sites[issue]] : undefined
      if (where) {
        trouble.sprite.position.set(where[0], Math.max(ground(...where), flood) + 1.55, where[1])
        trouble.set(['BARINAK', 'İÇME SUYU', 'ATIK', 'ÇIKIŞ'][issue] + ' · SORUN', 'bad')
      } else trouble.set('')
      // Pieces sharing a site make room for each other as the moved piece arrives.
      const moving = view.progress.slice(0, 4)
      const step = Math.min(...moving)
      const before = arrange(sites.map((site, role) => moving[role] < 1 ? Math.round(view.from[role]) : site))
      const after = arrange(sites)
      const spot = (role: number, spots: [number, number, number][], site: number): [number, number, number] => {
        const [px, pz] = places[site]
        const [dx, dz] = spots[role]
        return [px + dx, ground(px + dx, pz + dz), pz + dz]
      }
      pieces.forEach((piece, role) => {
        const from = spot(role, before, moving[role] < 1 ? Math.round(view.from[role]) : sites[role])
        const to = spot(role, after, sites[role])
        const t = moving[role] < 1 ? view.progress[role] : step
        const [x, y, z] = from.map((value, axis) => value + (to[axis] - value) * t)
        const size = before[role][2] + (after[role][2] - before[role][2]) * t
        const hop = view.from[role] !== view.values[role] ? Math.sin(Math.PI * view.progress[role]) * .55 : 0
        piece.position.set(x, y + hop + (tool === role ? .14 : 0), z)
        piece.scale.setScalar(pieceScale[role] * size)
        piece.rotation.y = role === 0 ? -.32 : 0
      })
      pick.visible = tool >= 0
      if (tool >= 0) pick.position.set(pieces[tool].position.x, pieces[tool].position.y + .02, pieces[tool].position.z)
      note.visible = handed > 0
    }
  }
}

const heat: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.3, 4.25, .28, '#785743')
  k.part('ocak')
  const hearth = coals(k, 1.55, .35, .82)
  k.part('alev')
  const burning = flame(k, hearth, .29, 1.3)
  k.part('siper')
  const shield = k.group(-1.15, .46, -.95)
  for (const x of [-1.04, 1.04]) {
    k.box(x, .83, 0, .12, 1.65, .15, bark, shield)
    k.box(x, .07, 0, .26, .14, .42, dark, shield)
  }
  for (let i = 0; i < 7; i++) k.box(0, .26 + i * .19, 0, 1.98, .174, .098, i % 2 ? wood : soil, shield)
  shield.rotation.y = -.2
  k.part('minder')
  const mat = k.group(-1.2, .46, .45)
  k.box(0, .06, 0, 1.92, .12, 1.2, muted, mat)
  for (let i = 0; i < 6; i++) k.box(0, .132, -.45 + i * .18, 1.86, .028, .024, ivory, mat)
  // The person keeping warm, and the two ways heat leaves: into the ground and with the wind.
  k.part('kisi')
  const person = k.group(-1.2, .5, .45)
  k.cylinder(0, .48, 0, .26, .34, .72, '#3f6b7a', person, 14)
  k.sphere(0, 1.02, 0, .2, '#d9b38c', person)
  k.part('kayip')
  const ground = k.group(-1.2, .55, .45)
  for (const x of [-.32, 0, .32]) k.rod([x, .1, .25], [x, -.25, .25], .045, red, ground)
  const windLoss = k.group(-1.2, 1.2, .45)
  for (const y of [-.25, .05]) k.rod([.3, y, 0], [1.0, y + .1, .2], .045, red, windLoss)
  k.part('ruzgar')
  const air = tube(k, [[-4.3, 1.6, -1.3], [-3.0, 1.55, -.6], [-1.9, 1.45, .2], [-.2, 1.3, .7], [1.4, 1.25, .5]], .02, steel)
  const open = latest(k)
  const breeze = marks(k, air, cyan, 10)
  // With the shield up, the wind is turned over its top and passes above the person.
  const over = tube(k, [[-4.3, 1.6, -1.3], [-3.0, 1.7, -1.25], [-1.6, 2.45, -1.0], [-.2, 2.6, -.3], [1.4, 2.3, .2]], .02, steel)
  const deflected = latest(k)
  const above = marks(k, over, cyan, 10)
  k.part('kivilcim')
  const sparks = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 1) / 10
    return k.sphere(1.55 + 2.55 * t, .9 + 1.3 * Math.sin(Math.PI * t), .35 + .95 * t, .07, '#f2a23c')
  })
  k.part('ot')
  const grassTuft = k.group(4.1, .46, 1.3)
  for (let i = 0; i < 7; i++) k.rod([0, 0, 0], [(i - 3) * .08, .42, (i % 3 - 1) * .07], .02, '#c9b25a', grassTuft)
  k.part('olcer')
  const gauge = k.group(3.55, .49, -1.2)
  k.box(0, .06, 0, .92, .12, .67, dark, gauge)
  k.box(0, 1.15, 0, .56, 2.1, .23, ivory, gauge)
  const column = k.box(0, 1, .155, .115, 1, .065, red, gauge)
  k.label('ISI KAYBI', 0, 2.45, .21, 1.3, gauge)
  return view => {
    const [wind, dry, guard, fire] = view.shown
    shield.scale.set(1, Math.max(.02, guard), 1)
    shield.visible = guard > .02
    mat.scale.set(1, .25 + .75 * dry, 1)
    mat.visible = dry > .02
    burning.g.visible = fire > .5
    burning.g.scale.setScalar(Math.max(.05, fire))
    burning.flicker(view.seconds)
    // The flame flickers, the wind carries its marks and sparks.
    view.live = view.values[0] > 0 || view.values[3] > 0
    ground.visible = dry < .5
    windLoss.visible = wind > .5 && guard < .5
    const sheltered = guard > .5
    breeze(wind > .5 && !sheltered, view.seconds)
    open.visible = wind > .5 && !sheltered
    above(wind > .5 && sheltered, view.seconds)
    deflected.visible = wind > .5 && sheltered
    sparks.forEach((spark, i) => {
      spark.visible = fire > .5 && wind > .5
      spark.scale.setScalar(.07 * (1 + .25 * Math.sin(i + view.seconds * 5)))
    })
    const loss = .3 + (1 - dry) * .8 + wind * (1 - guard) * .8
    column.scale.y = loss
    column.position.y = .2 + loss / 2
  }
}

const ember: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.43, 3.55, .28, '#6f5241')
  const trays = [-2.87, 0, 2.87].map((x, i) => {
    k.part(['tepsi-a', 'tepsi-b', 'tepsi-c'][i])
    return coals(k, x, 0, .73)
  })
  k.part('halka')
  const halos = trays.map(tray => {
    const halo = ring(.94, .04, brass, [0, .24, 0], tray)
    halo.rotation.x = Math.PI / 2
    return halo
  })
  ;['A', 'B', 'C'].forEach((name, i) => k.assign(['tepsi-a', 'tepsi-b', 'tepsi-c'][i], k.label(name + ' ÖRNEĞİ', 0, .47, 1.04, 1.5, trays[i])))
  k.part('duman')
  const vapor = Array.from({ length: 6 }, (_, i) => {
    const part = k.sphere(0, .4 + i * .2, 0, .12, '#8b9a8b', trays[0])
    const material = own(part)
    material.transparent = true
    material.opacity = .2
    material.depthWrite = false
    return part
  })
  k.part('alev')
  const burning = flame(k, trays[1], .29, 1.26)
  k.part('koz')
  k.cylinder(0, .353, 0, .24, .32, .083, red, trays[2], 12)
  const center = k.cylinder(0, .4, 0, .136, .15, .034, brass, trays[2], 12)
  own(center).emissive.set('#b54e20')
  k.part('tahta')
  const record = k.sign(0, 2.35, .4, .4)
  const records = ['Kararmış toz, köz yok', 'Köz', 'Alev']
  return view => {
    const [sample, written] = view.values
    halos.forEach((halo, i) => {
      halo.visible = i === sample
      ;(halo.material as MeshStandardMaterial).color.set(view.solved > .5 ? mint : brass)
    })
    // The flame on the middle tray always burns and the smoke over the first one drifts.
    view.live = true
    burning.flicker(view.seconds)
    vapor.forEach((part, i) => part.position.set(Math.sin(i * 1.7) * .15, .45 + i * .2 + .05 * Math.sin(view.seconds + i), 0))
    const x = blend(view, 0, value => [-2.87 + 2.87 * value, 2.35, .4])
    record.sprite.position.set(...x)
    record.set('DEFTER · ' + records[written], view.solved > .5 ? 'good' : 'note')
  }
}

const stock: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.4, 4.17)
  const scale = 30
  k.part('giris')
  const input = reservoir(k, -2.8, -.53, 'GİRİŞ', 0, .61, 1.62)
  k.part('stok')
  const main = reservoir(k, 0, -.53, 'STOK', 0, .78, 2.01)
  k.part('kullanim')
  const output = reservoir(k, 2.77, -.53, 'KULLANIM', 0, .61, 1.62)
  const mainLiquid = own(main.liquid)
  k.part('giris-boru')
  tube(k, [[-2.25, .87, -.13], [-1.84, .86, .27], [-1.2, .86, .26], [-.55, .83, -.06]], .059, steel)
  k.part('cikis-boru')
  tube(k, [[.56, .85, -.08], [1.16, .85, .31], [1.8, .85, .31], [2.24, .85, -.08]], .059, steel)
  // The measured 10 L, marked on the stock can: the ledger must land on this line.
  k.part('olcu')
  const measured = ring(.86, .03, mint, [0, .3 + 2.01 * 10 / scale + .45, -.53], k.root)
  measured.rotation.x = Math.PI / 2
  k.label('ÖLÇÜLEN 10 L', -1.25, .3 + 2.01 * 10 / scale + .45, .3, 1.5)
  k.part('giris')
  const added = k.sign(-2.8, 2.95, -.53, .4)
  k.part('stok')
  const left = k.sign(0, 3.4, -.53, .4)
  k.part('kullanim')
  const used = k.sign(2.77, 2.95, -.53, .4)
  return view => {
    const [start, plus, minus] = view.shown
    const rest = start + plus - minus
    input.fill(plus / 20)
    main.fill(Math.max(0, rest) / scale)
    output.fill(minus / scale)
    mainLiquid.color.set(rest < 0 ? red : aqua)
    const [a, b, c] = view.values
    const exact = a + b - c
    added.set('+' + b + ' L')
    used.set('−' + c + ' L')
    left.set(a + ' + ' + b + ' − ' + c + ' = ' + exact + ' L', exact === 10 ? (view.solved > .5 ? 'good' : 'plain') : exact < 0 ? 'bad' : 'plain')
  }
}

export default {
  'ilk-72-saat/gozlem': observation,
  'ilk-72-saat/su': water,
  'ilk-72-saat/barinak': campScene('practice'),
  'ilk-72-saat/ates': heat,
  'ilk-72-saat/surtnme': ember,
  'ilk-72-saat/stok': stock,
  'ilk-72-saat/ilk-gece': campScene('transfer'),
} satisfies Record<string, BenchExhibit>
