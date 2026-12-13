import './team.css'

const names=['Apple','Pear','Orange']
function fruit(i){
 const body=['<path fill="#ff514d" d="M40 24C4 4 1 58 26 71Q32 74 40 71Q52 76 59 68C82 34 65 11 40 24Z"/>',
 '<path fill="#b7de48" d="M40 14C21 14 32 32 18 43C-7 83 85 83 62 43C47 29 58 14 40 14Z"/>',
 '<circle fill="#ffab29" cx="40" cy="45" r="28"/>'][i]
 return '<svg viewBox="0 0 80 80"><g stroke="#573c32" stroke-width="3" stroke-linecap="round">'+body+'<path d="M40 23Q41 17 36 7" fill="none"/><path fill="#57be69" d="M40 15Q42 1 60 6Q55 19 40 15Z"/></g><ellipse cx="26" cy="40" rx="4" ry="7" fill="#fff" opacity=".6"/></svg>'
}
export function teamGame({ui,s,island,say,art,btn,node,w}){
 const sky=s==='sky',limit=sky?5:6
 const box=node('div',ui,'team '+s)
 const title=node('div',box,'teamtitle')
 title.textContent=sky?'Sky Rescue':'Picnic Pals'
 const stars=node('div',title,'stars')
 const scene=node('div',box,'teamScene')

 const status=node('div',box,'instruction'),controls=node('div',box,'teamtools')
 let previous='',cue='',lastScore=-1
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

   for(const [j,b] of Array.from(badges.children).entries())b.classList.toggle('met',g.pos[j]===g.goal[j])
  }
  w.stage.game(s,g)
  if(sig===previous)return
  previous=sig
  if(n>lastScore&&lastScore>=0)sparkle()
  lastScore=n
  stars.textContent='★'.repeat(n)+'☆'.repeat(limit-n)
  controls.replaceChildren()
  win.hidden=n!==limit
  if(!win.hidden){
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
    badge.innerHTML=art(['duck','fox','bunny','bear','cat'][style[0]])+(sky?['↔','↕']:['●','123'])[j]
    badge.classList.toggle('met',sky?g.pos[j]===g.goal[j]:g.filled[j])
   }
  }
  const jobs=sky?['Left or right','Up or down']:['Pick the fruit','Count the fruit']
  const done=!sky&&!solo&&g.filled[role]
  status.textContent=solo?'Practice • Both jobs':done?'Great! Your friend’s turn':jobs[role]
  cue=solo?s:done?'ready':(sky?['across','height']:['pick','count'])[role]
  if(sky||solo||done||!g.filled.includes(true))say(cue)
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
      return
     }
     island.action(s,code)
    },'teamkey')
   }
  }
 }
}
