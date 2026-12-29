// Small scenes to press by hand, for the feel guide. The part after # picks one, such as try.html#push.
// The pictures come from the game. How they move is drawn here, to show a rule, and is not the game's own code.
const page=document.querySelector('canvas'),g=page.getContext('2d'),nav=document.querySelector('nav')
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,W=640,H=360
const load=name=>new Promise(done=>{const x=new Image();x.onload=()=>done(x);x.src=name+'.png'})
const [water,lake,before,after,purse,coin,fish]=await Promise.all(['water','lake','chart-before','chart-after','purse','coin','fish'].map(load))
await document.fonts.load('700 24px Minnow').catch(()=>0)
const clamp=x=>Math.min(1,Math.max(0,x)),out=x=>1-(1-clamp(x))**3,mix=(a,b,t)=>a+(b-a)*t
// The same small differences every time, so right and wrong can be compared.
let seed=1
const some=()=>(seed=seed*16807%2147483647)/2147483647

let bits=[],now=0,last=0,running=false,scene,rest=0
const spray=(x,y,many,push,color='#c9f6ee')=>{for(let i=0;i<many;i++){const a=-Math.PI/2+(some()-.5)*2.1,v=push*(.45+some()*.75);bits.push({x:x+(some()-.5)*14,y,u:Math.cos(a)*v,v:Math.sin(a)*v,at:now,life:380+some()*320,size:some()<.35?6:3,color,pull:.0009})}}
const sparks=(x,y,many,push,color)=>{for(let i=0;i<many;i++){const a=i/many*Math.PI*2;bits.push({x,y,u:Math.cos(a)*push,v:Math.sin(a)*push,at:now,life:420,size:3,color,pull:0})}}
function drawBits(dt){
 bits=bits.filter(b=>now-b.at<b.life)
 for(const b of bits){b.v+=b.pull*dt;b.x+=b.u*dt;b.y+=b.v*dt;if(!b.pull){b.u*=.94;b.v*=.94}
  g.globalAlpha=clamp((b.life-(now-b.at))/160);g.fillStyle=b.color;g.fillRect(Math.round(b.x/3)*3,Math.round(b.y/3)*3,b.size,b.size)}
 g.globalAlpha=1
}
function words(text,x,y,size,color='#fff0c9',align='left'){
 g.font=`700 ${size}px Minnow`;g.textAlign=align;g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#30243c';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y)
}
const pale=document.createElement('canvas');pale.width=96;pale.height=40
function swim(kind,x,y,{turn=0,size=2,white=false,frame=0}={}){
 let from=fish,sx=frame%2*96,sy=kind*40
 if(white){const p=pale.getContext('2d');p.globalCompositeOperation='source-over';p.clearRect(0,0,96,40);p.drawImage(fish,sx,sy,96,40,0,0,96,40);p.globalCompositeOperation='source-atop';p.fillStyle='#f4fffbd0';p.fillRect(0,0,96,40);from=pale;sx=sy=0}
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(turn);g.scale(size,size);g.drawImage(from,sx,sy,96,40,-48,-20,96,40);g.restore()
}

