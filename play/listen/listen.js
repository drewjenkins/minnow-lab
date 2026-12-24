import {moments,places} from './moments.mjs'
import {scenes} from './scenes.mjs'
import {load,perform,plan,songsIn} from './player.mjs'
const $=id=>document.getElementById(id),key='minnow-lab-sound-picks'
const lists={scenes:Object.entries(scenes).map(([id,s])=>({id,...s})),moments,places},all=Object.values(lists).flat()
const saying={splash:'Hook in the water',bite:'A bite',reel:'Reeling',perfect:'Perfect',dropped:'Slipped off',full:'Hold full',docked:'Home',left:'Setting out',sold:'Sale',bought:'Upgrade',chest:'Treasure',met:'The giant',level:'Level up',goal:'Season goal',ability:'Ability',petted:'Purr',lucky:'Lucky cat',friend:'Otis likes you'}
const names=['Today','New']
let picks={};try{picks=JSON.parse(localStorage.getItem(key))??{}}catch{/* start with none */}
let audio=null,master=null,show=null,asked=0

const button=(text,act)=>{const b=document.createElement('button');b.textContent=text;b.onclick=act;return b}
for(const [where,list] of Object.entries(lists))for(const item of list){
  const row=document.createElement('div'),title=document.createElement('h3'),text=document.createElement('p'),group=document.createElement('div')
  row.className='row';title.textContent=item.title;text.textContent=item.text;group.className='group'
  item.buttons=names.map((n,v)=>{const b=button(v?n+' ★':n,()=>press(item,v));b.setAttribute('aria-label',`${item.title}: ${n}${v?', recommended':''}`);return b})
  item.pick=button('Pick',()=>{const v=item.heard;if(v===undefined)return;picks[item.id]===v?delete picks[item.id]:picks[item.id]=v;try{localStorage.setItem(key,JSON.stringify(picks))}catch{/* lasts until the page closes */}paint()})
  item.pick.className='pick'
  group.append(...item.buttons,item.pick);row.append(title,text,group);$(where).append(row)
}
function paint(){
  for(const item of all){
    item.buttons.forEach((b,v)=>b.setAttribute('aria-pressed',show?.item===item&&show.version===v))
    const picked=picks[item.id],heard=item.heard
    item.pick.disabled=heard===undefined&&picked===undefined
    item.pick.classList.toggle('set',picked!==undefined)
    item.pick.textContent=picked!==undefined&&(heard===undefined||heard===picked)?'✓ '+names[picked]:'Pick '+(heard===undefined?'':names[heard])
    item.pick.setAttribute('aria-label',item.title+': '+item.pick.textContent)
  }
  $('bar').hidden=!show
  for(const b of document.querySelectorAll('[data-version]'))b.setAttribute('aria-pressed',show?.version===+b.dataset.version)
}
function press(item,version){
  item.heard=version
  if(show?.item===item){if(show.version===version)stop();else choose(version);return}
  begin(item,version)
}
function choose(version){
  show.version=version;show.item.heard=version
  // A short crossfade, so the switch itself makes no click.
  show.run?.outs.forEach((g,v)=>g.gain.setTargetAtTime(v===version?1:0,audio.currentTime,.015))
  paint()
}
function stop(){
  if(!show)return
  const {out}=show
  if(out){out.gain.setTargetAtTime(0,audio.currentTime,.04);setTimeout(()=>out.disconnect(),400)}
  show=null;asked++;paint()
}
const purrs=document.querySelectorAll('audio')
// The loops play as loud as they do in the game.
for(const a of purrs)if(a.loop)a.volume=.15
// One thing at a time.
for(const a of purrs)a.onplay=()=>{stop();for(const other of purrs)if(other!==a)other.pause()}
async function begin(item,version){
  stop();for(const a of purrs)a.pause()
  // A browser only allows sound that starts from a press, so the clock is made here.
  if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);volume()}
  void audio.resume()
  const mine=++asked,p=plan(item)
  show={item,version,p};$('title').textContent=item.title;$('doing').textContent='Loading…';$('track').querySelectorAll('s').forEach(s=>s.remove());$('head').style.left=0;paint()
  let clips
  try{clips=await load(audio,p.music?songsIn(p):[])}catch{if(mine===asked){$('doing').textContent='Could not load. Press again.';show=null;paint();$('bar').hidden=false}return}
  if(mine!==asked)return
  const out=audio.createGain();out.connect(master)
  show.out=out;show.t0=audio.currentTime+.15;show.run=perform(audio,out,clips,p,show.t0);show.due=[]
  show.run.outs.forEach((g,v)=>g.gain.value=v===show.version?1:0)
  for(const [t,type] of p.events){const s=document.createElement('s');s.style.left=100*t/p.seconds+'%';s.className=['met','giant','chest','goal','level'].includes(type)?'big':type;$('track').append(s)}
  $('doing').textContent='';tick(mine)
}
function tick(mine){
  if(mine!==asked||!show?.run)return
  const now=audio.currentTime,t=now-show.t0
  // A second ahead, so a busy phone or a tab in the background keeps time.
  show.due.push(...show.run.until(now+1.2))
  while(show.due.length&&show.due[0][0]<=t){
    const [,type,d]=show.due.shift()
    if(type!=='place')$('doing').textContent=type==='landed'?(d.p?'Perfect, ':'')+(d.n>1?d.n+' fish':'a fish'):type==='giant'?(d.won?'Landed the giant':'It got away'):saying[type]??''
  }
  $('head').style.left=100*Math.max(0,t)/show.p.seconds+'%'
  if(t>show.p.seconds)return stop()
  setTimeout(()=>tick(mine),50)
}
function volume(){if(master)master.gain.value=($('volume').value/100)**2}
$('volume').oninput=volume
$('stop').onclick=stop
for(const b of document.querySelectorAll('[data-version]'))b.onclick=()=>show&&choose(+b.dataset.version)
$('copy').onclick=async()=>{
  const lines=all.filter(i=>picks[i.id]!==undefined).map(i=>`${i.title}: ${names[picks[i.id]]}`)
  if(!lines.length){$('said').textContent='No picks yet. Listen to a row, then press Pick.';return}
  try{await navigator.clipboard.writeText('Sound picks\n'+lines.join('\n'));$('said').textContent=lines.length+' picks copied'}catch{$('said').textContent=lines.join(' · ')}
}
paint()
