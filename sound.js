export function sound(w){
 let ac,bus,wind,sea,filter,last=0
 function tone(f,d,v,delay=0,end=f){
  if(!ac)return
  const t=ac.currentTime+delay,a=ac.createOscillator(),g=ac.createGain()
  a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+d)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.045);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  a.connect(g).connect(bus);a.start(t);a.stop(t+d)
 }
 w.whistle=()=>{for(let f of [392,493,587,784]){tone(f,1.9,.065,0,f*.96);tone(f,.76,.05,1.03,f*.97)}}
 w.chime=()=>{tone(660,.6,.06);tone(990,.5,.04,.08)}
 w.audio=()=>{
  if(!ac){
   ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination)
   let noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   wind=ac.createBufferSource();wind.buffer=noise;wind.loop=true;filter=ac.createBiquadFilter();filter.type='lowpass';sea=ac.createGain();wind.connect(filter).connect(sea).connect(bus);wind.start()
   w.update.push(t=>{
    let u=w.camera.position.y<0
    sea.gain.value=.064+.028*Math.sin(1.3*t)+.065*w.rain
    filter.frequency.value=u?210:840+270*Math.sin(t)+2500*w.rain
    if(t>last&&w.day>.6&&!u&&w.rain<.4){last=t+4+7*Math.random();tone(1820,.19,.017,0,2810);tone(2400,.23,.013,.21,1900)}
   })
  }
  ac.resume();w.audible=!w.audible;bus.gain.value=w.audible?.65:0
 }
}
