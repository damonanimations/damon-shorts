# Damon Animations kit (Tall Tale 3D add-ons)

Approved, polished pieces from the first video ("What's really under the road", 26 Nov 2026). Every daily run copies these into its new Tall Tale project right after `new_video.sh tall-tale <name>`:

| file | copy to | what it adds |
|---|---|---|
| `toon.js` | `src/core/toon.js` | `hat: 'hardhat'` (symmetric, fully inside the sprite), `pattern: 'hivis'` vest, props `PROPS.shovel / rake / clipboard / thumb / phone` (phone = old telephone receiver; hold with `armR: [110, 60]` so it shows beside the head) |
| `road.js` | `src/core/road.js` | `rbox` rounded boxes; machines `digger()` (2-link IK arm, `.reach(u, v, curl, swing)`, `.load()`), `dumpTruck()` (rear-hinged bed, `.tip(k)`), `roller({ big })`, `paver()`, `sprayTruck()` with driver `station`s (`.seat` = seat top; sitting toon feet at seat - 0.39 m, roof clears the head); `layerBlock`, `roadSection`, `pothole`, `holedAsphalt`; effects `puffs`, `rain`; sets `suburb`, `lab`, `bush` |
| `main.js` | `src/main.js` | fade-in only, hard cut at the end (no end card) |
| `site.js` | `src/core/site.js` | construction site: self-climbing tower `crane()` (`.set({ n, climb, slew, trolley, hookY, tilt })`, `.jibOn()`), rising `building()`, rooftop `derrick()`, builders' `hoist()`, `twoStorey()` house, `site(E)` set. From "How does a crane build itself taller?" (26 Nov 2026) |
| `tunnel.js` | `src/core/tunnel.js` | tunnelling: `tbm()` boring machine (`.set({ spin, xray, mud, erect, jack, belt })`), lining `ringGroup()`, river cutaway `diorama(E)` (`setDig(P, deep)`, `setRings`), `riverbank(E)` set, `boat()`, `shrine(Toon)`, 2D `confetti()`. Needs `road.js` (rbox). From "How do they dig a tunnel under a river?" (27 Nov 2026) |

| `move.js` | `src/core/move.js` | house moving: `foundation({ fresh })` (beam notches, `.plug(k)`), `houseRig(look)` (twoStorey on steel I-beams, hydraulic `jack`s, timber cribbing stacks, wheeled dollies; `.set({ lift, beam, jack, crib, dolly, roll })`), `towTruck()` (open side windows so a seated driver shows; `.seat`, `.spin`), `towBar()`, 1930 brick `oldOffice()` on rollers with a removable front wall for a cutaway (`.front`, `.spots` for clerks, `.roll`). Needs `road.js` + `site.js`. From "How do you move a whole house without breaking it?" (27 Nov 2026) |
`example/road-shots.js` + `example/road-script.json` are the full approved road video; `example/move-shots.js` is the house-moving video (convoy, cutaway office, sepia flashback helpers), for reference on how shots use the kit (`seatOn`, trench digging, framing).

Rules: if a run improves a kit file or adds a reusable piece, commit the improved file back here (normal commits only).
