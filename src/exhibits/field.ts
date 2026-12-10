import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry,
  Mesh, MeshStandardMaterial, Shape, TorusGeometry, TubeGeometry, Vector3, type Object3D,
} from 'three'
import type { Exhibit } from './kit'

type Kit = Parameters<Exhibit>[0]
type P = [number, number, number]
const bark = '#614132'
const wood = '#936346'
const soil = '#a98152'
const dark = '#263b31'
const muted = '#48634f'
const grass = '#78965e'
const fern = '#617d54'
const mint = '#ace1c6'
const copper = '#ac633f'
const brass = '#d9ad54'
const ivory = '#f1dfb8'
const steel = '#829b93'
const red = '#bf4f37'
const aqua = '#509e9b'
const cyan = '#7acbca'

const clamp = (v: number) => Math.max(0, Math.min(1, v))
function interp(a: number, b: number, v: number) {
  const t = clamp(v)
  return a + (b - a) * t * t * (3 - 2 * t)
}
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 0x100000000
  }
}
function tag<T extends Object3D>(object: T, stage: number) {
  object.userData.step = stage
  return object
}
function move(object: Object3D, from: P, to: P, t: number) {
  object.position.set(interp(from[0], to[0], t), interp(from[1], to[1], t), interp(from[2], to[2], t))
}
function curve(points: P[]) { return new CatmullRomCurve3(points.map(p => new Vector3(...p))) }
function tube(k: Kit, points: P[], radius: number, color: string, parent = k.root) {
  const shape = curve(points)
  parent.add(new Mesh(new TubeGeometry(shape, Math.max(12, points.length * 6), radius, 6), new MeshStandardMaterial({ color })))
  return shape
}
function ring(radius: number, thickness: number, color: string, point: P, parent: Object3D) {
  const mesh = new Mesh(new TorusGeometry(radius, thickness, 7, 24), new MeshStandardMaterial({ color, roughness: .4 }))
  mesh.position.set(...point)
  parent.add(mesh)
  return mesh
}
function feet(k: Kit, x: number, z: number, w: number, d: number) {
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    k.cylinder(x + a * (w / 2 - .18), .12, z + b * (d / 2 - .18), .12, .16, .24, dark)
  }
}
function board(k: Kit, width: number, depth: number, y = .29, color = wood) {
  feet(k, 0, 0, width, depth)
  k.box(0, y, 0, width, .31, depth, color)
  k.box(0, y + .165, 0, width - .16, .02, depth - .16, soil)
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const cx = x * (width / 2 - .2)
    const cz = z * (depth / 2 - .2)
    k.cylinder(cx, y + .187, cz, .064, .064, .025, brass)
    k.box(cx, y + .201, cz, .069, .012, .014, dark)
  }
}

