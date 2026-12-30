import gen
looks="""  mia: { body: '#2FA8A0', hat: 'hair', hairCol: '#5A3420', long: true, kid: true, pattern: 'stripes', patCol: '#57C8BE', extra: ['freckles'] },
  mum: { body: '#C2477F', hat: 'hair', hairCol: '#6B3F2A', long: true, pattern: 'plain', extra: ['blush'] },
  dad: { body: '#3F8F5A', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#F6C93C', extra: ['mustache'] },
  nan: { body: '#5C7FD0', hat: 'hair', hairCol: '#D9DEE8', pattern: 'plain', extra: ['glasses'] },"""
sets="""  const H = K.hall(E), TR = K.track(E), SC = K.scope(E), ST3 = K.stage(E), QU = K.queue(E), MC = H.M;
  const B1 = K.button(), W1 = K.washer(), C1 = K.coin('king'), CH = K.choc(), TH = K.thread(); [B1, W1, C1, CH].forEach((o) => H.scene.add(o)); B1.add(TH);
  const bI = K.button(true), wI = K.washer(true); [bI, wI].forEach((o) => TR.scene.add(o));
"""
people="""  const TAG = { trial: W('ON TRIAL', Y, R, 0.125), small: W('TOO SMALL', R, '#FFFFFF', 0.112), perf: W('PERFECT SIZE', GR, I, 0.098), wrong: W('WRONG METAL', R, '#FFFFFF', 0.092), like: W('LIKE THIS!', '#FFFFFF', '#2F7BF0', 0.125), nol: W('NEVER LOOKS', Y, R, 0.095), size: W('SIZE', GR, I, 0.13), metal: W('METAL', GR, I, 0.13), jam: W('JAMMED!!', R, '#FFFFFF', 0.13), send: W('SEND IT', Y, R, 0.12), king: W('KING', Y, I, 0.12), queen: W('QUEEN', Y, I, 0.12), roo: W('KANGAROO?!', Y, I, 0.092), thumb: K.thumb() };
  const rex = mk(LOOK.rex, 1.6, 'Rex', H.scene), dam = mk(LOOK.kid, 1.4, 'Damon', H.scene), rQ = mk(LOOK.rex, 1.6, 'Rex (queue)', QU.scene), q1 = mk(LOOK.mum, 1.62, 'Mum', QU.scene), q2 = mk(LOOK.dad, 1.7, 'Dad', QU.scene), q3 = mk(LOOK.nan, 1.55, 'Nan', QU.scene), q4 = mk(LOOK.mia, 1.35, 'Mia', QU.scene);
"""
reset="MC.reset(); H.O.set(-1); H.smoke(gt, 0); [B1, W1, C1, CH, bI, wI].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); }); TH.visible = true; TR.GV.visible = TR.block.visible = TR.spot.visible = TR.ring.visible = false; TR.LG.visible = TR.CO.visible = false; TR.field(gt, 0); SC.D.forEach((d) => { d.visible = false; d.rotation.set(0, 0, 0); }); SC.WS.visible = false;"
body=r"""  const HL = { ...LK, rimAt: V3(-2.6, 4.5, 1), rimCol: '#FFE2B0' }, IN = { ...LK, exposure: 1.05 };
  const hand = (tn, s = 'R') => K.toonPt(tn, ...tn.hands[s]);
  const put = (o, p, r, dx = 0, dy = 0, dz = 0.06) => { o.visible = true; o.position.set(p.x + dx, p.y + dy, p.z + dz); o.scale.setScalar(r); };
  const CL = (p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);
  const RX = V3(-0.10, 0, 0.12), DP = V3(-0.14, 0, 0.25);
  // the loop pose: frame 1 and the very last frame are this exact picture
  const HOLD = { mood: 'smug', look: [0.5, 0.25], armL: [12, 20], armR: [58, 92], v: 'h' };
  const CAM0 = V3(0.02, 1.5, 3.22), AT0 = V3(0.02, 1.5, 0);
  const holdB = (t, tilt = 0) => put(B1, hand(rex), 0.165, 0.0, 0.135, 0.05) || (B1.rotation.z = 0.12 + tilt);

  // ══ S00 · "A vending machine can't tell this is a button." ══
  const tB0 = Wd('button', 0);
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: Rex, smug, holds up a giant red shirt button; behind him the machine\'s pixel eyes narrow', draw(lt, d, t, blit) { gt = t; reset(); MC.face('sus', lt < 0.5 ? 0 : -0.7 * eio(clamp((lt - 0.5) / 0.25)), 0.4); const w = t > tB0 - 0.1 ? Math.sin((t - tB0) * 22) * 0.12 * Math.exp(-(t - tB0) * 4) : 0; stand(rex, RX, { ...HOLD, talk: lt < 0.06 ? 0 : mouth(t, 0), look: lt < 1.4 ? HOLD.look : [0, 0] }); rex.qaCropY = 0.35;
    M('S00', H.scene, CAM0, V3(0.05, 1.5, 2.95), AT0, V3(0.05, 1.5, 0), mv(lt, d), { ...HL, fov: 46, pre: () => holdB(t, w) }, [rex]); blit(); drawOV(); } });
  cue(0.03, 'pop', { gain: 0.5 }); cue(tB0, 'boing', { gain: 0.35 });

  // ══ S01 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 1), FR01 = CL(DP, 0.62, 1.42, 0.42, -0.05, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S01', at: wW - 0.05, mb: 7, note: 'slam zoom: Damon furious; machine glares too', draw(lt, d, t, blit) { gt = t; reset(); MC.face('angry', -0.2, 0); const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.45; stand(dam, DP, { mood: 'angry', talk: mouth(t, 1, 16), look: [0.4, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dam.qaCropY = 0.62; const sk = SK(t, [wW + 0.05], 0.04);
    M('S01', H.scene, C(FR01.from).add(sk), C(FR01.to).add(sk), FR01.at, null, ex(lt), { ...HL, fov: 40 }, [dam]); blit(); drawOV(); } });
  cue(wW - 0.05, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S02 · "The second you drop it in, it's on trial." ══ a: dropping it in the slot  b: courtroom
  const tDr = Wd('drop', 2), tIt = Wd("it's", 2) - 0.10, tTr = Wd('trial', 2), SLW = V3(0.69, 1.76, -0.53);
  add({ id: 'S02', at: cut(2), mb: 1, note: 'close on the coin slot: the button drops in, the machine\'s light blinks', draw(lt, d, t, blit) { gt = t; reset(); MC.face('open', 0.8, 0.8); const u = clamp((t - tDr + 0.35) / 0.55), e = u * u; const p = mix(V3(0.40, 1.42, 0.0), V3(SLW.x, SLW.y, SLW.z + 0.05), eio(u)); put(B1, p, 0.10 - 0.012 * u, 0, 0.16 * Math.sin(u * Math.PI), 0); B1.rotation.y = 1.5 * eio(clamp(u * 1.3)); TH.visible = false; if (u >= 0.98) { const g = clamp((t - tDr - 0.2) / 0.12); B1.position.z -= 0.2 * g; B1.visible = g < 1; }
    M('S02', H.scene, V3(0.46, 1.86, 1.25), V3(0.50, 1.84, 1.05), V3(0.46, 1.84, -0.6), V3(0.50, 1.82, -0.6), mv(lt, d), { ...HL, fov: 46 }, []); blit(); drawOV(); } });
  cue(tDr - 0.3, 'whoosh', { gain: 0.35 }); cue(tDr + 0.2, 'ding', { gain: 0.5 });
  add({ id: 'S02b', at: tIt, note: 'inside the machine: the button stands in a spotlight, sweating; a gavel slams; "ON TRIAL"', draw(lt, d, t, blit) { gt = t; reset(); TR.spot.visible = true; TR.GV.visible = TR.block.visible = true; const r = 0.34, x = -0.36, q = t - tTr; put(bI, V3(x, TR.RY(x) + r * 1.02, 0.0), r, 0, 0.5 * Math.max(0, 1 - lt / 0.16), 0); bI.rotation.z = 0.05 * Math.sin(t * 30); bI.lookAt2(q > -0.2 ? 0.9 : 0, q > -0.2 ? 0.1 : 0.8); TR.spot.position.x = x; TR.block.position.set(0.58, TR.RY(0.58) + 0.09, 0.0); const w = eio(clamp((q + 0.36) / 0.2)), sm = clamp((q + 0.1) / 0.1), an = -0.62 * w + 0.62 * sm * sm; TR.GV.position.set(1.12, TR.RY(0.6) + 0.42 , 0.05); TR.GV.rotation.z = an; const sk = SK(t, [tTr], 0.04);
    M('S02b', TR.scene, V3(0.06, 1.22, 3.6).add(sk), V3(0.06, 1.18, 3.35).add(sk), V3(0.06, 1.12, 0), null, mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.trial, 0, 0.56, since(t, tTr)) }, []); blit(); drawOV(); } });
  cue(tIt, 'thud', { gain: 0.4 }); cue(tTr, 'slam', { gain: 0.8 });

  // ══ S03 · "First, it rolls past beams of light that measure how big it is." ══
  const roll = (o, x, r, x0 = 0) => { put(o, V3(x, TR.RY(x) + r * 1.02, 0), r, 0, 0, 0); o.rotation.z = -(x - x0) / r; };
  const tBe = Wd('beams', 3);
  add({ id: 'S03', at: cut(3), mb: 1, note: 'the button rolls down the pink track through three beams of light that flip red as it blocks them', draw(lt, d, t, blit) { gt = t; reset(); TR.LG.visible = true; const r = 0.26, u = clamp(lt / d), x = -1.5 + 1.52 * eio(clamp(lt / 1.35)) + 0.75 * eio(clamp((lt - 1.7) / 1.3)); roll(bI, x, r, 0.02); bI.lookAt2(0.3, 0.6); TR.beams(x, r);
    M('S03', TR.scene, V3(-0.55, 1.30, 3.7), V3(0.50, 1.22, 3.3), V3(-0.35, 1.28, 0), V3(0.50, 1.18, 0), mv(lt, d), { ...IN, fov: 46 }, []); blit(); drawOV(); } });
  cue(cut(3), 'slide', { dur: 1.2, gain: 0.45 }); cue(tBe, 'beep', { gain: 0.35 }); cue(tBe + 0.35, 'beep', { gain: 0.35 }); cue(cut(3) + 2.0, 'beep', { gain: 0.35 });

  // ══ S04 · "Your button? Too small." ══
  const tTo = Wd('Too', 4);
  add({ id: 'S04', at: cut(4), note: 'freeze on the button; a big green ring shows how large a real coin is; "TOO SMALL"', draw(lt, d, t, blit) { gt = t; reset(); TR.LG.visible = true; const r = 0.26, R0 = 0.46, k = eob(clamp((t - tTo + 0.12) / 0.25)), x = 0; roll(bI, x, r, x); bI.lookAt2(0, k > 0.5 ? 0.9 : 0); bI.rotation.z = k > 0.5 ? 0.06 * Math.sin(t * 34) : 0; TR.beams(x, r); TR.ring.visible = k > 0.01; TR.ring.scale.setScalar(R0 * Math.max(0.01, k)); TR.ring.position.set(x, TR.RY(x) + R0 + 0.09, 0.27); const sk = SK(t, [tTo], 0.02);
    M('S04', TR.scene, V3(0.02, 1.25, 3.0).add(sk), V3(0.02, 1.2, 2.55).add(sk), V3(0.02, 1.22, 0), V3(0.02, 1.16, 0), mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.small, 0, 0.62, since(t, tTo)) }, []); blit(); drawOV(); } });
  cue(tTo - 0.1, 'zip', { gain: 0.4 }); cue(tTo, 'stamp', { gain: 0.6 });

  // ══ S05 · "Spat out." ══ boing, off Rex's forehead
  const tSp = Wd('Spat', 5), CUP = V3(0.69, 0.92, -0.45), HEAD = V3(RX.x + 0.04, 1.46, RX.z + 0.06);
  add({ id: 'S05', at: cut(5), mb: 1, note: 'the machine spits the button: it pings off Rex\'s forehead', draw(lt, d, t, blit) { gt = t; reset(); const h0 = tSp + 0.22, u = clamp((t - tSp + 0.02) / 0.24), q = t - h0; MC.face(q > 0 ? 'happy' : 'angry', -0.4, 0); MC.rotation.z = 0.03 * Math.exp(-lt * 6) * Math.sin(lt * 40); const hit = q > 0; stand(rex, RX, { mood: hit ? 'shock' : 'smug', look: hit ? [-0.2, -0.6] : [0.5, 0.3], blink: hit && q < 0.14 ? 1 : 0, lean: hit ? -1.5 * Math.exp(-q * 5) : 0, armL: hit ? [22, 80] : [10, 14], armR: hit ? [22, 80] : [10, 14], v: 'p' + (hit ? 1 : 0) }); rex.qaCropY = 0.35; const p = hit ? V3(HEAD.x - 0.55 * q, HEAD.y + 2.6 * q - 4.2 * q * q, HEAD.z + 0.9 * q) : mix(CUP, HEAD, u); put(B1, p, 0.11, 0, hit ? 0 : 0.12 * Math.sin(u * Math.PI), 0); B1.rotation.z = 16 * lt; B1.visible = u > 0 && q < 0.62; TH.visible = false; const sk = SK(t, [h0], 0.03);
    M('S05', H.scene, C(CAM0).add(sk), V3(0.04, 1.5, 3.1).add(sk), AT0, null, mv(lt, d), { ...HL, fov: 46 }, [rex]); blit(); drawOV(); } });
  cue(tSp - 0.02, 'pop', { gain: 0.7 }); cue(tSp + 0.22, 'tock', { gain: 0.8 }); cue(tSp + 0.25, 'boing', { gain: 0.5 });

  // ══ S06 · "So you try a metal washer. Perfect size!" ══
  const tPe = Wd('Perfect', 6) - 0.05;
  add({ id: 'S06', at: cut(6), note: 'Rex is back, sly, holding a shiny metal washer; the machine squints', draw(lt, d, t, blit) { gt = t; reset(); MC.face('sus', -0.6, 0.4); const k = eob(clamp((lt - 0.25) / 0.3)); stand(rex, RX, { mood: 'sly', look: lt > 0.8 ? [0.6, 0.1] : [0, 0], talk: 0, armL: [12, 20], armR: [12 + 46 * k, 20 + 72 * k], v: 'g' }); rex.qaCropY = 0.35;
    M('S06', H.scene, V3(0.02, 1.5, 3.2), V3(0.06, 1.5, 2.95), AT0, V3(0.05, 1.5, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { put(W1, hand(rex), 0.15, 0, 0.12, 0.05); W1.rotation.y = 0.5 * Math.sin(t * 5); } }, [rex]); blit(); drawOV(); } });
  cue(cut(6) + 0.25, 'whoosh', { gain: 0.3 }); cue(cut(6) + 0.5, 'sparkle', { gain: 0.4 });
  add({ id: 'S06b', at: tPe, mb: 1, note: 'inside: the washer fits the green ring exactly; "PERFECT SIZE"', draw(lt, d, t, blit) { gt = t; reset(); TR.LG.visible = true; const r = 0.46, x = -1.1 * (1 - eo(clamp(lt / 0.38))); roll(wI, x, r, 0); wI.lookAt2(0.2, 0.3); TR.beams(x, r); const k = eob(clamp((lt - 0.28) / 0.2)); TR.ring.visible = k > 0.01; TR.ring.scale.setScalar(0.5 * Math.max(0.01, k)); TR.ring.position.set(0, TR.RY(0) + 0.52, 0.18);
    M('S06b', TR.scene, V3(0.02, 1.25, 3.0), V3(0.02, 1.2, 2.7), V3(0.02, 1.22, 0), V3(0.02, 1.2, 0), mv(lt, d), { ...IN, fov: 46, pre: () => ov(TAG.perf, 0, 0.62, since(t, tPe + 0.30)) }, []); blit(); drawOV(); } });
  cue(tPe, 'slide', { gain: 0.4 }); cue(tPe + 0.32, 'ding', { gain: 0.6 });

  // ══ S07 · "But next, it rolls past a coil that makes an invisible magnetic field," ══
  const tMa = Wd('makes', 7), CF = V3(-0.30, -0.05, -1);
  add({ id: 'S07', at: cut(7), mb: 1, note: 'the washer rolls toward a fat copper coil; on "makes" glowing field lines bloom around it', draw(lt, d, t, blit) { gt = t; reset(); TR.CO.visible = true; const r = 0.42, x = -2.1 + 1.25 * eio(clamp(lt / 1.7)) + 0.75 * eio(clamp((lt - 2.6) / 1.4)), k = clamp((t - tMa) / 0.5); roll(wI, x, r, -0.1); wI.lookAt2(0.9, 0.2); TR.field(t, k, clamp((x + 0.5) / 0.4));
    M('S07', TR.scene, V3(-1.55, 1.35, 3.7), V3(-0.85, 1.2, 3.55), V3(-0.62, 1.06, 0), V3(-0.18, 1.02, 0), mv(lt, d), { ...IN, bloom: 0.25, fov: 46 }, []); blit(); drawOV(); } });
  cue(cut(7), 'slide', { dur: 1.5, gain: 0.4 }); cue(tMa, 'slide', { dur: 1.4, gain: 0.4 });

  // ══ S08 · "and every metal disturbs that field differently." ══
  const tEv = Wd('every', 8), tDi = Wd('disturbs', 8), tDf = Wd('differently', 8), YS = [430, 1080, 1500], T8 = [tEv, tDi, tDf - 0.25];
  add({ id: 'S08', at: cut(8), note: 'a big scope: a gold, a silver and a copper coin each draw a completely different wave', draw(lt, d, t, blit) { gt = t; reset(); SC.three(t, T8.map((q) => clamp((t - q + 0.05) / 0.4))); SC.D.forEach((c, i) => { const k = eob(clamp((t - T8[i] + 0.12) / 0.25)); c.visible = k > 0.01; c.position.copy(SC.at(205, YS[i])); c.scale.setScalar(0.24 * Math.max(0.01, k)); c.rotation.z = 0.10 * Math.sin(t * 6 + i * 2); c.lookAt2(0.9, 0); });
    M('S08', SC.scene, V3(0, 0, 4.523), V3(0, 0, 4.36), V3(0, 0, 0), null, mv(lt, d), { ...LK, ao: 0, bloom: 0.2, fov: 46 }, []); blit(); drawOV(); } });
  T8.forEach((q, i) => cue(q, ['ding', 'pop', 'boing'][i], { gain: 0.5 }));

  // ══ S09 · "Wrong metal." ══
  const tWr = Wd('Wrong', 9);
  add({ id: 'S09', at: cut(9), mb: 1, note: 'the washer\'s jagged red wave against the smooth green one: "WRONG METAL"; the washer gulps', draw(lt, d, t, blit) { gt = t; reset(); SC.clash(t, 0.6 + 0.4 * eob(clamp(lt / 0.3))); SC.WS.visible = true; SC.WS.position.copy(SC.at(540, 1130)); SC.WS.scale.setScalar(0.42); SC.WS.rotation.z = 0.05 * Math.sin(t * 38); SC.WS.lookAt2(lt > 0.45 ? 0.6 : 0, 0.9); const sk = SK(t, [tWr], 0.02);
    M('S09', SC.scene, V3(0, 0, 4.45).add(sk), V3(0, 0, 4.2).add(sk), V3(0, 0, 0), null, mv(lt, d), { ...LK, ao: 0, bloom: 0.2, fov: 46, pre: () => ov(TAG.wrong, 0, 0.56, since(t, tWr)) }, []); blit(); drawOV(); } });
  cue(tWr, 'alarm', { gain: 0.35 }); cue(tWr, 'stamp', { gain: 0.5 });

  // ══ S10 · "Spat out." ══ S10b · "Right in your face." ══
  const tS2 = Wd('Spat', 10), tRi = Wd('Right', 10), tFa = Wd('face', 10);
  add({ id: 'S10', at: cut(10), mb: 1, note: 'the machine shudders, winds up, and fires the washer straight at the lens', draw(lt, d, t, blit) { gt = t; reset(); const f = tS2 + 0.50, w = clamp((f - t) / 0.5), q = clamp((t - f) / 0.40); MC.face('angry', 0, 0.3); MC.rotation.z = 0.02 * Math.sin(t * 60) * (t < f ? 1 - w * 0.6 : 0); MC.position.z += t < f ? -0.05 * (1 - w) : 0.08 * Math.exp(-(t - f) * 8); window.SHAKING = true; W1.visible = q > 0 && q < 1; W1.scale.setScalar(0.13); W1.position.copy(mix(V3(0.69, 0.94, -0.45), V3(0.10, 1.10, 2.55), q)); W1.rotation.set(7 * q, 3 * q, 0); const sk = SK(t, [f], 0.03);
    M('S10', H.scene, V3(0.12, 1.55, 3.5).add(sk), V3(0.12, 1.52, 3.3).add(sk), V3(0.12, 1.42, -0.6), null, mv(lt, d), { ...HL, fov: 46 }, []); blit(); drawOV(); } });
  cue(cut(10), 'chug', { gain: 0.5 }); cue(tS2 + 0.48, 'pop', { gain: 0.8 }); cue(tS2 + 0.55, 'whoosh', { gain: 0.5 });
  add({ id: 'S10b', at: tRi - 0.05, mb: 1, note: 'CLANG: the washer is now stuck on Rex\'s nose; behind him the machine is laughing', draw(lt, d, t, blit) { gt = t; reset(); const h = tRi + 0.10, q = t - h, hit = q > 0; MC.face('happy'); MC.position.y = hit ? 0.03 * Math.abs(Math.sin(t * 11)) : 0; stand(rex, RX, { mood: hit ? (q > 0.95 ? 'tired' : 'shock') : 'smug', look: hit && q <= 0.95 ? [0, 0.7] : [0, 0], blink: hit && q < 0.2 ? 1 : 0, lean: hit ? 3 * Math.exp(-q * 4) * Math.cos(q * 16) : 0, armL: hit && q < 0.95 ? [24, 80] : [10, 8], armR: hit && q < 0.95 ? [24, 80] : [10, 8], v: 'k' }); rex.qaCropY = 0.35; const sk = SK(t, [h], 0.05);
    M('S10b', H.scene, C(CAM0).add(sk), V3(-0.02, 1.48, 2.7).add(sk), AT0, V3(-0.02, 1.47, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { const by = K.toonPt(rex, 256, 226); if (hit) { put(W1, by, 0.10, 0, 0, 0.06); W1.rotation.z = 0.5 * Math.exp(-q * 3) * Math.sin(q * 26); } else { put(W1, by, 0.10, 0.2 * -q * 3, 0, 0.06 - q * 5); } } }, [rex]); blit(); drawOV(); } });
  cue(tRi + 0.10, 'ding', { gain: 0.7 }); cue(tRi + 0.10, 'slam', { gain: 0.5 }); cue(tFa + 0.45, 'boing', { gain: 0.35 });

  // ══ S11 · "Like this if a vending machine has ever robbed you." ══
  const tRo = Wd('robbed', 11), DM = V3(-0.02, 0, 0.12), BAGW = V3(0, 0, 0);
  const bagStuck = (t, k) => { MC.bag.rotation.set(0.5 * k, 0, 0.42 * k + 0.05 * Math.sin(t * 3) * k); MC.bag.position.set(MC.bag0.x, MC.bag0.y - 0.02 * k, MC.bag0.z + 0.05 * k); };
  add({ id: 'S11', at: cut(11), note: 'Damon stands there, robbed: his snack hangs stuck behind him, the machine\'s eyes are dollar signs; a big thumbs-up and "LIKE THIS!" pop on', draw(lt, d, t, blit) { gt = t; reset(); MC.face(t > tRo - 0.05 ? 'cash' : 'happy'); bagStuck(t, 1); const s = t > tRo - 0.05; stand(dam, DM, { mood: s ? 'sad' : 'worried', look: s ? [0, 0] : [0.2, -0.5], tears: s ? 1 : 0, talk: 0, blink: blink(t, 1.2), armL: s ? [34, 74] : [12, 16], armR: s ? [34, 74] : [12, 16], v: 'l' }); dam.qaCropY = 0.3; const b = 1 + 0.05 * Math.sin(t * 7);
    M('S11', H.scene, V3(0.05, 1.66, 3.75), V3(0.05, 1.66, 3.5), V3(0.05, 1.67, 0), V3(0.05, 1.67, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { ov(TAG.like, 0, 0.80, since(t, Wd('Like', 11))); ov(TAG.thumb, 0.60, -0.28, since(t, Wd('Like', 11) + 0.12), 0.85 * b); } }, [dam]); blit(); drawOV(); } });
  cue(Wd('Like', 11), 'stamp', { gain: 0.5 }); cue(Wd('Like', 11) + 0.12, 'pop', { gain: 0.7 }); cue(tRo - 0.05, 'ding', { gain: 0.6 });

  // ══ S12 · "Now here's the funny part." ══
  const FR12 = CL(DP, 0.66, 1.42, 0.38, -0.12, 38, [130, 890, 950, 1800], 0.45);
  add({ id: 'S12', at: cut(12), note: 'Damon leans in, sly', draw(lt, d, t, blit) { gt = t; reset(); MC.face('sus', -0.5, 0.4); stand(dam, DP, { mood: 'sly', talk: mouth(t, 12), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), v: 's' }); dam.qaCropY = 0.62; MF('S12', H.scene, FR12, mv(lt, d), HL, [dam]); blit(); drawOV(); } });
  cue(cut(12), 'whoosh', { gain: 0.35 });

  // ══ S13 · "Most of these machines never even look at the picture on your coin." ══
  const tNe = Wd('never', 13), tPi = Wd('picture', 13);
  add({ id: 'S13', at: cut(13), note: 'Damon holds a beautiful king coin right up to the machine; it shuts its eyes and whistles; "NEVER LOOKS"', draw(lt, d, t, blit) { gt = t; reset(); const nv = t > tNe - 0.08; MC.face(nv ? 'closed' : 'open', -0.6 * Math.sin(t * 4), 0.2); if (nv) MC.rotation.z = 0.012 * Math.sin(t * 7); const pt = eob(clamp((t - tPi + 0.1) / 0.25)); stand(dam, DM, { mood: nv ? 'shock' : 'happy', look: nv ? [0.6, -0.7] : [0.5, -0.4], talk: 0, blink: blink(t, 2), armR: [66, 88 + 4 * Math.sin(t * 9)], armL: [14 + 30 * pt * 0, 18], v: 'n' + (nv ? 1 : 0) }); dam.qaCropY = 0.3;
    M('S13', H.scene, V3(0.06, 1.66, 3.75), V3(0.10, 1.66, 3.5), V3(0.06, 1.67, 0), V3(0.10, 1.67, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { put(C1, hand(dam), 0.17 + 0.03 * pt, 0.02, 0.14, 0.05); C1.rotation.y = 0.35 * Math.sin(t * 4); ov(TAG.nol, 0, 0.80, since(t, tNe)); } }, [dam]); blit(); drawOV(); } });
  cue(cut(13) + 0.1, 'sparkle', { gain: 0.4 }); cue(tNe, 'stamp', { gain: 0.5 }); cue(tPi, 'ding', { gain: 0.4 });

  // ══ S14 · "You could be holding a king, a queen, or a kangaroo." ══
  const tK = Wd('king', 14), tQ = Wd('queen', 14), tG = Wd('kangaroo', 14);
  add({ id: 'S14', at: cut(14), mb: 6, note: 'one giant gold coin on a stage flips on each word: king, queen, kangaroo', draw(lt, d, t, blit) { gt = t; reset(); ST3.rays.rotation.z = t * 0.25; let a = 0, art = 'king'; [[tQ, 'queen'], [tG, 'roo']].forEach(([q, n]) => { const u = clamp((t - q + 0.22) / 0.32); a += eio(u) * Math.PI * 2; if (u > 0.5) art = n; }); a += (1 - eo(clamp(lt / 0.55))) * -Math.PI * 2; ST3.c.art(art); ST3.c.rotation.y = a + 0.12 * Math.sin(t * 3); const hop = [tQ, tG].reduce((s, q) => s + 0.18 * Math.sin(Math.PI * clamp((t - q + 0.24) / 0.36)), 0); ST3.c.position.y = 0.20 + hop; const kg = t >= tG - 0.02, cur = kg ? [TAG.roo, tG] : t >= tQ - 0.02 && t < tG - 0.3 ? [TAG.queen, tQ] : t >= tK - 0.02 && t < tQ - 0.24 ? [TAG.king, tK] : null;
    M('S14', ST3.scene, V3(0, 0.62, 3.7), V3(0, 0.60, 3.35), V3(0, 0.55, 0), null, mv(lt, d), { ...LK, ao: 0.6, fov: 46, pre: () => { if (cur) ov(cur[0], 0, 0.56, since(t, cur[1] - 0.02)); } }, []); blit(); drawOV(); } });
  cue(cut(14), 'whoosh', { gain: 0.3 }); [tK, tQ, tG].forEach((q, i) => { if (i) cue(q - 0.2, 'whoosh', { gain: 0.35 }); cue(q, ['ding', 'sparkle', 'boing'][i], { gain: 0.55 }); });

  // ══ S15 · "It only cares about the size and the metal." ══
  const tSi = Wd('size', 15), tMe = Wd('metal', 15);
  add({ id: 'S15', at: cut(15), note: 'push in on the machine\'s stern face: "SIZE" and "METAL" stamp on', draw(lt, d, t, blit) { gt = t; reset(); MC.face(t > tMe + 0.25 ? 'happy' : 'open', 0, 0, blink(t, 0.4) ? 0.15 : 1); MC.position.y = 0.02 * Math.exp(-Math.max(0, t - tSi) * 6) * Math.sin((t - tSi) * 30) * (t > tSi ? 1 : 0); const sk = SK(t, [tSi, tMe], 0.02);
    M('S15', H.scene, V3(0.12, 2.42, 1.95).add(sk), V3(0.12, 2.42, 1.62).add(sk), V3(0.12, 2.52, -0.6), V3(0.12, 2.54, -0.6), mv(lt, d), { ...HL, fov: 46, pre: () => { ov(TAG.size, 0, 0.76, since(t, tSi), 0.8); ov(TAG.metal, 0, 0.49, since(t, tMe), 0.8); } }, []); blit(); drawOV(); } });
  cue(tSi, 'stamp', { gain: 0.6 }); cue(tMe, 'stamp', { gain: 0.6 });

  // ══ S16 · "So Rex tried a chocolate coin." ══
  const tCh = Wd('chocolate', 16);
  add({ id: 'S16', at: cut(16), note: 'Rex, very sure of himself, reveals a half-unwrapped chocolate coin; the machine is horrified', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp((t - tCh + 0.15) / 0.28)); MC.face(k > 0.5 ? 'wide' : 'sus', -0.5, 0.5); stand(rex, RX, { mood: k > 0.5 ? 'proud' : 'sly', look: [k > 0.5 ? 0 : 0.5, 0.1], armL: [12, 20], armR: [12 + 46 * k, 20 + 72 * k], v: 'c' }); rex.qaCropY = 0.35;
    M('S16', H.scene, V3(0.02, 1.5, 3.2), V3(0.06, 1.5, 2.9), AT0, V3(0.06, 1.5, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { put(CH, hand(rex), 0.17, 0, 0.13, 0.05); CH.rotation.y = 0.25 * Math.sin(t * 5); CH.visible = k > 0.05; } }, [rex]); blit(); drawOV(); } });
  cue(tCh - 0.12, 'whoosh', { gain: 0.35 }); cue(tCh + 0.05, 'sparkle', { gain: 0.5 });

  // ══ S17 · "It melted in the slot." ══
  const tMt = Wd('melted', 17);
  add({ id: 'S17', at: cut(17), note: 'close on the slot: the chocolate coin sags and oozes down the buttons', draw(lt, d, t, blit) { gt = t; reset(); MC.face('wide', 0.8, 0.9); H.O.set(clamp((t - tMt + 0.05) / 1.5));
    M('S17', H.scene, V3(0.52, 1.92, 1.0), V3(0.56, 1.86, 0.72), V3(0.55, 1.80, -0.6), V3(0.58, 1.76, -0.6), mv(lt, d), { ...HL, fov: 46 }, []); blit(); drawOV(); } });
  cue(tMt, 'sizzle', { dur: 1.2, gain: 0.45 }); cue(tMt + 0.5, 'plop', { gain: 0.5 }); cue(tMt + 1.0, 'plop', { gain: 0.45 });

  // ══ S18 · "Now the machine's jammed," ══ S18b · "his snack is stuck," ══
  const tJa = Wd('jammed', 18), tHi = Wd('his', 18) - 0.05;
  add({ id: 'S18', at: cut(18), mb: 1, note: 'the machine shakes, smokes, its eyes go X X; "JAMMED!!"', draw(lt, d, t, blit) { gt = t; reset(); H.O.set(1); const j = t > tJa - 0.05; MC.face(j ? 'x' : 'wide', 0, 0); MC.rotation.z = 0.025 * Math.sin(t * 46); H.smoke(t, clamp(lt / 0.4)); window.SHAKING = true; stand(rex, V3(-0.30, 0, 0.12), { mood: 'shock', look: [0.8, -0.6], armL: [30, 96], armR: [30, 96], sweat: 1, v: 'j' }); rex.qaCropY = 0.3; const sk = SK(t, [tJa], 0.04);
    M('S18', H.scene, V3(0.06, 1.62, 3.55).add(sk), V3(0.06, 1.60, 3.4).add(sk), V3(0.06, 1.62, 0), null, mv(lt, d), { ...HL, fov: 46, pre: () => ov(TAG.jam, 0, 0.80, since(t, tJa)) }, [rex]); blit(); drawOV(); } });
  cue(cut(18), 'chug', { gain: 0.55 }); cue(tJa, 'slam', { gain: 0.6 }); cue(tJa + 0.05, 'alarm', { gain: 0.3 });
  add({ id: 'S18b', at: tHi, note: 'the green bag hangs by one corner behind the glass; Rex stares up at it, heartbroken', draw(lt, d, t, blit) { gt = t; reset(); MC.face('x'); bagStuck(t, eob(clamp((lt - 0.15) / 0.3))); stand(rex, V3(0.08, -0.50, 0.02), { mood: 'sad', look: [-0.1, -0.9], armL: [48, 92], armR: [48, 92], v: 'u' }); rex.qaCropY = 0.75; rex.qaAir = rex.qaRide = true; rex.qaBuryY = 0.35;
    M('S18b', H.scene, V3(0.04, 1.30, 2.45), V3(0.03, 1.28, 2.25), V3(0.04, 1.27, 0), V3(0.03, 1.27, 0), mv(lt, d), { ...HL, fov: 46 }, [rex]); blit(); drawOV(); } });
  cue(tHi + 0.2, 'boing', { gain: 0.4 });

  // ══ S19 · "and there's a very angry line behind him." ══
  const tAn = Wd('angry', 19), LN = [[q1, 0.20, -0.45], [q2, 0.68, -1.3], [q3, 1.04, -2.3]];
  add({ id: 'S19', at: cut(19), note: 'Rex sweats at the front; behind him a whole furious line taps its feet', draw(lt, d, t, blit) { gt = t; reset(); const a = t > tAn - 0.1; stand(rQ, V3(-0.36, 0, 0.25), { mood: 'worried', look: [0.9 * eio(clamp((lt - 0.3) / 0.25)), 0.1], sweat: 1, armL: [10, 14], armR: [10, 14], v: 'q' }); LN.forEach(([p, x, z], i) => { stand(p, V3(x, 0.025 * Math.abs(Math.sin(t * 9 + i)), z), { mood: 'angry', look: [-0.7, 0], talk: a ? Math.round(Math.abs(Math.sin(t * 11 + i))) : 0, armL: a ? [14, 122 + 12 * Math.sin(t * 13 + i)] : [28, -70], armR: a ? [14, 122 - 12 * Math.sin(t * 13 + i)] : [28, -70], v: 'a' }); p.qaCropY = 0.4; p.qaCrowd = true; p.qaAir = p.qaRide = true; }); rQ.qaCropY = 0.4; rQ.qaCrowd = true;
    M('S19', QU.scene, V3(0.0, 1.55, 3.9), V3(0.0, 1.62, 3.45), V3(0, 1.46, 0), V3(0, 1.50, 0), mv(lt, d), { ...HL, fov: 46, capOK: ['Mum', 'Dad', 'Nan', 'Mia'] }, [rQ, ...LN.map((q) => q[0])]); blit(); drawOV(); } });
  cue(cut(19), 'whoosh', { gain: 0.3 }); [0, 0.25, 0.5, 0.75].forEach((q) => cue(cut(19) + 0.2 + q, 'thud', { gain: 0.22 }));

  // ══ S20 · "Send this to whoever" ══ S20b · "still shakes the machine." ══
  const tSt = Wd('still', 20) - 0.05, FR20 = CL(DP, 0.58, 1.42, 0.46, -0.08, 40, [70, 890, 1010, 1800], 0.35);
  add({ id: 'S20', at: cut(20), note: 'Damon holds up his phone', draw(lt, d, t, blit) { gt = t; reset(); MC.face('open', -0.4, 0.3); const s = lt > 0.75 ? 1 : 0; stand(dam, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 20), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dam.qaCropY = 0.62; MF('S20', H.scene, FR20, mv(lt, d), { ...HL, pre: () => ov(TAG.send, 0, 0.56, since(t, cut(20) + 0.12)) }, [dam]); blit(); drawOV(); } });
  cue(cut(20) + 0.1, 'stamp', { gain: 0.5 }); cue(cut(20) + 0.75, 'pop', { gain: 0.6 });
  const tSk = Wd('shakes', 20);
  add({ id: 'S20b', at: tSt, mb: 1, note: 'Rex hugs the machine and shakes it like mad; the machine is dizzy; one can drops', draw(lt, d, t, blit) { gt = t; reset(); const k = clamp((t - tSk + 0.25) / 0.2) * (1 - clamp((t - Wd('machine', 20) - 0.65) / 0.35)), w = Math.sin(t * 21) * k; MC.face(k > 0.2 ? 'wide' : 'x', w, 0); MC.rotation.z = 0.055 * w; MC.position.x += 0.03 * w; bagStuck(t, 1); MC.bag.rotation.z += 0.3 * w; const X = -0.40 + 0.05 * w; stand(rex, V3(X, 0, 0.0), { mood: k > 0.2 ? 'angry' : 'tired', look: [0.6, 0], lean: 5 * w, armL: [-44, -40], armR: [62, 40], sweat: k > 0.2 ? 1 : 0, v: 'z' }); rex.qaRide = true; rex.qaCropY = 0.3; window.SHAKING = true;
    M('S20b', H.scene, V3(0.02, 1.55, 3.6), V3(0.02, 1.55, 3.35), V3(0.02, 1.54, 0), null, mv(lt, d), { ...HL, fov: 46 }, [rex]); blit(); drawOV(); } });
  [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].forEach((q) => cue(tSk - 0.15 + q, 'thud', { gain: 0.35 }));

  // ══ S21 · "And Rex? He just pulled another button off his shirt and said..." ══ ends on frame 1
  const tPl = Wd('pulled', 21), tSa = Wd('said', 21);
  add({ id: 'S21', at: cut(21) - 0.05, mb: 1, note: 'Rex, back at the machine, glances left and right, rips a button off his shirt and lifts it: the exact first frame', draw(lt, d, t, blit) { gt = t; reset(); const pk = clamp((t - tPl) / 0.18), up = eio(clamp((t - tPl - 0.35) / 1.0)), end = up > 0.98; MC.face('sus', end ? 0 : -0.7, end ? 0.4 : 0.6); const g = eio(clamp((t - tPl + 0.55) / 0.35)); const aR = up > 0 ? [-18 + 76 * up, -62 + 154 * up] : [8 - 26 * g, 6 - 68 * g]; stand(rex, RX, end ? { ...HOLD, talk: 0 } : { mood: t < tPl - 0.5 ? 'worried' : 'sly', look: t < tPl - 0.5 ? [Math.sin(lt * 6) > 0 ? 0.9 : -0.9, 0] : t < tPl + 0.5 ? [0.1, 0.9] : [0.5, 0.25], armL: [12, 20], armR: aR, v: 'e' }); rex.qaCropY = 0.35;
    M('S21', H.scene, V3(-0.04, 1.52, 2.85), CAM0, V3(-0.04, 1.52, 0), AT0, mv(lt, d), { ...HL, fov: 46, pre: () => { const ch = K.toonPt(rex, 256, 500), h = hand(rex); if (pk <= 0) { put(B1, ch, 0.085, 0, 0, 0.03); TH.visible = false; } else { const r = 0.085 + 0.08 * up; put(B1, mix(ch, h, eo(pk)), r, 0, 0.135 * up, 0.05); B1.rotation.z = 0.12 + 1.2 * (1 - pk) * Math.sin(pk * 9); } } }, [rex]); blit(); drawOV(); } });
  cue(cut(21), 'whoosh', { gain: 0.25 }); cue(tPl + 0.02, 'pop', { gain: 0.8 }); cue(tPl + 0.4, 'slide', { gain: 0.35 });
"""
gen.build('vending','vend',looks,sets,people,reset,body,"// HOW DOES A VENDING MACHINE KNOW YOUR COIN IS FAKE? Loop: last frame = first frame (Rex holding up a button). Like-test: explicit like ask at 27 s.\n")
