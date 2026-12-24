// Drawing, input and sound for the Better catches study. The rules live in catches.mjs.
import {$,image} from './lake.js'
import {sceneReady,paint} from './living.js'
import {shoreline} from './shoreline.js'
import {makeTackle,hopPosition} from './tackle.js'
import {feedback} from './landing-effects.mjs'
import {sprite} from './study.mjs'
import {Outing,advance,bot,settings,tag,ideas,fights,fields,tuning} from './catches.mjs'

const o=settings(location.hash)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('lake'),canvas=stage.querySelector('canvas'),out=canvas.getContext('2d',{alpha:false})
const sheet=image('/minnow-lab/play/season/MinnowFish.png'),shiny=image('/minnow-lab/play/season/MinnowShiny.png'),coin=image('/minnow-lab/art/icons-coin.png')
const shore={hills:image('season/shores/MinnowHills.png'),islands:image('season/shores/MinnowIslands.png'),cols:5}
const scenery=shoreline(()=>shore,()=>4)
const {sin,round,floor,min,max,PI,abs}=Math
const clamp=n=>min(1,max(0,n)),mix=(a,b,k)=>a+(b-a)*k,mod=(n,m)=>((n%m)+m)%m
const ink='#14223b',mint='#79ffae',warm='#ffe580',cream='#fffbdc',red='#ff7a5c'
const GIANT=9,SIZE=4/3,REACH=44*SIZE,X=231

// The scene is laid out on a 480 x 270 grid but drawn straight at full resolution. Drawing it small and
// enlarging it threw away two of every three fish pixels. One art pixel is a third of a grid unit.
const g=out
g.fine=3
let dense=0
function resize(){
  const d=max(1,Math.ceil(canvas.clientWidth*devicePixelRatio/1440))
  if(d!==dense){dense=d;canvas.width=1440*d;canvas.height=810*d}
}
const gearOptions={gear:'rod'}
const tackle=makeTackle(g,sheet,gearOptions,reduced)
const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}

// A silhouette of the giant for the lure, cut from the same sprite.
const shade=document.createElement('canvas')
function silhouette(){
  shade.width=768;shade.height=40
  shade.complete=true;shade.naturalWidth=768   // so sprite() takes it like a loaded sheet
  const s=shade.getContext('2d')
  s.drawImage(sheet,0,GIANT*40,768,40,0,0,768,40)
  s.globalCompositeOperation='source-in';s.fillStyle='#0b2a4d';s.fillRect(0,0,768,40)
}
// Seeded crowd for the packed lake. Small fish high up, long ones near the bed.
const bands=[[0,1,2,10,12,15,20],[3,11,16,23,13],[4,14,22,24,26],[5,6,17,18,21],[7,8,25,27,28]]
let seed=5171
const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const crowd=Array.from({length:tuning.lakes.packed.crowd},()=>{
  const deep=rand(),rows=bands[floor(deep*bands.length)]
  return {x:rand()*560,y:143+deep*118,row:rows[floor(rand()*rows.length)],size:.27+rand()*.14,
    v:(rand()<.5?-1:1)*(9+rand()*17),phase:rand()*8,star:rand()<.12}
}).sort((a,b)=>a.size-b.size)

let now=0,prev,trip,angler,paused=reduced.matches,slow=false,holding=null,loaded=false,sound=true
let clear=0,heard={},taught=0
// The demo misses one lift on purpose so the reset is visible.
const plan=()=>({lifts:o.idea==='lure'?[4,24]:o.idea==='school'?[5,25]:[6,26],pulls:[3]})
function restart(){
  now=0;clear=0;lure=0;holding=null;taught=0;heard={}
  trip=new Outing(o,0);angler=o.mode==='watch'?bot(plan()):null
  gearOptions.gear=trip.lake.gear
}

