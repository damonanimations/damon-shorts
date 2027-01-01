  const RIM = 0.85, RIMAT = V3(-2, 4, 0.5);
  const DAY = { bloom: 0.1, bloomThreshold: 0.95, exposure: 1.0, sat: 1.12, contrast: 0.5, tint: 0.3, ao: 1, shoulder: 1 };
  const M = (id, sc, from, to, at, at2, k, look = {}, ppl = [], det = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => { p.face(cam); p.setRim(cam, look.rimAt === null ? null : (look.rimAt || RIMAT), look.rimCol || '#FFD9A0', look.rim ?? RIM); }); if (look.pre) look.pre(cam);
    window.LASTCAM = cam; window.PROJ = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
    { const q = cam.quaternion, P = cam.position; window.CAMLOG = { id, shake: !!window.SHAKING, cam: [P.x, P.y, P.z, q.x, q.y, q.z, q.w], feet: ppl.filter((p) => p.group.visible && !p.qaRide && (!p.st || !p.st.legs || p.st.legs === 'stand')).map((p, j) => {
      const w = new THREE.Vector3(); p.group.getWorldPosition(w); const s2 = w.clone().project(cam); return { id: (p.look.body || 'p') + j, w: [w.x, w.y, w.z], s: [(s2.x + 1) * 540, (1 - s2.y) * 960] }; }) }; window.SHAKING = false; }
    E.render(sc, cam, { bloom: 0.25, aperture: 0.0006, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { capOK: look.capOK || [], details: det });
  };
  const FR = (pts, dir, fov, box, push = 0.12) => { const d = dir.clone().normalize(), f = fitCam({ pts, dir: d, fov, box }); return { from: f.pos.clone().addScaledVector(d, -push / 2), to: f.pos.clone().addScaledVector(d, push / 2), at: f.at, fov }; };
  const MF = (id, sc, fr, k, look, ppl, det) => M(id, sc, fr.from, fr.to, fr.at, null, k, { fov: fr.fov, ...look }, ppl, det);
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); if (f >= -1 && f < 10 && amp > 0) window.SHAKING = true; return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const SK = (t, list, amp) => V3(list.reduce((s, t0) => s + shake(t, t0, amp), 0), list.reduce((s, t0) => s + shake(t, t0 + 0.034, amp * 0.7), 0), 0);
  // text tags on the 2D layer after the 3D frame (no ink lines across them)
  const OVL = []; const ov = (sp, nx, ny, k, sc = 1) => { if (k > 0) OVL.push([sp, nx, ny, k, sc]); };
  const drawOV = () => { OVL.forEach(([sp, nx, ny, k, sc]) => { const e = Math.min(1, k / 0.2), pop = 0.55 + 0.45 * e + 0.1 * Math.sin(k * 10) * (1 - e), h = sp.base * 2200 * sc * pop, w = h * sp.aspect, img = sp.material.map.image;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, (nx + 1) / 2 * 1080 - w / 2, (1 - ny) / 2 * 1920 - h / 2, w, h); ctx.restore(); }); OVL.length = 0; };
  const since = (t, t0, dur = 0.4) => (t > t0 ? (t - t0) / dur + 0.001 : 0);
  const reset = () => { OVL.length = 0; RESET
    PPL.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); p.qaGround = 0; p.qaAir = false; p.qaCropY = null; p.qaMoveOK = true; p.qaBuryY = null; p.qaRide = false; p.blob.visible = true; p.mesh.rotation.z = 0; p.mat.emissive.set('#FFFFFF'); p.mat.emissiveIntensity = 0.5; }); };
  const stand = (tn, p, st = {}) => { tn.group.visible = true; tn.at(p.x, p.y, p.z); tn.set({ mood: 'neutral', armL: [10, 4], armR: [10, 4], ...st }); };
  const bb = (x, y0, y1, z, w = 0.3) => box8(V3(x - w, y0, z - 0.1), V3(x + w, y1, z + 0.1));
  const C = (v) => v.clone(), LK = { ...DAY, aperture: 0.0003 }, ex = (lt, r = 9) => 1 - Math.exp(-lt * r), pr = (lt, d) => ex(lt) * 0.9 + 0.1 * clamp(lt / d);
  const phone = (k) => (g, x, y) => { g.save(); g.translate(x, y - 66); g.fillStyle = I; g.beginPath(); g.roundRect(-50, -92, 100, 158, 16); g.fill(); g.fillStyle = '#F2F5F7'; g.beginPath(); g.roundRect(-41, -82, 82, 138, 9); g.fill(); g.fillStyle = '#F6C93C'; g.beginPath(); g.roundRect(-33, -70, 66, 72, 8); g.fill(); g.fillStyle = I; g.beginPath(); g.moveTo(-10, -52); g.lineTo(17, -34); g.lineTo(-10, -16); g.fill(); g.fillStyle = k ? '#3FBF6A' : '#5AA9F0'; g.beginPath(); g.roundRect(-33, 14, 66, 32, 14); g.fill(); g.fillStyle = '#FFF'; g.font = '900 20px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k ? 'SENT' : 'SEND', 0, 31); g.restore(); };
