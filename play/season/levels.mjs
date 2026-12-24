import {campaign,median,offshoreCampaign} from './pacing.mjs'

export const live=[6,20,40,68,104,150]
export const styles=['Relaxed','Steady','Focused']
export const curve=goal=>[0,.015,.06,.24,.47,.72].map((fraction,i)=>
 Math.max(live[i],Math.round(goal*fraction/5)*5))

// A trip earns one point per landed fish, including dinner. Prestige uses sales.
export function trace(leg,limits){
 const trips=limits.map(n=>leg.tripXP.findIndex(x=>x>=n)+1)
 if (trips.includes(0)) throw Error('Missing catch history')
 return {trips,quiet:leg.path.length-trips.at(-1)}
}
const cache=new Map()
export function compare(style,season,offshore=false){
 const key=style+(offshore?3:0)
 const run=offshore?offshoreCampaign:campaign
 if(!cache.has(key))cache.set(key,Array.from({length:24},(_,i)=>run(style,101+i).legs))
 const legs=cache.get(key).map(s=>s[season])
 const goal=legs[0].goal
 const rows=[live,curve(goal)].map(limits=>{
  const samples=legs.map(leg=>trace(leg,limits))
  return {limits,trips:limits.map((_,i)=>median(samples.map(s=>s.trips[i]))),
   quiet:median(samples.map(s=>s.quiet))}
 })
 return {goal,rows,total:median(legs.map(l=>l.path.length))}
}

// The first three choices set up a build. Later choices can upgrade a pick once.
// These effects are copy and illustrations. They never feed back into the model.
export const cards=[
 ['knot','Extra knot','+2 fish on the rod or +6 in the net.','Last slot','Carry 3 more by rod or 9 more by net in total.'],
 ['bell','Dinner bell','Draw nearby fish for 5 seconds.','Second ring','Landing a record refreshes the bell.'],
 ['spool','Quick hands','Reel in 70% faster.','Quick cast','Drop 50% faster, too.'],
 ['star','Starlight','Draw shiny fish from any depth for 8 seconds.','Afterglow','Attract shiny fish for 12 seconds instead of 8.'],
 ['book','Field notes','The first sale of each species in a haul earns 1 extra Fieldbook XP.','In the margins','Earn 2 bonus XP per species sold in each haul.'],
 ['wind','Second wind','Drop and haul at triple speed for 7 seconds.','Tailwind','Triple speed lasts 11 seconds instead of 7.'],
 ['net','Wide berth','Catch 30% farther to either side.','Broad sweep','Reach 50% farther on both sides instead of 30%.'],
 ['ticket','Crowd pleaser','Collect 50% more ticket income.','Star attraction','Double ticket income instead of adding 50%.']
]
// Owned buffs keep their original position when a pick upgrades one.
export function loadout(picks){
 return picks.filter(i=>i<cards.length).map(i=>picks.includes(i+cards.length)?i+cards.length:i)
}
// Keep the Lab's original share IDs while matching FishermanLevels' order.
// The practice save assumes the aquarium unlocks after the second season.
const order=[0,1,2,5,7,3,6,4]
export const active=i=>[1,3,5].includes(i%cards.length)
function rotate(list,by){
 if(!list.length)return []
 const i=by%list.length
 return list.slice(i).concat(list.slice(0,i))
}
export function offers(picks,season,previous=false){
 const n=picks.length
 if(n>=live.length)return []
 // Earlier practice links used a different roll. Accept their history on load.
 const pool=previous?cards.map((_,i)=>i):order
 const base=pool.filter(i=>!picks.includes(i)&&(season>=2||i!==7))
 const options=rotate(base,previous?n*2:Math.max(0,n*3-1))
 if(n<3){
  const first=options.slice(0,3)
  if(!previous&&first.every(i=>active(i)===active(first[0]))){
   const other=options.find(i=>active(i)!==active(first[0]))
   if(other!==undefined)first[2]=other
  }
  return first
 }
 const eligible=loadout(picks).filter(i=>i<cards.length).map(i=>i+cards.length)
 return [...rotate(eligible,previous?n-3:n).slice(0,2),...options].slice(0,3)
}
export function decode(hash){
 const [,s,mode,trail,extra]=/^#([1-5])-([0-2])-([a-p]{0,6})(-o)?$/.exec(hash)||[]
 const season=s?Number(s)-1:4,style=mode?Number(mode):1,picks=[]
 for(const char of trail||''){
  const id=char.charCodeAt(0)-97
  if(!offers(picks,season).includes(id)&&!offers(picks,season,true).includes(id))break
  picks.push(id)
 }
 return {style,season,picks,...(extra&&season>=3?{offshore:true}:{})}
}
export const encode=({style,season,picks,offshore})=>'#'+(season+1)+'-'+style+'-'+picks.map(i=>String.fromCharCode(97+i)).join('')+(offshore&&season>=3?'-o':'')
