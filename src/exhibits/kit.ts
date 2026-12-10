import { BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshStandardMaterial,
  Object3D, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3 } from 'three'

type Point = [number, number, number]
export type Exhibit = (kit: Kit) => (position: number, seconds: number) => void

/**
 * What a "Kendin dene" bench scene receives each frame. See src/benches/README section in README.md.
 * `values` are the bench's live control values (plus the memory bit when the bench has one), `extra`
 * holds page state that is not a control (the inspected branch, the camp's selected piece).
 */
export interface BenchView {
  values: number[]
  extra: number[]
  /** Values on the way from the previous setting to `values`; equal to `values` once settled. */
  shown: number[]
  /** For index i: where the change started, and its eased progress 0..1. Use `blend` for discrete choices. */
  from: number[]
  progress: number[]
  /** 1 while the checked quest is met, eased in. */
  solved: number
  /** 1 right after a check that failed, fading to 0. */
  miss: number
  /** Scene time in seconds. It runs only while something moves: a transition, a cue, or a live state. */
  seconds: number
  /**
   * Set by the scene while it poses: true when the current state has steady motion worth watching (a
   * turning wheel, flowing water, falling rain). The stage clears it before every pose. While it is
   * true and the model can be seen, the stage keeps drawing and `seconds` keeps running; otherwise the
   * model is a still frame. Speeds that follow a value go through `phase()` (motion.ts).
   */
  live: boolean
}
export type BenchExhibit = (kit: Kit) => (view: BenchView) => void