const riverX = (z: number) => -.29 + .59 * Math.sin(.86 * z - .35) - .22 * Math.cos(1.38 * z)
const bankDistance = (x: number,z: number) => Math.abs(x-riverX(z))
const elevation = (x: number, z: number) => {
  const d = bankDistance(x,z)
  const shore = interp(.39, 1.52, (d-.61)/1.69)
  const bluff = interp(0, .53, (d-2.23)/2.4)
  return shore + bluff + (d > 1 ? .055 * Math.sin(4.7*x + z)*Math.cos(z*3.3) : 0)
}
function terrainMaterial(k: Kit) {
  k.box(0, .08, 0, 9.63, .16, 5.42, '#54473a')
  k.box(0, .19, 0, 9.52, .19, 5.32, '#766048')
  k.box(0, .319, 0, 9.42, .12, 5.24, '#ad8d62')
  for (const x of [-4.63, 4.63]) k.box(x, .22, 0, .18, .13, 5.15, dark)
}
function terrainSection(k: Kit, sides: P[][]) {
  const vertices: number[] = []
  const colors: number[] = []
  const tint = ['#896542','#ae8558','#a68a5c','#748851'].map(hex=>new Color(hex))
  const layers = ([x,y,z]: P) => {
    const height = y-.371
    const seams = .046*Math.sin(x*1.6+z*.5)
    return [.371,.371+height*(.42+seams),.371+height*(.76+seams*.6),.371+height*.94,y]
  }
  for (const edge of sides) {
    for (let i=0; i<edge.length-1; i++) {
      const a = edge[i], b = edge[i+1]
      const ay = layers(a), by = layers(b)
      for (let stratum=0; stratum<tint.length; stratum++) {
        const start: P = [a[0],ay[stratum],a[2]]
        const startTop: P = [a[0],ay[stratum+1],a[2]]
        const end: P = [b[0],by[stratum],b[2]]
        const endTop: P = [b[0],by[stratum+1],b[2]]
        const color = stratum===3 && bankDistance(a[0],a[2])<1.34 ? tint[2] : tint[stratum]
        const tone = .92+.11*Math.sin(a[0]*7.2+a[2]*5.75)
        vertices.push(...start,...end,...startTop,...startTop,...end,...endTop)
        for (let j=0; j<6; j++) colors.push(color.r*tone,color.g*tone,color.b*tone)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(vertices),3))
  geometry.setAttribute('color',new BufferAttribute(new Float32Array(colors),3))
  geometry.computeVertexNormals()
  k.root.add(new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.92,side:DoubleSide})))
}
function shore(k: Kit, dry = false, lush = true) {
  // Bench scenes (src/benches) name the bank and the creek as two learnable parts.
  k.part('kiyi')
  terrainMaterial(k)
  const nx = 48
  const nz = 34
  const colors: number[] = []
  const vertices: number[] = []
  const indices: number[] = []
  const noise = random(lush ? 14 : 36)
  for (let zi = 0; zi <= nz; zi++) {
    const z = zi * 5.14 / nz - 2.57
    for (let xi = 0; xi <= nx; xi++) {
      const x = xi * 9.4 / nx - 4.7
      const y = elevation(x,z)
      const d = bankDistance(x,z)
      const tint = new Color(d < .9 ? '#906d53' : d < 1.3 ? '#bb9969' : lush ? grass : '#9a905f')
      tint.multiplyScalar(.89 + .18 * noise())
      vertices.push(x,y,z)
      colors.push(tint.r,tint.g,tint.b)
      if (xi < nx && zi < nz) {
        const i = zi * (nx + 1) + xi
        indices.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  geometry.computeVertexNormals()
  const top = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: .9, side: DoubleSide }))
  top.receiveShadow = true
  k.root.add(top)
  const alongX = (z: number) => Array.from({length:nx+1},(_,i): P => {
    const x = i*9.4/nx-4.7
    return [x,elevation(x,z),z]
  })
  const alongZ = (x: number) => Array.from({length:nz+1},(_,i): P => {
    const z = i*5.14/nz-2.57
    return [x,elevation(x,z),z]
  })
  // Continue the sediment strata around every edge for the rotatable specimen.
  terrainSection(k,[alongX(2.57),alongX(-2.57),alongZ(4.7),alongZ(-4.7)])
  for (let i = 0; i < (lush ? 52 : 32); i++) {
    const z = noise() * 4.98 - 2.49
    const x = noise() * 8.95 - 4.48
    const y = elevation(x,z)
    const radius = .055 + noise() * .15
    if (bankDistance(x,z) < 1.02 || i % 3 === 0) {
      const stone = k.sphere(x, y + .05, z, radius, i % 4 ? '#6e786d' : '#c5b49a')
      stone.scale.set(radius*1.25,radius*.46,radius*.79)
      stone.rotation.y = noise() * 6
    } else if (lush && bankDistance(x,z) > 1.5 && z < -1.14) {
      const trunk = k.group(x, y, z)
      k.cylinder(0,.25,0,.039,.06,.5,bark,trunk,6)
      const h = .42 + noise() * .42
      k.cylinder(0,.3+h/2,0,.02,h*.52,h,i % 2 ? fern : muted,trunk,7)
      k.cylinder(0,.3+h*.84,0,.015,h*.4,h*.86,i % 2 ? grass : fern,trunk,7)
    } else {
      for (let blade = -1; blade <= 1; blade++) {
        k.rod([x,y,z],[x + blade*.075,y+.15+radius*.2,z-.06],.016,i % 2 ? grass : fern)
      }
    }
  }
  k.part('dere')
  const surface = new BufferGeometry()
  const count = 43
  const stream = new Float32Array(count * 6)
  const links: number[] = []
  for (let i = 0; i < count - 1; i++) links.push(i*2, i*2+2, i*2+1, i*2+1, i*2+2, i*2+3)
  const position = new BufferAttribute(stream, 3)
  surface.setAttribute('position', position)
  surface.setIndex(links)
  const body = new Mesh(surface, new MeshStandardMaterial({ color: aqua, roughness:.34, metalness:.17, transparent:true, opacity:.86, side:DoubleSide }))
  body.frustumCulled = false
  k.root.add(body)
  const sectionFinish = new MeshStandardMaterial({color:'#408f8c',roughness:.46,transparent:true,opacity:.64,side:DoubleSide,depthWrite:false})
  const waterSections = [-2.572,2.572].map(z=>{
    const section = new BufferGeometry()
    const vertices = new BufferAttribute(new Float32Array(count*6),3)
    section.setAttribute('position',vertices)
    section.setIndex(links)
    const mesh = new Mesh(section,sectionFinish)
    mesh.frustumCulled = false
    k.root.add(mesh)
    return {mesh,section,vertices,z}
  })
  const foam = Array.from({length:18}, (_,i) => {
    const mark = k.box(0, 0, 0, i % 2 ? .12 : .21, .012, .08, i % 3 === 0 ? ivory : cyan)
    mark.scale.z *= .46 + noise()
    return { mark, offset: noise() * 5.14, across: noise() * 1.45 - .725, velocity: .43 + noise() * .22 }
  })
  let previousY = -1
  let previousW = -1
  return (rise: number, seconds: number) => {
    const level = interp(.47, 1.48, rise)
    const width = interp(.91, 2.27, rise)
    body.visible = !dry || rise > .065
    waterSections.forEach(({mesh})=>{mesh.visible=body.visible})
    if (level !== previousY || width !== previousW) {
      for (let i = 0; i < count; i++) {
        const z = i * 5.13 / (count - 1) - 2.557
        const edge = width * (1 + .065 * Math.sin(z * 2.1))
        position.setXYZ(i*2, riverX(z) - edge, level, z)
        position.setXYZ(i*2+1, riverX(z) + edge, level, z)
      }
      position.needsUpdate = true
      surface.computeVertexNormals()
      for(const {section,vertices,z} of waterSections) {
        const edge = width*(1+.065*Math.sin(z*2.1))
        for(let i=0;i<count;i++) {
          const x = riverX(z) + edge*(2*i/(count-1)-1)
          vertices.setXYZ(i*2,x,level,z)
          vertices.setXYZ(i*2+1,x,Math.min(level,elevation(x,z)),z)
        }
        vertices.needsUpdate = true
        section.computeVertexNormals()
      }
      previousY = level
      previousW = width
    }
    for (const {mark,offset,across,velocity} of foam) {
      const z = (offset + seconds * velocity) % 5.13 - 2.56
      const tangent = (riverX(z+.03)-riverX(z-.03))/.06
      mark.position.set(riverX(z)+width*across, level+.015,z)
      mark.rotation.y = Math.atan(tangent)
      mark.visible = body.visible && elevation(mark.position.x,z) < level + .018
    }
  }
}

