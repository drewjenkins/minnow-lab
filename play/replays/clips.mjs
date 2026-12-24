export const clips=[
 ['combine','19-Perk-chains','28','Perks that combine','Pick a perk from a moving picture, then see the same two perks side by side, in a chain and fused. Two more chains follow, then all six in a packed lake. Simulated player at real speed on the new engine, with one half-speed replay, cuts and captions.'],
 ['overfill','18-Overfilled-hold','27','One more fish · Overfilled hold','Today a full hold turns for home. In the recommended version you keep fishing and the trip home gets slower, one dot for each second. A packed lake follows, then a tow net and rowing. Simulated player at real speed on the new engine, with cuts and captions.'],
 ['effects','17-Effects','26','Perfect Landing · Four finishes','Watch the same release at full and quarter speed. At 18 seconds, see the Blend on a busy lake. The last two casts compare a late release with a perfect one. Lab preview.'],
 ['lift','16-Perfect-Landing','25','Perfect Landing · Spark playtest','A 4g bluegill earns 1g extra. Watch the hop, an early retry and a late finish. Both upgrades and the ability bar follow. Desktop Spark v0.1.8 footage before the menu fix, with cuts, slow replays, captions and music.'],
 ['shores','15-Shores','24','New shores · Both lakes','Compare the original cabin and cypress with the new pixel art. Visit the lighthouse and campsite, then see both lakes after sunset. Lab footage with music.'],
 ['gauge','14-Landing-gauge','23','Perfect Landing · Reel gauge','Compare a perfect release with a late one, then try the wider green band at rank five with a rod and a net. Scripted Lab footage with captions and music.'],
 ['landings','13-Landing-skills','22','Back-to-back casts','Release at the ring, cast again and compare a regular catch. Try the net, then spend practice gold on five ranks each of Prize Catch and Steady Hand. Scripted inputs in Minnow Lab with captions and music.'],
 ['saves','12-Save-Slots','21','Three save slots','At the dock, press Escape and choose Save slots. Preview a fresh start and see the confirmation. The final clip shows the view at sea during a separate Slot 2 test. Spark v0.1.7 test footage with cuts, slow replays, captions and added music.'],
 ['landing','11-Perfect-Landing','20','Perfect Landing · First pass','Compare the rod gauge and net ring. A timed release adds 10% to this lift. Hold through landing for the normal payout. Timed inputs in the Lab prototype with captions and added music.'],
 ['myperks','10-My-Perks','19','My Perks','Click the Fisherman badge with no choice waiting. See an upgraded ability, all six perks and the keys for your build. Desktop Spark test for v0.1.7 with cuts, slow replays, captions and added music.'],
 ['shine','09-Ready-shine','18','Ready again','Watch each of the three abilities shine as its timer ends, then see the Fisherman badge open the perk picker. Escape returns you to fishing. Desktop Spark tests for v0.1.6 with cuts, slow replays, captions and added music.'],
 ['abilities','08-Action-bar','17','Shortcuts and cooldowns','Press the number above a slot or click the icon. Watch Dinner Bell count down while Second Wind and Starlight stay ready. The edit skips ahead to the last seconds. Desktop Spark test footage with close-ups, captions and added music.'],
 ['arrow','07-Return-arrow','16','A clearer way home','Compare the original green arrow and the larger gold one. Hovering shows Return to Dock. Three stills from desktop Spark tests with added music.'],
 ['home','06-Heading-home','15','Heading home with 336 fish','Watch the full-hold message appear below the buff bar, then follow the arrow as the boat returns. Spark desktop preview with held frames, sampled gameplay and added music.'],
 ['hud','04-Buff-bar-and-return','13','Buff bar and return arrow','The buff bar sits beside your gold. Hover the arrow halfway down the left edge to see its name. Watch it dim on the way back and disappear at the dock. Spark test with held frames, sampled gameplay and added music.'],
 ['packed','05-Packed-lake','14','Fishing in a packed lake','Desktop Spark draft at a forced density of 100. The second shot zooms in on the line. Capture sampled around four frames per second. See Batched fish for separate timings. Added music.'],
 ['offshoredraft','03-Offshore-draft','12','Offshore and perk upgrades','Spark draft. See all four linked upgrades, bank picks, then improve a perk you own. Includes held test frames, a sampled sailing clip and added music. Captured before the HUD change.'],
 ['batch','02-Batched-fish','11','Batched fish','Spark test stills. Compare ordinary fish before and after batching at two densities. The numbers come from separate timed runs.'],
 ['offshore','01-Offshore','10','Offshore upgrades','Lab demo with held purchase screens and an animated dinghy concept. Compare how far 4.6M and 74.5M go before discounts. The two-second pickup is a proposal.'],
 ['pressure','04-Packed-net','09','Packed net','Real Spark preview at forced density. Timing windows were separate. The net footage samples about three frames per second. The final freeze includes the hold from the same lift. The Record Only timeout surfaced in a separate run.'],
 ['wall','03-Wall-of-fish','08','Wall of fish','110 to 5,500 fish. The percentages measure visible sprite coverage of the first frame at each density. Try How full is the lake? for a live WebGL test. No game logic runs here.'],
 ['pool','02-Fish-load','07','First density pass','Spark at about 1,440 visible fish. Game captures with separate timing samples. Pooling and faster fish updates took the average from 7.1 to 19.9 fps in the editor.'],
 ['perks','01-Perks-at-sea','06','Perks at sea','Lab concept with held frames. Try the same six choices in Perks at sea. The timing comes from 24 simulated steady campaigns. The perk effects are proposals.'],
 ['cast','01-First-cast','01','First cast','Watch the idle hook and the chart after the first sale. The gold plus moved farther onto the paper after this take.'],
 ['haul','02-Hook-and-haul','02','Hook and haul','Three dots mean a full line. Watch them turn amber when the jig overfills. The last two shots are stills from a net test.'],
 ['rod','Maxed-jig','02b','Maxed jig','Nine manual retrieves in 21 seconds. Look at when the line fills compared with when the lure hits bottom.'],
 ['tree','03-First-upgrade','03','First upgrade','The first purchase compares more fish with a larger hold. Recorded with 100 gold before the price adjustment.'],
 ['net','04-Full-net','04','Full net','A 36-fish lift and 12 remaining slots. The landing comparison used the first density tier. This video was recorded separately from the timed runs.'],
 ['dense','04b-Loaded-lake','04b','Maxed net run','Both tiers on. Watch the net pick up 192 fish in six lifts. The sale is called directly at the dock. A separate uncaptured run averaged 51.4 fps from 36 to 192.'],
 ['coins','05-First-coins','05','First coins','Watch the 70g purchase with 81g in hand, then the next trip. The last three panels are projections from 24 seeds per style. The rank popup was removed after this take.']
]
export function moment(hash){
 const [,id,t]=/^#([a-z]+)(?:-(\d{1,4}))?$/.exec(hash)||[]
 return {clip:clips.find(c=>c[0]===id)||clips[0],second:Number(t)||0}
}
export function clock(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