// ---- Drawing -------------------------------------------------------------
function drawCrowd(t,gone,shadow){
  if(gone>=1)return
  g.globalAlpha=1-gone
  for(const f of crowd){
    // When the giant arrives everything else hurries off to the nearest side.
    let x=mod(f.x+f.v*t,560)-40,y=f.y+sin(t*1.7+f.phase)*2
    x+=gone*gone*(x<240?-190:190)
    if(shadow){
      // Ordinary fish give the lurking giant room, so it reads even in a packed lake.
      const dx=(x-shadow.x)/shadow.w,dy=(y-shadow.y)/shadow.h,d=Math.hypot(dx,dy)
      if(d<1){const k=(1-d)/(d||1);x+=dx*k*shadow.w;y=min(262,max(141,y+dy*k*shadow.h))}
    }
    sprite(g,f.star?shiny:sheet,f.row,floor(t*8+f.phase),x,y,f.size,f.v>0)
  }
  g.globalAlpha=1
}
function scar(x,y,k){
  if(!trip.escaped)return
  for(let i=0;i<4;i++){px(x+(16+i*3)*k,y-7+i*3,2,3,'#ffe1c9');px(x+(17+i*3)*k,y-6+i*3,1,2,'#d9776a')}
}
function giant(t,x,y,size=SIZE,frame=floor(t*7),shown=1){
  sprite(g,sheet,GIANT,frame,x,y,size,true)
  if(shown<1){
    // Shade everything ahead of the fill line. 44 is half the drawn body in art pixels.
    const edge=x+(shown*88-44)*size
    g.save();g.beginPath();g.rect(edge,y-30*size,60*size+x-edge,60*size);g.clip()
    g.globalAlpha*=.8;sprite(g,shade,0,frame,x,y,size,true);g.restore()
  }
  scar(x,y,size/1.5)
}
// One picture carries the whole meter: how close, how big and how dark the shadow is.
let lure=0
function lurking(t){
  lure=mix(lure,trip.near/trip.lake.need,.06)
  if(lure<.02)return null
  const size=.8+(SIZE-.8)*lure
  return {x:mix(410,150,lure)+sin(t*.7)*9,y:mix(240,224,lure)+sin(t*1.1)*3,w:62*size,h:30*size,size}
}
function lurk(t,{x,y,size}){
  const w=96*size,h=40*size,turned=lure>.72,side=turned?1:-1
  g.save();g.globalAlpha=.42+.45*lure
  g.translate(round(x),round(y));if(turned)g.scale(-1,1)
  g.drawImage(shade,floor(t*5)%8*96,0,96,40,round(-w/2),round(-h/2),round(w),round(h))
  g.restore()
  px(x+side*w*.34,y-2,2,2,lure>=.9?warm:'#c9fff0')
}
function lineTo(x,y,color,shake=0){
  const top=82+bend+round(sin(now/1000*1.75))
  const n=max(1,abs(y-top))
  for(let i=0;i<=n;i++){
    const k=i/n,q=sin(k*PI)*shake*sin(now*.09+k*9)
    px(X+(x-X)*k+q,top+i,2,1,ink);px(X+(x-X)*k+q,top+i,1,1,color)
  }
}
const depthY=h=>mix(236,152,h),swimY=h=>mix(246,152,h)
let bend=0
function fightScene(t){
  const f=trip.fight,since=now-f.at,hx=X+1
  const arrive=clamp(since/900),y0=f.kind==='track'?swimY(f.h):depthY(f.h)
  if(f.won){
    const age=now-f.end
    if(age<520){const p=hopPosition(age*.7);giant(t,p.x-REACH*(1-p.a),p.y-6,mix(SIZE,1,p.a),floor(t*14))}
    else giant(t,170,112-6*abs(sin(min(1,(age-520)/520)*PI*2))*(1-clamp((age-520)/600)),1,age<1100?floor(t*12):0)
    lineTo(X,129,cream)
    return
  }
  if(f.done){
    // The line parts and it leaves the way it came.
    const age=(now-f.end)/1000,x=hx-REACH+age*age*260+age*60
    g.globalAlpha=clamp(1.5-age);giant(t,x,y0+age*46,SIZE,floor(t*16),f.kind==='track'?0:1);g.globalAlpha=1
    const tip=82+bend
    for(let i=0;i<34;i++)px(X+sin(i*.35+now*.02)*i*.28*clamp(1.4-age),tip+i,1,1,cream)
    return
  }
  const running=f.running,pullX=running?-9*sin(now*.031):0
  const x=mix(-90,hx-REACH,1-(1-arrive)**3)+pullX,y=y0+sin(t*3)*(running?3:1)
  const speed=running?18:f.warning?13:7
  if(f.kind==='track'){
    // The lamp is the catch zone and the giant is the meter: its colors fill in from the tail.
    const ly=mix(100,swimY(f.ring),1-(1-arrive)**3),half=tuning.track.reach*94,lit=f.on&&now>=f.open
    glow(ly,half,lit,t)
    giant(t,x,y0,SIZE,floor(t*(f.dash?17:speed)),f.progress)
    lamp(ly,half,lit,t)
  }else{
    const strain=f.kind==='tug'?f.tension:f.haul.held?.45:.1
    lineTo(x+REACH+1,y-3,strain>.72?red:strain>.42?warm:cream,strain>.42?strain*2.4:0)
    giant(t,x,y,SIZE,floor(t*speed))
  }
  if(running)for(let i=0;i<9;i++){
    const k=mod(now/420+i*.37,1)
    px(x-74-k*34,y-13+i*3.3,3*(1-k)+1,1,i%2?'#c9fff0':cream)
  }
  if(f.warning||running&&now-(f.turn-1400)<0)for(let i=0;i<3;i++)px(x+52+i*6,y-29-i%2*3,2,6,warm)
  meters(f)
}
function bar(x,top,h,k,color,mark){
  px(x-6,top-3,13,h+6,ink);px(x-4,top-1,9,h+2,'#1e3f55')
  const n=round(h*clamp(k));px(x-3,top+h-n,7,n,color)
  px(x-3,top+h-n,2,n,'#ffffff44')
  if(mark!==undefined)px(x-6,top+h-round(h*mark),13,1,red)
}
const WIDE=[-118,34]
function glow(y,half,on,t){
  // Stepped ends keep the pool of light on the pixel grid.
  for(const [inset,alpha] of [[0,'26'],[5,'22'],[11,'24']])for(let i=-round(half)+inset;i<=round(half)-inset;i++){
    const cut=round(14*(1-Math.sqrt(1-(i/(half+1))**2)))+inset*2
    px(X+WIDE[0]+cut,y+i,WIDE[1]-WIDE[0]-cut*2,1,(on?mint:warm)+alpha)
  }
  if(on)for(let i=0;i<7;i++){const k=mod(t*.6+i*.29,1);px(X+WIDE[0]+22+i*18,y+half-4-k*(half*2-8),2,2,'#d6ffea99')}
}
function lamp(y,half,on,t){
  const c=on?mint:warm
  for(const d of [-1,1])for(let i=0;i<17;i++){
    const x=X+WIDE[0]+12+i*8,w=i%2?3:5
    px(x-1,y+d*half-1+round(sin(t*3+i)*.6),w+2,4,ink);px(x,y+d*half+round(sin(t*3+i)*.6),w,2,c)
  }
  lineTo(X+12,y-9,cream)
  px(X+9,y-9,8,3,ink);px(X+7,y-6,12,14,ink);px(X+9,y-5,8,11,'#b8692f')
  px(X+10,y-4,6,9,c);px(X+12,y-2,2,5,cream);px(X+9,y+7,8,3,ink)
}
function meters(f){
  if(now<f.open)return
  if(f.kind==='tug')bar(272,140,84,f.tension,f.tension>.72?red:f.tension>.42?warm:mint,.72)
  if(f.kind==='beat'){
    gearOptions.gear='net'   // the gauge sits further right, clear of the giant
    if(f.haul.phase==='ready'||f.haul.phase==='reel'||f.haul.release!==null&&now-f.last?.at<240)
      tackle.gauge(now,f.haul,f.haul.credit?now-f.haul.credit.at:-1)
    gearOptions.gear=trip.lake.gear
    for(let i=0;i<tuning.beat.notches;i++){
      const y=196-i*13
      px(294,y,9,9,ink);px(296,y+2,5,5,i<f.notch?mint:'#2d5670')
    }
    for(let i=0;i<tuning.beat.strands;i++){
      px(309,140+i*9,17,5,ink);px(311,142+i*9,13,1,i<f.strands?cream:'#2d5670')
      if(i>=f.strands)px(316,140+i*9,3,5,ink)
    }
  }
}
function doubles(t){
  // The second half of a double catch follows the first into the boat.
  const l=trip.last,age=l?now-l.at-120:-1
  if(!l?.doubled||age<0||age>=360)return
  const n=trip.lake.load===1?1:6
  for(let i=0;i<n;i++){
    const p=hopPosition(age-i*18,i)
    if(p.a>0&&p.a<.99)sprite(g,shiny,n===1?3:[5,2,1,6,3,7][i],floor(t*11),p.x+i*2,p.y-5,n===1?.48:.31)
  }
}
function pips(){
  if(o.idea!=='school'||trip.fight)return
  const every=tuning.school.every,l=trip.last,flash=l?.doubled&&now-l.at<650
  const lit=flash?every:trip.step,x=trip.lake.gear==='net'?292:275
  for(let i=0;i<every;i++){
    const y=186-i*19,on=i<lit
    px(x-2,y-8,34,16,on?(flash&&floor(now/80)%2?cream:mint):ink);px(x-1,y-7,32,14,on?'#1d5f63':'#1b3c55')
    g.globalAlpha=on?1:.28
    sprite(g,sheet,3,on?floor(now/110):0,x+15,y,.42,true)
    g.globalAlpha=1
  }
}
const font=n=>'700 '+n+'px Minnow,monospace'
const number=n=>n.toLocaleString('en-US')
function label(text,x,y,size,color,align='center',money=false){
  out.font=font(size);out.textAlign='left';out.lineJoin='round'
  const w=out.measureText(text).width,icon=money?size*1.05:0
  const left=align==='center'?x-(w+icon)/2:x
  out.strokeStyle='#102238';out.lineWidth=max(5,size*.24)
  out.strokeText(text,left,y);out.fillStyle=color;out.fillText(text,left,y)
  if(money)out.drawImage(coin,left+w+size*.12,y-size*.83,size*.92,size*.92)
}
function hud(){
  const l=trip.lake,full=trip.sold&&now-trip.sold.at<1300
  out.fillStyle='#28203a';out.fillRect(26,24,404,66);out.fillStyle='#fff0bf';out.fillRect(30,28,396,58)
  out.fillStyle='#e8aa58';out.fillRect(30,80,396,6)
  out.drawImage(coin,42,38,34,34)
  out.fillStyle='#262342';out.textAlign='left';out.font=font(27);out.fillText(number(trip.gold),86,65)
  out.fillStyle='#cfac6a';out.fillRect(226,36,3,40)
  const count=full?l.hold:trip.aboard
  out.fillStyle='#262342';out.font=font(20);out.fillText(full?'Sold!':'Hold',242,58)
  out.textAlign='right';out.fillText(count+'/'+l.hold,414,58)
  out.fillStyle='#8b7560';out.fillRect(242,66,172,8)
  out.fillStyle='#2f9c7c';out.fillRect(242,66,172*count/l.hold,8)
}
function mouse(x,y,down,text){
  out.save();out.translate(x,y)
  out.font=font(34);out.textAlign='left'
  const w=out.measureText(text).width+88
  out.translate(-w/2,0)
  out.fillStyle='#102238ee';out.fillRect(0,0,w,68)
  out.fillStyle='#fff2c6';out.fillRect(16,10,34,48);out.fillStyle='#102238';out.fillRect(32,10,3,20);out.fillRect(16,28,34,3)
  out.fillStyle=down?mint:'#102238';out.fillRect(20,14,12,14)
  if(!down){out.fillStyle='#fff2c6';out.fillRect(20,14,12,14)}
  out.fillStyle=down?mint:'#fff2c6';out.fillText(text,64,46)
  out.restore()
}
function prompt(){
  // Two words beside the mouse. They stop once the player has shown they know them.
  const f=trip.fight
  if(f){
    if(f.done||now<f.open-500||trip.met>1&&trip.won)return
    if(f.kind==='tug'){
      if(f.h>.62)return
      const hold=!f.running&&!f.warning&&f.tension<.72
      mouse(1010,470,hold,hold?'Hold':'Let go')
    }else if(f.kind==='track'&&trip.met<2&&now<f.open+4500)mouse(1010,470,f.ring<f.y,f.ring<f.y?'Hold':'Let go')
    return
  }
  if(taught>=2)return
  const h=trip.haul
  if(h.phase==='ready')mouse(1010,620,true,'Hold')
  else if(h.phase==='reel')mouse(1010,620,!h.green(now),h.green(now)?'Let go':'Hold')
}
function words(){
  const l=trip.last,age=l?now-l.at:1e9,k=clamp(age/900)
  if(l&&age<1250&&!trip.fight){
    out.globalAlpha=min(1,(1250-age)/300)
    const y=132-(reduced.matches?0:round(30*k))
    label('+'+number(l.value),710,y,l.doubled?46:36,'#fff6c0','center',true)
    if(l.extra)label('Perfect +'+number(l.extra),710,y+40,28,'#91ffbc','center',true)
    else if(l.late)label('Late',710,y+40,28,'#d4d6da')
    if(l.doubled)label('Double catch!',710,y-48,34,'#91ffbc')
    out.globalAlpha=1
  }
  if(o.idea==='gold'&&!trip.fight){
    const lost=l?.lost>1&&age<800
    if(lost){out.globalAlpha=1-age/800;label('×'+l.lost,1000,420+round(70*(age/800)**2),46,'#9fb4c4');out.globalAlpha=1}
    else if(trip.run>1){
      const pop=age<260?1+.35*sin(PI*age/260):1,hot=min(1,trip.run/9)
      label('×'+trip.run,1000,420,round((40+22*hot)*pop),hot>.85?'#ffcf58':'#91ffbc')
      label('+'+trip.bonus()+'%',1000,462,26,'#fff2c6')
    }
  }
  const r=trip.result
  if(r){
    const a=now-r.at
    out.globalAlpha=clamp(a/160)*clamp((tuning.outro-a)/260)
    if(r.won){label('Lake giant!',710,96,44,'#91ffbc');label('+'+number(r.gold),710,154,56,'#fff6c0','center',true)}
    else label('It got away',710,120,44,'#ffd9b0')
    out.globalAlpha=1
  }
}
function draw(){
  if(!loaded)return
  const t=(reduced.matches&&paused?4:4+now/1000),f=trip.fight,h=trip.haul,l=trip.last
  const packed=o.lake==='packed'
  resize();g.setTransform(3*dense,0,0,3*dense,0,0);g.imageSmoothingEnabled=false
  const want=f&&!f.done?(f.kind==='tug'?3+13*f.tension:f.kind==='beat'?(f.haul.held?12:5):8):h?.held&&!h.credit?(packed?2:1):0
  bend=mix(bend,want,.25)
  const target=f?1:0
  clear+=max(-.03,min(.05,target-clear))
  paint(g,t,{life:true,place:'lake',light:'morning',busy:false,landing:true,scenery,bend:round(bend),away:min(1,max(0,clear))})
  if(f)lure=0
  const shadow=o.idea==='lure'&&!f?lurking(t):null
  if(packed)drawCrowd(t,clear,shadow)
  if(shadow)lurk(t,shadow)
  if(f){
    fightScene(t)
    if(f.won)feedback(g,{gear:'rod',release:.68,hit:true,elapsed:now-f.end,age:now-f.end,biteAge:9e9,details:true},'mix',reduced.matches)
  }else{
    const p=h.progress(now),age=h.credit?now-h.credit.at:-1
    const state={gear:h.opts.gear,hit:h.hit,release:h.release,elapsed:now-h.since,age,biteAge:now-trip.bite,details:true}
    if(age>=0)feedback(g,state,'mix',reduced.matches)
    tackle.snapLines(h,p)
    tackle.gear(t,p,age,trip.cast(now))
    tackle.gauge(now,h,age)
    if(age<0)feedback(g,state,'mix',reduced.matches)
    doubles(t);pips()
  }
  out.setTransform(dense,0,0,dense,0,0)
  hud();words();prompt()
  noises(f,l)
  const msg='Perfect '+trip.perfects+' / '+trip.lifts+'  ·  Best streak '+trip.best+(trip.met?'  ·  Giants '+trip.won+' / '+(trip.won+trip.escaped):'')
  if($('result').textContent!==msg)$('result').textContent=msg
  if($('call').disabled!==!!f)$('call').disabled=!!f
}