function twig(k: Kit, x: number, z: number, stage: number, tilt: number) {
  const y = elevation(x,z)
  const tree = tag(k.group(x,y,z),stage)
  const trunk: P[] = [[0,-.11,0],[tilt*.18,.64,.04],[tilt*.09,1.02,-.04],[tilt*.26,1.49,.07],[tilt*.19,1.93,.02]]
  for (let i = 1; i < trunk.length; i++) k.rod(trunk[i-1],trunk[i],.106-i*.013,bark,tree)
  const branches: P[][] = [
    [trunk[1],[tilt*.37,.91,.11],[tilt*.65,1.21,.2],[tilt*.86,1.43,.18]],
    [trunk[2],[-tilt*.29,1.27,-.11],[-tilt*.52,1.58,-.22]],
    [trunk[3],[tilt*.51,1.68,.13],[tilt*.67,1.89,.26]],
  ]
  branches.forEach(path => path.slice(1).forEach((end,i)=> k.rod(path[i],end,.061-i*.012,wood,tree)))
  for (let i=0;i<5;i++) {
    const angle = i * Math.PI * .4
    k.rod([0,.07,0],[Math.cos(angle)*.24,-.008,Math.sin(angle)*.24],.031,bark,tree)
  }
  const traceHeight = 1.48
  const localHeight = traceHeight-y
  const upper = Math.min(trunk.length-1,Math.max(1,trunk.findIndex(point=>point[1]>=localHeight)))
  const before = trunk[upper-1]
  const after = trunk[upper]
  const mix = clamp((localHeight-before[1])/(after[1]-before[1]))
  const trace: P = [x+before[0]+(after[0]-before[0])*mix,traceHeight,z+before[2]+(after[2]-before[2])*mix]
  const band = tag(k.group(...trace),stage)
  ring(.152,.027,copper,[0,0,0],band).rotation.x = Math.PI/2
  for (let i=0;i<6;i++) k.rod([-.13 + i*.06,-.015,-.03],[-.23+i*.066,.09 + i*.011,.06],.018,brass,band)
  const inspect = ring(.32,.024,brass,[0,.03,0],band)
  inspect.rotation.y = -.31
  const stake = k.group(x - .43,y,z + .32)
  k.rod([0,0,0],[0,1.83,0],.025,steel,stake)
  for(let i=1;i<10;i++) k.rod([0,i*.17,0],[i%2?.075:.126,i*.17,.018],.012,i%2?steel:ivory,stake)
  k.label(stage ? 'DAL B' : 'DAL A',0,1.92,.02,.84,stake)
  return {band,inspect,trace}
}

const river: Exhibit = k => {
  const water = shore(k)
  const a = twig(k,-1.46,-.29,0,-1)
  const b = twig(k,.64,.29,1,1)
  const datum = tag(k.group(0,0,0),2)
  k.rod(a.trace,b.trace,.026,mint,datum)
  for (const [x,y,z] of [a.trace,b.trace]) k.rod([x,y-.15,z],[x,y+.16,z],.024,brass,datum)
  k.label('AYNI İZ HATTI',-.37,1.81,.52,1.85,datum)
  const ledger = tag(k.group(3.15,elevation(3.15,1.66)+.045,1.66),3)
  k.box(0,.04,0,1.57,.07,1.04,bark,ledger)
  k.box(0,.08,0,1.43,.03,.92,ivory,ledger)
  k.box(0,.105,0,.025,.026,.9,wood,ledger)
  for(const z of [-.31,-.12,.07,.26]) {
    k.box(-.36,.103,z,.51,.016,.02,z < -.3 ? aqua : steel,ledger)
    k.box(.35,.103,z,.48,.016,.02,wood,ledger)
  }
  k.label('GÖZLEM  /  YORUM',.02,.42,.27,1.45,ledger)
  return (position,seconds) => {
    const stage = Math.round(position)
    water(interp(0,1,position-1) * (1-.73*clamp(position-2)),seconds)
    a.inspect.visible = stage === 0
    b.band.visible = stage >= 1
    b.inspect.visible = stage === 1
    a.inspect.scale.setScalar(1+.09*Math.sin(seconds*4))
    b.inspect.scale.setScalar(1+.09*Math.sin(seconds*4))
    datum.visible = stage >= 2
    ledger.visible = stage === 3
  }
}

function reservoir(k: Kit, x: number, z: number, name: string, stage: number, radius = .66, height = 1.67) {
  const g = tag(k.group(x,.45,z),stage)
  k.cylinder(0,.12,0,radius+.1,radius+.08,.24,dark,g,20)
  k.cylinder(0,.26,0,radius+.065,radius+.065,.085,brass,g,20)
  k.cylinder(0,height+.31,0,radius+.045,radius+.045,.082,brass,g,20)
  const shell = new Mesh(new CylinderGeometry(radius,radius,height,24,1,true),new MeshStandardMaterial({color:cyan,metalness:.06,roughness:.4,transparent:true,opacity:.27,side:DoubleSide,depthWrite:false}))
  shell.position.y = .30+height/2
  g.add(shell)
  const liquid = k.cylinder(0,.63,0,radius-.045,radius-.045,1,aqua,g,24)
  for (const a of [-1,1]) k.rod([a*radius,.27,0],[a*radius,height+.31,0],.025,steel,g)
  for(let i=0;i<6;i++) k.rod([radius*.45,.33+i*height/5,radius*.91],[radius*.70,.33+i*height/5,radius*.85],.017,ivory,g)
  const cap = k.group(0,height+.38,0,g)
  k.cylinder(0,.05,0,radius+.05,radius+.04,.10,dark,cap,24)
  k.cylinder(0,.14,0,.16,.23,.12,brass,cap,12)
  k.label(name,0,.53,radius+.12,1.4,g)
  function fill(fraction:number) {
    const level = Math.max(.008,clamp(fraction)*height)
    liquid.scale.y = level
    liquid.position.y = .30+level/2
    liquid.visible = fraction > .004
  }
  return {g, liquid, cap,fill}
}
function streamDots(k: Kit, route: CatmullRomCurve3, material: string, count=6) {
  const dots = Array.from({length:count},()=> k.sphere(0,0,0,.044,material))
  return (time:number, open:boolean) => {
    for(const [i,dot] of dots.entries()) {
      dot.visible = open
      if(open) dot.position.copy(route.getPointAt(((time*.58+i/count)%1 + 1)%1))
    }
  }
}

