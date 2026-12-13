import * as T from 'three'

// Bake each rigid assembly into a single draw, with a separate layer for lights.
export function village(w) {
  const {scene,height:H}=w, pi=Math.PI, sin=Math.sin, cos=Math.cos
  const wood=0x733f2b, oak=0xb36c3b, ivory=0xffeac1, red=0xcb3926, iron=0x253840, stone=0x89786b
  const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const panes=new T.MeshStandardMaterial({color:0xffc270,emissive:0xff9c2c})
  const lit=new T.MeshStandardMaterial({color:0xffdc89,emissive:0xffc671})
  const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(.5,10,7), bud=new T.SphereGeometry(.5,6,5)
  const parts=new Map()
  function group(parent,x=0,y=0,z=0,angle=0){
    const g=new T.Group()
    parent.add(g); g.position.set(x,y,z); g.rotation.y=angle
    return g
  }
  function shape(g,geo,c,x,y,z,sx,sy,sz,rz=0,ry=0,rx=0){
    const mat=c===panes||c===lit?c:solid
    if(!parts.has(g))parts.set(g,new Map())
    let map=parts.get(g)
    if(!map.has(mat))map.set(mat,{p:[],n:[],i:[],a:[]})
    const {p,n,i,a}=map.get(mat),off=p.length/3
    const transform=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz))
    const normal=new T.Matrix3().getNormalMatrix(transform),v=new T.Vector3(),col=new T.Color(mat===solid?c:0xffffff)
    for(let j=0;j<geo.attributes.position.count;j++){
      v.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(transform)
      p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(normal)
      n.push(v.x,v.y,v.z)
      a.push(col.r,col.g,col.b)
    }
    for(let j=0;j<(geo.index?.count??geo.attributes.position.count);j++)i.push(off+(geo.index?geo.index.getX(j):j))
  }
  const box=(g,...args)=>shape(g,cube,...args), ball=(g,...args)=>shape(g,args[4]<.3?bud:sphere,...args)
  function cyl(g,c,x,y,z,rt,rb,h,N=16,rz=0,rx=0){
    shape(g,new T.CylinderGeometry(rt,rb,h,N),c,x,y,z,1,1,1,rz,0,rx)
  }
  const town=group(scene), smoke=[]
  function house(x,z,angle,paint,roof,shutter) {
    const g=group(town,x,H(x,z)+.07,z,angle)
    box(g,stone,0,-.32,0,2.98,.88,2.35)
    box(g,paint,0,1,0,2.9,1.82,2.25)
    const tri=new T.Shape()
    tri.moveTo(-1.45,1.88);tri.lineTo(1.45,1.88);tri.lineTo(0,3.11);tri.closePath()
    shape(g,new T.ExtrudeGeometry(tri,{depth:2.25,bevelEnabled:false}),paint,0,0,-1.125,1,1,1)
    for(const s of [-1,1]){
      const tilt=-s*.69
      box(g,wood,s*.84,2.43,0,2.22,.18,2.78,tilt)
      for(let j=0;j<7;j++){
        const d=j*.24+.12
        box(g,roof[j%3],s*d,3.26-.825*d,0,.36,.125,2.74,tilt+s*.08)
      }
      for(let j=-7;j<=7;j++)
        cyl(g,roof[(j+8)%3],s*.84,2.6,j*.18,.047,.055,2.17,7,tilt+pi/2)
      box(g,ivory,s*.84,2.43,1.395,2.23,.11,.07,tilt)
      for(const k of [-1,1]){
        box(g,wood,1.415*s,.99,1.095*k,.103,1.85,.11)
        box(g,wood,0,1.81,1.125*k,2.9,.1,.07)
        const xx=.89*s
        box(g,wood,xx,1.08,k*1.14,.59,.79,.09)
        box(g,panes,xx,1.08,k*1.19,.48,.67,.04)
        box(g,ivory,xx,1.08,k*1.22,.035,.67,.035)
        box(g,ivory,xx,1.08,k*1.22,.51,.035,.035)
        for(const h of [-1,1])box(g,shutter,xx+.4*h,1.08,k*1.17,.167,.74,.07)
        box(g,oak,xx,.66,k*1.26,.79,.18,.3)
        for(let j=0;j<6;j++){
          ball(g,0x528033,xx-.3+.12*j,.76,k*1.27,.17,.15,.17)
          ball(g,j%2?0xffba22:0xff4664,xx-.3+.12*j,.81+.03*sin(j),k*1.34,.12,.11,.12)
        }
        box(g,wood,s*1.47,1,.5*k,.07,.83,.64)
        box(g,panes,s*1.51,1,.5*k,.04,.69,.54)
        box(g,ivory,s*1.54,1,.5*k,.04,.71,.044)
      }
    }
    cyl(g,roof[0],0,3.21,0,.11,.11,2.81,10,0,pi/2)
    cyl(g,wood,0,2.35,1.16,.285,.285,.1,16,0,pi/2)
    cyl(g,panes,0,2.35,1.22,.215,.215,.04,16,0,pi/2)
    box(g,wood,0,.82,1.16,.79,1.53,.11)
    box(g,shutter,0,.8,1.23,.62,1.39,.05)
    box(g,panes,0,1.15,1.27,.37,.33,.035)
    ball(g,0xffb532,.22,.71,1.29,.09,.09,.09)
    box(g,stone,0,-.04,1.4,1.05,.37,.51)
    box(g,red,.77,2.94,-.59,.43,1.22,.43)
    box(g,wood,.77,3.56,-.59,.56,.14,.56)
    for(let j=0;j<6;j++)smoke.push([g,j])
  }
  const tiles=[0xd84124,0xe65530,0xbb3425], slate=[0x30506a,0x386077,0x29445b]
  house(5,5,.62,0xffdb85,tiles,0x287076)
  house(10,2,-.12,ivory,tiles,0x398b83)
  house(14,5,-.63,0xffad60,slate,red)
  house(8,9,2.56,0xffedbf,tiles,0x4f8091)
  const mill=group(town,16,H(16,0),0,-.27)
  cyl(mill,stone,0,.07,0,1.32,1.35,1.1)
  cyl(mill,ivory,0,2.31,0,.8,1.28,3.52)
  cyl(mill,wood,0,4.02,0,.99,.99,.25)
  cyl(mill,red,0,4.65,0,.11,1.09,1.15)
  ball(mill,0xeeb12e,0,5.27,0,.3,.34,.3)
  box(mill,wood,0,.77,1.2,.76,1.5,.19)
  for(let j=0;j<8;j++){
    let a=j*pi/4
    box(mill,wood,sin(a),2.62,cos(a),.41,.63,.15,0,a)
    box(mill,panes,1.08*sin(a),2.62,1.08*cos(a),.29,.52,.04,0,a)
  }
  cyl(mill,iron,0,3.74,.97,.14,.14,1.39,12,0,pi/2)
  const fan=group(mill,0,3.74,1.64)
  for(let j=0;j<4;j++){
    const a=j*pi/2
    function sail(c,x,y,z,b,h,d){box(fan,c,x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z,b,h,d,a)}
    sail(wood,0,1.54,0,.125,3.12,.135)
    sail(0xffedbc,.28,2.03,0,.46,2.06,.06)
    sail(oak,.53,2.03,0,.055,2.12,.08)
    for(let i=0;i<7;i++)sail(oak,.27,1+i*.345,.047,.59,.05,.06)
  }
  ball(fan,0xfbaf27,0,0,.065,.43,.43,.4)
  for(const [x,z] of [[13,9],[6,0]]){
    for(let j=-3;j<4;j++){
      for(let i=-7;i<=7;i++){
        const X=x+i*.243,Z=z+j*.37,y=H(X,Z)
        box(town,j%2?0x945834:0x784727,X,y+.012,Z,.25,.095,.37)
        if(z===9){
          for(let k=-1;k<=1;k++)ball(town,(i+j)%3?0xffbc26:0xefa123,X+.069*k,y+.22,Z+.07*k,.1,.43+.07*cos(i*j),.12,k*.22)
        }else{
          ball(town,0x659b25,X,y+.13,Z,.29,.22,.28)
          if(i%2===0)ball(town,0xf4771f,X,y+.21,Z,.26,.2,.26)
        }
      }
    }
    for(const k of [-1,1]){
      for(let i=-2;i<=2;i++){
        let X=x+.94*i,Z=z+1.41*k
        box(town,oak,X,H(X,Z)+.21,Z,.111,.6,.11)
        if(i<2){
          const rise=H(X+.94,Z)-H(X,Z)
          for(const y of [.19,.39])box(town,0xd99653,X+.47,H(X,Z)+y+rise/2,Z,.98,.075,.06,Math.atan2(rise,.94))
        }
      }
    }
  }
  // The lanes and foot traffic share the same center lines.
  const walkers=[]
  for(const [x,z,X,Z] of [[6,6.4,10,6.1],[10,3.4,10,6.1],[13.1,6.3,10,6.1],[9,7.8,10,6.1],[10,6.1,11.99,3.08],[12,3.1,15.6,1.42]]){
    const a=Math.atan2(X-x,Z-z),N=Math.ceil(Math.hypot(X-x,Z-z)*4)
    for(let i=0;i<=N;i++){
      const u=x+(X-x)*i/N,v=z+(Z-z)*i/N
      box(town,0xe5b477,u,H(u,v)+.016,v,.82+.056*sin(i),.047,.29,0,a)
    }
    if(x===10&&z===6.1||x===9)continue
    const g=group(town)
    const coat=[0x257fa7,0xe05022,0x65a658,0xc94b72][walkers.length]
    cyl(g,coat,0,.34,0,.101,.14,.265)
    ball(g,0xf2ae7a,0,.56,0,.262,.252,.25)
    cyl(g,0xe8a641,0,.66,0,.212,.219,.036)
    cyl(g,0xf9c766,0,.71,0,.104,.125,.099)
    const legs=[]
    for(const s of [-1,1]){
      ball(g,iron,s*.054,.56,.11,.026,.039,.029)
      const leg=group(g,s*.065,.24,0)
      box(leg,iron,0,-.099,0,.094,.198,.09)
      box(leg,wood,0,-.2,.019,.1,.068,.145)
      legs.push(leg)
      ball(g,coat,s*.131,.355,0,.08,.205,.083,s*.2)
    }
    walkers.push({g,legs,x,z,X,Z,a})
  }
  // The harbor lane climbs onto a timber level crossing just below the railheads.
  function lane(z){
    const x=10+.5*sin((z-10)*.48)+.42*Math.max(0,(8-z)/2)
    const gap=Math.abs(z+2-16*Math.sqrt(1-(x/24)**2))
    const y=H(x,z)+.036
    return {x,y:y+(3.343-y)*T.MathUtils.smoothstep(2.48-gap,0,1.76),gap}
  }
  for(let j=0;j<100;j++){
    const z=6.1+j*.2,{x,y,gap}=lane(z),next=lane(z+.2)
    const crossing=gap<2.14
    box(town,crossing?(j%2?0xb17444:0x9e653d):0xe9ba82,x,y-.059,z,1.04+.035*cos(2*j),.115,.229,0,Math.atan((next.x-x)*5),-Math.atan((next.y-y)*5))
    if(j===19||j===43||j===73||j===92){
      const X=x+(j===43?-.72:.72),Y=H(X,z)
      cyl(town,wood,X,Y+.49,z,.048,.064,1.04,8)
      box(town,iron,X,Y+1.04,z,.24,.066,.24)
      box(town,panes,X,Y+1.19,z,.18,.24,.18)
      cyl(town,iron,X,Y+1.365,z,0,.196,.165,4)
    }
  }
  const tower=w.lighthouse=group(scene,-19,H(-19,20),20,.43)
  cyl(tower,stone,0,-.43,0,1.77,1.99,1.5,24)
  for(let j=0;j<5;j++){
    cyl(tower,j%2?red:ivory,0,.85+j*1.27,0,1.33-.11*j,1.44-.11*j,1.28,32)
    for(let k=0;k<4;k++){
      const a=k*pi/2,r=1.385-j*.11
      box(tower,iron,sin(a)*r,.85+j*1.27,cos(a)*r,.39,.64,.14,0,a)
      box(tower,panes,sin(a)*(r+.08),.85+j*1.27,cos(a)*(r+.08),.25,.51,.05,0,a)
    }
  }
  box(tower,wood,0,.96,1.45,.88,1.51,.27)
  box(tower,0x286583,0,.92,1.61,.7,1.37,.084)
  cyl(tower,iron,0,6.63,0,1.42,1.12,.31,32)
  cyl(tower,red,0,6.9,0,.79,.84,.33,24)
  cyl(tower,lit,0,7.66,0,.71,.71,1.24,24)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    cyl(tower,iron,1.34*sin(a),7.08,1.34*cos(a),.038,.038,.7,7)
    if(i%2===0)cyl(tower,iron,.73*sin(a),7.66,.73*cos(a),.053,.053,1.31,8)
    box(tower,iron,1.32*sin(a+pi/16),7.42,1.32*cos(a+pi/16),.55,.066,.066,0,a+pi/16)
  }
  cyl(tower,iron,0,8.28,0,.99,.99,.15,24)
  cyl(tower,red,0,8.73,0,.081,1.07,.83,32)
  ball(tower,0xe7ac31,0,9.22,0,.32,.32,.32)
  const lens=group(tower,0,7.66,0)
  const cone=new T.Mesh(new T.CylinderGeometry(.26,4,39,32,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{power:{value:0}},
    vertexShader:'varying float f;void main(){f=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float f;uniform float power;void main(){gl_FragColor=vec4(1.,.87,.54,power*f*f);}'
  }))
  cone.rotation.x=-pi/2;cone.position.z=19.5;cone.raycast=()=>{};lens.add(cone)
  const glow=new T.PointLight(0xffbd52,1,7)
  lens.add(glow);glow.position.z=1.15
  // Pier meets the grade of the sand at its landward end.
  const boats=[]
  for(let j=0;j<34;j++){
    const z=26+j*.319,y=Math.max(.54,H(10,z)+.1)
    box(town,[0xba7950,0xce8a51,0xb97643][j%3],10,y,z,1.77+.043*sin(j),.12,.305)
    if(j%5===3)for(const s of [-1,1]){
      cyl(town,wood,10+.816*s,y-3,z,.108,.122,6.94,9)
      cyl(town,ivory,10+.816*s,y+.32,z,.115,.115,.091,12)
    }
  }
  for(let j=0;j<2;j++){
    const b=group(town,j?11.85:8.11,0,j?34.1:35.6,j?-.16:.09)
    boats.push(b)
    for(const s of [-1,1]){
      for(let i=-6;i<=6;i++){
        const z=i*.225,x=.56*(1-(i/6.5)**2),y=.23+.11*(i/6)**2
        const angle=Math.atan(-s*i*.118)
        box(b,j?0x1b6986:0xcf442a,s*x,y,z,.14,.55,.31,0,angle)
        box(b,ivory,s*x,y+.24,z,.15,.096,.32,0,angle)
        if(s===1)box(b,wood,0,.093,z,2*x,.118,.24)
      }
      box(b,oak,0,.353,s*.51,.96,.089,.245)
    }
    if(!j){
      cyl(b,wood,0,1.44,0,.032,.056,2.82,10)
      const sail=new T.Shape()
      sail.moveTo(0,.75);sail.lineTo(1.08,.75);sail.lineTo(.02,2.76);sail.closePath()
      shape(b,new T.ExtrudeGeometry(sail,{depth:.028,bevelEnabled:false}),ivory,0,0,0,1,1,1,0,-1.03)
      box(b,red,-.165,2.77,0,.4,.19,.027)
    }
  }
  for(const [g,map] of parts){
    for(const [mat,{p,n,a,i}] of map){
      const geo=new T.BufferGeometry()
      for(const [name,data] of [['position',p],['normal',n],['color',a]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
      geo.setIndex(i)
      const mesh=new T.Mesh(geo,mat)
      mesh.castShadow=mat===solid;mesh.receiveShadow=mat===solid
      g.add(mesh)
    }
  }
  parts.clear()
  const mist=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({color:0xfff1df,transparent:true,opacity:.42,depthWrite:false}),smoke.length)
  scene.add(mist);mist.frustumCulled=false
  const dummy=new T.Object3D()
  w.update.push(t=>{
    const dark=1-w.day
    panes.emissiveIntensity=.14+dark*2.1
    lit.emissiveIntensity=w.beacon?1+dark*2:0
    lit.color.set(w.beacon?0xffe995:0x466379)
    lens.rotation.y=t*.73
    glow.intensity=w.beacon?dark*6:0
    cone.material.uniforms.power.value=w.beacon ? .055+dark*.35 : 0
    fan.rotation.z=-t*.61
    boats.forEach((b,j)=>{
      b.position.y=.05*sin(t*1.7+j);b.rotation.z=.068*sin(1.3*t+j);b.rotation.x=.035*sin(1.81*t+j)
    })
    smoke.forEach(([g,j],i)=>{
      const f=(t*.21+j/6+i*.017)%1
      dummy.position.set(.77,3.61,-.59).applyQuaternion(g.quaternion).add(g.position)
      dummy.position.x+=f*f*1.67;dummy.position.y+=2.18*f;dummy.position.z+=.16*sin(t+i)*f
      dummy.scale.setScalar(.13*(1-f)+.49*sin(f*pi))
      dummy.updateMatrix();mist.setMatrixAt(i,dummy.matrix)
    })
    mist.instanceMatrix.needsUpdate=true
    walkers.forEach(({g,legs,x,z,X,Z,a},i)=>{
      const phase=t*.54+i*2,f=.51+.43*cos(phase),u=x+(X-x)*f,v=z+(Z-z)*f
      g.position.set(u,H(u,v)+.046+.029*Math.abs(sin(t*6+i)*sin(phase)),v)
      g.rotation.y=a+pi*.5*(1+Math.tanh(10*sin(phase)))
      legs[0].rotation.x=.6*sin(t*6+i)*sin(phase);legs[1].rotation.x=-legs[0].rotation.x
    })
  })
}
