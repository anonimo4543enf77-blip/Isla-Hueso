// Todo el sonido se sintetiza aquí: no hay archivos de audio.
const S = (() => {
  let ac, out, ruido, mar, viento, dron, dronF, vol = .7;
  const now = () => ac.currentTime;
  function start() {
    if (ac) { ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createGain(); out.gain.value = vol;
    const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    mar = fondo('lowpass', 420, .13); viento = fondo('bandpass', 700, .02);
    dron = ac.createGain(); dron.gain.value = 0; dronF = ac.createBiquadFilter(); dronF.type = 'lowpass'; dronF.frequency.value = 130;
    for (const f of [41, 43.4, 61.5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(dronF); o.start(); }
    dronF.connect(dron); dron.connect(out);
  }
  function fondo(tipo, f, v) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    s.buffer = ruido; s.loop = true; b.type = tipo; b.frequency.value = f; g.gain.value = v;
    l.frequency.value = .09 + Math.random() * .08; lg.gain.value = v * .5; l.connect(lg); lg.connect(g.gain); l.start();
    s.connect(b); b.connect(g); g.connect(out); s.start(); return g;
  }
  const pos = p => { // p = {d: distancia, a: ángulo relativo}
    const g = ac.createGain(); g.gain.value = p ? 1 / (1 + Math.pow(p.d / 9, 1.7)) : 1;
    if (p && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = Math.sin(p.a) * .85; g.connect(s); s.connect(out); } else g.connect(out);
    return g;
  };
  function tono(f, dur, v = .2, tipo = 'sine', f2 = f, p, at = 0) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = now() + at;
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(8, f2), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(pos(p)); o.start(t); o.stop(t + dur + .05);
  }
  function soplo(f, dur, v = .3, p, tipo = 'lowpass', f2 = f, at = 0) {
    if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = now() + at;
    s.buffer = ruido; b.type = tipo; b.Q.value = tipo === 'bandpass' ? 3 : .7; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(pos(p)); s.start(t, Math.random() * 2); s.stop(t + dur + .05);
  }
  function voz(base, dur, v, p, aspero = 30, forma = 1.6) { // gruñido con modulación
    if (!ac) return; const t = now(), o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), b = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * forma, t + dur * .3); o.frequency.linearRampToValueAtTime(base * .6, t + dur);
    m.type = 'square'; m.frequency.value = aspero; mg.gain.value = base * .45; m.connect(mg); mg.connect(o.frequency);
    b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(base * 3, t); b.frequency.linearRampToValueAtTime(base * 7, t + dur * .35); b.frequency.linearRampToValueAtTime(base * 2.5, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(b); b.connect(g); g.connect(pos(p)); o.start(t); m.start(t); o.stop(t + dur); m.stop(t + dur);
  }
  return {
    start, tono, soplo, voz,
    volumen(v) { vol = v; if (out) out.gain.value = v; },
    ambiente(noche, tension, lluvia, costa) {
      if (!ac) return; const t = now();
      mar.gain.setTargetAtTime(.03 + costa * .16, t, 1); viento.gain.setTargetAtTime(.02 + noche * .035 + lluvia * .12, t, 1.5);
      dron.gain.setTargetAtTime(noche * .05 + tension * .17, t, .8); dronF.frequency.setTargetAtTime(110 + tension * 260, t, .6);
    },
    grillo() { for (let i = 0; i < 4; i++) tono(4300, .05, .012, 'sine', 4300, { d: 4, a: Math.random() * 6 }, i * .08); },
    ave() { const f = 1500 + Math.random() * 1400, p = { d: 9, a: Math.random() * 6 }; for (let i = 0; i < 3; i++) tono(f, .13, .05, 'sine', f * 1.35, p, i * .19); },
    paso(d) { soplo(d ? 260 : 700, .11, d ? .16 : .08); },
    hacha() { soplo(900, .14, .5, null, 'lowpass', 160); tono(170, .1, .3, 'triangle', 70); },
    piedra() { soplo(3200, .09, .3, null, 'bandpass', 1500); tono(620, .07, .12, 'square', 300); },
    aire() { soplo(900, .16, .12, null, 'bandpass', 300); },
    carne() { soplo(500, .16, .55, null, 'lowpass', 120); tono(110, .14, .3, 'sine', 50); },
    toma() { tono(420, .08, .07, 'triangle', 640); },
    hecho() { soplo(1300, .09, .3); soplo(1100, .09, .3, null, 'lowpass', 300, .15); },
    puerta(abre) { voz(abre ? 95 : 75, .5, .1, null, 14, 1.3); if (!abre) soplo(300, .15, .5, null, 'lowpass', 80, .25); },
    golpe(p) { soplo(240, .3, 1.1, p, 'lowpass', 60); tono(62, .3, .7, 'sine', 32, p); soplo(1600, .1, .25, p, 'bandpass', 700, .03); },
    rompe(p) { for (let i = 0; i < 5; i++) soplo(1800 - i * 200, .16, .6, p, 'lowpass', 200, i * .05); tono(50, .6, .8, 'sine', 25, p); },
    metal(p) { tono(880, .5, .22, 'square', 860, p); tono(1310, .4, .15, 'square', 1290, p); soplo(4000, .1, .4, p, 'highpass'); },
    latas(p) { for (let i = 0; i < 9; i++) tono(1200 + Math.random() * 1800, .1, .16, 'square', 900, p, i * .07 + Math.random() * .04); },
    fuego(p) { soplo(600, .8, .6, p, 'lowpass', 150); },
    corazon(v) { tono(56, .13, v, 'sine', 38); tono(50, .13, v * .7, 'sine', 34, null, .2); },
    susurro(a) { for (let i = 0; i < 6; i++) soplo(1500 + Math.random() * 1600, .13, .13, { d: 3, a }, 'bandpass', 1800, i * .15 + Math.random() * .05); },
    silbido(ang, v) { [262, 294, 330, 349, 392, 440, 494].forEach((f, i) => tono(f * 2, .34, .2 * v, 'sine', f * 2.03, { d: 1, a: ang }, i * .3)); }, // do a si: fuerte = lejos
    tue(p) { for (const t of [0, .42]) { tono(980, .12, .16, 'triangle', 700, p, t); tono(620, .22, .14, 'triangle', 430, p, t + .1); } },
    llanto(p) { for (let i = 0; i < 4; i++) tono(700 - i * 45, .75, .13, 'sine', 470 - i * 35, p, i * .8); soplo(1300, 3, .05, p, 'bandpass', 600); },
    llamado(p) { tono(520, .35, .12, 'triangle', 640, p); tono(640, .6, .12, 'triangle', 430, p, .4); },
    dodo(p, v) { voz(300, .22, .3 * v, p, 24, 1.5); voz(250, .34, .34 * v, p, 21, 1.3); tono(420, .2, .09 * v, 'triangle', 260, p, .1); },
    grito(b, p) { voz(b * 2.3 + 160, 1.25, 1.1, p, 67, 2.1); voz(b * .9 + 60, 1.4, .9, p, 29, 1.5); soplo(2600, 1, .7, p, 'bandpass', 900); },
    jadeo(p) { for (let i = 0; i < 3; i++) { soplo(700, .38, .5, p, 'bandpass', 380, i * .62); soplo(420, .26, .35, p, 'bandpass', 600, i * .62 + .36); } },
    rasguno(p) { for (let i = 0; i < 4; i++) soplo(3400 - i * 300, .28, .45, p, 'bandpass', 1500, i * .19); for (let i = 0; i < 3; i++) tono(900 + i * 130, .22, .05, 'sawtooth', 620, p, i * .2); },
    pisada(p, v) { tono(58, .2, .55 * v, 'sine', 30, p); soplo(380, .14, .4 * v, p, 'lowpass', 90); },
    susto() { voz(420, 1.3, 1, null, 71, 2.2); voz(97, 1.4, 1, null, 33, 1.4); soplo(3000, 1, .8, null, 'bandpass', 600); },
    aviso() { tono(73, 2.4, .35, 'sawtooth', 55); tono(77.5, 2.4, .25, 'sawtooth', 57); soplo(400, 2, .15); },
    trueno() { soplo(300, 3, .9, { d: 5, a: Math.random() * 6 }, 'lowpass', 45); },
    alba() { [392, 494, 587, 784].forEach((f, i) => tono(f, 1.8, .06, 'sine', f, null, i * .3)); },
    motor(dur) { if (!ac) return; tono(88, dur, .3, 'sawtooth', 210); tono(91, dur, .25, 'sawtooth', 190); soplo(500, dur, .5, null, 'lowpass', 1800); },
    choque() { soplo(2500, 2.4, 1.4, null, 'lowpass', 60); tono(70, 2, 1, 'sine', 20); }, pitido() { tono(3100, 4, .05); },
    alarma(p) { for (let i = 0; i < 6; i++) tono(i % 2 ? 660 : 880, .28, .07, 'square', i % 2 ? 660 : 880, p, i * .34); },
    helice() { for (let i = 0; i < 40; i++) soplo(170, .12, .1 + i * .015, null, 'lowpass', 70, i * .13); },
    radio() { for (let i = 0; i < 8; i++) soplo(1800, .2, .12, null, 'bandpass', 900 + Math.random() * 2500, i * .22); }
  };
})();
