// What the game plays today, copied from game/src/shell/sound.ts, cues.ts and ambience.ts at commit 7587ba7.
// It takes times on the audio clock, so the same code plays live and renders to a file.
export const files={splash:'splash3',catch:'CatchPopApproved',purse:'Purse1',reel:'reel2',dock:'Minnow02',lake:'Minnow01',night:'Minnow03'}
export function before(audio,out,clips){
  const effects=audio.createGain(),songs=audio.createGain()
  effects.gain.value=.8**2;songs.gain.value=.55**2
  effects.connect(out);songs.connect(out)
  const air=ambience(audio,effects)
  let reel=null,playing=null
  function play(name,t,volume,pitch=1){
    const source=audio.createBufferSource(),level=audio.createGain()
    source.buffer=clips[files[name]];source.playbackRate.value=pitch;level.gain.value=volume
    source.connect(level).connect(effects);source.start(t)
    if(name==='reel')reel=source
  }
  const hush=t=>{reel?.stop(t);reel=null}
  return {
    // Every change of song starts it from the top.
    place(t,{at,night,rain}){
      air.water.gain.setTargetAtTime(at==='lake'?.5:.3,t,.6)
      air.rain.gain.setTargetAtTime(rain?.22:0,t,.8)
      const name=night?'night':at
      if(playing?.name===name)return
      if(playing){playing.gain.gain.setTargetAtTime(0,t,.4);playing.source.stop(t+2.2)}
      const source=audio.createBufferSource(),gain=audio.createGain()
      source.buffer=clips[files[name]];source.loop=true
      gain.gain.setValueAtTime(0,t);gain.gain.setTargetAtTime(1,t,.5)
      source.connect(gain).connect(songs);source.start(t)
      playing={name,source,gain}
    },
    event(t,type,d={}){
      if(type==='left')play('splash',t,.3)
      if(type==='reel'){hush(t);play('reel',t,.3)}
      if(type==='splash')play('splash',t,.35)
      if(type==='sold')play('purse',t,.5)
      if(type==='chest'){hush(t);play('purse',t+.2,.5,1.15)}
      if(type==='met'){hush(t);play('splash',t,.5,.7)}
      if(type==='giant'){if(d.won)for(let i=0;i<5;i++)play('catch',t+i*.09,.5,2**(i/6));else play('splash',t,.5,.75)}
      if(type!=='landed')return
      hush(t)
      const n=Math.min(8,d.n)
      for(let i=0;i<n;i++)play('catch',t+i*.045,n>1?.38:.55,(d.p?1.12:1)*2**(i/12))
    },
    ahead(){}
  }
}
function noise(audio,seconds,soft){
  const buffer=audio.createBuffer(1,audio.sampleRate*seconds,audio.sampleRate),data=buffer.getChannelData(0),fade=audio.sampleRate/2
  let last=0
  for(let i=0;i<data.length;i++){const white=Math.random()*2-1;data[i]=soft?(last=last*.97+white*.09):white*.35}
  for(let i=0;i<fade;i++)data[i]=data[i]*(i/fade)+data[data.length-fade+i]*(1-i/fade)
  const source=audio.createBufferSource()
  source.buffer=buffer;source.loop=true;source.loopEnd=seconds-.5;source.start()
  return source
}
function ambience(audio,out){
  const water=audio.createGain(),rain=audio.createGain()
  water.gain.value=rain.gain.value=0
  water.connect(out);rain.connect(out)
  for(const [hz,every] of [[260,5.3],[480,3.7],[900,7.9]]){
    const band=audio.createBiquadFilter(),swell=audio.createGain(),wave=audio.createOscillator(),depth=audio.createGain()
    band.type='bandpass';band.frequency.value=hz;band.Q.value=.9
    swell.gain.value=.24;depth.gain.value=.18;wave.frequency.value=1/every
    wave.connect(depth).connect(swell.gain);wave.start()
    noise(audio,7,true).connect(band).connect(swell).connect(water)
  }
  const hiss=audio.createBiquadFilter()
  hiss.type='highpass';hiss.frequency.value=1800
  noise(audio,5,false).connect(hiss).connect(rain)
  return {water,rain}
}
