// Keep the original audition UI usable on its own. Only the lab can sync stars.
if(parent!==window){
 const send=(type,extra={})=>parent.postMessage({source:'soundroom',type,...extra},location.origin)
 const style=document.createElement('style')
 style.textContent='body{background:transparent;min-height:0}header,.lake{display:none}main{width:calc(100% - 20px);padding:6px 0 3px}footer{color:var(--ink);text-shadow:none;flex-wrap:wrap}#sources,footer #now{color:var(--ink);text-shadow:none}#now{white-space:normal}dialog{max-height:85vh}button[data-tab][aria-current=false]{background:#367a83}@media(max-width:580px){main{width:calc(100% - 14px)}}'
 document.head.append(style)
 const updateSize=()=>send('size',{height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+12})
 new ResizeObserver(updateSize).observe(document.querySelector('main'))
 const go=(id,sec)=>{
  const clip=library.find(c=>c.id===id);if(!clip)return
  const group=groups.findIndex(g=>g.clips.some(c=>c.id===id))
  change(music(clip)?'music':'effects',Math.max(0,group))
  selected=clip
  if(sec&&music(clip))paused={c:clip,pos:Math.min(clip.duration-.02,sec)}
  indicators();send('selected',{id});status(clip.title+' · Ready')
 }
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||e.data?.source!=='minnow')return
  const {type,list,id,sec}=e.data
  if(type==='go')go(id,sec)
  if(type==='picks'){
   picks.clear();list.forEach(id=>picks.add(id));$('nPicks').textContent=picks.size
   if(tab==='picks')draw();else indicators()
  }
  if(type==='feedback'){
   const clip=current?.c||selected
   const pos=current?elapsed(current)%current.c.duration:paused?.pos||0
   send('feedback',{id:clip?.id,pos:clip&&music(clip)?pos:0})
  }
 })
 const originalChoose=choose
 choose=function(c){originalChoose(c);send('pick',{id:c.id,on:picks.has(c.id)})}
 const originalRun=run
 run=function(queue,index,...args){send('selected',{id:queue[index]?.id});return originalRun(queue,index,...args)}
 const originalChange=change
 change=function(...args){originalChange(...args);send('selected',{id:null})}
 send('ready');updateSize()
}