/** Interpolates a placement between the previous and the current choice of control `index`. */
export function blend(view: BenchView, index: number, place: (value: number) => Point): Point {
  const a = place(view.from[index]), b = place(view.values[index]), t = view.progress[index]
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

/** A sign whose text can change: a fixed canvas redrawn in place, so WebGL and Canvas 2D share it. */
export interface Sign {
  sprite: Sprite
  /** `edge`: a colour strip down the sign's left side, as on the part labels. */
  set(text: string, tone?: 'plain' | 'good' | 'bad' | 'note', edge?: string): void
}
const tones = { plain: ['#192f2c', '#fff1ca'], good: ['#2f6b47', '#f3fbe8'], bad: ['#8f3424', '#fff0e2'], note: ['#e9d9ae', '#2a2a1c'] }

/** A sprite that carries text, and the share of its height the letters take up. */
export interface TextSprite { sprite: Sprite; ink: number; fixed?: boolean }

/** The rail runs along X, heights are measured on Y, the reader stands on the +Z side. */
export class Kit {
  readonly root = new Group()
  /** Every label and sign, so the stage can keep their letters legible on a small screen (stage.ts `legibleText`). */
  readonly texts: TextSprite[] = []
  /** Scale numbers and axis marks: they keep their size and place, so they stay on their ticks. */
  keep(...sprites: Sprite[]) {
    for (const text of this.texts) if (sprites.indexOf(text.sprite) >= 0) text.fixed = true
  }
  private current = ''
  /**
   * Starts the meshes of a learnable part (src/exhibits/parts.ts). Everything added to the scene since
   * the previous call, wherever it hangs, belongs to the previous part; what follows belongs to `id`.
   */
  part(id: string) {
    this.claim()
    this.current = id
  }
  /** Gives `objects` and everything under them to part `id`, whichever part was current when they were built. */
  assign(id: string, ...objects: Object3D[]) {
    for (const object of objects) object.traverse(node => { node.userData.part = id })
  }
  /** Gives every object not yet claimed to the current part. The stage calls it once after building. */
  claim() {
    const id = this.current
    if (!id) return
    this.root.traverse(object => { if (object !== this.root && object.userData.part === undefined) object.userData.part = id })
  }
  private readonly cube = new BoxGeometry(1, 1, 1)
  private readonly globe = new SphereGeometry(1, 18, 12)
  private readonly cylinders = new Map<string, CylinderGeometry>()
  private readonly finishes = new Map<string, MeshStandardMaterial>()
  private material(color: string) {
    let finish = this.finishes.get(color)
    if (!finish) {
      finish = new MeshStandardMaterial({color, roughness: .57, metalness: .12})
      this.finishes.set(color, finish)
    }
    return finish
  }
  private mesh(geometry: BoxGeometry | CylinderGeometry | SphereGeometry, color: string, x: number, y: number, z: number, parent: Object3D) {
    const mesh = new Mesh(geometry, this.material(color))
    mesh.position.set(x,y,z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  group(x = 0, y = 0, z = 0, parent: Object3D = this.root) {
    const group = new Group()
    group.position.set(x,y,z)
    parent.add(group)
    return group
  }
  box(x: number,y: number,z: number,w: number,h: number,d: number,color: string,parent: Object3D = this.root) {
    const mesh = this.mesh(this.cube,color,x,y,z,parent)
    mesh.scale.set(w,h,d)
    return mesh
  }
  cylinder(x:number,y:number,z:number,topRadius:number,bottomRadius:number,height:number,color:string,parent:Object3D=this.root,segments=24) {
    const radius = Math.max(topRadius,bottomRadius,.0001)
    const key = [topRadius/radius,bottomRadius/radius,segments].join('/')
    let shape = this.cylinders.get(key)
    if (!shape) {
      shape = new CylinderGeometry(topRadius/radius,bottomRadius/radius,1,segments)
      this.cylinders.set(key,shape)
    }
    const mesh = this.mesh(shape,color,x,y,z,parent)
    mesh.scale.set(radius,height,radius)
    return mesh
  }
  sphere(x:number,y:number,z:number,r:number,color:string,parent:Object3D=this.root) {
    const mesh = this.mesh(this.globe,color,x,y,z,parent)
    mesh.scale.setScalar(r)
    return mesh
  }
  rod(from:Point,to:Point,radius:number,color:string,parent:Object3D=this.root) {
    const dir = new Vector3(to[0]-from[0],to[1]-from[1],to[2]-from[2])
    const mesh = this.cylinder((from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2,radius,radius,dir.length(),color,parent,12)
    if (dir.lengthSq()) mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),dir.normalize())
    return mesh
  }
  label(value:string,x:number,y:number,z:number,width:number,parent:Object3D=this.root) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const font = '600 48px sans-serif'
    ctx.font = font
    canvas.width = Math.max(24,Math.ceil(ctx.measureText(value).width)+28)
    canvas.height = 70
    ctx.font = font
    ctx.fillStyle = '#192f2c'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle = '#fff1ca'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(value,canvas.width/2,canvas.height/2+1)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    const label = new Sprite(new SpriteMaterial({map:texture,depthWrite:false,depthTest:false,toneMapped:false}))
    label.renderOrder = 2
    label.scale.set(width,width*canvas.height/canvas.width,1)
    label.position.set(x,y,z)
    parent.add(label)
    this.texts.push({sprite:label,ink:48/canvas.height})
    return label
  }
  /** A sign `height` scene units tall whose text is set later; its width follows the text. */
  sign(x:number,y:number,z:number,height:number,parent:Object3D=this.root): Sign {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 80
    const ctx = canvas.getContext('2d')
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    const sprite = new Sprite(new SpriteMaterial({map:texture,depthWrite:false,depthTest:false,toneMapped:false,transparent:true}))
    sprite.renderOrder = 3
    sprite.position.set(x,y,z)
    sprite.visible = false
    parent.add(sprite)
    this.texts.push({sprite,ink:48/canvas.height})
    let shown = ''
    return { sprite, set(text, tone = 'plain', edge = '') {
      const key = tone + '|' + edge + '|' + text
      if (key === shown || !ctx) return
      shown = key
      sprite.visible = !!text
      if (!text) return
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.font = '600 48px sans-serif'
      const strip = edge ? 16 : 0
      const w = Math.min(canvas.width, Math.ceil(ctx.measureText(text).width) + 30 + strip)
      const [back, ink] = tones[tone]
      ctx.fillStyle = back
      ctx.fillRect(0,0,w,canvas.height)
      if (edge) {
        ctx.fillStyle = edge
        ctx.fillRect(0,0,strip,canvas.height)
      }
      ctx.fillStyle = ink
      ctx.textBaseline = 'middle'
      ctx.fillText(text,15+strip,canvas.height/2+1,canvas.width-30-strip)
      // Only the drawn part of the canvas is shown: the same crop is read by the Canvas 2D painter.
      texture.repeat.set(w/canvas.width,1)
      texture.needsUpdate = true
      sprite.scale.set(height*w/canvas.height,height,1)
    } }
  }
}
