import {shoreline} from './shoreline.js'
import {image,$} from './lake.js'
import {paint,sceneReady} from './living.js'

import {fleetReady,paintFleet} from './fleet.js'
import {names} from './shores/names.mjs'
const sheets=(hills,islands,cols)=>({
 hills:image('season/shores/'+hills+'.png'),islands:image('season/shores/'+islands+'.png'),cols
})
const art={
 minnow:{old:sheets('before/DistantHills','before/Landmarks',5),new:sheets('MinnowHills','MinnowIslands',5)},
 reach:{old:sheets('before/IthCypressHorizon','before/IthCypressIslets',3),new:sheets('ReachHorizon','ReachIslets',3)}
}
const g=$('lake').getContext('2d')
const selected={minnow:4,reach:2}
const hull=$('hull'),size=$('size')
let reflections=true,comparison='fleet'
let lake,style,light,active,t=0,last,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const scenery=shoreline(()=>active,()=>selected[lake])
function draw(){
 g.clearRect(0,0,480,270)
 if(style==='fleet'){
  paintFleet(g,t,{lake,landmark:selected[lake],art:active,time:light,hull:hull.selectedIndex,size:size.selectedIndex,reflections})
  return
 }
 paint(g,t,{life:true,place:'lake',light,busy:false,landing:false,scenery})
}
function tick(ms){
 if(!paused&&last!==undefined)t+=Math.min(.1,(ms-last)/1000)
 if(!paused)draw()
 last=ms
 requestAnimationFrame(tick)
}
function refresh(){
 const i=selected[lake]
 const fleet=style==='fleet'
 active=art[lake][fleet?'new':style]
 $('fleet').hidden=!fleet
 $('reflections').setAttribute('aria-pressed',String(reflections))
 if(style!=='old')comparison=style
 for(const b of document.querySelectorAll('[data-lake]'))b.setAttribute('aria-pressed',String(b.dataset.lake===lake))
 for(const b of document.querySelectorAll('[data-art]'))b.setAttribute('aria-pressed',String(b.dataset.art===style))
 if($('landmark').dataset.lake!==lake){
  $('landmark').replaceChildren(...names[lake].map((v,j)=>new Option((j+1)+' · '+v,String(j))))
  $('landmark').dataset.lake=lake
 }
 $('landmark').value=String(i)
 $('light').value=light
 $('pause').textContent=paused?'Play':'Pause'
 document.title=[lake==='minnow'?'Minnow Lake':'Cypress Reach',names[lake][i],fleet?[hull.selectedOptions[0].text,size.selectedOptions[0].text,reflections?'Reflections':'No reflections'].join(' · '):style==='new'?'New art':'Original',$('light').selectedOptions[0].text].join(' · ')
 const variant=[lake,i+1,style,light]
 if(fleet){
  variant.push(hull.value,size.value)
  if(!reflections)variant.push('dry')
 }
 const tag='#'+variant.join('-')
 if(location.hash!==tag)history.replaceState(null,'',tag)
 if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
 draw()
}
function route(){
 const [place,index,look,sky,boat,level,reflection]=location.hash.slice(1).split('-')
 lake=place==='reach'?'reach':'minnow'
 const i=Number(index)-1
 if(Number.isInteger(i)&&i>=0&&i<names[lake].length)selected[lake]=i
 style=['old','new','fleet'].includes(look)?look:'fleet'
 if(style==='fleet'){
  hull.value=['pine','cabin'].includes(boat)?boat:'cedar'
  size.value=/^[1-5]$/.test(level)?level:'1'
  reflections=reflection!=='dry'
 }
 light=['moonrise','sunset'].includes(sky)?sky:'morning'
 refresh()
}
function shift(n){
 const count=names[lake].length
 selected[lake]=(selected[lake]+n+count)%count
 refresh()
}
try{
 const images=Object.values(art).flatMap(pair=>Object.values(pair).flatMap(s=>[s.hills,s.islands]))
 await Promise.all([sceneReady(),fleetReady(),...images.map(i=>i.decode())])
 $('status').textContent=''
 route()
 for(const b of document.querySelectorAll('[data-lake]'))b.onclick=()=>{lake=b.dataset.lake;refresh()}
 for(const b of document.querySelectorAll('[data-art]'))b.onclick=()=>{style=b.dataset.art;refresh()}
 $('prev').onclick=()=>shift(-1)
 $('next').onclick=()=>shift(1)
 $('landmark').onchange=e=>{selected[lake]=Number(e.target.value);refresh()}
 $('light').onchange=e=>{light=e.target.value;refresh()}
 hull.onchange=size.onchange=refresh
 $('reflections').onclick=()=>{reflections=!reflections;refresh()}
 $('pause').onclick=()=>{paused=!paused;refresh()}
 addEventListener('hashchange',route)
 addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}
  if(e.code==='KeyB'&&!e.repeat){style=style==='old'?comparison:'old';refresh()}
 })
 requestAnimationFrame(tick)
}catch(err){
 $('status').textContent='Scenery could not load. Reload to try again.'
 console.error(err)
}
