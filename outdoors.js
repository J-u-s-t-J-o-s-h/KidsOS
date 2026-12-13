import * as T from 'three'
import {actor} from './adventure.js'
import {animal,group,box,ball,mesh,clear} from './toys.js'
import spots from './acorns.json'
const V=(...v)=>new T.Vector3(...v)
const species=['fish','turtle','crab','whale']
const cream=0xffe8b8,wood=0x9c5231,teal=0x137a80

function nut(g){
 ball(g,0xed922e,0,0,0,.32,.41,.32)
 ball(g,0x894231,0,.22,0,.38,.18,.38)
 ball(g,wood,.035,.4,0,.066,.14,.066).rotation.z=-.28
 ball(g,0x94ce3c,.18,.45,0,.17,.066,.09).rotation.z=.36
 ball(g,cream,-.14,.03,.28,.05,.084,.03)
}
function hull(parent){
 const boat=group(parent)
 for(let i=-10;i<=10;i++){
  const x=i*.25,k=1-(i/11)**2,y=.26+.22*(1-k)
  box(boat,0xad603a,x,.14,0,.252,.2,k*2.18)
  for(const side of [-1,1]){
   const z=side*k*1.09,a=Math.atan(side*i*.072)
   box(boat,teal,x,y,z,.31,.68,.125).rotation.y=a
   box(boat,cream,x,y+.34,z,.31,.095,.148).rotation.y=a
   box(boat,0xffaa36,x,y+.11,z,.302,.074,.139).rotation.y=a
  }
 }
 for(const x of [-.87,.87])box(boat,0xd78c49,x,.39,0,.73,.14,1.91)
 mesh(boat,new T.TorusGeometry(.255,.088,10,36),0xff5731,0,.49,1.19)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2
  box(boat,cream,.25*Math.cos(a),.49+.25*Math.sin(a),1.19,.19,.125,.19).rotation.z=a
 }
 return boat
}
export function outdoors(w,page,bag,collect){
 const stall=group(w.scene,2,w.height(2,16.7),16.7)
 const shopkeeper=actor();stall.add(shopkeeper.root);shopkeeper.dress([3,4,1])
 shopkeeper.root.position.z=-.33
 for(const x of [-1.53,1.53])box(stall,wood,x,1.42,0,.14,3,.15)
 for(let i=-5;i<=5;i++){
  const c=i%2?0xe65539:cream
  box(stall,c,i*.345,2.81,0,.349,.13,2.5).rotation.x=.18
  ball(stall,c,i*.345,2.57,1.2,.178,.22,.095)
 }
 box(stall,teal,0,.39,.64,3.18,.9,.71)
 box(stall,cream,0,.86,.64,3.41,.15,.86)
 for(const x of [-1.08,1.08]){
  const g=group(stall,x,1.15,.67)
  if(x<0){nut(g);g.scale.setScalar(.66)}
  else for(let j=-1;j<2;j++)ball(g,0xffc04c,j*.17,0,0,.15,.22,.16)
 }
 const dock=hull(w.scene);dock.position.set(2,0,32)
 const items=spots.map(([x,z])=>{
  const g=group(w.scene,x,w.height(x,z)+.54,z)
  nut(g)
  const halo=mesh(g,new T.TorusGeometry(.53,.043,8,28),0xffdd5d,0,-.37,0)
  halo.material.emissive.setHex(0xd47c0a);halo.rotation.x=Math.PI/2
  return g
 })
 const pending=new Map()
 let guided=false
 function nearest(){
  const pos=w.island.pos
  return spots.map(([x,z],i)=>({i,x,z,d:Math.hypot(x-pos.x,z-pos.z)}))
   .filter(q=>!bag().picked.includes(q.i)&&w.island.allowed(q.x,q.z)).sort((a,b)=>a.d-b.d)[0]
 }
 const guide=()=>{
  guided=true
  const q=nearest()
  if(bag().nuts>=2){guided=false;w.island.go('shop')}
  else if(q)w.island.walk(q.x,q.z)
 }
 const ray=new T.Raycaster()
 w.pickNut=(x,y)=>{
  ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},w.camera)
  for(const item of items)if(item.visible&&ray.intersectObject(item,true).length){
   guided=false;w.island.walk(item.position.x,item.position.z);return true
  }
  return false
 }
 w.update.push((t,dt)=>{
  dock.position.y=.048*Math.sin(1.9*t);dock.rotation.z=.04*Math.sin(t)
  dock.visible=page()!=='fishing'
  shopkeeper.step(t,false,page()==='shop')
  const inv=bag(),pos=w.island.pos
  if(page()!=='map')guided=false
  items.forEach((g,i)=>{
   const [x,z]=spots[i]
   g.visible=page()==='map'&&!inv.picked.includes(i)&&w.island.allowed(x,z)
   if(!g.visible)return
   g.position.y=w.height(x,z)+.55+.08*Math.sin(t*3+i);g.rotation.y=t*1.2
   if(!w.island.paused&&Math.hypot(x-pos.x,z-pos.z)<1.02&&performance.now()>(pending.get(i)||0)){
    pending.set(i,performance.now()+1100);collect(i)
   }
  })
 })
 return {guide,advance(){if(guided)guide()},cancel(){guided=false}}
}

