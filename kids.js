import * as T from 'three'
import clips from './clips.json'
import './kids.css'
const animals=['fish','turtle','crab','whale']
const paints=['#ff714e','#ffbd27','#65c94d','#15bca9','#3c99ed','#995eda','#ff84af','#443748','#fffdf6']
function art(name,colors){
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
  screen=s;select(mode);ui.replaceChildren();ui.dataset.page=s
  for(let k of Object.keys(keys))keys[k]=false
  if(s!=='profiles')btn(ui,'Home',icon('Home')+'Home',()=>showMap(),'home')
  const sound=btn(ui,'Sound',muted?'🔇':'🔊',()=>{muted=!muted;sound.textContent=muted?'🔇':'🔊';if(w.audible&&muted)w.audio();say(s==='map'?'home':s)},'sound')
 }
 function panel(title){
  let card=node('div',ui,'panel');node('h1',card,'').textContent=title;return card
 }
 function profiles(){
  show('profiles');const box=panel('DabbleDuck')
  node('p',box,'').textContent='Pick your explorer'
  const row=node('div',box,'row')
  for(let n of ['duck','fox'])tile(row,n==='duck'?'Duck':'Fox',art(n),()=>{
   profile=n;draft=local[n+'draft']||{};book=local[n]||[]
   try{book=JSON.parse(localStorage.getItem('dd1-'+n)||'null')||book}catch{}
   showMap();say('home')
  })
 }
 function showMap(){
  show('map');btn(ui,'Switch explorer',art(profile),profiles,'profile')
  const dock=node('div',ui,'dock')
  for(const [label,pic,go] of [
   ['Ocean',art('fish'),ocean],['Garden','🌻',()=>outing('garden')],['Ducks',art('duck'),()=>outing('pond')],
   ['Train','🚂',()=>outing('train')],['Match','🧩',match],['Draw','🎨',()=>paint('draw')],['Gallery','🖼️',gallery]
  ])tile(dock,label,pic,go)
  btn(ui,'Explore',icon('Walk')+'Explore',()=>outing('walk'),'explore')
  btn(ui,'Sun or moon',icon(w.hour>18?'Night':'Time'),()=>{w.goal=w.hour>18?10:22;w.cycle=false;w.send?.('hour',w.goal)},'sun')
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
   tile(row,'Ride','🚂',()=>select('Ride'));tile(row,'Whistle','🎺',()=>{if(!muted)whistle()})
   tile(row,'Watch','👀',()=>select('Follow'));return
  }
  const pond=s==='pond';if(!pond)blooms.clear()
  let total=0
  for(let j=0;j<3;j++){
   const b=tile(row,pond?'Bread '+(j+1):'Seed '+(j+1),pond?'🍞':'🌱',()=>{
    if(b.disabled)return
    if(pond)w.feed(-7+2*j,-5)
    else{
     grow(j);for(let a=0;a<40;a++)if(w.plant(12+j*1.9+Math.sin(a)*.6,18+Math.floor(a/6)*.18,'flower'))break
    }
    b.disabled=true;b.innerHTML=(pond?art('duck'):'🌻')+'<b>'+(++total)+'</b>'
    say(['one','two','three'][total-1])
    if(total===3)tile(row,'Again','↻',()=>outing(s))
   })
  }
 }
 function ocean(){
  show('ocean','Dive');say('ocean')
  let row=node('div',panel('Ocean Explorer'),'row')
  for(let [i,n] of animals.entries())tile(row,['Fish','Turtle','Crab','Whale'][i],art(n),()=>paint(n))
 }
 function paint(n,copy){
  show('paint',n==='draw'?'Home':'Dive');say(n);chosen=0
  const box=panel(''),sheet=node('div',box,'sheet'),row=node('div',box,'row colors')
  let values=copy?.slice()||draft[n]||Array(16).fill('#fffdf6')
  draft[n]=values;local[profile+'draft']=draft
  let canvas,ctx
  if(n==='draw'){
   canvas=node('canvas',sheet,'pad');canvas.width=720;canvas.height=432;ctx=canvas.getContext('2d')
   ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,720,432)
   if(typeof values==='string'){let im=new Image();im.onload=()=>ctx.drawImage(im,0,0);im.src=values}
   const dot=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.x)*720/r.width,(e.clientY-r.y)*432/r.height]}
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ctx.strokeStyle=paints[chosen];ctx.lineWidth=chosen===8?32:13;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...dot(e));canvas.onpointermove(e)}
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){ctx.lineTo(...dot(e));ctx.stroke()}}
   canvas.onlostpointercapture=()=>draft[n]=canvas.toDataURL()
  }else{
   sheet.innerHTML=art(n,values)
   sheet.onclick=e=>{let p=e.target;if(p.hasAttribute('data-i')){values[p.dataset.i]=paints[chosen];p.setAttribute('fill',paints[chosen])}}
  }
  paints.forEach((c,i)=>{const b=btn(row,['Red','Yellow','Green','Teal','Blue','Purple','Pink','Ink','White'][i],'',()=>{chosen=i;for(let el of row.children)el.classList.toggle('active',el===b)},'swatch');b.style.background=c;if(!i)b.classList.add('active')})
  const tools=node('div',box,'row actions')
  btn(tools,'New','＋ New',()=>{delete draft[n];paint(n)})
  if(n!=='draw')btn(tools,'Hear name','🔊',()=>say(n))
  btn(tools,'Save','✓ Save',()=>{
   book=[{n,v:canvas?canvas.toDataURL():values.slice()},...book].slice(0,20);local[profile]=book
   try{localStorage.setItem('dd1-'+profile,JSON.stringify(book))}catch{}
   gallery();say('saved')
  },'save')
 }
 function gallery(){
  show('gallery');say('gallery')
  const box=panel('My gallery'),rail=node('div',box,'row rail')
  if(!book.length){tile(rail,'Draw','🎨',()=>paint('draw'));tile(rail,'Ocean',art('whale'),ocean)}
  for(let [j,{n,v}] of book.entries()){
   const el=btn(rail,'Picture '+(j+1),'',()=>paint(n,v),'tile')
   if(n==='draw'){node('img',el,'').src=v}else if(animals.includes(n))el.innerHTML=art(n,v)
  }
 }
 function match(){
  show('match');say('match')
  const box=panel('Find a pair'),row=node('div',box,'pairs')
  let deck=animals.slice(0,3);deck=deck.concat(deck)
  for(let i=5;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  let first=null,lock=false,count=0
  for(let [i,n] of deck.entries()){
   let b=btn(row,'Card '+(i+1),'?',()=>{
    if(lock||b===first?.b)return
    b.innerHTML=art(n);say(n)
    if(!first){first={n,b};return}
    if(n===first.n){for(let m of [b,first.b]){m.disabled=true;m.classList.add('won')}first=null
     if(++count===3){say('yay');btn(box,'Again','↻ Again',match,'save')}
    }else{lock=true;setTimeout(()=>{b.textContent=first.b.textContent='?';first=null;lock=false},1300)}
   },'tile')
  }
 }
 window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopImmediatePropagation();profile?showMap():profiles()}else if(screen!=='walk'||!['w','a','s','d'].includes(e.key.toLowerCase()))e.stopImmediatePropagation()},true)
 w.auto=false;w.cycle=false;w.hour=10;profiles()
 return ()=>screen
}

