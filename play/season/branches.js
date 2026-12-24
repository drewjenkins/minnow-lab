import {byId,gateAt,gold,visible,start,limits,quote,buy,undo,wallet,example,encode,decode} from './branches.mjs'
import {encode as landingLink} from './landing.mjs'
const $=sel=>document.querySelector(sel)
const all=sel=>Array.from(document.querySelectorAll(sel))
let state=decode(location.hash.slice(1))
let freshGate=state.history.length?0:state.p
const img=(art,cls='')=>'<img class="'+cls+'" src="/minnow-lab/art/'+art+'.png" alt="">'
const icon=art=>img(['hull','basket','purse'].includes(art)?'dock-'+art:'icons-'+(art==='bowl'?'fish':art))
const scene={
 boat:img('town-skiff'),
 tackle:img('dock-tackle'),
 landing:img('icons-special'),
 crew:'<i></i><i></i><i></i>'+img('dock-hull'),
 aquarium:img('town-aquarium')+img('town-doors','doors')+img('town-round-window','window left')+img('town-round-window','window right')+img('town-sign','plaque')+img('town-crest','crest'),
 shop:img('town-boatyard')+img('icons-hat','badge'),
 sushi:img('town-market')+img('town-awning','awning')+img('icons-fish','fish')
}
const sample=()=>[500,1000,2500,5000,12500,25000][state.p]
const fractions=n=>[0,1,3,6][n]
function announce(text){
 const el=$('#message')
 el.textContent=text
 clearTimeout(announce.timeout)
 announce.timeout=setTimeout(()=>el.textContent='',1650)
}
function updateTop(){
 $('#cash').textContent=gold(wallet(state))
 const grant=Math.min(sample(),9999999-state.earned)
 $('#haul').textContent=grant?'Haul +'+gold(grant):'Purse full'
 $('#haul').disabled=!grant
 $('#undo').disabled=!state.history.length
 for(const el of all('[data-p]'))el.setAttribute('aria-pressed',+el.dataset.p===state.p)
 const gate=gateAt(state.p)
 $('#unlock').innerHTML=gate?icon(gate[3])+'<b>'+gate[0]+'</b> · '+gate[1].toLocaleString('en-US')+' sold · '+(state.p===3?'New water on your map':'Branch unlocked'):'<b>First season</b> · Pick a prestige to preview the next season. Ranks reset each time.'
 $('#rules').hidden=!gate
 if(!gate)return
 const options=$('#ranks')
 if(options.length!==limits(state.p)+1){
  options.replaceChildren()
  for(let i=0;i<=limits(state.p);i++)options.add(new Option(i+' · '+fractions(i)+(i===1?' pearl':' pearls'),i))
 }
 options.value=state.provision
 for(const el of all('[data-rate]'))el.setAttribute('aria-pressed',+el.dataset.rate===state.rate)
 $('#seed').textContent=gold(state.rate*state.provision)+' start'
}
function lane(g){
 const lane=document.createElement('section')
 lane.className='lane '+(g.nodes.some(n=>n.parents.length)?'fork':'straight')
 lane.id='lane-'+g.id
 lane.setAttribute('aria-label',g.name)
 lane.innerHTML='<svg class="lines" aria-hidden="true"></svg><div class="sign"><div class="scene '+g.id+'" aria-hidden="true">'+scene[g.id]+'</div><h2>'+g.name+'</h2></div>'
 for(const n of g.nodes){
  const btn=document.createElement('button')
  btn.dataset.node=n.id
  btn.className='node'
  btn.innerHTML='<span class="tile">'+icon(n.art)+'<i></i></span><b>'+n.name+'</b><small></small>'
  btn.onclick=()=>{
   state.selected=n.id
   if(g.gate===freshGate)freshGate=0
   render()
   reveal(btn)
  }
  lane.append(btn)
 }
 return lane
}
function reveal(el){
 const map=$('#map'),bounds=map.getBoundingClientRect(),box=el.getBoundingClientRect()
 const delta=box.bottom>bounds.bottom-6?box.bottom-bounds.bottom+8:box.top<bounds.top+6?box.top-bounds.top-8:0
 if(delta)map.scrollTop+=delta
}
// Route from the rendered tile anchors. Each fork uses the empty space between columns.
function lines(){
 for(const lane of all('.lane')){
  const svg=lane.querySelector('svg'),origin=svg.getBoundingClientRect(),out=[]
  function point(el){
   const box=el.getBoundingClientRect()
   return [Math.round(box.left-origin.left+box.width/2),Math.round(box.top-origin.top+box.height/2)]
  }
  const root=point(lane.querySelector('.sign h2'))
  const tiles=Array.from(lane.querySelectorAll('.node'))
  const anchor=id=>point(lane.querySelector('[data-node="'+id+'"] .tile'))
  function line(path,open=true){
   out.push('<path d="'+path+'" class="'+(open?'open':'closed')+'"/>')
  }
  const compact=matchMedia('(max-width: 540px)').matches
  const first=anchor(tiles[0].dataset.node)
  const base=compact?12:16
  line('M'+base+' '+root[1]+'H'+root[0])
  if(compact)line('M'+base+' '+first[1]+'H'+first[0])
  else line('M'+root[0]+' '+root[1]+'V'+first[1]+'H'+first[0])
  if(lane.classList.contains('straight')){
   line('M'+first.join(' ')+'H'+anchor(tiles.at(-1).dataset.node)[0])
  }else{
   for(const tile of tiles){
    const id=tile.dataset.node
    const [x,y]=anchor(id)
    for(const parent of byId[id].parents){
     const [px,py]=anchor(parent)
     // Independent paths enter the side of a tile instead of crossing its name.
     const bend=px+(x-px)/2
     const corner=Math.round(bend)
     line('M'+px+' '+py+'H'+corner+'V'+y,!!state.ranks[parent])
     if(parent===byId[id].parents[0])line('M'+corner+' '+y+'H'+x,byId[id].parents.every(key=>state.ranks[key]>0))
    }
   }
  }
  svg.innerHTML=out.join('')
 }
 const tree=$('#tree'),last=tree.lastElementChild
 if(last){
  const rect=tree.getBoundingClientRect()
  const end=last.querySelector(matchMedia('(max-width: 540px)').matches?'.tile':'h2').getBoundingClientRect()
  tree.style.setProperty('--height',Math.round(end.top-rect.top+end.height/2)+'px')
 }
}
function paintNode(btn){
 const {n,r,need,price,canBuy}=quote(state,btn.dataset.node)
 const status=price==null?'done':need.length?'locked':canBuy?'ready':'short'
 btn.dataset.status=status
 btn.setAttribute('aria-pressed',n.id===state.selected)
 btn.querySelector('i').innerHTML=({done:icon('tick'),locked:icon('lock'),ready:'+',short:''})[status]
 btn.querySelector('small').textContent=r+'/'+n.prices.length+(price==null?' · Max':' · '+gold(price))
 btn.setAttribute('aria-label',n.name+', rank '+r+' of '+n.prices.length+', '+(price==null?'complete':(need.length?'locked, ':'')+gold(price)))
}
function detail(){
 const {n,r,need,price,canBuy}=quote(state,state.selected)
 const next={...state.ranks,[n.id]:r+1}
 const max=price==null
 const [label,total]=example(n.id,state.ranks)
 const compare=(from,to)=>'<b>'+from+'</b>'+(max?'':' <span>→</span> <b>'+to+'</b>')
 const effect=compare(n.effect(r),max?'':n.effect(r+1))
 const landing=n.group==='landing'
 const strip=width=>'<span class="band-preview" aria-hidden="true" style="--width:'+width+'"></span>'
 const demo=n.id==='grip'?'<div class="sample"><p>'+label+'</p><div class="bands">'+strip(total)+(max?'':strip(example(n.id,next)[1]))+'</div></div>':(n.gate||landing)?'<div class="sample"><p>'+label+'</p><span class="figures">'+compare(total,max?'':example(n.id,next)[1])+'</span></div>':''
 const desc=n.id==='value'&&!state.p?'Increase the sale multiplier by one for every fish.':n.text
 $('#details').innerHTML='<div class="lead">'+icon(n.art)+'<div><small>'+(n.gate?'Preview':'Core skill')+' · '+r+'/'+n.prices.length+'</small><h2 id="selection">'+n.name+'</h2></div></div><div class="effects">'+effect+'</div><p class="desc">'+desc+'</p>'+demo
 $('#practice').hidden=!landing
 if(landing){
  const tag=landingLink({gear:'rod',speed:'steady',cue:'gate',light:'morning',prize:state.ranks.prize,grip:state.ranks.grip})
  $('#practice').href='/minnow-lab/#play/landing/'+tag
 }
 $('#details').scrollTop=0
 $('#requirement').textContent=max?'Fully upgraded':need.length?'Requires '+need.map(id=>byId[id].name).join(' + '):canBuy?gold(wallet(state)-price)+' left after purchase':'Need '+gold(price-wallet(state))+' more'
 $('#buy').disabled=!canBuy
 $('#buy').textContent=max?'Max rank':'Buy rank '+(r+1)+' · '+gold(price)
}
function render(rebuild=false){
 updateTop()
 const tree=$('#tree')
 if(rebuild){
  tree.replaceChildren(...visible(state.p).map(lane))
  $('#map').scrollTop=0
 }
 for(const g of visible(state.p))$('#lane-'+g.id).classList.toggle('new',freshGate>0&&g.gate===freshGate)
 all('[data-node]').forEach(paintNode)
 lines()
 detail()
 history.replaceState(null,'','#'+encode(state))
 if(rebuild)reveal($('[data-node="'+state.selected+'"]').closest('.lane'))
}
function reset(p){
 if(p===state.p)state=start(p,state.rate,state.provision)
 else {state=start(p,state.rate);freshGate=p}
 render(true)
}
for(const el of all('[data-p]'))el.onclick=()=>{
 if(+el.dataset.p!==state.p){
  reset(+el.dataset.p)
  announce('Season '+(state.p+1)+' · Gold ranks reset')
 }
}
function changePurse(overrides){
 const test={...state,...overrides}
 if(wallet(test)<0){
  $('#ranks').value=state.provision
  return announce('Undo a purchase or add a haul first.')
 }
 state=test
 render()
}
for(const el of all('[data-rate]'))el.onclick=()=>changePurse({rate:+el.dataset.rate})
$('#ranks').onchange=e=>changePurse({provision:+e.target.value})
$('#reset').onclick=()=>reset(state.p)
$('#haul').onclick=()=>{state.earned=Math.min(state.earned+sample(),9999999);render()}
$('#undo').onclick=()=>{if(undo(state)){render();reveal($('[data-node="'+state.selected+'"]'))}}
$('#buy').onclick=()=>{
 if(buy(state,state.selected)){
  if(byId[state.selected].gate===freshGate)freshGate=0
  render()
  announce(byId[state.selected].name+' · Rank '+state.ranks[state.selected])
 }
}
window.addEventListener('hashchange',()=>{state=decode(location.hash.slice(1));freshGate=state.history.length?0:state.p;render(true)})
render(true)
new ResizeObserver(lines).observe($('#tree'))
document.fonts.ready.then(lines)
