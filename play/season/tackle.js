import {sprite} from './study.mjs'
import {target,contact,tossMs} from './landing.mjs'
import {band} from './landing-skills.mjs'

// One set of positions for the practice scene, comparison stage and VFX anchors.
export const gaugeAnchor=(gear,progress)=>({
  x:gear==='net'?277:260, y:115+Math.round(80*(1-progress))
})
export function hopPosition(ms,i=0){
  const a=Math.max(0,Math.min(1,ms/tossMs*(1.2-i*.04)))
  return {x:target.x-(54+i*3)*a,y:target.y-(46-i*3)*Math.sin(Math.PI*a)-17*a,a}
}

export function makeTackle(g,sheet,options,reduced){
  const {sin,cos,PI,round,floor,min,max}=Math
  const mix=(a,b,k)=>a+(b-a)*k
  const ink='#14223b',lime='#79ffae',warm='#ffe580',white='#fffbdc'
  const netFish=[5,2,1,6,3,7]
  const clamp=n=>min(1,max(0,n))
  g.imageSmoothingEnabled=false
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))}
  function line(x,y,X,Y,c,w=1) {
    const n=max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))))
    for(let i=0;i<=n;i++)rect(mix(x,X,i/n),mix(y,Y,i/n),w,w,c)
  }
  function oval(x,y,rx,ry,c,w=1){
    const steps=max(24,Math.ceil(rx*7))
    for(let i=0;i<steps;i++){
      const a=i*2*PI/steps
      rect(x+rx*cos(a)-w/2,y+ry*sin(a)-w/2,w,w,c)
    }
  }
  function sparkle(x,y,size,c){
    rect(x-size,y,size*2+1,1,c);rect(x,y-size,1,size*2+1,c)
    if(size>3)rect(x-1,y-1,3,3,c)
  }
  function drawNet(x,y,t,k,catching) {
    const w=round(33-k*15),h=round(12-k*5),base=y+9
    line(x-9,y-20,x-w,y,ink);line(x+9,y-20,x+w,y,ink)
    line(x,y-27,x-9,y-20,ink);line(x,y-27,x+9,y-20,ink)
    line(x-w,y,x-7,base+5,ink);line(x+w,y,x+7,base+5,ink)
    oval(x,y,w,h,'#302132',3);oval(x,y,w,h,'#ffbf68',1)
    for(let i=0;i<6;i++){
      const dx=((i%3)-1)*(w*.52)+sin(t*3+i),dy=(i<3?-3:4)+sin(t*3+i*2)*1.5
      // Each fish crosses the mouth of the descending net in turn.
      const approach=clamp((catching-.18-.105*i)/.25)
      if(!approach)continue
      const side=i%2?-1:1
      const offset=1-approach
      g.save()
      g.globalAlpha=min(1,approach*3)
      sprite(g,sheet,netFish[i],floor(t*8)+i,x+dx+side*offset*46,y+dy+offset*15,.23+(i%2)*.04,i%2===1)
      g.restore()
    }
    for(let i=-4;i<=4;i++){
      const u=i/4,top=y+h*Math.sqrt(1-u*u)
      line(x+w*u,top,x+u*6,base+6,'#403343d0')
      if(i<4)line(x+w*u,top,x+(u+.25)*6,base+6,'#fdb260bc')
    }
    for(let i=0;i<40;i++){
      const a=PI*i/39
      rect(x+w*cos(a),y+h*sin(a),2,2,i%3===0?white:'#d47934')
    }
    rect(x-6,base+5,13,2,ink)
  }
  function gear(t,p,age,cast) {
    const net=options.gear==='net', landed=age>=0
    if(landed&&cast===0){
      if(age<tossMs){
        for(let i=0;i<(net?netFish.length:1);i++){
          const {x,y,a}=hopPosition(age,i)
          if(a<.99)sprite(g,sheet,net?netFish[i]:3,floor(11*t),x,y,net?.29:.48)
        }
      }
      return
    }
    const fall=landed?cast:1-p
    const x=target.x+round(sin(t*2)*2*fall),y=target.y+target.travel*fall
    const knot=net?y-27:y-6
    line(target.x,82+round(sin(t*1.75)),x,knot,ink,2)
    line(target.x,82+round(sin(t*1.75)),x,knot,'#fffdea')
    if(net)drawNet(x,y,t,landed?max(0,1-cast*3):min(1,p*3.4),landed?cast:1)
    else{
      rect(x-2,y-8,5,6,ink);rect(x-1,y-7,3,3,'#ff9149')
      line(x,y-3,x,y+6,ink,2);rect(x-6,y+5,7,2,ink);rect(x-6,y+2,2,4,ink)
      // A fresh fish swims to the empty hook, then stays attached for the next pull.
      const bite=landed?clamp((cast-.38)/.62):1
      if(bite>0){
        g.save()
        g.globalAlpha=min(1,bite*4)
        sprite(g,sheet,3,floor(t*10),x-11-63*(1-bite),y+sin(t*6)*1.2+14*(1-bite),.48,true)
        g.restore()
      }
    }
  }
  function gauge(now,haul,age){
    const ready=haul.phase==='ready'
    const snapped=haul.release!==null
    if(!ready&&haul.phase!=='reel'&&!(snapped&&age<220))return
    const {x,y:top}=gaugeAnchor(options.gear,1),span=80
    const {low,high}=haul.sweep??band(options)
    const cursor=ready?0:haul.release??haul.sweep.position(now-haul.since)
    const perfect=snapped?haul.hit:haul.green(now)
    const above=snapped ? !haul.hit : haul.speedOnly(now)
    const y=p=>gaugeAnchor(options.gear,p).y
    const first=y(high),last=y(low)
    const aim=perfect?lime:warm
    g.save()
    if(snapped&&age>=0)g.globalAlpha=clamp((220-age)/140)
    // The same band limits control the paint, input and upgrade previews.
    rect(x-6,top-1,13,span+3,ink);rect(x-4,top-3,9,span+7,ink)
    rect(x-4,top,9,span+1,'#1e3f55')
    for(let a=5;a<span;a+=11)rect(x-2,top+a,5,1,'#6792ad')
    rect(x-5,first-1,11,last-first+3,ink)
    rect(x-4,first,9,last-first+1,perfect?'#a5ffc5':'#51f6a0')
    for(const d of [-1,1]){
      rect(x-1+d*6,first,3,last-first+1,'#13705e')
      for(const edge of [first,last])rect(x-1+d*6,edge,3,1,lime)
    }
    // A pixel rounding tie at a boundary must show the side we actually score.
    const cy=perfect?y(cursor):above?min(first-1,y(cursor)):max(last+1,y(cursor))
    rect(x-8,cy-1,17,3,ink);rect(x-7,cy,15,1,perfect?white:aim)
    for(let i=0;i<6;i++)rect(x-14+i,cy-5+i,1,11-i*2,ink)
    for(let i=0;i<4;i++)rect(x-13+i,cy-3+i,1,7-i*2,aim)
    if(perfect)sparkle(x+11,cy,2,white)
    g.restore()
  }
  function snapLines(haul,p){
    if(reduced.matches||haul.release===null||haul.phase!=='coast')return
    const x=target.x,y=target.y+target.travel*(1-p)
    const rise=round(target.travel*(p-haul.origin))
    const distance=options.gear==='net'?22:12
    for(const side of [-1,1]){
      const left=x+side*distance
      rect(left,y+3,1,min(17,rise),haul.hit?lime:white)
      rect(left+side*3,y+6,1,min(9,rise),white)
    }
  }
  function ring(p,armed,active) {
    const {x,y,radius:r}=target
    // Only the mint circle is a target. Small side arcs leave its approach clear.
    g.save()
    g.globalAlpha=armed ? 1 : active ? .96 : .78
    oval(x,y,r,r,'#11243aba',3)
    oval(x,y,r,r,armed?'#b5ffd9':lime,armed?2:1)
    if(armed){
      for(const side of [-1,1])sparkle(x+side*(r+3),y,2,white)
    }else if(active&&!reduced.matches){
      const gap=1-clamp(p/contact(options.gear))
      const radius=r+2+round(gap*7)
      for(const side of [-1,1])for(let j=-7;j<=7;j++){
        const px=x+side*round(Math.sqrt(radius**2-j*j))
        rect(px,y+j+1,1,1,'#18364b99')
        rect(px,y+j,1,1,warm)
      }
    }
    g.restore()
  }
  function burst(elapsed,win){
    if(elapsed<0||elapsed>700||reduced.matches)return
    const k=elapsed/700
    g.save();g.globalAlpha=1-k
    oval(target.x,target.y,7+k*21,2+k*4,win?lime:white,1)
    for(let i=0;i<(win?9:5);i++){
      const x=231+((i%2)?1:-1)*(6+k*(13+(i*137)%46))
      const y=130-(24+i*31%48)*k+74*k*k
      if(win&&i%3===0)sparkle(x,y,round(4*(1-k)),i%2?warm:lime)
      else rect(x,y,2,3,i%3?'#a5ffed':'#fff4a6')
    }
    g.restore()
  }
  return {gear,gauge,ring,snapLines,burst}
}
