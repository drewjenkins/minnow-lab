import {paintShore,paintDock} from './opening-lake.js'
import {image,draw,actor,boat} from './lake.js'
import {locations} from './pocket.mjs'

const sprites=[image('/minnow-lab/play/season/MinnowFish.png'),image('/minnow-lab/play/season/MinnowShiny.png')]
const rail=image('dock-rail'),waterTile=image('dock-water'),skyTile=image('dock-sky')
const {round,floor,sin}=Math
export async function fishArt(){
 const res=await fetch('/minnow-lab/play/season/wildlife.json')
 if(!res.ok)throw Error('Species list unavailable')
 const {school}=await res.json()
 await Promise.all(sprites.map(s=>s.decode()))
 return school.records
}
function fish(g,info,shiny,frame,cx,cy,w,h,mirror=false) {
 const [x,y,sw,sh]=info.rect
 const scale=Math.min(w/sw,h/sh)
 const dw=round(sw*scale),dh=round(sh*scale)
 g.save()
 g.translate(round(cx),round(cy))
 if(mirror)g.scale(-1,1)
 draw(g,sprites[+shiny],96*frame+x,40*info.row+y,sw,sh,-floor(dw/2),-floor(dh/2),dw,dh)
 g.restore()
}
export function animateTiles(records,t,onlyLarge=false){
 for(const c of document.querySelectorAll(onlyLarge?'canvas.bigFish':'canvas[data-fish]')){
  const g=c.getContext('2d'),w=c.width,h=c.height
  g.imageSmoothingEnabled=false
  g.clearRect(0,0,w,h)
  fish(g,records[+c.dataset.fish],c.dataset.shiny==='true',c.classList.contains('bigFish')?floor(t*8)%8:0,w/2,h/2,w-3,h-3)
 }
}
function atSea(g,W,H,t,s,line,records){
 const water=round(H*.33)
 g.save()
 const sy=Math.min(water/144,W/480*1.15)
 const top=water-144*sy
 if(top>0)draw(g,skyTile,0,0,480,1,0,0,W,Math.ceil(top))
 g.translate(0,top)
 g.scale(W/480,sy)
 paintShore(g,t,true)
 g.restore()
 const wash=g.createLinearGradient(0,water,0,H)
 wash.addColorStop(0,'#4cc5ba')
 wash.addColorStop(.42,'#218eab')
 wash.addColorStop(1,'#1c4066')
 g.fillStyle=wash
 g.fillRect(0,water,W,H)
 for(let i=0;i<75;i++){
  g.fillStyle=i%5?'#9af6de88':'#fff7bb99'
  g.fillRect(round((i*89+sin(t+i)*5)%W),water+i%4,4+i%9,1)
 }
 for(let i=0;i<9;i++){
  const x=round(i*W/8+sin(t/2+i)*6)
  g.fillStyle='#abffea12'
  g.beginPath()
  g.moveTo(x,water);g.lineTo(x+9,water);g.lineTo(x-25,H);g.lineTo(x-69,H)
  g.fill()
 }
 const equipment=s.tool,speed=1+s.ranks[1]*.25
 for(let i=0;i<19+s.ranks[4]*5;i++){
  const flip=i%3===0, r=(i*7+3)%10
  let x=(i*117+t*(6+i%5)*speed)%(W+70)-35
  if(!flip)x=W-x
  const y=round(water+15+((i*19)%41)/41*(H-water-29)+sin(t*1.2+i)*3)
  const width=21+(r*2.55)
  fish(g,records[r],i%9===0,floor(t*8+i)%8,x,y,width,18,flip)
  if(i%9===0){g.fillStyle='#fff6ae';g.fillRect(round(x-4),y-12,1,7);g.fillRect(round(x-7),y-9,7,1)}
 }
 const X=round(W*.5),Y=water-20+round(sin(t*2))
 const net=equipment===2
 const bottom=round(water+line.depth*(H-water-22))
 draw(g,boat,X-112,Y)
 actor(g,524+floor(t*8)%16,X-65,Y+20)
 draw(g,rail,X-112,Y)
 g.fillStyle='#2e263c'
 for(let i=0;i<=61;i++)g.fillRect(X-61+i,Y+5-round(18*sin(i*.0255)),1,2)
 g.fillStyle='#fff5c8'
 g.fillRect(X,Y-13,1,bottom-Y+13)
 const rad=net?22:4
 if(net||line.flash>0){
  g.beginPath();g.arc(X,bottom,net?rad:(1-line.flash)*40,0,Math.PI*2)
  g.fillStyle='#eaffff31';g.fill()
  g.strokeStyle='#fcf6bc';g.stroke()
 }
 g.fillStyle='#30243c';g.fillRect(X-4,bottom-4,9,10)
 g.fillStyle='#ff7549';g.fillRect(X-3,bottom-3,7,4)
 g.fillStyle='#fff0cb';g.fillRect(X-3,bottom+1,7,3)
 for(let i=0;i<line.hooked;i++){
  fish(g,records[(i*3+2)%10],false,floor(t*8)%8,X+(i%2?13:-13),bottom+6*(floor(i/2)),22,10,i%2===1)
 }
}
export function paint(canvas,t,view,state,line,records){
 const g=canvas.getContext('2d')
 const W=canvas.width,H=canvas.height
 g.imageSmoothingEnabled=false
 g.fillStyle='#82d7de';g.fillRect(0,0,W,H)
 if(view.sea){atSea(g,W,H,t,state,line,records);return}
 g.save()
 if(H>W*.72){
  const skyScale=W/480
  const skyY=round(view.y+view.scale*119-117*skyScale)
  const edge=skyY+round(270*skyScale)
  if(skyY>0)draw(g,skyTile,0,0,480,1,0,0,W,skyY)
  const waterH=Math.ceil(18*skyScale)
  for(let y=edge-1,i=0;y<H;y+=waterH,i++){
   g.save()
   g.translate(0,y+(i%2?0:waterH))
   g.scale(1,i%2?1:-1)
   draw(g,waterTile,0,135,480,18,0,0,W,waterH)
   g.restore()
  }
  const lower=g.createLinearGradient(0,edge,0,H)
  lower.addColorStop(0,'#14457300')
  lower.addColorStop(1,'#142b57df')
  g.fillStyle=lower;g.fillRect(0,edge,W,H-edge)
  g.beginPath();g.rect(0,skyY,W,edge-skyY);g.clip()
  g.translate(0,skyY);g.scale(skyScale,skyScale)
 }else g.scale(W/480,H/270)
 paintShore(g,t)
 g.restore()
 g.save()
 g.translate(view.x,view.y)
 g.scale(view.scale,view.scale)
 paintDock(g,t,false,false,locations[state.lake])
 g.restore()
}
