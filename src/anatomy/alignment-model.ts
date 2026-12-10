import {
  AmbientLight, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Scene, Shape, Path, SphereGeometry,
  SRGBColorSpace, Vector3, type BufferGeometry, type Material,
} from 'three'

const bearingX = 60
const dialX = 57
const dialY = 91
const dialFront = 33
const alongBed = new Vector3(1, 0, 0)
/** Shaft centre height in model units for a bearing height in millimetres. */
const alignmentHeight = (mm: number) => 18 + mm * 1.65

export function makeAlignmentModel() {
  const scene = new Scene()
  const objects = new Group()
  scene.add(objects)
  const geometries = new Set<BufferGeometry>()
  const textures: CanvasTexture[] = []
  const materials = {
    enamel: new MeshStandardMaterial({ color: 0x284b42, roughness: .36, metalness: .26 }),
    iron: new MeshStandardMaterial({ color: 0x485761, roughness: .43, metalness: .52 }),
    edge: new MeshStandardMaterial({ color: 0x829293, roughness: .27, metalness: .49 }),
    steel: new MeshStandardMaterial({ color: 0xaab9c2, roughness: .24, metalness: .38 }),
    black: new MeshStandardMaterial({ color: 0x181f22, roughness: .62 }),
    brass: new MeshStandardMaterial({ color: 0xaf7337, roughness: .30, metalness: .33 }),
    gold: new MeshStandardMaterial({ color: 0xe4b873, roughness: .31, metalness: .37 }),
    dial: new MeshStandardMaterial({ color: 0xf2dfb3, roughness: .52 }),
    needle: new MeshBasicMaterial({ color: 0xb13b30 }),
    rubber: new MeshStandardMaterial({ color: 0x1d2629, roughness: .88 }),
  }
  const materialsToDispose: Material[] = Object.values(materials)

  function mesh(geometry: BufferGeometry, material: Material, parent: Group, x: number, y: number, z: number) {
    const part = new Mesh(geometry, material)
    part.position.set(x, y, z)
    geometries.add(geometry)
    parent.add(part)
    return part
  }
  function box(parent: Group, x: number, y: number, z: number, width: number, height: number, depth: number, material: Material) {
    return mesh(new BoxGeometry(width, height, depth), material, parent, x, y, z)
  }
  function cylinder(parent: Group, x: number, y: number, z: number, radius: number, height: number, material: Material, axis: 'x' | 'y' | 'z' = 'y', segments = 36) {
    const part = mesh(new CylinderGeometry(radius, radius, height, segments), material, parent, x, y, z)
    if (axis === 'x') part.rotation.z = Math.PI / 2
    if (axis === 'z') part.rotation.x = Math.PI / 2
    return part
  }
  function ring(parent: Group, x: number, outer: number, inner: number, depth: number, material: Material, bevel = .34) {
    const profile = new Shape()
    profile.absarc(0, 0, outer, 0, 2 * Math.PI, false)
    const hole = new Path()
    hole.absarc(0, 0, inner, 0, 2 * Math.PI, true)
    profile.holes.push(hole)
    const geometry = new ExtrudeGeometry(profile, { depth, curveSegments: 26, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 })
    geometry.translate(0, 0, -depth / 2)
    geometry.rotateY(Math.PI / 2)
    return mesh(geometry, material, parent, x, 0, 0)
  }
  function bolt(parent: Group, x: number, y: number, z: number) {
    cylinder(parent, x, y + .25, z, 3.25, .5, materials.edge, 'y', 16)
    cylinder(parent, x, y + 1.12, z, 2.32, 1.2, materials.steel, 'y', 6)
  }
  function decal(width: number, height: number, draw: (ink: CanvasRenderingContext2D, w: number, h: number) => void) {
    const art = document.createElement('canvas')
    art.width = 512
    art.height = Math.round(512 * height / width)
    const ink = art.getContext('2d')!
    draw(ink, art.width, art.height)
    const map = new CanvasTexture(art)
    map.colorSpace = SRGBColorSpace
    textures.push(map)
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
    materialsToDispose.push(material)
    return material
  }

  const shadow = decal(294, 130, (ink, w, h) => {
    ink.scale(w, h)
    const fade = ink.createRadialGradient(.5, .5, .15, .5, .5, .5)
    fade.addColorStop(0, '#101815a6')
    fade.addColorStop(1, '#10181500')
    ink.fillStyle = fade
    ink.fillRect(0, 0, 1, 1)
  })
  mesh(new PlaneGeometry(294, 130), shadow, objects, 0, -6.6, 0).rotation.x = -Math.PI / 2

  // The twin rails share a heavy, ribbed bed. Each fastener sits on its own washer.
  box(objects, 0, 3, 0, 248, 6, 109, materials.enamel)
  box(objects, 0, 7, 0, 244, 2, 105, materials.edge)
  box(objects, 0, -1, 0, 242, 2, 103, materials.iron)
  for (const x of [-105, 105]) for (const z of [-41, 41]) {
    cylinder(objects, x, -3, z, 7, 3, materials.edge)
    cylinder(objects, x, -5.5, z, 7.6, 2, materials.rubber)
    bolt(objects, x, 8, z)
  }
  for (const z of [-27, 27]) {
    box(objects, 0, 9.8, z, 215, 3.6, 8, materials.iron)
    box(objects, 0, 12, z, 210, .8, 5.8, materials.edge)
    for (const x of [-99, 99]) bolt(objects, x, 12.4, z)
    for (const x of [-78, -42, 0, 42, 78]) box(objects, x, 10.5, z - 4.6, 10, 1.7, 1.2, materials.black)
  }
  box(objects, 0, 8.3, 40, 181, .6, 5, materials.brass)
  const ruler = decal(177, 4, (ink, w, h) => {
    ink.strokeStyle = '#221b13'
    ink.lineWidth = 1.7
    for (let i = 0; i <= 40; i++) {
      const x = 5 + i * (w - 10) / 40
      ink.beginPath()
      ink.moveTo(x, h)
      ink.lineTo(x, i % 5 === 0 ? 0 : h * .55)
      ink.stroke()
    }
  })
  mesh(new PlaneGeometry(177, 4), ruler, objects, 0, 8.62, 40).rotation.x = -Math.PI / 2
  box(objects, -57, 3.1, 55, 67, 4, 1.2, materials.brass)
  const plate = decal(65, 3.4, (ink, w, h) => {
    ink.fillStyle = '#241d14'
    ink.textAlign = 'center'
    ink.textBaseline = 'middle'
    ink.font = 'bold 18px sans-serif'
    ink.fillText('ATÖLYE  /  MİL HİZALAMA', w / 2, h / 2)
  })
  mesh(new PlaneGeometry(65, 3.4), plate, objects, -57, 3.1, 55.62)

  function bearing(x: number, adjustable: boolean) {
    box(objects, x, 14.5, 0, 38, 4.2, 63, materials.iron)
    for (const dx of [-13, 13]) for (const z of [-27, 27]) bolt(objects, x + dx, 16.6, z)
    const housing = new Group()
    const head = new Group()
    const race = new Group()
    const collar = new Group()
    objects.add(housing)
    housing.position.x = x
    housing.add(head, race, collar)
    const outside = adjustable ? materials.brass : materials.iron
    box(housing, 0, -17.5, 0, 26, 5, 36, outside)
    ring(head, 0, 16, 11.7, 17.8, outside, .72)
    ring(head, -9.4, 14.6, 11.6, 1.1, materials.edge)
    ring(head, 9.4, 14.6, 11.6, 1.1, materials.edge)
    ring(race, 0, 11.55, 9.7, 7.5, materials.steel, .10)
    ring(race, 0, 7.7, 6.15, 7.5, materials.steel, .14)
    const ball = new SphereGeometry(1.18, 12, 8)
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * 2 * i / 10
      mesh(ball, materials.steel, race, 0, 8.74 * Math.sin(a), 8.74 * Math.cos(a))
    }
    ring(collar, 10.4, 11.5, 6.55, 1.55, materials.black, .13)
    ring(collar, 11.6, 9.0, 6.55, .6, materials.gold, .09)
    ring(head, -10.6, 11.4, 6.55, .95, materials.black, .10)
    const lift = box(objects, x, 0, 0, 24, 1, 26, materials.edge)
    return { housing, race, collar, lift }
  }
  const left = bearing(-bearingX, false)
  const right = bearing(bearingX, true)
  const shaft = new Group()
  objects.add(shaft)
  cylinder(shaft, 0, 0, 0, 4.15, 199, materials.steel, 'x', 44)
  cylinder(shaft, -100, 0, 0, 7.5, 4, materials.iron, 'x')
  cylinder(shaft, -104, 0, 0, 13.7, 5.6, materials.brass, 'x')
  cylinder(shaft, -107, 0, 0, 11.9, 1.1, materials.gold, 'x')
  cylinder(shaft, -108, 0, 0, 4.8, 1.1, materials.iron, 'x', 6)
  cylinder(shaft, 101, 0, 0, 4.6, 3.4, materials.edge, 'x')

  const knob = cylinder(objects, 60, 24, 27, 7.5, 5, materials.brass, 'y', 32)
  const knurl = new Group()
  objects.add(knurl)
  knurl.position.copy(knob.position)
  for (let i = 0; i < 24; i++) {
    const angle = 2 * Math.PI * i / 24
    const flute = box(knurl, Math.cos(angle) * 7.42, 0, Math.sin(angle) * 7.42, 1.4, 4.1, .6, materials.gold)
    flute.rotation.y = -angle
  }

  // A separate stand keeps the dial fixed. Its spring probe meets the moving right saddle.
  box(objects, 20, 12, -38, 24, 8, 22, materials.enamel)
  bolt(objects, 12, 16, -38)
  bolt(objects, 28, 16, -38)
  cylinder(objects, 20, 50, -38, 5, 70, materials.steel)
  cylinder(objects, 20, 76, -38, 7.4, 12, materials.iron)
  box(objects, 38, 78, -38, 35, 8, 11, materials.edge)
  box(objects, dialX, 80, -10, 9, 7, 54, materials.iron)
  cylinder(objects, dialX, dialY, 23.7, 17.65, 12.7, materials.iron, 'z', 56)
  cylinder(objects, dialX, dialY, 30.3, 17.65, 2.6, materials.brass, 'z', 56)
  cylinder(objects, dialX, dialY, 31.8, 15.7, 1, materials.dial, 'z', 56)
  const scale = decal(30.6, 30.6, (ink, w, h) => {
    const cx = w / 2, cy = h / 2
    ink.strokeStyle = '#38332c'
    ink.fillStyle = '#38332c'
    ink.lineWidth = 3
    ink.textAlign = 'center'
    ink.textBaseline = 'middle'
    ink.font = 'bold 21px sans-serif'
    for (let n = -12; n <= 12; n++) {
      const a = n * .19
      const end = w * .45
      const start = end - (n % 6 === 0 ? 23 : 10)
      ink.beginPath()
      ink.moveTo(cx + Math.sin(a) * start, cy - Math.cos(a) * start)
      ink.lineTo(cx + Math.sin(a) * end, cy - Math.cos(a) * end)
      ink.stroke()
      if (n % 6 === 0) ink.fillText(String(n), cx + Math.sin(a) * (start - 21), cy - Math.cos(a) * (start - 21))
    }
    ink.font = 'bold 23px sans-serif'
    ink.fillText('mm', cx, cy + 95)
  })
  mesh(new PlaneGeometry(30.6, 30.6), scale, objects, dialX, dialY, 32.32)
  const hand = new Group()
  hand.position.set(dialX, dialY, dialFront)
  objects.add(hand)
  box(hand, 0, 5.15, 0, .8, 14.7, .33, materials.needle)
  cylinder(hand, 0, 0, .35, 1.3, .55, materials.brass, 'z', 24)
  cylinder(objects, dialX, 69, 23, 2.65, 10, materials.iron)
  const probe = cylinder(objects, dialX, 53, 23, 1.38, 1, materials.steel)
  const tip = cylinder(objects, dialX, 40, 23, 2.3, 1.1, materials.gold)
  const contact = box(objects, dialX, 40, 18, 11, 1.8, 14, materials.edge)

  scene.add(new AmbientLight(0xffead0, 1.38))
  const key = new DirectionalLight(0xffe4bd, 2.9)
  key.position.set(-120, 165, 170)
  const rim = new DirectionalLight(0xb8dce9, 2.3)
  rim.position.set(110, 100, -130)
  const front = new DirectionalLight(0xf0f3ed, .75)
  front.position.set(30, 18, 190)
  scene.add(key, rim, front)

  const shaftDirection = new Vector3()
  function pose(first: number, second: number, apart: number) {
    const a = alignmentHeight(first) + 3
    const b = alignmentHeight(second) + 3
    for (const [assembly, height] of [[left, a], [right, b]] as const) {
      assembly.housing.position.y = height
      const supportHeight = height - 20 - 16.6
      assembly.lift.scale.y = supportHeight
      assembly.lift.position.y = 16.6 + supportHeight / 2
    }
    shaft.position.y = (a + b) / 2
    const rise = (b - a) / (bearingX * 2)
    shaftDirection.set(1, rise, 0).normalize()
    shaft.quaternion.setFromUnitVectors(alongBed, shaftDirection)
    const slope = Math.atan(rise)
    for (const [part, distance] of [[right.race, 24], [right.collar, 47]] as const) {
      const offset = distance * apart
      part.position.set(offset, offset * rise, 0)
      part.rotation.z = slope * apart
    }
    hand.rotation.z = -(second - first) * .19
    knob.rotation.y = knurl.rotation.y = second * .45
    contact.position.y = b - 7.15
    tip.position.y = contact.position.y + 1.45
    const exposed = 64 - tip.position.y
    probe.scale.y = exposed
    probe.position.y = tip.position.y + exposed / 2
  }

  return { scene, pose, dispose() {
    geometries.forEach(geometry => geometry.dispose())
    materialsToDispose.forEach(material => material.dispose())
    textures.forEach(texture => texture.dispose())
  } }
}
