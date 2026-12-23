// Isla: relieve, vegetación, lugares y cabaña.
const T = THREE, { sin, cos, PI, hypot, abs, min, max, floor, random } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let semilla = 7; const R = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const ruido2 = (x, y) => { const i = floor(x), j = floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fbm = (x, y) => ruido2(x, y) * .55 + ruido2(x * 2.1, y * 2.1) * .3 + ruido2(x * 4.3, y * 4.3) * .15;

const CY = 5, PISO = CY + .25; let CW = 3.5, CD = 3, DX = 0, DZ = 0; // medio ancho y medio fondo; DX y DZ, cuánto creció al ampliarla.
// // cabaña centrada en 0,0
const LUG = {
  cabana: { n: 'Cabaña', x: 0, z: 0, r: 20, h: CY },
  avion: { n: 'Restos del avión', x: 25, z: 138, r: 22, h: 1.5 },
  cola: { n: 'Cola del avión', x: -78, z: 72, r: 14, h: 5 },
  campo: { n: 'Campamento', x: 88, z: 34, r: 13, h: 5 },
  circulo: { n: 'Círculo de piedra', x: -98, z: -40, r: 14, h: 9 },
  faro: { n: 'Faro', x: 30, z: -132, r: 13, h: 11 },
  barco: { n: 'Barco varado', x: 134, z: -58, r: 15, h: 1.2 },
};
const SEND = ['avion', 'cola', 'campo', 'circulo', 'faro', 'barco'].map((k, i) => { const p = LUG[k]; return [[0, 7], [p.x * .5 + p.z * .13 * (i % 2 ? 1 : -1), p.z * .5 + p.x * .13], [p.x, p.z]]; });
function dSend(x, z) {
  let m = 99; for (const s of SEND) for (let i = 0; i < 2; i++) {
    const [ax, az] = s[i], [bx, bz] = s[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    m = min(m, hypot(x - ax - dx * t, z - az - dz * t));
  } return m;
}
function relieve(x, z) {
  const a = Math.atan2(z, x), d = hypot(x, z) / (168 + sin(a * 3 + 1) * 10 + sin(a * 5) * 7);
  const b = suave(1.06, .78, d); let h = -5 + b * 8.5 + suave(.85, .35, d) * (fbm(x * .022 + 9, z * .022) - .36) * 17;
  h += suave(60, 0, hypot(x + 55, z + 105)) * 13 + suave(45, 0, hypot(x - 30, z + 132)) * 5;
  for (const k in LUG) { const p = LUG[k], t = suave(p.r * 1.9, p.r * .8, hypot(x - p.x, z - p.z)); h = mix(h, p.h, t); }
  return h;
}
const TAM = 460, NS = 184, PASO = TAM / NS, HH = new Float32Array((NS + 1) ** 2);
for (let j = 0; j <= NS; j++) for (let i = 0; i <= NS; i++) HH[j * (NS + 1) + i] = relieve(i * PASO - TAM / 2, j * PASO - TAM / 2);
function alt(x, z) {
  const fx = clamp((x + TAM / 2) / PASO, 0, NS - .001), fz = clamp((z + TAM / 2) / PASO, 0, NS - .001), i = floor(fx), j = floor(fz), u = fx - i, v = fz - j, W = NS + 1;
  const b = HH[(j + 1) * W + i], d = HH[j * W + i + 1]; if (u + v <= 1) { const a = HH[j * W + i]; return a + u * (d - a) + v * (b - a); } const c = HH[(j + 1) * W + i + 1]; return c + (1 - u) * (b - c) + (1 - v) * (d - c); // los mismos dos triángulos que se dibujan
}
function altS(x, z) { // altura con la que se sembró la isla: decide qué crece y dónde, y no debe cambiar
  const fx = clamp((x + TAM / 2) / PASO, 0, NS - .001), fz = clamp((z + TAM / 2) / PASO, 0, NS - .001), i = floor(fx), j = floor(fz), u = fx - i, v = fz - j, W = NS + 1;
  return mix(mix(HH[j * W + i], HH[j * W + i + 1], u), mix(HH[(j + 1) * W + i], HH[(j + 1) * W + i + 1], u), v);
}
const dentro = (x, z) => abs(x) < CW && abs(z) < CD;
const suelo = (x, z) => abs(x) < CW + .1 && z > -CD - .1 && z < CD + 2 ? PISO : alt(x, z);

// ---------- texturas y materiales ----------
function lienzo(n, f, rep) { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; if (rep) t.repeat.set(rep, rep); return t; }
for (let i = 0; i < 13000; i++) R(); // la textura antigua gastaba estos números; sin ellos cambiarían de sitio los árboles de las partidas guardadas
const texSuelo = (() => { // grano fino y manchas suaves, sin cuadros ni junta entre repeticiones
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n);
  const rv = (x, y, p, s) => { x *= p / n; y *= p / n; const i = floor(x), j = floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j), q = (a, b) => hash(a % p + s, b % p + s * 3); return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v); };
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const v = 212 + (rv(x, y, 8, 1) - .5) * 26 + (rv(x, y, 32, 5) - .5) * 40 + (rv(x, y, 96, 9) - .5) * 46 + (hash(x, y + 7) - .5) * 30; d.data[k] = d.data[k + 1] = d.data[k + 2] = clamp(v, 0, 255); d.data[k + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(115, 115); return t;
})();
const texTabla = lienzo(128, (g, n) => { for (let i = 0; i < 6; i++) { const v = 165 + R() * 60 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * n / 6, n, n / 6); for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(30,25,20,${R() * .28})`; g.fillRect(R() * n, i * n / 6 + R() * n / 6, 10 + R() * 60, 1); } g.fillStyle = '#26201a'; g.fillRect(0, i * n / 6, n, 2); g.fillRect(R() * n, i * n / 6, 2, n / 6); } });
const texPiel = lienzo(64, (g, n) => { g.fillStyle = '#ccc'; g.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const v = 110 + R() * 145 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(R() * n, R() * n, 1, 2 + R() * 5); } }, 2);
const texHumo = lienzo(64, (g, n) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); });
const mat = (c, o) => new T.MeshLambertMaterial({ color: c, flatShading: true, ...o });
const mTabla = (c) => mat(c, { map: texTabla, flatShading: false });
const uT = { value: 0 };
const mVeg = mat(0xffffff, { vertexColors: true }); const mPlano = mat(0xffffff, { vertexColors: true });
mVeg.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
 float vv=sin(uT*1.3+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4+position.y*.3)*.012*position.y*position.y*.35; transformed.x+=vv; transformed.z+=vv*.6;
#endif`); };

