# Image prompts for Gemini

For the owner to paste into Gemini. Gemini makes new images; it does not look up real photos. Real photographs of the real places are better wherever you have them (see "Real photos first"). Every file you add needs a line in `public/samples/CREDITS.md` (or `docs/clipart-sources.md`) saying who made it and how.

## Real photos first
Use your own photos, or photos with a clear free licence, for the place covers: Spitzkoppe, Fish River Canyon, Kolmanskop, Skeleton Coast, Swakopmund. A generated picture of a real place can show details that are wrong, and customers from Namibia will notice. Use Gemini for people scenes and for scenes that are not a named place.

## Shared style block (paste at the start of every prompt)
```
Natural documentary photograph, shot on a full-frame camera, 35mm lens, soft natural light.
Real skin texture and natural imperfections. Warm earth tones: sand, terracotta, dry-grass gold, deep shadow.
Candid, not posed. Plain composition with room around the subject.
No text, no letters, no logos, no signs, no watermarks, no flags or national emblems.
No glossy "catalogue" look. No extra fingers or hands. People look ordinary, relaxed and different from each other.
```

## Technical specs for every image
- Size: 1600 px wide minimum, 3:2 landscape (hero 16:9, 2400 px wide).
- Save as JPG or WebP. Aim for under 150 KB for cards and under 250 KB for the hero.
- Check faces, hands, signs and any writing at 100% zoom before using it. Reject anything with text in it.

## Prompts

**Hero (home page)**
`[style block] A Namibian family of four, ordinary clothes, sitting on the open tailgate of a bakkie at the edge of a red dune field in late afternoon, looking through a printed photo book together. The book is open and its pages show only photographs, no words. Low sun, long shadows. 16:9.`

**Wedding**
`[style block] An outdoor wedding in the Namibian countryside at golden hour: a couple walking together between acacia trees, guests blurred in the background, the bride's dress slightly dusty at the hem. Real, relaxed expressions.`

**Birthday**
`[style block] A backyard birthday gathering in Windhoek-style suburban garden: a child about 7 blowing out candles on a homemade cake, a few friends and an uncle leaning in, bunting made of plain coloured paper, a braai stand in the background. Different ages and faces, nobody looking at the camera.`

**Graduation**
`[style block] A young graduate in a plain black gown and cap outside a low modern university building under a clear blue sky, hugging a parent. Dry landscape and aloe plants beside the path. Not a gothic or Oxford-style building.`

**Family**
`[style block] Three generations outside a farmhouse in the Kalahari, a grandmother seated, grandchildren on the ground, a braai fire in the background. Late afternoon light, flat-topped hills behind. Everyone a different age.`

**Baby**
`[style block] Close-up of a baby's hand holding an adult's finger, on a plain cotton blanket, soft window light, shallow depth of field. No text on the blanket, no toys with writing.`

**Travel**
`[style block] A small group of friends at a roadside stop on a gravel road in Namibia, an old 4x4 with a spare tyre on the roof, a map spread on the bonnet (blank map, no printed words), long straight road and open plains behind. No passports, no documents.`

**Memorial (replaces the stock book stack)**
`[style block] A quiet shelf by a window with a framed photograph of an older man (face softly out of focus), a candle and a small dried flower arrangement, warm evening light. Gentle and respectful, nothing sad or staged.`

**Calendars tile and Prints & boxes tile** (until those products exist, either remove the tiles or use these)
`[style block] A wall calendar page pinned beside a window with photographs of the Namib dunes, blank dates (no numbers or words).`
`[style block] A set of loose photographic prints and a plain kraft box on a wooden table, soft daylight, no writing on the box.`

**Place covers: only if you have no real photo.** Write the real place name and describe what is genuinely there, then check it against a real photo.
- Spitzkoppe: `[style block] Granite domes and boulders at Spitzkoppe at sunrise, an arch of rock in the middle distance, orange light on bare rock, no people.`
- Fish River Canyon: `[style block] Wide view of Fish River Canyon from the rim at dusk, layered rock walls, a thin river far below, hazy purple-grey light, no people.`
- Kolmanskop: `[style block] The inside of a half-buried ghost-town house at Kolmanskop, drifts of orange sand across a wooden floor and peeling pastel walls, light through a broken window, no people.`
- Skeleton Coast: `[style block] A foggy Skeleton Coast shoreline at dawn, grey Atlantic, driftwood and old whale bones on pale sand, low cloud, no people.`
- Swakopmund: `[style block] The Swakopmund seafront promenade in morning fog, a long wooden jetty and a few strollers in jackets, cool grey-blue light.`

## Clip art
For the two-tone clip art, use the ready-to-paste prompt and accept/reject checklist in `docs/design-language.md` (section on imagery).

## Checklist before an image goes on the site
- [ ] No text, logos, flags, crests or signs anywhere in the frame.
- [ ] Hands, faces and background people look right at 100% zoom.
- [ ] The place or setting is Namibian, or is not claimed to be anywhere in particular.
- [ ] The colours fit the site (warm earth tones; not neon, not heavy teal-and-orange grading).
- [ ] File is under the size limit, with alt text that describes what is in it.
- [ ] Source and licence recorded.
