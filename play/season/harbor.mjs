// Shared economy for the practice save. Crew hauls and collection have separate rounding steps.
export const tiers=['Common','Uncommon','Rare','Epic','Legendary','Artifact'],boost=[2,4,6,9,13,18],slots=['Hat','Vest','Boots','Gloves','Charm']
export const crew=[['You',0,0,0],['Pip',1000,12,12],['Bea',15000,10,45],['Finn',150000,8,150]]
export const firstTraining={Pip:100,Bea:700,Finn:3000}
export const crewValue=s=>1+Math.min(6,Math.max(0,Math.trunc(s.sellRanks||0)))
export const provisionGold=200
export const perks=[
 ['Provisioned','Start each season with '+provisionGold+' more gold per rank.',-1],
 ['Swift keel','5% more boat speed per rank.',0],
 ['Good trade','5% more fish gold per rank.',0],
 ['Deep pockets','5% more chest finds per rank.',-1],
 ['Cooperation','5% more gold per rank when collecting your crew’s purse.',3],
 ['Pearl diver','5% more chances to find a pearl per rank.',3]]
export const charts=[1200,12000,120000,950000],cargo=[1800,24000,250000,2200000],threshold=180
export const chapters=[
 ['Crew',threshold,'Pip joins for free. Hire two more anglers and dress the crew.','friend'],
 ['Aquarium',500,'Display record fish from your Fieldbook and collect ticket sales.','fish'],
 ['Cypress Reach',1250,'Keep a second fishing spot with its own forecast.','sprig'],
 ['Gear shop',3000,'Improve a piece of gear by one rarity for gold.','hat'],
 ['Sushi counter',6500,'Earn 25% more base gold on sales with three or more species.','coin']]
