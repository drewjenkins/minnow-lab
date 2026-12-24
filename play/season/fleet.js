import {draw,image,actor} from './lake.js'
import {sky,bird,gradient,light,cloud,palettes,shoal,fireflies,mod,px,wave,pulse} from './living.js'
import frames from './shores/frames.mjs'

const {round,cos,sin,floor}=Math
const [sheet,water,grass]=['LakeMatch','LakeLayers','LakeGrass'].map(name=>image('season/shores/'+name+'.png'))
export const fleetReady=()=>Promise.all([sheet,water,grass].map(asset=>asset.decode()))
const widths=[[99,106,113,120,127],[119,130,141,152,163],[151,160,169,178,187]]
const phases=['morning','sunset','moonrise']

// The same reflection frames and split hull sprites as the Spark import.
// The preview uses the Lab shoal and camera so the selection can stay frozen.
export function paintFleet(g,t,{lake,landmark,art,time,hull,size,reflections}){
 const phase=phases.indexOf(time),moon=phase===2
 const p=palettes[time],sun=[377,347,365][phase]
 const layer=(name,i,x,y,width,height)=>{
   const f=frames[name], frame=i%f.count
   g.drawImage(sheet,f.x+frame%f.cols*f.w,f.y+floor(frame/f.cols)*f.h,f.w,f.h,
     round(x),round(y),width??f.w,height??f.h)
 }
 const shimmer=round(t*6)
 g.save()
 g.imageSmoothingEnabled=false
 gradient(g,0,84,p.sky)
 if(!phase)g.drawImage(sky,round(-3+sin(t*.08)),-34)
 else{
   if(moon)for(let n=0;n<56;n++){
     const v=wave(n,t*1.3)
     pulse(g,n*2371%480,3+n*281%51,v>.96&&n%5===0?1:0,v>.45?'#fffbc7':'#a7cbef99')
   }
   light(g,sun,moon?19:30,54,p.light,.52)
   if(moon)g.drawImage(water,48,252,27,27,sun-13,6,27,27)
   else g.drawImage(water,3,247,37,37,sun-18,12,37,37)
   for(const [x,y,k] of [[44,30,1],[190,24,1],[399,44,1],[305,54,.6]])cloud(g,x+8*sin(x+t*.055),y-1,k,moon)
 }
 layer(lake,0,-38-17*sin(.22*t),16)
 if(phase)gradient(g,35,49,['#00000000',p.skyline,p.skyline])
 g.drawImage(water,0,phase*80,480,48,0,84,480,48)
 g.globalAlpha=moon?.53:1
 layer('surface',shimmer,0,84)
 if(reflections)layer('glitter',shimmer,sun-64,84)
 g.globalAlpha=1
 const ix=round(236+17*cos(.24*t)),iy=34
 if(reflections)layer('mirror'+(landmark+(lake==='minnow'?0:20)),round(t*4),ix-8,iy+66)
 g.drawImage(art.islands,landmark%art.cols*224,floor(landmark/art.cols)*72,224,72,ix,iy,224,72)
 if(!moon){
   const f=mod(t*17+72,760)
   if(f<516)draw(g,bird,floor(t*8)%8*40,0,40,32,round(488-f),round(15+sin(t)*3+7*sin(t*.35)),21,17)
 }
 const cx=165,bot=119+round(sin(t*1.75)),seatX=cx+[-2,-2,15][hull],seatY=bot-[4,7,9][hull]
 const width=widths[hull][size],back=hull*10+size*2
 if(reflections)layer('boatReflection',round(t*7),cx-round(width*.645),bot-1,round(width*1.29),16)
 layer('boats',back,cx-96,bot-59)
 actor(g,524+floor(t*8)%16,seatX,seatY)
 layer('boats',back+1,cx-96,bot-59)
 const rx=seatX+4,ry=seatY-15,len=Math.max(62,round(cx+width/2+11-rx))
 for(let i=0;i<len;i++)px(g,rx+i,ry-19*sin(i*1.58/len),1,2,i<17?'#a05a2a':'#31263e')
 px(g,rx+len-1,ry-18,1,170,'#fff0baa1')
 if(phase)px(g,0,0,480,131,p.tint)
 layer('deep'+phase,0,0,131,480,140)
 g.globalAlpha=[1,.65,.43][phase]
 layer('shafts',round(t*3),0,131)
 g.globalAlpha=1
 for(let i=0;i<130;i++){
   const x=mod(i*79+t*2+sin(i+t),480),y=263-mod(i*41+2*t,130)
   const v=wave(i,t)
   if(v>-.22)px(g,x,y,i%9?1:2,1,v>.8?p.gleam+'a6':p.gleam+'4c')
 }
 for(let i=0;i<14;i++)layer('bubble',0,mod(i*97+sin(i+t*1.4)*3,480)-2,260-mod(i*71+t*(6+i%5),122))
 g.globalAlpha=phase?.68:1
 layer('cut',round(t*5),0,128)
 g.globalAlpha=1
 const j=floor(t*1.4)%8
 for(let side=0;side<2;side++)g.drawImage(grass,j%4*192+side*96,phase*128+floor(j/4)*64,96,64,side*384,206,96,64)
 shoal(g,t,false,true)
 px(g,0,134,480,136,moon?'#19286142':phase===1?'#94327e15':'#2583830a')
 for(let i=0;i<2;i++)layer('pads'+phase,shimmer+i*7,i?421:-7,i?101:105)
 if(moon)fireflies(g,t,false)
 const lineX=rx+len-1
 px(g,lineX,129,1,81,'#fffed4bd')
 px(g,lineX-1,206,3,3,'#d38d47')
 px(g,lineX,209,1,5,'#3f2533')
 px(g,lineX-2,213,2,1,'#3f2533')
 px(g,lineX-3,211,1,2,'#3f2533')
 g.restore()
}
