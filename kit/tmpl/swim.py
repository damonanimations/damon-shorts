import gen
looks="""  sciA: { body: '#F4F7FC', hat: 'hair', hairCol: '#4A2F6B', long: true, pattern: 'plain', neck: 'tie', neckCol: '#43C6A0', extra: ['glasses'] },
  sciB: { body: '#F4F7FC', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#D8343F', extra: ['mustache'] },
  sct: { body: '#A08A46', hat: 'scout', hatCol: '#8A6A3A', pattern: 'plain', neck: 'tie', neckCol: '#8A1F1F', extra: ['mustache'] },
  boy: { body: '#C9A468', hat: 'cap', hatCol: '#8A6A34', kid: true, pattern: 'plain', extra: ['freckles'] },"""
sets="""  const PO = K.pool(E), AR = K.archive(E), LK8 = K.lake(E), CH = K.chip(1), r1 = K.ring('#E8343F', '#FFFFFF', 0.27, 0.085), r2 = K.ring('#F6C93C', '#FFFFFF', 0.27, 0.085), r3 = K.ring('#FF8FB0', '#FFFFFF', 0.42, 0.13); PO.scene.add(CH, r1, r2, r3);
"""
people="""  const TAG = { chip: W('1 CHIP', R, '#FFFFFF', 0.13), dr: W('DROWN!!', R, '#FFFFFF', 0.13), y50: W('50 YEARS', Y, I, 0.125), st: W('STITCH', OR, I, 0.12), n90: W('90 MINUTES!', Y, R, 0.108), own: W('YOUR FAULT', R, '#FFFFFF', 0.11), send: W('SEND IT', Y, R, 0.12), y19: W('SINCE 2019', R, '#FFFFFF', 0.11) };
  const rex = mk(LOOK.rex, 1.6, 'Rex', PO.scene), dam = mk(LOOK.kid, 1.4, 'Damon', PO.scene), sA = mk(LOOK.sciA, 1.62, 'Researcher A', AR.scene), sB = mk(LOOK.sciB, 1.7, 'Researcher B', AR.scene), sm = mk(LOOK.sct, 1.72, 'Scoutmaster', LK8.scene), boy = mk(LOOK.boy, 1.35, 'Scout', LK8.scene);
"""
reset="PO.ripple(gt); PO.splash(0, 0, 0); PO.NG.visible = false; CH.visible = r1.visible = r2.visible = r3.visible = false; r1.rotation.set(0, 0, 0); r2.rotation.set(0, 0, 0); AR.grow(1); AR.fly(gt, 0); LK8.hd.rotation.z = 0; LK8.wt.visible = true; LK8.cv.rotation.z = 0;"
body=r"""  const DP = V3(-0.5, 0, 0.1), RP = V3(0.62, 0, 0.15);
  const rings = (p, tilt = 0) => { [r1, r2].forEach((q, i) => { q.visible = true; q.position.set(p.x + tilt * 0.2 * (i + 1) * 0.4, p.y + 0.52 + i * 0.165, p.z); q.rotation.z = -tilt; }); };
  const fly = (tn, p, st) => { stand(tn, p, { legs: 'jump', ...st }); tn.qaAir = tn.qaRide = true; tn.blob.visible = false; };
  const CL = (tn, p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);

  // ══ S00 · "DON'T get in!" ══ frame 1: Damon frozen mid-cannonball over the pool, Rex lunging, wearing two rubber rings
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: Damon in mid-air over the pool, Rex in two rubber rings screams and lunges after him', draw(lt, d, t, blit) { gt = t; reset(); const j = Math.sin(t * 32) * 3; fly(dam, V3(-0.42, 1.05 + 0.05 * lt, 0.95 + 0.04 * lt), { mood: 'laugh', look: [0, 0], armL: [24, 92], armR: [24, 92], v: 'j' }); stand(rex, RP, { mood: 'shock', look: [-0.8, -0.6], sweat: 1, talk: mouth(t, 0, 16), armL: [30 + j, 36], armR: [24, 60 + j], v: 'a' }); rings(RP, -0.08); window.SHAKING = lt < 0.4; const sk = SK(t, [0.02], 0.03);
    M('S00', PO.scene, V3(0.1, 1.55, 5.1).add(sk), V3(0.1, 1.52, 4.85).add(sk), V3(0.08, 1.38, 0.3), null, mv(lt, d), { ...LK, fov: 46 }, [dam, rex]); blit(); drawOV(); } });
  cue(0.02, 'slam', { gain: 0.5 }); cue(0.1, 'whoosh', { gain: 0.4 });

  // ══ S01 · "You ate a chip!" ══ macro: the evidence
  const tCh = Wd('chip', 1);
  add({ id: 'S01', at: cut(1), mb: 1, note: 'crash zoom on one single potato chip turning slowly in the sun like evidence; "1 CHIP"', draw(lt, d, t, blit) { gt = t; reset(); CH.visible = true; CH.scale.setScalar(1.12); CH.position.set(0, 1.16, 0.6); CH.rotation.set(-0.55, 0.8 * Math.sin(lt * 2.4) - 0.3, 0.2); window.SHAKING = lt < 0.4; const k = pr(lt, d);
    M('S01', PO.scene, V3(0, 1.55, 3.4), V3(0, 1.45, 2.2), V3(0, 1.38, 0.6), V3(0, 1.36, 0.6), k, { ...LK, fov: 40, aperture: 0.0012, pre: () => ov(TAG.chip, 0, 0.60, since(t, tCh)) }, []); blit(); drawOV(); } });
  cue(cut(1), 'whoosh', { gain: 0.5 }); cue(tCh, 'stamp', { gain: 0.65 });

  // ══ S02 · "You'll DROWN!" ══
  const tDr = Wd('DROWN', 2), FR02 = CL(rex, RP, 1.0, 1.6, 0.36, 0.05, 38, [120, 890, 960, 1760], 0.9);
  add({ id: 'S02', at: cut(2), mb: 1, note: 'crash zoom on Rex, tears flying', draw(lt, d, t, blit) { gt = t; reset(); window.SHAKING = lt < 0.5; stand(rex, RP, { mood: 'shock', look: [0, 0], sweat: 1, tears: 1, talk: mouth(t, 2, 16), armL: [24, 120], armR: [24, 120], v: 'b' }); rex.qaCropY = 0.80; rings(RP); const sk = SK(t, [tDr], 0.025);
    M('S02', PO.scene, C(FR02.from).add(sk), C(FR02.to).add(sk), FR02.at, null, pr(lt, d), { ...LK, fov: 38, pre: () => ov(TAG.dr, 0, 0.58, since(t, tDr)) }, [rex]); blit(); drawOV(); } });
  cue(tDr, 'stamp', { gain: 0.65 });

  // ══ S03 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 3), FR03 = CL(dam, DP, 0.62, 1.42, 0.42, -0.06, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S03', at: cut(3), mb: 7, note: 'slam zoom: Damon furious', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.45; stand(dam, DP, { mood: 'angry', talk: mouth(t, 3, 16), look: [0.4, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dam.qaCropY = 0.62; const sk = SK(t, [wW + 0.05], 0.04);
    M('S03', PO.scene, C(FR03.from).add(sk), C(FR03.to).add(sk), FR03.at, null, ex(lt), { ...LK, fov: 40 }, [dam]); blit(); drawOV(); } });
  cue(wW - 0.05, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S04 · "The Red Cross went through fifty years of research," ══ paper towers shoot up around two researchers
  const tFi = Wd('fifty', 4);
  add({ id: 'S04', at: cut(4), mb: 1, note: 'archive: two researchers, towers of paper shoot up around them, sheets rain down; "50 YEARS"', draw(lt, d, t, blit) { gt = t; reset(); AR.grow(clamp(lt / 1.6)); AR.fly(t, 1); const j = Math.sin(t * 14) * 5; stand(sA, V3(-0.34, 0, 0.45), { mood: 'determined', look: [0.4 * Math.sin(t * 9), 0.8], armL: [26, 62 + j], armR: [26, 62 - j], v: 'r' }); stand(sB, V3(0.40, 0, 0.35), { mood: 'worried', sweat: 1, look: [0.3 * Math.sin(t * 7), 0.8], armL: [26, 62 - j], armR: [26, 62 + j], v: 'r' }); [sA, sB].forEach((p) => { p.qaCropY = 0.3; });
    M('S04', AR.scene, V3(0, 1.7, 4.3), V3(0, 1.75, 4.6), V3(0, 1.52, -0.2), null, mv(lt, d), { ...LK, fov: 46, pre: () => ov(TAG.y50, 0, 0.60, since(t, tFi)) }, [sA, sB]); blit(); drawOV(); } });
  cue(cut(4), 'slide', { gain: 0.5 }); [0.4, 0.75, 1.1].forEach((q) => cue(cut(4) + q, 'plop', { gain: 0.35 })); cue(tFi, 'stamp', { gain: 0.55 });

  // ══ S05 · "and called it a MYTH." ══ the stamp
  const tMy = Wd('MYTH', 5);
  add({ id: 'S05', at: cut(5), mb: 1, note: 'top-down: a giant stamp slams a "WAIT 30 MINUTES TO SWIM" sheet: MYTH', draw(lt, d, t, blit) { gt = t; reset(); const hit = clamp((t - tMy + 0.12) / 0.12), up = eio(clamp((t - tMy - 0.10) / 0.25)); AR.d1.visible = t >= tMy; AR.d0.visible = !AR.d1.visible; AR.st.position.set(0.0 + 1.6 * up, 1.35 * (1 - hit * hit) + 0.9 * up, 0.28 - 0.2 * up); AR.st.rotation.set(0, 0.2, -0.3 * up); const sk = SK(t, [tMy], 0.035);
    M('S05', AR.scene, V3(9, 3.35, 2.1).add(sk), V3(9, 3.1, 1.95).add(sk), V3(9, 0, 0.2), null, mv(lt, d), { ...LK, fov: 42, rimAt: null }, []); blit(); drawOV(); } });
  cue(tMy - 0.1, 'whoosh', { gain: 0.4 }); cue(tMy, 'slam', { gain: 0.9 });

  // ══ S06 · "A big lunch might give you a stitch. That's about it." ══ Damon floats in the pool, burger in hand
  const tSti = Wd('stitch', 6), tTh = Wd("That's", 6), burger = (g, x, y) => { g.save(); g.translate(x, y - 30); g.strokeStyle = I; g.lineWidth = 7; const bun = (y0, h, r) => { g.fillStyle = '#E9A24A'; g.beginPath(); g.roundRect(-50, y0, 100, h, r); g.fill(); g.stroke(); }; bun(-50, 40, [40, 40, 6, 6]); g.fillStyle = '#6CC24A'; g.fillRect(-54, -12, 108, 10); g.strokeRect(-54, -12, 108, 10); g.fillStyle = '#7A3F22'; g.beginPath(); g.roundRect(-52, -2, 104, 18, 8); g.fill(); g.stroke(); bun(16, 22, [6, 6, 16, 16]); g.fillStyle = '#FFF3C4'; [[-24, -36], [0, -42], [22, -34]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a, b, 5, 3, 0, 0, 7); g.fill(); }); g.restore(); };
  add({ id: 'S06', at: cut(6), mb: 1, note: 'Damon bobs in the pool in a big ring with a burger; a tiny "ow" and a hand on his side: "STITCH"; then he shrugs and grins', draw(lt, d, t, blit) { gt = t; reset(); const b = 0.03 * Math.sin(t * 3.1), ow = t > tSti && t < tTh ? 1 : 0, ok = t >= tTh; const p = V3(0, -0.62 + b, 2.3); stand(dam, p, { mood: ow ? 'worried' : ok ? 'happy' : 'proud', look: [0, 0], talk: mouth(t, 6), armR: [22, 112], holdR: burger, armL: ow ? [30, -60] : [24, 80], v: 'p' + ow + (ok ? 1 : 0) }); dam.qaAir = dam.qaRide = true; dam.qaBuryY = 5; dam.qaCropY = 0.4; dam.blob.visible = false; r3.visible = true; r3.position.set(0, -0.10 + b, 2.3); r3.rotation.z = 0.04 * Math.sin(t * 2.3);
    M('S06', PO.scene, V3(0.25, 1.25, 5.2), V3(0.1, 1.2, 4.75), V3(0, 0.78, 2.3), null, mv(lt, d), { ...LK, fov: 42, pre: () => { if (!ok) ov(TAG.st, 0, 0.58, since(t, tSti)); } }, [dam]); blit(); drawOV(); } });
  cue(cut(6), 'plop', { gain: 0.6 }); cue(tSti, 'stamp', { gain: 0.45 }); cue(tTh, 'pop', { gain: 0.4 });

  // ══ S07 · "Here's the funny part." ══
  const FR07 = CL(dam, DP, 0.66, 1.42, 0.38, -0.12, 38, [130, 890, 950, 1800], 0.45);
  add({ id: 'S07', at: cut(7), note: 'Damon leans in, sly', draw(lt, d, t, blit) { gt = t; reset(); stand(dam, DP, { mood: 'sly', talk: mouth(t, 7), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), v: 's' }); dam.qaCropY = 0.62; MF('S07', PO.scene, FR07, mv(lt, d), LK, [dam]); blit(); drawOV(); } });
  cue(cut(7), 'whoosh', { gain: 0.35 });

  // ══ S08 · "A scout book from nineteen oh eight" ══ S08b · "told kids to wait NINETY minutes." ══
  const tTo = Wd('told', 8) - 0.04, tNi = Wd('NINETY', 8), SMP = V3(-0.42, 0, 0.1), BYP = V3(0.52, 0, 0.3);
  const SEP = { ...LK, sat: 0.9, tint: 0.1, rimAt: V3(-2, 4, 1), rimCol: '#FFE2AE' };
  add({ id: 'S08', at: cut(8), mb: 1, note: 'an old scout book, 1908 on the cover; it opens to "SWIMMING: 90 MINUTES"', draw(lt, d, t, blit) { gt = t; reset(); LK8.cv.rotation.z = 2.75 * eio(clamp((lt - 0.95) / 0.5));
    M('S08', LK8.scene, V3(9, 3.9, 1.98), V3(9, 3.6, 1.86), V3(9, 0.1, 0.18), null, mv(lt, d), { ...SEP, fov: 42, rimAt: null }, []); blit(); drawOV(); } });
  cue(cut(8), 'thud', { gain: 0.5 }); cue(cut(8) + 1.0, 'slide', { gain: 0.5 });
  add({ id: 'S08b', at: tTo, mb: 1, note: '1908: a stern scoutmaster, a boy in trunks stuck on the dock, a giant pocket watch racing', draw(lt, d, t, blit) { gt = t; reset(); LK8.hd.rotation.z = -lt * 5; stand(sm, SMP, { mood: 'angry', look: [0.6, 0.2], armR: [30, 92], armL: [14, 24], talk: mouth(t, 8), v: 'm' }); stand(boy, BYP, { mood: 'worried', look: [-0.6, -0.6], armL: [14, 20], armR: [14, 20], sweat: 1, blink: blink(t, 1), v: 'b' }); [sm, boy].forEach((p) => { p.qaCropY = 0.3; });
    M('S08b', LK8.scene, V3(0.05, 1.6, 4.9), V3(0.05, 1.6, 4.55), V3(0.05, 1.58, -0.2), null, mv(lt, d), { ...SEP, fov: 46, pre: () => ov(TAG.n90, 0, -0.80, since(t, tNi)) }, [sm, boy]); blit(); drawOV(); } });
  cue(tTo, 'whoosh', { gain: 0.35 }); [0, 0.3, 0.6, 0.9, 1.2].forEach((q) => cue(tTo + 0.15 + q, 'tock', { gain: 0.35 })); cue(tNi, 'stamp', { gain: 0.5 });

  // ══ S09 · "And if they drowned? Their own fault." ══
  const tOw = Wd('Their', 9), FR09 = FR([...bb(SMP.x, 1.02, 1.74, SMP.z, 0.4), ...bb(BYP.x, 0.9, 1.36, BYP.z, 0.3)], V3(0, -0.03, -1), 42, [70, 890, 1010, 1700], 0.4);
  add({ id: 'S09', at: cut(9), note: 'the scoutmaster shrugs, no guilt at all; the boy slowly turns to camera, horrified; "YOUR FAULT"', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp((t - tOw + 0.05) / 0.25)); LK8.wt.visible = false; stand(sm, SMP, { mood: k > 0.5 ? 'smug' : 'neutral', look: [0.6 - 0.6 * k, 0], armL: [14 + 16 * k, 24 + 78 * k], armR: [14 + 16 * k, 24 + 78 * k], talk: mouth(t, 9), v: 'n' }); stand(boy, BYP, { mood: 'shock', look: [-0.8 * (1 - k), 0], armL: [12, 14], armR: [12, 14], v: 'c' }); [sm, boy].forEach((p) => { p.qaCropY = 0.62; });
    MF('S09', LK8.scene, FR09, mv(lt, d), { ...SEP, pre: () => ov(TAG.own, 0, 0.60, since(t, tOw + 0.2)) }, [sm, boy]); blit(); drawOV(); } });
  cue(cut(9), 'whoosh', { gain: 0.35 }); cue(tOw + 0.2, 'stamp', { gain: 0.6 });

  // ══ S10 · "So send this to whoever made you sit by the pool." ══
  const tMd = Wd('made', 10), FR10 = CL(dam, DP, 0.58, 1.42, 0.46, -0.08, 40, [70, 890, 1010, 1800], 0.4);
  add({ id: 'S10', at: cut(10), note: 'Damon holds up his phone, SEND -> SENT', draw(lt, d, t, blit) { gt = t; reset(); const s = t > tMd ? 1 : 0; stand(dam, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 10), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dam.qaCropY = 0.62; MF('S10', PO.scene, FR10, mv(lt, d), { ...LK, pre: () => ov(TAG.send, 0, 0.56, since(t, Wd('send', 10))) }, [dam]); blit(); drawOV(); } });
  cue(cut(10), 'whoosh', { gain: 0.35 }); cue(Wd('send', 10), 'stamp', { gain: 0.5 }); cue(tMd, 'pop', { gain: 0.6 });

  // ══ S11 · "Wait... so I can get in?" ══ S12 · "Rex... how long have you been sitting there?" ══ S13 · "...Since 2019." ══
  const RS = V3(0, 0, 0.1), FR11 = CL(rex, RS, 0.98, 1.6, 0.36, 0.05, 38, [130, 890, 950, 1760], 0.35), FR12 = CL(dam, DP, 0.66, 1.42, 0.38, -0.10, 38, [130, 890, 950, 1800], 0.4), tTw = Wd('two', 13);
  add({ id: 'S11', at: cut(11), note: 'close on Rex, hopeful', draw(lt, d, t, blit) { gt = t; reset(); stand(rex, RS, { mood: 'worried', look: [0.2, 0.2], talk: mouth(t, 11), blink: blink(t, 0.4), armL: [16, 24], armR: [16, 24], v: 'q' }); rex.qaCropY = 0.80; rings(RS); MF('S11', PO.scene, FR11, mv(lt, d), LK, [rex]); blit(); drawOV(); } });
  cue(cut(11), 'whoosh', { gain: 0.3 });
  add({ id: 'S12', at: cut(12), note: 'Damon deadpan, eyes drifting down and back', draw(lt, d, t, blit) { gt = t; reset(); stand(dam, DP, { mood: 'tired', talk: mouth(t, 12, 10), look: [0.7 * eio(clamp((lt - 0.4) / 0.2)), 0.5 * eio(clamp((lt - 0.4) / 0.2))], blink: blink(t, 0.6), armL: [10, 6], armR: [10, 6], v: 'z' }); dam.qaCropY = 0.62; MF('S12', PO.scene, FR12, mv(lt, d), LK, [dam]); blit(); drawOV(); } });
  cue(cut(12) + 0.02, 'tock', { gain: 0.5 });
  add({ id: 'S13', at: cut(13), mb: 1, note: 'snap back: Rex is overgrown with vines and cobwebs, a snail crawls past; "SINCE 2019"', draw(lt, d, t, blit) { gt = t; reset(); PO.NG.visible = true; PO.sn.position.x = -0.62 + 0.07 * lt; window.SHAKING = lt < 0.5; stand(rex, RS, { mood: 'worried', sweat: 1, look: [0.6 * Math.sin(t * 3), 0.1], talk: mouth(t, 13), armL: [12, 10], armR: [12, 10], v: 'g' }); rex.qaCropY = 0.2; rings(RS); const k = pr(lt, d);
    M('S13', PO.scene, V3(0.02, 1.5, 3.1), V3(0.04, 1.5, 4.5), V3(0, 1.45, 0.1), V3(0, 1.45, 0.1), k, { ...LK, fov: 44, pre: () => ov(TAG.y19, 0, 0.60, since(t, tTw)) }, [rex]); blit(); drawOV(); } });
  cue(cut(13), 'whoosh', { gain: 0.5 }); cue(tTw, 'stamp', { gain: 0.65 });

  // ══ S14 · "Finally!" ══ S15 · "Hang on... is that a chip?" ══ S16 · "DON'T get in!" ══ loops to frame 1
  const tTc = Wd('chip', 15), JP = (u) => V3(0.40, 0.55 + 0.5 * eo(u), 0.55 + 0.4 * u);
  add({ id: 'S14', at: cut(14), mb: 1, note: 'Rex leaps for joy', draw(lt, d, t, blit) { gt = t; reset(); const p = JP(clamp(lt / d)); fly(rex, p, { legs: 'run', step: 0.8, mood: 'laugh', look: [0, -0.3], talk: 1, armL: [28, 80], armR: [28, 80], v: 'h' }); rings(p, 0.1); stand(dam, V3(-0.62, 0, 0.1), { mood: 'happy', look: [0.7, -0.6], armL: [16, 30], armR: [28, 110], v: 'h' });
    M('S14', PO.scene, V3(-0.05, 1.5, 5.1), V3(-0.05, 1.52, 4.95), V3(-0.06, 1.38, 0.3), null, mv(lt, d), { ...LK, fov: 46, capOK: ['Rex'] }, [dam, rex]); blit(); drawOV(); } });
  cue(cut(14), 'boing', { gain: 0.55 });
  add({ id: 'S15', at: cut(15), mb: 1, note: 'time stops: a chip floats in the pool right where Rex is about to land; close on the chip, his reflection of horror', draw(lt, d, t, blit) { gt = t; reset(); CH.visible = true; CH.scale.setScalar(1.7); CH.position.set(0.05, -0.13 + 0.02 * Math.sin(t * 5), 1.6); CH.rotation.set(-1.15 + 0.08 * Math.sin(t * 4), 0.2, 0.5 * lt); const p = V3(0.05, 0.62, 1.3); fly(rex, p, { legs: 'run', step: 0.8, mood: 'shock', look: [0, 0.95], sweat: 1, talk: mouth(t, 15, 16), armL: [30, 100], armR: [30, 100], v: 'i' }); rings(p, 0.05); rex.qaCropY = 0.3; const k = eo(clamp(lt / d));
    M('S15', PO.scene, V3(0.1, 1.9, 5.2), V3(0.08, 1.75, 4.85), V3(0.05, 1.12, 1.5), null, k, { ...LK, fov: 46, capOK: ['Rex'] }, [rex]); blit(); drawOV(); } });
  cue(cut(15), 'inhale', { dur: 0.3, gain: 0.45 }); cue(tTc, 'stamp', { gain: 0.6 });
  add({ id: 'S16', at: cut(16), mb: 1, note: 'mirror of frame 1: Rex in mid-air, Damon screaming at him from the edge; hard cut, loops', draw(lt, d, t, blit) { gt = t; reset(); const j = Math.sin(t * 34) * 4; CH.visible = true; CH.scale.setScalar(1.5); CH.position.set(0.35, -0.18, 2.4); CH.rotation.set(-1.2, 0.2, 0.4); const p = V3(0.42, 0.98, 0.95); fly(rex, p, { legs: 'run', step: 0.8, mood: 'shock', look: [0, 0.8], sweat: 1, armL: [28, 80 + j], armR: [28, 80 - j], v: 'k' }); rings(p, 0.1); stand(dam, V3(-0.60, 0, 0.15), { mood: 'shock', look: [0.8, -0.6], talk: mouth(t, 16, 16), armR: [30, 34 + j], armL: [24, 60], v: 'k' }); const sk = SK(t, [Wd("DON'T", 16)], 0.03);
    M('S16', PO.scene, V3(-0.05, 1.55, 5.2).add(sk), V3(-0.05, 1.52, 4.9).add(sk), V3(-0.04, 1.38, 0.3), null, mv(lt, d), { ...LK, fov: 46, capOK: ['Rex'] }, [rex, dam]); blit(); drawOV(); } });
  cue(cut(16) + 0.03, 'slam', { gain: 0.8 });
"""
gen.build('swim','pool',looks,sets,people,reset,body,"// WAIT 30 MINUTES TO SWIM? — myth-busting. Loop: last line = first line (\"DON'T get in!\"). Running gag: one single chip; Rex has waited since 2019.\n")
