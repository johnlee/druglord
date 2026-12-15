# City and character artwork

The built-in OpenAI image generator created six original atlases for this game from text alone. The scenes are imagined views of modern cities. Landmarks and distances may differ from reality. All portraits depict fictional adults.

## Asset inventory

- `public/images/0.webp` through `39.webp` follow the city order in `src/engine/data.ts`. Each is 617 × 303 pixels.
- `public/images/p0.webp` through `p11.webp` match the twelve character slots. Each is 303 × 303 pixels.

The 1,254 × 1,254 source sheets were split in reading order, leaving a five-pixel inset to avoid seams. Only the first three rows of portraits are used. Sharp encoded the results as WebP at quality 91. All 52 files were decoded, checked for distinct hashes and visually reviewed in sequence. Combined size is 2,543,214 bytes.

## Generation prompts

Each of the five city sheets used this opening paragraph followed by the corresponding list below.

> Square 2048x2048 art atlas of EIGHT panoramic cityscape photographs, arranged in a strict grid of TWO columns and FOUR rows, equal width and height cells, no borders or gutters, touching edge to edge. Each frame is a widescreen 2:1 movie still, establishing shot from a premium neo noir thriller. Beautifully intricate and realistic. Moody dark midnight teal blue-hour shadows and glowing amber streetlights, atmospheric haze. Distinct perspectives and weather. Key skyline features near center vertically. No captions, no typography or text. Exact order:

### Cities 0–7

- Row 1 left: New York Manhattan from Brooklyn bridge
- Row 1 right: Los Angeles palms and hills downtown
- Row 2 left: Chicago river bridges and towers
- Row 2 right: Miami art deco oceanfront
- Row 3 left: Las Vegas Strip and ferris wheel
- Row 3 right: Toronto CN Tower over lake
- Row 4 left: Vancouver skyline mountains and boats
- Row 4 right: Mexico City Angel of Independence

### Cities 8–15

- Row 1 left: Bogotá misty mountains and towers
- Row 1 right: Medellín terracotta hills and cable cars
- Row 2 left: Lima cliffs above ocean
- Row 2 right: São Paulo cable stayed bridge and towers
- Row 3 left: Rio de Janeiro Sugarloaf Mountain and beaches
- Row 3 right: Buenos Aires obelisk and boulevard
- Row 4 left: London Big Ben and Thames
- Row 4 right: Paris Eiffel Tower and rooftops

### Cities 16–23

- Row 1 left: Amsterdam canal houses and arch bridge
- Row 1 right: Berlin TV tower above rooftops
- Row 2 left: Madrid Metropolis building on Gran Via
- Row 2 right: Rome Colosseum
- Row 3 left: Istanbul domes above Bosphorus
- Row 3 right: Moscow St Basils and spires
- Row 4 left: Tokyo Tower neon skyline
- Row 4 right: Seoul Namsan tower and Han river

### Cities 24–31

- Row 1 left: Hong Kong Victoria harbour junk boat
- Row 1 right: Bangkok riverside Wat Arun
- Row 2 left: Singapore Marina Bay Sands
- Row 2 right: Manila Bay skyline and boats
- Row 3 left: Mumbai Gateway of India
- Row 3 right: Shanghai Pearl tower and Pudong skyline
- Row 4 left: Dubai Burj Khalifa
- Row 4 right: Cairo Nile and pyramids beyond

### Cities 32–39

- Row 1 left: Johannesburg Hillbrow tower
- Row 1 right: Lagos lagoon and cable stayed bridge
- Row 2 left: Nairobi downtown KICC and acacia trees
- Row 2 right: Casablanca Hassan II Mosque and ocean
- Row 3 left: Sydney Opera House and harbour bridge
- Row 3 right: Melbourne city trams on wet street
- Row 4 left: Auckland Sky Tower and marina
- Row 4 right: Perth skyline across Swan river

### Portraits

