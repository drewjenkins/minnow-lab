import {$,image,lake,skiff,animate,draw,actor} from "./lake.js"
import {costs} from './pacing.mjs'
const upgrades={hook:['Second Hook',costs.hooks[0]],filters:['Selective Hooks',costs.filters[0]]}
const priceText=gold=>gold.toLocaleString('en-US')+'g'
const buyLink=(id,label)=>'<button data-go="confirm" data-upgrade="'+id+'" class="gold">'+label+priceText(upgrades[id][1])+'</button>'
const species=await fetch("season/wildlife.json").then(r=>r.json()).then(x=>x.school.records)
const fishArt=[image("season/MinnowFish.png"),image("season/MinnowShiny.png")]
const I=n=>'<img class="icon" src="/minnow-lab/art/icons-'+n+'.png" alt=""> '
const F=(i,s=false)=>'<canvas class="fish" width="96" height="40" data-id="'+i+'" data-s="'+Number(s)+'"></canvas>'
const jump=(id,label,gold=false)=>'<button data-go="'+id+'" class="'+(gold?'gold':'')+'">'+label+'</button>'
const meter=p=>'<span class="meter"><b style="width:'+p+'%"></b></span>'
const box=(...entries)=>'<div class="actions">'+entries.join("")+'</div>'
const btn=(name,msg,chosen=false)=>'<button data-show="'+msg+'" aria-pressed="'+chosen+'">'+name+'</button>'
const pick=rows=>'<div class="c">'+rows.map(([a,b,c])=>btn(a,b,c)).join("")+'</div>'
const tag=t=>'<b class="bead">'+t+'</b>'
const nums=(a,b)=>'<div class="bar"><b>'+a+'</b>'+b+'</div>'
const text=t=>'<p>'+t+'</p>'
const scene='<canvas id="lake" class="scene" width="320" height="120"></canvas>'
const route=()=>box(jump('dock','Dock'),jump('log','Fieldbook'),jump('map','Routes'))
const who='<img class="portrait" alt="Otis" src="season/skin/otis.png">'
const mix=(name,value,min=0,max=100)=>'<label class="range">'+name+'<output>'+value+(max===100?'%':'×')+'</output><input type="range" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
const pages=[
 ['market','Otis at the market','Give Otis a face and a short line. Put the actions near his counter and keep the current reward in view.',()=>'<div class="person">'+who+'<div><h2>Morning, skipper!</h2>Yellow perch are selling well today.</div></div>'+nums('Regular',tag('12 / 32 fish'))+meter(37.5)+text('20 more fish until Market friend. Daily specials will pay 50% more base gold.')+box(jump('meal','The basket',true),jump('receipt','Last sale'),jump('rack','Gear rack'))],
 ['dock','At the dock','This compact action picker checks the labels, hint and hover states used on the dock objects.',()=>scene+pick([[I('knot')+'Head out','The rope and post share a single destination.'],[I('heart')+'Pet the cat','9 / 10 pets. One more for ten minutes of luck.'],[I('bell')+'Forecast','Rain today at Minnow Lake.']])+box(jump('market','Otis'),jump('board','Upgrades'),jump('map','Routes'),jump('log','Fieldbook'),jump('forecast','Calendar'),jump('rack','Gear rack'),jump('town','Town'))],
 ['hud','On the water','Each buff has its own square. Tap a buff for its effect and duration. The hold and wallet stay together.',()=>'<div class="dock"><div class="hud">'+tag(I('coin')+'80  +2,596 aboard')+tag('23 / 24 fish')+btn(I('heart')+'8:21','Dockside luck · +10% income · 8m 21s left')+btn(I('wind')+'Wind','Windy · a faster boat until docking')+btn(I('fish')+'Meal','Ate Yellow Perch · +15% fish sales until docking')+'</div>'+scene+'</div>'+meter(96)+box(jump('catches','Catch log'),jump('level','Perks'),jump('dock','Return to dock',true))],
 ['catches','Fishing log','Keep the journal compact during a catch. Open a line to see a long species name or the reason for a bonus.',()=>'<div class="itemsList">'+[9,8,3,2,0].map((i,k)=>btn(F(i,k===0)+(k===0?'Shiny ':'')+species[i].name+'<span>'+[1526,721,285,62,2][k]+'g</span>',[ 'Record · 2.1 m · 52 kg','81 cm · 5 kg','65 cm · 3 kg','28 cm · 447 g','6 cm · 2 g'][k])).join('')+'</div>'+box(jump('hud','Back to the water'),jump('log','Fieldbook'))],
 ['level','Choose a perk','Permanent effects and skills with a cooldown need different cues. Try one of the three cards.',()=>nums('Fisherman level 4',tag('1 pick'))+pick([[I('fish')+'Tight schools<span>Passive</span>','Fish travel in larger groups on this run.'],[I('wind')+'Tailwind<span>45 sec</span>','Tap the buff to trigger a short burst of speed.'],[I('star')+'Glimmer<span>Passive</span>','A better chance to spot shiny fish.']])+box(jump('hud','Back to fishing'))],
 ['rack','Gear rack','Read the currently equipped effect and switch tools deliberately. Gear and tackle stay a tap away.',()=>pick([[I('rod')+'Wooden Rod','Equipped · A simple hook and line.'],[I('spark')+'Juniper','Equipped · Attract nearby rare and shiny fish.'],[I('spool')+'Deep Jig','Equipped · One overfill per retrieve.'],[I('net')+'Cast Net','Equipped · One wide drop under the boat.']])+box(jump('tackle','Tackle box'),jump('board','Upgrades'),jump('dock','Done',true))],
 ['tackle','Tackle box','Speed settings stop at the last unlocked rank. Try both ends of a slider, then change how the reel responds.',()=>mix('Sinker',3,1,5)+mix('Bobber',2,1,4)+pick([['Steady','Linear speed from start to finish.',true],['Quick start','Fast at first, then eases off.'],['Build speed','Speed increases as you hold.']])+box(jump('hooks','Selective Hooks'),jump('rack','Back'))],
 ['hooks','Selective Hooks','Scroll the species list. Each row cycles through four named filters so color alone never carries the meaning.',()=>'<div class="itemsList">'+species.map((s,i)=>'<button data-filter="0">'+F(i)+s.name+'<span>All</span></button>').join('')+'</div>'+box(jump('tackle','Done'))],
 ['board','Upgrade board','A small branch tests locked, affordable and owned states. The price uses your haul plus wallet. Click a gold node to try Sell & Buy.',()=>nums('80g in wallet',tag('+2,596g aboard'))+'<div class="fork"><button class="selected" data-show="Rank 1 · 24 m of line.">Line Depth<span>1 / 6</span></button>'+buyLink('hook',I('spool')+'<span>Second Hook</span>')+buyLink('filters',I('tick')+'<span>Selective</span>')+'<button disabled>'+I('lock')+'<span>Third Hook</span>'+priceText(costs.hooks[1])+'</button></div>'+box(jump('confirm','Buy cheapest shown'),jump('dock','Done'))],
 ['confirm','Sell & Buy','The sale only happens on confirmation. Cancel returns to the board. This practice dialog never changes your game.',()=>nums('Wallet','80g')+nums('Sell 23 fish','+2,596g')+nums(selection[0],'−'+selection[1]+'g')+nums('Gold left',tag((2676-selection[1]).toLocaleString('en-US')+'g'))+box(jump('board','Cancel'),'<button id="buy" class="gold">Sell &amp; Buy</button>')],
 ['meal','The basket','Shiny and ordinary portions show their buffs separately. Keep a three-digit count on its own line.',()=>pick([[F(2)+'Yellow Perch<span>× 8</span>','+15% fish sales next voyage.'],[F(2,true)+'Shiny Perch<span>× 2</span>','Shiny value ×3 · +45% fish sales next voyage.'],[F(9,true)+'Shiny Sturgeon<span>× 177</span>','177 shiny fish in one slot. Choose one for the next voyage.']])+box(jump('receipt','Sell all',true),jump('receipt','Eat one'),jump('dock','Later'))],
 ['receipt','Last haul','Each line groups one species. Tap to inspect its shiny bonus. The total and exit controls stay outside the scroll area.',()=>nums('Haul 14 · 191 fish',tag('5,683,776g'))+'<div class="itemsList">'+[[9,177,5661432],[8,3,9534],[0,3,273],[2,1,378],[1,1,231],[7,2,6216]].map(([i,n,g])=>btn(F(i,i===9)+species[i].name+' × '+n+'<span>'+g.toLocaleString('en-US')+'g</span>',(i===9?'All 177 shiny · ×2 base shine and ×9 Shiny Value. ':'No shiny bonus. ')+'+'+n+' species XP.')).join('')+'</div>'+text('First six species shown from your 191-fish haul.')+box(jump('short','Short sale example'),jump('market','Close'))],
 ['short','Sale breakdown','Round only the displayed average. The total uses each fish’s actual payout.',()=>F(3)+nums('12 Rainbow Trout','75g')+nums('12 × 5g average base','60g')+nums('6 shiny fish','+15g')+nums('Species XP','+12 XP')+box(jump('receipt','Big haul'),jump('dock','Done',true))],
 ['log','Fieldbook','A two-page spread folds into one list on a phone. Choose a species to see its record and perk.',()=>'<div class="itemsList">'+species.map((s,i)=>'<button data-record="'+i+'">'+F(i)+s.name+'<span>Lv '+(i%6+1)+'</span></button>').join('')+'</div>'+route()],
 ['record','Fish dossier','The portrait is animated. The record, progress and passive perk share a page.',()=>F(focusFish)+nums(species[focusFish].name,tag('Lv '+(focusFish%6+1)))+meter(72)+text('18 / 25 XP to next level')+text([ '9 cm','21 cm','32 cm','65 cm','98 cm','65 cm','71 cm','80 cm','85 cm','2.1 m'][focusFish]?'Best catch · '+['9 cm','21 cm','32 cm','65 cm','98 cm','65 cm','71 cm','80 cm','85 cm','2.1 m'][focusFish]:'No record yet')+box(focusFish%6>=4?'<button data-filter="0" data-perk>Species perk · <span>On</span></button>':'<button disabled>Perk at level 5</button>',jump('log','All fish'))],
 ['map','Fishing routes','Separate weather and discovery counts help compare routes. Locked routes show their season requirement.',()=>pick([[I('spark')+'Minnow Lake<span>Sunny · 8 / 30</span>','Selected · A sunny day brings more shinies.',true],[I('lock')+'Cypress Reach<span>Prestige 3 · 0 / 30</span>','Sell 1,250 fish in season 3, then start season 4 for a permanent permit.']])+box(jump('forecast','Forecast'),jump('dock','Dock'))],
 ['forecast','Week ahead','Each day has an icon and name. Pick a day to read the bonus and check how the highlight moves.',()=>pick(['Sunny','Rain','Overcast','Wind','Partly cloudy','Rain','Sunny'].map((v,i)=>[I(['spark','bubble','fish','wind','sprig','bubble','spark'][i])+(i?'Day '+(i+1):'Today')+'<span>'+v+'</span>',['More shinies','Big fish swim higher','Higher fish density','Faster boat','Some extra fish and shinies','Big fish swim higher','More shinies'][i],!i]))+route()],
 ['town','Orchard Lane','Try the building label, tank selector and collection counter.',()=>'<img class="scene" src="/minnow-lab/play/town.png" alt="The street outside the aquarium">'+box(jump('showroom','Aquarium',true),jump('dock','Back to dock'))],
 ['showroom','Aquarium','Use one selector for the specimen on display. Pending visitor earnings are always visible.',()=>'<img class="scene" src="/minnow-lab/play/tank.jpg" alt="Fish in the shared tank">'+pick([[F(9)+'Best catch','Lake Sturgeon · 2.1 m on display'],[F(9,true)+'Best shiny','Shiny Lake Sturgeon · 1.8 m on display']])+box('<button id="claim">Collect 640g</button>',jump('town','Leave'))],
 ['settings','Settings','The three gains are independent. Listen to them in the dock mixer. Try the safe preview of a destructive confirmation here.',()=>mix('Master Volume',80)+mix('Effects Volume',75)+mix('Music Volume',45)+box(jump('reset','New voyage'),jump('dock','Resume',true))],
 ['reset','Start over?','Cancel is the safe default. This is a layout rehearsal with no connection to any reset function.',()=>text('A fresh voyage would replace the current run. You can still go back.')+box(jump('settings','Keep playing',true),btn('Preview fresh start','Preview only. No data was changed.'))]
]
let focusFish=2,selection=upgrades.filters
const index=()=>Math.max(0,pages.findIndex(([id])=>id===location.hash.slice(1)))
const go=i=>{location.hash=pages[(i+pages.length)%pages.length][0]}
$('page').innerHTML=pages.map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')
function render(){
 const n=index(),[id,title,note,make]=pages[n]
 $('page').value=id;$('count').textContent='Screen '+(n+1)+' / '+pages.length
 $('panel').innerHTML='<section class="stack"><h1>'+title+'</h1>'+make()+'<div id="info" role="status"></div></section>'
 $('note').innerHTML='<b>Design note</b> · '+note
}
$('prev').onclick=()=>go(index()-1)
$('next').onclick=()=>go(index()+1)
$('page').onchange=e=>location.hash=e.target.value
$('panel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.go){if(b.dataset.go==='confirm')selection=upgrades[b.dataset.upgrade]||Object.values(upgrades).sort((x,y)=>x[1]-y[1])[0];location.hash=b.dataset.go}
 if(b.dataset.record){focusFish=Number(b.dataset.record);location.hash='record'}
 if(b.dataset.show){
  b.parentElement.querySelectorAll('[aria-pressed]').forEach(v=>v.setAttribute('aria-pressed',v===b))
  $('info').textContent=b.dataset.show
 }
 if(b.dataset.filter){
  const values='perk' in b.dataset?['On','Off']:['All','Shiny only','Record only','Off']
  b.dataset.filter=(+b.dataset.filter+1)%values.length;b.querySelector('span').textContent=values[+b.dataset.filter]
 }
 if(b.id==='buy'||b.id==='claim'){b.disabled=true;$('info').textContent=b.id==='buy'?'Preview · '+selection[0]+' bought. '+(2676-selection[1])+'g left.':'Collected 640g in this preview.'}
}
$('panel').oninput=e=>{const x=e.target;x.previousElementSibling.value=x.value+(x.max==='100'?'%':'×')}
window.onhashchange=render
render()
animate(t=>{
 const frame=Math.floor(t/140)%8
 for(const el of document.querySelectorAll('[data-id]')){
  const c=el.getContext('2d');c.clearRect(0,0,96,40);draw(c,fishArt[+el.dataset.s],frame*96,40*el.dataset.id,96,40,0,0,96,40)
 }
 if($('lake')){const c=$('lake').getContext('2d');const dock=pages[index()][0]==='dock';lake(c,t,dock);skiff(c,t,dock?246:151,dock?101:92);if(dock)actor(c,508,75,89)}
})
