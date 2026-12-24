import {$,image,draw,animate,skiff} from './lake.js'
const data=await fetch('season/wildlife.json').then(r=>r.json()),fish=data.school.records,birds=data.birds.records
let time=0,paused=false,last=performance.now()
$('pause').onclick=()=>{$('pause').textContent=(paused=!paused)?'Resume':'Pause'}
const flock=location.hash==='#sky',screen=$('screen'),ctx=el=>{const c=el.getContext('2d');c.imageSmoothingEnabled=false;return c}
window.addEventListener('hashchange',()=>location.reload())
function tick(f){animate(t=>{if(!paused)time+=Math.min(100,t-last);last=t;f(time)})}
if(!flock){
 const views=['/minnow-lab/art/standard.png','/minnow-lab/art/shiny.png','/minnow-lab/play/season/MinnowFish.png','/minnow-lab/play/season/MinnowShiny.png'].map(image)
 let cur=Math.max(0,fish.findIndex(x=>x.id===location.hash.slice(1).split('-')[0])),shiny=location.hash.endsWith('-shiny'),old=false
 screen.innerHTML='<section><div class="bar"><div class="actions"><button id="prev" aria-label="Previous fish">‹</button><button id="next" aria-label="Next fish">›</button></div><div class="actions"><button id="normal">Standard</button><button id="shiny">Shiny</button></div></div><div class="pair"><div><strong>Original</strong><canvas id="before" width="96" height="40"></canvas></div><div><strong>Minnow</strong><canvas id="after" width="96" height="40"></canvas></div></div></section><div class="bar" style="color:#fff0c9"><h2>All 30 species</h2><button id="compare">Show originals below</button></div><div class="pond"></div>'
 const a=ctx($('before')),b=ctx($('after')),set=i=>{cur=(i+30)%30;const v=fish[cur];$('title').textContent=v.name;history.replaceState(null,'','#'+v.id+(shiny?'-shiny':''));$('normal').setAttribute('aria-pressed',!shiny);$('shiny').setAttribute('aria-pressed',shiny);cards.forEach(({bt},j)=>bt.setAttribute('aria-pressed',j===cur))}
 const cards=fish.map((v,i)=>{let bt=document.createElement('button');bt.innerHTML='<canvas width="96" height="40"></canvas><span>'+v.name+'</span>';bt.onclick=()=>{set(i);window.scrollTo(0,0)};screen.querySelector('.pond').append(bt);return {bt,c:ctx(bt.firstChild)}})
 $('prev').onclick=()=>set(cur-1);$('next').onclick=()=>set(cur+1)
 $('normal').onclick=()=>{shiny=false;set(cur)};$('shiny').onclick=()=>{shiny=true;set(cur)}
 $('compare').onclick=()=>{$('compare').textContent=(old=!old)?'Show Minnow below':'Show originals below'}
 set(cur)
 function frame(c,i,t,m){c.clearRect(0,0,96,40);draw(c,views[m+Number(shiny)],Math.floor(t/125)%8*96,i*40,96,40,0,0,96,40)}
 tick(t=>{frame(a,cur,t,0);frame(b,cur,t,2);cards.forEach(({c},i)=>frame(c,i,t+i*273,old?0:2))})
}else{
 $('title').textContent='Behind the boat'
 screen.innerHTML='<canvas width="560" height="206" id="sky"></canvas><section class="stack"><div class="bar"><h2>Flight paths</h2><div class="actions"><button id="gull">Gull</button><button id="king">Kingfisher</button><button id="geese">Geese</button></div></div><p>The three flights play back to back for review. In the game, long gaps keep the water quiet. The birds fly behind the boat and stay out of the catch zone.</p></section><section id="flock"></section>'
 const c=ctx($('sky')),atlas=image('/minnow-lab/play/season/MinnowBirds.png'),sky=image('dock-sky'),ridge=image('dock-mountains'),water=image('dock-water')
 const panes=birds.map(v=>{const e=document.createElement('div');e.innerHTML='<canvas width="40" height="32"></canvas><b>'+v.name+'</b>';$('flock').append(e);return ctx(e.firstChild)})
 const wing=(g,id,x,y,t,z=1)=>{let step=Math.floor(t*birds[id].fps/1000),i=id===2?Math.min(step,7):step%8;draw(g,atlas,i*40,id*32,40,32,Math.round(x-20*z),Math.round(y-16*z),Math.round(40*z),Math.round(32*z))}
 let cycle=0
 ;['gull','king','geese'].forEach((k,i)=>$(k).onclick=()=>{time=[0,6000,11000][i];paused=false;$('pause').textContent='Pause'})
 tick(t=>{let s=t%18500;draw(c,sky,0,-12);draw(c,ridge,0,66);draw(c,water,5,0,470,92,0,128,560,100)
 for(let i=0;i<35;i++){c.fillStyle='#bee9da9c';c.fillRect((17*i+Math.floor(t/145))%560,131+(i*13)%72,3+i%9,1)}
 if(s<6000)wing(c,0,580-s*.101,52+11*Math.sin(s/1350),t)
 else if(s<11000){let u=s-6000,q=(u-2800)/610
 if(q<0)wing(c,1,580-u*.126,86+Math.sin(u/510)*7,u)
 else if(q<1)wing(c,2,227-q*53,81+q*q*62,q*650)
 else if(q<1.4){c.fillStyle='#d2f1e6';for(let k=-2;k<=2;k++)c.fillRect(174+k*12*(q-1),144-25*Math.sin((q-1)*7)/(1+Math.abs(k))|0,3,2)}
 else wing(c,1,174-(u-3654)*.15,142-Math.min(72,(u-3654)*.1),u)}
 else for(let k=-2;k<=2;k++)wing(c,3,584-(s-11000)*.094+Math.abs(k)*29,46+k*12+Math.sin(t/1030)*4,t+k*157,.76)
 skiff(c,t,316,161)
 const next=s<6000?1:s<11000?2:3
 if(cycle!==next){cycle=next;['gull','king','geese'].forEach((k,i)=>$(k).setAttribute('aria-pressed',cycle===i+1))}
 panes.forEach((v,i)=>{v.clearRect(0,0,40,32);wing(v,i,20,16,i===2?t%1150:t)})})
}
