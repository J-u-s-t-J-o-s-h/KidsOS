import * as T from 'three'
const V=(...v)=>new T.Vector3(...v)
export const swatches=['#17b1a0','#e95669','#7759ce','#3289de','#f09b21','#87c848']
const sphere=new T.SphereGeometry(1,20,14)
function actor(){
 const root=new T.Group(),body=new T.Group(),arms=[],feet=[]
 root.add(body)
 const ink=0x2c2531,cream=0xfff1cf
 function ball(parent,color,x,y,z,a,b,c){
  const m=new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:.72}))
  m.position.set(x,y,z);m.scale.set(a,b,c);m.castShadow=true;parent.add(m);return m
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0x263532,transparent:true,opacity:.22,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;root.add(shadow)
 let key=''
 function dress(style){
  if(style.join()===key)return
  key=style.join()
  body.traverse(m=>m.material?.dispose())
  body.clear();arms.length=feet.length=0
  const [fox,hue,hat]=style,coat=fox?0xe57938:0xffcf41,color=swatches[hue]
  ball(body,color,0,.62,0,.414,.496,.37)
  ball(body,cream,0,.58,.27,.277,.31,.14)
  ball(body,color,0,.94,0,.475,.14,.41)
  ball(body,cream,0,.83,-.36,.292,.29,.17)
  ball(body,color,0,.84,-.44,.24,.24,.12)
  ball(body,coat,0,1.36,0,.566,.51,.506)
  ball(body,coat,0,.52,-.48,.21,fox?.42:.18,.22).rotation.x=-.64
  if(fox)ball(body,cream,0,.79,-.68,.165,.18,.16)
  for(const side of [-1,1]){
   if(fox){
    ball(body,coat,side*.396,1.728,0,.171,.355,.166).rotation.z=-side*.42
    ball(body,0xffb189,side*.402,1.78,.09,.10,.228,.105).rotation.z=-side*.42
    ball(body,cream,side*.194,1.188,.34,.286,.194,.161)
   }
   const arm=new T.Group();arm.position.set(side*.38,.85,0);body.add(arm);arms.push(arm)
   ball(arm,coat,side*.07,-.22,0,.148,.277,.155)
   feet.push(ball(body,fox?0x64322a:0xff8526,side*.185,.125,.095,.169,.135,.252))
   ball(body,ink,side*.208,1.409,.451,.065,.087,.053)
   ball(body,0xffffff,side*.192,1.445,.493,.023,.027,.018)
   ball(body,0xf28e75,side*.313,1.296,.416,.072,.039,.021)
  }
  ball(body,fox?ink:0xf8802b,0,1.26,.514,fox?.082:.192,.075,.115)
  if(!fox)ball(body,0xff9f2a,0,1.21,.51,.148,.045,.093)
  if(hat===1){
   ball(body,color,0,1.776,0,.494,.253,.46)
   ball(body,color,0,1.758,.327,.434,.048,.355)
   ball(body,cream,0,2.024,0,.07,.05,.07)
  }else if(hat===2){
   for(const side of [-1,1])ball(body,color,side*.16,1.901,.17,.2,.14,.123).rotation.z=side*.32
   ball(body,cream,0,1.89,.21,.1,.1,.1)
  }else if(hat===3){
   ball(body,color,0,1.828,0,.413,.287,.392)
   ball(body,cream,0,1.737,0,.49,.094,.467)
   ball(body,color,0,2.138,0,.146,.146,.146)
  }
 }
 function step(t,moving,wave){
  body.position.y=moving?.083*Math.abs(Math.sin(t*9)):.017*Math.sin(t*3)
  body.rotation.z=moving?.052*Math.sin(t*9):0
  for(let i=0;i<2;i++){
   let a=(i?1:-1)*Math.sin(t*9)*(moving?1:0)
   feet[i].position.y=.125+Math.max(0,a)*.14;feet[i].position.z=.095+a*.14
   arms[i].rotation.x=a*.68
   arms[i].rotation.z=wave&&i===1?2.53+.42*Math.sin(t*13):(i?1:-1)*.22
  }
 }
 return {root,dress,step}
}

