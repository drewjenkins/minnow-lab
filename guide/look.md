# Look

> One world from fish to menus: one palette, one outline, one font family and one light.

Approved 29 December

The palette has 32 colors, chosen over 16 and 24 on 29 December because the smaller ones lose the shading on faces, the lighthouse and fish. Light falls on top of them and may be any color.

## Rules

### Hold every scene up against the storm night
Approved 30 December

The storm night is the reference for quality and art direction. "That storm is such a good quality and art direction… we should def keep it as a reference." It works for four reasons. Light is a thing in the scene that touches what it passes: rain, mist, stone and the tops of waves. The mood limits the colors to dark blues and one warm light. Everything moves together, because one wind moves it. And there is one clear thing to look at. The whole night can be played in the Lab under A storm night.

A calm scene follows the same four reasons, just quietly.

- Right: [The storm night](look/storm-right.mp4)
- Wrong: [A rainy night in the game before it: the light lies on top like a stain, the water is flat, and nothing moves together](look/storm-wrong.mp4)

### Draw weather, water and light in dots
Approved 30 December

Clouds, mist, fog, light in the air, waves and ripples fade from one tone to the next in a fine, even grid of dots, in a few steps. "The dithered waves/ripples look beautiful. I love the dithered effect for weather." The grid stays still while the light moves through it, and every dot is one pixel of the scene.

- Right: [Waves with lit tops that fade into the dark in dots](look/dither-right.mp4)
- Right: [A rainy night at the dock: "Rainy day looks incredible"](look/rain-right.mp4)
- Wrong: [Flat water with loose dashes on it](look/dither-wrong.mp4)
- Wrong: [A clear evening with dots as strong as in the rain](look/calm-wrong.mp4)

### Keep dots quiet in clear weather, and off what stands in front
Proposal

Coarse dots belong to rain, snow and storms. On a clear day the sky, the haze and the light on the water change in many small steps, so the dots between two of them hardly show. Things in the front, such as the dock, the boat, people and signs, have none. Neither do menus, and there are never any behind words. This began with a note on the dock at sunset: "I think we went a little overkill on the dithering on the dock, can we tone it down a tad?"

- Right: [The dock at sunset in small, soft steps](look/calm-right.mp4)
- Wrong: [The same sunset with a grid of dots over the hills, the sign and the stall](look/calm-wrong.mp4)

### Let the weather build
Proposal

Weather does not turn from one moment to the next. A storm comes up over several seconds while something else happens: first the light goes, then a few drops fall, then the wind and the waves rise. This began with two notes on the opening. The first was about a change within two seconds, "so just harsh of a weather swap". The second says how it goes: "on the way back, we start the cinematic, the weather starts to change, waters get choppy, we make it back and full storm starts".

- Right: [A calm evening, the first drops on the way home, and the storm at the dock](look/build-right.mp4)
- Wrong: [A sunset that is a stormy night two seconds later](look/build-wrong.mp4)

### Light every place the way the storm is lit
Approved 30 December

Five things do it, in every hour, weather and season. The sun, the moon and each lamp lie on the tops of the swells. Their light falls on planks, stones, people, boats and fish, and draws a thin line along the edges that look at it. Every weather has a sky of its own. Mist and rays hang in the air and under water. One wind moves the water, the trees, the rain and the boat. A glow that only lies on top of the picture does none of this.

- Right: [The town at night: each lamp lights the wall, the street and the people under it](look/lit-right.mp4)
- Wrong: [The same street with a round glow laid over each lamp](look/lit-wrong.mp4)
- Check: npm run bench in game, with a full lake

### Keep days bright, down to the bed of the lake
Proposal

By day the water is blue all the way down and fish keep nearly all of their color. The dark belongs to the night and to deep water. A sunny day is the richest of all: the sky and the lake are deep blue, sunlight is warm and never white, and the air is only as hazy as it takes to set the far shore back.

- Right: [A sunny day at the dock in deep blue and warm light](look/sunny-right.mp4)
- Wrong: [The same day, washed out by white light and thick haze](look/sunny-wrong.mp4)
- Right: [Shafts of light in blue water, and an orange fish that is still orange](look/lake-right.png)
- Wrong: [The same moment with the lake almost navy: the orange fish has gone brown](look/lake-wrong.png)

### Take every color from one palette
Approved 29 December

Every picture, menu and effect uses the same small set of colors, and a new picture never brings its own. There are 32, and they are listed below.

