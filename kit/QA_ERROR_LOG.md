---
summary: Every defect that reached a posted Damon Animations video, with time, cause and the check that now catches it. Read before QA.
tags: [damon, qa, log]
updated: 2026-12-11
---
# QA Error Log
Append-only. Each entry: what slipped through, where, why my QA missed it, and the check that now catches it. The rules that came out of it live in [[QA Checklist]].

## 2026-12-11 - "Could someone really open a plane door mid-flight?" (posted public, 24 errors found by Ishaan's complaint, not by QA)
Link: https://www.youtube.com/watch?v=tHNzxK5i6FA

### Characters phasing into objects
1. Rex's head looks like it goes through the cabin window (0-2.0 s, 7.75-8.75, 33-36.75, 37-42.25); at 34.75-36 his head is gone. Real cause: his lean was so big that the drawing ran off the edge of his own cut-out, so half his head was never drawn and the window behind showed through. Now caught: canvas-edge check.
2. Damon looks like only a head on the seat (0-2.0, 9-10, 21.5-22.75, 37-37.75, 46-end). Cause: his blue shirt is the same blue as the seats, so his body vanished into them. Now caught: contrast rule (manual), seats must not share Damon's or Rex's colours.
3. Rex standing inside the car (15.75-17.0). Cause: the car was marked "not solid" so QA ignored it. Now caught: phasing check (counts props even when marked not solid).
4. Grocery bags appear in the sky and pass through the house roof (19.75-20.0); the "mountain" was floating bags. Cause: instanced props are never checked. Now caught: manual frame-by-frame review.
5. Windsock pole through the jet's tail (38.25-38.5). Cause: set dressing not checked against vehicles. Now caught: manual review.
6. The opening door swings through the flight attendant (40.75-42.25). Cause: the door was marked "not solid". Now caught: rule - moving set pieces are never marked not solid; phasing check.
7. Rex's legs sink into the stair platform (43.25-43.5), then he's buried in the stairs (44.25-45.75). Cause: stairs marked "not solid". Now caught: phasing check.

### Things cut off
8. Damon's beret cut off at the top (9.0-9.75, 21.5-21.75).
9. Rex's hat cut at the top (33.75-34.0); his head missing at 36.0-36.75 (same canvas-edge cause as 1).
10. Jet nose/tail cut at the frame edge (3.75-4.5, 38.0-39.25).
11. Rex cut in half by the door edge (43.75-44.0).
12. "10,000" touching its card edges; the line under it unreadable (14.5-15.75).
13. Bathtub sides out of frame, so it didn't read as a tub (25.5-27.25).
14. X-ray door swings out through the bottom of the frame (29.5-29.75).
Now caught: canvas-edge check, plus manual review of every frame at 4 per second for props and diagrams.

### Doesn't match the story
15. Rex's hand never touches the lever; the lever floats (4.75-8.75, 33-36.75). Now caught: grip check (hand must be within 45 px of what it holds).
16. Sweat drops fall from the door, not from Rex (0-2.0, 33-36.75). Manual review.
17. Damon's juice missing in most shots (only visible 9-10). Manual review: props a character "has" must be in every shot of them.
18. "Has to move inward before it can open" - the diagram swung the door further into the cabin, never out (27.5-29.75). Manual review: each diagram checked against its line.
19. Rex teleports from the wall to the doorway and hops up instead of falling out with the door (42.5-43.0). Now caught: continuity check (no jumps between frames or across a cut).
20. "The plane lands" showed a plane already rolling, no touchdown (38-39.5). Manual review.
21. On the groceries line Rex stands still instead of staggering (15.75-19.5). Manual review.

### Hard to read
22. "DOOR", "HOLE", "OUTSIDE: THIN AIR", "PLUG" labels too small for a phone (10-12.75, 22.75-27.25). Rule: on-screen text at least 48 px tall at 1080x1920.
23. The airstairs read as a white box with a yellow top, not stairs (43-45.75). Manual review: would a stranger name the object?
24. The open door was a white slab covering a third of the frame (42.75-45.75). Rule: no foreground object may cover more than 20% of the frame unless it is the subject.

