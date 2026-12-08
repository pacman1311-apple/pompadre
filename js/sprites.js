/* Pixel art 16x16 dibujado desde texto. Cada letra es un color de la paleta. */
window.SPRITES = (function () {
  'use strict';
  const V = '................';
  function pad(rows) {
    const r = rows.map(s => (s + V).slice(0, 16));
    while (r.length < 16) r.unshift(V);
    return r.slice(-16);
  }
  function hacer(rows, pal, espejo) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const x = c.getContext('2d');
    pad(rows).forEach((fila, y) => {
      for (let i = 0; i < 16; i++) {
        const col = pal[fila[espejo ? 15 - i : i]];
        if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); }
      }
    });
    return c;
  }

  /* ---------- Personajes ---------- */
  const CUERPO = [
    '...kcccccccck...',
    '..ksccccccccsk..',
    '..ksccccccccsk..',
    '...kcccccccck...',
    '....kppppppk....'
  ];
  const FRENTE = [
    V,
    '....kkkkkkkk....',
    '...khhhhhhhhk...',
    '..khhhhhhhhhhk..',
    '..khhsssssshhk..',
    '..khsksssskshk..',
    '..khsrssssrshk..',
    '...kssssssssk...'
  ].concat(CUERPO);
  const ESPALDA = [
    V,
    '....kkkkkkkk....',
    '...khhhhhhhhk...',
    '..khhhhhhhhhhk..',
    '..khhhhhhhhhhk..',
    '..khhhhhhhhhhk..',
    '..khhhhhhhhhhk..',
    '...khhhhhhhhk...'
  ].concat(CUERPO);
  const LADO = [
    V,
    '....kkkkkkkk....',
    '...khhhhhhhhk...',
    '..khhhhhhhhhhk..',
    '..khhhhsssssk...',
    '..khhhhssskskk..',
    '..khhhhsssrssk..',
    '...khhhssssk....',
    '....kcccccck....',
    '....kcccsscck...',
    '....kcccsscck...',
    '....kcccccck....',
    '.....kppppk.....'
  ];
  const PIERNAS = [
    ['....kpk..kpk....', '....kpk..kpk....', '....kk....kk....'],
    ['....kpk..kpk....', '....kpk...kk....', '....kk..........'],
    ['....kpk..kpk....', '....kk...kpk....', '..........kk....']
  ];
  const PIERNAS_LADO = [
    ['.....kpkpk......', '.....kpkpk......', '.....kkkkk......'],
    ['....kpk..kpk....', '...kpk....kpk...', '...kk......kk...'],
    ['.....kpkpk......', '.....kpkpk......', '.....kkkkk......']
  ];

  function personaje(pal, extra) {
    const base = { abajo: FRENTE, arriba: ESPALDA, derecha: LADO };
    const out = {};
    Object.keys(base).forEach(dir => {
      out[dir] = [0, 1, 2].map(f => {
        const rows = base[dir].slice();
        const ex = (extra && extra[dir]) || {};
        Object.keys(ex).forEach(k => { rows[+k] = ex[k]; });
        const pi = dir === 'derecha' ? PIERNAS_LADO[f] : PIERNAS[f];
        while (rows.length < 13) rows.push(V);
        return hacer(rows.slice(0, 13).concat(pi), pal);
      });
    });
    out.izquierda = [0, 1, 2].map(f => {
      const rows = LADO.slice();
      const ex = (extra && extra.derecha) || {};
      Object.keys(ex).forEach(k => { rows[+k] = ex[k]; });
      return hacer(rows.slice(0, 13).concat(PIERNAS_LADO[f]), pal, true);
    });
    return out;
  }

  /* Armario: opciones de color [nombre, color]. El índice 0 es el de fábrica. */
  const ROPA = {
    pao: {
      pelo: [['Castaño oscuro', '#4a3026'], ['Castaño', '#6b4630'], ['Negro', '#24202a'], ['Castaño claro', '#8a5c40']],
      polo: [['Negro', '#2e2a33'], ['Gris oscuro', '#4a4d5c'], ['Azul marino', '#2f3d63'], ['Vino', '#6b2e3e'], ['Verde militar', '#4b5a3a'], ['Crema U', '#efe6d2'], ['Blanco', '#f4f1ec'], ['Rosado', '#f4a7b9']],
      pantalon: [['Jean oscuro', '#2f3a5c'], ['Negro', '#26232b'], ['Jean', '#5a74a8'], ['Beige', '#c9b08a']]
    },
    fer: {
      pelo: [['Negro', '#1f1b24'], ['Castaño oscuro', '#4a3026'], ['Castaño', '#6b4630']],
      polo: [['Menta', '#a8dcc4'], ['Blanco', '#f4f1ec'], ['Rosado', '#f4a7b9'], ['Lila', '#c9b8f2'], ['Negro', '#2e2a33'], ['Amarillo', '#f6d38b'], ['Celeste', '#a8d8f0'], ['Rojo Spiderman', '#d0405a']],
      pantalon: [['Lila', '#8a7bb8'], ['Jean', '#5a74a8'], ['Negro', '#26232b'], ['Beige', '#c9b08a']],
      lazo: [['Rosado', '#f07890'], ['Rojo', '#d0405a'], ['Negro', '#2e2a33'], ['Blanco', '#f6f2ee'], ['Sin lazo', null]]
    }
  };
  const col = (quien, parte, i) => { const l = ROPA[quien][parte]; return l[((i | 0) % l.length + l.length) % l.length][1]; };

  // Paola: el famoso copete (pompadour)
  const copete = { 0: '.....kkkk.......', 1: '....khhhhkkkk...' };
  const EX_PAO = { abajo: copete, arriba: copete, derecha: { 0: '......kkkk......', 1: '....kkhhhhk.....' } };
  // Fernanda: pelo largo y lazo (l)
  const EX_FER = {
    abajo: { 0: '...........llk..', 1: '....kkkkkkkkllk.', 7: '..khkssssssk hk.'.replace(' ', 'h'), 8: '..khkcccccckhk..', 9: '..khscccccccshk.'.slice(0, 16) },
    arriba: { 0: '...........llk..', 1: '....kkkkkkkkllk.', 7: '..khhhhhhhhhhk..', 8: '..khhhhhhhhhhk..' },
    derecha: { 0: '..kll...........', 1: '..kllkkkkkkk....', 7: '..khhhhssssk....', 8: '..khhkcccccck...' }
  };
  function armarPao(o) {
    o = o || {};
    return personaje({ k: '#3b2f3f', h: col('pao', 'pelo', o.pelo), s: '#f8d5bd', r: '#f3a0aa', c: col('pao', 'polo', o.polo), p: col('pao', 'pantalon', o.pantalon) }, EX_PAO);
  }
  function armarFer(o) {
    o = o || {};
    const h = col('fer', 'pelo', o.pelo), l = col('fer', 'lazo', o.lazo);
    const ex = l ? EX_FER : {
      abajo: Object.assign({}, EX_FER.abajo, { 0: V, 1: '....kkkkkkkk....' }),
      arriba: Object.assign({}, EX_FER.arriba, { 0: V, 1: '....kkkkkkkk....' }),
      derecha: Object.assign({}, EX_FER.derecha, { 0: V, 1: '....kkkkkkkk....' })
    };
    return personaje({ k: '#3b2f3f', h, s: '#f1c9a8', r: '#f07890', l, c: col('fer', 'polo', o.polo), p: col('fer', 'pantalon', o.pantalon) }, ex);
  }
  const pao = armarPao(), fer = armarFer();
  // Cambia la ropa en el mismo objeto, así todo el juego ve el cambio al instante
  function vestir(ropa) {
    ropa = ropa || {};
    Object.assign(pao, armarPao(ropa.pao));
    Object.assign(fer, armarFer(ropa.fer));
  }

  /* ---------- Objetos ---------- */
  const K = '#4a3a4a';
  const obj = {
    cartel: hacer([
      '..kkkkkkkkkkkk..',
      '.kwwwwwwwwwwwwk.',
      '.kwddddwwdddwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwddwwddddwwwk.',
      '.kwwwwwwwwwwwwk.',
      '..kkkkkkkkkkkk..',
      '......kmmk......',
      '......kmmk......',
      '......kddk......',
      '.....kkkkkk.....'
    ], { k: '#5a4636', w: '#f6e6c4', d: '#c9a77a', m: '#d9a86c' }),
    carta: hacer([
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kwkwwwwwwwwkwk.',
      '.kwwkwwwwwwkwwk.',
      '.kwwwkwwwwkwwwk.',
      '.kwwwwkrrkwwwwk.',
      '.kwwwwwrrwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
      '................'
    ], { k: K, w: '#fffaf0', r: '#f28b9f' }),
    taza: hacer([
      '....w..w........',
      '.....w..w.......',
      '....w..w........',
      '...kkkkkkk......',
      '...kmmmmmkkk....',
      '...kmllmmk.k....',
      '...kmmmmmkkk....',
      '...kmmmmmk......',
      '....kkkkk.......',
      '..kkkkkkkkkk....',
      '...kddddddk.....',
      '....kkkkkk......'
    ], { k: K, m: '#f6c6d0', l: '#fde7ec', w: '#ffffff', d: '#e7b07e' }),
    libro: hacer([
      '..kkkkkkkkkkk...',
      '..kcccccccccwk..',
      '..kcwwwwwwwcwk..',
      '..kcccccccccwk..',
      '..kcccrrccccwk..',
      '..kcccccccccwk..',
      '..kdddddddddwk..',
      '..kkkkkkkkkkkk..'
    ], { k: K, c: '#b8a2e0', d: '#8f78c4', w: '#fffaf0', r: '#f28b9f' }),
    regalo: hacer([
      '.....kk..kk.....',
      '....krrkkrrk....',
      '.....kkrrkk.....',
      '..kkkkkrrkkkkk..',
      '..kbbbbrrbbbbk..',
      '..kbbbbrrbbbbk..',
      '..kkkkkrrkkkkk..',
      '...kbbbrrbbbk...',
      '...kbbbrrbbbk...',
      '...kdddrrdddk...',
      '...kkkkkkkkkk...'
    ], { k: K, r: '#f28b9f', b: '#a8c8f0', d: '#86aadb' }),
    foto: hacer([
      '..kkkkkkkkkkkk..',
      '..kffffffffffk..',
      '..kfssssssssfk..',
      '..kfsssssyysfk..',
      '..kfssssssssfk..',
      '..kfsggssgggfk..',
      '..kfggggggggfk..',
      '..kffffffffffk..',
      '..kkkkkkkkkkkk..',
      '......kffk......',
      '.....kffffk.....',
      '.....kkkkkk.....'
    ], { k: K, f: '#e8b86d', s: '#a8d8f0', y: '#fff1a8', g: '#9ed39a' }),
    planta: hacer([
      '.....kk.kk......',
      '....kllkllk.....',
      '...klllklllk....',
      '..klldllldllk...',
      '..kllldlldllk...',
      '...klllllllk....',
      '....kkkkkkk.....',
      '....kpppppk.....',
      '....kpqqqpk.....',
      '.....kpppk......',
      '.....kkkkk......'
    ], { k: K, l: '#8fcf8f', d: '#5fa86b', p: '#e9a27c', q: '#c97f5b' }),
    corazon: hacer([
      '...kkk...kkk....',
      '..krrrk.krrrk...',
      '.krllrrkrrrrrk..',
      '.krlrrrrrrrrrk..',
      '.krrrrrrrrrrrk..',
      '..krrrrrrrrrk...',
      '...krrrrrrrk....',
      '....krrrrrk.....',
      '.....krrrk......',
      '......krk.......',
      '.......k........'
    ], { k: K, r: '#f28b9f', l: '#ffd0da' })
  };

  const gato = hacer([
    '...k.....k......',
    '...kk...kk......',
    '...kck.kck......',
    '...kcckkcck.....',
    '...kcccccck.....',
    '..kcekccekck....',
    '..kcccpccccck...',
    '...kcwwwccck....',
    '...kcwwwcccck...',
    '..kccwwwccccck..',
    '..kcccccccccck.k',
    '..kcckcccckcckck',
    '...kkkkkkkkkkkk.'
  ], { k: '#4a3a4a', c: '#f2b880', e: '#3b2f3f', p: '#f29fa8', w: '#fff3e0' });

  return { pao, fer, obj, gato, ROPA, vestir };
})();
