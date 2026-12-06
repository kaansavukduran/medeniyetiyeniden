import { ACESFilmicToneMapping, AmbientLight, Box3, Color, DirectionalLight, HemisphereLight,
  Material, Mesh, Object3D, OrthographicCamera, PCFSoftShadowMap, Raycaster, Scene, Texture, Vector2, Vector3,
  WebGLRenderer, type BufferGeometry } from 'three'
import { Kit } from './kit'
import { softwareRenderer } from './software'
import { digitalExhibits } from './digital'
import { fieldExhibits } from './field'
import { infrastructureExhibits } from './infrastructure'
import { mechanicalExhibits } from './mechanical'
import { scienceExhibits } from './science'

const exhibits = {...digitalExhibits,...fieldExhibits,...infrastructureExhibits,...mechanicalExhibits,...scienceExhibits}
const clamp = (v:number,min:number,max:number) => Math.max(min,Math.min(max,v))
const disposeTree = (root:Object3D) => {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>(), textures = new Set<Texture>()
  root.traverse(obj => {
    const mesh = obj as Mesh
    if (mesh.geometry) geometries.add(mesh.geometry)
    if (mesh.material) for (const m of [mesh.material].flat()) materials.add(m)
  })
  materials.forEach(m => { for (const value of Object.values(m)) if (value instanceof Texture) textures.add(value); m.dispose() })
  textures.forEach(t => t.dispose())
  geometries.forEach(g => g.dispose())
}

