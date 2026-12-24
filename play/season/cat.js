import {$,load,save,image,draw,animate,actor,lake,skiff,clock} from './lake.js'
const c=document.querySelector('canvas').getContext('2d'),cat=image('/minnow-lab/play/season/MinnowCat.png'),state=load('cat',{count:0,end:0}),ms=[110,110,120,140,120,180,240,180,140,180,400,180,140,140,180]
let last=-5000,stretch=false,prev=-1,queued=0
const duration=ms.reduce((a,b)=>a+b,600)
function update(){
 $('count').textContent=state.count+' / 10 pets'
 $('hearts').innerHTML=Array.from({length:10},(_,i)=>'<img src="/minnow-lab/art/icons-heart.png" alt="" class="'+(i<state.count?'':'off')+'">').join('')
}
window.addEventListener('storage',e=>{if(e.key==='minnow.study.cat'&&e.newValue){Object.assign(state,JSON.parse(e.newValue));update()}})
function pet(){
 const now=performance.now(),reward=++state.count===10
 if(reward){state.end=Date.now()+600000;state.count=0;queued++}
 if(now-last>=(stretch?duration:600)){last=now;stretch=queued>0;if(stretch)queued--}
 save('cat',state);update()
}
$('pet').onclick=$('cat').onclick=pet
$('sell').onclick=()=>{$('gold').textContent=state.end>Date.now()?'110 gold · 10 from the cat':'100 gold · no bonus'}
update()
animate(t=>{
 const left=Math.ceil(Math.max(0,state.end-Date.now())/1000)
 if(prev!==left){$('buff').textContent=left?'+10% gold · '+clock(left):'Ten pets for a stretch';prev=left}
 lake(c,t);skiff(c,t);actor(c,508+Math.floor(t/125)%16,37,100)
 if(queued&&t-last>=(stretch?duration:600)){queued--;stretch=true;last=t}
 let e=t-last,f=[0,1,2,3,2,1][Math.floor(t/280)%6]
 if(e>=0&&e<600)f=[4,5,6,7,8,4][Math.floor(e/100)]
 else if(stretch){e-=600;for(let i=0;i<ms.length;i++){if(e<ms[i]){f=9+i;break}e-=ms[i]}}
 draw(c,cat,f*40,0,40,32,88,44,60,48)
})
