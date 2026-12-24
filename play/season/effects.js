import {$,image} from './lake.js'
import {sceneReady,paint} from './living.js'
import {shoreline} from './shoreline.js'
import {makeTackle} from './tackle.js'
import {looks,feedback} from './landing-effects.mjs'
import {Session,settings,styles,tag,fields} from './effects-session.mjs'

const o=settings(location.hash)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('lake'),canvas=stage.querySelector('canvas'),out=canvas.getContext('2d')
const fish=image('/minnow-lab/play/season/MinnowFish.png')
const shore={hills:image('season/shores/MinnowHills.png'),islands:image('season/shores/MinnowIslands.png'),cols:5}
const scenery=shoreline(()=>shore,()=>4)
function layer(){
  const el=document.createElement('canvas')
  el.width=480;el.height=270
  const g=el.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
}
const lake=layer(),fx=layer(),rig=layer(),tackle=makeTackle(rig,fish,o,reduced)
const titles={compare:'Compare',mix:'Blend',off:'Off'}
const name=id=>titles[id]||looks[id][1]
const paid=n=>n.toLocaleString('en-US')+'g'
const accent={snap:'#85ffbd',splash:'#8bffff',coins:'#ffcf58',comet:'#aff8dd',mix:'#ffdd80',off:'#bdd2d9'}
let now=0,prev,session=new Session(o,0),paused=reduced.matches,slow=false,holding=null,loaded=false
const font=(size)=>'700 '+size+'px Minnow,monospace'

// The scene, actors and timing are painted once. Only the event layer differs.
function drawLook(id,state,index){
  const grid=o.style==='compare',unit=grid?2:3
  const dx=grid?index%2*640:0,dy=grid?Math.floor(index/2)*360:0
  const crop=grid?[58,49,320,180]:[0,0,480,270]
  const w=crop[2]*unit,h=crop[3]*unit
  fx.clearRect(0,0,480,270)
  feedback(fx,state,id,reduced.matches)
  out.save()
  out.translate(dx,dy)
  out.drawImage(lake.canvas,...crop,0,0,w,h)
  // Leave the fish in front of the trail and the timing flash above the gauge.
  if(state.age<0)out.drawImage(rig.canvas,...crop,0,0,w,h)
  out.drawImage(fx.canvas,...crop,0,0,w,h)
  if(state.age>=0)out.drawImage(rig.canvas,...crop,0,0,w,h)
  // Keep the price separate from the burst, even in the cropped comparison.
  const age=state.age,receipt=session.practice.haul.credit
  if(receipt&&age>=0&&age<1050){
    out.save()
    out.globalAlpha=Math.min(1,(1050-age)/280)
    const y=grid?34:100
    out.translate(w*(grid?.768:.493),y-(reduced.matches?0:Math.round(Math.min(1,age/940)*(grid?8:30))))
    out.lineJoin='round';out.textAlign='center'
    out.strokeStyle='#102238'
    const label=(msg,offset,color,size)=>{
      out.font=font(size);out.lineWidth=grid?5:8
      out.strokeText(msg,0,offset);out.fillStyle=color;out.fillText(msg,0,offset)
    }
    label('+'+paid(receipt.gold),0,'#fff6c0',grid?23:34)
    if(receipt.bonus)label('Perfect +'+paid(receipt.bonus),grid?23:36,'#91ffbc',grid?18:27)
    else if(receipt.late)label('Late +0g',grid?23:36,'#d4d6da',grid?18:27)
    out.restore()
  }
  if(grid){
    out.strokeStyle='#10263e';out.lineWidth=4;out.strokeRect(0,0,w,h)
    out.font=font(20)
    const text=name(id),width=49+Math.ceil(out.measureText(text).width)
    out.fillStyle='#0b243cf0';out.fillRect(13,13,width,35)
    out.fillStyle=accent[id];out.fillRect(17,17,25,27)
    out.fillStyle='#132139';out.fillText(looks[id][0],23,37)
    out.fillStyle='#fff2c6';out.fillText(text,49,37)
  }
  out.restore()
}

function draw(){
  if(!loaded)return
  const state=session.tick(now),p=session.practice,h=p.haul
  const t=reduced.matches?4:4+now/1000
  const progress=h.progress(now)
  paint(lake,t,{life:true,place:'lake',light:o.light,busy:o.density==='busy',landing:true,scenery})
  rig.clearRect(0,0,480,270)
  tackle.snapLines(h,progress)
  tackle.gear(t,progress,state.age,p.cast(now))
  tackle.gauge(now,h,state.age)
  state.details=o.accents==='on'
  if(o.style==='compare')styles.forEach((id,i)=>drawLook(id,state,i))
  else drawLook(o.style,state,0)
  const last=p.last
  const msg=last?(last.late?'Late':last.bonus?'Perfect':'Held')+'  ·  '+paid(last.total):''
  if($('result').textContent!==msg)$('result').textContent=msg
}

