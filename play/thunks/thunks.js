import {rows,styles,measured} from './rows.mjs'
const $=id=>document.getElementById(id),key='minnow-lab-thunk-picks',best='deck',nameOf=id=>styles.find(s=>s.id===id).name
let picks={};try{picks=JSON.parse(localStorage.getItem(key))??{}}catch{/* start with none */}
let audio=null,master=null,filters=null,show=null,asked=0
const cache=new Map()
const make=(tag,props={},...inside)=>{const e=Object.assign(document.createElement(tag),props);e.append(...inside);return e}

for(const s of styles)$('styles').append(make('dt',{textContent:s.name+(s.id===best?' ★':'')}),make('dd',{textContent:s.text}))
for(const row of rows){
  row.buttons=styles.map(s=>{const b=make('button',{textContent:s.name+(s.id===best?' ★':''),onclick:()=>press(row,s.id)});b.setAttribute('aria-label',`${row.title}: ${s.name}`);return b})
  const group=make('div',{className:'group'},...row.buttons)
  if(row.pick){row.choose=make('button',{className:'pick',onclick(){const v=row.heard;if(!v)return;if(picks[row.pick]===v)delete picks[row.pick];else picks[row.pick]=v;try{localStorage.setItem(key,JSON.stringify(picks))}catch{/* lasts until the page closes */}paint()}});group.append(row.choose)}
  $(row.pick?'picks':row.music?'trips':'big').append(make('div',{className:'row'},make('h3',{textContent:row.title}),make('p',{textContent:row.text}),group))
}
for(const [name,...cells] of measured)$('measured').append(make('tr',{},make('th',{textContent:name}),...cells.map(c=>make('td',{textContent:c}))))
const switches=styles.map(s=>make('button',{textContent:s.name,onclick:()=>show&&choose(s.id)}))
$('versions').append(...switches)

function paint(){
  for(const row of rows){
    row.buttons.forEach((b,i)=>b.setAttribute('aria-pressed',show?.row===row&&show.style===styles[i].id))
    if(!row.pick)continue
    const picked=picks[row.pick],b=row.choose
    b.disabled=!row.heard&&!picked;b.classList.toggle('set',!!picked)
    b.textContent=picked&&(!row.heard||row.heard===picked)?'✓ '+nameOf(picked):'Pick'+(row.heard?' '+nameOf(row.heard):'')
    b.setAttribute('aria-label',row.title+': '+b.textContent)
  }
  $('bar').hidden=!show
  switches.forEach((b,i)=>b.setAttribute('aria-pressed',show?.style===styles[i].id))
}
function press(row,style){
  row.heard=style
  if(show?.row!==row)return void begin(row,style)
  if(show.style===style)stop();else choose(style)
}
function choose(style){
  show.style=style;show.row.heard=style
  // A short crossfade, so the switch itself makes no click.
  for(const [id,g] of Object.entries(show.outs??{}))g.gain.setTargetAtTime(id===style?1:0,audio.currentTime,.012)
  paint()
}
function stop(){
  if(!show)return
  for(const g of Object.values(show.outs??{})){g.gain.setTargetAtTime(0,audio.currentTime,.03);setTimeout(()=>g.disconnect(),300)}
  show=null;asked++;paint()
}
const load=file=>{
  if(!cache.has(file))cache.set(file,fetch(file).then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b)).catch(e=>{cache.delete(file);throw e}))
  return cache.get(file)
}
async function begin(row,style){
  stop()
  // A browser only allows sound that starts from a press, so the clock is made here.
  if(!audio){
    audio=new AudioContext();master=audio.createGain()
    // Two of these take away what a laptop is too small to play.
    filters=[0,1].map(()=>{const f=audio.createBiquadFilter();f.type='highpass';f.frequency.value=10;return f})
    filters[0].connect(filters[1]).connect(master).connect(audio.destination);volume();small()
  }
  void audio.resume()
  const mine=++asked
  show={row,style};$('title').textContent=row.title;$('doing').textContent='Loading…';$('head').style.left=0;paint()
  let clips
  try{clips=await Promise.all(styles.map(s=>load(`thunks/${row.id}-${s.id}.m4a`)))}catch{if(mine===asked)$('doing').textContent='Could not load. Press again.';return}
  if(mine!==asked)return
  show.t0=audio.currentTime+.08;show.outs={}
  // All four run at once and only one is let through, so they stay in step.
  styles.forEach((s,i)=>{const source=audio.createBufferSource(),g=audio.createGain();source.buffer=clips[i];g.gain.value=s.id===show.style?1:0;source.connect(g).connect(filters[0]);source.start(show.t0);show.outs[s.id]=g})
  tick(mine)
}
function tick(mine){
  if(mine!==asked||!show?.outs)return
  const t=audio.currentTime-show.t0
  $('doing').textContent=nameOf(show.style);$('head').style.left=100*Math.max(0,t)/show.row.seconds+'%'
  if(t>show.row.seconds)return stop()
  setTimeout(()=>tick(mine),40)
}
function volume(){if(master)master.gain.value=($('volume').value/80)**2}
function small(){for(const f of filters??[])f.frequency.value=$('small').checked?200:10}
$('volume').oninput=volume;$('small').onchange=small;$('stop').onclick=stop
$('copy').onclick=async()=>{
  const lines=rows.filter(r=>r.pick&&picks[r.pick]).map(r=>`${r.title}: ${nameOf(picks[r.pick])}`)
  if(!lines.length){$('said').textContent='No picks yet. Listen to a row, then press Pick.';return}
  try{await navigator.clipboard.writeText('Thunk picks\n'+lines.join('\n'));$('said').textContent=lines.length===1?'1 pick copied':lines.length+' picks copied'}catch{$('said').textContent=lines.join(' · ')}
}
paint()
