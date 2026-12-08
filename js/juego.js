/* DE POMPADRES A NOBIAS — motor del juego */
(function () {
  'use strict';
  const H = window.HISTORIA, SP = window.SPRITES, MU = window.MUSICA, MJS = window.MINIJUEGOS;
  const W = 240, AL = 160, T = 16;
  const $ = id => document.getElementById(id);
  const cv = $('lienzo'), g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;

  /* =============== datos derivados de la historia =============== */
  H.capitulos.forEach((c, i) => {
    c.n = i + 1;
    c.foto = { id: 'f_' + c.id, archivo: 'fotos/' + c.id + '.jpg', pie: c.frase || 'Próximamente', fecha: c.fecha, titulo: c.titulo };
  });
  const JUGABLES = H.capitulos.filter(c => !c.bloqueo);
  const LOGROS = H.logros.slice(0, 2)
    .concat(H.capitulos.filter(c => c.logro).map(c => ({ id: 'lg_' + c.id, nombre: c.logro.nombre, desc: c.logro.desc, tipo: 'puntaje', cap: c.id, min: c.logro.min })))
    .concat(H.logros.slice(2));

  /* =============== utilidades =============== */
  function hash(x, y, s) {
    let n = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263) + Math.imul((s || 0) + 7, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function tono(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
    return 'rgb(' + c.join(',') + ')';
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DIRS = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] };
  const OPUESTA = { arriba: 'abajo', abajo: 'arriba', izquierda: 'derecha', derecha: 'izquierda' };
  const estrellasTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  /* =============== entrada =============== */
  const ent = { tenidas: new Set(), pulsadas: new Set(), rep: {}, ultDir: null };
  const TECLAS = {
    ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo', ArrowLeft: 'izquierda', KeyA: 'izquierda',
    ArrowRight: 'derecha', KeyD: 'derecha', KeyZ: 'A', Space: 'A', KeyJ: 'A', KeyX: 'B', Escape: 'B', KeyK: 'B',
    Backspace: 'B', Enter: 'START', KeyM: 'START', ShiftRight: 'SELECT', Tab: 'SELECT'
  };
  function presionar(a) {
    MU.iniciar();
    if (ent.tenidas.has(a)) return;
    ent.tenidas.add(a); ent.pulsadas.add(a); ent.rep[a] = 0;
    if (DIRS[a]) ent.ultDir = a;
  }
  function soltar(a) { ent.tenidas.delete(a); }
  addEventListener('keydown', e => { const a = TECLAS[e.code]; if (!a) return; e.preventDefault(); if (!e.repeat) presionar(a); });
  addEventListener('keyup', e => { const a = TECLAS[e.code]; if (a) soltar(a); });
  addEventListener('blur', () => ent.tenidas.clear());
  const pulso = a => ent.pulsadas.has(a);
  function navPulso(a) {
    if (ent.pulsadas.has(a)) return true;
    if (ent.tenidas.has(a)) { ent.rep[a]++; return ent.rep[a] > 18 && (ent.rep[a] - 18) % 6 === 0; }
    return false;
  }
  function dirTenida() {
    if (ent.ultDir && ent.tenidas.has(ent.ultDir)) return ent.ultDir;
    for (const d of Object.keys(DIRS)) if (ent.tenidas.has(d)) return d;
    return null;
  }
  /* ---- controles táctiles: preferencias del aparato (no de la partida) ---- */
  const CLAVE_CTRL = 'pompadre.controles';
  const CTRL = (() => { try { return Object.assign({ modo: 'stick', vibrar: true }, JSON.parse(localStorage.getItem(CLAVE_CTRL) || '{}')); } catch (e) { return { modo: 'stick', vibrar: true }; } })();
  function guardarCtrl() { try { localStorage.setItem(CLAVE_CTRL, JSON.stringify(CTRL)); } catch (e) { /* nada */ } }
  function vib(ms) { if (CTRL.vibrar && navigator.vibrate) try { navigator.vibrate(ms || 8); } catch (e) { /* nada */ } }
  ent.eje = [0, 0];   // vector analógico del joystick (-1..1); [0,0] con la cruceta

  /* ---- Música ON/OFF: preferencia del aparato ---- */
  const CLAVE_MUSICA = 'pompadre.musica';
  let musicaOn = (() => { try { return localStorage.getItem(CLAVE_MUSICA) !== '0'; } catch (e) { return true; } })();
  function ponerMusica(b) {
    musicaOn = b;
    try { localStorage.setItem(CLAVE_MUSICA, b ? '1' : '0'); } catch (e) { /* nada */ }
    MU.activar(b);
    const bt = $('btn-musica'); bt.textContent = b ? '🔊 MÚSICA' : '🔇 MÚSICA'; bt.classList.toggle('off', !b);
  }
  ponerMusica(musicaOn);
  $('btn-musica').addEventListener('pointerdown', e => e.stopPropagation());
  $('btn-musica').addEventListener('click', e => { e.stopPropagation(); MU.iniciar(); ponerMusica(!musicaOn); });

  // Botones sueltos (SELECT, START)
  document.querySelectorAll('.pill[data-b]').forEach(b => {
    const a = b.dataset.b;
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } presionar(a); b.classList.add('on'); vib(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => { soltar(a); b.classList.remove('on'); }));
  });
  // A y B: se puede deslizar el pulgar de uno al otro (o apretar los dos a la vez)
  const zonaAB = $('botones'), dedosAB = new Map();
  function botonEn(x, y) {
    let mejor = null, dm = 1e9;
    zonaAB.querySelectorAll('.bt').forEach(b => {
      const r = b.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < r.width * 0.85 && d < dm) { dm = d; mejor = b; }
    });
    return mejor;
  }
  function refrescarAB() {
    const activos = new Set([...dedosAB.values()].filter(Boolean));
    zonaAB.querySelectorAll('.bt').forEach(b => {
      const a = b.dataset.b, on = activos.has(b);
      if (on && !ent.tenidas.has(a)) { presionar(a); vib(); }
      if (!on && ent.tenidas.has(a)) soltar(a);
      b.classList.toggle('on', on);
    });
  }
  zonaAB.addEventListener('pointerdown', e => { e.preventDefault(); try { zonaAB.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } dedosAB.set(e.pointerId, botonEn(e.clientX, e.clientY)); refrescarAB(); });
  zonaAB.addEventListener('pointermove', e => { if (!dedosAB.has(e.pointerId)) return; const b = botonEn(e.clientX, e.clientY); if (b !== dedosAB.get(e.pointerId)) { dedosAB.set(e.pointerId, b); refrescarAB(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zonaAB.addEventListener(ev, e => { if (dedosAB.delete(e.pointerId)) refrescarAB(); }));

  // Direcciones: cruceta (8 direcciones) o joystick flotante, en la misma zona izquierda
  const zonaDir = $('izq'), cruz = $('cruz'), stick = $('stick'), pomo = $('stick-pomo');
  let dirsAct = [], dedo = null, origen = null;
  function ponerDirs(ds) {
    if (ds.join() === dirsAct.join()) return;
    dirsAct.forEach(d => { if (!ds.includes(d)) soltar(d); });
    const nuevas = ds.filter(d => !dirsAct.includes(d));
    nuevas.forEach(presionar);
    if (nuevas.length) { ent.ultDir = nuevas[0]; vib(); }
    dirsAct = ds; cruz.dataset.dir = ds.join(' ');
  }
  // Ángulo → direcciones. Las diagonales son una franja angosta para no fallar las rectas.
  function dirsDe(dx, dy, diagonal) {
    const h = dx > 0 ? 'derecha' : 'izquierda', v = dy > 0 ? 'abajo' : 'arriba';
    // ángulo respecto del eje horizontal, 0..90
    const a = Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI;
    if (Math.abs(a - 45) <= diagonal) return [v, h];
    return a < 45 ? [h] : [v];
  }
  function moverDir(e) {
    if (CTRL.modo === 'stick') {
      const R = stick.offsetWidth * 0.42 || 50;
      let dx = e.clientX - origen[0], dy = e.clientY - origen[1];
      const m = Math.hypot(dx, dy);
      if (m > R) { dx *= R / m; dy *= R / m; }
      pomo.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      const n = Math.min(1, m / R);
      ent.eje = n < 0.18 ? [0, 0] : [dx / R, dy / R];
      ponerDirs(n < 0.35 ? [] : dirsDe(dx, dy, 22.5));
    } else {
      const r = cruz.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 0.12) return;   // centro muerto: mantiene lo que había
      ponerDirs(dirsDe(dx, dy, 14));
    }
  }
  zonaDir.addEventListener('pointerdown', e => {
    if (dedo !== null) return;
    e.preventDefault(); dedo = e.pointerId;
    try { zonaDir.setPointerCapture(dedo); } catch (x) { /* nada */ }
    if (CTRL.modo === 'stick') {
      // el joystick aparece donde pones el dedo
      const z = zonaDir.getBoundingClientRect();
      origen = [e.clientX, e.clientY];
      stick.style.left = (e.clientX - z.left) + 'px'; stick.style.top = (e.clientY - z.top) + 'px';
      stick.classList.add('activo');
    }
    moverDir(e);
  });
  zonaDir.addEventListener('pointermove', e => { if (e.pointerId === dedo) moverDir(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zonaDir.addEventListener(ev, e => {
    if (e.pointerId !== dedo) return;
    dedo = null; ponerDirs([]); ent.eje = [0, 0];
    pomo.style.transform = ''; stick.classList.remove('activo'); stick.style.left = stick.style.top = '';
  }));
  function aplicarModoCtrl() {
    document.body.dataset.ctrl = CTRL.modo;
    $('sel-modo').textContent = CTRL.modo === 'stick' ? '🕹' : '✚';
  }
  function cambiarModoCtrl() {
    CTRL.modo = CTRL.modo === 'stick' ? 'cruz' : 'stick';
    guardarCtrl(); aplicarModoCtrl();
    ponerDirs([]); ent.eje = [0, 0];
    aviso(CTRL.modo === 'stick' ? '🕹 Joystick: toca y arrastra donde quieras' : '✚ Cruceta');
  }
  aplicarModoCtrl();
  // iOS: sin zoom por pellizco ni doble toque, sin menú al mantener apretado
  ['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('.p-cuerpo')) e.preventDefault(); }, { passive: false });

  /* =============== guardado =============== */
  const CLAVE = 'pompadre.partida.v1';
  const INICIO = { x: 15, y: 10 };
  function nuevaPartida() {
    return { v: 2, mapa: 'pueblo', x: INICIO.x, y: INICIO.y, dir: 'abajo', caps: {}, records: {}, estrellas: {}, recuerdos: {}, fotos: {}, logros: {}, flags: {}, pasos: 0, tiempo: 0, musica: true, ropa: { pao: {}, fer: {} }, creada: Date.now() };
  }
  function cargar() {
    try { const s = localStorage.getItem(CLAVE); return s ? Object.assign(nuevaPartida(), JSON.parse(s)) : null; } catch (e) { return null; }
  }
  let P = null;
  function guardar() {
    if (!P) return;
    if (mapa) { P.mapa = 'pueblo'; P.x = jug.x; P.y = jug.y; P.dir = jug.dir; }
    try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  }

  /* =============== reglas de la historia =============== */
  const completo = id => !!(P && P.caps[id] && P.caps[id].completo);
  function estadoCap(c) {
    if (completo(c.id)) return { estado: 'completo' };
    if (c.bloqueo) return { estado: 'bloqueado', pista: c.bloqueo };
    const prev = H.capitulos[c.n - 2];
    if (prev && !completo(prev.id)) return { estado: 'bloqueado', pista: 'Completa primero el capítulo ' + prev.n + '.' };
    return { estado: 'disponible' };
  }
  function todosRecuerdos() {
    return JUGABLES.map(c => ({ id: 'r_' + c.id, cap: c, titulo: c.titulo, texto: c.recuerdo }))
      .concat([{ id: H.secreto.recuerdo.id, cap: null, titulo: H.secreto.recuerdo.titulo, texto: H.secreto.recuerdo.texto }]);
  }
  function todasFotos() {
    return H.capitulos.map(c => Object.assign({ de: 'Capítulo ' + c.n, cap: c }, c.foto)).concat([Object.assign({ de: 'Secreta' }, H.secreto.foto)]);
  }
  function cumple(l) {
    switch (l.tipo) {
      case 'inicio': return true;
      case 'flag': return (P.flags[l.f] || 0) >= (l.n || 1);
      case 'cap': return completo(l.cap);
      case 'puntaje': return completo(l.cap) && (P.records[l.cap] || 0) >= l.min;
      case 'pasos': return P.pasos >= l.n;
      case 'recuerdos': return todosRecuerdos().every(r => P.recuerdos[r.id]);
      case 'fotos': return todasFotos().filter(f => !(f.cap && f.cap.bloqueo)).every(f => P.fotos[f.id]);
    }
    return false;
  }
  function revisarLogros() {
    if (!P) return;
    LOGROS.forEach(l => {
      if (!P.logros[l.id] && cumple(l)) { P.logros[l.id] = Date.now(); aviso('🏆 Logro: <b>' + esc(l.nombre) + '</b>', 'logro'); }
    });
    guardar();
  }

  /* =============== pueblo =============== */
  function grilla(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  const COLS = [3, 10, 17, 24];

  function crearPueblo() {
    const N = H.capitulos.length, filas = Math.floor(N / 4) + 1;
    const w = 30, h = 6 + 9 * filas, t = grilla(w, h, '.');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || y === 1 || x === w - 1 || y === h - 1) t[y][x] = 'T';
      else if (hash(x, y, 3) < 0.08) t[y][x] = ',';
    }
    const camino = (x, y) => { if (t[y] && t[y][x] !== undefined && t[y][x] !== 'C') t[y][x] = '='; };
    for (let r = 0; r < filas; r++) for (let x = 2; x <= 27; x++) camino(x, 8 + 9 * r);
    for (let y = 8; y <= 8 + 9 * (filas - 1); y++) camino(8, y);
    for (let y = 8; y <= 8 + 9 * Math.max(0, filas - 2); y++) camino(22, y);
    for (let y = 9; y <= 10; y++) for (let x = 12; x <= 18; x++) t[y][x] = '=';

    // árboles decorativos en las franjas libres
    for (let y = 2; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const yy = y % 9;
      if ((yy === 0 || yy === 1 || yy === 2) && t[y][x] !== '=' && !(y < 12 && x >= 10 && x <= 20) && hash(x, y, 11) < 0.1) t[y][x] = 'T';
    }
    const puertas = {}, objetos = [];
    H.capitulos.forEach((c, i) => {
      const x = COLS[i % 4], y = 3 + 9 * Math.floor(i / 4);
      c.casa = { x, y };
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) t[y + dy][x + dx] = 'C';
      puertas[(x + 1) + ',' + (y + 3)] = c;
      t[y + 4][x + 1] = '=';
      t[y + 4][x + 2] = '.';
      objetos.push({
        x: x + 2, y: y + 4, img: SP.obj.cartel,
        accion: () => {
          const e = estadoCap(c);
          const rec = P.records[c.id] !== undefined ? ' Récord: ' + P.records[c.id] + ' · ' + estrellasTxt(P.estrellas[c.id] || 0) : '';
          decir(['Capítulo ' + c.n + ': ' + c.titulo + ' (' + c.fecha + ').',
            e.estado === 'completo' ? '✔ Completado.' + rec : e.estado === 'disponible' ? 'La puerta está abierta.' : '🔒 ' + e.pista]);
        }
      });
    });
    // laguna en los espacios libres de la última fila
    const usados = N - 4 * (filas - 1), r = filas - 1;
    const x1 = COLS[Math.max(1, usados)] - 1, x2 = 27, cy = 3 + 9 * r + 1.5, cx = (x1 + x2) / 2, rx = (x2 - x1) / 2, ry = 1.8;
    const lago = { x1, x2, y1: Math.floor(cy - ry), y2: Math.ceil(cy + ry) };
    for (let y = lago.y1; y <= lago.y2; y++) for (let x = x1; x <= x2; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1 && t[y][x] !== '=') t[y][x] = '~';
    }
    [[11, 9], [19, 9], [11, 10], [19, 10]].forEach(([x, y]) => { t[y][x] = 'f'; });
    // rincón secreto abajo a la derecha
    const sy = h - 3;
    [[27, sy], [27, sy - 1], [26, sy]].forEach(([x, y]) => { t[y][x] = 'T'; });
    [[28, sy], [28, sy - 1], [INICIO.x, INICIO.y], [17, 10], [6, 10]].forEach(([x, y]) => { if (t[y][x] === 'T' || t[y][x] === 'f') t[y][x] = '.'; });
    objetos.push({
      x: 28, y: sy, img: null, brilla: () => !!P && !P.flags.secreto, oculto: () => !P || !!P.flags.secreto,
      accion: () => {
        decir(H.secreto.lineas, () => {
          P.flags.secreto = 1; P.fotos[H.secreto.foto.id] = Date.now(); P.recuerdos[H.secreto.recuerdo.id] = Date.now();
          aviso('📖 Nuevo recuerdo: <b>' + esc(H.secreto.recuerdo.titulo) + '</b>', 'recuerdo');
          revelar(H.secreto.foto, () => revisarLogros());
        });
      }
    });
    const fer = {
      x: 17, y: 10, dir: 'abajo', spr: SP.fer, gira: true,
      accion: () => {
        const n = JUGABLES.filter(c => completo(c.id)).length;
        P.flags.hola = 1;
        decir([H.ferPueblo[Math.min(n, H.ferPueblo.length - 1)]], revisarLogros);
      }
    };
    const michi = {
      x: 6, y: 10, dir: 'abajo', spr: SP.gato,
      accion: () => {
        P.flags.michi = (P.flags.michi || 0) + 1;
        decir(H.michi[(P.flags.michi - 1) % H.michi.length], revisarLogros);
      }
    };
    const m = { id: 'pueblo', w, h, t, musica: 'pueblo', puertas, objetos, npcs: [fer, michi], lago };
    m.bg = pintar(m);
    return m;
  }

  /* =============== pintado de tiles =============== */
  function pintar(m) {
    const c = document.createElement('canvas'); c.width = m.w * T; c.height = m.h * T;
    const x = c.getContext('2d');
    const px = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
    const en = (tx, ty) => (ty >= 0 && ty < m.h && tx >= 0 && tx < m.w) ? m.t[ty][tx] : '#';

    function pasto(X, Y, tx, ty) {
      px('#c3e6b2', X, Y, 16, 16);
      for (let i = 0; i < 5; i++) px(i < 4 ? '#acd89d' : '#dcf2cf', X + Math.floor(hash(tx, ty, i) * 15), Y + Math.floor(hash(tx, ty, i + 20) * 14), 1, i < 4 ? 2 : 1);
    }
    function flor(X, Y, col) { px(col, X, Y - 1); px(col, X - 1, Y); px(col, X + 1, Y); px(col, X, Y + 1); px('#fff6b0', X, Y); }
    const FLORES = ['#f7a8c0', '#fff1a8', '#ffffff', '#c9b8f2', '#a8d8f0'];
    function arbol(X, Y) {
      px('#6b4e3d', X + 5, Y + 10, 6, 6); px('#a0785a', X + 6, Y + 10, 4, 6);
      for (let yy = 0; yy < 13; yy++) for (let xx = 0; xx < 16; xx++) {
        const d = Math.hypot(xx - 7.5, yy - 6.2);
        if (d < 7.3) px(d > 6.3 ? '#4f8a63' : (xx - 7.5) + (yy - 6.2) > 4 ? '#78bb86' : '#93d29d', X + xx, Y + yy);
      }
      px('#c4ecc6', X + 4, Y + 3, 2, 1); px('#c4ecc6', X + 3, Y + 4, 1, 2);
    }
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const ch = m.t[ty][tx], X = tx * T, Y = ty * T;
      if ('.,TCf'.includes(ch)) pasto(X, Y, tx, ty);
      if (ch === ',') flor(X + 3 + Math.floor(hash(tx, ty, 5) * 9), Y + 4 + Math.floor(hash(tx, ty, 6) * 8), FLORES[Math.floor(hash(tx, ty, 7) * 5)]);
      else if (ch === 'T') arbol(X, Y);
      else if (ch === 'f') {
        px('#b8916b', X + 1, Y + 3, 14, 12); px('#d8b48d', X + 2, Y + 4, 12, 10);
        for (let i = 0; i < 4; i++) flor(X + 4 + (i % 2) * 7, Y + 6 + Math.floor(i / 2) * 5, FLORES[(tx + ty + i) % 5]);
      } else if (ch === '=') {
        px('#f2e2bf', X, Y, 16, 16);
        for (let i = 0; i < 3; i++) px('#e2cb9e', X + 1 + Math.floor(hash(tx, ty, i + 40) * 13), Y + 1 + Math.floor(hash(tx, ty, i + 50) * 13), 2, 1);
        if (en(tx, ty - 1) !== '=') px('#dcc391', X, Y, 16, 1);
        if (en(tx, ty + 1) !== '=') px('#dcc391', X, Y + 15, 16, 1);
        if (en(tx - 1, ty) !== '=') px('#dcc391', X, Y, 1, 16);
        if (en(tx + 1, ty) !== '=') px('#dcc391', X + 15, Y, 1, 16);
      } else if (ch === '~') {
        px('#a3d5ea', X, Y, 16, 16);
        if (en(tx, ty - 1) !== '~') px('#e4f6fb', X, Y, 16, 2);
        if (en(tx, ty + 1) !== '~') px('#7fbfd8', X, Y + 14, 16, 2);
        if (en(tx - 1, ty) !== '~') px('#e4f6fb', X, Y, 2, 16);
        if (en(tx + 1, ty) !== '~') px('#e4f6fb', X + 14, Y, 2, 16);
      }
    }
    H.capitulos.forEach(cp => {
      const X = cp.casa.x * T, Y = cp.casa.y * T, k = '#5c4552', col = cp.color;
      px('rgba(59,47,63,.15)', X + 3, Y + 60, 60, 4);
      px(k, X + 46, Y, 8, 10); px('#d79b7b', X + 47, Y + 1, 6, 8);
      px(k, X, Y + 4, 64, 27); px(col, X + 1, Y + 5, 62, 25);
      for (let i = 0; i < 6; i++) px(tono(col, 0.86), X + 1, Y + 9 + i * 4, 62, 1);
      px(tono(col, 1.25), X + 1, Y + 5, 62, 2);
      px(k, X + 3, Y + 30, 58, 34); px('#fff4e6', X + 4, Y + 31, 56, 32); px('#f0dcc6', X + 4, Y + 58, 56, 5);
      [X + 8, X + 43].forEach(wx => {
        px(k, wx, Y + 36, 13, 12); px('#c4e6f5', wx + 1, Y + 37, 11, 10); px('#e9f7fc', wx + 2, Y + 38, 4, 3);
        px(k, wx + 6, Y + 37, 1, 10); px(k, wx + 1, Y + 42, 11, 1);
        px('#f7a8c0', wx - 1, Y + 48, 15, 3); px('#9ed39a', wx + 1, Y + 48, 2, 1); px('#9ed39a', wx + 9, Y + 48, 2, 1);
      });
      px(k, X + 18, Y + 42, 14, 22); px('#c98f6b', X + 19, Y + 43, 12, 21); px('#b37a58', X + 19, Y + 43, 12, 2); px('#f6d38b', X + 28, Y + 53, 2, 2);
      // número del capítulo en el techo
      x.font = 'bold 9px "Courier New",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      px('#fff8ee', X + 22, Y + 12, 20, 12); x.fillStyle = k; x.fillText(String(cp.n), X + 32, Y + 18.5);
    });
    return c;
  }

  /* =============== mundo =============== */
  let mapa = null, PUEBLO = null;
  const jug = { x: INICIO.x, y: INICIO.y, dir: 'abajo', mov: false, paso: 0, dx: 0, dy: 0, pie: false, giro: 0 };
  let modo = 'titulo', tick = 0, choque = 0, tocado = false;

  function irA(m, x, y, dir) {
    mapa = m; jug.x = x; jug.y = y; jug.dir = dir || 'abajo'; jug.mov = false; jug.paso = 0;
    MU.tocar(m.musica);
  }
  function ocupado(x, y) {
    if (x < 0 || y < 0 || x >= mapa.w || y >= mapa.h) return true;
    if ('T~Cf'.includes(mapa.t[y][x])) return true;
    return !!entidadEn(x, y);
  }
  function entidadEn(x, y) {
    return mapa.npcs.find(n => n.x === x && n.y === y) ||
      mapa.objetos.find(o => o.x === x && o.y === y && !(o.oculto && o.oculto()));
  }
  function actualizarJuego() {
    if (jug.mov) {
      jug.paso += 2;
      if (jug.paso < 16) return;
      jug.x += jug.dx; jug.y += jug.dy; jug.mov = false; jug.paso = 0; P.pasos++;
      if (P.pasos % 25 === 0) revisarLogros();
    }
    if (pulso('START')) { abrirMenu(); return; }
    if (pulso('A')) { interactuar(); return; }
    const d = dirTenida();
    if (!d) { jug.giro = 0; return; }
    if (d !== jug.dir) { jug.dir = d; jug.giro = 5; return; }
    if (jug.giro > 0) { jug.giro--; if (jug.giro > 0) return; }
    mover(d);
  }
  function mover(d) {
    const [dx, dy] = DIRS[d], nx = jug.x + dx, ny = jug.y + dy;
    const puerta = mapa.puertas[nx + ',' + ny];
    if (puerta) { entrarCasa(puerta); return; }
    if (ocupado(nx, ny)) { if (tick - choque > 22) { MU.sfx('choque'); choque = tick; } return; }
    jug.mov = true; jug.paso = 0; jug.dx = dx; jug.dy = dy; jug.pie = !jug.pie;
  }
  function interactuar() {
    const [dx, dy] = DIRS[jug.dir], nx = jug.x + dx, ny = jug.y + dy;
    const puerta = mapa.puertas[nx + ',' + ny];
    if (puerta) { entrarCasa(puerta); return; }
    const e = entidadEn(nx, ny);
    if (!e) return;
    if (e.spr) e.dir = OPUESTA[jug.dir];
    MU.sfx('cursor');
    e.accion();
  }

  /* =============== capítulos = minijuegos =============== */
  let MJ = null;
  function hud(i, d) { $('hud-i').textContent = i || ''; $('hud-d').textContent = d || ''; }
  function centro(txt) { const el = $('mj-centro'); el.textContent = txt; el.classList.remove('pop'); void el.offsetWidth; if (txt) el.classList.add('pop'); }

  function crearMJ(c) {
    const api = {
      SP, MU, t: 0,
      held: a => ent.tenidas.has(a),
      pulso: a => ent.pulsadas.has(a),
      eje: () => ent.eje,   // joystick analógico; [0,0] con cruceta o teclado
      seg: () => api.t / 60,
      hud,
      fin: (p, txt, det) => terminarMJ(p, txt, det)
    };
    MJ = { c, api, juego: MJS[c.juego](api), fase: 'intro', cuenta: 0 };
  }
  function entrarCasa(c) {
    const e = estadoCap(c);
    if (e.estado === 'bloqueado') { MU.sfx('error'); decir(['🔒 Capítulo ' + c.n + '.', e.pista]); return; }
    MU.sfx('puerta');
    fundir(() => { crearMJ(c); MU.tocar(c.musica || c.id, c.id); }, () => {
      tarjeta(c, () => {
        P.caps[c.id] = P.caps[c.id] || {};
        decir(c.intro, cuentaRegresiva, 'minijuego');
      });
    });
  }
  function cuentaRegresiva() {
    modo = 'minijuego'; MJ.fase = 'cuenta'; MJ.cuenta = 150;
    $('hud').classList.add('ver'); hud(MJ.c.titulo, '');
  }
  function actualizarMJ() {
    if (!MJ) return;
    if (MJ.fase === 'cuenta') {
      const antes = Math.ceil(MJ.cuenta / 50); MJ.cuenta--; const n = Math.ceil(MJ.cuenta / 50);
      if (n !== antes || MJ.cuenta === 149) { centro(n > 0 ? String(n) : '¡YA!'); MU.sfx(n > 0 ? 'cursor' : 'aceptar'); }
      if (MJ.cuenta <= 0) MJ.fase = 'juego';
      return;
    }
    if (MJ.fase === 'juego') {
      if (pulso('START')) { pausaMJ(); return; }
      MJ.api.t++;
      MJ.juego.update();
    }
  }
  function pausaMJ() {
    let el = null;
    decir([{ opciones: [['Seguir jugando', [() => { el = 'seguir'; }]], ['Reintentar', [() => { el = 're'; }]], ['Salir del capítulo', [() => { el = 'salir'; }]]] }], () => {
      if (el === 're') reintentarMJ();
      else if (el === 'salir') salirMJ();
    }, 'minijuego');
  }
  function reintentarMJ() { const c = MJ.c; crearMJ(c); cuentaRegresiva(); }
  function salirMJ() {
    fundir(() => { MJ = null; $('hud').classList.remove('ver'); centro(''); jug.dir = 'abajo'; MU.tocar('pueblo'); guardar(); });
  }
  function terminarMJ(p, txt, det) {
    if (!MJ || MJ.fase !== 'juego') return;
    MJ.fase = 'fin';
    const c = MJ.c, u = MJ.juego.umbral || [1, 2];
    const est = p >= u[1] ? 3 : p >= u[0] ? 2 : 1;
    const recordAntes = P.records[c.id];
    const nuevoRecord = recordAntes === undefined || p > recordAntes;
    centro('¡FIN!'); MU.sfx('aceptar');
    setTimeout(() => mostrarResultado(c, p, txt, det, est, nuevoRecord), 900);
  }
  function mostrarResultado(c, p, txt, det, est, nuevoRecord) {
    modo = 'resultado'; centro('');
    $('r-cap').textContent = 'Capítulo ' + c.n + ' · ' + c.titulo;
    $('r-txt').textContent = txt;
    $('r-pts').textContent = 'Puntaje: ' + p + (nuevoRecord ? '  ¡Nuevo récord!' : '  (récord: ' + P.records[c.id] + ')');
    $('r-est').textContent = estrellasTxt(est);
    $('r-det').textContent = det || '';
    const ops = [['Continuar', () => { cerrarResultado(); completar(c, p, est); }], ['Reintentar', () => { cerrarResultado(); reintentarMJ(); }]];
    const box = $('r-ops');
    box.innerHTML = ops.map(o => '<div class="it">' + esc(o[0]) + '</div>').join('');
    const els = [...box.querySelectorAll('.it')];
    els.forEach((el, k) => { el.onclick = () => { MU.sfx('aceptar'); ops[k][1](); }; });
    $('resultado').classList.add('ver');
    listas = [{ els, i: 0, cols: 1, onB: null }];
    marcar();
    MU.jingle(est === 3 ? 'foto' : 'recuerdo');
  }
  function cerrarResultado() { $('resultado').classList.remove('ver'); listas = []; }
  function completar(c, p, est) {
    const st = P.caps[c.id] || (P.caps[c.id] = {});
    const primera = !st.completo;
    st.completo = true; st.fin = st.fin || Date.now();
    P.records[c.id] = Math.max(P.records[c.id] || 0, p);
    P.estrellas[c.id] = Math.max(P.estrellas[c.id] || 0, est);
    if (!P.recuerdos['r_' + c.id]) { P.recuerdos['r_' + c.id] = Date.now(); aviso('📖 Nuevo recuerdo: <b>' + esc(c.titulo) + '</b>', 'recuerdo'); }
    P.fotos[c.foto.id] = P.fotos[c.foto.id] || Date.now();
    $('hud').classList.remove('ver');
    revisarLogros();
    decir(c.fin, () => {
      modo = 'minijuego';
      revelar(c.foto, () => {
        const sig = H.capitulos[c.n];
        const lineas = [];
        if (primera && sig) {
          const e = estadoCap(sig);
          lineas.push(e.estado === 'bloqueado' ? '🔒 Capítulo ' + sig.n + ': ' + e.pista : '🔓 ¡Se desbloqueó el capítulo ' + sig.n + ': ' + sig.titulo + '!');
        }
        if (primera && c.final) lineas.push.apply(lineas, H.mensajeFinal);
        if (lineas.length) decir(lineas, salirMJ, 'minijuego'); else salirMJ();
      }, 'minijuego');
    }, 'minijuego');
  }

  /* =============== diálogo =============== */
  const D = { cola: [], fin: null, texto: '', i: 0, voz: 600, ops: false, volver: 'juego' };
  function decir(lineas, fin, volver) {
    D.cola = lineas.slice(); D.fin = fin || null; D.volver = volver || 'juego';
    modo = 'dialogo'; $('dialogo').classList.add('ver');
    avanzar();
  }
  function avanzar() {
    $('d-opciones').classList.remove('ver'); D.ops = false;
    while (D.cola.length && typeof D.cola[0] === 'function') D.cola.shift()();
    if (!D.cola.length) {
      $('dialogo').classList.remove('ver'); modo = D.volver;
      const f = D.fin; D.fin = null; if (f) f();
      return;
    }
    const l = D.cola.shift();
    if (l && l.opciones) { mostrarOpciones(l.opciones); return; }
    let quien = '', txt = l;
    if (Array.isArray(l)) { if (l.length === 1) txt = l[0]; else { quien = l[0]; txt = l[1]; } }
    const nom = $('d-nombre');
    nom.textContent = quien; nom.className = 'd-nombre' + (quien === 'Fernanda' ? ' fer' : '');
    D.voz = quien === 'Paola' ? 740 : quien === 'Fernanda' ? 560 : 440;
    D.texto = String(txt); D.i = 0;
    $('d-texto').textContent = ''; $('dialogo').classList.remove('listo');
  }
  function botonDialogo() {
    if (D.ops) return;
    if (D.i < D.texto.length) { D.i = D.texto.length; $('d-texto').textContent = D.texto; $('dialogo').classList.add('listo'); }
    else { MU.sfx('cursor'); avanzar(); }
  }
  function actualizarDialogo() {
    if (D.ops) { navLista(); return; }
    if (D.i < D.texto.length) {
      D.i = Math.min(D.texto.length, D.i + 1);
      $('d-texto').textContent = D.texto.slice(0, D.i);
      if (D.i % 2 === 0 && D.texto[D.i - 1] !== ' ') MU.blip(D.voz);
      if (D.i === D.texto.length) $('dialogo').classList.add('listo');
    }
    if (pulso('A') || pulso('B') || pulso('START')) botonDialogo();
  }
  $('dialogo').addEventListener('click', botonDialogo);
  function mostrarOpciones(ops) {
    D.ops = true;
    const box = $('d-opciones');
    box.innerHTML = ops.map(o => '<div class="it">' + esc(o[0]) + '</div>').join('');
    const els = [...box.querySelectorAll('.it')];
    els.forEach((el, k) => { el.onclick = () => { listas.pop(); D.cola = ops[k][1].concat(D.cola); MU.sfx('aceptar'); avanzar(); }; });
    box.classList.add('ver');
    $('dialogo').classList.add('listo');
    listas.push({ els, i: 0, cols: 1, onB: null });
    marcar();
  }

  /* =============== listas navegables =============== */
  let listas = [];
  const lista = () => listas[listas.length - 1];
  function marcar() {
    const L = lista(); if (!L) return;
    L.els.forEach((e, k) => e.classList.toggle('sel', k === L.i));
    const e = L.els[L.i]; if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' });
  }
  function navLista() {
    const L = lista(); if (!L) return;
    const n = L.els.length;
    if (n) {
      let mov = 0;
      if (navPulso('arriba')) mov = -L.cols; else if (navPulso('abajo')) mov = L.cols;
      else if (navPulso('izquierda')) mov = -1; else if (navPulso('derecha')) mov = 1;
      if (mov) { L.i = Math.max(0, Math.min(n - 1, L.i + mov)); marcar(); MU.sfx('cursor'); }
      if (pulso('A') || pulso('START')) { L.els[L.i].click(); return; }
    }
    if (pulso('B') && L.onB) { MU.sfx('cursor'); L.onB(); }
  }

  /* =============== menú START y paneles =============== */
  function fmtTiempo(s) { const m = Math.floor(s / 60); return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }
  function abrirMenu(i) {
    modo = 'menu'; MU.sfx('aceptar');
    const caps = JUGABLES.filter(c => completo(c.id)).length;
    const ops = [
      ['Seguir', cerrarMenu],
      ['Línea de tiempo', panelLinea],
      ['Álbum', panelAlbum],
      ['Recuerdos', panelRecuerdos],
      ['Logros', panelLogros],
      ['Armario', panelArmario],
      ['Opciones', panelOpciones],
      ['Guardar', () => { guardar(); aviso('💾 Partida guardada'); }],
      ['Salir al título', () => { guardar(); cerrarMenu(); fundir(mostrarTitulo); }]
    ];
    const m = $('menu');
    m.innerHTML = '<div class="m-info">⏱ ' + fmtTiempo(P.tiempo) + ' · Cap. ' + caps + '/' + JUGABLES.length + ' · 🏆 ' + LOGROS.filter(l => P.logros[l.id]).length + '/' + LOGROS.length + '</div>' +
      ops.map(o => '<div class="it">' + esc(o[0]) + '</div>').join('');
    const els = [...m.querySelectorAll('.it')];
    els.forEach((el, k) => { el.onclick = () => { lista().i = k; ops[k][1](); }; });
    m.classList.add('ver');
    listas = [{ els, i: i || 0, cols: 2, onB: cerrarMenu }];
    marcar();
  }
  function panelOpciones() {
    const ops = [
      () => ['Música', musicaOn ? '🔊 ON' : '🔇 OFF', () => ponerMusica(!musicaOn)],
      () => ['Controles', CTRL.modo === 'stick' ? '🕹 Joystick' : '✚ Cruceta', () => { CTRL.modo = CTRL.modo === 'stick' ? 'cruz' : 'stick'; guardarCtrl(); aplicarModoCtrl(); }],
      () => ['Vibración', CTRL.vibrar ? 'Sí' : 'No', () => { CTRL.vibrar = !CTRL.vibrar; guardarCtrl(); vib(30); }]
    ];
    const txt = o => { const v = o(); return '<span class="ar-q">' + v[0] + '</span><span class="ar-v">' + esc(v[1]) + ' ▸</span>'; };
    const html = ops.map(o => '<div class="it ar">' + txt(o) + '</div>').join('') +
      '<div class="p-resumen" style="margin-top:2cqw">SELECT cambia rápido entre cruceta y joystick.</div>';
    abrirPanel('Opciones', html, 1, (k, el) => { ops[k]()[2](); MU.sfx('aceptar'); el.innerHTML = txt(ops[k]); });
  }
  function cerrarMenu() { $('menu').classList.remove('ver'); listas = []; modo = 'juego'; }
  function abrirPanel(titulo, html, cols, alElegir) {
    modo = 'panel';
    $('p-titulo').textContent = titulo;
    const c = $('p-cuerpo'); c.innerHTML = html; c.scrollTop = 0;
    $('panel').classList.add('ver');
    const els = [...c.querySelectorAll('.it')];
    els.forEach((el, k) => { el.onclick = () => { lista().i = k; marcar(); if (alElegir) alElegir(k, el); }; });
    listas.push({ els, i: 0, cols: cols || 1, onB: cerrarPanel });
    marcar();
  }
  function cerrarPanel() { listas.pop(); $('panel').classList.remove('ver'); modo = 'menu'; marcar(); }
  document.querySelector('.p-volver').addEventListener('click', () => { if (modo === 'panel') cerrarPanel(); });

  function panelLinea() {
    const html = '<div class="linea">' + H.capitulos.map(c => {
      const e = estadoCap(c);
      const est = e.estado === 'completo' ? '✔ ' + estrellasTxt(P.estrellas[c.id] || 0) + ' · récord ' + (P.records[c.id] || 0) : e.estado === 'disponible' ? '● Disponible' : '🔒 ' + e.pista;
      return '<div class="it hito ' + e.estado + '"><div class="punto" style="background:' + c.color + '"></div><div>' +
        '<div class="h-fecha">' + esc(c.fecha) + '</div><div class="h-tit">Cap. ' + c.n + ' · ' + esc(c.titulo) + '</div>' +
        (e.estado === 'completo' ? '<div class="h-frase">“' + esc(c.frase) + '”</div>' : '') +
        '<div class="h-est">' + esc(est) + '</div></div></div>';
    }).join('') + '</div>';
    abrirPanel('Línea de tiempo', html, 1);
  }
  function imgFoto(f) {
    return '<img src="' + esc(f.archivo) + '" alt="" onerror="this.outerHTML=\'<div class=&quot;sinfoto&quot;>📷</div>\'">';
  }
  function panelAlbum() {
    const fotos = todasFotos(), n = fotos.filter(f => P.fotos[f.id]).length;
    const html = '<div class="p-resumen">' + n + ' de ' + fotos.length + ' fotos</div><div class="album">' + fotos.map(f => P.fotos[f.id]
      ? '<div class="it foto"><div class="polaroid">' + imgFoto(f) + '<span>' + esc(f.titulo) + '</span></div></div>'
      : '<div class="it foto bloq"><div class="polaroid"><div class="sinfoto">?</div><span>' + esc(f.de) + '</span></div></div>').join('') + '</div>';
    abrirPanel('Álbum', html, 2, k => {
      const f = fotos[k];
      if (P.fotos[f.id]) verFoto(f, '📸 Recuerdo', null);
      else { MU.sfx('error'); aviso('🔒 Aún no la desbloqueas'); }
    });
  }
  function panelRecuerdos() {
    const rec = todosRecuerdos(), n = rec.filter(r => P.recuerdos[r.id]).length;
    const html = '<div class="p-resumen">' + n + ' de ' + rec.length + ' recuerdos</div>' + rec.map(r => P.recuerdos[r.id]
      ? '<div class="it rec"><div class="rec-t">' + esc(r.titulo) + '</div><div class="rec-x">' + esc(r.texto) + '</div><div class="rec-f">' +
        (r.cap ? 'Capítulo ' + r.cap.n + ' · ' + esc(r.cap.fecha) : 'Secreto') + '</div></div>'
      : '<div class="it rec no"><div class="rec-t">???</div><div class="rec-f">' + (r.cap ? 'Capítulo ' + r.cap.n : 'Escondido en algún lugar') + '</div></div>').join('');
    abrirPanel('Recuerdos', html, 1);
  }
  function panelLogros() {
    const n = LOGROS.filter(l => P.logros[l.id]).length;
    const html = '<div class="p-resumen">' + n + ' de ' + LOGROS.length + ' logros</div>' + LOGROS.map(l => {
      const ok = P.logros[l.id];
      const nom = ok || !l.oculto ? l.nombre : 'Logro secreto';
      const des = ok || !l.oculto ? l.desc : '???';
      return '<div class="it log' + (ok ? '' : ' no') + '"><div class="log-t">' + esc(nom) + '</div><div class="log-x">' + esc(des) + '</div></div>';
    }).join('');
    abrirPanel('Logros', html, 1);
  }

  /* Armario: cada fila cambia un color al tocarla (A). Se guarda solo. */
  function panelArmario() {
    const filas = [];
    [['pao', 'Paola'], ['fer', 'Fernanda']].forEach(([q, nom]) => {
      Object.keys(SP.ROPA[q]).forEach(parte => filas.push({ q, nom, parte }));
    });
    const etq = { pelo: 'Pelo', polo: 'Polo', pantalon: 'Pantalón', lazo: 'Lazo' };
    const valor = f => { const l = SP.ROPA[f.q][f.parte]; return l[(P.ropa[f.q][f.parte] || 0) % l.length]; };
    const texto = f => { const v = valor(f); return '<span class="ar-q">' + f.nom + ' · ' + etq[f.parte] + '</span><span class="ar-v">' +
      (v[1] ? '<i style="background:' + v[1] + '"></i>' : '') + esc(v[0]) + ' ▸</span>'; };
    const vista = () => '<img src="' + SP.pao.abajo[0].toDataURL() + '" alt="Paola"><img src="' + SP.fer.abajo[0].toDataURL() + '" alt="Fernanda">';
    const html = '<div class="ar-vista" id="ar-vista">' + vista() + '</div>' +
      filas.map(f => '<div class="it ar">' + texto(f) + '</div>').join('');
    abrirPanel('Armario', html, 1, (k, el) => {
      const f = filas[k], n = SP.ROPA[f.q][f.parte].length;
      P.ropa[f.q][f.parte] = ((P.ropa[f.q][f.parte] || 0) + 1) % n;
      SP.vestir(P.ropa); guardar(); MU.sfx('aceptar');
      el.innerHTML = texto(f);
      $('ar-vista').innerHTML = vista();
    });
  }

  /* =============== Polaroid =============== */
  function verFoto(f, titulo, fin, modoPrevio) {
    const prev = modoPrevio || modo;
    $('v-top').textContent = titulo;
    $('v-fecha').textContent = f.fecha || '';
    $('v-cap').textContent = f.titulo || '';
    $('v-frase').textContent = '“' + f.pie + '”';
    $('v-img').innerHTML = '<img src="' + esc(f.archivo) + '" alt="">';
    const img = $('v-img').querySelector('img');
    img.onerror = () => { $('v-img').innerHTML = '<div class="sinfoto">📷\nPon la foto en:\n' + esc(f.archivo) + '</div>'; };
    const v = $('visor'); v.classList.remove('ver'); void v.offsetWidth; v.classList.add('ver');
    modo = 'visor';
    const cerrar = () => { listas.pop(); v.classList.remove('ver'); modo = prev; if (fin) fin(); };
    v.onclick = cerrar;
    listas.push({ els: [v], i: 0, cols: 1, onB: cerrar });
  }
  function revelar(f, fin, prev) { MU.jingle('foto'); verFoto(f, '📸 Recuerdo desbloqueado', fin, prev || 'juego'); }

  /* =============== avisos, fundidos y tarjetas =============== */
  const colaAvisos = []; let avisando = false;
  function aviso(html, jingle) { colaAvisos.push([html, jingle]); if (!avisando) sigAviso(); }
  function sigAviso() {
    const a = colaAvisos.shift();
    if (!a) { avisando = false; return; }
    avisando = true;
    const el = $('aviso'); el.innerHTML = a[0]; el.classList.add('ver');
    if (a[1]) MU.jingle(a[1]);
    setTimeout(() => { el.classList.remove('ver'); setTimeout(sigAviso, 350); }, 2600);
  }
  function fundir(medio, fin) {
    modo = 'trans';
    const F = $('fundido'); F.classList.add('negro');
    setTimeout(() => {
      medio();
      F.classList.remove('negro');
      setTimeout(() => { if (modo === 'trans') modo = 'juego'; if (fin) fin(); }, 300);
    }, 300);
  }
  function tarjeta(c, fin) {
    modo = 'trans';
    $('tj-n').textContent = 'CAPÍTULO ' + c.n; $('tj-t').textContent = c.titulo; $('tj-f').textContent = c.fecha;
    const tj = $('tarjeta'); tj.classList.remove('ver'); void tj.offsetWidth; tj.classList.add('ver');
    setTimeout(() => { tj.classList.remove('ver'); modo = 'juego'; if (fin) fin(); }, 2600);
  }

  /* =============== título =============== */
  let confirmar = false;
  function mostrarTitulo() {
    modo = 'titulo'; mapa = PUEBLO; listas = []; MJ = null;
    ['dialogo', 'menu', 'panel', 'hud', 'resultado', 'visor'].forEach(id => $(id).classList.remove('ver'));
    $('titulo').classList.add('ver');
    MU.tocar('titulo');
    if (tocado) opcionesTitulo();
  }
  function despertar() {
    if (tocado) return;
    tocado = true; MU.iniciar(); MU.tocar('titulo');
    $('t-tocar').style.display = 'none';
    opcionesTitulo();
  }
  function opcionesTitulo() {
    confirmar = false;
    const hay = !!cargar();
    const ops = [];
    if (hay) ops.push(['Continuar', () => empezar(false)]);
    ops.push(['Nueva partida', el => {
      if (hay && !confirmar) { confirmar = true; el.textContent = '¿Seguro? Se borra tu avance'; MU.sfx('error'); return; }
      empezar(true);
    }]);
    const box = $('t-opciones');
    box.innerHTML = ops.map(o => '<div class="it">' + esc(o[0]) + '</div>').join('');
    const els = [...box.querySelectorAll('.it')];
    els.forEach((el, k) => { el.onclick = () => { lista().i = k; marcar(); MU.sfx('aceptar'); ops[k][1](el); }; });
    box.classList.add('ver');
    listas = [{ els, i: 0, cols: 1, onB: null }];
    marcar();
  }
  function empezar(nueva) {
    if (nueva) { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } P = nuevaPartida(); }
    else P = cargar() || nuevaPartida();
    if (!P.ropa || !P.ropa.pao || !P.ropa.fer) P.ropa = { pao: {}, fer: {} };
    SP.vestir(P.ropa);
    listas = [];
    let x = P.x, y = P.y;
    if (P.mapa !== 'pueblo' || ocupadoInicial(x, y)) { x = INICIO.x; y = INICIO.y; }
    fundir(() => { $('titulo').classList.remove('ver'); irA(PUEBLO, x, y, P.dir); guardar(); }, () => {
      if (nueva) decir(H.intro, revisarLogros);
      else { aviso('¡Hola de nuevo! ♥'); revisarLogros(); }
    });
  }
  function ocupadoInicial(x, y) { mapa = PUEBLO; return ocupado(x, y) || !!PUEBLO.puertas[x + ',' + y]; }
  $('pantalla').addEventListener('pointerdown', () => { MU.iniciar(); if (modo === 'titulo') despertar(); });

  /* =============== dibujo =============== */
  function camara() {
    const px = jug.x * T + (jug.mov ? jug.dx * jug.paso : 0), py = jug.y * T + (jug.mov ? jug.dy * jug.paso : 0);
    const mw = mapa.w * T, mh = mapa.h * T;
    let cx, cy;
    if (modo === 'titulo') { cx = (mw - W) / 2 + Math.sin(tick / 300) * (mw - W) / 2; cy = 40 + (Math.sin(tick / 700) + 1) / 2 * (mh - AL - 80); }
    else { cx = px + 8 - W / 2; cy = py + 8 - AL / 2; }
    cx = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, cx));
    cy = mh <= AL ? (mh - AL) / 2 : Math.max(0, Math.min(mh - AL, cy));
    return [Math.round(cx), Math.round(cy), px, py];
  }
  function sombra(X, Y) { g.fillStyle = 'rgba(59,47,63,.18)'; g.fillRect(X + 3, Y + 13, 10, 3); g.fillRect(X + 4, Y + 12, 8, 5); }
  function brillo(X, Y, fase) {
    const f = Math.floor((tick + fase) / 10) % 4; if (f === 3) return;
    g.fillStyle = f === 1 ? '#ffffff' : '#fff1a8';
    const s = f === 1 ? 3 : 2;
    g.fillRect(X, Y - s, 1, s * 2 + 1); g.fillRect(X - s, Y, s * 2 + 1, 1);
  }
  function frameDe(spr, dir, mov) { return spr.abajo ? spr[dir][mov] : spr; }
  function dibujar() {
    g.fillStyle = '#2b2232'; g.fillRect(0, 0, W, AL);
    try {
      if (MJ) { g.save(); MJ.juego.draw(g); g.restore(); return; }
      if (mapa) dibujarMundo();
    } catch (e) { console.error(e); }
  }
  function dibujarMundo() {
    const [cx, cy, ppx, ppy] = camara();
    g.drawImage(mapa.bg, -cx, -cy);
    const L = mapa.lago;
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let y = L.y1; y <= L.y2; y++) for (let x = L.x1; x <= L.x2; x++) {
      if (mapa.t[y][x] !== '~') continue;
      const o = Math.floor((tick / 12 + x * 3 + y * 5) % 12);
      g.fillRect(x * T + o + 1 - cx, y * T + 5 + (x % 2) * 5 - cy, 3, 1);
    }
    H.capitulos.forEach(c => {
      const X = c.casa.x * T + 18 - cx, Y = c.casa.y * T + 42 - cy;
      if (X < -20 || X > W + 20 || Y < -20 || Y > AL + 20) return;
      const e = estadoCap(c);
      if (e.estado === 'bloqueado') {
        g.fillStyle = '#5c4552'; g.fillRect(X + 4, Y + 6, 6, 1); g.fillRect(X + 3, Y + 7, 1, 4); g.fillRect(X + 10, Y + 7, 1, 4);
        g.fillStyle = '#f6d38b'; g.fillRect(X + 2, Y + 10, 10, 7); g.fillStyle = '#5c4552'; g.fillRect(X + 6, Y + 12, 2, 3);
      } else if (e.estado === 'disponible') brillo(X + 7, Y - 4 + Math.round(Math.sin(tick / 10) * 1.5), 0);
      else { g.fillStyle = '#f28b9f'; g.fillRect(X + 4, Y - 5, 2, 2); g.fillRect(X + 8, Y - 5, 2, 2); g.fillRect(X + 4, Y - 4, 6, 2); g.fillRect(X + 5, Y - 2, 4, 1); g.fillRect(X + 6, Y - 1, 2, 1); }
    });
    const capa = [];
    mapa.objetos.forEach((o, k) => {
      if (o.oculto && o.oculto()) return;
      capa.push({ y: o.y * T, d: () => {
        const X = o.x * T - cx, Y = o.y * T - cy;
        if (o.img) g.drawImage(o.img, X, Y);
        if (o.brilla && o.brilla()) brillo(X + 12, Y + (o.img ? 1 : 8), k * 7);
      } });
    });
    mapa.npcs.forEach((n, k) => {
      if (n.gira && modo === 'juego' && (tick + k * 50) % 200 === 0) n.dir = ['abajo', 'izquierda', 'derecha', 'abajo'][Math.floor(hash(tick, k) * 4)];
      capa.push({ y: n.y * T, d: () => { const X = n.x * T - cx, Y = n.y * T - cy; sombra(X, Y); g.drawImage(frameDe(n.spr, n.dir, 0), X, Y - 3); } });
    });
    if (modo !== 'titulo') {
      capa.push({ y: ppy + 0.5, d: () => {
        const f = jug.mov ? (jug.paso < 8 ? (jug.pie ? 1 : 2) : 0) : 0;
        const X = ppx - cx, Y = ppy - cy;
        sombra(X, Y); g.drawImage(SP.pao[jug.dir][f], X, Y - 3 - (f ? 1 : 0));
      } });
    }
    capa.sort((a, b) => a.y - b.y).forEach(e => e.d());
  }

  /* =============== bucle principal =============== */
  let ultimo = performance.now(), acum = 0;
  const PASO = 1000 / 60;
  function actualizar() {
    tick++;
    if (P && modo !== 'titulo') P.tiempo += 1 / 60;
    try {
      if (pulso('SELECT') && tocado) cambiarModoCtrl();
      switch (modo) {
        case 'titulo': if (!tocado) { if (ent.pulsadas.size) despertar(); } else navLista(); break;
        case 'juego': actualizarJuego(); break;
        case 'minijuego': actualizarMJ(); break;
        case 'dialogo': actualizarDialogo(); break;
        case 'menu': case 'panel': case 'visor': case 'resultado': navLista(); break;
      }
    } catch (e) { console.error(e); }
    ent.pulsadas.clear();
  }
  function bucle(ahora) {
    acum += Math.min(100, ahora - ultimo); ultimo = ahora;
    while (acum >= PASO) { actualizar(); acum -= PASO; }
    dibujar();
    requestAnimationFrame(bucle);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { guardar(); MU.suspender(); ent.tenidas.clear(); }
    else MU.reanudar();
  });

  // iPhone solo deja empezar audio/video dentro de un toque real (al levantar el dedo) o una tecla
  ['pointerup', 'touchend', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, () => MU.gesto(), true));

  /* =============== arranque =============== */
  $('t-sub').textContent = H.subtitulo;
  $('t-ded').textContent = H.dedicatoria;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('t-tocar').textContent = 'PRESIONA CUALQUIER TECLA';
  PUEBLO = crearPueblo();
  mostrarTitulo();
  if (/[?&]dev\b/.test(location.search)) window.FYP = {
    P: () => P, modo: () => modo, MJ: () => MJ,
    jugar: n => { const c = H.capitulos[n - 1]; crearMJ(c); cuentaRegresiva(); },
    ganar: p => MJ && terminarMJ(p, 'prueba'),
    a: () => { presionar('A'); setTimeout(() => soltar('A'), 50); }
  };
  requestAnimationFrame(bucle);
})();
