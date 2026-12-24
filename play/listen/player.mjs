// Plays one list of events through both versions at once, so switching between them is instant and stays in step.
// Works on a live or an offline audio clock.
import {before,files as beforeFiles} from './before.mjs'
import {after,files as afterFiles} from './after.mjs'
const made=name=>'listen/audio/'+name+'.ogg'
const today={dock:made('Minnow02'),lake:made('Minnow01'),night:made('Minnow03'),splash:'/minnow-lab/sound/audio/splash3.wav',catch:'/minnow-lab/sound/audio/CatchPopApproved.wav',purse:'/minnow-lab/sound/audio/Purse1.wav',reel:'/minnow-lab/sound/audio/reel2.wav'}
const cache=new Map()
function clip(audio,url){
  if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b)).catch(e=>{cache.delete(url);throw e}))
  return cache.get(url)
}
const isSong=name=>/^(lake|dock|night)(-|$)/.test(name)
// Songs are large, so a row that has none of them loads quickly.
export async function load(audio,songs){
  const clips={old:{},made:{}},jobs=[]
  for(const [key,file] of Object.entries(beforeFiles))if(!isSong(key)||songs.includes(key))jobs.push(clip(audio,today[key]).then(b=>{clips.old[file]=b}))
  for(const name of afterFiles)if(!/-(bed|tune)$/.test(name)||songs.includes(name.split('-')[0]))jobs.push(clip(audio,made(name)).then(b=>{clips.made[name]=b}))
  await Promise.all(jobs)
  return clips
}
// Everything with music in it, as one shape: places, events and length.
export function plan(item){
  if(item.moves)return {moves:item.moves,events:item.events??[],seconds:item.seconds,music:!item.quiet}
  if(item.home)return {moves:[[0,{at:'dock',night:item.night,rain:item.rain}],[3,{at:'lake',night:item.night,rain:item.rain}],[item.home,{at:'dock',night:item.night,rain:item.rain}]],events:item.events,seconds:item.seconds,music:true}
  const last=Math.max(...item.events.map(e=>e[0]))
  return {moves:[[0,{at:item.at??'lake'}]],events:item.events.map(([t,...e])=>[t+(item.music?1.5:.1),...e]),seconds:last+(item.music?5.5:3),music:!!item.music,still:!item.music}
}
export const songsIn=p=>[...new Set(p.moves.map(([,m])=>m.night?'night':m.at))]
// A clip that is not wanted is replaced with silence, so both versions run their real code.
function silence(audio){return audio.createBuffer(2,4800,48000)}
export function perform(audio,out,clips,p,t0,random){
  const outs=[0,1].map(()=>{const g=audio.createGain();g.connect(out);return g})
  const none=silence(audio),old={...clips.old},made={...clips.made}
  if(!p.music)for(const s of ['dock','lake','night']){old[beforeFiles[s]]=none;made[s+'-bed']=made[s+'-tune']=none}
  if(p.still)for(const n of ['water1','water2','rain','night'])made[n]=none
  const desks=[before(audio,outs[0],old),after(audio,outs[1],made,random)]
  const todo=[...p.moves.map(([t,m])=>[t,'place',m]),...p.events].sort((a,b)=>a[0]-b[0]||(a[1]==='place'?-1:1))
  let i=0
  return {outs,todo,
    // Schedules everything up to a time on the audio clock.
    until(t){
      const fired=[]
      for(;i<todo.length&&t0+todo[i][0]<=t;i++){
        const [at,type,d]=todo[i]
        for(const desk of desks)if(type!=='place')desk.event(t0+at,type,d||{});else if(!(p.still&&desk===desks[0]))desk.place(t0+at,d)
        fired.push(todo[i])
      }
      if(!p.still)desks[1].ahead(t)
      return fired
    }}
}
