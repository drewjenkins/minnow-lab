# Sound

> Warm, bassy, slightly crunchy sea-shanty thunks.

Approved 29 December

The core of a trip came first: the cast, the bite, the reel-up and the catch. Everything else follows in the same character, which is called Deck.

## Rules

### Start every hit with a deep thump
Approved 29 December

An impact should be felt as well as heard. Nothing that lands may sound tinny.

- Right: [A huge fish lands with weight](sound/thump-right.m4a)
- Wrong: [The same fish before, a knock with no low end](sound/thump-wrong.m4a)
- Check: python lab/listen/weigh.py

### Make it sound like boots on a wooden deck
Approved 30 December

Dry, woody and short. It was picked for the cast, the bite, the reel-up and the catch, over a round ship's drum and a gritty drop into the deep.

- Right: [A small, a middling and a huge catch](sound/weight-right.m4a)
- Wrong: "A long boom, or a buzz that hides the wood"

### Build a hit from three layers
Approved 29 December

A deep thump, a crisp top and a touch of saturation.

- Right: [The thump, the body and the top, then all together](sound/layers-right.m4a)
- Wrong: [Only the top](sound/layers-wrong.m4a)

### Land the sound with the picture
Approved 29 December

The sound, the flash and the short freeze belong to one moment. The thunk falls as the fish hits the boards.

- Check: node --test game/tests/impact.test.ts

### Never play the same sound twice in a row
Approved 29 December

A little randomness, so nothing repeats exactly.

- Right: [Five bites](sound/repeat-right.m4a)
- Wrong: [One bite five times](sound/repeat-wrong.m4a)

### Let single catches pop over one quiet reel
Approved 22 December

Check a fast net haul with the music on.

- Right: [Full nets, one after another](sound/busy-right.m4a)
- Wrong: [Every fish of a net at full weight](sound/busy-wrong.m4a)

### Keep the music under the effects
Approved 29 December

What the player does is always heard over the song.

- Right: [A trip with the music under it](sound/music-right.m4a)
- Wrong: [The same trip with the music over it](sound/music-wrong.m4a)
- Check: lab/listen/balance.py

### Measure the balance
Approved 30 December

Everything together should play like a band, not like a pile of sounds. Every sound belongs to a kind, every kind has a loudness, and a check weighs them all, one by one and in whole scenes. A new sound is done when it passes.

- Right: [A trip in balance](sound/balance-right.m4a)
- Wrong: [The same trip with waves as loud as what you do](sound/balance-wrong.m4a)
- Check: python lab/listen/mix.py

### Leave the waves at the surface
Approved 30 December

Waves, rain, wind and birds are above the water. They fade as the hook sinks, they are gone where the whole view is below, and through the wall of a room little is left of them. Above, they lap in the background and never crash.

- Right: [Deep down, with the waves left behind](sound/surface-right.m4a)
- Wrong: [Waves right beside a hook far below](sound/surface-wrong.m4a)
- Check: node --test game/tests/sound.test.ts

### Make a big fight clear and cinematic
Approved 30 December

When the view itself is under water, nothing is muffled. Every hit has weight below, an edge above that says when, and water that goes on ringing for a moment. The fight has its own music, and that music leads whenever nothing hits. It is a quick jig with the crew on drums, frantic but not too intense, and every boss has their own. The last fight is the exception and gets something epic.

What comes out of a boss's mouth is deep. A breath swells and pushes, and nothing pops. A short knock with a burst of noise after it is how a snare drum is made, and between the drums of a song it sounds like a mistake.

- Check: python lab/listen/mix.py
- Check: python lab/listen/weigh.py

### Give a huge splash all its layers
Approved 30 December

When something huge leaps out of the water and lands in it, one plop is never enough, however low it is played. It takes a smack, a deep hit, a wall of water and the rain that falls back from it, and it is one of the loudest moments of a trip.

- Right: [A marlin leaps and comes down](sound/splash-right.m4a)
- Wrong: [The same leap before, like a pebble](sound/splash-wrong.m4a)
- Check: python lab/listen/mix.py

### Let the song follow the trip
Approved 30 December

Songs come in layers, and the layers belong to what happens. More of the song joins in as the hook sinks, and the fullest part comes with a big catch. The song strikes the chord it is on just as a catch hits the boards.

- Right: "Boots on the Boards, the lake's song in the first season"
- Wrong: "One recording that plays the same whatever you do"

### Leave quiet around a calm song
Proposal

Sunny days have few notes, long echoes and room between them. Such a song is played once, to its own end, and then the lake has the air for a while before the next one. The deep water has the emptiest of them.

- Right: "Nobody on the Water, then 25 seconds of only the lake"
- Wrong: "The same minute going round and round"

### Make the purse a soft bag of coins
Approved 22 December

