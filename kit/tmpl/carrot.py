import gen
looks="""  pil: { body: '#6A5334', hat: 'beanie', hatCol: '#7A5230', pattern: 'plain', neck: 'tie', neckCol: '#F4EFE4', extra: ['glasses'] },
  off: { body: '#3E5E8C', hat: 'police', hatCol: '#34507A', band: '#1F2F4E', pattern: 'plain', neck: 'tie', neckCol: '#1F2F4E', extra: ['mustache'] },
  dad: { body: '#3F8F5A', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#F6C93C', extra: ['mustache'] },
  mum: { body: '#C2477F', hat: 'hair', hairCol: '#6B3F2A', long: true, pattern: 'plain', extra: ['blush'] },"""
sets="""  const GG = [K.carrot(0.62), K.carrot(0.62)]; const KI = K.kitchen(E), WS = K.warsky(E), RA = K.radar(E), PR = K.press(E); KI.scene.add(...GG);
"""
people="""  const TAG = { c400: W('400 CARROTS', Y, R, 0.094), nv: W('NIGHT VISION', GR, I, 0.092), no: W('NOPE', R, '#FFFFFF', 0.14), war: W('WORLD WAR 2', Y, I, 0.095), sec: W('TOP SECRET', R, '#FFFFFF', 0.105), lie: W('STILL A LIE', R, '#FFFFFF', 0.11), send: W('SEND IT', Y, R, 0.12), c401: W('401', Y, R, 0.16) };
  const rex = mk(LOOK.rex, 1.6, 'Rex', KI.scene), dam = mk(LOOK.kid, 1.4, 'Damon', KI.scene), pil = mk(LOOK.pil, 1.6, 'Pilot', WS.scene), off = mk(LOOK.off, 1.72, 'Officer', PR.scene), dad = mk(LOOK.dad, 1.68, 'Dad', PR.scene), mum = mk(LOOK.mum, 1.6, 'Mum', PR.scene);
"""
reset="KI.at(0); KI.night(0); KI.heap.visible = false; GG.forEach((g) => { g.visible = false; }); KI.pile(1); KI.toss(gt, 0); KI.cr.visible = false; KI.pic.rotation.z = 0; PR.at(0); PR.flash(gt, 0); PR.N.rotation.set(0, 0, 0); PR.N.scale.setScalar(1); PPL.forEach((p) => p.tint('#FFFFFF'));"
body=r"""  const ORG = (p, k = 1) => { const c = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFA347'), k); p.tint(c); p.mat.emissive.copy(c); };
  const dim = (p, k) => { p.mat.emissive.multiply(new THREE.Color('#FFFFFF').lerp(new THREE.Color('#7F8DFF'), k)); p.mat.emissiveIntensity = 0.5 - 0.1 * k; };
  const car2 = (s = 1, bite = 0) => (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.25); g.scale(s, s); g.strokeStyle = I; g.lineWidth = 7; g.lineJoin = 'round'; g.fillStyle = '#4FAE3A'; [-0.5, 0, 0.5].forEach((a) => { g.save(); g.translate(0, 16); g.rotate(Math.PI + a); g.beginPath(); g.ellipse(0, -24, 9, 24, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }); g.fillStyle = '#FF8A1E'; g.beginPath(); g.moveTo(-26, 6); g.quadraticCurveTo(-24, 26, 0, 24); g.quadraticCurveTo(24, 26, 26, 6); if (bite) { g.lineTo(16, -34); g.quadraticCurveTo(8, -24, 0, -36); g.quadraticCurveTo(-8, -26, -15, -34); } else { g.quadraticCurveTo(14, -60, 0, -92); g.quadraticCurveTo(-14, -60, -26, 6); } g.closePath(); g.fill(); g.stroke(); g.lineWidth = 4; [[-12, -10], [6, -26]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 14, b); g.stroke(); }); g.restore(); };
  const DP = V3(-0.9, 0, -0.1), RP = V3(0.15, 0, -0.55), HX = 9;
  const CL = (tn, p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);

  // ══ S00 · "You ate four hundred carrots." ══ frame 1: orange Rex behind a mountain of carrots, shovelling them in
  const t4 = Wd('four', 0);
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: Rex has turned bright orange, stuffing carrots with both hands behind a carrot mountain, carrots flying; "400 CARROTS"', draw(lt, d, t, blit) { gt = t; reset(); KI.heap.visible = true; KI.toss(t, 1); const q = Math.sin(t * 22); stand(rex, RP, { mood: 'proud', look: [0, 0.2], talk: q > 0 ? 1 : 0, armL: [24 + 6 * q, 116], holdL: car2(1.25, 0), armR: [24 - 6 * q, 116], holdR: car2(1.25, 1), v: 'a' }); ORG(rex); rex.qaCropY = 0.4; window.SHAKING = lt < 0.4; const sk = SK(t, [0.02], 0.03);
    M('S00', KI.scene, V3(0.13, 1.72, 2.95).add(sk), V3(0.14, 1.66, 2.6).add(sk), V3(0.15, 1.46, -0.4), null, mv(lt, d), { ...LK, fov: 46, pre: () => ov(TAG.c400, 0, 0.58, since(t, t4)) }, [rex]); blit(); drawOV(); } });
  cue(0.02, 'slam', { gain: 0.45 }); [0.35, 0.75, 1.15, 1.6].forEach((q) => cue(q, 'crack', { gain: 0.4 })); cue(t4, 'stamp', { gain: 0.6 });

  // ══ S01 · "Now you can see in the DARK!" ══ lights out, supreme confidence
  const tDk = Wd('DARK', 1), tCr = 4.42;
  add({ id: 'S01', at: cut(1), mb: 1, note: 'click: pitch-dark hallway, Rex struts along, eyes wide and glowing, arms out like a superhero', draw(lt, d, t, blit) { gt = t; reset(); KI.at(HX); KI.night(0.86 * eio(clamp((lt - 0.12) / 0.12))); const x = HX - 0.55 + 0.42 * lt, b = 0.03 * Math.abs(Math.sin(t * 9)); stand(rex, V3(x, b, 0.35), { legs: 'walk', step: t * 1.6, mood: 'proud', look: [0.7, 0], armL: [26, 98], armR: [26, 98], talk: 0, v: 'n' }); ORG(rex); rex.mat.emissive.set('#FFA030'); rex.mat.emissiveIntensity = 0.5 + 0.42 * clamp((lt - 0.12) / 0.12); rex.qaAir = rex.qaRide = true; rex.qaCropY = 0.3;
    M('S01', KI.scene, V3(HX - 0.35, 1.5, 4.0), V3(HX + 0.12, 1.48, 3.6), V3(HX - 0.4, 1.46, 0), V3(HX + 0.12, 1.46, 0), mv(lt, d), { ...LK, fov: 46, exposure: 1.6, rimAt: V3(HX - 2, 3, 1), rimCol: '#AFC0FF' }, [rex]); blit(); drawOV(); } });
  cue(cut(1) + 0.12, 'tock', { gain: 0.9 }); [0.45, 0.8, 1.15, 1.5].forEach((q) => cue(cut(1) + q, 'thud', { gain: 0.22 }));

  // ══ S02 · crash · "Ow." ══
  add({ id: 'S02', at: tCr - 0.04, mb: 1, note: 'CRASH: Rex flat against the wall, cracks all around him, the picture swings; he slides down a little: "Ow."', draw(lt, d, t, blit) { gt = t; reset(); KI.at(HX); KI.night(0.55); KI.cr.visible = true; KI.cr.scale.setScalar(eob(clamp(lt / 0.12))); KI.pic.rotation.z = 0.5 * Math.exp(-lt * 1.6) * Math.cos(lt * 7) - 0.12; const sl = 0.10 * eio(clamp((lt - 0.45) / 1.1)); stand(rex, V3(HX, 0.12 - sl, -0.5), { mood: 'worried', look: [0.35 * Math.cos(t * 6), 0.35 * Math.sin(t * 6)], talk: mouth(t, 2), armL: [30, 96], armR: [30, 96], squash: 0.10 * Math.exp(-lt * 8), v: 'c' }); ORG(rex); dim(rex, 0.4); rex.qaAir = rex.qaRide = true; rex.qaCropY = 0.3; const sk = SK(t, [tCr], 0.05);
    M('S02', KI.scene, V3(HX, 1.5, 3.6).add(sk), V3(HX, 1.5, 3.2).add(sk), V3(HX, 1.54, -0.5), null, mv(lt, d), { ...LK, fov: 46, exposure: 1.12, rimAt: V3(HX - 2, 3, 1), rimCol: '#AFC0FF' }, [rex]); blit(); drawOV(); } });
  cue(tCr, 'slam', { gain: 0.95 }); cue(tCr + 0.08, 'crack', { gain: 0.7 });

  // ══ S03 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 3), FR03 = CL(dam, DP, 0.62, 1.42, 0.42, 0.06, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S03', at: cut(3), mb: 7, note: 'lights on, slam zoom: Damon furious', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.45; stand(dam, DP, { mood: 'angry', talk: mouth(t, 3, 16), look: [0.4, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dam.qaCropY = 0.62; const sk = SK(t, [wW + 0.05], 0.04);
    M('S03', KI.scene, C(FR03.from).add(sk), C(FR03.to).add(sk), FR03.at, null, ex(lt), { ...LK, fov: 40 }, [dam]); blit(); drawOV(); } });
  cue(wW - 0.05, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S04 · "Carrots won't give you night vision." ══ carrots as binoculars
  const tNv = Wd('night', 4), P4 = V3(0.05, 0, 0.5);
  add({ id: 'S04', at: cut(4), mb: 1, note: 'Rex holds two carrots up to his eyes like night-vision goggles, scanning about; "NIGHT VISION" gets hit with "NOPE"', draw(lt, d, t, blit) { gt = t; reset(); KI.heap.visible = false; const sw = Math.sin(t * 4); stand(rex, P4, { mood: 'smug', look: [0.7 * sw, 0], armL: [30, 126], armR: [30, 126], v: 'b' }); GG.forEach((g, i) => { g.visible = true; g.position.set(P4.x + (i ? 1 : -1) * 0.075, P4.y + 1.335, P4.z + 0.24); g.rotation.set(-Math.PI / 2 + 0.05, 0, 0.18 * sw); }); ORG(rex); rex.qaCropY = 0.4;
    M('S04', KI.scene, V3(0.05, 1.5, 3.9), V3(0.05, 1.5, 3.55), V3(0.05, 1.46, 0.3), null, mv(lt, d), { ...LK, fov: 46, pre: () => { ov(TAG.nv, 0, 0.66, since(t, tNv - 0.06)); ov(TAG.no, 0, 0.44, since(t, tNv + 0.42), 0.86); } }, [rex]); blit(); drawOV(); } });
  cue(cut(4), 'whoosh', { gain: 0.35 }); cue(tNv - 0.06, 'pop', { gain: 0.5 }); cue(tNv + 0.42, 'stamp', { gain: 0.6 });

  // ══ S05 · "You got tricked... by a WAR." ══ S06 · "In World War Two, British pilots were shooting down planes at night," ══
  const tWr = Wd('WAR', 5), tSh = Wd('shooting', 6);
  const pilot = (t, st) => { const p = WS.PL.position; stand(pil, V3(p.x - 0.14, p.y - 0.34, p.z + 0.02), { legs: 'sit', armL: [12, 20], armR: [12, 20], ...st }); pil.qaRide = pil.qaAir = true; pil.qaBuryY = 5; pil.qaCropY = 0.62; pil.blob.visible = false; };
  const PLN = { ...LK, rimAt: V3(4, 8, 2), rimCol: '#C9D4FF', exposure: 1.12 };
  add({ id: 'S05', at: cut(5), mb: 1, note: 'night sky, searchlights sweeping; a night fighter roars in out of the clouds; "WORLD WAR 2"', draw(lt, d, t, blit) { gt = t; reset(); WS.EN.visible = false; const u = eo(clamp((lt - 0.2) / 1.6)); WS.PL.position.set(-7 + 7 * u, 0.55 + 0.08 * Math.sin(t * 3), -1.5 + 1.5 * u); WS.PL.rotation.set(0.12 * Math.sin(t * 2), 0.1, 0.10 - 0.08 * u); WS.step(t, 0); pilot(t, { mood: 'determined', look: [0.8, 0], v: 'p' });
    M('S05', WS.scene, V3(0.3, 1.0, 7.6), V3(0.15, 0.95, 6.9), V3(0.1, 1.45, 0), V3(0.1, 1.35, 0), mv(lt, d), { ...PLN, fov: 46, capOK: ['Pilot'], pre: () => ov(TAG.war, 0, 0.60, since(t, tWr)) }, [pil]); blit(); drawOV(); } });
  cue(cut(5) + 0.1, 'whoosh', { dur: 0.9, gain: 0.6 }); cue(tWr, 'slam', { gain: 0.65 });
  add({ id: 'S06', at: cut(6), mb: 1, note: 'the fighter lines up behind a dark plane, tracers fly, on "down" the other plane trails smoke and drops away', draw(lt, d, t, blit) { gt = t; reset(); WS.EN.visible = true; const hit = t - Wd('down', 6); WS.PL.position.set(-0.15 + 0.12 * Math.sin(t * 1.4), -0.15 + 0.07 * Math.sin(t * 3), 0.2); WS.PL.rotation.set(0.10 * Math.sin(t * 2), 0.18, 0.24); const f = Math.max(0, hit); WS.EN.position.set(1.5 + 0.1 * Math.sin(t * 2) + 0.25 * f, 2.75 - 0.55 * f * f, -3.2); WS.EN.rotation.set(0.5 * f, 0.15, 0.10 - 0.55 * Math.min(1, f)); WS.step(t, t < tSh ? 0 : hit > 0 ? hit : -1); if (t < tSh) WS.scene.traverse(() => {}); pilot(t, { mood: hit > 0 ? 'happy' : 'determined', look: [0.8, -0.6], v: 'q' });
    M('S06', WS.scene, V3(0.2, 1.0, 7.4), V3(0.35, 1.0, 6.8), V3(0.25, 1.30, 0), null, mv(lt, d), { ...PLN, fov: 46 }, [pil]); blit(); drawOV(); } });
  cue(cut(6), 'whoosh', { dur: 0.6, gain: 0.4 }); [0, 0.11, 0.22, 0.33].forEach((q) => cue(tSh + q, 'crack', { gain: 0.4 })); cue(Wd('down', 6) + 0.05, 'slam', { gain: 0.6 });

  // ══ S07 · "using secret radar." ══
  const tSc = Wd('secret', 7);
  add({ id: 'S07', at: cut(7), mb: 1, note: 'macro of the cockpit radar: green sweep finds a blip; "TOP SECRET"', draw(lt, d, t, blit) { gt = t; reset(); RA.draw(t); const k = pr(lt, d);
    M('S07', RA.scene, V3(0.4, 0.7, 6.6), V3(0, 0.35, 4.7), V3(0, 0.30, 0), null, k, { ...LK, fov: 42, rimAt: null, pre: () => ov(TAG.sec, 0, 0.62, since(t, tSc)) }, []); window.SHAKING = lt < 0.4; blit(); drawOV(); } });
  cue(cut(7), 'whoosh', { gain: 0.4 }); cue(tSc, 'stamp', { gain: 0.55 }); cue(tSc + 0.5, 'beep', { gain: 0.35 });

  // ══ S08 · "So to hide it, Britain said the pilots" ══ S08b · "just ate a LOT of carrots." ══
  const tJu = Wd('just', 8) - 0.04, tCa = Wd('carrots', 8), OP = V3(0, 0, 0.12);
  add({ id: 'S08', at: cut(8), mb: 1, note: 'press briefing: a sweating officer at the podium proudly raises a carrot, the glowing radar set badly hidden behind him; cameras flash', draw(lt, d, t, blit) { gt = t; reset(); PR.flash(t, 1); const k = eob(clamp((t - Wd('Britain', 8) + 0.1) / 0.28)); stand(off, OP, { mood: k > 0.5 ? 'proud' : 'worried', sweat: 1, look: [k > 0.5 ? 0 : 0.9, 0], armR: [12 + 18 * k, 20 + 98 * k], holdR: k > 0.1 ? car2(1.4) : null, armL: [14, 26], talk: k > 0.5 ? (Math.sin(t * 15) > 0 ? 1 : 0) : 0, v: 'o' }); off.qaCropY = 0.4;
    M('S08', PR.scene, V3(0.12, 1.6, 4.4), V3(0.12, 1.58, 4.0), V3(0.12, 1.55, 0), null, mv(lt, d), { ...LK, fov: 46 }, [off]); blit(); drawOV(); } });
  cue(cut(8), 'whoosh', { gain: 0.3 }); [0.35, 0.8, 1.3, 1.7].forEach((q) => cue(cut(8) + q, 'tock', { gain: 0.3 })); cue(Wd('Britain', 8) - 0.05, 'zip', { gain: 0.45 });
  add({ id: 'S08b', at: tJu, mb: 6, sh: 0.4, note: 'a newspaper spins in: "PILOTS EAT CARROTS!"', draw(lt, d, t, blit) { gt = t; reset(); const k = eo(clamp(lt / 0.5)); window.SHAKING = lt < 0.6; PR.N.rotation.z = (1 - k) * 9.4 - 0.05; PR.N.scale.setScalar(0.1 + 0.9 * k);
    M('S08b', PR.scene, V3(9, 1.4, 3.75), V3(9, 1.4, 3.5), V3(9, 1.4, 0), null, mv(lt, d), { ...LK, fov: 46, rimAt: null }, []); blit(); drawOV(); } });
  cue(tJu, 'whoosh', { dur: 0.45, gain: 0.6 }); cue(tJu + 0.45, 'slam', { gain: 0.55 });

  // ══ S09 · "Here's the funny part." ══
  const FR09 = CL(dam, DP, 0.66, 1.42, 0.38, 0.12, 38, [130, 890, 950, 1800], 0.45);
  add({ id: 'S09', at: cut(9), note: 'Damon leans in, sly', draw(lt, d, t, blit) { gt = t; reset(); stand(dam, DP, { mood: 'sly', talk: mouth(t, 9), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), v: 's' }); dam.qaCropY = 0.62; MF('S09', KI.scene, FR09, mv(lt, d), LK, [dam]); blit(); drawOV(); } });
  cue(cut(9), 'whoosh', { gain: 0.35 });

  // ══ S10 · "Your parents are STILL telling you that lie." ══
  const tSt = Wd('STILL', 10);
  add({ id: 'S10', at: cut(10), mb: 1, note: 'dinner table: Dad and Mum beam at us over a huge plate of carrots, Dad waving one; "STILL A LIE"', draw(lt, d, t, blit) { gt = t; reset(); PR.at(18); const q = Math.sin(t * 7); stand(dad, V3(18 - 0.46, 0, -0.12), { mood: 'happy', look: [0, 0.1], armR: [22, 104 + 8 * q], holdR: car2(1.3), armL: [14, 24], talk: mouth(t, 10), v: 'd' }); stand(mum, V3(18 + 0.46, 0, -0.12), { mood: 'smug', look: [-0.5, 0.1], armL: [20, 60], armR: [20, 60], v: 'm' }); [dad, mum].forEach((p) => { p.qaCropY = 0.3; });
    M('S10', PR.scene, V3(18, 1.75, 4.5), V3(18, 1.7, 4.05), V3(18, 1.50, 0), null, mv(lt, d), { ...LK, fov: 46, pre: () => ov(TAG.lie, 0, 0.60, since(t, tSt)) }, [dad, mum]); blit(); drawOV(); } });
  cue(cut(10), 'whoosh', { gain: 0.3 }); cue(tSt, 'stamp', { gain: 0.6 });

  // ══ S11 · "So send this to whoever made you eat them." ══
  const tMd = Wd('made', 11), FR11 = CL(dam, DP, 0.58, 1.42, 0.46, 0.08, 40, [70, 890, 1010, 1800], 0.4);
  add({ id: 'S11', at: cut(11), note: 'Damon holds up his phone, SEND -> SENT', draw(lt, d, t, blit) { gt = t; reset(); const s = t > tMd ? 1 : 0; stand(dam, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 11), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dam.qaCropY = 0.62; MF('S11', KI.scene, FR11, mv(lt, d), { ...LK, pre: () => ov(TAG.send, 0, 0.56, since(t, Wd('send', 11))) }, [dam]); blit(); drawOV(); } });
  cue(cut(11), 'whoosh', { gain: 0.35 }); cue(Wd('send', 11), 'stamp', { gain: 0.5 }); cue(tMd, 'pop', { gain: 0.6 });

  // ══ S12 · "So... why am I orange?" ══ S13 · "Because you ate four hundred CARROTS, Rex." ══
  const FR12 = CL(rex, P4, 0.98, 1.6, 0.36, -0.05, 38, [130, 890, 950, 1760], 0.4), FR13 = CL(dam, DP, 0.66, 1.42, 0.38, 0.10, 38, [130, 890, 950, 1800], 0.5);
  add({ id: 'S12', at: cut(12), note: 'close on Rex, glowing orange, inspecting his hands', draw(lt, d, t, blit) { gt = t; reset(); KI.heap.visible = false; stand(rex, P4, { mood: 'worried', sweat: 1, look: [0.7 * Math.sin(t * 2.6), 0.5], talk: mouth(t, 12), blink: blink(t, 0.4), armL: [22, 118], armR: [22, 118], v: 'q' }); ORG(rex); rex.qaCropY = 0.8; MF('S12', KI.scene, FR12, mv(lt, d), LK, [rex]); blit(); drawOV(); } });
  cue(cut(12) + 0.05, 'gulp', { gain: 0.5 });
  add({ id: 'S13', at: cut(13), note: 'Damon deadpan', draw(lt, d, t, blit) { gt = t; reset(); stand(dam, DP, { mood: 'tired', talk: mouth(t, 13, 11), look: [0.6, 0], blink: blink(t, 0.9), armL: [10, 6], armR: [10, 6], v: 'z' }); dam.qaCropY = 0.62; MF('S13', KI.scene, FR13, mv(lt, d), LK, [dam]); blit(); drawOV(); } });
  cue(cut(13) + 0.02, 'tock', { gain: 0.5 });

  // ══ S14 · "Maybe I just need one more." ══ carrot 401, loops into frame 1
  const tOn = Wd('one', 14);
  add({ id: 'S14', at: cut(14), mb: 1, note: 'Rex slowly raises one more carrot to his mouth, crunch; "401"; matches frame 1', draw(lt, d, t, blit) { gt = t; reset(); KI.heap.visible = true; const k = eio(clamp(lt / 0.9)), b = t > tOn + 0.05 ? 1 : 0; stand(rex, RP, { mood: b ? 'proud' : 'smug', look: [0.5, 0.5 * (1 - k)], talk: b ? (Math.sin(t * 24) > 0 ? 1 : 0) : mouth(t, 14), armR: [14 + 12 * k, 30 + 90 * k], holdR: car2(1.35, b), armL: [14, 24], v: 'l' + b }); ORG(rex); rex.qaCropY = 0.4;
    M('S14', KI.scene, V3(0.13, 1.74, 3.2), V3(0.13, 1.72, 2.95), V3(0.15, 1.46, -0.4), null, mv(lt, d), { ...LK, fov: 46, pre: () => ov(TAG.c401, 0, 0.58, since(t, tOn)) }, [rex]); blit(); drawOV(); } });
  cue(tOn + 0.03, 'crack', { gain: 0.8 }); cue(tOn, 'stamp', { gain: 0.5 });
"""
gen.build('carrot','carrot',looks,sets,people,reset,body,"// DO CARROTS HELP YOU SEE IN THE DARK? — myth-busting. Loop: \"one more\" -> frame 1 (400 carrots). Running gag: Rex has turned orange.\n")
