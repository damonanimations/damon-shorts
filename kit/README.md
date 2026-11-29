# Damon Animations kit (Tall Tale 3D add-ons)

Approved, polished pieces from the first video ("What's really under the road", 26 Nov 2026). Every daily run copies these into its new Tall Tale project right after `new_video.sh tall-tale <name>`:

| file | copy to | what it adds |
|---|---|---|
| `toon.js` | `src/core/toon.js` | **lit by the scene** (Lambert material + emissive floor `Toon.GLOW` 0.5, so characters take each scene's light colour; `Toon.LIT = false` restores the flat look), glossy vinyl highlight on the body, `hat: 'hardhat'` (symmetric, fully inside the sprite), `pattern: 'hivis'` vest, props `PROPS.shovel / rake / clipboard / thumb / phone` (phone = old telephone receiver; hold with `armR: [110, 60]` so it shows beside the head) |
| `road.js` | `src/core/road.js` | `rbox` rounded boxes; machines `digger()` (2-link IK arm, `.reach(u, v, curl, swing)`, `.load()`), `dumpTruck()` (rear-hinged bed, `.tip(k)`), `roller({ big })`, `paver()`, `sprayTruck()` with driver `station`s (`.seat` = seat top; sitting toon feet at seat - 0.39 m, roof clears the head); `layerBlock`, `roadSection`, `pothole`, `holedAsphalt`; effects `puffs`, `rain`; sets `suburb`, `lab`, `bush` |
| `main.js` | `src/main.js` | fade-in only, hard cut at the end (no end card). **Shot transitions:** every shot change is a 0.22 s dissolve by default; a shot can set `trans: 'cut'` (impacts, smash cuts) \| `'push'` (zoom through into the next shot, 0.35 s) \| `'whip'` (fast blurred slide), and `transDur` |
| `engine.js` | `src/core/engine.js` | **premium look:** ink outlines on every 3D object (from the depth buffer; `look.ink` 0 to turn off, `inkWidth`, `inkCol`), grade with coloured shadows (`look.tint`, `tintCol`, default navy `#2A2350`), S-curve contrast (`contrast`), film grain + vignette |
| `captions.js` | `src/core/captions.js` | captions at y 780 (about 40% of the frame height), like the reference Shorts. A `caps` chunk can carry `@word` to time a display text to a different spoken word: `"1950,@nineteen"` shows **1950,** while the voice says "nineteen fifty" |
| `fx.js` | `src/core/fx.js` | mood + in-world text: `practical('lantern'\|'candle'\|'bulb'\|'lamp'\|'screen')` lights you can see (real PointLight, `.flicker(t)`), `windowGlow`, `shaft` light beams, `dust` motes, `flipBoard(title)` flip-number sign `.set(n)`, `calendar()` tear-off `.set(month, weekday, day, tear)`, `phone()` screen `.set({ title, big, lines })`, `night(scene, sun)` turns a day set into night |
| `site.js` | `src/core/site.js` | construction site: self-climbing tower `crane()` (`.set({ n, climb, slew, trolley, hookY, tilt })`, `.jibOn()`), rising `building()`, rooftop `derrick()`, builders' `hoist()`, `twoStorey()` house, `site(E)` set. From "How does a crane build itself taller?" (26 Nov 2026) |
| `tunnel.js` | `src/core/tunnel.js` | tunnelling: `tbm()` boring machine (`.set({ spin, xray, mud, erect, jack, belt })`), lining `ringGroup()`, river cutaway `diorama(E)` (`setDig(P, deep)`, `setRings`), `riverbank(E)` set, `boat()`, `shrine(Toon)`, 2D `confetti()`. Needs `road.js` (rbox). From "How do they dig a tunnel under a river?" (27 Nov 2026) |

| `move.js` | `src/core/move.js` | house moving: `foundation({ fresh })` (beam notches, `.plug(k)`), `houseRig(look)` (twoStorey on steel I-beams, hydraulic `jack`s, timber cribbing stacks, wheeled dollies; `.set({ lift, beam, jack, crib, dolly, roll })`), `towTruck()` (open side windows so a seated driver shows; `.seat`, `.spin`), `towBar()`, 1930 brick `oldOffice()` on rollers with a removable front wall for a cutaway (`.front`, `.spots` for clerks, `.roll`). Needs `road.js` + `site.js`. From "How do you move a whole house without breaking it?" (27 Nov 2026) |
| `lock.js` | `src/core/lock.js` | canal locks: `lockSet(E, { night, sunset })` a flight of 3 chambers climbing a hill from a sea approach to a lake (`.levels([y0,y1,y2])`, `.gates[g].set(open)` mitre gates, `.ship` container ship with night windows, `.ducks`, `.cutaway(on)` hides the near side and shows the culvert under the floors, `.flow(t, on)` glowing flow streaks + floor jets, `.surf(t)` ripples, night floodlights + control hut), `ship()`, `duck()` + `duckProp` (hand prop), `panel()` control-room screen with a live lock diagram, `valveWheel()`, `floodlight()`. Needs `road.js` (rbox). From "How does a giant ship climb a hill?" (28 Nov 2026); `example/locks-shots.js` shows the timeline (`lockState(t)`) and the S01/S18 bookend camera |
| `junction.js` | `src/core/junction.js` | traffic crossroads at dusk/night: `junction(E)` set (`.mode('dusk'\|'night'\|'xray')`, x-ray road over a blue grid), saw-cut `loopDecal()` (`.set({ trace, glow })`), buried `loopWire()` with current dots (`.update(t, speed, col)`, `.hot(k)`, `.dots`), see-through `fieldDome()` (`.set({ on, squash, warmK, alpha })`), mast-arm `signalHead()` (self-lit lenses, `.set('red'\|'amber'\|'green')`), `cabinet()` (door `.open(k)`, live `.screen({ status, hot })`), `toyCar(col)` (windows painted on the cabin faces, `.roll`, `.lights`), `bike(col)` with kickstand, `detectorCam()`, `radarUnit()`, `senseCone()`. Needs `road.js` + `fx.js`. From "How do traffic lights know you're waiting?" (28 Nov 2026) |
| `qa.js` | `src/core/qa.js` | **QA gate** (step 4a): `qa(id, scene, cam, { details })` called by every shot right after it renders; `markToon(toon, { ground })`; `fitCam({ pts, dir, fov, box })` framing solver; `corners(obj)`. Checks: characters partly out of frame, faces/details under the caption band, details blocked (raycast, toon alpha aware), toon opaque pixels inside any solid mesh, feet below/above ground, two characters overlapping, **camera inside a solid**. Details can be `optional` (props seen in passing: fully in or fully out) or `dressing` (may be cropped, never to a sliver) or `exits` (vehicles driving out of shot) |
| `tools/capture.mjs` | `tools/capture.mjs` | adds `qa [step]` (runs `window.QA(t)` across the film and prints every failure) and `eval <js>` modes. `main.js` exposes `window.QA` |

`example/traffic-lights-shots.js` + `-script.json`: the published traffic-lights video (29 Nov 2026), after 3 more review rounds. Lessons: (1) a transparent decal can vanish behind a transparent-capable road when seen from the far side: set `X.loop.decal.renderOrder = 2`; (2) additive glows (field domes, glowing cut lines) eat anything inside or on them: park props beside a glow, not in it, and drop bloom (`bloomThreshold 0.9`) in that shot; (3) to show a loop under a car in x-ray, ghost the car (clone its materials once, toggle `transparent` with `needsUpdate = true`); (4) a background character must not stand idle through a green light: hide him in green shots; (5) never let a comment swallow code on the same line.

`example/road-shots.js` + `example/road-script.json` are the full approved road video; `example/move-shots.js` is the house-moving video (convoy, cutaway office, sepia flashback helpers), for reference on how shots use the kit (`seatOn`, trench digging, framing).

Rules: if a run improves a kit file or adds a reusable piece, commit the improved file back here (normal commits only).

## Premium pass (27 Nov 2026)

These changes come from a frame-by-frame study of three reference Shorts in the same 3D-with-2D-characters style. The full study is the "What Makes These Shorts Look Premium" doc.
`engine.js`, `toon.js`, `captions.js` and `main.js` give the look automatically. The rules below are for the shots you write.

1. **One mood light per scene.** At least 40% of shots should NOT be plain midday sun. Use dusk or night (`fx.night`) or interiors with a practical light IN FRAME (lamp, lantern, candle, screen, glowing window). Use a warm key on the subject against a cool fill. Add `dust` in lit interiors.
2. **A colour chord per set.** Use one dominant hue plus one complementary accent, with the warm colour on the focal point. No neutral greys: tint shadows (`look.tint`) and use navy/plum darks. Keep some clean near-white surfaces (walls, paper, screens) so colours pop.
3. **Camera always moving, and bold.** Aim for under 5% nearly-still frames. Use close hero shots on a wide lens (fov 55-70, face filling 30-50% of the frame) and blurred foreground framing objects (a door edge, a hand, a lamp). Use top-downs, worm's-eye views and a Dutch tilt on panic beats. Push in on explanations, arc fast on gags. Give impacts a 2-3 frame shake.
4. **Designed transitions.** Dissolve by default (automatic). Use `push` when going "into" something (a screen, a hole, a window) and `cut` only for smash cuts on an impact word. Aim for one match cut per video, where a shape in one shot becomes a shape in the next.
5. **Characters touch the world.** They sit, lean, hold and use props, press buttons and react on the stressed word: shock, smug, sly, laugh, sweat. Make the move in 2-3 frames, then hold ~0.3 s. The world can act on them too.
6. **Numbers live on props.** Use `flipBoard`, `calendar`, `phone`, signs and stamps instead of floating text tags.
7. **A running gag and a bookend.** Grow one small background gag across the video, and make the last shot echo the first shot's composition with the change visible.
8. **Measure it.** After the final render, run `python3 kit/tools/look_stats.py renders/<name>.mp4`. Targets: near-still frames < 5%, deep darks >= 6%, highlights >= 6%. If a number misses, say so in the report.

`example/premium-test-shots.js` is a small test scene using all of it: a night room with a lantern, candle, flip board, calendar, phone and dust, a push transition, and a night street.

## Voice rule: years and numbers (27 Nov 2026)

The voice reads digits literally: "1950" comes out as "nineteen hundred fifty". Always write years and tricky numbers in a line's `text` the way a person says them, and keep the digits on screen with a `caps` anchor:

```json
{ "text": "so in nineteen fifty, they lost the name.", "caps": "so in | 1950,@nineteen | they lost | the name." }
```

`Wd()` lookups then use the spoken word (`Wd('nineteen', 12)`, not `Wd('1950', 12)`). Listen to every year and number in the voice track before building shots.
