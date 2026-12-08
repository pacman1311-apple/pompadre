/* Música: un solo reproductor.
   - Si el capítulo tiene un archivo (assets/music/xxx.mp3) y existe, suena ese archivo.
   - Si no existe, suena un tema chiptune propio del capítulo (generado aquí, sin archivos).
   - Fundido de entrada y salida entre canciones. */
window.MUSICA = (function () {
  'use strict';
  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    return m ? 440 * Math.pow(2, (12 * (+m[2] + 1) + SEMI[m[1]] - 69) / 12) : 0;
  }
  function parse(s) { return s.trim().split(/\s+/).map(t => { const p = t.split(':'); return { n: p[0], d: +p[1] || 1 }; }); }
  const rep = (s, k) => Array(k).fill(s).join(' ');

  /* ---------- Partituras fijas (pasos de semicorchea) ---------- */
  const PUEBLO = {
    bpm: 112,
    canales: [
      { tipo: 'p0.25', vol: 0.15, n: 'E5:4 G5:4 C6:4 G5:4 A5:4 G5:2 E5:2 C5:4 E5:4 F5:4 A5:4 G5:2 F5:2 E5:4 D5:4 E5:2 F5:2 G5:8 E5:4 G5:4 C6:4 D6:4 E6:4 D6:2 C6:2 A5:8 F5:2 G5:2 A5:4 G5:2 F5:2 D5:4 E5:4 D5:4 C5:8' },
      { tipo: 'p0.125', vol: 0.06, n: 'C5:4 G4:4 E4:4 G4:4 C5:4 A4:4 E4:4 A4:4 C5:4 A4:4 F4:4 A4:4 B4:4 G4:4 D4:4 G4:4 C5:4 G4:4 E4:4 G4:4 C5:4 A4:4 E4:4 A4:4 C5:4 A4:4 F4:4 A4:4 B4:4 G4:4 C5:8' },
      { tipo: 'triangle', vol: 0.24, n: rep('C3:4 -:2 C3:2 G3:4 C3:4 A2:4 -:2 A2:2 E3:4 A2:4 F2:4 -:2 F2:2 C3:4 F2:4 G2:4 -:2 G2:2 D3:4 G2:4', 2) },
      { tipo: 'noise', vol: 0.07, n: rep('x:4 h:2 h:2 s:4 h:4', 8) }
    ]
  };
  const CAPITULO = {
    bpm: 84,
    canales: [
      { tipo: 'p0.5', vol: 0.11, n: 'A5:6 G5:2 F5:8 D5:4 F5:4 A5:8 A#5:6 A5:2 G5:4 F5:4 E5:4 F5:4 G5:8 A5:4 C6:4 A5:4 F5:4 G5:4 A5:2 G5:2 F5:4 D5:4 D5:4 F5:4 G5:4 A5:4 G5:8 F5:8' },
      { tipo: 'p0.25', vol: 0.045, n: rep('F4:8 A4:8 F4:8 A4:8 F4:8 D4:8 E4:8 G4:8', 2) },
      { tipo: 'triangle', vol: 0.24, n: rep('F2:8 C3:8 D2:8 A2:8 A#1:8 F2:8 C2:8 G2:8', 2) },
      { tipo: 'noise', vol: 0.04, n: rep('-:8 h:8', 8) }
    ]
  };

  /* ---------- Un tema propio por capítulo ----------
     Melodías originales, compuestas por semilla. Solo la energía viene de la historia. */
  const ESTILOS = {
    cap1:  { bpm: 126, raiz: 'A',  modo: 'menor', prog: [0, 5, 2, 6], lead: 'p0.25',  bateria: 'disco',     arpegio: true },  // fiesta de oficina: luces, nervios, balcón
    cap2:  { bpm: 104, raiz: 'F',  modo: 'mayor', prog: [0, 4, 5, 3], lead: 'p0.5',   bateria: 'suave',     arpegio: true },  // chat diario: ligero, curioso
    cap3:  { bpm: 138, raiz: 'D',  modo: 'menor', prog: [0, 5, 6, 4], lead: 'p0.25',  bateria: 'dembow',    arpegio: true, ruido: 0.08 }, // misión nocturna cruzando Lima, primer beso
    cap4:  { bpm: 116, raiz: 'C',  modo: 'mayor', prog: [0, 5, 3, 4], lead: 'p0.125', bateria: 'bounce' },                  // comedia, calor, enfermera de turno
    cap5:  { bpm: 74,  raiz: 'E',  modo: 'menor', prog: [0, 5, 3, 4], lead: 'p0.5',   bateria: 'nada', vol: 0.09 },        // distancia: melancolía tranquila
    cap6:  { bpm: 152, raiz: 'B',  modo: 'menor', prog: [0, 5, 3, 4], lead: 'p0.25',  bateria: 'batalla',   arpegio: true },  // batalla contra el malentendido
    cap7:  { bpm: 122, raiz: 'G',  modo: 'mayor', prog: [0, 5, 3, 4], lead: 'p0.25',  bateria: 'disco',     arpegio: true },  // arcade, compras misteriosas
    cap8:  { bpm: 94,  raiz: 'D#', modo: 'mayor', prog: [0, 5, 3, 4], lead: 'p0.5',   bateria: 'suave' },                   // primera cita: nervios bonitos
    cap9:  { bpm: 88,  raiz: 'A',  modo: 'mayor', prog: [0, 3, 5, 4], lead: 'p0.5',   bateria: 'suave' },                   // ternura: esta vez sí se acordó
    cap10: { bpm: 110, raiz: 'D',  modo: 'mayor', prog: [0, 3, 4, 0], lead: 'p0.25',  bateria: 'cumbia',    arpegio: true },  // Chimbote: mar, cumbia, cumpleaños
    cap11: { bpm: 132, raiz: 'F',  modo: 'mayor', prog: [0, 5, 1, 4], lead: 'p0.125', bateria: 'marcha' },                  // la pedida: nervios y comedia
    cap12: { bpm: 100, raiz: 'C',  modo: 'mayor', prog: [0, 5, 3, 4], lead: 'p0.125', bateria: 'suave',     arpegio: true, ruido: 0.03 }, // cajita musical, peluches
    cap13: { bpm: 118, raiz: 'E',  modo: 'menor', prog: [0, 5, 2, 6], lead: 'p0.5',   bateria: 'disco',     arpegio: true },  // Miami: synthwave, extrañar
    cap14: { bpm: 106, raiz: 'G',  modo: 'mayor', prog: [0, 2, 3, 4], lead: 'p0.5',   bateria: 'suave',     arpegio: true },  // flores amarillas: cálido, reconciliación
    cap15: { bpm: 124, raiz: 'A',  modo: 'menor', prog: [0, 3, 5, 4], lead: 'p0.25',  bateria: 'halloween' },               // roommates + Halloween: travieso
    cap16: { bpm: 64,  raiz: 'D',  modo: 'menor', prog: [0, 5, 3, 4], lead: 'p0.5',   bateria: 'nada', vol: 0.08 },        // días difíciles: calma, compañía
    cap17: { bpm: 114, raiz: 'C',  modo: 'mayor', prog: [0, 4, 5, 3], lead: 'p0.25',  bateria: 'marcha',    arpegio: true }   // viaje: esperanza agridulce
  };
  const ESCALAS = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10] };
  const NOMBRES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const RITMOS = {
    lento: [[8, 4, 4], [4, 4, 8], [6, 2, 8], [4, 4, 4, 4], [12, 4], [8, -4, 4]],
    medio: [[4, 4, 4, 4], [2, 2, 4, 4, 4], [6, 2, 4, 4], [4, 2, 2, 8], [3, 3, 2, 8], [4, 4, -4, 4]],
    rapido: [[2, 2, 4, 2, 2, 4], [3, 3, 2, 4, 4], [1, 1, 2, 4, 2, 2, 4], [2, 2, 2, 2, 4, 4], [3, 3, 4, 2, 2, 2], [4, 2, 2, -2, 2, 4]]
  };
  const BATERIA = {
    disco: 'x:2 h:2 s:2 h:2 x:2 h:2 s:2 h:2', dembow: 'x:3 s:1 -:2 s:2 x:3 s:1 -:2 s:2',
    cumbia: 'x:2 h:1 h:1 s:2 h:2 x:2 h:1 h:1 s:2 h:2', suave: 'x:4 h:4 s:4 h:4',
    batalla: 'x:2 x:2 s:2 h:2 x:2 x:2 s:2 h:2', marcha: 'x:4 s:2 s:2 x:4 s:4',
    bounce: 'x:3 h:1 s:4 x:2 x:2 s:4', halloween: 'x:4 -:2 h:2 s:4 h:2 h:2', nada: '-:16'
  };
  // R = raíz, Q = quinta, O = octava
  const BAJO = {
    disco: 'R:2 O:2 R:2 O:2 R:2 O:2 R:2 O:2', dembow: 'R:3 R:1 -:2 R:2 R:3 R:1 Q:2 Q:2',
    cumbia: 'R:4 Q:4 R:4 Q:4', suave: 'R:8 Q:8', batalla: 'R:2 R:2 R:2 R:2 R:2 R:2 Q:2 O:2',
    marcha: 'R:4 Q:4 R:4 Q:4', bounce: 'R:3 R:3 Q:2 O:4 Q:4', halloween: 'R:2 -:2 R:2 O:2 R:2 -:2 Q:2 -:2', nada: 'R:16'
  };
  function azar(s) {
    return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function componer(e, semilla) {
    const rnd = azar(semilla * 9973 + 7), esc = ESCALAS[e.modo], raiz = 60 + SEMI[e.raiz];
    const midi = d => raiz + 12 * Math.floor(d / 7) + esc[((d % 7) + 7) % 7];
    const nom = d => { const m = midi(d); return NOMBRES[m % 12] + (Math.floor(m / 12) - 1); };
    const rit = RITMOS[e.bpm < 90 ? 'lento' : e.bpm < 120 ? 'medio' : 'rapido'];
    const elegir = a => a[Math.floor(rnd() * a.length)];
    const cercano = (d, c) => {
      let mejor = d, dm = 99;
      [c, c + 2, c + 4].forEach(t => { for (let k = -1; k <= 3; k++) { const x = t + 7 * k, dd = Math.abs(x - d); if (dd < dm) { dm = dd; mejor = x; } } });
      return mejor;
    };
    function compas(c, d, ritmo, alto) {
      const out = [];
      ritmo.forEach((dur, i) => {
        if (dur < 0) { out.push('-:' + (-dur)); return; }
        d = (i === 0 || dur >= 4) ? cercano(d, c) : d + elegir([-2, -1, -1, 0, 1, 1, 2]);
        d = Math.max(5 + alto, Math.min(13 + alto, d));
        out.push(nom(d) + ':' + dur);
      });
      return { txt: out.join(' '), d };
    }
    function seccion(alto, d) {
      const r1 = elegir(rit), r2 = elegir(rit), bars = [];
      e.prog.forEach((c, i) => { const r = compas(c, d, i % 2 ? r2 : r1, alto); d = r.d; bars.push(r.txt); });
      return { bars, d };
    }
    const A = seccion(0, 9), B = seccion(2, A.d), u = e.prog[3];
    const cierre = nom(u + 9) + ':4 ' + nom(u + 8) + ':4 ' + nom(u + 7) + ':8';
    const melodia = A.bars.concat(B.bars, A.bars, B.bars.slice(0, 3), [cierre]).join(' ');
    const bajo = e.prog.map(c => BAJO[e.bateria].replace(/R/g, nom(c - 14)).replace(/Q/g, nom(c - 10)).replace(/O/g, nom(c - 7))).join(' ');
    const arm = e.prog.map(c => e.arpegio
      ? [c, c + 2, c + 4, c + 7, c + 4, c + 2, c, c + 2].map(d => nom(d) + ':2').join(' ')
      : [c, c + 2, c + 4, c + 2].map(d => nom(d) + ':4').join(' ')).join(' ');
    return {
      bpm: e.bpm,
      canales: [
        { tipo: e.lead, vol: e.vol || 0.11, n: melodia },
        { tipo: 'p0.125', vol: 0.04, n: arm },
        { tipo: 'triangle', vol: 0.22, n: bajo },
        { tipo: 'noise', vol: e.ruido != null ? e.ruido : 0.06, n: BATERIA[e.bateria] }
      ]
    };
  }

  const TEMAS = { pueblo: PUEBLO, capitulo: CAPITULO, titulo: Object.assign({}, CAPITULO, { bpm: 96 }) };
  Object.keys(ESTILOS).forEach(id => { TEMAS[id] = componer(ESTILOS[id], parseInt(id.replace(/\D/g, ''), 10) || 1); });
  const JINGLES = {
    logro: { bpm: 150, n: 'C5:2 E5:2 G5:2 C6:6' },
    recuerdo: { bpm: 150, n: 'G5:2 C6:2 E6:6' },
    foto: { bpm: 140, n: 'C5:2 E5:2 G5:2 E5:2 C6:8' }
  };

  const FADE = 0.7, VOL_ARCHIVO = 0.85;
  let ctx = null, master, musicaBus, sfxBus, ruido, ondas = {}, activa = true, actual = null, pedido = null, timer = null, ultimoBlip = 0;
  let gen = 0;                       // cada canción nueva invalida las esperas de la anterior
  let audio = null, audioGain = null, ruteado = false, audioActivo = false, volTimer = null, finFade = 0, turnoAudio = 0;
  const faltan = new Set();          // archivos que no existen: no se vuelven a pedir

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no soportado */ }
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    nuevoBus(1);
    const len = ctx.sampleRate;
    ruido = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    crearAudio();
    if (puedeYoutube) cargarYoutube().catch(() => { /* sin internet: chiptune */ });
    if (pedido) { actual = null; tocar(pedido[0], pedido[1]); }
  }
  function nuevoBus(v) { musicaBus = ctx.createGain(); musicaBus.gain.value = v; musicaBus.connect(master); }

  /* ---------- YouTube: el reproductor oficial, oculto. La canción sale tal cual del link. ---------- */
  const puedeYoutube = location.protocol === 'http:' || location.protocol === 'https:';
  let yt = null, ytListo = null, ytActivo = false, ytEspera = null, ytVolTimer = null, ytTurno = 0;
  function infoYoutube(s) {
    const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(s || '');
    if (!m) return null;
    const t = /[?&](?:t|start)=(\d+)/.exec(s);
    return { id: m[1], inicio: t ? +t[1] : 0 };
  }
  function cargarYoutube() {
    if (ytListo) return ytListo;
    ytListo = new Promise((ok, mal) => {
      const caja = document.createElement('div');
      caja.style.cssText = 'position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0.01;z-index:-1;pointer-events:none;';  // a la vista (detrás de la consola): Safari no reproduce iframes fuera de pantalla
      caja.setAttribute('aria-hidden', 'true');
      const div = document.createElement('div'); div.id = 'yt-musica'; caja.appendChild(div); document.body.appendChild(caja);
      window.onYouTubeIframeAPIReady = () => {
        yt = new window.YT.Player('yt-musica', {
          width: 200, height: 200,
          playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, fs: 0, iv_load_policy: 3, origin: location.origin },
          events: { onReady: () => ok(yt), onStateChange: ytCambio, onError: ytError }
        });
      };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => mal(new Error('sin internet'));
      document.head.appendChild(s);
      setTimeout(() => mal(new Error('tardó demasiado')), 12000);
    });
    return ytListo;
  }
  function ytCambio(e) {
    const w = ytEspera; if (!w || w.mi !== gen) return;
    if (e.data === 1 && !ytActivo) { apagarSynth(); ytActivo = true; volYt(100, FADE + 0.3); } // empezó a sonar (si sonaba el chiptune de puente, se apaga)
    if (e.data === 0 && ytActivo) { yt.seekTo(w.inicio, true); yt.playVideo(); }              // terminó: otra vez
  }
  const ytErrores = {};
  function ytError(e) {
    const w = ytEspera; if (!w || w.mi !== gen) return;
    ytErrores[w.src] = e && e.data;
    faltan.add(w.src);                                                                         // video borrado o sin permiso para insertarse
    ytEspera = null; ytActivo = false; try { yt.stopVideo(); } catch (x) { /* nada */ }
    if (!timer) tocarSynth(w.respaldo, w.mi);
  }
  function volYt(v, seg, alTerminar) {
    if (ytVolTimer) clearInterval(ytVolTimer);
    let v0 = 0; try { v0 = yt.getVolume(); } catch (e) { /* nada */ }
    const n = Math.max(1, Math.round(seg * 20)); let i = 0;
    ytVolTimer = setInterval(() => {
      i++;
      try { yt.setVolume(Math.round(v0 + (v - v0) * i / n)); } catch (e) { /* nada */ }
      if (i >= n) { clearInterval(ytVolTimer); ytVolTimer = null; if (alTerminar) alTerminar(); }
    }, seg * 1000 / n);
  }
  function tocarYoutube(src, info, mi, respaldo) {
    const caer = () => { if (gen !== mi) return; ytEspera = null; ytActivo = false; try { if (yt) yt.stopVideo(); } catch (e) { /* nada */ } tocarSynth(respaldo, mi); };
    const empezar = () => {
      if (gen !== mi) return;
      ytTurno++;
      ytEspera = { mi, respaldo, src, inicio: info.inicio };
      try { yt.setVolume(0); yt.loadVideoById({ videoId: info.id, startSeconds: info.inicio }); } catch (e) { caer(); return; }
      // si en 8 s no suena (sin internet, celular que bloquea el autoplay), suena el chiptune
      // iPhone no deja arrancar sin un toque: mientras tanto suena el chiptune y el video queda listo;
      // con el siguiente toque en la pantalla (gesto) arranca la canción.
      setTimeout(() => { if (gen === mi && !ytActivo && ytEspera && !timer) tocarSynth(respaldo, mi); }, 2500);
    };
    const ir = () => setTimeout(empezar, Math.max(0, finFade - performance.now()));
    if (yt && yt.loadVideoById) ir(); else cargarYoutube().then(ir, caer);
  }

  /* ---------- reproductor único de archivos ---------- */
  function silencioWav() {
    const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
    return 'data:audio/wav;base64,' + btoa(s);
  }
  function crearAudio() {
    if (audio) return;
    audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.setAttribute('playsinline', '');
    // En http(s) pasa por Web Audio: así el fundido funciona también en iPhone (que ignora audio.volume).
    // En file:// no: Chrome lo silenciaría por seguridad.
    if (location.protocol !== 'file:' && ctx.createMediaElementSource) {
      try {
        const src = ctx.createMediaElementSource(audio);
        audioGain = ctx.createGain(); audioGain.gain.value = 0;
        src.connect(audioGain); audioGain.connect(master); ruteado = true;
      } catch (e) { ruteado = false; }
    }
    if (!ruteado) audio.volume = 0;
    // Desbloqueo para iPhone: el primer play() tiene que ocurrir dentro de un toque
    audio.src = silencioWav();
    const p = audio.play(); if (p && p.then) p.then(() => { if (!audioActivo) audio.pause(); }).catch(() => { /* nada */ });
  }
  function volAudio(v, seg, alTerminar) {
    if (ruteado) {
      const g = audioGain.gain, t = ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v * 1.4, t + seg);
      if (alTerminar) setTimeout(alTerminar, seg * 1000 + 40);
      return;
    }
    if (volTimer) clearInterval(volTimer);
    const v0 = audio.volume, n = Math.max(1, Math.round(seg * 30)); let i = 0;
    volTimer = setInterval(() => {
      i++;
      try { audio.volume = Math.max(0, Math.min(1, v0 + (v - v0) * i / n)); } catch (e) { /* nada */ }
      if (i >= n) { clearInterval(volTimer); volTimer = null; if (alTerminar) alTerminar(); }
    }, seg * 1000 / n);
  }
  function tocarArchivo(src, mi, respaldo) {
    const caer = sinArchivo => { if (gen !== mi) return; if (sinArchivo) faltan.add(src); audioActivo = false; audio.pause(); tocarSynth(respaldo, mi); };
    const empezar = () => {
      if (gen !== mi) return;
      turnoAudio++;
      audio.pause();
      audio.onerror = () => caer(true);
      audio.src = src;
      try { audio.currentTime = 0; } catch (e) { /* nada */ }
      if (ruteado) { audioGain.gain.cancelScheduledValues(ctx.currentTime); audioGain.gain.setValueAtTime(0, ctx.currentTime); } else audio.volume = 0;
      const p = audio.play();
      const ok = () => { if (gen !== mi) return; audioActivo = true; volAudio(VOL_ARCHIVO, FADE + 0.3); };
      if (p && p.then) p.then(ok).catch(err => { if (gen === mi && !(err && err.name === 'AbortError')) caer(!!audio.error); });
      else ok();
    };
    const espera = Math.max(0, finFade - performance.now());
    if (espera) setTimeout(empezar, espera + 30); else empezar();
  }

  /* ---------- chiptune ---------- */
  function tocarSynth(nombre, mi) {
    const tema = TEMAS[nombre]; if (!tema || gen !== mi) return;
    const paso = 60 / tema.bpm / 4, t0 = ctx.currentTime + 0.08, bus = musicaBus;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(0.0001, ctx.currentTime); bus.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
    const canales = tema.canales.map(c => ({ tipo: c.tipo, vol: c.vol, notas: parse(c.n), i: 0, t: t0 }));
    const prog = () => {
      const lim = ctx.currentTime + 0.25;
      canales.forEach(c => {
        while (c.t < lim) {
          const nt = c.notas[c.i], dur = nt.d * paso;
          if (nt.n !== '-') {
            if (c.tipo === 'noise') golpe(bus, nt.n, c.t, c.vol);
            else nota(bus, c.tipo, freq(nt.n), c.t, dur, c.vol);
          }
          c.t += dur; c.i = (c.i + 1) % c.notas.length;
        }
      });
    };
    prog(); timer = setInterval(prog, 30);
  }
  function pulso(d) {
    if (ondas[d]) return ondas[d];
    const N = 64, re = new Float32Array(33), im = new Float32Array(33);
    for (let k = 1; k <= 32; k++) {
      let a = 0, b = 0;
      for (let j = 0; j < N; j++) { const v = (j / N) < d ? 1 : -1; a += v * Math.cos(2 * Math.PI * k * j / N); b += v * Math.sin(2 * Math.PI * k * j / N); }
      re[k] = 2 * a / N; im[k] = 2 * b / N;
    }
    return (ondas[d] = ctx.createPeriodicWave(re, im));
  }
  function nota(bus, tipo, f, t, dur, vol) {
    if (!f) return;
    const o = ctx.createOscillator();
    if (tipo[0] === 'p') o.setPeriodicWave(pulso(+tipo.slice(1))); else o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.setTargetAtTime(vol * 0.55, t + 0.01, 0.12);
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.02, dur - 0.03), 0.02);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.1);
  }
  function golpe(bus, tipo, t, vol) {
    const s = ctx.createBufferSource(); s.buffer = ruido;
    const fl = ctx.createBiquadFilter(); fl.type = 'highpass';
    fl.frequency.value = tipo === 'h' ? 7000 : tipo === 's' ? 2500 : 700;
    const g = ctx.createGain(); const L = tipo === 'h' ? 0.04 : tipo === 's' ? 0.12 : 0.09;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + L);
    s.connect(fl); fl.connect(g); g.connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + L + 0.02);
  }

  /* ---------- control ----------
     tocar('pueblo')                                  → tema fijo
     tocar('assets/music/plan-fomo.mp3', 'cap3')      → archivo; si no está, el tema chiptune del capítulo */
  const esArchivo = s => /\.(mp3|ogg|m4a|aac|wav)(\?.*)?$/i.test(s || '');
  function tocar(nombre, respaldo) {
    pedido = [nombre, respaldo];
    if (!ctx || !activa) return;
    const clave = nombre + '|' + (respaldo || '');
    if (actual === clave) return;
    parar(); actual = clave;
    const mi = ++gen, yti = infoYoutube(nombre);
    if (yti && puedeYoutube && !faltan.has(nombre)) tocarYoutube(nombre, yti, mi, respaldo);
    else if (esArchivo(nombre) && !faltan.has(nombre) && audio) tocarArchivo(nombre, mi, respaldo);
    else tocarSynth(TEMAS[nombre] ? nombre : respaldo, mi);
  }
  function parar() {
    ++gen;
    if (timer) clearInterval(timer);
    timer = null; actual = null;
    if (!ctx) return;
    const viejo = musicaBus, t = ctx.currentTime;
    viejo.gain.cancelScheduledValues(t); viejo.gain.setValueAtTime(viejo.gain.value, t); viejo.gain.linearRampToValueAtTime(0, t + FADE);
    setTimeout(() => viejo.disconnect(), FADE * 1000 + 400);
    nuevoBus(0);
    if (yt && (ytActivo || ytEspera)) {
      const ta = ++ytTurno, sonaba = ytActivo;
      ytActivo = false; ytEspera = null;
      if (sonaba) { finFade = performance.now() + FADE * 1000; volYt(0, FADE, () => { if (ytTurno === ta) try { yt.pauseVideo(); } catch (e) { /* nada */ } }); }
      else try { yt.stopVideo(); } catch (e) { /* nada */ }
    }
    if (audio && audioActivo) {
      audioActivo = false; finFade = performance.now() + FADE * 1000;
      const ta = ++turnoAudio;
      volAudio(0, FADE, () => { if (turnoAudio === ta) audio.pause(); });
    }
  }
  function jingle(nombre) {
    if (!ctx) return;
    const j = JINGLES[nombre]; if (!j) return;
    const paso = 60 / j.bpm / 4; let t = ctx.currentTime + 0.05;
    const bus = musicaBus, t0 = t;
    bus.gain.setTargetAtTime(0.2, ctx.currentTime, 0.03);
    parse(j.n).forEach(nt => { const dur = nt.d * paso; nota(sfxBus, 'p0.5', freq(nt.n), t, dur, 0.13); nota(sfxBus, 'triangle', freq(nt.n) / 2, t, dur, 0.15); t += dur; });
    bus.gain.setTargetAtTime(1, t + 0.1, 0.15);
    if (ytActivo) {
      const my = gen;
      volYt(25, 0.08);
      setTimeout(() => { if (gen === my && ytActivo) volYt(100, 0.5); }, (t - t0) * 1000 + 150);
    }
    if (audioActivo) {
      const mi = gen;
      volAudio(VOL_ARCHIVO * 0.25, 0.08);
      setTimeout(() => { if (gen === mi && audioActivo) volAudio(VOL_ARCHIVO, 0.5); }, (t - t0) * 1000 + 150);
    }
  }
  function sfx(tipo) {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    if (tipo === 'cursor') nota(sfxBus, 'p0.5', 880, t, 0.035, 0.07);
    else if (tipo === 'aceptar') { nota(sfxBus, 'p0.5', 988, t, 0.04, 0.08); nota(sfxBus, 'p0.5', 1319, t + 0.04, 0.06, 0.08); }
    else if (tipo === 'choque') nota(sfxBus, 'p0.5', 98, t, 0.07, 0.12);
    else if (tipo === 'puerta') { golpe(sfxBus, 'x', t, 0.25); nota(sfxBus, 'triangle', 196, t, 0.12, 0.2); nota(sfxBus, 'triangle', 262, t + 0.08, 0.14, 0.2); }
    else if (tipo === 'error') { nota(sfxBus, 'p0.5', 220, t, 0.08, 0.09); nota(sfxBus, 'p0.5', 165, t + 0.09, 0.12, 0.09); }
  }
  function blip(f) {
    if (!ctx) return;
    const now = ctx.currentTime; if (now - ultimoBlip < 0.045) return; ultimoBlip = now;
    nota(sfxBus, 'p0.25', f, now + 0.005, 0.03, 0.045);
  }
  function activar(b) {
    activa = b;
    if (!b) { const p = pedido; parar(); pedido = p; }
    else if (pedido) { actual = null; tocar(pedido[0], pedido[1]); }
  }
  function suspender() { if (ctx && ctx.state === 'running') ctx.suspend(); if (audio && audioActivo) audio.pause(); if (yt && ytActivo) try { yt.pauseVideo(); } catch (e) { /* nada */ } }
  function reanudar() { if (ctx && ctx.state === 'suspended') ctx.resume(); if (audio && audioActivo) { const p = audio.play(); if (p && p.catch) p.catch(() => { /* nada */ }); } if (yt && ytActivo) try { yt.playVideo(); } catch (e) { /* nada */ } }

  const estado = () => ({ actual, chiptune: !!timer, archivo: audioActivo ? audio.src : null, youtube: ytActivo && ytEspera ? ytEspera.src : null, pausado: audio ? audio.paused : null, vol: ruteado ? +audioGain.gain.value.toFixed(2) : audio && audio.volume });
  function apagarSynth() {
    if (!timer || !ctx) return;
    clearInterval(timer); timer = null;
    const viejo = musicaBus, t = ctx.currentTime;
    viejo.gain.cancelScheduledValues(t); viejo.gain.setValueAtTime(viejo.gain.value, t); viejo.gain.linearRampToValueAtTime(0, t + FADE);
    setTimeout(() => viejo.disconnect(), FADE * 1000 + 400);
    nuevoBus(0);
  }
  // Llamar DENTRO de cada toque/tecla: es lo único que deja a iPhone empezar el video
  function gesto() {
    iniciar();
    if (yt && ytEspera && !ytActivo && ytEspera.mi === gen) try { yt.playVideo(); } catch (e) { /* nada */ }
  }
  return { gesto, iniciar, tocar, parar, jingle, sfx, blip, activar, suspender, reanudar, estado, ytErrores };
})();
