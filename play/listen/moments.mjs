// The page's list. Each row plays the same events through the current sound and the improved one.
// [seconds, event, details]. A place comes first, so notes know the key of the song.
const one={n:1,p:0,s:0,r:0,big:0},lift=(t,d)=>[[t,'reel'],...(d.p?[[t+.5,'perfect']]:[]),[t+.54,'landed',{...one,...d}]]
const every=(n,gap,f)=>Array.from({length:n},(_,i)=>f(i*gap,i)).flat()
export const moments=[
  {id:'bite',title:'A bite',text:'Silent today. New: a tiny bubble, soft enough for hundreds.',events:every(4,.7,t=>[[t,'bite']])},
  {id:'splash',title:'Hook hits the water',text:'The splash now lands with the picture. Today it peaks a tenth of a second late.',events:every(3,1,t=>[[t,'splash']])},
  {id:'reel',title:'Reeling',text:'A lower, rounder tick. Today four fifths of the reel is high hiss.',events:every(3,1,t=>[[t,'reel'],[t+.62,'dropped']]).filter(e=>e[1]!=='dropped')},
  {id:'catch',title:'One fish',text:'The wood pop you approved, with a little weight under it and a wet edge.',events:every(4,1.3,t=>lift(t,{}))},
  {id:'heavy',title:'A heavy fish',text:'Deeper and longer than a small one. Today every fish sounds the same.',events:every(2,1.7,t=>lift(t,{big:1}))},
  {id:'perfect',title:'Perfects in a row',text:'Each Perfect plays the next note of a short tune, in key with the music. A miss starts it over.',events:every(8,1.25,t=>lift(t,{p:1}))},
  {id:'net',title:'A net of five',text:'The pops tumble in unevenly. Today they climb the same steps every time.',events:every(3,1.8,t=>lift(t,{n:5,p:1}))},
  {id:'rush',title:'Ten nets, fast',text:'The one to judge for tired ears. New: it gets quieter as catches pile up and never repeats a take back to back.',events:every(10,1.5,(t,i)=>[[t,'splash'],[t+.4,'bite'],...lift(t+.7,{n:5,p:+(i%4!==2),big:+(i%5===3)})])},
  {id:'shiny',title:'A shiny, then a record',text:'Two glints for a shiny, three rising notes for a record. Today both are a plain pop.',events:[...lift(0,{s:1}),...lift(1.9,{r:1})]},
  {id:'drop',title:'The one that slipped',text:'A low plop. Silent today.',events:[[0,'reel'],[.4,'dropped']]},
  {id:'giant',title:'The giant',text:'The music steps back when it arrives, and landing it is an event.',events:[[0,'met'],[3.4,'giant',{won:1}]],music:true},
  {id:'chest',title:'Treasure',text:'A wooden thud, coins and a harp.',events:[[0,'chest']]},
  {id:'level',title:'Level up, then the season goal',text:'Silent today. Short phrases on the instruments from the songs.',events:[[0,'level'],[2.6,'goal']],music:true},
  {id:'sale',title:'Three sales',text:'A bigger sale gets a heavier purse and one more note. 120g, 1,800g, then 13,000g.',at:'dock',events:[[0,'sold',{total:120}],[1.6,'sold',{total:1800}],[3.3,'sold',{total:13000}]]},
  {id:'buy',title:'Buying upgrades',text:'A wooden click. Silent today.',at:'dock',events:every(4,.42,t=>[[t,'bought']])},
  {id:'dock',title:'Leaving and coming home',text:'Boards and a push of water on the way out, a soft bump on the way in.',at:'dock',events:[[0,'left'],[2.4,'docked']]},
  {id:'cat',title:'Petting the cat',text:'The first purr, made from noise. It sounded a bit fake, so real ones are at the top of the page.',at:'dock',events:[[0,'petted'],[1.2,'petted'],[2.4,'lucky']]}
]
// Longer listening. Places change at their time.
export const places=[
  {id:'lake-air',title:'On the lake by day',text:'Small waves lap one at a time, with a bird now and then. Today it is steady filtered noise.',quiet:true,seconds:40,moves:[[0,{at:'lake'}]]},
  {id:'dock-air',title:'At the dock',text:'Closer, smaller water and a board that creaks.',quiet:true,seconds:40,moves:[[0,{at:'dock'}]]},
  {id:'night-air',title:'Night',text:'Crickets, a far-off frog and, rarely, a loon. Today the lake sounds the same day and night.',quiet:true,seconds:60,moves:[[0,{at:'lake',night:true}]]},
  {id:'rain-air',title:'Rain',text:'Soft drops on water. Today it is hiss, and louder than the music.',quiet:true,seconds:30,moves:[[0,{at:'lake',rain:true}]]},
  {id:'return',title:'Out and back, twice',text:'Today a song starts from its first note every time you leave or come home. New: it carries on near where it stopped.',seconds:84,moves:[[0,{at:'dock'}],[14,{at:'lake'}],[36,{at:'dock'}],[50,{at:'lake'}],[72,{at:'dock'}]],events:[[14,'left'],[35.4,'docked'],[50,'left'],[71.4,'docked']]},
  {id:'rest',title:'The tune takes a rest',text:'A minute and a half on the lake. New: the melody drops out for a phrase now and then, so the song wears more slowly.',seconds:95,moves:[[0,{at:'lake'}]]}
]
