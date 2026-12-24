import {fresh,slots,boost,bonus,stats} from './harbor.mjs'

// The two layouts start from the same practice crew. Neither touches harbor saves.
export const styles=['pair','full']
const earning=[0,1,4],speed=[2,3]
const all=slots.map((name,i)=>({name,slots:[i]}))
const pair=[{name:'Earnings',slots:earning},{name:'Speed',slots:speed}]
export const groups=(mode,person)=>mode==='pair'&&person!==0?pair:all
export function fit(mode,person,slot){
 return groups(mode,person).findIndex(g=>g.slots.includes(slot))
}
export function sample(){
 const s=fresh(true)
 s.people[3].hired=true
 s.people[3].xp=45
 for(const [index,person] of [[15,1],[8,1],[6,2],[7,2],[9,3],[13,3]])s.items[index].owner=person
 return s
}
export function current(s,mode,person,group){
 return s.items.findIndex(v=>v.owner===person&&fit(mode,person,v.slot)===group)
}
export function choices(s,mode,person,group){
 return s.items.map((v,i)=>i).filter(i=>fit(mode,person,s.items[i].slot)===group)
  .sort((a,b)=>s.items[b].tier-s.items[a].tier||a-b)
}
// Only exchange two items when the replacement fits the source slot as well.
// A cross-type replacement returns to the bag, even if the other owner is the player.
export function tryOn(s,mode,person,id){
 const piece=s.items[id]
 if(!piece||!s.people[person]?.hired)return null
 const target=current(s,mode,person,fit(mode,person,piece.slot))
 const items=s.items.map(v=>({...v}))
 let returned=-1
 if(target!==id&&target>=0){
  if(piece.owner>=0&&fit(mode,piece.owner,piece.slot)===fit(mode,piece.owner,items[target].slot))returned=piece.owner
  items[target].owner=returned
 }
 items[id].owner=target===id?-1:person
 return {after:{...s,items},target,returned}
}
const types=['Fish value','Fish value','Boat speed','Reel speed','Chest finds']
export function effect(person,piece){
 return (person?(speed.includes(piece.slot)?'Haul speed':'Crew gold'):types[piece.slot])+' +'+boost[piece.tier]+'%'
}
export function summary(s,person){
 if(person){
  const {amount,seconds}=stats(s,person)
  return amount+'g every '+seconds.toFixed(1)+'s'
 }
 const [a,b,c,d,e]=bonus(s,0)
 return [['Fish',a+b],['Boat',c],['Reel',d],['Chests',e]].filter(([,value])=>value).map(([name,value])=>name+' +'+value+'%').join(' · ')||'No gear bonuses'
}
export function parseLoadout(text){
 const [mode,owner,slot]=text.split('-')
 const style=styles.includes(mode)?mode:'pair'
 const person=/^[0-3]$/.test(owner)?Number(owner):1
 return {mode:style,person,slot:/^[0-4]$/.test(slot)&&groups(style,person)[slot]?Number(slot):0}
}
