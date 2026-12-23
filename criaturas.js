// Críptidos: ficha de cada uno y su cuerpo articulado. El frente es +z.
const BICHOS = {
  chupacabras: { n: 'Chupacabras', num: 2, vidas: 20, vel: 5, dano: 9, golpe: 12, r: .45, alto: 1.2, voz: [210, 47],
    pista: 'Vienen en pareja, corren agachados y buscan la puerta. Cualquier estaca los frena.', ficha: 'Se habló de él por primera vez en Puerto Rico, en 1995. Púas en el lomo y colmillos para vaciar al ganado. En la isla caza en pareja.' },
  polilla: { n: 'Hombre Polilla', num: 1, vidas: 40, vel: 5.2, dano: 16, golpe: 16, r: .6, alto: 2.1, vuela: 1, entra: 'techo', voz: [320, 19],
    pista: 'La luz lo llama. Sin fuego ni linterna solo dará vueltas. Con luz, irá al techo.', ficha: 'Visto en Point Pleasant, Virginia Occidental, desde 1966. Si no hay ninguna luz encendida, no sabe dónde estás.' },
  piegrande: { n: 'Pie Grande', num: 1, vidas: 90, vel: 3, dano: 28, golpe: 38, r: .8, alto: 2.6, voz: [70, 23], tira: 1,
    pista: 'Lento, enorme. Golpea como un tronco y lanza piedras. Pon cepos y estacas en su camino.', ficha: 'El gigante peludo de los bosques de Norteamérica. Lanza piedras si estás a la vista y destroza la madera con dos golpes.' },
  dover: { n: 'Demonio de Dover', num: 3, vidas: 10, vel: 6.8, dano: 13, golpe: 10, r: .35, alto: 1.2, voz: [520, 61], timido: 1,
    pista: 'Son tres. No se mueven mientras los miras. No les des la espalda.', ficha: 'Cabeza enorme, ojos naranjas, sin boca. Visto dos noches en Dover, Massachusetts, en 1977. Aquí se queda quieto cuando lo miras.' },
  jersey: { n: 'Diablo de Jersey', num: 1, vidas: 60, vel: 6, dano: 20, golpe: 24, r: .6, alto: 2.2, vuela: 1, entra: 'techo', voz: [380, 37], odiaLuz: 1,
    pista: 'Vuela sobre tus estacas y baja por el techo. Apúntale con la linterna: no lo soporta. Una red colgada lo derriba.', ficha: 'Cabeza de caballo, alas y pezuñas. La leyenda de los Pine Barrens, en Nueva Jersey, tiene casi tres siglos. Huye del haz de la linterna.' },
  invunche: { n: 'Invunche', num: 1, vidas: 90, vel: 3.6, dano: 22, golpe: 26, r: .6, alto: 1.5, entra: 'vent', voz: [120, 29], sinLazo: 1, debil: 'fuego',
    pista: 'Camina torcido sobre tres extremidades y ninguna trampa lo sujeta. Entra por las ventanas. Quémalo.', ficha: 'El guardián de la cueva de los brujos en la mitología de Chiloé, con una pierna pegada a la nuca. El fuego le hace el triple de daño.' },
  flatwoods: { n: 'Monstruo de Flatwoods', num: 1, vidas: 70, vel: 1.9, dano: 14, golpe: 20, r: .7, alto: 3, flota: 1, gas: 1, voz: [900, 7], debil: 'lanza',
    pista: 'Flota, no pisa nada. Su niebla atraviesa las paredes: no te quedes quieto dentro. La lanza lo parte.', ficha: 'Descrito en Flatwoods, Virginia Occidental, en 1952: tres metros, rostro rojo y un olor que enfermaba. Mantén distancia y usa la lanza.' },
  peuchen: { n: 'Peuchén', num: 1, vidas: 60, vel: 5, dano: 18, golpe: 22, r: .5, alto: 1.6, vuela: 1, entra: 'vent', voz: [260, 11], mirada: 1,
    pista: 'La serpiente que vuela. Si la miras, te paraliza y te vacía la cabeza. Escúchala y golpea de reojo. Las redes la derriban.', ficha: 'Serpiente voladora de la mitología mapuche; su mirada paraliza. No la mantengas en el centro de tu vista.' },
  wendigo: { n: 'Wendigo', num: 1, vidas: 120, vel: 5.6, dano: 27, golpe: 34, r: .6, alto: 2.8, voz: [150, 41], temeFuego: 1, imita: 1,
    pista: 'Te llamará con voz humana. No salgas. Rodea la cabaña de antorchas: no cruza el fuego sin pagar por ello.', ficha: 'El espíritu del hambre de los pueblos algonquinos. Imita voces para sacarte. Evita las antorchas encendidas.' },
  dueno: { n: 'El Dueño', num: 1, vidas: 200, vel: 2.7, dano: 34, golpe: 48, r: 1.1, alto: 4.6, voz: [45, 13], debil: 'fuego', sinLazo: 1,
    pista: 'La última marca del círculo de piedra. Usa todo lo que tengas.', ficha: 'No está en ningún libro. La isla tiene raíces, y esta noche se levantaron.' },
  chonchon: { n: 'Chonchón', num: 3, vidas: 10, vel: 5.4, dano: 9, golpe: 11, r: .4, alto: 1, vuela: 1, entra: 'techo', voz: [640, 9], tue: 1,
    pista: 'Tres cabezas que vuelan con las orejas. Primero se oye «tue, tue». Entran por el techo: cuelga redes o espéralas con el hacha.', ficha: 'Según la tradición mapuche, la cabeza de un brujo que se suelta de noche y vuela con sus orejas. Su canto anuncia desgracia y te baja la cordura.' },
  cuero: { n: 'El Cuero', num: 1, vidas: 50, vel: 3.4, dano: 17, golpe: 14, r: .6, alto: .7, cuela: 6, entra: 'puerta', voz: [85, 17], sinLazo: 1, debil: 'fuego', frena: 1,
    pista: 'Una piel que se arrastra. Pasa por debajo de la puerta aunque esté cerrada. Pon fuego o estacas justo a la entrada.', ficha: 'El Trelquehuecuvu de los lagos del sur de Chile: un cuero de vaca con ojos que envuelve a quien se acerca al agua. Si te toca, te deja lento.' },
  llorona: { n: 'La Llorona', num: 1, vidas: 60, vel: 2.8, dano: 19, golpe: 16, r: .5, alto: 2.3, flota: 1, entra: 'puerta', llora: 1, voz: [480, 5], debil: 'fuego',
    pista: 'Su llanto gasta la cabeza y se oye a través de las paredes. Golpeará la puerta hasta entrar. Junto al fuego no se escucha.', ficha: 'La mujer que llora de noche en las leyendas de toda Latinoamérica. Estar junto al hogar, una antorcha o un farol protege tu cordura de su llanto.' },
  silbon: { n: 'El Silbón', num: 1, vidas: 70, vel: 4.4, dano: 22, golpe: 27, r: .5, alto: 3, voz: [130, 21], silba: 1,
    pista: 'Si el silbido suena fuerte, está lejos. Si casi no se oye, lo tienes al lado.', ficha: 'Alma errante de los llanos de Venezuela y Colombia. Alto como un árbol, con sombrero y un saco de huesos al hombro. Su silbido engaña con la distancia.' },
  mapinguari: { n: 'Mapinguarí', num: 1, vidas: 110, vel: 2.9, dano: 30, golpe: 40, r: .85, alto: 2.7, voz: [62, 27], hedor: 1, debil: 'fuego',
    pista: 'Un ojo en la cara y una boca en la barriga. Su olor marea y te frena: no dejes que se acerque. El fuego le entra fácil.', ficha: 'Gigante de la Amazonía brasileña, peludo, de un solo ojo y con una segunda boca en el vientre. Cerca de él apenas puedes caminar.' },
  rana: { n: 'Hombre Rana de Loveland', num: 3, vidas: 20, vel: 5.6, dano: 11, golpe: 11, r: .4, alto: 1.2, entra: 'vent', voz: [170, 38],
    pista: 'Son tres y avanzan a saltos. Buscan las ventanas. Las estacas bajo cada una los frenan.', ficha: 'Vistos junto al río en Loveland, Ohio, desde 1955. Del tamaño de un niño, de pie en dos patas y con demasiados dientes.' },
  fresno: { n: 'Caminante de Fresno', num: 2, vidas: 30, vel: 3.2, dano: 21, golpe: 20, r: .35, alto: 1.9, mudo: 1, voz: [30, 3],
    pista: 'No hacen ningún ruido. Ni pasos, ni voz. Cuelga latas o no sabrás que llegaron.', ficha: 'Dos piernas blancas y casi nada encima, grabadas por una cámara en Fresno, California. Lo peor es que no se escuchan.' },
  buho: { n: 'Hombre Búho', num: 1, vidas: 50, vel: 6.2, dano: 21, golpe: 22, r: .6, alto: 2.2, vuela: 1, entra: 'techo', voz: [300, 13], espalda: 1,
    pista: 'Da vueltas arriba y ataca cuando le das la espalda. Mantenlo a la vista y espera a que baje.', ficha: 'Visto sobre la torre de la iglesia de Mawnan, en Cornualles, desde 1976. Mientras lo miras no se atreve a bajar.' },
  gusano: { n: 'Gusano de la Muerte', num: 1, vidas: 80, vel: 4.2, dano: 24, golpe: 20, r: .55, alto: 1.4, cava: 1, cuela: 7, voz: [48, 31], sinLazo: 1, debil: 'fuego',
    pista: 'Viene por debajo de la tierra: ni cercos ni trampas lo paran hasta que sale. Fíjate en la tierra que se mueve y golpéalo cuando asome.', ficha: 'El olgoi-khorkhoi del desierto de Gobi, en Mongolia. Bajo tierra no se le puede herir, y sale por el piso de la cabaña.' },
  cabra: { n: 'Hombre Cabra', num: 1, vidas: 80, vel: 4, dano: 25, golpe: 44, r: .6, alto: 2.5, voz: [190, 33], embiste: 1,
    pista: 'Embiste. Cuando baje la cabeza, hazte a un lado. Contra la puerta es peor que Pie Grande: refuérzala.', ficha: 'Mitad hombre, mitad cabra, de los bosques de Maryland. Toma impulso desde lejos y derriba lo que encuentre.' },
};
const ORDEN = ['chupacabras', 'polilla', 'piegrande', 'dover', 'jersey', 'invunche', 'flatwoods', 'peuchen', 'wendigo', 'dueno', 'chonchon', 'cuero', 'llorona', 'silbon', 'mapinguari', 'rana', 'fresno', 'buho', 'gusano', 'cabra'];

