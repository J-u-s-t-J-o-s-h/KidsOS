import * as T from 'three'

// Animated local joints drive batches of coloured forms. Click volumes stay
// with the individual animals so close following never depends on draw order.
export function animals(w) {
  const {sin,cos,atan2,hypot,PI} = Math, tau=PI*2
  const roots = w.animals = [], ticks=[], parts=[], sides=[-1,1]
  const hidden=new T.MeshBasicMaterial({visible:false})
  const oval=new T.SphereGeometry(1,16,10)
  const ink=0x20192c, white=0xfff9df, gold=0xffac23
  const group=(parent,x=0,y=0,z=0)=>{
    const g = new T.Group()
    parent.add(g)
    g.position.set(x,y,z)
    return g
  }
  function animal(name,s,r,h=0) {
    const a=group(w.scene)
    a.name=name
    a.scale.setScalar(s)
    const pick = new T.Mesh(oval,hidden)
    pick.scale.setScalar(r)
    pick.position.y=h
    a.add(pick)
    roots.push(a)
    return a
  }
  function form(parent,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
    const obj=new T.Object3D()
    obj.position.set(x,y,z)
    obj.scale.set(sx,sy,sz)
    obj.rotation.set(rx,ry,rz)
    obj.updateMatrix()
    parts.push({parent,c,m:obj.matrix})
  }
  function eyes(g,x,y,z,r){
    for(const d of sides){
      form(g,ink,d*x,y,z,r*.73,r*1.12,r)
      form(g,white,d*(x+r*.56),y+r*.42,z+r*.44,r*.24,r*.24,r*.24)
    }
  }
  const ease=(rate,dt)=>1-Math.exp(-dt*rate)
  function turn(a,target,k){
    const b=target-a.rotation.y
    a.rotation.y+=atan2(sin(b),cos(b))*k
  }
  // Reef fish. A fusiform body with dark edged saddle stripes, cream
  // belly and iridescent dorsal scales, tapering into a moving tail.
  function fishSkin(colors) {
    const geo=new T.SphereGeometry(1,32,36)
    const p=geo.attributes.position, cols=[]
    for(let i=0;i<p.count;i++){
      const u=p.getY(i), v=-p.getZ(i)
      p.setXYZ(i,p.getX(i)*(.142+.045*u),v*(.252+.068*u)+.025*u,u*.49)
      const dist=Math.min(Math.abs(u-.46+.14*v*v),Math.abs(u+.15+.12*v),Math.abs(u+.72))
      const c=new T.Color(dist<.096?colors[1]:dist<.145?colors[2]:colors[0])
      c.lerp(new T.Color(white),Math.max(0,-v-.28)*.93).multiplyScalar(.92+.12*cos(15*u+v*10)**12)
      cols.push(...c.toArray())
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    geo.computeVertexNormals()
    return geo
  }
  const palette=[[0xff6819,0xfff8db,0x351f30],[0x187beb,0x55f8f9,0x152459],[0xffca13,0xfffaba,0x272542]]
  const skins=palette.map(fishSkin), skinMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.38})
  for (let i=0;i<12;i++){
    const n=i%3, c=palette[n][0], a=animal('Fish',i===0?1:.48+.32*(.5+.5*sin(i*15)),.46)
    const body=group(a)
    body.add(new T.Mesh(skins[n],skinMat))
    eyes(body,.111,.047,.32,.046)
    const tail=group(body,0,0,-.389)
    for(const d of sides){
      form(tail,ink,0,d*.075,-.159,.024,.082,.19,d*.56)
      form(tail,n===1?gold:c,0,d*.066,-.146,.031,.07,.185,d*.56)
      form(body,c,0,d*.194,-.091,.035,.102,.218,d*.26)
      form(body,ink,0,d*.192,-.113,.02,.115,.225,d*.26)
    }
    const fins=sides.map(d=>{
      const fin=group(body,d*.114,-.025,.106)
      form(fin,n===1?gold:c,d*.071,-.029,-.092,.056,.026,.157,0,-d*.61)
      return fin
    })
    ticks.push((t)=>{
      const v=.41*(t-3)-i*.115, f=9*t+2*i, r=2.21+.44*sin(i*4)
      const x=6+r*(.72*(cos(v)-1)-.61*sin(v))+1.07*sin(i*1.6), z=37-r*.72*sin(v)+.32*sin(i*13)
      const y=-1.55+.49*sin(2.33*i)+.19*sin(v*3+i)
      a.position.set(x,Math.min(-.49,Math.max(y,w.height(x,z)+.46)),z)
      a.rotation.y=atan2(-.72*sin(v)-.61*cos(v),-.72*cos(v))
      body.rotation.set(-.075*cos(v*3+i),.104*sin(f),.055*cos(f*.5))
      tail.rotation.y=.51*sin(f-.93)
      fins.forEach((p,j)=>p.rotation.z=sides[j]*.55*cos(f))
    })
  }

  // Family group, feeding at the nearest reachable open water.
  const food=group(w.scene)
  let feeding=0
  for(let i=0;i<10;i++) form(food,0xfac367,.52*cos(i*2.4),.026,.51*sin(i*3.8),.05,.037,.043)
  food.scale.setScalar(0)
  w.feed=(x=-5,z=-6)=>{
    const k=Math.min(1,4.2/Math.max(.001,hypot(x+5,z+6)))
    food.position.set(-5+(x+5)*k,2.55,-6+(z+6)*k)
    feeding=11
    w.ripple?.(food.position.x,food.position.z)
  }
  ticks.push((t,dt)=>{
    feeding=Math.max(0,feeding-dt)
    food.scale.setScalar(Math.min(1,feeding/4))
  })
  for(let i=0;i<6;i++){
    const a=animal('Duck',i<2?.94:.55,.47,.15)
    const body=group(a),head=group(body,0,.15,.213)
    const c=i===0?0x928276:i===1?0xa45e35:0xffda43
    form(body,c,0,.072,0,.255,.216,.406)
    form(body,i===0?0xaa5034:c,0,.11,.202,.222,.201,.216)
    form(body,i<2?ink:c,0,.162,-.309,.138,.083,.183,.48)
    for(const d of sides){
      form(body,i<2?0x664a41:0xffb219,d*.181,.139,-.08,.086,.123,.26,.18)
      if(i<2) form(body,0x3156a2,d*.241,.124,-.137,.029,.052,.13,.18)
    }
    form(head,white,0,.091,0,.147,.102,.137)
    form(head,i===0?0x076352:c,0,.208,.047,.185,.18,.182)
    form(head,i===1?0xdd7935:gold,0,.165,.236,.109,.041,.135)
    eyes(head,.139,.239,.132,.031)
    a.position.set(-5+3*cos(-i*.33),2.55,-6+2.16*sin(-i*.33))
    let wake=1.12+i*.86
    ticks.push((t,dt)=>{
      const v=t*.234-i*.33, r=3.18+.45*sin(i*5)
      const x=feeding?food.position.x+.71*cos(i*tau/6):-5+r*cos(v)
      const z=feeding?food.position.z+.71*sin(i*tau/6):-6+r*.72*sin(v)
      const dx=x-a.position.x,dz=z-a.position.z, dist=hypot(dx,dz)
      const k=Math.min(ease(3,dt),1.33*dt/Math.max(.001,dist))
      a.position.x+=dx*k
      a.position.z+=dz*k
      wake-=dt
      if(wake<=0 && dist>.19){
        w.ripple?.(a.position.x,a.position.z)
        wake=5.2
      }
      turn(a,feeding&&dist<.14?atan2(food.position.x-a.position.x,food.position.z-a.position.z):atan2(dx,dz),ease(5,dt))
      body.position.y=.024*sin(4*t+i)
      body.rotation.z=.046*sin(5*t+i)
      head.rotation.x=(feeding&&dist<.3?1.25:0)*(.5+.5*sin(7*t+i))+.07*cos(t*3)
      head.rotation.y=.27*cos(2*t+i)
    })
  }

  // Gulls share a circling formation. Wrist and primary feathers flex
  // separately as the flock alternates short wingbeats with long glides.
  for(let i=0;i<11;i++){
    const a=animal('Gull',.93+.22*cos(i),.58)
    form(a,white,0,0,0,.129,.135,.391)
    form(a,white,0,.084,.29,.112,.123,.156)
    form(a,gold,0,.064,.488,.047,.044,.133)
    eyes(a,.097,.11,.337,.018)
    for(const d of sides){
      form(a,white,d*.067,.041,-.353,.089,.035,.203,.17,-d*.24)
      const arm=group(a,d*.08,.038,0),tip=group(arm,d*.47,0,.061)
      form(arm,0xd1dee5,d*.23,0,.014,.33,.052,.191,0,-d*.22)
      for(let p=0;p<5;p++) form(tip,p<2?0x344254:0xaebfd0,d*(.23-p*.037),0,-.05-p*.056,.341-p*.019,.027,.059,0,d*(.33+.12*p))
      ticks.push(t=>{
        const b=t*5.45+.3*i,k=Math.max(0,sin(.87*t+i*.4))
        arm.rotation.z=d*(.22+k*.63*sin(b))
        tip.rotation.z=d*(-.33+k*.45*sin(b-1.29))
      })
    }
    ticks.push(t=>{
      const v=.192*t+i*.079,r=28+sin(7.5*i)*4
      a.position.set(r*cos(v),15+2.1*sin(v*2+i*.46)+i*.52,r*sin(v))
      a.rotation.order='YXZ'
      a.rotation.set(-.064*cos(v*2+i*.46),-v,-.21+.1*sin(v*3))
    })
  }

  // Ground animals choose short grazing paths inside clearings. Each hop
  // starts and ends at rest, with the back legs extending during takeoff.
  for(let i=0;i<7;i++){
    const deer=i<3
    const a=animal(deer?'Deer':'Rabbit',deer?(i===0?1.07:i===1?.88:.64):.62+.12*cos(i),.87,deer?.85:.43)
    const cx=deer?-17:-13,cz=deer?-5:9
    const coat=[0xa95a24,0xca7640,0xda874a,0xede4ce,0x956b51,0xe7aa78,0xd9d4c5][i]
    const body=group(a,0,deer?.83:.389,0), legs=[]
    const neck=group(body,0,.048,deer?.34:.176)
    const head=group(neck,0,deer?.479:.167,deer?.217:.173)
    const ears=[]
    if(deer){
      form(body,coat,0,0,0,.282,.316,.615)
      form(body,white,0,-.134,0,.236,.205,.48)
      form(body,white,0,.079,-.577,.096,.1,.161,.58)
      form(neck,coat,0,.207,.105,.176,.365,.188,.395)
      form(neck,white,0,.146,.216,.132,.281,.101,.39)
      form(head,coat,0,0,0,.21,.221,.259)
      form(head,0xedc18e,0,-.082,.18,.138,.117,.17)
      form(head,ink,0,-.055,.314,.087,.064,.062)
      eyes(head,.177,.026,.103,.049)
      for(const d of sides){
        for(let p=0;p<6;p++)form(body,white,d*(.251-.005*p),.083+.06*(p%2),.081-p*.083,.026,.034,.035)
        if(i===0){
          form(head,0x73422a,d*.21,.373,-.056,.037,.286,.038,-.13,0,-d*.37)
          form(head,0x73422a,d*.331,.475,-.024,.03,.158,.03,.22,0,-d*.68)
          form(head,0x73422a,d*.18,.432,.02,.027,.136,.026,.37,0,d*.23)
        }
      }
    }else{
      form(body,coat,0,0,0,.284,.303,.395)
      form(body,white,0,.022,-.37,.126,.132,.127)
      form(head,coat,0,0,0,.26,.24,.236)
      eyes(head,.183,.016,.142,.047)
      for(const d of sides)form(head,white,d*.069,-.068,.186,.095,.082,.087)
      form(head,0xe97878,0,-.022,.259,.042,.033,.026)
    }
    for(const d of sides){
      const ear=group(head,d*.12,.111,-.077)
      ears.push(ear)
      ear.rotation.z=-d*(deer?1.17:.26)
      form(ear,coat,0,deer?.123:.201,0,.087,deer?.171:.292,.061)
      form(ear,deer?0xe9b191:0xffaca2,0,deer?.127:.216,.029,.057,deer?.122:.219,.041)
      for(const f of sides){
        const leg=group(body,d*(deer?.156:.15),-.069,f*(deer?.373:.169))
        legs.push({leg,sign:d*f,f})
        if(deer){
          form(leg,coat,0,-.147,0,.084,.253,.105)
          form(leg,0x864325,0,-.475,0,.049,.265,.058)
          form(leg,ink,0,-.711,.016,.061,.072,.085)
        }else{
          form(leg,coat,0,-.116,0,f>0?.074:.158,.164,f>0?.082:.162)
          form(leg,white,0,-.253,.07,.088,.073,.146)
        }
      }
    }
    const angle=tau*(deer?i/3:i/4)
    const home=new T.Vector3(cx+1.26*cos(angle),0,cz+1.26*sin(angle))
    a.position.copy(home)
    let goal=home.clone(),pause=i*.7,step=i,move=0,start=home.clone()
    ticks.push((t,dt)=>{
      let stride=0,lift=0
      if(pause>0){
        pause-=dt
        if(pause<=0){
          step+=2.4
          start.copy(a.position)
          goal.set(home.x+.75*cos(step),0,home.z+.76*sin(step))
          move=0
        }
      }else{
        move=Math.min(1,move+dt*(deer?.37:.94))
        turn(a,atan2(goal.x-start.x,goal.z-start.z),ease(7,dt))
        const p=Math.max(0,(move-.19)/.81)
        const u=deer?p*p*(3-2*p):p-sin(4*PI*p)/(4*PI)
        a.position.lerpVectors(start,goal,u)
        lift=deer?.036*sin(4*PI*p)**2:.324*sin(2*PI*p)**2
        stride=deer?.29*sin(4*PI*p):.57*sin(4*PI*p)
        if(move>=1)pause=2.35+1.76*sin(step)
      }
      a.position.y=w.height(a.position.x,a.position.z)+lift
      legs.forEach(({leg,sign,f})=>leg.rotation.x=(deer?sign:f)*stride)
      neck.rotation.x+=ease(3,dt)*(((pause>0&&sin(t*1.34+i)>.02)?(deer?2.08:1.25):.024)-neck.rotation.x)
      body.rotation.x=neck.rotation.x*(deer?.144:.12)
      body.position.y=(deer?.83:.389)-neck.rotation.x*(deer?.049:.029)
      head.rotation.y=.251*sin(t*1.85+i)
      head.rotation.x=-neck.rotation.x*.49+.056*cos(t*8+i)
      ears.forEach((ear,j)=>ear.rotation.x=-.27+.31*Math.max(0,cos(2*t+i+j))**9)
    })
  }

  // Pollinators alternate hovering with arcs between nearby flower heads.
  const flowers=w.flowers || []
  for(let i=0;i<Math.min(24,flowers.length);i++){
    const bee=i%3===0
    const a=animal(bee?'Bee':'Butterfly',bee?.65:.92,.25)
    const color=[gold,0x439aff,0xff6a27,0xe578f3,0xffed62][i%5]
    form(a,ink,0,0,0,bee?.072:.029,bee?.065:.031,.128)
    if(bee) for(const f of sides)form(a,gold,0,0,.048*f,.071,.067,.034)
    for(const d of sides){
      const wing=group(a)
      if(bee)form(wing,white,d*.086,0,0,.113,.012,.051,0,d*.51)
      else for(const f of sides){
        const s=f===1?1:.71
        form(wing,ink,d*.128*s,0,.077*f,.151*s,.012,.094*s,0,-d*f*.49)
        form(wing,color,d*.119*s,0,.077*f,.123*s,.014,.076*s,0,-d*f*.49)
        form(wing,white,d*.199*s,0,.095*f,.021,.016,.021)
      }
      ticks.push(t=>wing.rotation.z=d*(.46+.71*sin((bee?58:22)*t+i)*activity+(1-activity)*.76))
    }
    const origin=flowers[Math.floor(i*flowers.length/24)]
    const destinations=flowers.filter(p=>p.distanceToSquared(origin)<12&&p!==origin)
    let from=origin,to=origin,u=i*.17%1,n=i,activity=1
    ticks.push((t,dt)=>{
      const resting=(w.day??1)<.27 && u>=.72
      activity+=ease(4,dt)*((resting?0:1)-activity)
      if(!resting)u+=dt*(bee?.49:.33)
      if(u>=1){
        u=0
        from=to
        to=destinations.length?destinations[(++n)%destinations.length]:origin
      }
      const v=Math.min(1,u*1.44)
      a.position.lerpVectors(from,to,v*v*(3-2*v))
      a.position.y+=.055+(.067+.041*cos(7*t+i))*activity+.85*sin(v*PI)
      a.position.x+=.24*sin(t*4+i)*sin(v*PI)
      turn(a,atan2(to.x-from.x,to.z-from.z),ease(5,dt))
    })
  }
  // Two dynamic batches keep whisker-sized details inexpensive at island scale.
  const matte=new T.MeshStandardMaterial({roughness:.76})
  const batches=[new T.SphereGeometry(1,7,5),oval].map(geo=>{
    const b=new T.InstancedMesh(geo,matte,parts.length)
    b.instanceMatrix.setUsage(T.DynamicDrawUsage)
    b.frustumCulled=false
    b.castShadow=b.receiveShadow=true
    b.raycast=()=>{}
    w.scene.add(b)
    return b
  })
  for(const p of parts){
    p.tint=new T.Color(p.c)
    p.root=p.parent
    while(p.root.parent!==w.scene)p.root=p.root.parent
  }
  const world=new T.Matrix4()
  const update=(t,dt)=>{
    ticks.forEach(f=>f(t,dt))
    roots.forEach(a=>a.updateMatrixWorld(true))
    food.updateMatrixWorld(true)
    batches.forEach(b=>b.count=0)
    for(const {root,parent,m,tint} of parts){
      const b=batches[w.camera && root.position.distanceToSquared(w.camera.position)<196?1:0]
      b.setMatrixAt(b.count,world.multiplyMatrices(parent.matrixWorld,m))
      b.setColorAt(b.count++,tint)
    }
    batches.forEach(b=>{
      b.instanceMatrix.needsUpdate=true
      if(b.instanceColor)b.instanceColor.needsUpdate=true
    })
  }
  update(0,0)
  w.update.push(update)
}