const quality: Exhibit = k => {
  board(k,9.45,4.32)
  const tank = reservoir(k,.02,-.53,'P-07',1)
  tank.liquid.material = tank.liquid.material.clone()
  const clean = reservoir(k,3.05,.08,'K-02',3)
  const source = tag(k.group(-3.54,.46,-.35),0)
  k.cylinder(0,.1,0,.82,.95,.20,muted,source,20)
  k.cylinder(0,.18,0,.72,.72,.03,cyan,source,20)
  for(let i=0;i<10;i++) {
    const a = i*2*Math.PI/10
    k.sphere(Math.cos(a)*.77,.20,Math.sin(a)*.77,.142,i%2?steel:'#92897a',source).scale.set(.153,.088,.124)
  }
  k.label('DERE KIYISI',.18,.48,.75,1.56,source)
  const film = k.cylinder(-3.62,.665,-.22,.46,.46,.026,copper)
  film.scale.x *= .87
  film.scale.z *= .56
  const line = tube(k,[[-2.9,.81,-.35],[-2.35,1.12,-.35],[-.89,1.12,-.55],[-.63,1.24,-.55]],.046,steel)
  const channel = streamDots(k,line,cyan)
  const reject = tag(k.group(1.33,1.11,-.59),2)
  k.rod([-.26,-.28,0],[.26,.28,0],.075,red,reject)
  k.rod([-.26,.28,0],[.26,-.28,0],.075,red,reject)
  k.label('KULLANIM KAPALI',0,.56,0,1.7,reject)
  const guide = tag(k.group(3.09,2.95,.08),3)
  k.label('GÜVENİLİR SU',0,0,0,1.6,guide)
  const delivery = tube(k,[[3.15,1.14,.58],[3.45,1.1,1.24],[3.78,.73,1.54]],.035,steel)
  const active = streamDots(k,delivery,mint,4)
  return (position,seconds) => {
    tank.fill(interp(.22,.64,position))
    clean.fill(interp(.36,.68,position-2))
    const hazard = position>=1.5
    film.visible = hazard
    reject.visible = hazard
    tank.liquid.material.color.set(hazard ? copper : aqua)
    guide.visible = position>=2.5
    channel(seconds,hazard===false&&position>.13)
    active(seconds,position>=2.5)
  }
}

function tent(k: Kit) {
  const group = k.group()
  const shape = new Shape()
  shape.moveTo(-.71,.04)
  shape.lineTo(0,1.17)
  shape.lineTo(.71,.04)
  shape.closePath()
  const tentBody = new Mesh(new ExtrudeGeometry(shape,{depth:1.17,bevelEnabled:false}),new MeshStandardMaterial({color:brass,roughness:.7}))
  tentBody.position.z = -.58
  group.add(tentBody)
  k.box(0,.05,0,1.6,.11,1.33,dark,group)
  const roofSide: P[] = [[0,1.18,-.61],[0,1.18,.64]]
  k.rod(roofSide[0],roofSide[1],.035,ivory,group)
  k.rod([.71,.08,.59],[0,1.17,.59],.031,ivory,group)
  k.rod([-.71,.08,.59],[0,1.17,.59],.031,ivory,group)
  const entry = new Shape()
  entry.moveTo(-.20,.06)
  entry.lineTo(0,.61)
  entry.lineTo(.20,.06)
  entry.closePath()
  const darkEntry = new Mesh(new ExtrudeGeometry(entry,{depth:.015,bevelEnabled:false}),new MeshStandardMaterial({color:dark}))
  darkEntry.position.z = .60
  group.add(darkEntry)
  for(const x of [-1,1]) for (const z of [-1,1]) {
    k.rod([x*.24,.82,z*.61],[x*.94,.045,z*.73],.013,ivory,group)
    k.cylinder(x*.94,.06,z*.73,.034,.034,.12,wood,group,6)
  }
  return group
}
function terrainPath(k: Kit, anchors: [number,number][], color: string, width: number, parent: Object3D, dots = false) {
  const path = new CatmullRomCurve3(anchors.map(([x,z])=>new Vector3(x,elevation(x,z)+.14,z)))
  const points = path.getPoints(26)
  for (let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i]
    if(dots&&i%4>=2) continue
    const p: P = [a.x,elevation(a.x,a.z)+.14,a.z]
    const q: P = [b.x,elevation(b.x,b.z)+.14,b.z]
    k.rod(p,q,width,color,parent)
  }
  return path
}
function flag(k: Kit, x: number, z: number, label: string, color: string, parent: Object3D) {
  const y = elevation(x,z)
  k.cylinder(x,y+.42,z,.029,.041,.84,steel,parent,8)
  k.box(x+.19,y+.73,z,.37,.20,.05,color,parent)
  k.label(label,x+.03,y+.43,z+.13,1.2,parent)
}
function campModel(night: boolean): Exhibit {
  return k => {
    const water = shore(k,true,!night)
    const lowX = -.59
    const lowZ = .58
    const highX = -3.04
    const highZ = -.77
    const low: P = [lowX,elevation(lowX,lowZ)+.06,lowZ]
    const high: P = [highX,elevation(highX,highZ)+.06,highZ]
    const shelter = tag(tent(k),2)
    const crossing = tag(k.group(0,0,0),1)
    terrainPath(k,[[-3.16,-.43],[-2.2,.33],[-.65,.95],[1.12,.78],[2.86,.53],[4.04,.67]],red,.045,crossing,true)
    const safe = tag(k.group(0,0,0),3)
    const dry = terrainPath(k,[[-2.92,-.67],[-3.32,-1.03],[-3.7,-1.24],[-4.22,-1.51],[-4.52,-1.8]],mint,.054,safe)
    flag(k,-4.36,-1.68,'KURU YOL',mint,safe)
    flag(k,.18,1.85,'SIĞ GEÇİT',red,crossing)
    const dryDots = streamDots(k,dry,ivory,4)
    const markers = k.group(-3.25,elevation(-3.25,.22),.22)
    k.cylinder(-.24,.17,.06,.15,.17,.34,aqua,markers,14)
    k.cylinder(-.24,.37,.06,.16,.16,.047,brass,markers,14)
    k.box(.30,.17,-.06,.29,.32,.29,wood,markers)
    k.box(.30,.34,-.06,.32,.06,.31,steel,markers)
    const handoff = tag(k.group(2.67,elevation(2.67,-.26),-.26),3)
    k.box(0,.08,0,1.48,.15,1.04,bark,handoff)
    k.box(0,.163,0,1.33,.035,.90,ivory,handoff)
    for(let i=0;i<4;i++) k.box(0,.185,-.27+i*.17,1.08,.014,.025,steel,handoff)
    k.label('NÖBET NOTU · 10 L',.0,.53,.41,1.72,handoff)
    if(night) {
      k.sphere(3.15,3.35,-2.05,.24,ivory).scale.z *= .70
      k.cylinder(.75,.18,.13,.14,.16,.36,bark,markers,8)
      k.cylinder(.75,.36,.13,.108,.11,.11,brass,markers,10)
    }
    return (position,seconds) => {
      const stage = Math.round(position)
      water(interp(0,1,position),seconds)
      move(shelter,low,high,night ? 1 : position-1)
      if(!night && position>1 && position<2) shelter.position.y += Math.sin(Math.PI*(position-1))*.24
      shelter.rotation.y = -.32
      const routeOpen = night ? stage >= 2 : stage === 3
      safe.visible = routeOpen
      crossing.visible = night && stage < 3
      handoff.visible = night && stage === 3
      dryDots(seconds,routeOpen)
    }
  }
}

