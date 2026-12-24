// All distances are in native 480 x 270 artwork pixels. Each cue is sampled from
// its event time. No emitters accumulate on retries, scrubbing, or large catches.
import {gaugeAnchor,hopPosition} from './tackle.js'
import {target} from './landing.mjs'

export const looks={
  snap:['A','Star snap','A mint flash right on the green band.'],
  splash:['B','Crown splash','A pair of curling waves at the waterline.'],
  coins:['C','Gold skip','Three little coins spin above the catch.'],
  comet:['D','Comet tail','A ribbon of starlight follows the fish home.']
}
const {round,sin,cos,PI,abs,min,max}=Math
const clamp=k=>min(1,max(0,k))
const sea='#116fa2',aqua='#31cedd',foam='#a1ffed',mint='#55fcb1',gold='#ffbc36',cream='#fffcd3'
const sides=[-1,1]
const spray=[[9,20,290],[18,32,380],[24,14,320],[33,23,450],[40,9,420],[19,9,320]]
const edge='#153258'
function pixel(g,x,y,w,h,c){
  g.fillStyle=c
  g.fillRect(round(x),round(y),w,h)
}
function star(g,x,y,r,c=gold){
  const n=round(r)
  if(n<1)return
  if(n>2){
    pixel(g,x-n,y-1,n*2+1,3,edge)
    pixel(g,x-1,y-n,3,n*2+1,edge)
    if(n>4)pixel(g,x-2,y-2,5,5,c)
  }
  pixel(g,x-n,y,n*2+1,1,c)
  pixel(g,x,y-n,1,n*2+1,c)
  if(n>=3)pixel(g,x-1,y-1,3,3,cream)
  else pixel(g,x,y,1,1,cream)
}
function snap(g,x,y,age,small){
  if(age<0||age>=380)return
  const q=clamp(age/235),k=1-(1-q)**3
  const rays=small?6:10
  for(let i=0;i<rays;i++){
    const a=(i+.2)*PI*2/rays,dist=(i%2?21:31)*(small?.68:1)
    const u=cos(a),v=sin(a)
    for(let j=0;j<round((1-q)*(small?6:12));j++){
      const r=5+dist*k-j
      pixel(g,x+u*r,y+v*r,2,2,j<4?mint:cream)
    }
    if(i%2===0){
      const s=clamp((age-i*8)/305)
      star(g,x+u*(6+dist*s),y+v*(6+dist*s),sin(PI*s)*(small?2:3),i%3?mint:gold)
    }
  }
  star(g,x,y,(small?6:11)*max(0,1-age/175),mint)
}
function drops(g,x,y,age,size){
  for(const side of sides){
    for(let i=0;i<spray.length;i++){
      const [dx,dy,life]=spray[i],t=(age-i*8)/life
      if(t<0||t>=1)continue
      const a=x+side*size*(4+dx*t), b=y-size*4*dy*t*(1-t)*(side<0?.83:1)
      const w=1+round(size*(1-t)*1.7)
      if(w>1)pixel(g,a-1,b-1,w+2,w+2,sea)
      pixel(g,a,b,w,w,aqua)
      pixel(g,a,b,1,1,cream)
    }
  }
}

// A fan rises rapidly, curls into two foam tips and breaks back into the lake.
function crest(g,x,y,age,size){
  if(age<0||age>=560)return
  const k=clamp(age/330),lift=Math.sin(Math.pow(k,.72)*PI)
  for(const side of sides){
    // Stack stepped cross sections from the dark, wide foot out to the curl.
    const height=round((side===1?21:17)*size*lift)
    for(let n=0;n<height;n++){
      const v=n/height,dx=4+17*k+v*(20-9*k)+3*v**6
      const cx=x+side*size*dx,w=max(1,round((9-8*v+2*v**8)*size*lift))
      pixel(g,cx-w-1,y-n,2*w+3,1,sea)
      pixel(g,cx-w,y-n,2*w+1,1,v>.71?foam:aqua)
      pixel(g,cx-w*side-1,y-n,2,1,v>.5?cream:foam)
      if(n===height-1&&height>3){
        pixel(g,cx-2,y-n-1,6,2,cream)
        pixel(g,cx+side*4,y-n,2,2,foam)
      }
    }
    if(height>6){
      const v=x+side*(5+12*k)*size
      pixel(g,v-4,y-2,8,3,foam)
      pixel(g,v-2,y-4,5,4,cream)
    }
    const sh=clamp((age-60)/400)
    star(g,x+side*(10+size*24*sh),y-3-size*(12+side*6)*sin(PI*sh),sin(sh*PI)*3,foam)
  }
  drops(g,x,y,age,size)
}
function ripple(g,x,y,age,scale){
  if(age<0||age>540)return
  const p=age/540,r=(6+38*p)*scale
  g.save()
  g.globalAlpha*=1-p*p
  for(let i=0;i<72;i++){
    if(i%18<4)continue
    const a=PI*i/36
    pixel(g,x+cos(a)*r,y+sin(a)*(2+r*.106),2,1,i%3?foam:cream)
  }
  g.restore()
}
function coin(g,x,y,w){
  pixel(g,x-w,y-3,w*2+1,7,'#6c381d')
  pixel(g,x-w+1,y-4,w*2-1,9,'#6c381d')
  pixel(g,x-w+1,y-3,w*2-1,7,gold)
  pixel(g,x-w+1,y-2,1,4,cream)
  if(w>1)pixel(g,x,y-1,1,4,'#cb6030')
  pixel(g,x,y-3,w,1,cream)
}
function goldSkip(g,x,y,age){
  if(age<0||age>650)return
  for(let i=0;i<3;i++){
    const a=(age-36*i)/475
    if(a<0||a>1)continue
    const cx=x+(i-1)*(7+16*a),cy=y-(i===1?48:32)*4*a*(1-a)-8*a
    if(a<.83)coin(g,cx,cy,1+round(2*abs(cos(a*10+i))))
    star(g,cx+4,cy-3,4*max(0,sin(PI*a*3)),gold)
  }
  for(let n=0;n<12;n++){
    const k=clamp((age-(n*29)%158)/440),a=n*PI/6
    star(g,x+cos(a)*(4+29*k),y-4+sin(a)*19*k-19*sin(k*PI),sin(k*PI)*(n%3?2:4),n%3?gold:cream)
  }
}

