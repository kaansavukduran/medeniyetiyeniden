import type { Point, Rig } from './geometry.ts'
import { image } from '../labs.ts'

export function alignmentHeight(mm: number) { return 18 + mm * 1.65 }
export function opticsScreen(cm: number) { return -8 + cm * 1.65 }

export function alignment(r: Rig, [first, second]: number[]) {
  r.base('iron')
  for (const y of [-26,26]) {
    r.box(-96,y-3,0,192,6,5,'steel')
    r.box(-99,y-5,0,7,10,9,'iron')
    r.box(92,y-5,0,7,10,9,'iron')
  }
  const [left, right] = [alignmentHeight(first), alignmentHeight(second)]
  for (const [x,z,moving] of [[-65,left,false],[62,right,true]] as const) {
    r.box(x-16,-20,5,32,40,5,'iron')
    for (const y of [-15,15]) {
      r.screw(x-11,y,10)
      r.screw(x+11,y,10)
      r.box(x-10,y-3,10,20,6,z-12,'steel')
    }
    r.box(x-12,-16,z-13,24,32,6,moving ? 'brass' : 'steel')
    r.box(x-10,-13,z-7,20,26,5,'iron')
    r.disc(x-10,0,z,9,20,moving ? 'brass' : 'iron','x')
    r.disc(x+10,0,z,7,2,'steel','x')
    r.disc(x-12,0,z,7,2,'steel','x')
  }
  const rise = (right-left) / 127
  r.rod([-99,0,left-34*rise],[95,0,right+33*rise],4,'steel')
  r.disc(-84,0,left-19*rise,12,5,'brass','x')
  r.disc(-79,0,left-14*rise,6,4,'iron','x')
  r.disc(83,0,right+21*rise,6,5,'steel','x')
  r.ruler(-100,35,0,193)
  // The fixed stand and the probe follow the movable platform from above.
  r.box(32,-44,0,31,15,5,'iron')
  r.screw(38,-39,5)
  r.screw(56,-39,5)
  r.disc(47,-37,5,4.8,70,'steel')
  r.disc(47,-37,70,7,6,'iron')
  r.box(47,-39,68,19,6,6,'steel')
  r.box(60,-36,64,8,22,6,'iron')
  r.disc(64,-14,72,12,5,'iron','y')
  r.disc(64,-9,72,10,1.4,'paper','y')
  for (let tick = 0; tick < 13; tick++) {
    const a = tick * Math.PI / 8 - Math.PI / 4
    r.line([[64+Math.cos(a)*8.4,-7.5,72+Math.sin(a)*8.4],[64+Math.cos(a)*9.7,-7.5,72+Math.sin(a)*9.7]],'iron',1,.7)
  }
  const pointer = Math.PI / 2 + (second - first) * .15
  r.line([[64,-7.3,72],[64 + Math.cos(pointer)*8,-7.3,72 + Math.sin(pointer)*8]],'copper',1,1.5)
  r.disc(64,-7.4,72,1.4,.6,'dark','y',2)
  r.rod([64,-11,64],[64,-11,right+1],1.5,'steel')
  r.disc(64,-11,right-1,2.8,2,'brass')
  r.rod([61,21,11],[61,21,right-9],2,'steel')
  r.disc(61,21,10,8,4,'brass')
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    r.line([[61+Math.cos(a)*8.07,21+Math.sin(a)*8.07,10.6],[61+Math.cos(a)*8.07,21+Math.sin(a)*8.07,13.4]],'dark',0,.8)
  }
}

export function focus(r: Rig, [distance, objectDistance]: number[]) {
  r.base('wood')
  // Two rails and captive carriages share dimensions with the line of sight.
  for (const y of [-15,15]) {
    r.rod([-107,y,12],[108,y,12],2.8,'steel')
    for (const x of [-106,104]) {
      r.box(x-5,y-5,0,10,10,11,'iron')
      r.screw(x,y-3,11)
      r.disc(x-2,y,12,4.5,5,'brass','x')
    }
  }
  r.ruler(-106,26,0,212)
  const opticalZ = 48
  const lens = opticsScreen(0), object = lens - 1.65 * objectDistance, screen = opticsScreen(distance)
  const sharp = image(objectDistance)
  const inFocus = Math.abs(sharp - distance) < .001
  for (const [x, material] of [[object,'wood'],[lens,'steel'],[screen,inFocus ? 'accent' : 'iron']] as const) {
    r.box(x-6,-22,5,12,44,6,material)
    for (const y of [-15,15]) {
      r.disc(x-6,y,12,4.5,12,'brass','x')
      r.screw(x,y,11)
    }
    r.box(x-3,-5,11,6,10,15,material)
    r.disc(x,0,15,5,3,'steel')
  }
  r.box(object-4,-15,26,5,30,45,'wood')
  r.box(object+1,-12,29,1.3,23,39,'paper')
  r.line([[object+2.5,0,37],[object+2.5,0,61],[object+2.5,-4,56]],'iron',0,1.6)
  r.line([[object+2.5,0,61],[object+2.5,4,56]],'iron',0,1.6)
  r.disc(lens-2.5,0,opticalZ,23,5,'brass','x')
  r.disc(lens-3,0,opticalZ,20,6,'glass','x')
  r.disc(lens+3,0,opticalZ,17,1,'glass','x')
  for (const y of [-17,17]) r.box(lens-3,y-1.5,26,6,3,17,'steel')
  const focalPlane = opticsScreen(sharp)
  const top = opticalZ+13, inverted = opticalZ-13*sharp/objectDistance
  const imageStart = (z: number) => z + (inverted - z) * (screen-lens)/(focalPlane-lens)
  r.box(screen,-17,28,.8,34,44,'paper')
  for (const y of [-19,17]) r.box(screen-1,y,26,4,2,48,'wood')
  for (const z of [26,72]) r.box(screen-1,-19,z,4,38,2,'wood')
  // The two rays intersect at the solved image plane whether or not the screen is there.
  r.line([[object+2,0,top],[lens,0,top],[screen-.9,0,imageStart(top)]],'copper',1,1.7)
  r.line([[object+2,0,top],[lens,0,opticalZ],[screen-.9,0,imageStart(opticalZ)]],'green',1,1.7)
  for (const z of [imageStart(top), imageStart(opticalZ)]) r.disc(screen-.95,0,z,1.5,.35,'accent','x',1)
  if (inFocus) {
    const points: Point[] = [[screen+1,0,opticalZ],[screen+1,0,inverted],[screen+1,-3,inverted+4]]
    r.line(points,'green',1,1.2)
    r.line([[screen+1,0,inverted],[screen+1,3,inverted+4]],'green',1,1.2)
  } else {
    for (const z of [imageStart(top), imageStart(opticalZ)]) if (z >= 28 && z <= 72) r.disc(screen+.8,0,z,2.7,.35,'accent','x',1)
  }
}