// ---------- geometría unida con color ----------
const _c = new T.Color();
function pinta(g, c, v = .12) {
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.set(c);
  for (let i = 0; i < n; i += 3) { const k = 1 - v / 2 + R() * v; for (let j = 0; j < 3; j++) { a[(i + j) * 3] = _c.r * k; a[(i + j) * 3 + 1] = _c.g * k; a[(i + j) * 3 + 2] = _c.b * k; } }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
function une(gs) {
  const o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) {
    const t = gs.reduce((s, g) => s + g.attributes[k].array.length, 0), a = new Float32Array(t); let p = 0; for (const g of gs) { a.set(g.attributes[k].array, p); p += g.attributes[k].array.length; }
    o.setAttribute(k, new T.BufferAttribute(a, 3));
  } return o;
}
const caja = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
function arruga(g, a) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (hash(x * 3.1 + y, z * 2.7 + y * 1.3) - .5) * a; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }

// ---------- escena ----------
const escena = new T.Scene(), camara = new T.PerspectiveCamera(72, 1, .06, 900); camara.rotation.order = 'YXZ'; escena.add(camara);
escena.fog = new T.FogExp2(0x9fb5b0, .012);
const hemi = new T.HemisphereLight(0xcfe2e6, 0x4b4a35, 1.6), sol = new T.DirectionalLight(0xfff0d0, 3); escena.add(hemi, sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); Object.assign(sol.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 160 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
const cielo = new T.Mesh(new T.SphereGeometry(700, 24, 16), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: { arr: { value: new T.Color() }, aba: { value: new T.Color() }, noche: { value: 0 }, ast: { value: new T.Vector3(0, 1, 0) }, astC: { value: new T.Color() } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 arr,aba,ast,astC;uniform float noche;
  float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(p);vec3 c=mix(aba,arr,smoothstep(0.,.55,n.y));float d=dot(n,normalize(ast));
  c+=astC*(smoothstep(.9985,.9991,d)+pow(max(d,0.),60.)*.28);vec3 g=floor(n*170.);float s=step(.9965,h(g))*smoothstep(.05,.4,n.y);c+=noche*s*.55*h(g+3.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); cielo.frustumCulled = false; escena.add(cielo);
const mar = new T.Mesh(new T.PlaneGeometry(1300, 1300, 110, 110).rotateX(-PI / 2), new T.MeshPhongMaterial({ color: 0x1f5058, specular: 0x88aaaa, shininess: 60, flatShading: true, transparent: true, opacity: .88 }));
mar.material.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y+=sin(uT*.9+position.x*.13)*.16+sin(uT*.7+position.z*.17+position.x*.05)*.16;'); };
escena.add(mar);

{ // terreno
  const g = new T.PlaneGeometry(TAM, TAM, NS, NS).rotateX(-PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3);
  const arena = new T.Color(0xcdbb8e), pasto = new T.Color(0x5d7440), hoja = new T.Color(0x44542f), roca = new T.Color(0x77766c), tierra = new T.Color(0x7d6746), q = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = HH[i]; p.setY(i, h); const pen = hypot(relieve(x + 1.5, z) - h, relieve(x, z + 1.5) - h);
    q.copy(pasto).lerp(hoja, ruido2(x * .08, z * .08)); q.lerp(arena, suave(3.1, 1.9, h + ruido2(x * .2, z * .2) * .6)); q.lerp(roca, suave(1, 1.7, pen)); q.lerp(tierra, suave(2.6, .8, dSend(x, z)) * suave(1.5, 3, h) * .8); if (h < .3) q.multiplyScalar(.65);
    q.multiplyScalar(.88 + hash(x, z) * .2); q.toArray(c, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, map: texSuelo })); m.receiveShadow = true; escena.add(m);
}

// ---------- colisiones ----------
const celdas = new Map(), kC = (i, j) => i * 1000 + j;
function choca(x, z, r, o) { const c = { x, z, r, on: true, ...o }, k = kC(floor(x / 6), floor(z / 6)); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(c); return c; }
function quitaChoque(c) { const a = celdas.get(kC(floor(c.x / 6), floor(c.z / 6))); a.splice(a.indexOf(c), 1); }
function empuja(p, r) { // aparta p de los obstáculos redondos; devuelve el último tocado
  const ci = floor(p.x / 6), cj = floor(p.z / 6); let t = null;
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const c of celdas.get(kC(i, j)) || []) {
    if (!c.on) continue; const dx = p.x - c.x, dz = p.z - c.z, d = hypot(dx, dz) || .001, m = c.r + r; if (d < m) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; t = c; }
  } return t;
}

// ---------- vegetación ----------
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), CERO = new T.Matrix4().makeScale(0, 0, 0);
const trozos = []; // la vegetación va por parcelas: solo se dibuja lo cercano y lo que está a la vista
function siembra(geo, m, lista, sombra, lado = 58, lejos = 150) {
  const ps = new Map(); for (const o of lista) { if (!o.ya) { o.y += alt(o.x, o.z) - altS(o.x, o.z); o.ya = 1; } const k = floor(o.x / lado) + ',' + floor(o.z / lado); ps.has(k) ? ps.get(k).push(o) : ps.set(k, [o]); }
  return [...ps.values()].map(l => {
    const im = new T.InstancedMesh(geo, m, l.length); l.forEach((o, i) => { o.im = im; o.i = i; pon(o); }); im.castShadow = im.receiveShadow = !!sombra; im.computeBoundingSphere(); im.boundingSphere.radius += .6; im.matrixAutoUpdate = false;
    const c = im.boundingSphere; trozos.push({ im, x: c.center.x, z: c.center.z, r: c.radius, lejos }); escena.add(im); return im;
  });
}
function parcelas(x, z) { for (const t of trozos) t.im.visible = hypot(t.x - x, t.z - z) - t.r < t.lejos; }
function pon(o, visible = true) { o.im.setMatrixAt(o.i, visible ? _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(o.s, o.sy || o.s, o.s)) : CERO); o.im.instanceMatrix.needsUpdate = true; }
const geoPino = une([pinta(new T.CylinderGeometry(.14, .3, 6, 6).translate(0, 3, 0), 0x55402c), ...[[2, 2.7, 3], [1.65, 2.5, 4.6], [1.2, 2.3, 6.1], [.7, 1.9, 7.5]].map(([r, h, y], i) => pinta(arruga(new T.ConeGeometry(r, h, 8), .3).translate(0, y, 0), [0x2c4a30, 0x31533a, 0x365a3a, 0x3f6540][i], .35))]);
const geoArbol = une([pinta(new T.CylinderGeometry(.17, .34, 4.4, 6).translate(0, 2.2, 0), 0x5a4a38), pinta(new T.CylinderGeometry(.06, .13, 2.2, 5).rotateZ(-.8).translate(.8, 4, 0), 0x5a4a38), pinta(new T.CylinderGeometry(.06, .13, 2, 5).rotateX(.8).translate(0, 4.2, .7), 0x5a4a38),
  ...[[0, 5.8, 0, 1.9], [1.5, 5.1, .3, 1.35], [-1.1, 5.2, -.8, 1.4], [.1, 5, 1.5, 1.25]].map(([x, y, z, r]) => pinta(arruga(new T.IcosahedronGeometry(r, 1), .4).scale(1, .75, 1).translate(x, y, z), 0x4a6a35, .4))]);
