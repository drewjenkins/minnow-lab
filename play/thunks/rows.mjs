// What the Thunks page plays.
export const styles=[
  {id:'before',name:'Before',text:'The old sounds, now timed to land with the fish.'},
  {id:'deck',name:'Deck',text:'Boots on a wooden deck. Dry, woody and short.'},
  {id:'drum',name:'Drum',text:'A ship’s drum. Round and deep, with a longer tail.'},
  {id:'crunch',name:'Crunch',text:'A drop into the deep with a gritty edge. The roughest of the three.'}
]
// Each is a short film of the real game, made by lab/listen/actions.py, once with every character's sound.
export const rows=[
  {id:'cast',at:'single',title:'The cast',text:'He throws, and the hook hits the water.'},
  {id:'bite',at:'single',title:'A bite',text:'A fish turns pale as it takes the hook. A sturgeon, a small one, and another sturgeon.'},
  {id:'pull',at:'single',title:'The reel-up',text:'The line goes taut, and a Perfect shoots the fish up. First a small one, then a sturgeon.'},
  {id:'small',at:'single',title:'A small catch',text:'It breaks the water, then lands on the boards.'},
  {id:'heavy',at:'big',title:'A heavy catch',text:'A sturgeon does the same, and the boat dips.'},
  {id:'trip',at:'trips',title:'A short trip',text:'All of it together, with the music turned far down.',trip:true}
]
// Written down from what lab/listen/thunks.mjs renders: how much of each lies below 150 Hz, and its loudest twentieth of a second against how it was before.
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
