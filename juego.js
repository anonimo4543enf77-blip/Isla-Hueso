// Reglas del juego, jugador, trampas, interfaz y ciclo principal.
const $ = q => document.querySelector(q);
const DIA = 270, NOCHE = 180, ULTIMA = 10, CLAVE = 'isla-hueso-1', CLAVE_OP = 'isla-hueso-op';
let TACTIL = matchMedia('(pointer:coarse)').matches; const CALMA = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, escribe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const op = Object.assign({ cal: TACTIL ? 0 : 1, vol: .7, sen: 1, dif: 1, sangre: 1, sustos: 1 }, lee(CLAVE_OP));
let copia = null;

// ---------- tablas ----------
const COSAS = { madera: 'Madera', piedra: 'Piedra', fibra: 'Fibra', chatarra: 'Chatarra', resina: 'Resina', colmillo: 'Colmillo', bayas: 'Bayas', coco: 'Coco', lata: 'Conserva', cangrejo: 'Cangrejo crudo', asado: 'Cangrejo asado', agua: 'Botella de agua', venda: 'Venda', pila: 'Pila', bala: 'Bengala', hacha: 'Hacha', filo: 'Hacha afilada', lanza: 'Lanza', pistola: 'Pistola de bengalas', amuleto: 'Amuleto de colmillos' };
const CONSUMO = { bayas: { hambre: 8, sed: 4 }, coco: { hambre: 10, sed: 18 }, lata: { hambre: 34 }, cangrejo: { hambre: 9, salud: -8 }, asado: { hambre: 28, salud: 4 }, agua: { sed: 38 }, venda: { salud: 38 }, pila: { pila: 70 } };
const VITAL = { salud: 'Salud', hambre: 'Hambre', sed: 'Sed', energia: 'Energía', cordura: 'Cordura' };
const RECETAS = [
  { k: 'lanza', c: { madera: 4, piedra: 2, fibra: 3 }, t: 'Más alcance y daño que el hacha, pero no tala.', una: 1 },
  { k: 'venda', c: { fibra: 4 }, t: 'Recupera salud. Se usa rápido con la tecla H.' },
  { k: 'asado', c: { cangrejo: 1 }, t: 'Necesita el hogar encendido y estar dentro de la cabaña.', fuego: 1 },
  { k: 'filo', c: { piedra: 6, chatarra: 4 }, t: 'El hacha tala en la mitad de golpes y hiere mucho más.', una: 1, taller: 1, pide: 'hacha' },
  { k: 'bala', c: { chatarra: 2, resina: 3 }, t: 'Fuego que vuela. Requiere la pistola de bengalas del campamento.', taller: 1 },
  { k: 'pila', c: { chatarra: 3, resina: 1 }, t: 'Carga para la linterna.', taller: 1 },
  { k: 'amuleto', c: { colmillo: 3, fibra: 4 }, t: 'La cordura baja a la mitad de velocidad mientras lo lleves.', una: 1 },
];
const TRAMPAS = {
  estacas: { n: 'Estacas', c: { madera: 5 }, uso: 5, t: 'Hieren y frenan a lo que las pise. Aguantan cinco golpes.' },
  lazo: { n: 'Lazo', c: { fibra: 4, madera: 2 }, uso: 1, t: 'Sujeta seis segundos a lo que camine. Se rearma gratis.' },
  latas: { n: 'Alarma de latas', c: { fibra: 2, chatarra: 2 }, uso: 1, t: 'Suena y marca en la brújula por dónde vienen.' },
  antorcha: { n: 'Antorcha', c: { madera: 2, fibra: 1, resina: 1 }, uso: 200, t: 'Se enciende al anochecer. Cuida tu cordura. Espanta a unos y atrae a otros.' },
  barricada: { n: 'Barricada', c: { madera: 6 }, uso: 140, t: 'Cierra el paso y los entretiene mientras la rompen.' },
  cepo: { n: 'Cepo de hierro', c: { chatarra: 5 }, uso: 1, taller: 1, t: 'Mucho daño y cuatro segundos sin moverse. Se rearma gratis.' },
  fuego: { n: 'Foso de fuego', c: { madera: 4, resina: 3 }, uso: 1, taller: 1, t: 'Arde ocho segundos cuando algo lo cruza. Rearmarlo cuesta 2 de resina.' },
  red: { n: 'Red colgada', c: { fibra: 8, madera: 3 }, uso: 1, taller: 1, t: 'Derriba lo que vuela y lo deja en el suelo siete segundos.' },
};
const MEJORAS = {
  puerta: { n: 'Puerta', c: [{ madera: 10 }, { madera: 15, piedra: 8 }, { madera: 12, chatarra: 12 }], t: ['Tablas nuevas', 'Travesaños y piedra', 'Placas de fuselaje'] },
  ventanas: { n: 'Ventanas', c: [{ madera: 8 }, { madera: 14, fibra: 4 }, { madera: 10, chatarra: 10 }], t: ['Tablas derechas', 'Tablas dobles', 'Rejas de metal'] },
  paredes: { n: 'Paredes', c: [{ madera: 14 }, { madera: 18, resina: 3 }, { piedra: 24, madera: 8 }], t: ['Cambiar las tablas podridas: todo golpe hace 15 % menos daño', 'Vigas cruzadas: 30 % menos daño', 'Base de piedra: 45 % menos daño'] },
  techo: { n: 'Techo', c: [{ madera: 12 }, { madera: 16, piedra: 6 }, { madera: 12, chatarra: 10 }], t: ['Tapar los huecos', 'Vigas de refuerzo', 'Chapa de avión'] },
  hogar: { n: 'Hogar', c: [{ piedra: 12 }], t: ['Reconstruir la chimenea: da luz, cuida tu cordura y permite cocinar'] },
  cama: { n: 'Cama', c: [{ madera: 6, fibra: 8 }], t: ['Dormir de día hasta el atardecer, recuperar salud y cordura'] },
  taller: { n: 'Taller', c: [{ madera: 10, piedra: 6, chatarra: 4 }], t: ['Desbloquea cepos, fosos de fuego, redes y el hacha afilada'] },
  colector: { n: 'Recolector de lluvia', c: [{ madera: 6, chatarra: 5 }], t: ['Dos botellas de agua cada mañana, cuatro si llueve'] },
  faroles: { n: 'Faroles', c: [{ chatarra: 6, resina: 4 }], t: ['Luz en el porche cada noche: cuidan tu cordura, pero también atraen al Hombre Polilla'] },
  cerco: { n: 'Cerco', c: [{ madera: 30 }, { madera: 24, chatarra: 14 }], t: ['Un anillo de estacas con dos pasos, al sur y al norte. Lo que camina tiene que entrar por ahí o romperlo: es el lugar para tus trampas', 'Más alto y con puntas de metal'] },
  huerto: { n: 'Huerto', c: [{ madera: 6, fibra: 6, bayas: 3 }], t: ['Comida fresca cada mañana'] },
};
const HPM = { puerta: [90, 240, 450, 800], vent: [70, 190, 380, 680], techo: [80, 210, 410, 720] };
const hpMax = k => k === 'puerta' ? HPM.puerta[E.lv.puerta] : k === 'techo' ? HPM.techo[E.lv.techo] : HPM.vent[E.lv.ventanas];
const ENT = { puerta: { n: 'puerta', x: 0, z: CD, nx: 0, nz: 1 }, ventE: { n: 'ventana este', x: CW, z: 0, nx: 1, nz: 0 }, ventO: { n: 'ventana oeste', x: -CW, z: 0, nx: -1, nz: 0 }, techo: { n: 'techo', x: 0, z: 0, nx: 0, nz: 0 } };
const DIF = [{ n: 'Superviviente', d: .65, v: .75 }, { n: 'Terror', d: 1, v: 1 }, { n: 'Pesadilla', d: 1.45, v: 1.35 }];

const nuevo = () => ({ v: 1, noche: 1, t: 45, x: 17, z: 147, yaw: .25, dif: op.dif, st: { salud: 70, hambre: 75, sed: 60, energia: 100, cordura: 90, pila: 60 }, inv: {}, lv: { puerta: 0, ventanas: 0, techo: 0, hogar: 0, cama: 0, taller: 0, colector: 0, huerto: 0, paredes: 0, faroles: 0, cerco: 0 }, cerco: [], cad: [], hp: { puerta: 25, ventE: 35, ventO: 0, techo: 45 }, tr: [], ab: [], arb: {}, mata: {}, roc: {}, ram: {}, piezas: [], radio: 0, notas: [], vis: [], lug: [], lena: 0, colAgua: 0, huerta: 0, leida: 0, marea: [] });
// Versiones: sumar una entrada arriba en cada actualización, con sus novedades en frases cortas.
// La de arriba se muestra en grande una sola vez por versión y no vuelve a salir hasta la siguiente.
// Las partidas viejas se completan con lo que falte, así que lo nuevo va en nuevo() con su valor inicial.
// No cambiar CLAVE ni el orden en que se siembran árboles, matas, rocas y ramas: sus números están en las partidas.
const VERSIONES = [
  ['1.6', ['Tu partida se guarda en tu cuenta: entra desde cualquier computador o celular con tu nombre y contraseña.', 'Ahora puedes jugar en pantalla completa. También se cambia en Pausa.', 'Rostros nuevos para todas las criaturas. Y a veces miran por la ventana.', 'Las criaturas sangran, caen y se descomponen en el lugar.', 'Repara el techo y refuerza la cabaña con paredes, faroles y un cerco.']],
  ['1.5', 'Las cuentas ahora piden solo nombre y contraseña.'],
  ['1.4', 'Rostros esculpidos para todas las criaturas, con fotos en el diario. Te miran por la ventana antes de atacar, y hay caras en la oscuridad. Los sustos con imágenes se apagan en Pausa.'],
  ['1.3', 'Criaturas con movimiento nuevo: apoyan las patas, embisten, acusan los golpes, sangran y dejan un cadáver que se descompone. Cámara sin saltos, controles de celular rehechos, reparación del techo desde el panel, y paredes, faroles y cerco para la cabaña.'],
  ['1.2', 'Ahora tienes una cuenta y tu partida se guarda en ella. Avión reconstruido, cajones y muebles sólidos, manos y linterna corregidas, trampas bien apoyadas y una marca que señala lo que vas a usar.'],
  ['1.1', 'Tu partida se conserva al actualizar el juego. La portada muestra la versión y sus novedades.'],
  ['1.0', 'Primera versión: diez noches, diez criaturas, ocho trampas y la cabaña mejorable.'],
];
const completa = g => { const b = nuevo(), c = JSON.parse(JSON.stringify(g)), o = Object.assign({}, b, c); for (const k of ['st', 'lv', 'hp', 'inv']) o[k] = Object.assign({}, b[k], c[k]); o.tr = o.tr.filter(t => TRAMPAS[t.k]); o.cad = o.cad.filter(q => BICHOS[q.k]); return o; };
let E = nuevo();

// ---------- estado en marcha ----------
let modo = 'portada', mano = 0, linterna = false, puertaAb = false, bichos = [], cola = [], proy = [], temporal = [], obra = null, nocheActiva = false, corre = 0, sacude = 0, lento = 1, marcas = [], accion = null, repara = null, tGolpe = 0, tSwing = 0, golpeListo = null, paso = 0, tS = 0, tensión = 0, relampago = 0, llueve = 0, despertar = 0, quieta = 0, avance = 1, bajas = 0;
const J = { x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, vel: 0 }, tec = {}, joy = { x: 0, y: 0 };
const esNoche = () => E.t >= DIA, inv = k => E.inv[k] || 0, da = (k, n, calla) => { E.inv[k] = inv(k) + n; if (!calla) aviso(`+${n} ${COSAS[k].toLowerCase()}`); };
const tiene = c => Object.entries(c).every(([k, n]) => inv(k) >= n), gasta = c => { for (const k in c) E.inv[k] -= c[k]; }, costo = c => Object.entries(c).map(([k, n]) => `<span class="${inv(k) < n ? 'no' : ''}">${COSAS[k]} ${inv(k)}/${n}</span>`).join(', ');
const sube = (k, n) => E.st[k] = clamp(E.st[k] + n, 0, 100);

// ---------- render ----------
const rend = new T.WebGLRenderer({ canvas: $('#c'), antialias: op.cal > 0, powerPreference: 'high-performance' });
rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.05; rend.shadowMap.type = T.PCFShadowMap;
let escala = 1;
function talla() { const w = innerWidth, h = innerHeight; rend.setPixelRatio(min(devicePixelRatio, [TACTIL ? 1.05 : .75, 1, 1.5][op.cal]) * escala); rend.setSize(w, h, false); camara.aspect = w / h; camara.fov = w < h ? 84 : 72; camara.updateProjectionMatrix(); }
rend.shadowMap.enabled = op.cal > 0; addEventListener('resize', talla);
{ const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'), d = g.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { const v = random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); $('#grano').style.backgroundImage = `url(${c.toDataURL()})`; }

const foco = new T.SpotLight(0xfff1d6, 0, 46, .44, .55, 1); foco.position.set(-.28, -.16, -.3); foco.target.position.set(0, -.05, -8); camara.add(foco, foco.target); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = .4; foco.shadow.bias = -.002;
const luzHogar = new T.PointLight(0xff8a3c, 0, 15, 1.6); luzHogar.position.set(0, CY + 1.1, -1.9); escena.add(luzHogar);
const luces = [...Array(4)].map(() => { const l = new T.PointLight(0xff9a48, 0, 17, 1.7); escena.add(l); return l; }), luzB = new T.PointLight(0xff4030, 0, 34, 1.3); escena.add(luzB);

// humo, chispas y fuego
const nubes = [...Array(70)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: texHumo, transparent: true, depthWrite: false })); s.visible = false; escena.add(s); return { s, v: 0 }; }); let iN = 0;
function nube(x, y, z, c, tam, vida, vy = 1, op = .5, brillo) { const n = nubes[iN = (iN + 1) % nubes.length]; n.s.position.set(x, y, z); n.s.material.color.set(c); n.s.material.blending = brillo ? T.AdditiveBlending : T.NormalBlending; Object.assign(n, { v: vida, m: vida, vy, tam, op, vx: (random() - .5) * .6, vz: (random() - .5) * .6 }); n.s.visible = true; }
const estallido = (x, y, z, c, n = 7, t = .6) => { for (let i = 0; i < n; i++) nube(x + (random() - .5) * t, y + (random() - .5) * t, z + (random() - .5) * t, c, t * (.5 + random()), .7 + random() * .5, .5, .7); };
const lluvia = (() => { const n = 700, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (random() - .5) * 26, y = random() * 14, z = (random() - .5) * 26; p.set([x, y, z, x + .02, y + .45, z], i * 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x9fb8bb, transparent: true, opacity: .32 })); l.frustumCulled = false; l.visible = false; escena.add(l); return l; })();

// armas en la mano
const piel = mat(0xc08a68), manga = mat(0x3f5560), armas = []; {
  const brazo = (g, x, y, z) => { const b = M3(new T.CylinderGeometry(.045, .06, .5, 7).rotateX(PI / 2), manga, x, y, z + .32, g); M3(new T.IcosahedronGeometry(.055, 1), piel, x, y, z + .04, g); return b; };
  const n0 = new T.Group(); brazo(n0, 0, 0, 0);
  const n1 = new T.Group(); brazo(n1, 0, 0, 0); { const h = new T.Group(); n1.add(h); M3(new T.CylinderGeometry(.018, .022, .78, 6), mMadV, 0, .2, 0, h); const f = new T.Shape(); f.moveTo(-.05, -.05); f.lineTo(.06, -.05); f.lineTo(.2, -.12); f.quadraticCurveTo(.25, 0, .2, .12); f.lineTo(.06, .05); f.lineTo(-.05, .05); M3(new T.ExtrudeGeometry(f, { depth: .035, bevelEnabled: false }).rotateY(PI / 2), mat(0xa9b0b0), -.018, .52, 0, h); h.rotation.x = -.25; }
  const n2 = new T.Group(); brazo(n2, 0, 0, 0); M3(new T.CylinderGeometry(.016, .02, 1.9, 6).rotateX(PI / 2), mMad, 0, .03, -.35, n2); M3(new T.ConeGeometry(.045, .28, 4).rotateX(-PI / 2), mPied, 0, .03, -1.4, n2);
  const n3 = new T.Group(); brazo(n3, 0, 0, 0); M3(caja(.04, .14, .05), mOscuro, 0, 0, 0, n3); M3(new T.CylinderGeometry(.03, .03, .26, 8).rotateX(PI / 2), mat(0xd1602c), 0, .09, -.1, n3);
  for (const n of [n0, n1, n2, n3]) { n.position.set(.3, -.3, -.55); n.visible = false; n.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); camara.add(n); armas.push(n); }
}
const hoja = armas[1].children.find(c => c.type === 'Group');
const manoL = new T.Group(); M3(new T.CylinderGeometry(.03, .025, .24, 8).rotateX(PI / 2), mOscuro, 0, 0, 0, manoL); M3(new T.CylinderGeometry(.045, .055, .3, 7).rotateX(PI / 2), manga, 0, -.05, .25, manoL); M3(new T.CircleGeometry(.03, 8).rotateY(PI), mVidrio, 0, 0, -.125, manoL); manoL.position.set(-.3, -.28, -.55); manoL.visible = false; manoL.traverse(o => o.castShadow = false); camara.add(manoL);
{ // las manos se dibujan al final y por encima, para que no atraviesen paredes ni objetos
  const cl = new Map(); for (const g of [...armas, manoL]) g.traverse(o => { if (!o.isMesh) return; if (!cl.has(o.material)) { const m = o.material.clone(); m.transparent = true; cl.set(o.material, m); } o.material = cl.get(o.material); o.renderOrder = 999; o.frustumCulled = false; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(9, 3)); const l = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true })); l.renderOrder = 998; l.frustumCulled = false; l.onBeforeRender = () => { rend.state.buffers.depth.setMask(true); rend.clearDepth(); }; camara.add(l); }