// One ribbon follows the leading fish, even on a full net.
function comet(g,age,slim){
  if(age<0||age>610)return
  const tail=slim?85:175
  for(let i=tail;i>=0;i-=2){
    const pos=age-i
    if(pos<0||pos>300)continue
    const {x,y}=hopPosition(pos)
    const k=1-i/tail,r=round((slim?1.65:3.15)*k)
    pixel(g,x-r,y-r,r*2+1,r*2+1,k<.33?gold:k<.68?mint:cream)
    if(!slim&&r>0)pixel(g,x+3,y+4,2,2,k<.55?mint:foam)
  }
  for(let j=0;j<(slim?6:15);j++){
    const delay=j*(slim?47:20),k=clamp((age-delay)/305)
    if(k<=0||k>=1)continue
    const {x,y}=hopPosition(delay)
    star(g,x+sin(j*7)*k*13,y+15*k+cos(j*4)*k*8,(slim?2:3.6)*sin(k*PI),j%3?mint:gold)
  }
}
function deck(g,ms,hit){
  if(ms<0||ms>270)return
  const k=ms/270
  for(const side of sides){
    const x=175+side*(3+11*k),y=111-10*sin(k*PI)
    star(g,x,y,(hit?3.5:1.5)*sin(k*PI),hit?gold:foam)
    pixel(g,x+side*3,y+5,1,1,cream)
  }
}
function bite(g,t,net){
  if(t<0||t>300)return
  const k=t/300
  for(let i=0;i<(net?8:5);i++){
    const x=224+cos(i*2.8)*((net?30:12)+7*k)
    const y=221+sin(i*2.8)*7-(8+i*2)*k
    const r=round((1-k)*2)
    if(r>0) {
      pixel(g,x-r,y,1,2,foam);pixel(g,x+r,y,1,2,aqua)
      pixel(g,x,y-1,r,1,cream);pixel(g,x,y+2,r,1,aqua)
    }
  }
  // A small tug beneath the line reads differently from a mint perfect flash.
  if(k<.5)for(let i=0;i<3;i++)for(let j=0;j<4;j++)
    pixel(g,229+(i-1)*(6+5*k+j),215-11*k-j-3*(i%2),1,2,cream)
}
export function feedback(g,state,id,reduced=false){
  if(id==='off')return
  const {gear,release,elapsed,age,hit,biteAge,details}=state
  const perfect=hit&&release!==null&&elapsed>=0
  if(perfect&&elapsed<400){
    const p=gaugeAnchor(gear,release)
    if(reduced)star(g,p.x+12,p.y,3,mint)
    else snap(g,p.x,p.y,elapsed,id!=='snap')
  }
  if(reduced)return
  const {x,y}=target
  if(details){
    bite(g,biteAge,gear==='net')
    deck(g,age-290,perfect)
    ripple(g,x,y+1,age,perfect?1:.62)
    if(age>=0&&age<320&&(!perfect||!['splash','mix'].includes(id)))
      drops(g,x,y,age,.36)
  }
  if(!perfect)return
  if(id==='splash'||id==='mix')crest(g,x,y,age,id==='mix'?.67:1)
  if(id==='coins')goldSkip(g,x,y,age)
  if(id==='comet'||id==='mix')comet(g,age,id==='mix')
}
