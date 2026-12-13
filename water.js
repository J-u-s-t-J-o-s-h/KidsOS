import * as T from 'three';

export function water(w) {
  let seed = 782;
  const rnd = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0)/4294967296);
  const texSize=256, data=new Uint8Array(texSize*texSize*4);
  // Tileable multiscale noise, baked once for both waves and reef caustics.
  for(let c=0;c<4;c++){
    const n=[9,13,24,51][c], field=Array.from({length:n*n},rnd);
    const get=(x,y)=>field[(x%n)+n*(y%n)], ease=t=>t*t*(3-2*t);
    for(let i=0;i<texSize*texSize;i++){
      let x=i%texSize*n/texSize,y=Math.floor(i/texSize)*n/texSize;
      const a=Math.floor(x),b=Math.floor(y),f=ease(x-a),g=ease(y-b);
      data[i*4+c]=255*((get(a,b)*(1-f)+get(a+1,b)*f)*(1-g)+(get(a,b+1)*(1-f)+get(a+1,b+1)*f)*g);
    }
  }
  const map=new T.DataTexture(data,texSize,texSize);
  map.wrapS=map.wrapT=T.RepeatWrapping; map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipMapLinearFilter; map.generateMipmaps=map.needsUpdate=true;
  const rings=Array.from({length:8},()=>new T.Vector3(0,0,-100));
  let next=0;
  const U={haze:{value:new T.Color(0xbceaff)},density:{value:.004},clock:{value:0},lightness:{value:1},sunDir:{value:new T.Vector3()},rain:{value:0},waves:{value:map},rings:{value:rings}};
  w.ripple=(x,z)=>rings[next++%rings.length].set(x,z,U.clock.value);
  const vertexShader=`
    attribute float bed;
    varying vec3 p;
    varying float depth;
    uniform float clock;
    void main(){
      p=position;
      float t=clock;
      float swell=sin(p.z*1.8+p.x*.48-t*1.6)+.59*sin(p.x*2.55-p.z*.88+t*2.02);
      p.y+=swell*(OCEAN==1?.05:.017);
      depth=p.y-bed;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
  const fragmentShader=`
    varying vec3 p;
    varying float depth;
    uniform float clock,lightness,rain;
    uniform vec3 sunDir,rings[8],haze; uniform float density;
    uniform sampler2D waves;
    void main(){
      vec3 view=normalize(cameraPosition-p);
      float t=clock,dist=length(cameraPosition-p);
      vec2 q=p.xz;
      #if RIVER == 1
        q.y-=t*1.8;
      #endif
      vec4 a=texture2D(waves,q*vec2(.081,.155)+vec2(.031,-.058)*t);
      vec4 b=texture2D(waves,q.yx*.268+vec2(.037,.079)*t+.034*a.xy);
      vec2 slope=(a.xy-.5)*.23+(b.xy-.5)*.125+(a.zw-.5)*.068;
      float pulse=0.;
      for(int i=0;i<8;i++){
        float age=t-rings[i].z;
        if(age>=0.&&age<3.2){
          vec2 r=p.xz-rings[i].xy;
          float len=length(r),s=len-age*1.5;
          float wave=cos(s*18.)*exp(-s*s*7.)*(1.-age/3.2);
          slope+=.42*wave*r/max(len,.01);
          pulse+=max(0.,wave);
        }
      }
      vec3 normal=normalize(vec3(slope.x,1.,slope.y));
      vec3 refl=reflect(-view,normal);
      float f=pow(1.-clamp(abs(dot(normal,view)),0.,1.),3.);
      float d=max(0.,depth+(a.z+b.x-1.)*.22);
      vec3 color=mix(vec3(.11,.87,.70),vec3(.005,.47,.51),smoothstep(.05,3.6,d));
      color=mix(color,vec3(.004,.258,.36),smoothstep(2.,9.,d));
      #if OCEAN == 0
        color=mix(vec3(.14,.74,.49),vec3(.006,.29,.34),smoothstep(.0,2.,d));
      #endif
      float caustic=1.-smoothstep(.0,.079,abs(a.x+b.r*.38-.68));
      color+=caustic*.085*exp(-d*.48);
      vec3 sky=mix(haze,vec3(.07,.44,.76),smoothstep(0.,1.,refl.y));
      color=mix(color,sky,.06+.66*f);
      float shine=max(dot(refl,sunDir),0.);
      vec3 glints=vec3(1.,.86,.53)*(pow(shine,160.)*2.2+pow(shine,22.)*.28);
      glints+=vec3(.75,.96,1.)*smoothstep(1.63,1.91,a.z+b.y)*.68;
      float edge=.19+.15*sin(2.25*t+a.r*3.)+.19*b.x;
      float foam=(1.-smoothstep(edge-.16,edge+.08,d))*smoothstep(.28,1.09,a.w+b.g);
      foam+=.66*(1.-smoothstep(.02,.115,abs(d-edge-.31)))*smoothstep(.92,1.42,a.y+b.b);
      #if RIVER == 1
        foam+=.24*smoothstep(1.16,1.68,texture2D(waves,q*vec2(.67,.087)).r+b.g);
      #endif
      #if OCEAN == 0
        foam+=.7*(1.-smoothstep(.4,2.55,length((p.xz-vec2(-5.,-11.3))*vec2(.8,1.))))*(a.x+b.y);
      #endif
      foam+=rain*.34*smoothstep(.8,.95,b.a)+pulse*.75;
      color=mix(color,vec3(.91,1.,1.),clamp(foam,0.,1.));
      float alpha=mix(.43,1.,smoothstep(0.,5.,d));
      alpha=clamp(alpha+.38*f+foam*.57,.34,1.);
      if(view.y<0.){color=mix(vec3(.37,.93,.84),vec3(.01,.36,.46),f);alpha=.57;}
      #if RIVER == 1
        alpha*=1.-smoothstep(31.,34.,p.z);
      #endif
      color=mix(color,vec3(.31,.44,.52),rain*.57);
      color=mix(color,vec3(.81,.395,.17),.23*exp(-12.*sunDir.y*sunDir.y)*lightness);
      color=(color+glints*lightness)*mix(vec3(.022,.062,.127),vec3(1.),lightness);
      float mistAmount=1.-exp(-density*density*dist*dist);
      color=mix(color,haze,max(mistAmount,smoothstep(92.,201.,dist)));
      gl_FragColor=vec4(color,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  function surface(kind,n,m,point){
    const g=new T.PlaneGeometry(1,1,n,m),pos=g.attributes.position,bed=[];
    for(let i=0;i<pos.count;i++){
      const [x,y,z]=point(i%(n+1)/n,Math.floor(i/(n+1))/m);
      pos.setXYZ(i,x,y,z); bed.push(w.height(x,z)-Math.min(8,Math.max(0,Math.hypot(x,z)-40)*.4));
    }
    g.setAttribute('bed',new T.Float32BufferAttribute(bed,1));
    const mat=new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,defines:{OCEAN:+(kind==='ocean'),RIVER:+(kind==='river')},transparent:true,depthWrite:false,side:T.DoubleSide});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);mesh.name=kind; mesh.renderOrder=3;w.scene.add(mesh);
  }
  const expand=u=>{let a=(u-.5)*110;return a+Math.sign(a)*Math.pow(Math.max(0,Math.abs(a)-45),2)*3;};
  surface('ocean',246,246,(u,v)=>[expand(u),0,expand(v)]);
  surface('lake',112,34,(u,v)=>[-5+7.28*v*Math.cos(6.2831853*u),2.55,-6+7.28*v*Math.sin(6.2831853*u)]);
  surface('river',18,165,(u,v)=>{const begin=-6+Math.sqrt(7.28**2-((u-.5)*3.86+.1)**2)-.028,z=begin+v*(33-begin);return [w.river(z)+(u-.5)*3.86,w.level(z)+.009,z]});
  // The curtain curves away from the lip, then accelerates vertically.
  const curtain=new T.PlaneGeometry(1,1,64,43), cp=curtain.attributes.position;
  for(let i=0;i<cp.count;i++){
    const u=cp.getX(i),v=.5-cp.getY(i);
    cp.setXYZ(i,-5+u*(2.7+.35*v+.09*Math.sin(23*v)),10.07-7.7*v*v+Math.sin(u*22)*.043,-14.38+3.08*v+.083*Math.cos(u*39)+.09*Math.sin(22*u+5*v));
  }
  const fallsMat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
    varying vec2 v;
    uniform float clock;
    void main(){
      v=uv;
      vec3 p=position;
      p.z+=.043*sin(uv.y*26.+clock*8.+uv.x*13.);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:`
    varying vec2 v;
    uniform float clock,lightness;
    uniform sampler2D waves;
    void main(){
      vec4 a=texture2D(waves,vec2(v.x*1.3,v.y*.44+clock*.39));
      vec4 b=texture2D(waves,vec2(v.x*.67+.025*a.y,v.y*.23+clock*.32));
      float fleck=smoothstep(.55,1.5,a.b+b.r)+.48*smoothstep(.3,.5,abs(v.x-.5))+.46*smoothstep(.7,1.,1.-v.y);
      vec3 col=mix(vec3(.076,.56,.68),vec3(.97,1.,1.),clamp(fleck,0.,1.));
      gl_FragColor=vec4(col*mix(vec3(.06,.12,.21),vec3(1.),lightness),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  w.scene.add(new T.Mesh(curtain,fallsMat));
  const obj=new T.Object3D(), tint=new T.Color();
  function batch(geometry,mat){
    const records=[];
    return {
      place(x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0){
        obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(rx,ry,rz);obj.updateMatrix();
        records.push([obj.matrix.clone(),new T.Color(c)]);
      },
      bake(){
        const mesh=new T.InstancedMesh(geometry,mat,records.length);
        records.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
        mesh.receiveShadow=true;w.scene.add(mesh);return mesh;
      }
    }
  }
  const stone=batch(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,flatShading:true}));
  for(let s of [-1,1]){
    for(let i=0;i<11;i++){
      let y=2.86+i*.6;
      stone.place(-5+s*(1.87+.43*rnd()),y,-12.05-.17*i,.72+rnd()*.51,.77+rnd(),.76+rnd()*.36,i%3?0x857566:0x69645e,.18*rnd(),rnd()*2,s*rnd()*.25);
    }
  }
  for(let i=0;i<95;i++){
    let a=rnd()*6.28, r=6.79+rnd()*.3, x=-5+r*Math.cos(a),z=-6+r*Math.sin(a),h=w.height(x,z);
    if(h>3.6||h<1.89||Math.abs(x-w.river(z))<1.9&&z>-2)continue;
    let s=.095+.38*rnd()**2;
    stone.place(x,h,z,s,.68*s,.82*s,i%2?0x877c6a:0xb1a384,rnd(),rnd(),rnd());
  }
  stone.bake().castShadow=true;
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xe5fffb}),119);
  spray.frustumCulled=false;w.scene.add(spray);
  const droplets=Array.from({length:spray.count},()=>[rnd(),rnd(),rnd(),rnd()]);
  // A diffuse bank of spray, with a soft falloff at the particle boundary.
  const cloud=new T.BufferGeometry(), points=[];
  for(let i=0;i<38;i++)points.push(-6.45+rnd()*2.9,2.8+rnd()*.7,-11.1+rnd()*.98);
  cloud.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mist=new T.Points(cloud,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`uniform float clock;void main(){
      vec3 p=position;
      p.y+=.36*sin(clock*2.+p.x*5.+p.z*13.);
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=min(180.,1350./max(1.,-v.z));}`,
    fragmentShader:`uniform float lightness;void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(vec3(.86,.98,1.)*(.12+.88*lightness),.12*(1.-smoothstep(.02,.5,r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));
  mist.renderOrder=4; w.scene.add(mist);

  function reefMaterial(sway){
    const mat=new T.MeshStandardMaterial({roughness:.87,side:T.DoubleSide});
    mat.customProgramCacheKey=()=> 'reef'+sway;
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,U);
      shader.vertexShader='varying vec3 seabed; uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        seabed=(instanceMatrix*vec4(position,1.)).xyz;
        transformed.x+=${sway.toFixed(3)}*pow(max(0.,position.y+.5),2.)*sin(2.*clock+seabed.x+seabed.z*1.53);
      `);
      shader.fragmentShader='varying vec3 seabed; uniform float clock,lightness;uniform sampler2D waves;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 q=seabed.xz*.097+seabed.y*.03;
        vec4 a=texture2D(waves,q+.031*clock);
        vec4 b=texture2D(waves,q.yx-.019*clock+.044*a.rg);
        float shine=1.-smoothstep(.01,.098,abs(a.x+.38*b.y-.68));
        outgoingLight+=diffuseColor.rgb*vec3(.64,.94,1.)*lightness*(.21+.62*shine);
        #include <opaque_fragment>
      `);
    };
    return mat;
  }
  const hard=reefMaterial(0), rock=batch(new T.IcosahedronGeometry(1,1),hard),tips=batch(new T.IcosahedronGeometry(1,0),hard);
  const coral=batch(new T.CylinderGeometry(.58,1,1,7),hard);
  const frond=batch(new T.SphereGeometry(.5,7,6),reefMaterial(.94));
  const hues=[0xff7952,0xe65278,0xffb34e,0xff987c,0xbf64db,0xed515e];
  for(let i=0;i<111;i++){
    const a=rnd()*Math.PI*2,r=2.15+Math.pow(rnd(),1.36)*8.4,x=6+1.7*r*Math.cos(a),z=37+.76*r*Math.sin(a),y=w.height(x,z);
    if(y>-1.85||z>43)continue;
    const s=.34+rnd()*.8,base=y+s*.43, hue=hues[i%6];
    rock.place(x,y,z,s,s*.53,s*.73,i%2?0x429590:0x477578,.17,rnd()*6,.2);
    if(i%4===0){
      for(let j=0;j<11;j++){
        let h=s*(.56+rnd()*.9);
        frond.place(x+(rnd()-.5)*s,base+h*.35,z+(rnd()-.5)*s,.155,h,.045,j%2?0x4cb785:0x85cc65,rnd()*.6-.3,rnd()*6,rnd()*.74-.37);
      }
    }else if(i%4===1){
      for(let j=0;j<8;j++){
        let scale=(.24+rnd()*.42)*s;
        rock.place(x+(rnd()-.5)*s,base+j*.082*s,z+(rnd()-.5)*s,scale,.076*s,scale,tint.setHex(hue).multiplyScalar(.76+j*.066),.24*rnd(),rnd(),.23*rnd());
      }
    }else{
      const branch=(p,dir,h,b,level)=>{
        const center=p.clone().addScaledVector(dir,h*.5),end=p.clone().addScaledVector(dir,h);
        const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir));
        const c=tint.setHex(hue).lerp(new T.Color(0xffe1b0),.11*(2-level));
        coral.place(...center.toArray(),b,h*1.11,b,c,rot.x,rot.y,rot.z);
        if(level===0){tips.place(...end.toArray(),b*.67,b*.81,b*.67,c);return}
        for(let k of [-1,1])branch(end,new T.Vector3(dir.x+k*(.4+.53*rnd()),.74,dir.z+.5*rnd()-.25).normalize(),h*(.62+rnd()*.3),b*.72,level-1);
      };
      for(let k=-1;k<=1;k++)branch(new T.Vector3(x,base-.1,z+.21*k),new T.Vector3(.51*k,1,rnd()*.5-.25).normalize(),.43*s,.092*s,2);
    }
  }
  const reef=[rock.bake(),tips.bake(),coral.bake(),frond.bake()];
  const plankton=new T.BufferGeometry(),grains=[];
  for(let i=0;i<480;i++)grains.push(rnd()*30-9,-.65-rnd()*4,32+12*rnd());
  plankton.setAttribute('position',new T.Float32BufferAttribute(grains,3));
  const motes=new T.Points(plankton,new T.PointsMaterial({size:.034,transparent:true,opacity:.52,color:0xcffff5,depthWrite:false}));
  w.scene.add(motes);
  const reefCenter=new T.Vector3(6,0,37);
  w.update.push((t,dt)=>{
    if(w.scene.fog){U.haze.value.copy(w.scene.fog.color);U.density.value=w.scene.fog.density??.004}
    U.clock.value=t;U.lightness.value=w.day;U.sunDir.value.copy(w.sun);U.rain.value=w.rain;
    motes.position.set(.42*Math.sin(t*.52),.28*Math.sin(t*.67),.52*Math.cos(t*.39));
    motes.visible=w.camera.position.y<1;
    const far=w.camera.position.distanceToSquared(reefCenter)>68*68;
    for(const part of reef)part.visible=!far;
    droplets.forEach(([offset,a,b,c],i)=>{
      const f=(offset+t*(1.15+b*.56))%1;
      const fine=i>57,r=(fine?.029+.062*b:.17+.22*b)*(1-f*f);
      obj.position.set(-6.52+3.04*a+.48*(a-.5)*f,2.57+4*f*(1-f)*(fine?.22+1.15*c:.1+.28*c),-11.42+f*(.55+1.14*b));
      obj.scale.set(r,r*(fine?1.55:.9),r);obj.updateMatrix();spray.setMatrixAt(i,obj.matrix);
    });
    spray.instanceMatrix.needsUpdate=true;
  });
}