export function storeView(w){
 return (dt,eye,aim,_,t)=>{
  const h=w.height(2,16.7)
  eye.set(2+.25*Math.sin(t*.6),h+1.89,16.7+Math.max(5.4,5.8/w.camera.aspect))
  aim.set(w.camera.aspect>1?3.34:2,h+(w.camera.aspect>1?1.25:.28),16.7)
 }
}

export function fishing(stage,w,reef,ui,btn,node,say,onCatch){
 const boat=hull(stage),players=[],island=w.island
 const button=btn(node('div',ui,'dock'),'Cast','🎣 Cast',press,'save')
 const title=node('div',ui,'title3d')
 let start=null,now=0,biteAt=0,phase='cast',last=-1,chosen=null
 title.textContent='Fishing trip'
 say('fishing')
 function prompt(label,pic){
  button.textContent=pic+' '+label;button.title=label;button.setAttribute('aria-label',label)
 }
 function press(){
  if(phase==='cast'){
   island.line=0;phase='waiting';button.disabled=true;prompt('Wait','…')
   biteAt=now+1.35+Math.random()*1.65;title.textContent='Watch the float'
  }else if(phase==='bite'){
   const created=reef.length&&(last===-1||Math.random()<.45)
   chosen=created?reef[Math.floor(Math.random()*reef.length)]:{n:species[Math.floor(Math.random()*species.length)]}
   island.line=species.indexOf(chosen.n)+1
   title.textContent=(created?'Your ':'Wild ')+chosen.n+'!'
   say(created?'friendfish':chosen.n)
   last=now;phase='catch';prompt('Release','🌊');onCatch()
  }else if(phase==='catch'&&now-last>.55){
   island.line=-1;phase='cast';prompt('Cast','🎣');say('release');title.textContent='Fishing trip'
  }
 }
 for(const side of [-1,1]){
  const avatar=actor();boat.add(avatar.root)
  avatar.root.scale.setScalar(.76);avatar.root.position.set(side*.87,.46,0)
  const rod=box(boat,wood,side*1.56,1.46,.15,.071,1.93,.071)
  rod.rotation.z=-side*.61
  const float=group(stage)
  ball(float,0xff352e,0,.11,0,.14,.18,.14);ball(float,cream,0,.04,0,.15,.066,.15)
  const line=mesh(stage,new T.CylinderGeometry(.014,.014,1,6),0xfff3da,0,0,0)
  const prize=group(stage)
  players.push({side,avatar,prize,float,line,previous:-1})
 }
 return (dt,eye,aim,_,t)=>{
  now=t;start??=t
  const elapsed=t-start
  stage.position.set(2,0,32+11*(1-Math.exp(-elapsed*.88)))
  boat.position.y=.075*Math.sin(2*t);boat.rotation.z=.035*Math.sin(t*1.4)
  aim.copy(stage.position).add(V(0,1,0))
  eye.copy(aim).add(V(.38*Math.sin(t*.4),3.35,Math.max(7.4,9.4/w.camera.aspect)))
  if(phase==='waiting'&&t>=biteAt){
   phase='bite';button.disabled=false;prompt('Reel','🐟');say('bite');title.textContent='A nibble!'
  }
  players.forEach(({side,avatar,prize,float,line,previous},i)=>{
   const local=i===island.slot,peer=island.peer,visible=local||peer?.place==='fishing'
   const code=local?island.line:peer?.line??-1
   line.visible=avatar.root.visible=!!visible
   float.visible=!!visible&&code<1;prize.visible=!!visible&&code>0
   if(!visible)return
   avatar.dress(local?island.style:peer.style);avatar.step(t,false,code>0)
   if(code!==previous){
    players[i].changed=t
    clear(prize);players[i].previous=code
    if(code>0)animal(prize,species[code-1],local?chosen?.v:undefined)
   }
   const bob=local&&phase==='bite'?.26*Math.abs(Math.sin(t*10)):0
   const cast=code===0?Math.min(1,(t-players[i].changed)*1.7):0
   float.position.set(side*(2.45+.92*cast),.09+bob+1.5*Math.sin(cast*Math.PI),.97)
   const lift=Math.min(1,(t-players[i].changed)*1.8)
   prize.position.set(side*(3.37-lift*.65),-.42+lift*1.86+.33*Math.sin(lift*Math.PI)+.18*Math.sin(t*4),1.18)
   prize.rotation.y=.55*Math.sin(t*2);prize.scale.setScalar(.82)
   prize.children[0]?.userData.swim(t)
   const tip=V(side*2.11,2.24,.15).applyQuaternion(boat.quaternion).add(boat.position)
   const end=code>0?prize.position:float.position
   line.position.lerpVectors(tip,end,.5);line.scale.y=tip.distanceTo(end)
   line.quaternion.setFromUnitVectors(V(0,1,0),end.clone().sub(tip).normalize())
  })
 }
}
