import * as T from 'three'
import {ball,box,mesh,group,clear} from './toys.js'
import {buddy} from './habitats.js'
import './ranch.css'
import {journeys} from './journey.js'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2
const colors=[0xf34930,0x0f96d2,0x8cc62f,0xb752e9,0xff6399,0xffb612]
const cream=0xffefcf,iron=0x283942,wood=0x925339,red=0xd8422d
const point=(a,lane=0)=>[-44+(14+lane)*Math.cos(a),-2+(10+lane)*Math.sin(a)]
const heading=a=>Math.atan2(-14*Math.sin(a),10*Math.cos(a))
function batch(root){
 root.updateMatrixWorld(true)
 const groups=new Map()
 for(const m of [...root.children]){
  if(!m.isMesh)continue
  const key=m.geometry.uuid
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(m)
 }
 for(const items of groups.values()){
  if(items.length<3)continue
  const merged=new T.InstancedMesh(items[0].geometry,new T.MeshStandardMaterial(),items.length)
  items.forEach((m,i)=>{
   merged.setMatrixAt(i,m.matrix);merged.setColorAt(i,m.material.color)
   m.material.dispose();root.remove(m)
  })
  merged.castShadow=merged.receiveShadow=true;root.add(merged)
 }
}
function shed(g,x,z,garage){
 const wall=garage?0x127d83:red
 box(g,wall,x,2,z,7,4,4.8)
 for(const side of [-1,1]){
  box(g,cream,x+3.42*side,2,z+2.43,.23,4,.24)
  box(g,iron,x+side*1.81,4.52,z,4.21,.29,5.65).rotation.z=-side*.36
  box(g,wall,x+side*1.24,4,z,3.87,1.3,4.7).rotation.z=-side*.36
 }
 box(g,cream,x,1.67,z+2.48,4.1,3.56,.14)
 box(g,garage?iron:0xa82a22,x,1.56,z+2.58,3.7,3.27,.1)
 if(garage){
  for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(g,(i+j)%2?iron:cream,x+(i-4.5)*.46,3.56+j*.46,z+2.62,.46,.46,.11)
 }else{
  for(const s of [-1,1])box(g,cream,x,1.59,z+2.65,.16,4.72,.12).rotation.z=s*.83
  box(g,cream,x,4.3,z+2.46,1.31,1.14,.3)
  box(g,iron,x,4.3,z+2.63,1,.85,.09)
 }
}
export function countryside(w){
 const east=group(w.scene,43,2.62,2),west=group(w.scene,0,2.62,0)
 shed(east,-3,-7,false)
 const silo=mesh(east,new T.CylinderGeometry(1.45,1.45,5.6,24),0xbed5d3,2,2.8,-7)
 ball(east,red,2,5.6,-7,1.5,1.35,1.5)
 for(const i of [-1,1])for(let j=0;j<9;j++){
  box(east,wood,i*6,.6,j*1.65-9,.22,1.25,.22)
  if(j<8)for(const y of [.4,1])box(east,cream,i*6,y,j*1.65-8.2,.13,.16,1.66)
 }
 for(let k=0;k<3;k++){
  box(east,wood,(k-1)*2.48,.15,0,2.24,.29,2.15)
  box(east,0x613623,(k-1)*2.48,.31,0,2,.12,1.92)
 }
 for(let i=0;i<26;i++){
  const a=i*2.4,x=Math.sin(a)*11,z=Math.cos(a)*10
  if(Math.abs(x)<6.8||z>2.4||x>0)continue
  box(east,wood,x,1.22,z,.43,2.5,.43)
  ball(east,i%2?0x559947:0x86b138,x,3,z,1.46,1.95,1.46)
  for(let j=0;j<4;j++)ball(east,red,x+Math.sin(j*1.6)*1.25,2.55,z+Math.cos(j*1.6)*1.25,.2,.23,.2)
 }
 w.raceShed=group(west);shed(w.raceShed,-44,-3,true);batch(w.raceShed)
 const track=new T.Shape()
 track.absellipse(-44,2,17.3,13.3,0,tau,false,0)
 const hole=new T.Path();hole.absellipse(-44,2,10.7,6.7,0,tau,true,0);track.holes.push(hole)
 mesh(west,new T.ShapeGeometry(track,80),0x745343,0,.08,0).rotation.x=-pi/2
 for(let i=0;i<96;i++){
  const a=i*tau/96
  for(const s of [-1,1]){
   const [x,z]=point(a,3.29*s)
   if(Math.abs(z-8)<2.1&&Math.abs(x+44)>6)continue
   box(west,i%2?cream:red,x,.16,z,.36,.25,1.08).rotation.y=heading(a)
  }
  if(i%3===1){
   const [x,z]=point(a)
   box(west,0xffd376,x,.104,z,.105,.03,.83).rotation.y=heading(a)
  }
 }
 for(let i=0;i<12;i++)for(let j=0;j<2;j++)box(west,(i+j)%2?cream:iron,-30+(i-5.5)*.5,.12,-2+j*.5,.5,.025,.5)
 for(const s of [-1,1])box(west,iron,-30+s*3.45,2,-2,.24,4,.24)
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)box(west,(i+j)%2?cream:iron,-30+(i-7.5)*.45,3.88+j*.45,-2,.45,.45,.2)
 for(const x of [48,54]){
  const z=x<0?-9:10
  for(let j=0;j<4;j++)box(x<0?west:east,0xe8ae35,x<0?x:x-43,.44+(j===3?.83:0),z+(j%3)*.83,1.37,.82,.8)
 }
 batch(west);batch(east);journeys(w,truck,batch,colors)
 const bunny=buddy(east,[2,1,0,0]);bunny.position.set(1.84,.02,-2.44)
 w.update.push(t=>bunny.userData.step(t,false))
}
function plant(plot,code){
 clear(plot)
 if(!code)return
 const c=Math.floor((code-1)/2)
 if(code%2===0){
  if(c===0){
   mesh(plot,new T.ConeGeometry(.4,1.08,16),0xff8132,0,.42,0).rotation.z=pi
  }else if(c===1){
   ball(plot,0xffc526,0,.64,0,.4,.74,.4)
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)ball(plot,0xffdb47,Math.sin(i*pi/3)*.34,.35+j*.2,Math.cos(i*pi/3)*.34,.108,.112,.108)
  }else for(let i=0;i<7;i++)ball(plot,0xff8324,Math.sin(i*tau/7)*.3,.47,Math.cos(i*tau/7)*.3,.34,.47,.34)
 }
 for(const s of [-1,1])ball(plot,0x54a832,s*.18,code%2?.28:c===1?.47:1,0,.18,.43,.145).rotation.z=-s*.62
 plot.scale.setScalar(.06)
}
export function farm(stage,w,ui,btn,node,say,travel){
 stage.position.set(43,2.62,2)
 const plots=[],actions=[],icons=['🥕','🌽','🎃'],row=node('div',ui,'dock crops')
 const seeds=[],status=node('div',ui,'ranchStatus')
 let seed=0,old=[],previous
 for(let i=0;i<3;i++){
  const x=(i-1)*2.48
  plots.push(group(stage,x,.37,0))
  const b=btn(ui,'Plot '+(i+1),'',()=>{
   const f=w.island.data?.farm
   if(f)w.island.action('plant',i+seed*3,f.versions[i])
  })
  w.stage.pin(b,group(stage,x,.62,0),2.05)
  actions.push(btn(row,['Carrot','Corn','Pumpkin'][i],icons[i],()=>{
   seed=i;actions.forEach((a,j)=>a.classList.toggle('picked',i===j))
  }))
  const hint=node('div',ui,'plotTip');hint.onclick=()=>b.click();seeds.push(hint)
 }
 actions[0].classList.add('picked')
 const rabbit=btn(row,'Feed bunny','🐇',()=>w.island.action('bunny'))
 btn(row,'Sell crops','🏪',()=>travel('shop'))
 say('farm')
 return (dt,eye,aim,_,t)=>{
  eye.set(43,8.1,2+Math.max(6.2,9.4/w.camera.aspect));aim.set(43,3.5,1.2)
  const f=w.island.data?.farm,bag=w.island.data?.stats?.bag
  if(!f||!bag)return
  if(previous!==undefined&&bag.coins>previous)say('bunny')
  previous=bag.coins
  rabbit.disabled=!bag.crops.some(Boolean)
  status.textContent=icons.map((ic,i)=>ic+' '+bag.crops[i]).join('   ')+'   🪙 '+bag.coins
  plots.forEach((p,i)=>{
   const code=f.plots[i]
   if(old[i]!==code){
    if(old[i]!==undefined)say(!code?'yay':code%2?'water':'harvest')
    old[i]=code;plant(p,code)
   }
   p.scale.setScalar(Math.min(1,p.scale.x+dt*2.3));p.rotation.z=.065*Math.sin(t*2+i)
   const q=p.getWorldPosition(V());q.y+=code?1.84:.53;q.project(w.camera)
   const h=seeds[i];h.style.left=(1+q.x)*50+'%';h.style.top=(1-q.y)*50+'%'
   h.textContent=!code?icons[seed]+' +':code%2?'💧':'🧺'
  })
 }
}
function truck(stage){
 const rig=group(stage),paint=[],wheels=[]
 rig.scale.setScalar(.72)
 const trim=(...a)=>paint.push(box(rig,red,...a).material)
 box(rig,iron,0,1.12,0,1.35,.48,3.4)
 trim(0,1.6,0,2.04,.69,3.67)
 box(rig,0x234659,0,2.26,.05,1.8,.74,1.84)
 trim(0,2.71,.05,2.03,.2,2)
 for(const s of [-1,1]){
  box(rig,cream,.31*s,1.96,1.4,.25,.04,.88)
  box(rig,cream,.31*s,2.82,.05,.25,.04,2)
  box(rig,cream,.74*s,1.66,1.86,.43,.32,.09)
  box(rig,red,.78*s,1.6,-1.86,.36,.27,.1)
  box(rig,iron,0,1.26,s*1.91,2.25,.24,.24)
  for(const j of [-1,1]){
   trim(.89*s,2.26,.05+j*.89,.13,.82,.13)
   const hub=group(rig,1.21*s,.81,1.24*j)
   wheels.push(hub)
   mesh(hub,new T.CylinderGeometry(.76,.76,.76,16),0x202336,0,0,0).rotation.z=pi/2
   for(let k=0;k<12;k++){
    const a=k*pi/6
    box(hub,iron,0,.75*Math.cos(a),.75*Math.sin(a),.83,.14,.23).rotation.x=a
   }
   mesh(hub,new T.CylinderGeometry(.45,.45,.1,12),cream,.39*s,0,0).rotation.z=pi/2
   const cap=ball(hub,red,.44*s,0,0,.084,.32,.32)
   paint.push(cap.material);batch(hub)
  }
 }
 box(rig,iron,0,1.62,1.87,.91,.4,.06)
 return {rig,move(x,z,a,i,spin){
  rig.position.set(x,2.75,z);rig.rotation.y=a
  paint.forEach(m=>m.color.setHex(colors[i]))
  wheels.forEach(h=>h.rotation.x+=spin)
 }}
}
export function garage(stage,w,ui,btn,node,say,keys,travel,home){
 const net=w.island,car=truck(stage)
 const status=node('div',ui,'ranchStatus'),row=node('div',ui,'dock motors')
 const stars=[]
 for(let i=0;i<8;i++){
  const a=(i+.5)*pi/4,lane=i%2?1.34:-1.34,[x,z]=point(a,lane)
  const shape=new T.Shape()
  for(let j=0;j<10;j++){
   const r=j%2?.39:.83,ang=j*pi/5
   shape[j?'lineTo':'moveTo'](r*Math.sin(ang),r*Math.cos(ang))
  }
  shape.closePath()
  const m=mesh(stage,new T.ExtrudeGeometry(shape,{depth:.16,bevelSize:.06,bevelThickness:.06}),0xffc20a,x,4,z)
  m.material.emissive.setHex(0x985300);m.rotation.y=heading(a)
  stars.push({m,a,lane,taken:-1})
 }
 let mode='park',color=net.slot,angle=0,lane=0,x=-44,z=.8,yaw=0,speed=0,boost=0,done=false
 function park(){
  mode='park';net.action('park');row.replaceChildren()
  speed=angle=boost=0;done=false
  stars.forEach(s=>s.taken=-1)
  const palette=node('div',row,'palette')
  colors.forEach((c,i)=>{
   const locked=i===5&&!net.data?.stats.bag.paint
   const b=btn(palette,'Paint '+(i+1),locked?'🔒':color===i?'✓':'',()=>{
    if(locked)return travel('shop')
    color=i
    for(const p of palette.children)if(p.textContent!=='🔒')p.textContent=p===b?'✓':''
   })
   b.style.background='#'+c.toString(16).padStart(6,'0')
  })
  btn(row,'Drive','🚙 Drive',()=>drive('drive'))
  btn(row,'Tour','🌎 Tour',()=>drive('tour'))
  btn(row,'Solo','🏁 Solo',()=>drive('solo'))
  btn(row,'Race','🏁 × 2',()=>drive('race'),'save')
 }
 function drive(next){
  mode=next;row.replaceChildren()
  lane=net.slot?1.32:-1.32
  if(next==='tour'){x=-44;z=8;yaw=pi/2;speed=0}
  else if(next==='drive'){yaw=0}
  else{net.action(next);say('race')}
  function pedal(k,label,icon){
   const b=btn(row,label,icon,()=>{},k==='w'?'gas':'')
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true}
   b.onlostpointercapture=()=>keys[k]=false
  }
  pedal('a','Left','◀');pedal('d','Right','▶')
  btn(row,'Park','🅿️',park)
  if(next==='drive'||next==='tour')btn(row,'Get out','🚶',()=>{net.exitAt(x,z);home()})
  if(next==='drive'||next==='tour')pedal('s','Reverse','▼')
  pedal('w','Go','▲')
 }
 park();say('garage')
 return (dt,eye,aim,_,t)=>{
  if(net.paused)dt=0
  const race=net.data?.race,peer=net.peer,racing=mode==='solo'||mode==='race'
  const held=(k,a)=>Number(!!(keys[k]||keys['arrow'+a]))
  const steer=held('d','right')-held('a','left'),gas=held('w','up')
  if(mode==='park'){
   x=-44+(net.slot?1.5:-1.5);z=.83;yaw=.58*Math.sin(t*.8)
   status.textContent='🏆 '+(net.data?.stats.scores.races||0)+'    🪙 '+(net.data?.stats.bag.coins||0)
  }else if(racing){
   const left=race?.start==null?null:race.start-w.sharedTime
   speed=0
   if(left===null)status.textContent='🏁 Waiting for a friend…'
   else if(left>0)status.textContent='🚦 '+Math.ceil(left)
   else if(race.finish!=null){
    if(!done){say('finish');done=true}
    const rival=mode==='race'&&peer?.race?.start===race.start&&peer.race.finish
    status.textContent='🏁 '+race.finish+'s  +1 🪙'+(rival?'   '+(race.finish<=rival?'🏆':'🥈')+'  '+rival+'s':'')
   }else{
    lane=T.MathUtils.clamp(lane+steer*dt*4,-1.85,1.85)
    speed=.53+gas*.36+(boost>0?.33:0)
    boost=Math.max(0,boost-dt)
    angle=Math.min(angle+speed*dt,(race.gate+1)*pi/4,tau*2)
    status.textContent=(boost?'⚡ ':'🏁 ')+(race.gate<8?1:2)+' / 2'
   }
   ;[x,z]=point(angle,lane);yaw=heading(angle)
  }else{
   if(mode==='tour'&&(steer||held('s','down')))mode='drive'
   status.textContent=mode==='tour'?'🌎 Tour':'🚙  '+Math.round(Math.abs(speed)*3.6)+' km/h'
   const tour=mode==='tour'
   speed+=((tour?7+gas*5:gas*12-held('s','down')*7)-speed)*Math.min(1,dt*4)
   yaw=tour?Math.atan2(1,w.road(x+.5)-w.road(x-.5)):(yaw-steer*dt*2.1)%tau
   const u=x+Math.sin(yaw)*speed*dt,v=tour?w.road(u):z+Math.cos(yaw)*speed*dt
   const clear=(a,b)=>net.allowed(a,b)&&!net.carAt(a,b,2)&&
    (Math.abs(b-w.road(a))<1.65||Math.abs(a-w.river(8))>3.8||Math.abs(b-8)>3.3)&&
    (Math.abs(a+44)>4.6||Math.abs(b+3)>3.5)&&Math.abs(net.floor(a,b)-net.floor(x,z))<1.24
   if(clear(u,v)){x=u;z=v}
   else if(!tour&&clear(u,z))x=u
   else if(!tour&&clear(x,v))z=v
   else speed=0
   if(Math.abs(x)>=65.5&&Math.abs(z-8)<2){x=-Math.sign(x)*62;w.crossing()}
  }
  for(const s of stars){
   const lap=Math.floor(angle/tau)
   if(racing&&speed&&Math.abs(angle%tau-s.a)<.09&&Math.abs(lane-s.lane)<.92&&s.taken!==lap){
    s.taken=lap;boost=1.15
   }
   s.m.visible=racing&&s.taken!==lap&&!done
   s.m.position.y=4+.17*Math.sin(t*4+s.a)
  }
  net.drive=[x,z,yaw,color];car.move(...net.drive,speed*dt*(racing?18:1.65))
  if(!racing&&mode!=='park')car.rig.position.y=net.floor(x,z)+.09
  w.raceShed.visible=true
  if(mode==='park'){
   eye.set(-40,5.95,1+Math.max(6,9/w.camera.aspect));aim.set(-44,3.61,1)
  }else{
   const dist=Math.max(6.2,4/w.camera.aspect),h=car.rig.position.y
   eye.set(x-dist*Math.sin(yaw),racing?7.8:h+7.35,z-dist*Math.cos(yaw))
   // Hide the shed only while it obstructs the chase camera.
   w.raceShed.visible=true
   for(let j=1;j<=10;j++){
    if(Math.abs(x+(eye.x-x)*j/10+44)<4.25&&Math.abs(z+(eye.z-z)*j/10+3)<3.1)w.raceShed.visible=false
   }
   aim.set(x+2.9*Math.sin(yaw),h+.95,z+2.9*Math.cos(yaw))
  }
 }
}