function coals(k: Kit, x: number,z: number, r: number) {
  const ringGroup = k.group(x,.45,z)
  k.cylinder(0,.11,0,r+.17,r+.20,.22,muted,ringGroup,22)
  k.cylinder(0,.23,0,r*.87,r*.87,.052,'#6d6655',ringGroup,20)
  for(let i=0;i<13;i++) {
    const a = i*2*Math.PI/13
    const stone = k.sphere(Math.cos(a)*r,.232,Math.sin(a)*r,.14,i%4?steel:'#af9d7d',ringGroup)
    stone.scale.y *= .66
    stone.scale.z *= .86
  }
  for(let i=0;i<7;i++) {
    const a = i*2*Math.PI/7
    k.sphere(Math.cos(a)*r*.35,.295,Math.sin(a)*r*.34,.106,i%2?'#333832':'#4b4335',ringGroup).scale.set(.106,.049,.095)
  }
  return ringGroup
}
function flame(k: Kit, parent: Object3D, y: number, height: number) {
  const g = k.group(0,y,0,parent)
  const tongues = Array.from({length:6},(_,i)=>{
    const a = i*Math.PI*2/6
    const mesh = new Mesh(new CylinderGeometry(.009,.14+i%2*.04,height*(.5+.42*(i%3)/2),5),
      new MeshStandardMaterial({color:i%2? '#fbc665':'#d9663d',emissive:i%2?'#bd3d17':'#972409',emissiveIntensity:.35,roughness:.6}))
    mesh.position.set(Math.cos(a)*.135,height*.28,Math.sin(a)*.135)
    mesh.rotation.z = (i%3-1)*.21
    g.add(mesh)
    return mesh
  })
  return {g, flicker(seconds:number){
    tongues.forEach((tongue,i)=>{
      tongue.scale.y=.77+.22*Math.sin(seconds*7.8+i*.59)
      tongue.rotation.x=.26*Math.sin(seconds*4.1+i)
      tongue.rotation.z=(i%3-1)*.21+.11*Math.cos(seconds*5.9+i)
    })
  }}
}
const heat: Exhibit = k => {
  board(k,9.3,4.25,.28,'#785743')
  const hearth = tag(coals(k,.74,.43,1.04),2)
  const burning = flame(k,hearth,.29,1.52)
  const hot = k.cylinder(.74,.78,.43,.45,.52,.057,red,undefined,14)
  const shield = tag(k.group(-1.66,.46,-.64),1)
  for(const x of [-1.04,1.04]) {
    k.box(x,.83,0,.12,1.65,.15,bark,shield)
    k.box(x,.07,0,.26,.14,.42,dark,shield)
  }
  for(let i=0;i<7;i++) {
    k.box(0,.26+i*.19,0,1.98,.174,.098,i%2?wood:soil,shield)
    for(const x of [-.9,.9]) k.sphere(x,.26+i*.19,.061,.028,brass,shield)
  }
  shield.rotation.y=-.49
  const mat = k.group(-2.71,.46,.86)
  k.box(0,.06,0,1.92,.12,1.2,muted,mat)
  for(let i=0;i<6;i++) k.box(0,.132,-.45+i*.18,1.86,.028,.024,ivory,mat)
  const wind = tube(k,[[-4.14,1.47,-1.05],[-3.12,1.7,-.95],[-1.92,1.64,-.62],[-1.38,1.39,-.71],[1.51,1.41,-.78]],.024,steel)
  const air = streamDots(k,wind,cyan,10)
  const gauge = tag(k.group(3.36,.49,-.26),3)
  k.box(0,.06,0,.92,.12,.67,dark,gauge)
  k.box(0,1.31,0,.56,2.49,.23,ivory,gauge)
  k.box(0,1.3,.13,.118,1.73,.03,steel,gauge)
  const column = k.box(0,1.1,.155,.115,1,.065,red,gauge)
  k.sphere(0,.44,.17,.15,red,gauge)
  for(let i=0;i<=6;i++) k.box(.197,.49+i*.27,.129,i%2?.12:.16,.021,.014,dark,gauge)
  k.label('ISI İZİ',0,2.83,.21,1.22,gauge)
  k.label('ORTAM 20 °C',0,.23,.26,1.31,gauge)
  return(position,seconds)=>{
    const step=Math.round(position)
    const level=step<2?0:step===2?interp(0,1,(position-1.5)/.5):interp(1,0,(position-2.5)/1.5)
    shield.visible=step>=1
    mat.scale.y=step>=1?1:.67
    burning.g.visible=step===2
    burning.flicker(seconds)
    hot.visible=level > .015
    hot.scale.z=.52*(.91+level*.14)
    const height=.075+level*1.61
    column.scale.y=height
    column.position.y=.45+height/2
    air(seconds,step<=1)
  }
}

