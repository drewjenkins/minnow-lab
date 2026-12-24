// The improved sound. Same shape as before.mjs: place() and event() take times on the audio clock.
// Rules that keep a long evening easy on the ear: never the same take twice running, at most six pops for a net,
// quieter when catches come fast, and flourishes that have to wait their turn.
export const songs={
  lake:{seconds:69.8181875,phrases:4,root:62},
  dock:{seconds:72.45283333,phrases:4,root:65},
  night:{seconds:80,phrases:3,root:62}
}
const takes={pop:6,heavy:3,bite:4,reel:3,splash:3,bird:3}
const instruments={kalimba:74,marimba:62,vibes:74,harp:62,low:50}
const singles=['dropped','left','docked','purse1','purse2','purse3','bought','chest','purr','met','breach','away','water1','water2','rain','night','loon','creak']
export const files=[...Object.entries(takes).flatMap(([k,n])=>Array.from({length:n},(_,i)=>k+(i+1))),...Object.keys(instruments).map(k=>'n-'+k),...singles,...Object.keys(songs).flatMap(s=>[s+'-bed',s+'-tune'])]
// Perfects in a row walk through this tune, in the key of whatever song is on. A miss starts it again.
export const tune=[0,1,2,4,3,2,4,5,5,4,2,3,1,2,1,0]
export const step=(root,n)=>root+12*Math.floor(n/5)+[0,2,4,7,9][((n%5)+5)%5]
// The tune rests for two phrases in every five while the harmony plays on.
export const resting=n=>n%5===2||n%5===4
// Comes back in near where the song left off, at the start of a half phrase.
export const resume=(at,{seconds,phrases})=>{const half=seconds/phrases/2;return Math.round(at/half)*half%seconds}
export const hush=recent=>10**(-Math.min(4,.9*Math.max(0,recent-2))/20)
export const pops=n=>Math.min(6,n)
export const purse=total=>total<300?1:total<3000?2:3