// ---- Sound ---------------------------------------------------------------
let ac
const clips={}
function wake(){
  if(!sound)return
  if(!ac){
    ac=new AudioContext()
    for(const id of ['CatchPopApproved','splash2','multi1'])
      fetch('/minnow-lab/sound/audio/'+id+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{clips[id]=b}).catch(()=>{})
  }
  if(ac.state==='suspended')ac.resume()
}
function hear(id,rate=1,gain=.5){
  if(!sound||!ac||!clips[id])return
  const n=ac.createBufferSource(),v=ac.createGain()
  n.buffer=clips[id];n.playbackRate.value=rate;v.gain.value=gain
  n.connect(v).connect(ac.destination);n.start()
}
function noises(f,l){
  if(l&&heard.lift!==l){
    heard.lift=l
    if(l.hit)taught++
    // The pop climbs a major scale with the streak. The count on screen says the same thing.
    const scale=[0,2,4,5,7,9,11,12],step=l.hit?scale[min(7,max(0,(o.idea==='gold'?l.run:o.idea==='school'?(l.run-1)%3*2+1:trip.near)-1))]:-5
    hear('CatchPopApproved',2**(step/12),l.hit?.55:.3)
    if(l.doubled)hear('multi1',1,.45)
  }
  if(f&&heard.fight!==f){heard.fight=f;hear('splash2',.6,.5)}
  // Two climbing pops mark the giant half and three quarters lit. The picture already shows it.
  if(f?.kind==='track'&&!f.done){
    const step=f.progress>.75?2:f.progress>.5?1:0
    if(heard.lit?.f!==f)heard.lit={f,step:0}
    if(step>heard.lit.step){heard.lit.step=step;hear('CatchPopApproved',2**(step*4/12),.4)}
  }
  if(trip.result&&heard.result!==trip.result){heard.result=trip.result;hear(trip.result.won?'multi1':'splash2',trip.result.won?.8:.75,.6)}
}

