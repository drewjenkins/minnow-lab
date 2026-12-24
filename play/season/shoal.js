import {stateFrom,encode,styles,atlas,sprite,title} from './study.mjs'

const $=id=>document.getElementById(id)
const press=(button,on)=>button.setAttribute('aria-pressed',String(on))
const scene=new URLSearchParams(location.search).get('place')==='lake'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches,seconds=0,redraw=true,prev,visible=true
const ready=document.fonts.ready
function sync(s,label){
 document.title=label
 history.replaceState(null,'','#'+encode(s))
 if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
 redraw=true
}
function animate(paint,fps){
 const target=scene?$('lake'):$('studio')
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;prev=null})
 observer.observe(target)
 document.addEventListener('visibilitychange',()=>{prev=null})
 function tick(now){
  requestAnimationFrame(tick)
  if(document.hidden||!visible)return
  if(prev==null)prev=now
  if(!redraw&&(paused||now-prev<1000/fps-1))return
  if(!paused)seconds+=Math.min(.15,(now-prev)/1000)
  prev=now;redraw=false
  paint(seconds)
 }
 requestAnimationFrame(tick)
}
function pause(){
 paused=!paused;prev=null;redraw=true
}
async function living(){
 const {paint,sceneReady}=await import('./living.js')
 const s=stateFrom(location.hash,true)
 const g=$('water').getContext('2d',{alpha:false})
 const options=document.querySelectorAll('[data-light],[data-place]')
 $('lake').hidden=false
 function update(){
  options.forEach(b=>press(b,b.dataset.light===s.light||b.dataset.place===s.place))
  $('busy').hidden=s.place==='dock'
  press($('life'),s.life);press($('busy'),s.busy)
  $('pause').textContent=paused?'Play':'Pause'
  const label=[title(s.light),s.place==='lake'?(s.busy?'Big school':'Open water'):'Dock',s.life?'Details on':'Quiet'].join(' · ')
  $('description').textContent=label
  sync(s,'Minnow Lake · '+label)
 }
 for(const b of options)b.onclick=()=>{Object.assign(s,b.dataset);update()}
 $('busy').onclick=()=>{s.busy=!s.busy;update()}
 $('life').onclick=()=>{s.life=!s.life;update()}
 $('pause').onclick=()=>{pause();update()}
 const hide=()=>{
  const hidden=$('lake').classList.toggle('clean')
  press($('window'),hidden)
  $('window').setAttribute('aria-label',hidden?'Show controls':'Hide controls for a clean view')
  $('window').focus({preventScroll:true})
 }
 $('window').onclick=$('clean').onclick=hide
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('lake').classList.contains('clean'))hide()
 })
 update()
 // Decode the offscreen sheets before the single still frame in reduced motion.
 await Promise.all([ready,sceneReady(),document.fonts.load('700 8px Lake')])
 animate(t=>paint(g,t,s),24)
}
function picture(url){
 const img=new Image()
 img.src=url
 return img.decode().then(()=>img)
}
function button(el,label){
 const b=document.createElement('button')
 b.type='button'
 b.setAttribute('aria-label',label)
 const canvas=document.createElement('canvas')
 b.append(canvas,document.createTextNode(label))
 el.appendChild(b)
 return {b,g:canvas.getContext('2d')}
}
function bubbles(g,x,y){
 g.fillStyle='#b7f6e980';g.fillRect(x,y,2,1);g.fillRect(x-1,y+1,1,2)
 g.fillStyle='#fff8d96b';g.fillRect(x+2,y+1,1,2);g.fillRect(x,y+3,2,1)
}
function tank(g,sheet,record,frame,t,school){
 const {width:w,height:h}=g.canvas
 const grad=g.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,'#8cded1');grad.addColorStop(1,'#377fa6')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let i=0;i<21;i++){
  g.fillStyle=i%2?'#c7ffd653':'#fffccc5c'
  g.fillRect(i*71%w,i*179%h,i%5?1:3,1)
 }
 for(let i=0;i<4;i++)bubbles(g,i%2?9+i*3:w-11-i,Math.floor(h-(t*5+i*h*.3)%h))
 if(school){
  for(const [x,y,s,n] of [[.18,.39,.38,1],[.69,.24,.43,5],[.82,.64,.37,3],[.30,.76,.4,6],[.46,.52,.55,0]]){
   const dx=Math.round(Math.sin(t*.8)*6),dy=Math.round(Math.sin(t*1.9+n)*1.5)
   sprite(g,sheet,record.row,frame+n,w*x-dx,h*y+dy,s*w/144)
  }
 }else sprite(g,sheet,record.row,frame,w/2,h/2,2)
}
async function compare(){
 const response=await fetch('./season/wildlife.json')
 const {school:{records}}=await response.json()
 const s=stateFrom(location.hash,false,records)
 const files=await Promise.all([false,true].map(shiny=>Promise.all(styles.map(v=>picture(atlas(v,shiny))))))
 const captions=['Current sprites','Streamlined','Bold pixels','Pocket size']
 let active,frame=s.pose||0
 if(s.pose!==null)paused=true
 $('studio').hidden=false
 const poses=styles.map((id,i)=>{
  const {b,g}=button($('poses'),id==='current'?'Minnow':title(id))
  const hint=document.createElement('small')
  b.className='pose';hint.textContent=captions[i];b.append(hint)
  b.onclick=()=>{s.style=id;update()}
  return {g,b}
 })
 const resize=new ResizeObserver(entries=>{
  for(const {target,contentRect:box} of entries){
   if(!box.width||!box.height)continue
   target.width=192;target.height=Math.round(192*box.height/box.width)
   redraw=true
  }
 })
 for(const {g} of poses)resize.observe(g.canvas)
 const entries=records.map(record=>{
  const opt=document.createElement('option')
  opt.textContent=record.name;opt.value=record.id;$('species').append(opt)
  const {b,g}=button($('index'),record.name)
  g.canvas.width=96;g.canvas.height=40
  b.onclick=()=>{s.species=record.id;update();$('studio').scrollIntoView({block:'start'})}
  return {b,g}
 })
 function update(){
  const idx=records.findIndex(r=>r.id===s.species)
  active=records[idx]
  const p=styles.indexOf(s.style)
  const name=p===0?'Minnow':title(s.style)
  $('species').value=active.id
  $('count').textContent=(idx+1)+' / '+records.length
  $('play').textContent=paused?'Play':'Pause'
  s.pose=paused?frame:null
  poses.forEach(({b},i)=>press(b,p===i))
  press($('shiny'),s.shiny);press($('plain'),!s.shiny)
  press($('school'),s.school);press($('single'),!s.school)
  entries.forEach(({b,g},i)=>{
   press(b,idx===i)
   g.clearRect(0,0,96,40);g.imageSmoothingEnabled=false
   sprite(g,files[+s.shiny][p],records[i].row,0,48,20,1)
  })
  const label=[s.shiny?'Shiny '+active.name:active.name,name,paused?'Frame '+(frame+1)+'/8':'8 fps'].join(' · ')
  $('label').textContent=label
  sync(s,label+' · '+(s.school?'School':'Close-up'))
 }
 const jump=k=>{s.species=records[(records.indexOf(active)+k+records.length)%records.length].id;update()}
 $('species').onchange=e=>{s.species=e.target.value;update()}
 $('back').onclick=()=>jump(-1)
 $('next').onclick=()=>jump(1)
 $('plain').onclick=$('shiny').onclick=e=>{s.shiny=e.target.id==='shiny';update()}
 $('single').onclick=$('school').onclick=e=>{s.school=e.target.id==='school';update()}
 $('play').onclick=()=>{pause();update()}
 $('step').onclick=()=>{
  paused=true;frame=(frame+1)%8
  seconds=(Math.floor(seconds*8)+1)/8
  update()
 }
 seconds=frame/8
 update()
 animate(t=>{
  frame=Math.floor(t*8)%8
  poses.forEach(({g},i)=>{
   g.imageSmoothingEnabled=false
   tank(g,files[+s.shiny][i],active,frame,t,s.school)
  })
 },30)
}
;(scene?living():compare()).catch(error=>{$('error').hidden=false;console.error(error)})
