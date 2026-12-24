// Lightweight manual-reel study. Times in ms. This model has no access to a game save.
import {bonusGold,band,skills} from './landing-skills.mjs'
export const setups = {
  steady: {depth:32, speed:20},
  winch:  {depth:64, speed:100*1.4},
  burst:  {depth:64, speed:100*1.4*1.7}
}
// The original ring remains available for comparison on explicit ring links.
// Highest fins over all eight animation frames, including bob and pixel rounding.
// The line and net ropes can cross first. Only the catch opens the window.
export const target={x:231,y:129,radius:11,rim:2,travel:95}
const finHeight={rod:9,net:10}
export const contact = gear => 1-(target.radius+target.rim+finHeight[gear])/target.travel
export const loads = {
  rod: {count:1, gold:240},
  net: {count:6, gold:1380}
}
export function decode(hash) {
  const [gear, speed, cue, light, lift, ...flags] = hash.replace(/^#/,'').split('-')
  const ranks = flags.find(f=>/^r[0-5][0-5]$/.test(f)) ?? 'r00'
  return {
    gear: gear==='net'?'net':'rod',
    speed: Object.hasOwn(setups,speed)?speed:'steady',
    cue: cue==='ring'?'ring':'gate',
    light: light==='sunset'?'sunset':'morning',
    lift:lift==='lift'&&gear!=='net',
    pull:flags.includes('pull')&&gear!=='net',
    prize:+ranks[1], grip:+ranks[2]
  }
}
export const encode = s => [s.gear,s.speed,s.cue,s.light,s.lift?'lift':'normal'].join('-')+(s.pull&&s.gear==='rod'?'-pull':'')+(s.prize||s.grip?'-r'+(s.prize||0)+(s.grip||0):'')
// A simulated Perfect Lift is the rod's existing 1.6x for the first half second.
// Sample the desktop rod's Linear bobber curve from rest. The hook accelerates
// and slows near the surface. The net has its own constant-speed retrieve.

const stepMs=1000/60
function rodPath(s, fraction){
  const {depth,speed}=setups[s.speed]
  const span=(depth/4-.3)*fraction
  const path=[0]
  let gap=span, velocity=0
  for(let frame=0;gap>.02;frame++){
    const boost=s.lift && frame<30 ? 1.6 : 1
    const target=Math.min(speed/4*boost,gap*8+.4)
    velocity+=(target-velocity)*22/60
    gap-=velocity/60
    path.push(gap<=.02?1:1-gap/span)
  }
  if(path.length===1)path.push(1)
  return path
}
export function travel(s, fraction=1) {
  if(s.pull&&s.gear==='rod')return (rodPath(s,fraction).length-1)*stepMs
  const {depth,speed}=setups[s.speed], flat=1000*depth*fraction/speed
  return s.lift && s.gear==='rod' ? Math.min(500,flat/1.6)+Math.max(0,flat-800) : flat
}
const clamp = n=>Math.min(1,Math.max(0,n))
// Keep the aim point fixed. For very fast pulls, spend more of the existing
// retrieve time crossing the target so it can still be seen between frames.
// The cursor follows this same path at every rank. Only the band grows.
const full=band({grip:skills[1].prices.length})
export function gaugeSweep(opts,duration){
  const {low,high}=band(opts)
  const span=full.high-full.low
  const leave=duration*full.high
  const cross=Math.min(duration*.55,Math.max(duration*span,144))
  const enter=leave-cross
  const timeAt=p=>enter+cross*(p-full.low)/span
  return {
    low,high,open:timeAt(low),close:timeAt(high),
    position(elapsed){
      if(elapsed<=enter)return full.low*clamp(elapsed/enter)
      if(elapsed<leave)return full.low+span*(elapsed-enter)/cross
      return clamp(elapsed/duration)
    }
  }
}

export class Haul {
  constructor(s) {
    this.opts={...s}
    this.payload=loads[s.gear]
    this.phase='ready'
    this.origin=0
    this.held=false
    this.release=null
    this.hit=false
    this.credit=null
    this.at=Infinity
    this.since=0
    this.ring=s.cue==='ring'
    this.sweep=null
  }
  progress(t){
    if(this.phase==='ready')return 0
    const elapsed=Math.max(0,t-this.since)
    if(this.phase==='drop')return clamp(this.origin-elapsed/1100)
    if(this.phase==='landed'||this.phase==='grace')return 1
    if(this.phase==='coast')return 1-(1-this.origin)*(1-clamp(elapsed/this.duration))**2
    if(this.path){
      const f=Math.min(this.path.length-1,elapsed/stepMs),i=Math.floor(f)
      const a=this.path[i],b=this.path[i+1]??a
      return this.origin+(1-this.origin)*(a+(b-a)*(f-i))
    }
    const lift=this.boost ? Math.min(elapsed,500)*.6 : 0
    return clamp(this.origin+(elapsed+lift)/travel({...this.opts,lift:false}))
  }
  green(t){
    return (this.phase==='reel'||this.phase==='grace') && t>=this.opens && t<=this.closes
  }
  speedOnly(t){
    return this.phase==='reel' && t>this.closes && t<this.at
  }
  contactTime(){
    // Invert the actual motion, including a partial re-pull or a slowing bobber.
    const threshold=contact(this.opts.gear)
    if(this.origin>=threshold)return this.since
    let lo=this.since,hi=this.at
    for(let i=0;i<28;i++){
      const mid=(lo+hi)/2
      if(this.progress(mid)<threshold)lo=mid
      else hi=mid
    }
    return lo
  }
  down(t) {
    this.tick(t)
    if(this.held||!['ready','drop'].includes(this.phase))return false
    this.held=true
    this.origin=this.progress(t)
    this.boost=this.opts.lift && this.opts.gear==='rod' && this.phase==='ready'
    const motion={...this.opts,lift:this.boost}
    this.path=motion.pull&&motion.gear==='rod'?rodPath(motion,1-this.origin):null
    this.duration=this.path?(this.path.length-1)*stepMs:travel(motion,1-this.origin)
    this.at=t+this.duration
    this.since=t
    this.phase='reel'
    if(this.ring){
      this.opens=this.contactTime()
      this.closes=this.at+110
    }else{
      this.sweep=gaugeSweep(this.opts,this.duration)
      this.opens=t+this.sweep.open
      this.closes=t+this.sweep.close
    }
    this.release=null
    return true
  }
  up(t) {
    if(!this.held)return
    this.held=false
    this.tick(t)
    if(this.phase==='landed')return
    const perfect=this.green(t)
    if(perfect||this.speedOnly(t)){
      // Releasing in or past the band commits a fast finish.
      // Decide the bonus on release, before the line moves again.
      this.hit=perfect
      if(this.sweep)this.release=this.sweep.position(t-this.since)
      this.origin=this.progress(t)
      this.since=t
      const remaining=Math.max(0,this.at-t)
      this.duration=this.ring?Math.min(remaining,125):Math.min(80,remaining/6)
      this.at=t+this.duration
      this.phase='coast'
      this.tick(t)
    } else {
      // Early release keeps today's drop / reopen control. No fish or money taken.
      this.origin=this.progress(t)
      this.phase='drop'
      this.since=t
      this.at=Infinity
    }
  }
  tick(t){
    if(this.phase==='drop' && this.progress(t)===0){this.phase='ready';return}
    if(this.ring && this.phase==='reel' && t>=this.at)this.phase='grace'
    const inGrace=this.phase==='grace'
    if(inGrace){
      if(t<=this.closes)return
    }else if((this.phase!=='reel'&&this.phase!=='coast')||t<this.at)return
    this.phase='landed'
    const {gold,count}=this.payload
    const bonus=this.hit?bonusGold(gold,this.opts):0
    const late=this.release!==null&&!this.hit
    this.credit={gold,count,bonus,late,total:gold+bonus,at:inGrace?this.closes:this.at}
  }
}

// One session owns the wallet. A landing can pay once, even across gear changes.
// A held input parks the gear on deck. Releasing sends it down automatically.
export const tossMs=360
export class Practice {
  constructor(opts){
    this.total=this.extra=this.hits=this.attempts=0
    this.last=null
    this.start(opts)
  }
  start(opts){
    this.haul=new Haul(opts)
    this.castAt=null
    this.castMs={steady:940,winch:700,burst:530}[opts.speed]
    this.pending=false
  }
  configure(opts,t){
    this.tick(t)
    if(this.haul.phase==='coast')this.tick(this.haul.at)
    this.start(opts)
    this.last=null
  }
  cast(t){
    return this.castAt===null?0:clamp((t-this.castAt)/this.castMs)
  }
  tick(t){
    const h=this.haul
    h.tick(t)
    if(!h.credit)return
    if(this.last!==h.credit){
      this.last=h.credit
      this.attempts++
      if(h.hit)this.hits++
      this.total+=h.credit.total
      this.extra+=h.credit.bonus
    }
    if(h.held)return
    if(this.castAt===null)this.castAt=h.credit.at+tossMs
    if(this.cast(t)<1)return
    const bite=this.castAt+this.castMs, pull=this.pending
    this.start(h.opts)
    if(pull){
      this.haul.down(bite)
      this.tick(t)
    }
  }
  down(t){
    this.tick(t)
    if((this.haul.phase==='landed'||this.haul.phase==='coast')&&!this.haul.held){
      this.pending=true
      return true
    }
    return this.haul.down(t)
  }
  up(t){
    this.tick(t)
    this.pending=false
    const h=this.haul
    if(h.held&&h.credit)this.castAt=Math.max(t,h.credit.at+tossMs)
    h.up(t)
    this.tick(t)
  }
  cancel(t){
    this.tick(t)
    this.pending=false
    if(this.haul.credit)this.up(t)
    else if(this.haul.held)this.start(this.haul.opts)
  }
}