### Why QA missed them
- I marked seats, stairs, the car and the door "not solid" so characters would stop failing the collision check, instead of fixing their positions. That switched off exactly the checks that would have caught 3, 6 and 7.
- The automated checker had no test for a drawing running off its own cut-out, for hands reaching props, for continuity, or for colour clashes.
- My own review used 1-frame-per-second thumbnails and I looked mainly at what the checker flagged.
- The Haiku viewer pass only saw 2-per-second thumbnails and was asked about the story, not glitches.
- The checker's "pass" was treated as the finish line. It isn't: it is the first of four gates in [[QA Checklist]].

## Coin (Dec 14) - caught BEFORE delivery by the four gates
Gate 1 (auto qa, 274 -> 0): knight helmet / hats / raised arms ran off the toon canvas (probe poses with bb before using them: safe raised pose = [100,-110]); bench crossed seated Damon (sit IN FRONT of the seat edge); faces in caption band; cameras inside walls with fitCam in a street (hand-place M() cameras); Rex teleported 9.5 m across cuts; pedestrians wrapped 0.7 m; sprite raycast crash (set ray.camera).
Gate 2 (4 fps review): flick hand short of Rex's face; race coin half out of frame.
Gate 3 (glitch hunter): hook coin only a glint, unreadable as a coin (now a big foreground coin); no coin over Rex on "through my head"; bullet and pen looped/respawned (one drop each now); pen landed 1.5 s after "lands"; captions over the macro coin; frying pan vanished mid-video; tink flash above helmet.
Gate 4 (viewer): hook too static; flick easy to miss; Rex barely reacts to the pen.
Known, not fixed: the flick still stops just short of Rex's forehead (kid arm length limit of the toon canvas).
New QA tool: qaCropY (deliberate medium framing: legs may leave the frame bottom, head may not).

## Bull (Dec 15) - caught before delivery
Gate 1: Rex/matador faces in the caption band; matador hidden inside the cape (capes are cloth: start them beside the hand, not on the body); capote shot framed half off-screen.
Gate 2 (me): bull galloped on the spot after a charge (switch gait to 'stand' when the path ends); cameras looking into the sun (rotate HDRI so its sun matches the key light); bull shown from behind in most shots (stage the bull FACING the camera side: camera -> character -> bull -> far fence).
Gate 3 (glitch hunter): capes read as stiff boards standing on the ground (smaller, held high, on a muleta stick, waving); bull vanished matador during charges; bull-vision started late; flag insert unreadable; bull barely visible turning; bull teleported to the fence and clipped the rails; Rex blended into a cream barn; Damon cut by frame edge.
Gate 4 (viewer): bull face read as a teddy bear (pale round muzzle -> dark); eye macro held too long with no context (pull back to show the head); payoff not visible (bull now visibly turns and charges Rex).
New kit: farm.js (ring, fence, barn, hay, trough, procedural bull with gaits, cloth capes, dust, steam, apple2D).

## Knuckles (Dec 16) - caught before posting
Gate 1: faces in caption band (two-shots on a bench), trophy phasing through the doctor, push-ins ending too close, frame-edge crops.
Gate 2 (me): bench backed onto a shop window (flat wall background) -> turn the bench to face across the street for depth; trophy floating by the wall -> on the desk.
Gate 3: HANDS NEVER VISIBLE - toon pose [40,-100] tucks hands behind the body, so every CRACK! came out of a chest. Use [80,-60] when hands matter and pin effects to tn.hands. Also: x-ray finger unreadable alone (add neighbouring fingers), captions over the key visual (aim the camera so the subject sits below the band), boards/films/ticks cut by frame edges, diploma texture shimmering (no thin lines in small textures), POP! effect away from the bubble.
Gate 4: count on the board (36,500) did not match "sixty years" -> show as a lower bound "36,500+" (Unger: at least twice a day); straining shots never showed hands; x-ray section too long and static.