const senal = new T.Sprite(new T.SpriteMaterial({ map: lienzo(64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#eae3cf'; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke(); g.fillStyle = '#eae3cf'; g.beginPath(); g.arc(32, 32, 7, 0, 7); g.fill(); }), depthTest: false, transparent: true, fog: false, opacity: .9 })); senal.renderOrder = 990; senal.visible = false; escena.add(senal);
const tocon = new T.Group(); tocon.position.set(-3, alt(-3, 7), 7); escena.add(tocon); M3(new T.CylinderGeometry(.35, .42, .6, 8), mat(0x6f5539), 0, .3, 0, tocon); const hachaT = armas[1].children.find(c => c.type === 'Group').clone(); hachaT.position.set(.1, 1.05, 0); hachaT.rotation.set(PI - .5, 0, .2); tocon.add(hachaT); choca(-3, 7, .4);

// cangrejos
const cangrejos = [...Array(9)].map((_, i) => { const g = new T.Group(), m = mat(0xb5532f); M3(new T.IcosahedronGeometry(.16, 1).scale(1.3, .5, 1), m, 0, .13, 0, g); for (const s of [-1, 1]) { M3(new T.IcosahedronGeometry(.07, 0), m, s * .2, .15, .16, g); for (let k = 0; k < 3; k++) M3(new T.ConeGeometry(.02, .22, 4).rotateZ(s * 2), m, s * .24, .08, -.1 + k * .09, g); } escena.add(g); return { g, a: i * .72 + .3, on: true, x: 0, z: 0, t: 0 }; });
function ponCangrejo(c) { c.a = random() * 6.28; let r = 200; while (r > 60 && alt(cos(c.a) * r, sin(c.a) * r) < .5) r -= 1; c.x = cos(c.a) * (r - 1); c.z = sin(c.a) * (r - 1); c.on = true; c.g.visible = true; } cangrejos.forEach(ponCangrejo);
// Rostros que asoman en la oscuridad. Las fotos tienen fondo negro: sumadas a la noche, solo queda la cara.
const texR = {}, retrato = k => `${k === 'dueno' ? 'ultima' : k}.jpg`, daTex = k => { if (!texR[k]) { texR[k] = cargaT.load(ROSTROS[k].r); texR[k].colorSpace = T.SRGBColorSpace; } return texR[k]; };
const silueta = new T.Sprite(new T.SpriteMaterial({ map: daTex('pasajero'), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); silueta.scale.set(1.15, 1.44, 1); silueta.visible = false; escena.add(silueta); let silMax = .5, silVent = false;
function asoma(x, y, z, k, tam = 1.15) { silueta.material.map = daTex(k); silueta.scale.set(tam, tam * 1.25, 1); silueta.position.set(x, y, z); silueta.material.opacity = 0; silueta.visible = true; tSil = 0; }
let tFlash = 30; function destello(k, ms, fuerza) { if (!op.sustos) return; const e = $('#cara'); e.style.backgroundImage = `url(${retrato(k)})`; e.style.opacity = fuerza; e.classList.remove('grito'); setTimeout(() => { if (!e.classList.contains('grito')) e.style.opacity = 0; }, ms); }
let tSil = 0;

// ---------- trampas ----------
function mallaTrampa(k) {
  const g = new T.Group(); if (k === 'estacas') for (let i = 0; i < 11; i++) { const o = M3(new T.ConeGeometry(.055, .95, 5), mMad, ((i % 4) - 1.5) * .38, .38, (floor(i / 4) - 1) * .42, g); o.rotation.set((hash(i, 1) - .5) * .8, 0, (hash(i, 2) - .5) * .8); }
  if (k === 'lazo') { M3(new T.TorusGeometry(.45, .025, 4, 16).rotateX(PI / 2), mTela, 0, .05, 0, g); for (const s of [-1, 1]) M3(new T.CylinderGeometry(.03, .04, .5, 5), mMadV, s * .55, .2, 0, g); }
  if (k === 'latas') { for (const s of [-1, 1]) M3(new T.CylinderGeometry(.03, .04, .9, 5), mMadV, s * 1.1, .45, 0, g); M3(caja(2.2, .012, .012), mTela, 0, .55, 0, g); for (let i = 0; i < 5; i++) M3(new T.CylinderGeometry(.05, .05, .14, 8), i % 2 ? mMetal : mRojo, (i - 2) * .38, .46, 0, g); }
  if (k === 'antorcha') { M3(new T.CylinderGeometry(.035, .05, 1.8, 6), mMadV, 0, .9, 0, g); M3(new T.CylinderGeometry(.09, .06, .25, 7), mTela, 0, 1.85, 0, g); g.llama = new T.Mesh(new T.ConeGeometry(.11, .45, 6), mFuego); g.llama.position.y = 2.15; g.llama.visible = false; g.add(g.llama); }
  if (k === 'barricada') { for (const s of [-1, 0, 1]) for (const r of [-1, 1]) { const o = M3(new T.CylinderGeometry(.07, .09, 1.8, 6), mMadV, s * .8, .7, 0, g); o.rotation.x = r * .6; } M3(new T.CylinderGeometry(.08, .08, 2.4, 6).rotateZ(PI / 2), mMad, 0, .75, 0, g); }
  if (k === 'cepo') { M3(new T.CylinderGeometry(.2, .2, .05, 8), mOxido, 0, .06, 0, g); for (const s of [-1, 1]) { const q = new T.Group(); g.add(q); q.rotation.x = s * 1.45; for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * PI; M3(new T.ConeGeometry(.035, .16, 4), mMetal, sin(a) * .42, cos(a) * .42 + .06, 0, q); } M3(new T.TorusGeometry(.42, .025, 4, 12, PI), mOxido, 0, .04, 0, q); } }
  if (k === 'fuego') { M3(new T.CylinderGeometry(.85, .85, .06, 12), mOscuro, 0, .04, 0, g); for (let i = 0; i < 7; i++) M3(new T.CylinderGeometry(.05, .05, 1.3, 5).rotateZ(PI / 2).rotateY(i * .9), mMadV, 0, .12, 0, g); g.llama = new T.Group(); for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.ConeGeometry(.2, 1.1, 5), mFuego); f.position.set(cos(i) * .4 * (i % 3), .6, sin(i * 2) * .5); g.llama.add(f); } g.llama.visible = false; g.add(g.llama); }
  if (k === 'red') { for (const s of [-1, 1]) M3(new T.CylinderGeometry(.05, .07, 4, 6), mMadV, s * 1.5, 2, 0, g); for (let i = 0; i < 8; i++) { M3(caja(3, .02, .02), mTela, 0, 1.6 + i * .32, 0, g); M3(caja(.02, 2.3, .02), mTela, -1.4 + i * .4, 2.75, 0, g); } }
  return g;
}
const activas = []; // {d: datos guardados, g: malla, ch: colisiones, arde}
function planta(d) { const g = mallaTrampa(d.k); apoya(g, d.x, d.z, d.r); if (d.k === 'red' || d.k === 'antorcha') g.rotation.set(0, d.r, 0); escena.add(g); const t = { d, g, ch: [], arde: 0 }; if (d.k === 'barricada') for (const s of [-.8, 0, .8]) t.ch.push(choca(d.x + cos(d.r) * s, d.z - sin(d.r) * s, .42, { tr: t })); activas.push(t); aspecto(t); return t; }
function aspecto(t) { const roto = t.d.uso <= 0; if (t.d.k !== 'antorcha' && t.d.k !== 'barricada') { t.g.scale.y = roto && !t.arde ? .3 : 1; if (t.d.k === 'red') t.g.rotation.z = roto ? .15 : 0; } }
const cercoA = []; // tramos en pie, con la misma forma que una trampa para que las criaturas los golpeen
const HPC = [0, 170, 400];
function armaCerco() {
  while (cercoA.length) { const t = cercoA.pop(); tira(t.g); t.ch.forEach(quitaChoque); } if (!E.lv.cerco) return;
  tramos.forEach((p, i) => { if (E.cerco[i] === undefined) E.cerco[i] = HPC[E.lv.cerco]; if (E.cerco[i] <= 0) return; const g = mallaTramo(E.lv.cerco); g.position.set(p.x, alt(p.x, p.z) - .05, p.z); g.rotation.y = p.r; escena.add(g); const t = { d: { k: 'cerco', i, uso: E.cerco[i] }, g, ch: [] }; for (const s of [-1.1, -.37, .37, 1.1]) t.ch.push(choca(p.x + cos(p.r) * s, p.z - sin(p.r) * s, .36, { tr: t })); cercoA.push(t); });
}
function arranca(t) { if (t.d.k === 'cerco') { E.cerco[t.d.i] = 0; tira(t.g); t.ch.forEach(quitaChoque); cercoA.splice(cercoA.indexOf(t), 1); aviso('Rompieron un tramo del cerco'); return; } escena.remove(t.g); t.ch.forEach(quitaChoque); activas.splice(activas.indexOf(t), 1); E.tr.splice(E.tr.indexOf(t.d), 1); }
const encendida = t => t.d.k === 'antorcha' && t.d.uso > 0 && (E.t > DIA - 25);

// ---------- mundo a partir de la partida ----------
function verHP() { for (const k in ENT) { const l = tablasP[k], n = Math.ceil(l.length * clamp(E.hp[k] / hpMax(k))); if (k === 'puerta') hojaP.visible = E.hp[k] > 0; else if (k !== 'techo') l.forEach((o, i) => o.visible = i < n); else { const f = clamp(E.hp[k] / hpMax(k)); l.forEach(o => o.visible = o.userData.ord < .35 + f * .65); } } }
function tira(o) { escena.remove(o); o.traverse(x => { if (x.isMesh) x.geometry.dispose(); }); }
function aplica() {
  bichos.forEach(b => tira(b.b.root)); bichos = []; silueta.visible = false; cola = []; proy.forEach(p => escena.remove(p.m)); proy = []; temporal.forEach(p => escena.remove(p.m)); temporal = []; marcas = [];
  while (activas.length) { const t = activas.pop(); escena.remove(t.g); t.ch.forEach(quitaChoque); } const tr = E.tr; E.tr = []; tr.forEach(d => { E.tr.push(d); planta(d); });
  arboles.forEach((a, i) => { const v = !E.arb[a.id]; a.vida = 4; a.c.on = v; pon(a, v); pon(tocones[i], !v); }); rocas.forEach(r => { const v = !E.roc[r.id]; r.vida = 3; r.c.on = v; pon(r, v); }); matas.forEach(m => verMata(m)); ramas.forEach(r => pon(r, !E.ram[r.id]));
  cofre.filter(c => c.marea).forEach(c => { escena.remove(c.g); cofre.splice(cofre.indexOf(c), 1); }); E.marea.forEach(marea); cofre.forEach(c => { c.g.visible = !E.ab.includes(c.id); if (c.ch) c.ch.on = c.g.visible; });
  piezas.forEach(p => p.g.visible = !E.piezas.includes(p.k)); hachaT.visible = !inv('hacha'); arma(E.lv); verHP(); armaCerco(); Sangre.limpia(); E.cad.forEach(Sangre.carga);
  J.x = E.x; J.z = E.z; J.yaw = E.yaw; J.pitch = 0; J.y = suelo(J.x, J.z); mano = inv('hacha') ? 1 : 0; linterna = false; puertaAb = false; nocheActiva = false; quieta = 0; avance = 1; obra && quitaObra(); $('#dolor').style.opacity = 0;
}
function verMata(m) { const f = E.mata[m.id]; pon(m, true); if (f && E.noche < f + 2) { m.im.setMatrixAt(m.i, _m.compose(_v.set(m.x, m.y, m.z), _q.setFromEuler(_e.set(0, m.ry, 0)), _s.set(m.s * .7, m.s * .35, m.s * .7))); } }
function marea(m) { botin(m.id, 'maleta', m.x, m.z, maleta()).marea = 1; }
function guarda(avisa) { cercoA.forEach(t => E.cerco[t.d.i] = t.d.uso); Object.assign(E, { x: J.x, z: J.z, yaw: J.yaw, fecha: Date.now() }); copia = JSON.parse(JSON.stringify(E)); const ok = escribe(Cuenta.clave, copia); Cuenta.guarda(copia, avisa); return ok; }

// ---------- mensajes ----------
let tSub = 0, tAn = 0;
function aviso(t) { const p = document.createElement('p'); p.textContent = t; const a = $('#avisos'); a.append(p); while (a.children.length > 6) a.firstChild.remove(); setTimeout(() => p.remove(), 4000); }
function piensa(t, s = 4.5) { const e = $('#sub'); e.textContent = t; e.style.opacity = 1; tSub = s; }
function anuncio(t, p = '', s = 5) { const e = $('#anuncio'); e.children[0].textContent = t; e.children[1].textContent = p; e.style.opacity = 1; tAn = s; }

// ---------- noche ----------
const lista = n => { if (n <= ULTIMA) return [ORDEN[n - 1]]; const a = floor(hash(n, 3) * 10); return [ORDEN[a], ORDEN[(a + 1 + floor(hash(n, 7) * 8)) % 10]]; };
function anochece() {
  nocheActiva = true; bajas = 0; avance = 1; cola = []; const l = lista(E.noche); l.forEach((k, j) => { for (let i = 0; i < BICHOS[k].num; i++) cola.push({ k, t: 13 + j * 25 + i * 9 }); }); if (E.noche === ULTIMA) cola.push({ k: 'chupacabras', t: 75 }, { k: 'dover', t: 105 });
  llueve = E.noche > 1 && E.noche % 3 === 1 ? 1 : 0; S.aviso(); anuncio(E.noche === ULTIMA ? 'Última noche' : `Noche ${E.noche}`, E.leida === E.noche ? l.map(k => BICHOS[k].pista).join(' ') : 'No leíste el diario. No sabes qué viene.', 8);
}
function aparece(k) {
  const d = BICHOS[k]; let x, z; const lejos = E.lv.cerco ? 19 : 12; for (let i = 0; i < 40; i++) { const a = random() * 6.28, r = 34 + random() * 14; x = J.x + cos(a) * r; z = J.z + sin(a) * r; if (alt(x, z) > .6 && hypot(x, z) > lejos && (i > 25 || !enVista(x, z, .9))) break; } if (alt(x, z) < .3) { const r = 30 / hypot(J.x, J.z); x = J.x * (1 - r); z = J.z * (1 - r); }
  const b = cuerpo(k); b.root.position.set(x, alt(x, z), z); escena.add(b.root); const v = d.vida * DIF[E.dif].v * (E.noche > ULTIMA ? 1 + (E.noche - ULTIMA) * .08 : 1);
  bichos.push({ k, d, b, x, z, y: d.vuela ? 6 : 0, vida: v, vmax: v, est: 'acecha', t: 4 + random() * 5, cd: 0, preso: 0, derr: 0, luz: 0, susto: 0, dentro: false, ang: 0, voz: 1 + random() * 3, giro: random() < .5 ? -1 : 1, sube: 0, ata: 0, piedra: 5, llama: 9, paso: random() < .7 }); S.voz(d.voz[0], 1.6, .8, rel(x, z), d.voz[1]);
}
const rel = (x, z) => { const dx = x - J.x, dz = z - J.z; return { d: hypot(dx, dz), a: Math.atan2(dx, -dz) + J.yaw }; };
function enVista(x, z, medio) { const r = rel(x, z); return abs(Math.atan2(sin(r.a), cos(r.a))) < medio; }
function amanece() {
  nocheActiva = false; llueve = 0; avance = 1; E.noche++; E.t = 0; S.alba(); bichos.forEach(b => { if (b.est !== 'muerto') { b.est = 'huye'; b.t = 9; } }); cola = [];
  if (E.lv.colector) E.colAgua = min(6, E.colAgua + 2 + (E.noche % 3 === 2 ? 2 : 0)); if (E.lv.huerto) E.huerta = 1; E.lena = 0; matas.forEach(verMata); cangrejos.forEach(c => c.on || ponCangrejo(c));
  E.tr.forEach(t => { if (t.k === 'antorcha' && t.uso < 25) t.uso = 0; });
  for (let i = 0; i < 3; i++) { const a = PI / 2 + (random() - .5) * 2.4; let r = 190; while (r > 80 && alt(cos(a) * r, sin(a) * r) < .8) r -= 1; const m = { id: `t${E.noche}-${i}`, x: cos(a) * r, z: sin(a) * r }; E.marea.push(m); marea(m); }
  anuncio('Amanece', E.noche - 1 < ULTIMA ? `Sobreviviste ${E.noche - 1} ${E.noche === 2 ? 'noche' : 'noches'}. La marea trajo maletas a la playa.` : '', 6);
  if (E.radio && E.noche > ULTIMA && !E.final) { E.final = 1; guarda(); final(); return; } if (E.noche === ULTIMA + 1 && !E.radio) piensa('Pasaron las diez noches y nadie sabe que estoy aquí. Necesito esa radio.', 7); guarda(ok => aviso(ok ? 'Guardado en tu cuenta' : 'Sin conexión: guardado solo en este equipo')); if (Cuenta.nombre === '') aviso('Partida guardada');
}

// ---------- criaturas ----------
const ptoEnt = (k, fuera, r) => { const e = ENT[k], o = fuera ? max(.9, r + .12) : -max(.8, r); return [e.x + e.nx * o, e.z + e.nz * o]; };
const abierta = k => E.hp[k] <= 0 || (k === 'puerta' && puertaAb);
function eligeEnt(c) {
  let ks = Object.keys(ENT).filter(k => k !== 'techo' || c.d.vuela); const ab = ks.filter(abierta); if (ab.length) ks = ab; else if (c.d.entra === 'techo' && c.d.vuela) return 'techo'; else if (c.d.entra === 'vent') ks = ['ventE', 'ventO'];
  return ks.sort((a, b) => hypot(ENT[a].x - c.x, ENT[a].z - c.z) - hypot(ENT[b].x - c.x, ENT[b].z - c.z))[0];
}
function cruzaCab(ax, az, bx, bz) { const w = CW + .5, d = CD + .5; let t0 = 0, t1 = 1; for (const [a, v, m] of [[ax, bx - ax, w], [az, bz - az, d]]) { if (abs(v) < 1e-6) { if (abs(a) > m) return false; continue; } let p = (-m - a) / v, q = (m - a) / v; if (p > q) [p, q] = [q, p]; t0 = max(t0, p); t1 = min(t1, q); if (t0 >= t1) return false; } return true; }
const enCerco = (x, z) => abs(x) < CER.x && z > CER.n && z < CER.s;
function ruta(c, gx, gz) { if (E.lv.cerco && c.paso && c.est === 'caza' && !c.dentro && !c.aire && !c.d.flota) { const a = enCerco(c.x, c.z), b = enCerco(gx, gz); if (a !== b) { const p = PORTON.slice().sort((p, q) => hypot(p[0] - c.x, p[1] - c.z) - hypot(q[0] - c.x, q[1] - c.z))[0]; [gx, gz] = [p[0], p[1] + (p[1] > 0 ? -1 : 1) * (b ? 1 : -1)]; if (b && abs(c.x) > CER.x && c.z < CER.s && c.z > CER.n) { gx = sign(c.x) * (CER.x + 2); gz = p[1] + sign(p[1]) * 1.6; } } }
  if (c.dentro || c.aire || !cruzaCab(c.x, c.z, gx, gz)) return [gx, gz]; let m = 1e9, q = [gx, gz]; const w = CW + 1.5, d = CD + 1.5; for (const [x, z] of [[w, d], [w, -d], [-w, d], [-w, -d]]) { const l = hypot(x - c.x, z - c.z); if (l < .5 || cruzaCab(c.x, c.z, x, z)) continue; const t = l + hypot(gx - x, gz - z) + (cruzaCab(x, z, gx, gz) ? 9 : 0); if (t < m) { m = t; q = [x, z]; } } return q; }
function hiere(c, n, tipo) {
  if (c.est === 'muerto') return; if (c.d.debil === tipo) n *= tipo === 'fuego' ? 3 : 2; c.vida -= n; c.rojo = .15; if (tipo !== 'arde') { S.carne(); const p = c.b.root.position, h = hypot(c.x - J.x, c.z - J.z) || 1, dx = (c.x - J.x) / h, dz = (c.z - J.z) / h, mia = tipo === 'golpe' || tipo === 'lanza'; c.b.dolor = 1; c.b.lado = random() < .5 ? -1 : 1; c.freno = .22; Sangre.salpica(p.x - (mia ? dx * c.d.r * .5 : 0), p.y + (mia ? min(c.d.alto * .6, 1.5) : c.d.alto * .3), p.z - (mia ? dz * c.d.r * .5 : 0), mia ? dx * .7 : 0, mia ? dz * .7 : 0, c.k, min(26, 8 + n * .3)); if (mia && !c.dentro && c.d.num > 1) { c.x += dx * .25; c.z += dz * .25; } S.voz(c.d.voz[0] * 1.3, .5, .6, rel(c.x, c.z), c.d.voz[1]); }
  if (c.est === 'acecha') c.est = 'caza'; if (!c.huyo && c.vida < c.vmax * .45 && c.vida > 0 && !c.dentro && !c.preso && c.d.num === 1) { c.huyo = 1; c.est = 'acecha'; c.t = 10; aviso(`${c.d.n} retrocede`); } if (c.vida <= 0) { c.est = 'muerto'; c.fuera = 1; c.b.mats.forEach(m => m.emissive.setHex(0)); Sangre.muerto(c); bajas++; S.voz(c.d.voz[0] * 1.6, 2, 1, rel(c.x, c.z), c.d.voz[1], .5); sube('cordura', 12); piensa(`${c.d.n}: no volverá a levantarse.`); }
}
const apunta = (c, ang, lej) => { const p = c.b.root.position; _v.set(p.x - camara.position.x, p.y + c.d.alto * .55 - camara.position.y, p.z - camara.position.z); const l = _v.length(); if (l > lej) return false; camara.getWorldDirection(_s); return _s.dot(_v.divideScalar(l)) > cos(ang + .35 / max(l, 1)); };
const farolOn = () => E.lv.faroles && E.t > DIA - 25; const hayLuz = () => linterna || farolOn() || E.lena > 0 || activas.some(encendida) || proy.some(p => p.t === 'bengala');

function bichoUp(c, dt) {
  if (c.est === 'muerto') return; const d = c.d, r = c.b.root, dif = DIF[E.dif]; c.rojo = max(0, (c.rojo || 0) - dt); c.b.mats.forEach(m => m.emissive.setHex(c.rojo ? 0x8a1a0c : m.userData.em || 0));
  if (c.est === 'muerto') return;
  c.cd -= dt; c.preso = max(0, c.preso - dt); c.freno = max(0, (c.freno || 0) - dt); c.derr = max(0, c.derr - dt); c.susto = max(0, c.susto - dt); c.sube = max(0, c.sube - dt); c.aire = !!d.vuela && !c.derr && !c.dentro;
  const pin = dentro(J.x, J.z), dx = J.x - c.x, dz = J.z - c.z, dist = hypot(dx, dz), igual = pin === c.dentro, q = rel(c.x, c.z);
  if ((c.voz -= dt) < 0) { c.voz = 4 + random() * 6; S.voz(d.voz[0] * (.85 + random() * .3), .8 + random() * .9, .55, q, d.voz[1]); }
  if (!E.vis.includes(c.k) && dist < 20 && enVista(c.x, c.z, .6) && c.est !== 'acecha') { E.vis.push(c.k); anuncio(d.n, 'Nueva entrada en el diario', 4); }
  c.b.mira = igual ? Math.atan2(sin(Math.atan2(dx, dz) - r.rotation.y), cos(Math.atan2(dx, dz) - r.rotation.y)) : 0; c.b.miraY = igual ? Math.atan2(J.y + 1.4 - r.position.y - d.alto * .8, max(dist, .8)) : 0; c.b.agacha = c.est === 'cruza' ? 1 : c.dentro && d.alto > 2.2 ? .9 : 0; if (c.est !== 'cruza' && c.vida < c.vmax * .6 && (c.gotea = (c.gotea || 0) - dt) < 0) { c.gotea = .5 + random() * .7; if (c.y < 7) Sangre.mancha(c.x + random() * .4 - .2, c.z + random() * .4 - .2, .06 + random() * .1, c.k); }
  if (c.est === 'cruza') { c.t += dt * 1.25; const t = min(1, c.t), a = c.de, b = c.a; c.x = mix(a[0], b[0], t); c.z = mix(a[1], b[1], t); r.position.set(c.x, mix(a[2], b[2], t) + (c.ent === 'puerta' || c.ent === 'techo' ? 0 : sin(t * PI) * .8), c.z); if (t >= 1) { c.est = 'caza'; c.dentro = !c.dentro; c.ent = null; c.y = 0; } anima(c.b, dt, d.vel, false, false); return; }

  let gx = J.x, gz = J.z, vel = d.vel, quieto = false, alto = 0;
  if (c.est === 'huye') { c.t -= dt; const l = hypot(c.x, c.z) || 1; gx = c.x / l * 200; gz = c.z / l * 200; vel = d.vel * 1.3; alto = 9; if (c.dentro) { c.dentro = false; c.z = CD + 1; c.x = 0; } if (c.t < 0) { estallido(r.position.x, r.position.y + 1, r.position.z, 0x1a211e, 8, 1.5); tira(r); c.fuera = 1; return; } }
  else if (c.susto > 0) { gx = c.x - dx * 4; gz = c.z - dz * 4; alto = 8; vel *= 1.3; }
  else if (c.est === 'acecha') { c.t -= dt; const a = Math.atan2(c.z - J.z, c.x - J.x) + c.giro * .35, l = 23; gx = J.x + cos(a) * l; gz = J.z + sin(a) * l; vel *= .65; alto = 7; if (pin && !d.vuela && !d.flota && c.k !== 'dueno' && c.espia !== 0) { if (c.espia === undefined) c.espia = random() < .75 ? (random() < .5 ? 'ventE' : 'ventO') : 0; if (c.espia) { [gx, gz] = ptoEnt(c.espia, true, d.r); vel *= .8; c.t = max(c.t, .1); if (hypot(gx - c.x, gz - c.z) < .7) { quieto = true; c.ang = Math.atan2(J.x - c.x, J.z - c.z); c.mirando = (c.mirando || 0) + dt; if (c.mirando < dt * 1.5) S.soplo(320, 1.6, .5, q, 'bandpass', 180); if (c.mirando > 4.5) { c.espia = 0; c.t = 1.2; } } } } if (c.t < 0 && !(c.k === 'polilla' && !hayLuz())) c.est = 'caza'; if (c.k === 'polilla' && c.t < -40 && dist < 3) c.est = 'caza'; }
  else {
    if (c.k === 'polilla' && !hayLuz()) { c.est = 'acecha'; c.t = 3; return; }
    const ant = c.k === 'polilla' && !c.dentro && activas.filter(encendida).sort((a, b) => hypot(a.d.x - c.x, a.d.z - c.z) - hypot(b.d.x - c.x, b.d.z - c.z))[0];
    if (ant) { gx = ant.d.x; gz = ant.d.z; alto = hypot(gx - c.x, gz - c.z) < 8 ? 1.6 : 6; if (hypot(gx - c.x, gz - c.z) < 1.3 && c.cd <= 0) { c.cd = 2; c.b.golpeT = .6; ant.d.uso = max(0, ant.d.uso - 90); S.golpe(rel(gx, gz)); if (!ant.d.uso) aviso('Apagó una antorcha'); } }
    else if (!igual) {
      if (!c.ent || (!abierta(c.ent) && (c.rev = (c.rev || 0) - dt) < 0)) { c.ent = eligeEnt(c); c.rev = 4; }
      const e = c.ent; [gx, gz] = ptoEnt(e, !c.dentro, d.r); alto = e === 'techo' ? 4.4 : hypot(gx - c.x, gz - c.z) < 5 ? .3 : 5; if (e === 'techo' && c.dentro) c.ent = 'puerta';
      if (hypot(gx - c.x, gz - c.z) < .75 && (!c.aire || abs(c.y - alto) < 1.2)) {
        quieto = true; c.asedio = (c.asedio || 0) + dt; if (!abierta(e) && !c.dentro && c.asedio > 20) { c.asedio = 0; c.est = 'acecha'; c.t = 9 + random() * 8; c.giro *= -1; c.ent = null; S.voz(d.voz[0] * .8, 1.6, .7, q, d.voz[1]); return; } if (abierta(e)) { const s = ptoEnt(e, c.dentro, d.r); c.de = [c.x, c.z, r.position.y]; c.a = [s[0], s[1], c.dentro ? alt(s[0], s[1]) : PISO]; c.est = 'cruza'; c.t = 0; c.b.root.rotation.y = Math.atan2(s[0] - c.x, s[1] - c.z); if (!c.dentro) { piensa('Está adentro.', 3); S.voz(d.voz[0] * 1.5, 1.2, .9, rel(c.x, c.z), d.voz[1]); } return; }
        if (c.cd <= 0 && !c.preso) { c.cd = 1.5 + random() * .5; c.b.golpeT = .6; golpeaEnt(e, d.golpe * dif.d * (d.temeFuego && E.lena > 0 ? .5 : 1)); } if (e !== 'techo') c.ang = Math.atan2(ENT[e].x - c.x + (ENT[e].nx ? 0 : 0), ENT[e].z - c.z);
      }
    } else { if (c.aire) alto = dist < 8 && !c.sube ? .4 : 5; c.ent = null; }
    if (d.tira && !pin && !c.dentro && dist > 8 && dist < 26 && (c.piedra -= dt) < 0) { c.piedra = 6; c.b.golpeT = .6; lanza('piedra', c.x, r.position.y + 2.4, c.z, dx / dist * 15, 3.5 + dist * .08, dz / dist * 15); }
    if (d.imita && (c.llama -= dt) < 0) { c.llama = 14 + random() * 10; S.llamado(q); if (dist > 6) piensa(['«¡Ayuda! ¡Soy del avión, estoy herido!»', '«Abre. Hace frío aquí afuera.»', '«Asiento 18A... te estuve buscando.»', '«Ya llegaron a rescatarnos. Sal.»'][floor(random() * 4)], 4); }
  }
  // rasgos
  const mirado = igual && dist < 30 && enVista(c.x, c.z, .62); if (d.timido && mirado && c.est === 'caza') quieto = true, c.helado = 1; else c.helado = 0;
  if (d.odiaLuz && linterna && igual && c.est === 'caza' && !c.susto && apunta(c, .22, 22)) { if ((c.luz += dt) > 1.1) { c.luz = 0; c.susto = 5; S.voz(600, .9, .8, q, 60); hiere(c, 12, 'luz'); } } else c.luz = max(0, c.luz - dt * .5);
  if (d.mirada && igual && c.est !== 'huye' && dist < 20 && apunta(c, .3, 20)) { sube('cordura', -8 * dt); lento = .4; }
  if (d.gas && dist < 6.5 && c.est === 'caza') { lastima(2.4 * dt * dif.d, c, true); sube('cordura', -1.2 * dt); if (random() < dt * 5) nube(J.x + random() * 3 - 1.5, J.y + .5, J.z + random() * 3 - 1.5, 0x6b8a55, 2, 2, .3, .3); }
  // movimiento
  if (c.preso) quieto = true; const [rx, rz] = ruta(c, gx, gz), mx = rx - c.x, mz = rz - c.z, l = hypot(mx, mz), al = d.golpe > 40 ? 2.5 : 1.75; let v = 0;
  if (igual && c.est === 'caza' && !c.susto && !(c.k === 'polilla' && activas.some(encendida) && !c.dentro) && dist < al && c.y < 1.6) { quieto = true; c.ang = Math.atan2(dx, dz); if (c.cd <= 0 && !c.helado) { c.cd = 1.5; c.ata = .32; c.b.golpeT = .6; S.voz(d.voz[0] * 1.4, .4, .6, q, d.voz[1]); } }
  if (c.ata > 0 && (c.ata -= dt) <= 0 && dist < al + .45 && igual) { lastima(d.dano * dif.d, c); if (d.vuela) c.sube = 3; }
  if (!quieto && l > .15) { v = vel * (c.lodo > 0 ? .45 : 1) * (c.freno > 0 ? .15 : 1) * (c.k === 'invunche' ? .55 + abs(sin(c.b.fase * PI)) * .9 : 1); c.ang = Math.atan2(mx, mz); let s = min(l, v * dt); c.x += mx / l * s; c.z += mz / l * s; }
  c.lodo = max(0, (c.lodo || 0) - dt);
  if (!c.aire && !d.flota) { const t = !c.dentro && c.est !== 'huye' && empuja(c, d.r * .7); if (t && c.est === 'caza') { if (t.tr && c.cd <= 0) { c.cd = 1.4; c.b.golpeT = .6; t.tr.d.uso -= d.golpe; S.golpe(q); if (t.tr.d.uso <= 0) { S.rompe(q); arranca(t.tr); } } else if (!t.tr) { const g = c.ang + c.giro * 1.3; c.x += sin(g) * v * dt * .8; c.z += cos(g) * v * dt * .8; if (random() < dt * .4) c.giro *= -1; } } }
  if (d.temeFuego && c.est === 'caza' && !c.dentro) for (const t of activas) if (encendida(t)) { const ex = c.x - t.d.x, ez = c.z - t.d.z, h = hypot(ex, ez) || 1; if (h < 3.6) { c.x = t.d.x + ex / h * 3.6; c.z = t.d.z + ez / h * 3.6; t.d.uso = max(0, t.d.uso - 14 * dt); hiere(c, 4 * dt, 'arde'); } }
  if (c.dentro) { c.x = clamp(c.x, -CW + .3 + d.r * .5, CW - .3 - d.r * .5); c.z = clamp(c.z, -CD + .3 + d.r * .5, CD - .3 - d.r * .5); }
  else if (!c.aire) { const w = CW + d.r * .8, h = CD + d.r * .8; if (abs(c.x) < w && abs(c.z) < h) { if (w - abs(c.x) < h - abs(c.z)) c.x = w * (c.x < 0 ? -1 : 1); else c.z = h * (c.z < 0 ? -1 : 1); } }
  c.y += clamp((c.aire ? alto : 0) - c.y, -7 * dt, 5 * dt); if (d.vuela && !c.aire && c.y < .1) c.y = 0;
  const sy = c.dentro ? PISO : suelo(c.x, c.z); r.position.set(c.x, (hypot(c.x, c.z) < 6 && c.aire ? max(sy, CY) : sy) + c.y, c.z); let da2 = c.ang - r.rotation.y; da2 = Math.atan2(sin(da2), cos(da2)); r.rotation.y += da2 * min(1, dt * 8); c.b.giro = da2 * 2.2; if (!c.helado) anima(c.b, dt, v, c.aire && c.y > .8, c.preso > 0);
  // trampas
  if (c.est !== 'huye' && !c.dentro) for (const t of activas) trampaVs(t, c, dt);
}
function trampaVs(t, c, dt) {
  const k = t.d.k, h = hypot(t.d.x - c.x, t.d.z - c.z), q = rel(t.d.x, t.d.z), suelto = c.y < 1 && !c.d.flota; if (h > 4) return;
  if (k === 'fuego') { if (t.arde > 0) { if (h < 2 && c.y < 2) { hiere(c, 13 * dt, c.d.debil === 'fuego' ? 'fuego' : 'arde'); } } else if (t.d.uso > 0 && h < 1.6 && c.y < 1.8) { t.d.uso = 0; t.arde = 8; S.fuego(q); } return; }
  if (t.d.uso <= 0) return;
  if (k === 'latas' && h < 1.5 && c.y < 2.5) { t.d.uso = 0; aspecto(t); S.latas(q); marcas.push({ x: t.d.x, z: t.d.z, t: 14 }); aviso('¡Sonaron las latas!'); }
  if (k === 'red' && c.d.vuela && c.aire && h < 3.6 && c.y < 5.5) { t.d.uso = 0; aspecto(t); c.derr = 7; c.preso = 5; S.soplo(500, .5, .6, q); hiere(c, 15, 'red'); aviso(`La red atrapó a: ${c.d.n}`); }
  if (!suelto) return;
  if (k === 'estacas' && h < 1.25 && !(t.esp > 0)) { t.esp = 1.4; t.d.uso--; c.lodo = 1.6; hiere(c, 24, 'estaca'); if (!t.d.uso) { aspecto(t); aviso('Unas estacas se rompieron'); } }
  if (k === 'cepo' && h < 1) { t.d.uso = 0; aspecto(t); S.metal(q); hiere(c, 52, 'cepo'); if (!c.d.sinLazo) c.preso = 4; }
  if (k === 'lazo' && h < 1 && !c.d.sinLazo) { t.d.uso = 0; aspecto(t); S.soplo(900, .3, .5, q); c.preso = 6; aviso('Algo cayó en un lazo'); }
}
function golpeaEnt(k, n) {
  const e = ENT[k], q = rel(e.x, e.z); n *= [1, .85, .7, .55][E.lv.paredes]; E.hp[k] = max(0, E.hp[k] - n); S.golpe(q); if (q.d < 7) sacude = max(sacude, .25); estallido(e.x + e.nx * .2, CY + (k === 'techo' ? 3.6 : 1.6), e.z + e.nz * .2, 0x7a6448, 4, .7); verHP();
  if (E.hp[k] <= 0) { S.rompe(q); anuncio(k === 'puerta' ? 'Rompió la puerta' : k === 'techo' ? 'Rompió el techo' : `Rompió la ${e.n}`, '', 2.5); }
}

// ---------- jugador ----------
function lastima(n, c, suave_) { if (modo !== 'juego') return; E.st.salud -= n; if (!suave_) { sacude = .7; $('#dolor').style.opacity = .9; S.carne(); sube('cordura', -5); } else $('#dolor').style.opacity = max(+$('#dolor').style.opacity, .35); if (E.st.salud <= 0) muere(c); }
let verdugo = null;
function muere(c) { if (modo !== 'juego') return; E.st.salud = 0; modo = 'muerte'; quieta = 0; verdugo = c; $('#hud').hidden = true; S.susto(); if (c && c.b) { c.b.golpeT = .6; } const grita = c && c.d && op.sustos; if (grita) { const e = $('#cara'); setTimeout(() => { if (modo !== 'muerte') return; e.style.backgroundImage = `url(${retrato(c.k)})`; e.classList.add('grito'); e.style.opacity = 1; S.susto(); }, 850); setTimeout(() => { e.classList.remove('grito'); e.style.opacity = 0; }, 1650); } setTimeout(() => { $('#negro').style.opacity = 1; }, c ? (grita ? 1450 : 1500) : 700); setTimeout(() => { suelta(); $('#hud').hidden = true; pantalla('La isla ganó', (c && c.d ? `${c.d.n}, noche ${E.noche}. ` : c ? c + ' ' : '') + 'El diario ya tenía escrita esta página.', [['Volver al último amanecer', () => { E = copia ? completa(copia) : nuevo(); entra(); }], ['Portada', portada]]); }, c ? 2700 : 1800); }
function caja2(p, b, r) { const x = clamp(p.x, b[0], b[1]), z = clamp(p.z, b[2], b[3]), dx = p.x - x, dz = p.z - z, d = hypot(dx, dz); if (d >= r) return; if (d < 1e-5) { const l = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], i = l.indexOf(min(...l)); if (i < 2) p.x = i ? b[1] + r : b[0] - r; else p.z = i > 2 ? b[3] + r : b[2] - r; return; } p.x = x + dx / d * r; p.z = z + dz / d * r; }
function mueve(dt) {
  let fx = (tec.KeyD || tec.ArrowRight ? 1 : 0) - (tec.KeyA || tec.ArrowLeft ? 1 : 0) + joy.x, fz = (tec.KeyS || tec.ArrowDown ? 1 : 0) - (tec.KeyW || tec.ArrowUp ? 1 : 0) + joy.y; const l = hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
  const quiere = (tec.ShiftLeft || tec.ShiftRight || corre || joy.lejos) && l > .2; if (quiere && E.st.energia > 1 && !J.cansado) { sube('energia', -14 * dt); if (E.st.energia < 2) J.cansado = 1; } else sube('energia', (l > .2 ? 9 : 15) * dt * (E.st.hambre < 10 || E.st.sed < 10 ? .4 : 1)); if (E.st.energia > 25) J.cansado = 0;
  const agua = alt(J.x, J.z) < -.25 && !dentro(J.x, J.z), v = (quiere && !J.cansado ? 6.1 : 3.7) * lento * (agua ? .55 : 1), s = sin(J.yaw), c = cos(J.yaw), k = min(1, dt * 10);
  J.vx = mix(J.vx || 0, (fx * c + fz * s) * v, k); J.vz = mix(J.vz || 0, (-fx * s + fz * c) * v, k); const ox = J.x, oz = J.z; J.x += J.vx * dt; J.z += J.vz * dt;
  empuja(J, .35); if (hypot(J.x, J.z) < 9) { for (const m of muros) caja2(J, m, .32); for (const m of muebles) caja2(J, m, .25); if (!puertaAb && E.hp.puerta > 0) caja2(J, PUERTA_CAJA, .32); }
  if (alt(J.x, J.z) < -1.15) { J.x = ox; J.z = oz; if (!J.avMar) { J.avMar = 1; piensa('Hay algo enorme moviéndose bajo el agua. No voy a nadar.'); setTimeout(() => J.avMar = 0, 15000); } }
  const g = suelo(J.x, J.z); J.vy -= 15 * dt; J.y += J.vy * dt; if (J.y <= g || (J.vy <= 0 && J.y - g < .3)) { J.y = J.y < g ? mix(J.y, g, min(1, dt * 14)) : g; if (g - J.y > .8) J.y = g; J.vy = 0; J.suelo = true; } else J.suelo = false;
  if (tec.Space && J.suelo) { J.vy = 5; J.suelo = false; tec.Space = false; }
  J.vel = hypot(J.x - ox, J.z - oz) / max(dt, .001); if ((paso += J.vel * dt) > 2.1 && J.suelo) { paso = 0; agua ? S.soplo(1400, .25, .12, null, 'bandpass', 500) : S.paso(dentro(J.x, J.z)); }
}
const REACH = [1.7, 2.5, 3.5, 0], DANO = [7, 26, 40, 0];
function golpea() {
  if (modo !== 'juego' || despertar > 0) return; if (obra) return ponObra(); if (tGolpe > 0) return;
  if (mano === 3) { if (!inv('bala')) { aviso('Sin bengalas'); return; } E.inv.bala--; tGolpe = 1; tSwing = .3; S.fuego(); S.tono(300, .3, .3, 'square', 80); camara.getWorldDirection(_v); const p = camara.position; lanza('bengala', p.x + _v.x, p.y + _v.y - .1, p.z + _v.z, _v.x * 30, _v.y * 30 + 1.2, _v.z * 30); return; }
  if (E.st.energia < 6) { aviso('Sin aliento'); return; } sube('energia', -6); tGolpe = mano === 2 ? .75 : .62; tSwing = .4; S.aire(); golpeListo = .16;
}
function impacta() {
  const R0 = REACH[mano]; let m = null, md = 99; for (const c of bichos) if (c.est !== 'muerto' && c.est !== 'cruza' && c.dentro === dentro(J.x, J.z)) { const h = hypot(c.x - J.x, c.z - J.z); if (h < R0 + c.d.r * .5 && c.y < 2.2 && enVista(c.x, c.z, TACTIL ? .95 : .6) && h < md) { md = h; m = c; } } if (m) { hiere(m, mano === 1 && inv('filo') ? 42 : DANO[mano], mano === 2 ? 'lanza' : 'golpe'); return; }
  for (const c of cangrejos) if (c.on && hypot(c.x - J.x, c.z - J.z) < R0) { atrapa(c); return; }
  const cerca = l => { let b = null, bd = 2.7; for (const o of l) { if (!o.c.on) continue; const h = hypot(o.x - J.x, o.z - J.z) - o.c.r + .3; if (h < bd && enVista(o.x, o.z, TACTIL ? .8 : .55)) { bd = h; b = o; } } return b && { o: b, d: bd }; };
  const a = cerca(arboles), r = cerca(rocas); if (a && (!r || a.d <= r.d)) tala(a.o); else if (r) pica(r.o);
}
function tala(a) {
  if (mano !== 1) { S.soplo(500, .1, .3); aviso('Necesitas el hacha en la mano'); return; } S.hacha(); sacude = max(sacude, .08); estallido(a.x + (J.x - a.x) * .3, J.y + 1.2, a.z + (J.z - a.z) * .3, 0xc9a56b, 3, .25); a.vida -= inv('filo') ? 2 : 1; if (a.vida > 0) return;
  E.arb[a.id] = 1; a.c.on = false; pon(a, false); pon(tocones[a.id], true); const m = new T.Mesh(a.im.geometry, mVeg); m.position.set(a.x, a.y, a.z); m.scale.set(a.s, a.sy, a.s); m.castShadow = true; const g = Math.atan2(a.x - J.x, a.z - J.z); m.rotation.order = 'YXZ'; m.rotation.y = g; escena.add(m); temporal.push({ m, t: 0, f(o, dt) { o.t += dt; m.rotation.x = min(PI / 2, o.t * o.t * 1.3); if (m.rotation.x >= PI / 2 && !o.ya) { o.ya = 1; S.golpe(rel(a.x, a.z)); sacude = .3; estallido(a.x + sin(g) * 4, a.y + .6, a.z + cos(g) * 4, 0x6f6a55, 9, 2.4); } return o.t > 2.6; } });
  da('madera', a.tipo === 'seco' ? 4 : 6); if (a.tipo === 'palma') { da('coco', 2); da('fibra', 1); } else if (random() < (a.tipo === 'pino' ? .75 : .35)) da('resina', 1 + (random() < .4)); if (E.lv.taller === 0 && inv('madera') < 9 && !E.tr.length) piensa('Con madera puedo reparar la cabaña y poner trampas.');
}
function pica(r) { if (mano !== 1) { aviso('Necesitas el hacha en la mano'); return; } S.piedra(); estallido(r.x + (J.x - r.x) * .5, r.y + .5, r.z + (J.z - r.z) * .5, 0x9a988e, 3, .25); r.vida -= inv('filo') ? 2 : 1; if (r.vida > 0) return; E.roc[r.id] = 1; r.c.on = false; pon(r, false); estallido(r.x, r.y + .3, r.z, 0x8b897f, 8, 1); da('piedra', 3 + floor(r.s * 1.5)); }
function atrapa(c) { c.on = false; c.g.visible = false; S.toma(); da('cangrejo', 1); }
function lanza(t, x, y, z, vx, vy, vz) { const m = t === 'piedra' ? new T.Mesh(geoRoca, mPlano) : new T.Mesh(new T.IcosahedronGeometry(.08, 1), new T.MeshBasicMaterial({ color: 0xff5a3a, fog: false })); if (t === 'piedra') m.scale.setScalar(.38); m.position.set(x, y, z); escena.add(m); proy.push({ t, m, x, y, z, vx, vy, vz, v: t === 'piedra' ? 4 : 9 }); }
function proyUp(p, dt) {
  p.v -= dt; if (!p.quieto) { p.vy -= (p.t === 'piedra' ? 9 : 5) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < suelo(p.x, p.z) + .1) { if (p.t === 'piedra') { S.golpe(rel(p.x, p.z)); estallido(p.x, p.y, p.z, 0x7b7a70, 6, .8); p.v = 0; } p.quieto = 1; p.y = suelo(p.x, p.z) + .12; } }
  if (p.t === 'piedra' && !p.quieto && hypot(p.x - J.x, p.z - J.z) < .7 && abs(p.y - J.y - 1) < 1.1) { lastima(16 * DIF[E.dif].d, bichos[0]); p.v = 0; }
  if (p.t === 'bengala') { if (!p.quieto && !p.dado) for (const c of bichos) if (c.est !== 'muerto' && hypot(p.x - c.x, p.z - c.z) < c.d.r + .7 && abs(p.y - c.b.root.position.y - c.d.alto * .5) < c.d.alto * .7) { p.dado = 1; hiere(c, c.d.debil === 'fuego' ? 65 : 125, 'fuego'); p.vx = p.vz = 0; S.fuego(rel(p.x, p.z)); break; } if (random() < dt * 25) nube(p.x, p.y + .1, p.z, 0xff6a50, .6, 1, 1.4, .5, 1); }
  p.m.position.set(p.x, p.y, p.z); p.m.rotation.x += dt * 7; if (p.v <= 0) { escena.remove(p.m); return true; }
}

// ---------- usar cosas ----------
const LOOT = { maleta: [['venda', .35, 1], ['agua', .5, 1], ['lata', .4, 1], ['fibra', .6, 3], ['pila', .35, 1], ['chatarra', .5, 2]], cajon: [['lata', .7, 2], ['resina', .6, 3], ['chatarra', .7, 4], ['venda', .4, 1], ['bala', .5, 2], ['pila', .4, 1], ['madera', .5, 4]], chatarra: [['chatarra', 1, 3]] };
function abre(c) { E.ab.push(c.id); c.g.visible = false; if (c.ch) c.ch.on = false; S.toma(); let algo = 0; for (const [k, p, n] of LOOT[c.tipo]) if (random() < p) { da(k, c.tipo === 'chatarra' ? 2 + (random() < .5) : 1 + floor(random() * n)); algo = 1; } if (!algo) da('fibra', 2); if (c.id === 'k0') { da('pistola', 1); da('bala', 2); piensa('Una pistola de bengalas. Tecla 3.'); } if (c.id === 'm0' || (E.ab.filter(i => /^m/.test(i)).length === 1 && !E.linterna)) { E.linterna = 1; piensa(TACTIL ? 'Una linterna. Todavía funciona.' : 'Una linterna. Todavía funciona: tecla F.'); } }
function opciones() { // devuelve todo lo usable cerca: punto, texto, acción
  const L = [], cerca = (x, z, r = 2.7) => hypot(x - J.x, z - J.z) < r, on = (x, y, z, txt, f) => L.push({ x, y, z, txt, f });
  for (const c of cofre) if (c.g.visible && cerca(c.x, c.z)) on(c.x, c.y, c.z, c.tipo === 'chatarra' ? 'Recoger chatarra' : c.tipo === 'maleta' ? 'Abrir maleta' : 'Abrir cajón', () => abre(c));
  for (const q of Sangre.cads) if (q.d.boton && q.s > 1.2 && cerca(q.d.x, q.d.z, 2.6)) on(q.d.x, q.piso + .3, q.d.z, `Arrancar colmillos: ${BICHOS[q.d.k].n}`, () => { q.d.boton = 0; S.carne(); da('colmillo', 1 + (BICHOS[q.d.k].vida > 150)); da('resina', 1 + floor(random() * 2)); Sangre.salpica(q.d.x, q.piso + .3, q.d.z, 0, 0, q.d.k, 6); });
  for (const n of notas) if (cerca(n.x, n.z)) on(n.x, n.y, n.z, 'Leer', () => { if (!E.notas.includes(n.k)) E.notas.push(n.k); S.toma(); abrePanel('diario'); });
  for (const p of piezas) if (p.g.visible && cerca(p.x, p.z)) on(p.x, p.y, p.z, `Tomar pieza de radio: ${PIEZA[p.k].toLowerCase()}`, () => { E.piezas.push(p.k); p.g.visible = false; S.hecho(); piensa(E.piezas.length < 4 ? `${PIEZA[p.k]}. ${4 - E.piezas.length} ${E.piezas.length === 3 ? 'pieza' : 'piezas'} más y la radio podría funcionar.` : 'Son todas. Tengo que volver a la cabaña.'); });
  for (const m of matas) if (cerca(m.x, m.z, 2.2) && !(E.mata[m.id] && E.noche < E.mata[m.id] + 2)) on(m.x, m.y + .5, m.z, m.baya ? 'Recoger bayas y fibra' : 'Recoger fibra', () => { E.mata[m.id] = E.noche; verMata(m); S.soplo(2500, .25, .15); if (m.baya) { da('bayas', 2 + (random() < .5)); da('fibra', 1); } else da('fibra', 3); });
  for (const m of ramas) if (!E.ram[m.id] && cerca(m.x, m.z)) on(m.x, m.y + .1, m.z, 'Recoger ramas', () => { E.ram[m.id] = 1; pon(m, false); S.toma(); da('madera', 2); });
  for (const c of cangrejos) if (c.on && cerca(c.x, c.z, 2)) on(c.x, alt(c.x, c.z) + .1, c.z, 'Atrapar cangrejo', () => atrapa(c));
  if (cerca(POZO.x, POZO.z, 2.6)) on(POZO.x, CY + .8, POZO.z, 'Beber del pozo y llenar una botella', () => { sube('sed', 45); S.soplo(900, .4, .2, null, 'bandpass', 400); if (inv('agua') < 3) da('agua', 1); });
  if (!inv('hacha') && cerca(-3, 7)) on(-3, CY + .9, 7, 'Tomar el hacha', () => { da('hacha', 1); mano = 1; hachaT.visible = false; S.hecho(); piensa('Con esto puedo talar. Clic para golpear.'); });
  for (const t of activas) if (cerca(t.d.x, t.d.z, 2.4)) { const y = t.g.position.y + .4, k = t.d.k, n = TRAMPAS[k].n.toLowerCase(); if (k === 'antorcha' && t.d.uso < 120) on(t.d.x, y + 1, t.d.z, 'Recargar antorcha (1 resina)', () => { if (!inv('resina')) return aviso('Falta resina'); E.inv.resina--; t.d.uso = 200; S.fuego(); }); else if (t.d.uso <= 0 && t.arde <= 0) on(t.d.x, y, t.d.z, `Rearmar ${n}${k === 'estacas' ? ' (2 madera)' : k === 'fuego' ? ' (2 resina)' : ''}`, () => { const c = k === 'estacas' ? { madera: 2 } : k === 'fuego' ? { resina: 2 } : {}; if (!tiene(c)) return aviso('Faltan materiales'); gasta(c); t.d.uso = TRAMPAS[k].uso; aspecto(t); S.hecho(); }); else on(t.d.x, y, t.d.z, `Desmontar ${n}`, () => { const c = TRAMPAS[k].c, m = Object.keys(c)[0]; arranca(t); da(m, Math.ceil(c[m] / 2)); }); }
  if (hypot(J.x, J.z) < 10) {
    if (E.hp.puerta > 0 && cerca(0, CD, 2.4)) on(puertaAb ? -.6 : 0, CY + 1.4, puertaAb ? CD - .5 : CD, puertaAb ? 'Cerrar la puerta' : 'Abrir la puerta', () => { puertaAb = !puertaAb; S.puerta(puertaAb); });
    if (E.lv.colector && E.colAgua && cerca(-5.2, 2)) on(-5.2, CY + 1, 2, `Tomar agua de lluvia (${E.colAgua})`, () => { da('agua', E.colAgua); E.colAgua = 0; }); if (E.lv.huerto && E.huerta && cerca(-6, -3, 3.2)) on(-6, CY + .4, -3, 'Cosechar el huerto', () => { E.huerta = 0; da('bayas', 5); da('fibra', 2); });
  }
  if (dentro(J.x, J.z)) {
    on(1.8, CY + 1.15, -2.35, E.leida === E.noche ? 'Abrir el diario' : 'Leer la página de hoy en el diario', () => { E.leida = E.noche; S.toma(); abrePanel('diario'); });
    on(2.6, CY + 1.3, -2.5, E.radio ? 'Escuchar la radio' : `Radio rota (${E.piezas.length}/4 piezas)`, () => { S.radio(); if (E.radio) return piensa(E.noche <= ULTIMA ? '«...al amanecer después de la décima noche... resista...»' : '«...helicóptero en camino... al amanecer...»', 6); if (E.piezas.length < 4) return piensa('Le falta: ' + Object.keys(PIEZA).filter(k => !E.piezas.includes(k)).map(k => `${PIEZA[k].toLowerCase()} (${LUG[k].n.toLowerCase()})`).join(', ') + '.', 7); E.radio = 1; S.hecho(); piensa('«Aquí rescate. Llegaremos al amanecer, después de la décima noche. ¿Otra vez usted?»', 9); });
    if (E.lv.hogar) on(0, CY + .7, -2.5, `Echar leña (1 madera)${E.lena > 0 ? ` · ${Math.ceil(E.lena)} s` : ''}`, () => { if (!inv('madera')) return aviso('Falta madera'); E.inv.madera--; E.lena = min(300, E.lena + 60); S.fuego(); }); if (E.lena > 0 && inv('cangrejo')) on(.5, CY + 1.4, -2.4, 'Asar cangrejos', () => { const n = inv('cangrejo'); E.inv.cangrejo = 0; da('asado', n); S.soplo(3000, .8, .15, null, 'highpass'); });
    if (E.lv.cama) on(-2.85, CY + .8, -1.7, esNoche() ? 'No puedes dormir con eso afuera' : 'Dormir hasta el atardecer', () => { if (esNoche()) return; duerme(); }); if (E.lv.taller) on(2.95, CY + 1.1, 1.75, 'Usar el taller', () => abrePanel('fabricar'));
  } return L;
}
function duerme() { if (E.t > DIA - 40) return aviso('Ya casi anochece'); modo = 'pausaBreve'; $('#negro').style.opacity = 1; setTimeout(() => { E.cad.forEach(q => q.t += DIA - 30 - E.t); E.t = DIA - 30; sube('salud', 45); sube('cordura', 45); sube('energia', 100); sube('hambre', -12); sube('sed', -14); guarda(); modo = 'juego'; $('#negro').style.opacity = 0; piensa('Está por anochecer.'); }, 1500); }
function busca() {
  camara.getWorldDirection(_s); let m = null, mp = .58; const p = camara.position; for (const o of opciones()) { const dx = o.x - p.x, dy = o.y - p.y, dz = o.z - p.z, l = hypot(dx, dy, dz), v = (dx * _s.x + dy * _s.y + dz * _s.z) / l + 0 - l * .015; if (v > mp && (v > .76 || hypot(dx, dz) < 1.4)) { mp = v; m = o; } } accion = m; senal.visible = !!m && !obra; if (m) { senal.position.set(m.x, m.y, m.z); senal.scale.setScalar(.045 * hypot(m.x - p.x, m.y - p.y, m.z - p.z)); }
  repara = null; if (hypot(J.x, J.z) < 8) { let bd = 2.7; for (const k in ENT) { const e = ENT[k]; if (E.hp[k] >= hpMax(k)) continue; if (k === 'techo') { if (dentro(J.x, J.z) && (J.pitch > .3 || (!repara && J.pitch > .05 && !m))) { repara = k; break; } continue; } const h = hypot(e.x - J.x, e.z - J.z); if (h < bd && enVista(e.x, e.z, .8)) { bd = h; repara = k; } } }
  if (TACTIL) { $('[data-t=usar]').classList.toggle('on', !!m); $('[data-t=reparar]').hidden = !repara; }
  $('#pista').textContent = obra ? (TACTIL ? 'Golpear: colocar. Usar: cancelar.' : 'Clic: colocar   Rueda: girar   Clic derecho: cancelar') : [m && (TACTIL ? '' : 'E  ') + m.txt, repara && `${TACTIL ? '' : 'R  '}Reparar ${ENT[repara].n} (1 madera) ${Math.round(E.hp[repara] / hpMax(repara) * 100)} %`].filter(Boolean).join('\n');
}
function usa() { if (modo !== 'juego') return; if (obra) return quitaObra(); accion && accion.f(); tS = 0; }
let tRep = 0; function reparar() { if (modo !== 'juego' || !repara || tRep > 0) return; if (!inv('madera')) return aviso('Falta madera'); E.inv.madera--; tRep = .42; if (E.hp[repara] <= 0 && repara === 'puerta') puertaAb = false; E.hp[repara] = min(hpMax(repara), E.hp[repara] + 30 + E.lv.taller * 15); S.hecho(); verHP(); tS = 0; }
function consume(k) { if (!inv(k)) return; E.inv[k]--; for (const s in CONSUMO[k]) sube(s, CONSUMO[k][s]); S.soplo(k === 'agua' ? 800 : 1500, .3, .2, null, 'bandpass', 500); }
function come() { const s = E.st, l = s.sed < s.hambre ? ['agua', 'coco', 'bayas'] : ['asado', 'lata', 'bayas', 'coco']; const k = l.find(inv); if (k) { consume(k); aviso(`Consumes: ${COSAS[k].toLowerCase()}`); } else aviso('No tienes nada para eso'); }

// ---------- colocar trampas ----------
function empiezaObra(k) { if (obra) quitaObra(); const g = mallaTrampa(k); g.traverse(o => { if (o.isMesh) { o.material = new T.MeshBasicMaterial({ color: 0xeae3cf, transparent: true, opacity: .45, depthWrite: false }); o.castShadow = false; } }); if (g.llama) g.llama.visible = false; escena.add(g); obra = { k, g, r: J.yaw, giro: 0, ok: false }; }
function quitaObra() { if (obra) escena.remove(obra.g); obra = null; }
function obraUp() { const d = clamp(1.6 / max(.25, Math.tan(max(.05, -J.pitch))), 1.6, 5), x = J.x - sin(J.yaw) * d, z = J.z - cos(J.yaw) * d; obra.r = J.yaw + obra.giro; Object.assign(obra, { x, z }); obra.ok = alt(x, z) > .3 && !(abs(x) < CW + .5 && abs(z) < CD + .5) && !activas.some(t => hypot(t.d.x - x, t.d.z - z) < .9) && !empuja({ x, z }, .3) && !muebles.some(b => x > b[0] - .4 && x < b[1] + .4 && z > b[2] - .4 && z < b[3] + .4); obra.g.position.set(x, suelo(x, z), z); obra.g.rotation.y = obra.r; obra.g.traverse(o => o.isMesh && o.material.color.setHex(obra.ok ? 0xeae3cf : 0xe2573f)); }
function ponObra() { const t = TRAMPAS[obra.k]; if (!obra.ok) return aviso('Aquí no cabe'); if (!tiene(t.c)) { aviso('Faltan materiales'); return quitaObra(); } gasta(t.c); const d = { k: obra.k, x: +obra.x.toFixed(2), z: +obra.z.toFixed(2), r: obra.r, uso: t.uso }; E.tr.push(d); planta(d); S.hecho(); if (!tiene(t.c)) quitaObra(); }

// ---------- panel ----------
const PEST = { mochila: 'Mochila', fabricar: 'Fabricar', trampas: 'Trampas', cabana: 'Cabaña', mapa: 'Mapa', diario: 'Diario' }; let pest = 'mochila';
const porMadera = () => 30 + E.lv.taller * 15, partes = k => k === 'ventanas' ? ['ventE', 'ventO'] : k === 'puerta' || k === 'techo' ? [k] : [], acecho = () => bichos.some(c => c.est === 'caza' && hypot(c.x, c.z) < 16);
const danoDe = k => k === 'cerco' && E.lv.cerco ? tramos.reduce((s, _, i) => s + HPC[E.lv.cerco] - (cercoA.find(t => t.d.i === i)?.d.uso || 0), 0) / 3 : partes(k).reduce((s, p) => s + hpMax(p) - E.hp[p], 0);
function arregla(k) { let m = min(inv('madera'), Math.ceil(danoDe(k) / porMadera())); if (!m) return; E.inv.madera -= m; let v = m * porMadera(); if (k === 'cerco') { v *= 3; cercoA.forEach(t => E.cerco[t.d.i] = t.d.uso); E.cerco.forEach((h, i) => { const a = min(v, HPC[E.lv.cerco] - h); E.cerco[i] += a; v -= a; }); armaCerco(); } else for (const p of partes(k)) { if (p === 'puerta' && E.hp[p] <= 0) puertaAb = false; const a = min(v, hpMax(p) - E.hp[p]); E.hp[p] += a; v -= a; } verHP(); S.hecho(); }
$('#tabs').innerHTML = Object.entries(PEST).map(([k, n]) => `<button role="tab" data-p="${k}">${n}</button>`).join('') + '<button id="menuP">Pausa</button><button id="cerrar">Cerrar</button>';
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.id === 'menuP' ? ($('#panel').hidden = true, modo = 'juego', pausa()) : b.id === 'cerrar' ? cierraPanel() : dibujaPanel(b.dataset.p); };
function abrePanel(p) { if (modo !== 'juego') return; modo = 'panel'; quitaObra(); suelta(); $('#panel').hidden = false; dibujaPanel(p || pest); }
function cierraPanel() { if (modo !== 'panel') return; $('#panel').hidden = true; modo = 'juego'; captura(); }
const enCab = () => hypot(J.x, J.z) < 9;
function dibujaPanel(p) {
  pest = p; document.querySelectorAll('#tabs [data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === p)); const c = $('#cont'); const art = (t, d, x, c2, b) => `<article><h3>${t}${x ? `<span>${x}</span>` : ''}</h3><p>${d}</p>${c2 ? `<p class="costo">${c2}</p>` : ''}${b || ''}</article>`;
  if (p === 'mochila') { const ks = Object.keys(COSAS).filter(inv); c.innerHTML = `<div class="lista">${ks.map(k => { const u = CONSUMO[k], herr = ['hacha', 'filo', 'lanza', 'pistola', 'amuleto'].includes(k); return art(COSAS[k], u ? Object.entries(u).map(([s, n]) => `${n > 0 ? '+' : ''}${n} ${s === 'pila' ? 'linterna' : VITAL[s].toLowerCase()}`).join(', ') : herr ? 'Herramienta' : 'Material', herr ? '' : inv(k), '', u ? `<button data-c="${k}">Usar</button>` : ''); }).join('') || '<p>No llevas nada. Revisa las maletas de la playa.</p>'}</div>`; }
  if (p === 'fabricar') c.innerHTML = `<div class="lista">${RECETAS.map((r, i) => { const falta = r.una && inv(r.k) ? 'Ya la tienes' : r.taller && !E.lv.taller ? 'Requiere el taller' : r.pide && !inv(r.pide) ? 'Requiere el hacha' : r.fuego && !(E.lena > 0 && enCab()) ? 'Requiere el hogar encendido' : ''; return art(COSAS[r.k], r.t, r.una ? '' : inv(r.k), costo(r.c), `<button data-r="${i}" ${falta || !tiene(r.c) ? 'disabled' : ''}>${falta || 'Fabricar'}</button>`); }).join('')}</div>`;
  if (p === 'trampas') c.innerHTML = `<p class="nota">Rinden más justo frente a la puerta y bajo las ventanas: por ahí entran.</p><div class="lista">${Object.entries(TRAMPAS).map(([k, t]) => { const f = t.taller && !E.lv.taller; return art(t.n, t.t, E.tr.filter(x => x.k === k).length + ' puestas', costo(t.c), `<button data-o="${k}" ${f || !tiene(t.c) ? 'disabled' : ''}>${f ? 'Requiere el taller' : 'Colocar'}</button>`); }).join('')}</div>`;
  if (p === 'cabana') c.innerHTML = (enCab() ? '' : '<p class="nota">Tienes que estar en la cabaña para mejorarla o repararla.</p>') + (acecho() ? '<p class="nota">Con algo tan cerca no hay tiempo: repara a mano. El techo se repara mirando hacia arriba dentro de la cabaña.</p>' : '') + `<div class="lista">${Object.entries(MEJORAS).map(([k, m]) => { const l = E.lv[k], fin = l >= m.c.length, es = k === 'ventanas' ? `este ${Math.ceil(E.hp.ventE)}, oeste ${Math.ceil(E.hp.ventO)} de ${hpMax('ventE')}` : k === 'puerta' || k === 'techo' ? `${Math.ceil(E.hp[k])} de ${hpMax(k)}` : k === 'cerco' && l ? `${E.cerco.filter(h => h > 0).length} de ${tramos.length} tramos en pie` : '', dn = danoDe(k), nm = Math.ceil(dn / porMadera()); return art(m.n, fin ? 'Terminado.' : m.t[l] + '.', m.c.length > 1 ? `Nivel ${l} de ${m.c.length}` : l ? 'Lista' : '', (es ? `Resistencia: ${es}<br>` : '') + (fin ? '' : costo(m.c[l])), fin ? '' : `<button data-m="${k}" ${!enCab() || !tiene(m.c[l]) ? 'disabled' : ''}>${l ? 'Mejorar' : 'Construir'}</button>`) .replace('</article>', dn > 0 ? `<button data-f="${k}" ${!enCab() || acecho() || !inv('madera') ? 'disabled' : ''}>Reparar (${min(nm, max(1, inv('madera')))} madera)</button></article>` : '</article>'); }).join('')}</div>`;
  if (p === 'mapa') { c.innerHTML = '<canvas id="mapa" width="620" height="620"></canvas>'; dibujaMapa($('#mapa')); }
  if (p === 'diario') c.innerHTML = `<h2>${esNoche() ? 'Esta noche' : `Página del día ${E.noche}`}</h2>` + (E.leida === E.noche ? lista(E.noche).map(k => `<div class="hoja"><img src="${retrato(k)}" alt="" class="${E.vis.includes(k) ? '' : 'borrosa'}"><p class="nota">${BICHOS[k].pista}</p></div>`).join('') + `<p class="nota">${E.noche === 1 ? 'El diario estaba en la mesa de la cabaña. La letra es la tuya, pero tú no lo escribiste.' : ''}</p>` : '<p class="nota">Aún no lees la página de hoy. El diario está sobre la mesa de la cabaña y dice qué viene cada noche.</p>') + (E.notas.length ? '<h2>Lo que encontraste</h2>' + E.notas.map(k => `<p class="nota">${NOTAS[k]}</p>`).join('') : '') + (E.vis.length ? `<h2>Criaturas vistas</h2><div class="lista">${E.vis.map(k => art(BICHOS[k].n, BICHOS[k].ficha).replace('<article>', `<article><img src="${retrato(k)}" alt="">`)).join('')}</div>` : '');
}
$('#cont').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.c) consume(d.c); if (d.f) arregla(d.f); if (d.r) { const r = RECETAS[d.r]; gasta(r.c); da(r.k, 1); S.hecho(); if (r.k === 'lanza') mano = 2; } if (d.m) { const k = d.m; gasta(MEJORAS[k].c[E.lv[k]]); E.lv[k]++; if (k === 'colector') E.colAgua = 1; for (const h of k === 'ventanas' ? ['ventE', 'ventO'] : k === 'puerta' || k === 'techo' ? [k] : []) E.hp[h] = hpMax(h); if (k === 'cerco') { E.cerco = []; } if (k === 'hogar') E.lena = 40; arma(E.lv); verHP(); if (k === 'cerco') { armaCerco(); empuja(J, .35); } S.hecho(); aviso(`${MEJORAS[k].n}: mejora terminada`); } if (d.o) { cierraPanel(); empiezaObra(d.o); return; } dibujaPanel(pest); };
let fondoMapa; function dibujaMapa(c) {
  const g = c.getContext('2d'), n = 620, e = n / 400, X = x => n / 2 + x * e; if (!fondoMapa) { fondoMapa = document.createElement('canvas'); fondoMapa.width = fondoMapa.height = 155; const h = fondoMapa.getContext('2d'); for (let j = 0; j < 155; j++) for (let i = 0; i < 155; i++) { const x = (i / 155 - .5) * 400, z = (j / 155 - .5) * 400, y = alt(x, z), l = (alt(x - 3, z - 3) - y) * 9; h.fillStyle = y < 0 ? '#0f2a30' : y < 2.2 ? `rgb(${168 - l},${152 - l},${112 - l})` : `rgb(${66 - l + y * 3},${84 - l + y * 2},${56 - l + y * 2})`; if (y > 2.2 && dSend(x, z) < 1.8) h.fillStyle = '#8a7650'; h.fillRect(i, j, 1, 1); } }
  g.drawImage(fondoMapa, 0, 0, n, n); g.font = '600 18px Texto,Georgia,serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(8,14,12,.85)'; for (const k in LUG) { const p = LUG[k], v = E.lug.includes(k); g.fillStyle = v ? '#eae3cf' : '#9db3a8'; g.beginPath(); g.arc(X(p.x), X(p.z), 5, 0, 7); g.stroke(); g.fill(); const t = v ? p.n : '?'; g.strokeText(t, X(p.x), X(p.z) - 11); g.fillText(t, X(p.x), X(p.z) - 11); }
  g.save(); g.translate(X(J.x), X(J.z)); g.rotate(-J.yaw); g.fillStyle = '#e2573f'; g.beginPath(); g.moveTo(0, -13); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
}

