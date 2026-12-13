import * as T from 'three'
import {animal,ball,box,group,mesh} from './toys.js'
const V=(...v)=>new T.Vector3(...v)
export function aquarium(stage,list,w){
 stage.position.set(0,52,0)
 const back=box(stage,0x166482,0,0,-4,35,19,.25)
 back.material.emissive.setHex(0x063546)
 box(stage,0xffce89,0,-3.15,0,32,.52,9)
 const lamp=new T.PointLight(0x79ffff,60,13)
 lamp.position.set(0,3,0);stage.add(lamp)
 const strands=[],bubbles=[]
 for(let i=0;i<44;i++){
  const x=(i%22-10.5)*.86,z=-2.9+(i%4)*.57
  ball(stage,[0x43597a,0x609cad,0x506e88][i%3],x,-2.88,z,.67,.18+(i%5)*.11,.64)
  const g=group(stage,x,-2.8,z)
  for(let j=-1;j<=1;j++){
   const h=.48+(i%6)*.15
   ball(g,[0x1aa589,0x61c578,0x12bbac][i%3],j*.21,h,0,.13,h,.08).rotation.z=-j*.31
  }
  strands.push(g)
  const b=ball(stage,0xb5faff,0,0,0,.07,.07,.07)
  b.material.transparent=true;b.material.opacity=.49;b.material.depthWrite=false;bubbles.push(b)
 }
 for(const x of [-5,4,-3,6]){
  const g=group(stage,x,-2.9,.74)
  for(let j=-2;j<=2;j++){
   const h=.75-Math.abs(j)*.14
   ball(g,x<0?0xff7162:0xb461ed,j*.24,h,0,.157,h,.175).rotation.z=-j*.31
  }
 }
 for(let i=0;i<7;i++){
  const ray=box(stage,0xb5ffff,i*3-9,0,-3.77,.7+(i%2),12,.02)
  ray.rotation.z=-.39;ray.material.transparent=true;ray.material.opacity=.093
 }
 for(const x of [-7.5,7.5])box(stage,0x17636e,x,0,2,.3,9,.3)
 for(const y of [-3.25,3.76])box(stage,0xf0b24d,0,y,2,15.3,.32,.32)
 const fish=list.map(({n,v},i)=>{
  const f=animal(stage,n,v)
  f.scale.setScalar(list.length>5?.67:1.04)
  f.position.set((i%4-1.5)*2.5,1-i%3,0);return f
 })
 const flakes=Array.from({length:12},()=>ball(stage,0xffae40,0,0,0,.078,.067,.077))
 let target=0,last=-10,now=0
 w.stage.feed=x=>{target=T.MathUtils.clamp((x/innerWidth-.5)*14,-5,5);last=now}
 return (dt,eye,aim,_,t)=>{
  now=t
  const age=t-last
  eye.set(.35*Math.sin(t*.38),52.6,Math.max(10,15.5/w.camera.aspect))
  aim.set(0,52,0)
  bubbles.forEach((b,i)=>b.position.set(Math.sin(i*9)*6.8+.15*Math.sin(t*2+i),(i*1.77+t*(.54+i%4*.08))%7-3,-2+i%3*.56))
  strands.forEach((g,i)=>g.rotation.z=.23*Math.sin(1.5*t+i*.22))
  flakes.forEach((m,i)=>{
   m.visible=age<3.7
   m.position.set(target+Math.sin(i*7)*1.4,3.25-age*1.43+i%4*.18,.1+Math.cos(i))
  })
  fish.forEach((m,i)=>{
   const p=t*(.42+i*.025)+i*2.31
   const x=age<4?target+Math.cos(i*2.4)*1.18:Math.sin(p)*(4.9-i%3*.42)
   const y=list[i].n==='crab'?-2.23:age<4?Math.min(2,3-age*1.38)+Math.sin(i)*.56:Math.sin(p*1.4)*1.75+.22
   m.rotation.y=T.MathUtils.damp(m.rotation.y,Math.atan((x-m.position.x)*4),4,dt)
   m.position.lerp(V(x,y,Math.cos(i*3.9+t*.63)*1.19),1-Math.exp(-dt*(age<4?2.5:1.7)))
   m.rotation.z=.11*Math.sin(t*2+i);m.userData.swim(t)
  })
 }
}

