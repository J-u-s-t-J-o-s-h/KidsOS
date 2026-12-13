import * as T from 'three'

// One small seabird per explorer. The local bird stays at the last walking
// location while its player uses an aerial, animal or train camera.
const colors=[0xff9f28,0x35d4da]
function bird(slot){
 const group=new T.Group(),parts=[]
 function ball(color,x,y,z,a,b,c){
  const m=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z);m.scale.set(a,b,c);m.castShadow=true;group.add(m);return m
 }
 const ink=0x223448
 ball(ink,0,.47,0,.33,.4,.29)
 ball(0xfff7dc,0,.44,.11,.28,.34,.24)
 ball(ink,0,.9,0,.38,.36,.36)
 for(let side of [-1,1]){
  ball(0xfff8e2,side*.135,.87,.23,.19,.21,.15)
  ball(ink,side*.125,.92,.365,.047,.065,.035)
  ball(0xffffff,side*.125+.01,.944,.395,.014,.017,.01)
  ball(0xee7b35,side*.15,.08,.08,.116,.065,.19)
  parts.push(ball(ink,side*.31,.51,0,.10,.26,.16))
 }
 ball(0xff8330,0,.8,.37,.125,.078,.124)
 ball(colors[slot],0,.65,0,.365,.09,.37)
 ball(colors[slot],0,1.15,0,.37,.2,.36)
 ball(colors[slot],0,1.1,.22,.345,.045,.29)
 ball(0xfff9ea,0,1.36,0,.085,.085,.085)
 group.userData.wings=parts
 group.visible=false
 return group
}
export function connect(w,getPose){
 if(location.protocol!=='http:')return
 const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')
 const badge=document.createElement('button')
 badge.id='crew';badge.textContent='…';badge.title='Walk together';document.body.append(badge)
 const birds=colors.map((_,i)=>bird(i));birds.forEach(b=>w.scene.add(b))
 const queue=[]
 let pending=null,batch=0,count=0,cursor=0,epoch,peer,slot,online=false
 w.send=(...a)=>{if(queue.length<48)queue.push(a)}
 const feed=w.feed,ripple=w.ripple,plant=w.plant
 w.feed=(x=-5,z=-6)=>{feed(x,z);w.send('feed',x,z)}

 w.plant=(x,z,type)=>{w.send(type,x,z);return true}
 w.crew=badge
 w.update.push((t,dt)=>{
  if(slot===undefined)return
  const pose=getPose()
  birds.forEach((m,i)=>{
   const p=i===slot?pose:peer
   if(!p||i===slot&&pose[4]){m.visible=false;return}
   const [x,y,z,r]=p,goal=new T.Vector3(x,y,z)
   const walking=m.position.distanceTo(goal)>.045
   m.position.lerp(goal,m.visible?1-Math.exp(-dt*15):1)
   m.visible=true;m.rotation.y=r
   m.userData.wings.forEach((wing,j)=>wing.rotation.z=(j?-1:1)*(.23+(walking?.42:.09)*Math.sin(t*9)))
   m.rotation.z=(walking?.09:.02)*Math.sin(t*8)
  })
 })
 async function poll(){
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),2300)
  try{
   if(!pending)pending={batch:++batch,send:queue.splice(0,12)}
   const response=await fetch('/sync',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id,pose:getPose().slice(0,4),count,cursor,...pending}),signal:ctrl.signal})
   if(!response.ok)throw Error()
   const d=await response.json()
   if(d.full){badge.textContent='Full';online=false;return}
   if(epoch&&d.epoch!==epoch){location.reload();return}
   epoch=d.epoch;pending=null;cursor=d.cursor;online=true
   slot=w.slot=d.slot;peer=d.peers[0]?.[1]
   badge.style.background='#'+colors[slot].toString(16).padStart(6,'0')
   badge.textContent=peer?'2 / 2':'1 / 2'
   w.sharedTime=d.time;w.beacon=d.sky.beacon;w.goal=d.sky.hour;w.cycle=w.goal===null
   w.weather=d.sky.weather;w.auto=w.weather===4
   if(w.cycle)w.hour=(9.5+d.time/20)%24
   for(let [type,x,z] of d.plants){plant(x,z,type);count++}
   for(let [kind,x,z] of d.events)(kind==='feed'?feed:ripple)(x,z)
   w.synced={count,peer,slot,cursor}
  }catch{online=false;badge.textContent='…'}
  finally{clearTimeout(timeout);setTimeout(poll,online?120:1200)}
 }
 poll()
}
