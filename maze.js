import * as T from 'three'
import {actor} from './adventure.js'
import {group,box,mesh,ball,clear} from './toys.js'
import './maze.css'
const pi=Math.PI,teal=0x36fff1,gold=0xffcb32,rose=0xff446d,purple=0x9981ff
function shine(m,c){
 m.material.emissive.setHex(c);m.material.emissiveIntensity=.82
 return m
}
function star(parent,x,y,z){
 const s=new T.Shape()
 for(let j=0;j<10;j++){
  const a=j*pi/5,r=j%2?.48:.99
  s[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
 }
 s.closePath()
 const m=mesh(parent,new T.ExtrudeGeometry(s,{depth:.23,bevelSize:.07,bevelThickness:.05}),gold,x,y,z)
 return shine(m,0xff8a00)
}
export function mazeGate(w){
 const g=group(w.scene,31,w.height(31,2),2)
 for(const sign of [-1,1]){
  box(g,0x393276,sign*1.7,1.6,0,.65,3.2,.8)
  shine(box(g,teal,sign*1.7,1.6,.42,.17,2.9,.06),teal)
 }
 box(g,0x5945a5,0,3.25,0,4.3,.64,1)
 const jewel=star(g,0,4,0)
 w.update.push(t=>{jewel.rotation.y=t*1.7;jewel.position.y=4.12+.16*Math.sin(t*3)})
}
function music(muted){
 let ac,bus
 function unlock(){
  if(!ac&&window.AudioContext){
   ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination)
  }
  ac?.resume()
 }
 function notes(list,vol=.09,type='sine'){
  if(!ac||muted())return
  list.forEach((hz,i)=>{
   const t=ac.currentTime+.083*i,o=ac.createOscillator(),g=ac.createGain()
   o.type=type;o.frequency.value=hz
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014)
   g.gain.exponentialRampToValueAtTime(.0001,t+.32)
   o.connect(g).connect(bus);o.start(t);o.stop(t+.34)
  })
 }
 return {unlock,notes,volume(off){if(bus)bus.gain.value=off||muted()?0:.8},close(){ac?.close()}}
}
export function mazeView(w,ui,btn,node,icons,muted){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,100)
 scene.background=new T.Color(0x100e33);scene.fog=new T.FogExp2(0x241953,.027)
 const lights=new T.HemisphereLight(0xc2eeff,0x8253ff,2.2)
 const sun=new T.DirectionalLight(0xffefcd,2.4);sun.position.set(5,12,7)
 scene.add(lights,sun)
 const runner=actor();runner.dress(w.island.style);scene.add(runner.root)
 const sound=music(muted),net=w.island
 const way=group(scene),gates=[],tiles=[],sparks=[]
 const lamp=new T.PointLight(gold,22,10);scene.add(lamp)
 // Recycle one stretch of corridor regardless of the run length.
 for(let i=0;i<16;i++){
  const tile=group(way);tiles.push(tile)
  box(tile,i%2?0x302858:0x38306a,0,-.2,0,13,.36,2.94)
  for(const side of [-1,1]){
   shine(box(tile,teal,side*6,.015,0,.12,.06,2.9),teal)
   box(tile,0x32295b,side*6.86,1.33,0,.88,2.8,2.96)
   shine(box(tile,purple,side*6.86,2.79,0,.92,.12,2.96),purple)
   box(tile,0x1d2149,side*7.7,2.6,0,1.3,5+i%4,2.85)
   if(i%2===0)shine(box(tile,purple,side*6.53,3.15,0,.35,6.3,.12),purple)
   box(tile,0x615699,side*2,.012,0,.075,.03,2.4)
  }
 }
 for(let i=0;i<6;i++){
  const g=group(way,(i-1)*4,0,0)
  const rim=[]
  for(const side of [-1,1]){
   box(g,0x4d4379,side*1.88,2.65,0,.27,5.3,.87)
   rim.push(box(g,teal,side*1.69,2.41,.47,.14,4.82,.12))
  }
  box(g,0x423766,0,5.48,0,4,1.4,1)
  rim.push(box(g,teal,0,4.85,.47,3.52,.18,.14))
  for(const m of rim)shine(m,teal)
  for(let j=0;j<5;j++)shine(box(g,purple,(j-2)*.55,5.46,.54,.28,.22,.09),purple)
  const wall=group(g)
  for(let j=0;j<6;j++)box(wall,j%2?0x882349:0x672144,0,.4+j*.8,0,3.6,.77,.73)
  for(const s of [-1,1])shine(box(wall,rose,0,2.43,.51,.28,3,.18),rose).rotation.z=s*.78
  const jewel=star(g,0,2.25,.66)
  const chevron=group(g,0,2.25,.48)
  for(const s of [-1,1])shine(box(chevron,teal,s*.43,0,0,1.28,.21,.15),teal).rotation.z=-s*.68
  const tunnel=group(g)
  for(const s of [-1,1])box(tunnel,0x282356,s*1.93,2.2,-1.8,.14,4.45,3.6)
  for(let j=1;j<=2;j++)shine(box(tunnel,purple,0,4.5,-j*3,3.8,.11,.22),purple)
  gates.push({wall,jewel,rim,chevron})
 }
 for(let i=0;i<38;i++){
  const m=shine(box(scene,gold,0,0,0,.115,.24,.09),gold);m.visible=false;sparks.push(m)
 }
 // Light trails move out of the chosen branch as the camera banks.
 const trails=[]
 for(let i=0;i<18;i++){
  const m=shine(box(scene,teal,0,0,0,.055,.055,1.4),teal)
  trails.push(m)
 }
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1500},(_,i)=>i%3===1?Math.random()*32:Math.random()*84-42),3))
 scene.add(new T.Points(stars,new T.PointsMaterial({color:0xc2eaff,size:.116})))
 const panel=node('div',ui,'starPanel'),title=node('h1',panel,''),description=node('div',panel,'rules')
 const start=btn(panel,'Start run','▶  Run',begin),board=node('div',panel,'starBoard')
 const hud=node('div',ui,'starHud'),numbers=node('div',hud,''),meter=node('div',hud,'starMeter'),bar=node('div',meter,'')
 const row=node('div',ui,'starKeys'),pop=node('div',ui,'starPop')
 const choices=['Left','Straight','Right'].map((name,i)=>btn(row,name,['◀','▲','▶'][i],()=>choose(i)))
 let time=0,step=0,lane=1,waiting=false,active=false,burst=2,beat=-1,boardKey='',previous=0,swipe
 const finish=btn(ui,'Finish run','🏁 Finish',()=>net.action('maze',-2),'mazeFinish')
 let distance=0,phase=0,bank=0,follow=0,glow=0
 function begin(){
  if(!net.connected||net.full||net.paused)return
  sound.unlock();sound.notes([392,523,659,784]);net.action('maze',-1)
  waiting=true;start.disabled=true
 }
 function choose(i){
  if(!active||net.paused||net.waiting)return
  lane=i;net.action('maze',i,step);sound.notes([[392,523],[493,659],[587,784]][i],.06)
 }
 const touch=node('div',ui,'starTouch')
 touch.onpointerdown=e=>{swipe=e.clientX;touch.setPointerCapture(e.pointerId)}
 touch.onpointerup=e=>{
  const dx=e.clientX-swipe
  choose(Math.abs(dx)>30?Math.sign(dx)+1:Math.floor(3*e.clientX/innerWidth))
 }
 function result(r){
  const points=r.last
  burst=0;previous=runner.root.position.x
  pop.textContent=points?'+'+points+(points===50?'  ★ ×3':''):'🛡️'
  pop.style.color=points?'#ffe774':'#ff7496'
  sound.notes(points===50?[523,659,784,1047,1319]:points?[659,880,1047]:[330,494],.11,points?'sine':'triangle')
 }
 function draw(dt){
  const d=net.data,r=d?.maze,paused=net.paused||net.waiting
  sound.volume(paused)
  if(!paused)time+=dt
  if(paused)dt=0
  const alive=!!r?.running
  if(alive&&(!active||step!==r.step)){
   if(active)result(r)
   else {phase=0;distance=0;burst=2}
   active=true;waiting=false;step=r.step;lane=r.choice;beat=-1
  }else if(!alive&&active){
   sound.notes([523,659,784,1047]);burst=2
   active=false;step=0;lane=1;waiting=false
  }
  if(!alive&&!waiting&&r==null)step=0
  finish.hidden=!alive;panel.hidden=alive;hud.hidden=row.hidden=touch.hidden=!alive
  if(!alive){
   if(waiting&&!net.connected)waiting=false
   title.textContent=r?'⭐ '+r.score:'Star Maze'
   description.textContent=net.full?'Both seats are busy':!net.connected?'Connecting…':'▲ 10   ★ 25   🛡️ Safe'
   start.disabled=waiting||!net.connected||net.full
   start.textContent=r?'↻  Again':'▶  Run'
   const key=JSON.stringify([d?.leaders,d?.stats?.scores?.maze])
   if(key!==boardKey){
    boardKey=key;board.replaceChildren()
    node('b',board,'').textContent='🏆 Top runners   ·   Best '+(d?.stats?.scores?.maze||0)
    for(const [i,[id,animal,n]] of (d?.leaders||[]).entries()){
     const line=node('div',board,'')
     line.textContent=(i+1)+'   '+icons[animal]+' #'+id+(id===d.stats.number?' (you)':'')+'     '+n+' ★'
    }
   }
  }
  // Integrate motion locally. Ease out network jitter without rewinding the floor.
  if(alive&&!paused){
   const target=step-1+T.MathUtils.clamp(1+(w.sharedTime-r.end)/r.duration,0,1)
   const delta=target-phase
   const advance=dt/r.duration*T.MathUtils.clamp(1+delta*4,.76,1.32)
   phase=Math.min(step,Math.max(step-1,phase+advance))
   distance+=advance*21
  }
  const progress=alive?phase-step+1:.24
  const fraction=1-progress
  if(alive){
   const other=d.peer?.place==='maze'&&d.peer.maze
   numbers.textContent='🔥 '+r.streak+'   ⭐ '+r.score+'   🏆 '+(d.stats.scores.maze||0)+(other?'   '+icons[d.peer.style[0]]+' '+other.score:'')
   bar.style.transform='scaleX('+fraction+')'
   choices.forEach((b,i)=>b.classList.toggle('selected',i===lane))
   const pulse=Math.floor(progress*8)
   if(pulse!==beat&&!paused){beat=pulse;sound.notes([[131,165,196,262,147,196,247,294][pulse%8]],.042,'triangle')}
  }
  const ease=1-Math.exp(-dt*18)
  const target=(lane-1)*4
  const x=runner.root.position.x+=(target-runner.root.position.x)*ease
  follow+=(x-follow)*(1-Math.exp(-dt*7))
  bank+=((x-target)*.023-bank)*ease
  runner.root.position.y=.045*Math.abs(Math.sin(time*13))+(burst<.42?.43*Math.sin(burst*pi/.42):0)
  runner.root.rotation.y=pi+bank*3
  runner.step(time*1.92,alive,false)
  const starLane=alive?r.star:2,wall=alive?r.wall:0
  const z=-21*fraction
  glow+=((starLane-1)*4-glow)*ease
  lamp.position.set(glow,2.2,z+1.5);lamp.intensity=26+6*Math.sin(time*4)
  const palette=[0x9981ff,0xf86dc3,0x26ddd3,0xff9c56]
  const newTint=new T.Color(palette[Math.floor(step/4)%palette.length])
  const shift=v=>.85*(Math.sin((distance-v)*.079)-Math.sin(distance*.079))
  tiles.forEach((g,i)=>{
   const d=9-((i*3-distance)%48+48)%48
   g.position.set(shift(d),0,d)
   g.rotation.y=-.067*Math.cos((distance-d)*.079)
   for(const m of g.children)if(m.material.emissiveIntensity===.82&&m.position.y>1){
    m.material.emissive.lerp(newTint,dt*4);m.material.color.copy(m.material.emissive)
   }
  })
  // Both junctions travel at the floor speed. The preview becomes the next gate.
  gates.forEach((g,j)=>{
   const i=j%3,next=j>=3
   const [bonus,block]=next&&alive?r.preview:[starLane,wall]
   const d=z-(next?21:0),root=g.wall.parent
   root.visible=!next||alive
   const open=w.smooth(-2.8,0,d)
   root.position.set(shift(d)+(i-1)*4,0,d)
   root.scale.y=1-.99*open
   g.wall.visible=i===block;g.jewel.visible=i===bonus;g.chevron.visible=!g.wall.visible&&!g.jewel.visible
   g.jewel.rotation.y=.62*Math.sin(time*3);g.jewel.position.y=2.32+.27*Math.sin(time*4)
   const c=i===block?rose:i===bonus?gold:teal
   for(const m of g.rim){m.material.color.setHex(c);m.material.emissive.setHex(c)}
  })
  trails.forEach((m,i)=>{
   const f=(time*1.7+i*.618)%1
   m.visible=alive&&burst<.64&&!!r.last
   m.position.set(previous+(i%2?1:-1)*(1.56+f),.4+i%5,-6+f*12)
   if(m.visible)m.material.emissive.setHex(r.last>10?gold:teal)
  })
  burst+=dt;pop.style.opacity=alive?Math.max(0,1-burst):0;pop.style.translate='-50% '+(-50*burst)+'px'
  sparks.forEach((m,i)=>{
   m.visible=burst<.78&&!!r?.last
   if(!m.visible)return
   m.position.set(previous+Math.sin(i*2.4)*burst*5,1.2+burst*(5+i%6)-12*burst*burst,Math.cos(i*2.4)*burst*3)
   m.rotation.z=i+burst*8
  })
  camera.aspect=w.camera.aspect;camera.updateProjectionMatrix()
  const dist=Math.max(0,7/camera.aspect-6)
  camera.position.set(follow*.39,4.94+dist*.32,8.8+dist)
  camera.lookAt(follow*.21,1.44,-4.4)
  camera.rotateZ(bank*.53)
  w.renderer.render(scene,camera)
 }
 return {draw,key(k){
  const i=['arrowleft','arrowup','arrowright','a','w','d'].indexOf(k)
  if(i>=0)choose(i%3)
  if(!active&&(k===' '||k==='enter'))begin()
 },close(){sound.close();clear(scene);w.snapRide=true}}
}
