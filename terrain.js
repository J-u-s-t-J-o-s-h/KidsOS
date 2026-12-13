import * as T from 'three'

// The height function is also used by walkers and vegetation. Only the tunnel
// cuts and overhangs are authored separately from this shared elevation map.
export function terrain(w) {
  const {height:H,scene}=w, {sin,cos,hypot,atan2,PI}=Math
  let seed=5123
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const clamp=v=>Math.max(0,Math.min(1,v)), smooth=v=>clamp(v)**2*(3-2*clamp(v))
  const color=c=>new T.Color(c)
  const sand=color(0xffdc97),wet=color(0xcb925e),grass=color(0x83b73f),lime=color(0xc0ce50),
    shade=color(0x438f45),stone=color(0x876962),granite=color(0xbaa18c),snow=color(0xfff9e9)
  const railAngle=(x,z)=>atan2((z+2)*1.5,x)
  const railDist=(x,z)=>{const a=railAngle(x,z);return hypot(x-24*cos(a),z+2-16*sin(a))}
  const grain=(x,z)=>.4*sin(.69*x+sin(z*.68))+.27*cos(.93*z+.45*x)+.18*sin(1.72*x-1.83*z)+.12*cos(3*x+1.1*z)
  function mesh(g,m,cast=true) {
    const obj=new T.Mesh(g,m)
    obj.castShadow=cast; obj.receiveShadow=true; scene.add(obj)
    return obj
  }
  const N=320, S=N+1, step=.255
  const pos=[],rgb=[],idx=[],hole=[],uv=[]
  const across=u=>u*.425
  const axis=u=>u*step+Math.sign(u)*Math.max(0,Math.abs(u)-138)**2*.072
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const x=across(i-N/2),z=axis(j-N/2),y=H(x,z)
    pos.push(x,y,z);uv.push(x*.28+z*.07,y*.27+z*.29-x*.04)
    hole.push((z<0 && y>3.22 && y<5.91 && railDist(x,z)<1.31) || (z< -25 && y<4.65 && y>.1 && Math.abs(x+5)<2.14))
  }
  const get=(i,j)=>pos[3*(Math.max(0,Math.min(N,j))*S+Math.max(0,Math.min(N,i)))+1]
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const k=j*S+i,x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2]
    const slope=hypot(get(i+1,j)-get(i-1,j),get(i,j+1)-get(i,j-1))/(2*step)
    const g=grain(x,z),f=grain(x*2.13,z*2.13)
    const c=wet.clone().lerp(sand,smooth((y+.12+g*.09)*1.58))
    const meadow=grass.clone().lerp(lime,smooth(.38+.74*g)).lerp(shade,smooth(.27-.58*g-z*.018+.27*f))
    c.lerp(meadow,smooth((y-1.04+g*.53+f*.16)*1.27))
    const rock=stone.clone().lerp(granite,smooth(.56+.3*g+.3*sin(y*3.1+g*2)+.1*f))
    c.lerp(rock,smooth((slope-.59+.17*f)*1.8+(y-5)*.084+g*.26))
    c.lerp(snow,smooth((y-11.55+g*.8-Math.min(1.4,slope)*.67)*.9))
    const ao=(get(i-3,j)+get(i+3,j)+get(i,j+3)+get(i,j-3)-4*y)
    c.multiplyScalar((1+.055*f+.044*(rand()-.5))*(1-.22*clamp(ao)))
    rgb.push(c.r,c.g,c.b)
    if(i<N && j<N){
      if(!hole[k]&&!hole[k+S]&&!hole[k+1])idx.push(k,k+S,k+1)
      if(!hole[k+1]&&!hole[k+S]&&!hole[k+S+1])idx.push(k+1,k+S,k+S+1)
    }
  }
  function geometry(p,c,indices) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(indices);g.computeVertexNormals()
    return g
  }
  const ground=geometry(pos,rgb,idx)
  ground.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const detail=new Uint8Array(256*256*4)
  for(let i=0;i<detail.length;i+=4){
    const value=rand()*36+219
    detail[i]=detail[i+1]=detail[i+2]=value;detail[i+3]=255
  }
  const map=new T.DataTexture(detail,256,256)
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
  w.groundGeometry=ground
  w.ground=mesh(ground,new T.MeshStandardMaterial({vertexColors:true,map,roughness:1}))

  // Small outcrops share one buffer. Offsetting and twisting the rings gives
  // each boulder its own weathered profile and a smoother sunlit crown.
  const p=[],c=[],ind=[]
  function rock(x,y,z,rx,ry,rz,tone,moss=false) {
    if(w.reserved(x,z))return
    const n=8,base=p.length/3,angle=rand()*6.28,tilt=rand()*.41-.205
    const widths=Array.from({length:n},()=>.84+.31*rand())
    for(let i=1;i<n-1;i++)ind.push(base,base+i,base+i+1)
    const rings=[[-.82,.53],[-.36,.95],[.27,1],[.79,.8],[.97,.49],[1,0]]
    rings.forEach(([h,r],l)=>{
      for(let j=0;j<n;j++){
        const a=angle+j*2*PI/n+h*.08,d=r*widths[j],b=base+l*n+j,next=base+l*n+(j+1)%n
        p.push(x+rx*(cos(a)*d+h*tilt),y+ry*(h+.135*(rand()-.5)*r),z+rz*sin(a)*d)
        const col=color(tone).multiplyScalar(.62+.39*(h+1)*.5+.085*rand())
        if(moss&&l>2)col.lerp(grass,l===3?.23:.9)
        c.push(col.r,col.g,col.b)
        if(l>0)ind.push(b-n,b,next-n,next-n,b,next)
      }
    })
  }
  const palette=[0xa08372,0x756369,0xb89f87,0x8e7671,0x6e6364]
  const stoneTone=()=>palette[Math.floor(rand()*palette.length)]
  for(let j=0;j<156;j++) {
    const a=rand()*PI*2,r=w.radius(a)+rand()*7-3,x=r*cos(a),z=r*sin(a)
    if(z>0 && Math.abs(x-w.river(z))<4)continue
    if(x<-1 && x>-10 && z<-18)continue
    const cliff=sin(a)<-.35 || (sin(5*a+1.7)>.66 && z<6)
    const size=cliff ? .48+rand()*1.6 : .07+rand()*.3
    for(let i=0;i<4;i++){
      const b=x+size*(rand()-.5)*3,d=z+size*(rand()-.5)*3
      const h=H(b,d),s=size*(i===0?1:.16+rand()*.56)
      if(h>2.3 || h< -2.8)continue
      rock(b,h-s*.22,d,s,s*(.6+rand()*.85),s*(.7+rand()*.48),stoneTone(),h>1.3)
    }
  }
  for(let i=0;i<425;i++){
    const x=rand()*46-23,z=-rand()*26,y=H(x,z)
    if((z< -23 && Math.abs(x+5)<4)||y<4.4 || railDist(x,z)<2 || (Math.abs(x+5)<3.8&&z>-15.5))continue
    const slope=hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))
    if(slope<1.35)continue
    const s=.32+rand()**2*1.19
    rock(x,y-s*.37,z,s,s*(1+rand()*.94),s*.91,y>12?0xe4dbcb:stoneTone(),y<8.2&&rand()<.49)
  }

  // A masonry vault follows the same ellipse as the rails, including bends.
  const track=a=>[24*cos(a),16*sin(a)-2]
  function arch(a,s,r,depth=0) {
    const [x,z]=track(a),n=atan2(24*sin(a),16*cos(a))
    const bend=clamp(s)*PI
    const h=s<0?1.48+s*2.5:s>1?1.48-(s-1)*2.5:1.48+r*sin(bend)
    const side=r*cos(bend)
    return [x+cos(n)*side-depth*sin(n),3.35+h,z+sin(n)*side+depth*cos(n)]
  }
  const faces=[],tints=[],tris=[]
  function quad(a,b,d,e,tone){
    const start=faces.length/3
    faces.push(...a,...b,...d,...e)
    for(let i=0;i<4;i++)tints.push(tone.r,tone.g,tone.b)
    tris.push(start,start+1,start+2,start+2,start+3,start)
  }
  const steps=[-.75,-.5,-.25,...Array.from({length:14},(_,i)=>i/13),1.25,1.5,1.75]
  function portal(a){
    for(let j=1;j<steps.length;j++){
      const s=steps[j-1],end=steps[j]-.004
      const r=j===10?2.02:1.85
      const tone=color(j===10?0xfbe1af:0xcdac89).multiplyScalar(.75+.25*rand())
      for(const d of [-.35,.35])quad(arch(a,s,r,d),arch(a,end,r,d),arch(a,end,1.23,d),arch(a,s,1.23,d),tone)
      quad(arch(a,s,r,.35),arch(a,end,r,.35),arch(a,end,r,-.35),arch(a,s,r,-.35),tone)
      quad(arch(a,s,1.23,.35),arch(a,end,1.23,.35),arch(a,end,1.23,-.35),arch(a,s,1.23,-.35),tone.clone().multiplyScalar(.6))
    }
  }
  let start=null
  for(let i=0;i<=315;i++){
    const a=-PI+i*.01
    if(H(...track(a))>3.47 && i<315){
      if(start===null)start=a-.024
    }else if(start!==null){
      const end=a+.015
      if(end-start>.12){
        portal(start);portal(end)
        // Stone buttresses hide the transition into the carved terrain.
        for(const [mouth,sign] of [[start,1],[end,-1]]){
          for(let j=0;j<7;j++){
            const a=mouth+sign*(.038+j*.058)
            if(H(...track(a))>7.7)break
            for(const side of [0,1]){
              const [x,,z]=arch(a,side,2.64)
              rock(x,4.02,z,1.1,1.62+rand()*.75,1.08,stoneTone(),true)
            }
            if(j>0){
              const [x,z]=track(a)
              rock(x,6.86+rand()*.2,z,1.99,.91,1.54,stoneTone(),true)
            }
          }
        }
        const n=Math.ceil((end-start)*50)
        for(let k=0;k<n;k++){
          const a1=start+(end-start)*k/n,a2=start+(end-start)*(k+1)/n
          quad(arch(a1,-.63,1.66),arch(a2,-.63,1.66),arch(a2,1.63,1.66),arch(a1,1.63,1.66),color(0x403337))
          for(let j=1;j<steps.length;j++){
            const r=1.32,s=steps[j-1],t=steps[j]
            const light=Math.min(1,Math.min(k,n-k)/7)
            quad(arch(a1,s,r),arch(a1,t,r),arch(a2,t,r),arch(a2,s,r),color(0x635454).multiplyScalar((1-light*.87)*(.79+.2*rand())))
          }
        }
      }
      start=null
    }
  }
  if(tris.length)mesh(geometry(faces,tints,tris),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))


  // At the north beach the tide reaches a geode pocket below the massif.
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  w.cave={entrance:v(-5,1.65,-37),inside:v(-5,1.49,-29.9),target:v(-5,1.65,-26.6)}
  for(let j=0;j<6;j++){
    const z=-32.9+j*1.21
    for(const side of [-1,1]){
      rock(-5+side*2.87,1.05,z,1.28+rand()*.35,2.62,1.7,stoneTone())
      rock(-5+side*2.51,3.21,z,1.45,1.52,1.49,stoneTone(),true)
      for(let i=0;i<6;i++)rock(-5+side*(1.35+rand()),.07,z+rand(),.41,.26+rand()*.5,.41,stoneTone())
    }
    rock(-5,4.35,z,2.61,1.24+rand()*.36,1.83,stoneTone(),true)
  }
  rock(-5,1.72,-25.6,3.82,3.72,1.67,0x3a3445)
  rock(-5,-.34,-29.9,4,.56,4.31,0x534252)
  const gems=new T.InstancedMesh(new T.CylinderGeometry(.09,.27,1,5),new T.MeshStandardMaterial({
    color:0x57ffe1,emissive:0x0996be,flatShading:true,roughness:.15
  }),35)
  const dummy=new T.Object3D()
  for(let i=0;i<35;i++){
    const side=i%2===0?1:-1
    const h=.29+rand()**2*1.37
    const z=-27.4-rand()*5
    dummy.position.set(-5+side*(z> -28.5?rand()*1.17:1.18+rand()*.37),h*.32+.18,z)
    dummy.rotation.set(rand()*.55,rand()*3,side*rand()*.81)
    dummy.scale.set(.75*h,h,.75*h);dummy.updateMatrix()
    gems.setMatrixAt(i,dummy.matrix)
  }
  scene.add(gems)
  const glow=new T.PointLight(0x38ffef,4,5.8)
  glow.position.set(-5,1.65,-28.31)
  scene.add(glow)
  w.update.push(t=>{glow.intensity=5+1.3*sin(t*1.5)})
  mesh(geometry(p,c,ind),new T.MeshStandardMaterial({vertexColors:true,roughness:.92}))
}