const ember: Exhibit = k => {
  board(k,9.43,3.55,.28,'#6f5241')
  const trays=[-2.87,0,2.87].map((x,i)=>tag(coals(k,x,0,.73),i))
  const halos=trays.map((tray,i)=>{
    const mark=ring(.94,.032,i===2?brass:mint,[0,.24,0],tray)
    mark.rotation.x=Math.PI/2
    return mark
  })
  ;['A · DUMAN','B · ALEV','C · KÖZ'].forEach((name,i)=>k.label(name,0,.47,1.04,1.66,trays[i]))
  const vapor=Array.from({length:8},(_,i)=>{
    const part=k.sphere(0,.4,0,.12,'#8b9a8b',trays[0])
    part.renderOrder=4
    if(part.material instanceof MeshStandardMaterial) {
      part.material=part.material.clone()
      part.material.transparent=true
      part.material.opacity=.17+(i%3)*.03
      part.material.depthWrite=false
    }
    return part
  })
  const burning=flame(k,trays[1],.29,1.26)
  const glow=k.cylinder(0,.353,0,.24,.32,.083,red,trays[2],12)
  const center=k.cylinder(0,.40,0,.136,.15,.034,brass,trays[2],12)
  center.material=center.material.clone()
  center.material.emissive.set('#b54e20')
  const timer=tag(k.group(2.86,.51,-1.22),2)
  k.box(0,.29,0,1.28,.58,.17,ivory,timer)
  k.rod([-.45,.35,.101],[.45,.35,.101],.023,dark,timer)
  for(let i=0;i<5;i++)k.rod([-.44+i*.22,.27,.106],[-.44+i*.22,.41,.106],.013,steel,timer)
  const mark=k.sphere(-.44,.35,.13,.059,red,timer)
  k.label('0      2      4 sn',0,.12,.16,1.12,timer)
  return(position,seconds)=>{
    const step=Math.round(position)
    halos.forEach((halo,i)=>halo.visible=step===0?i===0:step===1?i>0:i===2)
    burning.flicker(seconds)
    for(const [i,item] of vapor.entries()){
      const phase=(seconds*.63+i/8)%1
      item.position.set(Math.sin(seconds*1.4+i)*phase*.28,.35+phase*1.22,Math.cos(seconds*.91+i)*phase*.14)
      item.scale.setScalar(.12*(.33+phase*1.7))
    }
    const warmth=interp(1,.4,(position-1)/2)
    glow.scale.set(.32*warmth,.083*(.51+warmth*.49),.32*warmth)
    center.scale.x=center.scale.z=.15*warmth
    center.material.emissiveIntensity=warmth*(.2+.04*Math.sin(seconds*4))
    mark.position.x=interp(-.44,.44,(position-1)/2)
    timer.visible=step>=2
  }
}

const stock: Exhibit = k => {
  board(k,9.4,4.17)
  const input=reservoir(k,-2.8,-.53,'GİRİŞ',1,.61,1.62)
  const main=reservoir(k,0,-.53,'STOK',3,.78,2.01)
  const output=reservoir(k,2.77,-.53,'KULLANIM',2,.61,1.62)
  const iPipe=tube(k,[[-2.25,.87,-.13],[-1.84,.86,.27],[-1.20,.86,.26],[-.55,.83,-.06]],.059,steel)
  const oPipe=tube(k,[[.56,.85,-.08],[1.16,.85,.31],[1.8,.85,.31],[2.24,.85,-.08]],.059,steel)
  const iFlow=streamDots(k,iPipe,cyan), oFlow=streamDots(k,oPipe,cyan)
  const ledger=tag(k.group(.11,.53,1.37),4)
  k.box(0,.02,0,3.22,.12,1.18,bark,ledger)
  k.box(0,.097,0,3.08,.041,1.02,ivory,ledger)
  for(const x of [-.76,0,.76]) k.box(x,.124,0,.017,.012,1.02,wood,ledger)
  for(const z of [-.3,-.1,.1,.3]) k.box(0,.125,z,3.04,.014,.014,steel,ledger)
  const check=ring(.54,.035,brass,[.98,.15,.0],ledger)
  check.rotation.x=Math.PI/2
  const recorded=[
    tag(k.label('12 L',.0,2.97,-.42,1.14),0),tag(k.label('16 L',.0,2.97,-.42,1.14),1),
    tag(k.label('10 L',.0,2.97,-.42,1.14),2),tag(k.label('SAYIM 9 L',.0,2.97,-.42,1.49),3),
    tag(k.label('SAYIM 10 L',.0,2.97,-.42,1.56),4),
  ]
  return(position,seconds)=>{
    const intake=interp(0,4,position)
    const used=interp(0,6,position-1)
    input.fill((4-intake)/16)
    main.fill((12+intake-used)/16)
    output.fill(used/16)
    iFlow(seconds,position>.02&&position<.98)
    oFlow(seconds,position>1.02&&position<1.98)
    const step=Math.round(position)
    recorded.forEach((label,i)=>label.visible=i===step)
    check.visible=step>=3
    check.position.x=step===3?.91:.41
  }
}

function leafCluster(k: Kit, x: number,y: number,z: number, size: number, color: string,parent: Object3D) {
  const plant=k.group(x,y,z,parent)
  k.rod([0,0,0],[0,.44*size,0],.016*size,fern,plant)
  for (let i=0;i<4;i++) {
    const a=i*Math.PI/2+size*.7
    const tail: P=[Math.cos(a)*.125*size,.23*size+i*.034*size,Math.sin(a)*.125*size]
    const leaf = k.sphere(...tail,.085*size,i%2?color:fern,plant)
    leaf.scale.set(.12*size,.045*size,.058*size)
    leaf.rotation.set(a*.51,a,.44)
    k.rod([0,.22*size+i*.026*size,0],tail,.009*size,grass,plant)
  }
  return plant
}

function plotFrame(k: Kit,x: number) {
  const g=k.group(x,.44,0)
  k.box(0,.11,0,3.54,.22,3.02,wood,g)
  k.box(0,.3,0,3.39,.16,2.81,'#a7835b',g)
  k.box(0,.42,0,3.26,.087,2.71,'#765440',g)
  for(const x of [-1.68,1.68]) k.box(x,.38,0,.10,.23,2.9,wood,g)
  for(const z of [-1.43,1.43]) k.box(0,.38,z,3.48,.23,.10,wood,g)
  for(const z of [-.91,-.32,.32,.91]) {
    k.box(0,.48,z,3.08,.076,.22,soil,g)
    for(let i=0;i<5;i++) leafCluster(k,-1.23+i*.61,.51,z,.76 + .13*(i%3),grass,g)
  }
  const moisture=k.box(.16,.52,1.25,2.80,.055,.20,aqua,g)
  k.box(.16,.479,1.25,2.87,.046,.25,dark,g)
  return {g,moisture}
}

