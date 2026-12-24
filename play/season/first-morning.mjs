import {fresh,advance,collectAll,stats} from './harbor.mjs'

// Chatter carries no decisions. A reply is the only way to enter another branch.
export const dialogue={
 hello:{who:'Otis',line:'Pip just sold the first catch of the season. Want a hand finding the gold?',
  replies:[['Show me where.','tour'],['How much did Pip earn?','earnings'],['I’ll check later.','later']]},
 earnings:{who:'Pip',line:'Twelve gold! All before Otis finished his first cup of tea.',
  replies:[['Let’s collect it.','tour'],['Does the cat get a cut?','cat'],['I’ll come back later.','later']]},
 cat:{who:'Otis',line:'The cat accepts payment in chin scratches. Ten should buy you a bit of luck.',
  replies:[['Show me Pip’s haul.','tour'],['I’ll stay with the cat.','later']]},
 later:{who:'Otis',line:'I’ll keep it safe. Look under Crew & gear when you’re ready.',next:'dock'},
 helloAgain:{who:'Pip',line:'My first sale! Next round of tea is on me.',next:'dock'}
}
export const chatter={
 start:'Morning! Tea’s still hot.',
 later:'No rush. I’ve got the till.',
 paid:'A good start, skipper.',
 cat:'That one runs the place.'
}
export const tour=[
 {page:'tour',target:'crew',text:'Open Crew & gear to find your new crewmate.'},
 {page:'crew',target:'pip',text:'Pick Pip to see how much the first trip earned.'},
 {page:'pip',target:'collect',text:'Collect the gold. Pip keeps fishing while you’re out.'}
]
export const modes=['mixed','panel','bubbles']
export const pages=['title','start','dock','tour','crew','pip','done',...Object.keys(dialogue)]
export function decode(value,entry){
 const [page,mode,place,assist,paid,hint,choice]=value.split('-')
 return {page:pages.includes(page)?page:entry,mode:modes.includes(mode)?mode:'mixed',
 place:place==='house'?'house':'lake',guided:assist!=='free',
 paid:page==='done'||page==='helloAgain'||(paid==='paid'&&['dock','crew','pip'].includes(page)),
 below:choice!=='above',hint:Object.hasOwn(chatter,hint)?hint:'start'}
}
export const encode=s=>[s.page,s.mode,s.place,s.guided?'guide':'free',s.paid?'paid':'ready',s.hint,s.below?'below':'above'].join('-')
// Strictly in memory. Seed one completed trip using the same crew model as the Lab.
export function firstShift(paid=false){
 const s=fresh(false)
 s.season=2;s.people[1].hired=true
 advance(s,stats(s,1).seconds)
 if(paid)collectAll(s,false)
 return s
}
export function claim(s){
 if(s.page!=='pip'||s.paid)return 0
 const value=collectAll(s.demo,false)
 if(value){s.page='done';s.hint='paid';s.paid=true}
 return value
}