// ---------- rostros esculpidos ----------
// t: tamaño, y/z: lugar en la cabeza, col: piel, nuca: volumen detrás, luz: color de la pupila
const CARA = {
  chupacabras: { t: .27, y: .03, z: .1, col: 0x9aa390, nuca: [.55, .8, .62], luz: 0xff8a70 }, polilla: { t: .36, y: .06, z: .04, col: 0x5c5866, nuca: [.68, .72, .55], luz: 0xff2a18, r: 1.6 },
  piegrande: { t: .36, y: .04, z: .08, col: 0x5a4632, nuca: [.72, .9, .66], luz: 0xf0c890 }, dover: { t: .36, y: .1, z: 0, col: 0xb8a698, nuca: [.84, .84, .7], luz: 0xffa850 },
  jersey: { t: .4, y: -.04, z: .12, col: 0x7d5a4e, nuca: [.4, .52, .5], luz: 0xffe08a }, invunche: { t: .3, y: 0, z: .06, col: 0xb09684, nuca: [.62, .78, .62], luz: 0xf4f4e4 },
  flatwoods: { t: .52, y: .02, z: .1, col: 0x223029, nuca: [.92, .88, .3], luz: 0xffc890 }, peuchen: { t: .34, y: .04, z: .12, col: 0x5f7450, nuca: [.66, .6, .62], luz: 0xb8ff80 },
  wendigo: { t: .32, y: .02, z: .1, col: 0xa39d90, nuca: [.5, .64, .58], luz: 0xf0f8ff }, dueno: { t: .56, y: .1, z: .12, col: 0x5a4c3a, nuca: [.68, 1, .55], luz: 0xfff0cc, r: 1 },
  chonchon: { t: .48, y: 0, z: .02, col: 0xa08a78, nuca: [.56, .64, .6], luz: 0xf4f4e4 }, cuero: { t: .72, y: 0, z: 0, col: 0x4e3a2e, nuca: [.5, .5, .04], luz: 0xffc070 },
  llorona: { t: .3, y: 0, z: .08, col: 0x1a1818, nuca: [.6, .8, .55], luz: 0xe8f4ff }, silbon: { t: .3, y: 0, z: .08, col: 0x8c8470, nuca: [.48, .64, .54], luz: 0xffc890 },
  mapinguari: { t: .38, y: .02, z: .08, col: 0x4a3628, nuca: [.78, .86, .62], luz: 0xffa050, r: .7 }, rana: { t: .3, y: 0, z: .08, col: 0x5c6e42, nuca: [.84, .56, .6], luz: 0xd8ff70 },
  fresno: { t: .3, y: 0, z: .02, col: 0xcfcfca, nuca: [.5, .78, .48], luz: 0xffffff }, buho: { t: .36, y: .04, z: .06, col: 0x6a5a48, nuca: [.8, .78, .56], luz: 0xffa030, r: 1.5 },
  gusano: { t: .52, y: 0, z: .4, col: 0x8a4a40, nuca: [.5, .5, .1], luz: 0xffffff }, cabra: { t: .36, y: .02, z: .1, col: 0x5e4e40, nuca: [.46, .54, .52], luz: 0xffd070 },
};
function ensucia(k, t) { // cuencas hundidas, sangre que baja de los ojos y salpica la boca
  const i = t.image, c = document.createElement('canvas'), w = c.width = i.width, h = c.height = i.height, g = c.getContext('2d'), n = k.length * 7 + k.charCodeAt(1), X = x => (x / 2.24 + .5) * w, Y = y => (.5 - y / 2.8) * h; g.drawImage(i, 0, 0);
  g.globalCompositeOperation = 'source-atop'; const os = ROSTROS[k].o, tinta = k === 'flatwoods' || k === 'llorona' ? '6,4,6' : k === 'dueno' ? '28,10,2' : '74,3,2';
  for (const [x, y, , r] of os) { const a = X(x), b = Y(y), R = max(16, r * 2.6 / 2.24 * w), q = g.createRadialGradient(a, b, R * .28, a, b, R); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(.55, 'rgba(8,2,2,.5)'); q.addColorStop(1, 'rgba(8,2,2,0)'); g.fillStyle = q; g.fillRect(a - R, b - R, R * 2, R * 2); }
  const gota = (x, y, l, a, op) => { g.strokeStyle = `rgba(${tinta},${op})`; g.lineCap = 'round'; for (let j = 0; j < 9; j++) { const f = j / 9; g.lineWidth = a * (1 - f * .6); g.beginPath(); g.moveTo(x + sin(f * 5 + x) * 2.2, y + l * f); g.lineTo(x + sin((f + .12) * 5 + x) * 2.2, y + l * (f + .13)); g.stroke(); } g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x + sin(5.6 + x) * 2.2, y + l * 1.02, a * .62, 0, 7); g.fill(); };
  os.slice(0, 6).forEach(([x, y, , r], e) => { for (let j = 0; j < 3; j++) gota(X(x) + (hash(j + e * 5, n) - .5) * r / 2.24 * w * 1.3, Y(y) + r / 2.8 * h * .5, h * (.1 + hash(j, n + e) * .22), 2 + hash(j + 4, n + e) * 3.5, .82); });
  if (k !== 'dueno') { for (let j = 0; j < 9; j++) gota(w * (.36 + hash(j, n + 20) * .28), h * (.62 + hash(j, n + 21) * .08), h * (.07 + hash(j, n + 22) * .2), 1.6 + hash(j, n + 23) * 4, .75); for (let j = 0; j < 46; j++) { g.fillStyle = `rgba(${tinta},${.35 + hash(j, n) * .5})`; g.beginPath(); g.arc(w * (.16 + hash(j, n + 1) * .68), h * (.38 + hash(j, n + 2) * .52), .7 + hash(j, n + 3) ** 3 * 5, 0, 7); g.fill(); } }
  const v = g.createRadialGradient(w / 2, h * .48, w * .2, w / 2, h * .48, w * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h); t.image = c; t.needsUpdate = true;
}
const geoCara = {}, texCara = {}, cargaT = new T.TextureLoader(), porSubir = [];
for (const k in CARA) {
  const R0 = ROSTROS[k], b = Uint8Array.from(atob(R0.p), c => c.charCodeAt(0)), g = new T.PlaneGeometry(2.24, 2.8, 40, 50), p = g.attributes.position, ix = []; for (let i = 0; i < p.count; i++) p.setZ(i, b[i] ? (b[i] - 1) / 254 * 2.6 - 1.3 : -.4);
  // los puntos sin usar van al centro: si no, el cadáver quedaría flotando sobre ellos
  const q = g.index.array; for (let i = 0; i < q.length; i += 3) if (b[q[i]] && b[q[i + 1]] && b[q[i + 2]]) ix.push(q[i], q[i + 1], q[i + 2]); { const us = new Set(ix); for (let i = 0; i < p.count; i++) if (!us.has(i)) p.setXYZ(i, 0, 0, -.2); } g.setIndex(ix); g.computeVertexNormals(); geoCara[k] = g; const t = texCara[k] = cargaT.load(ROSTROS[k].t, t => { ensucia(k, t); porSubir.push(t); }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
}
function ponCara(k, cab, mats, ojos, add, piel) {
  const c = CARA[k]; for (const o of [...cab.children]) { cab.remove(o); const i = ojos.indexOf(o); if (i >= 0) ojos.splice(i, 1); } const g = new T.Group(); g.position.set(0, c.y, c.z); g.scale.setScalar(c.t); cab.add(g);
  const m = new T.MeshLambertMaterial({ map: texCara[k], emissiveMap: texCara[k], emissive: 0x1c1f24, alphaTest: .5, side: T.DoubleSide }); m.userData.em = 0x1c1f24; mats.push(m); const f = new T.Mesh(geoCara[k].clone(), m); f.castShadow = true; g.add(f);
  add(g, new T.IcosahedronGeometry(1, 3).scale(...c.nuca), k === 'gusano' ? new T.MeshBasicMaterial({ color: 0x080303 }) : piel, 0, k === 'dover' ? .28 : k === 'invunche' ? -.25 : k === 'jersey' ? .5 : k === 'gusano' ? 0 : .12, k === 'gusano' ? -.2 : -.22);
  for (const [x, y, z, r] of ROSTROS[k].o) { const p = new T.Mesh(new T.SphereGeometry(r * .13 * (c.r || 1), 8, 6), new T.MeshBasicMaterial({ color: c.luz, fog: false })); p.position.set(x, y, z + r * .98); g.add(p); ojos.push(p); const s = new T.Sprite(new T.SpriteMaterial({ map: texHumo, color: c.luz, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .28 })); s.scale.setScalar(r * 1.5); s.position.set(x, y, z + r * 1.05); g.add(s); ojos.push(s); }
  const palo = (a, b2, r1, r2) => { const d = b2.map((v, i) => v - a[i]), l = hypot(...d), o = add(g, new T.CylinderGeometry(r2, r1, l, 6).translate(0, l / 2, 0), piel, ...a); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize()); };
  if (k === 'silbon') { const o = new T.MeshLambertMaterial({ color: 0x17130f, flatShading: true }); mats.push(o); add(g, new T.CylinderGeometry(1.08, 1.12, .07, 14), o, 0, .7, -.12); add(g, new T.CylinderGeometry(.46, .56, .5, 12), o, 0, .96, -.12); }
  for (const s of [-1, 1]) {
    if (k === 'cabra') { palo([s * .2, .78, -.1], [s * .5, 1.12, -.25], .1, .085); palo([s * .5, 1.12, -.25], [s * .68, 1.5, -.5], .085, .055); palo([s * .68, 1.5, -.5], [s * .5, 1.75, -.72], .055, .012); palo([s * .4, .4, -.15], [s * .95, .22, -.2], .1, .02); }
    if (k === 'buho') palo([s * .45, .75, 0], [s * .72, 1.2, -.1], .09, .012);
    if (k === 'wendigo') { palo([s * .26, .82, -.15], [s * .6, 1.45, -.35], .07, .055); palo([s * .6, 1.45, -.35], [s * .55, 2.3, -.3], .055, .015); palo([s * .6, 1.45, -.35], [s * 1.35, 1.95, -.15], .05, .012); palo([s * .43, 1.13, -.24], [s * .3, 1.75, .1], .04, .008); palo([s * .95, 1.68, -.26], [s * 1.0, 2.25, -.05], .035, .006); }
    if (k === 'jersey') { palo([s * .18, .85, -.1], [s * .42, 1.3, -.2], .075, .055); palo([s * .42, 1.3, -.2], [s * .5, 1.85, .05], .055, .006); }
    if (k === 'polilla') { palo([s * .2, .7, .05], [s * .5, 1.1, .1], .025, .02); palo([s * .5, 1.1, .1], [s * .95, 1.35, .2], .02, .006); for (let i = 0; i < 5; i++) palo([s * (.5 + i * .09), 1.1 + i * .05, .1], [s * (.44 + i * .09), 1.32 + i * .04, .12], .01, .004); }
  } return g;
}
function cuerpo(k) {
  const root = new T.Group(), g = new T.Group(); root.add(g); const mats = [], J = {}, ojos = [], huesos = [];
  const m = (c, o) => { const x = mat(c, { map: texPiel, ...o }); mats.push(x); return x; };
  const add = (p, geo, mt, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const bola = (p, r, sx, sy, sz, mt, x, y, z, a = .12) => add(p, arruga(new T.IcosahedronGeometry(r, 2), a).scale(sx, sy, sz), mt, x, y, z);
  const ojo = (p, r, c, x, y, z) => { ojos.push(add(p, new T.IcosahedronGeometry(r, 1), new T.MeshBasicMaterial({ color: c, fog: false }), x, y, z)); const s = new T.Sprite(new T.SpriteMaterial({ map: texHumo, color: c, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .55 })); s.scale.setScalar(r * 8); s.position.set(x, y, z + r); p.add(s); ojos.push(s); };
  const oculto = (p, geo, x = 0, y = 0, z = 0) => { const o = add(p, geo, mHueso, x, y, z); o.visible = false; huesos.push(o); return o; }; // esqueleto que asoma al descomponerse
  const miembro = (p, x, y, z, l1, l2, r, mt, garra) => { // hombro/cadera -> codo/rodilla
    const a = new T.Group(); a.position.set(x, y, z); p.add(a); add(a, new T.CylinderGeometry(r, r * .72, l1, 6).translate(0, -l1 / 2, 0), mt); add(a, new T.IcosahedronGeometry(r * 1.15, 1), mt);
    const c = new T.Group(); c.position.y = -l1; a.add(c); add(c, new T.IcosahedronGeometry(r * .85, 1), mt); add(c, new T.CylinderGeometry(r * .7, r * .45, l2, 6).translate(0, -l2 / 2, 0), mt);
    const e = new T.Group(); e.position.y = -l2; c.add(e); if (garra) for (let i = -1; i < 2; i++) add(e, new T.ConeGeometry(r * .22, garra, 4).translate(0, -garra / 2, 0), mHueso, i * r * .5, 0, r * .3).rotation.set(-.4, 0, i * .25); else add(e, new T.BoxGeometry(r * 1.9, r * .8, r * 3.4), mt, 0, -r * .1, r * .9);
    oculto(a, new T.CylinderGeometry(r * .3, r * .24, l1, 5).translate(0, -l1 / 2, 0)); oculto(c, new T.CylinderGeometry(r * .24, r * .18, l2, 5).translate(0, -l2 / 2, 0));
    return { a, c, e, l1, l2, y, z, r, garra: garra || 0, enLomo: p === lomo };
  };
  const pelo = (p, n, rx, ry, rz, l, mt, y = 0) => { for (let i = 0; i < n; i++) { const a = i * 2.4, v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), o = add(p, new T.ConeGeometry(l * .22, l, 4), mt, cos(a) * q * rx, v * ry + y, sin(a) * q * rz); o.lookAt(o.position.clone().multiplyScalar(2)); o.rotateX(PI / 2 + .9); } };
  const dientes = (p, n, w, y, z, l) => { for (let i = 0; i < n; i++) add(p, new T.ConeGeometry(l * .25, l, 4).rotateX(PI), mHueso, (i / (n - 1) - .5) * w, y, z - abs(i / (n - 1) - .5) * w * .6); };
  const ala = (p, s, w, h, mt) => { const a = new T.Group(); p.add(a); const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(w * .45, h * .55); f.lineTo(w, h * .3); f.lineTo(w * .86, -h * .3); f.lineTo(w * .62, -h * .1); f.lineTo(w * .5, -h * .55); f.lineTo(w * .3, -h * .2); f.lineTo(w * .1, -h * .5); add(a, new T.ShapeGeometry(f), mt); add(a, new T.CylinderGeometry(.03, .06, w * .72, 5).translate(0, w * .36, 0).rotateZ(-.68), mats[0]); a.scale.x = s; return a; };
  const cadera = new T.Group(); g.add(cadera); const lomo = new T.Group(); cadera.add(lomo); const cab = new T.Group();
  J.cad = cadera; J.lomo = lomo; J.cab = cab;

  if (k === 'chupacabras') {
    const a = m(0x6f7a68), b = m(0x3c4038); cadera.position.y = .78; lomo.rotation.x = 1.15; bola(lomo, .27, 1, 1.75, .95, a, 0, .32, 0); bola(cadera, .22, 1, 1, 1.1, a, 0, 0, -.05);
    for (let i = 0; i < 9; i++) add(lomo, new T.ConeGeometry(.045, .42 - abs(i - 4) * .05, 4), b, 0, -.1 + i * .1, -.27).rotation.x = -1.9;
    cab.position.set(0, .82, .02); lomo.add(cab); cab.rotation.x = -1; bola(cab, .2, .85, .85, 1.3, a, 0, 0, .06); add(cab, new T.ConeGeometry(.11, .34, 6).rotateX(PI / 2), a, 0, -.05, .36); dientes(cab, 4, .13, -.14, .38, .13); J.boca = new T.Group(); J.boca.position.set(0, -.1, .14); cab.add(J.boca); add(J.boca, new T.ConeGeometry(.075, .32, 5).rotateX(PI / 2), a, 0, -.05, .15); for (const s of [-1, 1]) { ojo(cab, .05, 0xff3020, s * .12, .07, .22); add(cab, new T.ConeGeometry(.05, .3, 4), a, s * .15, .17, -.1).rotation.set(-.6, 0, -s * .4); }
    J.bI = miembro(lomo, -.2, .6, .05, .4, .42, .065, a, .16); J.bD = miembro(lomo, .2, .6, .05, .4, .42, .065, a, .16); J.pI = miembro(cadera, -.17, 0, -.05, .42, .42, .09, a); J.pD = miembro(cadera, .17, 0, -.05, .42, .42, .09, a); J.cuad = 1;
  } else if (k === 'polilla') {
    const a = m(0x2a2a2e), b = m(0x3a3438, { side: T.DoubleSide }); cadera.position.y = .9; bola(lomo, .42, 1, 1.7, .8, a, 0, .55, 0); pelo(lomo, 60, .42, .7, .34, .22, a, .55); cab.position.set(0, 1.12, .05); lomo.add(cab); bola(cab, .28, 1.1, .7, .9, a, 0, 0, 0);
    for (const s of [-1, 1]) { ojo(cab, .115, 0xff1408, s * .15, .0, .22); add(cab, new T.ConeGeometry(.03, .6, 4), b, s * .12, .4, 0).rotation.z = -s * .5; } J.aI = ala(lomo, -1, 2.3, 2.2, b); J.aD = ala(lomo, 1, 2.3, 2.2, b); J.aI.position.set(-.2, .8, -.2); J.aD.position.set(.2, .8, -.2); J.pI = miembro(cadera, -.17, 0, 0, .42, .42, .07, a, .16); J.pD = miembro(cadera, .17, 0, 0, .42, .42, .07, a, .16);
  } else if (k === 'piegrande') {
    const a = m(0x4a3423), b = m(0x35251a), c = m(0x7a6450); cadera.position.y = 1.1; lomo.rotation.x = .25; bola(lomo, .55, 1.15, 1.35, .85, a, 0, .55, 0); bola(cadera, .45, 1.05, .8, .9, b, 0, .02, 0); pelo(lomo, 90, .64, .75, .5, .3, a, .55); pelo(cadera, 30, .48, .36, .42, .28, b);
    cab.position.set(0, 1.35, .2); lomo.add(cab); bola(cab, .29, .95, 1.2, 1, a, 0, .05, 0); pelo(cab, 34, .28, .36, .28, .2, b, .08); bola(cab, .2, 1, 1, .7, c, 0, -.02, .17); add(cab, new T.BoxGeometry(.42, .08, .14), b, 0, .1, .27); dientes(cab, 5, .16, -.13, .33, .08); for (const s of [-1, 1]) ojo(cab, .032, 0xffb040, s * .09, .035, .31);
    J.bI = miembro(lomo, -.62, .95, .05, .72, .75, .17, a, .14); J.bD = miembro(lomo, .62, .95, .05, .72, .75, .17, a, .14); J.pI = miembro(cadera, -.25, 0, 0, .52, .52, .2, b); J.pD = miembro(cadera, .25, 0, 0, .52, .52, .2, b);
  } else if (k === 'dover') {
    const a = m(0xc99a7a); cadera.position.y = .62; lomo.rotation.x = .55; bola(lomo, .15, 1, 1.8, .9, a, 0, .22, 0); cab.position.set(0, .62, .06); lomo.add(cab); cab.rotation.x = -.5; bola(cab, .27, .95, 1.25, .95, a, 0, .1, 0, .05); for (const s of [-1, 1]) ojo(cab, .075, 0xff8a1c, s * .12, .1, .21);
    J.bI = miembro(lomo, -.15, .4, 0, .4, .42, .035, a, .15); J.bD = miembro(lomo, .15, .4, 0, .4, .42, .035, a, .15); J.pI = miembro(cadera, -.1, 0, 0, .34, .34, .045, a, .12); J.pD = miembro(cadera, .1, 0, 0, .34, .34, .045, a, .12);
  } else if (k === 'jersey') {
    const a = m(0x5b3a30), b = m(0x3c1f1c, { side: T.DoubleSide }); cadera.position.y = 1; lomo.rotation.x = .35; bola(lomo, .28, 1, 1.9, .95, a, 0, .45, 0); add(lomo, new T.CylinderGeometry(.09, .15, .6, 6), a, 0, 1.1, .1).rotation.x = .25; cab.position.set(0, 1.42, .2); lomo.add(cab); bola(cab, .17, .85, .9, 1.1, a, 0, 0, 0); add(cab, new T.CylinderGeometry(.08, .14, .48, 6).rotateX(PI / 2), a, 0, -.06, .3); dientes(cab, 5, .12, -.17, .5, .1);
    for (const s of [-1, 1]) { ojo(cab, .04, 0xffd21c, s * .13, .06, .1); const c = add(cab, new T.ConeGeometry(.045, .5, 5), mHueso, s * .14, .3, -.08); c.rotation.set(-.5, 0, -s * .35); } J.aI = ala(lomo, -1, 2.5, 1.9, b); J.aD = ala(lomo, 1, 2.5, 1.9, b); J.aI.position.set(-.2, .8, -.2); J.aD.position.set(.2, .8, -.2);
    J.bI = miembro(lomo, -.25, .75, .1, .3, .32, .05, a, .14); J.bD = miembro(lomo, .25, .75, .1, .3, .32, .05, a, .14); J.pI = miembro(cadera, -.16, 0, 0, .5, .5, .1, a); J.pD = miembro(cadera, .16, 0, 0, .5, .5, .1, a); let p = cadera; for (let i = 0; i < 7; i++) { const c = new T.Group(); c.position.set(0, i ? 0 : 0, i ? -.2 : -.15); c.rotation.x = .12; p.add(c); add(c, new T.CylinderGeometry(.05 - i * .005, .055 - i * .005, .22, 5).rotateX(PI / 2), a, 0, 0, -.1); p = c; } add(p, new T.ConeGeometry(.1, .25, 4).rotateX(-PI / 2), b, 0, 0, -.3);
  } else if (k === 'invunche') {
    const a = m(0xb08a72), b = m(0x4b3528); cadera.position.y = .85; lomo.rotation.x = 1.05; bola(lomo, .32, 1.05, 1.5, .9, a, 0, .35, 0, .25); for (let i = 0; i < 6; i++) add(lomo, new T.IcosahedronGeometry(.07, 0), a, 0, -.05 + i * .15, -.28); pelo(lomo, 26, .34, .5, .3, .2, b, .35);
    cab.position.set(0, .9, 0); lomo.add(cab); cab.rotation.set(-1.7, 0, .5); bola(cab, .23, .9, 1.15, 1, a, 0, .05, 0, .2); add(cab, new T.BoxGeometry(.24, .2, .12), mOscuro, 0, -.06, .19); dientes(cab, 6, .22, .02, .27, .11); for (const s of [-1, 1]) ojo(cab, .035, 0xe8ffb0, s * .09, .12, .2);
    J.bI = miembro(lomo, -.32, .65, 0, .55, .58, .09, a, .15); J.bD = miembro(lomo, .32, .65, 0, .55, .58, .09, a, .15); J.pI = miembro(cadera, -.05, 0, 0, .42, .45, .13, a); const t = miembro(cadera, .22, .05, -.1, .5, .75, .11, a); t.a.rotation.set(2.7, 0, .2); t.c.rotation.x = -1.35; J.cuad = 1;
  } else if (k === 'flatwoods') {
    const a = m(0x2f4a3c, { side: T.DoubleSide }), b = m(0x1a2622), r = new T.MeshBasicMaterial({ color: 0xb02a18 }); add(g, new T.CylinderGeometry(.42, .95, 1.7, 10, 1, true).translate(0, 1.2, 0), a); for (let i = 0; i < 10; i++) add(g, new T.CylinderGeometry(.03, .05, 1.7, 4), b, cos(i * .628) * .7, 1.2, sin(i * .628) * .7).rotation.set(-sin(i * .628) * .3, 0, cos(i * .628) * .3); bola(g, .46, 1, .7, .9, a, 0, 2.1, 0);
    const f = new T.Shape(); f.moveTo(0, 1.05); f.quadraticCurveTo(.85, .35, .5, -.35); f.lineTo(-.5, -.35); f.quadraticCurveTo(-.85, .35, 0, 1.05); add(g, new T.ExtrudeGeometry(f, { depth: .1, bevelEnabled: false }), b, 0, 2.6, -.18); cab.position.set(0, 2.62, .05); g.add(cab); ojos.push(add(cab, new T.IcosahedronGeometry(.33, 2), r)); for (const s of [-1, 1]) ojo(cab, .09, 0xffc070, s * .14, .05, .27);
    J.bI = miembro(g, -.45, 2, .1, .5, .55, .05, b, .28); J.bD = miembro(g, .45, 2, .1, .5, .55, .05, b, .28); J.flota = 1;
  } else if (k === 'peuchen') {
    const a = m(0x4d6b3c), b = m(0x7d2f22, { side: T.DoubleSide }); J.seg = []; for (let i = 0; i < 16; i++) { const s = new T.Group(); g.add(s); const r = i < 3 ? .2 + i * .03 : .28 - (i - 3) * .019; bola(s, r, 1, .95, 1.35, a, 0, 0, 0, .1); add(s, new T.ConeGeometry(.05, .26, 4), b, 0, r + .06, 0).rotation.x = -.5; J.seg.push(s); }
    const s0 = J.seg[0]; s0.add(cab); bola(cab, .24, 1, .75, 1.4, a, 0, .02, .15); add(cab, new T.BoxGeometry(.28, .05, .4), b, 0, -.14, .3).rotation.x = .35; dientes(cab, 4, .2, -.13, .5, .2); for (const s of [-1, 1]) { ojo(cab, .06, 0x9dff50, s * .17, .1, .28); add(cab, new T.ConeGeometry(.05, .4, 4), b, s * .16, .22, -.1).rotation.set(-.9, 0, -s * .3); } J.aI = ala(J.seg[3], -1, 1.7, 1.2, b); J.aD = ala(J.seg[3], 1, 1.7, 1.2, b);
  } else if (k === 'wendigo') {
    const a = m(0x8c8577), b = m(0x3a3128); cadera.position.y = 1.35; lomo.rotation.x = .5; bola(lomo, .25, 1.05, 1.2, .75, a, 0, .7, 0); add(lomo, new T.CylinderGeometry(.14, .1, .6, 6), a, 0, .25, 0); for (let i = 0; i < 6; i++) { const c = add(lomo, new T.TorusGeometry(.24 - i * .012, .022, 4, 10, PI * 1.2), mHueso, 0, .95 - i * .1, .02); c.rotation.set(PI / 2 + .25, 0, -.3); } pelo(lomo, 40, .3, .35, .24, .34, b, .95);
    add(lomo, new T.CylinderGeometry(.07, .1, .4, 6), a, 0, 1.15, .1).rotation.x = .4; cab.position.set(0, 1.35, .22); lomo.add(cab); cab.rotation.x = -.4; bola(cab, .16, .9, 1, 1, mHueso, 0, .03, 0, .08); add(cab, new T.CylinderGeometry(.055, .12, .45, 6).rotateX(PI / 2), mHueso, 0, -.03, .28); J.boca = new T.Group(); J.boca.position.set(0, -.1, .06); cab.add(J.boca); add(J.boca, new T.BoxGeometry(.1, .03, .36), mHueso, 0, -.05, .17); dientes(cab, 5, .1, -.12, .46, .08); for (const s of [-1, 1]) { ojo(cab, .035, 0xe9f4ff, s * .095, .05, .13); const c = new T.Group(); c.position.set(s * .1, .15, -.05); c.rotation.set(-.35, 0, -s * .55); cab.add(c); add(c, new T.CylinderGeometry(.02, .035, .85, 5).translate(0, .42, 0), b); for (const [y, z, l] of [[.3, .9, .35], [.55, -.7, .4], [.75, .9, .3]]) add(c, new T.ConeGeometry(.022, l, 4).translate(0, l / 2, 0), b, 0, y, 0).rotation.set(.5, 0, z); }
    J.bI = miembro(lomo, -.28, .92, .02, .78, .85, .055, a, .3); J.bD = miembro(lomo, .28, .92, .02, .78, .85, .055, a, .3); J.pI = miembro(cadera, -.14, 0, 0, .68, .68, .075, a); J.pD = miembro(cadera, .14, 0, 0, .68, .68, .075, a);
  } else if (k === 'chonchon') {
    const a = m(0xa08a78), b = m(0x8a6a5c, { side: T.DoubleSide }); J.cabeza = 1; g.add(cab); const oreja = s => { const o = new T.Group(); o.position.set(s * .24, .08, -.06); g.add(o); const f = new T.Shape(); f.moveTo(0, -.12); f.quadraticCurveTo(.5, -.32, 1, -.02); f.quadraticCurveTo(1.12, .5, .62, .46); f.quadraticCurveTo(.2, .4, 0, .16); add(o, new T.ShapeGeometry(f, 6), b); add(o, new T.CylinderGeometry(.02, .05, .9, 5).translate(0, .45, 0).rotateZ(-1.15), a, 0, .02, 0); o.scale.x = s; return o; }; J.aI = oreja(-1); J.aD = oreja(1); for (let i = 0; i < 6; i++) add(g, new T.ConeGeometry(.035, .3 + (i % 3) * .1, 4).rotateX(PI), mats[1], (i - 2.5) * .055, -.52, -.04);
  } else if (k === 'cuero') {
    const a = m(0x4e3a2e, { side: T.DoubleSide }); J.manta = 1; const q = new T.PlaneGeometry(2.5, 2.9, 16, 18).rotateX(-PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), an = Math.atan2(z, x), r = hypot(x / 1.25, z / 1.45), l = .86 + .1 * sin(an * 5) + .05 * sin(an * 11); if (r > l) p.setXYZ(i, x * l / r, 0, z * l / r); } J.tela = add(g, q, a); J.base = p.array.slice(); g.add(cab); for (let i = 0; i < 10; i++) add(g, new T.ConeGeometry(.05, .3, 4).rotateX(PI / 2), mHueso, cos(i * .628) * 1.02, .05, sin(i * .628) * 1.18).rotation.y = -i * .628 + PI / 2;
  } else if (k === 'llorona') {
    const a = m(0x9aa0a4, { side: T.DoubleSide }), b = m(0xb8b4ac); const q = new T.CylinderGeometry(.2, .72, 1.75, 12, 5, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.8) p.setY(i, p.getY(i) - hash(i, 2) * .35); q.computeVertexNormals(); add(g, q, a, 0, .85, 0); bola(g, .24, 1, 1.1, .8, a, 0, 1.68, 0); cab.position.set(0, 2.06, .06); g.add(cab); J.bI = miembro(g, -.24, 1.75, .04, .46, .5, .045, b, .2); J.bD = miembro(g, .24, 1.75, .04, .46, .5, .045, b, .2); J.flota = 1; const pelo2 = m(0x0e0c0c); for (let i = 0; i < 9; i++) add(g, new T.CylinderGeometry(.035, .012, 1 + hash(i, 6) * .4, 4).translate(0, -.5, 0), pelo2, (i - 4) * .055, 2.12, -.14 - (4 - abs(i - 4)) * .012).rotation.x = .12;
  } else if (k === 'silbon') {
    const a = m(0x3a342c), b = m(0x8c8470), t = m(0x4a4030); cadera.position.y = 1.5; lomo.rotation.x = .38; bola(lomo, .2, 1.1, 1.9, .75, a, 0, .42, 0); add(lomo, new T.CylinderGeometry(.06, .08, .4, 6), b, 0, .92, .04); cab.position.set(0, 1.16, .1); lomo.add(cab); bola(lomo, .34, .9, 1.25, .85, t, -.1, .5, -.42, .35); for (let i = 0; i < 6; i++) add(lomo, new T.CylinderGeometry(.022, .026, .5, 5), mHueso, -.1 + cos(i * 1.1) * .16, .86, -.42 + sin(i * 1.1) * .14).rotation.set(cos(i) * .5, 0, sin(i * 2) * .5);
    J.bI = miembro(lomo, -.25, .78, 0, .82, .86, .045, a, .26); J.bD = miembro(lomo, .25, .78, 0, .82, .86, .045, a, .26); J.pI = miembro(cadera, -.12, 0, 0, .78, .78, .07, a); J.pD = miembro(cadera, .12, 0, 0, .78, .78, .07, a);
  } else if (k === 'mapinguari') {
    const a = m(0x4a3628), b = m(0x2c2018), c = m(0x6a1c18); cadera.position.y = 1.1; lomo.rotation.x = .16; bola(lomo, .58, 1.2, 1.35, .95, a, 0, .55, 0); bola(cadera, .46, 1.1, .8, .95, b, 0, 0, 0); pelo(lomo, 80, .7, .78, .56, .34, a, .55); cab.position.set(0, 1.4, .16); lomo.add(cab);
    add(lomo, new T.TorusGeometry(.26, .06, 5, 14).scale(1.25, .8, .8), c, 0, .42, .52); add(lomo, new T.CircleGeometry(.27, 14).scale(1.2, .75, 1), mOscuro, 0, .42, .53); for (let i = 0; i < 14; i++) { const q = i / 14 * PI * 2; add(lomo, new T.ConeGeometry(.032, .17, 4).rotateZ(q + PI / 2), mHueso, cos(q) * .27, .42 + sin(q) * .17, .56); }
    J.bI = miembro(lomo, -.66, .95, .05, .78, .8, .17, a, .24); J.bD = miembro(lomo, .66, .95, .05, .78, .8, .17, a, .24); J.pI = miembro(cadera, -.27, 0, 0, .52, .52, .2, b); J.pD = miembro(cadera, .27, 0, 0, .52, .52, .2, b);
  } else if (k === 'rana') {
    const a = m(0x5c6e42), b = m(0x9aa077); cadera.position.y = .5; bola(lomo, .24, 1.2, 1.35, 1, a, 0, .28, 0); bola(lomo, .2, 1.1, 1.3, .8, b, 0, .26, .1); bola(cadera, .2, 1.1, .9, 1, a, 0, 0, 0); cab.position.set(0, .7, .02); lomo.add(cab); for (let i = 0; i < 9; i++) bola(lomo, .035, 1, 1, 1, a, (hash(i, 1) - .5) * .4, .1 + hash(i, 2) * .45, -.22);
    J.bI = miembro(lomo, -.25, .48, .06, .3, .34, .045, a, .1); J.bD = miembro(lomo, .25, .48, .06, .3, .34, .045, a, .1); J.pI = miembro(cadera, -.19, 0, 0, .44, .46, .085, a); J.pD = miembro(cadera, .19, 0, 0, .44, .46, .085, a); J.cuad = 1;
  } else if (k === 'fresno') {
    const a = m(0xcfcfca); cadera.position.y = 1.3; bola(cadera, .19, 1, .9, .9, a, 0, .02, 0, .04); bola(lomo, .14, 1, 1.2, .9, a, 0, .14, 0, .04); cab.position.set(0, .46, .02); lomo.add(cab); J.pI = miembro(cadera, -.1, 0, 0, .68, .7, .105, a); J.pD = miembro(cadera, .1, 0, 0, .68, .7, .105, a);
  } else if (k === 'buho') {
    const a = m(0x6a5a48), b = m(0x4c4034, { side: T.DoubleSide }); cadera.position.y = .85; bola(lomo, .4, 1, 1.7, .85, a, 0, .52, 0); for (let i = 0; i < 70; i++) { const q = i * 2.4, y = 1 - i / 70 * 1.35, w = Math.sqrt(max(.1, 1 - (y - .5) ** 2 * 1.6)); add(lomo, new T.ConeGeometry(.07, .24, 3).rotateX(PI), a, sin(q) * .4 * w, y, cos(q) * .34 * w); } cab.position.set(0, 1.28, .05); lomo.add(cab); J.aI = ala(lomo, -1, 2.4, 1.9, b); J.aD = ala(lomo, 1, 2.4, 1.9, b); J.aI.position.set(-.24, .85, -.12); J.aD.position.set(.24, .85, -.12); J.pI = miembro(cadera, -.17, 0, 0, .4, .42, .07, a, .2); J.pD = miembro(cadera, .17, 0, 0, .4, .42, .07, a, .2);
  } else if (k === 'gusano') {
    const a = m(0x8a4a40), b = m(0x5e2c28); J.gusano = 1; J.seg = []; for (let i = 0; i < 13; i++) { const s = new T.Group(); g.add(s); const r = .36 - max(0, i - 7) * .04; bola(s, r, 1, 1, .72, a, 0, 0, 0, .08); add(s, new T.TorusGeometry(r * .97, .045, 5, 12), b); J.seg.push(s); } J.seg[0].add(cab);
  } else if (k === 'cabra') {
    const a = m(0x5e4e40), b = m(0x2e251f), c = m(0x8a7260); cadera.position.y = 1.15; lomo.rotation.x = .22; bola(lomo, .36, 1.15, 1.35, .75, c, 0, .52, 0); bola(cadera, .32, 1.05, .85, .9, b, 0, 0, 0); pelo(cadera, 34, .34, .3, .3, .24, b); pelo(lomo, 24, .4, .3, .3, .2, b, .82); cab.position.set(0, 1.22, .16); lomo.add(cab);
    J.bI = miembro(lomo, -.44, .86, .04, .56, .6, .1, c, .12); J.bD = miembro(lomo, .44, .86, .04, .56, .6, .1, c, .12); J.pI = miembro(cadera, -.18, 0, 0, .6, .62, .13, b); J.pD = miembro(cadera, .18, 0, 0, .6, .62, .13, b);
  } else {
    const a = m(0x4a4034), b = m(0x2f3d26); cadera.position.y = 2; lomo.rotation.x = .2; bola(lomo, .65, 1.1, 1.6, .85, a, 0, .95, 0, .4); add(cadera, arruga(new T.CylinderGeometry(.35, .55, 1, 7), .3), a, 0, .1, 0); pelo(lomo, 50, .74, 1, .58, .5, a, .95); for (let i = 0; i < 12; i++) bola(lomo, .24, 1, .7, 1, b, cos(i * 2.4) * .7, 1.5 + (i % 3) * .2, sin(i * 2.4) * .5, .5);
    cab.position.set(0, 2.15, .35); lomo.add(cab); bola(cab, .36, .85, 1.3, .9, a, 0, 0, 0, .4); add(cab, new T.BoxGeometry(.3, .42, .1), mOscuro, 0, -.18, .3); dientes(cab, 5, .26, 0, .37, .2); [[-.16, .16], [.16, .16], [-.05, .32], [.09, .4], [-.22, .34]].forEach(([x, y]) => ojo(cab, .045, 0xffe9b0, x, y, .28)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = add(cab, new T.CylinderGeometry(.015, .06, 1.2, 5).translate(0, .6, 0), a, s * .2, .3, -.05); c.rotation.set((i - 1) * .4, 0, -s * (.35 + i * .35)); } [[-.5, 1.2], [.45, .7], [-.2, .6]].forEach(([x, y]) => ojo(lomo, .06, 0xffe9b0, x, y, .52));
    J.bI = miembro(lomo, -.8, 1.55, 0, 1.25, 1.45, .2, a, .5); J.bD = miembro(lomo, .8, 1.55, 0, 1.25, 1.45, .2, a, .5); J.pI = miembro(cadera, -.35, -.2, 0, .9, .95, .26, a); J.pD = miembro(cadera, .35, -.2, 0, .9, .95, .26, a);
  }
  if (k === 'flatwoods') for (const o of [...g.children]) if (o.geometry && o.geometry.type === 'ExtrudeGeometry') g.remove(o);
  { const piel = m(CARA[k].col); mats[0].color.set(CARA[k].col).multiplyScalar(.8); for (const x of mats) { const h = {}; x.color.getHSL(h); x.color.setHSL(h.h, h.s * .55, h.l * .8); } delete J.boca; J.cara = ponCara(k, cab, mats, ojos, add, piel); }
  if (!J.flota && !J.seg && !J.cabeza && !J.manta) { const h = cab.position.y || .6; oculto(lomo, new T.CylinderGeometry(.035, .045, h, 5).translate(0, h / 2, 0)); for (let i = 0; i < 4; i++) oculto(lomo, new T.TorusGeometry(h * .16 + .03, .016, 4, 9, PI * 1.5).rotateX(PI / 2), 0, h * (.38 + i * .13), .02).rotation.y = -.75; oculto(cab, new T.IcosahedronGeometry(k === 'dueno' ? .24 : .13, 1).scale(.9, 1, 1.2), 0, .02, .02); }
  if (J.seg) J.seg.forEach((e, i) => oculto(e, new T.CylinderGeometry(.035, .035, .28, 5).rotateX(PI / 2)));
  const p0 = { li: lomo.rotation.x, cx: cab.rotation.x, cz: cab.rotation.z, cy: cadera.position.y };
  if (!['cuero', 'gusano', 'peuchen', 'chonchon'].includes(k)) g.scale.set(.95, k === 'dueno' ? 1.05 : 1.13, .95); // más altos y flacos de lo que deberían
  return { root, g, mats, J, k, p0, ojos, huesos, P: {}, fase: random(), golpeT: 0, dolor: 0, lado: 1, mira: 0, miraY: 0, giro: 0, agacha: 0 };
}

