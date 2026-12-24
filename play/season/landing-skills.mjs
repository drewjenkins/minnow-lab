// The upgrade tree, practice controls and timing model use the same ranks.
export const skills = [
  {id:'prize',name:'Prize Catch',art:'coin',prices:[450,1100,5000,20000,110000],
   text:'Earn more gold on a perfect rod or net landing.',values:[10,13,16,19,22,25],unit:'%'},
  {id:'grip',name:'Steady Hand',art:'clock',prices:[300,700,3200,12500,80000],
   text:'Widen the green band on the reel gauge.',values:[9,12,15,18,21,24],unit:'%'}
]
export const percent = ranks => skills[0].values[ranks.prize] ?? skills[0].values[0]
export const bandPercent = ranks => skills[1].values[ranks.grip] ?? skills[1].values[0]
// Pass only the combined value accepted on this lift. A net gets one minimum.
export const bonusGold = (value,ranks) => value>0 ? Math.max(1,Math.round(value*percent(ranks)/100)) : 0
export function band(ranks) {
  const half=bandPercent(ranks)/2
  return {low:(68-half)/100,high:(68+half)/100}
}