const geoSeco = une([pinta(new T.CylinderGeometry(.08, .32, 6.5, 6).translate(0, 3.25, 0), 0x6b6257), ...[[.9, 3.4, 0], [-1, 4.3, 2], [.8, 5, 4], [-.9, 2.6, 5]].map(([a, y, r]) => pinta(new T.CylinderGeometry(.02, .09, 2.2, 4).translate(0, 1.1, 0).rotateZ(a).rotateY(r).translate(0, y, 0), 0x6b6257))]);
const geoPalma = (() => {
  const gs = []; for (let i = 0; i < 6; i++) gs.push(pinta(new T.CylinderGeometry(.16, .21, 1.15, 6).rotateZ(-.05 * i).translate(i * i * .045, i * 1.05 + .5, 0), i % 2 ? 0x7a6547 : 0x6b573c));
  for (let k = 0; k < 9; k++) { const g = new T.PlaneGeometry(.75, 3, 2, 5).translate(0, 1.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setXYZ(i, x * (1 - y / 3.3) * 1.2, .5 * y - y * y * .28 - abs(x) * .5, y * .9); } g.computeVertexNormals(); const b = g.clone().scale(1, 1, 1); b.setIndex([...b.index.array].reverse()); b.computeVertexNormals(); for (const f of [g, b]) gs.push(pinta(f.rotateY(k * .7).translate(1.15, 6.1, 0), 0x587238, .3)); }
  for (const [x, z] of [[.3, .2], [-.2, .25], [.05, -.3]]) gs.push(pinta(new T.IcosahedronGeometry(.17, 0).translate(1.15 + x, 5.85, z), 0x5b4a2c)); return une(gs);
})();
const geoMata = (baya) => une([...[[0, .45, 0, .62], [.5, .35, .2, .45], [-.4, .35, .3, .48], [0, .35, -.5, .42]].map(([x, y, z, r]) => pinta(arruga(new T.IcosahedronGeometry(r, 1), .5).translate(x, y, z), baya ? 0x3f5f33 : 0x6d7a45, .4)), ...(baya ? [...Array(16)].map((_, i) => pinta(new T.IcosahedronGeometry(.055, 0).translate(cos(i * 2.4) * .62, .35 + (i % 5) * .13, sin(i * 2.4) * .6), 0xa82840)) : [...Array(9)].map((_, i) => pinta(new T.ConeGeometry(.05, 1.3, 3).rotateZ(cos(i) * .4).rotateX(sin(i * 2) * .4).translate(cos(i * 2) * .3, .7, sin(i * 2) * .3), 0x9aa05c)))]);
const geoRoca = pinta(arruga(new T.IcosahedronGeometry(.8, 1), .5).scale(1, .75, 1), 0x7d7c74, .25);
const geoRama = une([pinta(new T.CylinderGeometry(.05, .08, 1.5, 5).rotateZ(PI / 2).translate(0, .07, 0), 0x6a5136), pinta(new T.CylinderGeometry(.03, .05, .8, 4).rotateZ(PI / 2).rotateY(.7).translate(.3, .07, .2), 0x6a5136)]);
const geoToc = pinta(new T.CylinderGeometry(.26, .34, .45, 7).translate(0, .22, 0), 0x8a6a45);

const arboles = [], matas = [], rocas = [], ramas = [], hierba = [];
const libre = (x, z, m) => { for (const k in LUG) if (hypot(x - LUG[k].x, z - LUG[k].z) < LUG[k].r * (k === 'cabana' ? .78 : .85) + m) return false; return true; };
function esparce(n, f) { let k = 0, t = 0; while (k < n && t++ < n * 12) { const x = (R() - .5) * 360, z = (R() - .5) * 360, h = altS(x, z); if (h > .9 && f(x, z, h)) k++; } }
const lejosDe = (x, z, d) => { for (const a of arboles) if (abs(a.x - x) < d && abs(a.z - z) < d) return false; return true; };
esparce(860, (x, z, h) => {
  const playa = h < 2.5; if (!libre(x, z, 1.5) || dSend(x, z) < 2.4 || !lejosDe(x, z, 2.6)) return; if (playa ? R() > .18 : R() > ruido2(x * .03 + 5, z * .03) * 1.5) return;
  const tipo = playa ? 'palma' : hypot(x - LUG.circulo.x, z - LUG.circulo.z) < 40 ? (R() < .7 ? 'seco' : 'pino') : fbm(x * .015, z * .015 + 4) > .5 ? 'pino' : 'arbol', s = .85 + R() * .6;
  arboles.push({ x, z, y: h - .15, s, sy: s * (.9 + R() * .3), ry: R() * 6.3, tipo, vida: 4, id: arboles.length }); return true;
});
for (const [t, g] of [['pino', geoPino], ['arbol', geoArbol], ['seco', geoSeco], ['palma', geoPalma]]) siembra(g, mVeg, arboles.filter(a => a.tipo === t), true);
arboles.forEach(a => { a.c = choca(a.x, a.z, .38 * a.s, { arb: a }); });
const tocones = arboles.map(a => ({ x: a.x, y: a.y, z: a.z, s: a.s, ry: a.ry, ya: 1 })); siembra(geoToc, mPlano, tocones, false, 58, 60); tocones.forEach(t => pon(t, false));
esparce(170, (x, z, h) => { if (h < 2.4 || !libre(x, z, 0) || dSend(x, z) < 1.8 || !lejosDe(x, z, 1.2)) return; matas.push({ x, z, y: h - .08, s: .8 + R() * .5, ry: R() * 6, baya: R() < .5, id: matas.length }); return true; });
siembra(geoMata(true), mVeg, matas.filter(m => m.baya), true, 58, 105); siembra(geoMata(false), mVeg, matas.filter(m => !m.baya), true, 58, 105);
esparce(150, (x, z, h) => { if (!libre(x, z, 1) || dSend(x, z) < 2.6 || !lejosDe(x, z, 1.6)) return; const s = .6 + R() * R() * 1.6; rocas.push({ x, z, y: h + .1 * s, s, ry: R() * 6, vida: 3, id: rocas.length }); return true; });
siembra(geoRoca, mPlano, rocas, true, 58, 120); rocas.forEach(r => r.c = choca(r.x, r.z, .72 * r.s));
esparce(75, (x, z, h) => { if (h < 1.3 || !libre(x, z, -6) || hypot(x, z) < 9 || !lejosDe(x, z, .9)) return; ramas.push({ x, z, y: h + .02, s: 1, ry: R() * 6, id: ramas.length }); return true; });
siembra(geoRama, mPlano, ramas, true, 58, 60);
esparce(5200, (x, z, h) => { if (h < 2.6 || dSend(x, z) < 1.5 || hypot(x, z) < 10.5) return; for (const k in LUG) if (hypot(x - LUG[k].x, z - LUG[k].z) < LUG[k].r * .62) return; hierba.push({ x, z, y: h - .04, s: .6 + R() * .8, ry: R() * 6 }); return true; });
let mHierba; { const gs = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, g = new T.BufferGeometry(); const w = .035, x = cos(a) * .16, z = sin(a) * .16, t = .3 + (i % 3) * .1; g.setAttribute('position', new T.Float32BufferAttribute([x - w, 0, z, x + w, 0, z, x * 2.2, t, z * 2.2, x + w, 0, z, x - w, 0, z, x * 2.2, t, z * 2.2], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); gs.push(pinta(g, 0x71853f, .4)); } mHierba = siembra(une(gs), new T.MeshLambertMaterial({ vertexColors: true }), hierba, false, 26, 58); mHierba.forEach(m => m.receiveShadow = true); }