// ---------- marcador ----------
$('#vida').innerHTML = Object.entries(VITAL).map(([k, n]) => `<div id="v-${k}">${n}<i><b></b></i></div>`).join('');
function meta() {
  const f = Object.keys(PIEZA).filter(k => !E.piezas.includes(k)); if (!E.ab.length) return ['Revisa las maletas', TACTIL ? 'Acércate y toca Usar' : 'Acércate y presiona E', 'avion']; if (!E.lug.includes('cabana')) return ['Sigue el sendero hacia el norte', 'Se ve un techo entre los árboles', 'cabana']; if (!inv('hacha')) return ['Toma el hacha', 'Está en un tocón frente a la cabaña', 'cabana'];
  if (esNoche()) return ['Sobrevive hasta el amanecer', avance > 1 ? 'La isla quedó en silencio' : '', 'cabana']; if (E.leida !== E.noche) return ['Lee el diario de hoy', 'Está en la mesa de la cabaña', 'cabana']; if (E.hp.techo < hpMax('techo') * .5 && E.hp.puerta >= hpMax('puerta') * .8 && E.hp.ventE > 0 && E.hp.ventO > 0) return ['Repara el techo', 'Dentro de la cabaña, mira hacia arriba, o usa la pestaña Cabaña', 'cabana']; if (E.hp.puerta < hpMax('puerta') * .8 || E.hp.ventE <= 0 || E.hp.ventO <= 0) return ['Repara puerta y ventanas', TACTIL ? 'Junta madera y toca Reparar' : 'Junta madera y usa R frente a cada una', 'cabana']; if (!E.tr.length) return ['Pon tu primera trampa', TACTIL ? 'Mochila, pestaña Trampas' : 'Tab, pestaña Trampas', 'cabana'];
  if (f.length) { f.sort((a, b) => hypot(LUG[a].x - J.x, LUG[a].z - J.z) - hypot(LUG[b].x - J.x, LUG[b].z - J.z)); return [`Busca piezas para la radio (${4 - f.length}/4)`, 'Antes de que anochezca', f[0]]; } if (!E.radio) return ['Repara la radio', 'En la mesa de la cabaña', 'cabana']; return E.noche <= ULTIMA ? ['Resiste hasta la décima noche', 'El rescate llega al amanecer', 'cabana'] : ['Resiste esta noche', 'El rescate llega al amanecer', 'cabana'];
}
const gB = $('#brujula').getContext('2d'); let mt = ['', '', ''];
function marcador() {
  for (const k in VITAL) { const e = $('#v-' + k), v = E.st[k]; e.className = v < 25 ? 'bajo' : ''; e.querySelector('b').style.width = v + '%'; } mt = meta(); $('#obj').innerHTML = `${mt[0]}<small>${mt[1]}</small>`; $('#dia').textContent = esNoche() ? `Noche ${E.noche}` : `Día ${E.noche}`; $('#hora b').style.width = (esNoche() ? (E.t - DIA) / NOCHE : E.t / DIA) * 100 + '%'; $('#hora b').style.background = esNoche() ? '#c8382b' : '#eae3cf';
  const ms = [['Manos', 1], [inv('filo') ? 'Hacha afilada' : 'Hacha', inv('hacha')], ['Lanza', inv('lanza')], [`Bengala (${inv('bala')})`, inv('pistola')]]; const h = [1, 2, 3, 0].map(i => ms[i][1] ? `<span data-s="${i}" class="${mano === i ? 'on' : ''}">${TACTIL ? '' : (i || 4) + '  '}${ms[i][0]}</span>` : '').join(''); if ($('#manos').dataset.h !== h) { $('#manos').innerHTML = h; $('#manos').dataset.h = h; }
  $('#der').innerHTML = `Madera <b>${inv('madera')}</b><br>Piedra <b>${inv('piedra')}</b><br>Fibra <b>${inv('fibra')}</b><br>Chatarra <b>${inv('chatarra')}</b>${E.linterna ? `<br>Linterna <b>${Math.ceil(E.st.pila)} %</b>` : ''}`;
}
function brujula() {
  gB.clearRect(0, 0, 420, 30); gB.textAlign = 'center'; gB.font = '600 17px Texto,Georgia,serif'; const pone = (a, t, c) => { let d = a + J.yaw; d = Math.atan2(sin(d), cos(d)); if (abs(d) > 1.35) return; gB.globalAlpha = 1 - abs(d) / 1.5; gB.fillStyle = c; if (t) gB.fillText(t, 210 + d * 150, 20); else { const x = 210 + d * 150; gB.beginPath(); gB.moveTo(x, 6); gB.lineTo(x + 7, 15); gB.lineTo(x, 24); gB.lineTo(x - 7, 15); gB.fill(); } };
  for (let i = 0; i < 8; i++) pone(i * PI / 4, ['N', '·', 'E', '·', 'S', '·', 'O', '·'][i], '#9db3a8'); const p = LUG[mt[2]]; if (p) pone(Math.atan2(p.x - J.x, -(p.z - J.z)), '', '#eae3cf'); for (const m of marcas) pone(Math.atan2(m.x - J.x, -(m.z - J.z)), '', '#e2573f'); gB.globalAlpha = 1;
}