const plots: Exhibit = k => {
  board(k,9.27,4.42,.28,'#83543d')
  const a=plotFrame(k,-2.26)
  const b=plotFrame(k,2.26)
  tag(a.g,0); tag(b.g,1)
  k.label('PARSEL A',0,1.08,1.36,1.33,a.g)
  k.label('PARSEL B',0,1.08,1.36,1.33,b.g)
  const roof=tag(k.group(0,.04,0,b.g),1)
  for(const x of [-1.53,-.51,.51,1.53]) {
    const arch:P[]=[[x,.46,-1.35],[x,1,-1.15],[x,1.40,-.47],[x,1.51,0],[x,1.40,.47],[x,1,1.17],[x,.46,1.35]]
    tube(k,arch,.022,steel,roof)
  }
  const canopyGeom=new BufferGeometry()
  const clothPoints:number[]=[]
  for(const x of [-1.57,1.57]){
    for(let i=0;i<=12;i++){
      const t=Math.PI*i/12
      clothPoints.push(x,.50+1.04*Math.sin(t),-1.35*Math.cos(t))
    }
  }
  const clothFaces:number[]=[]
  for(let i=0;i<12;i++)clothFaces.push(i,i+1,i+13,i+1,i+14,i+13)
  canopyGeom.setAttribute('position',new BufferAttribute(new Float32Array(clothPoints),3))
  canopyGeom.setIndex(clothFaces); canopyGeom.computeVertexNormals()
  roof.add(new Mesh(canopyGeom,new MeshStandardMaterial({color:'#e7d8a2',side:DoubleSide,transparent:true,opacity:.34,depthWrite:false,roughness:.9})))
  const amount=tag(k.group(2.24,1.76,-.31),3)
  k.label('3 L',0,0,0,.77,amount)
  const first=k.label('2 L / 2 L',-2.24,1.53,-1.21,1.25)
  return (position,seconds)=>{
    const stage=Math.round(position)
    const change=interp(0,1,position)
    roof.scale.set(1,Math.max(.02,change),1)
    roof.visible=change>.022
    const drift=.007*Math.sin(seconds*2.8)
    a.moisture.scale.x=interp(1.54,1.10,(position-1)/1.0) + drift
    b.moisture.scale.x=(stage===3?1.63:interp(1.54,1.35,(position-1))) + drift
    amount.visible=stage===3
    first.visible=stage<3
  }
}

const seeds: Exhibit = k => {
  board(k,9.30,4.56,.27,'#77513d')
  k.box(0,.54,0,7.62,.23,3.97,steel)
  k.box(0,.65,0,7.31,.035,3.69,muted)
  for(const z of [-1.94,1.94]) k.box(0,.671,z,7.62,.123,.105,dark)
  for(const x of [-3.72,3.72]) k.box(x,.671,0,.105,.123,3.97,dark)
  const cells = Array.from({length:20},(_,i)=>{
    const x=-2.91+(i%5)*1.44
    const z=-1.42+Math.floor(i/5)*.94
    const g = tag(k.group(x,.67,z),i===13?4:1)
    k.cylinder(0,.036,0,.38,.35,.075,steel,g,12)
    k.cylinder(0,.080,0,.31,.315,.034,'#675340',g,12)
    const seed=k.sphere(.026,.119,.004,.081,brass,g)
    seed.scale.set(.127,.05,.085)
    seed.rotation.y=i*.74
    const growth=leafCluster(k,0,.105,0,1.02+(i%3)*.14,grass,g)
    return {g,seed,growth}
  })
  const indicator=ring(.41,.03,red,[0,.12,0],cells[13].g)
  indicator.rotation.x=Math.PI/2
  const counters = ['—','0 / 20','8 / 20','14 / 20 · %70','13 / 20 · %65'].map(value=>k.label(value,0,1.81,-1.78,2.40))
  return(position,seconds)=>{
    const step=Math.round(position)
    const seeded=Math.min(20,Math.floor(Math.max(0,position)*20))
    const planted=position < 1 ? 0 : position < 2 ? 8*(position-1) : position < 3 ? 8+6*(position-2) : step===4 ? 13 : 14
    for(const [i,{seed,growth}] of cells.entries()) {
      seed.visible=i<seeded
      growth.visible=planted>i
      growth.scale.y=Math.max(.02,clamp(planted-i))
      growth.rotation.z=Math.sin(seconds*1.7+i*.43)*.105
    }
    counters.forEach((label,i)=>label.visible=i===step)
    indicator.visible=step>=3
  }
}

function crate(k: Kit, identity: string, face: string, stage: number) {
  const g=tag(k.group(),stage)
  k.box(0,.12,0,1.62,.21,1.12,bark,g)
  const closed=face===grass?grass:wood
  for(const z of [-.53,.53])for(let i=0;i<4;i++) {
    k.box(0,.26+i*.142,z,1.62,.126,.067,closed,g)
    for (const x of [-.71,.71]) k.sphere(x,.26+i*.142,z>0?.568:-.568,.022,brass,g)
  }
  for(const x of [-.78,.78])for(let i=0;i<4;i++) k.box(x,.26+i*.142,0,.085,.125,1.03,closed,g)
  for(const x of [-.59,.59]) k.box(x,.52,.573,.12,.72,.064,wood,g)
  const lid=k.group(0,.821,-.53,g)
  for(let i=0;i<4;i++) k.box(0,.028,.139+i*.265,1.70,.07,.248,closed,lid)
  for(const x of [-.59,.59]) k.box(x,.07,.54,.15,.06,1.12,bark,lid)
  for(let i=0;i<18;i++){
    const px=-.59+(i%6)*.218
    const pz=-.37+Math.floor(i/6)*.36
    k.sphere(px,.45+.02*(i%2),pz,.12,brass,g).scale.set(.135,.079,.098)
  }
  k.label(identity,0,.51,.625,1.03,g)
  return {g,lid}
}