Coins in cloth, when Otis pays.

### Muffle the sound in deep water
Approved 24 December

The deeper the hook, the duller the world above it sounds. What happens down there, right in front of you, stays clear.

### Let the weight decide
Proposal

A small fish is a short dry knock, a middling one has some body, and a huge one or a full net gets everything. Sound and picture go by the same number.

- Right: [A small, a middling and a huge catch](sound/weight-right.m4a)
- Wrong: [Any catch, as it was before](sound/weight-wrong.m4a)

### Land on a note of the song
Proposal

A thunk, a bite and the line going taut move to the closest root or fifth of the chord that plays. Heavier is still lower, and a small knock never climbs so far that it sounds thin.

- Right: [A trip in tune with its song](sound/tune-right.m4a)
- Wrong: [The same trip at any pitch](sound/tune-wrong.m4a)
- Check: node --test game/tests/sound.test.ts

### Let one thing lead at a time
Proposal

What the player does comes first, then whoever talks, then the song, and the lake last. Whatever comes behind steps back for a moment when something big lands or somebody speaks.

- Check: python lab/listen/mix.py

### Save the deepest thump for a catch that stands out
Proposal

Late in a season every net is full. Only a catch heavier than most of the last few gets the whole deep layer, and the music steps back for a moment. The rest keep the thunk, softer.

- Check: node --test game/tests/sound.test.ts

### Keep the bass on small speakers
Proposal

A laptop plays little below 200 Hz, so a hit needs overtones and a body above that. No hit may lose more than 6 decibels there.

- Right: [A thunk, then the same on a laptop speaker](sound/laptop-right.m4a)
- Wrong: [A bare low tone, then the same on a laptop speaker](sound/laptop-wrong.m4a)
- Check: python lab/listen/weigh.py

### Make it from wood, rope, water, skin and coins
Proposal

It all happens on an old boat. Low tones may sit under a hit, but nothing should sound like a synthesizer or a laser. A fight may be larger than life, as long as it is still made of drums, water and breath.

- Right: "A boot on a plank, a hand drum, a rope pulled tight"
- Wrong: "A laser, a riser, a synthesizer drop"

### Never make sound the only way to know
Proposal

Everything heard can also be seen, so the game plays as well with the sound off.

## What things sound like, all proposed

- A boot on the boards: the heel first, then the toe. On the path it is higher and softer.
- A coin: a small knock on wood that rings for a moment. Several in a row climb a little.
- A purse: a soft bag of coins, with a thunk under it as it comes down.
- What can't be had: two dull knocks on a lid that stays shut, while the button shakes its head.
- A fish handed over: the thunk of a catch, small and higher.
- A very big fish in the water: never one plop. Its side smacks the surface, the weight goes in under that, the hole falls shut with a gulp, a wall of water stands up, and it rains down for more than a second. The heavier it is, the lower and louder.
- A sale: fish set down on wood one by one, and the purse comes down with a thunk that is deeper for more gold.
- An upgrade: a nail goes in with two blows, one to set it and one to drive it home.
- A button or a page: a fingertip on a thick plank, quiet, because it happens all the time.
- A new level: a slam as the star goes into the badge.
- Something huge: a hit is an orchestra's bass drum with a crack of wood and a burst of water in it, and bubbles after. A charge is a wall of water that comes past. A voice is a log drum rolled as fast as a purr. A breath let go is a push of low air that swells, with bubbles as big as buckets after it. Something stuck for years gives way like a bolt from an old ship.

## Measures, all proposed

- A hit: at least 38 percent of it below 150 Hz, and there within 8 thousandths of a second.
- Takes: two to five of every sound that repeats, each a little different, louder or softer than the last. What lands gets another note of the chord.
- The surface: only a wet burst there, so the weight comes once, on the boards. What leaps at sea and falls back is the exception, because the water is where it lands.
- The whole game: about 24 LUFS under full, as consoles ask, and never outside 21 to 31 for a scene. LUFS says how loud something seems to an ear.
- What you do: a heavy catch at 17 to 23 LUFS under full, a small one at 22 to 28, a voice at 24 to 28, a button at 31 to 38.
- The music: at least 2 decibels under what happens on average, usually 5, so a hit stands about 10 above it. In a fight and in a room it may be level.
- The lake: at least 8 decibels under what happens.
- A huge catch: 5 decibels above a small one.
- Fast fishing: up to 4 decibels softer as catches pile up, and five thuds at most for one lift.
- Under a heavy catch: the music steps back 3 decibels more, for a fifth of a second.

## References

- Ridiculous Fishing: a quiet way down, then a loud finish, and a bassy sound for every action.
- Hades: hits with a little crunch, on the same frame as a tiny freeze.
- The Art of Screenshake: more bass, and a little randomness so nothing repeats exactly.