// ---------- piezas ----------
const M3 = (g, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
const mMetal = mat(0xc9cfcd, { side: T.DoubleSide }), mOscuro = mat(0x2b2f30), mRojo = mat(0xa33a2c), mOxido = mat(0x7a4a30, { side: T.DoubleSide }), mMad = mTabla(0x9b7a55), mMadV = mTabla(0x6d5a45), mPied = mat(0x7b7a72), mTela = mat(0x8a8260, { side: T.DoubleSide }), mHueso = mat(0xd9d0b8), mFuego = new T.MeshBasicMaterial({ color: 0xffa040, fog: false }), mVent = new T.MeshBasicMaterial({ color: 0x6d8f99 }), mVidrio = new T.MeshBasicMaterial({ color: 0xffd890 });
const usos = []; // cosas que se pueden usar
const cofre = [];  // contenedores y chatarra con identificador fijo
function sitio(k) { const g = new T.Group(), p = LUG[k]; g.position.set(p.x, p.h, p.z); escena.add(g); return g; }
function botin(id, tipo, x, z, g) { const y = alt(x, z); g.position.set(x, y, z); g.rotation.y = R() * 6; escena.add(g); const o = { id, tipo, x, z, y: y + .3, g }; cofre.push(o); return o; }
const colMal = [0x7a3b34, 0x2f5a5e, 0x8a7440, 0x3d3f55, 0x57633a];
function maleta() { const g = new T.Group(), m = mat(colMal[floor(R() * 5)]); M3(caja(.8, .28, .5), m, 0, .16, 0, g); M3(caja(.82, .04, .52), mOscuro, 0, .2, 0, g); M3(caja(.22, .05, .05), mOscuro, 0, .2, .29, g); return g; }
function chatarra() { const g = new T.Group(); for (let i = 0; i < 4; i++) { const o = M3(caja(.4 + R() * .5, .05, .3 + R() * .4), R() < .6 ? mMetal : mOxido, (R() - .5) * .5, .1 + i * .09, (R() - .5) * .5, g); o.rotation.set(R() - .5, R() * 6, R() - .5); } return g; }
function cajon() { const g = new T.Group(); M3(caja(.8, .6, .6), mMad, 0, .3, 0, g); M3(caja(.84, .06, .64), mMadV, 0, .6, 0, g); return g; }
const NOTAS = {
  campo: 'Hoja del campamento: «Éramos seis. Ahora ponemos latas colgadas alrededor de las tiendas. No sirven para matar, pero al menos sabes por dónde viene. Lo que vuela no pisa estacas: cuelga redes.»',
  circulo: 'Tallado en la piedra: «LA ISLA TRAE UNO CADA NOCHE. NO LOS CREA. LOS RECUERDA.» Debajo, diez marcas. La décima es un árbol con ojos.',
  faro: 'Bitácora del farero: «Reparé la radio y pedí ayuda. Contestaron. Dijeron que vendrían al amanecer después de la décima noche, como si supieran que eran diez.»',
  barco: 'Cuaderno mojado: «El hombre del bosque teme al fuego. El de las alas rojas lo busca. Mismo fuego, dos noches distintas. Aprende cuál es cuál.»',
  cola: 'Lista de pasajeros: tu asiento es el 18A. Junto a tu nombre alguien escribió a lápiz: «otra vez».',
};
const notas = [];
function nota(k, x, z, y = 0) { const p = LUG[k], o = M3(caja(.3, .02, .4), new T.MeshLambertMaterial({ color: 0xe8dfc2, emissive: 0x3a3626 }), p.x + x, p.h + y + .03, p.z + z); escena.add(o); notas.push({ k, x: p.x + x, z: p.z + z, y: p.h + y + .1, g: o }); }
const PIEZA = { cola: 'Batería', campo: 'Auricular', faro: 'Antena', barco: 'Válvulas' }, piezas = [];
function pieza(k, x, z, y = 0) { const p = LUG[k], g = new T.Group(); M3(caja(.45, .3, .3), mat(0x3d5a4c, { emissive: 0x0c1a14 }), 0, .15, 0, g); M3(new T.CylinderGeometry(.02, .02, .5, 5), mMetal, .12, .5, 0, g); M3(new T.IcosahedronGeometry(.05, 0), mRojo, .12, .76, 0, g); g.position.set(p.x + x, p.h + y, p.z + z); escena.add(g); piezas.push({ k, x: p.x + x, z: p.z + z, y: p.h + y + .3, g }); }
const wc = (k, x, z, r) => choca(LUG[k].x + x, LUG[k].z + z, r);

{ // avión
  const g = sitio('avion'); const tubo = l => new T.CylinderGeometry(2.2, 2.2, l, 18, 4, true).rotateZ(PI / 2);
  M3(tubo(13), mMetal, 0, 1.55, 0, g); const f = M3(caja(12.6, .1, 3.2), mOscuro, 0, .06, 0, g); f.castShadow = false;
  const raya = M3(new T.CylinderGeometry(2.22, 2.22, 13, 14, 1, true, 1.25, .28).rotateZ(PI / 2), mRojo, 0, 1.55, 0, g); raya.material = mat(0xa33a2c, { side: T.DoubleSide }); raya.rotation.x = -.35;
  for (let i = -5; i <= 5; i++) { for (const s of [-1, 1]) { const v = M3(caja(.36, .44, .1), mVent, i, 2.25, s * 2.07, g); v.rotation.x = -s * .33; v.castShadow = false; } if (i % 2) for (const z of [-1, 1]) { M3(caja(.5, .16, .8), mat(0x35576a), i, .5, z, g); M3(caja(.12, .8, .8), mat(0x35576a), i - .28, .9, z, g).rotation.z = R() * .4; wc('avion', i, z * 1.1, .4); } wc('avion', i * 1.25, 2.1, .65); wc('avion', i * 1.25, -2.1, .65); }
  const nar = M3(new T.SphereGeometry(2.2, 12, 8, 0, PI).rotateY(PI / 2), mMetal, 12, 1.1, 3, g); nar.rotation.set(.3, .5, -.3); wc('avion', 12, 3, 2);
  const ala = M3(caja(3, .25, 11), mMetal, -3, .5, -9, g); ala.rotation.set(.09, .25, .05); wc('avion', -2, -6, 1.2); wc('avion', -3, -9, 1.3); wc('avion', -4, -12, 1.2);
  const mt = M3(new T.CylinderGeometry(.95, .8, 2.6, 12, 1, true).rotateZ(PI / 2), mOscuro, -11, .8, 5, g); mt.rotation.y = .6; wc('avion', -11, 5, 1.3);
  [[6, 6], [-5, 6], [2, 8], [-9, -2], [9, -5], [14, -3], [-14, 1], [4, -7]].forEach(([x, z], i) => botin('m' + i, 'maleta', LUG.avion.x + x, LUG.avion.z + z, maleta()));
  for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 7 + (i % 4) * 2.6; botin('a' + i, 'chatarra', LUG.avion.x + cos(a) * r, LUG.avion.z + sin(a) * r * .8 + (abs(sin(a) * r) < 3 ? 4 : 0), chatarra()); }
}
{ // cola
  const g = sitio('cola'); const c = M3(new T.CylinderGeometry(1, 2.1, 7, 12, 1, true).rotateZ(PI / 2), mMetal, 0, 1.4, 0, g); c.rotation.z = .16;
  const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(3, 0); f.lineTo(.6, 4.6); f.lineTo(-.7, 4.6); const t = M3(new T.ExtrudeGeometry(f, { depth: .22, bevelEnabled: false }), mRojo, -3.4, 2.4, -.1, g); t.rotation.z = .1; t.scale.x = -1; t.position.x = -.6;
  for (const s of [-1, 1]) M3(caja(1.5, .15, 3.4), mMetal, -2.8, 2, s * 2.2, g).rotation.x = -s * .2;
  for (let i = -3; i <= 3; i++) wc('cola', i, 0, 1.6 + (i > 0 ? .4 : 0)); for (let i = 0; i < 6; i++) botin('c' + i, 'chatarra', LUG.cola.x + cos(i * 1.05) * 6, LUG.cola.z + sin(i * 1.05) * 6, chatarra());
  for (let i = 0; i < 3; i++) botin('cm' + i, 'maleta', LUG.cola.x + 5 + i * 1.4, LUG.cola.z + 3 - i * 2, maleta()); pieza('cola', 5.4, .3); nota('cola', 4.5, 2.6);
}
{ // campamento
  const g = sitio('campo'); for (const [x, z, r, caida] of [[-4, -3, .4, 0], [4, -4, -.5, 1], [5, 3, -1.6, 0]]) { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = r; g.add(c); for (const s of [-1, 1]) { const l = M3(caja(.05, 2.2, 3), mTela, s * .72, caida ? .35 : .85, 0, c); l.rotation.z = s * (caida ? 1.3 : .72); } M3(new T.CylinderGeometry(.04, .04, 1.8, 5), mMadV, 0, .9, 1.5, c); wc('campo', x, z, 1.4); }
  for (let i = 0; i < 9; i++) M3(new T.IcosahedronGeometry(.24, 0), mPied, cos(i * .7) * .9, .12, sin(i * .7) * .9, g); for (let i = 0; i < 4; i++) { const l = M3(new T.CylinderGeometry(.08, .08, 1.1, 5), mOscuro, 0, .16, 0, g); l.rotation.set(PI / 2, 0, i * .8); }
  for (let i = 0; i < 4; i++) botin('k' + i, 'cajon', LUG.campo.x - 6 + i * 3.4, LUG.campo.z + 6 - (i % 2) * 1.5, cajon()); for (let i = 0; i < 3; i++) botin('ks' + i, 'chatarra', LUG.campo.x - 7, LUG.campo.z - 1 + i * 2, chatarra()); pieza('campo', 2.6, -1.4); nota('campo', -1.8, 1);
}
{ // círculo de piedra
  const g = sitio('circulo'); for (let i = 0; i < 10; i++) { const a = i * PI / 5, h = 2.4 + hash(i, 2) * 2, o = M3(arruga(caja(1, h, .6, 0, h / 2, 0), .25), mPied, cos(a) * 7, -.2, sin(a) * 7, g); o.rotation.set((hash(i, 5) - .5) * .25, -a + PI / 2, (hash(i, 9) - .5) * .3); wc('circulo', cos(a) * 7, sin(a) * 7, .65); }
  M3(arruga(caja(2, .8, 1.2, 0, .4, 0), .15), mPied, 0, 0, 0, g); wc('circulo', 0, 0, 1); for (let i = 0; i < 7; i++) { const p = M3(new T.CylinderGeometry(.04, .06, 2, 5), mMadV, cos(i * .9 + .3) * 4, 1, sin(i * .9 + .3) * 4, g); const c = M3(new T.IcosahedronGeometry(.2, 1), mHueso, p.position.x, 2.1, p.position.z, g); c.scale.set(.8, 1, 1.2); for (const s of [-1, 1]) M3(new T.IcosahedronGeometry(.055, 0), mOscuro, c.position.x + s * .08, 2.13, c.position.z + .19, g); }
  nota('circulo', 0, 0, .85); for (let i = 0; i < 2; i++) botin('q' + i, 'cajon', LUG.circulo.x + 3 - i * 6, LUG.circulo.z + 3, cajon());
}
const haz = new T.Group();
{ // faro
  const g = sitio('faro'); for (let i = 0; i < 5; i++) M3(new T.CylinderGeometry(2.6 - i * .28 - .28, 2.6 - i * .28, 3.2, 14), i % 2 ? mRojo : mat(0xd8d3c4), 0, 1.6 + i * 3.2, 0, g);
  M3(new T.CylinderGeometry(1.9, 1.9, .25, 14), mOscuro, 0, 16.1, 0, g); M3(new T.CylinderGeometry(.9, .9, 1.7, 10, 1, true), new T.MeshBasicMaterial({ color: 0x31443f, transparent: true, opacity: .6 }), 0, 17, 0, g); M3(new T.ConeGeometry(1.4, 1.2, 12), mRojo, 0, 18.4, 0, g); M3(caja(1.1, 2, .2), mMadV, 0, 1, 2.5, g); wc('faro', 0, 0, 2.8);
  haz.position.set(LUG.faro.x, LUG.faro.h + 17, LUG.faro.z); escena.add(haz);
  for (let i = 0; i < 4; i++) botin('f' + i, 'chatarra', LUG.faro.x + 5 * cos(i * 1.6 + .5), LUG.faro.z + 5 * sin(i * 1.6 + .5), chatarra()); for (let i = 0; i < 2; i++) botin('fc' + i, 'cajon', LUG.faro.x - 4 + i * 2, LUG.faro.z + 4.4, cajon()); pieza('faro', 1.7, 3.1); nota('faro', -.9, 3.6);
}
{ // barco
  const g = sitio('barco'), b = new T.Group(); b.rotation.set(.1, .5, .28); g.add(b); const s = new T.SphereGeometry(1, 12, 6, 0, PI * 2, PI / 2, PI / 2).scale(6, 2.6, 2.2); M3(s, mOxido, 0, 1.9, 0, b); M3(caja(8.6, .15, 3), mMad, 0, 1.8, 0, b); M3(caja(2.4, 1.9, 2), mTabla(0xb9b6a2), -1.6, 2.8, 0, b); M3(caja(2.7, .15, 2.3), mRojo, -1.6, 3.8, 0, b); M3(new T.CylinderGeometry(.07, .1, 4.6, 6), mMadV, 1.7, 4, 0, b);
  for (let i = -4; i <= 4; i++) wc('barco', i * cos(.5), -i * sin(.5), 1.7); for (let i = 0; i < 5; i++) botin('b' + i, 'chatarra', LUG.barco.x - 5 + i * 1.4, LUG.barco.z + 5 + (i % 2) * 1.6, chatarra()); for (let i = 0; i < 3; i++) botin('bc' + i, 'cajon', LUG.barco.x - 6.5, LUG.barco.z - 3 + i * 1.9, cajon()); pieza('barco', 3, 4); nota('barco', -3, 4.6);
}
// separa los objetos que quedaron encimados, los apoya en el terreno y da cuerpo a los cajones
const _n = new T.Vector3(), _arriba = new T.Vector3(0, 1, 0);
function apoya(g, x, z, giro) { _n.set(alt(x - .5, z) - alt(x + .5, z), 1, alt(x, z - .5) - alt(x, z + .5)).normalize(); g.position.set(x, suelo(x, z), z); g.quaternion.setFromUnitVectors(_arriba, _n).multiply(_q.setFromAxisAngle(_arriba, giro)); }
{ const rad = { maleta: .5, cajon: .55, chatarra: .62 }; for (let v = 0; v < 40; v++) for (const a of cofre) { for (const b of [...cofre, ...notas, ...piezas]) { if (a === b) continue; const dx = a.x - b.x, dz = a.z - b.z, d = hypot(dx, dz) || .01, m = rad[a.tipo] + (rad[b.tipo] || .35) + .1; if (d < m) { a.x += dx / d * (m - d) * .6; a.z += dz / d * (m - d) * .6; } } empuja(a, rad[a.tipo]); }
  for (const c of cofre) { apoya(c.g, c.x, c.z, c.g.rotation.y); c.y = c.g.position.y + .3; if (c.tipo === 'cajon') c.ch = choca(c.x, c.z, .45); } }
