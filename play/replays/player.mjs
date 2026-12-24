import {clips,clock,moment} from './clips.mjs'
const video=document.querySelector('video'), nav=document.querySelector('nav')
const mark=document.querySelector('output'), heading=document.querySelector('h1'), note=document.querySelector('#note')
let active,seek,request,source,playWhenReady
function reflect(){
 const t=Math.floor(seek??video.currentTime)
 const hash='#'+active[0]+'-'+t
 if(location.hash===hash&&document.title.startsWith('Playtest ·'))return
 mark.value=clock(t)
 document.title='Playtest · '+active[3]+' · '+clock(t)
 history.replaceState(null,'',hash)
 if(window!==parent)parent.postMessage({type:'minnow-study'},location.origin)
}
function play(){
 // A browser may require a tap on the native play control after an async load.
 video.play().catch(()=>{})
}
async function openClip(clip,second=0,autoplay=false){
 request?.abort()
 const controller=request=new AbortController()
 video.pause()
 video.removeAttribute('src')
 video.load()
 if(source)URL.revokeObjectURL(source)
 source=undefined
 active=clip
 const [id,file,num,name,body]=clip
 nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(id===b.dataset.id)))
 heading.textContent=num+' · '+name
 document.querySelector('#build').textContent=({effects:'Lab preview',lift:'Spark draft · 0.1.8',saves:'Spark draft · 0.1.7',myperks:'Spark draft · 0.1.7',shine:'Spark draft · 0.1.6',abilities:'Spark draft · 0.1.5',shores:'Lab prototype',gauge:'Lab prototype',landings:'Lab prototype',landing:'Lab prototype',perks:'Lab proposal',wall:'WebGL Lab',pool:'Spark · 0.1.3 to 0.1.4',pressure:'Spark draft · 0.1.4'})[id] || 'Spark draft · 0.1.3'
 note.textContent=body
 seek=second
 playWhenReady=autoplay
 video.poster='replays/'+file+'.jpg'
 video.setAttribute('aria-busy','true')
 reflect()
 // The private host can return a complete MP4 with a zero-length seek range.
 // Buffer only the chosen short clip so native scrubbing and shared times work.
 try{
  const response=await fetch('replays/'+file+'.mp4',{signal:controller.signal})
  if(!response.ok)throw new Error('Clip unavailable')
  const clipData=await response.blob()
  if(controller.signal.aborted)return
  source=URL.createObjectURL(clipData)
  video.src=source
 }catch{
  if(!controller.signal.aborted)failed()
 }
}
function failed(){
 video.removeAttribute('aria-busy')
 note.textContent='Couldn’t load this video. Select the clip again to retry.'
 request=undefined
}
video.addEventListener('error',()=>{if(source&&video.error)failed()})
video.addEventListener('loadedmetadata',()=>{
 if(!source||video.currentSrc!==source)return
 video.removeAttribute('aria-busy')
 video.currentTime=Math.min(seek??0,Math.max(0,video.duration-0.2))
 seek=undefined
 reflect()
 if(playWhenReady)play()
})
for(const row of clips){
 const [id,file,num,name]=row
 const b=document.createElement('button'),img=new Image(),span=document.createElement('span'),n=document.createElement('b')
 img.src='replays/'+file+'.jpg'
 img.alt=''
 b.dataset.id=id
 n.textContent=num
 span.append(n,name)
 b.append(img,span)
 b.onclick=()=>{
  if(row!==active||!request)openClip(row,row===active?seek:0,true)
  else if(seek!=null)playWhenReady=true
  else play()
 }
 nav.append(b)
}
function load(){const m=moment(location.hash);openClip(m.clip,m.second)}
addEventListener('hashchange',load)
addEventListener('message',e=>{
 if(e.source===parent&&e.origin===location.origin&&e.data?.type==='minnow-pause'){
  playWhenReady=false
  video.pause()
 }
})
for(const e of ['timeupdate','pause','seeked'])video.addEventListener(e,reflect)
load()