// ---------- luz del día ----------
const cD = { arr: new T.Color(0x5f93b5), aba: new T.Color(0xbccbc6), at: new T.Color(0xc9663a), arrN: new T.Color(0x070d1a), abaN: new T.Color(0x0d1a1f), luna: new T.Color(0x9fc0e0), solC: new T.Color(0xfff0d0) }, _k = new T.Color();
function clima(t, dt) {
  const n = t < 22 ? suave(22, 0, t) : suave(DIA - 45, DIA + 6, t), at = max(0, 1 - abs(n - .45) / .45) * .85, u = cielo.material.uniforms, a = t < DIA ? t / DIA * PI : 0; relampago = max(0, relampago - dt * 3); if (llueve && random() < dt * .07) { relampago = 1; setTimeout(() => S.trueno(), 900); }
  u.arr.value.copy(cD.arr).lerp(cD.arrN, n); u.aba.value.copy(cD.aba).lerp(cD.at, at).lerp(cD.abaN, n * n); if (relampago > .1) { u.arr.value.lerp(cD.luna, relampago * .5); } u.noche.value = llueve ? 0 : n; escena.fog.color.copy(u.aba.value).multiplyScalar(n > .9 ? .75 : 1); escena.fog.density = mix(.0085, .026, n) * (llueve ? 1.25 : 1);
  const dia = n < .55; if (dia) _v.set(cos(a) * .8, max(.16, sin(a)), .42); else { const b = clamp((t - DIA) / NOCHE) * 2 + .5; _v.set(cos(b) * .7, .75, -.45); } _v.normalize(); u.ast.value.copy(_v); u.astC.value.copy(dia ? _k.copy(cD.solC).lerp(cD.at, at) : _k.copy(cD.luna).multiplyScalar(llueve ? .1 : .6));
  const cx = camara.position; sol.target.position.set(Math.round(cx.x), cx.y - 2, Math.round(cx.z)); sol.position.copy(sol.target.position).addScaledVector(_v, 80); sol.color.copy(dia ? _k.copy(cD.solC).lerp(cD.at, at * .8) : cD.luna); sol.intensity = dia ? 3.1 * (1 - n * 1.6) : .5 * suave(.55, 1, n) * (llueve ? .5 : 1) + relampago * 2.5; hemi.intensity = mix(1.7, .3, n) + relampago * 1.2; hemi.color.setHex(n > .5 ? 0x7d9cc0 : 0xd6e4e6); cielo.position.copy(cx); if (modo !== 'portada' && dentro(cx.x, cx.z)) hemi.intensity *= mix(2.1, 1.25, n); rend.toneMappingExposure = mix(1, 1.25, n); return n;
}