const POZO = { x: 8.5, z: 6 };
{ const g = new T.Group(); g.position.set(POZO.x, alt(POZO.x, POZO.z), POZO.z); escena.add(g); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) M3(arruga(caja(.55, .32, .35), .2), mPied, cos(i * .698 + j * .35) * .85, .16 + j * .3, sin(i * .698 + j * .35) * .85, g).rotation.y = -i * .698 - j * .35 + PI / 2; M3(new T.CircleGeometry(.75, 12).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x0c2226 }), 0, .55, 0, g); for (const s of [-1, 1]) M3(new T.CylinderGeometry(.06, .06, 2.2, 5), mMadV, s, 1.1, 0, g); M3(new T.CylinderGeometry(.08, .08, 2.2, 6).rotateZ(PI / 2), mMad, 0, 2.1, 0, g); choca(POZO.x, POZO.z, 1.05); }

// ---------- cabaña ----------
const cab = new T.Group(); cab.position.y = CY; escena.add(cab);
let hojaP, tablasP = {}, fuegoHogar, hTecho;
const muros = [ // cajas de colisión x0,x1,z0,z1
  [-CW - .1, CW + .1, -CD - .1, -CD + .1], [-CW - .1, -.68, CD - .1, CD + .1], [.68, CW + .1, CD - .1, CD + .1], [-CW - .1, -CW + .1, -CD, CD], [CW - .1, CW + .1, -CD, CD], [-3.4, -3.2, CD + 1.75, CD + 1.95], [3.2, 3.4, CD + 1.75, CD + 1.95]];
