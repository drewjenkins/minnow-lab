import {$,image,draw,lake} from './lake.js'
import {slots,tiers,stats} from './harbor.mjs'
import {sample,groups,current,choices,tryOn,effect,summary,parseLoadout} from './locker.mjs'
const sheet=image('/minnow-lab/play/season/MinnowOutfit.png')
const {bounds}=await fetch('season/MinnowOutfit.json').then(r=>r.json())
const cases={pair:sample(),full:sample()}
let {mode,person,slot}=parseLoadout(location.hash.slice(1))
let item=-1,undo=null
const tier=['#bfcde1','#72d686','#6ac7ff','#d49aff','#ffaf54','#ffe96a']
const drawCtx=el=>{const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx}
const short=(it)=>tiers[it.tier]+' '+slots[it.slot].toLowerCase()
const wearer=(s,it)=>it.owner<0?'In bag':it.owner===0?'On you':'On '+s.people[it.owner].name
const sprite=(n)=>'<canvas aria-hidden="true" width="32" height="30" data-piece="'+n+'"></canvas>'
const icon=(n)=>'<img alt="" src="/minnow-lab/art/icons-'+n+'.png">'
function drawPerson(ctx,s,n,x,y){
 const layer=(col,row)=>draw(ctx,sheet,col*40,row*56,40,56,x,y,40,56)
 layer(0,n)
 slots.forEach((_,j)=>{
  const it=s.items.find(a=>a.owner===n&&a.slot===j)
  if(it)layer(j+1,it.tier)
 })
}
function drawArt(){
 const s=cases[mode]
 for(const el of document.querySelectorAll('[data-portrait]')){
  const ctx=drawCtx(el)
  ctx.clearRect(0,0,40,34)
  drawPerson(ctx,s,+el.dataset.portrait,0,-3)
 }
 const big=$('angler')
 if(!big)return
 const c=drawCtx(big)
 c.save();c.scale(.7,.82);lake(c,864);c.restore()
 c.fillStyle='#503247';c.fillRect(24,77,57,8)
 c.fillStyle='#ab5e34';c.fillRect(25,78,55,5)
 c.fillStyle='#ffce83';c.fillRect(25,78,55,2)
 c.fillStyle='#502444';c.fillRect(34,85,6,13);c.fillRect(64,85,6,13)
 c.fillStyle='#ac6338';c.fillRect(35,85,3,13);c.fillRect(65,85,3,13)
 c.fillStyle='#2d3155';c.fillRect(38,76,29,2)
 c.save();c.translate(22,0);c.scale(1.5,1.5);drawPerson(c,s,person,0,0);c.restore()
 for(const el of document.querySelectorAll('[data-piece]')){
  const it=s.items[+el.dataset.piece]
  const [x,y,w,h]=bounds[it.tier][it.slot+1]
  const mag=Math.min(2,28/Math.max(w,h)),ww=Math.round(w*mag),hh=Math.round(h*mag)
  const ctx=drawCtx(el)
  ctx.clearRect(0,0,32,30)
  draw(ctx,sheet,40*(it.slot+1)+x,56*it.tier+y,w,h,Math.round((32-ww)/2),Math.round((30-hh)/2),ww,hh)
 }
}
function redraw(){
 const s=cases[mode],who=s.people[person],parts=groups(mode,person),group=parts[slot]
 const bag=choices(s,mode,person,slot)
 if(!bag.includes(item))item=bag.find(i=>s.items[i].owner<0)??bag[0]
 const pick=s.items[item],removing=pick.owner===person
 const {after,target,returned}=tryOn(s,mode,person,item)
 const name=person?who.name:'you'
 const old=s.items[target]
 const prior=document.activeElement
 const focus=prior?.id?'#'+prior.id:prior?.closest('button[data-owner],button[data-item],button[data-slot]')?.getAttribute('data-tag')
 const scroll=$('pocket')?.scrollTop||0
 const tag=(key,n)=>'data-'+key+'="'+n+'" data-tag="'+key+n+'"'
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('roster').innerHTML=s.people.map((p,n)=>'<button '+tag('owner',n)+' aria-pressed="'+(n===person)+'"><canvas width="40" height="34" aria-hidden="true" data-portrait="'+n+'"></canvas><span>'+p.name+'<small>'+(n?'Lv '+stats(s,n).level:'Angler')+'</small></span></button>').join('')
 $('person').innerHTML='<h2>'+who.name+' <small>· '+parts.length+' slots</small></h2><div class="figure"><canvas id="angler" width="104" height="98" aria-label="'+who.name+' in the current outfit"></canvas><div class="sockets">'+parts.map((part,n)=>{
  const at=current(s,mode,person,n),piece=s.items[at]
  return '<button '+tag('slot',n)+' aria-pressed="'+(n===slot)+'">'+(piece?sprite(at):'<span class="vacant">+</span>')+'<span>'+part.name+'<small>'+(piece?short(piece):'Empty')+'</small></span></button>'
 }).join('')+'</div><div class="actual">'+icon(person?'coin':'fish')+summary(s,person)+'</div>'
 $('bag').innerHTML='<h2>Shared bag <small>· '+group.name+'</small></h2>'+(group.slots.length>1?'<p>'+group.slots.map(i=>slots[i]).join(' / ')+'</p>':'')+'<div id="pocket">'+bag.map(i=>{
  const it=s.items[i]
  return '<button '+tag('item',i)+' aria-pressed="'+(i===item)+'" style="--rarity:'+tier[it.tier]+'">'+sprite(i)+'<span>'+short(it)+'<small>'+effect(person,it)+'</small></span><em>'+wearer(s,it)+'</em></button>'
 }).join('')+'</div>'
 const justEquipped=removing&&undo?.person===person&&undo.item===item
 const action=removing?'Take off':pick.owner>=0?'Move to '+name:person?'Give to '+name:'Equip'
 const moved=pick.owner>=0&&!removing
 const destination=returned<0?'the bag':returned===0?'you':s.people[returned].name
 const line=removing?'Returns to the bag.':old?short(old)+' goes to '+destination+'.':'Fits the empty slot.'
 const other=moved?'<small>'+s.people[pick.owner].name+' · '+summary(s,pick.owner)+' → '+summary(after,pick.owner)+'</small>':''
 const result=justEquipped?'<div><b>'+short(pick)+' · '+wearer(s,pick)+'</b><div class="next">'+summary(undo.before,person)+' → '+summary(s,person)+'</div><small>'+effect(person,pick)+'</small></div>':''
 $('comparison').innerHTML=(justEquipped?result:'<div><b>'+short(pick)+' · '+(removing?'Remove':effect(person,pick))+'</b><div class="next">'+who.name+' · '+summary(s,person)+' → '+summary(after,person)+'</div>'+other+'<small>'+line+'</small></div>')+'<div class="act">'+(undo?'<button id="undo">Undo</button>':'')+'<button id="wear">'+action+'</button></div>'
 $('tip').textContent=mode==='pair'?'You keep five slots. Each crewmate wears one piece for gold and one for speed.':'All four anglers have five slots. Select a slot to see what fits.'
 $('pocket').scrollTop=scroll
 if(focus&&/^[a-z0-9#-]+$/.test(focus)){
  const target=document.querySelector(focus.startsWith('#')?focus:'[data-tag="'+focus+'"]')
  target?.focus({preventScroll:true})
 }
 history.replaceState(null,'','#'+[mode,person,slot].join('-'))
 drawArt()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.mode){
  if(mode===d.mode)return
  mode=d.mode;slot=0;item=-1;undo=null
 }else if(d.owner!=null){
  person=+d.owner;slot=0;item=-1
 }else if(d.slot!=null){slot=+d.slot;item=-1}
 else if(d.item!=null)item=+d.item
 else if(b.id==='wear'){
  const s=cases[mode],it=s.items[item]
  const {after}=tryOn(s,mode,person,item)
  undo={before:s,person,slot,item};cases[mode]=after
  $('result').textContent=short(it)+' · '+wearer(after,after.items[item])+'. '+summary(after,person)
 }else if(b.id==='undo'&&undo){
  cases[mode]=undo.before;({person,slot,item}=undo);undo=null
  $('result').textContent='Last change undone.'
 }else if(b.id==='reset'){
  cases[mode]=sample();slot=0;item=-1;undo=null;$('result').textContent='Current layout reset.'
 }else return
 if(item===-1)$('pocket').scrollTop=0
 redraw()
})
redraw()
window.addEventListener('load',drawArt)
sheet.addEventListener('load',drawArt)
