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

## Battle sheets · 14 December 2026

The built-in image generator created two square 1,254 pixel sheets from text. Both use fictional adult characters and are stored locally as WebP at quality 90.

- `duels.webp` has three panoramic rainy street scenes in collector, police and gang order. Each has a fixed opposing lead on the left and the same player on the right.
- `lineup.webp` has a six-column, three-row transparent cast. Twelve left-facing crew designs correspond to portrait groups. The last row has two right-facing figures per opponent type. Large groups reuse designs. The roster controls retain individual names, portraits and HP.

The canvas composes additional participants in depth rows. A marker identifies the chosen helper. Run uses a moving skyline, hand-drawn articulated figures and a roll indicator. Reduced motion skips moving effects and preserves the result text.

## Music and effects · 14 December 2026

The two original scores share a melody in D minor. Rain on Glass plays at 75 BPM with piano, bells and strings. Midnight Rush doubles the tempo and adds horns, bass and percussion. Each loop lasts 51.2 seconds. The stereo MP3s in `public/audio` ship with the game.

To render both tracks again, run `python3 scripts/music.py` from the project root with NumPy, SciPy and lameenc installed. The script synthesizes every instrument. Web Audio generates the command, response and outcome sounds in `src/sound.ts`. Audio playback does not consume game randomness.

The outcome screen uses the relevant panorama from the battle sheet. The full result remains available in Career.