const VN = -2.6, VS = 3.6; // ventanas que aparecen al ampliar: una atrás y otra al frente
function medidas(n = 0) {
  CW = [3.5, 5, 6.5][n]; CD = [3, 3.6, 4.4][n]; DX = CW - 3.5; DZ = CD - 3; const p = CW - .2; [[-CW - .1, CW + .1, -CD - .1, -CD + .1], [-CW - .1, -.68, CD - .1, CD + .1], [.68, CW + .1, CD - .1, CD + .1], [-CW - .1, -CW + .1, -CD, CD], [CW - .1, CW + .1, -CD, CD], [-p - .1, -p + .1, CD + 1.75, CD + 1.95], [p - .1, p + .1, CD + 1.75, CD + 1.95]].forEach((b, i) => muros[i].splice(0, 4, ...b)); PUERTA_CAJA.splice(0, 4, -.68, .68, CD - .1, CD + .1);
}
const PUERTA_CAJA = [-.68, .68, CD - .1, CD + .1];
const muebles = []; // cajas que dependen de las mejoras
function arma(lv) {
  cab.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); cab.clear(); tablasP = { ventE: [], ventO: [], ventN: [], ventS: [], techo: [], puerta: [] }; muebles.length = 0; const amp = lv.ampliar || 0;
  const b = (w, h, d, x, y, z, m = mMad, p = cab) => M3(caja(w, h, d), m, x, y, z, p), H = 2.7;
  b(CW * 2 + .2, .25, CD * 2 + .2, 0, .125, 0, mMadV); b(CW * 2, .22, 2, 0, .11, CD + 1, mMadV); for (const s of [-1, 1]) { b(.16, 2.5, .16, s * (CW - .2), 1.35, CD + 1.85, mMadV); }
  const pared = [mTabla(0x6f5c48), mTabla(0x8d6d4a), mTabla(0x9a744a), mTabla(0x857f72)][lv.paredes || 0], y0 = .25 + H / 2;
  const lienzoZ = (x0, x1, z, v) => { if (v === null) return b(x1 - x0, H, .18, (x0 + x1) / 2, y0, z, pared); b(v - .65 - x0, H, .18, (x0 + v - .65) / 2, y0, z, pared); b(x1 - v - .65, H, .18, (x1 + v + .65) / 2, y0, z, pared); b(1.3, .95, .18, v, .72, z, pared); b(1.3, .65, .18, v, 2.62, z, pared); };
  lienzoZ(-CW, CW, -CD, amp ? VN : null); lienzoZ(-CW, -.68, CD, null); lienzoZ(.68, CW, CD, amp > 1 ? VS : null); for (const s of [-1, 1]) { b(.18, H, CD - .65, s * CW, y0, -(CD + .65) / 2, pared); b(.18, H, CD - .65, s * CW, y0, (CD + .65) / 2, pared); b(.18, .95, 1.3, s * CW, .72, 0, pared); b(.18, .65, 1.3, s * CW, 2.62, 0, pared); }
  b(1.36, .5, .18, 0, 2.7, CD, pared); for (const [x, z] of [[-CW, -CD], [CW, -CD], [-CW, CD], [CW, CD]]) b(.3, H + .1, .3, x, y0, z, mMadV);
  if (lv.paredes > 1) for (const s of [-1, 1]) { for (const z of [-1.9, 1.9]) b(.14, H, .22, s * (CW + .12), y0, z, mMadV); b(CW - .9, .2, .12, s * (CW + .85) / 2, 1.5, CD + .13, mMadV); b(CW * 2, .2, .12, 0, 1 + (s + 1) * .5, -CD - .13, mMadV); }
  if (lv.paredes > 2) { for (const s of [-1, 1]) { b(.3, .75, CD * 2 + .4, s * (CW + .08), .37, 0, mPied); b(CW - .75, .75, .3, s * (CW + .75) / 2, .37, CD + .08, mPied); } b(CW * 2, .75, .3, 0, .37, -CD - .08, mPied); }
  if (lv.faroles) for (const s of [-1, 1]) { b(.05, .05, .5, s * (CW - .2), 2.45, CD + 2.05, mOscuro); b(.2, .28, .2, s * (CW - .2), 2.2, CD + 2.25, mVidrio).castShadow = false; b(.26, .06, .26, s * (CW - .2), 2.37, CD + 2.25, mOscuro); }
  // techo de tablones a dos aguas
  const mT = [mTabla(0x5d5145), mTabla(0x7b5f42), mTabla(0x84643f), mat(0x8b9292)][lv.techo]; hTecho = H + .25;
  for (const s of [-1, 1]) { for (let i = 0; i < Math.ceil((CD * 2 + 1) / .85); i++) { if (!lv.techo && [2, 5, 7].includes(i) && (i + s) % 3) continue; const corre = CW + .52, o = b(hypot(corre, 1.65), .09, .82, s * corre / 2, H + 1.07, -CD - .1 + i * .85 - .1, mT); o.userData.ord = hash(i * 3 + 1, s + 7); o.rotation.z = -s * Math.atan2(1.65, corre) + (lv.techo ? 0 : (hash(i, s) - .5) * .06); tablasP.techo.push(o); } }
  for (const z of [-CD, CD]) { const f = new T.Shape(); f.moveTo(-CW, 0); f.lineTo(CW, 0); f.lineTo(0, 1.45); M3(new T.ExtrudeGeometry(f, { depth: .14, bevelEnabled: false }), pared, 0, H + .25, z - .07, cab); } b(.18, .18, CD * 2 + 1, 0, H + 1.6, 0, mMadV);
  if (lv.techo > 1) for (const z of [-1.8, 0, 1.8]) b(CW * 2, .14, .14, 0, H + .2, z, mMadV);
  // puerta
  hojaP = new T.Group(); hojaP.position.set(-.66, .25, CD); cab.add(hojaP); const mP = [mTabla(0xa58a63), mTabla(0xa9824f), mTabla(0x8a6539), mat(0x6f7676)][lv.puerta]; tablasP.puerta.push(b(1.32, 2.2, .1, .66, 1.1, 0, mP, hojaP)); if (lv.puerta) for (const y of [.4, 1.8]) b(1.3, .14, .16, .66, y, 0, mMadV, hojaP); if (lv.puerta > 1) b(1.75, .12, .16, .66, 1.1, 0, mMadV, hojaP).rotation.z = .9; M3(new T.IcosahedronGeometry(.05, 0), mOxido, 1.18, 1.05, .1, hojaP);
  // ventanas
  for (const [k, s] of [['ventE', 1], ['ventO', -1]]) for (let i = 0; i < 4; i++) { const o = b(.08, .24, 1.7, s * (CW + .12), 1.35 + i * .3, 0, lv.ventanas > 2 ? mMetal : lv.ventanas ? mMad : mMadV); o.rotation.x = (hash(i, s + 4) - .5) * (lv.ventanas > 1 ? .08 : .4); tablasP[k].push(o); }
  const tz = (k, x0, z) => { for (let i = 0; i < 4; i++) { const o = b(1.7, .24, .08, x0, 1.35 + i * .3, z, lv.ventanas > 2 ? mMetal : lv.ventanas ? mMad : mMadV); o.rotation.z = (hash(i, x0) - .5) * (lv.ventanas > 1 ? .08 : .4); tablasP[k].push(o); } }; if (amp) tz('ventN', VN, -CD - .12); if (amp > 1) tz('ventS', VS, CD + .12);
  if (amp) { b(2.6, .03, 1.9, .3, .27, .5, mat(0x6d2f28)); b(CW * 2, .16, .16, 0, H + .12, 0, mMadV); for (const s of [-1, 1]) b(.18, H, .18, s * (CW - 1.7), y0, 0, mMadV); muebles.push([-CW + 1.6, -CW + 1.8, -.1, .1], [CW - 1.8, CW - 1.6, -.1, .1]); } // alfombra y vigas de la ampliación
  // muebles
  b(1.5, .08, .7, 2.2, 1.05, -2.45 - DZ, mMad); for (const x of [1.55, 2.85]) b(.08, .8, .6, x, .65, -2.45 - DZ, mMadV); muebles.push([1.4, 3, -2.85 - DZ, -2.05 - DZ]);
  b(.5, .32, .3, 2.55, 1.25, -2.5 - DZ, mat(0x4a5648)); M3(new T.CylinderGeometry(.07, .07, .03, 10).rotateX(PI / 2), mHueso, 2.45, 1.27, -2.34 - DZ, cab); b(.3, .05, .24, 1.8, 1.12, -2.35 - DZ, mRojo).rotation.y = .3;
  if (lv.cama) { b(1.1, .25, 2.1, -2.85 - DX, .45, -1.7 - DZ, mMadV); b(1, .18, 2, -2.85 - DX, .66, -1.7 - DZ, mat(0x6f7f6a)); b(.8, .14, .4, -2.85 - DX, .8, -2.4 - DZ, mHueso); } else { b(1, .1, 1.9, -2.85 - DX, .3, -1.7 - DZ, mat(0x6a6148)); } muebles.push([-3.4 - DX, -2.3 - DX, -2.8 - DZ, -.65 - DZ]);
  // hogar
  for (const x of [-.55, .55]) b(.3, 1, .6, x, .75, -2.6 - DZ, mPied); b(1.4, .3, .65, 0, 1.4, -2.6 - DZ, mPied); if (lv.hogar) { b(.8, 2.6, .5, 0, 2.7, -2.7 - DZ, mPied); b(.8, 1.2, .7, 0, 4.4, -2.9 - DZ, mPied); } else M3(new T.IcosahedronGeometry(.25, 0), mPied, .3, .4, -2.1 - DZ, cab); muebles.push([-.75, .75, -2.9 - DZ, -2.2 - DZ]);
  for (const a of [-.4, .4]) M3(new T.CylinderGeometry(.06, .06, .7, 5).rotateZ(PI / 2).rotateY(a), mOscuro, 0, .35, -2.5 - DZ, cab); fuegoHogar = new T.Group(); for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.ConeGeometry(.12, .5, 5), mFuego); f.position.set((i - 1.5) * .15, .6, -2.5 - DZ); fuegoHogar.add(f); } fuegoHogar.visible = false; cab.add(fuegoHogar);
  if (lv.taller) { b(.8, .1, 2, 2.95 + DX, 1.05, 1.75, mMad); for (const z of [.9, 2.6]) b(.6, .8, .1, 2.95 + DX, .65, z, mMadV); b(.3, .2, .2, 2.9 + DX, 1.2, 1.3, mMetal); b(.5, .04, .16, 2.9 + DX, 1.12, 2.1, mOxido); muebles.push([2.5 + DX, 3.4 + DX, .75, 2.75]); }
  if (lv.colector) { const g = new T.Group(); g.position.set(-5.2 - DX, alt(-5.2 - DX, 2) - CY, 2); cab.add(g); M3(new T.CylinderGeometry(.55, .5, 1.1, 10), mTabla(0x6a5a48), 0, .55, 0, g); M3(new T.CircleGeometry(.5, 10).rotateX(-PI / 2), mat(0x35616a), 0, 1.02, 0, g); const l = M3(new T.PlaneGeometry(2, 1.8).rotateX(-PI / 2), mTela, 0, 2, 0, g); l.rotation.z = .35; for (const s of [-1, 1]) M3(new T.CylinderGeometry(.04, .04, 2.2, 5), mMadV, s * .9, 1.1, .8, g); }
  if (lv.arcon) { b(.72, .5, 1.1, -2.98 - DX, .52, 1.3, mTabla(0x7a5532)); b(.76, .16, 1.14, -2.98 - DX, .84, 1.3, mTabla(0x5f4026)); for (const z of [.95, 1.65]) b(.78, .72, .06, -2.98 - DX, .6, z, mOxido); b(.06, .16, .14, -2.59 - DX, .74, 1.3, mMetal); muebles.push([-3.38 - DX, -2.6 - DX, .74, 1.86]); }
  if (lv.botiquin) { b(.62, .5, .2, -1.45, 1.85, -2.8 - DZ, mat(0xd8d3c4)); b(.3, .08, .02, -1.45, 1.85, -2.69 - DZ, mRojo); b(.08, .3, .02, -1.45, 1.85, -2.688 - DZ, mRojo); }
  if (lv.puas) { const mm = lv.puas > 1 ? mMetal : mMad, u = (x, y, z, rx, rz) => { const o = M3(new T.ConeGeometry(.045, .36, 5), mm, x, y, z, cab); o.rotation.set(rx, 0, rz); }; for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { u(s * (CW + .28), 1.08, (i - 2.5) * .26, 0, -s * PI / 2); u(s * (CW + .28), 2.42, (i - 2.5) * .26, 0, -s * PI / 2); } for (let i = 0; i < 6; i++) u(s * .84, .55 + i * .36, CD + .26, PI / 2, 0); } for (const [si, x, z] of [[amp > 0, VN, -1], [amp > 1, VS, 1]]) if (si) for (let i = 0; i < 6; i++) for (const y of [1.08, 2.42]) u(x + (i - 2.5) * .26, y, z * (CD + .28), z * PI / 2, 0); }
  if (lv.entreno) { const y = alt(5.3 + DX, -3) - CY; b(.14, 2.6, .14, 5.3 + DX, y + 1.3, -3.4, mMadV); b(.12, .12, .8, 5.3 + DX, y + 2.5, -3.1, mMadV); M3(new T.CylinderGeometry(.02, .02, .5, 4), mTela, 5.3 + DX, y + 2.2, -2.8, cab); M3(new T.CylinderGeometry(.24, .26, 1.05, 9), mat(0x6e4a2e), 5.3 + DX, y + 1.45, -2.8, cab); if (lv.entreno > 1) for (const h of [1.15, 1.75]) M3(new T.CylinderGeometry(.275, .275, .08, 9), mRojo, 5.3 + DX, y + h, -2.8, cab); muebles.push([5.05 + DX, 5.55 + DX, -3.5, -2.55]); }
  if (lv.ahumador) { const y = alt(-5.2 - DX, 4.8) - CY; b(1, .5, 1, -5.2 - DX, y + .25, 4.8, mPied); b(.85, 1.2, .85, -5.2 - DX, y + 1.1, 4.8, mTabla(0x5d4a38)); const t = M3(new T.ConeGeometry(.75, .5, 4).rotateY(PI / 4), mMadV, -5.2 - DX, y + 1.95, 4.8, cab); t.castShadow = true; b(.5, .8, .04, -5.2 - DX, y + 1.1, 5.24, mOscuro); muebles.push([-5.75 - DX, -4.65 - DX, 4.25, 5.35]); }
  if (lv.colector) muebles.push([-5.75 - DX, -4.65 - DX, 1.45, 2.55]); if (lv.huerto) muebles.push([-7.5 - DX, -4.5 - DX, -4.7, -1.3]);
  if (lv.huerto) { const g = new T.Group(); g.position.set(-6 - DX, alt(-6 - DX, -3) - CY, -3); cab.add(g); M3(caja(3, .25, 3.4), mat(0x4a3826), 0, .06, 0, g); for (const s of [-1, 1]) M3(caja(.1, .4, 3.5), mMad, s * 1.5, .15, 0, g); for (let i = 0; i < 12; i++) M3(new T.ConeGeometry(.16, .5, 5), mat(0x56793a), (i % 4 - 1.5) * .7, .4, (floor(i / 4) - 1) * 1, g); }
}

// cerco: un anillo con un paso al sur y otro al norte
const CER = { x: 11, n: -9, s: 12 }, tramos = []; { const L = 22 / 7; for (let i = 0; i < 7; i++) if (i !== 3) for (const z of [CER.n, CER.s]) tramos.push({ x: -11 + L * (i + .5), z, r: 0 }); for (let i = 0; i < 7; i++) for (const x of [-11, 11]) tramos.push({ x, z: CER.n + 3 * (i + .5), r: PI / 2 }); }
const PORTON = [[0, CER.s], [0, CER.n]];
function mallaTramo(n) { const g = new T.Group(), h = n > 1 ? 1.9 : 1.35; for (let i = 0; i < 8; i++) { const x = -1.4 + i * .4, a = h * (.92 + hash(i, n) * .16); M3(new T.CylinderGeometry(.07, .085, a, 5), n > 1 ? mMadV : mMad, x, a / 2, 0, g); M3(new T.ConeGeometry(.07, .22, 5), n > 1 ? mMetal : mMad, x, a + .1, 0, g); } for (const y of [.45, h * .75]) M3(caja(3.1, .11, .07), mMadV, 0, y, .08, g); return g; }