// ---------- entrada ----------
function captura() { if (TACTIL) return; try { const p = $('#c').requestPointerLock(); p && p.catch && p.catch(() => { }); } catch { } }
function suelta() { for (const k in tec) tec[k] = false; if (document.pointerLockElement) document.exitPointerLock(); }
const fijo = () => document.pointerLockElement === $('#c'); let arr = null;
document.addEventListener('pointerlockchange', () => { desde = performance.now() + 150; sosp = null; mediaM = 0; arr = null; if (!fijo() && modo === 'juego' && !obra) pausa(); else if (!fijo() && modo === 'juego') { quitaObra(); pausa(); } });
function gira(dx, dy, k = 1) { const s = .0022 * op.sen * k; if (modo === 'intro') { vistaI.y = clamp(vistaI.y - dx * s, -1, 1); vistaI.x = clamp(vistaI.x - dy * s, -.5, .5); return; } if (modo !== 'juego') return; J.yaw -= dx * s * lento; J.pitch = clamp(J.pitch - dy * s * lento, -1.45, 1.45); }
// Algunos navegadores mandan de vez en cuando un movimiento enorme y falso del ratón. Un salto así se retiene:
// si el siguiente movimiento va en la misma dirección era un giro real y se aplican los dos; si no, se descarta.
let mediaM = 0, sosp = null, desde = 0, ultM = 0;
function raton(dx, dy, t) {
  if (t < desde) return; if (t - ultM > 120) mediaM *= .3; ultM = t; const m = hypot(dx, dy);
  if (sosp && t - sosp.t < 70 && dx * sosp.dx + dy * sosp.dy > .5 * m * sosp.m && m > sosp.m * .2) { const s = sosp; sosp = null; mediaM = m; return gira(clamp(dx + s.dx, -400, 400), clamp(dy + s.dy, -400, 400)); }
  if (m > 60 && m > mediaM * 5 + 20) { sosp = { dx, dy, m, t }; return; } sosp = null; mediaM = mediaM * .75 + m * .25; gira(dx, dy);
}
addEventListener('mousemove', e => { if (fijo()) { arr = null; raton(e.movementX, e.movementY, performance.now()); } else if (arr) { gira(-(arr.x - e.clientX) * 1.6, -(arr.y - e.clientY) * 1.6); arr = { x: e.clientX, y: e.clientY }; } });
$('#c').addEventListener('mousedown', e => { if (TACTIL) return; if (modo === 'intro') return finIntro(); if (modo !== 'juego') return; if (!fijo()) { arr = { x: e.clientX, y: e.clientY }; captura(); } if (e.button === 2) return obra && quitaObra(); if (e.button === 0) { tec.golpe = true; golpea(); } });
addEventListener('mouseup', () => { arr = null; tec.golpe = false; }); addEventListener('contextmenu', e => { if (modo === 'juego') e.preventDefault(); });
addEventListener('wheel', e => { if (modo !== 'juego') return; if (obra) { obra.giro += sign(e.deltaY) * PI / 8; return; } const h = [0, 1, 2, 3].filter(i => i === 0 || inv(['', 'hacha', 'lanza', 'pistola'][i])); mano = h[(h.indexOf(mano) + (e.deltaY > 0 ? 1 : h.length - 1)) % h.length]; }, { passive: true }); const sign = Math.sign;
function toma(i) { if (i === 0 || inv(['', 'hacha', 'lanza', 'pistola'][i])) mano = i; }
function luz() { if (!E.linterna) return aviso('No tienes linterna'); if (E.st.pila <= 0) return aviso('Sin pilas'); linterna = !linterna; S.tono(1800, .03, .06, 'square'); }
addEventListener('keydown', e => {
  if (e.code === 'Tab' && (modo === 'juego' || modo === 'panel')) { e.preventDefault(); if (e.repeat) return; return modo === 'juego' ? abrePanel() : cierraPanel(); } if (modo === 'intro' && (e.code === 'Space' || e.code === 'Escape' || e.code === 'Enter')) return finIntro(); if (modo === 'panel' && e.code === 'Escape') return cierraPanel(); if (modo !== 'juego') return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = true;
  const f = { KeyE: usa, KeyF: luz, KeyC: come, KeyH: () => inv('venda') ? consume('venda') : aviso('No tienes vendas'), KeyM: () => abrePanel('mapa'), KeyB: () => abrePanel('trampas'), KeyJ: () => abrePanel('diario'), Escape: pausa, Digit1: () => toma(1), Digit2: () => toma(2), Digit3: () => toma(3), Digit4: () => toma(0) }[e.code]; f && f();
}); addEventListener('keyup', e => tec[e.code] = false); addEventListener('blur', () => { for (const k in tec) tec[k] = false; });
const LADO = { izq: .42 };
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && TACTIL && matchMedia('(any-pointer:fine)').matches) { TACTIL = false; document.body.classList.remove('tactil'); } }, true);
{ // táctil: el pulgar izquierdo mueve desde donde se apoya, el derecho mira, y Golpear también deja mirar
  let idM = null, idP = null, ult, org; const palo = $('#palo i'), base = $('#palo'), casa = () => { base.style.left = base.style.top = base.style.bottom = ''; palo.style.transform = ''; };
  addEventListener('touchstart', e => {
    if (!TACTIL) { TACTIL = true; if (['juego', 'panel'].includes(modo)) document.body.classList.add('tactil'); }
    for (const t of e.changedTouches) { const lienzo = t.target === $('#c'), gol = t.target.dataset?.t === 'golpe'; if (!lienzo && !gol) continue; if (modo === 'intro') { finIntro(); return; }
      if (lienzo && t.clientX < innerWidth * LADO.izq && idP === null) { idP = t.identifier; org = [clamp(t.clientX, 66, innerWidth), clamp(t.clientY, 66, innerHeight - 62)]; base.style.left = org[0] - 58 + 'px'; base.style.top = org[1] - 58 + 'px'; base.style.bottom = 'auto'; }
      else if (idM === null) { idM = t.identifier; ult = [t.clientX, t.clientY]; } }
  }, { passive: true });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) {
    if (t.identifier === idP) { const x = (t.clientX - org[0]) / 46, y = (t.clientY - org[1]) / 46, l = hypot(x, y), z = l < .18 ? 0 : 1 / max(1, l); joy.x = x * z; joy.y = y * z; joy.lejos = l > 1.7 && y < -.8; palo.style.transform = `translate(${joy.x * 38}px,${joy.y * 38}px)`; base.classList.toggle('corre', !!joy.lejos); }
    if (t.identifier === idM) { const dx = t.clientX - ult[0], dy = t.clientY - ult[1], v = clamp(hypot(dx, dy) / 14, .75, 1.5); if (hypot(dx, dy) < 160) gira(dx, dy, 2.3 * v); ult = [t.clientX, t.clientY]; } } }, { passive: true });
  const fin = e => { for (const t of e.changedTouches) { if (t.identifier === idP) { idP = null; joy.x = joy.y = 0; joy.lejos = false; base.classList.remove('corre'); casa(); } if (t.identifier === idM) idM = null; } }; addEventListener('touchend', fin); addEventListener('touchcancel', fin);
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => TACTIL && e.preventDefault());
  const acc = { golpe: () => { tec.golpe = true; golpea(); }, usar: usa, reparar: () => { tec.KeyR = true; reparar(); }, luz, comer: come, vendar: () => inv('venda') ? consume('venda') : aviso('No tienes vendas'), saltar: () => { tec.Space = true; setTimeout(() => tec.Space = false, 120); }, correr: () => { corre = !corre; $('[data-t=correr]').classList.toggle('on', !!corre); }, mochila: () => abrePanel(), pausa };
  document.querySelectorAll('#tac button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); acc[b.dataset.t](); }); b.addEventListener('touchend', e => e.preventDefault(), { passive: false }); for (const x of ['pointerup', 'pointercancel']) b.addEventListener(x, () => { tec.golpe = tec.KeyR = false; }); }); $('#manos').addEventListener('pointerdown', e => { const s = e.target.closest('span'); s && toma(+s.dataset.s); });
}
const pasto = () => { mHierba.count = op.cal ? hierba.length : hierba.length >> 1; }; pasto();

