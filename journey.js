import * as T from 'three'
import {box,ball,mesh,group} from './toys.js'

const sky=0x209aba,navy=0x224055,cream=0xfff5db,red=0xf14c36,gold=0xffbf24
const pi=Math.PI
function plane(parent,colors){
 const rig=group(parent),body=group(rig)
 const hull=ball(body,red,0,0,0,.66,.68,2.25)
 ball(body,0x86d9f6,0,.48,.33,.52,.57,.91)
 box(body,cream,0,.12,.28,6.4,.16,1.12)
 box(body,cream,0,.17,-1.75,2.75,.13,.67)
 box(body,red,0,.53,-1.86,.14,1.16,.76)
 for(const s of [-1,1]){
  box(body,red,s*2.86,.13,.28,.45,.19,1.15)
  ball(body,gold,s*3.2,.12,.28,.21,.12,.55)
  box(body,navy,s*.56,-.54,.59,.09,.68,.11)
  ball(body,navy,s*.56,-.85,.59,.14,.28,.28)
 }
 const prop=group(body,0,0,2.24)
 box(prop,navy,0,0,0,.16,2.46,.11)
 ball(prop,gold,0,0,.08,.23,.23,.28)
 for(const s of [-1,1])box(prop,cream,0,s*1.12,0,.18,.21,.13)
 return {rig,move([x,y,z,a,i],dt,roll=0){
  rig.position.set(x,y,z);rig.rotation.y=a;body.rotation.z=roll
  prop.rotation.z+=dt*27;hull.material.color.setHex(colors[i])
 }}
}
function throughRoad(w,g){
 // A continuous ribbon at the same elevation used by walkers and tyres.
 const verts=[],idx=[]
 for(let j=0;j<=536;j++){
  const x=j*.25-67,z=w.road(x),y=w.roadY(x),k=j*2
  verts.push(x,y,z-2.08,x,y,z+2.08)
  if(!j||w.oval(x,z)<.89||Math.abs(x-w.river(8))<3.7)continue
  idx.push(k-2,k-1,k,k,k-1,k+1)
  if(j%9===0)box(g,cream,x,y+.032,z,1.12,.035,.11).rotation.y=-Math.atan(w.road(x+.5)-w.road(x-.5))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(g,geo,0xa57148,0,0,0)
 for(const sign of [-1,1]){
  const x=sign*65.5
  for(const s of [-1,1]){
   box(g,navy,x,4.45,8+s*2.37,.78,4,.68)
   for(let j=0;j<3;j++)box(g,gold,x,3.15+j*1.25,8+s*2.37,.88,.27,.77)
   ball(g,cream,x,6.92,8+s*2.37,.48,.48,.48)
  }
  box(g,sky,x,6.5,8,1,.67,5.5)
  for(let j=0;j<11;j++){
   const a=j*pi/10
   ball(g,j%2?gold:cream,x,6.6+Math.sin(a)*1.6,8+Math.cos(a)*2.28,.29,.29,.29)
  }
  for(let i=0;i<3;i++){
   const arch=mesh(g,new T.TorusGeometry(2.19,.055,6,36,pi),0x8cfff5,x-sign*i*.61,2.73,8)
   arch.scale.y=1.66;arch.rotation.y=pi/2;arch.material.emissive.setHex(0x29b5b4)
  }
 }
}
export function journeys(w,truck,batch,colors){
 const g=group(w.scene)
 throughRoad(w,g)
 const field=group(g,54,2.62,-8)
 box(field,sky,0,2,0,8.7,4,5.65)
 box(field,navy,0,1.8,2.87,7.3,3.58,.13)
 for(const s of [-1,1]){
  box(field,cream,s*2.25,4.42,0,4.91,.25,6.36).rotation.z=-s*.26
  box(field,sky,s*1.82,4,0,4.48,1.04,5.6).rotation.z=-s*.26
  box(field,cream,s*3.78,1.85,2.94,.27,3.7,.27)
 }
 box(field,red,0,4.14,3,2.52,.95,.16)
 box(field,cream,0,4.15,3.1,1.63,.17,.08)
 box(field,cream,0,4.15,3.1,.2,.76,.08)
 box(field,navy,0,.06,7.4,7,.12,9.2)
 for(let i=0;i<5;i++)box(field,cream,0,.14,3.65+i*1.68,.14,.03,.93)
 for(const s of [-1,1])for(let i=0;i<6;i++)ball(field,gold,s*3.52,.24,3+i*1.7,.14,.18,.14)
 box(field,cream,-5.4,2.54,1,.1,5.1,.1)
 for(let i=0;i<6;i++)box(field,i%2?cream:red,-5.4-i*.34,5-i*.07,1,.36,.74-i*.08,.74-i*.08)
 batch(field);batch(g)
 const parked=plane(w.scene,colors),remote=plane(w.scene,colors),car=truck(w.scene)
 parked.move([54,3.88,-3.2,0,0],0)
 remote.rig.visible=car.rig.visible=false
 w.remoteRide=(peer,dt,page)=>{
  const flying=peer?.place==='hangar'&&!!peer.flight
  parked.rig.visible=page!=='hangar'&&(!flying||peer.flight[1]>6)
  remote.rig.visible=!!flying
  car.rig.visible=peer?.place==='garage'&&!!peer.drive
  if(flying)remote.move(peer.flight,dt)
  if(car.rig.visible){
   const [x,z]=peer.drive
   car.move(...peer.drive,dt*6)
   car.rig.position.y=w.island.floor(x,z)+.09
  }
 }
 w.crossing=()=>{
  w.snapRide=true
  const flash=document.createElement('div')
  flash.style.cssText='position:fixed;inset:0;background:#e5ffff;pointer-events:none;z-index:99'
  document.body.append(flash)
  flash.animate([{opacity:.94},{opacity:0}],{duration:490,fill:'forwards'}).onfinish=()=>flash.remove()
 }
 w.newPlane=stage=>plane(stage,colors)
 w.clouds=stage=>{
  const edge=group(stage)
  for(const s of [-1,1])for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++){
   const h=2.7-.41*Math.abs(i)
   ball(edge,0xfffbf0,s*81,14+h*.35,j*15+i*2.3,3,h,3.2)
   ball(edge,0xebfaff,j*22+i*3,14+h*.35,s*52,4.1,h,3)
  }
  batch(edge)
  return edge
 }
}
export function hangar(stage,w,ui,btn,node,keys,home){
 const clouds=w.clouds(stage),craft=w.newPlane(stage),net=w.island,row=node('div',ui,'dock motors')
 const status=node('div',ui,'ranchStatus')
 let flying=false,x=54,y=3.88,z=-3.2,a=0,bank=0,age=0
 function ready(){
  flying=false;x=54;y=3.88;z=-3.2;a=bank=age=0
  row.replaceChildren();status.textContent='🛩️ Hangar'
  btn(row,'Take off','🛩️ Take off',()=>{
   flying=true;row.replaceChildren()
   const hold=(key,label,icon)=>{
    const b=btn(row,label,icon,()=>{},key==='w'?'gas':'')
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[key]=true}
    b.onlostpointercapture=()=>keys[key]=false
   }
   hold('a','Left','◀');hold('d','Right','▶')
   btn(row,'Land','🛬 Land',()=>{w.crossing();ready()})
   hold('s','Slow','▼');hold('w','Boost','▲')
  },'save')
 }
 ready()
 return (dt,eye,aim,_,t)=>{
  if(net.paused)dt=0
  const held=(k,b)=>Number(!!(keys[k]||keys['arrow'+b]))
  clouds.visible=flying
  if(flying){
   age+=dt
   const steer=held('d','right')-held('a','left')
   const speed=10+held('w','up')*8-held('s','down')*5
   if(age<2.6)a=-pi/2*w.smooth(.48,2.6,age)
   else a=(a-steer*dt*1.32)%(2*pi)
   bank+=((age<2.6&&age>.48?.35:steer*.48)-bank)*Math.min(1,5*dt)
   x+=Math.sin(a)*speed*dt;z+=Math.cos(a)*speed*dt
   if(Math.abs(x)>78||Math.abs(z)>49){
    if(Math.abs(x)>78)x=-Math.sign(x)*76
    if(Math.abs(z)>49)z=-Math.sign(z)*47
    w.crossing()
   }
   const target=4+13*w.smooth(.1,2.5,age)+.55*Math.sin(t*1.7)
   y=Math.max(target,w.height(x,z)+6*w.smooth(.15,1.1,age))
   eye.set(x-10*Math.sin(a),y+6.8,z-10*Math.cos(a))
   aim.set(x+4*Math.sin(a),y-2.6,z+4*Math.cos(a))
   status.textContent='🛩️ '+Math.round(y)+' m'
  }else{
   eye.set(59,6.3,Math.max(4,8/w.camera.aspect));aim.set(54,4.38,-3.4)
  }
  net.flight=[x,y,z,a,net.slot]
  craft.move(net.flight,dt,bank)
 }
}