// ---- Controls ------------------------------------------------------------
function sync(reset=false){
  if(reset)restart()
  for(const k of Object.keys(fields))for(const b of document.querySelectorAll('[data-'+k+']'))b.setAttribute('aria-pressed',String(o[k]===b.dataset[k]))
  $('pause').textContent=paused?'Play':'Pause'
  $('slow').setAttribute('aria-pressed',String(slow))
  $('sound').setAttribute('aria-pressed',String(sound))
  $('help').textContent=ideas[o.idea].text
  $('note').textContent='Giant: '+fights[o.fight].text+(o.mode==='watch'?' This is a scripted angler. Hold the lake or Space to take over.':' Hold the mouse or Space. Practice gold only.')
  document.title='Better catches · '+[ideas[o.idea].name,fights[o.fight].name,o.lake].join(' · ')
  const code=tag(o)
  if(location.hash!=='#'+code){
    history.replaceState(null,'','#'+code)
    if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
  }
  draw()
}
function move(stamp){
  if(!paused&&prev!==undefined&&stamp>prev){
    const to=now+min(180,stamp-prev)*(slow?.5:1)
    now=advance(trip,now,to,angler)
  }
  if(prev===undefined||stamp>prev)prev=stamp
}
function frame(stamp){
  if(!document.hidden&&!paused){move(stamp);draw()}else prev=undefined
  requestAnimationFrame(frame)
}
function release(){
  if(holding===null)return
  holding=null;trip.cancel(now)
}
function down(key,stamp){
  if(!loaded||holding!==null)return
  wake()
  if(o.mode==='watch'){o.mode='try';paused=false;prev=undefined;sync(true)}
  if(paused){paused=false;prev=undefined;sync()}
  move(stamp);holding=key;trip.press(true,now)
}
function up(key,stamp){
  if(holding!==key)return
  move(stamp);holding=null;trip.press(false,now)
}
for(const id of fields.idea){
  const b=document.createElement('button'),i=document.createElement('i')
  b.dataset.idea=id;i.textContent=ideas[id].key+' ';b.append(i,ideas[id].name);$('ideas').append(b)
}
for(const key of Object.keys(fields))for(const b of document.querySelectorAll('[data-'+key+']'))b.onclick=()=>{
  wake()
  o[key]=b.dataset[key]
  paused=false;sync(true);stage.focus({preventScroll:true})
}
$('call').onclick=()=>{wake();paused=false;trip.call(now);sync();stage.focus({preventScroll:true})}
$('pause').onclick=()=>{release();paused=!paused;prev=undefined;sync()}
$('replay').onclick=()=>{paused=false;prev=undefined;sync(true);stage.focus({preventScroll:true})}
$('slow').onclick=()=>{slow=!slow;sync()}
$('sound').onclick=()=>{sound=!sound;wake();sync()}
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault();stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);down(e.pointerId,e.timeStamp)
}
stage.onpointerup=e=>up(e.pointerId,e.timeStamp)
stage.onpointercancel=stage.onlostpointercapture=e=>{if(holding===e.pointerId)release()}
stage.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('button:not(#lake)'))return
  e.preventDefault();if(!e.repeat)down('key',e.timeStamp)
})
window.addEventListener('keyup',e=>{if(e.code==='Space'&&holding==='key'){e.preventDefault();up('key',e.timeStamp)}})
// A giant should not get away because another window took the focus.
function away(){if(holding!==null||trip?.fight&&o.mode==='try'){release();paused=true;sync()}}
window.addEventListener('blur',away)
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()})
window.addEventListener('hashchange',()=>{Object.assign(o,settings(location.hash));sync(true)})
window.addEventListener('message',e=>{
  if(e.source===parent&&e.origin===location.origin&&e.data?.type==='minnow-pause'){release();paused=true;sync()}
})
try{
  await Promise.all([sceneReady(),...[sheet,shiny,coin,shore.hills,shore.islands].map(i=>i.decode()),document.fonts.load(font(20))])
  silhouette();loaded=true;sync(true);stage.dataset.ready='yes';requestAnimationFrame(frame)
}catch(error){
  $('help').textContent='Could not load the lake. Reload to try again.'
  console.error(error)
}
