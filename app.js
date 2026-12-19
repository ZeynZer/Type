const $ = id => document.getElementById(id)
const paths = {
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
 reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 letter:'M3 19 9 4l6 15M5 14h8M17 10q5-2 5 2v7m0-5q-7-1-5 4 2 2 5-1',
 lines:'M3 6h18M3 12h18M3 18h11',
 pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
 close:'M6 6l12 12M18 6 6 18',
 shuffle:'M3 6h3q2 0 4 3m4 6q2 3 4 3h3m-3-3 3 3-3 3M3 18h3c5 0 7-12 12-12h3m-3-3 3 3-3 3',
 keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
 clock:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4M12 10v4M18 8l2-2',
 speed:'M3 18a10 10 0 1 1 18 0zM12 14l5-6',
 cup:'M6 3h12v5a6 7 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v6M8 21h8',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
 volume:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))

// Perspective grid drawn at double resolution
const ctx=document.querySelector('canvas').getContext('2d')
function point(x,t){
 const u=x+110*t*Math.sin(x/370)
 const y=170+154*t+Math.sin(x/167+t*2)*47+Math.sin(x/315-t)*61-96*Math.pow((x-850)/850,2)
 ctx.lineTo(u,y)
}
for(let j=0;j<=32;j++){
 ctx.beginPath()
 for(let x=-120;x<=1840;x+=5) point(x,j/32)
 ctx.strokeStyle='rgba(179,245,65,'+(.63-j*.015)+')'
 ctx.stroke()
}
ctx.strokeStyle='#b4fe473b'
for(let x=-110;x<1840;x+=26){
 ctx.beginPath()
 for(let j=0;j<=32;j++) point(x,j/32)
 ctx.stroke()
}
const words='papillon soleil clavier fusée lumière cascade horizon rapide flèche musique vitesse étoile aventure orange voyage jardin sourire nuage tempête planète éclair forêt minute batterie chocolat montagne cristal puzzle voiture plage silence ballon liberté vélo défi victoire piano tonnerre diamant énergie océan tortue arc-en-ciel surprise souvenir courage moteur volcan rythme'.split(' ')
const phrases=['Le soleil se couche sur la mer','Chaque seconde compte','Je tape plus vite que mon ombre','La nuit porte conseil','On se retrouve à la gare','La pluie danse sur les vitres','Une étoile traverse le ciel','Demain je bats mon record','Tout vient à point à qui sait attendre','Il est temps de partir','Les vagues effacent nos traces','Un café et ça repart','Quelle belle journée !','Le vent se lève sur la ville']
const input=$('typing'), target=$('target'), modal=$('modal'), tabs=document.querySelectorAll('nav button')
let mode=0, goal=words[0], start=null, frame, done=false, count=0, audio, enabled=false
let data={records:{},runs:[],custom:''}
try{data=JSON.parse(localStorage.getItem('type-v1'))||data}catch{}
function save(){
 try{localStorage.setItem('type-v1',JSON.stringify(data))}catch{$('hint').textContent='Stockage indisponible sur cet appareil'}
}
const normalized=s=>s.normalize('NFC').replace(/[’‘]/g,"'").replace(/\s/g,' ').toLowerCase()
const key=()=>':'+normalized(goal)
const fmt=(n,d=2)=>n.toFixed(d).replace('.',',')
function beep(hz){
 if(!enabled)return
 const osc=audio.createOscillator(), gain=audio.createGain()
 osc.frequency.value=hz
 gain.gain.value=.05
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12)
 osc.connect(gain).connect(audio.destination)
 osc.start()
 osc.stop(audio.currentTime+.13)
}
$('sound').innerHTML=icon('mute')
$('sound').onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 enabled=!enabled
 $('sound').ariaPressed=String(enabled)
 $('sound').innerHTML=icon(enabled?'volume':'mute')
 beep(620)
}
function render(){
 const chars=Array.from(normalized(input.value).trimStart())
 const expected=Array.from(normalized(goal))
 let prefix=0
 while(prefix<expected.length && expected[prefix]===chars[prefix])prefix++
 count=expected.slice(0,prefix).filter(c=>/\p{L}/u.test(c)).length
 target.replaceChildren()
 Array.from(goal).forEach((letter,i)=>{
  const el=document.createElement('span')
  el.textContent=letter
  el.className=i<prefix?'good':i===chars.length?'caret':i<chars.length&&chars[i]!==expected[i]?'bad':''
  target.append(el)
 })
 if(start!==null)$('hint').textContent=prefix<chars.length?'Corrige la saisie pour terminer.':'Continue comme ça !'
}
function stats(seconds){
 $('timer').textContent=fmt(seconds)
 $('speed').textContent=fmt(seconds?count/seconds:0,1)
}
function tick(){
 stats((performance.now()-start)/1000)
 frame=requestAnimationFrame(tick)
}
function reset(focus=false){
 cancelAnimationFrame(frame)
 start=null
 done=false
 input.readOnly=false
 input.value=''
 target.classList.toggle('long',goal.length>14)
 target.style.fontSize=goal.length>14?'':'min(82px,'+Math.min(11,136/goal.length)+'vw)'
 $('status').textContent='Prêt'
 $('hint').textContent='Le chrono démarre à la première lettre.'
 $('best').textContent=data.records[key()]?fmt(data.records[key()]):'—'
 render()
 stats(0)
 if(focus)input.focus()
}
function check(event){
 if(done)return
 const now=performance.now()
 if(start===null && input.value){
  start=now
  $('status').textContent='En cours'
  frame=requestAnimationFrame(tick)
 }
 render()
 if(event.isComposing||normalized(input.value.trim())!==normalized(goal))return
 cancelAnimationFrame(frame)
 done=true
 input.readOnly=true
 input.blur()
 const seconds=(now-start)/1000
 stats(seconds)
 if(!seconds){
  $('status').textContent='Hors chrono'
  $('hint').textContent='Saisie en une fois. Recommence pour te chronométrer.'
  return
 }
 const record=!data.records[key()]||seconds<data.records[key()]
 if(record)data.records[key()]=seconds
 $('best').textContent=fmt(data.records[key()])
 $('status').textContent=record?'Nouveau record !':'Bravo !'
 $('hint').textContent='Terminé ! Rejoue avec ↻ ou change de texte.'
 data.runs.unshift({goal,mode,seconds})
 data.runs.length=Math.min(50,data.runs.length)
 save()
 beep(record?880:660)
}
input.oninput=check
input.oncompositionend=check
input.onpaste=e=>e.preventDefault()
input.ondrop=e=>e.preventDefault()
input.onclick=()=>{if(done)reset(true)}
target.parentElement.onclick=e=>{
 if(!e.target.closest('button'))done?reset(true):input.focus()
}
$('retry').onclick=()=>reset(true)
function choose(m,text,focus=false){
 mode=m
 goal=text.normalize('NFC')
 tabs.forEach((tab,i)=>tab.ariaPressed=String(i===m))
 $('next').innerHTML=mode===2?icon('pen')+'Modifier':icon('shuffle')+'Changer'
 reset(focus)
}
function change(m){
 if(m===2){
  openModal(true)
  return
 }
 const pool=(m?phrases:words).filter(s=>s!==goal)
 choose(m,pool[Math.floor(Math.random()*pool.length)])
}
tabs.forEach((tab,i)=>tab.onclick=()=>change(i))
$('next').onclick=()=>change(mode)
function openModal(edit){
 $('title').textContent=edit?'Texte perso':'Historique'
 $('custom').hidden=!edit
 $('list').replaceChildren()
 $('draft').value=mode===2?goal:data.custom
 if(!edit){
  $('list').textContent=data.runs.length?'Rejoue une tentative':'Tes résultats apparaîtront ici.'
  for(const run of data.runs){
   const button=document.createElement('button'), score=document.createElement('span')
   button.textContent=run.goal
   score.textContent=fmt(run.seconds)+' s'
   button.append(score)
   button.onclick=()=>{modal.close();choose(run.mode,run.goal,true)}
   $('list').append(button)
  }
 }
 modal.showModal()
 if(edit)$('draft').focus()
}
$('historyBtn').onclick=()=>openModal(false)
$('closeBtn').onclick=()=>modal.close()
$('draft').oninput=()=> $('draft').setCustomValidity('')
$('custom').onsubmit=e=>{
 e.preventDefault()
 const s=$('draft').value.trim().replace(/\s+/g,' ')
 if(Array.from(s).length<2){
  $('draft').setCustomValidity('Entre au moins deux caractères.')
  $('draft').reportValidity()
  return
 }
 data.custom=s
 modal.close()
 choose(2,s,true)
 save()
}
reset()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
// Keep the controls in place while the software keyboard is open.
for(const id of ['retry','next']){
 $(id).onmousedown=e=>e.preventDefault()
 $(id).ontouchstart=e=>{
  if(document.activeElement===input && e.cancelable){
   e.preventDefault()
   $(id).click()
  }
 }
}