- Right: [The stall in 14 colors of the palette](look/colors-right.png)
- Wrong: [The same stall in 80 colors](look/colors-wrong.png)
- Check: node lab/scripts/palette.mjs

### Paint once, then let light do the rest
Approved 29 December

Art is painted in the palette. The hour, the weather and the lamps then light all of it together, so night brings no paint of its own and a glow may be any color. The sky is light too. Only the water and the far hills may stop halfway between two neighbors in the palette.

- Right: [Night falls on the painted dock and the lamp glows](look/night-right.mp4)
- Wrong: Every dot forced back into the palette after the light has fallen on it, which turned the glow gray. It was tried and turned down on 29 December

### Let far things fade into the air
Proposal

The farther away something is, the more it takes on the color of the sky and the weaker its dark lines get. What the player can use is always the clearest thing on the screen.

- Right: [The town across the bay sits behind the dock](look/air-right.mp4)
- Wrong: [The town is as strong as the dock](look/air-wrong.mp4)

### Draw with one outline, one font family and one light
Approved 29 December

Every screen is checked against the same three. The rules for the outline, the light and the font say which they are.

- Right: [The stall, its keeper and the signs share all three](look/scene-right.png)
- Wrong: A sign with a soft gray outline, the next one in another font, and a sail that is bright on the left

### Outline in ink, one pixel thick
Proposal

The outline is always the ink of the palette, never black and never a second dark color. People, animals, the boat and anything the player can click have one. Things far away do not.

- Right: [Three fish, one outline](look/outline-right.png)
- Wrong: [Thick and black, none at all, and pale](look/outline-wrong.png)

### Light everything from the upper right
Proposal

The sun stands on the right, so the right side of a thing is bright and the left side lies in the shade. Lamps add to that at night and never replace it.

- Right: [The sun and the bright side agree](look/light-right.png)
- Wrong: [The bright side faces away from the sun](look/light-wrong.png)

### Write in one font, in four sizes
Proposal

Minnow Sans on every menu and every sign, with the small f, the 7 and the 9 drawn again. The sizes are 0.85, 1, 1.3 and 1.5 times the text size.

- Right: [The new f, 7 and 9](look/letters-right.png)
- Wrong: [An f that looks like a capital, a 7 like a 1 and a 9 like a 3](look/letters-wrong.png)

### Keep pixels crisp
Approved 22 December

Draw art at its own size or a whole multiple of it, on whole pixels. Never shrink it and blow it up again.

- Right: [A fish at twelve times its size](look/crisp-right.png)
- Wrong: [The same fish, shrunk and blown up again](look/crisp-wrong.png)

### Give a scene one pixel size
Proposal

Everything in a scene shares one size of pixel, so nothing is zoomed by an odd amount. The fish are the one exception. They are finer on purpose.

- Right: [Every pixel of the shopkeeper is the same square](look/grid-right.png)
- Wrong: [Some rows and columns are wider than others](look/grid-wrong.png)
- Check: python3 lab/look/measure.py

### Give each signal color one job
Proposal

Gold is money and good news, coral is danger or a loss, violet is rare and mint means go. Leaf green is for plants and never a signal, because many players cannot tell it from red. Always add a shape, a sign or a word to the color.

- Right: [A plus in gold and a minus in coral, as a color blind player sees them](look/signal-right.png)
- Wrong: [Green and red alone, seen the same way](look/signal-wrong.png)

### Keep most of the screen quiet
Proposal

At rest, edges cover at most a fifth of the screen, one dot in a hundred changes from one frame to the next, and there are at most eight groups of hues. A catch or a celebration may break this for a moment, one at a time.

- Right: [A third of the ripples](look/quiet-right.mp4)
- Wrong: [Ripples everywhere](look/quiet-wrong.mp4)
- Check: python3 lab/look/measure.py

### Use two kinds of plate
Proposal

Cream paper holds what belongs to the player: gold, the hold, the level and perks. Dark ink holds what the lake is doing: the weather, requests and depth. A page is one sheet, without boxes inside boxes.

- Right: [Paper and ink](look/plates-right.png)
- Wrong: [White tiles make a third kind](look/plates-wrong.png)

### Put things in the scene, not on cards
Approved 23 December

A paper calendar, a brass plaque and a ticket box are better than panels.

- Right: [The upgrades hang on a board beside the stall](look/board-right.png)
- Wrong: A gray panel that floats over the stall and says SHOP

