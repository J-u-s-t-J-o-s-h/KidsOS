import * as T from 'three'
import {smooth,clamp} from './map.js'
export function atmosphere(w){
 const {scene,camera,sun}=w,C=x=>new T.Color(x)
 const hemi=new T.HemisphereLight(0xfffaff,0xf4c797,1.65), key=new T.DirectionalLight(0xffedbb,2)
 scene.add(hemi,key);key.castShadow=true;Object.assign(key.shadow.camera,{left:-39,right:39,top:39,bottom:-39,near:1,far:170})
 key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00025;key.shadow.normalBias=.025;key.shadow.radius=2
 scene.fog=new T.FogExp2(0xc3ebeb,.004)
 const U={s:{value:sun},h:{value:C(0)},zen:{value:C(0)},time:{value:0},cloud:{value:0},day:{value:1},arc:{value:0}}
 const sky=new T.Mesh(new T.SphereGeometry(320,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`
 varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 v; uniform vec3 h,zen,s;uniform float time,cloud,day,arc;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v);float y=max(.001,d.y);vec3 c=mix(h,zen,pow(min(y*1.4,1.),.55));
 float a=max(dot(d,s),0.); c+=vec3(1.,.63,.21)*(pow(a,12.)*.44+pow(a,220.)+smoothstep(.9991,.9994,a)*4.)*day;
 vec2 st=d.xz/(y+.28)*200.;c+=vec3(smoothstep(.996,1.,hash(floor(st)))*(1.-smoothstep(.02,.23,length(fract(st)-.5)))+smoothstep(.999,.9992,dot(d,-s)))*(1.-day);
 vec2 p=d.xz/(y+.028)*1.9+vec2(time*.019,0.);
 float b=n(p)*.57+n(2.3*p)*.25+n(5.*p)*.12+n(11.*p)*.06;
 float f=smoothstep(.59-cloud*.29,.75-cloud*.27,b)*smoothstep(.01,.2,y);
 c=mix(c,mix(h,vec3(.94,.95,1.)*(.03+day),.65)*(1.-cloud*.43),f);
 float r=(length(d.xy-vec2(.19,-.07))-.59)*48.;
 c+=arc*step(d.z,0.)*exp(-r*r*.36)*(.5+.5*cos(vec3(0.,2.,4.)+r*2.3))*.38;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 const coords=new Float32Array(3000*6),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(coords,3))
 const drops=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xd5f7ff,transparent:true,depthWrite:false}));scene.add(drops);drops.frustumCulled=false
 const lights=new T.Group();scene.add(lights)
 for(let i=0;i<85;i++){let x=24*Math.sin(i*542),z=18*Math.cos(i*9);let fire=new T.Mesh(new T.SphereGeometry(.048,5,4),new T.MeshBasicMaterial({color:0xffff8a}));fire.position.set(x,w.height(x,z)+.6,z);lights.add(fire)}
 w.hour=9.5;w.weather=0;w.auto=true;w.cycle=true
 let clouds=0,fog=0,rainbow=0
 w.update.push((t,dt)=>{
 if(w.cycle)w.hour=(w.hour+dt/20)%24
 let a=(w.hour-6)*Math.PI/12,alt=Math.sin(a),day=w.day=smooth(-.22,.28,alt),gold=Math.exp(-alt*alt*12)*day
 sun.set(Math.cos(a),alt,-.43+.82*alt).normalize()
 let state=w.auto?[0,1,2,1,0][Math.floor(t/56)%5]:w.weather,k=1-Math.exp(-dt*.85)
 clouds+=((state==2?1:state==1?.65:.05)-clouds)*k
 w.rain+=((state==2?1:0)-w.rain)*k
 fog+=((state==3?1:Math.exp(-((w.hour-6.7)**2))*.55)-fog)*k
 rainbow=state==2?w.rain:rainbow*Math.exp(-dt*.08)
 U.arc.value=rainbow*day*(1-w.rain);U.time.value=t;U.day.value=day;U.cloud.value=clouds
 key.position.copy(sun).multiplyScalar(day>.12?85:-85)
 key.color.copy(C(0x9ab8ff)).lerp(C(0xfff1cf),day).lerp(C(0xff984b),gold)
 key.intensity=(.61*(1-day)+day*(1.45+1.05*Math.max(0,alt)))*(1-.81*w.rain)
 hemi.color.copy(C(0x577de0)).lerp(C(0xe0f3ff),day);hemi.intensity=.68+day*.91-.27*w.rain
 hemi.groundColor.copy(C(0x6755a3)).lerp(C(0xffd6a8),day)
 U.h.value.copy(C(0x263967)).lerp(C(0xffb386),gold).lerp(C(0xd3f8ff),day*(1-gold)).lerp(C(0xa6baca),w.rain*day)
 U.zen.value.copy(C(0x040d28)).lerp(C(0x389fe3),day).lerp(C(0x9264a1),gold).lerp(C(0x617487),w.rain*day)
 sky.position.copy(camera.position)
 const wet=camera.position.y<-.05
 scene.fog.color.copy(wet?C(0x087b91):U.h.value);scene.fog.density=wet?.115:.0031+.006*w.rain+.013*fog
 sky.visible=!wet;scene.background=scene.fog.color
 lights.visible=day<.5
 if(lights.visible)lights.children.forEach((m,i)=>{m.position.y+=dt*.17*Math.sin(t+i);m.scale.setScalar(.7+.55*Math.sin(i+3*t))})
 drops.visible=w.rain>.01&&!wet
 if(drops.visible){drops.material.opacity=.32*w.rain;for(let i=0;i<3000;i++){
 let j=i*6,x=((i*311.37+t*2)%80)-40,y=32-(i*71.83+t*18)%32,z=i*13.867%80-40
 coords.set([x,y,z,x+.048,y-.48,z],j)}rg.attributes.position.needsUpdate=true}
 })
}
