# Damon Animations kit (Tall Tale 3D add-ons)

Approved, polished pieces from the first video ("What's really under the road", 26 Nov 2026). Every daily run copies these into its new Tall Tale project right after `new_video.sh tall-tale <name>`:

| file | copy to | what it adds |
|---|---|---|
| `toon.js` | `src/core/toon.js` | `hat: 'hardhat'` (symmetric, fully inside the sprite), `pattern: 'hivis'` vest, props `PROPS.shovel / rake / clipboard / thumb` |
| `road.js` | `src/core/road.js` | `rbox` rounded boxes; machines `digger()` (2-link IK arm, `.reach(u, v, curl, swing)`, `.load()`), `dumpTruck()` (rear-hinged bed, `.tip(k)`), `roller({ big })`, `paver()`, `sprayTruck()` with driver `station`s (`.seat` = seat top; sitting toon feet at seat - 0.39 m, roof clears the head); `layerBlock`, `roadSection`, `pothole`, `holedAsphalt`; effects `puffs`, `rain`; sets `suburb`, `lab`, `bush` |
| `main.js` | `src/main.js` | fade-in only, hard cut at the end (no end card) |

`example/road-shots.js` + `example/road-script.json` are the full approved road video, for reference on how shots use the kit (`seatOn`, trench digging, framing).

Rules: if a run improves a kit file or adds a reusable piece, commit the improved file back here (normal commits only).