function sync(reset=false){
  if(reset){holding=null;session=new Session(o,now)}
  const w=o.style==='compare'?1280:1440
  if(canvas.width!==w){canvas.width=w;canvas.height=w*9/16}
  out.imageSmoothingEnabled=false
  for(const k of Object.keys(fields)){
    for(const b of document.querySelectorAll('[data-'+k+']'))b.setAttribute('aria-pressed',String(o[k]===b.dataset[k]))
    if($(k))$(k).checked=o[k]===fields[k][k==='accents'?0:1]
  }
  $('accents').disabled=o.style==='off'
  const manual=o.outcome==='manual',grid=o.style==='compare'
  stage.classList.toggle('manual',manual||!grid)
  $('pause').textContent=paused?'Play':'Pause'
  $('slow').setAttribute('aria-pressed',String(slow))
  $('help').textContent=manual?'Hold here or use Space. Release in green.':
    o.outcome==='held'?'Holding through the top. Base value only.':
    o.outcome==='late'?'Late release. Fast finish, no Perfect.':
    grid?'Same cast, four finishes. Pick a view to zoom in.':
    o.style==='mix'?'Quick flash, small splash, short trail.':
    o.style==='off'?'All extra particles off.':looks[o.style][2]
  $('note').textContent=manual?'Release early to retry. Choose Perfect to return to the demo.':
    'Hold Space to try a lift. Pause to compare the same frame. Bite & landing adds bubbles and a soft deck tap.'
  stage.setAttribute('aria-label',grid&&!manual?'Pick a close-up or hold Space to reel':'Hold to reel and release in green')
  document.title='Perfect Landing · '+[name(o.style),o.gear,o.light,o.outcome].join(' · ')
  const code=tag(o)
  if(location.hash!=='#'+code){
    history.replaceState(null,'','#'+code)
    if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
  }
  draw()
}

function move(stamp){
  if(!paused&&prev!==undefined&&stamp>prev)now+=Math.min(180,stamp-prev)*(slow?.5:1)
  prev=stamp
}
function frame(stamp){
  if(!document.hidden&&!paused){
    move(stamp);draw()
  }else prev=undefined
  requestAnimationFrame(frame)
}
for(const style of fields.style){
  const b=document.createElement('button')
  b.dataset.style=style;b.textContent=name(style)
  $('looks').appendChild(b)
}
for(const key of Object.keys(fields)){
  const change=value=>{
    const reset=['gear','outcome','speed'].includes(key)
    o[key]=value
    if(reset)paused=false
    sync(reset)
  }
  for(const b of document.querySelectorAll('[data-'+key+']'))b.onclick=e=>{
    change(b.dataset[key])
    // Space immediately after choosing Try it should reel, not click the button again.
    if(e.detail||b.dataset.outcome==='manual')stage.focus({preventScroll:true})
  }
  if($(key))$(key).onchange=e=>{
    const checked=key==='accents'?0:1
    change(fields[key][e.target.checked?checked:1-checked])
    if(!e.target.matches(':focus-visible'))stage.focus({preventScroll:true})
  }
}
function cancel(){
  if(holding!==null)session.practice.cancel(now)
  holding=null;prev=undefined
}
$('pause').onclick=()=>{cancel();paused=!paused;sync()}
$('replay').onclick=()=>{cancel();paused=false;sync(true)}
$('slow').onclick=()=>{slow=!slow;sync()}
function down(key,stamp){
  if(holding!==null||!loaded)return
  move(stamp)
  paused=false
  if(o.outcome!=='manual'){o.outcome='manual';sync(true)}
  if(session.practice.down(now))holding=key
  sync()
}
function up(key,stamp){
  if(holding!==key)return
  move(stamp)
  holding=null;session.practice.up(now);draw()
}
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault()
  stage.focus({preventScroll:true})
  if(o.style==='compare'&&o.outcome!=='manual'){
    const box=stage.getBoundingClientRect()
    o.style=styles[Number(e.clientX>box.x+box.width/2)+2*Number(e.clientY>box.y+box.height/2)]
    sync()
  }else{
    stage.setPointerCapture(e.pointerId)
    down(e.pointerId,e.timeStamp)
  }
}
stage.onpointerup=e=>up(e.pointerId,e.timeStamp)
stage.onpointercancel=stage.onlostpointercapture=e=>{if(holding===e.pointerId)cancel()}
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,button:focus-visible:not(#lake)'))return
  e.preventDefault()
  if(!e.repeat)down('key',e.timeStamp)
})
window.addEventListener('keyup',e=>{if(e.code==='Space'&&holding==='key'){e.preventDefault();up('key',e.timeStamp)}})
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',cancel)
window.addEventListener('message',e=>{
  if(e.source===parent&&e.origin===location.origin&&e.data?.type==='minnow-pause'){
    cancel();paused=true;sync()
  }
})
try{
  await Promise.all([sceneReady(),fish.decode(),shore.hills.decode(),shore.islands.decode(),document.fonts.load(font(20))])
  loaded=true;sync();stage.dataset.ready='yes';requestAnimationFrame(frame)
}catch(error){
  $('help').textContent='Could not load the lake. Reload to try again.'
  console.error(error)
}
