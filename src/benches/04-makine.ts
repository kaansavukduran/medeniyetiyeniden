// "Kendin dene" scenes of chapter 4. The shaft alignment page keeps its own model (src/anatomy).
// Contract: README.md, "Kendin dene sahneleri".
import type { BenchExhibit } from '../exhibits/kit'
import { meshed, phase } from '../exhibits/motion'
import { axisMesh, bolt, colors as c, dial, gear, moduleRadius, mount, openCollar, rail, stretch, table } from '../exhibits/mechanical'

type Group = ReturnType<Parameters<BenchExhibit>[0]['group']>
const turn = Math.PI * 2

const lever: BenchExhibit = k => {
  k.part('tezgah')
  table(k, c.walnut)
  mount(k, 0, 0, 2.2, 2.57)
  const pivotY = 1.72
  k.part('ayak')
  for (const side of [-1, 1]) {
    const z = side * .77
    k.rod([-.71, .58, z], [0, pivotY, z], .184, c.greenDark)
    k.rod([.71, .58, z], [0, pivotY, z], .184, c.greenDark)
  }
  k.part('pim')
  k.rod([0, pivotY, -1.05], [0, pivotY, 1.06], .16, c.brass)
  k.part('kol')
  const beam = k.group(0, pivotY, 0)
  k.box(0, 0, 0, 7.1, .16, .49, c.oak, beam)
  k.box(0, .093, 0, 7.05, .056, .43, c.wood, beam)
  // One mark per centimetre of arm on each side of the pivot.
  for (let i = -8; i <= 8; i++) k.box(i * .43, .13, .16, .02, .01, i ? .07 : .12, c.charcoal, beam)
  const hanger = (tint: string) => {
    const group = k.group()
    k.box(0, .025, 0, .3, .2, .5, c.greenDark, group)
    k.rod([0, -.1, 0], [0, -.45, 0], .05, c.brass, group)
    const weight = k.group(0, -.45, 0, group)
    k.cylinder(0, -.25, 0, .3, .32, .5, tint, weight, 16)
    return { group, weight }
  }
  k.part('yuk')
  const load = hanger(c.copper)
  const loadSign = k.sign(0, 0, 0, .4)
  k.part('kuvvet')
  const effort = hanger(c.greenLight)
  const effortSign = k.sign(0, 0, 0, .4)
  k.part('gosterge')
  const gauge = dial(k, 3.6, 1.8, -1.35, 'N·cm')
  mount(k, 3.6, -1.35, 1.16, 1.05)
  return view => {
    const [weight, loadArm, effortArm, force] = view.shown
    const net = force * effortArm - weight * loadArm
    const slope = -Math.tanh(net / 10) * .22
    beam.rotation.z = slope
    const place = (part: Group, x: number) => part.position.set(x * Math.cos(slope), pivotY + x * Math.sin(slope), 0)
    place(load.group, -loadArm * .43)
    place(effort.group, effortArm * .43)
    load.weight.scale.set(1, .35 + weight / 12, 1)
    effort.weight.scale.set(1, .35 + force / 12, 1)
    const [w, a, b, f] = view.values
    loadSign.sprite.position.set(load.group.position.x, load.group.position.y + .75, .3)
    effortSign.sprite.position.set(effort.group.position.x, effort.group.position.y + .75, .3)
    loadSign.set(w + ' N × ' + a + ' cm', view.solved > .5 ? 'good' : 'plain')
    effortSign.set(f + ' N × ' + b + ' cm', view.solved > .5 ? 'good' : 'plain')
    gauge(net)
  }
}

const gears: BenchExhibit = k => {
  k.part('tezgah')
  table(k, c.walnut)
  mount(k, -.3, 0, 7.6, 4.17)
  const leftX = -2.45
  // The wheels at 72 % of the guided scene's size, so the largest pair still fits the table.
  const size = .72
  const pedestal = (x: number) => {
    const group = k.group(x, 0, 0)
    k.cylinder(0, .7, 0, .38, .53, .26, c.greenDark, group, 20)
    k.cylinder(0, .94, 0, .22, .26, .27, c.steel, group, 20)
    return group
  }
  k.part('giris-yatak')
  pedestal(leftX)
  k.part('cikis-yatak')
  const rightPost = pedestal(0)
  // Every wheel the dials offer, made once; the chosen pair is shown.
  const inputs = new Map<number, Group>()
  const outputs = new Map<number, Group>()
  k.part('giris-disli')
  for (let teeth = 8; teeth <= 24; teeth += 2) inputs.set(teeth, gear(k, leftX, teeth, c.brass))
  k.part('cikis-disli')
  for (let teeth = 12; teeth <= 32; teeth += 2) outputs.set(teeth, gear(k, 0, teeth, c.greenLight))
  for (const wheel of [...inputs.values(), ...outputs.values()]) wheel.scale.setScalar(size)
  k.part('kol')
  const crank = k.group(leftX, 0, 0)
  k.rod([0, 1.5, 0], [.5, 1.5, 0], .06, c.steel, crank)
  k.cylinder(.5, 1.62, 0, .09, .12, .24, c.walnut, crank, 14)
  k.part('giris-disli')
  const inputSign = k.sign(leftX, 2.45, .4, .4)
  k.part('cikis-disli')
  const outputSign = k.sign(0, 2.75, .4, .4)
  // The crank keeps turning the input slowly, one turn in about eight seconds; the pair stays in mesh.
  const drive = phase()
  return view => {
    const [inTeeth, outTeeth] = view.values
    view.live = true
    const turns = view.shown[2] + drive(view.seconds, .12)
    const rightX = leftX + (inTeeth + outTeeth) * moduleRadius * size
    rightPost.position.x = rightX
    for (const [teeth, wheel] of inputs) {
      wheel.visible = teeth === inTeeth
      wheel.rotation.y = meshed(turns, teeth, outTeeth).input
    }
    for (const [teeth, wheel] of outputs) {
      wheel.visible = teeth === outTeeth
      wheel.position.x = rightX
      wheel.rotation.y = meshed(turns, inTeeth, teeth).output
    }
    crank.rotation.y = turns * turn
    crank.position.x = leftX
    inputSign.set(inTeeth + ' diş · ' + format(view.values[2]) + ' tur')
    outputSign.set(outTeeth + ' diş · ' + format(view.values[2] * inTeeth / outTeeth) + ' tur', view.solved > .5 ? 'good' : 'plain')
    outputSign.sprite.position.x = rightX
  }
}
const format = (value: number) => (Math.round(value * 100) / 100).toLocaleString('tr-TR')

