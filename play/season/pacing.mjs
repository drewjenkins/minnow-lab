import {invest} from './offshore.mjs'
import * as H from './harbor.mjs'
export const standard=H.threshold
// Script values transcribed from the draft, in metres, seconds and gold.
// Each entry is cost per successive rank. II ranks follow I here to keep a deterministic purchase order.
export const original={
 speed:[50,180,440,1200,2600,5200], density:[85,260,650,1600,3400,6800],
 hull:[80,320,1200,4200], value:[110,360,920,2200,4800,9600],
 depth:[150,430,1000,1800,3000,4800], rare:[200,510,1150], luck:[230,560,1250,1800,3200,5400,8400],
 sparkle:[260,640,1400,2600,3600,6000,9600,14400], sink:[300,700,1500,2800,4600],
 reel:[320,750,1600,3000,5000], hooks:[400,3000], filters:[250], juniper:[2000], jig:[2400,1500,3200],
 route:[150], hunt:[300], maps:[1200,6000,30000,150000], rich:[1800,9500,45000,200000], rodAuto:[35],
 net:[1000000], radius:[750000,1500000,3000000], netSize:[750000,1500000,3000000], netAuto:[75]
}
export const costs={...original,
 speed:[50,180,440,5200,35000,250000],density:[70,260,650,8000,64000,450000],
 hull:[80,320,3200,45000],value:[110,360,920,40000,380000,2600000],
 depth:[150,430,1900,12000,90000,550000],rare:[200,1100,9500],
 luck:[230,560,1250,40000,280000,1400000,6200000],
 sparkle:[260,900,4000,35000,200000,850000,3800000,12500000],
 sink:[300,700,3200,12500,80000],reel:[320,750,3400,14000,85000],
 hooks:[400,5000],jig:[2400,7500,50000],rodAuto:[1800],
 maps:H.charts,rich:H.cargo,
 net:[150000],netAuto:[45000],radius:[180000,700000,2200000],netSize:[180000,700000,2200000]}
const gear=new Set('depth sink reel hooks filters juniper jig rodAuto net radius netSize netAuto'.split(' '))
const caps=[1,1.5,2,3,4,5],shines=[1,2,3,4,6,8,11,15]
// [species ID in Spark, weight, value, rare]
const bands=[
 [[0,38,2],[1,26,4],[2,20,6],[10,14,4],[11,11,6],[12,10,2],[13,8,3]],
 [[3,12,16,1],[14,7,16,1],[15,6,12],[16,5,9],[17,4,8]],
 [[4,6,24,1],[18,4,20],[19,4,22],[20,4,18],[21,4,17],[22,3,21]],
 [[5,8,30],[6,10,38],[23,7,32],[24,6,40],[25,5,36]],
 [[7,9,50],[8,7,56],[26,7,52],[27,5,54],[28,4,64,1]],
 [[9,4,120,1],[29,3,120,1]]
]
export const profiles=[
 {title:'A little of everything',desc:'Looks through the Fieldbook, fishes mostly by hand and heads home early some days.',dock:55,focus:.22,eff:.68,cat:.33,loot:.28,fill:.83},
 {title:'A regular at the dock',desc:'Buys affordable upgrades, hires help and switches to a net. Sometimes aims deep or cooks a shiny.',dock:35,focus:.48,eff:1,cat:.68,loot:.44,fill:.95},
 {title:'Deep water specialist',desc:'Prioritizes line, density and shiny value. Fishes deep with the Jig and uses the net when available.',dock:15,focus:.90,eff:1.18,cat:.92,loot:.63,fill:1}]