export function wheel(r: Rig, [flow, engaged, route, load]: number[], { angle }: {angle:number}) {
  r.base('earth')
  // Timber sluice, trough and the spacing that keeps the wheel clear of the sill.
  r.box(-56,-51,0,35,104,9,'wood')
  for (const x of [-56,-24]) r.box(x,-51,9,3,104,8,'wood')
  r.box(-53,-49,9,29,100,flow ? 6.5 : .4,flow ? 'water' : 'earth')
  r.box(-53,-46,9,29,3,flow ? 4 : 11,'iron')
  for (const x of [-56,-24]) for (const y of [-48,-27,27,48]) r.box(x,y,10,3,3,7,'brass')
  for (const y of [-47,46]) {
    r.box(-60,y,0,40,6,4,'earth')
    r.box(-60,y+1,4,40,4,4,'earth')
  }
  const wheelX = -39, y = 0, z = 53, radius = 40
  for (const [x,end] of [[-95,-57],[10,37],[62,87]]) {
    r.box(x,-22,0,end-x,44,5,'wood')
    r.box(x+5,-16,5,9,9,38,'wood')
    r.box(x+5,7,5,9,9,38,'wood')
    r.box(x+1,-19,40,21,38,7,'iron')
    for (const yy of [-13,13]) r.screw(x+7,yy,47)
    const cx = x+5
    r.disc(cx,0,z,9,12,'iron','x')
    r.disc(cx+12,0,z,7,2,'steel','x')
  }
  const position = (x: number, a: number, rad: number): Point => [x,y+Math.cos(a)*rad,z+Math.sin(a)*rad]
  for (let i = 0; i < 18; i++) {
    const a = i*Math.PI/9, b = (i+1)*Math.PI/9
    const arc = (x: number) => [position(x,a,radius),position(x,b,radius),position(x,b,radius-7),position(x,a,radius-7)]
    r.solid(arc(wheelX-5),[2.5,0,0],'wood')
    r.solid(arc(wheelX+7),[2.5,0,0],'brass')
    if (i % 2 === 0) {
      r.solid([position(wheelX-5,a,radius-2),position(wheelX-5,a,radius-11),position(wheelX-5,a+.057,radius-11),position(wheelX-5,a+.057,radius-2)],[15,0,0],'wood')
    }
  }
  r.rotor('wheel',[wheelX+9,0,z],radius-6,9,angle)
  r.rod([-94,0,z],[38,0,z],4.5,'steel')
  r.disc(wheelX+9,0,z,8,4,'iron','x')
  r.disc(wheelX+13,0,z,5,2,'brass','x')
  r.rod([engaged ? 38 : 51,0,z],[103,0,z],4.5,'steel')
  r.disc(engaged ? 36 : 48,0,z,8,8,engaged ? 'brass' : 'iron','x')
  r.disc(95,0,z,14,6,'iron','x')
  r.disc(101,0,z,11,3,'paper','x')
  r.rotor('shaft',[105,0,z],9,3,engaged && flow ? angle : 0)
  if (route) {
    r.disc(72,0,z,15,27,'iron','x')
    for (let x = 75; x <= 96; x += 3) r.disc(x,0,z,15.7,1.4,'copper','x')
    r.box(76,13,z-4,16,6,8,'brass')
    r.line([[88,19,z-1],[88,27,z-1],[88,27,8],[102,27,8]],'copper',0,1.3)
  }
  if (load) {
    const powered = !!(route && engaged && flow)
    r.disc(105,29,0,8,5,'iron')
    r.disc(105,29,5,3,15,'brass')
    r.disc(105,29,20,5,3,'iron')
    r.disc(105,29,23,5.2,8,powered ? 'accent' : 'glass')
    r.disc(105,29,31,4.5,1.5,powered ? 'paper' : 'glass')
  } else {
    r.disc(103,28,1,13,5,'iron')
    r.disc(103,28,6,11,2,'earth')
    r.disc(103,28,8,3,2,'iron')
    if (!route) {
      r.rod([103,0,z-8],[103,28,z-8],2,'steel')
      r.rod([103,28,z-8],[103,28,10],2,'steel')
    }
  }
  if (flow) for (let i = 0; i < Math.ceil(flow); i++) {
    const x = -51 + i * 3.6
    r.line([[x,-43,15.6],[x,-20,15.6],[x,45,15.6]],'glass',0,1.05)
  }
}
