/* src/sound2.js — звуки заправки: утка, гудок, хор, голос Зиба в трубке, надувной. */
export function sounds2(A) {
  const add = (n, f) => A.add(n, f);
  add('count', (t, h, p) => { t({ f: 980 * p, d: 0.06, v: 0.2, type: 'square' }); h({ f: 2400, d: 0.02, v: 0.3 }); });
  add('rec', (t) => { t({ f: 1560, d: 0.07, v: 0.16 }); t({ f: 1560, d: 0.07, v: 0.16, at: 0.12 }); });
  add('quack', (t, h, p) => { t({ f: 1150 * p, f2: 1750 * p, a: 0.02, d: 0.12, v: 0.4, type: 'square' }); t({ f: 1700 * p, f2: 900 * p, a: 0.01, d: 0.16, v: 0.35, type: 'triangle', at: 0.13 }); });
  add('horn', (t, h, p) => { for (const f of [311, 392]) t({ f: f * p, a: 0.02, d: 0.42, v: 0.32, type: 'sawtooth' }); });
  add('sing', (t, h, p) => { t({ f: 330 * p, a: 0.06, d: 0.75, v: 0.34, type: 'triangle' }); t({ f: 662 * p, a: 0.08, d: 0.6, v: 0.13, type: 'sine' }); t({ f: 995 * p, a: 0.1, d: 0.4, v: 0.06, type: 'sine' }); });
  add('alien', (t, h, p) => { t({ f: 300 * p, f2: 340 * p, a: 0.03, d: 0.2, v: 0.3, type: 'sawtooth' }); t({ f: 606 * p, f2: 540 * p, a: 0.03, d: 0.18, v: 0.16, type: 'square' }); });
  add('dial', (t, h, p) => { t({ f: 697 * p, d: 0.11, v: 0.2 }); t({ f: 1336 * p, d: 0.11, v: 0.2 }); });
  add('ring2', (t) => { for (let i = 0; i < 4; i++) { t({ f: 1180, d: 0.07, v: 0.18, at: i * 0.1, type: 'square' }); t({ f: 1480, d: 0.07, v: 0.14, at: i * 0.1 + 0.05, type: 'square' }); } });
  add('puff', (t, h, p) => { h({ f: 500 * p, f2: 1500 * p, q: 1, a: 0.08, d: 0.25, v: 0.5 }); t({ f: 190 * p, f2: 260 * p, a: 0.06, d: 0.22, v: 0.16, type: 'triangle' }); });
  add('raspberry', (t, h) => { for (let i = 0; i < 16; i++) { t({ f: 120 + (i * 37) % 60, d: 0.05, v: 0.4, at: i * 0.09, type: 'sawtooth' }); h({ f: 900, d: 0.04, v: 0.3, at: i * 0.09 }); } });
  add('cubes', (t, h, p) => { for (let i = 0; i < 12; i++) t({ f: (1900 + (i * 733) % 1400) * p, d: 0.05, v: 0.13, at: i * 0.045 }); h({ f: 2600, d: 0.3, v: 0.3 }); });
}