## Goldfish (Dec 17-18) - caught before posting
Gate 1 (auto qa): faces in the caption band in almost every bedroom shot; Rex phasing into the chest of drawers when the camera swung round; fish/calendar/tank cut by frame edges; cameras inside walls.
New tool: tools/camsolve.py - solves each camera so faces sit ABOVE the captions (or the whole group below), props in their own box, camera kept inside a room box, pitch limited. Use it instead of guessing M() cameras.
Lesson: a face and a prop at the same height can't be split above/below the captions - put them side by side in one band.
Gate 2 (me, 4 fps): hook static with a small fish; calendar showed "APR MON 0" (fx.calendar cached the key without the previous page); "1 HOUR A DAY"/"WEEKS LATER" tags clipped by their own canvas (tag width now measured from the text); captions sat on the MEMORY LAB sign; S13-15 six-second static hold.
Gate 3 (glitch hunter): fish facing AWAY from camera/Rex (yaw sign: nose = (cos a, -sin a)); head-on fish read as a blob; lab fish sunk in the gravel (floor clamp 0.22); fish through bowl plants (shorter plants); white maze walls unreadable (blue, taller); lever press never shown (added close-up S07b); fish swam away from the speaker; bowl cut by frame edges.
Gate 4 (viewer): first second static; middle slow; nothing showed the fish remembering -> added a thought bubble of the wet bed over the fish + a final glare close-up.