// ---------- accidente ----------
let escI, vistaI = { x: 0, y: 0 }, tI = 0, luzI, mascaras = [], ventI, pasoI = 0;
function creaIntro() {
  if (escI) return; escI = new T.Scene(); escI.background = new T.Color(0x05080c); escI.add(new T.HemisphereLight(0xaec4d6, 0x20242a, .55)); luzI = new T.PointLight(0xffe6c0, 9, 14, 1.4); luzI.position.set(0, 1.2, -2); escI.add(luzI); const p = mat(0xb9bdb8, { side: T.BackSide }), as = mat(0x35576a), ap = mat(0xd8d2c0); ventI = new T.MeshBasicMaterial({ color: 0x16222e });
  const tb = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, 16, 18, 8, true).rotateX(PI / 2), p); escI.add(tb); M3(caja(3.2, .05, 16), mat(0x2d3338), 0, -.95, 0, escI); for (const s of [-1, 1]) { M3(caja(.7, .35, 16), mat(0x9ca09a), s * 1.15, 1.05, 0, escI); for (let i = -7; i < 7; i++) { M3(caja(.03, .4, .28), ventI, s * 1.68, .25, i * 1.1 + .4, escI); } }
  for (let i = -7; i < 3; i++) for (const x of [-1.25, -.72, .72, 1.25]) { const g = new T.Group(); g.position.set(x, -.9, i * 1.1); escI.add(g); M3(caja(.48, .14, .5), as, 0, .42, 0, g); M3(caja(.48, .85, .12), as, 0, .85, .27, g).rotation.x = .12; M3(caja(.34, .2, .13), ap, 0, 1.22, .32, g); if ((i * 7 + x * 4 | 0) % 3 && !(i > -1 && x < 0)) { M3(new T.IcosahedronGeometry(.13, 1), mat(0x3a2c22), 0, 1.24, .08, g); M3(caja(.38, .5, .22), mat(colMal[abs(i * 3 + floor(x * 3)) % 5]), 0, .78, .06, g); } const m = new T.Group(); m.position.set(x, .95, i * 1.1 - .15); M3(new T.CylinderGeometry(.006, .006, .6, 3).translate(0, -.3, 0), ap, 0, 0, 0, m); M3(new T.ConeGeometry(.07, .12, 6), mat(0xe8b83c), 0, -.62, 0, m); m.visible = false; escI.add(m); mascaras.push(m); }
}
const GUION = [[.6, 'Asiento 18A. Tu primer vuelo a solas.'], [4, 'Cumpliste 18 hace una semana.'], [7, '«Señores pasajeros, abrochen sus cinturones...»'], [10.2, '«...no aparece en el mapa. Repito: la isla no aparece en el mapa.»'], [14, 'Cierras los ojos.']];
function intro() { creaIntro(); modo = 'intro'; tI = 0; pasoI = 0; vistaI = { x: 0, y: .1 }; mascaras.forEach(m => m.visible = false); $('#hud').hidden = false; $('#hud').classList.add('cine'); for (const q of ['#vida', '#obj', '#reloj', '#manos', '#der', '#mira', '#pista']) $(q).style.visibility = 'hidden'; $('#negro').style.opacity = 0; captura(); setTimeout(() => modo === 'intro' && piensa('Clic o espacio para saltar', 2), 100); }
function introUp(dt) {
  tI += dt; while (GUION[pasoI] && tI > GUION[pasoI][0]) { piensa(GUION[pasoI][1], 3); pasoI++; if (pasoI === 3) S.motor(7); if (pasoI === 4) { S.alarma(); mascaras.forEach(m => m.visible = true); } } const k = suave(6, 14, tI), q = CALMA ? .2 : 1; luzI.intensity = k > .2 ? (random() < k * .4 ? .5 : 8) : 9; luzI.color.setHex(tI > 10.2 && tI % .8 < .4 ? 0xff3a20 : 0xffe6c0); ventI.color.setHex(k > .1 && random() < .04 ? 0xcfe4f5 : 0x16222e); mascaras.forEach((m, i) => { m.rotation.z = sin(tI * 5 + i) * .3 * k; m.rotation.x = sin(tI * 4 + i * 2) * .25; });
  camara.position.set(-1.05 + (random() - .5) * .07 * k * q, .28 + sin(tI * 23) * .03 * k * q, .3 + (random() - .5) * .05 * k * q); camara.rotation.set(vistaI.x - k * .28, vistaI.y - .12, sin(tI * 1.7) * .06 * k + k * .3); if (tI > 15.5) finIntro();
}
function finIntro() { if (modo !== 'intro') return; modo = 'pausaBreve'; S.choque(); $('#negro').style.transition = 'none'; $('#negro').style.opacity = 1; $('#sub').style.opacity = 0; setTimeout(() => S.pitido(), 1800); setTimeout(() => { $('#negro').style.transition = ''; entra(true); }, 3800); }

