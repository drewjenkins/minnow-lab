import {sizes,makeSchool,width,height,step,summary} from './fish-load.mjs'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true})
const fmt=n=>n.toLocaleString('en-US')
const vertex=`#version 300 es
layout(location=0) in vec4 pose;
out vec2 uv;
void main(){
 vec2 q = vec2(float(gl_VertexID & 1),float(gl_VertexID >> 1));
 vec2 p = pose.xy + (q-.5)*vec2(pose.z,abs(pose.z)*40./96.);
 gl_Position = vec4(p.x/640.-1.,1.-p.y/248.,0.,1.);
 vec2 origin = vec2(mod(pose.w,8.),floor(pose.w/8.));
 uv = (origin + q)/vec2(8.,60.);
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D art;
out vec4 outColor;
void main(){
 vec4 c=texture(art,uv);
 outColor=vec4(c.rgb*c.a,c.a);
}`
async function init(){
 if(!gl)throw Error('WebGL 2 is unavailable in this browser.')
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type)
  gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.viewport(0,0,width,height)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,768,2400)
 for(const [i,name] of ['MinnowFish','MinnowShiny'].entries()){
  const img=new Image()
  img.src='season/'+name+'.png'
  await img.decode()
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,i*1200,gl.RGBA,gl.UNSIGNED_BYTE,img)
 }
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
 gl.enable(gl.BLEND)
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,poses.byteLength,gl.DYNAMIC_DRAW)
 gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
 gl.vertexAttribDivisor(0,1)
 if(gl.getError()!==gl.NO_ERROR)throw Error('The graphics test could not load the two sprite sheets.')
}
const fishes=makeSchool(sizes.at(-1)),poses=new Float32Array(fishes.length*4)
function draw(t,n,batch){
 step(fishes,n,t,poses)
 gl.clear(gl.COLOR_BUFFER_BIT)
 if(batch){
  gl.enableVertexAttribArray(0)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,poses,0,n*4)
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)
 }else{
  gl.disableVertexAttribArray(0)
  for(let i=0;i<n*4;i+=4){
   gl.vertexAttrib4f(0,poses[i],poses[i+1],poses[i+2],poses[i+3])
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  }
 }
}
function mask(){
 const pixels=new Uint8Array(width*height*4)
 gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 return pixels
}
function verify(){
 // Compare identical poses before any timing. Never read back during a measurement.
 draw(0,count,true)
 const a=mask()
 draw(0,count,false)
 const b=mask()
 let covered=0
 for(let i=0;i<a.length;i++){
  if(a[i]!==b[i])throw Error('The two drawing methods produced different pixels.')
  if((i&3)===3&&a[i]>0)covered++
 }
 if(gl.getError()!==gl.NO_ERROR||!covered)throw Error('The drawing check failed in this browser.')
 $('cover').textContent=fmt(count)+' fish · '+(100*covered/(width*height)).toFixed(1)+'% covered'
}
const start=location.hash.slice(1).split('-')
let count=sizes.find(n=>n===Number(start[0]))||3000,batch=start[1]!=='single'
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let previous,elapsed=0,windowStart=0,frames=0,job,done=false,ready=false
const order=[true,false,false,true]
function reflect(){
 for(const b of $('sizes').children)b.setAttribute('aria-pressed',b.value===String(count))
 $('single').setAttribute('aria-pressed',!batch)
 $('batch').setAttribute('aria-pressed',batch)
 $('freeze').textContent=paused?'Resume':'Pause'
 $('run').textContent=job?'Cancel comparison':'Compare both · 10s'
 for(const b of document.querySelectorAll('button:not(#run)'))b.disabled=!!job||!ready
 $('run').disabled=!ready
 $('mode').textContent=batch?'1 draw call':fmt(count)+' draw calls'
 $('time').textContent=job?'Pass '+(job.round+1)+' / 4':paused?'Paused':''
 if(job)return
 const tag=batch?'batch':'single'
 document.title='Lake load · '+fmt(count)+' fish · '+tag
 history.replaceState(null,'','#'+count+'-'+tag)
 if(parent!==window)parent.postMessage({type:'minnow-study'},location.origin)
}
function paint(){draw(elapsed/1000,count,batch);reflect();windowStart=frames=0}
function fail(error){
 done=true;job=undefined;ready=false;reflect()
 $('result').textContent=error.message
}
for(const n of sizes){
 const b=document.createElement('button')
 b.value=String(n);b.textContent=fmt(n)
 b.onclick=()=>{
  count=n
  elapsed=0
  try{verify();$('result').textContent='Both methods drew identical pixels on frame one.';paint()}catch(e){fail(e)}
 }
 $('sizes').append(b)
}
$('freeze').onclick=()=>{paused=!paused;paint()}
$('batch').onclick=()=>{batch=true;paint()}
$('single').onclick=()=>{batch=false;paint()}
function finish(message){
 const was=job
 job=undefined
 batch=was.batch;paused=was.paused
 $('progress').style.width='0%'
 paint()
 if(message){$('result').textContent=message;return}
 const rows=was.stats.map(({intervals,costs},i)=>{
  const a=summary(intervals,costs)
  return '<tr><td>'+(i?'One batch':'Separate draws')+'</td><td>'+a.frames+'</td><td>'+a.fps.toFixed(1)+'</td><td>'+a.p95.toFixed(1)+' ms</td><td>'+a.cpu.toFixed(2)+' ms</td></tr>'
 })
 $('result').innerHTML='<table><thead><tr><th>'+fmt(count)+' fish</th><th>Frames</th><th>FPS</th><th>P95 frame</th><th>CPU per frame</th></tr></thead><tbody>'+rows.join('')+'</tbody></table><p>Both methods produced identical first frames. Times apply to this tab only.</p>'
}
$('run').onclick=()=>{
 if(job){finish('Comparison stopped.');return}
 job={batch,paused,round:0,start:0,stats:[0,1].map(()=>({intervals:[],costs:[]}))}
 paused=false;batch=order[0];reflect()
 $('result').textContent='Testing both paths twice. Keep this tab in front.'
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&job)finish('Comparison paused in background. Run it again with the tab in front.')
 previous=undefined;windowStart=frames=0
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('Graphics context lost. Reload to restart the test.'))})
function frame(now){
 if(done)return
 requestAnimationFrame(frame)
 const dt=previous===undefined?0:now-previous
 previous=now
 if(paused||document.hidden)return
 if(job){
  if(!job.start)job.start=now
  const t=now-job.start
  $('progress').style.width=((job.round+Math.min(1,t/2500))*25)+'%'
  const before=performance.now()
  draw(t/1000,count,batch)
  const cost=performance.now()-before
  if(t-dt>=500){
   const section=job.stats[Number(batch)]
   section.intervals.push(dt)
   section.costs.push(cost)
  }
  if(t>=2500){
   if(!job.stats[Number(batch)].intervals.length){finish('Too few frames for a sample. Try fewer fish.');return}
   if(++job.round===order.length){finish();return}
   batch=order[job.round];job.start=0;reflect()
  }
 }else{
  elapsed+=dt
  draw(elapsed/1000,count,batch)
  if(!windowStart)windowStart=now
  else if(++frames&&now-windowStart>=800){
   $('time').textContent=(frames*1000/(now-windowStart)).toFixed(1)+' fps'
   windowStart=now;frames=0
  }
 }
}
reflect()
init().then(()=>{
 verify()
 $('result').textContent='Both methods drew identical pixels on frame one.'
 ready=true;paint()
 requestAnimationFrame(frame)
}).catch(fail)