## Spiders (2026-12-19) - caught in QA before posting
- Tag "8 A YEAR?!" ran off the right edge -> screen-space tags stay within NDC x ±0.6 at scale ≤0.75.
- Lying cut-out (rotated 90°) poked through a box blanket, head squashed on the headboard -> never rotate a flat toon to lie down; stand it upright behind the blanket so only the head shows above (qaBuryY = blanket top + heave).
- MADE UP? / FAKE? stickers covered the key screen text -> stickers go on the keyboard or on the wall, never over the text the narration is about.
- Damon jammed into the corner beside the chest -> keep characters and props side by side in one band, include the body down to the waist in the fit box.
- "Moved out" ending showed a flat panel that read as a closed door -> show the door frame and the open leaf in frame; the walkers vanish as they cross the threshold, the last one leaves just before the hard cut.
- Rock metaphor read as a beige egg -> cool grey colour plus a recurring identity prop (Rex's tape and glasses).
- 5 s static hold (Rex by the laptop) -> pop a sticker on the key word ("100% TRUE!") in any hold over 2.5 s.

## Lightning (2026-12-19) - caught in QA before posting
- A set lookup by name (`buildings.find(name)`) returned a duplicate shop 45 m down the street, so characters were placed off-camera -> always filter by side/position, and verify with `capture.mjs eval` when a character goes missing.
- fitCam with a fixed direction pushed cameras inside building boxes (looking into facades from behind) -> outdoor street shots in tight streets use explicit camera positions checked with a projection script.
- Ink-outline pass draws scene edges ACROSS 3D text sprites -> all text tags are drawn on the 2D layer after the 3D frame (`ov()` + `drawOV()`).
- Flashes and smoke sprites attached to a head made faces glow white / look ghostly -> flashes <= 0.5 on shots with faces, no smoke sprites on a moving character's head.
- Fading lightning bolts lingered as grey translucent tubes -> fast decay (~0.3 s).
- Rain volume built in world axes put streaks right at the lens -> rain placed in camera space with a 1.8 m minimum distance.
- Payoff "the exact spot" happened off-frame -> dedicated payoff shot with the spot in the foreground and the characters behind it, plus a 0.45 s tail after the last word.
- Counters shown as "x 3" read as multiplication -> plain numbers.

## Bats (2026-12-20)
- Props held via holdR vanish when the arm pose pushes the hand near the toon canvas edge (arm [40,40]). Keep held-prop arms short ([14,10]) and check the prop is visible in every shot after the grab.
- Never show a mechanism while the line says it doesn't happen (sonar rings on "don't use echolocation"): stamp the denial tag on the negating word and stop the effect there.
- Two pop-in tags side by side overlapped; stack them vertically with ~0.18 ny spacing.
- Background stalagmites can line up with a character's head ("horn"); check silhouettes behind heads.
- A tint effect meant for a character's vision must have that character in frame (UV shot showed only Rex).
- Close-ups next to a side character: either fully include the bat's head or leave it out; no half-eye at the frame edge.
- A big character entering from the background: plan the path clear of rocks (QA intersects) and so his first screen position doesn't overlap another character.
- Stray props at frame edges (eye chart post slivers): hide props not needed in a shot.
- Give the punchline ~1 s of hold after the last word (pad narration tail).

## Engine upgrades from the NoCodeHack animation-engine study (2026-12-20, in faceless-shorts/bats; copy forward)
- Rim light on Toon cut-outs: Toon.setRim(cam, lightWorldPos, col, str), aimed every frame in M() at the scene's key light (look.rim, look.rimAt, look.rimCol; ?rim=0 off).
- Crease AO in the ink pass (look.ao, 0..1) and a soft highlight shoulder in the grade (look.shoulder). ?old=1 renders the previous look for A/B.
- Motion blur: ?mb=6&shutter=0.5 averages 6 sub-frames per frame, never across a cut; captions stay sharp. Costs ~6x render time.
- New gate: `capture.mjs smooth [from] [to]` measures camera jerk/rotation spikes per shot and foot slip (>2 px) for standing characters. Mark riders with toon.qaRide; impact shakes are exempt automatically.
- Workflow: build and approve the HARDEST shot first, before the rest of the Short.

## Gum (2026-12-22, first full Short on the upgraded engine)
- toon.js bug: worried/angry/sad eyebrows slanted the same way (sad looked angry). Fixed: mirrored brows. Copy toon.js from the gum project forward.
- `mv` now uses a sine ease (cubic ease had a jerk mid-move; the smooth gate caught it).
- Motion blur per shot: `mb: 1` = default sub-frames, `mb: 9-10` for very fast shots (5 looked stepped). Calm shots render once.
- Long renders die if the environment restarts: use tools/render_chunks.sh (resumable) and tools/patch.sh for changed shots.
- An action the dialogue depends on must be SEEN (the 48th gum needed a visible lump going down).
- Torn calendar pages need their number; lights inside a hole bleach whatever passes through; captions now switch exactly on the cut.
- Zapier YouTube upload can return 429: check the channel's uploads before every retry.
- YouTube upload 429s cleared after 4 pm Perth (midnight Pacific quota reset): if it happens again, schedule the retry for 16:10.

## Sugar (2026-12-23)
- Per-shot motion blur now has `sh` (shutter scale): use sh 0.4-0.6 on fast character moves so the face stays readable; full shutter smeared it.
- Flat labels on round cups must be narrower than the cup, and label planes need depthWrite:false, or the ink outline cuts through the letters.
- Tags: keep the full width inside the frame and give each at least 0.5 s on screen.
- Hide a tag before a character flies through it. Keep the hand below a phone's button.
- Continuity: things dropped in a room (candy) stay there in later shots; a character present in the scene stays in the wide shot.
- New kit: Toon `suit` (padded bomb suit + helmet, st.fog), hat 'hair' (hairCol, long, bowCol), core/sugar.js rooms. tools/splice.py joins base chunks + patched shots.
- Channel data (23 Dec): last 10 Shorts all 1.1K-1.4K views at 61-81% watched, 3 shares total. Testing share-bait topics; compare shares first.

## 24 Dec 2026 - carlight (all caught before posting)
- Hats taller than the cap (police, bobby) were sliced flat by the cut-out canvas top: keep every hat above y 8 of 1024 (peak at head top - 30 max).
- Seated people drawn standing: use legs 'sit' and raise the group ~0.3 m; legs poked out under the car door otherwise.
- Reveal spoiled early: the cow showed through the windscreen reflection before the light went off. Hide the payoff object until its word.
- Car parked across the road: when a set is re-used side-on, turn the road and trees too (RD.side).
- Two backdrop planes meeting at a corner leave a vertical band: turn one plane to face the camera instead.
- Props in dark colours (torch, hands) vanish against dark cars: use a light prop (white glove thumb) or drop it.
- "Turn that light..." style lines: prefer a set piece per word (button, cow) over holding on faces.

## 25 Dec 2026 - lid (all caught before posting)
- Standing-kid close-ups: head box is y 0.62-1.42 (the 0.80-1.40 box is only for the seated pose), otherwise the face sinks to the bottom of the frame.
- Reveal junk (flies, slime) was visible before the reveal: gate it at filth > 0.5.
- Creature rising from the bowl poked through the porcelain: scale it up from the bowl instead of sliding it up from below.
- Tool in 3D + hand in 2D: check they touch at full size; QA cannot see a hand that misses a handle.
- Side-by-side tags (LID UP / LID DOWN): nx +-0.49, scale <= 0.88 / 0.74 so neither clips.
- render_chunks TOTAL = floor(duration*30); one frame too many makes the last chunk "BAD".

## 26 Dec 2026 - swim, carrot, wethair (batch of three; all caught before posting)
- Batch workflow: kit/tmpl/gen.py builds shots.js from shared helpers; gates.sh = qa + smooth + mix; queue.sh renders in turn. Avoid previews while a render runs, they halve its speed. About 60-75 min per video.
- Scheduling works from the Zapier upload: privacy_status private + publish_at with +08:00; check publishAt in the result.
- 'jump' legs push a tall character's head off the canvas top: use 'run' legs for airborne Rex.
- Tinted faces in dark shots turn brown: light them with emissive (glow), do not dim them.
- People on a sofa: raise ~0.6 m and bring forward, or they sink into the cushions.
- 2D cloth props clip at the canvas edge: make towels and big props in 3D.
- Text on papers/books must avoid y 700-862 (caption band): lay the page out around it.

## 30 Dec 2026 - vending (all caught before posting)
- Render workers: software GL uses ~1 core per capture, so run render_chunks.sh (front) + render_back.sh (from the end). Never start a second render_back: "Done" in the shell is only the setsid wrapper; check with ps first. Two workers on one file corrupted a chunk, and packet count did not catch it. Decode-test every chunk before joining.
- Melting drips: one thick drip on a blob read as something rude. Use a wide puddle and 5 thin drips of different lengths.
- Tags at ny 0.8 covered the machine's eyes: aim the camera higher (at y 1.67, z 3.75) so tags sit above the machine.
- Key prop (stuck snack) sat under the caption: lower the camera target and crouch the character instead.
- Queue: line people up on a diagonal so no face is hidden behind Rex.
- Holds under "And Rex?" froze for 0.8 s: camera drift must cover the whole shot. Run freezedetect (0.4 s) on the final.
- THREE.Shape holes: absarc(0, 2PI, clockwise=true) draws nothing; use false.
- align_full.py can fail on long audio: use align_seg.py with groups split at silences.
- Only fast shots need mb:1; calm shots without it render about 3x faster.

## 2 Jan 2027 - shave (all caught before posting)
- Workspace was reset and five kit files had never been saved. The whole engine now lives in kit/project: update it after EVERY video.
- Instanced hair with zero scale = NaN normals, which bloom smears into a grey rectangle. Keep scales >= 0.03. It lasted a few frames in the hook, and only a frame-by-frame look at the final render caught it: always check the first 48 frames of the final file.
- Never put a // comment in the middle of a one-line function: it swallowed the code after it. Use /* */.
- Macro props (a thick brown post stroked by a finger) looked rude: make hairs thin, show several, and use Damon for the touch gags.
- Characters flung by a blast must stay in front (z), or the effect hides them.
- Brow bug (worried/sad brows slanting the same way) was back because the old toon.js was restored; fixed in kit/project.

## 3 Jan 2027 - dark (all caught before posting)
- Kid faces sit at canvas y 370, adults at 182: props pinned to a face must use the right one (Damon's eyeballs first appeared above his hat).
- Arm reach: keep the hand within ~165 px of the shoulder, or the cut-out edge chops it. Add lean to that budget.
- Two huge props side by side need the camera centred on them, not on the two characters.
- A box held in a hand: work out the hand position first, then put the box there.
- Lights-off needs exposure as well as light intensity, or "off" barely reads. Keep night scenes blue and bright, never black.
- render_back.sh re-renders a chunk the front worker has already finished if it started first: harmless, stop it when 19/19 exist.
