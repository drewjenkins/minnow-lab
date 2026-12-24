'use strict';
const $=id=>document.getElementById(id)
const svg={
 play:'M4 2h3v2h3v2h3v2h3v4h-3v2h-3v2H7v2H4Z',
 stop:'M4 4h12v12H4Z',
 pause:'M4 3h4v14H4zM12 3h4v14h-4Z',
 levels:'M1 8h2v5H1zM5 4h2v12H5zM9 1h2v18H9zM13 5h2v11h-2zM17 7h2v6h-2z',
 music:'M6 4h3V3h4V2h5v13h-1v2h-4v-1h-1v-3h1v-1h3V6h-4v1H8v9H7v2H2v-1H1v-3h1v-1h4Z',
 all:'M1 3H4V5H7V7H10V9H12V11H10V13H7V15H4V17H1ZM13 3h2v14h-2ZM17 3h2v14h-2Z',
 repeat:'M2 5h2V3h9V1h2v2h2v2h-2v2h-2V5H5v2H4v4H2zm16 10h-2v2H7v2H5v-2H3v-2h2v-2h2v2h8v-2h1V9h2z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges"><path d="'+svg[k]+'"/></svg>'
const badge=on=>'<svg aria-hidden="true" viewBox="0 0 22 22" shape-rendering="crispEdges"><path stroke="'+(on?'#693c30':'#ad8551')+'" fill="'+(on?'#ffbf35':'#ffeed0')+'" stroke-width="1.6" d="M10 2h2v3h2v3h7v2h-2v2h-2v2h-1v3h1v3h-3v-2h-2v-1h-2v1H8v2H5v-3h1v-3H5v-2H3v-2H1V8h7V5h2Z"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const library=groups.flatMap(g=>g.clips.map(c=>Object.assign(c,{group:g.title}))).concat(songs)
const music=c=>c.id[0]==='t'
const prefs=(k,def)=>{try{return JSON.parse(localStorage.getItem('ith_sound_'+k))??def}catch{return def}}
const save=(k,v)=>{try{localStorage.setItem('ith_sound_'+k,JSON.stringify(v))}catch{}}
const picks=new Set(prefs('picks',[]).filter(id=>library.some(c=>c.id===id)))
let tab='effects',category=0,repeat=false,cycle=true
let current=null,selected=null,paused=null,mode='idle',seq=0,waiting,raf
let ctx,out,level=Math.max(0,Math.min(100,prefs('volume',78))),previous=level||78
const cache=new Map()
const visible=()=>tab==='music'?songs:tab==='effects'?groups[category].clips:library.filter(c=>picks.has(c.id))
const rootURL='audio/'
function status(s){$('now').replaceChildren();const img=document.createElement('img');img.src='art/spark.png';img.alt='';$('now').append(img,document.createTextNode(s))}
function volume(val){
 level=val
 if(level)previous=level
 $('volume').value=level
 $('volume').style.setProperty('--vol',level+'%')
 $('mute').firstChild.src='art/'+(level?'sound':'mute')+'.png'
 $('mute').setAttribute('aria-label',level?'Mute':'Unmute')
 save('volume',level)
 if(out)out.gain.setTargetAtTime((level/100)**1.45,ctx.currentTime,.007)
}
$('mute').onclick=()=>volume(level?0:previous)
$('volume').oninput=e=>volume(+e.target.value)
volume(level)
async function audio(){
 if(!ctx){
  const Context=window.AudioContext||window.webkitAudioContext
  ctx=new Context({sampleRate:48000,latencyHint:'interactive'})
  out=ctx.createGain()
  out.gain.value=(level/100)**1.45
  out.connect(ctx.destination)
 }
 if(ctx.state!=='running')await ctx.resume()
}
async function bytes(c){
 if(window.baked){
  const bin=atob(baked[c.file]),arr=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i)
  return arr.buffer
 }
 const res=await fetch(rootURL+c.file)
 if(!res.ok)throw new Error('Could not load '+c.file)
 return res.arrayBuffer()
}
function get(c){
 if(!cache.has(c.id)){
  cache.set(c.id,bytes(c).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(c.id);throw e}))
 }
 return cache.get(c.id)
}
const fmt=(x,song)=>song?Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'):x.toFixed(x<1?2:1)+'s'
function chart(canvas,c,fraction=0,on=false){
 const width=canvas.clientWidth
 if(!width)return
 const height=canvas.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1)
 if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)}
 const pen=canvas.getContext('2d')
 pen.setTransform(dpr,0,0,dpr,0,0)
 pen.clearRect(0,0,width,height)
 const count=Math.max(6,Math.floor(width/5)),size=width/count
 for(let i=0;i<count;i++){
  const start=Math.floor(i*c.peaks.length/count),end=Math.max(start+1,Math.floor((i+1)*c.peaks.length/count))
  let amp=0
  for(let j=start;j<end;j++)amp=Math.max(amp,c.peaks[j])
  const h=2*Math.max(1,Math.round(amp*(height-4)/200))
  pen.fillStyle=i/count<fraction?'#cf592e':on?'#17837c':'#668d87'
  pen.fillRect(Math.round(i*size),Math.floor((height-h)/2),Math.max(1,Math.round(size)-2),h)
 }
}
function elapsed(s){return Math.max(0,ctx.currentTime-s.start)}
function indicators(){
 const list=visible(),mix=mode==='compare'
 if($('compare')){
  $('compare').classList.toggle('on',mix)
  $('compare').innerHTML=mix?icon('stop')+'Stop':icon('all')+'Compare all'
 }
 if($('end'))$('end').disabled=!current&&!paused&&mode==='idle'
 if($('repeat'))$('repeat').setAttribute('aria-pressed',tab==='music'?cycle:repeat)
 for(const c of list){
  const row=$('row-'+c.id)
  if(!row)continue
  const live=current?.c===c,selectedHere=selected===c
  row.classList.toggle('chosen',selectedHere)
  row.classList.toggle('playing',live)
  row.querySelector('.play').innerHTML=icon(live?(music(c)&&!mix?'pause':'stop'):'play')
  row.querySelector('.listen').setAttribute('aria-label',(live?(music(c)&&!mix?'Pause ':'Stop '):paused?.c===c?'Resume ':'Play ')+c.title+' · '+c.source)
  const fav=row.querySelector('.star')
  fav.setAttribute('aria-pressed',picks.has(c.id))
  fav.setAttribute('aria-label',(picks.has(c.id)?'Remove from picks':'Add to picks')+' · '+c.title)
  fav.title=fav.getAttribute('aria-label')
  fav.innerHTML=badge(picks.has(c.id))
  const t=live?elapsed(current)%c.duration:paused?.c===c?paused.pos:0
  chart(row.querySelector('.wave'),c,t/c.duration,selectedHere)
  row.querySelector('.clock').textContent=(music(c)?fmt(t,true)+' / ':'')+fmt(c.duration,music(c))
 }
}
function animate(){
 const s=current
 if(!s)return
 const t=elapsed(s)%s.c.duration
 const row=$('row-'+s.c.id)
 if(!row)return
 chart(row.querySelector('.wave'),s.c,t/s.c.duration,true)
 if(music(s.c))row.querySelector('.clock').textContent=fmt(t,true)+' / '+fmt(s.c.duration,true)
 if(music(s.c)&&s.node.loop){
  const pass=Math.floor(elapsed(s)/s.c.duration)
  if(pass!==s.pass){s.pass=pass;status(s.c.title+' · Loop '+(pass+1))}
 }
 raf=requestAnimationFrame(animate)
}
function halt(){
 seq++
 clearTimeout(waiting)
 cancelAnimationFrame(raf)
 if(current){
  current.node.onended=null
  const now=ctx.currentTime
  current.fader.gain.setTargetAtTime(0,now,.003)
  current.node.stop(now+.016)
 }
 current=paused=null
 mode='idle'
}
function stop(){halt();indicators();status(selected?selected.title+' · Stopped':'Playback stopped')}
async function run(queue,index,id,start=0){
 const c=queue[index]
 if(!c||seq!==id)return
 selected=c
 indicators()
 try{
  await audio()
  if(seq!==id)return
  if(!cache.has(c.id))status('Loading '+c.title+'…')
  const buffer=await get(c)
  if(seq!==id)return
  const node=ctx.createBufferSource(),fader=ctx.createGain()
  node.buffer=buffer
  node.loop=music(c)&&cycle&&mode==='solo'
  node.connect(fader).connect(out)
  const when=ctx.currentTime+.009
  if(music(c)){fader.gain.setValueAtTime(0,when);fader.gain.linearRampToValueAtTime(1,when+.026)}
  current={node,c,fader,start:when-start,pass:0}
  node.onended=()=>{
   if(seq!==id||current?.node!==node)return
   cancelAnimationFrame(raf)
   current=null
   let next=mode==='compare'?index+1:index
   if(mode==='compare'&&next<queue.length || mode==='solo'&&repeat&&!music(c)){
    waiting=setTimeout(()=>run(queue,next,id),mode==='compare'?730:530)
   }else{
    if(mode==='compare')status('Compared '+queue.length+' takes · '+c.title+' last')
    else status(c.title+' · '+c.source)
    mode='idle'
   }
   indicators()
  }
  node.start(when,start)
  const pos=mode==='compare'?(index+1)+' of '+queue.length+' · ':''
  status(pos+c.title+' · '+c.source)
  indicators()
  const row=$('row-'+c.id)
  if(mode==='compare'&&row&&(row.getBoundingClientRect().top<0||row.getBoundingClientRect().bottom>innerHeight))row.scrollIntoView({block:'nearest'})
  animate()
 }catch(e){
  if(seq===id){halt();indicators();status('Playback failed. Try the sound again.');console.error(e)}
 }
}
function solo(c,seek){
 if(current?.c===c&&seek==null&&mode==='solo'){
  if(music(c)){
   const pos=elapsed(current)%c.duration
   halt();paused={c,pos};indicators();status(c.title+' · Paused')
  }else stop()
  return
 }
 const start=seek??(paused?.c===c?paused.pos:0)
 halt();mode='solo';run([c],0,seq,start)
}
function compare(){
 if(mode==='compare'){stop();return}
 const list=visible().filter(c=>!music(c))
 if(!list.length)return
 halt();mode='compare';run(list,0,seq)
}
function choose(c){
 if(picks.has(c.id))picks.delete(c.id);else picks.add(c.id)
 save('picks',Array.from(picks))
 $('nPicks').textContent=picks.size
 if(tab==='picks'){halt();draw()}
 else indicators()
}
function row(c,i){
 const song=music(c)
 const el=document.createElement('article')
 el.className='clip'+(song?' song':'')
 el.id='row-'+c.id
 const source=tab==='picks'&&c.group?c.group+' · '+c.source:c.source
 el.innerHTML='<button class="listen"><span class="play"></span><span class="title">'+c.title+'<span class="sub">'+source+'</span></span><canvas class="wave" aria-hidden="true"></canvas><span class="clock"></span></button>'+(song?'<button class="jump" title="Start four seconds before the loop" aria-label="Test loop for '+c.title+'">Test loop</button>':'')+'<button class="star"></button>'
 el.querySelector('.listen').onclick=e=>{
  if(song&&e.target.matches('canvas')){
   const rect=e.target.getBoundingClientRect()
   solo(c,Math.min(c.duration-.025,Math.max(0,(e.clientX-rect.left)/rect.width*c.duration)))
  }else solo(c)
 }
 if(song){
  el.querySelector('.wave').style.cursor='crosshair'
  el.querySelector('.jump').onclick=()=>{cycle=true;solo(c,c.duration-4)}
 }
 el.querySelector('.star').onclick=()=>choose(c)
 return el
}
function change(screen,n=category){
 halt()
 tab=screen;category=n;selected=null
 draw()
}
function draw(){
 document.body.dataset.tab=tab
 document.querySelectorAll('[data-tab]').forEach(t=>{if(t.tagName==='BUTTON')t.setAttribute('aria-current',t.dataset.tab===tab)})
 document.querySelectorAll('#list button').forEach((t,i)=>{t.dataset.active=category===i;t.setAttribute('aria-pressed',category===i)})
 $('nPicks').textContent=picks.size
 const list=visible(),fx=list.filter(c=>!music(c))
 $('action').textContent=tab==='effects'?groups[category].title:tab==='music'?'Music loops':'My picks'
 $('actions').innerHTML=fx.length>1?'<button id="compare" class="green"></button>':list.length?'<button class="green" id="end">'+icon('stop')+'Stop</button>':''
 $('clips').replaceChildren(...list.map(row))
 if(!list.length){
  $('clips').innerHTML='<div class="empty"><img alt="" src="art/otis.png"><p>Star a sound to save it here.</p><button class="green" id="browse">Browse sounds</button></div>'
  $('browse').onclick=()=>change('effects')
 }
 if($('compare'))$('compare').onclick=compare
 if($('end'))$('end').onclick=stop
 $('modes').innerHTML=tab==='music'||fx.length?'<button id="repeat">'+icon('repeat')+(tab==='music'?'Loop':'Repeat')+'</button>':''
 if($('repeat'))$('repeat').onclick=()=>{
  if(tab==='music'){cycle=!cycle;if(current)current.node.loop=cycle}
  else{repeat=!repeat;if(!repeat&&!current&&mode==='solo')stop();else if(repeat&&mode==='idle'&&selected&&!music(selected))solo(selected)}
  indicators()
 }
 $('tip').innerHTML=tab==='music'?'Test loop plays the last 4s into the opening.':tab==='picks'?(fx.length>1?'Compare plays effects only.':'Star a take to keep it here.'):'<kbd>1</kbd>–<kbd>'+list.length+'</kbd> play takes &nbsp; <kbd>Space</kbd> replay'
 status(tab==='music'?'Click a waveform to seek.':tab==='picks'?'Compare your saved picks.':'Star your favorites to compare later.')
 indicators()
}
$('list').replaceChildren(...groups.map((g,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="art/'+g.icon+'.png">'+g.title
 b.onclick=()=>change('effects',i)
 return b
}))
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>change(b.dataset.tab))
$('sources').onclick=()=>$('about').showModal()
$('close').onclick=()=>$('about').close()
$('about').onclick=e=>{const b=$('about').getBoundingClientRect();if(e.target===$('about')&&(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom))$('about').close()}
$('creditText').innerText=credits.recordings
$('license').innerText=credits.license
document.addEventListener('keydown',e=>{
 if($('about').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('input,summary'))return
 if(e.key==='Escape'){stop();return}
 if(e.code==='Space'){
  if(e.target.closest('button')&&e.target.dataset.byKey)return
  e.preventDefault()
  if(mode==='compare')stop()
  else if(!current&&mode==='solo')stop()
  else if(selected||visible().length)solo(selected||visible()[0])
 }else if(/^[1-9]$/.test(e.key)){
  const c=visible()[Number(e.key)-1]
  if(c)solo(c,0)
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Tab')requestAnimationFrame(()=>{if(document.activeElement.tagName==='BUTTON')document.activeElement.dataset.byKey='1'})})
document.addEventListener('pointerdown',e=>{document.querySelectorAll('[data-by-key]').forEach(t=>delete t.dataset.byKey)})
window.addEventListener('resize',indicators)
draw()
