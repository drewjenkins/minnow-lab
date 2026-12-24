export const $=id=>document.getElementById(id)
export const image=id=>{const i=new Image();i.src=id.includes('/')?id:'/minnow-lab/art/'+id+'.png';return i}
export const atlas=image('crew'),boat=image('dock-hull')
const bg=['dock-sky','dock-mountains','dock-water','dock-pier'].map(image)
export function draw(c,img,...args){if(img.complete&&img.naturalWidth)c.drawImage(img,...args)}
export function actor(c,i,x,y,mirror=false){c.save();c.translate(Math.round(x),Math.round(y));if(mirror)c.scale(-1,1);draw(c,atlas,i%34*52,Math.floor(i/34)*60,52,60,-26,-60,52,60);c.restore()}
export function lake(c,t,dock=true){
 c.imageSmoothingEnabled=false
 c.fillStyle='#8dcfd8';c.fillRect(0,0,320,120)
 draw(c,bg[0],60,10,440,141,0,0,320,98)
 draw(c,bg[1],0,18,320,55)
 draw(c,bg[2],0,54,320,102)
 for(let j=0;j<32;j++){c.fillStyle=j%4?'#7de9d47a':'#ffe49cb0';c.fillRect(((j*67+Math.floor(t/180)*(j%3+1)/2)|0)%320,58+j*23%59,2+j%9,1)}
 if(dock)draw(c,bg[3],-196,89)
}
export function skiff(c,t,x=246,y=101){
 const o=Math.round(1.3*Math.sin(t*.002))
 actor(c,524+Math.floor(t/125)%16,x,y+o+3,true)
 draw(c,boat,x-51,y-8+o)
}
export function animate(f){const loop=t=>{if(!document.hidden)f(t);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
export function load(key,d){try{return JSON.parse(localStorage.getItem('minnow.study.'+key))??d}catch{return d}}
export function save(key,v){try{localStorage.setItem('minnow.study.'+key,JSON.stringify(v))}catch{}}
export const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
