// Planning fixtures only. The playtest and Unity saves are deliberately separate.
import {chapters, has, boost, provisionGold} from './harbor.mjs'
import {crewWork,tips,admissions,arrivals,stepCost,wornStat,sushiQuote} from './branch-effects.mjs'
import {costs} from './pacing.mjs'
import {skills,bonusGold,bandPercent} from './landing-skills.mjs'

export const gold = n => n.toLocaleString('en-US') + 'g'
const node = (id, name, art, prices, text, effect, parents=[]) =>
  ({id,name,art,prices,text,effect,parents})
const pct = step => rank => '+' + step*rank + '%'
const group = (id, name, gate, nodes) => ({id,name,gate,nodes})
export const groups = [
 group('boat','Skiff',0,[
  node('speed','Boat speed','wind',costs.speed.slice(0,3),'Find the next school faster.',r=>'×'+(1+.35*r).toFixed(2)),
  node('hull','Hull size','hull',costs.hull,'Double the number of fish your boat can carry.',r=>12*2**r+' fish'),
  node('value','Fish value','coin',costs.value.slice(0,3),'Increase the sale multiplier by one. New crew hauls benefit too.',r=>'×'+(1+r)),
  node('density','Fish density','fish',costs.density.slice(0,3),'More fish appear in each stretch of water.',r=>'×'+(1+r))
 ]),
 group('tackle','Tackle',0,[
  node('depth','Line depth','spool',costs.depth,'Reach another eight metres down the line.',r=>16+8*r+' m'),
  node('second','Second hook','rod',[costs.hooks[0]],'Attach another hook to your line.',r=>r+1+' hooks',['depth']),
  node('selective','Selective hooks','tick',costs.filters,'Choose which fish to keep by species, shine and record size.',r=>r?'Filters on':'All fish',['depth']),
  node('third','Third hook','net',[costs.hooks[1]],'Make room for a third fish on each lift.',r=>r+2+' hooks',['second'])
 ]),
 group('crew','Crew',1,[
  node('bait','Bait buckets','basket',[250,850,2400],'Earn more from each new crew haul. Stored gold stays the same.',pct(10)),
  node('relay','Relay fishing','clock',[550,1600],'Each angler lands a bonus haul on a streak. Bonus hauls earn gold only.',r=>['Off','Every 6th','Every 4th'][r],['bait']),
  node('share','Crew tips','purse',[700,2100],'Otis adds a tip per hire, including Pip, based on your sale before bonuses.',r=>'+'+(.5*r)+'% each',['bait']),
  node('runner','Dock runner','bell',[3200],'Collect the purse with tips and bonuses after each dock sale. Toggle anytime.',r=>r?'Automatic':'Manual',['relay','share'])
 ]),
 group('aquarium','Aquarium',2,[
  node('posters','Posters','ticket',[150,480,1400],'Bring in more aquarium visitors during active play.',pct(25)),
  node('postcards','Postcards','receipt',[320,950],'Sell a postcard for each species on display with every ticket.',r=>gold(r)+' / species',['posters']),
  node('spotlight','Spotlights','special',[450,1200],'Each shiny on display adds a premium to every ticket.',r=>gold(2*r)+' / shiny',['posters']),
  node('class','School trips','book',[2000],'Every fifth visitor brings four paying students. Only regular visitors count toward a class.',r=>r?'5 tickets':'1 ticket',['postcards','spotlight'])
 ]),
 group('shop','Gear shop',4,[
  node('tools','Fine tools','discount',[800,4000,20000],'Pay less to raise a worn item’s rarity at the shop.',r=>'−'+r*5+'%'),
  node('lining','Lucky lining','star',[3500,14000],'New gear from chests can roll one rarity higher, up to Artifact.',pct(15),['tools']),
  node('fit','Tailored fit','hat',[5000,24000],'Add percentage points to the stat of each item you wear this season.',r=>'+'+r+' pt / item',['tools']),
  node('uniform','Team colors','friend',[36000],'Tailored fit also applies to the gear worn by your crew.',r=>r?'Everyone':'You only',['lining','fit'])
 ]),
 group('sushi','Sushi counter',5,[
  node('rice','Sushi rice','bowl',[850,5800,34000],'Add 5 points per rank to the bonus for mixed sales. All rolls use base fish gold.',r=>'+'+(25+r*5)+'%'),
  node('roll','Rainbow roll','sprig',[3500,18000],'Add a bonus for selling five or more species together. Color variants count once.',pct(5),['rice']),
  node('special','Chef’s special','spark',[4000,22000],'Add a bonus once per qualifying order that includes a shiny.',pct(5),['rice']),
  node('pair','Lunch for two','heart',[48000],'Mixed sales now need two species. Rainbow roll still needs five.',r=>r?'2 species':'3 species',['roll','special'])
 ]),
 // Append to keep all 24 purchase codes in existing shared links stable.
 group('landing','Landing',0,skills.map(({id,name,art,prices,text,values,unit})=>
  node(id,name,art,prices,text,r=>(id==='prize'?'+':'')+values[r]+unit)))
]
export const catalog = groups.flatMap(g=>g.nodes.map(n=>({...n,group:g.id,gate:g.gate})))
export const byId = Object.fromEntries(catalog.map(n=>[n.id,n]))
export const visible = (p,legacy={}) => groups.filter(g=>!g.gate||has({season:p+1,legacy},g.gate)).sort((a,b)=>a.gate-b.gate)
export const gateAt = p => chapters[p-1]
const maxP = chapters.length
export const limits = p=>p===0?0:p===1?2:3
export function start(p=0, rate=provisionGold, provision=limits(p)){
 if(!Number.isInteger(p)||p<0||p>maxP)throw Error('Unknown preview')
 if(![100,200].includes(rate)||!Number.isInteger(provision)||provision<0||provision>limits(p))throw Error('Unknown starting purse')
 const first=groups.find(g=>p>0&&g.gate===p)?.nodes[0]||groups[0].nodes[0]
 return {p,rate,provision,selected:first.id,earned:0,history:[],ranks:Object.fromEntries(catalog.map(n=>[n.id,0]))}
}
export const spent=s=>catalog.reduce((sum,n)=>sum+n.prices.slice(0,s.ranks[n.id]).reduce((a,b)=>a+b,0),0)
export const wallet=s=>s.rate*s.provision+s.earned-spent(s)
export function quote(s,id){
 const n=byId[id]
 if(!Object.hasOwn(byId,id)||n.gate>s.p)return null
 const r=s.ranks[id],price=n.prices[r],need=n.parents.filter(parent=>!s.ranks[parent])
 return {n,r,price,need,canBuy:!need.length&&price!=null&&price<=wallet(s)}
}
export function buy(s,id){
 if(!quote(s,id)?.canBuy)return false
 s.ranks[id]++;s.history.push(id)
 return true
}
export function undo(s){
 if(!s.history.length)return false
 s.selected=s.history.pop()
 s.ranks[s.selected]--
 return true
}
// Use a compact, replayable link so feedback can reconstruct the selection and prices.
export function encode(s){
 const purchases=s.history.map(id=>String.fromCharCode(97+catalog.findIndex(n=>n.id===id))).join('')
 return [s.p,s.selected,s.rate,s.provision,s.earned.toString(36),purchases].join('-')
}
export function decode(code){
 if(!/^[0-5]-[a-z]+-(100|200)-[0-3]-[a-z0-9]{1,6}-[a-z]*$/.test(code)||code.length>96)return start()
 const [p,id,rate,count,money,history]=code.split('-')
 if(+count>limits(+p))return start()
 const s=start(+p,+rate,+count)
 if(!quote(s,id))return start()
 s.earned=parseInt(money,36)
 if(s.earned>9999999)return start()
 for(const letter of history)if(!buy(s,catalog[letter.charCodeAt(0)-97]?.id))return start()
 s.selected=id
 return s
}
// Freeze Pip at level 1 so the before/after view measures only the skill.
export function example(id,r){
 const n=byId[id]
 if(id==='prize')return ['Perfect lift · 240g fish',gold(240+bonusGold(240,r))]
 if(id==='grip')return ['Green band',bandPercent(r)+'%']
 if(n.group==='crew'){
  const work=crewWork(r,12*(1+r.value),id==='relay'?12:5)
  if(id==='relay')return ['12 hauls at level 1 · 12 XP',gold(work.gold)]
  if(id==='share')return ['Tips · 3 crew, 1,000g sold',gold(tips(r,1000,3))]
  const purse=gold(work.gold+tips(r,1000,1))
  if(id==='runner')return ['Pip · 5 hauls + 1,000g sale',purse+(r.runner?' collected':' waiting')]
  return ['Pip · 5 hauls + 1,000g sale',purse]
 }
 if(n.group==='aquarium'){
  const guests=arrivals(r,120,8)
  const total=admissions(r,guests,4,6,2)
  return ['2 min · 4g entry, 6 species, 2 shiny',gold(total.gold)]
 }
 if(n.group==='shop'){
  if(id==='tools')return ['Rare to Epic',gold(stepCost(r,2))]
  if(id==='lining')return ['Expected boosts per 100 eligible drops',String(15*r.lining)]
  return [id==='uniform'?'Pip’s Common hat':'Your Common hat','+'+wornStat(r,boost[0],id==='uniform'?1:0)+'%']
 }
 if(n.group==='sushi'){
  const species=id==='pair'?2:5
  return ['1,000g sale · '+species+' species, 1 shiny',gold(sushiQuote(r,1000,species,true).total)]
 }
 return ['Current effect',n.effect(r[id])]
}
