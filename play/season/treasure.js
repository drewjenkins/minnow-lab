// The reveal receives a read-only roll. No random draws or payouts live here.
export const crownSample={grade:2,gold:240,pearl:1,item:{tier:3,slot:0},tonic:1}
const ink='#302442',gold='#ffa833',sun='#ffe26a',shine='#fff6bf'
const trim=[
 ['#91442b','#c77a3a','#ffc15a'],
 ['#627290','#b0d4e0','#ecffff'],
 ['#c66a29',gold,sun]
]
const clamp=t=>Math.min(1,Math.max(0,t))
const ease=t=>1-(1-t)**3
const coins=[
 '...ooooo...', '.ooyyyyyoo.', 'oyywyyyyyao','oywyaayyyao',
 'oyyywayyyao','oyyywayyyao','oyyywayyyao','oyyyaayyaao',
 'oayyyyyaaao','.oaaaaaaao.','..ooooooo..'
]
const pearl=['...oooo...','..ohhhho..','.ohwhhhho.','ohwwhhhhbo','ohwhcchhbo','ohhccccbbo','ohcccccbbo','.obbbbbbo.','..obbbbo..','...oooo...']
const tea=['..oooooo..','..oyaano..','..oooooo..','...ohho...','..ohhcho..','.ohwwhcbo.','ohffffffbo','owfggggfbo','owgfyygfbo','owgfyygfbo','ohbggggbao','obbffffbao','.oaaaaaao.','..oooooo..']
const colors={o:ink,w:'#fff',y:sun,a:'#de7d36',h:'#fffcdd',c:'#a5feee',b:'#6bc1e2',f:'#70d570',g:'#22826c',n:'#905239'}
const hues=['#edffef','#8bed80','#65cfff','#d995ff','#ff994e',sun]
export function openChest(el,r,sheet,bounds,play=true){
 const ctx=el.getContext('2d')
 ctx.imageSmoothingEnabled=false
 const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 const glint=(x,y,n,col)=>{
  box(x-n,y,n*2+1,1,col);box(x,y-n,1,n*2+1,col)
  if(n>=3){box(x-1,y-1,3,3,col);box(x,y,1,1,'#fff')}
 }
 const stamp=(rows,x,y,s=2)=>rows.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(k!=='.')box(x+(i-row.length/2)*s,y+(j-rows.length/2)*s,s,s,colors[k])
 }))
 const drops=['gold',r.item&&'gear',r.pearl&&'pearl',r.tonic&&'tea'].filter(Boolean)
 const [dark,mid,light]=trim[r.grade]||trim[0]
 function backdrop(t){
  const water=['#388fa2','#2b8399','#237592','#1d6681','#185776','#124968','#143a59','#152e50']
  water.forEach((color,i)=>box(0,i*16,240,16,color))
  for(let y=0;y<90;y+=3){
   const x=70-y*.75
   box(x,y,22+y*.21,3,'#94f2db16');box(x+26+y*.21,y,5,3,'#9affdc16');box(x+121,y,13+y*.2,3,'#94f2db0d')
  }
  for(let i=0;i<30;i++){
   const x=(i*83+Math.round(t*3))%260-16
   box(x,i*13%10,4+i%14,1,'#88f4dd59')
   const y=(120+i*43-t*14)%112
   box(i*43%239,y,1,1,'#affdfca8')
   if(i%4===0){box(i*43%239+1,y-1,2,1,'#affdfc90');box(i*43%239+3,y,1,2,'#affdfc70');box(i*43%239+1,y+2,2,1,'#affdfc70')}
  }
  for(let i=0;i<40;i++){
   const y=100+Math.floor(9*Math.sin(i*.4)+i%4)
   box(i*6,y,6,36,'#112e4a');box(i*6,110+Math.round(3*Math.sin(i*.8)),6,32,'#245269')
   box(i*6,110+Math.round(3*Math.sin(i*.8)),6,1,'#367680')
   box(i*6,117+i*7%11,2+i%4,2,'#316a77')
  }
  for(const side of [0,1]){
   ctx.save();ctx.translate(side*240,0);ctx.scale(side?-1:1,1)
   for(let i=0;i<6;i++){
    const x=i*8+1,h=21-i*2+(i*3+side)%5
    for(let j=0;j<h;j++){
     const u=x+3*Math.sin(i+j*.38+t*1.5)
     box(u,118-j*2,4,3,'#153649')
     if(j%5===0)box(u-3,116-j*2,6,3,'#358e81')
     box(u+1,118-j*2,2,2,j>h/2?'#3ea990':'#24677a')
    }
    box(i*9,115+i%3,12,14,'#12304a');box(i*9+3,114+i%3,6,2,'#216574')
   }
   ctx.restore()
  }
  box(79,114,82,3,'#132e47');box(88,117,65,2,'#132e47')
 }
 function chest(t){
  const k=ease(clamp((t-.16)/.18))
  const q=t<.16?Math.round(Math.sin(t*108)*1.6):0
  const hop=Math.round(4*Math.sin(Math.PI*clamp((t-.15)/.32)))
  ctx.save();ctx.translate(120+q,114-hop)
  const y=-35-Math.round(13*k)
  box(-28,y+1,56,15,ink);box(-30,y+4,60,16,ink)
  box(-27,y+5,54,13,'#a04929');box(-25,y+3,50,4,'#e88539')
  box(-24,y+3,48,1,'#ffca65');box(-27,y+9,54,2,'#79312b')
  for(const x of [-23,16]){
   box(x-1,y+2,9,17,ink);box(x,y+2,7,16,dark);box(x+1,y+2,5,14,mid)
   box(x+1,y+2,5,4,light);box(x+2,y+3,3,1,shine);box(x+2,y+8,2,2,dark)
  }
  if(k>0){
   box(-28,y+6,56,-18-y,ink);box(-26,y+7,52,-20-y,dark)
   box(-24,y+9,48,-27-y,'#59203a')
   for(let i=-22;i<23;i+=4){
    const y=-21-Math.round((10-Math.abs(i)*.33+i*i%3)*k)
    box(i,y,4,-19-y,mid);box(i,y,4,2,i%3?sun:shine)
   }
   box(-25,-23,50,4,sun);box(-8,-27,7,4,light);box(-7,-27,4,1,shine)
  }
  box(-30,-20,60,21,ink);box(-28,-17,56,15,'#7d332b');box(-28,-14,56,4,'#d5612c')
  box(-28,-9,56,4,'#a7492c');box(-28,-5,56,1,'#f0873a')
  box(-31,-21,62,6,ink);box(-29,-20,58,4,dark);box(-29,-19,58,2,light)
  if(k<.3)box(-25,y+15,50,2,mid)
  for(const x of [-23,16]){
   box(x-1,-16,9,14,ink);box(x,-16,7,14,dark);box(x+1,-16,5,12,mid)
   box(x+1,-16,2,12,light);box(x+3,-8,2,2,dark)
  }
  box(-7,-20,14,13,ink);box(-5,-19,10,11,mid);box(-5,-19,10,8,light)
  box(-2,-17,4,4,ink);box(-1,-14,2,3,ink)
  if(r.grade===2){box(-1,-17,2,2,'#ff6671');box(-1,-16,1,1,'#fff')}
  ctx.restore()
 }
 function reward(kind,x,y,scale){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale)
  if(kind==='gear'){
   const {tier,slot}=r.item
   const [u,v,w,h]=bounds[tier][slot+1]
   const size=Math.min(2,30/Math.max(w,h))
   if(sheet.naturalWidth)ctx.drawImage(sheet,40*(slot+1)+u,56*tier+v,w,h,-Math.round(size*w/2),-Math.round(size*h/2),Math.round(w*size),Math.round(h*size))
  }else if(kind==='gold'){
   stamp(coins,-5,1);stamp(coins,6,4);stamp(coins,0,-5)
  }else stamp(kind==='pearl'?pearl:tea,0,0)
  ctx.restore()
 }
 function frame(t){
  backdrop(t)
  const burst=clamp((t-.2)/.6)
  if(burst>0){
   ctx.save()
   ctx.globalAlpha=.46-.38*burst
   for(let i=0;i<13;i++){
    const a=-1.42+i*.233+burst*.1,len=(52+i*31%60)*ease(burst)
    ctx.save();ctx.translate(120,88);ctx.rotate(a);ctx.fillStyle=i%2?'#fff6b2':'#77f1da'
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-5,-len);ctx.lineTo(6,-len);ctx.fill();ctx.restore()
   }
   ctx.restore()
  }
  chest(t)
  if(burst>0){
   if(burst<.25)box(0,0,240,128,'rgba(255,245,161,'+(.32-burst)+')')
   for(let i=0;i<16;i++){
    const p=clamp((t-.2-(i%3)*.05)/.69)
    if(!p||p===1)continue
    const x=120+(i%2?1:-1)*(32+i*29%73)*p,y=87-(40+i*31%47)*4*p*(1-p)+29*p
    if(i%3===0)glint(x,y,2,shine)
    else{const w=1+Math.abs(Math.sin(p*12+i))*5;box(x-w/2-1,y-1,w+2,9,ink);box(x-w/2,y,w,7,gold);box(x-w/2,y,w,5,sun);box(x-w/2,y+1,1,3,shine)}
   }
   drops.forEach((kind,i)=>{
    const p=clamp((t-.23-i*.075)/.52)
    if(!p)return
    const spacing=48,dx=(i-(drops.length-1)/2)*spacing
    const y=87-(60-Math.abs(dx)*.16)*p-29*4*p*(1-p)+Math.sin(t*4+i)*1.4
    const x=120+dx*(1-(1-p)**2)
    const hue=kind==='gear'?hues[r.item.tier]:kind==='gold'?sun:'#acfffa'
    if(p>.6){
     ctx.save();ctx.globalAlpha=.22
     box(x-16,y-14,32,28,hue);box(x-14,y-16,28,2,hue);box(x-14,y+14,28,2,hue)
     ctx.restore()
     glint(x+15,y-12,2+Math.round(Math.sin(t*7+i)),hue)
     glint(x-16,y+11,1,shine)
    }
    reward(kind,x,y,.28+.72*ease(p)+.13*Math.sin(Math.PI*p))
   })
   glint(102,82,2+Math.round(Math.sin(t*5)),shine)
  }
 }
 const start=performance.now()
 const fixed=!play||matchMedia('(prefers-reduced-motion: reduce)').matches
 let last=-100
 function tick(now){
  if(!el.isConnected)return
  const t=(now-start)/1000
  if(now-last>=40||t>=2.8){frame(fixed?2.8:Math.min(t,2.8));last=now}
  if(!fixed&&t<2.8)requestAnimationFrame(tick)
 }
 tick(start)
 if(r.item&&!sheet.complete)sheet.addEventListener('load',()=>{if(el.isConnected)frame(fixed?2.8:Math.min(2.8,(performance.now()-start)/1000))},{once:true})
}
