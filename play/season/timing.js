import {$} from './lake.js'
import {profiles,campaign,assumptions,costs,median,firstChoices} from './pacing.mjs'
import {chapters} from './harbor.mjs'
let selected=1, runs=24, result, last
const fmt=x=>Math.round(x).toLocaleString('en-US'),time=s=>{let m=Math.round(s/60);return (m>=60?Math.floor(m/60)+'h ':'')+m%60+'m'}
const choose=(i)=>{selected=i;$('carry').value='base';[...$('profiles').children].forEach((el,n)=>el.setAttribute('aria-pressed',n===i));$('rate').value=100;$('goal').value=100;$('dock').value=profiles[i].dock;update()}
const row=(k,v)=>'<p class="row"><span>'+k+'</span><b>'+v+'</b></p>'
function chart(){
 if(!result)return
 const canvas=$('chart'),width=Math.max(252,Math.round(canvas.getBoundingClientRect().width)-6),height=202
 canvas.width=width*2;canvas.height=height*2;canvas.style.height=(height+6)+'px'
 const c=canvas.getContext('2d');c.scale(2,2)
 const hMax=Math.max(5,Math.ceil(result.at(-1).s/3600)),hi=last.goal
 const x=t=>Math.round(13+(width-27)*t/3600/hMax),y=n=>Math.round(165-124*Math.min(1,n/hi))
 c.fillStyle='#20685f';c.fillRect(x(10800),6,x(14400)-x(10800),159)
 c.font='bold 14px Minnow, Lake, monospace';c.textAlign='left';c.fillStyle='#ffdda0';c.fillText(fmt(hi)+' fish',12,26)
 c.textAlign='center'
 for(let i=0;i<=hMax;i+=Math.max(1,Math.ceil(hMax*37/width))){
 c.fillStyle='#54817c';c.fillRect(x(i*3600),36,1,130);c.fillStyle='#ffefcb';c.fillText(i+'h',x(i*3600),187)
 }
 c.fillRect(12,165,width-24,1)
 function trace(data,color,px){c.strokeStyle=color;c.lineWidth=px;c.beginPath();c.moveTo(x(0),y(0));for(const [t,n] of data.path)c.lineTo(x(t),y(n));c.stroke()}
 for(let d of result)trace(d,'#7cbda538',1.4)
 trace(last,'#ffe291',3);c.fillStyle='#f89655';for(const [t,n] of last.marks)c.fillRect(x(t)-4,y(n)-4,8,8)
}
const examples={hunt:'Treasure Hunting',speed:'Boat Speed',density:'Density',hull:'Hull Size',value:'Fish Value',depth:'Line Depth',rare:'Rare Species',luck:'Shiny Spawn',sparkle:'Shiny Value',sink:'Sinkers',reel:'Bobbers',hooks:'Extra hooks',filters:'Selective Hooks',juniper:'Juniper Rod',net:'Cast Net',jig:'Deep Jig & Glow Jig',maps:'Treasure Maps',rich:'Rich Cargo',rodAuto:'Auto-fishing',netAuto:'Auto-netting',radius:'Net Spread',netSize:'Net Capacity'}
$('costs').innerHTML=Object.entries(examples).map(([k,title])=>'<p><b>'+title+'</b><br>'+costs[k].map(fmt).join(' · ')+'g</p>').join('')
$('comparison').innerHTML='<p>The previous draft asked for 14,500 fish before a single prestige. Short seasons open up the town one feature at a time. Cypress Reach comes with prestige 3. The Cast Net and its upgrades cost less so they can see use before the final unlock. These are the draft’s base costs before Otis’s discount, in purchase order.</p>'
let queue=0
function update(){
 const token=[selected,$('rate').value,$('goal').value,$('dock').value,$('carry').value].join('-')
 history.replaceState(null,'','#'+token)
 clearTimeout(queue);queue=setTimeout(calculate,80)
}
function route(seed,dock,goal,rule){
 const run=campaign(selected,seed,dock,+$('rate').value/100,goal/100,rule)
 const total={...run,marks:[],path:[],goal:0,sold:0}
 for(const k of ['fishGold','crewGold','crewSpend','chests','gear','fishing','chestGold','landed','cooked'])total[k]=0
 for(const leg of run.legs){
  for(const [t,n] of leg.path)total.path.push([leg.elapsed-leg.s+t,total.sold+n])
  for(const k of ['fishGold','crewGold','crewSpend','chests','gear','fishing','chestGold','landed','cooked','goal','sold'])total[k]+=leg[k]
  total.marks.push([leg.elapsed,total.sold])
 }
 return total
}
function calculate(){
 const dock=+$('dock').value,goal=+$('goal').value
 $('goalValue').textContent=goal+'%';$('dockValue').textContent=dock+'s'
 $('rateValue').textContent=$('rate').value+'%'
 const rule=$('carry').value
 const batch=setting=>Array.from({length:runs},(_,i)=>route(101+i,dock,goal,setting)).sort((a,b)=>a.s-b.s)
 result=batch(rule)
 const total=median(result.map(r=>r.s)),firstSale=firstChoices(result)
 $('first-funds').innerHTML='<strong>First sale · '+firstSale.median+'g median</strong><br>Fish Density at '+costs.density[0]+'g is affordable in '+firstSale.density+' of '+runs+' starts, versus '+firstSale.oldDensity+' at 85g. Hull Size at '+costs.hull[0]+'g is affordable in '+firstSale.hull+'.'
 if(rule==='base'){
  $('diff').textContent='Hires, XP, gear and permanent upgrades carry over. Provisioned gives 200g per rank. These 24 runs exclude the four facility branches.'
 }else{
  const baseline=median(batch('base').map(r=>r.s)),minutes=Math.round((total-baseline)/60)
  const explain=rule==='repeat'?'Ranks bought last season cost half as much to buy back.':'Keep only the listed tools or ranks bought in the previous season.'
  $('diff').textContent='Lab experiment · '+explain+' '+(minutes===0?'About the same length':Math.abs(minutes)+' minutes '+(minutes<0?'shorter':'longer'))+' than the '+time(baseline)+' draft run. The first season stays the same.'
 }
 last=result[runs/2]
 const p=profiles[selected]
 $('plan').textContent=p.title;$('describe').textContent=p.desc
 $('duration').textContent=time(total)
 const openings=result.map(r=>r.legs[0].s).sort((a,b)=>a-b)
 const first=median(openings),early=openings.filter(s=>s<900).length,late=openings.filter(s=>s>1800).length
 const inWindow=result.filter(r=>r.s>=10800&&r.s<=14400).length
 $('times').innerHTML=[[time(first),'First prestige'],[time(total),'All five'],[median(result.map(r=>r.path.length)),'Trips (median)']].map(([v,k])=>'<b>'+v+'<small>'+k+'</small></b>').join('')
 $('trail').innerHTML=last.legs.map((l,i)=>'<article class="'+(i?'':'now')+'"><img alt="" src="/minnow-lab/art/icons-'+chapters[i][3]+'.png"><div><b>'+l.name+'</b><small>'+fmt(l.goal)+' sold</small></div></article>').join('')
 $('range').innerHTML='<b>First prestige in 15–30 min</b> · '+(runs-early-late)+' of '+runs+' runs<br>'+early+' earlier · '+late+' later<br><b>All five in 3–4 hours</b> · '+inWindow+' of '+runs+' runs'
 $('spread').textContent='The middle '+(runs-4)+' runs took '+time(result[2].s)+' to '+time(result[runs-3].s)+'. Green marks the full target. Orange squares mark each prestige.'
 $('versus').textContent=total<10800?'About '+time(10800-total)+' early':total>14400?'About '+time(total-14400)+' over':'Within the target window'
 $('sample').textContent='The first prestige takes '+time(last.legs[0].s)+' here. The '+time(first)+' estimate above uses the middle opening time across 24 runs. The yellow line follows this sample, chosen by total play time.'
 $('line').innerHTML=last.legs.map(l=>'<p><b>'+time(l.elapsed)+'</b>'+l.name+'<br><small>'+time(l.s)+' · '+l.path.length+' trips · '+fmt(l.goal)+' fish</small></p>').join('')
 $('catch').innerHTML=[['Landed',fmt(last.landed)+' fish'],['Cooked',fmt(last.cooked)+' fish'],['Sold',fmt(last.sold)+' fish'],['Time fishing',time(last.fishing)],['Fish sales',fmt(last.fishGold)+'g'],['Crew earnings',fmt(last.crewGold)+'g'],['Hiring and training',fmt(last.crewSpend)+'g'],['Crew profit',fmt(last.crewGold-last.crewSpend)+'g'],['Treasure gold',fmt(last.chestGold)+'g'],['Chests opened',last.chests],['Gear drops',last.gear]].map(([k,v])=>row(k,v)).join('')
 const find=key=>result.filter(r=>r.legs.some(l=>l.rank[key]===costs[key].length)).length
 $('measure').innerHTML='<p>The crew earn '+(last.crewGold*100/Math.max(1,last.fishGold)).toFixed(2)+'% as much as fish sales on this route. Treasure adds '+(last.chestGold*100/Math.max(1,last.fishGold)).toFixed(1)+'%. A trip averages '+fmt(last.fishing/last.path.length)+' seconds of fishing.</p><p>Of these 24 campaigns, '+find('net')+' buy the Cast Net, '+find('netSize')+' reach full net capacity and '+find('sparkle')+' max out Shiny Value. You can keep fishing past any goal.</p>'
 chart()
}
$('assume').innerHTML=assumptions.map(t=>'<p>'+t+'</p>').join('')
;[...$('profiles').children].forEach((btn,i)=>btn.onclick=()=>choose(i))
$('rate').oninput=$('goal').oninput=$('dock').oninput=update
$('carry').onchange=update
$('reset').onclick=()=>choose(selected)
window.addEventListener('resize',chart);document.fonts.ready.then(chart)
const [profile,rate,target,dock,rule]=location.hash.slice(1).split('-')
const validRange=(val,id)=>/^\d{1,3}$/.test(val)&&+val>=+$(id).min&&+val<=+$(id).max&&(+val- +$(id).min)%+$(id).step===0
if(/^[0-2]$/.test(profile)&&validRange(rate,'rate')&&validRange(target,'goal')&&validRange(dock,'dock')&&[...$('carry').options].some(o=>o.value===rule)){
 choose(+profile)
 $('rate').value=rate
 $('goal').value=target
 $('dock').value=dock
 $('carry').value=rule
 update()
}else choose(1)