export const chapter=n=>chapters[n-1]||['Pearl season',6500,'Earn five more pearls to spend on permanent upgrades.','spark']
export const tailoring=[1500,15000,150000,1500000,15000000]
export function tailor(s,i){
 const piece=s.items[i],cost=tailoring[piece?.tier]
 if(!has(s,4)||!cost||!bought(s,piece.owner)||s.coins<cost)return false
 s.coins-=cost;piece.tier++;return true
}
export const sushi=(s,species,base)=>has(s,5)&&species>=3?Math.floor(base/4):0
export const seasonTarget=s=>chapter(s.season)[1]
export const has=(s,idx)=>s.season>idx||Boolean(s.legacy?.[idx])
export function fresh(demo=false){
 const people=crew.map(([name,cost,seconds,base],i)=>({name,cost,seconds,base,hired:!i||demo&&i<=2,xp:demo?[0,18,34,0][i]:0,rank:0,time:0,gold:0}))
 const items=[{slot:0,tier:0,owner:0}]
 if(demo)for(let i=1;i<=15;i++)items.push({slot:i%5,tier:Math.floor((i*5+i%3)/3)%6,owner:-1})
 return {people,items,sellRanks:0,coins:demo?185000:0,season:1,pearls:demo?2:0,tree:Array(6).fill(0),lastSale:demo?1200:60,legacy:demo?{1:true,2:true,3:true}:{},sold:demo?threshold-60:0,cypress:demo,hull:demo?5:1,hunt:demo,maps:0,rich:0,tonics:0,tonic:0,found:0,pending:null,sequence:0}
}
export const bought=(s,id)=>s.people[id]?.hired
export function equip(s,id,idx){
 const p=s.items[idx]
 if(!p||!bought(s,id))return false
 if(p.owner===id){p.owner=-1;return true}
 for(const it of s.items)if(it.owner===id&&it.slot===p.slot)it.owner=p.owner
 p.owner=id;return true
}
export function bonus(s,i){
 const parts=Array(5).fill(0)
 for(const v of s.items)if(v.owner===i)parts[v.slot]=boost[v.tier]
 return parts
}
export function stats(s,i){
 const p=s.people[i],b=bonus(s,i),level=Math.min(10,1+Math.floor(p.xp/10))
 return {level,seconds:p.seconds*(1-.1*p.rank)/(1+(b[2]+b[3])/100),
 amount:Math.floor(p.base*crewValue(s)*(10+level-1)*(100+b[0]+b[1]+b[4])/1000)}
}
export const hireCost=p=>p.hired?(p.rank<3?firstTraining[p.name]*(2**p.rank):Infinity):p.cost
export function train(s,i){
 const p=s.people[i],cost=hireCost(p)
 if(!i||!has(s,1)||cost>s.coins)return false
 s.coins-=cost;if(p.hired)p.rank++;else p.hired=true;return true
}
export function advance(s,dt){
 if(!has(s,1)||!(dt>0&&Number.isFinite(dt)))return
 for(let i=1;i<s.people.length;i++){
 const p=s.people[i];if(!p.hired)continue
 p.time+=dt;let st=stats(s,i)
 while(p.time>=st.seconds){p.time-=st.seconds;p.xp++;p.gold+=st.amount;st=stats(s,i)}
 }
}
export const cat=(n,lucky)=>Math.floor(n*(lucky?110:100)/100)
// Each haul is already whole gold. Apply Cooperation to the combined purse,
// then Dockside luck to that rounded result, exactly as in Spark.
export function purseQuote(s,gold,lucky){
 const withCooperation=Math.floor(gold*(100+5*s.tree[4])/100)
 return cat(withCooperation,lucky)
}
export function purseTotal(s,lucky){
 return purseQuote(s,s.people.reduce((total,p)=>total+p.gold,0),lucky)
}
export function collectAll(s,lucky){
 const sum=purseTotal(s,lucky)
 for(const p of s.people)p.gold=0
 s.coins+=sum
 return sum
}
export function improve(s,key){
 const valid=['maps','rich'].includes(key)
 if(valid&&!s.hunt||key==='hunt'&&s.hunt||!valid&&key!=='hunt')return false
 const value=valid?(key==='maps'?charts:cargo)[s[key]]:300
 if(value==null||value>s.coins)return false
 s.coins-=value;if(valid)s[key]++;else s.hunt=true;return true
}
export const finds=s=>s.hunt?(.50+.25*s.maps)*(1+(bonus(s,0)[4]+5*s.tree[3])/100):0
export function roll(s,rng=Math.random){
 if(!s.hunt||s.pending)return false
 const type=rng(),grade=type>=.95?2:type>=.75?1:0
 const gold=Math.max(1,Math.round((s.lastSale||60)*([.04,.10,.20][grade]+[.02,.05,.1][grade]*rng())*(1+.5*s.rich)))
 const gear=rng()<.35+.1*s.rich
 const rarity=100*rng(),tier=[48,76,91,98,99.75,100].findIndex(n=>rarity<n)
 const r={id:++s.sequence,gold,grade,pearl:(grade===2?1:0)+(rng()<(.02+.01*s.rich)*(1+.05*s.tree[5])?1:0),item:gear?{slot:Math.floor(rng()*5),tier,owner:-1}:null,tonic:rng()<.3+.08*s.rich?1:0}
 s.pending=r;return true
}
export function claim(s,id,lucky){
 const r=s.pending;if(!r||r.id!==id)return false
 s.pending=null;s.found++;s.coins+=cat(r.gold,lucky);s.pearls+=r.pearl;s.tonics+=r.tonic
 if(r.item)s.items.push(r.item);return true
}
export function drink(s){if(!s.tonics||s.tonic)return false;s.tonics--;s.tonic=1;return true}
export function sale(s,count,base,lucky,species=1){
 return settleSale(s,count,count*base,lucky,species)
}
export function settleSale(s,count,haulGold,lucky,species=1){
 const b=bonus(s,0),sum=Math.floor(haulGold*(100+b[0]+b[1]+5*s.tree[2]+(s.tonic?25:0)+(lucky?10:0))/100)+sushi(s,species,haulGold)
 s.sold+=count;s.lastSale=sum;s.coins+=sum;s.tonic=0;return sum
}
export function canPrestige(s){return s.sold>=seasonTarget(s)&&!s.pending&&s.people.every(p=>!p.gold)}
export function prestige(s){
 if(!canPrestige(s))return false
 const n=fresh();n.season=s.season+1;n.pearls=s.pearls+5;n.tree=s.tree.slice();n.coins=s.tree[0]*provisionGold;n.items=s.items.map(i=>({...i}));n.sequence=s.sequence
 n.legacy=s.legacy||{};n.cypress=has(n,3);n.people=s.people.map(p=>({...p,time:0,gold:0,rank:0}))
 n.people[1].hired=true;Object.assign(s,n);return true
}
export function spend(s,i){
 if(s.season<2||!perks[i]||s.tree[i]>=3||(perks[i][2]>=0&&!s.tree[perks[i][2]])||s.pearls<=s.tree[i])return false
 let cost=++s.tree[i];s.pearls-=cost;if(i===0)s.coins+=provisionGold;return true
}
