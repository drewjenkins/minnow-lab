export const shoreline=(sheet,selection)=>({
 hills(g,t,h){
  const active=sheet(),x=-Math.floor(t*3)%768
  g.drawImage(active.hills,x,h-68)
  if(x+768<480)g.drawImage(active.hills,x+768,h-68)
 },
 island(g,t,h){
  const active=sheet(),i=selection(),x=231+Math.round(17*Math.cos(t*.24)),y=h-50
  const sx=i%active.cols*224,sy=Math.floor(i/active.cols)*72
  // Reflect just the selected cell. Ripple offsets stay on the scene's pixel grid.
  g.save()
  for(let j=0;j<30;j++){
   g.globalAlpha=.48*(1-j/30)
   const d=Math.round(Math.sin(t*2+j*1.3)*(1+j*.18)+Math.sin(j*.65-t))
   g.drawImage(active.islands,sx,sy+65-j,224,1,x+d,y+66+j,224,1)
  }
  g.restore()
  g.drawImage(active.islands,sx,sy,224,72,x,y,224,72)
 }
})
