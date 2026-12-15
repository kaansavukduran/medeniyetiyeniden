import { Box3, Material, Mesh, Object3D, OrthographicCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { Kit } from './kit'
import { disposeTree, keepContext, legibleText, lightScene, makeCanvas } from './stage'
import { digitalExhibits } from './digital'
import { fieldExhibits } from './field'
import { infrastructureExhibits } from './infrastructure'
import { mechanicalExhibits } from './mechanical'
import { scienceExhibits } from './science'
export { openBench } from './bench'

const exhibits = {...digitalExhibits,...fieldExhibits,...infrastructureExhibits,...mechanicalExhibits,...scienceExhibits}
const clamp = (v:number,min:number,max:number) => Math.max(min,Math.min(max,v))

/** A guided scene at its first stage: the parts, lights, camera target and framing of one lesson. */
function compose(key:string) {
  const scene = new Scene()
  const kit = new Kit()
  const pose = exhibits[key](kit)
  pose(0,0)
  scene.add(kit.root)
  const sun=lightScene(scene)
  const size=new Box3().setFromObject(kit.root)
  const center=size.isEmpty()?new Vector3(0,1.4,0):size.getCenter(new Vector3())
  // Keep the centre and field of view stable as parts move off their starting positions.
  const target=new Vector3(clamp(center.x,-.6,.6),clamp(center.y,1.1,1.85),clamp(center.z,-.4,.4))
  // Show enough of the optical receiver's face to read the projected image from the first view.
  const initialAzimuth = key.endsWith('/odak') ? .69 : .37
  const viewSize = Math.max(5.3,Math.min(6.7,(size.max.x-size.min.x)*.55 + .25))
  return { scene, kit, pose, sun, target, initialAzimuth, viewSize, text: legibleText(kit) }
}
type Composed = ReturnType<typeof compose>

function aim(camera:OrthographicCamera,shot:Composed,width:number,height:number,azimuth:number,elevation:number,zoom:number) {
  const half=Math.max(shot.viewSize,3.35*width/height)/zoom
  const {target}=shot
  camera.left=-half;camera.right=half;camera.top=half*height/width;camera.bottom=-camera.top
  camera.position.set(target.x+15*Math.sin(azimuth)*Math.cos(elevation),target.y+15*Math.sin(elevation),target.z+15*Math.cos(azimuth)*Math.cos(elevation))
  camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}

export function openStudio(surface:HTMLElement,key:string,seek:(n:number)=>void,pause:()=>void,onFailure:()=>void) {
  const shot = compose(key)
  const { scene, kit, pose, sun, initialAzimuth } = shot
  const camera=new OrthographicCamera(-6,6,4,-4,.1,80)
  const raycaster=new Raycaster()
  const ndc=new Vector2()
  // A lost WebGL context may come back, or the stage moves to Canvas 2D on a new canvas (keepContext).
  let {canvas,gpu,cpu}=makeCanvas('Döndürülebilir üç boyutlu sahne. Odaktayken oklar döndürür, Home ilk açıya döndürür.')
  surface.textContent = ''
  surface.append(canvas)
  let azimuth=initialAzimuth, elevation=.42, zoom=1
  let position=0, seconds=0, width=0,height=0, disposed=false
  let pending=0, visible=true, contextLost=false
  function paint() {
    aim(camera,shot,width,height,azimuth,elevation,zoom)
    shot.text.restore()
    pose(position,seconds)
    const fit=shot.text.fit(camera,width,height)
    canvas.dataset.textPx=fit.font.toFixed(1)
    canvas.dataset.textOverlaps=String(fit.overlaps)
    if (gpu) gpu.render(scene,camera)
    else cpu!.draw(scene,camera)
  }
  function render() {
    if (!visible||disposed||contextLost||!width||!height) return
    paint()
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
  const context=keepContext(canvas,{
    lost(){contextLost=true;cancelAnimationFrame(pending);pending=0},
    restored(){
      contextLost=false
      if(!visible||!width||!height)return redraw()
      // Drawn at once, so a context that cannot draw moves this stage to Canvas 2D.
      paint()
      if(gpu?.getContext().isContextLost())throw new Error('Context lost again')
    },
    software(next,painter){
      resizer.unobserve(canvas);intersect.unobserve(canvas)
      gpu?.dispose()
      canvas=next;gpu=undefined;cpu=painter;contextLost=false
      resizer.observe(canvas);intersect.observe(canvas)
      resize()
    },
    failed(){if(!disposed)onFailure()},
  })
  resize()
  return {
    draw(p:number,t:number){position=p;seconds=t;redraw()},
    /**
     * The first frame of another lesson's scene, drawn with this stage's renderer and size and copied
     * out, so a turning page can show its neighbour's model instead of an empty frame. The other scene
     * is built, drawn once and released in the same task, then this scene is drawn again: the
     * screen never shows the neighbour and the page still holds one WebGL context.
     */
    snapshot(other:string) {
      if(disposed||contextLost||!gpu||!width||!height||!(other in exhibits))return undefined
      const copy=document.createElement('canvas')
      copy.width=canvas.width;copy.height=canvas.height
      const draw=copy.getContext('2d')
      if(!draw)return undefined
      const next=compose(other)
      try {
        const look=new OrthographicCamera(-6,6,4,-4,.1,80)
        aim(look,next,width,height,next.initialAzimuth,.42,1)
        next.text.fit(look,width,height)
        gpu.render(next.scene,look)
        draw.drawImage(canvas,0,0)
      } finally {
        disposeTree(next.scene);next.sun.shadow.dispose()
        paint()
      }
      return copy
    },
    zoom(enlarged:boolean){zoom=enlarged?1.62:1;redraw()},
    get renderer(){return gpu?'webgl2':'canvas2d'},
    dispose(){
      disposed=true;resizer.disconnect();intersect.disconnect();cancelAnimationFrame(pending)
      context.stop()
      disposeTree(scene);sun.shadow.dispose();gpu?.dispose();gpu?.forceContextLoss();canvas.remove()
    },
  }
}