export const stops={
 ...(location.protocol==='http:'?{sky:['🎈','Sky',-12,18],picnic:['🍓','Picnic',20,13]}:{}),
 garden:['🌻','Garden',14,19.7],train:['🚂','Train',6,15.6],pond:['🦆','Ducks',.5,.5],
 match:['🧩','Match',-12,8],ocean:['🐠','Ocean',10,26],draw:['🎨','Draw',10.5,7.4],gallery:['🖼️','Gallery',17,6]
}
const blocked=[[5,5,2.2],[10,2,2.1],[14,5,2],[8,9,2],[16,0,2],[-19,20,1.9]]
export function adventure(w,keys,screen,visit,back,showSignal,receive){
 const preview=actor(),me=actor(),friend=actor(),ray=new T.Raycaster(),clock=()=>performance.now()/1000
 const online=location.protocol==='http:', state={style:[0,0,1],online,slot:0,peer:null,connected:false,rounds:{},full:false}
 const start=V(9,0,18.3),pos=me.root.position,other=friend.root.position
 preview.root.position.set(9,w.height(9,18.3),18.3);w.scene.add(preview.root);pos.copy(start);w.scene.add(me.root,friend.root);friend.root.visible=false
 let waveEnd=0,lastSignal=-1,seq=0,pending=null,route=[],destination='',heading=0,first=true
 const send=[],id=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
 state.action=(name,i=0)=>{if(online&&send.length<12)send.push([name,i,state.rounds[name]||0])}
 state.emote=name=>{waveEnd=clock()+1.8;showSignal(name,false);state.action(name)}
 async function sync(){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),2400)
  try{
   pending??={seq:++seq,actions:send.splice(0,12)}
   const r=await fetch('/island',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({id,style:state.style,place:screen(),pos:[pos.x,pos.z,heading],...pending})})
   if(!r.ok)throw Error()
   let d=await r.json();pending=null;state.full=!!d.full
   if(d.full)throw Error()
   if(first&&d.slot===1)pos.x-=1.55
   first=false;state.connected=true;state.slot=d.slot;state.peer=d.peer
   state.rounds=d.rounds;state.data=d;w.sharedTime=d.time
   if(d.peer&&d.peer.stamp!==lastSignal&&d.peer.seen-d.peer.stamp<2){
    lastSignal=d.peer.stamp;showSignal(d.peer.signal,true)
   }
   receive(d)
  }catch{state.connected=false;state.peer=null}
  finally{clearTimeout(timer);setTimeout(sync,state.connected?95:1100)}
 }
 if(online)setTimeout(sync,0)
 function allowed(x,z){
  return w.height(x,z)>.28&&w.height(x,z)<8&&Math.hypot(x+5,z+6)>7.1&&
   !(z>0&&Math.abs(x-w.river(z))<1.93&&Math.abs(z-8)>.86)&&
   !blocked.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)
 }
 // One low footbridge for walkers crossing between the meadow and village.
 const bridge=new T.Group()
 for(let i=-7;i<=7;i++){
  const x=w.river(8)+i*.41
  let plank=new T.Mesh(new T.BoxGeometry(.397,.2,1.96),new T.MeshStandardMaterial({color:i%2?0xb97c48:0xcd9159}))
  plank.position.set(x,2.92,8);plank.receiveShadow=true;bridge.add(plank)
 }
 w.scene.add(bridge)
 if(online){
  const balloon=new T.Group(),basket=new T.Group()
  const part=(group,geo,color,x,y,z)=>{
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
   m.position.set(x,y,z);m.castShadow=true;group.add(m);return m
  }
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   part(balloon,sphere,i%2?0xff5d53:0xffce59,.58*Math.cos(a),2.5,.58*Math.sin(a)).scale.set(.72,1.55,.72)
  }
  for(const side of [-1,1])part(balloon,new T.CylinderGeometry(.036,.036,1),0x805131,side*.39,.92,0)
  part(balloon,new T.CylinderGeometry(.56,.45,.56,12),0xc88242,0,.3,0)
  balloon.position.set(-14,w.height(-14,17)+.45,17)
  w.update.push(t=>balloon.position.y=w.height(-14,17)+.55+.23*Math.sin(t*1.6))
  basket.position.set(21.6,w.height(21.6,12),12)
  part(basket,new T.CylinderGeometry(1,.8,.95,16),0xc5803c,0,.48,0)
  part(basket,new T.TorusGeometry(.91,.092,6,32),0x945b26,0,1,0)
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   part(basket,sphere,[0xf14037,0xffaa27,0x9bcc32][i%3],.56*Math.cos(a),1,.56*Math.sin(a)).scale.setScalar(.34)
  }
  w.scene.add(balloon,basket)
 }
 function floor(x,z){return Math.abs(x-w.river(8))<3.1&&Math.abs(z-8)<1?3.02:w.height(x,z)}
 // Breadth-first search on half-metre cells. Rebuild only on a new tap.
 const cost=new Uint8Array(145*145),index=(x,z)=>Math.round(x*2)+72+145*(Math.round(z*2)+72)
 const point=k=>[k%145*.5-36,Math.floor(k/145)*.5-36]
 for(let i=0;i<cost.length;i++)cost[i]=+allowed(...point(i))
 function walk(x,z,name=''){
  const q=[index(pos.x,pos.z)],parent=new Int32Array(cost.length).fill(-1)
  parent[q[0]]=q[0];let end=q[0],best=Infinity
  for(let j=0;j<q.length;j++){
   const k=q[j],[a,b]=point(k),dist=(a-x)**2+(b-z)**2
   if(dist<best){best=dist;end=k;if(dist<.14)break}
   for(const offset of [-1,1,145,-145,144,-144,146,-146]){
    const n=k+offset
    if(cost[n]&&parent[n]===-1){parent[n]=k;q.push(n)}
   }
  }
  route=[];destination=best<2?name:''
  for(let k=end;k!==q[0];k=parent[k])route.push(point(k))
  state.goal=point(end)
 }
 state.go=name=>{
  if(name==='friend'&&state.peer){
   const [x,z]=state.peer.pos
   if(stops[state.peer.place])state.go(state.peer.place)
   else walk(x+1.2,z)
  }else if(stops[name])walk(stops[name][2],stops[name][3],name)
 }
 state.cancel=()=>{route=[];destination='';state.goal=null}
 state.tap=(x,y)=>{
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},w.camera)
  if(friend.root.visible&&ray.intersectObject(friend.root,true).length){state.emote('heart');return}
  const hit=ray.intersectObject(w.ground)[0]
  if(hit)walk(hit.point.x,hit.point.z)
 }
 const mark=new T.Mesh(new T.RingGeometry(.32,.43,32),new T.MeshBasicMaterial({color:0xffeb91,side:T.DoubleSide}))
 mark.rotation.x=-Math.PI/2;w.scene.add(mark)
 state.pos=pos;state.other=other
 state.tick=(dt,eye,aim)=>{
  const t=clock(),s=screen(),editing=s==='closet',playing=s==='map',wide=s==='atlas'
  me.root.visible=playing||wide||s==='garden'||s==='pond'
  me.dress(state.style)
  const peer=state.peer
  if(peer){
   friend.dress(peer.style)
   let [x,z,r]=peer.pos
   // Separate the two silhouettes when both arrive at the same marker.
   const gap=Math.hypot(x-pos.x,z-pos.z)
   if(gap<1.35)x+=(x===pos.x?(state.slot?1:-1):Math.sign(x-pos.x))*(1.35-gap)
   const goal=V(x,floor(x,z),z)
   let moving=other.distanceTo(goal)>.055
   other.lerp(goal,friend.root.visible?1-Math.exp(-dt*13):1)
   friend.root.rotation.y=r
   friend.step(t,moving,peer.seen-peer.stamp<1.8&&peer.signal==='wave')
  }
  friend.root.visible=!!peer&&me.root.visible&&!editing
  let moving=false
  if(playing){
   const held=(a,b)=>Number(!!(keys[a]||keys[b]))
   let dx=held('d','arrowright')-held('a','arrowleft'),dz=held('s','arrowdown')-held('w','arrowup')
   if(dx||dz)state.cancel()
   if(route.length){
    const [x,z]=route.at(-1);dx=x-pos.x;dz=z-pos.z
   }
   const len=Math.hypot(dx,dz),dist=Math.min(len,dt*5.1)
   if(len>.001){
    const x=pos.x+dx*dist/len,z=pos.z+dz*dist/len
    if(route.length||allowed(x,pos.z))pos.x=x
    if(route.length||allowed(pos.x,z))pos.z=z
    heading=Math.atan2(dx,dz);moving=true
   }
   if(route.length&&len<=dist+.001)route.pop()
   if(!route.length){
    const target=destination;state.cancel()
    if(target)visit(target)
   }
  }
  pos.y=floor(pos.x,pos.z)
  me.root.rotation.y=heading
  me.step(t,moving,t<waveEnd)
  mark.visible=!!state.goal&&playing
  if(mark.visible){const [x,z]=state.goal;mark.position.set(x,floor(x,z)+.085,z)}
  preview.root.visible=editing
  if(editing){
   preview.dress(state.style);preview.step(t,false,false)
   preview.root.rotation.y=.25*Math.sin(t*1.5)
   const portrait=innerWidth<=innerHeight
   eye.copy(preview.root.position).add(V(0,1.6,portrait?6:4.1))
   aim.copy(preview.root.position).add(portrait?V(0,-.2,0):V(1.06,1,0))
  }
  if(playing){eye.copy(pos).add(V(0,8.9,10.4));aim.copy(pos).add(V(0,.75,-.65))}
  if(wide){eye.set(0,63,34);aim.set(0,2,3)}
  return editing||playing||wide
 }
 return state
}
