import {$,load,save,image,draw,animate,actor,lake,skiff} from './lake.js'
const c=document.querySelector('canvas').getContext('2d'),bag=image('dock-purse'),volume=load('mix',[80,75,45]),songs={'01':'First Cast','02':'Otis, Keep the Change','03':'Fireflies on Cypress Reach'}
let ac,master,music,fx,musicNode,pull,prev=0,toss=-5000,playing=0,version=0,fxVersion=0
const cache=new Map(),active=new Set()
function access(){
 if(!ac){ac=new AudioContext();master=ac.createGain();music=ac.createGain();fx=ac.createGain();master.connect(ac.destination);music.connect(master);fx.connect(master);levels()}
 if(ac.state==='suspended')ac.resume()
}
function levels(){if(ac)[master,fx,music].forEach((node,i)=>node.gain.setTargetAtTime((volume[i]/100)*(i===2?.35:1),ac.currentTime,.015))}
$('vol').innerHTML=['Master','Effects','Music'].map((k,i)=>'<label class="control">'+k+' Volume<output>'+volume[i]+'%</output><input type="range" min="0" max="100" value="'+volume[i]+'"></label>').join('')
document.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{volume[i]=+el.value;el.previousElementSibling.value=el.value+'%';save('mix',volume);levels()})
async function clip(id){
 if(!cache.has(id))cache.set(id,fetch(['WetPop','Loops'].includes(id)?'/minnow-lab/play/season/'+id+'.wav':'/minnow-lab/sound/audio/'+id+(songs[id]?'.flac':'.wav')).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(e=>{cache.delete(id);throw e}))
 return cache.get(id)
}
function start(buffer,bus,loop=false,scale=1){
 const n=ac.createBufferSource();n.buffer=buffer;n.loop=loop;const gain=ac.createGain();gain.gain.value=scale;n.connect(gain).connect(bus);active.add(n);n.onended=()=>active.delete(n);n.start();return n
}
const report=s=>$('report').textContent=s
function error(){report('Audio unavailable. Tap to retry.')}
const press=(attr,id)=>document.querySelectorAll('[data-'+attr+']').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset[attr]===id)))
async function song(id){
 access();if(id===playing){stopMusic();return}
 const check=++version;report('Loading '+songs[id]+'…')
 try{const b=await clip(id);if(version!==check)return
 musicNode?.stop();musicNode=start(b,music,true);playing=id;press('song',id);report(songs[id]+' · looping')
 }catch{error()}
}
function stopMusic(){++version;musicNode?.stop();musicNode=null;playing=0;press('song','');report('Music stopped')}
function stopAll(){stopMusic();++fxVersion;toss=-5000;for(const n of active)n.stop();pull=null;press('bag','');report('Sound stopped')}
$('stop').onclick=stopAll
$('joins').onclick=async()=>{
 access();stopAll();const check=version;report('Loading the loop comparison…')
 try{
  const b=await clip('Loops');if(check!==version)return
  musicNode=start(b,music);report('Lake · Market · Cypress')
  musicNode.addEventListener('ended',()=>{if(check===version){musicNode=null;report('Loop comparison finished')}})
 }catch{if(check===version)error()}
}
async function effect(id){
 access();const check=fxVersion
 try{let b=await clip(id);if(check!==fxVersion)return
 if(id.startsWith('Purse')){const myToss=toss=performance.now();await new Promise(resolve=>setTimeout(resolve,590));if(check!==fxVersion||myToss!==toss)return}
 if(id.startsWith('reel')||id==='multi3'){pull?.stop();pull=start(b,fx,false,.60)}else start(b,fx,false,id.startsWith('Purse')?.52:id.startsWith('dock')?.38:.72)
 }catch{error()}
}
document.querySelectorAll('[data-song]').forEach(n=>n.onclick=()=>song(n.dataset.song))
function singleCatch(){
 effect('WetPop')
 if(pull&&active.has(pull))return
 const check=fxVersion
 clearTimeout(singleCatch.timer)
 singleCatch.timer=setTimeout(()=>{if(check===fxVersion)$('reel').click()},34)
}
document.querySelectorAll('[data-clip]').forEach(n=>n.onclick=()=>{if(n.dataset.clip==='hook3')singleCatch();else{if(n.dataset.clip==='multi3')clearTimeout(singleCatch.timer);effect(n.dataset.clip)}})
document.querySelectorAll('[data-bag]').forEach(n=>n.onclick=()=>{press('bag',n.dataset.bag);effect('Purse'+n.dataset.bag)})
$('reel').onclick=()=>{let i=prev;do{i=2+Math.floor(Math.random()*3)}while(i===prev);prev=i;effect('reel'+i);report('Pull '+(i-1)+' of 3')}
window.addEventListener('pagehide',stopAll)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()})
animate(t=>{
 lake(c,t);const q=Math.max(0,(t-toss)/590)
 actor(c,q<1?444+Math.min(15,Math.floor(q*16)):508+Math.floor(t/125)%16,113,100,q<1)
 skiff(c,t)
 if(q<1.15)draw(c,bag,Math.round(127+107*Math.min(1,q)),Math.round(74-40*Math.sin(Math.min(1,q)*Math.PI)-1*q))
})
