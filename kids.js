import {mazeView,mazeGate} from './maze.js'
import {countryside} from './ranch.js'
import {outdoors} from './outdoors.js'
import {workshop} from './workshop.js'
import {petWalk,fur,collars,landmarks} from './habitats.js'
import {activities} from './activities.js'
import {companions} from './toys.js'
import {adventure,stops,swatches} from './adventure.js'
import * as T from 'three'
import {teamGame} from './team.js'
import clips from './clips.json'
import './kids.css'
const explorers=['duck','fox','bunny','bear','cat']
const portraits=['🐥','🦊','🐰','🐻','🐱']
const animals=['fish','turtle','crab','whale']
const paints=['#ff714e','#ffbd27','#65c94d','#15bca9','#3c99ed','#995eda','#ff84af','#443748','#fffdf6']
function art(name,colors){
 if(explorers.indexOf(name)>1)return '<span class="animalIcon">'+portraits[explorers.indexOf(name)]+'</span>'
 let i=0
 const shape=(d,c)=>'<path data-i="'+i+'" fill="'+((colors||[])[i++]||c)+'" d="'+d+'"/>'
 // Give every painted region a stable index, including uncolored thumbnails.
 const eye=(x,y)=>'<g style="pointer-events:none" stroke="none"><circle cx="'+x+'" cy="'+y+'" r="5" fill="#273546"/><circle cx="'+(x+1.4)+'" cy="'+(y-1.8)+'" r="1.7" fill="white"/></g>'
 const grin=(x,y)=>'<path fill="none" style="pointer-events:none" d="M'+x+' '+y+'q4 6 9 0"/>'
 const a='#ff9447',b='#ffda4b',c='#7ade9b',d='#50bfea',e='#fff2cf',r='#ff6959'
 let s=''
 if(name==='duck')s=shape('M14 49Q4 35 20 41Q29 45 41 43C25 11 80 1 78 34Q78 40 73 45C87 73 20 82 14 49Z',b)+shape('M24 48Q34 43 50 51Q35 70 24 48Z','#ffb327')+shape('M65 39Q71 33 86 36Q94 40 84 45Q71 50 65 39Z',a)+eye(60,30)
 if(name==='fox')s=shape('M15 39L12 10Q28 11 36 23Q50 17 64 23Q74 11 88 10L85 39Q91 67 50 72Q10 68 15 39Z',a)+shape('M14 44Q35 40 50 58Q65 40 86 44Q90 65 50 72Q10 65 14 44Z',e)+eye(34,40)+eye(66,40)+shape('M44 56Q50 51 56 56Q50 66 44 56Z','#273546')
 if(name==='fish')s=shape('M57 39Q93 4 90 26Q86 40 90 53Q94 76 57 44Z',a)+shape('M27 28Q36 4 54 12L62 30Z',r)+shape('M9 40C13 7 62 8 75 40C63 72 14 73 9 40Z',a)+shape('M30 17Q24 41 31 63L43 64Q34 41 43 16Z',e)+shape('M56 21Q48 40 56 59L64 53Q59 39 64 27Z',e)+shape('M39 43Q62 30 54 49Q50 55 39 43Z',a)+eye(20,36)+grin(13,45)
 if(name==='turtle')s=shape('M22 45Q5 60 19 59L30 53Q14 74 34 67L48 52Q69 77 72 66L64 46Z',c)+shape('M42 40Q48 19 63 18Q70 21 56 39Z',c)+shape('M52 37Q65 35 67 26C88 6 108 49 76 51L53 56Z',c)+shape('M10 44Q24 10 50 23Q60 26 65 45Q47 68 10 44Z','#24aa86')+shape('M24 38L32 27L46 29L50 42L36 50Z','#b3e268')+shape('M27 48Q48 42 40 59Q10 80 27 48Z',c)+eye(79,32)+grin(84,39)
 if(name==='whale')s=shape('M62 47Q78 51 72 24Q82 25 84 32Q88 21 96 23Q96 39 87 40Q86 69 49 69Q5 70 7 40C12 9 59 16 62 47Z',d)+shape('M9 49Q26 60 49 52Q68 52 70 64Q23 80 9 49Z',e)+shape('M44 47Q52 40 64 51Q71 68 44 47Z','#6590ef')+shape('M30 16Q12 12 21 5Q27 3 30 16M34 16Q34 1 44 6Q49 12 34 16Z','#66e6e2')+eye(25,39)
 if(name==='crab'){
 for(const flip of [false,true])s+='<g transform="'+(flip?'translate(100 0) scale(-1 1)':'')+'">'+shape('M33 39L18 29C0 29 3 5 12 12L17 20Q22 4 26 18L24 28L37 34Z',a)+shape('M32 45Q8 41 10 57L23 51Q9 71 21 66L37 54Z',r)+'</g>'
 s+=shape('M20 49C15 16 85 16 80 49Q78 65 50 65Q22 65 20 49Z',r)+eye(38,38)+eye(62,38)+grin(45,48)
 }
 return '<svg class="picture" viewBox="0 0 100 80" style="stroke:#253b46;stroke-width:2.3;stroke-linejoin:round;stroke-linecap:round">'+s+'</svg>'
}
export function kids({w,select,whistle,keys,icons}){
 const ui=document.createElement('section');ui.id='kids';document.body.append(ui)
 const local={},voice=new Audio()
 let reef=[],pet=null
 let profile='',screen='',muted=false,chosen=0,book=[],draft={}
 const node=(tag,parent,cls)=>{let el=document.createElement(tag);el.className=cls;parent.append(el);return el}
 function say(word){voice.pause();if(!muted&&clips[word]){voice.src='data:audio/mpeg;base64,'+clips[word];voice.play().catch(()=>{})}}
 function btn(p,label,content,fn,cls=''){
  let el=node('button',p,cls);el.type='button';el.title=label;el.setAttribute('aria-label',label)
  el.innerHTML=content;el.onclick=fn;return el
 }
 function icon(n){return '<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'}
 function tile(p,name,graphic,fn){return btn(p,name,graphic+'<b>'+name+'</b>',fn,'tile')}
 function show(s,mode='Home'){
  if(island){island.line=-1;island.drive=undefined;island.flight=undefined}
  w.mazeView?.close();w.mazeView=null
  if(w.raceShed)w.raceShed.visible=true
  w.feedTank=null
  w.stage?.reset();screen=s;stepUI=()=>{};markers=[];peerButton=null;select(mode);ui.replaceChildren();ui.dataset.page=s
  for(let k of Object.keys(keys))keys[k]=false
  if(!['map','atlas','closet'].includes(s))btn(ui,'Home',icon('Back')+'Island',()=>showMap(),'home')
  const sound=btn(ui,'Sound',muted?'🔇':'🔊',()=>{muted=!muted;sound.textContent=muted?'🔇':'🔊';if(w.audible&&muted)w.audio();say(s==='map'?'home':s)},'sound')
 }
 function panel(title){
  let card=node('div',ui,'panel');node('h1',card,'').textContent=title;return card
 }
 let island,markers=[],peerButton,stepUI=()=>{},lastGarden='',lastPond='',activity='',lastWave=0
 const page=()=>screen
 function signal(name,remote){
  if(name==='whistle'){if(!muted&&remote&&w.audible)w.whistle();return}
  const bubble=node('div',ui,'bubble');bubble.textContent=name==='wave'?'👋':'💗'
  const until=performance.now()+1900
  const place=()=>{
   if(!bubble.isConnected||performance.now()>until){bubble.remove();return}
   project(bubble,remote?island.other:island.pos,2.4)
   requestAnimationFrame(place)
  }
  place()
 }
 const pause=document.createElement('div');pause.id='familyPause';pause.hidden=true;pause.textContent='🌙  Break time';document.body.append(pause)
 let bag={nuts:0,food:3,picked:[],caught:0},meter=null,wasSynced=false
 try{bag=JSON.parse(localStorage.getItem('basket1'))||bag}catch{}
 const solo=()=>!island.online||island.full
 function refreshBag(){
  if(meter?.isConnected)meter.textContent='🌰 '+bag.nuts+'    🥣 '+bag.food
  if(screen==='shop'){
   const trade=ui.querySelector('[aria-label="Trade"]')
   if(trade)trade.disabled=bag.nuts<2
   const stock=ui.querySelector('.stock')
   if(stock){
    const count=bag.crops?.reduce((a,b)=>a+b,0)||0
    stock.textContent='🧺 × '+count+'     🪙 × '+(bag.coins||0)
    ui.querySelector('[aria-label="Sell harvest"]').disabled=!count
    ui.querySelector('[aria-label="Buy feed"]').disabled=!bag.coins
    const gold=ui.querySelector('[aria-label="Gold paint"]')
    gold.disabled=!!bag.paint||!(bag.coins>=3)
    gold.textContent=bag.paint?'🚙 🟡 ✓':'3 🪙 → 🚙 🟡'
   }
  }
 }
 function spend(name,i=0){
  if(!solo()){island.action(name,i);return}
  if(name==='pick'&&!bag.picked.includes(i)){
   bag.nuts++;bag.picked.push(i);say(bag.nuts===1?'one':'two');trail.advance()
  }else if(name==='trade'&&bag.nuts>=2){
   bag.nuts-=2;bag.food+=6;bag.picked=[];say('trade')
  }else if(name==='catch')bag.caught++
  else if(name==='feed'&&bag.food>0)bag.food--
  try{localStorage.setItem('basket1',JSON.stringify(bag))}catch{}
  refreshBag()
 }
 function counter(){
  meter=btn(ui,'Food bag','',()=>{if(screen==='shop')hunt();else travel('shop')},'bag')
  refreshBag()
 }
 function travel(place){showMap();island.go(place)}
 function hunt(){showMap();say('acorn');trail.guide()}
 function shop(){
  show('shop');w.stage.shop();say(solo()?'shop':'market')
  const row=node('div',ui,'stall')
  if(!solo()){
   node('div',row,'stock')
   btn(row,'Visit farm','🚜 Farm',()=>travel('farm'))
   btn(row,'Sell harvest','🥕 → 2 🪙',()=>spend('sell'))
   btn(row,'Buy feed','🪙 → 🥣 × 4',()=>spend('buy',0))
   btn(row,'Gold paint','',()=>spend('buy',1))
   btn(row,'Visit garage','🚙 Garage',()=>travel('garage'))
   btn(row,'Go fishing','🎣',()=>travel('fishing'))
  }
  btn(row,'Find acorns','🔎 🌰',hunt)
  btn(row,'Trade','🌰🌰 → 🥣 × 6',()=>spend('trade'),'save')
  btn(row,'Go to ducks','🦆',()=>travel('pond'))
  btn(row,'Go to aquarium','🐠',()=>travel('aquarium'))
  counter()
 }
 function hasFood(){
  if(bag.food>0)return true
  say('empty')
  if(!ui.querySelector('.refill'))btn(ui,'Get food','🏪  Get food',()=>travel('shop'),'refill')
  return false
 }
 function receive(d){
  if(d.settings?.paused)pause.textContent='🌙  Break time'
  pause.hidden=!d.settings?.paused
  ui.inert=!pause.hidden
  if(island.paused)return
  if(d.stats?.bag){
   const old=bag;bag=d.stats.bag
   if(wasSynced&&bag.nuts>old.nuts&&screen==='map'){
    say(bag.nuts===1?'one':bag.nuts===2?'two':'yay');trail.advance()
   }
   if(wasSynced&&screen==='shop'&&(bag.coins>old.coins||bag.paint&&!old.paint))say('yay')
   if(wasSynced&&bag.food>old.food&&screen==='shop')say(bag.food-old.food===6?'trade':'yay')
   if(screen==='aquarium'&&bag.food<old.food)w.stage.feed?.(tankX)
   wasSynced=true;refreshBag()
  }
  const garden=d.rounds.garden+'-'+d.games.garden.join()
  if(garden!==lastGarden){blooms.clear();d.games.garden.forEach(grow);lastGarden=garden}
  const pond=d.rounds.pond+'-'+d.games.pond.join()
  if(pond!==lastPond){lastPond=pond;if(d.games.pond.length)w.feed(-7+d.games.pond.at(-1)*2,-5)}
  stepUI(d)
 }
 function closet(){
  walkPet(pet)
  show('closet')
  release(book)
  const card=panel('Make your explorer'),row=node('div',card,'row')
  for(let [i,n] of explorers.entries())btn(row,n[0].toUpperCase()+n.slice(1),art(n),()=>{profile=n;loadStyle();closet()},'animalChoice'+(profile===n?' picked':''))
  const colors=node('div',card,'row choices')
  swatches.forEach((col,i)=>{
   const b=btn(colors,'Color '+(i+1),'',()=>{island.style[1]=i;keep();closet()},'choice'+(i===island.style[1]?' picked':''))
   b.style.background=col
  })
  const hats=node('div',card,'row choices')
  ;['×','🧢','🎀','❄','👑','🎧','👓'].forEach((pic,i)=>btn(hats,['No hat','Cap','Bow','Beanie','Crown','Headphones','Glasses'][i],pic,()=>{island.style[2]=i;keep();closet()},'hat'+(i===island.style[2]?' picked':'')))
  btn(card,'Play','Play  ▶',()=>{keep();showMap();say('home')},'play')
 }
 function keep(){try{localStorage.lastExplorer=profile;localStorage.setItem('outfit1-'+profile,JSON.stringify(island.style))}catch{}}
 function loadStyle(){
  draft=local[profile+'draft']||{};book=local[profile]||[]
  pet=local[profile+'pet']||null;reef=local[profile+'reef']||[]
  const animal=explorers.indexOf(profile);island.style=[animal,[0,2,6,4,3][animal],animal===0?1:2]
  try{
   book=JSON.parse(localStorage.getItem('dd1-'+profile)||'null')||book
   pet=JSON.parse(localStorage.getItem('buddy1-'+profile)||'null')||pet
   const storedReef=localStorage.getItem('reef1-'+profile)
   reef=JSON.parse(storedReef||'null')||book.filter(a=>animals.includes(a.n))
   if(!storedReef&&reef.length)persist('reef1-',reef)
   const old=JSON.parse(localStorage.getItem('outfit1-'+profile))
   if(old?.length===3&&swatches[old[1]])island.style=old
  }catch{}
 }
 function profiles(){profile='duck';try{if(explorers.includes(localStorage.lastExplorer))profile=localStorage.lastExplorer}catch{}loadStyle();closet()}
 function project(el,v,lift){
  const p=v.clone();p.y+=lift;p.project(w.camera)
  el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'
  el.hidden=p.z>1||p.z< -1||Math.abs(p.x)>.94||Math.abs(p.y)>.88
 }
 function visit(s){
  if(s==='sky'||s==='picnic'){
   show(s)
   stepUI=teamGame({ui,s,island,say,art,btn,node,w})
   if(island.data)stepUI(island.data)
  }
  else if(s==='farm'){show(s);w.stage.farm(ui,btn,node,say,travel)}
  else if(s==='maze'){show(s);w.mazeView=mazeView(w,ui,btn,node,portraits,()=>muted)}
  else if(s==='hangar'){show(s);w.stage.hangar(ui,btn,node,keys,showMap)}
  else if(s==='garage'){show(s);w.stage.garage(ui,btn,node,say,keys,travel,showMap)}
  else if(s==='shop')shop()
  else if(s==='fishing'){
   show('fishing');w.stage.fish(reef,ui,btn,node,say,()=>spend('catch'))
  }
  else if(s==='aquarium')tank()
  else if(s==='adopt')adopt()
  else if(s==='match')match()
  else if(s==='draw')paint('draw')
  else if(s==='gallery')gallery()
  else if(s==='ocean')ocean()
  else outing(s)
 }
 function showMap(wide=false){
  show(wide?'atlas':'map');island.cancel()
  const p=btn(ui,'Customize',art(profile),closet,'profile')
  p.style.background=swatches[island.style[1]]
  btn(ui,wide?'Back':'Map',wide?'↩':'🗺️',()=>showMap(!wide),'atlas')
  for(const [name,[pic,label,x,z]] of Object.entries(stops)){
   let el=btn(ui,label,'<span>'+pic+'</span><b>'+label+'</b>',()=>{if(wide)showMap();island.go(name)},'pin')
   markers.push({el,v:new T.Vector3(x,w.height(x,z),z),name})
  }
  if(wide&&island.data?.stats){
   const scores=island.data.stats.scores
   const shelf=node('div',ui,'medals')
   for(const [game,key] of [['sky','sky'],['picnic','picnic'],['match','pairs'],['garden','garden'],['pond','pond'],['farm','harvests'],['garage','races']]){
    const token=node('span',shelf,'')
    token.textContent=stops[game][0]+' '+(scores[key]||0)
    token.title=stops[game][1]
   }
  }
  if(!wide){
   counter()
   btn(ui,'Camera','📷 '+(island.view+1),e=>{island.view=(island.view+1)%4;e.currentTarget.textContent='📷 '+(island.view+1)},'viewChoice')
   const social=node('div',ui,'social')
   btn(social,'Wave','👋',()=>island.emote('wave'))
   btn(social,'Heart','💗',()=>island.emote('heart'))
   const pad=node('div',ui,'padwalk')
   for(let [k,n,ic] of [['w','Up','Up'],['a','Left','Back'],['s','Down','Down'],['d','Right','Go']]){
    let button=btn(pad,n,icon(ic),()=>{},'dir-'+k)
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys[k]=true}
    button.onlostpointercapture=()=>keys[k]=false
   }
  }
  if(island.online)peerButton=btn(ui,'Find friend','…',()=>{if(island.peer){if(wide)showMap();island.go('friend')}},'friend')
 }
 function hud(){
  if(island.waiting){pause.hidden=false;pause.textContent='🌙  Waiting for the island';ui.inert=true}
  w.hudStage?.()
  if(screen!=='map'&&screen!=='atlas')return
  const wide=screen==='atlas'
  for(let {v,el,name} of markers){
   if(wide){
    const coords={maze:[73,54],hangar:[88,32],garage:[12,55],adopt:[23,34],match:[28,54],sky:[29,76],shop:[41,67],fishing:[43,84],train:[51,54],ocean:[56,84],garden:[62,67],aquarium:[74,80],draw:[52,33],gallery:[63,43],pond:[39,36],farm:[84,54],picnic:[76,29]}
    const [x,y]=coords[name]
    el.hidden=false;el.style.left=x+'%';el.style.top=y+'%';continue
   }
   project(el,v,wide?1.2:v.distanceTo(island.pos)<2?2.9:1.7)
   if(!wide&&v.distanceTo(island.pos)>10)el.hidden=true
  }
  if(peerButton){
   const peer=island.peer
   const label=peer?portraits[peer.style[0]]+'  '+(stops[peer.place]?'→ '+stops[peer.place][0]:'2 / 2'):island.full?'Full':island.connected?'1 / 2':'…'
   peerButton.classList.toggle('invite',peer?.place==='sky'||peer?.place==='picnic')
   if(peerButton.textContent!==label)peerButton.textContent=label
  }
 }
 function shared(s,row){
  const pond=s==='pond',buttons=[]
  let again,old=''
  for(let j=0;j<3;j++)buttons.push(tile(row,(pond?'Bread ':'Seed ')+(j+1),pond?'🍞':'🌱',()=>{if(!pond||hasFood())island.action(s,j)}))
  stepUI=d=>{
   const hits=d.games[s],signature=hits.join()
   if(old===signature)return
   old=signature
   buttons.forEach((b,i)=>{
    b.disabled=hits.includes(i)
    b.innerHTML=(b.disabled?(pond?art('duck'):'🌻'):(pond?'🍞':'🌱'))+'<b>'+(b.disabled?hits.indexOf(i)+1:i+1)+'</b>'
   })
   if(hits.length)say(['one','two','three'][hits.length-1])
   if(hits.length===3&&!again)again=tile(row,'Again','↻',()=>island.action(s,-1))
   if(hits.length!==3&&again){again.remove();again=null}
  }
  if(island.data)stepUI(island.data)
 }
 function together(box,row){
  const cards=[];let again,last=''
  for(let i=0;i<6;i++)cards.push(btn(row,'Card '+(i+1),'?',()=>island.action('match',i),'tile'))
  stepUI=d=>{
   const hits=d.games.match
   w.stage.game('match',{deck:d.deck,hits})
   const signature=hits.join()+':'+d.miss
   if(signature===last)return
   last=signature
   cards.forEach((b,i)=>{
    const j=hits.indexOf(i)
    b.innerHTML=j<0?'?':art(animals[d.deck[i]])
    b.disabled=j>=0||d.miss
    b.classList.toggle('won',j>=0&&j<hits.length-(d.miss?2:hits.length%2))
   })
   if(hits.length===6&&!d.miss&&!again){say('yay');again=btn(box,'Again','↻ Again',()=>island.action('match',-1),'save')}
   if(hits.length<6&&again){again.remove();again=null}
  }
  if(island.data)stepUI(island.data)
 }
 const blooms=new T.Group();w.scene.add(blooms)
 const orb=new T.SphereGeometry(1,14,10)
 function grow(j){
  const plant=new T.Group(),x=12+j*1.9,z=18
  function part(c,x,y,z,a,b,d){
   const o=new T.Mesh(orb,new T.MeshStandardMaterial({color:c}))
   o.position.set(x,y,z);o.scale.set(a,b,d);plant.add(o);return o
  }
  part(0x458342,0,.73,0,.062,.8,.062)
  for(let v of [-1,1])part(0x6dc84e,.28*v,.6+.14*v,0,.39,.14,.16).rotation.z=.5*v
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   part([0xff6579,0xffac18,0xa588ff][j],.37*Math.cos(a),1.55+.29*Math.sin(a),-.27*Math.sin(a),.26,.22,.21)
  }
  part(0xffde53,0,1.68,.13,.29,.25,.26)
  plant.position.set(x,w.height(x,z),z);plant.scale.setScalar(.01);blooms.add(plant)
 }
 w.update.push((t,dt)=>blooms.children.forEach((b,i)=>{
  b.scale.setScalar(Math.min(1,b.scale.x+dt*1.7));b.rotation.z=.09*Math.sin(2*t+i)
 }))
 w.place=s=>{if(screen!=='map')return false;if(s==='draw')paint('draw');else if(s==='ocean')ocean();else outing(s);return true}
 function outing(s){
  show(s,{garden:'Meadow',pond:'Pond',train:'Follow',walk:'Walk'}[s]);say(s)
  const row=node('div',ui,'dock')
  if(s==='walk'){
   for(const [k,label,dir] of [['a','Left','Back'],['w','Go','Up'],['s','Back','Down'],['d','Right','Go']]){
    let button=btn(row,label,icon(dir),()=>{})
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys[k]=true}
    button.onlostpointercapture=()=>keys[k]=false
   }
   return
  }
  if(s==='train'){
   tile(row,'Ride','🚂',()=>select('Ride'));tile(row,'Whistle','🎺',()=>{if(!muted)whistle();island.action('whistle')})
   tile(row,'Watch','👀',()=>select('Follow'));return
  }
  if(s==='pond')counter()
  if(island.online&&!island.full){
   shared(s,row);w.stage.plots(ui,s==='pond');return
  }
  const pond=s==='pond';if(!pond)blooms.clear()
  let total=0
  for(let j=0;j<3;j++){
   const b=tile(row,pond?'Bread '+(j+1):'Seed '+(j+1),pond?'🍞':'🌱',()=>{
    if(b.disabled)return
    if(pond){if(!hasFood())return;spend('feed');w.feed(-7+2*j,-5)}
    else{
     grow(j);for(let a=0;a<40;a++)if(w.plant(12+j*1.9+Math.sin(a)*.6,18+Math.floor(a/6)*.18,'flower'))break
    }
    b.disabled=true;b.innerHTML=(pond?art('duck'):'🌻')+'<b>'+(++total)+'</b>'
    say(['one','two','three'][total-1])
    if(total===3)tile(row,'Again','↻',()=>outing(s))
   })
  }
  w.stage.plots(ui,pond)
 }
 function persist(key,value){
  try{localStorage.setItem(key+profile,JSON.stringify(value))}
  catch{const note=node('div',document.body,'saveWarning');note.textContent='Storage full. This change is only saved until you close the tab.';setTimeout(()=>note.remove(),6000)}
 }
 let tankX=0
 function tank(i=0){
  show('aquarium')
  if(!i)say(reef.length?'aquarium':'ocean')
  const pages=Math.max(1,Math.ceil(reef.length/8)),row=node('div',ui,'dock')
  w.stage.tank(reef.slice(i*8,i*8+8))
  counter()
  let lastFeed=-2000
  w.feedTank=x=>{
   if(!reef.length||performance.now()-lastFeed<1100||!hasFood())return
   lastFeed=performance.now();tankX=x;spend('feed')
   if(solo())w.stage.feed(x)
  }
  node('div',ui,'title3d').textContent=reef.length?'My aquarium  ·  '+reef.length:'Color your first sea friend!'
  if(pages>1)btn(row,'Previous reef','◀',()=>tank((i+pages-1)%pages))
  btn(row,'Color a friend','🎨  Color',ocean)
  if(reef.length)btn(row,'Feed','🫧  Feed',()=>w.feedTank(innerWidth/2),'save')
  if(pages>1)btn(row,'Next reef','▶',()=>tank((i+1)%pages))
 }
 function adopt(){
  show('adopt');say('adopt')
  let recipe=pet?.slice()||[0,0,0,0]
  const card=panel('Adopt a buddy'),rows=[]
  function preview(){
   w.stage.adopt(recipe)
   rows.forEach((r,i)=>Array.from(r.children).forEach((b,j)=>b.classList.toggle('picked',recipe[i]===j)))
  }
  function options(labels,icons,colors){
   const i=rows.length,row=node('div',card,'row petrow');rows.push(row)
   labels.forEach((label,j)=>{
    const b=btn(row,label,icons?.[j]||'',()=>{recipe[i]=j;preview()})
    if(colors)b.style.background=colors[j]
   })
  }
  options(['Puppy','Kitten','Rabbit'],['🐶','🐱','🐰'])
  options(fur.map((_,i)=>'Fur '+(i+1)),null,fur)
  options(collars.map((_,i)=>'Collar '+(i+1)),null,collars)
  options(['Plain','Eye patch','Spots'],['○','◐','⁙'])
  const actions=node('div',card,'row')
  btn(actions,'Surprise me','🎲',()=>{recipe=rows.map(r=>Math.floor(Math.random()*r.children.length));preview()})
  btn(actions,'Adopt','♥ Adopt',()=>{
   pet=recipe.slice();local[profile+'pet']=pet;persist('buddy1-',pet);walkPet(pet);showMap();say('adopted')
  },'save')
  preview()
 }
 function ocean(){
  show('ocean','Dive');say('ocean')
  btn(node('div',ui,'dock'),'My aquarium','🐠 Aquarium',()=>tank())
  let row=ui
  for(let [i,n] of animals.entries())tile(row,['Fish','Turtle','Crab','Whale'][i],art(n),()=>paint(n))
 }
 function paint(n,copy){
  show('paint',n==='draw'?'Home':'Dive');say(n==='draw'?'drawtips':n);chosen=0
  const box=panel(''),sheet=node('div',box,'sheet'),row=node('div',box,'row colors')
  let values=copy?.slice()||draft[n]||Array(16).fill('#fffdf6')
  draft[n]=values;local[profile+'draft']=draft
  let canvas,ctx
  if(n==='draw'){
   canvas=node('canvas',sheet,'pad');canvas.width=720;canvas.height=432;ctx=canvas.getContext('2d')
   ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,720,432)
   if(typeof values==='string'){let im=new Image();im.onload=()=>ctx.drawImage(im,0,0);im.src=values}
   workshop({box,sheet,canvas,ctx,node,btn,color:()=>paints[chosen],store:v=>draft[n]=v})
  }else{
   box.classList.add('studio');w.stage.preview(n,values)
   sheet.innerHTML=art(n,values)
   sheet.onclick=e=>{let p=e.target;if(p.hasAttribute('data-i')){values[p.dataset.i]=paints[chosen];p.setAttribute('fill',paints[chosen]);w.stage.preview(n,values)}}
  }
  paints.forEach((c,i)=>{const b=btn(row,['Red','Yellow','Green','Teal','Blue','Purple','Pink','Ink','White'][i],'',()=>{chosen=i;for(let el of row.children)el.classList.toggle('active',el===b)},'swatch');b.style.background=c;if(!i)b.classList.add('active')})
  const tools=node('div',box,'row actions')
  btn(tools,'New','＋ New',()=>{delete draft[n];paint(n)})
  if(n!=='draw')btn(tools,'Hear name','🔊',()=>say(n))
  btn(tools,'Save','✓ Save',()=>{
   book=[{n,v:canvas?canvas.toDataURL():values.slice()},...book].slice(0,20);local[profile]=book
   if(n!=='draw'){
    reef=[book[0],...reef];local[profile+'reef']=reef;persist('reef1-',reef)
   }
   persist('dd1-',book)
   release(book);gallery();say('saved')
  },'save')
 }
 function gallery(){
  show('gallery');say('gallery')
  const box=panel('My gallery'),rail=node('div',box,'row rail')
  const galleryActions=node('div',box,'row')
  if(book.some(a=>a.n==='draw'))btn(galleryActions,'Hide all drawings','Hide all',()=>{
   book.forEach(a=>a.fly=false);persist('dd1-',book);release(book);gallery()
  })
  if(reef.length)btn(galleryActions,'My aquarium','🐠 Aquarium',()=>tank())
  if(book.length)btn(galleryActions,'Explore with pets','▶ Explore',()=>showMap(),'save')
  if(!book.length){tile(rail,'Draw','🎨',()=>paint('draw'));tile(rail,'Ocean',art('whale'),ocean)}
  for(let [j,{n,v}] of book.entries()){
   const item=node('div',rail,'artItem')
   const el=btn(item,'Picture '+(j+1),'',()=>paint(n,v),'tile')
   if(n==='draw'){
    node('img',el,'').src=v
    const fly=btn(item,'Fly drawing '+(j+1),'',()=>{
     const entry=book[j]
     if(!entry.fly&&book.filter(a=>a.fly).length>=3){
      const oldest=book.slice().reverse().find(a=>a.fly);oldest.fly=false
     }
     entry.fly=!entry.fly;persist('dd1-',book);release(book)
     rail.querySelectorAll('.fly').forEach(b=>{
      const on=!!book[Number(b.dataset.entry)].fly
      b.textContent=on?'✓ Flying':'＋ Fly';b.setAttribute('aria-pressed',on)
     })
    },'fly')
    fly.dataset.entry=j;fly.textContent=book[j].fly?'✓ Flying':'＋ Fly'
    fly.setAttribute('aria-pressed',!!book[j].fly)
   }else if(animals.includes(n))el.innerHTML=art(n,v)
  }
 }
 function match(){
  show('match');say('match')
  const box=ui,row=ui;node('div',ui,'title3d').textContent='Find a pair'
  if(island.online&&!island.full)return together(box,row)
  let deck=animals.slice(0,3);deck=deck.concat(deck)
  for(let i=5;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  let first=null,lock=false,count=0
  const board={deck:deck.map(n=>animals.indexOf(n)),hits:[]};w.stage.game('match',board)
  for(let [i,n] of deck.entries()){
   let b=btn(row,'Card '+(i+1),'?',()=>{
    if(lock||b===first?.b)return
    board.hits.push(i);b.innerHTML=art(n);say(n)
    if(!first){first={n,b};return}
    if(n===first.n){for(let m of [b,first.b]){m.disabled=true;m.classList.add('won')}first=null
     if(++count===3){say('yay');btn(box,'Again','↻ Again',match,'save')}
    }else{lock=true;setTimeout(()=>{board.hits.splice(-2);b.textContent=first.b.textContent='?';first=null;lock=false},1300)}
   },'tile')
  }
 }
 window.addEventListener('keydown',e=>{
  e.stopImmediatePropagation()
  if(island.paused)return
  const k=e.key.toLowerCase()
  if(screen==='maze'&&k!=='escape'){if(!e.repeat)w.mazeView.key(k);e.preventDefault();return}
  if(k==='escape'){showMap();return}
  if(screen==='sky'&&k.startsWith('arrow')){
   const button=ui.querySelector('[aria-label="'+e.key.slice(5)+'"]')
   if(button&&!e.repeat)button.click()
   e.preventDefault()
  }
  if(['map','garage','hangar'].includes(screen)&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=true;e.preventDefault()}
 },true)
 island=w.island=adventure(w,keys,page,visit,showMap,signal,receive)
 const trail=outdoors(w,page,()=>bag,i=>spend('pick',i))
 landmarks(w)
 if(island.online){countryside(w);mazeGate(w)}
 const walkPet=petWalk(w,page)
 const release=companions(w,page);activities(w,page)
 w.hud=hud
 w.auto=false;w.cycle=false;w.hour=10;profiles()
 return page
}
