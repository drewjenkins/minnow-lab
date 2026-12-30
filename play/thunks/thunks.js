import {rows,styles,measured} from './rows.mjs'
const $=id=>document.getElementById(id),best='deck',nameOf=id=>styles.find(s=>s.id===id).name
let audio=null,filters=null,show=null
const make=(tag,props={},...inside)=>{const e=Object.assign(document.createElement(tag),props);e.append(...inside);return e}

for(const s of styles)$('styles').append(make('dt',{textContent:s.name+(s.id===best?' ★':'')}),make('dd',{textContent:s.text}))
for(const row of rows){
  row.film=make('video',{playsInline:true,preload:'none',poster:`thunks/${row.id}.jpg`,onclick:()=>press(row,row.heard??best)})
  row.film.setAttribute('aria-hidden','true')
  row.film.onended=()=>show?.row===row&&stop()
  row.film.onerror=()=>{if(show?.row===row)$('doing').textContent='Could not load. Press again.'}
  row.buttons=styles.map(s=>{const b=make('button',{textContent:s.name+(s.id===best?' ★':''),onclick:()=>press(row,s.id)});b.setAttribute('aria-label',`${row.title}: ${s.name}`);return b})
  const group=make('div',{className:'group'},...row.buttons)
  $(row.at).append(make('div',{className:'row film'},row.film,make('h3',{textContent:row.title}),make('p',{textContent:row.text}),group))
}
for(const [name,...cells] of measured)$('measured').append(make('tr',{},make('th',{textContent:name}),...cells.map(c=>make('td',{textContent:c}))))
const switches=styles.map(s=>make('button',{textContent:s.name,onclick:()=>show&&begin(show.row,s.id,show.row.film.currentTime)}))
$('versions').append(...switches)

function paint(){
  for(const row of rows)row.buttons.forEach((b,i)=>b.setAttribute('aria-pressed',show?.row===row&&show.style===styles[i].id))
  $('bar').hidden=!show
  switches.forEach((b,i)=>b.setAttribute('aria-pressed',show?.style===styles[i].id))
}
// Another version of an action starts it over, so its sound is heard from the start. A trip goes on where it was.
function press(row,style){
  if(show?.row===row&&show.style===style)return stop()
  begin(row,style,row.trip&&show?.row===row?row.film.currentTime:0)
}
function stop(){show?.row.film.pause();show=null;paint()}
function begin(row,style,from=0){
  if(show&&show.row!==row)show.row.film.pause()
  const {film}=row,file=`thunks/${row.id}-${style}.mp4`
  row.heard=style;show={row,style};$('title').textContent=row.title;$('doing').textContent='Loading…'
  if(film.getAttribute('src')!==file)film.src=file
  // The picture and its sound are one file, so they can't drift apart.
  const at=()=>{if(show?.row===row)film.currentTime=from}
  if(film.readyState)at();else film.addEventListener('loadedmetadata',at,{once:true})
  volume();small();film.play().catch(()=>{/* another press came first, or onerror tells */})
  paint();tick(show)
}
function tick(mine){
  if(mine!==show)return
  const {film}=mine.row
  if(!film.paused&&film.readyState>2)$('doing').textContent=nameOf(mine.style)
  $('head').style.left=100*(film.currentTime/film.duration||0)+'%'
  setTimeout(()=>tick(mine),40)
}
function volume(){for(const {film} of rows)film.volume=($('volume').value/100)**2}
// Two filters take away what a laptop is too small to play. A film goes through them only once the box was ticked, because a phone on silent mutes what does.
function small(){
  const on=$('small').checked
  if(!audio&&!on)return
  if(!audio){audio=new AudioContext();filters=[0,1].map(()=>{const f=audio.createBiquadFilter();f.type='highpass';return f});filters[0].connect(filters[1]).connect(audio.destination)}
  void audio.resume()
  if(show&&!show.row.wired){show.row.wired=true;audio.createMediaElementSource(show.row.film).connect(filters[0])}
  for(const f of filters)f.frequency.value=on?200:10
}
$('volume').oninput=volume;$('small').onchange=small;$('stop').onclick=stop
paint()