export function random(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
const keys=Object.keys(costs)
const round=Math.round
// Matches CatchRecords.isRecord + commit. Cooking changes the sale, never the landed best.
export function recordBonus(records,id,size,price){
 const old=records[id]||0
 if(old&&size<=old+0.0001)return 0
 records[id]=size
 return old?Math.max(20,round(2*price)):0
}
export function median(values){
 const a=values.slice().sort((x,y)=>x-y)
 return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2
}
export function firstChoices(runs){
 const coins=runs.map(r=>r.legs[0].firstGold)
 const affordable=g=>coins.filter(total=>total>=g).length
 return {median:median(coins),density:affordable(costs.density[0]),oldDensity:affordable(85),hull:affordable(costs.hull[0])}
}
export function season(style=1,seed=103,goal=standard,dock=profiles[style].dock,prices=costs,contact=1,run=null){
 const p=profiles[style],r=random(seed),e=run?.e||H.fresh(),rank=Object.fromEntries(keys.map(k=>[k,0]))
 // Options below are a Lab comparison only. Carry only equipment previously bought.
 const previous=run?.priorRanks
 if(previous){
  const opt=run.keep
  if(opt==='hull')rank.hull=Math.min(1,previous.hull)
  if(opt==='hook'||opt==='kit'){rank.depth=Math.min(1,previous.depth);rank.hooks=Math.min(1,previous.hooks)}
  if(opt==='auto'||opt==='kit')rank.rodAuto=previous.rodAuto
  if(opt==='net'||opt==='tool')rank.net=previous.net
  if(opt==='tool'){rank.juniper=previous.juniper;rank.jig=Math.min(1,previous.jig)}
 }
 const records=run?.records||Array(30).fill(0),xp=run?.xp||Array(30).fill(0),events=[],path=[],tripXP=[],seen=new Set()
 let firstGold=0,crewSpend=0,training=0
 let s=0,sold=0,landed=0,cooked=0,fishing=0,fishGold=0,crewGold=0,lastSale=60,chests=0,tickets=0,chestGold=0,gearCount=0,luck=0,meal={},largest=0
 const mark=label=>{if(!seen.has(label)){seen.add(label);events.push([s,label])}}
 // Optional Offshore study. Leave the standard campaign and random stream alone.
 let offshore=null
 const purchases=[]
 const allows=k=>{
 if(['rare','luck','sparkle'].includes(k))return rank.density
 if(['hooks','filters','jig','hunt'].includes(k))return rank.depth
 if(k==='net')return rank.hooks>=2
 if(['netAuto','netSize','radius'].includes(k))return rank.net
 if(k==='rich'||k==='maps')return rank.hunt
 if(k==='route')return !run&&sold>0
 return true
 }
 // A cheaper purchase can go first. Experienced anglers save more often for their preferred branch.
 function shop(){
  for(let n=0;n<100;n++){
   const options=[]
   for(const k of keys){
    const list=prices[k],v=rank[k]
    if(!list[v]||!allows(k))continue
    const rebate=run?.keep==='repeat' && previous?.[k]>v ? .5 : 1
    const price=round(list[v]*rebate*((sold+(run?.prior||0))>=60&&gear.has(k)?.85:1))
    let weight=1
    if(style===2&&['depth','sparkle','luck','hooks','jig','value','density','net'].includes(k))weight=2.3
    if(k==='hull'&&v>=rank.hooks+1)weight=.42
    if(k==='hull'&&v===3&&sold<280)weight=.18
    if(k==='rodAuto'&&style===0)weight=.5
    if(k==='net'&&style===0&&sold<1000)continue
    options.push([price*(.65+r()*.70)/weight,price,k])
   }
   for(let i=1;i<4&&H.has(e,1);i++){
    let price=H.hireCost(e.people[i]);if(isFinite(price))options.push([price*(e.people[i].hired?1.5:1),price,i])
   }
   const candidate=options.filter(a=>a[1]<=e.coins).sort((a,b)=>a[0]-b[0])[0]
   if(!candidate)break
   const [,price,k]=candidate
   if(typeof k==='number'){
    const hired=e.people[k].hired
    if(!H.train(e,k))throw Error('Unavailable crew purchase')
    crewSpend+=price
    if(hired)training+=price
    else mark('First paid crew hire')
    continue
   }
   e.coins-=price;rank[k]++
   if(k==='route')mark('Cypress Reach')
   if(k==='hooks'&&rank[k]===1)mark('Second hook')
   if(k==='jig')mark('Deep Jig')
   if(k==='hull'&&rank.hull===4)mark('192-fish hold')
   if(k==='depth'&&rank.depth===6)mark('64 m line')
   if(k==='net')mark('Cast Net')
   if(k==='netSize'&&rank.netSize===3)mark('Full net capacity')
   if(k==='sparkle'&&rank.sparkle===8)mark('Shiny Value maxed')
   if(k==='rodAuto')mark('Auto-fishing')
   if(k==='hunt')e.hunt=true
   if(k==='maps'||k==='rich')e[k]=rank[k]
  }
  if(run?.offshore&&H.has(e,3)){
   const before=offshore?.history||''
   offshore=invest(before,e.coins)
   if(offshore.history!==before)purchases.push({trip:path.length,sold,order:offshore.history.slice(before.length)})
   e.coins=offshore.gold
  }
 }
 const crewAtSea=dt=>{e.sellRanks=rank.value;H.advance(e,dt);crewGold+=H.collectAll(e,luck>s+dt)}
 if(run)shop()
 while((sold<goal||(!run&&prices===original&&(!rank.route||rank.hull<4)))&&path.length<450){
  if(luck<=s&&r()<p.cat){luck=s+600;s+=4}
  const f=rank,weather=r(),deep=[0,1,2,2,3,4,5][f.depth],meters=16+8*f.depth
  const filter=deep===5&&style===2&&r()<.42&&f.filters&&f.luck>=6
  const net=!!f.net&&!filter,auto=net?f.netAuto:filter?false:f.rodAuto
  const b=H.bonus(e,0),maturity=Math.min(1,(sold+(run?.prior||0))/1400)
  const shinyChance=Math.min(.30,((shines[f.luck]*(meal.shiny||1)+maturity)*(weather<.26?2:weather<.52?1.5:1))/100)
  const speed=(1+.05*e.tree[1])*(1+.35*f.speed)*(1+b[2]/100)*(weather>.86?1.5:1)
  const density=(1+f.density)*(meal.density||1)*(weather>=.26&&weather<.52?1.25:weather>=.52&&weather<.72?1.5:1)
  const cap=12*2**f.hull+(offshore?offshore.hold-192:0),take=Math.min(cap,Math.max(1,round(cap*(p.fill+.16*(r()-.5)))))
  // Inferred encounter areas. Supply and retrieval cap are independent. Do not turn total spawns into catches.
  const pressure=.95*speed*density, reach=meters*(.42+.48*p.focus)*(weather>=.72&&weather<.86?.88:1)
  const travel=reach*(1/(14*caps[f.sink])+1/(20*caps[f.reel]*(1+b[3]/100)*((offshore?.reel??100)/100)))
  const cycle=travel+(net?.9:.48)+(auto?.32:1.12/p.eff)
  const capacity=net?[12,18,24,36][f.netSize]+(offshore?offshore.net-36:0):1+f.hooks+(f.jig?.65*f.jig:0)+(offshore?offshore.rod-3:0)
  const intercept=net?.091*(1+.25*f.radius):.134+.009*f.jig
  const available=pressure*intercept*(filter?Math.max(.13,shinyChance*1.6):1)
  const rate=contact*p.eff/(1/available+cycle/capacity)
  let duration=take/rate*(.85+.30*r())
  const xpFish=new Map(),special=path.length%7
  const pools=bands.slice(0,deep+1).map(band=>{
    let sum=0;const pool=band.map(v=>[sum+=v[1]*(v[3]?1+f.rare:1),v])
    return ()=>{const x=r()*sum;return pool.find(([stop])=>stop>x)[1]}
  })
  let pay=0,plain=0,specialPay=0,offers=[],anyMeals=[]
  for(let j=0;j<take;j++){
   const band=filter||r()<.2+.73*p.focus?deep:Math.floor(r()*(deep+1))
   const [i,,base,rare]=pools[band]()
   const size=Math.max(.6,Math.min(1.6,1+.16*(2*(r()+r()+r())-3)+(i===9?.1:0)))
   const shiny=!!filter||r()<shinyChance
   const value=Math.max(1,round(base*size**3))*(1+f.value)*(meal.sale||1)
   const price=round(value*(shiny?2*(1+f.sparkle):1)*(1+maturity*(.03+(shiny?.05:0)+(rare?.05:0))))
   const unit=price+recordBonus(records,i,size,price)
   pay+=unit;plain+=value;if(i===special)specialPay+=value
   xpFish.set(i,(xpFish.get(i)||0)+1)
   if([8,4,6,2,1].includes(i)){
    const factor=shiny?1+f.sparkle:1
    const buff=i===4?{shiny:1+factor}:i===8||i===1?{density:1+(i===8?.35:.25)*factor}:{sale:1+(i===6?.25:.15)*factor}
    ;(shiny?offers:anyMeals).push([buff,unit,i,value])
   }
  }
  const eat=(offers.length?offers:anyMeals)
  const choice=eat.length&&r()<(style===0?.4:.83)?eat[Math.floor(r()*eat.length)]:null
  const consumed=choice?1:0
  landed+=take;cooked+=consumed
  meal=choice?choice[0]:{}
  if(consumed){
   // Otis can cover a meal, but its fillet never counts toward a season.
   const [,unit,i,value]=choice
   if(sold+(run?.prior||0)<100)pay-=unit
   plain-=value;if(i===special)specialPay-=value
   if(xpFish.get(i)===1)xpFish.delete(i)
   else xpFish.set(i,xpFish.get(i)-1)
  }
  for(const [i,n] of xpFish)xp[i]+=n
  crewAtSea(duration)
  fishing+=duration
  let gained=0
  if(e.hunt){
   const attempts=duration*H.finds(e)*p.loot/60, found=Math.floor(attempts+r())
   for(let q=0;q<found;q++){
    H.roll(e,r);const drop=e.pending
    const before=e.coins
    H.claim(e,drop.id,luck>s+duration)
    chestGold+=e.coins-before;gained++;chests++
    if(drop.item){gearCount++;if(H.bonus(e,0)[drop.item.slot]<H.boost[drop.item.tier])H.equip(e,0,e.items.length-1)}
   }
  }
  s+=duration
  if(e.tonics)H.drink(e)
  const totalSold=sold+(run?.prior||0)
  let sale=pay+(totalSold>=12&&xpFish.size>=3?.1*plain:0)+(totalSold>=32?.5*specialPay:0)
  lastSale=H.settleSale(e,take-consumed,sale,luck>s);fishGold+=lastSale;largest=Math.max(largest,lastSale)
  sold=e.sold
  if(!path.length){ firstGold=lastSale;mark('First sale') }
  if(Math.max(...xp)>=28)mark('First species perk')
  // Full hold pause, late retrieve, turn and settle, glide, purse, departure, player browsing.
  const pause=1.2+r()*2+1.34+3+.6+1+dock*(.8+.4*r())+gained*3
  s+=pause
  if((!run||H.has(e,2))&&sold>60&&path.length%4===3){let ticket=round((s-tickets)/8*4);e.coins+=ticket;tickets=s}
  tripXP.push(landed)
  path.push([s,sold]);if(!run||sold<goal)shop()
 }
 mark(run?'New season':'First prestige')
 return {...(offshore?{offshore,purchases}:{}),firstGold,s,fishing,path,tripXP,events,sold,landed,cooked,fishGold,crewGold,crewSpend,training,wallet:e.coins,chests,pearls:e.pearls,gear:gearCount,rank,largest,chestGold}
}
export const assumptions=[
 'First sale counts only coins from fish sold. The first catch sets a species record. Only a later catch longer by more than 0.0001 size units earns the bonus.',
 'The first five prestiges unlock five features. Each goal counts that season’s fish sold to Otis. A season ends at the next sale that crosses its goal. The forecast assumes immediate confirmation, then keeps hires, XP, gear, species progress and permanent perks. It spends pearls on starting gold and speed first. The gear shop is optional and the final restaurant opens beyond this chart.',
 'The gold model uses 30 species in six depth bands, size cubed, records, weather, shiny chance up to 30%, fish value, some meals, the dock cat, equipment, crew cycles, aquarium tickets, Otis and treasure. It prices base ranks before discounts. Crew hauls use the boat’s Fish Value multiplier. At the end of a trip, Cooperation boosts the crew purse before Dockside luck applies. Earnings go toward upgrades. Neither crew claims nor cooked fish count toward the next prestige, even after Otis covers a meal.',
 'Unknowns include actual aim, time reading menus, the choice of perk cards, a net’s catch rate and how often someone refreshes the cat. This model estimates hook contact and school availability, groups the mastery effects, approximates tickets, and treats route weights alike. It does not simulate individual collisions, optional card builds, missed trips, pauses or every consumable.',
 'Each run stocks the water by boat speed and density, then limits catches by the time to sink and reel, capacity and estimated intercept area. The player buys affordable upgrades and tends toward deeper casts with experience. Dock time is separate from travel and Otis’s 0.6 second toss.',
 'Each route uses 24 fixed seeds. The middle 20 show variation within the model only. Real players can be much faster or slower.'
]

export function offshoreCampaign(style,seed) {
 return campaign(style,seed,profiles[style].dock,1,1,'base',H.provisionGold,{offshore:true})
}
export function campaign(style=1,seed=103,dock=profiles[style].dock,contact=1,scale=1,keep='base',provisionGold=H.provisionGold,{offshore=false}={}) {
 const run={e:H.fresh(),keep,offshore,prior:0,records:Array(30).fill(0),xp:Array(30).fill(0)}
 const legs=[],e=run.e
 let s=0
 for(const [index,[name,n]] of H.chapters.entries()){
  const goal=Math.round(n*scale)
  const leg=season(style,seed+index*1981,goal,dock,costs,contact,run)
  if(leg.sold<goal)throw Error('Short season')
  s+=leg.s
  run.prior+=leg.sold
  run.priorRanks=leg.rank
  // Preview scales change the threshold only for the simulated route.
  if(leg.sold!==e.sold||leg.landed!==leg.sold+leg.cooked)throw Error('Sale count mismatch')
  if(scale<1)e.sold=Math.max(leg.sold,n)
  if(!H.prestige(e))throw Error('Blocked reset')
  for(let j=0;j<18;j++) {
   const order=[0,1,2,0,3,4,5,1,2,0,1,2,3,4,5]
   if(!order.some(i=>H.spend(e,i)))break
  }
  // Optional comparison for the Lab. Price only the ranks held at the new season start.
  e.coins+=(provisionGold-H.provisionGold)*e.tree[0]
  legs.push({...leg,goal,name,elapsed:s,tree:e.tree.slice(),equipped:e.items.filter(it=>it.owner===0).length})
 }
 return {s,legs}
}
