// Only the comparison sheet uses alternative artwork. The scene always uses Minnow.
export const lighting=['morning','sunset','moonrise']
export const styles=['current','reed','skipper','guppy']
export const title=s=>s[0].toUpperCase()+s.slice(1)
export const atlas=(style,shiny)=>'./season/'+(style==='current'
 ? (shiny?'MinnowShiny':'MinnowFish')
 : 'shoal/'+style+(shiny?'-shiny':''))+'.png'
export function stateFrom(hash,scene,records=[]){
 const [a,b,c,d,e]=hash.replace(/^#/,'').split('-')
 if(scene)return {
  light:lighting.includes(a)?a:lighting[0],place:b==='dock'?'dock':'lake',
  busy:c==='full',life:d!=='quiet'
 }
 return {
  species:records.some(r=>r.id===a)?a:'perch',style:styles.includes(b)?b:styles[0],
  shiny:c==='shiny',school:d==='school',pose:/^[0-7]$/.test(e)?+e:null
 }
}
export function encode(s){
 if(s.light)return [s.light,s.place,s.busy?'full':'few',s.life?'alive':'quiet'].join('-')
 const tag=[s.species,s.style,s.shiny?'shiny':'standard',s.school?'school':'close']
 if(s.pose!==null)tag.push(s.pose)
 return tag.join('-')
}
export function sprite(g,sheet,row,frame,x,y,size,flip=false){
 if(!sheet?.complete||!sheet.naturalWidth)return
 // A canvas that sets g.fine (art pixels per unit) draws every fish at a whole-number scale: ordinary
 // fish at 1, giants (size 1 and up) at the nearest step. Mixed or fractional scales look torn.
 const k=g.fine??1
 if(g.fine)size=size<1?1/k:Math.round(size*k)/k
 const w=Math.round(96*size*k)/k,h=Math.round(40*size*k)/k
 g.save()
 g.translate(Math.round(x*k)/k,Math.round(y*k)/k)
 if(flip)g.scale(-1,1)
 g.drawImage(sheet,(frame%8)*96,row*40,96,40,-Math.round(w/2*k)/k,-Math.round(h/2*k)/k,w,h)
 g.restore()
}