// ---------- flujo ----------
function pantalla(t, p, bs) { $('#fin').hidden = false; $('#fin h2').textContent = t; $('#fin p').textContent = p; const n = $('#fin nav'); n.innerHTML = ''; bs.forEach(([x, f]) => { const b = document.createElement('button'); b.textContent = x; b.onclick = () => { $('#fin').hidden = true; S.start(); f(); }; n.append(b); }); n.firstChild.focus(); }
function entra(primera) {
  for (const q of ['#vida', '#obj', '#reloj', '#manos', '#der', '#mira', '#pista']) $(q).style.visibility = ''; quitaDecorado(); luzHogar.position.z = -1.9; aplica(); for (const q of ['#portada', '#pausa', '#fin', '#panel']) $(q).hidden = true; $('#hud').hidden = false; document.body.classList.toggle('tactil', TACTIL); $('#sub').style.opacity = 0; $('#anuncio').style.opacity = 0; $('#negro').style.opacity = 0; modo = 'juego'; llueve = 0; tS = 0; captura(); if (TACTIL && innerHeight > innerWidth) setTimeout(() => modo === 'juego' && aviso('Gira el teléfono: se juega mejor en horizontal'), 6500);
  if (primera) { despertar = 5; guarda(); setTimeout(() => modo === 'juego' && piensa('Estoy vivo... ¿Hola? ¿Hay alguien?', 5), 4200); }
}
function pausa() { if (modo !== 'juego') return; modo = 'pausa'; suelta(); $('#pausa').hidden = false; botonTodo(); $('#guardar').textContent = 'Guardar partida'; $('#guardar').disabled = esNoche() || bichos.length; if ($('#guardar').disabled) $('#guardar').textContent = 'No se puede guardar de noche'; }
$('#seguir').onclick = async () => { $('#pausa').hidden = true; if (op.todo && puedeTodo() && !enTodo()) await ponTodo(); modo = 'juego'; captura(); }; $('#guardar').onclick = () => { const b = $('#guardar'), nube = Cuenta.nombre !== '', ok = guarda(o => b.textContent = o ? 'Guardado en tu cuenta' : 'Sin conexión: guardado solo en este equipo'); b.textContent = nube ? 'Guardando...' : ok ? 'Partida guardada' : 'Guardada solo mientras no cierres esta página'; }; $('#salir').onclick = portada;
ORDEN.concat('pasajero').forEach(k => { new Image().src = retrato(k); }); $('#nueva').onclick = () => { if (copia && !$('#nueva').dataset.ok) { $('#nueva').dataset.ok = 1; $('#nueva').textContent = 'Borrar la partida anterior y empezar'; return; } S.start(); ofrece(() => { E = nuevo(); $('#portada').hidden = true; quitaDecorado(); intro(); }); };
$('#continuar').onclick = () => { S.start(); ofrece(() => { E = completa(copia); entra(); }); };
function grupo(id, ns, i, f) { const e = $(id), t = e.firstChild; e.replaceChildren(t); ns.forEach((n, k) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', k === i); b.onclick = () => { f(k); e.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', j === k)); escribe(CLAVE_OP, op); }; e.append(b); }); }
grupo('#dif', DIF.map(d => d.n), op.dif, k => op.dif = k); grupo('#cal', ['Bajos', 'Medios', 'Altos'], op.cal, k => { op.cal = k; escala = 1; rend.shadowMap.enabled = k > 0; pasto(); escena.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); talla(); }); const VOL = [0, .35, .7, 1]; grupo('#sus', ['No', 'Sí'], op.sustos, k => { op.sustos = k; silueta.visible = false; }); grupo('#san', ['No', 'Sí'], op.sangre, k => { op.sangre = k; if (!k && modo !== 'portada') { Sangre.limpia(); E.cad.forEach(Sangre.carga); } }); grupo('#vol', ['Nada', 'Bajo', 'Medio', 'Alto'], VOL.indexOf(op.vol), k => { op.vol = VOL[k]; S.volumen(op.vol); }); const SEN = [.6, 1, 1.6]; grupo('#sen', ['Baja', 'Media', 'Alta'], SEN.indexOf(op.sen), k => op.sen = SEN[k]); S.volumen(op.vol);
$('#ayuda').innerHTML = TACTIL ? 'Pulgar izquierdo para caminar (empuja a fondo para correr), derecho para mirar. Mejor en horizontal y con audífonos.' : '<b>WASD</b> moverse, <b>Shift</b> correr, <b>clic</b> golpear, <b>E</b> usar, <b>R</b> reparar, <b>F</b> linterna, <b>Tab</b> mochila y construcción, <b>C</b> comer o beber, <b>H</b> vendarse, <b>M</b> mapa. Mejor con audífonos.';
// ---------- cuenta ----------
let modoC = 'crear'; const ERR = { SIN_RED: 'No hay conexión con el servidor. Revisa tu internet e intenta otra vez.', EMAIL_EXISTS: 'Ese nombre ya está ocupado. Prueba con otro, o elige «Ya tengo cuenta» si es tuyo.', INVALID_LOGIN_CREDENTIALS: 'El nombre o la contraseña no coinciden.', EMAIL_NOT_FOUND: 'El nombre o la contraseña no coinciden.', INVALID_PASSWORD: 'El nombre o la contraseña no coinciden.', INVALID_EMAIL: 'Ese nombre no se puede usar.', WEAK_PASSWORD: 'La contraseña necesita al menos 6 caracteres.', TOO_MANY: 'Demasiados intentos. Espera unos minutos.', OPERATION_NOT_ALLOWED: 'Falta activar «Correo electrónico/contraseña» en Firebase.', CONFIGURATION_NOT_FOUND: 'Falta activar Authentication en Firebase.', 'API key': 'La apiKey de config.js no es válida.' };
const dice = t => $('#msgC').textContent = t, falla = e => dice(Object.entries(ERR).find(([k]) => String(e.message).includes(k))?.[1] || 'No se pudo completar. Intenta otra vez.');
function formC(m) { modoC = m; const f = Cuenta.tipo === 'firebase'; $('#fC').hidden = false; $('#campoP').hidden = !f; $('#notaP').hidden = !f || m !== 'crear'; $('#okC').textContent = m === 'crear' ? 'Crear cuenta' : 'Entrar'; $('#otraC').hidden = !f; $('#otraC').textContent = m === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'; $('#cP').autocomplete = m === 'crear' ? 'new-password' : 'current-password'; $('#cuenta h2').textContent = m === 'crear' ? 'Crea tu cuenta' : 'Entra a tu cuenta'; dice(''); }
function cargaDe(d, extra, nueva) { // elige la partida más reciente entre la nube y este equipo
  let n = null; try { n = d && d.json ? JSON.parse(d.json) : null; } catch { } const c = [n, lee(Cuenta.clave), extra, nueva && lee(CLAVE)].filter(p => p && p.v === 1); copia = c.sort((a, b) => (b.fecha || 0) - (a.fecha || 0))[0] || null;
  if (copia && (!n || (copia.fecha || 0) > (n.fecha || 0)) && !(d && d.sinRed)) Cuenta.guarda(copia); if (nueva && copia) escribe(CLAVE, null); portada(); novedades();
}
async function iniciaCuenta(extra) {
  $('#fC').hidden = true; $('#aquiC').hidden = true; $('#reintC').hidden = true; if (Cuenta.tipo === 'local') { $('#cuenta h2').textContent = 'Cuentas sin configurar'; $('#introC').textContent = 'Este sitio todavía no está conectado a Firebase, así que no se pueden crear cuentas. Mientras tanto, la partida queda en este equipo.'; $('#aquiC').hidden = false; return; }
  $('#introC').textContent = Cuenta.tipo === 'claude' ? 'Tu partida se guarda en privado, unida a tu cuenta de Claude. No necesitas otra contraseña.' : 'Solo un nombre y una contraseña. Con eso tu partida te sigue en cualquier computador o teléfono.'; dice('Buscando tu cuenta...');
  try { const d = await Cuenta.reanuda(); if (d) return cargaDe(d, extra); formC('crear'); } catch (e) { e.message === 'SIN_SESION' ? dice('Inicia sesión en Claude para guardar tu partida en una cuenta.') : falla(e); $('#aquiC').hidden = $('#reintC').hidden = false; }
}
$('#fC').onsubmit = async e => { e.preventDefault(); const n = $('#cN').value.trim(), p = $('#cP').value, f = Cuenta.tipo === 'firebase'; if (!f && n.length < 2) return dice('Escribe un nombre de al menos 2 letras.'); if (f && !Cuenta.valido(n)) return dice('El nombre lleva de 3 a 20 letras o números, sin símbolos.'); if (f && p.length < 6) return dice('La contraseña necesita al menos 6 caracteres.'); $('#okC').disabled = true; dice('Un momento...'); try { const cr = modoC === 'crear', d = cr ? await Cuenta.crea(n, p) : await Cuenta.entra(n, p); $('#cP').value = ''; dice(''); cargaDe(d, null, cr); } catch (x) { falla(x); } $('#okC').disabled = false; };
$('#otraC').onclick = () => formC(modoC === 'crear' ? 'entrar' : 'crear'); $('#reintC').onclick = () => iniciaCuenta(); $('#aquiC').onclick = () => { Cuenta.soloAqui(); cargaDe(null); };
$('#salirC').onclick = () => { Cuenta.sale(); copia = null; portada(); iniciaCuenta(); }; $('#borrarC').onclick = async e => { const b = e.target; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toca otra vez para borrar tu cuenta y tu partida'; return; } try { await Cuenta.borra(); copia = null; delete b.dataset.ok; b.textContent = 'Borrar cuenta'; portada(); iniciaCuenta(); } catch (x) { b.textContent = /RECENT|EXPIRED/.test(x.message) ? 'Cierra sesión, entra de nuevo e intenta otra vez' : 'No se pudo borrar. Intenta otra vez'; } };
let decor = null; function quitaDecorado() { if (decor) { escena.remove(decor.root); decor = null; tocon.visible = true; } }
// ---------- novedades y pantalla completa ----------
function novedades() { // una vez por versión, apenas se llega a la portada con la cuenta lista
  const [v, l] = VERSIONES[0]; if (!Cuenta.lista || op.vista === v) return; $('#nov small').textContent = `Versión ${v}`; $('#nov ul').replaceChildren(...l.map(t => { const e = document.createElement('li'); e.textContent = t; return e; }));
  $('#portada').hidden = true; $('#nov').hidden = false; $('#nov').scrollTop = 0; $('#novOk').onclick = () => { op.vista = v; escribe(CLAVE_OP, op); $('#nov').hidden = true; $('#portada').hidden = false; };
}
const enTodo = () => !!(document.fullscreenElement || document.webkitFullscreenElement), puedeTodo = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
async function ponTodo() {
  const d = document.documentElement; try { await Promise.race([d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen(), new Promise(r => setTimeout(r, 1200))]); } catch { return; }
  try { await navigator.keyboard?.lock?.(['Escape']); } catch { } // así Escape abre la pausa sin salir de pantalla completa
  if (TACTIL) try { await screen.orientation.lock('landscape'); } catch { }
}
function quitaTodo() { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } }
function ofrece(jugar) { // pregunta antes de entrar; donde no se puede o ya está puesta, entra directo
  if (!puedeTodo() || enTodo()) return jugar(); $('#portada').hidden = true; $('#pc').hidden = false; const va = async si => { S.start(); $('#pc').hidden = true; op.todo = si ? 1 : 0; escribe(CLAVE_OP, op); if (si) await ponTodo(); jugar(); };
  $('#pcSi').onclick = () => va(true); $('#pcNo').onclick = () => va(false); $('#pcSi').focus();
}
const botonTodo = () => { $('#pcPausa').hidden = !puedeTodo(); $('#pcPausa').textContent = enTodo() ? 'Salir de pantalla completa' : 'Pantalla completa'; };
$('#pcPausa').onclick = async () => { if (enTodo()) { op.todo = 0; quitaTodo(); } else { op.todo = 1; await ponTodo(); } escribe(CLAVE_OP, op); }; for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => setTimeout(botonTodo, 50));
function portada() { modo = 'portada'; silueta.visible = false; suelta(); E = copia ? completa(copia) : nuevo(); if (!copia) { E.lv.hogar = 1; E.lv.puerta = 1; E.hp.puerta = 100; } E.lena = 99; aplica(); quitaDecorado(); decor = cuerpo('wendigo'); decor.root.position.set(1.9, alt(1.9, 5.5), 5.5); decor.root.rotation.y = -.75; tocon.visible = false; escena.add(decor.root); $('#hud').hidden = true; $('#pausa').hidden = true; $('#negro').style.opacity = 0; document.body.classList.remove('tactil'); $('#portada').hidden = !Cuenta.lista; $('#cuenta').hidden = Cuenta.lista; $('#quien').hidden = !Cuenta.nombre; $('#quien span').textContent = `Juegas como ${Cuenta.nombre}`; $('#salirC').hidden = $('#borrarC').hidden = Cuenta.tipo !== 'firebase'; $('#continuar').hidden = !copia; if (copia) $('#continuar').textContent = `Continuar (día ${copia.noche})`; $('#nueva').textContent = 'Nueva partida'; delete $('#nueva').dataset.ok; armas.forEach(a => a.visible = false); manoL.visible = false; }
function final() { modo = 'pausaBreve'; S.helice(); piensa('Escuchas un helicóptero.', 5); setTimeout(() => $('#negro').style.opacity = 1, 4500); setTimeout(() => { suelta(); $('#hud').hidden = true; pantalla('Te encontraron', `Sobreviviste diez noches. El piloto te ofrece una manta y no pregunta tu nombre. En el asiento 18A hay un diario abierto en la primera página, en blanco, y un lápiz.`, [['Quedarse en la isla (noches sin fin)', () => { entra(); piensa('El helicóptero se va. Las noches siguen.', 6); }], ['Portada', portada]]); }, 6500); }

