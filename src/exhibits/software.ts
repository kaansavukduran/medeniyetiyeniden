import { Color, type MeshStandardMaterial, type OrthographicCamera, type Scene, Vector3 } from 'three'
import { Projector, RenderableFace, RenderableLine, RenderableSprite } from 'three/examples/jsm/renderers/Projector.js'

/** Orthographic painter for WebViews without WebGL2. Uses the very same meshes and articulated joints. */
export function softwareRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No drawing context')
  const projector = new Projector()
  const light = new Vector3(-3,8,6).normalize()
  const color = new Color()
  const emission = new Color()
  return {
    draw(scene:Scene, camera:OrthographicCamera) {
      const w = canvas.width / 2, h = canvas.height / 2
      ctx.clearRect(0,0,2*w,2*h)
      const items: (RenderableFace | RenderableLine | RenderableSprite)[] = projector.projectScene(scene,camera,true,true).elements
      for (const item of items) {
        const material = item.material as MeshStandardMaterial
        if (!material || !material.visible || material.opacity <= .005) continue
        ctx.globalAlpha = material.opacity
        if (item instanceof RenderableSprite) {
          const img = material.map?.image
          if (img instanceof HTMLCanvasElement || img instanceof HTMLImageElement) {
            const sw = item.scale.x*w, sh = item.scale.y*h
            // A sign shows only the cropped part of its canvas (texture repeat and offset).
            const { repeat, offset } = material.map!
            ctx.drawImage(img,offset.x*img.width,offset.y*img.height,repeat.x*img.width,repeat.y*img.height,(1+item.x)*w-sw/2,(1-item.y)*h-sh/2,sw,sh)
          }
        } else {
          const a = item.v1.positionScreen, b = item.v2.positionScreen
          const ax=(1+a.x)*w, ay=(1-a.y)*h, bx=(1+b.x)*w, by=(1-b.y)*h
          if (item instanceof RenderableLine) {
            ctx.strokeStyle = material.color?.getStyle() ?? '#ead6a2'
            ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke()
            continue
          }
          const c = item.v3.positionScreen
          const cx=(1+c.x)*w, cy=(1-c.y)*h
          if (Math.abs((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)) < .2) continue
          color.copy(material.color ?? item.color)
          if (material.vertexColors) color.multiply(item.color)
          color.multiplyScalar(.58 + .63*Math.max(0,item.normalModel.dot(light)))
          if (material.emissive) color.add(emission.copy(material.emissive).multiplyScalar(material.emissiveIntensity ?? 1))
          ctx.fillStyle = color.getStyle()
          ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(cx,cy); ctx.closePath(); ctx.fill()
          const bitmap = material.map?.image
          if ((bitmap instanceof HTMLCanvasElement || bitmap instanceof HTMLImageElement) && item.uvs.length === 3) {
            // Map the projection screen's real texture to each triangle, including at oblique angles.
            const [u,v,t] = item.uvs
            const x0 = u.x * bitmap.width, y0 = (1-u.y) * bitmap.height
            const du = (v.x-u.x)*bitmap.width, dv=(u.y-v.y)*bitmap.height
            const eu = (t.x-u.x)*bitmap.width, ev=(u.y-t.y)*bitmap.height
            const det = du*ev-eu*dv
            if (Math.abs(det) > .001) {
              const m11 = ((bx-ax)*ev-(cx-ax)*dv)/det, m12 = ((cx-ax)*du-(bx-ax)*eu)/det
              const m21 = ((by-ay)*ev-(cy-ay)*dv)/det, m22 = ((cy-ay)*du-(by-ay)*eu)/det
              ctx.save()
              ctx.clip()
              ctx.transform(m11,m21,m12,m22,ax-m11*x0-m12*y0,ay-m21*x0-m22*y0)
              ctx.drawImage(bitmap,0,0)
              ctx.restore()
            }
          }
        }
      }
      ctx.globalAlpha=1
    },
  }
}