> Square contact sheet of SIXTEEN cinematic photorealistic fictional character portraits in a precise 4 by 4 grid of equal square headshots. Edge to edge, no gutters or margins, no typography. Premium modern global crime thriller, moody teal shadows and warm amber rim lighting, dark bokeh city backgrounds. Casting headshots, heads fully inside each square, eyes clearly visible, varied poses and striking individual signatures. Diverse ages from 25 to 75 and nationalities from every continent. Alternate men and women in every row starting with a man in every row. Include streetwear, luxury couture, sleek business suits, a leather jacket, formal dresses, retro glasses, gritty scars, silver hair, auburn hair. No weapons. No repeated characters.

## Other assets

The title scene is a separate original generated image showing a fictional figure above Manhattan at dusk. The app icon and commodity glyphs are original vector designs. scripts/brand.mjs generates the install icons and projects public-domain Natural Earth country geometry from world-atlas onto the map. Lucide supplies interface icons. Bebas Neue and Manrope ship locally via Fontsource. See THIRD_PARTY.txt in the public folder for licensing.

## Survival scenes

The built-in OpenAI image generator produced the additional atlas below. Sharp split the atlas in reading order and encoded the eight scenes at WebP quality 92. They live under `public/images/` as `police.webp`, `gang.webp`, `prison.webp`, `hospital.webp`, `gear.webp`, `assets.webp`, `villa.webp` and `rose.webp`. The equipment case represents all upgrade categories. Encounters pair a scene with the current city. The hospital also illustrates Second Chance. The original retirement melody uses Web Audio.

> Original digital painting game art atlas. A perfectly regular 2 column by 4 row sheet, eight equal wide cinematic panels, no borders, no text or icons. Portrait 1:2 overall, each cell landscape 2:1. Moody realistic painted noir concept art, saturated teal shadows, glowing amber highlights, film grain. Top row left: flashing police lights through rain on a street at night. Top right: three distant anonymous adult silhouettes under a neon awning in rain. Second row left: stark empty prison cell, barred window, amber sunbeams. Right: empty modern hospital room with bed, blue dusk. Third row left: elegant black closed equipment cases on a table with amber rim lighting. Right: luxury black coupe parked outside a glass hotel. Last row left: peaceful retirement Mediterranean villa on a cliff facing a brilliant orange ocean sunset, cypresses and infinity pool. Right: respectful memorial, single white rose on a dark rain wet gravestone at twilight. No weapons or violence. Edge to edge exact grid.

## Market redesign

The built-in image generator produced two original sheets. Sharp sliced and encoded them in reading order under `public/images/` at WebP quality 91. The new portraits p12–p44 omit zero-based tiles 1, 8 and 11 for resemblance to existing faces. The catalog images a0–a24 follow asset IDs.

> Create a square 2048x2048 production sprite sheet for a cinematic strategy game. Exactly 6 columns by 6 rows of square photographic headshot portraits (36 different fictional adults). Full bleed, exact even grid, no gaps, no borders, no text. Each face centered inside its own square, include full hairline, ears, chin and clothing collar, dramatic realistic noir film stills on deep charcoal backgrounds with warm gold rim light and teal shadows, varied poses and expressions. Diverse contemporary international professionals, ages 25 to 65, equal men and women, distinctive silhouettes, features, hairstyles, clothing, glasses, facial hair. No repeated identities. All clothed, no props.

> Create one square 2048 by 2048 sprite sheet for a sophisticated economic strategy game. Strict five by five contact sheet of 25 cinematic square establishing shots. Perfectly aligned equal squares full bleed edge to edge, no gaps, no borders, absolutely no lettering, no logo, no people. Consistent cinematic noir photography at blue hour with teal shadows, warm amber lights, crisp detail. Center each subject within its square.
> Row 1 left to right: black luxury car, cozy café, glass atrium, glowing stock chart in office, gold wristwatch.
> Row 2: row of vending machines, food truck, laundromat, coffee shop espresso machine, fine dining restaurant.
> Row 3: neon nightclub, multilevel parking garage, shopping mall interior, apartment living room, apartment building.
> Row 4: office tower, boutique hotel, luxury resort pool, illuminated stadium, casino roulette wheel.
> Row 5: software design office, server racks, solar farm, telecom towers, multinational skyline.

