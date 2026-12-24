import {$,image,draw,animate,load,save,lake,boat} from './lake.js'
import * as m from './harbor.mjs'
import {openChest,crownSample} from './treasure.js'
const fmt=x=>x.toLocaleString('en-US'),g=x=>fmt(x)+'g',doll=image('/minnow-lab/play/season/MinnowOutfit.png'),school=image('/minnow-lab/play/season/MinnowFish.png')
const faces=await fetch('season/MinnowOutfit.json').then(r=>r.json())
const labels={hands:'Fishing crew',gear:'Outfitter',chest:'Sunken treasure',legacy:'Lake Pearls'},titles=['Hat','Vest','Boots','Gloves','Charm']
const rigKey='harbor-v1',runKey='harbor-from-start'
// A first visit to the prestige study should explain the real first season.
// Never discard or silently replace an existing practice save.
const firstVisit=location.hash==='#legacy'&&!load(rigKey,null)&&!load(runKey,null)
let key=load('practice-mode',firstVisit?runKey:rigKey)===runKey?runKey:rigKey
if(firstVisit)save('practice-mode',key)
function practice(){
 const s=load(key,m.fresh(key===rigKey))
 // Keep gear and the unlocked example features for older sample saves.
 if(key===rigKey&&!s.legacy)s.legacy={1:true,2:true,3:!!s.cypress}
 return s
}
let state=practice(),which=0,selected=0,page='hands',active=true,prior=performance.now(),saved=0,toast=0
const lucky=()=>load('cat',{}).end>Date.now(),wallet=()=>{$('wallet').textContent='Season '+state.season+'  ·  '+g(state.coins)+'  ·  '+state.pearls+' pearls'}
function persist(){save(key,state);wallet()}
function note(a){$('result').textContent=a;clearTimeout(toast);toast=setTimeout(()=>$('result').textContent='',3900)}
const button=(fn,text,kind='',off=false)=>'<button data-do="'+fn+'" class="'+kind+'" '+(off?'disabled':'')+'>'+text+'</button>'
const badge=t=>'<b class="rarity r'+t+'">'+m.tiers[t]+'</b>'
const wearer=it=>it.owner===-1?'In bag':state.people[it.owner].name
function prompt(title,detail,label,action){
 let d=$('confirm');$('ask').textContent=title;$('detail').textContent=detail;$('ok').textContent=label;d.returnValue='no';d.onclose=()=>{if(d.returnValue==='yes'){action();render()}};d.showModal()
}
$('reset').onclick=()=>key===runKey?prompt('Start this practice run over?', 'Restart at the first fishing day with no sold fish. Your other sample and your game are separate.', 'Restart practice',()=>{highlighted=-1;state=m.fresh();selected=0;which=0;resetCast();active=false}):prompt('Reload the practice save?','Replace this harbor sample with two hires, a mixed bag of gear and a nearly complete first season. Your cat and Unity save stay as they are.','Reload sample',()=>{highlighted=-1;state=m.fresh(true);selected=0;which=0;resetCast();note('Practice save reloaded')})
function piece(c,col,row,x,y,w,h){draw(c,doll,col*40,row*56,40,56,x,y,w,h)}
function person(c,id,x,y,w,h){
 piece(c,0,id,x,y,w,h)
 for(let col=1;col<=5;col++){let ix=state.items.find(it=>it.slot===col-1&&it.owner===id);if(ix)piece(c,col,ix.tier,x,y,w,h)}
}
const canvas=el=>{let c=el.getContext('2d');c.imageSmoothingEnabled=false;return c}
function roster(){
 if(!m.has(state,1))return '<section class="stack"><h2>Pip is waiting at the pier</h2><p>Sell 180 fish, settle up and start your second season to meet your first crewmate. Pip joins for free.</p><div class="actions">'+button('page:legacy','See the first goal','gold')+button('page:chest','Practice a sale','plain')+'</div></section>'
 return '<section class="bar paper"><span id="atSea">'+(active?'Fishing at Minnow Lake':'Resting at the dock')+'</span><div class="actions">'+button('work',active?'Return to dock':'Go fishing','plain')+button('sweep','Collect all','gold')+'</div></section><div class="crew">'+state.people.map((p,i)=>{
  if(!i)return ''
  const cost=m.hireCost(p)
  return '<section><h2>'+p.name+'</h2><canvas class="window" width="144" height="75" id="boat'+i+'"></canvas><b id="phase'+i+'"></b><div class="meter"><b id="progress'+i+'"></b></div><div id="stats'+i+'"></div><div class="bar"><strong id="purse'+i+'"></strong><span class="compact">Training '+p.rank+'/3</span></div><div class="actions">'+button('hire:'+i,(p.hired?isFinite(cost)?'Train · '+g(cost):'Fully trained':'Hire · '+g(cost)),'gold',state.coins<cost)+button('outfit:'+i,'Gear','',!p.hired)+'</div></section>'
 }).join('')+'</div><section class="paper"><div class="bar"><b>Fish Value · ×'+m.crewValue(state)+'</b><div class="actions">'+button('value:-1','−1 rank','plain',m.crewValue(state)<=1)+button('value:1','+1 rank','plain',m.crewValue(state)>=7)+'</div></div><p>Try different Fish Value ranks here for free. They raise what your crew earns on future hauls. Gold already in a purse stays the same. When you collect, Cooperation boosts the combined purse first. Dockside luck adds 10% after that.</p>Each haul earns 1 XP. Every 10 XP adds 10% to a crew member’s base catch value up to level 10. Training cuts 10% off the base cycle per rank. Crew fish only while you are on the water.</section>'
}
let luckEnds=0,nextLuckCheck=0
function windows(t){
 if(!m.has(state,1))return
 if(t>=nextLuckCheck){luckEnds=load('cat',{}).end||0;nextLuckCheck=t+1000}
 const sweep=document.querySelector('[data-do="sweep"]')
 const amountReady=m.purseTotal(state,luckEnds>Date.now())
 const label=amountReady?'Collect all · '+g(amountReady):'Collect all'
 if(sweep.textContent!==label)sweep.textContent=label
 state.people.slice(1).forEach((p,j)=>{
 const i=j+1,c=canvas($('boat'+i)),{seconds,amount,level}=m.stats(state,i),q=Math.min(1,p.time/seconds),on=p.hired&&active
 c.save();c.scale(.5,.63);lake(c,t,false);c.restore()
 const y=Math.round(Math.sin(t*.002+i)*1.2)+38,depth=!on?0:Math.round(Math.min(1,q*5,(1-q)*5)*27)
 c.strokeStyle='#352c42';c.lineWidth=2;c.beginPath();c.moveTo(68,y-3);c.lineTo(75,y-10);c.lineTo(108,20);c.stroke()
 if(on){c.fillStyle='#fff4c2';c.fillRect(108,20,1,depth+18);c.fillStyle='#ed633a';c.fillRect(107,depth+37,3,3)}
 if(on&&q>.58){let x=q<.8?110+Math.round((.8-q)*150):108;draw(c,school,Math.floor(t/125)%8*96,(i+1)*40,96,40,x-17,depth+32,34,14)}
 person(c,i,47,y-28,30,42);draw(c,boat,16,y-3,77,19)
 const puts=(k,s)=>{const e=$(k+i);if(e.textContent!==s)e.textContent=s}
 puts('phase',!p.hired?'Available to hire':!active?'Resting':q<.2?'Casting':q<.8?'Fishing':'Hauling in')
 $('progress'+i).style.width=100*q+'%'
 puts('stats','Lv '+level+' · '+(level===10?'MAX':p.xp%10+'/10 XP')+' · '+g(amount)+' / '+seconds.toFixed(1)+'s')
 puts('purse',p.hired?g(p.gold)+' in purse':'No contract')
 })
}
function outfitter(){
 const b=m.bonus(state,which),list=state.items,it=list[selected]||list[0]
 const attr=which?['Crew gold','Crew gold','Haul speed','Haul speed','Crew gold']:['Fish value','Fish value','Boat speed','Reel speed','Chest finds']
 return '<section class="actions paper"><a class="visit" target="_top" href="/minnow-lab/#play/locker">Compare crew layouts ›</a>'+state.people.map((p,i)=>button('outfit:'+i,p.name+(p.hired?'':' · hire'),i===which?'gold':'',!p.hired)).join('')+'</section>'+
 '<div class="grid"><section class="stack"><h2>'+state.people[which].name+'</h2><div class="outfit"><canvas width="40" height="56" id="doll"></canvas><div id="slots">'+titles.map((title,i)=>{
 let k=list.findIndex(a=>a.slot===i&&a.owner===which)
 return button('slot:'+i,(k>=0?'<canvas width="36" height="36" data-item="'+k+'"></canvas>':'<span>+</span>')+'<span>'+title+'<br>'+(k>=0?'+'+b[i]+'%':'Empty')+'</span>',i===it.slot?'gold':'plain')
 }).join('')+'</div></div><p>'+b.map((x,i)=>x?attr[i]+' +'+x+'%':'').filter(Boolean).join(' · ')+'</p></section>'+
 '<section><h2>Shared bag · '+list.length+'</h2><div class="items">'+list.map((v,i)=>button('item:'+i,'<canvas width="36" height="36" data-item="'+i+'"></canvas>'+badge(v.tier)+'<span>'+titles[v.slot]+'</span><small>'+wearer(v)+'</small>',selected===i?'selected':'plain')).join('')+'</div>'+
 '<div id="inspect" class="stack"><b>'+badge(it.tier)+' '+titles[it.slot]+'</b><p>'+attr[it.slot]+' +'+m.boost[it.tier]+'% · '+wearer(it)+'</p>'+button('equip',it.owner===which?'Unequip':it.owner>=0?'Move to '+state.people[which].name:'Equip','gold')+shopPanel()+'</div></section></div>'
}
function paintDoll(){
 if(page!=='gear'||!doll.naturalWidth)return
 person(canvas($('doll')),which,0,0,40,56)
 document.querySelectorAll('[data-item]').forEach(el=>{const it=state.items[+el.dataset.item],[x,y,w,h]=faces.bounds[it.tier][it.slot+1],scale=Math.min(2,32/Math.max(w,h)),ww=Math.round(w*scale),hh=Math.round(h*scale);draw(canvas(el),doll,40*(it.slot+1)+x,56*it.tier+y,w,h,Math.floor((36-ww)/2),Math.floor((36-hh)/2),ww,hh)})
}
doll.onload=paintDoll
function kit(){
 return '<div class="stack"><h2>Chart table</h2>'+[['hunt','Treasure hunting',300],['maps','Treasure maps',m.charts[state.maps]],['rich','Rich cargo',m.cargo[state.rich]]].map(([k,title,cost])=>'<div class="row"><span>'+title+(k==='hunt'?'':' '+state[k]+'/4')+'</span>'+button('upgrade:'+k,k==='hunt'&&state.hunt?'Learned':cost?g(cost):'MAX','gold',!cost||cost>state.coins||(k==='hunt'?state.hunt:!state.hunt))+'</div>').join('')+
 '<p>'+m.finds(state).toFixed(2)+' chests per fishing minute. Rich cargo increases gold and the odds of other drops. Based on your last sale of '+g(state.lastSale||60)+'.</p><div class="row"><span>Market tea ×'+state.tonics+'</span>'+button('drink',state.tonic?'Tea ready':'Drink tea','',!state.tonics||state.tonic)+'</div><p>Tea adds 25% to one fish sale.</p><p>12 fish · 3 species · 1,200 base gold. '+(m.has(state,5)?'Sushi counter adds 300 gold.':'The sushi counter opens after prestige 5.')+'</p>'+button('testSale','Sell a sample haul','plain')+'</div>'
}
let cast=0,drop=0,found=false,chestX=76,chestY=78,respawn=0
function resetCast(){preview=false;cast=0;drop=0;found=false;chestX=58+Math.random()*176;chestY=66+Math.floor(Math.random()*43);respawn=0}
let preview=!state.pending&&location.hash==='#chest'&&new URLSearchParams(location.search).has('reveal')
if(location.hash==='#chest'&&location.search==='?reveal=1')history.replaceState(null,'',location.pathname+location.hash)
let displayedLoot=null
const loot=()=>state.pending||(preview?crownSample:null)
function receipt(r){
 const props=[r.item&&badge(r.item.tier)+' '+titles[r.item.slot],r.pearl&&'Lake Pearl ×'+r.pearl,r.tonic&&'Market tea ×1'].filter(Boolean)
 const controls=state.pending?button('take:'+r.id,'Take all','gold')+button('replay','Replay','plain'):button('replay','Replay','gold')+button('resume','Back to fishing','plain')
 return '<canvas id="reveal" width="240" height="128" aria-label="Opened treasure chest"></canvas><p class="paid">'+g(m.cat(r.gold,lucky()))+' in valuables</p>'+
 (props.length?'<p class="spoils">'+props.map(prop=>'<span>'+prop+'</span>').join('')+'</p>':'')+'<div class="actions">'+controls+'</div>'
}
function treasures(){
 const r=loot()
 return '<div class="grid"><section class="stack"><h2>'+ (r?(['Sunken chest','Silver chest','Crown chest'][r.grade]||'Inside the chest')+(state.pending?'':' · Preview'):'Look below the boat')+'</h2>'+
 (r?receipt(r):'<canvas id="treasure" width="280" height="122" aria-label="Practice a chest catch"></canvas><div class="actions">'+button('cast','Drop line','gold',!state.hunt)+button('another','Spawn sample','plain',!state.hunt)+button('preview','Preview opening')+'</div><p id="hint">'+(state.hunt?'Drop as the chest passes the line. More arrive at the rate shown.':'Learn Treasure hunting at the chart table to find chests.')+'</p>')+
 '<small>'+(!state.pending&&preview?'Sample loot only. Your bag stays the same.':state.found+' collected this season')+'</small></section><section class="paper">'+kit()+'</section></div>'
}
function drawChest(t,dt){
 if(!$('treasure'))return
 const c=canvas($('treasure'));c.save();c.scale(1,.6);lake(c,t,false);c.restore()
 c.fillStyle='#2c848f';c.fillRect(0,33,280,89);for(let i=0;i<14;i++){c.fillStyle='#65b8b0';c.fillRect((i*72+Math.floor(t/90))%280,38+i*47%72,4,1)}
 person(c,0,92,0,19,28);draw(c,boat,67,19,65,16)
 for(let i=0;i<4;i++){const x=280-(t*.016*(i+1)+i*82)%338;draw(c,school,(Math.floor(t/125)+i)%8*96,(i+1)*40,96,40,x,37+i*19,48,20)}
 if(!state.hunt)return
 if(respawn>0){respawn-=dt;if(respawn<=0)resetCast()}
 else{chestX-=dt*25;if(chestX<-12){chestX=298;chestY=64+Math.random()*41}}
 const x=Math.round(chestX),y=Math.round(chestY)
 if(respawn<=0){
 c.fillStyle='#30243c';c.fillRect(x-12,y-9,24,18);c.fillStyle='#a34b25';c.fillRect(x-10,y-7,20,14);c.fillStyle='#ffcf46';c.fillRect(x-10,y-3,20,2);c.fillRect(x-2,y-4,4,6);c.fillRect(x-8,y-7,2,14);c.fillRect(x+6,y-7,2,14);c.fillStyle='#fff6bd';c.fillRect(x+4,y-11,5,1);c.fillRect(x+6,y-13,1,5)}
 const u=cast?(performance.now()-cast)/1000:0
 drop=Math.round(35+78*Math.sin(Math.PI*Math.min(u,1)))
 c.fillStyle='#fff4cf';c.fillRect(107,12,33,1);c.fillRect(140,12,1,drop-12);c.fillStyle='#ff6450';c.fillRect(138,drop,5,4)
 if(cast&&respawn<=0&&Math.abs(x-140)<20&&Math.abs(y-drop)<15){found=true;cast=0;m.roll(state);render();return}
 if(u>=1){cast=0;$('hint').textContent='Try again when the chest is under the tip.'}
}
function shopPanel(){
 const item=state.items[selected],cost=m.tailoring[item?.tier]
 if(!m.has(state,4))return '<small>Gear shop opens at prestige 4.</small>'
 if(!cost)return '<small>Artifact · highest rarity</small>'
 if(item.owner!==which)return '<small>'+(item.owner===-1?'Equip this piece to improve it.':'Choose '+wearer(item)+' to improve it in place.')+'</small>'
 return button('tailor','Improve to '+m.tiers[item.tier+1]+' · '+g(cost),'',cost>state.coins)
}
let highlighted=-1
function milestones(){
 const focus=highlighted<0?Math.min(state.season-1,4):highlighted
 const [name,goal,why]=m.chapters[focus],access=m.has(state,focus+1)
 const actions=[
  button('page:hands','Meet the crew','gold'),
  '<a class="visit" target="_top" href="/minnow-lab/#play/full">Visit the tank ›</a>',
  '<a class="visit" target="_top" href="/minnow-lab/#play/interface/forecast">See the forecast ›</a>',
  button('page:gear','Improve gear','gold'),
  button('testSale','Sell 12 fish · 3 species','gold')
 ]
 const line=access?(focus===4?'Sell a sample haul for 1,200 base gold and 300 extra, plus equipment and active buffs.':why):'Sell '+fmt(goal)+' fish in season '+(focus+1)+' and start the next season. '+why
 const cards=m.chapters.map(([title,count,,icon],i)=>{
  const next=state.season===i+1,done=i+1<state.season,staged=!done&&m.has(state,i+1)
  return '<button data-do="peek:'+i+'" aria-pressed="'+(i===focus)+'" class="'+(done?'done':next?'now':'')+'"><img alt="" src="/minnow-lab/art/icons-'+icon+'.png"><span><b>'+(done?'✓ ':i+1+' · ')+title+'</b><small>'+(done?'Open':staged?'Sample access':(next?'Next · ':'')+fmt(count)+' sold')+'</small></span></button>'
 }).join('')
 return '<section class="paper"><h2>Season unlocks</h2><p>Each new season gives five Lake Pearls. Crew, Aquarium, Gear shop and Sushi add branches to the main upgrade tree. Spend gold there and pearls here.</p><div class="trail">'+cards+'</div><div class="reward" aria-live="polite"><div><b>'+name+(access&&focus>=state.season-1?' · included in sample':'')+'</b><p>'+line+'</p></div>'+(access?actions[focus]:'')+'</div></section>'
}
function legacy(){
 const ready=m.canPrestige(state),open=state.season>1
 return milestones()+'<div class="grid"><section class="stack"><h2>'+m.chapter(state.season)[0]+' · +5 pearls</h2><p>'+fmt(state.sold)+' / '+fmt(m.seasonTarget(state))+' fish sold</p><div class="meter"><b style="width:'+Math.min(100,state.sold/m.seasonTarget(state)*100)+'%"></b></div><p>Only fish sold this season count. Start the next season when you’re ready.</p><p><b>Keep</b> your pearls, gear, hired crew and their XP, species knowledge, records, aquarium collection and cosmetics. Otis remembers you and your settings stay.</p><p><b>Restart</b> with a starter boat, '+(state.tree[0]?g(state.tree[0]*m.provisionGold):'an empty wallet')+'. Your permanent unlocks stay. Run upgrades, crew training, fisherman perks and temporary effects reset.</p>'+
 (state.pending?'<p>Take your treasure first.</p>':'')+(state.people.some(p=>p.gold)?'<p>Collect your crew’s gold first.</p>':'')+
 '<div class="actions">'+button('prestige','New season · +5 pearls','gold',!ready)+button('finish','Stage final sale','plain',ready)+'</div><small>Staging earns only practice progress. It prepares a season for the reset preview.</small></section><section class="paper"><h2>Pearl tree · '+state.pearls+'</h2><p>'+(open?'Buy a root to open its two upgrades.':'Opens after your first prestige. Each branch costs 1, 2 and 3 pearls per node rank.')+'</p><div class="branch">'+[0,3].map(i=>'<div>'+m.perks.slice(i,i+3).map(([title,body,parent],k)=>{
  let r=state.tree[i+k],lock=parent>=0&&!state.tree[parent]
  return '<div class="node"><b>'+title+' · '+r+'/3</b><p>'+body+'</p>'+button('buy:'+(i+k),lock?'Locked':r===3?'MAX':(r+1)+' pearl'+(r?'s':''),'gold',!open||lock||r===3||state.pearls<=r)+'</div>'
 }).join('')+'</div>').join('')+'</div></section></div>'
}
function render(external=false){
 page=location.hash.slice(1);if(!Object.keys(labels).includes(page))page='hands'
 $('title').textContent=labels[page];$('pages').innerHTML=Object.entries(labels).map(([id,name])=>button('page:'+id,name,id===page?'gold':'plain')).join('')
 const pos=document.querySelector('.items')?.scrollTop||0
 $('reset').textContent=key===runKey?'Restart practice':'Reload sample'
 $('scene').innerHTML='<div class="tryRun"><span>'+(key===runKey?'From day one · unlock each feature':'Sample · Crew, Aquarium and Cypress Reach already open')+'</span>'+button('switch',key===runKey?'Back to sample':load(runKey,null)?'Resume practice':'Try from day one','plain')+'</div>'+({hands:roster,gear:outfitter,chest:treasures,legacy})[page]()
 if(page==='gear'){paintDoll();document.querySelector('.items').scrollTop=pos}
 if(page==='hands')windows(performance.now())
 if(page!=='chest'||state.pending)preview=false
 const roll=$('reveal')?loot():null
 if(roll)openChest($('reveal'),roll,doll,faces.bounds,roll!==displayedLoot)
 displayedLoot=roll
 if(external)wallet();else persist()
}
function collect(){return m.collectAll(state,lucky())}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el&&e.target.id!=='treasure')return
 let [action,k]=(el?.dataset.do||'cast').split(':'),i=Number(k)
 switch(action){
 case 'page':location.hash=k;return
 case 'peek':highlighted=i;break
 case 'switch':preview=false;highlighted=-1;persist();key=key===runKey?rigKey:runKey;save('practice-mode',key);state=practice();which=selected=0;active=key===rigKey;resetCast();note('Switched practice saves. Both keep their own progress.');break
 case 'work':active=!active;break
 case 'sweep':note('Collected '+g(collect()));break
 case 'value':state.sellRanks=Math.min(6,Math.max(0,(state.sellRanks||0)+i));break
 case 'hire':if(m.train(state,i))note(state.people[i].name+' is ready');break
 case 'outfit':which=i;selected=Math.max(0,state.items.findIndex(x=>x.owner===i));if(page!=='gear'){location.hash='gear';return}break
 case 'item':selected=i;break
 case 'slot':{let k=state.items.findIndex(x=>x.slot===i&&x.owner===which);if(k<0)k=state.items.findIndex(x=>x.slot===i);if(k>=0)selected=k;else note('Find a '+titles[i].toLowerCase()+' in a chest.');break}
 case 'equip':{let v=state.items[selected];if(v.owner>=0&&v.owner!==which){prompt('Move this '+titles[v.slot].toLowerCase()+'?',wearer(v)+' will pass this piece to '+state.people[which].name+'. If both have that slot filled, they swap.','Move gear',()=>m.equip(state,which,selected));return}m.equip(state,which,selected);break}
 case 'tailor':{const piece=state.items[selected],cost=m.tailoring[piece.tier];if(!cost)return;prompt('Improve '+titles[piece.slot]+'?',g(cost)+' moves this item from '+m.tiers[piece.tier]+' to '+m.tiers[piece.tier+1]+'. '+wearer(piece)+' keeps it on.','Improve',()=>{if(m.tailor(state,selected))note('Gear improved')});return}
 case 'upgrade':m.improve(state,k);break
 case 'preview':preview=true;cast=0;break
 case 'replay':displayedLoot=null;render(true);return
 case 'resume':preview=false;break
 case 'another':resetCast();chestX=150;note('Sample chest under the rod');break
 case 'cast':if(!cast&&state.hunt&&!state.pending)cast=performance.now();return
 case 'drink':m.drink(state);break
 case 'testSale':note('12 fish sold for '+g(m.sale(state,12,100,lucky(),3))+(m.has(state,5)?' including 300 from sushi':''));break
 case 'take':if(m.claim(state,i,lucky())){respawn=-Math.log(Math.max(.001,1-Math.random()))*60/m.finds(state);chestX=-40;note('Treasure added to your bag')}break
 case 'finish':if(state.pending){note('Take all treasure before the final sale');return}collect();state.sold=Math.max(state.sold,m.seasonTarget(state));note('Practice milestone reached. Your crew’s gold has been collected.');break
 case 'prestige':prompt('Begin season '+(state.season+1)+'?',m.chapter(state.season)[0]+' and 5 pearls. Your '+g(state.coins)+' wallet restarts at '+g(state.tree[0]*m.provisionGold)+'. Crew training and gold upgrades reset. Permanent items and crew experience stay.','Begin season',()=>{if(m.prestige(state)){highlighted=Math.min(4,state.season-2);let c=load('cat',{});save('cat',{...c,end:0,count:0});active=false;note(m.chapter(state.season-1)[0]+' · +5 pearls')}});return
 case 'buy':m.spend(state,i);break
 }
 render()
})
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)})
window.addEventListener('pagehide',()=>{if(page==='hands'&&active)persist()})
window.addEventListener('storage',e=>{if(e.key==='minnow.study.'+key&&e.newValue){state=JSON.parse(e.newValue);if(!state.items[selected])selected=0;if(!state.people[which]?.hired)which=0;if($('confirm').open)$('confirm').close('no');render(true)}})
animate(t=>{let dt=Math.max(0,Math.min(.25,(t-prior)/1000));prior=t
 if(page==='hands'&&m.has(state,1)){if(active&&!$('confirm').open){m.advance(state,dt);saved+=dt;if(saved>=1){saved=0;persist()}}windows(t)}
 if(page==='chest'&&!$('confirm').open)drawChest(t,dt)
})
render()
