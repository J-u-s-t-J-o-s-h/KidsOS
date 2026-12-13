import * as T from 'three';

// A small botanical nursery. Build each species once, then instance entire plants.
export function flora(w) {
  let seed = 932472;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
  const {sin,cos,PI,hypot} = Math, tau=PI*2;
  const clock={value:0}, trees=[], growing=[], flowers=w.flowers=[];
  const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93});
  surface.onBeforeCompile = shader => {
    shader.uniforms.leafTime=clock;
    shader.vertexShader='attribute float leafFlex; uniform float leafTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      float phase=root.x*.84+root.z*.56+leafTime*1.93;
      float weight=max(position.y,0.);
      float bend=mix(.027,.159,leafFlex);
      vec3 breeze=vec3(.85,0.,.41)*(sin(phase)+.39*sin(phase*2.17+position.z))*bend*weight;
      transformed+=breeze*mat3(instanceMatrix);
    `);
  };
  function prototype(draw) {
    const pts=[],rgb=[],indices=[];
    function point(x,y,z,c,f=1) {
      pts.push(x,y,z); rgb.push(c.r*f,c.g*f,c.b*f); return pts.length/3-1;
    }
    // Stack horizontal rings with a shared axis, optionally scalloping their rims.
    function rings(x,y,z,sides,rows,c,rough=0,elongation=1) {
      const start=pts.length/3, phase=tau*rand();
      rows.forEach(([h,r,shade,dx=0,dz=0],j)=>{
        for(let i=0;i<sides;i++){
          const a=i*tau/sides, d=sin(a*3+phase)+.58*sin(a*5-phase)+.45*sin(a*8+phase);
          const rr=r*(1+rough*d);
          const m=point(x+dx+rr*cos(a),y+h+r*rough*d,z+dz+rr*elongation*sin(a),c,shade*(1+.07*sin(4*a+phase)));
          if(j){
            const k=start+j*sides+(i+1)%sides;
            indices.push(m-sides,m,k,k,k-sides,m-sides);
          }
        }
      });
    }
    function crown(x,y,z,r,h,color) {
      rings(x,y,z,13,[[-h,.002,.31],[-h*.7,r*.7,.53],[-h*.16,r,.78],[h*.46,r*.88,1],[h*.83,r*.55,1.12],[h,.002,1.25]],new T.Color(color),.125);
    }
    function blade(x,y,z,a,l,h,b,c,curve=.06) {
      const dx=cos(a),dz=sin(a);
      const q=point(x,y,z,c,.55);
      point(x+dx*l*.51-dz*b,y+h*.61+curve,z+dz*l*.51+dx*b,c,.97);
      point(x+dx*l*.51+dz*b,y+h*.61+curve,z+dz*l*.51-dx*b,c,.86);
      point(x+dx*l,y+h,z+dz*l,c,1.21);
      indices.push(q,q+1,q+2,q+2,q+1,q+3);
    }
    draw({rings,crown,blade});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();
    const items=[];
    return {g,items};
  }
  const wood=new T.Color(0x885332);
  const broad=(color,light,slim)=>prototype(({rings,crown})=>{
    rings(0,0,0,9,[[-.42,.31,.52],[.36,.17,.89],[1.15,.126,1,.09],[2.77,.036,.85,-.14]],wood,.055);
    for(let i=0;i<5;i++){
      const a=i*2.4, x=cos(a)*(slim?.34:.77),z=sin(a)*(slim?.34:.77),y=1.75+i*.22;
      rings(.05,.84,0,6,[[0,.086,.78],[.53,.081,1,x*.69,z*.69],[y-.84,.04,.85,x,z]],wood);
      crown(x,y+.28,z,slim?.54:.84,slim?1.1:.77,i%2?color:light);
      crown(x*1.48,y+.04,z*1.48,slim?.33:.49,.46,color);
    }
    crown(-.09,3.05,.11,slim?.67:1.04,slim?1.59:.88,light);
  });
  const fir=(color)=>prototype(({rings})=>{
    rings(0,0,0,8,[[-.44,.23,.5],[.47,.13,.94],[3.4,.035,.65]],wood,.06);
    for(let i=0;i<6;i++){
      const r=1.13-i*.126;
      rings(.025*i,.76+.5*i,0,21,[[-.13,.07,.32],[0,r,.66],[.15,r*.84,.9],[.51,r*.5,1.03],[1.16,.004,1.36]],new T.Color(color),.115);
    }
  });
  const pine=fir(0x24836a), spruce=fir(0x346a53), oak=broad(0x639d36,0x97bd39,false),
    maple=broad(0xe37d27,0xffbb37,false), poplar=broad(0x528930,0x7bb933,true);
  const wild=[0xfff8dc,0xffb819,0xff5a73,0xb591ff].map(color=>prototype(({rings,blade})=>{
    const petals=new T.Color(color),leaf=new T.Color(0x56972d);
    for(let i=0;i<3;i++){
      const a=i*2.4,x=.13*cos(a),z=.13*sin(a),h=.25+rand()*.22;
      rings(x,0,z,3,[[-.07,.013,.4],[h,.012,1]],leaf);
      blade(x,.07,z,a,.165,.11,.053,leaf);
      blade(x,.13,z,a+3,.123,.12,.041,leaf);
      for(let j=0;j<6;j++)blade(x,h,z,j*tau/6,.098,.028,.042,petals,.004);
      rings(x,h,z,6,[[0,.041,.98],[.045,.001,1.3]],new T.Color(0xff9900));
    }
  }));
  const tuft=prototype(({blade})=>{
    for(let i=0;i<10;i++){
      const a=i*2.4;
      blade(.12*cos(a),-.044,.12*sin(a),a,.06+rand()*.18,rand()*.2+.124,.026,new T.Color(i%2?0xa4c940:0x77a531),.006);
    }
  });
  const fern=prototype(({blade})=>{
    for(let i=0;i<16;i++)blade(0,-.05,0,i*2.4,.29+rand()*.37,.13+.47*rand(),.089,new T.Color(i%2?0x468c3d:0x84b337),.15);
  });
  const dummy=new T.Object3D();
  function pose(p,s=1){
    dummy.position.set(p.x,p.y,p.z);
    dummy.scale.set(p.scale*s,p.tall*s,p.scale*s);
    dummy.rotation.set(0,p.angle,0); dummy.updateMatrix();
    return dummy.matrix;
  }
  function add(proto,x,y,z,scale){
    const tint=new T.Color(1,.94+.06*rand(),.79+.21*rand()).multiplyScalar(.81+rand()*.32);
    const p={x,y,z,scale,tall:scale*(.89+.26*rand()),angle:rand()*tau,tint};
    const idx=proto.items.push(p)-1;
    if(proto.mesh){
      const m=proto.mesh;
      m.count=idx+1;
      m.setMatrixAt(idx,pose(p,.001));m.setColorAt(idx,tint);
      m.instanceColor.needsUpdate=true;m.instanceMatrix.needsUpdate=true;
      growing.push({proto,p,idx,time:0});
    }
    return p;
  }
  function tree(x,y,z,scale){
    const cool=z<0||y>4;
    const r=rand(), kind=r<(cool?.57:.19)?(rand()<.58?pine:spruce):r<.71?poplar:r<.945?oak:maple;
    trees.push(add(kind,x,y,z,scale));
  }
  const legal=(x,z,y)=>y>.83 && y<10.5 && !(z < -25 && Math.abs(x+5)<3) &&
    !(Math.abs(x-6)<2.25 && Math.abs(z)<1.72) && !w.clear(x,z);
  const treeClear=(x,z)=>Math.abs(hypot(x/24,(z+2)/16)-1)>.132 &&
    hypot(x+5,z+6)>8.3 && hypot(x-6,z)>3.5;
  const gentle=(x,z,y)=>Math.abs(y-w.height(x+.45,z))<.45 && Math.abs(y-w.height(x,z+.45))<.45;
  for(let i=0;i<3100;i++){
    const x=i<2450?rand()*64-32:rand()*15-24,z=i<2450?rand()*57-32:rand()*16-14,y=w.height(x,z);
    if(!legal(x,z,y)||!gentle(x,z,y)||!treeClear(x,z))continue;
    const west=hypot(x+16,z+6),east=hypot(x-15,z+8);
    const woodlot=west<10 || east<7 || z<-9;
    if(!woodlot && rand()>(z>9?.045:.095))continue;
    const scale=(.52+rand()*.68)*(z>10?.71:1);
    if(trees.some(p=>(p.x-x)**2+(p.z-z)**2<((west<9?.84:.96)*(p.scale+scale))**2))continue;
    tree(x,y,z,scale);
  }
  // Bake soft canopy occlusion on the terrain grid so trunks feel grounded
  // even at the lowest graphics setting with real-time shadows off.
  const grid=w.ground?.geometry?.attributes;
  if(grid?.color) {
    const {position:v,color:c}=grid,n=Math.sqrt(v.count),step=.255;
    if(Number.isInteger(n) && step>0)for(const p of trees){
      const i=Math.round(p.x/step+(n-1)/2),j=Math.round(p.z/step+(n-1)/2);
      const r=Math.ceil(2.2*p.scale/step);
      for(let a=Math.max(0,j-r);a<=Math.min(n-1,j+r);a++){
        for(let b=Math.max(0,i-r);b<=Math.min(n-1,i+r);b++){
          const k=a*n+b;
          const d=((v.getX(k)-p.x)**2+(v.getZ(k)-p.z)**2)/p.scale**2;
          const shade=.44*Math.exp(-d*1.14)+.32*Math.exp(-d*12);
          c.setXYZ(k,c.getX(k)*(1-shade),c.getY(k)*(1-.91*shade),c.getZ(k)*(1-.67*shade));
        }
      }
    }
    c.needsUpdate=true;
  }
  for(let i=0;i<18300;i++){
    const x=rand()*66-33,z=rand()*64-32,y=w.height(x,z);
    if(!legal(x,z,y)&&!(hypot(x+17,z+5)<3.95&&y<4.5))continue;
    const patch=sin(.8*x+sin(z*.5))+cos(.67*z+x*.2)+.47*sin(x*1.4-z);
    if(patch>.9 && z>-12 && y<5 && rand()<.65){
      const j=Math.floor((sin(.58*x)+cos(.65*z)+2)*.993);
      const p=add(wild[j],x,y,z,.63+.71*rand());
      flowers.push(new T.Vector3(x,y+.38*p.tall,z));
    } else if(patch>-.78 || rand()<.12){
      add(rand()<.081?fern:tuft,x,y,z,.56+rand()*.81);
    }
  }
  const species=[pine,spruce,oak,maple,poplar,...wild,tuft,fern];
  for(const proto of species){
    const {g,items}=proto;
    g.setAttribute('leafFlex',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(species.indexOf(proto)<5?0:1),1));
    const m=proto.mesh=new T.InstancedMesh(g,surface,items.length+128);
    m.count=items.length;m.receiveShadow=true;m.castShadow=species.indexOf(proto)<5;
    items.forEach((p,i)=>{m.setMatrixAt(i,pose(p));m.setColorAt(i,p.tint)});
    m.boundingSphere=new T.Sphere(new T.Vector3(0,5,0),47);
    w.scene.add(m);
  }
  w.plant=(x,z,type)=>{
    const y=w.height(x,z);
    if(!legal(x,z,y)||!gentle(x,z,y))return false;
    if(type==='tree'){
      if(!treeClear(x,z))return false;
      if(trees.some(p=>(p.x-x)**2+(p.z-z)**2<.93)||species.slice(0,5).some(p=>p.mesh.count>=p.mesh.instanceMatrix.count))return false;
      tree(x,y,z,.77+.2*rand());
    }else{
      const kind=wild[Math.floor(rand()*4)];
      if(kind.mesh.count+7>kind.mesh.instanceMatrix.count)return false;
      for(let j=0;j<7;j++){
        const xx=x+.09*j*cos(j*2.4),zz=z+.09*j*sin(j*2.4),h=w.height(xx,zz);
        if(legal(xx,zz,h))add(kind,xx,h,zz,1.42);
      }
      flowers.push(new T.Vector3(x,y+.49,z));
    }
    return true;
  };
  const flakes=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xf2bd48}),Math.min(trees.length,30));
  flakes.frustumCulled=false;
  w.scene.add(flakes);
  w.update.push((t,dt)=>{
    clock.value=t;
    for(let i=growing.length-1;i>=0;i--){
      const item=growing[i],{p,idx,proto}=item;
      item.time=Math.min(1,item.time+dt*.68);
      const k=item.time-1;
      proto.mesh.setMatrixAt(idx,pose(p,1+2.4*k*k*k+1.4*k*k));
      proto.mesh.instanceMatrix.needsUpdate=true;
      if(k===0)growing.splice(i,1);
    }
    for(let i=0;i<flakes.count;i++){
      const p=trees[i],u=(t*(.09+i*.001)+i*.618)%1;
      dummy.position.set(p.x+1.5*u+.38*sin(10*u+i),p.y+(1-u)*2.86*p.tall,p.z+.41*cos(14*u+i));
      dummy.rotation.set(17*u,i+12*u,8*u);
      dummy.scale.set(.079,.011,.039).multiplyScalar(Math.min(1,(1-u)*8));
      dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix);
    }
    flakes.instanceMatrix.needsUpdate=true;
  });
}