const batches: Exhibit = k => {
  board(k,9.33,4.36,.27)
  const rack=k.group(2.72,.43,-.53)
  for(const x of [-1.20,1.20])for(const z of [-1.05,1.05]) {
    k.box(x,1.68,z,.10,3.35,.113,bark,rack)
    k.box(x,.08,z,.25,.15,.25,dark,rack)
    for(const y of [.37,1.69,3.18]) k.sphere(x,y,z>0?z+.06:z-.06,.027,brass,rack)
  }
  for(const y of [.31,1.63,3.22]) {
    for(let i=0;i<7;i++)k.box(0,y,-.9+i*.296,2.39,.10,.274,wood,rack)
    k.box(0,y-.074,-.986,2.39,.078,.11,bark,rack)
    k.box(0,y-.074,.986,2.39,.078,.11,bark,rack)
  }
  k.rod([-1.11,.45,-1.06],[1.11,3.17,-1.06],.04,steel,rack)
  k.rod([1.11,.45,-1.06],[-1.11,3.17,-1.06],.04,steel,rack)
  const stands=k.group(-2.56,.43,-.35)
  k.box(0,.69,0,3.12,.12,1.92,wood,stands)
  for (const x of [-1.39,1.39]) for (const z of [-.83,.83]) k.box(x,.31,z,.12,.62,.13,bark,stands)
  k.label('HASAT TEZGÂHI',0,.46,.99,1.69,stands)
  k.label('DEPO',0,3.54,.99,1.08,rack)
  const food=crate(k,'H-12',wood,3)
  const seed=crate(k,'H-15',grass,2)
  const foodTag=k.label('12 AĞUSTOS',0,1.08,.68,1.36,food.g)
  const seedTag=k.label('15 AĞUSTOS',0,1.08,.68,1.36,seed.g)
  return(position,seconds)=>{
    const travel=clamp(position)
    move(food.g,[-3.36,1.18,-.50],[2.73,.81,-.51],travel)
    move(seed.g,[-1.66,1.18,-.50],[2.73,2.12,-.51],travel)
    if(travel>0&&travel<1){
      food.g.position.y+=.28*Math.sin(travel*Math.PI)
      seed.g.position.y+=.55*Math.sin(travel*Math.PI)
    }
    seed.lid.rotation.x=interp(0,-.72,position-1)-interp(0,-.72,position-2)
    food.lid.rotation.x=interp(0,-.76,position-2)
    const step=Math.round(position)
    foodTag.visible=step===3
    seedTag.visible=step===2
    if(step===2) seedTag.position.y = 1.38 + .025*Math.sin(seconds*3)
    if(step===3) foodTag.position.y = 1.38 + .025*Math.sin(seconds*3)
  }
}

function weighing(k: Kit, x: number, name: string, stage: number, color: string) {
  const g=tag(k.group(x,.43,-.1),stage)
  k.box(0,.12,0,1.99,.24,1.67,dark,g)
  k.box(0,.39,0,1.73,.28,1.38,steel,g)
  k.cylinder(0,.59,0,.64,.68,.10,wood,g,18)
  k.cylinder(0,.677,0,.77,.62,.075,brass,g,22)
  const dial = ring(.29,.034,ivory,[0,.38,.73],g)
  k.sphere(0,.39,.752,.252,'#264039',g).scale.set(.266,.266,.045)
  for(let i=0;i<7;i++){
    const a=Math.PI/5+i*(Math.PI*.6/6)
    k.rod([Math.cos(a)*.24,.38+Math.sin(a)*.24,.793],[Math.cos(a)*.18,.38+Math.sin(a)*.18,.795],.011,ivory,g)
  }
  const needle=k.group(0,.38,.8,g)
  k.rod([0,0,0],[0,.209,0],.017,brass,needle)
  k.sphere(0,0,0,.034,ivory,needle)
  k.label(name,0,.20,1.06,1.47,g)
  const load=k.group(0,.719,0,g)
  for(let i=0;i<23;i++){
    const angle=i*2.39996
    const radius=.11+Math.sqrt(i/23)*.49
    const edge=1-radius/.67
    const shape=k.sphere(Math.cos(angle)*radius,.12+edge*.57,Math.sin(angle)*radius,.091,i%3?color:brass,load)
    shape.scale.set(.115,.092,.109)
  }
  k.cylinder(0,.15,0,.38,.59,.29,color,load,19)
  const set=(kg:number)=>{
    const bulk=clamp(kg/40)
    load.visible=kg>.03
    load.scale.y=.18+1.18*bulk
    needle.rotation.z=interp(.95,-.93,bulk)
    dial.scale.setScalar(1+bulk*.021)
  }
  return set
}
const foodShares: Exhibit = k => {
  board(k,9.43,3.82,.28,'#77513d')
  const seed=weighing(k,-2.84,'TOHUMLUK',1,brass)
  const waste=weighing(k,0,'KAYIP',2,soil)
  const food=weighing(k,2.84,'TÜKETİM',3,grass)
  const readouts = [
    k.label('TOPLAM 40 kg',0,2.44,-1.02,2.06),
    k.label('6 kg',-2.84,2.22,-.1,1.08),
    k.label('4 kg',0,2.22,-.1,1.08),
    k.label('30 kg',2.84,2.38,-.1,1.22),
  ]
  const focus = [-2.84,0,2.84].map(x=>k.box(x,.482,1.19,1.65,.054,.10,brass))
  const left=curve([[2.45,1.04,-.17],[1.4,1.95,-.44],[-1.29,1.84,-.49],[-2.82,.91,-.14]])
  const middle=curve([[2.45,1.04,-.17],[1.43,1.82,-.45],[.67,1.65,-.44],[0,.91,-.14]])
  const seedFlow=streamDots(k,left,brass,9)
  const wasteFlow=streamDots(k,middle,soil,7)
  return (position,seconds)=>{
    const stage = Math.round(position)
    const seedKg=interp(0,6,position)
    const wasteKg=interp(0,4,position-1)
    seed(seedKg)
    waste(wasteKg)
    food(40-seedKg-wasteKg)
    readouts.forEach((label,i)=>{label.visible=i===stage})
    focus.forEach((strip,i)=>{strip.visible=i+1===stage})
    seedFlow(seconds,position>.02&&position<.98)
    wasteFlow(seconds,position>1.02&&position<1.98)
  }
}

export const fieldExhibits: Record<string, Exhibit> = {
  'ilk-72-saat/gozlem': river,
  'ilk-72-saat/su': quality,
  'ilk-72-saat/barinak': campModel(false),
  'ilk-72-saat/ates': heat,
  'ilk-72-saat/surtnme': ember,
  'ilk-72-saat/stok': stock,
  'ilk-72-saat/ilk-gece': campModel(true),
  'gida-depo/toprak': plots,
  'gida-depo/cikis-orani': seeds,
  'gida-depo/parti': batches,
  'gida-depo/stok-ve-tohum': foodShares,
}

// Parts shared with the "Kendin dene" bench scenes in src/benches/.
export {
  bark, wood, soil, dark, muted, grass, fern, mint, copper, brass, ivory, steel, red, aqua, cyan,
  clamp, interp, curve, tube, ring, board, elevation, riverX, shore, twig, reservoir, streamDots,
  tent, terrainPath, flag, coals, flame, leafCluster, plotFrame, crate, weighing,
}