// ---------- ciclo ----------
let tH = 0, latido = 0, tMed = 0, nMed = 0, tAmb = 0;
function juegoUp(dt) {
  lento = 1; E.t += dt * avance; if (!nocheActiva && esNoche() && E.t < DIA + NOCHE) anochece(); if (E.t >= DIA + NOCHE) { amanece(); if (modo !== 'juego') return; }
  if (nocheActiva) { for (const q of cola) if ((q.t -= dt) <= 0) { q.ya = 1; aparece(q.k); } cola = cola.filter(q => !q.ya); if (!cola.length && !bichos.some(b => b.est !== 'muerto') && bajas && avance === 1) { avance = 5; anuncio('Silencio', 'No queda nada ahí afuera. Por esta noche.', 5); } }
  bichos.forEach(c => { if (modo === 'juego') bichoUp(c, dt); }); bichos = bichos.filter(c => !c.fuera); if (modo !== 'juego') return; proy = proy.filter(p => !proyUp(p, dt)); if (despertar > 0) { despertar -= dt; } else mueve(dt);
  const s = E.st; sube('hambre', -dt * .17); sube('sed', -dt * .23); if (s.hambre <= 0 || s.sed <= 0) { s.salud -= dt * 1.1; if (s.salud <= 0) return muere(s.sed <= 0 ? 'La sed.' : 'El hambre.'); } else if (s.hambre > 45 && s.sed > 45 && s.salud < 100) sube('salud', dt * .35);
  const din = dentro(J.x, J.z), calor = (E.lena > 0 && din) || activas.some(t => encendida(t) && hypot(t.d.x - J.x, t.d.z - J.z) < 7) || (farolOn() && hypot(J.x, J.z - CD - 2) < 7), amu = inv('amuleto') ? .5 : 1; sube('cordura', dt * (esNoche() ? (calor ? .25 : linterna ? -.28 : -.62) * (calor ? 1 : amu) : .3)); if (s.cordura <= 0) { s.salud -= dt * .8; if (s.salud <= 0) return muere('Tu propia mente.'); }
  if (linterna && (s.pila -= dt * .32) <= 0) { s.pila = 0; linterna = false; aviso('La linterna se apagó'); } if (E.lena > 0) E.lena -= dt; tGolpe -= dt; tRep -= dt; if (golpeListo !== null && (golpeListo -= dt) <= 0) { golpeListo = null; impacta(); } if (tec.golpe && !obra && mano !== 3 && tGolpe <= 0) golpea(); if (tec.KeyR) reparar();
  let pr = 99; for (const c of bichos) if (c.est === 'caza' || c.est === 'cruza') pr = min(pr, hypot(c.x - J.x, c.z - J.z)); tensión = mix(tensión, clamp(1 - pr / 28), min(1, dt)); if ((latido -= dt) < 0 && (pr < 14 || s.salud < 30)) { latido = mix(.5, 1.1, clamp(pr / 14)); S.corazon(.3); }
  for (const t of activas) { t.esp = max(0, (t.esp || 0) - dt); if (t.arde > 0) { t.arde -= dt; if (random() < dt * 9) nube(t.d.x, t.g.position.y + 1, t.d.z, 0xff7a30, 1, .9, 2, .5, 1); if (t.arde <= 0) aspecto(t); } if (encendida(t)) t.d.uso = max(0, t.d.uso - dt * avance); } marcas = marcas.filter(m => (m.t -= dt) > 0);
  for (const k in LUG) if (!E.lug.includes(k) && hypot(J.x - LUG[k].x, J.z - LUG[k].z) < LUG[k].r * .9) { E.lug.push(k); if (k !== 'avion') { anuncio(LUG[k].n, '', 3); } if (k === 'cabana') piensa('Una cabaña. Hay huellas alrededor, y no todas son de zapatos.', 6); }
  // alucinaciones
  const nn = esNoche(), loc = s.cordura < 45 ? 1 : 0; if (loc && random() < dt * .05) S.susurro(random() * 6);
  if (op.sustos && !silueta.visible && (nn || loc) && tensión < .55 && random() < dt * (loc ? .07 : .016)) {
    const otro = random() < .55 ? 'pasajero' : lista(E.noche)[0]; if (din) { const v = random() < .5 ? 1 : -1; silVent = true; asoma(v * (CW + .6), CY + 1.82, (random() - .5) * .4, otro, 1.05); }
    else { const a = J.yaw + PI + (random() - .5) * (loc ? 1.8 : 2.6), r = 11 + random() * 6, x = J.x + sin(a) * r, z = J.z + cos(a) * r; if (alt(x, z) > .5 && nn && hypot(x, z) > 7) { silVent = false; asoma(x, alt(x, z) + 1.9, z, otro); } }
  }
  if (silueta.visible) { const p = silueta.position, h = hypot(p.x - J.x, p.z - J.z), ve = enVista(p.x, p.z, .32); silueta.material.opacity = min(silVent ? .85 : .42, silueta.material.opacity + dt * .25); if (ve) tSil += dt; if (tSil > (silVent ? .75 : 1.1) || h < (silVent ? 1.2 : 5) || h > 40 || !nn && !loc) { silueta.visible = false; if (ve) { S.susurro(0); S.corazon(.4); sube('cordura', -4); } } }
  if (s.cordura < 32 && (tFlash -= dt) < 0) { tFlash = 28 + random() * 40; destello(random() < .5 ? 'pasajero' : ORDEN[floor(random() * 10)], 110, .5); S.soplo(2600, .18, .5, null, 'bandpass', 700); }
  if (obra) obraUp(); if ((tS -= dt) < 0) { tS = .1; busca(); } if ((tH -= dt) < 0) { tH = .15; marcador(); } brujula();
}
function vista(dt) {
  sacude = max(0, sacude - dt * 1.4); const q = CALMA ? 0 : sacude * sacude, bob = J.suelo && !CALMA ? sin(paso / 2.1 * PI * 2) * .035 * min(1, J.vel / 4) : 0; camara.position.set(J.x + (random() - .5) * q * .16, J.y + 1.65 + bob + (random() - .5) * q * .16, J.z); camara.rotation.set(J.pitch + (random() - .5) * q * .05, J.yaw, (random() - .5) * q * .07 + (E.st.cordura < 35 && !CALMA ? sin(performance.now() / 1300) * .03 : 0));
  if (despertar > 0) { const k = suave(4.6, .4, despertar); camara.position.y = J.y + mix(.25, 1.65, k); camara.rotation.z = (1 - k) * 1.2; camara.rotation.x = (1 - k) * .4 + sin(despertar * 3) * .05 * (1 - k); }
  if (modo === 'muerte' && verdugo && verdugo.b) { const c = verdugo, b = c.b.root, d = c.d.alto > 3 ? 2.6 : 1.75; b.position.set(J.x - sin(J.yaw) * d, J.y + 1.55 - c.d.alto * .88, J.z - cos(J.yaw) * d); b.rotation.y = J.yaw; b.visible = true; anima(c.b, dt, 0, false, true); camara.rotation.x = .02; camara.position.y = J.y + 1.55 + (random() - .5) * .04; camara.rotation.z = (random() - .5) * .05; }
  else if (modo === 'muerte') { camara.position.y = J.y + max(.3, 1.65 - (quieta += dt) * 1.4); camara.rotation.z = min(1.2, quieta); }
  tSwing = max(0, tSwing - dt); const w = tSwing > 0 ? sin((1 - tSwing / .4) * PI) : 0; armas.forEach((a, i) => { a.visible = modo !== 'muerte' && modo !== 'portada' && i === mano && despertar <= 0; if (!a.visible) return; a.position.set(.3 - w * .16, -.32 + bob * .4 + w * .06, -.55 - (i === 2 ? w * .5 : w * .12)); a.rotation.set(i === 3 ? w * .3 : i === 2 ? 0 : -w * .18, i === 2 ? .06 : w * .12, 0); if (i === 0) a.position.z -= w * .3; if (i === 1) hoja.rotation.set(-.25 - w * 1.35, 0, w * .55); }); manoL.visible = linterna && modo !== 'muerte';
}
let ultimo = 0;
function cuadro(ms, dtF) {
  let dt = dtF ?? min(.05, (ms - ultimo) / 1000); ultimo = ms; if (dt < 0) dt = 0; uT.value += dt; const pausado = modo === 'panel' || modo === 'pausa';
  if (tSub > 0 && !pausado && (tSub -= dt) <= 0) $('#sub').style.opacity = 0; if (tAn > 0 && !pausado && (tAn -= dt) <= 0) $('#anuncio').style.opacity = 0;
  if (modo === 'intro') { introUp(dt); if (modo === 'intro') { armas.forEach(a => a.visible = false); manoL.visible = false; camara.updateMatrixWorld(); rend.render(escI, camara); } return; }
  if (pausado && !dtF && cuadro.n++ % 6) return; let n;
  if (modo === 'portada') { const t = ms / 1000; const an = innerWidth > innerHeight; camara.position.set((an ? -3.6 : 1.2) + sin(t * .09) * .5, CY + 1.5, an ? 11.5 : 12); camara.rotation.set(an ? .14 : -.12, sin(t * .09) * .03 + .04, 0); n = clima(DIA + 60, dt); hemi.intensity = .75; sol.intensity = 1.1; senal.visible = false; puertaAb = true; luzHogar.position.z = 1; anima(decor, dt, 0, false, false); decor.root.visible = true; luzHogar.intensity = 60 + sin(t * 9) * 6; }
  else { if (modo === 'juego') juegoUp(dt); if (modo === 'intro') return; if (!pausado) vista(dt); n = clima(E.t, pausado ? 0 : dt); luzHogar.intensity = E.lena > 0 ? 24 + sin(ms / 90) * 3 + random() * 3 : 0; }
  fuegoHogar.visible = E.lena > 0; fuegoHogar.children.forEach((f, i) => f.scale.set(1, .8 + sin(ms / 70 + i * 2) * .3, 1)); hojaP.rotation.y = mix(hojaP.rotation.y, puertaAb ? 1.9 : 0, min(1, dt * 7)); foco.intensity = linterna && modo !== 'portada' ? 72 * (E.st.pila < 12 && random() < .15 ? .2 : 1) : 0; const noc = n > .55; if (sol.castShadow !== !noc && op.cal > 0) { sol.castShadow = !noc; }
  const fs = [...activas, ...(farolOn() && modo !== 'portada' ? [-1, 1].map(s => ({ arde: 0, d: { x: s * 3.3, z: CD + 2.5 }, g: { position: { y: CY - .2 } } })) : [])].filter(t => t.arde > 0 || !t.d.k || encendida(t)).sort((a, b) => hypot(a.d.x - J.x, a.d.z - J.z) - hypot(b.d.x - J.x, b.d.z - J.z)); for (const t of activas) if (t.g.llama) { t.g.llama.visible = t.arde > 0 || encendida(t); t.g.llama.scale.y = .85 + sin(ms / 80 + t.d.x) * .25; } luces.forEach((l, i) => { const t = fs[i]; l.intensity = t ? (t.arde > 0 ? 45 : 20) + random() * 3 : 0; if (t) l.position.set(t.d.x, t.g.position.y + 2.2, t.d.z); }); const be = proy.find(p => p.t === 'bengala'); luzB.intensity = be ? 70 + random() * 25 : 0; if (modo === 'muerte' && verdugo && verdugo.b) { luzB.intensity = 3 + random() * 2; luzB.position.set(J.x, J.y + 1.3, J.z); } if (be) luzB.position.set(be.x, be.y + .6, be.z);
  haz.rotation.y += dt * .3; if (E.noche < 3 && random() < dt * 2.2) nube(LUG.avion.x + 6, LUG.avion.h + 3, LUG.avion.z + 2, 0x2c2f2f, 3.4, 7, 2.2, .4); if (E.lena > 0 && random() < dt * 1.2) nube(0, CY + 5.2, -2.9, 0x8d9492, 1.2, 4, 1.1, .22); for (const o of nubes) if (o.v > 0) { o.v -= dt; const k = 1 - o.v / o.m; o.s.position.x += o.vx * dt; o.s.position.y += o.vy * dt; o.s.position.z += o.vz * dt; o.s.scale.setScalar(o.tam * (.6 + k * 1.6)); o.s.material.opacity = o.op * (1 - k); if (o.v <= 0) o.s.visible = false; }
  if (!pausado && modo !== 'portada') Sangre.up(dt); temporal = temporal.filter(o => { if (!o.f(o, dt)) return true; escena.remove(o.m); }); lluvia.visible = !!llueve && !dentro(camara.position.x, camara.position.z); if (lluvia.visible) lluvia.position.set(camara.position.x, camara.position.y - 5 - (ms / 1000 * 15 % 3), camara.position.z);
  for (const c of cangrejos) if (c.on) { c.t += dt; const h = hypot(c.x - J.x, c.z - J.z); if (h > 70) { c.g.visible = false; continue; } c.g.visible = true; const a = floor(c.t * .4 + c.a * 9), v = hash(a, 3) > .45 ? .7 : 0, g = hash(a, 8) * 6.28, x = c.x + cos(g) * v * dt, z = c.z + sin(g) * v * dt, y = alt(x, z); if (y > .15 && y < 2.4) { c.x = x; c.z = z; } c.g.position.set(c.x, alt(c.x, c.z), c.z); c.g.rotation.y = -g + PI / 2; }
  const dl = $('#dolor'); if (modo === 'juego') dl.style.opacity = max(E.st.salud < 30 ? .25 : 0, dl.style.opacity - dt * 1.3); if (!CALMA && !pausado) $('#grano').style.backgroundPosition = `${random() * 180 | 0}px ${random() * 180 | 0}px`;
  if ((tAmb -= dt) < 0) { tAmb = .4; S.ambiente(n, modo === 'juego' ? tensión : 0, llueve, clamp((hypot(J.x, J.z) - 80) / 60)); if (modo === 'juego' && random() < .16) n > .6 ? !llueve && tensión < .3 && S.grillo() : n < .2 && S.ave(); }
  rend.render(escena, camara);
  if (!dtF && modo === 'juego') { tMed += dt; nMed++; if (tMed > 3) { const f = nMed / tMed; if (f < 32 && escala > .55) { escala *= .85; talla(); } else if (f > 57 && escala < 1) { escala = min(1, escala * 1.08); talla(); } tMed = nMed = 0; } }
} cuadro.n = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden && modo === 'juego') pausa(); });
window.claude?.hot?.snapshot?.(() => { if (['juego', 'panel', 'pausa'].includes(modo) && !esNoche() && !bichos.length) guarda(); return { copia }; }); const arranque = d => { talla(); portada(); iniciaCuenta(d && d.copia); if (!window.PRUEBA) rend.setAnimationLoop(m => cuadro(m)); }; window.claude?.hot?.ready ? window.claude.hot.ready(arranque) : arranque(window.claude?.hot?.data);
