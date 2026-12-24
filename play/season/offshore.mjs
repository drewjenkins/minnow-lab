// Rank totals, before any seasonal discounts. The fourth node needs both lanes.
export const nodes = [
 {id:'holdCrates',name:'Hold Crates',icon:'crate',unit:'hold slots',base:120000,values:[0,24,48,96,144],needs:[]},
 {id:'spareLeaders',name:'Spare Leaders',icon:'knot',unit:'fish per rod lift',base:180000,values:[0,1,2,3,4],needs:[0]},
 {id:'netBraids',name:'Net Braids',icon:'net',unit:'fish per net',base:210000,values:[0,3,6,9,12],needs:[0]},
 {id:'powerWinch',name:'Power Winch',icon:'spool',unit:'% reel speed',base:300000,values:[0,10,20,30,40],needs:[1,2]}
]
export const wallets=[4600000,74500000,150000000]
export function snapshot(mode,bought,budget=wallets[mode]) {
 const ranks=[0,0,0,0]
 let gold=budget
 function quote(i) {
  const node=nodes[i],rank=ranks[i],cost=rank<4?node.base*5**rank:null
  const needs=node.needs.filter(j=>!ranks[j])
  return {rank,cost,needs,canBuy:cost!==null&&!needs.length&&gold>=cost}
 }
 let history=''
 for(const c of bought){
  if(!/^[0123]$/.test(c)) break
  const q=quote(+c)
  if(!q.canBuy) break
  ranks[+c]++
  gold-=q.cost
  history+=c
 }
 const [crates,leaders,braids,winch]=nodes.map((n,i)=>n.values[ranks[i]])
 return {mode,history,gold,spent:budget-gold,quotes:nodes.map((_,i)=>quote(i)),hold:192+crates,rod:3+leaders,net:36+braids,reel:100+winch}
}
export function unpack(hash) {
 const m=/^#([012])-([0123]{0,16})-([01])$/.exec(hash)
 return m?{...snapshot(+m[1],m[2]),service:m[3]==='1'}:{...snapshot(0,''),service:false}
}
export function cycle(hold,service){
 // Hold the catch rate fixed so the intervention being compared is travel.
 const fishing=hold/24,transfer=service?2:6
 return {fishing,transfer,seconds:fishing+transfer,rate:Math.round(60*hold/(fishing+transfer))}
}

// Spend remaining coins after existing upgrades. No borrowing against future sales.
export function invest(history,available){
 const budget=snapshot(2,history).spent+available
 let build=snapshot(2,history,budget)
 while(true){
  const eligible=build.quotes.map((q,i)=>({...q,i})).filter(q=>q.canBuy)
  if(!eligible.length)return build
  const next=eligible.reduce((a,b)=>a.cost<=b.cost?a:b)
  build=snapshot(2,build.history+next.i,budget)
 }
}
