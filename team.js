import './team.css'

const names=['Apple','Pear','Orange']
function fruit(i){
 const body=['<path fill="#ff514d" d="M40 24C4 4 1 58 26 71Q32 74 40 71Q52 76 59 68C82 34 65 11 40 24Z"/>',
 '<path fill="#b7de48" d="M40 14C21 14 32 32 18 43C-7 83 85 83 62 43C47 29 58 14 40 14Z"/>',
 '<circle fill="#ffab29" cx="40" cy="45" r="28"/>'][i]
 return '<svg viewBox="0 0 80 80"><g stroke="#573c32" stroke-width="3" stroke-linecap="round">'+body+'<path d="M40 23Q41 17 36 7" fill="none"/><path fill="#57be69" d="M40 15Q42 1 60 6Q55 19 40 15Z"/></g><ellipse cx="26" cy="40" rx="4" ry="7" fill="#fff" opacity=".6"/></svg>'
}
const landscape='<svg class="hills" viewBox="0 0 800 400" preserveAspectRatio="none"><circle cx="698" cy="72" r="45" fill="#ffdf76"/><path fill="#fff" opacity=".8" d="M30 94q0-26 35-24a41 41 0 0 1 80 0q33 0 35 24Zm420 45q0-20 26-18a32 32 0 0 1 63 0q25 0 27 18Z"/><path fill="#71bcc0" d="M0 310Q80 110 220 300Q320 150 450 310Q680 75 800 286V400H0Z"/><path fill="#91d47c" d="M0 265Q180 225 410 340Q680 250 800 240V400H0Z"/><path fill="#50b58c" d="M0 310Q440 420 800 282V400H0Z"/></svg>'
const balloon='<svg viewBox="0 0 100 120"><g stroke="#683c42" stroke-width="4"><path fill="none" d="M26 58L40 100H60L74 58"/><path fill="#ff5e59" d="M36 81C-52-16 152-16 64 81Z"/><path fill="#ffdc77" d="M45 81C-1-16 101-16 55 81Z"/><rect x="32" y="92" width="36" height="23" rx="7" fill="#eb9847"/></g></svg>'
function move(el,[x,y]){
 el.style.left=(10+x*20)+'%';el.style.top=(12.5+y*25)+'%'
}
export function teamGame({ui,s,island,say,art,btn,node}){
 const sky=s==='sky',limit=sky?5:6
 const box=node('div',ui,'team '+s)
 const title=node('div',box,'teamtitle')
 title.textContent=sky?'Sky Rescue':'Picnic Pals'
 const stars=node('div',title,'stars')
 const scene=node('div',box,'teamScene')
 scene.innerHTML=landscape
 const status=node('div',box,'instruction'),controls=node('div',box,'teamtools')
 const field=node('div',scene,'teamfield')
 let ship,goal,order,guest,previous='',cue='',lastScore=-1
 if(sky){
  for(let i=0;i<20;i++)move(node('i',field,'dot'),[i%5,Math.floor(i/5)])
  ship=node('div',field,'ship');ship.innerHTML=balloon
  goal=node('div',field,'rescue');goal.innerHTML=art('duck')
 }else{
  guest=node('div',field,'guest')
  order=node('div',field,'order')
 }
 const badges=node('div',box,'jobBadges')
 btn(box,'Hear instructions','&#9835;',()=>say(cue),'repeat')
 const win=node('div',scene,'teamwin')
 win.hidden=true
 btn(win,'Play again','&#8635; Again',()=>island.action(s,-1))
 function sparkle(){
  for(let i=0;i<18;i++){
   const star=node('span',scene,'twinkle');star.textContent='★'
   star.style.left=Math.random()*95+'%';star.style.top=Math.random()*85+'%'
   star.style.animationDelay=Math.random()*.4+'s'
   setTimeout(()=>star.remove(),1400)
  }
 }
 status.textContent=island.full?'Both seats taken':'Connecting...'
 return d=>{
  const g=d.teams[s],n=g.score,paired=d.peer?.place===s,role=paired?(d.slot+n)%2:-1
  const sig=JSON.stringify([role,n,g.filled,d.rounds[s]])
  if(sky){
   move(ship,g.pos);move(goal,g.goal)
   for(const [j,b] of Array.from(badges.children).entries())b.classList.toggle('met',g.pos[j]===g.goal[j])
  }
  if(sig===previous)return
  previous=sig
  if(n>lastScore&&lastScore>=0)sparkle()
  lastScore=n
  stars.textContent='★'.repeat(n)+'☆'.repeat(limit-n)
  controls.replaceChildren()
  field.hidden=n===limit;win.hidden=!field.hidden
  if(field.hidden){
   badges.replaceChildren()
   win.dataset.msg=sky?'All ducks safe!':'Picnic time!'
   status.textContent=paired?'Great teamwork!':'You did it!'
   cue=paired?'teamwin':'yay';say(cue);return
  }
  const solo=role===-1
  badges.replaceChildren()
  if(paired){
   for(let j=0;j<2;j++){
    const style=role===j?island.style:d.peer.style
    const badge=node('div',badges,'jobBadge')
    badge.innerHTML=art(style[0]?'fox':'duck')+(sky?['↔','↕']:['●','123'])[j]
    badge.classList.toggle('met',sky?g.pos[j]===g.goal[j]:g.filled[j])
   }
  }
  const jobs=sky?['Left or right','Up or down']:['Pick the fruit','Count the fruit']
  const done=!sky&&!solo&&g.filled[role]
  status.textContent=solo?'Practice • Both jobs':done?'Great! Your friend’s turn':jobs[role]
  cue=solo?s:done?'ready':(sky?['across','height']:['pick','count'])[role]
  if(sky||solo||done||!g.filled.includes(true))say(cue)
  if(!sky){
   const [food,count]=g.orders[n]
   guest.innerHTML=art(['fox','duck','turtle','crab','whale','fish'][n])
   order.innerHTML=fruit(food).repeat(count+1)
  }
  for(const job of solo?[0,1]:[role]){
   const group=node('div',controls,'tools')
   if(!sky&&g.filled[job]){
    group.innerHTML='<strong>&#10003;</strong>';continue
   }
   for(let i=0;i<(sky?2:3);i++){
    const code=job*(sky?2:3)+i
    const label=sky?['Left','Right','Up','Down'][code]:job?'Count '+(i+1):names[i]
    const pic=sky?['←','→','↑','↓'][code]:job?'<span>'+('●'.repeat(i+1))+'</span><b>'+(i+1)+'</b>':fruit(i)
    const b=btn(group,label,pic,()=>{
     if(!sky&&g.orders[n][job]!==i){
      b.animate([{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'none'}],260)
      say(job?'trycount':'tryfruit')
      if(job)Array.from(order.children).forEach((f,j)=>f.animate([{transform:'translateY(0)'},{transform:'translateY(-23%)'},{transform:'translateY(0)'}],{duration:480,delay:900+550*j}))
      return
     }
     island.action(s,code)
    },'teamkey')
   }
  }
 }
}