const maintenance: BenchExhibit = k => {
  k.part('tezgah')
  table(k)
  mount(k, -2, -.14, 3.86, 2.09)
  rail(k, -2, -.77, 3.66)
  rail(k, -2, .48, 3.68)
  k.part('dayanak')
  for (const x of [-3.45, -.57]) k.box(x, .976, -.14, .44, .69, .91, c.greenDark)
  k.part('yatak')
  const lifted = k.group(-.57, 1.32, -.14)
  openCollar(0, 0, 0, .237, .078, c.greenLight, lifted)
  openCollar(-3.45, 1.32, -.14, .237, .078, c.greenLight, k.root)
  k.part('altlik')
  const shim = k.box(-.57, 1.251, -.14, .55, .055, .93, c.bright)
  k.part('mil')
  const shaft = axisMesh(k, .105, c.brass)
  k.part('rotor')
  const rotor = k.group(-2.43, 1.32, -.14)
  const disk = k.cylinder(0, 0, 0, .41, .41, .235, c.copper, rotor, 26)
  disk.rotation.z = Math.PI / 2
  k.box(.132, .25, 0, .043, .23, .11, c.bright, rotor)
  // The cover that rubs on the rotor: removed when the reader takes it off.
  k.part('kapak')
  const cover = k.group(-2.43, 1.32, -.14)
  openCollar(0, 0, 0, .577, .11, c.steel, cover, Math.PI)
  k.box(0, .59, 0, .37, .08, .32, c.green, cover)
  bolt(k, 0, .64, 0, cover)
  k.part('yag')
  const oil = Array.from({ length: 6 }, (_, i) => k.sphere(-3.3 + i * .48, 1.44, -.06, .06, '#d6a43a'))
  k.part('cizelge')
  const chart = k.group(2.34, 1.99, -.33)
  k.box(0, 0, 0, 2.72, 2.03, .14, c.oak, chart)
  k.box(0, .011, .086, 2.5, 1.85, .051, c.cream, chart)
  k.box(-1.31, -.98, -.06, .16, .89, .16, c.charcoal, chart)
  k.box(1.31, -.98, -.06, .16, .89, .16, c.charcoal, chart)
  k.label('10 sn', .68, -.7, .133, .8, chart)
  for (let count = 0; count <= 5; count++) k.box(0, -.59 + count * .238, .115, 1.96, .015, .009, c.wood, chart)
  const initial = axisMesh(k, .031, c.green, chart)
  const repeated = axisMesh(k, .035, c.red, chart)
  const start: [number, number, number] = [-.98, -.59, .153]
  const tick = (count: number): [number, number, number] => [.98, -.59 + count * .11, .153]
  const result = k.sign(2.34, 3.35, -.3, .4)
  const spin = phase()
  return view => {
    const [off, support, oiled] = view.shown
    const raised = .28 * support
    lifted.position.y = 1.32 + raised
    shim.scale.y = Math.max(.001, raised)
    shim.position.y = 1.251 + raised / 2
    shim.visible = raised > .002
    stretch(shaft, [-3.77, 1.32, -.14], [-.29, 1.32 + raised, -.14])
    rotor.position.y = 1.32 + raised * .38
    // Taken off, the cover is set down on the table in front of the machine.
    cover.position.set(-2.43 - off * .45, (1.32 + raised * .38) * (1 - off) + .66 * off + Math.sin(Math.PI * off) * .5, -.14 + off * 1.6)
    oil.forEach((drop, i) => {
      drop.visible = oiled > .5
      drop.position.y = 1.44 + raised * (i / 5)
    })
    const [a, b, o] = view.values
    const turns = 4 + a * 4 + b + o * 2
    stretch(initial, start, tick(4))
    stretch(repeated, start, tick(4 + (turns - 4) * Math.min(1, Math.min(...view.progress))))
    // The rotor runs on at the measured speed: `turns` turns in ten seconds.
    view.live = true
    rotor.rotation.x = spin(view.seconds, turns / 10 * turn)
    const changed = a + b + o
    result.set('Önce 4 tur · Sonra ' + turns + ' tur', changed === 1 ? (view.solved > .5 ? 'good' : 'plain') : changed ? 'bad' : 'plain')
  }
}

export default {
  'cark-makine/kaldirac': lever,
  'cark-makine/disli-orani': gears,
  'cark-makine/bakim': maintenance,
} satisfies Record<string, BenchExhibit>
