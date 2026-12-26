import gen
looks="""  mia: { body: '#2FA8A0', hat: 'hair', hairCol: '#5A3420', long: true, kid: true, pattern: 'stripes', patCol: '#57C8BE', extra: ['freckles'] },
  mum: { body: '#C2477F', hat: 'hair', hairCol: '#6B3F2A', long: true, pattern: 'plain', extra: ['blush'] },
  dad: { body: '#3F8F5A', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#F6C93C', extra: ['mustache'] },
  cuz: { body: '#8A5BD0', hat: 'beanie', hatCol: '#F6C93C', kid: true, pattern: 'plain', extra: ['blush'] },
  nan: { body: '#5C7FD0', hat: 'hair', hairCol: '#D9DEE8', pattern: 'plain', extra: ['glasses'] },"""
sets="""  const YA = K.yard(E), SU = K.suspects(E), LO = K.lounge(E), BT = K.bath(E), N1 = K.nest(), N2 = K.nest(); LO.scene.add(N1); BT.scene.add(N2);
"""
people="""  const TAG = { wet: W('WET HAIR', BL, I, 0.12), ach: W('ACHOO!!', R, '#FFFFFF', 0.14), vir: W('VIRUS', R, '#FFFFFF', 0.12), inn: W('INNOCENT', GR, I, 0.115), damp: W('DAMP', BL, I, 0.13), germs: W('FREE GERMS', GR, I, 0.108), send: W('SEND IT', Y, R, 0.12), yr: W('1 YEAR', Y, R, 0.14), nev: W('NEVER SICK', GR, I, 0.108), wash: W('WASH IT!!', R, '#FFFFFF', 0.125) };
  const mY = mk(LOOK.mia, 1.35, 'Mia', YA.scene), dY = mk(LOOK.kid, 1.4, 'Damon', YA.scene), uY = mk(LOOK.mum, 1.6, 'Mum', YA.scene), dadY = mk(LOOK.dad, 1.68, 'Dad', YA.scene), cY = mk(LOOK.cuz, 1.3, 'Cousin', YA.scene),
    mL = mk(LOOK.mia, 1.35, 'Mia (inside)', LO.scene), uL = mk(LOOK.mum, 1.6, 'Mum (inside)', LO.scene), dadL = mk(LOOK.dad, 1.68, 'Dad (inside)', LO.scene), cL = mk(LOOK.cuz, 1.3, 'Cousin (inside)', LO.scene), nL = mk(LOOK.nan, 1.55, 'Nan', LO.scene), rL = mk(LOOK.rex, 1.6, 'Rex', LO.scene), dL = mk(LOOK.kid, 1.4, 'Damon (inside)', LO.scene), rB = mk(LOOK.rex, 1.6, 'Rex (bath)', BT.scene), dB = mk(LOOK.kid, 1.4, 'Damon (bath)', BT.scene);
"""
reset="YA.open(0); YA.snow(gt); YA.spray(V3(0, 0, 0), 0); YA.drip(V3(0, 0, 0), gt, 0); YA.G.forEach((g) => { g.visible = false; }); YA.sm.visible = true; YA.tw.visible = false; YA.sh.position.set(0, 1.32, 0); YA.sh.rotation.set(0, 0, 0); SU.V.visible = SU.W.visible = true; SU.V.position.set(-0.8, 0.78, 0); SU.W.position.set(0.8, 0.78, 0); SU.V.rotation.set(0, 0, 0); SU.hl.visible = false; LO.so.visible = true; LO.party(gt, 0); LO.spray(V3(0, 0, 0), 0, 1); N1.visible = N2.visible = false; BT.rain(gt, 0);"
body=r"""  const SN = { ...LK, rimAt: V3(-3, 5, 1), rimCol: '#E4F4FF' }, IN = { ...LK, rimCol: '#FFD9A0' };
  const CL = (tn, p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);
  const towel = (g, x, y) => { g.save(); g.translate(x, y - 6); g.fillStyle = '#FFF3C4'; g.strokeStyle = I; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, -26); g.quadraticCurveTo(0, -40, 40, -24); g.quadraticCurveTo(28, 20, 44, 66); g.quadraticCurveTo(4, 50, -36, 70); g.quadraticCurveTo(-22, 20, -34, -26); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#FF8FB0'; g.lineWidth = 8; g.beginPath(); g.moveTo(-28, 44); g.quadraticCurveTo(4, 32, 36, 44); g.stroke(); g.restore(); };
  const hold = (n, p, t, o) => { n.visible = true; n.position.set(p.x, p.y + 1.47, p.z + 0.02); n.set(t, o); };
  const DP = V3(-0.30, 0, 0.35), MP = V3(0.42, 0.1, -0.5);

  // ══ S00 · "You go outside with WET hair..." ══ frame 1: door bursts open, Mia steps into the snow, dripping
  const tWe = Wd('WET', 0);
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: front door flung open on a bright snowy day, Mia strides out, hair streaming with water; the snowman stares; "WET HAIR"', draw(lt, d, t, blit) { gt = t; reset(); YA.open(0.45 + 0.55 * eo(clamp((lt + 0.12) / 0.3))); const u = eo(clamp(lt / 1.5)), p = V3(0.42 - 0.16 * u, 0.1 * (1 - clamp((lt - 0.1) / 0.4)) + 0.02 * Math.abs(Math.sin(t * 9)) * (1 - u), -0.25 + 0.85 * u); stand(mY, p, { legs: u < 0.97 ? 'walk' : 'stand', step: t * 1.5, mood: 'happy', look: [-0.2, 0], armL: [22, 60], armR: [22, 60], blink: blink(t, 1), v: 'w' }); mY.qaAir = mY.qaRide = true; YA.drip(V3(p.x, p.y + 1.08, p.z), t, 1); YA.sh.rotation.y = 0.6; window.SHAKING = lt < 0.3; const sk = SK(t, [0.03], 0.02); mY.qaCropY = 0.3;
    M('S00', YA.scene, V3(0.10, 1.5, 3.75).add(sk), V3(0.12, 1.48, 3.6).add(sk), V3(0.08, 1.36, -0.4), null, mv(lt, d), { ...SN, fov: 46, pre: () => ov(TAG.wet, 0, 0.60, since(t, tWe)) }, [mY]); blit(); drawOV(); } });
  cue(0.02, 'slam', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.4 }); cue(tWe, 'stamp', { gain: 0.6 });

  // ══ S01 · "and now you've caught a COLD!" ══
  const tCo = Wd('COLD', 1), M1 = V3(0.30, 0, 0.55);
  add({ id: 'S01', at: cut(1), mb: 1, note: 'she winds up... ACHOO: green spray and germs blast out, the snowman\'s head flies off', draw(lt, d, t, blit) { gt = t; reset(); YA.open(1); const w = eio(clamp((t - tCo + 0.55) / 0.45)), s = t >= tCo, q = t - tCo; stand(mY, M1, { mood: s ? 'shock' : 'worried', blink: s && q < 0.25 ? 1 : 0, look: [-0.3, s ? 0 : -0.7 * w], talk: s && q < 0.45 ? 1 : 0, armL: [20 + 6 * w, 60 + 40 * w], armR: [20 + 6 * w, 60 + 40 * w], squash: s ? 0.10 * Math.exp(-q * 7) : -0.05 * w, v: 's' + (s ? 1 : 0) }); mY.qaCropY = 0.3; YA.spray(V3(M1.x - 0.08, 0.98, M1.z + 0.15), s ? q / 0.75 : 0, -1); if (s) { YA.sh.position.set(-0.9 * q, 1.32 + 2.6 * q - 2.6 * q * q, -0.6 * q); YA.sh.rotation.z = 7 * q; YA.G.forEach((g, i) => { g.visible = q < 1; const a = -0.6 - 0.28 * i; g.position.set(M1.x - 0.42 + Math.cos(a * 1.6 - 1.2) * q * 1.3, 1.0 + (0.9 - 0.2 * i) * q, M1.z + 0.2 + q); g.scale.setScalar(Math.min(1, q * 6)); }); } const sk = SK(t, [tCo], 0.06);
    M('S01', YA.scene, V3(0.08, 1.5, 3.95).add(sk), V3(0.0, 1.48, 3.8).add(sk), V3(-0.12, 1.40, -0.2), null, mv(lt, d), { ...SN, fov: 46, pre: () => ov(TAG.ach, 0, 0.60, since(t, tCo + 0.03)) }, [mY]); blit(); drawOV(); } });
  cue(tCo - 0.45, 'inhale', { dur: 0.42, gain: 0.6 }); cue(tCo, 'slam', { gain: 0.8 }); cue(tCo + 0.05, 'plop', { gain: 0.6 });

  // ══ S02 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 2), FR02 = CL(dY, DP, 0.62, 1.42, 0.42, -0.06, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S02', at: cut(2), mb: 7, note: 'slam zoom: Damon furious', draw(lt, d, t, blit) { gt = t; reset(); YA.sm.visible = false; const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.45; stand(dY, DP, { mood: 'angry', talk: mouth(t, 2, 16), look: [0.4, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dY.qaCropY = 0.62; const sk = SK(t, [wW + 0.05], 0.04);
    M('S02', YA.scene, C(FR02.from).add(sk), C(FR02.to).add(sk), FR02.at, null, ex(lt), { ...SN, fov: 40 }, [dY]); blit(); drawOV(); } });
  cue(wW - 0.05, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S03 · "You catch a cold from a VIRUS. Not from water." ══ S04 · "No virus, no cold." ══ a police line-up
  const tVi = Wd('VIRUS', 3), tNo = Wd('Not', 3), tWa = Wd('water', 3), tNc = Wd('no', 4);
  add({ id: 'S03', at: cut(3), mb: 1, note: 'line-up wall: a virus and a water drop; the camera lands on the smug virus (VIRUS), then swings to the drop, a halo pops on (INNOCENT)', draw(lt, d, t, blit) { gt = t; reset(); const k = eio(clamp((t - tNo + 0.1) / 0.4)), b = Math.abs(Math.sin(t * 5)); SU.V.position.y = 0.80 + 0.03 * b; SU.V.rotation.z = 0.08 * Math.sin(t * 6); SU.V.mo.scale.set(1.5, t > tVi ? 1.2 : 0.7, 0.4); SU.W.position.y = 0.80 + 0.03 * Math.abs(Math.cos(t * 5)); SU.hl.visible = t > tWa - 0.05; SU.hl.scale.setScalar(eob(clamp((t - tWa + 0.05) / 0.2)) + 0.001); window.SHAKING = Math.abs(t - tNo - 0.1) < 0.3;
    M('S03', SU.scene, V3(-0.70, 1.15, 3.2), V3(0.70, 1.15, 3.2), V3(-0.78, 1.12, 0), V3(0.78, 1.12, 0), k, { ...LK, fov: 42, pre: () => { if (t < tNo) ov(TAG.vir, 0, 0.60, since(t, tVi)); else ov(TAG.inn, 0, -0.80, since(t, tWa)); } }, []); blit(); drawOV(); } });
  cue(cut(3), 'slide', { gain: 0.4 }); cue(tVi, 'stamp', { gain: 0.6 }); cue(tNo - 0.05, 'whoosh', { gain: 0.4 }); cue(tWa, 'pop', { gain: 0.6 });
  add({ id: 'S04', at: cut(4), mb: 1, note: 'the virus gets yanked straight up out of frame; the drop shrugs', draw(lt, d, t, blit) { gt = t; reset(); const q = Math.max(0, t - tNc + 0.05); SU.V.position.set(-0.42, 0.80 + 7 * q * q, 0); SU.V.rotation.z = -3 * q; SU.V.visible = q < 0.9; SU.W.position.set(0.42, 0.80 + 0.02 * Math.sin(t * 6), 0); SU.hl.visible = true; SU.hl.scale.setScalar(1);
    M('S04', SU.scene, V3(0, 1.15, 4.3), V3(0, 1.15, 4.05), V3(0, 1.12, 0), null, mv(lt, d), { ...LK, fov: 42 }, []); blit(); drawOV(); } });
  cue(tNc, 'zip', { gain: 0.6 });
  const tYo = Wd("You're", 4) - 0.04, tDa = Wd('damp', 4), FR4 = CL(mY, M1, 0.58, 1.36, 0.42, -0.04, 40, [90, 890, 990, 1800], 0.35);
  add({ id: 'S04b', at: tYo, note: 'Mia, dripping, completely fine, blinks; "DAMP"', draw(lt, d, t, blit) { gt = t; reset(); YA.sm.visible = false; stand(mY, M1, { mood: 'neutral', look: [0.6 * eio(clamp((lt - 0.5) / 0.2)), 0], blink: blink(t, 2.1), armL: [10, 6], armR: [10, 6], v: 'd' }); mY.qaCropY = 0.62; YA.drip(V3(M1.x, 1.06, M1.z), t, 1); MF('S04b', YA.scene, FR4, mv(lt, d), { ...SN, pre: () => ov(TAG.damp, 0, 0.58, since(t, tDa)) }, [mY]); blit(); drawOV(); } });
  [0.15, 0.5, 0.85].forEach((q) => cue(tYo + q, 'plop', { gain: 0.35 })); cue(tDa, 'stamp', { gain: 0.5 });

  // ══ S05 · "Here's the funny part." ══
  const FR05 = CL(dY, DP, 0.66, 1.42, 0.38, -0.12, 38, [130, 890, 950, 1800], 0.45);
  add({ id: 'S05', at: cut(5), note: 'Damon leans in, sly', draw(lt, d, t, blit) { gt = t; reset(); YA.sm.visible = false; stand(dY, DP, { mood: 'sly', talk: mouth(t, 5), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), v: 's' }); dY.qaCropY = 0.62; MF('S05', YA.scene, FR05, mv(lt, d), SN, [dY]); blit(); drawOV(); } });
  cue(cut(5), 'whoosh', { gain: 0.35 });

  // ══ S06 · "When it's freezing, you go and hide INSIDE," ══ the whole family piles through the door
  const tIn = Wd('INSIDE', 6);
  add({ id: 'S06', at: cut(6), mb: 1, note: 'shivering in the snow, then all four sprint into the glowing doorway; the door slams on "INSIDE"', draw(lt, d, t, blit) { gt = t; reset(); const shut = clamp((t - tIn - 0.10) / 0.10); YA.open(1 - eio(shut)); [[dadY, -0.78, 0.40, 0], [uY, -0.26, 0.2, 0.16], [mY, 0.28, 0.62, 0.32], [cY, 0.80, 0.42, 0.48]].forEach(([p, x, z, del]) => { const go = clamp((lt - 1.0 - del) / 0.75), k = go * go * (3 - 2 * go), X = x + (0.55 - x) * Math.min(1, k * 1.25), Z = z + (-1.72 - z) * k; if (go < 1) { stand(p, V3(X, (Z < -0.6 && Z > -1.5 ? 0.1 : 0) + 0.03 * Math.abs(Math.sin(t * 16)) * (go > 0 ? 1 : 0), Z), { legs: go > 0 ? 'run' : 'stand', step: t * 2.4, mood: go > 0 ? 'shock' : 'worried', look: go > 0 ? [0.3, 0] : [0.3 * Math.sin(t * 20), 0], armL: [16, 112], armR: [16, 112], lean: go > 0 ? 0 : 1.6 * Math.sin(t * 40), v: 'r' + (go > 0 ? 1 : 0) }); p.qaAir = p.qaRide = true; p.qaBuryY = 5; } p.qaCropY = 0.3; p.qaCrowd = true; }); const sk = SK(t, [tIn + 0.2], 0.04);
    M('S06', YA.scene, V3(0.08, 1.75, 4.9).add(sk), V3(0.3, 1.65, 4.2).add(sk), V3(0.05, 1.55, -0.4), V3(0.35, 1.50, -0.4), mv(lt, d), { ...SN, fov: 46 }, [dadY, uY, mY, cY]); blit(); drawOV(); } });
  cue(cut(6), 'whoosh', { dur: 0.8, gain: 0.35 }); [1.0, 1.15, 1.3, 1.45, 1.6].forEach((q) => cue(cut(6) + q, 'thud', { gain: 0.25 })); cue(tIn + 0.2, 'slam', { gain: 0.85 });

  // ══ S07 · "squashed up with everyone else, sharing germs." ══
  const tSh = Wd('sharing', 7), SQ = [[dadL, -0.66, -0.15], [nL, -0.24, 0.05], [mL, 0.14, 0.38], [uL, 0.44, -0.12], [cL, 0.74, 0.30]];
  add({ id: 'S07', at: cut(7), mb: 1, note: 'the whole family jammed shoulder to shoulder in a tiny living room, germs bouncing off every head; "FREE GERMS"', draw(lt, d, t, blit) { gt = t; reset(); LO.so.visible = false; LO.party(t, clamp((lt - 0.4) / 1.2)); const wob = Math.sin(t * 9); SQ.forEach(([p, x, z], i) => { stand(p, V3(x * 0.94 + 0.005 * wob * (i % 2 ? 1 : -1), 0, z), { mood: ['worried', 'shock', 'worried', 'tired', 'happy'][i], look: [0.8 * Math.sin(t * 2 + i * 1.7), -0.5], armL: [8, 6], armR: [8, 6], blink: blink(t, i * 0.7), lean: 1.5 * wob * (i % 2 ? 1 : -1), v: 'q' }); p.qaCropY = 0.3; p.qaCrowd = true; });
    M('S07', LO.scene, V3(0.04, 1.65, 4.6), V3(0.04, 1.62, 4.4), V3(0.04, 1.52, 0), null, mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.germs, 0, 0.62, since(t, tSh)) }, SQ.map((q) => q[0])); blit(); drawOV(); } });
  cue(cut(7), 'thud', { gain: 0.5 }); [0.5, 0.8, 1.1, 1.4, 1.7].forEach((q) => cue(cut(7) + q, 'pop', { gain: 0.3 })); cue(tSh, 'stamp', { gain: 0.5 });

  // ══ S08 · "So your mum pulled you away from the cold..." ══
  const tPu = Wd('pulled', 8);
  add({ id: 'S08', at: cut(8), mb: 1, note: 'Mia happily playing in the snow; Mum leans out of the door, grabs, and Mia shoots backwards into the house', draw(lt, d, t, blit) { gt = t; reset(); YA.open(1); const k = clamp((t - tPu - 0.12) / 0.55), e = k * k; stand(uY, V3(0.55, 0.1, -0.95 - 0.4 * eio(clamp((k - 0.5) / 0.5))), { mood: 'angry', look: [-0.6, 0.2], armL: [22 * eob(clamp((t - tPu + 0.25) / 0.25)) + 8, 50], armR: [12, 20], legs: k > 0.5 && k < 1 ? 'walk' : 'stand', step: t * 2, v: 'm' }); uY.qaAir = uY.qaRide = true; if (k < 1) stand(mY, V3(-0.02 + 0.54 * e, 0.22 * Math.sin(k * Math.PI), 0.55 - 1.9 * e), { mood: k > 0 ? 'shock' : 'laugh', look: [0, 0], armL: [30, 80 + 20 * Math.sin(t * 9)], armR: [30, 80 - 20 * Math.sin(t * 9)], v: 'k' }); mY.qaAir = mY.qaRide = true; mY.qaBuryY = 5; [uY, mY].forEach((p) => { p.qaCropY = 0.3; p.qaCrowd = true; }); YA.drip(V3(-0.02, 1.05, 0.55), t, k > 0 ? 0 : 1);
    M('S08', YA.scene, V3(0.12, 1.6, 4.5), V3(0.2, 1.55, 4.1), V3(0.12, 1.54, -0.3), null, mv(lt, d), { ...SN, fov: 46 }, [uY, mY]); blit(); drawOV(); } });
  cue(cut(8), 'whoosh', { gain: 0.25 }); cue(tPu + 0.12, 'zip', { gain: 0.6 }); cue(tPu + 0.65, 'thud', { gain: 0.45 });

  // ══ S09 · "and sat you next to your sneezing cousin." ══
  const tSz = Wd('sneezing', 9), sitP = (p, x, st) => { stand(p, V3(x, 0.60, 0.22), { legs: 'sit', ...st }); p.qaAir = p.qaRide = true; p.qaBuryY = 5; p.qaCropY = 0.4; };
  add({ id: 'S09', at: cut(9), mb: 1, note: 'plonk: Mia on the sofa; the red-nosed cousin beside her winds up and sneezes all over her', draw(lt, d, t, blit) { gt = t; reset(); const q = t - tSz - 0.12, s = q > 0, w = eio(clamp((t - tSz + 0.4) / 0.4)); sitP(mL, -0.34, { mood: s ? 'shock' : 'worried', look: [0.8, 0], blink: s && q < 0.4 ? 1 : 0, armL: [12, 30], armR: s ? [26, 110] : [12, 30], lean: s ? -5 * clamp(q / 0.15) : 0, squash: 0.08 * Math.exp(-lt * 8), v: 'o' + (s ? 1 : 0) }); sitP(cL, 0.36, { mood: s ? 'shock' : 'worried', blink: s && q < 0.3 ? 1 : 0, look: [-0.8, s ? 0 : -0.7 * w], talk: s && q < 0.45 ? 1 : 0, armL: [14, 40], armR: [14, 40], lean: s ? -5 : 3 * w, v: 'n' + (s ? 1 : 0) }); const o = V3(0.22, 1.42, 0.35); LO.spray(o, s ? q / 0.7 : 0, -1); LO.fly(o, t, tSz + 0.12, -1); const sk = SK(t, [tSz + 0.12], 0.05);
    M('S09', LO.scene, V3(0, 1.5, 3.7).add(sk), V3(0, 1.48, 3.35).add(sk), V3(0, 1.62, 0), null, mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.ach, 0, 0.60, since(t, tSz + 0.14)) }, [mL, cL]); blit(); drawOV(); } });
  cue(cut(9) + 0.03, 'thud', { gain: 0.5 }); cue(tSz - 0.3, 'inhale', { dur: 0.35, gain: 0.55 }); cue(tSz + 0.12, 'slam', { gain: 0.75 }); cue(tSz + 0.2, 'plop', { gain: 0.6 });

  // ══ S10 · "Send this to whoever" ══ S10b · "chased you with a towel." ══
  const tCh = Wd('chased', 10) - 0.04, FR10 = CL(dY, DP, 0.58, 1.42, 0.46, -0.08, 40, [70, 890, 1010, 1800], 0.35);
  add({ id: 'S10', at: cut(10), note: 'Damon holds up his phone', draw(lt, d, t, blit) { gt = t; reset(); YA.sm.visible = false; const s = lt > 0.8 ? 1 : 0; stand(dY, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 10), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dY.qaCropY = 0.62; MF('S10', YA.scene, FR10, mv(lt, d), { ...SN, pre: () => ov(TAG.send, 0, 0.56, since(t, cut(10) + 0.12)) }, [dY]); blit(); drawOV(); } });
  cue(cut(10) + 0.1, 'stamp', { gain: 0.5 }); cue(cut(10) + 0.8, 'pop', { gain: 0.6 });
  add({ id: 'S10b', at: tCh, mb: 1, note: 'Mia sprints across the snow, Mum right behind her waving a towel', draw(lt, d, t, blit) { gt = t; reset(); const x = -0.95 + 1.1 * lt; stand(mY, V3(x + 0.55, 0.05 * Math.abs(Math.sin(t * 15)), 0.5), { legs: 'run', step: t * 2.4, mood: 'laugh', look: [0.6, 0], armL: [24, 100], armR: [24, 100], v: 'e' }); stand(uY, V3(x - 0.18, 0.05 * Math.abs(Math.cos(t * 15)), 0.2), { legs: 'run', step: t * 2.4 + 1, mood: 'angry', look: [0.8, 0.1], armR: [30, 92], armL: [18, 70], v: 'e' }); [mY, uY].forEach((p) => { p.qaAir = p.qaRide = true; p.qaCropY = 0.3; p.qaCrowd = true; }); YA.tw.visible = true; YA.tw.position.set(x + 0.05, 1.12 + 0.05 * Math.abs(Math.cos(t * 15)), 0.24); YA.tw.rotation.set(0, 0, 0.25 * Math.sin(t * 13)); YA.tw.wave(t);
    M('S10b', YA.scene, V3(-0.65, 1.6, 4.7), V3(-0.65 + 1.1 * d, 1.6, 4.7), V3(-0.70, 1.50, 0), V3(-0.70 + 1.1 * d, 1.50, 0), clamp(lt / d), { ...SN, fov: 46 }, [mY, uY]); blit(); drawOV(); } });
  cue(tCh, 'whoosh', { gain: 0.4 }); [0.1, 0.3, 0.5, 0.7, 0.9].forEach((q) => cue(tCh + q, 'thud', { gain: 0.22 }));

  // ══ S11 · "You wash your hair? I haven't washed mine in a YEAR." ══ S12 · "And I'm never sick!" ══
  const tYe = Wd('YEAR', 11), RP = V3(0.05, 0, 0.45), FR11 = FR(bb(RP.x, 0.92, 2.02, RP.z, 0.42), V3(-0.05, -0.05, -1), 42, [80, 560, 1000, 1830], 0.5);
  add({ id: 'S11', at: cut(11), mb: 1, note: 'Rex strolls in with a towering greasy bird\'s nest of hair, very pleased; "1 YEAR"', draw(lt, d, t, blit) { gt = t; reset(); LO.so.visible = false; const q = Math.sin(t * 3); stand(rL, RP, { mood: 'smug', look: [0.3 * q, 0], talk: mouth(t, 11), blink: blink(t, 0.7), armL: [28, 104], armR: [14, 24], v: 'a' }); rL.qaCropY = 0.4; hold(N1, RP, t, { jig: 0 });
    M('S11', LO.scene, V3(0.05, 1.7, 4.3), V3(0.05, 1.66, 3.75), V3(0.05, 1.40, 0.3), null, mv(lt, d), { ...IN, fov: 46, capOK: ['Rex'], pre: () => ov(TAG.yr, 0, 0.62, since(t, tYe)) }, [rL]); blit(); drawOV(); } });
  cue(cut(11), 'whoosh', { gain: 0.3 }); cue(tYe, 'stamp', { gain: 0.65 });
  add({ id: 'S12', at: cut(12), mb: 1, note: 'proud pose; the hair twitches by itself; "NEVER SICK"', draw(lt, d, t, blit) { gt = t; reset(); LO.so.visible = false; const j = t > Wd('sick', 12) - 0.1 ? 1 : 0; stand(rL, RP, { mood: 'proud', look: [0, 0], talk: mouth(t, 12), armL: [32, 96], armR: [32, 96], v: 'p' }); rL.qaCropY = 0.4; hold(N1, RP, t, { jig: j });
    M('S12', LO.scene, V3(0.05, 1.66, 3.75), V3(0.05, 1.66, 3.5), V3(0.05, 1.45, 0.3), V3(0.05, 1.46, 0.3), mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.nev, 0, 0.62, since(t, Wd('never', 12))) }, [rL]); blit(); drawOV(); } });
  cue(Wd('never', 12), 'stamp', { gain: 0.5 }); cue(Wd('sick', 12), 'slide', { gain: 0.35 });

  // ══ S13 · "Rex... something just MOVED in your hair." ══
  const tMo = Wd('MOVED', 13), R13 = V3(0.42, 0, 0.2), D13 = V3(-0.44, 0, 0.40);
  add({ id: 'S13', at: cut(13), mb: 1, note: 'Damon, frozen, stares up at the hair; on "MOVED" two yellow eyes open inside it', draw(lt, d, t, blit) { gt = t; reset(); LO.so.visible = false; const p = eob(clamp((t - tMo) / 0.2)); stand(rL, R13, { mood: 'smug', look: [-0.6 , p > 0.5 ? -0.9 : 0], armL: [12, 20], armR: [12, 20], v: 'c' }); stand(dL, D13, { mood: p > 0.5 ? 'shock' : 'worried', look: [0.8, -0.8], talk: mouth(t, 13), armR: p > 0.5 ? [36, 92] : [12, 20], armL: [12, 20], v: 'c' }); [rL, dL].forEach((x) => { x.qaCropY = 0.4; }); hold(N1, R13, t, { jig: t > tMo - 0.25 ? 1 : 0, peek: p }); const sk = SK(t, [tMo], 0.02);
    M('S13', LO.scene, V3(0, 1.68, 4.2).add(sk), V3(0.06, 1.72, 3.9).add(sk), V3(0, 1.44, 0.2), V3(0.03, 1.48, 0.2), mv(lt, d), { ...IN, fov: 46, capOK: ['Rex'] }, [rL, dL]); blit(); drawOV(); } });
  cue(cut(13) + 0.05, 'tock', { gain: 0.45 }); cue(tMo - 0.2, 'slide', { gain: 0.5 }); cue(tMo, 'heartbeat', { gain: 0.7 });

  // ══ S14 · "WASH IT!" ══ S14b · "WASH IT!" ══ S15 · "But then you'll say it's WET!" ══
  const tW2 = T.words.filter((w) => w.line === 14)[2].s - 0.04, FR14 = CL(dL, D13, 0.62, 1.42, 0.42, 0.04, 40, [90, 890, 990, 1830], 0.7), RT = V3(0.2, 0.42, -0.08), tWT = Wd('WET', 15);
  add({ id: 'S14', at: cut(14), mb: 6, sh: 0.5, note: 'slam zoom on Damon screaming; "WASH IT!!"', draw(lt, d, t, blit) { gt = t; reset(); LO.so.visible = false; const j = Math.sin(t * 34) * 3; window.SHAKING = lt < 0.5; stand(dL, D13, { mood: 'shock', look: [0.5, -0.3], sweat: 1, talk: mouth(t, 14, 16), armL: [26, 118 + j], armR: [26, 118 - j], v: 'x' }); dL.qaCropY = 0.62; const sk = SK(t, [cut(14) + 0.06], 0.04);
    M('S14', LO.scene, C(FR14.from).add(sk), C(FR14.to).add(sk), FR14.at, null, ex(lt), { ...IN, fov: 40, pre: () => ov(TAG.wash, 0, 0.58, since(t, cut(14) + 0.08)) }, [dL]); blit(); drawOV(); } });
  cue(cut(14) + 0.04, 'slam', { gain: 0.75 });
  const tub = (t, st, o) => { stand(rB, RT, { legs: 'sit', ...st }); rB.qaAir = rB.qaRide = true; rB.qaBuryY = 5; rB.qaCropY = 0.3; rB.blob.visible = false; hold(N2, V3(RT.x, RT.y - 0.33, RT.z), t, o); };
  add({ id: 'S14b', at: tW2, mb: 1, note: 'cut: Rex dumped in the bath, Damon beside the tub pointing at the shower; a purple critter pops out of the hair', draw(lt, d, t, blit) { gt = t; reset(); const p = eob(clamp((lt - 0.12) / 0.22)); tub(t, { mood: 'shock', look: [0, -0.8], armL: [26, 100], armR: [26, 100], v: 't' }, { jig: 1, pop: p, wave: 1 }); const sk = SK(t, [tW2 + 0.05], 0.04);
    M('S14b', BT.scene, V3(0.2, 1.75, 4.0).add(sk), V3(0.2, 1.75, 3.7).add(sk), V3(0.2, 1.52, 0), null, mv(lt, d), { ...LK, fov: 46, capOK: ['Rex (bath)'] }, [rB]); blit(); drawOV(); } });
  cue(tW2 + 0.03, 'slam', { gain: 0.6 }); cue(tW2 + 0.15, 'pop', { gain: 0.8 });
  add({ id: 'S15', at: cut(15), mb: 1, note: 'Rex argues back, the critter nodding along; on "WET" the shower dumps on both; hard cut, loops to WET hair', draw(lt, d, t, blit) { gt = t; reset(); const r = clamp((t - tWT) / 0.12); BT.rain(t, r); tub(t, { mood: r > 0.5 ? 'shock' : 'worried', look: [0, r > 0.5 ? -0.8 : 0], talk: mouth(t, 15, 16), sweat: 1, armL: [28, 96 + 6 * Math.sin(t * 14)], armR: [28, 96 - 6 * Math.sin(t * 14)], v: 'u' }, { jig: r, pop: 1, wave: 1 }); const sk = SK(t, [tWT], 0.03);
    M('S15', BT.scene, V3(0.2, 1.75, 3.7).add(sk), V3(0.2, 1.72, 3.4).add(sk), V3(0.2, 1.52, 0), V3(0.2, 1.54, 0), mv(lt, d), { ...LK, fov: 46, capOK: ['Rex (bath)'], pre: () => { if (r > 0) ov(TAG.wet, 0, -0.80, since(t, tWT)); } }, [rB]); blit(); drawOV(); } });
  cue(cut(15), 'whoosh', { gain: 0.3 }); cue(tWT, 'whoosh', { dur: 0.7, gain: 0.7 }); cue(tWT + 0.02, 'stamp', { gain: 0.5 });
"""
gen.build('wethair','snow',looks,sets,people,reset,body,"// WET HAIR GIVES YOU A COLD? — myth-busting. Loop: last word WET -> first line \"WET hair\". Running gag: Rex's unwashed hair has a tenant.\n")