export function openStudio(surface:HTMLElement,key:string,seek:(n:number)=>void,pause:()=>void,onFailure:()=>void) {
  const scene = new Scene()
  const kit = new Kit()
  const pose = exhibits[key](kit)
  pose(0,0)
  scene.add(kit.root)
  scene.add(new HemisphereLight('#fff4db','#79968b',1.7),new AmbientLight('#ffeada',.52))
  const sun = new DirectionalLight('#ffedce',2.2)
  sun.position.set(-4,9,6); sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.3,far:30})
  sun.shadow.normalBias=.018
  sun.shadow.bias=-.0003
  scene.add(sun)
  const rim=new DirectionalLight('#b0ecff',1.85)
  rim.position.set(3,5,-5); scene.add(rim)
  const camera=new OrthographicCamera(-6,6,4,-4,.1,80)
  const raycaster=new Raycaster()
  const ndc=new Vector2()
  function newCanvas() {
    const canvas=document.createElement('canvas')
    canvas.className='exhibit-canvas'
    canvas.tabIndex=0
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label','Döndürülebilir üç boyutlu sahne')
    return canvas
  }
  let canvas=newCanvas()
  let gpu:WebGLRenderer | undefined
  try {
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
    if (context) gpu=new WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true})
  } catch { canvas=newCanvas() }
  if (gpu) {
    gpu.setClearColor(new Color('#162c29'),0)
    gpu.shadowMap.enabled=true; gpu.shadowMap.type=PCFSoftShadowMap
    gpu.toneMapping=ACESFilmicToneMapping; gpu.toneMappingExposure=1.06
  } else canvas=newCanvas()
  const cpu=gpu ? undefined : softwareRenderer(canvas)
  canvas.dataset.renderer=gpu ? 'webgl2' : 'canvas2d'
  surface.textContent = ''
  surface.append(canvas)
  const size=new Box3().setFromObject(kit.root)
  const center=size.isEmpty()?new Vector3(0,1.4,0):size.getCenter(new Vector3())
  // Keep the centre and field of view stable as parts move off their starting positions.
  const target=new Vector3(clamp(center.x,-.6,.6),clamp(center.y,1.1,1.85),clamp(center.z,-.4,.4))
  // Show enough of the optical receiver's face to read the projected image from the first view.
  const initialAzimuth = key.endsWith('/odak') ? .69 : .37
  let azimuth=initialAzimuth, elevation=.42, zoom=1
  let position=0, seconds=0, width=0,height=0, disposed=false
  let pending=0, visible=true
  const viewSize = Math.max(5.3,Math.min(6.7,(size.max.x-size.min.x)*.55 + .25))
  function render() {
    if (!visible||disposed||!width||!height) return
    const half=Math.max(viewSize,3.35*width/height)/zoom
    camera.left=-half;camera.right=half;camera.top=half*height/width;camera.bottom=-camera.top
    camera.position.set(target.x+15*Math.sin(azimuth)*Math.cos(elevation),target.y+15*Math.sin(elevation),target.z+15*Math.cos(azimuth)*Math.cos(elevation))
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    pose(position,seconds)
    if (gpu) gpu.render(scene,camera)
    else cpu!.draw(scene,camera)
  }
  function redraw() {
    if (!pending&&!disposed) pending=requestAnimationFrame(()=>{pending=0;render()})
  }
  function resize() {
    const box=canvas.getBoundingClientRect()
    if(!box.width||!box.height)return
    width=box.width;height=box.height
    const ratio=Math.min(devicePixelRatio||1,gpu?1.65:1)
    if(gpu){gpu.setPixelRatio(ratio);gpu.setSize(width,height,false)}
    else {canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)}
    redraw()
  }
  const resizer=new ResizeObserver(resize)
  resizer.observe(canvas)
  const intersect=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)redraw()})
  intersect.observe(canvas)
  function hitAt(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect()
    ndc.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
    raycaster.setFromCamera(ndc,camera)
    const hits=raycaster.intersectObjects(kit.root.children,true)
    for(const hit of hits) {
      let node:Object3D|null=hit.object
      let target:Object3D|undefined
      let shown=true
      while(node && node!==kit.root) {
        if(!node.visible){shown=false;break}
        if(node.userData.screenRail || Number.isInteger(node.userData.step))target??=node
        node=node.parent
      }
      if(shown&&target)return target
      if(shown&&hit.object instanceof Mesh && hit.object.material && !(hit.object.material as Material).transparent) break
    }
  }
  let drag:{id:number;x:number;y:number;a:number;e:number;p:number;hit:Object3D|undefined;moved:boolean}|undefined
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    pause()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:azimuth,e:elevation,p:position,hit:hitAt(e),moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<3&&!drag.moved)return
    drag.moved=true
    if(drag.hit?.userData.screenRail){
      const original=drag.p<1.5?21+9*Math.min(drag.p,1):30-10*Math.max(0,drag.p-2)
      const a=new Vector3(0,1.56,0).project(camera), b=new Vector3(.07,1.56,0).project(camera)
      const sx=(b.x-a.x)*width/2,sy=(a.y-b.y)*height/2
      const cm=original+(dx*sx+dy*sy)/Math.max(.001,sx*sx+sy*sy)
      seek(drag.p<1.5?clamp((cm-21)/9,0,1):2+clamp((30-cm)/10,0,1))
    }else{
      azimuth=drag.a-dx/width*4.1;elevation=clamp(drag.e+dy/height*1.9,.09,1.1)
      redraw()
    }
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&Number.isInteger(drag.hit?.userData.step))seek(drag.hit!.userData.step)
    drag=undefined
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=undefined}
  canvas.onkeydown=e=>{
    const delta:Record<string,[number,number]>={ArrowLeft:[-.17,0],ArrowRight:[.17,0],ArrowUp:[0,.13],ArrowDown:[0,-.13]}
    if(e.key==='Home'){azimuth=initialAzimuth;elevation=.42;zoom=1}
    else if(delta[e.key]){azimuth+=delta[e.key][0];elevation=clamp(elevation+delta[e.key][1],.09,1.1)}
    else return
    e.preventDefault();pause();redraw()
  }
  const lost=(e:Event)=>{e.preventDefault();if(!disposed)onFailure()}
  canvas.addEventListener('webglcontextlost',lost)
  resize()
  return {
    draw(p:number,t:number){position=p;seconds=t;redraw()},
    zoom(enlarged:boolean){zoom=enlarged?1.62:1;redraw()},
    get renderer(){return gpu?'webgl2':'canvas2d'},
    dispose(){
      disposed=true;resizer.disconnect();intersect.disconnect();cancelAnimationFrame(pending)
      canvas.removeEventListener('webglcontextlost',lost)
      disposeTree(scene);sun.shadow.dispose();gpu?.dispose();gpu?.forceContextLoss();canvas.remove()
    },
  }
}