## Timed encounters

The mobile canvas reuses the game's original `duels.webp` panoramas and transparent `lineup.webp` cast from the earlier timing game. The six-column, three-row sheet contains twelve crew designs and two opponents for each encounter type. The individual crew portraits remain in the roster. The escape animation is drawn in Canvas.

## Dusk street · 14 December 2026

The opening and verdict use the original generated `duels.webp` panoramas in collector, police and rival order. The encounter geometry, storefront lettering, skyline, character parts and effects are original procedural work. The district batches building details, lights, foliage and tower geometry. The figures have articulated hips, knees, shoulders and heads, with separate fabric, panel and accent batches. Canvas textures supply the windows, signs, shadows and skyline. A reflected camera feeds the wet asphalt shader. Stationary views reuse that texture for up to 200 ms. Reduced motion stops the rain and character animation. The renderer limits pixel width and lowers it further after sustained slow frames. Three.js is bundled under the MIT license, copied to `public/three-LICENSE.txt`.

## Music and effects · 14 December 2026

The two original scores share a melody in D minor. Rain on Glass plays at 75 BPM with piano, bells and strings. Midnight Rush doubles the tempo and adds horns, bass and percussion. Each loop lasts 51.2 seconds. The stereo MP3s in `public/audio` ship with the game.

To render both tracks again, run `python3 scripts/music.py` from the project root with NumPy, SciPy and lameenc installed. The script synthesizes every instrument. Web Audio generates the pulse, heal, impact and outcome sounds in `src/sound.ts`. Audio playback does not consume game randomness.

The outcome screen uses the relevant panorama from the battle sheet. The full result remains available in Career.

## Midnight on Mercer

The campaign and desktop preview share an 80 × 80 m fictional district between Mercer Street and Orion Avenue. The campaign populates the district with active hires and the current opponents. The files below live in `src/corner/assets/`. Source and license review took place on 14 December 2026. The models, material scans and recorded rain use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Attribution is optional.

### Models