### Move people in held drawings
Approved 23 December

A walk has 8 drawings a stride and shows 12 a second. A grown-up moves 3 pixels between two, a child 2. Standing and turning run at 8 a second. A foot on the floor never slides.

- Right: [Eight drawings, 3 pixels apart](look/walk-right.mp4)
- Wrong: [One drawing that glides](look/walk-wrong.mp4)

### Paint creatures in seven plain tones
Approved 27 December

From a dark back to a pale belly, with crisp blots and strokes of light. Nothing is smoothly shaded. The seven come out of the palette.

- Right: [Plain tones with hard edges](look/tones-right.png)
- Wrong: [The same catfish, airbrushed](look/tones-wrong.png)

### Let animals sit and move like animals
Approved 27 December

Whatever they are a joke about, their feet stay where they put them and they sit the way they do in nature.

- Right: [The cat gets up, stretches and lies down again](look/animal-right.mp4)
- Wrong: A cat that stands on two legs and waves

### Keep everything along the top the same height
Approved 27 December

It all starts on one line.

- Right: [One line](look/bar-right.png)
- Wrong: [Every plate at its own height](look/bar-wrong.png)

### Show every buff at one size, in one row
Approved 30 December

The weather, the cat's luck, dinner and what Otis wants are all the same square plate, in a row of their own under the gold and the hold. A fish is shown at its own size and looks out of its plate, so a long one shows its front. This began with a note on the buffs: "they are different sizes and on different rows."

- Right: [Every buff there is, in one row](look/buffs-right.png)
- Wrong: [Two sizes on three rows](look/buffs-wrong.png)
- Check: node game/scripts/signs.mjs

## Palette

- #2a2138 Ink: every outline, and the darkest dark
- #1c3a5e Deep: deep water, night and dark plates
- #24708c Lake: open water and people's blues
- #3fb0aa Sea: shallow water, roofs, and mint for go
- #93d3e8 Sky: the sky, glass and wet light
- #fff6dd Foam: paper, clouds, bellies and the brightest light
- #f7d08a Sand: plates, rope, skin and warm stone
- #ffbe3d Gold: money, lamplight and good news
- #de7432 Orange: wood in the light, coats and leaves in autumn
- #9c4a34 Wood: signs, planks and brick
- #643a48 Shade: the dark side of anything warm
- #e0503f Coral: red paint, danger and a loss
- #6aa84a Leaf: grass and leaves, never a signal
- #2c6652 Pine: trees, and the dark side of leaves
- #8f8794 Stone: rock, slate and far hills
- #9a63d8 Violet: rare things
- #c8a88e Tan: rope, dry planks and paths
- #44587d Denim: work clothes and shaded blues
- #b46340 Rust: brick, planks and red hair in the light
- #5f8f62 Moss: leaves in the shade
- #b3cb88 Sprout: the lightest leaves and bellies of fish
- #482b40 Plum: the deepest shade of anything warm
- #fdb887 Skin: fair skin
- #665060 Rock: stone in the shade
- #ee7f84 Blush: cheeks, pink fish and flowers
- #5b86a3 Slate: roofs and blues in the haze
- #f69c4c Amber: tanned skin and wood in the sun
- #986c62 Bark: trunks and dark skin in the light
- #7a3a36 Umber: brick and red paint in the shade
- #e4d0b4 Linen: cream in the shade, sails and sand
- #ab3746 Crimson: coral in the shade
- #92afc4 Mist: far things and cool stone in the light

## The palette in every season

- What stays: people, fish and the boat always use the palette above, and ink, foam, gold and coral hardly move in any season.
- Spring: fresher greens, a lighter lake, and violet turns into blossom pink on the land.
- Summer: the strongest blues and greens.
- Autumn: leaves turn olive and orange, and the air turns to peach.
- Winter: pale blues and a cooler shade. Bright, never dark.
- Under water: one set for all seasons.

## References

- Hollow Knight: far layers dissolve into the air.
- Animal Well: light is the only bright thing in the dark.
- Celeste: where you stand has the crispest edge on the screen.
- Hyper Light Drifter: the hottest color is saved for what matters.
- Gris: empty space is part of the picture.
- Sea of Stars: one set of art, and light gives it the hour.
- Eastward: a dense scene holds together when one haze covers all of it.
- Ridiculous Fishing: flat shapes and one line weight, from fish to menus.
