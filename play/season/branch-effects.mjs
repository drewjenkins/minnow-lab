// Preview only. Count completed events and keep the original rewards unchanged.
// Before is the number of regular events already credited in this streak.
import {tailoring,tiers} from './harbor.mjs'
const crossed=(before,added,every)=>Math.floor((before+added)/every)-Math.floor(before/every)

export function crewWork(r,base,completed,before=0){
 const interval=[0,6,4][r.relay]
 const extra=interval?crossed(before,completed,interval):0
 const haul=Math.floor(base*(10+r.bait)/10)
 return {haul,extra,xp:completed,gold:haul*(completed+extra)}
}
export const tips=(r,baseSold,hires)=>Math.floor(baseSold*r.share*hires/200)

export function admissions(r,guests,base,species,shiny,before=0){
 const students=r.class?4*crossed(before,guests,5):0
 const price=base+species*r.postcards+shiny*r.spotlight*2
 return {students,price,gold:price*(guests+students)}
}
export const arrivals=(r,seconds,interval)=>Math.floor(seconds*(4+r.posters)/(4*interval))

export function stepCost(r,tier){
 if(tailoring[tier]==null)return null
 return Math.floor(tailoring[tier]*(100-r.tools*5)/100)
}
export const chestTier=(r,tier,roll)=>Math.min(tiers.length-1,tier+Number(roll<r.lining*15/100))
export const wornStat=(r,base,owner)=>base+(owner===0||owner>0&&r.uniform?r.fit:0)

export function sushiQuote(r,base,species,hasShiny){
 const mixed=species>=(r.pair?2:3)
 const percent=mixed?25+5*(r.rice+(species>=5?r.roll:0)+(hasShiny?r.special:0)):0
 const extra=Math.floor(base*percent/100)
 return {percent,extra,total:base+extra}
}