Mint supplies the following GLBs through its [CC0 model catalog](https://github.com/mintdotgg/free-3d-models). The local copies preserve geometry and reduce embedded texture resolution. The figures, close-up hand and two cars retain up to 2048 px base color and 1024 px normal maps. Other props use up to 1024 px base color and 512 px material maps. The renderer scales each model to street dimensions, lights the vehicle lenses and animates small head and body shifts on the figures.

| Model and source | Local file |
| --- | --- |
| [Black Sedan Car](https://mint.gg/free-3d-models/black-sedan-car) | `black-sedan-car.glb` |
| [City Commuter Bicycle](https://mint.gg/free-3d-models/city-commuter-bicycle) | `city-commuter-bicycle.glb` |
| [Yellow Taxi Cab](https://mint.gg/free-3d-models/yellow-taxi-cab) | `yellow-taxi-cab.glb` |
| [Cashier Character](https://mint.gg/free-3d-models/cashier-character) | `cashier-character.glb` |
| [Woman Holding Umbrella](https://mint.gg/free-3d-models/woman-holding-umbrella) | `woman-holding-umbrella.glb` |
| [Open Cardboard Box](https://mint.gg/free-3d-models/open-cardboard-box) | `open-cardboard-box.glb` |
| [Retail Cash Register](https://mint.gg/free-3d-models/retail-cash-register) | `retail-cash-register.glb` |
| [Wicker Fruit Basket](https://mint.gg/free-3d-models/wicker-fruit-basket) | `wicker-fruit-basket.glb` |
| [Slatted Park Bench](https://mint.gg/free-3d-models/slatted-park-bench) | `slatted-park-bench.glb` |
| [Drip Coffee Maker](https://mint.gg/free-3d-models/drip-coffee-maker) | `drip-coffee-maker.glb` |
| [Potted Ficus Tree](https://mint.gg/free-3d-models/potted-ficus-tree) | `potted-ficus-tree.glb` |
| [Green Metal Dumpster](https://mint.gg/free-3d-models/green-metal-dumpster) | `green-metal-dumpster.glb` |
| [Metal Street Trash Can](https://mint.gg/free-3d-models/metal-street-trash-can) | `metal-street-trash-can.glb` |
| [Red Fire Hydrant](https://mint.gg/free-3d-models/red-fire-hydrant) | `red-fire-hydrant.glb` |
| [Female Police Officer](https://mint.gg/free-3d-models/female-police-officer) | `female-police-officer.glb` |
| [Man in Denim Jacket](https://mint.gg/free-3d-models/man-in-denim-jacket) | `man-in-denim-jacket.glb` |
| [Man in Gray Suit](https://mint.gg/free-3d-models/man-in-gray-suit) | `man-in-gray-suit.glb` |
| [Man in Trench Coat](https://mint.gg/free-3d-models/man-in-trench-coat) | `man-in-trench-coat.glb` |
| [Man in Varsity Jacket](https://mint.gg/free-3d-models/man-in-varsity-jacket) | `man-in-varsity-jacket.glb` |
| [Police Officer Character](https://mint.gg/free-3d-models/police-officer-character) | `police-officer-character.glb` |
| [Man with Buzz Cut](https://mint.gg/free-3d-models/man-with-buzz-cut) | `man-with-buzz-cut.glb` |
| [Man with Dreadlocks](https://mint.gg/free-3d-models/man-with-dreadlocks) | `man-with-dreadlocks.glb` |
| [Realistic Bearded Man](https://mint.gg/free-3d-models/realistic-bearded-man) | `realistic-bearded-man.glb` |
| [Woman in Tracksuit](https://mint.gg/free-3d-models/woman-in-tracksuit) | `woman-in-tracksuit.glb` |
| [Closed Fist Hand](https://mint.gg/free-3d-models/closed-fist-hand) | `closed-fist-hand.glb` |

The ten match models are reused across the roster. The shared renderer adds skeletal weights, procedural movement, outfit tints, hats and contact shadows. The first-person view uses the hand mesh with a custom pose, cuff and chain. The fictional Mercer movie prop uses original geometry and generated surface artwork in both views.

### Materials and audio

The [Poly Haven](https://polyhaven.com/license) textures use the 1K maps, converted from JPEG to WebP. Diffuse color uses sRGB and normal and roughness data use linear sampling.

| Source | Creators | Local files |
| --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | `asphalt_02_diff.webp`, `asphalt_02_nor_gl.webp`, `asphalt_02_rough.webp` |
| [Dark Brick Wall](https://polyhaven.com/a/dark_brick_wall) | Dario Barresi and Dimitrios Savva | `dark_brick_wall_diff.webp`, `dark_brick_wall_nor_gl.webp` |
| [Concrete Pavement](https://polyhaven.com/a/concrete_pavement) | Charlotte Baglioni | `concrete_pavement_diff.webp`, `concrete_pavement_nor_gl.webp` |
| [Concrete Wall 007](https://polyhaven.com/a/concrete_wall_007) | Dario Barresi, Rico Cilliers and Charlotte Baglioni | `concrete_wall_007_diff.webp` |

Kresiek The Furry recorded [AMB Rain Loop 2](https://opengameart.org/content/amb-rain-loop-2). The local `rain.mp3` uses the segment from minute five to minute six, with a four-second equal-power crossfade and 160 kbps stereo encoding. Shooting mode reuses the original Midnight Rush score. The rest of the soundscape is synthesized in `src/corner/sound.ts`.

The preview code generates the signs, skyline, storefronts, fixtures and package art. It also builds the Lantern Street gateway, clock tower, market stalls, produce, Orion Station and the pier wheel. Poster and display compositions reuse the project's fictional portraits `p4`, `p11`, `p18`, `p39` and location artwork `a7`, `a9`, `a13` from `public/images/`. Type uses system fonts. The HTML includes Three.js and its GLTFLoader under the [MIT license](../public/three-LICENSE.txt).