// Fish on their way from the water into the boat. Weight is 0 to 1 and decides how much of everything there is.
const line={x:358,y:286},deck={x:186,y:196}
let lifts=[],push=null,still=0,prices=[]
function lift({weight,kind,count=1,price,feel=weight,each=false}){lifts.push({weight,feel,kind,count,price,each,at:now,up:false,down:0})}
function drawLake(view){
 let x=0,y=0
 if(push&&!calm){const t=now-push.at;if(view.shake){if(t<520){x=Math.round((some()-.5)*18*push.feel);y=Math.round((some()-.5)*18*push.feel)}}else y=-Math.round(8*push.feel*(t<50?t/50:1-out((t-50)/260)))}
 g.save();g.translate(x,y);g.drawImage(lake,-8,-8)
 for(const l of lifts){
  const t=now-l.at,rise=150
  if(t>=rise&&!l.up){l.up=true;spray(line.x,line.y,Math.round(6+34*l.feel),.13+.2*l.feel);if(l.feel>.5){push={at:now,feel:l.feel};if(!view.shake)still=calm?0:15+55*l.feel}}
  for(let i=0;i<l.count;i++){
   const s=t-rise-i*(l.each?240:Math.min(24,240/l.count)),size=1+l.weight
   if(s<0){if(!i)swim(l.kind,line.x,mix(line.y+90,line.y,clamp(t/rise)),{turn:Math.PI/2,size});continue}
   if(l.each&&i&&s<20&&l.burst!==i){l.burst=i;spray(line.x,line.y,18,.24);sparks(line.x,line.y-30,10,.2,'#ffe58c')}
   const k=s/270
   if(k<1)swim(l.kind,mix(line.x,deck.x+i%3*14,k),mix(line.y,deck.y,k)-Math.sin(k*Math.PI)*(46+30*l.weight),{turn:(1-k)*Math.PI/2,size:size*(1+.2*l.feel*(1-k)),white:s<34&&l.feel>.15&&(!i||l.each)&&!calm})
   else if(l.down<=i){l.down=i+1;if(i<5||l.each)spray(deck.x+i%3*14,deck.y+4,Math.round(3+9*l.feel),.08+.1*l.feel);if(l.each)prices.push({text:l.price,x:410+some()*60,y:200-i%5*26,at:now,size:24});else if(!i)prices=[{text:l.price,x:410,y:200,at:now,size:22+14*l.feel}]}
  }
 }
 drawBits(view.dt);g.restore()
 prices=prices.filter(p=>now-p.at<1300)
 for(const p of prices){const t=now-p.at;g.globalAlpha=clamp((1300-t)/250);g.drawImage(coin,p.x-34,p.y-p.size*.85-4,30,30);words(p.text,p.x,p.y-8*out(t/300),p.size,'#ffd35a')}
 g.globalAlpha=1
}

// The gauge beside the line. The marker goes up once in a second.
function gauge(x,label,k,done){
 g.fillStyle='#14283a';g.fillRect(x,40,34,250);g.fillStyle='#24445a';g.fillRect(x+6,46,22,238);g.fillStyle='#5fe39a';g.fillRect(x+6,108,22,48)
 const y=Math.round((284-238*k)/3)*3;g.fillStyle='#fff8d9';g.fillRect(x-6,y-3,46,6)
 for(let i=0;i<5;i++)g.fillRect(x-24+i*3,y-15+i*3,3,30-i*6)
 words(label,x+17,322,24,done?'#ffe58c':'#fff0c9','center')
}

const lakeScene=(list,view={})=>({view,buttons:list.map(([name,...steps])=>[name,()=>{for(const [wait,l] of steps)later(wait,()=>lift(l))}]),draw(dt){drawLake({...view,dt})}})
const small={weight:0,kind:0,price:'+4'},big={weight:1,kind:4,price:'+186'},net=x=>({weight:.45,feel:x,kind:2,count:12,price:'+240'})
let waits=[],start=-1e9
const later=(ms,run)=>waits.push([now+ms,run])

