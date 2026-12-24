import {actor,image,draw} from './lake.js'
import {pier} from './pier.mjs'

const bank={},nodes={}
for(const [id,file,x,y,parent] of pier){
 const p=nodes[parent]||{x:0,y:0}
 nodes[id]={x:p.x+x,y:p.y+y,file}
 if(!['otis','sailor','ripples','rope','purse'].includes(file))bank[file]??=image('dock-'+file)
}
const pipPose={x:209,y:132}
// The same 480 × 270 coordinates as the actors, at the top of each idle pose.
const speakerCaps={
 Otis:{x:nodes.otis.x+26,y:nodes.otis.y+8},
 Pip:{x:pipPose.x+20,y:pipPose.y+11}
}
export function placeBubble(canvas,bubble,who){
 const {x,y}=speakerCaps[who]
 const w=canvas.clientWidth,h=canvas.clientHeight
 const scale=Math.max(w/canvas.width,h/canvas.height)
 const [left,top]=getComputedStyle(canvas).objectPosition.split(' ').map(v=>parseFloat(v)/100)
 const cx=x*scale+(w-canvas.width*scale)*left,cy=y*scale+(h-canvas.height*scale)*top
 const bw=bubble.offsetWidth
 const origin=Math.max(8,Math.min(w-bw-8,cx-bw/2))
 bubble.style.left=origin+'px'
 bubble.style.bottom=Math.min(h-bubble.offsetHeight-6,h-cy+18)+'px'
 bubble.style.setProperty('--tip',Math.max(21,Math.min(bw-21,cx-origin))+'px')
}
const pip=image('/minnow-lab/play/season/MinnowOutfit.png')
const cat=image('/minnow-lab/play/season/MinnowCat.png'),birds=image('/minnow-lab/play/season/MinnowBirds.png')
const {round,sin,floor}=Math
const px=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(round(x),round(y),round(w),h)}
function reflection(g,x,y,w,t){
 for(let n=0;n<18;n++){
  const a=sin(n*7+t*2),k=w*(.65+.18*a-.015*n)
  px(g,x+(w-k)/2+a*(2+n*.27),y+n*1.6,k,n<4?2:1,n%3?'#243a58a3':'#fabe6e99')
 }
 for(const side of [-1,1]){
  const dx=x+w/2+side*w*.5+sin(t*2)*2
  px(g,dx-4,y-2,9,1,'#fffcd2')
  px(g,dx-6+side*4,y,12,1,'#7de6f0')
 }
}
function lake(g,t,skyOnly=false){
 draw(g,bank.sky,round(2*sin(t*.15))-3,-3)
 draw(g,bank.mountains,-5,53)
 draw(g,bank.shore,0,73)
 draw(g,bank.water,0,117)
 for(let i=0;i<170;i++){
  const s=sin(i*232+t*(1+i%4*.48))
  if(s>-.4)px(g,i*83%480+3*s,120+i*137%148,3+s*4,1,i%5?'#b8ffff72':'#ffea897c')
 }
 for(let i=0;i<55;i++){
  const s=sin(15*i+t*2)
  px(g,370+sin(i*7)*(10+i*.58)+3*s,119+i*13%145,2+5*s*s,1,s>.4?'#fff2a0ca':'#fff08b61')
 }
 if(skyOnly){draw(g,bank.island,235,100);draw(g,bank.maple,-83,-25)}
 else draw(g,bank.island,402,101)
 const flight=(t*20+20)%740
 if(flight<548)draw(g,birds,floor(t*8)%8*40,0,40,32,round(490-flight),round(27+sin(t)*4),24,19)
}
function boat(g,x,y,t,docked){
 reflection(g,x,y+24,99,t)
 draw(g,bank.hull,x,y)
 actor(g,524+floor(t*8)%16,x+(docked?56:47),y+20,docked)
 if(!docked){
  for(let i=0;i<62;i++)px(g,x+51+i,y+5-19*sin(i*.0255),1,2,i<17?'#a05a2a':'#31263e')
  const bx=x+112,by=round(221+sin(t*2.5))
  px(g,bx,y-13,1,by-y+13,'#fffcd4be')
  px(g,bx-5,by+3,11,1,'#cbeee1');px(g,bx-2,by-2,5,5,'#342e42')
  px(g,bx-1,by-2,3,2,'#f75831');px(g,bx-1,by,3,2,'#fff4cb')
 }
 draw(g,bank.rail,x,y)
}
function dock(g,t,crew,portrait,locationName='Minnow Lake'){
 const bob=round(1.1*sin(t*2))
 for(const [id] of pier.slice(6)){
  const {x,y,file}=nodes[id]
  if(id==='boat'){boat(g,x,y+bob,t,true);break}
  if(portrait&&!crew&&['canopy','tree','bank'].includes(id))continue
  if(file==='post')reflection(g,x,y+24,17,t)
  if(file==='otis')actor(g,508+floor(t*8)%16,x+26,y+60)
  else if(file==='rope'){
   for(let j=0;j<38;j++){
    const u=j/37,py=185+u*(19+bob)+sin(u*Math.PI)*3
    px(g,348+j*.5,py,2,2,'#653a34');px(g,348+j*.5,py,1,1,'#ffd57d')
   }
  }else draw(g,bank[file],x,y)
  if(id==='receipt'||id==='route'){
   g.fillStyle='#fff0ba';g.textAlign='center';g.font='700 '+(id==='route'?8:4.5)+'px Lake'
   if(id==='route')g.fillText(locationName,x+32,y+11,56)
   else g.fillText('Harbor Market',x+19.5,y+7,32)
  }
  if(id==='calendar'){px(g,x+6,y+7,7,7,'#ed932e');px(g,x+7,y+8,5,5,'#ffe361')}
  if(file==='lamp'&&sin(t*2.2+x)>.15)px(g,x+3,y+11,4,4,'#fff58d88')
 }
 if(crew)draw(g,pip,0,56,40,56,pipPose.x,pipPose.y,40,56)
 const f=[0,1,2,3,2,1][floor(t*3)%6]
 draw(g,cat,f*40,0,40,32,188,157,40,32)
}
export {lake as paintShore, dock as paintDock}
export const dockImages=()=>[...Object.values(bank),cat]
export function paint(canvas,state,still){
 const g=canvas.getContext('2d')
 g.imageSmoothingEnabled=false
 let last=-1,slim=false
 const size=new ResizeObserver(([entry])=>{
  slim=entry.contentRect.width/entry.contentRect.height<=1.30
 })
 size.observe(canvas)
 function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden||now-last<61)return
  last=now
  const t=still.matches?0:now/1000,home=state.page==='title',open=home&&state.place==='lake'
  g.save()
  px(g,0,0,480,270,'#7dc5da')
  lake(g,t,open)
  if(home&&!open){
   if(slim){g.translate(132,86);g.scale(.66,.66)}
   else g.translate(-160,0)
  }
  if(open)boat(g,round(295+sin(t*.41)*2),round((slim?187:169)+1.2*sin(t*2)),t,false)
  else dock(g,t,!home,slim)
  g.restore()
 }
 requestAnimationFrame(frame)
}
