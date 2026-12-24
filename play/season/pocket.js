import {modes,pages,locations,tools,upgrades,forecast,weather,pickMode,decode,fmt,fresh,count,haul,price,buy,sale,meal,land,step,gesture} from './pocket.mjs'
import {fishArt,paint,animateTiles} from './pocket-world.js'

const $=id=>document.getElementById(id)
const main=$('game'),canvas=$('lake'),sheet=$('sheet'),toast=$('toast')
const coarse=matchMedia('(pointer:coarse)'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const init=decode(location.hash)
let requested=init.layout,page=init.screen,s=fresh(init.large),mode,records,view={}
const chosen={[page]:init.n},scroll={}
let indexOpen=false,mirror=false,shinyView=false,toastTimer=0,previewLake=0
const line={depth:1,hooked:0,held:false,flash:0,used:false}
const nav={gear:'rod',skills:'ticket',basket:'crate',guide:'book',map:'special',lake:'fish'}
const spots={gear:[74,144],skills:[161,122],basket:[226,164],guide:[189,147],map:[367,110],lake:[345,180]}
const icon=id=>'<img class="glyph" alt="" src="/minnow-lab/art/icons-'+id+'.png">'
const fish=(f,large=false)=>'<canvas width="'+(large?110:58)+'" height="'+(large?44:28)+'" class="'+(large?'bigFish':'smallFish')+'" data-fish="'+f.row+'" data-shiny="'+!!f.shiny+'" aria-hidden="true"></canvas>'
const button=(action,body,skin='ice',attrs='')=>'<button type="button" data-do="'+action+'" class="'+skin+'" '+attrs+'>'+body+'</button>'
const badge=()=>button('wallet',icon('coin')+fmt(s.wallet)+'<span class="hold">'+icon('crate')+count(s)+'/'+s.cap+'</span>','night wallet','aria-label="'+fmt(s.wallet)+' gold. Hold '+count(s)+' of '+s.cap+'. Show details"')
const compare=()=>button('compare',modes[mode]+' <span aria-hidden="true">≡</span>','night compare','aria-label="Compare layouts. Current layout '+modes[mode]+'"')
const titleOf=(id)=>id==='lake'?'Go fishing':pages[id]
const goButton=(id,cls='')=>button('go:'+id,icon(nav[id])+'<span>'+titleOf(id)+'</span>',(id==='lake'?'gold':'ivory')+' '+cls)
const toolAmount=()=>[3,2,6,1][s.tool]
const showGold=n=>fmt(n)+'g'
const locationDay=i=>weather[forecast[s.lake][i]]
const rowName=f=>records[f.row].name
const nameOf=f=>(f.shiny?'Shiny ':'')+rowName(f)
const blankLine=()=>Object.assign(line,{depth:1,hooked:0,held:false,flash:0,used:false})
const curr=()=>chosen[page]||0
function notice(msg){
 clearTimeout(toastTimer)
 toast.textContent=msg
 toast.hidden=false
 toastTimer=setTimeout(()=>{toast.hidden=true},2350)
}
function remember(){
 const list=$('rows')
 if(list)scroll[list.dataset.section]=list.scrollTop
}
function jump(next){
 remember()
 if(next==='map')previewLake=s.lake
 indexOpen=false
 page=next
 if(page!=='lake')blankLine()
 render()
}
function size(){
 const w=innerWidth,h=innerHeight,portrait=w<h
 mode=pickMode(requested,coarse.matches,w)
 const W=Math.max(480,Math.round(270*w/h)),H=Math.round(W*h/w)
 if(canvas.width!==W)canvas.width=W
 if(canvas.height!==H)canvas.height=H
 const scale=Math.min(W/471,portrait?1.04:mode==='bar'?1.02:1.13)
 view={sea:page==='lake',scale,x:0,y:Math.round(portrait?H*.445-119*scale:146-155*scale)}
 main.className=mode+(mirror?' lefty':'')+(portrait?' tall':'')
}
function markers(){
 const labels=mode==='book'
 return Object.entries(spots).map(([id,[x,y]])=>{
  if(labels&&['lake','skills'].includes(id))return ''
  const X=100*(view.x+view.scale*x)/canvas.width
 const Y=100*(view.y+view.scale*(y-(id==='map'?19:0)))/canvas.height
  const text=titleOf(id)
  return button('go:'+id,'<i></i><span>'+text+'</span>','pin pin-'+id+(labels?' isLabel':''),
   'style="left:'+X+'%;top:'+Y+'%" aria-label="'+text+'" title="'+text+'"')
 }).join('')
}
function dock(){
 const where=locations[s.lake]
 const weatherBtn=button('go:map',icon(locationDay(s.day)[1])+'<span>'+where+'</span>','ivory place','aria-label="Forecast for '+where+'"')
 return '<div class="hud">'+badge()+weatherBtn+'<div class="space"></div>'+compare()+'</div>'+
  '<div class="targets">'+markers()+'</div>'+
  '<nav class="docknav" aria-label="Dock actions">'+
  (mode==='bar'?Object.keys(nav).map(k=>goButton(k)).join(''):
   mode==='book'?goButton('skills')+button('jump',icon('knot')+'All stops','night')+goButton('lake'):
   button('jump',icon('book')+'Dock menu','night')+'<span class="keys">1–5 Browse &nbsp; · &nbsp; Space Fish</span>'+goButton('lake'))+'</nav>'
}
function lake(){
 return '<div class="hud">'+button('back',icon('knot')+'Dock','ivory')+badge()+
 (s.meal?button('buff',fish(s.meal),'ice buff','aria-label="View meal bonus"'):'')+'<div class="space"></div>'+compare()+'</div>'+
 '<div class="readout"><span id="depth"></span><span id="hooked"></span></div>'+
 '<div class="reelTools">'+(s.tool===0?button('jig',icon('spark')+'<span id="pulse">Jig</span>','ice round','id="jig"'):'')+
 button('reel',icon(s.tool===2?'net':'spool')+'<span>Hold<br>to reel</span>','gold round','id="reel"')+'</div>'+
 (mode==='desktop'?'<div class="seaKeys keys">Hold left click or Space to reel'+(s.tool===0?' · Right click to jig':'')+'</div>':'')
}
function entries(){
 if(page==='basket')return s.fish.map(f=>[rowName(f),fish(f),(f.shiny?'Shiny ':'')+'×'+f.count,fish(f,true),
  (f.shiny?'Shiny · ':'')+f.count+' in hold · '+showGold(f.unit)+' each','Cook one for '+meal(f)+' next trip.'])
 if(page==='guide')return records.map(f=>[f.name,fish(f),'Lv '+(1+(f.row*7+4)%13),fish({...f,shiny:shinyView},true),
  'Level '+(1+(f.row*7+4)%13)+' · '+(f.row<10?'Minnow Lake':'Cypress Reach'),(shinyView?'Shiny':'Standard')+' colors · '+(1+f.row*17%68)+' fish sold'])
 if(page==='gear')return tools.map(([name,id,detail],i)=>[name,icon(id),i===s.tool?'On':'',icon(id),'Capacity · '+[3,2,6,1][i]+' fish',detail])
 if(page==='skills')return upgrades.map(([name,id,detail],i)=>[name,icon(id),s.ranks[i]===3?'MAX':showGold(price(s,i)),icon(id),
   'Rank '+s.ranks[i]+' / 3 · '+(s.ranks[i]===3?'Complete':showGold(price(s,i))),detail])
 if(page==='map')return forecast[previewLake].map((k,i)=>{
  const [name,id,desc]=weather[k]
  const label=['Today','Tomorrow','Day 3','Day 4','Day 5','Day 6','Day 7'][i]
  return [label,icon(id),name,icon(id),locations[previewLake]+' · '+name,desc]
 })
 return []
}
function actionRow(){
 const i=curr()
 if(page==='basket')return button('cook','Cook one','ice')+button('sell','Sell all · '+showGold(haul(s)),'gold')
 if(page==='guide')return button('shiny',icon('spark')+(shinyView?'Standard':'Shiny'),'ice')+button('favorite',icon('heart')+(s.favorites.includes(i)?'Saved':'Save'),'gold')
 if(page==='map')return button('travel','Switch lake','ice')+button('route',icon('tick')+'Set course','gold')
 if(page==='gear')return button('equip',i===s.tool?icon('tick')+'Equipped':'Equip','gold',i===s.tool?'disabled':'')
 if(page==='skills'){
  const full=s.ranks[i]>=3,gap=price(s,i)-s.wallet-haul(s)
  return button('buy',full?'Max rank':gap>0?'Need '+showGold(gap):'Buy rank · '+showGold(price(s,i)),'gold',full||gap>0?'disabled':'')
 }
}
function browser(){
 const rows=entries()
 const n=rows.length,i=chosen[page]=Math.min(curr(),Math.max(0,n-1)),item=rows[i]
 const book=mode==='book',list=!book||indexOpen
 const heading='<header class="hud">'+button('back',indexOpen?'Page':'Dock','ivory')+'<h1>'+pages[page]+'</h1>'+
  '<div class="space"></div>'+badge()+compare()+'</header>'
 if(!n)return '<section class="window empty">'+heading+'<article class="paper">'+icon('crate')+'<h2>Your hold is empty</h2>'+goButton('lake')+'</article></section>'
 const listItems=rows.map(([title,art,sub],k)=>{
  const star=page==='guide'&&s.favorites.includes(k)
  return button('select:'+k,art+'<b>'+title+'</b><small>'+(star?'♥ ':'')+sub+'</small>',
    'row '+(k===i?'gold':'ivory'),'aria-current="'+(k===i)+'"')
 }).join('')
 const listHtml=list?'<div id="rows" data-section="'+page+'" aria-label="'+pages[page]+' options">'+listItems+'</div>':''
 const pager=book&&!indexOpen?'<nav class="pager">'+button('prev','Prev','ice')+button('index','All '+n+' · '+(i+1)+'/'+n,'night')+button('next','Next','ice')+'</nav>':''
 const detail=book&&indexOpen?'':'<div class="detail"><article class="paper" id="swipe"><div class="illustration">'+item[3]+'</div>'+
  '<div class="copy"><h2>'+item[0]+'</h2><strong>'+item[4]+'</strong><p>'+item[5]+'</p></div></article>'+
  '<footer>'+actionRow()+'</footer></div>'
 return '<section class="window">'+heading+'<div class="spread'+(book?' flip':'')+'">'+listHtml+detail+'</div>'+pager+'</section>'
}
function render(){
 size()
 main.innerHTML=page==='dock'?dock():page==='lake'?lake():browser()
 const rows=$('rows')
 if(rows){
  rows.scrollTop=scroll[page]||0
  const row=rows.querySelector('[aria-current=true]')
  if(row){
   const y=row.getBoundingClientRect().top-rows.getBoundingClientRect().top
   if(y<0||y+row.offsetHeight>rows.clientHeight)rows.scrollTop+=y-(rows.clientHeight-row.offsetHeight)/2
  }
 }
 const tag=[requested,page,curr(),s.large?'full':''].filter(v=>v!=='').join('-')
 if(location.hash.slice(1)!==tag)history.replaceState(null,'','#'+tag)
 document.title=modes[mode]+' · '+pages[page]+' · In the Hold'
 animateTiles(records,0)
 if(page==='lake')updateLine()
}
function modal(title,text,actions,extra=''){
 release()
 sheet.innerHTML='<div class="dialogHeader"><h2 id="heading">'+title+'</h2>'+button('close','Close','ivory')+'</div>'+
  (text?'<p>'+text+'</p>':'')+extra+'<div class="options">'+actions+'</div>'
 sheet.setAttribute('aria-labelledby','heading')
 if(!sheet.open)sheet.showModal()
}
function compareMenu(){
 const layouts=Object.entries(modes).map(([id,label])=>button('mode:'+id,(id===requested?icon('tick'):'')+label,id===requested?'gold':'ice')).join('')
 const link=window===window.top?'<a class="night" href="/minnow-lab/#play/pocket/'+location.hash.slice(1)+'">Lab feedback</a>':''
 modal('Try a layout','Practice only. Switch layouts and keep your place.',button('reset','New haul','ivory')+button('full','Full hold','ivory')+button('mirror',mirror?'Right hand':'Left hand','ivory')+link,
  '<div class="options modes">'+layouts+'</div>')
}
function settle(cooking){
 const i=cooking?curr():-1
 const gold=sale(s,i)
 chosen.basket=0
 jump('dock')
 notice('+'+fmt(gold)+' gold'+(cooking?' · '+meal(s.meal):''))
}
function purchase(ok){
 const i=curr(),p=price(s,i)
 if(!ok&&s.wallet<p){
  modal('Sell your haul?','Sell '+count(s)+' fish for '+showGold(haul(s))+' and buy '+upgrades[i][0]+' for '+showGold(p)+'. You’ll have '+showGold(s.wallet+haul(s)-p)+' left.',
    button('close','Cancel','ivory')+button('confirmBuy','Sell & buy','gold'))
  return
 }
 if(buy(s,i,ok)){chosen.basket=0;render();notice(upgrades[i][0]+' · Rank '+s.ranks[i])}
}
function go(to){
 if(to==='lake'&&s.fish.length){
  modal('Head out?','Otis will sell your '+count(s)+' fish for '+showGold(haul(s))+' before you leave.',button('close','Cancel','ivory')+button('depart','Sell & sail','gold'))
  return
 }
 jump(to)
}
function choose(i){
 remember()
 chosen[page]=i
 indexOpen=false
 render()
}
function advance(by){
 if(!['dock','lake'].includes(page))choose(step(entries().length,curr(),by))
}
function back(){
 if(sheet.open){sheet.close();return}
 if(indexOpen){indexOpen=false;render();return}
 if(page==='lake')s.meal=null
 jump('dock')
}
function handle(key){
 const [action,arg]=key.split(':')
 if(sheet.open)sheet.close()
 switch(action){
  case 'compare':compareMenu();break
  case 'mode':remember();requested=arg;indexOpen=false;render();break
  case 'mirror':mirror=!mirror;render();break
  case 'full':case 'reset':s=fresh(action==='full');for(const k of Object.keys(chosen))delete chosen[k];jump('basket');break
  case 'jump':modal('Dock stops','',Object.keys(nav).map(k=>goButton(k)).join(''));break
  case 'go':go(arg);break
  case 'wallet':modal('Your hold',count(s)+' of '+s.cap+' fish · '+showGold(haul(s))+' aboard. Wallet · '+showGold(s.wallet)+'.',page==='lake'?button('back','Return to dock','gold'):goButton('basket')+goButton('skills'));break
  case 'buff':modal(nameOf(s.meal),meal(s.meal)+' until you dock.',button('close','Okay','gold'));break
  case 'back':back();break
  case 'index':indexOpen=true;render();break
  case 'select':choose(+arg);break
  case 'next':case 'prev':advance(action==='next'?1:-1);break
  case 'equip':s.tool=curr();render();notice(tools[s.tool][0]+' equipped');break
  case 'shiny':shinyView=!shinyView;render();break
  case 'favorite':s.favorites=s.favorites.includes(curr())?s.favorites.filter(k=>k!==curr()):s.favorites.concat(curr());render();break
  case 'travel':previewLake=1-previewLake;render();break
  case 'route':s.lake=previewLake;jump('dock');notice(locations[s.lake]+' · '+locationDay(0)[0]+' today');break
  case 'buy':purchase(false);break
  case 'confirmBuy':purchase(true);break
  case 'cook':{
   const f=s.fish[curr()]
   modal('Cook '+nameOf(f)+'?','Get '+meal(f)+' next trip. Otis sells the rest for '+showGold(haul(s)-f.unit)+'.',
    button('close','Cancel','ivory')+button('confirmCook','Cook & sell','gold'));break
  }
  case 'confirmCook':settle(true);break
  case 'sell':settle(false);break
  case 'depart':sale(s);chosen.basket=0;blankLine();jump('lake');break
  case 'jig':pulse();break
  case 'reel':if(!line.held)notice('Press and hold to reel');break
 }
}

let reelPointer=null,drag=null,catchClock=0
function release(){line.held=false;reelPointer=null;drag=null}
function pulse(){
 if(page!=='lake'||sheet.open||s.tool!==0||line.used||line.depth<.15||count(s)>=s.cap)return
 line.used=true
 line.hooked=Math.min(s.cap-count(s),line.hooked+4)
 line.flash=1
 updateLine()
}
function updateLine(){
 const full=count(s)>=s.cap
 $('depth').textContent=Math.round(line.depth*(32+s.ranks[2]*8))+' m'
 $('hooked').textContent=full?'Hold full':line.hooked+' / '+toolAmount()+' on line'
 if($('jig')){
  $('jig').disabled=line.used||full||line.depth<.15
  $('pulse').textContent=line.used?'Used':'Jig'
 }
 $('reel').disabled=full
 $('reel').classList.toggle('held',line.held)
}
function tick(dt){
 const last=line.depth,mealSpeed=s.meal?.row===3?(s.meal.shiny ? .4 : .2):0
 line.flash=Math.max(0,line.flash-2.6*dt)
 line.depth=Math.min(1,Math.max(0,last+dt*(line.held?-.72*(1+mealSpeed):.61)))
 if(!line.held&&line.depth>.16&&line.hooked<toolAmount()&&!line.used){
  catchClock+=dt
  if(catchClock>.46/(1+s.ranks[4]*.18)){
   line.hooked=Math.min(toolAmount(),s.cap-count(s),line.hooked+(s.tool===2?2:1))
   catchClock=0
  }
 }
 if(last>0&&!line.depth){
  const n=land(s,line.hooked)
  line.hooked=0;line.used=false;catchClock=0
  if(n){
   $('game').querySelector('.wallet').outerHTML=badge()
   notice(count(s)>=s.cap?'Hold full · Return to dock':'+'+n+' fish')
  }
 }
 updateLine()
}
function pointerDown(e){
 if(sheet.open||!e.isPrimary||e.button!==0)return
 const b=e.target.closest('button')
 if(page==='lake'&&(b?.id==='reel'||(!b&&mode==='desktop'))&&count(s)<s.cap){
  reelPointer=e.pointerId
  line.held=true
  main.setPointerCapture(e.pointerId)
  e.preventDefault()
 }else if(mode==='book'&&e.target.closest('#swipe')){
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  main.setPointerCapture(e.pointerId)
 }
}
function pointerEnd(e){
 if(e.pointerId===reelPointer)release()
 if(drag&&e.pointerId===drag.id){
  const dx=gesture(e.clientX-drag.x,e.clientY-drag.y)
  drag=null
  if(dx&&e.type==='pointerup')advance(dx)
 }
}
function keyboard(e){
 if(!records||e.altKey||e.ctrlKey||e.metaKey)return
 if(sheet.open)return
 const k=e.key
 if(k==='Escape'){back();return}
 if(page==='lake'&&k===' '&&!e.target.closest('button')){
  e.preventDefault()
  if(count(s)<s.cap)line.held=true
  return
 }
 if(e.repeat)return
 if(page==='lake'&&k.toLowerCase()==='j')pulse()
 if(page==='dock'){
  if(/^[1-5]$/.test(k))go(Object.keys(nav)[+k-1])
  if(k===' '&&!e.target.closest('button')){e.preventDefault();go('lake')}
 }else if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k)){
  e.preventDefault();advance(['ArrowRight','ArrowDown'].includes(k)?1:-1)
 }
}
function start(){
 for(const container of [main,sheet])container.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(b)handle(b.dataset.do)
 })
 main.addEventListener('contextmenu',e=>{
  if(page==='lake'){e.preventDefault();pulse()}
 })
 main.addEventListener('pointerdown',pointerDown)
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(evt,pointerEnd)
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',release)
 window.addEventListener('keydown',keyboard)
 window.addEventListener('keyup',e=>{if(e.key===' ')release()})
 function resize(){release();remember();render()}
 window.addEventListener('resize',resize)
 coarse.addEventListener('change',resize)
 sheet.addEventListener('click',e=>{
  if(e.target===sheet){
   const r=sheet.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
  }
 })
 render()
 let last=0,tileTime=0
 function frame(now){
  requestAnimationFrame(frame)
  if(now-last<(page==='lake'?30:page==='dock'?60:120))return
  const dt=Math.min((now-last)/1000,.1)
  const t=reduce.matches?0:now/1000
  last=now
  if(page==='lake'&&!sheet.open)tick(dt)
  paint(canvas,t,view,s,line,records)
  if(now-tileTime>=125){animateTiles(records,t,true);tileTime=now}
 }
 requestAnimationFrame(frame)
}
main.innerHTML='<div class="keys">Unpacking the tackle box…</div>'
fishArt().then(items=>{records=items;start()}).catch(err=>{
 console.error(err)
 main.innerHTML='<div class="keys">Couldn’t load the lake. <a class="gold" href="">Retry</a></div>'
})
