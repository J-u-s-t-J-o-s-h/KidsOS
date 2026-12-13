const outlines={
 House:['🏡','M160 205L352 49L552 205Z M196 205V382H520V205 M310 382V267H403V382 M226 243H283V305H226Z M433 243H490V305H433Z M66 382H650 M600 382V256 M601 259C480 259 544 103 600 142C647 89 725 260 601 259Z'],
 Rocket:['🚀','M274 287Q222 143 360 29Q498 143 446 287Z M273 208Q193 255 197 348L277 287 M447 208Q527 255 523 348L443 287 M307 287Q296 350 360 409Q424 350 413 287 M316 159A44 44 0 1 0 404 159A44 44 0 1 0 316 159 M326 243H394 M103 95H173 M138 60V130 M557 130H633 M595 92V168'],
 Butterfly:['🦋','M340 222C148 -102 12 202 224 239C49 292 246 498 340 260 M380 222C572 -102 708 202 496 239C671 292 474 498 380 260 M360 132C387 132 396 341 360 348C324 341 333 132 360 132Z M360 130Q345 76 302 65 M360 130Q375 76 418 65 M180 160A34 34 0 1 0 248 160A34 34 0 1 0 180 160 M472 160A34 34 0 1 0 540 160A34 34 0 1 0 472 160'],
 Sailboat:['⛵','M122 275H596L522 371H201Z M356 275V40L158 240H356 M377 96L540 239H377Z M30 382Q88 343 145 382T260 382T375 382T490 382T605 382T720 382 M522 90A40 40 0 1 0 602 90A40 40 0 1 0 522 90'],
 Cat:['🐱','M202 195L170 56L302 111Q360 92 418 111L550 56L518 195C612 438 108 438 202 195Z M284 202Q300 172 316 202 M404 202Q420 172 436 202 M336 230H384L360 255Z M360 255Q328 296 301 256 M360 255Q392 296 419 256 M235 245L100 222 M235 267L111 293 M485 245L620 222 M485 267L609 293'],
 Flower:['🌼','M360 188C220 89 125 243 301 237C217 371 456 349 405 236C564 269 558 92 402 161C468 4 239 7 338 162Z M326 198A41 41 0 1 0 408 198A41 41 0 1 0 326 198 M360 326V413 M360 400Q351 314 204 326Q261 409 360 400 M360 400Q369 314 516 326Q459 409 360 400']
}
export function workshop({box,sheet,canvas,ctx,node,btn,color,store}){
 box.classList.add('workshop')
 const side=node('div',box,'brushes'),top=node('div',box,'stencils')
 const history=[],redo=[]
 let tip='Pen',width=13,start,prev,base,pointer
 const snap=()=>ctx.getImageData(0,0,720,432)
 const save=()=>store(canvas.toDataURL())
 function remember(){
  history.push(snap());if(history.length>16)history.shift();redo.length=0
 }
 function restore(from,to){
  if(!from.length)return
  to.push(snap());ctx.putImageData(from.pop(),0,0);save()
 }
 const choose=(b,group)=>{for(const k of group.children)k.classList.toggle('picked',k===b)}
 for(const [name,pic] of Object.entries({Pen:'✏️',Chalk:'🖍️',Spray:'💨',Rainbow:'🌈',Eraser:'🧽',Fill:'🪣',Circle:'●',Square:'■',Triangle:'▲',Star:'★',Heart:'♥',Line:'╱'})){
  const b=btn(side,name,pic,()=>{tip=name;choose(b,side)})
  if(name==='Pen')choose(b,side)
 }
 const sizes=node('div',box,'sizes')
 for(const d of [6,13,33]){
  const b=btn(sizes,'Size '+d,'<i style="width:'+Math.sqrt(d)*.75+'vmin;height:'+Math.sqrt(d)*.75+'vmin"></i>',()=>{width=d;choose(b,sizes)})
  if(d===13)choose(b,sizes)
 }
 for(const [name,[icon,path]] of Object.entries(outlines)){
  btn(top,name+' template',icon,()=>{
   remember();ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,720,432)
   ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#293e50';ctx.lineWidth=7;ctx.stroke(new Path2D(path));save()
  })
 }
 btn(top,'Undo','↶',()=>restore(history,redo))
 btn(top,'Redo','↷',()=>restore(redo,history))
 function fill(x,y){
  const im=snap(),pixels=new Uint32Array(im.data.buffer),k=Math.floor(y)*720+Math.floor(x)
  const old=pixels[k],c=color(),to=(255<<24|parseInt(c.slice(5),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0
  if(old===to)return
  const stack=[k];pixels[k]=to
  function add(j){if(pixels[j]===old){pixels[j]=to;stack.push(j)}}
  while(stack.length){
   const i=stack.pop()
   if(i%720)add(i-1)
   if(i%720<719)add(i+1)
   add(i-720);add(i+720)
  }
  ctx.putImageData(im,0,0)
 }
 function point(e){
  const r=canvas.getBoundingClientRect()
  return [Math.min(719,Math.max(0,(e.clientX-r.left)*720/r.width)),Math.min(431,Math.max(0,(e.clientY-r.top)*432/r.height))]
 }
 const rand=()=>Math.random()-.5
 function render(e){
  if(e.pointerId!==pointer||tip==='Fill')return
  const [x,y]=point(e),[u,v]=prev,[a,b]=start,r=Math.max(width*1.7,Math.hypot(x-a,y-b))
  ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=width
  ctx.fillStyle=ctx.strokeStyle=tip==='Eraser'?'#fffdf6':color()
  const stroke=(n=0)=>{ctx.beginPath();ctx.moveTo(u,v+n);ctx.lineTo(x+.01,y+n);ctx.stroke()}
  if(tip==='Rainbow'){
   ctx.lineWidth=width*.45
   ;['#ec4474','#ffaf2c','#9ec53a','#228fde','#965dcf'].forEach((c,i)=>{ctx.strokeStyle=c;stroke((i-2)*width*.4)})
  }else if(tip==='Chalk'||tip==='Spray'){
   const spray=tip==='Spray',spread=width*(spray?4:1.4)
   ctx.globalAlpha=spray?.53:.35
   for(let i=0;i<Math.max(26,Math.hypot(x-u,y-v)*6);i++){
    const f=Math.random()
    ctx.fillRect(u+(x-u)*f+rand()*spread,v+(y-v)*f+rand()*spread,2,2)
   }
  }else if(tip==='Pen'||tip==='Eraser')stroke()
  else{
   ctx.putImageData(base,0,0);ctx.beginPath()
   if(tip==='Line'){ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
   else{
    if(tip==='Circle')ctx.arc(a,b,r,0,Math.PI*2)
    if(tip==='Square')ctx.rect(a-r*.8,b-r*.8,r*1.6,r*1.6)
    if(tip==='Star'||tip==='Triangle'){
     const count=tip==='Star'?10:3
     for(let i=0;i<count;i++){
      const theta=i*Math.PI*2/count,k=count===10&&i%2?r*.46:r
      ctx.lineTo(a+Math.sin(theta)*k,b-Math.cos(theta)*k)
     }
    }
    if(tip==='Heart'){
     ctx.moveTo(a,b+r);ctx.bezierCurveTo(a-2*r,b-r*.3,a-r*.6,b-r*1.5,a,b-r*.45)
     ctx.bezierCurveTo(a+r*.6,b-r*1.5,a+2*r,b-r*.3,a,b+r)
    }
    ctx.fill()
   }
  }
  ctx.restore();prev=[x,y]
 }
 canvas.onpointerdown=e=>{
  if(pointer!=null)return
  remember();base=history.at(-1);pointer=e.pointerId;canvas.setPointerCapture(pointer)
  start=prev=point(e)
  if(tip==='Fill')fill(...start);else render(e)
 }
 canvas.onpointermove=render
 canvas.onlostpointercapture=e=>{if(e.pointerId===pointer){pointer=null;save()}}
}
