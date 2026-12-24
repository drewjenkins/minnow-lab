import {$,draw,image,skiff,animate} from './lake.js'
import {styles,cards,active,loadout,compare,offers,decode,encode} from './levels.mjs'

const state=decode(location.hash),n=cards.length
const num=x=>x.toLocaleString('en-US')
const icon=i=>'<img alt="" src="/minnow-lab/art/icons-'+cards[i%n][0]+'.png">'
for(const [i,name] of styles.entries())$('style').add(new Option(name,i))
for(let i=0;i<5;i++)$('season').add(new Option('Season '+(i+1),i))
for(const id of ['style','season']){
 $(id).value=state[id]
 $(id).onchange=()=>{state[id]=Number($(id).value);state.picks=[];if(state.season<3)state.offshore=false;render()}
}
$('offshore').onchange=()=>{state.offshore=$('offshore').checked;render()}
$('undo').onclick=()=>{state.picks.pop();render()}
$('reset').onclick=()=>{state.picks=[];render()}
let position=0, boatAt
const sky=image("dock-sky"),mountains=image("dock-mountains"),water=image("dock-water")
const c=document.querySelector('canvas').getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
animate(t=>{
 const ratio=c.canvas.clientWidth / Math.max(1,c.canvas.clientHeight)
 const w=Math.max(250,Math.round(120*ratio))
 if(w!==c.canvas.width)c.canvas.width=w
 const frame=reduced.matches?0:t
 c.imageSmoothingEnabled=false
 c.fillStyle='#7bc3e2'
 c.fillRect(0,0,w,120)
 draw(c,sky,0,8,560,131,0,-6,w,90)
 for(let x=0;x<w;x+=560)draw(c,mountains,x,-10,560,62)
 for(let x=0;x<w;x+=480)draw(c,water,x,44,480,130)
 for(let j=0;j<Math.ceil(w/6);j++){
  c.fillStyle=j%4?'#7de9d47a':'#ffe49cb0'
  c.fillRect(((j*67+Math.floor(frame/180)*(j%3+1)/2)|0)%w,47+j*23%46,2+j%9,1)
 }
 if(reduced.matches||boatAt===undefined)boatAt=position
 boatAt+=(position-boatAt)*.12
 skiff(c,frame,Math.round(58+(w-116)*boatAt),60)
})
function render(){
 const {season,style,picks}=state,idx=picks.length
 $('plan').hidden=season<3
 $('offshore').checked=!!state.offshore
 const {goal,rows,total}=compare(style,season,state.offshore)
 const next=rows[1]
 const pct=x=>100*(x-.5)/total
 position=idx===6?1:pct(next.trips[idx])/100
 $('goal').textContent=num(goal)+' fish to sell  ·  '+total+' trips'
 $('routes').innerHTML=rows.map(({limits,trips,quiet},j)=>{
  const dots=[...new Set(trips)].map(t=>{
   const matches=limits.filter((_,i)=>trips[i]===t)
   const selected=j&&trips[idx]===t
   return '<i title="Trip '+t+' · '+matches.join(' and ')+' XP" class="'+(matches.length>1?'double ':'')+(selected?'current':'')+'" style="left:'+pct(t)+'%">'+(matches.length>1?matches.length:'')+'</i>'
  })
  return '<div class="route"><b>'+(j?'Scaled XP':'Fixed XP')+'</b><div class="track" role="img" aria-label="Choices on trips '+trips.join(', ')+'"><div class="fill" style="width:'+pct(trips.at(-1))+'%"></div>'+dots.join('')+'</div><output>'+quiet+' trip'+(quiet===1?'':'s')+' after cap</output></div>'
 }).join('')
 const equipped=loadout(picks)
 $('kit').innerHTML=Array.from({length:6},(_,i)=>{
  const p=equipped[i]
  if(p===undefined)return '<span></span>'
  const [,base,desc,upgrade,detail]=cards[p%n]
  const name=p>=n?base+' · '+upgrade+' · '+detail:base+' · '+desc
  return '<span title="'+name+'" aria-label="'+name+'" class="'+(p>=n?'up':'')+'">'+icon(p)+'</span>'
 }).join('')
 $('call').textContent=idx===6?'Season build':idx<3?'Pick a perk  ·  '+(idx+1)+' / 6':'Upgrade or add a perk  ·  '+(idx+1)+' / 6'
 $('xp').textContent=idx===6?'Last pick on trip '+next.trips[5]:'Trip '+next.trips[idx]+'  ·  '+num(next.limits[idx])+' XP'
 $('undo').disabled=$('reset').disabled=!idx
 const options=$('options')
 options.replaceChildren()
 for(const p of idx===6?equipped:offers(picks,season)){
  const el=document.createElement(idx===6?'article':'button')
  const [,base,desc,upgrade,detail]=cards[p%n]
  const tag=p>=n?'Upgrade '+base:active(p)?'Ability':'Passive'
  el.className=p>=n?'upgrade':''
  el.innerHTML='<span class="type">'+icon(p)+tag+'</span><b>'+(p>=n?upgrade:base)+'</b>'+'<span>'+(p>=n?detail:desc)+'</span>'
  if(idx<6)el.onclick=()=>{state.picks.push(p);render();if(picks.length===6)$('undo').focus({preventScroll:true})}
  options.append(el)
 }
 $('note').textContent=idx===6?'A gold border marks an upgraded perk. Restart to try another build.':'Pick a card to jump to the next choice. The white ring follows your trip. This practice build stays out of your save.'
 document.title='Perks at sea · Season '+(season+1)+' · '+styles[style]+' · '+idx+' picked'+(state.offshore?' · Offshore':'')
 history.replaceState(null,'',encode(state))
 if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
}
render()
