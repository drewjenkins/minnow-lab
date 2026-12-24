import { $, image } from './lake.js'
import { paint, sceneReady } from './living.js'
import { makeTackle } from './tackle.js'
import { Haul, Practice, setups, decode, encode } from './landing.mjs'
import { skills, percent, bandPercent } from './landing-skills.mjs'

const options=decode(location.hash)
const lake=$('lake'),canvas=lake.querySelector('canvas'), g=canvas.getContext('2d')
const sheet=image('/minnow-lab/play/season/MinnowFish.png')
const gold=n=>n.toLocaleString('en-US')
const {min,max}=Math
const clamp=n=>min(1,max(0,n))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let practice,control=null,displayed=null
const {gear,gauge,ring,snapLines,burst}=makeTackle(g,sheet,options,reduced)
function refresh(){
  const {total,extra,hits,attempts,last}=practice
  $('total').textContent=gold(total)
  $('bonus').textContent=extra?'+'+gold(extra)+' bonus':''
  $('streak').textContent=hits+' / '+attempts
  displayed=last
  if(!last){
    const {count,gold:value}=practice.haul.payload
    $('readout').textContent=count+' fish  ·  '+gold(value)+' g'
    $('float').hidden=true
    return
  }
  $('float').textContent='+'+gold(last.gold)+'g'
  if(last.bonus||last.late){
    const detail=document.createElement('em')
    if(last.late)detail.className='late'
    detail.textContent=last.late?'Late +0g':'Perfect +'+gold(last.bonus)+'g'
    $('float').append(detail)
  }
  $('readout').textContent='Last lift  ·  '+(last.bonus?gold(last.gold)+' + '+gold(last.bonus)+' = ':'')+gold(last.total)+' g'
}
function setup(reset=false){
  if(!practice||reset)practice=new Practice(options)
  else practice.configure(options,performance.now())
  control=null
  refresh()
  for(const k of ['gear','speed','cue'])
    for(const el of document.querySelectorAll('[data-'+k+']'))el.setAttribute('aria-pressed',String(el.dataset[k]===options[k]))
  $('liftOption').hidden=options.gear!=='rod'
  $('lift').checked=options.lift
  $('pullOption').hidden=options.gear!=='rod'
  $('pull').checked=options.pull
  const preview=new Haul(options)
  preview.down(0)
  $('light').textContent=options.light==='sunset'?'Morning':'Sunset'
  $('speed').textContent=setups[options.speed].depth+' m  /  '+Number((preview.duration/1000).toFixed(2))+' s'
  const ring=options.cue==='ring'
  $('when').textContent=ring?'Release on contact.':'Green'
  $('rate').textContent='+'+percent(options)+'%'+(ring?'':' & speed')
  lake.setAttribute('aria-label','Hold to reel. '+(ring?'Release on contact.':'Release in green for a fast finish and extra gold.'))
  const effect=ring?'Original ring':bandPercent(options)+'% green band'
  $('upgrades').title='Perfect +'+percent(options)+'% · '+effect
  history.replaceState(null,'','#'+encode(options))
  document.title='Perfect Landing · '+[options.gear,options.cue,options.speed,'+'+percent(options)+'%',effect].join(' · ')
  if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
}
function draw(now){
  practice.tick(now)
  if(displayed!==practice.last)refresh()
  const haul=practice.haul, p=haul.progress(now), state=haul.phase
  const green=haul.green(now), active=state==='reel'||state==='grace'
  const age=haul.credit?max(0,now-haul.credit.at):-1, cast=practice.cast(now)
  const t=reduced.matches?0:now/1000
  paint(g,t,{life:true,place:'lake',light:options.light,busy:false,landing:true})
  snapLines(haul,p)
  gear(t,p,age,cast)
  if(!haul.ring)gauge(now,haul,age)
  else if(active||state==='ready')ring(p,green,active)
  burst(age,haul.hit)
  let msg=options.gear==='net'?'Hold to haul':'Hold to reel'
  if(state==='landed'){
    if(haul.held)msg='Let go to cast'
    else msg=practice.pending?'Ready to reel':'Casting…'
  }
  else if(state==='drop')msg='Hold to reel again'
  else if(green)msg='Release!'
  else if(active)msg='Reeling…'
  if($('hint').textContent!==msg)$('hint').textContent=msg
  $('action').hidden=state==='coast'||(state==='landed'&&!haul.held&&!cast)
  $('action').className=green?'good':active||cast>0?'reeling':''
  const elapsed=now-(practice.last?.at??-Infinity)
  $('float').hidden=elapsed>1700
  if(!$('float').hidden){
    $('float').style.transform='translate(-50%,'+(-50-(reduced.matches?0:clamp(elapsed/1200)*56))+'%)'
    $('float').style.opacity=String(clamp((1700-elapsed)/390))
  }
}
function begin(id,t){
  if(control===null&&practice.down(t))control=id
}
function end(id,t){
  if(id!==control)return
  control=null
  practice.up(t)
}
function cancel(){
  if(control===null)return
  control=null
  practice.cancel(performance.now())
}
lake.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault();lake.focus({preventScroll:true});lake.setPointerCapture(e.pointerId)
  begin(e.pointerId,e.timeStamp)
}
lake.onpointerup=e=>end(e.pointerId,e.timeStamp)
lake.onlostpointercapture=lake.onpointercancel=e=>{if(e.pointerId===control)cancel()}
lake.oncontextmenu=e=>e.preventDefault()
window.onblur=cancel
document.onvisibilitychange=()=>{if(document.hidden)cancel()}
window.onkeydown=e=>{
  if($('skills').open||e.code!=='Space'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('button:not(#lake),summary,input'))return
  e.preventDefault();if(!e.repeat)begin('space',e.timeStamp)
}
window.onkeyup=e=>{if(e.code==='Space'&&control==='space'){e.preventDefault();end('space',e.timeStamp)}}
for(const k of ['gear','speed','cue']){
  for(const el of document.querySelectorAll('[data-'+k+']'))el.onclick=()=>{
    options[k]=el.dataset[k]
    if(options.gear==='net')options.lift=options.pull=false
    setup();lake.focus({preventScroll:true})
  }
}
$('light').onclick=()=>{
  options.light=options.light==='morning'?'sunset':'morning'
  setup();lake.focus({preventScroll:true})
}
for(const key of ['lift','pull'])$(key).onchange=()=>{options[key]=$(key).checked;setup();lake.focus({preventScroll:true})}
$('reset').onclick=()=>{setup(true);lake.focus({preventScroll:true})}
let previewRanks
function updateRanks(){
  const tryGauge=options.cue==='ring'&&previewRanks.grip!==options.grip
  $('skills').querySelector('.apply').textContent=tryGauge?'Try on the gauge':'Try on the lake'
  for(const skill of skills){
    const row=$(skill.id),rank=previewRanks[skill.id]
    row.querySelector('b').textContent='Rank '+rank+' / '+skill.prices.length
    for(const [i,el] of row.querySelectorAll('button').entries())el.setAttribute('aria-pressed',i===rank)
  }
}
for(const {id,name,art,text,values,unit} of skills){
  const row=document.createElement('section')
  row.id=id;row.className='skill'
  row.innerHTML='<header><img alt="" src="/minnow-lab/art/icons-'+art+'.png"><strong>'+name+'</strong><b></b></header><p>'+text+'</p><div role="group" aria-label="'+name+'" class="group"></div>'
  for(const [rank,value] of values.entries()){
    const button=document.createElement('button')
    button.type='button'
    if(id==='grip'){
      const preview=document.createElement('span')
      preview.className='mini-gauge'
      preview.style.setProperty('--width',value+'%')
      preview.setAttribute('aria-hidden','true')
      button.append(preview)
    }
    button.append((id==='prize'?'+':'')+value+unit)
    button.onclick=()=>{previewRanks[id]=rank;updateRanks()}
    row.querySelector('.group').append(button)
  }
  $('ranks').append(row)
}
$('upgrades').onclick=()=>{
  cancel()
  previewRanks={...options}
  updateRanks()
  $('skills').returnValue=''
  $('skills').showModal()
}
$('skills').onclose=()=>{
  if($('skills').returnValue==='apply'){
    if(previewRanks.grip!==options.grip)previewRanks.cue='gate'
    Object.assign(options,previewRanks)
    setup()
  }
  lake.focus({preventScroll:true})
}
window.addEventListener('hashchange',()=>{
  Object.assign(options,decode(location.hash))
  setup()
})
setup()
await Promise.all([sceneReady(),sheet.decode(),document.fonts.ready])
function frame(t){draw(t);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
