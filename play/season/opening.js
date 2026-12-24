import {$,load,save} from './lake.js'
import {paint,placeBubble} from './opening-lake.js'
import {chatter,dialogue,tour,decode,encode,firstShift,claim} from './first-morning.mjs'

const start={title:'title',dialogue:'hello',guide:'tour'}[new URLSearchParams(location.search).get('study')]||'title'
const s=decode(location.hash.slice(1),start)
s.demo=firstShift(s.paid)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const prefs={vol:load('first-morning-v1',{}).vol??[75,55,42]}
const scene=$('scene'),settings=$('settings'),lab=$('lab')
const icon=(id)=>'<img class="ico" alt="" src="/minnow-lab/art/icons-'+id+'.png">'
const button=(id,text,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+id+'" '+attrs+'>'+text+'</button>'
const select=(id,text,pressed)=>button(id,text,'','aria-pressed="'+pressed+'"')
const face=(who)=>who==='Otis'?'<img class="face" src="season/skin/otis.png" alt="">':'<i class="face pip" aria-hidden="true"></i>'
const label=(text)=>{$('spoken').textContent=text}
const bucket=()=>'<span class="wallet">'+icon('coin')+s.demo.coins+'g</span>'
const bubbleObserver=new ResizeObserver(()=>{
 const bubble=scene.querySelector('.bubble')
 if(bubble&&!bubble.hidden)placeBubble($('water'),bubble,$('stage').dataset.speaker)
})
let typing=0,untilDone=null,talkTimer=0,ambience=false,ctx,track,bus,music,fx,starting=false

// Music starts only after a listener asks. Speech and the writing effect are always silent.
async function sound(){
 if(starting)return
 if(ambience){ambience=false;ctx.suspend();soundLabel();return}
 try{
  starting=true
  if(!ctx){
   ctx=new AudioContext()
   bus=ctx.createGain();music=ctx.createGain();fx=ctx.createGain()
   bus.connect(ctx.destination);music.connect(bus);fx.connect(bus);levels()
  }
  await ctx.resume()
  if(!track){
   soundLabel('Loading…')
   const r=await fetch('/minnow-lab/sound/audio/01.flac')
   const buffer=await ctx.decodeAudioData(await r.arrayBuffer())
   const src=ctx.createBufferSource()
   src.buffer=buffer;src.loop=true;src.connect(music);src.start();track=src
  }
  ambience=true;soundLabel()
 } catch {soundLabel('Retry music')}
 finally{starting=false}
}
function soundLabel(txt){
 document.querySelectorAll('[data-do="sound"]').forEach(el=>{
  el.innerHTML=icon('sound')+(txt||(ambience?'Mute':'First Cast'))
  el.setAttribute('aria-pressed',String(ambience))
 })
}
function levels(){
 if(ctx)[bus,fx,music].forEach((g,i)=>g.gain.setTargetAtTime(prefs.vol[i]/100*(i===2?.35:1),ctx.currentTime,.02))
}
let step
async function payout(){
 if(!ambience)return
 try{
  step??=await ctx.decodeAudioData(await (await fetch('/minnow-lab/sound/audio/Purse1.wav')).arrayBuffer())
  const src=ctx.createBufferSource()
  src.buffer=step;src.connect(fx);src.start()
 }catch{/* A silent payout still works. */}
}
document.addEventListener('visibilitychange',()=>{if(ambience)document.hidden?ctx.suspend():ctx.resume()})
function options(show){
 settings.hidden=!show;scene.inert=show;lab.inert=show
 if(!show){scene.querySelector('[data-do="options"]')?.focus({preventScroll:true});return}
 settings.innerHTML='<h2>Settings</h2>'+['Master','Effects','Music'].map((v,i)=>'<label>'+v+' volume <output>'+prefs.vol[i]+'%</output><input data-idx="'+i+'" type="range" value="'+prefs.vol[i]+'" aria-label="'+v+' volume"></label>').join('')+
 '<div>'+button('sound','')+button('close','Done','gold')+'</div>'
 soundLabel();settings.querySelector('input').focus({preventScroll:true})
}
settings.oninput=e=>{
 const el=e.target
 prefs.vol[+el.dataset.idx]=+el.value;el.previousElementSibling.value=el.value+'%'
 save('first-morning-v1',prefs);levels()
}
function title(){
 return '<div class="menu"><h1><img src="season/Hold.svg" alt="In the Hold"></h1>'+
 button('begin',icon('fish')+'Continue','gold')+
 button('options','Settings','cream')+'</div>'
}
function harbor(){
 return '<div class="hud">'+button('crew',icon('friend')+'Crew & gear','navy')+bucket()+'</div>'+
 button('talk',icon('bubble')+'Talk to Otis','talk gold')+
 '<aside class="aside bubble">'+chatter[s.hint]+'</aside>'
}
function speak(d){
 const bubble=s.mode==='bubbles'
 const rows=d.replies?.map(([text,to],i)=>button('reply-'+to,'<b>'+(i+1)+'</b>'+text,'choice cream')).join('')||button('next','Continue ▸','gold')
 return '<div class="conversation '+(bubble?'floating':'wide')+'">'+
 '<div class="words '+(bubble?'bubble':'paper')+'">'+(bubble?'':face(d.who))+
 '<div class="prose"><strong>'+d.who+'</strong><span id="line" aria-hidden="true"></span><span class="sr">'+d.line+'</span></div>'+
 button('finish','Show full line','fill','aria-label="Show full line"')+'</div>'+
 '<div class="replies" id="replies" inert>'+rows+'</div></div>'
}
function writeLine(d){
 const el=$('line'),startTime=performance.now(),chars=Array.from(d.line)
 function show(n){
  el.textContent=chars.slice(0,n).join('')
  const hidden=document.createElement('span')
  hidden.style.visibility='hidden';hidden.textContent=chars.slice(n).join('');el.append(hidden)
 }
 untilDone=()=>{
  cancelAnimationFrame(typing);untilDone=null;el.textContent=d.line
  scene.querySelector('.fill').hidden=true;$('replies').inert=false
 }
 label(d.who+'. '+d.line)
 const tick=t=>{
  const n=Math.floor((t-startTime)/24)
  if(n>=chars.length||motion.matches)return untilDone()
  show(n);typing=requestAnimationFrame(tick)
 }
 tick(startTime)
}
function guide(){
 const i=tour.findIndex(r=>r.page===s.page),g=tour[i],money=s.demo.people[1].gold
 const target=(id,body,cls)=>button(id,body,cls+(s.guided&&id===g.target?' target':''),s.guided?'aria-describedby="tip"':'')
 const steps=s.guided?'<aside class="tip paper" id="tip"><div><strong>First crew sale · '+(i+1)+'/3</strong>'+button('skip','Skip tour','link')+'</div><p>'+g.text+'</p></aside>':''
 const back=button(s.guided?(i?'previous':'exit'):'back',s.guided&&!i?'Exit':'‹ Back','cream')
 const row=s.page==='crew'?target('pip',face('Pip')+'<span>Pip<small>Level 1 · Fishing</small></span><strong>'+money+'g ▸</strong>','crewmate cream'):
  '<div class="crewmate">'+face('Pip')+'<span>Pip<small>Level 1 · Fishing</small></span></div>'+
  (money?target('collect',icon('coin')+'Collect all · '+money+'g','gold'):'<strong class="empty">Purse collected</strong>')
 const panel=i===0?'<div class="hud">'+target('crew',icon('friend')+'Crew & gear','navy')+bucket()+'</div>':
  '<div class="roster paper"><div><h2>Crew & gear</h2>'+bucket()+'</div>'+row+'</div>'
 return '<div class="training '+(s.guided?'guided':'')+'">'+panel+steps+back+'</div>'
}
function done(){
 return '<div class="done paper">'+icon('coin')+'<h2>12 gold collected!</h2><p>Pip’s back on the lake. Your next crew sale will be waiting here.</p>'+button('dock','Back to the dock','gold')+'</div>'
}
function controls(){
 const toggle=(name,title)=>select('mode-'+name,title,s.mode===name)
 const home=s.page==='title'
 const links=home?
  select('place-lake','Open water',s.place==='lake')+select('place-house','Boathouse',s.place==='house'):
  dialogue[s.page]||['dock','start'].includes(s.page)?
   toggle('panel','Portrait')+toggle('bubbles','Bubbles')+toggle('mixed','Both'):
   button('tour','Replay tour')+button('hello','Dialogue')
 lab.innerHTML='<div>'+links+'</div><div>'+
  (dialogue[s.page]&&s.mode!=='bubbles'?button('style',s.below?'Replies below':'Replies above'):'')+
  (home?button('sound',''):(ambience?button('sound',''):'')+button('title','Title')+(dialogue[s.page]||['dock','start'].includes(s.page)?button('replay','Replay'):''))
  +'</div>'
 soundLabel()
}
function render(){
 cancelAnimationFrame(typing);clearTimeout(talkTimer);untilDone=null
 const d=dialogue[s.page]
 $('stage').classList.toggle('below',s.below)
 $('stage').dataset.page=s.page;$('stage').dataset.place=s.place
 $('stage').dataset.speaker=d?.who||'Otis'
 scene.innerHTML=s.page==='title'?title():d?speak(d):s.page==='done'?done():['start','dock'].includes(s.page)?harbor():guide()
 bubbleObserver.disconnect()
 const bubble=scene.querySelector('.bubble')
 if(bubble){
  bubbleObserver.observe($('water'));bubbleObserver.observe(bubble)
  placeBubble($('water'),bubble,$('stage').dataset.speaker)
 }
 controls()
 if(d)writeLine(d)
 else if(['start','dock'].includes(s.page)){
  const aside=scene.querySelector('.aside')
  if(s.mode==='panel')aside.hidden=true
  else {label('Otis. '+chatter[s.hint]);if(!motion.matches)talkTimer=setTimeout(()=>aside.hidden=true,5200)}
 }else label(scene.querySelector('#tip p')?.textContent||scene.querySelector('h2')?.textContent||'In the Hold')
 document.title='In the Hold · '+({title:'Title',hello:'Pip’s first sale',start:'Dock chatter',cat:'The cat’s share',later:'Later',earnings:'Pip’s earnings',done:'Collected',helloAgain:'After the sale'}[s.page]||s.page)
 history.replaceState(null,'','#'+encode(s))
}
function go(page){
 if(page==='tour'||page==='title'||page==='hello'&&s.paid){
  s.demo=firstShift();s.guided=true;s.paid=false;s.hint='start'
 }
 if(page==='dock'||page==='start')s.guided=false
 s.page=page;render()
}
function act(id){
 if(id==='sound')return sound()
 if(id==='options'||id==='close')return options(id==='options')
 if(id==='finish'){
  untilDone?.()
  // One tap can finish the text. A second tap in a rapid pair cannot answer for you.
  if($('replies'))$('replies').dataset.after=String(performance.now()+290)
  return
 }
 if(id==='style'){s.below=!s.below;render();untilDone?.();return}
 if(id==='begin')return go(s.mode==='panel'?'hello':'start')
 if(id==='talk')return go(s.paid?'helloAgain':'hello')
 if(id==='replay'){s.paid=false;s.demo=firstShift();s.hint='start';return go(s.mode==='mixed'?'start':'hello')}
 if(id.startsWith('mode-')){
  s.mode=id.slice(5)
  if(s.page==='start'&&s.mode==='panel')return go('hello')
  return render()
 }
 if(id.startsWith('place-')){s.place=id.slice(6);return render()}
 if(id.startsWith('reply-')){
  if(untilDone||!dialogue[s.page]?.replies?.some(r=>r[1]===id.slice(6)))return
  if(id==='reply-later')s.hint=s.page==='cat'?'cat':'later'
  return go(id.slice(6))
 }
 if(id==='next')return go(dialogue[s.page].next)
 if(id==='collect'){if(claim(s)){payout();render()}return}
 if(id==='skip'||id==='exit')return go('dock')
 if(id==='back'||id==='previous')return go(s.page==='pip'?'crew':s.guided?'tour':'dock')
 go(id)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(untilDone&&scene.contains(e.target))return act('finish')
 if(b&&!b.disabled){
  if(b.closest('#replies')&&e.detail>0&&performance.now()<Number($('replies').dataset.after))return
  act(b.dataset.do)
 }
})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(e.key==='Escape'){
  if(!settings.hidden)options(false)
  else if(s.page!=='title')go('dock')
  return
 }
 if(!settings.hidden||!dialogue[s.page])return
 const buttons=[...scene.querySelectorAll('.replies button')]
 if(untilDone){
  if(['Enter',' '].includes(e.key)&&!lab.contains(e.target)){e.preventDefault();act('finish')}
  return
 }
 if(/^[123]$/.test(e.key)){buttons[Number(e.key)-1]?.click();return}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault()
  const idx=buttons.indexOf(document.activeElement)
  buttons[(idx+(e.key==='ArrowUp'?(idx<0?0:-1):1)+buttons.length)%buttons.length].focus({preventScroll:true})
 }
 if(e.key==='Enter'&&document.activeElement===document.body){e.preventDefault();buttons[0]?.focus({preventScroll:true})}
})
paint($('water'),s,motion);render()