export const fur=['#e79550','#f5dfbe','#715441','#8fa5bf','#f1a5c7','#99d8c2','#bd99eb']
export const collars=['#eb4352','#20a7af','#7d59dc','#f7ac24']
export function buddy(parent,recipe){
 const [kind,hue,tag,pattern]=recipe
 const g=group(parent),c=fur[hue],milk=0xfff2d9,ink=0x241e32,legs=[]
 ball(g,c,0,.56,-.12,.5,.48,.75)
 const head=group(g,0,1,.44)
 ball(head,c,0,.03,0,.61,.56,.55)
 for(const s of [-1,1]){
  if(kind===0)ball(head,0x844b2d,s*.55,.08,-.02,.19,.43,.23).rotation.z=s*.25
  if(kind===1){
   mesh(head,new T.ConeGeometry(.236,.51,12),c,s*.37,.5,0).rotation.z=-s*.35
   mesh(head,new T.ConeGeometry(.124,.27,10),0xffa59e,s*.37,.51,.12).rotation.z=-s*.35
   for(let j=0;j<3;j++)ball(head,ink,s*.49,-.11+j*.055,.43,.21,.01,.01).rotation.z=s*(j-1)*.16
  }
  if(kind===2){
   ball(head,c,s*.29,.65,0,.18,.48,.14).rotation.z=-s*.29
   ball(head,0xffa8af,s*.29,.66,.08,.106,.355,.095).rotation.z=-s*.29
  }
  if(pattern===1&&s===-1)ball(head,0x724332,-.24,.12,.425,.206,.23,.078)
  if(pattern===2)for(let k=0;k<3;k++)ball(g,milk,s*.44,.67,-.36+k*.26,.068,.15,.103).rotation.x=.22
  ball(head,ink,s*.23,.105,.504,.086,.109,.066)
  ball(head,0xffffff,s*.23-.022,.14,.566,.026,.026,.021)
  ball(head,milk,s*.105,-.107,.483,.173,.135,.116)
  for(const z of [-.46,.23])legs.push(ball(g,milk,s*.28,.21,z,.152,.213,.187))
 }
 ball(head,ink,0,-.042,.607,.094,.062,.046)
 ball(g,collars[tag],0,.71,.34,.535,.106,.49)
 ball(g,0xffca3e,0,.588,.806,.107,.116,.045)
 const tail=group(g,0,.59,-.65)
 ball(tail,kind===2?milk:c,0,.23,-.22,.168,kind===2?.17:.39,.185).rotation.x=-.67
 g.userData.step=(t,moving)=>{
  tail.rotation.z=Math.sin(t*7)*.78;head.rotation.z=.1*Math.sin(2*t)
  legs.forEach((m,i)=>m.position.y=.21+(moving?.158*Math.max(0,Math.sin(t*12+(i===1||i===2?3.14:0))):0))
 }
 return g
}
export function adoption(stage,recipe){
 stage.position.set(13,5.7,11)
 const m=buddy(stage,recipe)
 mesh(stage,new T.CylinderGeometry(1.39,1.55,.36,48),0xc17d46,0,-.22,0)
 mesh(stage,new T.CylinderGeometry(1.34,1.34,.11,48),0x7dc05c,0,-.04,0)
 return (dt,eye,aim,_,t)=>{
  const tall=wPortrait()
  eye.set(13,6.95,11+(tall?6.7:4.15));aim.set(tall?13:14.11,5.7+(tall?-.15:1),11)
  m.rotation.y=.47*Math.sin(t*1.4);m.userData.step(t,false)
 }
}
function wPortrait(){return innerWidth<=innerHeight}
export function petWalk(w,page){
 const root=group(w.scene)
 let pup,last
 w.update.push((t,dt)=>{
  root.visible=page()==='map'
  if(!root.visible||!pup)return
  const p=w.island.pos
  const d=pup.position.distanceTo(p)
  if(d>6)pup.position.copy(p).add(V(1.23,0,.3))
  const walking=d>1.42
  if(walking)pup.position.lerp(p,Math.min(.95,dt*3))
  pup.position.y=p.y
  pup.rotation.y=T.MathUtils.damp(pup.rotation.y,walking?Math.atan2(p.x-pup.position.x,p.z-pup.position.z):.28*Math.sin(t*1.6),6,dt)
  pup.userData.step(t,walking)
 })
 return recipe=>{
  if(last===JSON.stringify(recipe))return
  last=JSON.stringify(recipe)
  if(pup){root.remove(pup);pup.traverse(m=>{m.material?.dispose();if(m.geometry?.type==='ConeGeometry')m.geometry.dispose()})}
  pup=recipe?buddy(root,recipe):null
  if(pup){pup.position.copy(w.island.pos).add(V(1.36,0,.2));pup.scale.setScalar(.77)}
  w.buddy=pup
 }
}
export function landmarks(w){
 const house=group(w.scene,-17,w.height(-17,-1),-1)
 box(house,0xfbbc66,0,.79,0,2.24,1.68,1.95)
 for(const side of [-1,1]){
  box(house,0xbe4636,side*.62,1.98,0,1.71,.25,2.42).rotation.z=-side*.54
  for(const z of [-.94,.94])box(house,0xffe6af,side*1.08,.82,z,.17,1.66,.19)
 }
 box(house,0x5c392a,0,.44,1,.94,.94,.1)
 ball(house,0x5c392a,0,.92,1,.47,.47,.06)
 box(house,0xffe5a7,0,1.57,1.1,.68,.155,.09)
 for(const side of [-1,1])for(const v of [-1,1])ball(house,0xffe5a7,side*.36,1.57+v*.09,1.1,.113,.113,.072)
 const dome=group(w.scene,21.6,w.height(21.6,20.5),20.5)
 mesh(dome,new T.CylinderGeometry(1.32,1.52,.85,36),0x146278,0,.32,0)
 mesh(dome,new T.CylinderGeometry(1.42,1.42,.15,36),0xf4c25f,0,.76,0)
 const glass=ball(dome,0x4aeaf5,0,1.61,0,1.36,1.34,1.36)
 glass.material.transparent=true;glass.material.opacity=.38;glass.material.depthWrite=false
 const fish=animal(dome,'fish')
 fish.position.y=1.58;fish.scale.setScalar(.78)
 w.update.push(t=>{fish.rotation.y=1.26*Math.sin(t);fish.position.y=1.58+.16*Math.sin(2*t);fish.userData.swim(t)})
}
