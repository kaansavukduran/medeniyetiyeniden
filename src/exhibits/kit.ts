import { BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshStandardMaterial,
  Object3D, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3 } from 'three'

type Point = [number, number, number]
export type Exhibit = (kit: Kit) => (position: number, seconds: number) => void

/** The rail runs along X, heights are measured on Y, the reader stands on the +Z side. */
export class Kit {
  readonly root = new Group()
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
    const label = new Sprite(new SpriteMaterial({map:texture,depthWrite:false,toneMapped:false}))
    label.scale.set(width,width*canvas.height/canvas.width,1)
    label.position.set(x,y,z)
    parent.add(label)
    return label
  }
}
