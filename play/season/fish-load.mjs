// Seeded visual load for the Lab only. These are atlas rows, not the game's spawn weights.
export const sizes=[110,1440,3000,5500]
export const width=1280,height=496
const bands=[
 [0,1,2,10,11,12,15,19,20],[3,16,23,13,14],[4,22,24,26],
 [5,6,17,18,21],[7,8,25,27,28],[9,29]
]
export function makeSchool(count){
 let seed=10403
 const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 return Array.from({length:count},()=>{
  const depth=r(),band=Math.floor(depth*bands.length),group=bands[band]
  const row=group[Math.floor(r()*group.length)]
  const size=Math.min(1.6,Math.max(.6,1+(r()+r()+r()-1.5)*.32))
  const length=size*58*((row===9||row===29)?1.2:1)
  const speed=18+r()*51
  const facing=r()<.5?-1:1
  return {x:r()*width,y:17+depth*(height-34),speed:facing*speed-94,length:-length*facing,
   phase:r()*8,row:row+(r()<.15?30:0)}
 })
}
// Same positions, scale, animation and layer order on both paths. No per-fish allocations.
export function step(fishes,count,t,buffer){
 for(let i=0;i<count;i++){
  const f=fishes[i],p=4*i
  const x=f.x+t*f.speed
  buffer[p]=x-Math.floor(x/width)*width
  buffer[p+1]=f.y+Math.sin(t*1.8+f.phase)*3
  buffer[p+2]=f.length
  buffer[p+3]=f.row*8+(Math.floor(t*8+f.phase)%8)
 }
}
export function summary(intervals,costs){
 const tail=intervals.slice().sort((a,b)=>a-b)
 const avg=v=>v.reduce((s,x)=>s+x,0)/v.length
 return {frames:intervals.length,fps:1000/avg(intervals),p95:tail[Math.ceil(.95*tail.length)-1],cpu:avg(costs)}
}