// ---------- movimiento ----------
// zan: largo del ciclo según las piernas; apoyo: parte del ciclo con el pie en el suelo; alza: altura del paso; f: desfase de cada pata
const MARCHA = {
  chupacabras: { zan: 1.25, apoyo: .36, alza: .2, f: [0, .13, .52, .64], cad: .6, li: 1.42, salto: .1, flex: .24 },
  polilla: { zan: 1.2, apoyo: .55, alza: .16, f: [0, .5], cad: .76 },
  piegrande: { zan: 1.3, apoyo: .6, alza: .22, f: [0, .5], cad: .95, rola: .1, brazo: .65 },
  dover: { zan: 1.3, apoyo: .32, alza: .2, f: [0, .5], cad: .58, brazo: .9 },
  jersey: { zan: 1.2, apoyo: .5, alza: .2, f: [0, .5], cad: .92, brazo: .3 },
  invunche: { zan: 1.2, apoyo: .55, alza: .24, f: [.3, 0, 0, .55], cad: .7, li: 1.12, rola: .2, salto: .05, flex: .1 },
  wendigo: { zan: 1.3, apoyo: .44, alza: .32, f: [0, .5], cad: 1.2, brazo: .75 },
  silbon: { zan: 1.35, apoyo: .56, alza: .3, f: [0, .5], cad: 1.38, brazo: .45, rola: .08 },
  mapinguari: { zan: 1.25, apoyo: .62, alza: .2, f: [0, .5], cad: .95, rola: .12, brazo: .6 },
  rana: { zan: 1.9, apoyo: .34, alza: .22, f: [0, .04, .42, .46], cad: .42, li: .72, salto: .34, flex: .4 },
  fresno: { zan: 1.35, apoyo: .6, alza: .34, f: [0, .5], cad: 1.26, rola: .1 },
  buho: { zan: 1.2, apoyo: .55, alza: .16, f: [0, .5], cad: .74 },
  cabra: { zan: 1.3, apoyo: .5, alza: .26, f: [0, .5], cad: 1.08, brazo: .7 },
  dueno: { zan: 1.25, apoyo: .62, alza: .4, f: [0, .5], cad: 1.72, rola: .09, brazo: .5 },
};
const suaviza = (b, k, v, r, dt) => b.P[k] = b.P[k] === undefined ? v : b.P[k] + (v - b.P[k]) * (1 - Math.exp(-r * dt));
// dobla una pata de dos huesos para que el pie llegue a (tz adelante, ty altura), medidos en el cuerpo
function pata(m, cadY, cadZ, inc, tz, ty, dob, pie) {
  const jy = cadY + m.y * cos(inc) - m.z * sin(inc), jz = cadZ + m.y * sin(inc) + m.z * cos(inc), dy = jy - ty, dz = tz - jz, D = clamp(hypot(dy, dz), abs(m.l1 - m.l2) + .03, m.l1 + m.l2 - .004), f = Math.atan2(dz, dy);
  const al = Math.acos(clamp((m.l1 * m.l1 + D * D - m.l2 * m.l2) / (2 * m.l1 * D), -1, 1)), be = Math.acos(clamp((m.l2 * m.l2 + D * D - m.l1 * m.l1) / (2 * m.l2 * D), -1, 1));
  m.a.rotation.x = -(f + dob * al) - inc; m.c.rotation.x = dob * (al + be); m.e.rotation.x = -(m.a.rotation.x + m.c.rotation.x + inc) + pie;
}
function anima(b, dt, vel, aire, preso) {
  const J = b.J, G = MARCHA[b.k], l = uT.value, p0 = b.p0; b.golpeT = max(0, b.golpeT - dt); b.dolor = max(0, b.dolor - dt * 2.6);
  const u = b.golpeT > 0 ? 1 - b.golpeT / .6 : 0, ant = suave(0, .3, u) - suave(.32, .5, u), gol = suave(.32, .52, u) - suave(.66, 1, u), dol = b.dolor * b.dolor;
  const k = suaviza(b, 'k', preso ? 0 : clamp(vel / 1.2), 9, dt), ag = suaviza(b, 'ag', b.agacha, 7, dt), mira = suaviza(b, 'mira', clamp(b.mira, -1.1, 1.1), 6, dt), miraY = suaviza(b, 'miraY', clamp(b.miraY, -.6, .7), 6, dt), giro = suaviza(b, 'giro', clamp(b.giro, -3, 3), 6, dt), air = suaviza(b, 'air', aire ? 1 : 0, 6, dt), forc = preso ? 1 : 0, temb = forc * sin(l * 31) * .05;
  const resp = sin(l * 1.9 + b.lado) * .5 + .5; J.lomo.scale.set(1 + resp * .025, 1, 1 + resp * .045);

  { const e = CARA[b.k].t, a = suaviza(b, 'boca', ant * .9 + gol * .5 + dol * .5 + forc * .3, 18, dt), tm = b.golpeT > 0 ? (hash(floor(l * 28), 5) - .5) * .05 : 0; J.cara.scale.set(e * (1 - a * .07 + tm), e * (1 + a * .2), e * (1 + a * .05)); J.cara.rotation.z = tm * 2 + (b.tic || 0); J.cara.rotation.y = b.ticY || 0; } // la cara se estira al atacar
  if (J.cabeza) { // chonchón: cuelga de sus orejas
    const w = l * 13 + b.fase * 7, y = air > .5 ? .7 : .95; b.g.position.set(sin(l * 2.1 + b.fase * 9) * .12, y - cos(w) * .07, gol * .7 - ant * .35 - dol * .3); b.g.rotation.set(vel * .05 * (1 - gol) + gol * .5 - ant * .4 - miraY * .4, mira * .5, sin(l * 1.7 + b.fase * 5) * .12 - giro * .08 + dol * .7 * b.lado);
    for (const [a, s] of [[J.aI, -1], [J.aD, 1]]) { a.rotation.order = 'ZYX'; a.rotation.set(-.45 + cos(w) * .3, 0, s * (sin(w) * .75 + .1)); } return;
  }
  if (J.manta) { // cuero: la onda lo arrastra; al atacar levanta el frente
    b.fase += dt * (.5 + vel * .5); const p = J.tela.geometry.attributes.position, B = J.base, w = b.fase * 5, alz = .22 + ant * .55 + gol * .95 + ag * .02 - dol * .1; for (let i = 0; i < p.count; i++) { const x = B[i * 3], z = B[i * 3 + 2], q = clamp((z + .2) / 1.5), c = 1 - abs(x) / 1.6; p.setY(i, .07 + (sin(z * 3.4 + w) * .5 + .5) * (.06 + .15 * k) * c + sin(x * 4 + l * 2) * .025 + q * q * alz * .75); p.setZ(i, z - q * q * alz * .45); } p.needsUpdate = true; J.tela.geometry.computeVertexNormals();
    b.g.position.set(temb, 0, gol * .6 - dol * .25); b.g.rotation.set(0, sin(b.fase * 2.5) * .12 * k, 0); J.cab.position.set(0, .22 + alz * .62, .62 + alz * .55 + gol * .25); J.cab.rotation.set(-1.1 + min(.95, alz * .95) - miraY * .2, mira * .4, dol * .4 * b.lado); return;
  }
  if (J.flota) { // el de Flatwoods se desliza
    b.g.position.set(sin(l * .7) * .12, .35 + sin(l * 1.5) * .14, gol * .5 - dol * .3); b.g.rotation.set(suaviza(b, 'incl', clamp(vel * .07, 0, .2), 4, dt) + gol * .3 - dol * .25, 0, sin(l * 1.1) * .05 - giro * .05 + dol * .3 * b.lado); J.cab.rotation.set(-miraY * .5, mira * .8, 0);
    for (const [m, s] of [[J.bI, -1], [J.bD, 1]]) { m.a.rotation.set(-.7 - ant * .9 - gol * .6 + sin(l * 1.7 + s) * .12, 0, s * (.25 + ant * .5 - gol * .3)); m.c.rotation.x = -.9 + gol * .8 + sin(l * 2.3 + s) * .15; m.e.rotation.x = sin(l * 3 + s * 2) * .25; } return;
  }
  if (J.gusano) { // hundido: 1 bajo tierra, 0 asomado como columna
    b.fase += dt * (.6 + vel * .3); const h = suaviza(b, 'hun', b.hundido ? 1 : 0, 6, dt), w = b.fase * 5; J.seg.forEach((e, i) => { const q = i / 12, al = max(0, 1.35 - i * .27 + ant * .35 - gol * .5), cu = 1 - min(1, i / 5), z = -.1 - i * .26 + cu * cu * (.1 + gol * 1.1) - ant * .3 * cu; e.position.set(sin(w - i * .55) * (.05 + q * .22) + temb + sin(l * 1.4 - i * .3) * .1 * cu, al + .2 - h * (al + .75), z); e.rotation.set(-(1 - min(1, i / 4.5)) * (1.0 - gol * 1.1) * (1 - h) * .9, -cos(w - i * .55) * .3, 0); }); J.cab.rotation.set((1 - h) * (.75 - gol * .5) - miraY * .4, mira * .5, l * .4 % 6.283 * 0 + dol * .5 * b.lado); b.g.position.set(0, 0, 0); b.g.rotation.set(0, 0, 0); return;
  }
  if (J.seg) { // serpiente: la onda recorre el cuerpo y la cola sigue los giros
    b.fase += dt * (.8 + vel * .32); const w = b.fase * 5, al = mix(.62, 1.15, air); J.seg.forEach((e, i) => { const q = i / 15, f = w - i * .52, am = .05 + q * .3, cur = giro * q * q * .8, z = -i * .29 + (gol * 1.1 - ant * .45) * (1 - q), y = al + sin(f * .8) * .1 * (1 + q) + (1 - q) * (1 - q) * .28 + ant * .3 * (1 - q); e.position.set(sin(f) * am + cur + temb, max(.22, y - q * .35 * (1 - air)), z - dol * .3 * (1 - q)); e.rotation.set(cos(f * .8) * .16 - gol * .3 * (1 - q), -cos(f) * am * 1.5 - cur * .5, sin(f) * .25); }); J.cab.rotation.set(-miraY * .7 - ant * .55 + gol * .35, mira * .7, dol * .6 * b.lado);
  }
  if (J.aI) { // alas: horizontales al volar, con bajada rápida; plegadas en el suelo
    const w = l * (b.k === 'polilla' ? 11 : 8) + sin(l * 8) * .25, fl = sin(w) * .62 + .16; for (const [a, s] of [[J.aI, -1], [J.aD, 1]]) { a.rotation.order = 'ZYX'; a.rotation.set(mix(.1, -1.15 + cos(w) * .25, air), s * mix(1.15, 0, air) * (1 - gol * .6), s * mix(-.12 + resp * .05 + forc * sin(l * 24 + s) * .3, fl, air)); }
    if (J.seg) { b.g.rotation.z = -giro * .1; return; } b.P.aleteo = -cos(w) * .09 * air;
  }
  const L = J.pI.l1 + J.pI.l2, zan = L * G.zan + vel * .17; b.fase = (b.fase + vel * dt / zan) % 1; const ph = b.fase, tau = PI * 2, S = zan * G.apoyo, cuad = !!J.cuad;
  const cadY = mix(cuad ? G.cad + (1 - k) * .04 : G.cad, p0.cy, cuad ? 0 : air) * (1 - ag * .22) - ant * .16 * L + abs(gol) * (cuad ? .1 : 0) - dol * .08 + (cuad ? (G.salto > .2 ? max(0, sin(tau * (ph + .3))) : sin(tau * (ph + .3))) * (G.salto || 0) * k : -cos(2 * tau * ph) * .035 * L * k) + (resp - .5) * .015, flex = cuad ? sin(tau * ph) * G.flex * k : 0;
  const li = (cuad ? G.li : p0.li + clamp(vel * .035, 0, .22) * (1 - air) + air * .55) + flex * .5 - ant * .3 + gol * (cuad ? -.22 : .42) - dol * .25 + ag * (cuad ? 0 : .6);
  const rola = (G.rola || .05) * k; J.cad.position.set(sin(tau * ph) * rola * .35, cadY, 0); J.cad.rotation.set(0, cuad ? 0 : sin(tau * ph) * .16 * k, sin(tau * ph) * rola); J.lomo.rotation.set(li, cuad ? 0 : -sin(tau * ph) * .24 * k + ant * .35 * b.lado - gol * .3 * b.lado, -sin(tau * ph) * rola * 1.3 + dol * .45 * b.lado + temb);
  b.g.position.set(temb, (b.P.aleteo || 0) + (cuad ? gol * .28 : 0), gol * (cuad ? .75 : .3) - ant * .18 - dol * .22); b.g.rotation.set(air * .12, 0, -giro * .035 * min(vel, 5) * .6);
  // cabeza: compensa el lomo, sigue al jugador y reacciona
  const tic = b.k === 'invunche' || b.k === 'dover' || b.k === 'fresno' ? (hash(floor(l * 4), 1) > .9 ? .45 : 0) : 0; J.cab.rotation.set(p0.cx + (b.k === 'buho' && !air ? 0 : 0) + (p0.li - li) * .85 - miraY * .6 + ant * .25 - gol * .3 - dol * .5 + sin(l * 1.3) * .03, mira * .75 + (b.k === 'buho' ? sin(l * .5) * 2.2 * (1 - k) * (1 - u) : 0), p0.cz + sin(l * .8 + b.lado) * .06 + tic + dol * .3 * b.lado);
  // patas
  const pie = (m, f, dob, base, z0) => {
    const q = (ph + f) % 1, ap = q < G.apoyo, s = ap ? q / G.apoyo : (q - G.apoyo) / (1 - G.apoyo), z = ap ? mix(S / 2, -S / 2, s) : mix(-S / 2, S / 2, s * s * (3 - 2 * s)), y = ap ? 0 : sin(PI * s) * G.alza;
    pata(m, cadY, 0, m.enLomo ? li : 0, z0 + z * k + forc * sin(l * 17 + f * 9) * .06, base + y * k, dob, ap ? 0 : (.7 * sin(PI * s)) * k);
  };
  if (air > .5 && !cuad) for (const [m, s] of [[J.pI, -1], [J.pD, 1]]) { m.a.rotation.x = .55 + sin(l * 3 + s) * .14 - gol * 1.5; m.c.rotation.x = .75 + sin(l * 3.4 + s * 2) * .16; m.e.rotation.x = .5; }
  else { const b0 = m => m.garra ? m.garra * .75 : m.r * .5, sep = cuad ? 0 : (1 - k) * .07; pie(J.pI, G.f[0], 1, b0(J.pI), sep + (cuad ? -.06 : 0)); if (J.pD) pie(J.pD, G.f[1], 1, b0(J.pD), -sep + (cuad ? -.06 : 0)); }
  if (!J.bI) return; const zh = J.bI.y * sin(li);
  for (const [m, s, f] of [[J.bI, -1, G.f[2]], [J.bD, 1, G.f[3]]]) {
    if (cuad && !(gol > .05 || ant > .05)) { pie(m, f, -1, m.garra * .7, zh + .02); m.a.rotation.z = s * .08; continue; }
    if (cuad) { m.a.rotation.set(-li - .5 - gol * 1.15 + ant * .3, 0, s * (.1 + gol * .2)); m.c.rotation.x = -.5 - ant * .6 + gol * .35; m.e.rotation.x = -.3; continue; }
    const osc = s * sin(tau * ph) * (G.brazo || .4) * k, solo = b.k === 'dueno' || b.k === 'piegrande' ? 1 : s === b.lado ? 1 : .45; m.a.rotation.x = suaviza(b, 'a' + s, -li * .8 - .12 + osc - (ant * 2.5 + gol * 1.15) * solo - dol * .5 + air * .3 - forc * (.8 + sin(l * 15 + s) * .5), gol ? 40 : 15, dt); m.a.rotation.z = suaviza(b, 'z' + s, s * (.1 + ant * .35 - gol * .25 * solo + dol * .3), 14, dt); m.c.rotation.x = suaviza(b, 'c' + s, -.32 - max(0, -osc) * .7 - resp * .04 - ant * .8 * solo + gol * .15, 18, dt); m.e.rotation.x = gol * .4 * solo - ant * .4 + sin(l * 2.1 + s) * .06;
  }
}

