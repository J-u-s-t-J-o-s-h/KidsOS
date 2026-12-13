import {hangar} from './journey.js'
import {farm,garage} from './ranch.js'
import {storeView,fishing} from './outdoors.js'
import {aquarium,adoption} from './habitats.js'
import * as T from 'three'
import {actor} from './adventure.js'
import {group,animal,clear,mesh,ball,box} from './toys.js'
const V=(...v)=>new T.Vector3(...v)
function fruit(p,i,x){
 const g=group(p,x,.32,0),c=[0xff433a,0xa8d72e,0xff9327][i]
 ball(g,c,0,0,0,.36,.34,.36)
 if(i===1)ball(g,c,0,.22,0,.25,.31,.25)
 const h=i===1?.47:.31
 ball(g,0x75432c,0,h,0,.032,.16,.032).rotation.z=.22
 ball(g,0x218555,.11,h+.095,0,.145,.058,.079).rotation.z=.5
 return g
}
function flyer(p){
 const g=group(p)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  ball(g,i%2?0xffbd32:0xe74643,.43*Math.cos(a),.53,.43*Math.sin(a),.41,1,.41)
 }
 for(const x of [-.29,.29])for(const z of [-.23,.23])box(g,0x6c3930,x,-.59,z,.032,.66,.032)
 box(g,0x954e2c,0,-.97,0,.79,.42,.66)
 for(let i=0;i<3;i++)box(g,0xeb963a,0,-.82-i*.12,0,.82,.08,.69)
 return g
}
function table(parent,width,depth){
 const wood=0x914730
 box(parent,wood,0,-.22,0,width,.34,depth)
 for(let i=-4;i<=4;i++)box(parent,i%2?0xe9aa68:0xe39856,0,-.04,i*depth/9,width,.1,depth/9-.017)
 for(const a of [-1,1])for(const b of [-1,1])box(parent,wood,a*(width/2-.42),-2.4,b*(depth/2-.36),.32,4.8,.32)
}
export function activities(w,screen){
 const stage=group(w.scene),hooks=[],games={}
 let last='',frame=null,t=0,model=null
 function pin(button,obj,size=1){
  button.classList.add('hotspot')
  hooks.push([button,obj,size])
 }
 w.hudStage=()=>{
  for(const [el,m,size] of hooks){
   const v=m.getWorldPosition(V()),d=v.distanceTo(w.camera.position)
   v.project(w.camera)
   el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%'
   el.hidden=v.z>1||v.z< -1
   el.style.width=el.style.height=Math.max(38,innerHeight*size/(2*d*Math.tan(w.camera.fov*Math.PI/360)))+'px'
  }
 }
 w.stage={pin,hangar(...args){frame=hangar(stage,w,...args)},farm(...args){frame=farm(stage,w,...args)},garage(...args){frame=garage(stage,w,...args)},shop(){frame=storeView(w)},fish(...args){frame=fishing(stage,w,...args)},tank(list){frame=aquarium(stage,list,w)},adopt(recipe){
  clear(stage);frame=adoption(stage,recipe)
 },reset(){
  w.stage.feed=null
  hooks.length=0;frame=null;model=null;last='';clear(stage);stage.rotation.set(0,0,0);stage.position.set(0,0,0)
 },plots(ui,pond){
  const buttons=[...ui.querySelectorAll('.dock button')].slice(0,3)
  const targets=buttons.map((b,i)=>{
   const x=pond?-7+2*i:12+1.9*i,z=pond?-5:18
   const loc=group(stage,x,pond?2.62:w.height(x,z)+.1,z)
   const hit=document.createElement('button')
   hit.setAttribute('aria-label',(pond?'Feed here ':'Plant here ')+(i+1))
   hit.onclick=()=>b.click()
   ui.append(hit);pin(hit,loc,1.72)
   const hoop=mesh(loc,new T.TorusGeometry(.72,.067,8,36),0xffe080,0,.045,0)
   hoop.rotation.x=Math.PI/2;hoop.material.emissive.setHex(0x9e580f)
   if(!pond){
    ball(loc,0x87442b,0,-.08,0,.79,.21,.75)
    for(const side of [-1,1])ball(loc,0x82cf46,side*.19,.3,0,.29,.12,.14).rotation.z=side*.56
   }
   const gift=group(loc)
   if(pond)box(gift,0xf5ba59,0,.23,0,.42,.3,.42)
   else ball(gift,[0xff6579,0xffac18,0xa588ff][i],0,.55,0,.18,.21,.18)
   let at=null
   return ()=>{
    if(b.disabled&&at===null)at=t
    if(!b.disabled)at=null
    const age=t-at
    loc.visible=at===null||(pond&&age<.64)
    hit.disabled=b.disabled
    hoop.visible=at===null
    gift.position.y=at===null?.14+.1*Math.sin(t*3+i):Math.sin(age*4.9)*1.4-age*.42
    gift.rotation.y=t*2
   }
  })
  frame=()=>targets.forEach(f=>f())
 },preview(name,values){
  clear(stage)
  stage.position.set(9,6,30)
  model=animal(stage,name,values)
 },game(name,data){
  games[name]=data
 },camera(dt,eye,aim){
  const s=screen()
  if(!['hangar','garage','farm','sky','picnic','match','ocean','gallery','paint','pond','garden','aquarium','adopt','shop','fishing'].includes(s))return false
  if(last!==s){
   last=s
   if(s==='sky')frame=sky()
   if(s==='picnic')frame=picnic()
   if(s==='match')frame=match()
   if(s==='ocean')frame=ocean()
  }
  if(!w.island.paused)t+=dt
  if(frame)frame(dt,eye,aim,games[s],t)
  if(s==='gallery'){
   const p=w.island.pos
   eye.copy(p).add(V(0,4.2,Math.max(5,8/w.camera.aspect)));aim.copy(p).add(V(0,2.25,0))
  }
  if(s==='paint'){
   eye.set(9,6.8,34);aim.set(9,6,30)
   if(model){
    model.visible=w.camera.aspect>1.24
    model.scale.setScalar(Math.min(.88,w.camera.aspect*.5));model.position.x=w.camera.aspect*1.17;model.position.y=.12*Math.sin(t*2)
    model.rotation.y=Math.sin(t*1.4)*1.26;model.userData.swim(t)
   }
  }
  return true
 }}
 function sky(){
  stage.position.set(-5,24,12)
  stage.rotation.x=-.65
  const ship=flyer(stage),target=group(stage),duck=animal(target,'duck')
  const hoop=mesh(target,new T.TorusGeometry(1.07,.1,10,48),0xffbd20,0,0,0)
  hoop.material.emissive.setHex(0xaf5a01)
  const seats=[actor(),actor()]
  seats.forEach((a,i)=>{ship.add(a.root);a.root.scale.setScalar(.25);a.root.position.set((i-.5)*.36,-.83,.32)})
  for(let i=0;i<20;i++){
   const m=ball(stage,0xfffaca,(i%5-2)*3.3,(1.5-Math.floor(i/5))*2.55+1.13,-.65,.105,.105,.105)
   m.material.emissive.setHex(0xb68e39)
  }
  const clouds=[]
  for(let i=0;i<8;i++){
   const g=group(stage,0,Math.sin(i*3)*8,-5-i%3)
   for(let j=-2;j<=2;j++)ball(g,0xfffbeb,j*.7,0,0,1.1,1.23-.37*Math.abs(j),1)
   clouds.push(g)
  }
  let init=false
  return (dt,eye,aim,g)=>{
   const dist=Math.max(18.7,19/w.camera.aspect)
   aim.copy(stage.position);eye.copy(aim).add(V(Math.sin(t*.36)*1.35,Math.sin(.65)*dist,Math.cos(.65)*dist))
   clouds.forEach((m,i)=>m.position.x=((i*11+t*.58)%36)-18)
   if(!g)return
   const pt=([x,y])=>V((x-2)*3.3,(1.5-y)*2.55+1.13,0)
   for(const [j,a] of seats.entries()){
    const st=j?w.island.peer?.place==='sky'&&w.island.peer.style:w.island.style
    a.root.visible=!!st
    if(st){a.dress(st);a.step(t,false,false)}
   }
   const q=pt(g.pos);q.y+=.1*Math.sin(3*t)
   ship.rotation.z=T.MathUtils.clamp((ship.position.x-q.x)*.065,-.25,.25)
   ship.position.lerp(q,init?1-Math.exp(-dt*8):1);init=true
   target.visible=g.score<5;target.position.copy(pt(g.goal))
   duck.rotation.y=.5*Math.sin(t*2);duck.position.y=.12*Math.sin(t*3);duck.userData.swim(t)
   hoop.rotation.y=.38*Math.sin(t*2)
  }
 }
 function picnic(){
  stage.position.set(36,5.1,-10)
  table(stage,8,4)
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)box(stage,(i+j)%2?0xfff0c7:0xda5644,i*.75,.035,j*.75,.75,.04,.75)
  const plate=mesh(stage,new T.CylinderGeometry(1.9,1.76,.16,48),0xfff3d5,0,.14,.26)
  plate.scale.z=.63
  const dish=group(stage,0,.25,.28),guest=group(stage,0,.26,-1.67)
  const hosts=[actor(),actor()]
  hosts.forEach((a,i)=>{stage.add(a.root);a.root.position.set(i?2.85:-2.85,.05,-.48);a.root.rotation.y=i?-.68:.68})
  let round=-1,arrived=0,pet
  return (dt,eye,aim,g)=>{
   eye.copy(stage.position).add(V(.49*Math.sin(t*.5),4.4,Math.max(6.5,9.7/w.camera.aspect)))
   aim.copy(stage.position).add(V(0,.28,0))
   if(!g)return
   for(const [j,a] of hosts.entries()){
    const st=j?w.island.peer?.place==='picnic'&&w.island.peer.style:w.island.style
    a.root.visible=!!st
    if(st){a.dress(st);a.step(t,false,g.filled[(w.island.slot+j+g.score)%2])}
   }
   if(g.score!==round){
    clear(dish);clear(guest);round=g.score;arrived=t
    const [food,count]=g.orders[Math.min(round,5)]
    for(let i=0;i<=count;i++)fruit(dish,food,(i-count/2)*1.09).scale.setScalar(1.28)
    pet=animal(guest,['duck','turtle','crab','whale','fish','duck','duck'][round]);pet.scale.setScalar(1.32)
   }
   guest.position.y=1.04+Math.abs(Math.sin(3*t))*.14;pet.rotation.y=.36*Math.sin(t*1.8);pet.userData.swim(t)
   dish.children.forEach((m,i)=>{m.position.y=.42+Math.max(0,1-(t-arrived)*2.5+i*.34)**2*.64+.05*Math.sin(3*t+i);m.rotation.y=t})
  }
 }
 function match(){
  stage.position.set(-12,5.4,8);table(stage,8.3,5.9)
  const tiles=[]
  for(let i=0;i<6;i++){
   const tile=group(stage,(i%3-1)*2.42,.21,i<3?-1.28:1.28)
   const lid=group(tile),prize=group(tile,0,.51,0)
   box(tile,0x8a4e35,0,-.09,0,2.13,.25,2.13)
   box(lid,0x078d90,0,.06,0,2.07,.23,2.07)
   for(let j=0;j<5;j++){
    const a=j*Math.PI*.4
    ball(lid,0xffcb42,.32*Math.sin(a),.2,.32*Math.cos(a),.18,.09,.31).rotation.y=a
   }
   ball(lid,0xfff1cf,0,.26,0,.24,.11,.24)
   tiles.push({tile,lid,prize,id:-1})
   pin(document.querySelector('[aria-label="Card '+(i+1)+'"]'),tile,1.97)
  }
  return (dt,eye,aim,g)=>{
   eye.copy(stage.position).add(V(0,9,4).multiplyScalar(Math.max(1,1.06/w.camera.aspect)))
   aim.copy(stage.position)
   if(!g)return
   tiles.forEach(({tile,lid,prize,id},i)=>{
    if(id!==g.deck[i]){
     clear(prize);tiles[i].id=g.deck[i];animal(prize,['fish','turtle','crab'][g.deck[i]])
    }
    const open=g.hits.includes(i)
    lid.scale.y=T.MathUtils.damp(lid.scale.y,open?.04:1,14,dt)
    prize.scale.setScalar(T.MathUtils.damp(prize.scale.x,open?.93:.001,12,dt))
    prize.rotation.x=-.73;prize.rotation.y=.32*Math.sin(t*2)
    prize.children[0].userData.swim(t)
   })
  }
 }
 function ocean(){
  stage.position.set(10,2.1,31)
  const toys=['fish','turtle','crab','whale'].map((n,i)=>{
   const pet=animal(stage,n);pet.position.x=(i-1.5)*2.55
   pin(document.querySelector('[aria-label="'+n[0].toUpperCase()+n.slice(1)+'"]'),group(stage,pet.position.x,0,0),2.3)
   return pet
  })
  return (dt,eye,aim)=>{
   eye.copy(stage.position).add(V(0,2.8,Math.max(6,11.8/w.camera.aspect)));aim.copy(stage.position)
   toys.forEach((p,i)=>{p.position.y=.36*Math.sin(t*2+i);p.rotation.y=.75*Math.sin(t*1.4+i);p.userData.swim(t)})
  }
 }
}
