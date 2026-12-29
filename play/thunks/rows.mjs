// What the Thunks page plays. The sounds are rendered by lab/listen/thunks.mjs, from the game's own code.
export const styles=[
  {id:'before',name:'Before',text:'The old sounds, now timed to land with the fish.'},
  {id:'deck',name:'Deck',text:'Boots on a wooden deck. Dry, woody and short.'},
  {id:'drum',name:'Drum',text:'A ship’s drum. Round and deep, with a longer tail.'},
  {id:'crunch',name:'Crunch',text:'A drop into the deep with a gritty edge. The roughest of the three.'}
]
export const rows=[
  {id:'cast',pick:'cast',title:'The cast',text:'He throws, and the hook hits the water. Three times.',seconds:4},
  {id:'bite',pick:'bite',title:'A bite',text:'Five nibbles, each a little different.',seconds:3.4},
  {id:'pull',pick:'reel',title:'The reel-up',text:'The line goes taut and winds in, and a Perfect shoots it up. The fourth one slips off.',seconds:6},
  {id:'small',pick:'catch',title:'A small catch',text:'One small fish, four times. It breaks the water, then lands on the boards.',seconds:6},
  {id:'heavy',title:'A heavy catch',text:'One huge fish, three times. The third is softer on purpose, because it no longer stands out.',seconds:7},
  {id:'net',title:'A full net',text:'Eighteen fish in one lift, three times. The deep part steps back on the third.',seconds:7},
  {id:'first',title:'The first trip',text:'One fish at a time, with music.',seconds:24,music:true},
  {id:'busy',title:'Later in season 1',text:'Ten fish a lift, with music.',seconds:26,music:true},
  {id:'full',title:'Full nets, fast',text:'Twenty fish every two seconds, with music. The one to judge for tired ears.',seconds:24,music:true}
]
// Written down from the sounds above: how much of each lies below 150 Hz, and its loudest twentieth of a second against how it was before.
export const measured=[
  ['Low end, the cast','5%','19%','22%','24%'],
  ['Low end, a bite','0%','19%','31%','24%'],
  ['Low end, the reel-up','5%','33%','51%','37%'],
  ['Low end, a small catch','0%','36%','49%','41%'],
  ['Low end, a heavy catch','21%','59%','49%','50%'],
  ['Louder, a small catch','','5 dB','5 dB','4 dB'],
  ['Louder, a heavy catch','','8 dB','8 dB','8 dB'],
  ['The same on a laptop speaker','','5 dB','8 dB','6 dB']
]
