import {kids} from './kids.js'
import {connect} from './crew.js'
const isKids=(location.protocol==='file:'||location.pathname==='/play')&&!location.search.includes('qa')&&!location.search.includes('classic')
const tablet=matchMedia('(pointer:coarse)').matches
import * as T from 'three'
import * as map from './map.js'
import {atmosphere} from './atmosphere.js'
import {terrain} from './terrain.js'
import {water} from './water.js'
import {village} from './village.js'
import {flora} from './flora.js'
import {rail} from './rail.js'
import {animals} from './animals.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,innerWidth/innerHeight,.045,490),V=(...a)=>new T.Vector3(...a)
const renderer=new T.WebGLRenderer({antialias:!tablet,preserveDrawingBuffer:location.search.includes('qa')})
renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
document.body.prepend(renderer.domElement)
let seed=796;const rand=Math.random;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const w=window.world={...map,scene,camera,renderer,day:1,rain:0,beacon:true,update:[],sun:V(1,1,0).normalize()}
for(let fn of [atmosphere,terrain,water,village,flora,rail,animals])fn(w)
Math.random=rand
const views={
Island:[20,44,72,0,3,0],Forest:[-16,4.1,-2,-17,3.85,-5.5],Beach:[24,3,31,6,1.5,27],Reef:[4,-1.8,40,6,-1.6,36],Village:[13,8.6,14,10,4.4,4],Falls:[-1,6,1,-5,6,-13],Rail:[-9,5.6,22,-5,4,14],Sunset:[44,12,31,0,4,0],Night:[20,18,38,2,4,4],Rain:[-21,14,35,-9,4,6]}
const at=a=>V(...a.slice(0,3)),to=a=>V(...a.slice(3))
window.shot=(name,t=15)=>{
 if(name=="Reef")t=3;let a=views[name];camera.position.copy(at(a));camera.lookAt(to(a));w.cycle=w.auto=false;w.hour=name=='Sunset'?17.55:name=='Night'?22:10;w.weather=name=='Rain'?2:0
 for(let i=0;i<3;i++)w.update[0](t,4)
 for(let f of w.update)f(t,.016)
 renderer.render(scene,camera);w.hud?.()
}
import {sound} from './sound.js'
sound(w)
const $=id=>document.querySelector(id),canvas=renderer.domElement
const icons={
Home:'M3 11L12 3l9 8M5 10v11h5v-7h4v7h5V10',
Explore:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
Train:'M5 17V6q0-3 7-3t7 3v11q-7 3-14 0zM5 11h14M12 4v7M8 15h1m6 0h1M8 19l-3 3m11-3 3 3',
Garden:'M12 21V10Q2 11 3 3q9 0 9 7m0 6q0-9 9-9 0 9-9 9M6 21h12',
Time:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
Weather:'M7 17a5 5 0 0 1-1-10 6 6 0 0 1 12 2 4 4 0 0 1 0 8z',
Sound:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6M19 5q6 7 0 14',
Hide:'M2 12Q12-2 22 12 12 26 2 12M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0M3 3l18 18',
Full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
Detail:'M3 5h18M3 12h18M3 19h18M7 3v4m10 3v4M9 17v4',
Walk:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 9l-5 4m5-4h4l4 4m-6-4v5l-5 7m5-7 5 7',
Fly:'M2 10l20-8-8 20-3-9zM11 13L22 2',
Dive:'M3 12Q11 3 17 12 11 21 3 12zM17 12l5-4v8zM8 11v1M4 4h1',
Cave:'M2 20l3-12 6-5 7 2 4 15h-6l-1-7-4-2-3 9z',
Tour:'M4 4h16v16H4zM10 8l5 4-5 4z',
Whistle:'M4 14l12-5v11L4 16zM9 18v3m10-11 2-2m-2 6h3M7 9q-3-3 0-6',
Beacon:'M7 21h10L15 9H9zM8 9V5l4-3 4 3v4M3 4l2 2M19 6l2-2M9 14h6',
Tree:'M12 2L5 11h3l-5 6h18l-5-6h3zM12 17v5',
Flower:'M12 13v9m0-2-5-3m5 2 5-3M12 5C8-3 1 7 7 8c-8 5 3 10 5 3 3 7 13 1 5-3 6-2-1-11-5-3z',
Feed:'M4 16Q4 11 12 13L10 8Q8 2 15 3q4 0 4 4l3 1-5 2q5 9-4 10H8l-6-6zM15 6h.2',
Night:'M20 15A9 9 0 1 1 9 3Q5 16 20 15z',
Rain:'M6 14a4 4 0 0 1 0-8q6-9 11 0a4 4 0 0 1 1 8zM7 17l-2 4m8-4-2 4m8-4-2 4',
Fog:'M3 7h13M6 12h15M3 17h14',Auto:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
Up:'M4 15l8-8 8 8',Down:'M4 8l8 8 8-8',Back:'M15 4l-8 8 8 8',Go:'M9 4l8 8-8 8',
Sunset:'M2 15h20M7 15a5 5 0 1 1 10 0M5 19h14M12 3v3M4 6l2 2m14-2-2 2'}
const bar=$('#bar'),menu=$('#menu'),touch=$('#touch'),skip=$('#skip')
function button(parent,name,fn,icon=name){
 const b=document.createElement('button');b.title=name;b.ariaLabel=name
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[icon]+'"/></svg>'+(parent===menu?name:'')
 parent.append(b);b.onclick=()=>fn(b);return b
}
let active=null,tool='',mode='Intro',time=0,start=0,focus=null,theta=.276,pitch=.51,radius=87,center=V(0,3,0),eye=V(),aim=V(),keys={},free=V(),yaw=0,tilt=0
const look=V(),offset=()=>V(Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),Math.cos(theta)*Math.cos(pitch)).multiplyScalar(radius)
function close(){menu.hidden=true;active?.classList.remove('on');active=null}
function select(name){
 mode=name;start=time;skip.hidden=true;document.body.classList.remove('opening');close();tool='';garden.classList.remove('on')
 touch.hidden=!['Walk','Fly','Dive'].includes(mode)
 if(mode==='Home'){center.set(0,isKids?-2:3,0);theta=.276;pitch=.51;radius=isKids?97:87}
 if(mode==='Walk'&&lastWalk){free.set(lastWalk[0],lastWalk[1]+1.25,lastWalk[2]);yaw=Math.PI-lastWalk[3];tilt=0;return}
 if(mode==='Walk'){free.set(w.slot===1?15:12,3.9,18);yaw=w.slot===1?-1.571:1.571;tilt=-.15}
 if(mode==='Fly'){free.set(0,17,35);yaw=0;tilt=-.35}
 if(mode==='Dive'){free.set(3,-1.7,42);yaw=.28;tilt=.02}
}
function popup(b,items){
 let prev=active;close();if(prev===b)return
 active=b;b.classList.add('on');menu.replaceChildren();menu.hidden=false
 for(let [label,fn,icon] of items)button(menu,label,()=>{close();fn()},icon)
}
const go=n=>()=>select(n)
button(bar,'Home',go('Home'))
button(bar,'Explore',b=>popup(b,['Walk','Fly','Dive','Cave','Tour'].map(n=>[n,go(n)]).concat([['Intro',()=>location.reload(),'Auto']])))
function whistle(){if(!w.audible)audio.click();w.whistle()}
button(bar,'Train',b=>popup(b,[['Ride',go('Ride'),'Train'],['Follow',go('Follow'),'Explore'],['Whistle',whistle],['Beacon',()=>toggleBeacon()]]))
const garden=button(bar,'Garden',b=>popup(b,['Tree','Flower','Feed'].map(n=>[n,()=>{if(n==='Feed'){select('Pond');w.feed()}else select('Meadow');tool=n;b.classList.add('on')} ])))
button(bar,'Time',b=>popup(b,[['Dawn',6.35,'Sunset'],['Day',10,'Time'],['Sunset',17.6],['Night',22],['Auto',null]].map(([n,h,i])=>[n,()=>{w.cycle=!h;w.goal=h;w.send?.('hour',h)},i])))
button(bar,'Weather',b=>popup(b,['Clear','Cloud','Rain','Fog','Auto'].map((n,i)=>[n,()=>{w.auto=i===4;w.weather=i;w.send?.('weather',i)},['Time','Weather','Rain','Fog','Auto'][i]])))
const audio=button(bar,'Sound',b=>{w.audio();b.classList.toggle('on',w.audible)})
button($('aside'),'Detail',b=>popup(b,['Eco','Auto','High'].map((n,i)=>[n,()=>{quality=i;resize()},'Detail'])))
button($('aside'),'Full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
button($('aside'),'Hide',()=>document.body.classList.add('clean'))
skip.onclick=go('Home')
for(let [n,k] of [['Back','s'],['Go','w'],['Up','e'],['Down','q']]){
 let b=button(touch,n,()=>{});b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true};b.onlostpointercapture=()=>keys[k]=false
}
// Camera keyframes use separate eye and point-of-interest splines.
const path=[
[0,7,.64,48,2,3,16],[1.5,6,-1.15,43,5,-1.6,37],[3.4,3,-1.72,40,6,-1.52,37],[5,1,-.56,38,4,-.7,31],
[7,-6,3.7,35,-15,6,17],[10,-22,10.8,32,-18,7,18],[12,-15,10,25,-11,5,13],
[14,-10,6.5,22,-6,4.5,13],[16,-3,5.3,21,-2,4.6,14],[18,5,8.4,22,3,4,12],
[20,1,16,13,-8,4,3],[22,-11,11,2,-17,4,-5],[24,-16,4.5,-2.6,-17,4,-6],[25.5,-17,4.6,-4,-16,4,-7],
[28,-18,18,2,-5,5,-8],[31,-14,33,40,0,3,0],[35,20,44,72,0,3,0]]
const curves=[1,4].map(i=>new T.CatmullRomCurve3(path.map(a=>V(...a.slice(i,i+3))),false,'catmullrom',.32))
function intro(t){
 let j=path.findIndex(a=>a[0]>t);if(j<0)j=path.length-1
 let u=(j-1+(t-path[j-1][0])/(path[j][0]-path[j-1][0]))/(path.length-1)
 curves[0].getPoint(u,eye);curves[1].getPoint(u,aim)
}
function waterTap(x,z){w.ripple(x,z);w.send?.('ripple',x,z)}
function toggleBeacon(){w.beacon=!w.beacon;w.send?.('beacon',w.beacon)}
let lastWalk
if(!isKids)connect(w,()=>{
 if(mode==='Walk')lastWalk=[free.x,free.y-1.25,free.z,Math.PI-yaw]
 const x=w.slot===1?15:12
 return [...(lastWalk??[x,w.height(x,18),18,w.slot===1?-1.571:1.571]),mode==='Walk']
})
if(w.crew)w.crew.onclick=()=>select('Walk')
function frame(dt,snap=false){
 if(w.goal)w.hour+=(w.goal-w.hour)*(1-Math.exp(-dt*2.7));if(w.sharedTime!==undefined)w.sharedTime+=dt
 for(let f of w.update)f(w.sharedTime??time,dt)
 const elapsed=time-start
 if(mode==='Intro'){
 intro(Math.min(35,time));if(time>=35)select('Home')
 }else if(mode==='Tour'){
 let a=elapsed*.084;eye.set(Math.sin(a)*52,21+10*Math.cos(a*2),Math.cos(a)*52);aim.set(0,4,0)
 }else if(mode==='Cave'){eye.lerpVectors(w.cave.entrance,w.cave.inside,map.smooth(.8,4,elapsed));aim.copy(w.cave.target)}
 else if(mode==='Ride'||mode==='Follow'){
 const d=w.trainDir,p=w.train.position
 if(mode==='Ride'){eye.copy(p).addScaledVector(d,1.52);eye.y+=1.64;aim.copy(eye).addScaledVector(d,6);aim.y-=.65}
 else{eye.copy(p).addScaledVector(d,-5).add(V(-d.z*7,4,d.x*7));aim.copy(p);aim.y+=1;if(w.height(p.x,p.z)>4.5||w.height(eye.x,eye.z)>eye.y-.5){eye.copy(p).addScaledVector(d,1.52);eye.y+=1.64;aim.copy(eye).addScaledVector(d,6)}}
 }else if(!touch.hidden){
 let f=(+!!keys.w-!!keys.s)*dt*(mode==='Fly'?12:4),s=(+!!keys.d-!!keys.a)*dt*4
 free.x+=Math.sin(yaw)*f+Math.cos(yaw)*s;free.z+=-Math.cos(yaw)*f+Math.sin(yaw)*s
 free.y+=dt*4*(+!!keys.e-!!keys.q)+f*Math.sin(tilt)
 free.clamp(V(-65,-4,-65),V(65,65,65))
 const y=w.height(free.x,free.z)
 free.y=mode==='Walk'?Math.max(y,0)+1.25:Math.max(y+.55,mode==='Dive'?Math.min(-.35,free.y):free.y)
 eye.copy(free);aim.copy(eye).addScaledVector(V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt)),5)
 }else if(mode==='Pond'||mode==='Meadow'){
 if(mode==='Pond'){eye.set(-2,11,4);aim.set(-5,2,-6)}else{eye.set(15,14,29);aim.set(13,2,18)}
 }else{
 if(mode==='Animal'){center.copy(focus.position);center.y+=focus.name==='Deer'?.8:.2}
 aim.copy(center);eye.copy(center).add(offset())
 if(mode==='Animal'&&focus.name==='Fish')eye.y=Math.min(-.42,eye.y)
 }
 if(w.mazeView){w.mazeView.draw(dt);return}
 const walkMode=w.island?.tick(dt,eye,aim)
 const walking=w.stage?.camera(dt,eye,aim)||walkMode
 if(!walking&&!['Intro','Cave','Ride','Dive','Follow'].includes(mode))eye.y=Math.max(w.height(eye.x,eye.z)+.48,eye.y)
 const k=snap||w.snapRide||mode==='Intro'?1:1-Math.exp(-dt*(mode==='Ride'?19:6))
 w.snapRide=false;camera.position.lerp(eye,k);look.lerp(aim,k)
 if(!walking&&elapsed<1.3&&!snap&&!['Intro','Ride','Follow','Cave','Dive','Animal'].includes(mode))camera.position.y=Math.max(camera.position.y,w.height(camera.position.x,camera.position.z)+.45)
 camera.lookAt(look)
 renderer.render(scene,camera);w.hud?.()
}
window.state=()=>[mode,tool,w.hour,w.weather,w.beacon,time];let quality=tablet?0:1,res=isKids?.85:1,prev=0,sum=0,count=0
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?Math.min(92,55/camera.aspect):49;camera.updateProjectionMatrix()
 renderer.shadowMap.enabled=quality!==0;renderer.setPixelRatio(quality===0?(tablet?.88:.68):quality===2?Math.min(devicePixelRatio,2):res);renderer.setSize(innerWidth,innerHeight)
}
document.addEventListener('visibilitychange',()=>{for(let k in keys)keys[k]=false;prev=0})
canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
canvas.addEventListener('webglcontextrestored',()=>location.reload())
onresize=resize;resize()
function loop(ms){
 let dt=prev?Math.min(.08,(ms-prev)/1000):0;prev=ms;time+=dt
 if(quality===1){sum+=dt;count++;if(count>=150){let next=Math.max(.63,Math.min(1,res+(sum>3.4?-.12:sum<2.7?.08:0)));if(res!==next){res=next;resize()}sum=count=0}}
 frame(dt);requestAnimationFrame(loop)
}
const ray=new T.Raycaster()
function tap(x,y){
 if(document.body.classList.contains('clean')){document.body.classList.remove('clean');return}
 if(mode==='Intro'){select('Home');return}
 if(!menu.hidden){close();return}
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
 if(tool==='Feed'){
 let q=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-2.55),V())
 if(q&&Math.hypot(q.x+5,q.z+6)<7){w.feed(q.x,q.z);waterTap(q.x,q.z);return}
 }
 let hits=ray.intersectObjects([w.ground,w.lighthouse,w.train,...w.animals],true)
 let hit=hits[0],o=hit?.object
 while(o&&o!==scene){
 if(!tool&&w.animals.includes(o)){select('Animal');focus=o;theta=.55;pitch=.25;radius=o.name==='Deer'?4:o.name==='Gull'?6:2.6;return}
 if(o===w.lighthouse){toggleBeacon();w.chime();return}
 if(o===w.train){if(!w.place?.('train'))whistle();return}
 o=o.parent
 }
 let p=hit?.point
 if(p&&w.place&&window.childPage?.()==='map'){
  if(Math.hypot(p.x-10,p.z-5)<7)return w.place('draw')
  if(Math.hypot(p.x+5,p.z+6)<7)return w.place('pond')
  if(Math.hypot(p.x-13,p.z-19)<5)return w.place('garden')
  if(p.z>27&&p.y<.8)return w.place('ocean')
 }
 if(p&&p.z< -26&&Math.abs(p.x+5)<3){select('Cave');return}
 for(let h of [2.55,0]){
 let q=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-h),V())
 if(q&&(!p||q.distanceTo(camera.position)<hit.distance+.1)&&(!h||Math.hypot(q.x+5,q.z+6)<7)){
 waterTap(q.x,q.z);if(h)w.feed(q.x,q.z);return}
 }
 if(p&&p.z>0&&Math.abs(p.x-w.river(p.z))<2)waterTap(p.x,p.z)
 else if(p&&['Tree','Flower'].includes(tool)&&w.plant(p.x,p.z,tool.toLowerCase()))w.chime()
}
let pointers=new Map(),moved=false
function orbit(){
 if(mode==='Animal'||mode==='Home'||mode==='Orbit')return
 let v=camera.position.clone().sub(look);theta=Math.atan2(v.x,v.z);pitch=Math.asin(v.y/v.length());radius=v.length();center.copy(look);select('Orbit')
}
function zoom(n){orbit();radius=Math.min(135,Math.max(1.2,radius*n))}
canvas.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);moved=pointers.size>0;pointers.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointermove=e=>{
 let prev=pointers.get(e.pointerId);if(!prev)return
 let dx=e.clientX-prev[0],dy=e.clientY-prev[1]
 if(!moved&&Math.hypot(dx,dy)<4)return
 moved=true;pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size>1){let [x,y]=[...pointers].find(([id])=>id!==e.pointerId)[1];zoom(Math.hypot(x-prev[0],y-prev[1])/Math.max(1,Math.hypot(x-e.clientX,y-e.clientY)));return}
 if(!touch.hidden){yaw+=dx*.005;tilt=T.MathUtils.clamp(tilt-dy*.005,-1.45,1.45)}
 else{orbit();theta-=dx*.006;pitch=T.MathUtils.clamp(pitch+dy*.006,.018,1.51)}
}
canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(!moved)tap(e.clientX,e.clientY)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
onkeydown=e=>{
 let k=e.key.toLowerCase();keys[k]=true;if(e.repeat)return
 if(k==='h')document.body.classList.toggle('clean')
 if(k==='escape'||k==='1'||k===' '&&mode==='Intro')select('Home')
 if(k===' ')e.preventDefault()
 if(k===' '&&mode==='Ride')whistle()
 if('234567'.includes(k))select(['Walk','Fly','Dive','Ride','Tour','Cave'][Number(k)-2])
 if(['w','a','s','d'].includes(k)&&touch.hidden){select('Fly')}
}
onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>{for(let k in keys)keys[k]=false}
if(isKids){
 document.body.classList.add('child')
 const screen=kids({w,select,whistle,keys,icons})
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);if(screen()==='map')w.island.tap(e.clientX,e.clientY);else if(screen()==='aquarium')w.feedTank?.(e.clientX)}
 canvas.onpointermove=null;canvas.onpointerup=null;canvas.onwheel=null
 window.childPage=screen
 frame(0,true)
}
if(location.search.includes('qa')){
 window.seek=(t,m='Intro')=>{time=t;mode=m;frame(.016,true);frame(0,true)};window.movie=t=>{time=t;frame(1/30,true);return canvas.toDataURL('image/jpeg',.94).split(',')[1]}
 window.bench=()=>{quality=2;resize();select('Home');return new Promise(done=>{let a=[],i=0;function tick(ms){time+=1/60;theta+=.003;frame(1/60);if(i++>35)a.push(ms);if(a.length<181)requestAnimationFrame(tick);else done([180000/(a[180]-a[0]),renderer.domElement.width,renderer.domElement.height])}requestAnimationFrame(tick)})}
}else requestAnimationFrame(loop)
