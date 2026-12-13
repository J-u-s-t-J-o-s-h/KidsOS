import * as T from 'three';

// Distance along the closed line is measured in world units. Sampling in
// distance keeps couplings tight and wheel speed constant around the bends.
export function rail(w) {
  const V=T.Vector3, up=new V(0,1,0), TAU=Math.PI*2, speed=2.65;
  const pos=a=>new V(24*Math.cos(a),3.4,16*Math.sin(a)-2);
  const dir=a=>new V(24*Math.sin(a),0,-16*Math.cos(a)).normalize();
  const lut=[0], N=2048;
  for(let i=1;i<=N;i++)lut.push(lut[i-1]+pos(i*TAU/N).distanceTo(pos((i-1)*TAU/N)));
  const length=lut[N], index=1.78*N/TAU;
  const station=T.MathUtils.lerp(lut[Math.floor(index)],lut[Math.ceil(index)],index%1);
  function angle(s){
    s=T.MathUtils.euclideanModulo(s,length);
    let a=0,b=N;
    while(b-a>1){const m=(a+b)>>1;if(lut[m]<s)a=m;else b=m;}
    return TAU/N*(a+(s-lut[a])/(lut[b]-lut[a]));
  }
  const cube=new T.BoxGeometry(), cyl=new T.CylinderGeometry(1,1,1,24),
    flare=new T.CylinderGeometry(1,.53,1,20), round=new T.SphereGeometry(1,12,8);
  const paint=new T.MeshStandardMaterial({roughness:.72});
  const lamps=new T.MeshStandardMaterial({emissive:0xffad48,emissiveIntensity:0});
  const faceZ=new T.Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2);
  const faceX=new T.Quaternion().setFromAxisAngle(new V(0,0,1),-Math.PI/2);
  const identity=new T.Quaternion();
  const ink=0x202934, iron=0x38434c, brass=0xffbd4d, scarlet=0xd83420,
    wine=0x862521, cream=0xffe2a4, glass=0x315963, darkWood=0x653e32;
  // Group parts by geometry and material, retaining independent instance colors.
  function parts(parent){
    const pools=new Map();
    function add(g,c,x,y,z,sx,sy,sz,q=identity,mat=paint){
      const k=g.uuid+mat.uuid;
      if(!pools.has(k))pools.set(k,{g,mat,data:[]});
      pools.get(k).data.push([new T.Matrix4().compose(new V(x,y,z),q,new V(sx,sy,sz)),new T.Color(c)]);
    }
    function beam(a,b,x,z,color){
      const m=a.clone().lerp(b,.5);
      const along=b.clone().sub(a).normalize();
      const across=along.clone().cross(up);
      if(across.lengthSq()<1e-6)across.set(1,0,0);
      across.normalize();
      const q=new T.Quaternion().setFromRotationMatrix(
        new T.Matrix4().makeBasis(across,along,across.clone().cross(along)));
      add(cube,color,m.x,m.y,m.z,x,a.distanceTo(b)+.01,z,q);
    }
    function finish(){
      pools.forEach(({g,mat,data})=>{
        const mesh=new T.InstancedMesh(g,mat,data.length);
        data.forEach(([M,C],i)=>{mesh.setMatrixAt(i,M);mesh.setColorAt(i,C);});
        mesh.castShadow=mesh.receiveShadow=true;
        parent.add(mesh);
      });
    }
    return {add,beam,finish};
  }
  const line=new T.Group();line.name="Saltwind trestle";w.scene.add(line);
  const track=parts(line), count=288, pitch=length/count;
  function at(i,lateral,h){
    const a=angle(i*pitch);
    return pos(a).addScaledVector(dir(a).cross(up),lateral).addScaledVector(up,h);
  }
  for(let i=0;i<count;i++){
    const c=at(i,0,0),floor=w.height(c.x,c.z), bridge=c.z>9&&c.x>-13&&c.x<3;
    const extended=bridge||floor<2.85;
    track.beam(at(i,-.80,-.17),at(i,.80,-.17),.215,.145,[0x996342,0x845137,0x764731,0x895336,0xa66f48][i%5]);
    for(const sign of [-1,1]){
      for(const [width,y,color] of [[.10,-.085,iron],[.072,-.027,0xb2b6af]]){
        track.beam(at(i,sign*.43,y),at(i+1,sign*.43,y),width,.058,color);
      }
      track.beam(at(i,sign*.54,-.35),at(i+1,sign*.54,-.35),.23,.245,darkWood);
      if(i%4===0){
        const a=at(i,sign*.61,-.42),b=at(i+4,sign*.61,-.42);
        a.y=Math.min(2.97,w.height(a.x,a.z)-.28);
        b.y=Math.min(2.97,w.height(b.x,b.z)-.28);
        track.beam(a,at(i,sign*.52,-.4),.22,.24,0x814b2c);
        if(extended){
          track.beam(a,at(i+4,sign*.53,-.43),.112,.13,0x996244);
          track.beam(b,at(i,sign*.53,-.43),.112,.13,0x75432e);
          if(sign===1)track.beam(at(i,-.84,-.46),at(i,.84,-.46),.2,.16,0x925534);
        }
      }
      if(bridge){
        track.beam(at(i,sign*.87,-.16),at(i+1,sign*.87,-.16),.23,.14,0xb57949);
        if(i%2===0)track.beam(at(i,sign*.95,-.23),at(i,sign*.95,.34),.074,.074,darkWood);
        track.beam(at(i,sign*.95,.31),at(i+1,sign*.95,.31),.075,.08,0x9e602f);
      }
    }
  }
  // Small brass lanterns mark distance along the tunnel. A single moving
  // light follows the engine to keep the lighting cost independent of length.
  const lanternGlass=new T.MeshBasicMaterial({color:0xffda77})
  for(let i=0;i<count;i+=9){
    const p=at(i,0,0)
    if(p.z>0||w.height(p.x,p.z)<5.7)continue
    const s=i%2?1:-1
    let bulb=new T.Mesh(new T.CylinderGeometry(.07,.07,.22,8),lanternGlass)
    bulb.position.copy(at(i,s*1.057,1.53));line.add(bulb)
    for(let h of [1.4,1.66]){const q=at(i,s*1.057,h);track.add(cyl,0x805129,q.x,q.y,q.z,.105,.055,.105)}
    track.beam(at(i,s*1.05,1.66),at(i,s*1.34,1.66),.06,.06,iron)
  }
  const head=new T.PointLight(0xffbe68,0,6.5);w.scene.add(head)
  track.finish();
  const train=[],rods=[];
  for(let j=0;j<3;j++){
    const car=new T.Group();car.name=['Sunbird','Marigold','Kingfisher'][j];
    train.push(car);w.scene.add(car);
    const {add,finish,beam}=parts(car),body=j===2?0x087f72:scarlet;
    const box=(...args)=>add(cube,...args);
    box(ink,0,.41,0,.83,.22,2.67);
    box(wine,0,.52,0,1.15,.16,2.76);
    box(iron,0,.37,-1.48,.2,.12,.5);
    for(const side of [-1,1]){
      for(const z of j?[-.97,-.55,.55,.97]:[-.88,-.19,.5,1.04]){
        const r=j?.199:z>1?.19:.283;
        add(cyl,ink,side*.43,r,z,r,.147,r,faceX);
        add(cyl,j?iron:scarlet,side*.505,r,z,r*.82,.029,r*.82,faceX);
        add(cyl,brass,side*.527,r,z,.072,.057,.072,faceX);
      }
      if(!j){
        const rod=new T.Mesh(cube,new T.MeshStandardMaterial({color:0xe0cfaa,metalness:.33}));
        rod.scale.set(.064,.065,1.54);rod.position.x=side*.557;
        car.add(rod);rods.push(rod);
      }
      box(brass,side*.57,.54,0,.034,.039,2.73);
    }
    if(!j){
      // Firebox, curved boiler, brass hoops, domes and flared stack.
      add(cyl,scarlet,0,1,.27,.425,1.76,.425,faceZ);
      for(const z of [-.42,.03,.57,1.01])add(cyl,brass,0,1,z,.439,.045,.439,faceZ);
      add(cyl,ink,0,1,1.18,.435,.23,.435,faceZ);
      add(cyl,brass,0,1,1.31,.348,.045,.348,faceZ);
      add(cyl,iron,0,1,1.34,.307,.045,.307,faceZ);
      add(cyl,cream,0,1,1.38,.126,.072,.126,faceZ,lamps);
      add(cyl,ink,0,1.51,.93,.127,.36,.127);
      add(flare,ink,0,1.78,.93,.24,.26,.24);
      add(cyl,brass,0,1.91,.93,.245,.045,.245);
      add(cyl,ink,0,1.947,.93,.211,.037,.211);
      for(const z of [-.19,.33]){
        add(cyl,brass,0,1.45,z,.16,.17,.16);
        add(round,brass,0,1.53,z,.16,.13,.16);
      }
      box(scarlet,0,.87,-.91,1.09,.56,.90);
      box(cream,0,1.134,-.91,1.12,.063,.94);
      box(glass,0,1.51,-.91,1.025,.71,.82,identity,lamps);
      for(const side of [-1,1]){
        for(const z of [-1.33,-.9,-.49])box(scarlet,side*.52,1.50,z,.085,.69,.084);
        box(brass,side*.439,1.08,.31,.044,.044,1.57);
        add(cyl,iron,side*.435,.586,.92,.14,.43,.14,faceZ);
        add(cyl,brass,side*.435,.586,1.14,.14,.03,.14,faceZ);
      }
      box(ink,0,1.887,-.91,1.30,.128,1.11);
      box(iron,0,1.966,-.91,.95,.064,1.11);
      box(scarlet,0,.235,1.535,1.18,.084,.09);
      for(let x=-.5;x<=.501;x+=.2)beam(new V(x,.25,1.54),new V(x,.54,1.34),.07,.07,scarlet);
    } else {
      box(body,0,.86,0,1.125,.60,2.56);
      box(cream,0,1.41,0,1.122,.64,2.56);
      box(body,0,1.735,0,1.165,.098,2.66);
      box(ink,0,1.831,0,1.266,.137,2.75);
      box(iron,0,1.93,0,1,.076,2.75);
      for(const side of [-1,1]){
        for(let k=-2;k<=2;k++){
          box(glass,side*.563,1.414,.49*k,.031,.438,.364,identity,lamps);
          box(body,side*.586,1.165,.49*k,.035,.039,.415);
        }
        box(brass,side*.565,.762,0,.03,.04,2.555);
        box(darkWood,0,1.162,side*1.285,.56,1.09,.053);
        box(glass,0,1.414,side*1.319,.42,.438,.031,identity,lamps);
      }
    }
    finish();
  }
  w.train=train[0];w.trainDir=new V();
  // Steam puffs travel with the breeze after emission. Fade near tunnel walls.
  const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
    new T.MeshStandardMaterial({color:0xfff9ee,transparent:true,opacity:.52,depthWrite:false}),20);
  cloud.frustumCulled=false;w.scene.add(cloud);
  const puff=new T.Object3D();
  function animate(t){
    lamps.emissiveIntensity=.078+1.55*(1-(w.day??1))**2;
    const s=station+(15-t)*speed;
    train.forEach((car,i)=>{
      const a=angle(s+i*2.997),d=dir(a);
      car.position.copy(pos(a));car.rotation.y=Math.atan2(d.x,d.z);
      if(!i){
        w.trainDir.copy(d)
        head.position.copy(car.position).addScaledVector(d,3.3);head.position.y+=1.55
        head.intensity=w.height(head.position.x,head.position.z)>4.1?5.4:1.6*(1-w.day)
      }
    });
    rods.forEach((rod,i)=>{
      const ph=s/.283+i*1.571;
      rod.position.y=.283+.129*Math.cos(ph);rod.position.z=-.19+.129*Math.sin(ph);
    });
    for(let i=0;i<cloud.count;i++){
      const age=(t+i*.128)%2.56,born=t-age,a=angle(s+age*speed),u=age/2.56;
      puff.position.copy(pos(a)).addScaledVector(dir(a),.93);
      const covered=w.height(puff.position.x,puff.position.z)>5.1;
      puff.position.x+=u*(1.36+.34*Math.cos(born*8));
      puff.position.y+=1.96+age*(1+.15*Math.sin(born*5));
      puff.position.z+=u*.45*Math.sin(born*7);
      puff.rotation.set(born*4,age,born);
      const r=covered?.0001:(.09+.44*Math.sqrt(u))*(1-u**3);
      puff.scale.set(r,r*.92,r*1.07);puff.updateMatrix();cloud.setMatrixAt(i,puff.matrix);
    }
    cloud.instanceMatrix.needsUpdate=true;
  }
  animate(0);w.update.push(animate);
}

