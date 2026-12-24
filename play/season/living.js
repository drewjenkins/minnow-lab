import {draw,image,actor,boat,atlas as crew} from './lake.js'
import {paintDock,dockImages} from './opening-lake.js'
import {atlas,sprite} from './study.mjs'

const sky=image('dock-sky'), ridge=image('dock-mountains'), shore=image('dock-shore')
const water=image('dock-water'), island=image('dock-island'), maple=image('dock-maple')
const rail=image('dock-rail'), bird=image('/minnow-lab/play/season/MinnowBirds.png')
const regular=image(atlas('current',false)), shiny=image(atlas('current',true))
export const sceneReady=()=>Promise.all([...new Set([...dockImages(),sky,ridge,shore,water,island,maple,rail,bird,regular,shiny,crew,boat])].map(i=>i.decode()))
const {floor,sin,cos,round,abs,PI}=Math
const noise=i=>mod(sin(873.142*i+1.958)*472.579,1)
const wave=(i,t)=>sin(i*235.34+t)
const mod=(n,s)=>((n%s)+s)%s
const px=(g,x,y,w,h,color)=>{
 g.fillStyle=color
 g.fillRect(round(x),round(y),round(w),round(h))
}
const palettes={
 morning:{sky:['#64bde4','#ceebcc','#ffdf99'],skyline:'#92d0b000',wash:'#00000000',tint:'#19304e00',
  light:'#ffe882',gleam:'#fffed1',body:'#ffe678',surface:'#8ae0ce',deep:['#59c6c0','#268eaa','#104570'],
  leaves:['#142e53','#125675','#188285','#52ada0','#a1ddb1'],beam:'#b0ffe3'},
 sunset:{sky:['#7f79c0','#ff9981','#ffd47a'],skyline:'#74366d95',wash:'#973d5499',tint:'#c8413817',
  light:'#ffac57',gleam:'#fff1ad',body:'#fff6b6',surface:'#ef9986',deep:['#bf7b83','#605d99','#283368'],
  leaves:['#211e4b','#363066','#634d80','#b17489','#f7b17a'],beam:'#ffcb79'},
 moonrise:{sky:['#162053','#354881','#9280ae'],skyline:'#211c59b3',wash:'#1814499c',tint:'#17124273',
  light:'#83d2ff',gleam:'#ebfffa',body:'#edfef3',surface:'#5989ba',deep:['#295e8d','#173b70','#101937'],
  leaves:['#0b1435','#152b56','#1c4772','#397ba0','#8addce'],beam:'#83bde4'}
}
function gradient(g,y,h,stops){
 const grad=g.createLinearGradient(0,y,0,y+h)
 stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color))
 px(g,0,y,480,h,grad)
}
function disc(g,x,y,r,color){
 for(let i=-r;i<=r;i++){
  const k=round(Math.sqrt(r*r-i*i))
  px(g,x-k,y+i,2*k+1,1,color)
 }
}
function pulse(g,x,y,size,c){
 px(g,x-size,y,1+size*2,1,c);px(g,x,y-size,1,1+size*2,c)
}
function light(g,x,y,r,color,alpha){
 const old=g.globalAlpha
 g.globalAlpha*=alpha
 const glow=g.createRadialGradient(x,y,1,x,y,r)
 glow.addColorStop(0,color);glow.addColorStop(1,color+'00')
 px(g,x-r,y-r,2*r,2*r,glow)
 g.globalAlpha=old
}
function cloud(g,x,y,k,night){
 const edge=night?'#7375a6':'#ffe5a1',mid=night?'#595f98':'#ffbb86',body=night?'#434d8b':'#ed8692'
 g.save();g.translate(round(x),round(y));g.scale(k,k)
 for(const [cx,r] of [[5,3],[12,6],[22,10],[31,7],[39,5],[48,2]]){
  disc(g,cx,-2,r,edge);disc(g,cx-1,-1,r-1,mid)
 }
 for(const [cx,r] of [[11,6],[19,8],[29,6],[38,4]])disc(g,cx,0,r,body)
 px(g,-1,1,55,2,mid);px(g,16,3,43,1,edge);px(g,-7,4,19,1,edge)
 px(g,10,7,31,1,mid);px(g,63,3,5,1,mid)
 g.restore()
}
// Layer the distant shore, island and its broken scanline reflection behind the actor.
function horizon(g,t,p,h,alive,dock,scenery){
 const night=p===palettes.moonrise,day=p===palettes.morning
 const sun=day?377:night?365:347
 const sy=dock?(night?30:day?50:57):(night?20:day?28:30)
 gradient(g,0,h,p.sky)
 if(day)draw(g,sky,-3+round(sin(t*.08)),sy-62)
 else{
  if(night)for(let n=0;n<56;n++){
   const a=wave(n,t*1.3)
   pulse(g,n*2371%480,3+n*281%(h-33),a>.96&&n%5===0?1:0,a>.45?'#fffbc7':'#a7cbef99')
  }
  light(g,sun,sy,54,p.light,.52)
  disc(g,sun,sy,night?12:17,p.body)
  if(night)for(const [a,b,r] of [[-6,-4,2],[4,6,3],[7,2,1],[-4,5,1]])disc(g,sun+a,sy+b,r,'#bcddec')
  for(const [x,y,k] of [[44,30,1],[190,24,1],[399,44,1],[305,54,.6]]){
   cloud(g,x+8*sin(x+t*.055),y+h*.14-13,k,night)
  }
 }
 if(scenery)scenery.hills(g,t,h)
 else{draw(g,ridge,-5,h-52);draw(g,shore,0,h-34)}
 g.save();g.globalCompositeOperation='source-atop'
 gradient(g,h-49,49,['#00000000',p.skyline,p.skyline])
 g.restore()
 draw(g,water,0,0,314,153,0,h,480,153);px(g,0,h,480,270-h,p.wash)
 if(!day)light(g,sun,sy,54,p.light,night?.12:.39)
 px(g,0,h,480,1,p.gleam+'54')
 if(!day)gradient(g,h,42,[p.surface+'9a',p.surface+'00'])
 const ix=scenery?-100:dock?425:260,iy=h-16
 if(!scenery){
  for(let n=0;n<21;n++){
   const shift=round(sin(t*1.6+n*2.3)*(1+n*.19))
   g.globalAlpha=(1-n/21)*.47
   draw(g,island,0,31-n,78,1,ix+shift,iy+33+n,78,1)
  }
  g.globalAlpha=1
  draw(g,island,ix,iy)
  if(!dock)draw(g,maple,-124,-33)
 }
 if(alive)for(let n=0;n<(dock?186:102);n++){
  const a=wave(n,t*(.7+n%3*.22))
  if(a<-.27)continue
  px(g,n*71%480+a*3,h+1+n*193%(dock?151:46),3+a*6,1,n%3?p.gleam+'73':'#b4fff595')
 }
 for(let n=0;n<(dock?300:107);n++){
  const y=floor(noise(n)*(dock?152:47)),q=sin(t*(1.3+n%4*.12)+n*71)
  if(q<-.53)continue
  const x=sun+(noise(n+83)-noise(n*7))*(23+y*.44)+q*2
  if(x>=ix&&x<ix+69&&y<17)continue
  px(g,x,y+h,1+5*q*q,1,q>.55?p.gleam:p.light+'ac')
  if(alive&&q>.983&&n%3===0)pulse(g,x,y+h,2,'#fff9cb')
 }
 if(scenery)scenery.island(g,t,h)
 if(alive&&!night){
  const f=mod(t*17+72,760)
  if(f<516)draw(g,bird,floor(t*8)%8*40,0,40,32,round(488-f),round(15+sin(t)*3+7*sin(t*.35)),21,17)
 }
}
function ripple(g,x,y,r,t,color){
 const a=mod(t,1)
 g.save();g.globalAlpha*=1-a
 for(const d of [-1,1]){
  px(g,x+d*(r*a+3)-3,y,7,1,color)
  px(g,x+d*round(r*a*.5)-2,y+1,4,1,color)
 }
 g.restore()
}
function reflected(g,p,x,y,t){
 for(let i=0;i<11;i++){
  const j=sin(t*2.7+i*2),l=86-i*4,z=x+(99-l)/2+j*(1+i*.5)
  px(g,z,y+i,l,1,i<3?'#18233cb8':'#22315a72')
  px(g,z+i*3+3,y+i,13+j*8,1,i<6?'#d46242a2':p.light+'73')
  px(g,z+43,y+i,8+j*7,1,p.body+'86')
 }
 for(const d of [0,84])ripple(g,x+d+8,y,14,.76*t+d*.1,p.gleam)
}
function skiff(g,p,t,alive,trial,bend=0){
 const x=119,y=95+round(sin(t*1.75))
 reflected(g,p,x,y+24,t)
 draw(g,boat,x,y)
 actor(g,524+floor(t*8)%16,x+47,y+20)
 draw(g,rail,x,y)
 for(let i=0;i<62;i++)px(g,x+51+i,y+5-19*sin(i*.0255)+bend*(i/61)**2,1,2,i<17?'#a05a2a':'#31263e')
 if(trial)return
 const bx=x+112,by=y-13
 px(g,bx,by,1,131-by,'#fffee1d1')
 if(alive)ripple(g,bx,128,8,t*.74,p.gleam)
 px(g,bx-2,123,5,8,'#222946');px(g,bx-3,125,7,4,'#222946')
 px(g,bx-1,124,3,5,'#fff7c8');px(g,bx-2,125,5,2,'#fb613d')
 px(g,bx,122,1,3,'#ffe683');px(g,bx-1,125,1,1,'#fff')
}
// No per-frame movement of a fish's anchor from the sprite bounds.
const paths=[
 [0,41,147,.40,10],[0,61,152,.41,10],[0,25,154,.32,10],
 [1,310,160,.47,-9],[2,368,151,.51,-13],[2,411,159,.39,-13],
 [10,159,173,.40,9],[3,69,186,.56,17],[3,111,193,.43,17],
 [4,340,204,.59,-14],[7,205,217,.52,-14],[5,424,225,.46,-12],
 [9,108,238,.67,10],[8,295,246,.53,-10]
]
function shoal(g,t,full,life,away=0){
 const frame=floor(t*8)
 for(let n=0;n<(full?47:paths.length);n++){
  const extra=n>=paths.length
  const [row,x,y,size,speed]=extra?[n%10,n*171%480,146+n*149%101,.29+n%5*.04,n%2?10:-12]:paths[n]
  const right=speed>0,star=n===4||n===21||n===35
  const fx=mod(x+speed*t+45,570)-45,fy=y+sin(n*1.3+t*1.49)*1.7
  g.globalAlpha=(extra?.56:1)*(1-away)
  sprite(g,star?shiny:regular,row,frame+n*3,fx+away*away*(fx<240?-190:190),fy,size,right)
  if(star&&life&&!away){
   const phase=mod(t*.85+n*.14,1)
   if(phase<.5)pulse(g,fx-8+phase*23,fy-6-phase*6,round(2*sin(phase*2*PI)),'#fff4a5')
  }
 }
 g.globalAlpha=1
}
function reeds(g,x,y,len,color,t,dir){
 for(let j=0;j<len;j++){
  const r=j/len, bend=r*r*(dir*.31+sin(t*1.1+.4*x)*.15)
  px(g,x+len*bend,y-j,1+2*(1-r),1,color)
 }
}
function bed(g,p,t){
 const [ink,dark,mid,soft,hi]=p.leaves
 for(const [x,r] of [[4,43],[47,16],[75,9],[391,11],[423,17],[466,36]]){
  for(let i=0;i<12;i++)reeds(g,x+round(sin(7*i)*r*.96),269,(.35+.65*abs(cos(i*61)))*r+7,i%2?dark:mid,t,sin(i*58))
  for(let n=0;n<4;n++){
   const w=round(r*(.2+.1*n)),cx=round(x+sin(n*43)*r)
   for(let j=0;j<w;j++){
    const cut=round(.65*j**1.3/w**.3)
    px(g,cx-w+cut,269-j,2*w-2*cut,1,j<w*.63?ink:dark)
    if(j>=w*.63)px(g,cx-w+cut,269-j,round((w-j)*.5)+2,1,mid)
    if(j===w-1)px(g,cx-w+cut,269-j,w-cut,1,soft)
   }
  }
  for(let i=0;i<6;i++){
   const cx=x+round(sin(i*4)*r)
   reeds(g,cx,269,5+abs(sin(i*5))*r*.54,i%2?ink:dark,t,cos(i*63))
   if(i%2===0)px(g,cx,269-i,2,1,hi+'95')
  }
 }
}
function below(g,t,p,alive,full,trial,away){
 const top=131
 gradient(g,top,139,p.deep)
 if(alive){
  g.save()
  for(let n=0;n<13;n++){
   const x=mod(44*n+noise(71*n)*47+7*sin(n+t*.36),500),w=2+noise(n)*26
   const a=g.createLinearGradient(0,top,0,219+n%3*17)
   a.addColorStop(0,p.beam+(n%2?'36':'24'));a.addColorStop(1,p.beam+'00')
   g.fillStyle=a;g.beginPath();g.moveTo(x,top);g.lineTo(x+w,top)
   g.lineTo(x+w-24-x*.045,255);g.lineTo(x-35-x*.045,255);g.fill()
  }
  g.restore()
  for(let i=0;i<130;i++){
   const x=mod(i*79+t*2+sin(i+t),480),y=263-mod(i*41+2*t,130)
   const a=wave(i,t)
   if(a>-.22)px(g,x,y,i%9?1:2,1,a>.8?p.gleam+'a6':p.gleam+'4c')
  }
  for(let i=0;i<14;i++){
   const x=round(mod(i*97+sin(i+t*1.4)*3,480)),y=round(260-mod(i*71+t*(6+i%5),122))
   px(g,x-1,y,3,1,p.gleam+'9c');px(g,x-2,y+1,1,2,p.gleam+'85')
   px(g,x+2,y+1,1,2,p.gleam+'55');px(g,x-1,y+3,3,1,p.gleam+'40')
  }
 }
 for(let i=0;i<92;i++){
  const w=5+8*abs(sin(i+t*.9)),x=i*31%480+sin(i+t*1.4)*2
  px(g,x,130+i%4,w,1,i%2?p.gleam+'a7':p.surface+'b4')
 }
 if(alive)bed(g,p,t)
 shoal(g,t,full,alive,away)
 px(g,0,134,480,136,p===palettes.moonrise?'#19286142':p===palettes.sunset?'#94327e15':'#2583830a')
 if(trial)return
 const hx=231+round(sin(t*1.33)*2),hy=208+round(sin(t*2)*2)
 for(let i=0;i<hy-130;i++)px(g,231+(hx-231)*i/(hy-130),130+i,1,1,'#fffde492')
 px(g,hx-2,hy-3,5,5,'#252641');px(g,hx-1,hy-2,3,3,'#ffb23c')
 px(g,hx,hy+1,2,7,'#202846');px(g,hx,hy+2,1,6,'#fbffd8')
 px(g,hx-4,hy+7,5,2,'#202846');px(g,hx-4,hy+7,4,1,'#f7f4cf')
 px(g,hx-5,hy+4,2,4,'#202846');px(g,hx-5,hy+4,1,3,'#feffc0')
}
function lily(g,x,y,p,bloom){
 const day=p===palettes.morning, shadow=day?'#14595f':'#213259',leaf=day?'#8eba41':p===palettes.sunset?'#b68c46':'#2f796c'
 px(g,x-7,y+1,14,1,shadow)
 px(g,x-6,y-1,13,2,leaf);px(g,x-4,y-2,8,1,leaf)
 px(g,x-6,y-1,4,1,p.gleam+'a8');px(g,x+3,y,4,1,shadow)
 if(bloom){
  px(g,x-2,y-3,6,2,'#fa8580');px(g,x-3,y-4,2,2,'#ffc2a7')
  px(g,x+2,y-4,2,2,'#ffcaab');px(g,x-1,y-6,2,4,'#ffeace')
  px(g,x-1,y-3,3,2,'#ffbe48')
 }
}
function pads(g,t,p,dock){
 const groups=dock?[[420,246],[71,247]]:[[22,117],[450,113]]
 for(const [x,y] of groups){
  const dy=round(sin(t*1.63+x)*.64)
  ripple(g,x,y+1,15,t*.49+x/17,p.gleam)
  lily(g,x+13,y-5-dy,p,false);lily(g,x,y+dy,p,true)
  lily(g,x-9,y+5,p,false)
 }
}
function fireflies(g,t,dock){
 for(let n=0;n<(dock?21:10);n++){
  const x=(n%2?442:23)+29*sin(n*13+t*.43),y=(dock?159:99)+24*cos(n*57+t*.61)
  const f=sin(n*27+t*2)
  if(f<-.35)continue
  light(g,x,y,6,'#f8ff74',.36*(f+.35));px(g,x,y,1+Number(f>.83),1,'#fffe97')
 }
}
function dockLife(g,p,t,alive){
 if(p!==palettes.morning)for(const [x,y] of [[52,109],[316,128]]){
  light(g,x,y,29,'#ff9a27',.41+.05*sin(4*t));px(g,x-2,y-3,4,7,'#ffcd40');px(g,x-1,y-2,2,5,'#fffab3')
 }
 if(p!==palettes.morning){
  light(g,251,137,77,'#ff8632',.26)
  light(g,250,157,32,'#ffa750',.14)
  for(let i=0;i<41;i++){
   const y=i*43%64, a=sin(i+t*2)
   px(g,225+noise(i)*65+a*4,206+y,2+a*2,1,'#ffbd6279')
  }
 }
 if(!alive)return
 for(let n=0;n<9;n++){
  const a=mod(t*.38+n/9,1)
  g.globalAlpha=.58*(1-a)
  disc(g,226+20*a+sin(7*a)*3,34-35*a,2+round(a*4),'#fff4da')
 }
 g.globalAlpha=1
 for(let n=0;n<8;n++)ripple(g,n*69,235+n*7%35,12,t*.47+n*.22,p.gleam)
}
export function paint(g,t,s){
 g.save();g.imageSmoothingEnabled=false
 const p=palettes[s.light],dock=s.place==='dock'
 const world=s.life?t:0
 horizon(g,world,p,dock?117:84,s.life,dock,s.scenery)
 if(dock)paintDock(g,t,false,false)
 else skiff(g,p,t,s.life,s.landing,s.bend)
 if(p!==palettes.morning)px(g,0,0,480,dock?270:131,p.tint)
 if(dock)dockLife(g,p,world,s.life)
 else below(g,t,p,s.life,s.busy,s.landing,s.away)
 if(s.life)pads(g,t,p,dock)
 if(s.life&&p===palettes.moonrise)fireflies(g,t,dock)
 g.restore()
}

// Shared by the fleet preview and the sprite generator.
export {sky,bird,gradient,light,cloud,palettes,shoal,fireflies,mod,px,wave,pulse,noise,lily,ripple,reflected,rail}
