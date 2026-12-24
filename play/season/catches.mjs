// Rules and tuning for the Better catches study. No drawing, storage or clock in here.
// All times are in ms. Fights use fixed steps, so the same inputs always replay the same way.
import {Haul,setups,tossMs} from './landing.mjs'
import {bonusGold,percent} from './landing-skills.mjs'

export const tuning={
  // Early matches published v0.1.9 at the starting depth: 400 ms sinks back,
  // 570 ms is Perfect and 600 ms is Late. Packed uses the Lab's Max winch.
  lakes:{
    early:{gear:'rod',speed:'first',cast:940,prize:0,grip:0,load:1,hold:12,low:7,high:12,giant:150,need:8,due:8,crowd:0},
    packed:{gear:'net',speed:'winch',cast:700,prize:3,grip:3,load:12,hold:192,low:90,high:180,giant:24000,need:16,due:12,crowd:560}
  },
  gold:{step:5,cap:50},          // each Perfect in a row adds 5 points to the bonus, up to 50%
  school:{every:3},              // every third Perfect in a row lands a double catch
  lure:{near:1,back:1},          // a miss sends the giant back a step
  again:16,                      // lifts between giants when the streak does not lure them
  intro:1100,outro:1900,
  tug:{start:.15,lift:.115,sag:.03,load:.24,strain:1.7,ease:.85,calm:[1500,2500],run:[950,1450],warn:320},
  beat:{notches:6,strands:3,rest:480,idle:3500,pulls:[1100,850,1300,760,1000,680,1180]},
  // The lamp has weight: it drifts on after you let go and bumps softly off the bed.
  track:{start:.35,gain:.09,loss:.12,reach:.22,up:2,down:-1.7,drag:1,bounce:.35,
    glide:{pull:5,ease:3.8,wait:[900,1700]},dash:{pull:15,ease:6,every:3,warn:350}}
}
export const ideas={
  gold:{key:'A',name:'Gold streak',text:'Every Perfect in a row pays more. A miss resets the bonus.'},
  school:{key:'B',name:'Double catch',text:'Every third Perfect in a row brings up twice the fish.'},
  lure:{key:'C',name:'Lure the giant',text:'Each Perfect draws the giant closer. A miss sends it back.'}
}
export const fights={
  tug:{name:'Tug',text:'Hold to pull. Let go when it runs.'},
  beat:{name:'Rhythm',text:'Six Perfect pulls, each at a different speed. Three misses and it’s gone.'},
  track:{name:'Follow',text:'Hold to raise the lamp, let go to sink it. Keep the giant in the light.'}
}
export const fields={idea:Object.keys(ideas),lake:['early','packed'],mode:['watch','try'],fight:['tug','beat','track']}
const start={idea:'lure',lake:'early',mode:'watch',fight:'track'}
export function settings(hash){
  const p=hash.replace(/^#/,'').split('-')
  return Object.fromEntries(Object.entries(fields).map(([k,v],i)=>[k,v.includes(p[i])?p[i]:start[k]]))
}
export const tag=o=>Object.keys(fields).map(k=>o[k]).join('-')

setups.first={depth:16,speed:16/.81}
tuning.beat.pulls.forEach((ms,i)=>{setups['beat'+i]={depth:ms/50,speed:20}})

const {min,max,round}=Math
const STEP=1000/120
export function random(seed){
  return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
}

// One giant. h is its height, 0 deep and 1 at the boat. won stays null until it ends.
export class Fight{
  constructor(kind,at,rnd){
    Object.assign(this,{kind,at,rnd,t:at,open:at+tuning.intro,held:false,h:.12,won:null,end:Infinity})
    if(kind==='tug')Object.assign(this,{h:tuning.tug.start,tension:0,running:false,turn:this.open+1800})
    if(kind==='beat'){Object.assign(this,{notch:0,strands:tuning.beat.strands,pull:0});this.pullUp(this.open)}
    if(kind==='track')Object.assign(this,{h:.4,y:.4,vy:0,ring:.4,vr:0,on:true,progress:tuning.track.start,aim:.5,moves:0,dash:false,turn:this.open+1200})
  }
  get done(){return this.won!==null}
  // The tail flicks before a run, so letting go is a reaction to something on screen.
  get warning(){
    if(this.done||this.t<this.open)return false
    if(this.kind==='track')return this.moves%tuning.track.dash.every===tuning.track.dash.every-1&&this.turn-this.t<tuning.track.dash.warn
    return this.kind==='tug'&&!this.running&&this.turn-this.t<tuning.tug.warn
  }
  finish(won){if(!this.done){this.won=won;this.end=this.t}}
  pullUp(at){
    const n=tuning.beat.pulls.length
    this.haul=new Haul({gear:'rod',speed:'beat'+this.pull++%n,cue:'gate',prize:0,grip:3})
    this.ready=at;this.scored=false
  }
  miss(){if(--this.strands<=0)this.finish(false)}
  press(held,t){
    this.tick(t)
    if(this.held===held)return
    this.held=held
    if(this.kind!=='beat'||this.done)return
    if(held){if(t>=this.ready)this.haul.down(t)}
    else if(this.haul.held){
      this.haul.up(t)
      this.score(t)
    }
  }
  score(t){
    if(this.scored)return
    this.scored=true
    this.last={hit:this.haul.hit,at:t}
    if(this.haul.hit){if(++this.notch>=tuning.beat.notches)this.finish(true)}
    else this.miss()
    this.next=t+tuning.beat.rest
  }
  tick(t){
    while(!this.done&&this.t+STEP<=t+1e-6){
      this.t+=STEP
      if(this.t>=this.open)this[this.kind](STEP/1000)
    }
  }
  tug(dt){
    const c=tuning.tug,span=([a,b])=>a+(b-a)*this.rnd()
    if(this.t>=this.turn){
      this.running=!this.running
      // It tires as it rises. Runs get shorter near the boat.
      this.turn=this.t+(this.running?span(c.run)*(1-.35*this.h):span(c.calm))
    }
    if(this.held){
      this.tension+=(this.running?c.strain:c.load)*dt
      if(!this.running)this.h+=c.lift*dt
    }else{
      this.tension-=c.ease*dt
      this.h-=c.sag*(this.running?1.6:1)*dt
    }
    this.tension=max(0,this.tension)
    if(this.tension>=1||this.h<=0)this.finish(false)
    else if(this.h>=1)this.finish(true)
  }
  beat(dt){
    const target=.12+.88*this.notch/tuning.beat.notches
    this.h+=(target-this.h)*min(1,dt*6)
    this.haul.tick(this.t)
    if(!this.scored){
      if(this.haul.phase==='landed')this.score(this.t)
      else if(this.haul.phase==='ready'&&this.t-this.ready>tuning.beat.idle){this.ready=this.t;this.miss()}
    }else if(this.t>=this.next&&!this.held)this.pullUp(this.t)
  }
  track(dt){
    const c=tuning.track
    if(this.t>=this.turn){
      // It glides, and every third move is a dash to the far side. The tail flicks first.
      this.dash=++this.moves%c.dash.every===0
      this.aim=this.dash?(this.y<.5?.72+.2*this.rnd():.08+.2*this.rnd()):.1+.8*this.rnd()
      this.turn=this.t+c.glide.wait[0]+(c.glide.wait[1]-c.glide.wait[0])*this.rnd()
    }
    const swim=this.dash?c.dash:c.glide
    this.vy+=((this.aim-this.y)*swim.pull-this.vy*swim.ease)*dt
    this.y=min(1,max(0,this.y+this.vy*dt))
    this.vr+=((this.held?c.up:c.down)-this.vr*c.drag)*dt
    this.ring+=this.vr*dt
    if(this.ring<0||this.ring>1){this.ring=min(1,max(0,this.ring));this.vr*=-c.bounce}
    this.on=Math.abs(this.ring-this.y)<=c.reach
    // It tires, so an even contest still ends.
    this.progress+=(this.on?c.gain*(1+(this.t-this.open)/25000):-c.loss)*dt
    this.h=this.y
    if(this.progress<=0)this.finish(false)
    else if(this.progress>=1)this.finish(true)
  }
}

// One practice outing. The hold sells itself when full because the trip home is not part of this test.
export class Outing{
  constructor(o,now=0){
    this.o={...o};this.lake=tuning.lakes[o.lake];this.rnd=random(7319)
    Object.assign(this,{gold:0,aboard:0,fish:0,sales:0,lifts:0,perfects:0,run:0,best:0,near:0,
      met:0,won:0,escaped:0,due:this.lake.due,forced:false,held:false,wait:false,
      last:null,sold:null,fight:null,result:null})
    this.next(now)
  }
  get step(){
    // How far along the current streak is, in the terms each idea uses.
    return this.o.idea==='school'?this.run%tuning.school.every:this.o.idea==='lure'?this.near:this.run
  }
  // The percentage the next Perfect would pay.
  bonus(run=this.run+1){
    const base=percent(this.lake)
    return this.o.idea==='gold'?max(base,min(tuning.gold.cap,base+tuning.gold.step*(run-1))):base
  }
  next(t){
    const l=this.lake,due=this.o.idea==='lure'?this.near>=l.need:this.lifts>=this.due
    this.bite=t;this.castAt=null
    if(due||this.forced)return this.meet(t)
    this.haul=new Haul({gear:l.gear,speed:l.speed,cue:'gate',prize:l.prize,grip:l.grip})
    this.values=this.catchOf(l.load)
    this.haul.payload={count:l.load,gold:this.values.reduce((a,b)=>a+b,0)}
    this.paid=false
    if(this.wait){this.wait=false;this.haul.down(t)}
  }
  catchOf(n){return Array.from({length:n},()=>round(this.lake.low+(this.lake.high-this.lake.low)*this.rnd()))}
  call(t){
    this.tick(t)
    if(this.fight)return
    this.forced=true
    if(this.haul.phase==='ready')this.meet(t)
  }
  meet(t){
    this.forced=this.wait=false;this.met++
    this.haul=null
    this.fight=new Fight(this.o.fight,t,this.rnd)
    this.fight.held=this.held
  }
  pay(){
    const h=this.haul,o=this.o,l=this.lake,hit=h.hit
    this.paid=true;this.lifts++
    if(hit){this.perfects++;this.run++;this.best=max(this.best,this.run)}
    const lost=hit?0:this.run
    if(!hit)this.run=0
    let doubled=false
    if(o.idea==='school'&&hit&&this.run%tuning.school.every===0){
      doubled=true
      this.values.push(...this.catchOf(l.load))
    }
    if(o.idea==='lure')this.near=hit?min(l.need,this.near+tuning.lure.near):max(0,this.near-tuning.lure.back)
    // Round once on everything this lift actually fits aboard.
    const kept=this.values.slice(0,l.hold-this.aboard)
    const value=kept.reduce((a,b)=>a+b,0)
    const extra=!hit?0:o.idea==='gold'?max(1,round(value*this.bonus(this.run)/100)):bonusGold(value,l)
    this.last={at:h.credit.at,hit,late:h.credit.late,value,extra,count:kept.length,doubled,run:this.run,lost,pct:this.bonus(this.run)}
    this.stow(kept.length,value+extra,h.credit.at)
  }
  stow(count,gold,at){
    this.gold+=gold;this.aboard+=count;this.fish+=count
    if(this.aboard<this.lake.hold)return
    this.aboard=0;this.sales++;this.sold={at}
  }
  tick(t){
    for(;;){
      if(this.fight){
        const f=this.fight
        f.tick(t)
        if(f.done&&!this.result){
          this.result={at:f.end,won:f.won,gold:f.won?this.lake.giant:0}
          if(f.won){this.won++;this.stow(1,this.lake.giant,f.end)}
          else this.escaped++
        }
        if(!f.done||t<f.end+tuning.outro)return
        const at=f.end+tuning.outro
        this.fight=this.result=null;this.near=0;this.last=null
        this.due=this.lifts+tuning.again;this.wait=this.held
        this.next(at)
        continue
      }
      const h=this.haul
      h.tick(t)
      if(!h.credit)return
      if(!this.paid)this.pay()
      if(h.held)return
      if(this.castAt===null)this.castAt=h.credit.at+tossMs
      if(t<this.castAt+this.lake.cast)return
      this.next(this.castAt+this.lake.cast)
    }
  }
  cast(t){return this.fight||this.castAt===null?0:min(1,max(0,(t-this.castAt)/this.lake.cast))}
  press(held,t){
    this.tick(t)
    if(this.held===held)return
    this.held=held
    if(this.fight){this.fight.press(held,t);this.wait=false}
    else if(held){if(!this.haul.down(t))this.wait=true}
    else{
      this.wait=false
      const h=this.haul
      if(h.held&&h.credit)this.castAt=max(t,h.credit.at+tossMs)
      h.up(t)
    }
    this.tick(t)
  }
  // Losing the window is not a miss. Put the current lift back.
  cancel(t){
    this.tick(t)
    const h=this.haul
    if(h?.held&&!h.credit){this.held=false;this.next(t)}
    else this.press(false,t)
  }
}

// Scripted angler for the demo and the checks. It reacts to what is on screen, about 0.2 s late.
// slips lists the lifts and fight pulls it deliberately gets wrong.
export function bot({lifts=[],pulls=[],blunder=false}={}){
  const react=200
  let pull=null,calmAt=0
  return (trip,t)=>{
    const f=trip.fight
    if(!f){
      const h=trip.haul,bad=lifts.includes(trip.lifts+1)
      if(h.phase==='ready')return t>=trip.bite+react
      if(h.phase!=='reel')return h.phase==='landed'?false:trip.held
      return t<(bad?h.closes+(h.at-h.closes)*.4:(h.opens+h.closes)/2)
    }
    if(f.done||t<f.open)return false
    if(f.kind==='beat'){
      const h=f.haul
      if(h.phase==='ready')return t>=f.ready+react
      if(h.phase!=='reel')return false
      return t<(pulls.includes(f.pull)?h.closes+(h.at-h.closes)*.4:(h.opens+h.closes)/2)
    }
    if(f.kind==='track')return f.ring+f.vr*.3<f.y+f.vy*.15
    if(blunder&&f.h>.5)return true
    if(f.running||f.warning){
      if(pull===null)pull=t
      calmAt=t
      return t<pull+react?trip.held:false
    }
    pull=null
    return t>calmAt+react&&f.tension<(trip.held?.62:.25)
  }
}
// Drive any angler at a fixed rate, so frame drops never change an outcome.
export function advance(trip,from,to,angler){
  let t=from
  if(angler)for(;t+STEP/2<=to;){t+=STEP/2;trip.tick(t);trip.press(angler(trip,t),t)}
  else trip.tick(t=to)
  return t
}