const bite=delay=>({buttons:[['Pull',()=>{start=now+delay;later(delay,()=>{sparks(320,206,14,.26,'#e6fff6')})}]],draw(dt){
 g.drawImage(water,0,0,W,H)
 const t=now-start,live=t>=0&&t<900,jerk=live?Math.exp(-t/130)*Math.cos(t/42):0,x=320+jerk*5,y=214-jerk*30
 g.strokeStyle='#fff8e6';g.lineWidth=3;g.beginPath();g.moveTo(320,0)
 g.quadraticCurveTo(live?320+jerk*12:334,(y-90)/2,x,y-66);g.stroke()
 swim(4-1,x,y,{turn:Math.PI/2,size:2,white:live&&t<34&&!calm,frame:Math.floor(now/110)});drawBits(dt)
}})
const gauges=(names,marker)=>({buttons:[['Pull',()=>{start=now}]],draw(){
 g.drawImage(water,0,0,W,H);const t=now-start
 names.forEach((name,i)=>{const k=marker(t,i);gauge(W/2-17+(i-(names.length-1)/2)*170,name,start<0?0:k,k>=1)})
}})
const cost=600,had=900
const chart={buttons:[['Buy',()=>{start=now;for(let i=0;i<6;i++)later(330+i*55,()=>{sparks(338,132,5,.12+i*.02,'#ffe58c')});later(640,()=>sparks(338,132,16,.3,'#fff8d9'))}]],draw(dt){
 const t=now-start,done=t>640&&start>=0
 g.drawImage(done?after:before,0,0)
 // The island gives a little for each coin and jumps for the last.
 if(start>=0&&t<1100){const hit=t>640?1+.28*Math.exp(-(t-640)/120)*Math.cos((t-640)/55):t>330?1+.05*Math.sin((t-330)/55*Math.PI*2):1;const s=78;g.drawImage(done?after:before,338-s/2,132-s/2,s,s,338-s*hit/2,132-s*hit/2,s*hit,s*hit)}
 g.drawImage(purse,10,10,174,81)
 const gold=start<0?had:Math.round(mix(had,had-cost,out((t-60)/620)));g.fillStyle='#fcd98a';g.fillRect(96,32,76,34)
 g.font='700 30px Minnow';g.textAlign='left';g.fillStyle='#30243c';g.fillText(gold,99,60)
 if(start>=0)for(let i=0;i<6;i++){const k=clamp((t-i*55)/330);if(k>0&&k<1)g.drawImage(coin,mix(52,323,k),mix(34,117,k)-Math.sin(k*Math.PI)*(40+i*7),30,30)}
 drawBits(dt)
}}
const scenes={
 now:bite(0),late:bite(150),count:chart,
 one:lakeScene([['Land a full net',[0,net(.7)]]]),each:lakeScene([['Land a full net',[0,{...net(.7),each:true,price:'+20'}]]]),
 weight:lakeScene([['Small fish',[0,small]],['Big fish',[0,big]]]),same:lakeScene([['Small fish',[0,{...small,feel:1}]],['Big fish',[0,big]]]),
 earned:lakeScene([['Land three full nets',[0,net(.4)],[1100,net(.4)],[2200,{...net(1),count:14,kind:4,weight:.8,price:'+610'}]]]),always:lakeScene([['Land three full nets',[0,net(1)],[1100,net(1)],[2200,{...net(1),count:14,kind:4,weight:.8,price:'+610'}]]]),
 push:lakeScene([['Land a big fish',[0,big]]]),shake:lakeScene([['Land a big fish',[0,big]]],{shake:true}),
 steady:gauges(['16 m','64 m'],t=>clamp(t/1000)),rushed:gauges(['16 m','64 m'],(t,i)=>clamp(t/(i?420:1000))),
 smooth:gauges(['16 m'],t=>clamp(t/1000)),stuck:gauges(['16 m'],t=>clamp((t-Math.min(150,Math.max(0,t-330))-Math.min(150,Math.max(0,t-820)))/1000))
}

function frame(time){
 let dt=Math.min(50,time-last);last=time
 if(still>0){const used=Math.min(still,dt);still-=used;dt-=used}
 now+=dt
 for(const w of waits.filter(w=>w[0]<=now)){waits.splice(waits.indexOf(w),1);w[1]()}
 lifts=lifts.filter(l=>now-l.at<4200)
 g.imageSmoothingEnabled=false;scene.draw(dt)
 // Nothing moves between two presses, so nothing is drawn either.
 if(now>rest&&!waits.length&&!bits.length&&!prices.length){running=false;if(scene===chart){start=-1e9;scene.draw(0)}return}
 requestAnimationFrame(frame)
}
function press(run){
 bits=[];prices=[];lifts=[];waits=[];push=null;still=0;seed=7;start=-1e9;run();rest=now+(scene===chart?2400:1500)
 // The first picture that shows an answer is the very next one.
 if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}
}
function show(){
 scene=scenes[location.hash.slice(1)]||scenes.now;now=0;start=-1e9;bits=[];lifts=[];prices=[];waits=[]
 nav.replaceChildren(...scene.buttons.map(([name,run])=>{const b=document.createElement('button');b.textContent=name;b.addEventListener('pointerdown',()=>press(run));b.addEventListener('click',e=>{if(!e.detail)press(run)});return b}))
 g.imageSmoothingEnabled=false;scene.draw(0)
}
addEventListener('hashchange',show);show()
