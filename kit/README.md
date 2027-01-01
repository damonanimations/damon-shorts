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
| `sub.js` | `src/core/sub.js` | submarine set (29 Nov 2026, built for the Submarines topic, NOT yet published): `submarine({ xray })` toy sub (painted hull, sail + red diving planes, vent flaps `.set({ vents, planes, prop })`; x-ray adds inner hull, annular ballast tanks `.fill(f, a)`, air flasks + pipes `.air(t, on)`, flood arrows `.flood(t, dir)`, vent bubbles `.vent(t, on)`, framing `.pts(name)`), `harbour(E)` dusk/night/under-water set (`.mode('dusk'|'night'|'under')`), `blueprint(E)` navy grid x-ray room (`.waterline(on, y)`, reused by zip.js shots), `interior(E)` sub interior with OXYGEN MAKER + DAYS UNDER board, `fish()`, `bubbles()`, `splash()` (solid outlined cartoon puffs: they write depth so no ink shows through). Source: `example/submarines-shots.js` |
| `zip.js` | `src/core/zip.js` | macro zipper (29 Nov 2026, "How does a zipper actually zip?"): `zipper({ xray })` giant brass zipper `.set({ xs, tab })` (teeth with a bump on the +x face and a painted hollow on the next tooth's face, staggered rows, Y-opening from `gapAt(x, xs)`, slider plate with YKK painted on, cheeks, mouth wedge, hinged pull tab; every part inside the slider is built from the same formula with >= 3 cm clearance), `desk(E, zip)` night set with a huge desk lamp, `toothSolo()` (bump/hollow glows), `ladybug()`. Source: `example/zippers-shots.js` |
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

## QA tools added 29 Nov 2026

- `tools/sound_check.py <project>` (QA gate a2): run after `node tools/capture.mjs cues` (the kit capture.mjs now stores the shot list in `data/cues.json`). It loads the effect functions from the project's `tools/mix.py`, renders each cue type and classifies it by what it actually plays (non-tonal / single tone / multi-note low / MULTI-NOTE CHIME). Fails on any multi-note chime outside the final shot, more than one in total, or two single dings < 1 s apart. `sparkle`, `chirp` and `bubbles` classify as multi-note chimes: don't use them.
- `tools/chime_scan.py data/mix.wav --final <final shot start>` (QA gate d): listens to the final mix (1-5 kHz steady-pitch notes) and fails on any run of 2+ chime notes outside the final shot.
- `tools/align_words.py <project>`: Whisper can't download in the cloud workspace; this force-aligns each line's words with PocketSphinx (`pip install --break-system-packages pocketsphinx`, model ships in the wheel) so one-word captions land on the syllable. Run after words.py.
- `engine.js`: ink outlines now fade out between 260 and 420 m, so huge sea/seabed planes don't draw a stray horizon line at the far clip.
- Lessons: (1) a Toon's hand drawn past the cut-out canvas edge simply vanishes and reviewers read it as "hand inside a prop": keep pointing arms raised (e.g. `[160, -20]`), never horizontal; the zipper shots check `toon.hands` every frame. (2) Never put a `//` comment in a replacement mid-line: it swallowed code and the page failed to boot silently (use `/* */`). (3) Things that only touch on screen (fish behind a sail, bugs beside a tab) still read as phasing to viewers: keep a visible gap in screen space too, not only in 3D.

## Submarines run, 30 Nov 2026 (published at the user's request with the open defects below; https://www.youtube.com/watch?v=5Q1QNbIzjAE)

`example/submarines-shots.js` + `sub.js` are the state after three fix rounds; automated QA (439 frames) and the sound check pass, but the 3rd independent review still found must-fix issues. Next run: fix these, then a fresh review:
1. S07 / S16 fish: after moving the sub 1.3 m out from the pier (`SZ = -1.3`, so water shows between hull and pier), the fish positions (world z 0.6 / 0.4+) now overlap the bow (S07) and the school overlaps itself and the propeller on screen (S16). Place fish relative to `SZ`, and add a SCREEN-space overlap check (projected bounding boxes), not only the 3D distance check.
2. S01 at ~3.2 s: `ventsK()` now shuts the vents as soon as the bow vents reach the water, so the diving sub shows closed vents. Better: keep vents open and hide only the flaps that are below the water (per-flap visibility).
3. Interior bulbs were moved to z -0.75 (`sub.js` interior) to stop the shade touching the pipes; on screen the cords now cross the pipe bundle (S13, S15). Hang the bulbs from the ceiling in a gap between pipe runs, or move the pipes to the wall.
4. S11: a pier piling lines up with the surfacing sub's deck; S17: Damon's thumbs-up hand touches his own head outline (use `armR: [150, -20]`); S01 3.2 s the propeller looks detached from the stern (add a visible shaft/hub).
5. Underwater light shafts read as flat-topped boxes above a hard seam in S07/S08/S16: fade their tops or hide them when the camera sees the seam.
Lessons: (a) a Toon's right hand at mid arm angles sits at x ~500 of the 512 px canvas, so any prop drawn to its right is sliced: carry props inside the canvas (`armR: [22, 6]`, prop hanging below the hand). (b) `splash().update` now takes `cull(pos, size)` so puffs never show inside a hull, and hides puffs smaller than 0.14 (they rendered as dark ink specks). (c) The shots' `shoot()` QA now fails on spray puffs or bubbles inside the hull or sail. (d) Every repositioning fix needs a fresh full-frame look: three of the round-3 defects were regressions from round-2 fixes.

## Viral format (30 Nov 2026): overrides parts of the Premium pass

From a frame-by-frame study of a Short in this same style that got 1M views ("Why do trucks raise and lower their lift axles?") against the same creator's 1.7K-view WWII-submarine story: same art, voice, captions and loudness, so the gap came from topic, hook and story. Full rules are in the shorts skill (sections 2-3) and the daily task.
- **Premium rule 1 is relaxed:** the hook shots must be bright and saturated (never a dark, night or murky first frame); mood lighting is optional later; keep most of the runtime bright, with a new set per "that's why" scene.
- **Recurring rival Rex:** `{ body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] }`, height 1.6. He mocks the thing early in one quoted line and is proven wrong at the payoff.
- **Story-explainer shape:** oddity hook with a character in frame, Rex's jab by ~7 s, 2-3 scenes where the mechanism saves the day, two everyday comparisons, two quoted lines, a physical running gag paid off in the last shot, end on a laugh.

## Touchscreens (1 Dec 2026): first viral-format video

| file | copy to | what it adds |
|---|---|---|
| `touch.js` | `src/core/touch.js` | bright snowy street `snowStreet(E)` (bus shelter with wide-set posts and no bench, BUS sign `.signPole`, snowy pines, houses, a SAUSAGE PHONE PEN stall with a readable WORKS IN GLOVES! banner `.stall.pts()/.banPts()`, falling snow `.snow(t)` / `.flakes`, boot prints `.prints`), giant `bigPhone()` (chat / incoming-call / connected screens, missed-call badge, handset icons, `.screenUV(u, v)`, `.pts('screen'|'top'|'body')`), `hand3D('mitten'|'ink')`, `sausage3D()`, x-ray `touchRig()` (wire grid + charge dots, drained crossings turn grey, scan bar, target ring, sparks), `finger3D()` (`.solid(true)` plain finger for touch shots, `.solid(false)` x-ray). Needs `road.js` (rbox), `sub.js` (blueprint room) |

- `toon.js`: a hold prop with `.cover = true` (mittens) replaces the ink hand dot.
- `main.js`: no fade-in at all now: frame 1 must be fully bright (viral format).
- Lessons from 3 review rounds: (1) bench legs behind standing characters read as a third leg: no benches behind people; (2) props hovering over a surface must keep a clear air gap on screen, not just in 3D (a sausage tip "on" the far rim reads as touching); (3) a see-through mitten reads as "under the glass": keep it opaque and lift it away to reveal the result; (4) drained crossings must stay visible (grey), not vanish; (5) higher camera pitch on wide crowd/stall shots stops background trees "growing out of" hats and roofs; (6) frame tall props (a sausage) with their top point in the fitCam list so captions never cross them.

## Microwaves (2 Dec 2026): "Why is microwave food still frozen in the middle?"

| file | copy to | what it adds |
|---|---|---|
| `microwave.js` | `src/core/microwave.js` | bright `kitchen(E)` (back wall z -1.4, counter top `KT.top`, a table at `KT.table` with a 1.3x lasagne dish `.dish`, the microwave `.mw`), `microwave()` (hollow cavity, dotted see-through door, glass turntable with a dish, live control panel; `.set({ door, on, spin, display })`, `.pts('front'|'cavity'|'panel')`), `lasagne()` (`.set({ heat, frost, fork, cool })`: bubbling edges + steam, frozen middle with crystals, a fork stuck upright, `cool` turns the dish icy blue), x-ray `mwXray()` (magnetron + waveguide, wave dots, bounce paths, hot/cold spot floor; `.dish`, `.set({ on, waves, bounce, spots, spin, heat, frost, cool })`), `molecules()` (rocking water molecules + flipping field arrow `.arrow`), `sliceRig()` (giant cut-open lasagne: hot band `band` + `creep` inward, blue core), `lcd(text)`, sets `beach(E)`, `playground(E)` (merry-go-round `.spinTo(a)`, sprinkler `.water(t)`), `radarLab(E)` (1940s lab, a glowing radar unit `.mag` / `.core`, shoot in sepia). Needs `road.js` (rbox), `world.js`. Source: `example/microwave-shots.js` |

- `tools/align_words.py`: hyphenated words ("merry-go-round") are now split for the PocketSphinx dictionary and merged back, instead of failing the whole line.
- Lessons: (1) the QA gate fails any character partly out of frame, including legs below the bottom edge when hidden behind a table, so frame people full-body and let the props in front give the close-up feeling; (2) a fork or steam in front of a face in a two-shot hides it: move the character sideways (`DM2`) rather than hiding the prop; (3) `blink(t)` blinks at t = 0, so give frame-1 characters an offset (`blink(t, 1.2)`); (4) a stack of thin discs reads as pancakes: build machine parts as a box with a glowing window; (5) an ink-black 3D hand in a bright macro reads as a blob: show "stays cool" with a colour change on the object instead.

## Headphones (3 Dec 2026): first video on the user's own ElevenLabs voice

| file | copy to | what it adds |
|---|---|---|
| `hp.js` | `src/core/hp.js` | `backyard(E)` (+ `.leaves(t, from, to, power)` leaf-blower stream), `cupRig()` (giant earcup cut open: mic, chip, speaker, ear, noise/anti/sum wave ribbons), `waveRig()` (NOISE + ANTI waves merge into a flat line), `tugRig()`, `sandRig()` (pile shovelled into a hole), `street(E)` (bus `.busAt(x)`, plane), `bubble(text)` (comic speech bubble), `cabin(E)` (1978 airliner: flat walls, window row, seat rows, `.seat(r, x)`) |
| `toon.js` | `src/core/toon.js` | `st.phones = true \| { cup, col, foam, lift }`: over-ear headphones on any character (`lift` raises the right cup; `foam` = old airline foam pads) |
| `tools/align_full.py` | `tools/align_full.py` | OWN VOICE FILE without Whisper: put the audio in `data/narration.wav`, the exact words in `script.json` lines, run it: one PocketSphinx pass over the whole file writes `lines.json` + `words.json`. Add unknown words to `ALIASES` (e.g. "deafened", "Damon's"). |

- Own-voice workflow: the user generates the script in ElevenLabs and sends an MP3. Tighten its pauses and lift the pace (`silenceremove=stop_periods=-1:stop_duration=0.16:stop_threshold=-38dB:stop_silence=0.15,rubberband=tempo=1.05`: 54.4 s became 47.8 s), add 0.25 s lead + 0.45 s tail of silence, then `align_full.py`.
- Lessons: (1) a sitting cut-out must stand at the FRONT edge of its seat (seat z + 0.3) and the seats beside it hidden, or it intersects the cushions when it turns to face the camera; (2) a half-cylinder "fuselage" renders as a broken wedge: build cabins from flat walls; (3) wave ribbons must sit in front of any cut-open model (z beyond its radius) or they vanish inside it.

## Fridge (4 Dec 2026)

| file | copy to | what it adds |
|---|---|---|
| `fridge.js` | `src/core/fridge.js` | everything in PROFILE (front -x, back +x): `fridge()` (`.set({ door, fog, hot })`: icy fog out of the front, glowing red condenser coils + heat shimmer at the back, door hinged on the far side so it never blocks the camera), `fridgeXray()` (cut-away loop: food heat specks into the evaporator, compressor throbs, dots turn red, coils dump heat out the back; `.set({ flow, absorb, squeeze, dump, food })`), `thermo()` (wall thermometer, `.set(k)`), `patentDesk(E)` (1930 study: chalkboard + pinned patent drawing; no real person shown) |

- Lessons: (1) a fridge seen dead side-on reads as a box: angle the camera to the front (yaw about -0.4) so the lit, open fridge reads, and let the back's glow light up the character beside it; (2) wall props in the kitchen must sit below the upper cabinets (y < 2.1) and away from the open door's sightline, or QA flags them as blocked; (3) a desk lamp light close to a paper prop blows it out: keep lights 0.6 m+ away and bloomThreshold near 0.97 for paper.

## Channel rules from the monetization playbook (5 Dec 2026) — apply to EVERY video
Full notes: "claude/monetization-playbook.md" in the claude.ai "Youtube" project.
1. Frame 1 = the danger / surprise / rule-breaking thing ALREADY happening, characters big. Never a character standing next to an object (fridge 55.5% vs headphones 66.6%).
2. Opening line leads with the weird part, not the known part.
3. A new idea every 10-15 s (new place, reveal or gag), not just a new angle.
4. Fix one thing at a time: low stayed-to-watch -> change only the hook; low avg % viewed -> change only the script/pacing. Keep the voice fixed while testing (Akira).
5. Keep the fingerprint every time: Damon + Rex, "Here's the funny part", Rex proven wrong, bookend final shot, our sound set, our own jokes.
6. Value: one real fact the viewer didn't know + one laugh. Facts stay sourced.
7. Title = the plain question; say that phrase aloud early; natural description; few hashtags.
8. Quality over volume; never delete and re-upload a flop; posting time doesn't matter.

## Plane lessons (2026-12-05)
- Hanging characters: `markToon(rex, { airborne: true })` and pin him to a point on the model (`J.nosePt`) with a fixed drop, so he moves with the jet.
- Shoot hanging shots from below with the sky behind the character; a ground-level camera makes him look like he's standing.
- Keep a character's points in the camera framing for every shot he's in, or `fitCam` crops him.
- Big jets hide things: film gear and nose from the front quarter, never past an engine nacelle.

## Fizz lessons (2026-12-06)
- Bleeped swear: keep the raw take as data/narration_raw.wav, find the word by energy (the "f" fricative is quiet high-frequency hiss before the vowel), mute from the vowel onset to the end of the word and lay a 1 kHz tone at the voice's RMS there. Caption it with `caps` and an anchor: `"What the | F#%K!" @fuck` (asterisks are stripped by captions.js).
- Keep the user's natural spacing on ElevenLabs takes when they ask: pad only, no silenceremove.
- Props held by toons: draw them in 2D with holdR, then find world points with `toonPt(toon, cx, cy)` (after .face) to attach 3D effects (spray, straw).
- A 3D straw/rod in front of a cut-out: offset its ends ~5-9 cm toward the camera so the head doesn't swallow it.
- Factory conveyors: solve the belt phase so a bottle sits exactly under the machine at the cue word.
- sound_check allows at most 1 multi-note chime: "bubbles" and "sparkle" both count; use "sizzle" for fizz.

## Texts lessons (2026-12-07)
- texts.js: beach, underwater (cable + pulses + fish + coral + a big shark), chatPhone (readable chat UI + BLOCKED stamp), bubbleSign, globe (pins, route, plane, timer), tower, rings, packets, cableCut (with a hair for scale).
- Chat bubble billboards must use alphaTest (not transparent/depthWrite false) or the ink pass draws outlines of things behind them through the bubble.
- Keep floating bubbles below the caption band: frame the character lower (box y0 1200) and put the bubble ~0.4 m above the head.
- Objects shared between shots (the jet) must be hidden in every other shot's reset; a frame rendered on its own starts from defaults, not the previous shot.
- Lathe-built bodies (the shark): colour by vertex position (vertexColors) rather than a gradient map; lathe UVs make "top" hard to aim.
- mix.py cue names: no 'buzz' or 'splash' — use chug / plop + whoosh.

## Mall lessons (2026-12-08)
- Hook rule from the numbers: fizz kept 80% of the people who stayed (35 s of 43.6) but only 55.5% stayed; texts 52.4%; headphones 66.6%. The body works; the first 2 s decide it. Open on something that looks impossible in frame 1 (headphones: leaf blower, can't hear it), not on emotion or an ordinary action.
- mall.js: mall atrium (night mode), convertible car (hood/battery/fuel gauge/sealed cap), dock (roller door, people door, freight lift cut-away), checklist card, ghost outline.
- Seated toon in an open car: legs 'sit', at(seat - 0.39 m), markToon ground = that height, and include the feet point in the framing so QA sees the whole toon.
- Telephoto (fov ~30) from far away makes a background (the entrance doors) look big behind a close subject.
- A gauge or prop behind a steering wheel is invisible from the driver's view: put it on the centre console.
- Speech bubbles in tight shots: keep them on the side away from props (steering wheel, windshield frame), clear of the caption band, w ~0.7 m.

## Doors lessons (2026-12-08)
- doors.js: supermarket shopfront with sliding glass doors, sensor box + LED, radar shells, echo rings, IR curtain; windy 1950s Texas street (sepia) with a swing door, dust and tumbleweeds.
- "Invisible" character: Toon.mat is transparent, so fade with toon.mat.opacity (reset to 1 in every shot).
- Translucent shells read poorly against bright daylight; keep normal blending, a saturated colour and a bright rim ring.
- mix.py has no 'rumble': use repeated 'whoosh' for wind. align_full.py needs ALIASES for possessives like "bat's".

## Standing rules (from Ishaan, 2026-12-09)
- NO background music bed: set "music": "none" in script.json (sound effects + voice only).
- Ishaan posts the videos himself from the YouTube app and adds a trending song from the Shorts audio library muted to 0%. So: hand him the MP4 + title/description/tags; don't upload unless he asks.
- Testing a myth-busting niche next (Rex believes the myth, Damon tests it).

## station.js (petrol myth, 2026-12-09)
- forecourt(E): canopy, pump island (z 2.1), pumps at x ±1.75 with NO MOBILE PHONES signs on the -z (car) face, shop, pylon, bin. Pumps sit between a +z camera and the car: shoot nozzle/flap shots from the side (yaw about -1.2) and hide pump B + the near canopy column for wide shots.
- nozzle(), spark(), crackles(), fumes() (ignite = orange flash), card(title, big), chamber() (phone in a glass box of fumes).
- Myth-busting format: Rex believes the myth, Damon says WRONG straight after Rex's shout, the real danger lands as the twist, Rex is caught by it at the payoff, Damon smirks on the last line (no spoken attribution).

## rice.js (rice myth, 2026-12-10)
- bedroom(E): Rex's room filled with rice; setLevel(h), stream.set(k,t) pours through the window, spray.set(c,k,t) for digging.
- phoneProp(caseCol), plug(), portXray() (rotate x -90 deg so the port faces the camera), fan(), drops().
- qa.js: toon.qaBuryY = height below which a character is buried (rice/water); those parts may leave the frame without failing QA.
- Framing lesson: fitCam fits the WIDEST constraint; for a big face in frame 1, keep the pts narrow (w 0.3) and the person close to camera with the set behind.

## cabin.js (plane-door myth, 2026-12-11)
- cabin(E): airliner interior, plug door in the left wall with lever, EXIT sign, .door.set({handle,inward,swing,strain}), .ground(on) shows airstairs/tarmac; skyHigh(E); doorXray(); tubXray(); driveway(E) with .pile(k) bag mountain; bags2D/juice2D hand props.
- Tight interiors: fitCam pushes the camera through walls. Hand-place cabin cameras (M(from,to,at)) near the ceiling (y ~2.1, clear of the bins) looking down, so faces sit ABOVE the caption band (y 700-862) and seated people BELOW it.
- capture.mjs qa <step> <from> <to> checks just a time range (fast iteration).
- Big hand-prop drawings get clipped at the top of the toon canvas; keep them at or below hand height.

## QA gate (2026-12-11, after the plane-door video shipped with 24 errors)
- Read kit/QA_CHECKLIST.md and kit/QA_ERROR_LOG.md before QA. Four gates on the FINAL render: qa.js (0 failures, nothing silenced), review_sheets.py at 4 fps read sheet by sheet, glitch-hunter agent (GLITCH_HUNTER_PROMPT.md), viewer agent.
- qa.js new checks: phasing (props count even if noSolid), canvas-edge (drawing cut off by its own cut-out), grips (qa(..., { grips: [{ toon, hand, target }] })), continuity (no jumps between frames / across cuts).
- Never mark seats, stairs, vehicles, doors or anything a character touches noSolid to get a pass. Keep set colours away from Damon blue (#3C6FB6) and Rex orange (#E07A2E).

## Rebuilding after a workspace reset (added 1 Jan 2027)
`kit/project/` is the complete current engine (src, tools, index.html). To start: copy the skill's `styles/tall-tale/example` (fonts + vendor) to `/root/faceless-shorts/<name>`, then `kit/project/*` over it, and `kit/tmpl/*` to `/root/faceless-shorts/_tmpl/`. `pip install pocketsphinx scipy`. Each Short = `_tmpl/<name>.py` (gen2) + one kit in `src/core/`.