// ---------- muerte: cae, queda sobre el suelo y se descompone ----------
const _caja = new T.Box3(), _bv = new T.Vector3();
function fondoDe(b) { // punto más bajo real del cuerpo
  b.root.updateMatrixWorld(true); let m = 1e9; b.g.traverse(o => { if (!o.isMesh || !o.visible || o.geometry.type === 'ShapeGeometry' || o === b.J.tela) return; const p = o.geometry.attributes.position, n = max(1, floor(p.count / 60)); for (let i = 0; i < p.count; i += n) { const y = _bv.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).y; if (y < m) m = y; } }); return m;
}
function preparaMuerto(b) {
  b.vivo = {}; const g = (n, o) => b.vivo[n] = [o, o.rotation.x, o.rotation.y, o.rotation.z]; const J = b.J; for (const n of ['cad', 'lomo', 'cab', 'boca', 'aI', 'aD']) if (J[n]) g(n, J[n]); for (const n of ['pI', 'pD', 'bI', 'bD']) if (J[n]) { g(n, J[n].a); g(n + '2', J[n].c); g(n + '3', J[n].e); }
  if (J.seg) J.seg.forEach((e, i) => { g('s' + i, e); e.userData.y = e.position.y; }); b.y0 = b.g.position.y; b.z0 = b.g.position.z; b.gz0 = b.g.rotation.z; b.cadY0 = J.cad.position.y; b.h = [random(), random(), random(), random()];
  const cl = new Map(); b.g.traverse(o => { if (o.isMesh && o.material === mHueso) { if (!cl.size) cl.set(1, mHueso.clone()); o.material = cl.get(1); } }); b.mh = cl.get(1); b.col = b.mats.map(m => m.color.clone()); b.mats.forEach(m => m.emissive.setHex(0)); b.J.cara.scale.setScalar(CARA[b.k].t); b.carne = []; b.g.traverse(o => { if (o.isMesh && b.mats.includes(o.material)) b.carne.push([o, o.scale.x, o.scale.y, o.scale.z]); });
}
function poseMuerto(b, t, piso) { // t: segundos desde que cayó
  const J = b.J, h = b.h, d = b.lado, q = suave(0, .55, t), c = clamp(t / .95), k = c * c * (1 - .12 * sin(PI * suave(.85, 1.2, t))), v = (n, x, y, z, w = q) => { const o = b.vivo[n]; if (o) o[0].rotation.set(mix(o[1], x, w), mix(o[2], y, w), mix(o[3], z, w)); };
  if (J.manta) { const p = J.tela.geometry.attributes.position, B = J.base; for (let i = 0; i < p.count; i++) p.setY(i, mix(p.getY(i), .05 + .05 * sin(B[i * 3] * 4 + h[0] * 5) * cos(B[i * 3 + 2] * 3), q * .3)); p.needsUpdate = true; J.cab.position.y = mix(J.cab.position.y, .1, q * .3); v('cab', -1.5, 0, 0); b.g.rotation.set(0, 0, 0); }
  else if (J.cabeza) { b.g.rotation.set(-.35 * q, .5 * d * q, d * 1.35 * k); b.g.position.x = d * .35 * k; v('aI', -.9, 0, .1); v('aD', -.9, 0, -.1); }
  else if (J.seg) { J.seg.forEach((e, i) => { e.position.y = mix(e.userData.y, .2, q); e.position.x = mix(e.position.x, sin(i * .55 + h[0] * 4) * .4, t < 1 ? .08 : 0); v('s' + i, 0, cos(i * .55 + h[0] * 4) * .5, d * .25); }); v('cab', .15, .4 * d, d * .4); v('aI', -1.5, 0, -d * .25 + .06); v('aD', -1.5, 0, -d * .25 - .06); b.g.rotation.z = 0; }
  else {
    // de costado: el lado que queda abajo se apoya recto y el de arriba cae hacia el suelo
    const cu = J.cuad ? 1 : 0, zI = d > 0 ? 0 : .28, zD = d > 0 ? -.28 : 0; v('cad', 0, 0, 0); v('lomo', cu ? 1.45 : .3 + h[0] * .3, 0, 0); v('cab', b.p0.cx + .25 + h[2] * .3, .25 * d, 0); v('boca', .75, 0, 0);
    v('pI', cu ? -.9 : -.55 - h[0] * .5, 0, zI); v('pI2', .8 + h[1] * .5, 0, 0); v('pI3', .4, 0, 0); v('pD', cu ? -.3 : .1 - h[2] * .4, 0, zD); v('pD2', .45 + h[3] * .6, 0, 0); v('pD3', .5, 0, 0);
    v('bI', cu ? -2 : -1 - h[2] * .7, 0, zI); v('bI2', -.5 - h[0] * .7, 0, 0); v('bI3', .3, 0, 0); v('bD', cu ? -1.3 : -.4 - h[1] * .6, 0, zD); v('bD2', -.35 - h[3] * .6, 0, 0); v('bD3', .3, 0, 0);
    v('aI', 0, -1.45, 0); v('aD', 0, 1.45, 0); J.cad.position.y = mix(b.cadY0, b.cadY0 * .8, q); b.g.rotation.set(0, 0, mix(b.gz0, d * 1.5, k)); b.g.position.x = d * b.cadY0 * .75 * k;
  }
  b.g.position.z = mix(b.z0, 0, q); if (J.flota) { b.g.rotation.set(0, 0, d * 1.45 * k); b.g.position.x = d * 1.1 * k; }
  b.g.position.y = b.y0 = max(0, b.y0 - .02); const f = fondoDe(b); if (f < piso || t > .5) b.g.position.y += mix(0, piso - .015 - f, f < piso ? 1 : suave(.5, 1, t));
}
const _verde = new T.Color(0x4a4c2a), _negro = new T.Color(0x1a1510);
function pudre(b, f) { // f: 0 recién muerto, 1 desaparece
  b.mats.forEach((m, i) => { m.color.copy(b.col[i]).lerp(_verde, suave(.08, .4, f) * .75).lerp(_negro, suave(.35, .75, f) * .9); m.transparent = f > .8; m.opacity = 1 - suave(.82, .97, f); });
  const s = 1 - suave(.36, .8, f) * .82; const pelo = 1 - suave(.3, .55, f), hueco = !!b.J.flota; b.carne.forEach(([o, x, y, z]) => { const t = o.geometry.type, q = t === 'ConeGeometry' ? max(.001, s * pelo) : s; o.scale.set(x * q, y * (t === 'CylinderGeometry' && !hueco ? mix(1, s, .3) : q), z * q); }); const v = f > .3; b.huesos.forEach(o => o.visible = v); if (b.mh) { b.mh.color.setHex(0xd9d0b8).lerp(_negro, .25 * suave(.4, 1, f)); b.mh.transparent = f > .88; b.mh.opacity = 1 - suave(.9, 1, f); }
}
