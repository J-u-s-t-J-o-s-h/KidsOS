import * as T from 'three'
export const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const orb=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry()
export function mesh(parent,geo,color,x,y,z,a=1,b=1,c=1){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.61}))
 m.position.set(x,y,z);m.scale.set(a,b,c);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
export const ball=(p,...args)=>mesh(p,orb,...args)
export const box=(p,...args)=>mesh(p,cube,...args)
export function clear(g){
 g.traverse(m=>{
  m.material?.dispose()
  if(m.geometry&&m.geometry!==orb&&m.geometry!==cube)m.geometry.dispose()
  if(m.isInstancedMesh)m.dispose()
 });g.clear()
}
function eyes(g,x,y,z,r=.091){
 for(const side of [-1,1]){
  ball(g,0x282031,side*x,y,z,r,r*1.17,r)
  ball(g,0xffffff,side*x-r*.3,y+r*.36,z+r*.86,r*.3,r*.3,r*.3)
 }
}
export function animal(parent,name,palette=[]){
 const g=group(parent),limbs=[]
 const col=(i,fallback)=>palette[i]??fallback
 const yellow=0xffca32,red=0xff664d,green=0x5bce91,cream=0xfff3cb
 const fin=(p,c,x,y,z,a,b,d,axis='x')=>{
  const f=ball(p,c,x,y,z,a,b,d);limbs.push([f,axis]);return f
 }
 if(name==='turtle'){
  ball(g,col(3,0x26a683),0,0,-.15,.66,.48,.73)
  ball(g,col(0,cream),0,-.18,-.11,.61,.34,.68)
  for(let j=-1;j<=1;j++)ball(g,col(4,0xb9e656),j*.31,.45-Math.abs(j)*.09,-.13,.16,.08,.28)
  ball(g,col(2,green),0,.02,.62,.42,.37,.44);eyes(g,.21,.06,.98,.086)
  for(const side of [-1,1]){
   fin(g,col(1,green),side*.55,-.15,-.67,.26,.094,.33)
   fin(g,col(5,green),side*.71,-.06,.2,.41,.105,.25,'z')
  }
 }else if(name==='crab'){
  ball(g,col(4,red),0,0,0,.73,.47,.52);eyes(g,.24,.14,.46)
  for(const side of [-1,1]){
   const i=side>0?2:0
   for(let j=0;j<3;j++)fin(g,col(i+1,red),side*.62,-.24,j*.3-.3,.36,.085,.094,'z')
   fin(g,col(i,0xff9342),side*.83,.15,0,.27,.28,.24,'z')
   for(const v of [-1,1])ball(g,col(i,0xff9342),side*.83+v*.132,.37,0,.11,.17,.12)
  }
 }else if(name==='duck'){
  ball(g,yellow,0,-.19,-.13,.55,.43,.7)
  ball(g,yellow,0,.27,.22,.5,.48,.48)
  ball(g,0xff8829,0,.18,.69,.22,.084,.17);eyes(g,.2,.36,.64)
  for(const side of [-1,1])fin(g,0xffae20,side*.49,-.15,-.07,.2,.25,.4,'z')
 }else{
  const whale=name==='whale',color=col(whale?1:2,whale?0x4ab8ed:0xff9043)
  ball(g,color,0,0,.04,.61,.58,.92)
  if(whale){
   ball(g,col(2,cream),0,-.29,.15,.54,.31,.76)
   for(let i=-1;i<=1;i++)ball(g,col(4,0x62deff),i*.16,.76,0,.057,.16,.064).rotation.z=-i*.67
  }else{
   fin(g,col(1,red),0,.49,-.16,.085,.25,.31,'y')
   for(let i=0;i<2;i++)ball(g,col(3+i,cream),0,0,.22-i*.53,.61-i*.04,.591-i*.04,.108)
  }
  eyes(g,.32,.1,.817)
  for(const side of [-1,1]){
   fin(g,col(whale?3:5,whale?0x5081de:red),side*.61,-.08,-.03,.29,.1,.29,'z')
   fin(g,col(0,whale?0x4ab8ed:0xff8845),whale?side*.23:0,whale?0:side*.22,-.92,whale?.32:.1,whale?.084:.28,.32,'y')
  }
 }
 g.userData.swim=t=>limbs.forEach(([f,k],i)=>f.rotation[k]=.42*Math.sin(t*5+i*2.8))
 return g
}
// Convert the actual strokes to a tiny freestanding voxel sculpture.
function sketch(parent,url){
 const g=group(parent),im=new Image()
 im.onload=()=>{
  if(!g.parent)return
  const c=document.createElement('canvas');c.width=100;c.height=60
  const ctx=c.getContext('2d');ctx.drawImage(im,0,0,100,60)
  const rgba=ctx.getImageData(0,0,100,60).data,blocks=[]
  let x0=100,x1=0,y0=60,y1=0
  for(let i=0;i<6000;i++){
   const j=i*4,x=i%100,y=Math.floor(i/100)
   if(rgba[j]>237&&rgba[j+1]>237&&rgba[j+2]>230)continue
   blocks.push([x,y,rgba[j]*65536+rgba[j+1]*256+rgba[j+2]])
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  const m=new T.InstancedMesh(cube,new T.MeshStandardMaterial(),blocks.length)
  const scale=1.82/Math.max(12,x1-x0,y1-y0)
  blocks.forEach(([x,y,rgb],i)=>{
   m.setMatrixAt(i,new T.Matrix4().makeScale(scale*1.04,scale*1.04,.18).setPosition((x-(x0+x1)/2)*scale,((y0+y1)/2-y)*scale,0))
   m.setColorAt(i,new T.Color(rgb))
  })
  g.add(m);eyes(g,.15,0,.17,.092)
  for(const side of [-1,1])ball(g,0xffbd38,side*.22,-Math.max(.3,(y1-y0)*scale/2+.04),0,.15,.094,.2)
 }
 im.src=url;return g
}
export function companions(w,screen){
 const root=group(w.scene)
 let last,previousPage
 w.update.push((t,dt)=>{
  const s=screen()
  if((s==='gallery')!==(previousPage==='gallery')){previousPage=s;refresh(last)}
  root.visible=['map','gallery','pond','ocean'].includes(s)
  if(!root.visible)return
  const p=w.island.pos
  root.children.forEach((m,i)=>{
   m.visible=s==='gallery'||!!m.userData.flying
   if(!m.visible)return
   if(s==='gallery'){
    const offset=i-(root.children.length-1)/2
    m.position.set(p.x+offset*2.14,p.y+3.32+.15*Math.sin(2*t+i),p.z)
    m.rotation.y=Math.sin(t*1.6+i)*(m.userData.doodle?.28:.94)
    m.userData.swim?.(t);m.scale.setScalar(.99)
    return
   }
   m.scale.setScalar(.74)
   const a=t*.54+i*2.4
   const x=p.x+Math.cos(a)*(2.15+i*.28),z=p.z+Math.sin(a)*1.74
   const y=Math.max(p.y,w.height(x,z))+.88+i*.42+.22*Math.sin(t*2+i)
   m.position.lerp(new T.Vector3(x,y,z),1-Math.exp(-dt*5))
   m.rotation.y=m.userData.doodle?.35*Math.sin(t):Math.atan2(-Math.sin(a),Math.cos(a))*.82
   m.rotation.z=.1*Math.sin(3*t+i);m.userData.swim?.(t)
  })
 })
 w.pets=root
 function refresh(book=[]){
  last=book;clear(root)
  for(const {n,v,fly} of (screen()==='gallery'?book:book.filter(a=>a.n==='draw'&&a.fly)).slice(0,3)){
   const pet=n==='draw'?sketch(root,v):animal(root,n,v)
   pet.userData.flying=fly;pet.userData.doodle=n==='draw';pet.scale.setScalar(.74)
   pet.position.copy(w.island.pos);pet.position.y+=1
  }
 }
 return refresh
}
