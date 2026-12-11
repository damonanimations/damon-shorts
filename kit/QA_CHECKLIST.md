---
summary: The mandatory four-gate QA every Damon Animations video must pass before it is delivered or posted. Nothing goes up until all four pass.
tags: [damon, qa, process]
updated: 2026-12-11
---
# QA Checklist
Written after the plane-door video went up with 24 errors (see [[QA Error Log]]). Goal: Ishaan never has to find a defect himself.

## The rule
A video is posted only when all four gates pass on the FINAL render. The automated pass is the first gate, not the finish line. If any gate fails, fix it and re-run all four.

## Gate 1 - automated checker (every 0.1 s)
`node tools/capture.mjs qa` must say 0 failures. It now checks:
- character partly out of frame; face under the captions
- character intersecting a solid object; feet below the ground or floating
- **phasing**: more than 12% of a character's head and upper body hidden by something at almost the same depth (walls, windows, seats, cars, stairs). Counts props even if they are marked "not solid".
- **canvas edge**: the drawing running off the edge of its own cut-out (too much lean, or an arm or prop reaching too far), so part of the body silently disappears
- **grips**: a hand that should hold or pull something (lever, nozzle, phone) must be within 45 px of it
- **continuity**: a character in the same set can't jump more than 0.5 m between frames or 0.25 m across a cut
- key details (props, cards) out of frame, blocked, or under the captions

Never silence a failure to get a pass:
- never mark seats, stairs, vehicles, doors or anything a character touches as "not solid" - move the character instead
- "allowed" exceptions (buried in rice, quick tumble through the captions) must be listed in the hand-over message

## Gate 2 - frame-by-frame review of the final MP4 (4 frames per second)
`python3 tools/review_sheets.py renders/<name>.mp4 review/final` makes time-stamped sheets of 24 frames. Open and read every sheet. For every frame check:
- **Bodies**: every visible character has a head, torso, arms and legs where expected. No part missing, hidden in a wall or seat, or sunk into the floor or stairs.
- **Colour clash**: each character stands out from what's behind them. Damon is blue and Rex is orange, so seats, walls and props right behind them can't be those colours.
- **Edges**: nothing important cut by the frame edge (heads, hats, hands, vehicles, cards, diagrams). Set dressing may be cropped, the subject may not.
- **Props**: hands touch what they hold. A prop a character "has" (juice, phone, bags) is in every shot of them. Effects come from the right source (sweat from the head, smoke from the engine).
- **Physics**: nothing floats, spawns in mid-air or passes through anything else (bags, poles, doors, vehicles).
- **Continuity**: nobody teleports between shots. Doors, levers and props stay in the state the last shot left them.
- **Story**: the picture shows what the line says, at that moment. Diagrams move the way the narration says (inward means inward, out means out).
- **Readability**: on-screen text is at least 48 px tall at 1080x1920 (about 4.5% of the width per letter). A stranger would name every object correctly (stairs look like stairs).
- **Foreground**: no foreground object covers more than 20% of the frame unless it is the subject.
- Write down every problem with its timestamp, fix, re-render, and re-check those times.

## Gate 3 - glitch-hunter agent (fresh eyes)
A separate agent that hasn't seen the script gets the 4-per-second sheets and this checklist, and is told to list every glitch with timestamps. Every item it finds is fixed or explained.

## Gate 4 - viewer agent
A second fresh agent watches as a first-time viewer: would it stop scrolling on frame 1, is anything confusing, does the ending land.

## Hand-over
The message to Ishaan lists:
- what each gate caught and what was fixed
- any allowed exception, and why

No "QA passed" claim unless all four gates ran on the final MP4.
