// Cuentas y guardado en la nube. Tres casos:
//  claude   -> la página abierta en claude.ai: la identidad y los datos privados los da Claude
//  firebase -> tu sitio público, con config.js completo: nombre y contraseña
//  local    -> sin configurar o sin internet: solo este equipo
const Cuenta = (() => {
  const N = window.NUBE || {}, KS = 'isla-hueso-sesion', tipo = window.claude?.use ? 'claude' : N.apiKey && N.projectId ? 'firebase' : 'local';
  const ls = { g(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, s(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
  // Firebase pide un correo: se arma uno interno a partir del nombre. No existe ni recibe mensajes; solo hace único al nombre.
  const llano = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, '_'), valido = n => /^[a-z0-9_-]{3,20}$/.test(llano(n)), interno = n => llano(n) + '@isla-hueso.onrender.com';
  const limite = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('SIN_RED')), ms))]);
  let ses = null, doc = null, tk = null, vence = 0, pend = null, enCurso = false;
  async function pide(url, o = {}) { let r; try { r = await limite(fetch(url, o)); } catch { throw Error('SIN_RED'); } const j = await r.json().catch(() => ({})); if (!r.ok) { const e = Error((j.error?.message || j.error?.status || 'ERROR') + ''); e.http = r.status; throw e; } return j; }
  const auth = (que, b) => pide(`https://identitytoolkit.googleapis.com/v1/accounts:${que}?key=${N.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  const abre = (r, nombre) => { tk = r.idToken; vence = Date.now() + 3300e3; ses = { uid: r.localId, rt: r.refreshToken, nombre: nombre || r.displayName || '' }; ls.s(KS, ses); };
  async function token() { if (tk && Date.now() < vence) return tk; const r = await pide(`https://securetoken.googleapis.com/v1/token?key=${N.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: ses.rt }) }); tk = r.id_token; vence = Date.now() + 3300e3; ses.rt = r.refresh_token; ls.s(KS, ses); return tk; }
  const url = () => `https://firestore.googleapis.com/v1/projects/${N.projectId}/databases/(default)/documents/partidas/${ses.uid}`;
  async function lee() { // null: no hay nada guardado. Lanza error si no se pudo leer.
    if (tipo === 'claude') { const s = await limite(doc.get()); if (!s.exists) { if (s.metadata?.fromCache) throw Error('SIN_RED'); return null; } return s.data(); }
    try { const f = (await pide(url(), { headers: { Authorization: 'Bearer ' + await token() } })).fields || {}; return { nombre: f.nombre?.stringValue, json: f.json?.stringValue }; } catch (e) { if (e.http === 404) return null; throw e; }
  }
  async function escribeN(d) { if (tipo === 'claude') return limite(doc.set(d)); return pide(url(), { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ fields: { nombre: { stringValue: d.nombre }, json: { stringValue: d.json } } }) }); }
  return {
    tipo, get lista() { return !!ses; }, get nombre() { return ses?.nombre || ''; }, get clave() { return 'isla-hueso-1' + (ses && ses.uid !== 'local' ? ':' + ses.uid : ''); },
    async reanuda() { // devuelve lo guardado si ya hay cuenta, o null si hay que crearla
      if (tipo === 'claude') { const [u, db] = await limite(Promise.all([claude.use('user'), claude.use('db')]), 15000); const id = u && db && await limite(u.id()); if (!id) throw Error('SIN_SESION'); doc = db.doc(`data/users/${id}/partida`); const d = await lee(); this.uid = id; if (!d) return null; ses = { uid: id, nombre: d.nombre || 'Superviviente' }; return d; }
      if (tipo === 'firebase') { ses = ls.g(KS); if (!ses) return null; try { const d = await lee(); if (d?.nombre) ses.nombre = d.nombre; return d || {}; } catch (e) { if (/TOKEN|USER_|INVALID/.test(e.message)) { ses = null; ls.s(KS, null); return null; } return { sinRed: true }; } }
      return null;
    },
    valido, async crea(nombre, clave) { if (tipo === 'claude') { await escribeN({ nombre, json: '' }); ses = { uid: this.uid, nombre }; return null; } abre(await auth('signUp', { email: interno(nombre), password: clave, returnSecureToken: true }), nombre); await escribeN({ nombre, json: '' }).catch(() => { }); return null; },
    async entra(nombre, clave) { abre(await auth('signInWithPassword', { email: interno(nombre), password: clave, returnSecureToken: true }), nombre); try { const d = await lee(); if (d?.nombre) { ses.nombre = d.nombre; ls.s(KS, ses); } return d; } catch { return { sinRed: true }; } },
    soloAqui() { ses = { uid: 'local', nombre: '' }; },
    sale() { ses = null; tk = null; pend = null; ls.s(KS, null); },
    async borra() { const h = { Authorization: 'Bearer ' + await token() }; await pide(url(), { method: 'DELETE', headers: h }); await auth('delete', { idToken: tk }); ls.s(this.clave, null); this.sale(); },
    guarda(p, avisa) { // sube siempre lo último, de a uno
      if (!ses || ses.uid === 'local') return; pend = { p, avisa }; if (enCurso) return; enCurso = true;
      (async () => { while (pend) { const x = pend; pend = null; try { await escribeN({ nombre: ses.nombre, json: JSON.stringify(x.p) }); x.avisa?.(true); } catch { x.avisa?.(false); } } enCurso = false; })();
    }
  };
})();
