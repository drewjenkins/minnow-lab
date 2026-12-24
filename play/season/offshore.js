import {$,draw,image,skiff,animate,lake} from './lake.js'
import {nodes,snapshot,unpack,cycle} from './offshore.mjs'
const num=n=>n.toLocaleString('en-US'),state=unpack(location.hash)
const boat=image('dock-hull'),crate=image('icons-crate'),coin=image('icons-coin'),c=document.querySelector('canvas').getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let started=0
animate(t=>{
 const frame=reduce.matches?0:t
 lake(c,frame,false)
 const phase=reduce.matches?0.5:(t-started)%5400/5400
 skiff(c,frame,102,68)
 if(state.service){
  const x=Math.round(205+185*Math.pow(Math.max(0,Math.abs(phase-.5)*2-.20),2))
  const y=74+Math.round(1.4*Math.sin(frame*.0029))
  c.save()
  c.translate(x,y)
  if(phase>.5)c.scale(-1,1)
  draw(c,boat,-36,-5,72,15)
  c.restore()
  const handoff=Math.min(1,Math.max(0,(phase-.36)/.16))
  const lift=Math.sin(Math.PI*handoff)
  draw(c,crate,Math.round(61+(x-72)*handoff),Math.round(46+(y-68)*handoff-26*lift),22,22)
  if(phase>.52&&phase<.76){
   const paid=(phase-.52)/.24
   draw(c,coin,Math.round(187-76*paid),Math.round(48-24*Math.sin(paid*Math.PI)),21,21)
  }
 }else{
  c.fillStyle='#50404a'
  c.fillRect(129,63,1,50)
  draw(c,crate,61,46,22,22)
 }
})
const buttons=nodes.map((node,i)=>{
 const el=document.createElement('button')
 el.onclick=()=>{
  const {cost,canBuy}=state.quotes[i]
  if(canBuy)refresh(state.mode,state.history+i,node.name+' · Rank '+(state.quotes[i].rank+1)+' bought for '+num(cost)+'g')
 }
 $('tree').append(el)
 return el
})
function refresh(mode,history,message) {
 Object.assign(state,snapshot(mode,history))
 const {gold,spent,hold,rod,net,reel,quotes,service}=state
 $('budget').value=$('budget').options[mode].value
 $('undo').disabled=$('reset').disabled=!state.history
 $('wallet').textContent=num(gold)+'g'
 $('spent').textContent=state.history.length+'/16 ranks · '+num(spent)+'g spent'
 buttons.forEach((el,i)=>{
  const {rank,needs,cost,canBuy}=quotes[i]
  const {name,icon,unit,values}=nodes[i]
  const maximum=rank===4
  const text=maximum?'Max rank':needs.length?(i===3?'Both sides I':'Crates I'):num(cost)+'g'
  el.className=maximum?'max':needs.length?'lock':canBuy?'':'poor'
  el.disabled=!canBuy
  const value='+'+values[maximum?rank:rank+1]+(unit.startsWith('%')?'':' ')+unit
  el.title=maximum?'Fully upgraded':needs.length?'Requires '+needs.map(n=>nodes[n].name+' I').join(' and '):canBuy?'Buy rank '+(rank+1):num(cost-gold)+'g short'
  el.setAttribute('aria-label',name+' rank '+rank+' of 4. '+value+'. '+text+'. '+el.title)
  el.innerHTML='<img src="/minnow-lab/art/icons-'+icon+'.png" alt=""><b>'+name+'</b><em>'+value+'</em><i>'+
    values.slice(1).map((_,k)=>'<span class="'+(k<rank?'on':'')+'"></span>').join('')+'</i><strong>'+text+'</strong>'
 })
 $('change').textContent=message||(!state.history?'Buy Hold Crates to open both fishing upgrades.':'Each price buys the next rank. Bonuses show the new total.')
 $('stats').innerHTML=[[hold,'Hold'],[rod,'Rod'],[net,'Net'],[reel+'%','Reel']].map(([n,t])=>'<span><b>'+n+'</b>'+t+'</span>').join('')
 $('home').setAttribute('aria-pressed',!service)
 $('pickup').setAttribute('aria-pressed',service)
 const {fishing,transfer,seconds}=cycle(hold,service)
 $('times').innerHTML='<b>'+fishing+'s to fill</b><span>'+transfer+(service?'s pickup':'s home')+'</span>'
 $('bar').firstElementChild.style.width=100*fishing/seconds+'%'
 $('timing').textContent=seconds+'s per load at 24 fish/s. '+(service?'The boat stays out. Otis buys the full hold.':'Excludes the sale and the next trip out.')
 document.title='Offshore · '+state.history.length+' ranks · '+(service?'Dinghy':'Return')+' · '+num(gold)+'g left'
 window.history.replaceState(null,'','#'+mode+'-'+state.history+'-'+Number(service))
 if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
}
$('budget').onchange=()=>refresh($('budget').selectedIndex,'')
$('undo').onclick=()=>refresh(state.mode,state.history.slice(0,-1))
$('reset').onclick=()=>refresh(state.mode,'')
for(const id of ['pickup','home'])$(id).onclick=()=>{
 state.service=id==='pickup'
 started=performance.now()
 refresh(state.mode,state.history)
}
refresh(state.mode,state.history)
