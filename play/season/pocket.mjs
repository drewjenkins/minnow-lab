// Standalone practice numbers. Never read the Lab wallet or the Unity save.
export const modes = {auto:"Auto",bar:"Dock bar",book:"Flipbook",desktop:"Desktop"}
export const pages = {dock:"Dock",basket:"Basket",guide:"Fieldbook",skills:"Upgrades",map:"Forecast",gear:"Gear",lake:"Fishing"}
export const tools = [
 ["Deep Jig","spool","Pulse to hook a school. Reel in after one overflow."],
 ["Juniper Rod","rod","Draw rare and shiny fish to the line while it rests."],
 ["Cast Net","net","Catch a wider group with a single pull."],
 ["Wooden Rod","rod","A quiet line. Reel in one fish at a time."]
]
export const upgrades = [
 ["Hull size","crate","Carry 12 more fish.",320],
 ["Boat speed","wind","Reach fresh schools sooner.",180],
 ["Line depth","spool","Lower your line another 8 m.",430],
 ["Fish value","coin","Earn 25% more on new catches.",240],
 ["Fish density","fish","Add more fish to the lake.",550],
 ["Shiny spawn","spark","Meet more shiny fish.",720]
]
export const weather = [
 ["Sunny","special","More shiny fish"],
 ["Cloudy","bubble","More fish in the water"],
 ["Rain","fish","Big fish swim higher"],
 ["Windy","wind","Faster boat"],
 ["Partly cloudy","sprig","A little more shine and density"]
]
export const locations = ["Minnow Lake","Cypress Reach"]
export const forecast = [[0,1,2,3,4,0,1],[3,4,1,0,2,1,4]]
export function decode(hash) {
 const [layout,screen,n,variant]=hash.replace(/^#/,"").split("-")
 return {layout:Object.hasOwn(modes,layout)?layout:"auto",screen:Object.hasOwn(pages,screen)?screen:"dock",
   n:/^\d{1,2}$/.test(n)?+n:0,large:variant==="full"}
}
export function pickMode(requested,touch,width) {
 if(requested!=="auto")return requested
 return touch&&width<1200?"bar":"desktop"
}
export const fmt=n=>n.toLocaleString("en-US")
const catchOf=(row,count,unit,shiny=false)=>({row,count,unit,shiny})
export function fresh(large=false){
 const samples=large?
  [catchOf(9,177,31985,true),catchOf(8,3,3178),catchOf(0,3,91),catchOf(2,1,378),catchOf(1,1,231),catchOf(7,2,3108),catchOf(5,2,820),catchOf(3,1,51),catchOf(4,1,540),catchOf(6,1,900)]:
  [catchOf(2,2,54,true),catchOf(3,5,32),catchOf(6,1,92),catchOf(0,3,4),catchOf(8,1,126,true),catchOf(4,2,43),catchOf(7,1,102),catchOf(1,1,8)]
 return {large,fish:samples,wallet:80,cap:large?192:24,meal:null,tool:0,lake:0,day:0,ranks:upgrades.map(()=>0),favorites:[],landed:0}
}
export const count=s=>s.fish.reduce((n,f)=>n+f.count,0)
export const haul=s=>s.fish.reduce((n,f)=>n+f.count*f.unit,0)
export const price=(s,id)=>upgrades[id][3]*2**s.ranks[id]
export function sale(s,cook=-1){
 if(!s.fish.length || (cook!==-1&&!s.fish[cook]))return 0
 const keep=s.fish[cook], gold=haul(s)-(keep?.unit||0)
 s.wallet+=gold
 if(keep)s.meal={row:keep.row,shiny:keep.shiny}
 s.fish=[]
 return gold
}
export function buy(s,id,withHaul=false){
 if(!upgrades[id]||s.ranks[id]>=3)return false
 const cost=price(s,id)
 if(cost>s.wallet){
  if(!withHaul||cost>s.wallet+haul(s))return false
  sale(s)
 }
 s.wallet-=cost
 s.ranks[id]++
 if(id===0)s.cap+=12
 return true
}
export function land(s,requested){
 const n=Math.max(0,Math.min(requested,s.cap-count(s)))
 const kinds=[2,3,0,8,1,7,4,6,9,5],values=[5,9,18,34,51,58,68,81,95,126]
 for(let i=0;i<n;i++){
   const k=s.landed++
   const row=kinds[k%kinds.length], shiny=(k+1)%(s.tool===1?3:Math.max(4,9-s.ranks[5]))===0
   const bonus=({2:15,6:25,9:20})[s.meal?.row]||0
   const unit=Math.round(values[row]*(1+s.ranks[3]*.25)*(shiny?3:1)*(1+bonus*(s.meal?.shiny?2:1)/100))
   const other=s.fish.find(f=>f.row===row&&f.shiny===shiny&&f.unit===unit)
   if(other)other.count++
   else s.fish.push(catchOf(row,1,unit,shiny))
 }
 return n
}
export function meal(f) {
 const factor=f.shiny?2:1
 return [10*factor+"% faster boat",15*factor+"% more fish",15*factor+"% more gold",20*factor+"% faster reeling",10*factor+"% more shiny fish",15*factor+"% faster sinking",25*factor+"% more gold",15*factor+"% more rare fish",35*factor+"% more fish",20*factor+"% more gold"][f.row]||"A little extra luck"
}
export function step(total,pos,by){return total?(pos+by+total)%total:0}
export function gesture(dx,dy){return Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy)?(dx>0?-1:1):0}
