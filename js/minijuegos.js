/* 17 minijuegos arcade. Cada uno: (api) => { update(), draw(g), umbral:[2★, 3★] }
   api.held(b) / api.pulso(b) / api.seg() / api.hud(izq, der) / api.fin(puntaje, texto, detalle) */
window.MINIJUEGOS = (function () {
  'use strict';
  const W = 240, AL = 160, TOP = 16;
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  function E(g, e, x, y, s) { g.font = (s || 12) + 'px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); }
  function TX(g, s, x, y, col, size, al) { g.font = 'bold ' + (size || 8) + 'px "Courier New",monospace'; g.textAlign = al || 'left'; g.textBaseline = 'top'; g.fillStyle = col || '#3b2f3f'; g.fillText(s, x, y); }
  function R(g, col, x, y, w, h) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function C(g, col, x, y, r, linea) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (linea) { g.strokeStyle = col; g.lineWidth = linea; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const DIRS = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] };
  function dirPulso(api) { for (const d in DIRS) if (api.pulso(d)) return d; return null; }
  // analog=true: con joystick devuelve el vector fino (-1..1); si no, -1/0/1 de la cruceta o teclado
  function dirHeld(api, analog) {
    if (analog && api.eje) { const e = api.eje(); if (e[0] || e[1]) { const m = Math.hypot(e[0], e[1]), k = Math.min(1, m * 1.15) / m; return [e[0] * k, e[1] * k]; } }
    let x = 0, y = 0; if (api.held('izquierda')) x--; if (api.held('derecha')) x++; if (api.held('arriba')) y--; if (api.held('abajo')) y++; return [x, y]; }
  function flotantes() {
    const l = [];
    return {
      add: (txt, x, y, col) => l.push({ txt, x, y, col: col || '#3b2f3f', t: 50 }),
      draw: g => { for (let i = l.length - 1; i >= 0; i--) { const f = l[i]; f.t--; f.y -= 0.4; TX(g, f.txt, f.x, f.y, f.col, 8, 'center'); if (f.t <= 0) l.splice(i, 1); } }
    };
  }
  function pao(api, dir, f) { return api.SP.pao[dir || 'abajo'][f || 0]; }

  const J = {};

  /* 1 ── Frogger: cruzar la pista de baile hasta el balcón */
  J.fiesta = api => {
    // Más amable: menos gente, más lenta, fila 4 = barra segura (si te chocan vuelves ahí, no al inicio)
    const lanes = [];
    const EM = ['💃', '🕺', '🍹', null, '💃', '🎉', '🕺'];
    for (let r = 1; r <= 7; r++) {
      if (r === 4) continue;
      const dir = r % 2 ? 1 : -1, n = 2 + (r % 2), items = [];
      for (let i = 0; i < n; i++) items.push(i * (272 / n) + rnd(0, 16));
      lanes.push({ r, sp: (0.3 + Math.random() * 0.3 + (r > 4 ? r - 4 : r) * 0.04) * dir, items, em: EM[r - 1] });
    }
    const p = { cx: 7, cy: 8, x: 7 * 16 + 8, y: TOP + 8 * 16 + 8 };
    let pts = 0, puff = 0, golpe = 0, seguro = 8;
    const F = flotantes();
    return {
      umbral: [3, 6],
      update() {
        const t = api.seg();
        api.hud('💨 Escapadas: ' + pts, '⏱ ' + Math.max(0, Math.ceil(60 - t)));
        if (t >= 60) { api.fin(pts, pts + ' escapadas'); return; }
        lanes.forEach(l => { for (let i = 0; i < l.items.length; i++) { l.items[i] += l.sp; if (l.items[i] > 256) l.items[i] -= 272; if (l.items[i] < -16) l.items[i] += 272; } });
        const d = dirPulso(api);
        if (d) { const [dx, dy] = DIRS[d]; p.cx = Math.max(0, Math.min(14, p.cx + dx)); p.cy = Math.max(0, Math.min(8, p.cy + dy)); p.dir = d; }
        if (p.cy === 4 && seguro === 8) { seguro = 4; F.add('¡Barra!', p.x, p.y - 12, '#3f9a6e'); }
        p.x += (p.cx * 16 + 8 - p.x) * 0.5; p.y += (TOP + p.cy * 16 + 8 - p.y) * 0.5;
        const lane = lanes.find(l => l.r === p.cy);
        if (golpe === 0 && lane && lane.items.some(x => Math.abs(x - (p.cx * 16 + 8)) < 8)) {
          api.MU.sfx('choque'); golpe = 40; F.add('¡Uy!', p.x, p.y - 12, '#d0506a'); p.cy = seguro;
        }
        if (p.cy === 0) { pts++; puff = 40; seguro = 8; api.MU.sfx('aceptar'); F.add('+1 💨', p.x, p.y - 10, '#3f9a6e'); p.cx = 7; p.cy = 8; }
      },
      draw(g) {
        for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) {
          let col = (r + c) % 2 ? '#f7d6e6' : '#efc4dc';
          if (r === 0) col = c % 2 ? '#bfe3b4' : '#b2dba6';
          if (r === 8 || r === 4) col = '#d8c6f3';
          R(g, col, c * 16, TOP + r * 16, 16, 16);
        }
        R(g, '#8a6b5a', 0, TOP + 15, 240, 2);
        TX(g, '· barra: zona segura ·', 120, TOP + 4 * 16 + 4, '#8a7bb8', 7, 'center');
        g.drawImage(api.SP.fer.abajo[0], 112, TOP);
        if (puff > 0) { puff--; E(g, '☁️', 134, TOP + 4 - (40 - puff) / 4, 10); }
        lanes.forEach(l => l.items.forEach(x => E(g, l.em, x, TOP + l.r * 16 + 8, 13)));
        if (golpe > 0) golpe--;
        if (!(golpe % 4 > 1)) g.drawImage(pao(api, p.dir === 'abajo' ? 'abajo' : 'arriba'), p.x - 8, p.y - 10);
        F.draw(g);
      }
    };
  };

  /* 2 ── Catcher: atrapar mensajes, esquivar 👀 */
  J.chat = api => {
    const p = { x: 120 }; const items = []; let pts = 0, prox = 0;
    const F = flotantes();
    const TIPOS = [{ e: '💬', v: 1, p: 0.6 }, { e: '📱', v: 2, p: 0.1, t: 'audio de 5 min' }, { e: '📺', v: 2, p: 0.1, t: 'tele juntas' }, { e: '👀', v: -2, p: 0.2, t: '¿Seguras?' }];
    return {
      umbral: [25, 40],
      update() {
        const t = api.seg();
        api.hud('💬 ' + pts, '⏱ ' + Math.max(0, Math.ceil(60 - t)));
        if (t >= 60) { api.fin(pts, pts + ' mensajes'); return; }
        const [dx] = dirHeld(api, true); p.x = Math.max(10, Math.min(230, p.x + dx * 2.8));
        if (--prox <= 0) {
          let r = Math.random(), tp = TIPOS[0];
          for (const k of TIPOS) { if (r < k.p) { tp = k; break; } r -= k.p; }
          items.push({ x: rnd(12, 228), y: TOP, vy: 0.9 + t / 45 + rnd(0, 0.5), tp });
          prox = Math.max(12, 34 - t * 0.35);
        }
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i]; it.y += it.vy;
          if (it.y > 128 && it.y < 146 && Math.abs(it.x - p.x) < 14) {
            pts = Math.max(0, pts + it.tp.v);
            if (it.tp.v < 0) { api.MU.sfx('error'); F.add(it.tp.t, it.x, 110, '#d0506a'); } else { api.MU.sfx('cursor'); F.add('+' + it.tp.v + (it.tp.t ? ' ' + it.tp.t : ''), it.x, 116, '#3f9a6e'); }
            items.splice(i, 1);
          } else if (it.y > 165) items.splice(i, 1);
        }
      },
      draw(g) {
        R(g, '#6a5a9a', 0, 0, W, AL);
        for (let i = 0; i < 6; i++) { R(g, i % 2 ? '#7d6db0' : '#5f8f88', i % 2 ? 130 : 14, 26 + i * 20, 96, 12); }
        R(g, '#c9b8f2', 0, 148, W, 12);
        items.forEach(it => E(g, it.tp.e, it.x, it.y, 13));
        g.drawImage(pao(api, 'abajo', Math.floor(api.t / 8) % 3 * (dirHeld(api)[0] ? 1 : 0)), p.x - 8, 132);
        E(g, '📱', p.x + 7, 140, 8);
        F.draw(g);
      }
    };
  };

  /* 3 ── Runner: de SMP a Barranco */
  J.barranco = api => {
    const SUELO = 134, META = 7000;
    const p = { y: SUELO, vy: 0 }; const obst = []; let dist = 0, vidas = 3, inv = 0, prox = 60, fin = false;
    const edif = []; for (let i = 0; i < 14; i++) edif.push({ x: i * 20, h: rint(20, 60), w: rint(12, 18) });
    const OB = [{ e: '🚧', w: 12, h: 12 }, { e: '🚌', w: 22, h: 14 }, { e: '🛵', w: 14, h: 12 }, { e: '🐕', w: 12, h: 10 }];
    return {
      umbral: [60, 100],
      update() {
        if (fin) return;
        const vel = 2.3 + dist / META * 1.6;
        api.hud('❤️'.repeat(vidas) + '🖤'.repeat(3 - vidas), Math.floor(dist / META * 100) + '%');
        if ((api.pulso('A') || api.pulso('arriba')) && p.y >= SUELO) { p.vy = -5.1; api.MU.sfx('cursor'); }
        p.vy += 0.3; p.y = Math.min(SUELO, p.y + p.vy); if (p.y >= SUELO) p.vy = 0;
        dist += vel;
        edif.forEach(b => { b.x -= vel * 0.3; if (b.x < -20) b.x += 280; });
        if (--prox <= 0 && dist < META - 300) { const o = pick(OB); obst.push({ x: 250, w: o.w, h: o.h, e: o.e }); prox = rint(48, 95) - Math.floor(dist / META * 20); }
        for (let i = obst.length - 1; i >= 0; i--) {
          const o = obst[i]; o.x -= vel;
          if (o.x < -30) { obst.splice(i, 1); continue; }
          if (inv <= 0 && o.x < 46 && o.x + o.w > 34 && p.y > SUELO - o.h + 2) {
            vidas--; inv = 70; api.MU.sfx('choque');
            if (vidas <= 0) { fin = true; api.fin(Math.floor(dist / META * 100), 'Llegaste al ' + Math.floor(dist / META * 100) + '% del camino'); return; }
          }
        }
        if (inv > 0) inv--;
        if (dist >= META) { fin = true; api.fin(100, '¡Llegaste a Barranco!'); }
      },
      draw(g) {
        const gr = g.createLinearGradient(0, 0, 0, AL); gr.addColorStop(0, '#2c2650'); gr.addColorStop(1, '#6a5a9a');
        g.fillStyle = gr; g.fillRect(0, 0, W, AL);
        for (let i = 0; i < 20; i++) R(g, '#fff6c8', (i * 53) % 240, 18 + (i * 29) % 60, 1, 1);
        C(g, '#fff6c8', 200, 34, 9);
        edif.forEach(b => { R(g, '#3d3566', b.x, SUELO + 2 - b.h, b.w, b.h); for (let y = SUELO - b.h + 6; y < SUELO - 4; y += 8) R(g, '#f6d38b', b.x + 3, y, 2, 2); });
        R(g, '#4a4458', 0, SUELO + 2, W, 30); for (let x = -(dist % 24); x < W; x += 24) R(g, '#f6d38b', x, SUELO + 12, 12, 2);
        obst.forEach(o => E(g, o.e, o.x + o.w / 2, SUELO - o.h / 2 + 2, o.w + 2));
        if (!(inv % 6 > 2)) g.drawImage(pao(api, 'derecha', p.y < SUELO ? 1 : (Math.floor(api.t / 6) % 2) + 1), 32, p.y - 14);
        // barra de progreso
        R(g, '#ffffff', 20, 152, 200, 3); R(g, '#f28b9f', 20, 152, 200 * Math.min(1, dist / META), 3);
        TX(g, 'SMP', 2, 148, '#fff', 6); TX(g, 'BCO', 238, 148, '#fff', 6, 'right');
        if (dist >= META) g.drawImage(api.SP.fer.izquierda[0], 70, SUELO - 14);
      }
    };
  };

  /* 4 ── Laberinto con calor: llevar medicinas */
  J.medicinas = api => {
    const CW = 15, CH = 9; const m = [];
    for (let y = 0; y < CH; y++) m.push(Array(CW).fill(1));
    (function cavar(x, y) {
      m[y][x] = 0;
      const ds = [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => Math.random() - 0.5);
      for (const [dx, dy] of ds) { const nx = x + dx, ny = y + dy; if (nx > 0 && ny > 0 && nx < CW - 1 && ny < CH - 1 && m[ny][nx]) { m[y + dy / 2][x + dx / 2] = 0; cavar(nx, ny); } }
    })(1, 1);
    for (let i = 0; i < 12; i++) { const x = rint(1, CW - 2), y = rint(1, CH - 2); if ((x + y) % 2) m[y][x] = 0; }
    const libres = []; for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) if (!m[y][x] && x + y > 5 && !(x === 13 && y === 7)) libres.push([x, y]);
    libres.sort(() => Math.random() - 0.5);
    const meds = ['💊', '🍵', '🧃'].map((e, i) => ({ e, x: libres[i][0], y: libres[i][1], ok: false }));
    const aguas = [3, 4, 5, 6].map(i => ({ x: libres[i][0], y: libres[i][1], ok: false }));
    const p = { x: 1, y: 1, dir: 'abajo' }; let calor = 0, paso = 0, fin = false;
    const F = flotantes();
    return {
      umbral: [40, 70],
      update() {
        if (fin) return;
        calor += 0.03;
        const n = meds.filter(k => k.ok).length;
        api.hud('🌡 ' + Math.floor(calor) + '%  ' + meds.map(k => k.ok ? k.e : '▫️').join(''), 'Dignidad ' + Math.max(0, Math.floor(100 - calor)) + '%');
        if (calor >= 100) { fin = true; api.fin(0, 'Golpe de calor… pero llegaste igual (en espíritu)'); return; }
        if (paso > 0) paso--;
        else {
          const [dx, dy] = dirHeld(api);
          const d = dx ? [dx, 0] : dy ? [0, dy] : null;
          if (d) {
            p.dir = d[0] > 0 ? 'derecha' : d[0] < 0 ? 'izquierda' : d[1] > 0 ? 'abajo' : 'arriba';
            if (!m[p.y + d[1]][p.x + d[0]]) { p.x += d[0]; p.y += d[1]; paso = 7; }
          }
        }
        meds.forEach(k => { if (!k.ok && k.x === p.x && k.y === p.y) { k.ok = true; api.MU.sfx('aceptar'); F.add('¡' + k.e + '!', p.x * 16 + 8, TOP + p.y * 16); } });
        aguas.forEach(a => { if (!a.ok && a.x === p.x && a.y === p.y) { a.ok = true; calor = Math.max(0, calor - 18); api.MU.sfx('cursor'); F.add('-18°', p.x * 16 + 8, TOP + p.y * 16, '#3a8fc0'); } });
        if (p.x === 13 && p.y === 7) {
          if (n === 3) { fin = true; const d = Math.round(100 - calor); api.fin(d, 'Entregado con ' + d + '% de dignidad'); }
          else if (api.t % 40 === 0) F.add('Faltan cosas', p.x * 16, TOP + p.y * 16 - 4, '#d0506a');
        }
      },
      draw(g) {
        for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
          const X = x * 16, Y = TOP + y * 16;
          if (m[y][x]) { R(g, '#e9a27c', X, Y, 16, 16); R(g, '#f6c28b', X, Y, 16, 11); }
          else R(g, (x + y) % 2 ? '#fff4e0' : '#fbecd2', X, Y, 16, 16);
        }
        meds.forEach(k => { if (!k.ok) E(g, k.e, k.x * 16 + 8, TOP + k.y * 16 + 8, 11); });
        aguas.forEach(a => { if (!a.ok) E(g, '🧊', a.x * 16 + 8, TOP + a.y * 16 + 8, 11); });
        g.drawImage(api.SP.fer.abajo[0], 13 * 16, TOP + 7 * 16 - 2); E(g, '🤒', 13 * 16 + 14, TOP + 7 * 16, 8);
        g.drawImage(pao(api, p.dir, paso > 3 ? 1 : 0), p.x * 16, TOP + p.y * 16 - 2);
        g.fillStyle = 'rgba(255,140,60,' + (calor / 260) + ')'; g.fillRect(0, 0, W, AL);
        E(g, '☀️', 228, 26, 14);
        F.draw(g);
      }
    };
  };

  /* 5 ── Mantener la distancia justa */
  J.distancia = api => {
    const f = { x: 120, y: 90, tx: 120, ty: 90 }, p = { x: 60, y: 130, dir: 'arriba' };
    const R1 = 26, R2 = 56, DUR = 45; let dentro = 0, total = 0, estado = '';
    return {
      umbral: [60, 85],
      update() {
        const t = api.seg();
        api.hud('En la zona: ' + (total ? Math.round(dentro / total * 100) : 0) + '%', '⏱ ' + Math.max(0, Math.ceil(DUR - t)));
        if (t >= DUR) { const v = Math.round(dentro / total * 100); api.fin(v, 'En la zona el ' + v + '% del tiempo'); return; }
        if (api.t % 110 === 1) { f.tx = rnd(40, 200); f.ty = rnd(40, 135); }
        const a = Math.atan2(f.ty - f.y, f.tx - f.x), dd = Math.hypot(f.tx - f.x, f.ty - f.y);
        if (dd > 1) { f.x += Math.cos(a) * 0.55; f.y += Math.sin(a) * 0.55; }
        const [dx, dy] = dirHeld(api, true);
        p.x = Math.max(8, Math.min(232, p.x + dx * 1.5)); p.y = Math.max(TOP + 8, Math.min(152, p.y + dy * 1.5));
        if (dx > 0) p.dir = 'derecha'; else if (dx < 0) p.dir = 'izquierda'; else if (dy > 0) p.dir = 'abajo'; else if (dy < 0) p.dir = 'arriba';
        const d = Math.hypot(p.x - f.x, p.y - f.y);
        total++;
        if (d < R1) estado = 'Muy cerca…'; else if (d > R2) estado = 'Muy lejos…'; else { estado = '♥'; dentro++; }
      },
      draw(g) {
        const gr = g.createLinearGradient(0, 0, 0, AL); gr.addColorStop(0, '#cfe3f5'); gr.addColorStop(1, '#f3d9e6');
        g.fillStyle = gr; g.fillRect(0, 0, W, AL);
        g.fillStyle = 'rgba(168,220,196,.35)'; g.beginPath(); g.arc(f.x, f.y, R2, 0, Math.PI * 2); g.arc(f.x, f.y, R1, 0, Math.PI * 2, true); g.fill();
        g.setLineDash([3, 3]); C(g, '#7cc4a4', f.x, f.y, R2, 1); C(g, '#d0506a', f.x, f.y, R1, 1); g.setLineDash([]);
        g.drawImage(api.SP.fer.abajo[0], f.x - 14, f.y - 10); E(g, '🧍', f.x + 9, f.y - 2, 13);
        g.drawImage(pao(api, p.dir, Math.floor(api.t / 8) % 3), p.x - 8, p.y - 10);
        TX(g, estado, p.x, p.y - 22, estado === '♥' ? '#3f9a6e' : '#d0506a', 8, 'center');
      }
    };
  };

  /* 6 ── Batalla por turnos contra MALENTENDIDO */
  J.malentendido = api => {
    const jefe = { hp: 100 }, yo = { hp: 100 };
    const MOV = [{ n: 'HABLAR', d: 30 }, { n: 'ESCUCHAR', d: 20, cura: 12 }, { n: 'INDIRECTA', d: 0 }, { n: 'VISTO', d: -12 }];
    const ATQ = ['SILENCIO', 'MALINTERPRETAR', 'QUINCENA', 'AUDIO DE 7 MIN'];
    let estado = 'msg', msgs = ['¡Un JEFE salvaje apareció!', '¡MALENTENDIDO quiere pelear!'], sel = 0, turnos = 0, aguja = 0, ganado = false, sacudir = 0;
    function despuesMsgs() {
      if (ganado) { api.fin(Math.max(10, 100 - (turnos - 3) * 10), 'Ganaron en ' + turnos + ' turnos'); estado = 'fin'; return; }
      estado = 'menu';
    }
    function atacar(mult) {
      const mv = MOV[sel]; turnos++;
      const out = ['Paola usa ' + mv.n + '.'];
      if (mv.d > 0) { const dmg = Math.round(mv.d * mult); jefe.hp = Math.max(0, jefe.hp - dmg); sacudir = 20; out.push(mult > 1.1 ? '¡Es muy efectivo!' : mult < 0.7 ? 'No le dio de lleno…' : 'Le dio.'); }
      else if (mv.d === 0) out.push('¡No es muy efectivo!', 'MALENTENDIDO se confunde todavía más.');
      else { jefe.hp = Math.min(100, jefe.hp - mv.d); out.push('Mala idea. MALENTENDIDO se hace más fuerte.'); }
      if (mv.cura) { yo.hp = Math.min(100, yo.hp + mv.cura); out.push('Paola entendió algo. Recupera ánimo.'); }
      if (jefe.hp <= 0) { out.push('¡MALENTENDIDO se debilitó!', 'Ganaron EXP en comunicación.'); ganado = true; api.MU.jingle('logro'); }
      else {
        const a = pick(ATQ), dmg = rint(9, 16); yo.hp -= dmg; out.push('MALENTENDIDO usa ' + a + '.');
        if (yo.hp <= 0) { out.push('Paola se desanimó…', '…respiró hondo y lo volvió a intentar.'); yo.hp = 60; }
      }
      msgs = out; estado = 'msg';
    }
    return {
      umbral: [50, 80],
      update() {
        api.hud('⚔ JEFE: MALENTENDIDO', 'Turno ' + (turnos + 1));
        if (estado === 'msg') { if (api.pulso('A') || api.pulso('B')) { api.MU.sfx('cursor'); msgs.shift(); if (!msgs.length) despuesMsgs(); } }
        else if (estado === 'menu') {
          const d = dirPulso(api);
          if (d === 'izquierda' || d === 'derecha') sel ^= 1; else if (d === 'arriba' || d === 'abajo') sel ^= 2;
          if (d) api.MU.sfx('cursor');
          if (api.pulso('A')) { if (MOV[sel].d > 0) { estado = 'barra'; aguja = 0; } else atacar(1); }
        } else if (estado === 'barra') {
          aguja += 0.032;
          if (api.pulso('A')) { const pos = (Math.sin(aguja * Math.PI) + 1) / 2; const acc = 1 - Math.abs(pos - 0.5) * 2; atacar(0.4 + acc * 0.95); }
        }
        if (sacudir > 0) sacudir--;
      },
      draw(g) {
        R(g, '#e9f6ee', 0, 0, W, AL); R(g, '#f7e9f2', 0, 0, W, 70);
        g.fillStyle = '#cfe8d6'; g.beginPath(); g.ellipse(180, 66, 38, 9, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(60, 116, 44, 10, 0, 0, Math.PI * 2); g.fill();
        E(g, '🌩️', 180 + (sacudir % 4 > 1 ? 3 : 0), 48, 34);
        g.save(); g.imageSmoothingEnabled = false; g.drawImage(api.SP.pao.arriba[0], 40, 76, 40, 40); g.restore();
        const caja = (x, y, nom, hp) => { R(g, '#fff8ee', x, y, 96, 24); R(g, '#3b2f3f', x, y + 23, 96, 1); TX(g, nom, x + 4, y + 3, '#3b2f3f', 8); R(g, '#ddd', x + 4, y + 15, 86, 4); R(g, hp > 50 ? '#7cc4a4' : hp > 20 ? '#f6d38b' : '#f28b9f', x + 4, y + 15, 86 * Math.max(0, hp) / 100, 4); };
        caja(8, TOP + 4, 'MALENTENDIDO', jefe.hp); caja(136, 86, 'PAOLA', yo.hp);
        R(g, '#fff8ee', 0, 118, W, 42); R(g, '#3b2f3f', 0, 118, W, 2);
        if (estado === 'msg' && msgs[0]) TX(g, msgs[0], 8, 126, '#3b2f3f', 9);
        else if (estado === 'menu') {
          TX(g, '¿Qué hará Paola?', 8, 126, '#3b2f3f', 9);
          MOV.forEach((mv, i) => TX(g, (i === sel ? '▶' : ' ') + mv.n, 122 + (i % 2) * 60, 124 + Math.floor(i / 2) * 16, i === sel ? '#d0506a' : '#3b2f3f', 8));
        } else if (estado === 'barra') {
          TX(g, '¡A en el centro!', 8, 124, '#3b2f3f', 9);
          R(g, '#f28b9f', 20, 142, 200, 8); R(g, '#f6d38b', 80, 142, 80, 8); R(g, '#7cc4a4', 105, 142, 30, 8);
          const pos = (Math.sin(aguja * Math.PI) + 1) / 2; R(g, '#3b2f3f', 20 + pos * 198, 139, 2, 14);
        }
      }
    };
  };

  /* 7 ── Máquina de garra: 30 baterías y tomatodos */
  J.baterias = api => {
    const items = []; const META = 30, DUR = 80;
    const llenar = () => { while (items.length < 18) items.push({ x: rnd(58, 212), y: rnd(118, 140), e: Math.random() < 0.5 ? '🔋' : '🥤' }); };
    llenar();
    const garra = { x: 130, y: 30, est: 'mover', lleva: [] }; let total = 0, fin = false;
    const F = flotantes();
    return {
      umbral: [18, 30],
      update() {
        if (fin) return;
        const t = api.seg();
        api.hud('🔋🥤 ' + total + '/' + META, '⏱ ' + Math.max(0, Math.ceil(DUR - t)));
        if (total >= META) { fin = true; api.fin(META, '¡30 de 30! Misión absurda cumplida'); return; }
        if (t >= DUR) { fin = true; api.fin(total, total + ' de 30 conseguidas'); return; }
        const gr = garra;
        if (gr.est === 'mover') { const [dx] = dirHeld(api, true); gr.x = Math.max(56, Math.min(214, gr.x + dx * 2)); if (api.pulso('A')) gr.est = 'bajar'; }
        else if (gr.est === 'bajar') { gr.y += 2.2; if (gr.y >= 116) {
          const cerca = items.filter(i => Math.abs(i.x - gr.x) < 13).sort((a, b) => Math.abs(a.x - gr.x) - Math.abs(b.x - gr.x)).slice(0, rint(1, 4));
          cerca.forEach(c => { items.splice(items.indexOf(c), 1); if (Math.random() > 0.2) gr.lleva.push(c.e); });
          if (!gr.lleva.length) F.add('Nada…', gr.x, 100, '#d0506a');
          gr.est = 'subir'; } }
        else if (gr.est === 'subir') { gr.y -= 2; if (gr.y <= 30) { gr.y = 30; const antes = gr.lleva.length; gr.lleva = gr.lleva.filter(() => Math.random() > 0.12); if (gr.lleva.length < antes) F.add('Se cayó una', gr.x, 40, '#d0506a'); gr.est = 'llevar'; } }
        else if (gr.est === 'llevar') { gr.x -= 3; if (gr.x <= 34) { gr.x = 34; total += gr.lleva.length; if (gr.lleva.length) { api.MU.sfx('aceptar'); F.add('+' + gr.lleva.length, 34, 60, '#3f9a6e'); } gr.lleva = []; gr.est = 'volver'; llenar(); } }
        else if (gr.est === 'volver') { gr.x += 3; if (gr.x >= 130) { gr.x = 130; gr.est = 'mover'; } }
      },
      draw(g) {
        R(g, '#f4a7b9', 0, 0, W, AL); R(g, '#d8f0f8', 14, 20, 212, 130); R(g, '#c7e6f2', 14, 20, 212, 8);
        R(g, '#b37a58', 14, 72, 32, 78); R(g, '#3b2f3f', 18, 76, 24, 70); TX(g, 'SALIDA', 30, 64, '#fff', 6, 'center');
        R(g, '#efe0c8', 46, 140, 180, 10);
        items.forEach(i => E(g, i.e, i.x, i.y, 13));
        R(g, '#8a7fa0', 14, 22, 212, 3);
        R(g, '#5c4552', garra.x - 1, 24, 2, garra.y - 24);
        R(g, '#5c4552', garra.x - 8, garra.y, 16, 3); R(g, '#5c4552', garra.x - 9, garra.y, 2, 8); R(g, '#5c4552', garra.x + 7, garra.y, 2, 8);
        garra.lleva.forEach((e, k) => E(g, e, garra.x - 4 + k * 5, garra.y + 10, 11));
        F.draw(g);
      }
    };
  };

  /* 8 ── Memory: la cena en Fauna */
  J.fauna = api => {
    const caras = ['🎟️', '🍷', '🍝', '🕯️', '🌿', '🍰']; const cartas = caras.concat(caras).sort(() => Math.random() - 0.5).map(e => ({ e, up: false, ok: false }));
    let cur = 0, abiertas = [], espera = 0, mov = 0, fin = false;
    const pos = i => [24 + (i % 4) * 50, TOP + 6 + Math.floor(i / 4) * 46];
    return {
      umbral: [60, 85],
      update() {
        if (fin) return;
        api.hud('Intentos: ' + mov, 'Pares: ' + cartas.filter(c => c.ok).length / 2 + '/6');
        if (espera > 0) { if (--espera === 0) { abiertas.forEach(c => { c.up = false; }); abiertas = []; } return; }
        const d = dirPulso(api);
        if (d) { const [dx, dy] = DIRS[d]; const c = (cur % 4 + dx + 4) % 4, r = (Math.floor(cur / 4) + dy + 3) % 3; cur = r * 4 + c; api.MU.sfx('cursor'); }
        if (api.pulso('A')) {
          const k = cartas[cur];
          if (!k.up && !k.ok) {
            k.up = true; abiertas.push(k); api.MU.sfx('cursor');
            if (abiertas.length === 2) {
              mov++;
              if (abiertas[0].e === abiertas[1].e) { abiertas.forEach(c => { c.ok = true; }); abiertas = []; api.MU.sfx('aceptar'); }
              else espera = 40;
            }
          }
          if (cartas.every(c => c.ok)) { fin = true; const s = Math.max(10, 100 - (mov - 6) * 7); api.fin(s, 'Pares en ' + mov + ' intentos'); }
        }
      },
      draw(g) {
        R(g, '#f7efe2', 0, 0, W, AL);
        for (let x = 0; x < W; x += 16) R(g, '#efe0c8', x, 0, 8, AL);
        cartas.forEach((c, i) => {
          const [x, y] = pos(i);
          R(g, i === cur ? '#f28b9f' : '#3b2f3f', x - 2, y - 2, 46, 42);
          if (c.up || c.ok) { R(g, c.ok ? '#e6f6ec' : '#ffffff', x, y, 42, 38); E(g, c.e, x + 21, y + 19, 20); }
          else { R(g, '#7cc4a4', x, y, 42, 38); R(g, '#a8dcc4', x + 4, y + 4, 34, 30); TX(g, 'F', x + 21, y + 13, '#fff', 12, 'center'); }
        });
      }
    };
  };

  /* 9 ── Simon: que esta vez sí se acuerde */
  J.acuerda = api => {
    const PADS = [{ d: 'arriba', c: '#f4a7b9', e: '💗', f: 523, x: 120, y: 50 }, { d: 'derecha', c: '#a8dcc4', e: '🌙', f: 659, x: 160, y: 90 },
      { d: 'abajo', c: '#c9b8f2', e: '💬', f: 784, x: 120, y: 130 }, { d: 'izquierda', c: '#f6d38b', e: '⭐', f: 440, x: 80, y: 90 }];
    const seq = [rint(0, 3), rint(0, 3), rint(0, 3)];
    let est = 'mostrar', i = 0, t = 0, luz = -1, vidas = 3, msg = 'Mira bien…', mejor = 0, fin = false;
    function encender(k) { luz = k; api.MU.blip(PADS[k].f); }
    return {
      umbral: [6, 8],
      update() {
        if (fin) return;
        api.hud('Secuencia: ' + seq.length + '/8', '❤️'.repeat(vidas) + '🖤'.repeat(3 - vidas));
        t++;
        if (est === 'mostrar') {
          if (t === 20 + i * 34) encender(seq[i]);
          if (t === 20 + i * 34 + 22) { luz = -1; i++; if (i >= seq.length) { est = 'turno'; i = 0; msg = 'Tu turno'; } }
        } else if (est === 'turno') {
          if (t > 14) luz = -1;
          const d = dirPulso(api);
          if (d) {
            const k = PADS.findIndex(p => p.d === d); encender(k); t = 0;
            if (k === seq[i]) {
              i++;
              if (i >= seq.length) {
                mejor = seq.length;
                if (seq.length >= 8) { fin = true; api.MU.jingle('logro'); api.fin(8, '¡Ahora sí se acordó! 8 de 8'); return; }
                msg = 'Se acuerda…'; seq.push(rint(0, 3)); est = 'pausa'; t = 0;
              }
            } else {
              vidas--; api.MU.sfx('error'); msg = 'No me acuerdo de nada…';
              if (vidas <= 0) { fin = true; api.fin(mejor, 'Recordó ' + mejor + ' de 8'); return; }
              est = 'pausa'; t = 0;
            }
          }
        } else if (est === 'pausa') { if (t > 50) { est = 'mostrar'; i = 0; t = 0; msg = 'Mira bien…'; } }
      },
      draw(g) {
        R(g, '#fdf1f5', 0, 0, W, AL);
        PADS.forEach((p, k) => { R(g, '#3b2f3f', p.x - 17, p.y - 17, 34, 34); R(g, k === luz ? '#ffffff' : p.c, p.x - 15, p.y - 15, 30, 30); E(g, p.e, p.x, p.y, 16); });
        g.save(); g.imageSmoothingEnabled = false; g.drawImage(api.SP.fer.abajo[0], 108, 76, 24, 24); g.restore();
        TX(g, msg, 120, 24, '#d0506a', 8, 'center');
      }
    };
  };

  /* 10 ── Pesca en Chimbote */
  J.chimbote = api => {
    const PECES = [{ e: '🐟', v: 10, p: 0.35 }, { e: '🐠', v: 20, p: 0.25 }, { e: '🦀', v: 15, p: 0.15 }, { e: '🐡', v: 30, p: 0.12 }, { e: '👢', v: 0, p: 0.13, t: 'Una bota. Clásico.' }];
    let est = 'listo', t = 0, espera = 0, tension = 0.5, zona = 0.5, prog = 30, pts = 0, n = 0, pez = null, msg = 'A para lanzar', fin = false;
    const DUR = 90;
    function nuevoPez() { let r = Math.random(); for (const k of PECES) { if (r < k.p) return k; r -= k.p; } return PECES[0]; }
    return {
      umbral: [50, 90],
      update() {
        if (fin) return;
        const s = api.seg();
        api.hud('🎣 ' + pts + ' pts · ' + n + ' pescados', '⏱ ' + Math.max(0, Math.ceil(DUR - s)));
        if (s >= DUR || n >= 6) { fin = true; api.fin(pts, n + ' pescados · ' + pts + ' pts'); return; }
        t++;
        if (est === 'listo') { if (api.pulso('A')) { est = 'espera'; espera = rint(60, 200); t = 0; msg = '…'; api.MU.sfx('cursor'); } }
        else if (est === 'espera') { if (t >= espera) { est = 'pica'; t = 0; msg = '¡¡A!!'; api.MU.sfx('aceptar'); } }
        else if (est === 'pica') {
          if (api.pulso('A')) { est = 'tirar'; pez = nuevoPez(); tension = 0.5; prog = 30; t = 0; msg = 'Mantén A'; }
          else if (t > 45) { est = 'listo'; msg = 'Se escapó. A para lanzar'; }
        } else if (est === 'tirar') {
          zona = 0.5 + Math.sin(t / (40 - pez.v / 2)) * 0.3;
          tension += api.held('A') ? 0.022 : -0.018; tension = Math.max(0, Math.min(1, tension));
          const ok = Math.abs(tension - zona) < 0.13;
          prog += ok ? 0.55 : -0.35;
          if (prog >= 100) { n++; pts += pez.v; est = 'pescado'; t = 0; msg = pez.t || ('¡' + pez.e + ' +' + pez.v + '!'); api.MU.jingle('recuerdo'); }
          else if (prog <= 0) { est = 'listo'; msg = 'Se rompió el hilo. A para lanzar'; api.MU.sfx('error'); }
        } else if (est === 'pescado') { if (t > 70) { est = 'listo'; msg = 'A para lanzar'; } }
      },
      draw(g) {
        const gr = g.createLinearGradient(0, 0, 0, 80); gr.addColorStop(0, '#f8c9a8'); gr.addColorStop(1, '#f7e3c4');
        g.fillStyle = gr; g.fillRect(0, 0, W, 80); C(g, '#fff1a8', 180, 70, 14);
        R(g, '#7fbfd8', 0, 78, W, 82);
        for (let i = 0; i < 12; i++) R(g, '#a3d5ea', ((i * 41 + api.t / 2) % 260) - 20, 86 + (i * 13) % 60, 10, 1);
        R(g, '#9c7457', 0, 70, 70, 6); for (let x = 6; x < 70; x += 20) R(g, '#6b4e3d', x, 76, 4, 40);
        g.drawImage(pao(api, 'derecha'), 44, 54);
        const by = 96 + (est === 'pica' ? Math.sin(t) * 3 : Math.sin(api.t / 15));
        if (est !== 'listo') { g.strokeStyle = '#3b2f3f'; g.lineWidth = 1; g.beginPath(); g.moveTo(60, 58); g.lineTo(130, by); g.stroke(); C(g, '#f28b9f', 130, by, 3); }
        if (est === 'pica') E(g, '❗', 130, by - 14, 14);
        if (est === 'pescado' && pez) E(g, pez.e, 130, 70 - Math.min(20, t), 22);
        if (est === 'tirar') {
          R(g, '#fff8ee', 212, 26, 16, 110); R(g, '#a8dcc4', 214, 28 + (1 - zona - 0.13) * 106, 12, 0.26 * 106);
          R(g, '#3b2f3f', 212, 28 + (1 - tension) * 106 - 1, 16, 3);
          R(g, '#fff8ee', 20, 146, 180, 6); R(g, '#f28b9f', 20, 146, 180 * Math.max(0, prog) / 100, 6);
        }
        TX(g, msg, 120, 24, '#3b2f3f', 9, 'center');
      }
    };
  };

  /* 11 ── Quick Time Events: la pedida */
  J.pedida = api => {
    const BOT = ['arriba', 'abajo', 'izquierda', 'derecha', 'A', 'B'];
    const SIM = { arriba: '▲', abajo: '▼', izquierda: '◀', derecha: '▶', A: 'A', B: 'B' };
    const BUENAS = ['Fernanda,', 'desde', 'ese', 'vape', 'supe', 'que', 'esto', 'iba', 'en', 'serio.', '¿Quieres ser', 'mi enamorada?'];
    const MALAS = ['este…', 'o sea…', 'ajá…', 'eh…', '¿cómo era?', 'ya fue…', 'mmm…', 'tú sabes…'];
    const dichas = []; let k = 0, bot = pick(BOT), t = 0, vent = 95, pausa = 30, aciertos = 0, fin = false, ult = '';
    function siguiente(ok) {
      dichas.push(ok ? BUENAS[k] : pick(MALAS)); if (ok) aciertos++;
      ult = ok ? '¡Bien!' : '¡Uy!'; api.MU.sfx(ok ? 'aceptar' : 'error');
      k++; pausa = 26; t = 0; vent = Math.max(42, vent - 5); bot = pick(BOT);
      if (k >= BUENAS.length) { fin = true; api.fin(aciertos, aciertos + '/12 palabras', '“' + dichas.join(' ') + '”'); }
    }
    return {
      umbral: [8, 11],
      update() {
        if (fin) return;
        api.hud('Palabra ' + Math.min(12, k + 1) + '/12', '✔ ' + aciertos);
        if (pausa > 0) { pausa--; return; }
        t++;
        const pres = BOT.find(b => api.pulso(b));
        if (pres) siguiente(pres === bot); else if (t > vent) siguiente(false);
      },
      draw(g) {
        R(g, '#fff3e6', 0, 0, W, AL);
        g.drawImage(api.SP.pao.derecha[0], 30, 50); g.drawImage(api.SP.fer.izquierda[0], 60, 50);
        if (pausa <= 0 && !fin) {
          const frac = 1 - t / vent;
          C(g, '#f4a7b9', 160, 64, 30 * frac + 6, 3);
          C(g, '#3b2f3f', 160, 64, 15);
          TX(g, SIM[bot], 160, 57, '#fff', 14, 'center');
        } else TX(g, ult, 160, 58, ult === '¡Bien!' ? '#3f9a6e' : '#d0506a', 10, 'center');
        R(g, '#fff8ee', 6, 104, 228, 50); R(g, '#3b2f3f', 6, 104, 228, 1);
        // discurso con salto de línea manual
        g.font = 'bold 8px "Courier New",monospace';
        const palabras = dichas.join(' ').split(' '); let linea = '', y = 108; const lineas = [];
        palabras.forEach(p => { if (g.measureText(linea + p).width > 216) { lineas.push(linea); linea = ''; } linea += p + ' '; });
        lineas.push(linea); lineas.slice(-4).forEach(l => { TX(g, l, 12, y, '#3b2f3f', 8); y += 11; });
      }
    };
  };

  /* 12 ── Objetos ocultos: materiales de los peluches */
  J.peluches = api => {
    const OBJ = ['🧵', '✂️', '🕷️', '🧸', '⚽', '🎀'];
    const RELLENO = ['📚', '🧦', '🎮', '👟', '🍿', '📦', '🪴', '🎧', '📱', '🕶️', '🧢', '☕', '🍪', '💡', '🧴', '👕', '🖊️', '🧩'];
    const cosas = [];
    for (let i = 0; i < 46; i++) cosas.push({ e: pick(RELLENO), x: rnd(10, 230), y: rnd(TOP + 10, 150), s: rint(10, 15) });
    const meta = OBJ.map(e => ({ e, x: rnd(14, 226), y: rnd(TOP + 14, 146), ok: false }));
    meta.forEach(m => cosas.splice(rint(10, cosas.length), 0, { e: m.e, x: m.x, y: m.y, s: 11, meta: m }));
    const cur = { x: 120, y: 88 }; let extra = 0, fin = false; const DUR = 75; const F = flotantes();
    return {
      umbral: [70, 100],
      update() {
        if (fin) return;
        const quedan = DUR - api.seg() - extra;
        api.hud('🔎 ' + meta.filter(m => !m.ok).map(m => m.e).join(''), '⏱ ' + Math.max(0, Math.ceil(quedan)));
        if (quedan <= 0) { fin = true; const n = meta.filter(m => m.ok).length; api.fin(n * 15, n + '/6 encontrados'); return; }
        const [dx, dy] = dirHeld(api, true); cur.x = Math.max(4, Math.min(236, cur.x + dx * 2)); cur.y = Math.max(TOP + 4, Math.min(156, cur.y + dy * 2));
        if (api.pulso('A')) {
          const m = meta.find(k => !k.ok && Math.hypot(k.x - cur.x, k.y - cur.y) < 9);
          if (m) { m.ok = true; api.MU.sfx('aceptar'); F.add('¡' + m.e + '!', m.x, m.y - 10, '#3f9a6e'); }
          else { extra += 3; api.MU.sfx('error'); F.add('-3s', cur.x, cur.y - 10, '#d0506a'); }
          if (meta.every(k => k.ok)) { fin = true; const s = 90 + Math.max(0, Math.ceil(quedan)); api.fin(s, '¡Todo encontrado! Sobraron ' + Math.ceil(quedan) + 's'); }
        }
      },
      draw(g) {
        R(g, '#f6e2c8', 0, 0, W, AL); R(g, '#e8c9a0', 0, 100, W, 60);
        cosas.forEach(c => { if (c.meta && c.meta.ok) return; E(g, c.e, c.x, c.y, c.s); });
        meta.forEach(m => { if (m.ok) { C(g, '#7cc4a4', m.x, m.y, 7, 1); } });
        C(g, '#3b2f3f', cur.x, cur.y, 9, 2); C(g, '#ffffff', cur.x, cur.y, 9, 1);
        R(g, '#3b2f3f', cur.x - 1, cur.y + 8, 2, 6);
        F.draw(g);
      }
    };
  };

  /* 13 ── Flappy: volar de Miami a Lima */
  J.miami = api => {
    const p = { y: 80, vy: 0 }; const puertas = []; let pasadas = 0, vidas = 3, inv = 0, prox = 30, fin = false, gen = 0;
    const META = 14;
    return {
      umbral: [10, 14],
      update() {
        if (fin) return;
        api.hud('Faltan ' + (META - pasadas) + ' días', '❤️'.repeat(vidas) + '🖤'.repeat(3 - vidas));
        if (api.pulso('A') || api.pulso('arriba')) { p.vy = -2.5; api.MU.sfx('cursor'); }
        p.vy = Math.min(3, p.vy + 0.14); p.y += p.vy;
        if (p.y < TOP + 6) { p.y = TOP + 6; p.vy = 0; }
        if (--prox <= 0 && gen < META) { puertas.push({ x: 250, c: rnd(50, 125), ok: false }); prox = 92; gen++; }
        puertas.forEach(q => {
          q.x -= 1.5;
          if (!q.ok && q.x + 14 < 50) { q.ok = true; pasadas++; api.MU.sfx('aceptar'); }
          if (inv <= 0 && q.x < 58 && q.x + 18 > 42 && Math.abs(p.y - q.c) > 24) { vidas--; inv = 80; api.MU.sfx('choque'); p.y = q.c; p.vy = 0; }
        });
        if (p.y > 154) { if (inv <= 0) { vidas--; inv = 80; api.MU.sfx('choque'); } p.y = 90; p.vy = -1; }
        if (inv > 0) inv--;
        if (vidas <= 0) { fin = true; api.fin(pasadas, 'Pasaste ' + pasadas + ' de 14 días'); }
        else if (pasadas >= META) { fin = true; api.fin(META, '¡Reencuentro! 14 de 14'); }
      },
      draw(g) {
        const gr = g.createLinearGradient(0, 0, 0, AL); gr.addColorStop(0, '#a8d8f0'); gr.addColorStop(1, '#fde7ec');
        g.fillStyle = gr; g.fillRect(0, 0, W, AL); C(g, '#fff1a8', 200, 36, 12);
        puertas.forEach(q => {
          for (let y = TOP; y < AL; y += 10) { if (Math.abs(y + 5 - q.c) < 24) continue; C(g, '#ffffff', q.x + 9, y + 5, 8); C(g, '#e3eef7', q.x + 9, y + 7, 5); }
        });
        if (!(inv % 6 > 2)) E(g, '✈️', 50, p.y, 16);
        if (pasadas >= META) E(g, '🏙️', 210, 130, 26);
      }
    };
  };

  /* 14 ── Snake: juntar flores amarillas */
  J.flores = api => {
    const CW = 15, CH = 9; let cuerpo = [[5, 4], [4, 4], [3, 4]], dir = [1, 0], sig = [1, 0], paso = 0, pts = 0, fin = false;
    const libre = () => { let c; do { c = [rint(0, CW - 1), rint(0, CH - 1)]; } while (cuerpo.some(b => b[0] === c[0] && b[1] === c[1])); return c; };
    let flor = libre(), bonus = null; const F = flotantes(); const DUR = 90;
    return {
      umbral: [10, 18],
      update() {
        if (fin) return;
        const t = api.seg();
        api.hud('🌼 ' + pts, '⏱ ' + Math.max(0, Math.ceil(DUR - t)));
        if (t >= DUR) { fin = true; api.fin(pts, pts + ' flores amarillas'); return; }
        const d = dirPulso(api);
        if (d) { const v = DIRS[d]; if (v[0] !== -dir[0] || v[1] !== -dir[1]) sig = v; }
        if (++paso < Math.max(5, 9 - Math.floor(pts / 5))) return;
        paso = 0; dir = sig;
        const cab = [cuerpo[0][0] + dir[0], cuerpo[0][1] + dir[1]];
        if (cab[0] < 0 || cab[1] < 0 || cab[0] >= CW || cab[1] >= CH || cuerpo.some(b => b[0] === cab[0] && b[1] === cab[1])) {
          fin = true; api.MU.sfx('choque'); api.fin(pts, pts + ' flores amarillas'); return;
        }
        cuerpo.unshift(cab);
        if (cab[0] === flor[0] && cab[1] === flor[1]) { pts++; api.MU.sfx('aceptar'); flor = libre(); if (!bonus && Math.random() < 0.25) bonus = { c: libre(), t: 300 }; }
        else if (bonus && cab[0] === bonus.c[0] && cab[1] === bonus.c[1]) { pts += 3; F.add('+3 conversación', cab[0] * 16 + 8, TOP + cab[1] * 16, '#3f9a6e'); bonus = null; api.MU.sfx('aceptar'); cuerpo.pop(); }
        else cuerpo.pop();
        if (bonus && --bonus.t <= 0) bonus = null;
      },
      draw(g) {
        for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) R(g, (x + y) % 2 ? '#d4efc6' : '#c3e6b2', x * 16, TOP + y * 16, 16, 16);
        R(g, '#4f8a63', 0, TOP - 1, W, 1);
        cuerpo.slice(1).forEach(b => { R(g, '#4f8a63', b[0] * 16 + 2, TOP + b[1] * 16 + 2, 12, 12); R(g, '#78bb86', b[0] * 16 + 3, TOP + b[1] * 16 + 3, 10, 10); E(g, '🌼', b[0] * 16 + 8, TOP + b[1] * 16 + 8, 8); });
        E(g, '🌻', cuerpo[0][0] * 16 + 8, TOP + cuerpo[0][1] * 16 + 8, 15);
        E(g, '🌼', flor[0] * 16 + 8, TOP + flor[1] * 16 + 8, 13);
        if (bonus) E(g, '💬', bonus.c[0] * 16 + 8, TOP + bonus.c[1] * 16 + 8, 12);
        F.draw(g);
      }
    };
  };

  /* 15 ── Whack-a-mole: el depa y Halloween */
  J.roommates = api => {
    const TIPOS = [{ e: '🍽️', v: 1 }, { e: '🧦', v: 1 }, { e: '🎃', v: 2 }, { e: '👻', v: 2 }, { e: '👗', v: 1 }, { e: '🐈', v: -3, t: '¡A Tuna no!' }];
    const celdas = Array(9).fill(null); let cur = 4, pts = 0, prox = 30, fin = false; const F = flotantes(); const DUR = 60;
    const pos = i => [56 + (i % 3) * 64, TOP + 22 + Math.floor(i / 3) * 44];
    return {
      umbral: [25, 40],
      update() {
        if (fin) return;
        const t = api.seg();
        api.hud('🏠 ' + pts + ' pts', '⏱ ' + Math.max(0, Math.ceil(DUR - t)));
        if (t >= DUR) { fin = true; api.fin(pts, pts + ' puntos de roommate'); return; }
        const d = dirPulso(api);
        if (d) { const [dx, dy] = DIRS[d]; const c = Math.max(0, Math.min(2, cur % 3 + dx)), r = Math.max(0, Math.min(2, Math.floor(cur / 3) + dy)); cur = r * 3 + c; }
        if (--prox <= 0) { const v = celdas.map((c, i) => c ? -1 : i).filter(i => i >= 0); if (v.length) { const k = pick(v); celdas[k] = { tp: Math.random() < 0.18 ? TIPOS[5] : pick(TIPOS.slice(0, 5)), vida: rint(50, 85) - t / 2 }; } prox = Math.max(10, 30 - t / 3); }
        celdas.forEach((c, i) => { if (c && --c.vida <= 0) celdas[i] = null; });
        if (api.pulso('A')) {
          const c = celdas[cur]; const [x, y] = pos(cur);
          if (c) { pts = Math.max(0, pts + c.tp.v); celdas[cur] = null; F.add(c.tp.t || ('+' + c.tp.v), x, y - 6, c.tp.v < 0 ? '#d0506a' : '#3f9a6e'); api.MU.sfx(c.tp.v < 0 ? 'error' : 'aceptar'); }
          else api.MU.sfx('cursor');
        }
      },
      draw(g) {
        R(g, '#efd5ab', 0, 0, W, AL); for (let y = TOP; y < AL; y += 8) R(g, '#dfbf8f', 0, y, W, 1);
        celdas.forEach((c, i) => {
          const [x, y] = pos(i);
          if (c) E(g, c.tp.e, x, y + 2 - Math.min(8, (85 - c.vida) / 2), 16);
          R(g, '#b8916b', x - 20, y + 6, 40, 14); R(g, '#d9b38c', x - 18, y + 8, 36, 10);
          if (i === cur) { g.strokeStyle = '#f28b9f'; g.lineWidth = 2; g.strokeRect(x - 23, y - 18, 46, 40); E(g, '🧹', x + 18, y - 12, 12); }
        });
        F.draw(g);
      }
    };
  };

  /* 16 ── Luces en la oscuridad (sin prisa, sin derrota) */
  J.dificiles = api => {
    const luces = []; for (let i = 0; i < 12; i++) luces.push({ x: rnd(16, 224), y: rnd(TOP + 12, 148), ok: false });
    const p = { x: 120, y: 88, dir: 'abajo' }; let n = 0, fin = false; const fer = { x: rnd(30, 210), y: rnd(40, 140) };
    const os = document.createElement('canvas'); os.width = W; os.height = AL; const og = os.getContext('2d');
    return {
      umbral: [0, 0],
      update() {
        if (fin) return;
        api.hud('✨ ' + n + '/12', n >= 12 ? 'Ve con ella' : '');
        const [dx, dy] = dirHeld(api, true);
        p.x = Math.max(8, Math.min(232, p.x + dx * 1.1)); p.y = Math.max(TOP + 6, Math.min(152, p.y + dy * 1.1));
        if (dx > 0) p.dir = 'derecha'; else if (dx < 0) p.dir = 'izquierda'; else if (dy > 0) p.dir = 'abajo'; else if (dy < 0) p.dir = 'arriba';
        luces.forEach(l => { if (!l.ok && Math.hypot(l.x - p.x, l.y - p.y) < 10) { l.ok = true; n++; api.MU.blip(660 + n * 30); } });
        if (n >= 12 && Math.hypot(fer.x - p.x, fer.y - p.y) < 14) { fin = true; api.fin(12, 'Gracias por quedarte.'); }
      },
      draw(g) {
        R(g, '#4a4466', 0, 0, W, AL);
        for (let i = 0; i < 30; i++) R(g, '#5a5478', (i * 47) % 240, (i * 31) % 160, 8, 2);
        luces.forEach(l => { if (!l.ok) E(g, '✨', l.x, l.y + Math.sin(api.t / 20 + l.x) * 2, 10); });
        if (n >= 12) g.drawImage(api.SP.fer.abajo[0], fer.x - 8, fer.y - 10);
        g.drawImage(pao(api, p.dir, Math.floor(api.t / 10) % 3), p.x - 8, p.y - 10);
        og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, W, AL); og.fillStyle = 'rgba(16,12,28,.9)'; og.fillRect(0, 0, W, AL);
        og.globalCompositeOperation = 'destination-out';
        const agujero = (x, y, r) => { const gr = og.createRadialGradient(x, y, r * 0.3, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.beginPath(); og.arc(x, y, r, 0, Math.PI * 2); og.fill(); };
        agujero(p.x, p.y, 34 + n * 4);
        luces.forEach(l => { if (!l.ok) agujero(l.x, l.y, 9); });
        if (n >= 12) agujero(fer.x, fer.y, 26);
        g.drawImage(os, 0, 0);
      }
    };
  };

  /* 17 ── Stacker: cerrar la maleta */
  J.maleta = api => {
    const COLS = 10, FILAS = 8, X0 = 40; const EMO = ['👕', '🧸', '💌', '🧥', '📷', '🎧', '👟', '🍫'];
    const COL = ['#f4a7b9', '#a8dcc4', '#c9b8f2', '#f6c28b', '#a8d8f0', '#f6d38b', '#b5e0a0', '#f2b5d4'];
    const filas = []; let fila = 0, ancho = 5, x = 0, dir = 1, paso = 0, fin = false;
    return {
      umbral: [5, 8],
      update() {
        if (fin) return;
        api.hud('🧳 Filas: ' + fila + '/8', '');
        const vel = Math.max(3, 8 - fila);
        if (++paso >= vel) { paso = 0; x += dir; if (x + ancho > COLS) { x = COLS - ancho; dir = -1; } if (x < 0) { x = 0; dir = 1; } }
        if (api.pulso('A')) {
          let l = x, r = x + ancho;
          if (fila > 0) { const pf = filas[fila - 1]; l = Math.max(l, pf.l); r = Math.min(r, pf.r); }
          if (r <= l) { fin = true; api.MU.sfx('error'); api.fin(fila, fila + ' de 8 filas en la maleta'); return; }
          api.MU.sfx(r - l < ancho ? 'choque' : 'aceptar');
          filas.push({ l, r }); ancho = r - l; fila++;
          if (fila >= FILAS) { fin = true; api.MU.jingle('logro'); api.fin(8, '¡Maleta cerrada!'); }
        }
      },
      draw(g) {
        R(g, '#f7efe2', 0, 0, W, AL);
        R(g, '#8a5a3c', X0 - 6, TOP + 2, COLS * 16 + 12, FILAS * 16 + 10); R(g, '#f3e3cc', X0, TOP + 6, COLS * 16, FILAS * 16);
        R(g, '#5c4552', X0 + COLS * 8 - 12, TOP - 2, 24, 5);
        const yDe = f => TOP + 6 + (FILAS - 1 - f) * 16;
        filas.forEach((f, k) => { for (let c = f.l; c < f.r; c++) { R(g, COL[k], X0 + c * 16, yDe(k), 16, 16); E(g, EMO[k], X0 + c * 16 + 8, yDe(k) + 8, 10); } });
        if (!fin && fila < FILAS) for (let c = x; c < x + ancho; c++) { R(g, COL[fila], X0 + c * 16, yDe(fila), 16, 16); E(g, EMO[fila], X0 + c * 16 + 8, yDe(fila) + 8, 10); }
        TX(g, 'A: soltar', 214, 140, '#8a7a90', 7, 'center');
      }
    };
  };

  return J;
})();
