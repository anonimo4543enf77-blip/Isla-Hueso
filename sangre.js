// Gotas, manchas y cadáveres.
const Sangre = (() => {
  const NG = 150, NM = 150, DUR = 440, col = { flatwoods: 0x3f5a2a, dueno: 0x6a4212 }, de = k => col[k] || 0x560806, cQ = new T.Color();
  const gg = new T.InstancedMesh(new T.IcosahedronGeometry(.032, 0), new T.MeshLambertMaterial({ color: 0xffffff }), NG), gm = (() => {
    const v = [0, 0, 0], n = [0, 1, 0], ix = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r = .72 + hash(i, 4) * .5; v.push(cos(a) * r, 0, sin(a) * r); n.push(0, 1, 0); ix.push(0, (i + 1) % 14 + 1, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix);
    return new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), NM);
  })();
  for (const m of [gg, gm]) { m.frustumCulled = false; escena.add(m); for (let i = 0; i < m.count; i++) { m.setMatrixAt(i, CERO); m.setColorAt(i, cQ.set(0)); } } gm.receiveShadow = true;
  let gotas = Array(NG).fill(null), manchas = Array(NM).fill(null), ig = 0, im = 0, cads = [], tick = 0;
  const _qq = new T.Quaternion(), _nn = new T.Vector3();
  function mancha(x, z, r, k, crece = 0, dur = 150, piso) { if (!op.sangre) return; const m = { x, z, r: crece ? .05 : r, rf: r, crece, t: 0, dur, c: de(k), g: random() * 6, piso: piso ?? suelo(x, z) }; if (m.piso < .05 && !dentro(x, z)) return; manchas[im] = m; dib(im); im = (im + 1) % NM; return m; }
  function dib(i) {
    const m = manchas[i]; if (!m) { gm.setMatrixAt(i, CERO); gm.instanceMatrix.needsUpdate = true; return; } const pl = abs(m.x) < CW + .1 && m.z > -CD - .1 && m.z < CD + 2; _nn.set(pl ? 0 : alt(m.x - .4, m.z) - alt(m.x + .4, m.z), .8, pl ? 0 : alt(m.x, m.z - .4) - alt(m.x, m.z + .4)).normalize();
    const f = m.t / m.dur, r = m.r * (1 - suave(.75, 1, f)); _qq.setFromUnitVectors(_arriba, _nn).multiply(_q.setFromAxisAngle(_arriba, m.g)); gm.setMatrixAt(i, _m.compose(_v.set(m.x, m.piso + .025 + (i % 9) * .0015, m.z), _qq, _s.set(r, 1, r))); gm.setColorAt(i, cQ.set(m.c).multiplyScalar(1 - .65 * suave(0, .5, f))); gm.instanceMatrix.needsUpdate = gm.instanceColor.needsUpdate = true;
  }
  function salpica(x, y, z, dx, dz, k, n = 16) { if (!op.sangre) return; for (let i = 0; i < n; i++) { const f = 1 + random() * 3; gotas[ig] = { x, y, z, vx: dx * f + (random() - .5) * 2.4, vy: .6 + random() * 2.8, vz: dz * f + (random() - .5) * 2.4, k, e: .6 + random() * 1.3, t: 0 }; gg.setColorAt(ig, cQ.set(de(k))); ig = (ig + 1) % NG; } gg.instanceColor.needsUpdate = true; }
  function up(dt) { // gotas y manchas
    let hay = false; for (let i = 0; i < NG; i++) { const g = gotas[i]; if (!g) continue; hay = true; g.t += dt; g.vy -= 12 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; const p = suelo(g.x, g.z); if (g.y < p + .02 || g.t > 3) { if (g.t < 3 && random() < .6) mancha(g.x, g.z, .05 + random() * .1 * g.e, g.k); gotas[i] = null; gg.setMatrixAt(i, CERO); continue; } const v = min(2.4, 1 + hypot(g.vx, g.vy, g.vz) * .16); gg.setMatrixAt(i, _m.compose(_v.set(g.x, g.y, g.z), _q.setFromUnitVectors(_arriba, _nn.set(g.vx, g.vy, g.vz).normalize()), _s.set(g.e, g.e * v, g.e))); } if (hay) gg.instanceMatrix.needsUpdate = true;
    if ((tick -= dt) < 0) { tick = .12; for (let i = 0; i < NM; i++) { const m = manchas[i]; if (!m) continue; m.t += .12 * avance; if (m.crece) { m.r = min(m.rf, m.r + m.crece * .12); if (m.r >= m.rf) m.crece = 0; } if (m.t > m.dur) manchas[i] = null; if (m.crece || !((i + (m.t * 8 | 0)) % 12) || !manchas[i]) dib(i); } }
  }
  // ---- cadáveres ----
  function muerto(c) { // recibe la criatura viva y la deja como cuerpo
    const r = c.b.root; preparaMuerto(c.b); r.rotation.x = r.rotation.z = 0; const piso = c.dentro ? PISO : suelo(c.x, c.z), d = { k: c.k, x: +c.x.toFixed(2), z: +c.z.toFixed(2), ry: r.rotation.y, lado: c.b.lado, t: 0, boton: 1 }; E.cad.push(d); const q = nuevo(c.b, d, piso, r.position.y, true); while (cads.length > 7) quita(cads[0]); return q;
  }
  function nuevo(b, d, piso, y, fresco) { const q = { b, d, piso, y, vy: 0, s: 0, m: null, moscas: new T.Group(), pud: 0 }; for (let i = 0; i < 6; i++) { const o = new T.Mesh(new T.IcosahedronGeometry(.012, 0), new T.MeshBasicMaterial({ color: 0x050505 })); q.moscas.add(o); } escena.add(q.moscas); q.moscas.visible = false; cads.push(q); if (fresco) q.fresco = 1; return q; }
  function carga(d) { const b = cuerpo(d.k); b.lado = d.lado; b.root.rotation.y = d.ry; const piso = dentro(d.x, d.z) ? PISO : suelo(d.x, d.z); b.root.position.set(d.x, piso, d.z); escena.add(b.root); anima(b, .016, 0, false, false); preparaMuerto(b); const q = nuevo(b, d, piso, piso); for (let i = 0; i < 50; i++) poseMuerto(b, i * .04, piso); q.s = 2; charco(q); q.b.ojos.forEach(apaga); pudre(b, d.t / DUR); }
  const apaga = o => { if (o.isSprite) o.visible = false; else o.material.color.setHex(0x0c0a08); };
  function charco(q) { q.m = 1; const a = q.d.ry, s = q.b.lado * BICHOS[q.d.k].alto * -.02; mancha(q.d.x + cos(a) * s, q.d.z - sin(a) * s, .35 + BICHOS[q.d.k].alto * .3, q.d.k, .09, DUR * .7, q.piso); }
  function quita(q) { tira(q.b.root); escena.remove(q.moscas); cads.splice(cads.indexOf(q), 1); E.cad.splice(E.cad.indexOf(q.d), 1); }
  function upC(dt) {
    for (const q of [...cads]) { const b = q.b; if (q.s < 1.6) { q.s += dt; if (q.y > q.piso) { q.vy -= 14 * dt; q.y = max(q.piso, q.y + q.vy * dt); if (q.y === q.piso && q.vy < -5) S.golpe(rel(q.d.x, q.d.z)); } b.root.position.y = q.y; poseMuerto(b, q.s, q.y > q.piso + .1 ? -99 : q.piso); if (q.s > .4 && !q.ap) { q.ap = 1; b.ojos.forEach(apaga); } if (q.s > .85 && !q.m) { charco(q); if (q.fresco) aplasta(q); S.soplo(180, .3, .7, rel(q.d.x, q.d.z), 'lowpass', 60); } continue; }
      q.d.t += dt * avance; const f = q.d.t / DUR; if (f >= 1) { quita(q); continue; } if ((q.pud -= dt) < 0) { q.pud = .6; pudre(b, f); } const v = f > .07 && f < .85 && hypot(q.d.x - J.x, q.d.z - J.z) < 14; q.moscas.visible = v; if (v) q.moscas.children.forEach((o, i) => { const l = uT.value * (2 + i * .37) + i * 2; o.position.set(q.d.x + sin(l) * .5 + sin(l * 2.7) * .2, q.piso + .45 + sin(l * 1.7 + i) * .25, q.d.z + cos(l * 1.2) * .5); }); }
  }
  function limpia() { while (cads.length) { const q = cads.pop(); tira(q.b.root); escena.remove(q.moscas); } gotas.fill(null); manchas.fill(null); for (let i = 0; i < NG; i++) gg.setMatrixAt(i, CERO); for (let i = 0; i < NM; i++) gm.setMatrixAt(i, CERO); gg.instanceMatrix.needsUpdate = gm.instanceMatrix.needsUpdate = true; }
  return { salpica, mancha, up: dt => { up(dt); upC(dt); }, muerto, carga, limpia, get cads() { return cads; } };
})();