export function after(audio,out,clips,random=Math.random){
  const bus=(level,to)=>{const g=audio.createGain();g.gain.value=level;g.connect(to);return g}
  const effects=bus(.8**2,out),duck=bus(1,out),music=bus(.55**2,duck),air=bus(.8**2,duck)
  const last={},landings=[],heard={},left={},beds={}
  let reel=null,on=null,streak=0,scene={at:'dock'},next={bird:0,loon:0,creak:0}
  const between=(a,b)=>a+random()*(b-a)
  function play(name,t,volume,{pitch=1,to=effects,pan=0}={}){
    const source=audio.createBufferSource(),level=audio.createGain()
    source.buffer=clips[name];source.playbackRate.value=pitch;level.gain.value=volume
    source.connect(level)
    if(pan){const side=audio.createStereoPanner();side.pan.value=pan;level.connect(side).connect(to)}else level.connect(to)
    source.start(t);return {source,level}
  }
  function take(kind,t,volume,wobble=.03,options={}){
    let n=1+Math.floor(random()*(takes[kind]-1));if(n>=(last[kind]??9))n++
    last[kind]=n
    return play(kind+n,t,volume*between(.88,1.06),{...options,pitch:(options.pitch??1)*between(1-wobble,1+wobble)})
  }
  const root=()=>songs[on?.name??'lake'].root
  const note=(who,n,t,volume,octave=0)=>play('n-'+who,t,volume,{pitch:2**((step(root(),n)+12*octave-instruments[who])/12)})
  // True at most once in so many seconds.
  const turn=(what,t,wait)=>t-(last[what]??-99)>=wait&&((last[what]=t),true)
  const dip=(t,to,seconds)=>{duck.gain.setTargetAtTime(to,t,.12);if(seconds)duck.gain.setTargetAtTime(1,t+seconds,.6)}
  const quiet=t=>{if(!reel)return;reel.level.gain.setTargetAtTime(0,t,.02);reel.source.stop(t+.15);reel=null}
  const recent=t=>landings.filter(x=>x>t-8).length

  const cues={
    left:t=>play('left',t,.62),
    docked:t=>play('docked',t,.6),
    splash:t=>take('splash',t,.42*hush(recent(t))),
    bite:t=>{if(turn('bite',t,.09))take('bite',t,.3*hush(recent(t)),.06,{pan:between(-.25,.25)})},
    reel:t=>{quiet(t);reel=take('reel',t,.16*hush(recent(t)))},
    dropped:t=>{quiet(t);streak=0;play('dropped',t,.6)},
    perfect(t){
      const h=hush(recent(t)),n=tune[streak%tune.length]
      note('kalimba',n,t,.2*h,1)
      if(streak>=3)note('harp',n,t+.012,.13*h)
      streak++
    },
    landed(t,d){
      quiet(t);landings.push(t);if(landings.length>12)landings.shift()
      if(!d.p)streak=0
      const h=hush(recent(t)),n=pops(d.n)
      let at=t
      // The first pop is the fullest. The rest tumble in after it, softer and a little higher.
      for(let i=0;i<n;i++){
        const heavy=i<(d.big??0)
        take(heavy?'heavy':'pop',at,(n>1?.46:.52)*.87**i*h,.035,{pitch:2**(i*.7/12),pan:n>1?between(-.3,.3):0})
        at+=between(.04,.075)
      }
      if(d.s&&turn('shiny',t,2.5)){note('kalimba',7,at+.05,.09,1);note('kalimba',9,at+.13,.08,1)}
      if(d.r&&turn('record',t,7))[2,4,7].forEach((n,i)=>note('vibes',n,at+.1+i*.1,.15))
    },
    full:t=>{note('low',3,t+.25,.22);note('low',0,t+.43,.24)},
    ability:t=>{note('vibes',4,t,.11);note('vibes',7,t+.07,.08)},
    sold(t,d){
      const size=purse(d.total)
      play('purse'+size,t,.62)
      for(let i=0;i<size+1;i++)note('marimba',i*2,t+.26+i*.08,.17)
    },
    bought:t=>{play('bought',t,.62,{pitch:between(.97,1.03)});note('marimba',2,t+.05,.12)},
    chest:t=>{quiet(t);play('chest',t,.62);[0,2,4,7,9].forEach((n,i)=>note('harp',n,t+.38+i*.085,.17))},
    level:t=>{dip(t,.7,1.1);[0,2,4,5,7].forEach((n,i)=>note('harp',n,t+.3+i*.08,.2));note('vibes',5,t+.7,.15)},
    goal:t=>{dip(t,.55,2.4);[0,2,4,5,4,7].forEach((n,i)=>{note('marimba',n,t+.3+i*.15,.24);note('harp',n,t+.3+i*.15,.16)});[5,7,9].forEach(n=>note('vibes',n,t+1.25,.12))},
    friend:t=>[2,4,5].forEach((n,i)=>note('marimba',n,t+.5+i*.12,.2)),
    petted:t=>{if(turn('purr',t,.8))play('purr',t,.4,{pitch:between(.95,1.05)})},
    lucky:t=>{play('purr',t,.55);[0,2,4,7].forEach((n,i)=>note('kalimba',n,t+.5+i*.1,.15,1))},
    // The music steps back while the giant is on the line.
    met:t=>{quiet(t);dip(t,.5);play('met',t,.6);take('splash',t+.05,.3,.02,{pitch:.7})},
    giant(t,d){
      dip(t,1)
      if(!d.won){play('away',t,.75);note('vibes',4,t+.35,.13);note('vibes',1,t+.6,.12);return}
      play('breach',t,.66);take('heavy',t+.12,.4)
      ;[0,2,4,5,7,9].forEach((n,i)=>{note('harp',n,t+.5+i*.1,.2);note('marimba',n,t+.5+i*.1,.16)})
      note('vibes',10,t+1.15,.14)
    }
  }
  function loop(name,t,to){
    const source=audio.createBufferSource(),gain=audio.createGain()
    source.buffer=clips[name];source.loop=true;gain.gain.value=0
    source.connect(gain).connect(to);source.start(t,random()*source.buffer.duration)
    return gain
  }
  function start(name,t){
    const s=songs[name],gain=bus(0,music),rest=bus(1,gain),from=resume(left[name]??0,s)
    const sources=['bed','tune'].map(part=>{
      const source=audio.createBufferSource()
      source.buffer=clips[name+'-'+part];source.loop=true;source.loopEnd=s.seconds
      source.connect(part==='tune'?rest:gain);source.start(t,from);return source
    })
    gain.gain.setValueAtTime(0,t);gain.gain.setTargetAtTime(1,t,.45)
    const phrase=s.seconds/s.phrases
    heard[name]??=0
    while(resting(heard[name]))heard[name]++ // arriving somewhere always brings its tune
    rest.gain.setValueAtTime(1,t)
    on={name,gain,rest,sources,from,t,phrase,turn:t+phrase-from%phrase}
  }
  function leave(t){
    if(!on)return
    left[on.name]=(on.from+t-on.t)%songs[on.name].seconds
    on.gain.gain.cancelScheduledValues(t);on.gain.gain.setTargetAtTime(0,t,.3)
    for(const s of on.sources)s.stop(t+2)
    heard[on.name]++
  }
  return {
    place(t,now){
      const lake=now.at==='lake',name=now.night?'night':now.at
      for(const [k,level] of [['water1',lake?1:.65],['water2',lake?.8:.45],['rain',now.rain?1.3:0],['night',now.night?.75:0]]){
        beds[k]??=loop(k,t,air);beds[k].gain.setTargetAtTime(level,t,.7)
      }
      if(on?.name!==name){const change=!!on;leave(t);start(name,t+(change?.7:0))}
      scene=now
      next={bird:t+between(5,12),loon:t+between(20,45),creak:t+between(4,11)}
    },
    event:(t,type,d={})=>cues[type]?.(t,d),
    // Plans the sparse things up to a time: the tune's rests, birds, a loon, a creaking board.
    ahead(until){
      while(on&&on.turn<until){
        on.rest.gain.setTargetAtTime(resting(++heard[on.name])?0:1,Math.max(on.t,on.turn-.15),.35);on.turn+=on.phrase
      }
      while(next.bird<until){if(!scene.night&&!scene.rain)take('bird',next.bird,.8,.04,{to:air,pan:between(-.7,.7)});next.bird+=between(9,24)}
      while(next.loon<until){if(scene.night)play('loon',next.loon,.8,{to:air,pan:between(-.6,.6),pitch:between(.95,1.03)});next.loon+=between(50,95)}
      while(next.creak<until){if(scene.at==='dock')play('creak',next.creak,.9,{to:air,pan:between(-.5,.5),pitch:between(.88,1.08)});next.creak+=between(9,21)}
    }
  }
}
