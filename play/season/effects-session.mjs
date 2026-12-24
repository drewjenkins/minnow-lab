import {Practice,decode,tossMs} from './landing.mjs'
import {looks} from './landing-effects.mjs'

export const styles=Object.keys(looks)
export const fields={
  style:['compare',...styles,'mix','off'],
  gear:['rod','net'],
  light:['morning','sunset','moonrise'],
  outcome:['perfect','late','held','manual'],
  speed:['steady','winch'],
  density:['calm','busy'],
  accents:['on','off']
}
export function settings(hash){
  const parts=hash.replace(/^#/,'').split('-')
  return Object.fromEntries(Object.entries(fields).map(([key,values],i)=>
    [key,values.includes(parts[i])?parts[i]:values[0]]))
}
export const tag=opts=>Object.keys(fields).map(key=>opts[key]).join('-')

// Schedule actual press and release events. The normal landing model, including
// fast finishes and drops, decides the result. All four views share that result.
export class Session {
  constructor(opts,now){
    this.outcome=opts.outcome
    this.practice=new Practice({...decode(''),gear:opts.gear,speed:opts.speed})
    this.bite=-Infinity
    this.pulling=false;this.next=now+270
  }
  tick(now){
    const p=this.practice
    if(this.outcome!=='manual'){
      while(now>=this.next){
        if(this.pulling){
          p.up(this.next)
          this.pulling=false;this.bite=p.haul.at+tossMs+p.castMs
          this.next=this.bite+270
        }else{
          this.pulling=true;p.down(this.next)
          const h=p.haul
          this.next=this.outcome==='held'?h.at+40:
            this.outcome==='late'?h.closes+(h.at-h.closes)*.42:(h.opens+h.closes)/2
        }
      }
    }
    if(p.castAt!==null)this.bite=p.castAt+p.castMs
    p.tick(now)
    const h=p.haul
    return {
      gear:h.opts.gear, hit:h.hit, release:h.release, elapsed:now-h.since,
      age:h.credit?now-h.credit.at:-1, biteAge:now-this.bite
    }
  }
}
