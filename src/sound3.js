/* src/sound3.js — звуки фермы: корова, колокольчик, куры, трактор, телевизор, струя молока. */
export function sounds3(A) {
  const add = (n, f) => A.add(n, f);
  add('moo', (t, h, p) => { for (const [k, v, ty] of [[1, 0.42, 'sawtooth'], [2.01, 0.16, 'triangle'], [0.5, 0.2, 'triangle']]) { t({ f: 132 * p * k, f2: 176 * p * k, a: 0.12, d: 0.45, v, type: ty }); t({ f: 176 * p * k, f2: 118 * p * k, a: 0.05, d: 0.85, v, type: ty, at: 0.42 }); } h({ f: 520 * p, f2: 300 * p, q: 2, a: 0.1, d: 1.1, v: 0.16 }); });
  add('munch', (t, h, p) => { for (let i = 0; i < 3; i++) h({ f: (1500 - i * 280) * p, f2: 500 * p, q: 1.4, d: 0.07, v: 0.4, at: i * 0.1 }); });
  add('hoof', (t, h, p) => { t({ f: 95 * p, f2: 52 * p, d: 0.08, v: 0.5, type: 'sine' }); h({ f: 420 * p, d: 0.05, v: 0.24 }); });
  add('cowbell', (t, h, p) => { t({ f: 562 * p, d: 0.26, v: 0.3, type: 'square' }); t({ f: 845 * p, d: 0.34, v: 0.24, type: 'square' }); t({ f: 1690 * p, d: 0.1, v: 0.1 }); });
  add('cluck', (t, h, p) => { t({ f: 620 * p, f2: 900 * p, a: 0.01, d: 0.07, v: 0.34, type: 'square' }); t({ f: 820 * p, f2: 520 * p, a: 0.01, d: 0.09, v: 0.3, type: 'square', at: 0.09 }); });
  add('bwaak', (t, h, p) => { t({ f: 540 * p, f2: 1250 * p, a: 0.03, d: 0.3, v: 0.4, type: 'sawtooth' }); t({ f: 1150 * p, f2: 760 * p, a: 0.02, d: 0.2, v: 0.3, type: 'square', at: 0.28 }); });
  add('squirt', (t, h, p) => { h({ f: 2400 * p, f2: 1300 * p, q: 1.2, a: 0.01, d: 0.13, v: 0.32 }); });
  add('meow', (t, h, p) => { t({ f: 620 * p, f2: 980 * p, a: 0.06, d: 0.2, v: 0.26, type: 'sawtooth' }); t({ f: 960 * p, f2: 430 * p, a: 0.03, d: 0.42, v: 0.26, type: 'triangle', at: 0.18 }); });
  add('prrt', (t, h, p) => { for (let i = 0; i < 13; i++) { t({ f: (112 + (i * 37) % 54) * p, d: 0.05, v: 0.4, at: i * 0.07, type: 'sawtooth' }); h({ f: 800, d: 0.04, v: 0.26, at: i * 0.07 }); } });
  add('honk', (t, h, p) => { for (const f of [233, 294]) t({ f: f * p, f2: f * 0.97 * p, a: 0.03, d: 0.55, v: 0.3, type: 'sawtooth' }); });
  add('chuff', (t, h, p) => { h({ f: 420 * p, f2: 1300 * p, q: 1, a: 0.07, d: 0.3, v: 0.5 }); t({ f: 170 * p, f2: 90 * p, a: 0.04, d: 0.28, v: 0.24, type: 'triangle' }); });
  add('crunch', (t, h, p) => { for (let i = 0; i < 4; i++) { h({ f: (2600 - i * 420) * p, f2: 700 * p, q: 1.1, d: 0.06, v: 0.5, at: i * 0.07 }); t({ f: (240 - i * 30) * p, d: 0.05, v: 0.3, type: 'square', at: i * 0.07 }); } });
  add('tink', (t, h, p) => { t({ f: 1250 * p, d: 0.12, v: 0.22 }); t({ f: 2100 * p, d: 0.08, v: 0.12 }); });
  add('whisk', (t, h, p) => { h({ f: 900 * p, f2: 2600 * p, q: 0.7, a: 0.05, d: 0.24, v: 0.34 }); });
  add('crank', (t, h, p) => { for (let i = 0; i < 3; i++) { h({ f: 260 * p, d: 0.07, v: 0.5, at: i * 0.11 }); t({ f: 74 * p, f2: 60 * p, d: 0.09, v: 0.5, type: 'sawtooth', at: i * 0.11 }); } });
  add('putt', (t, h, p) => { t({ f: 86 * p, f2: 48 * p, a: 0.004, d: 0.1, v: 0.55, type: 'sawtooth' }); h({ f: 340 * p, d: 0.06, v: 0.3 }); });
  add('squash', (t, h, p) => { h({ f: 700 * p, f2: 180, q: 0.8, d: 0.26, v: 0.8 }); t({ f: 190 * p, f2: 60, d: 0.2, v: 0.5, type: 'triangle' }); });
  add('static', (t, h, p) => { h({ f: 3200 * p, q: 0.4, a: 0.01, d: 0.16, v: 0.2 }); });
  add('tune', (t, h, p) => { for (const k of [1, 1.26, 1.5]) t({ f: 392 * p * k, a: 0.02, d: 0.35, v: 0.16, type: 'triangle' }); });
  add('click2', (t, h) => { h({ f: 2600, d: 0.03, v: 0.4 }); t({ f: 420, d: 0.05, v: 0.2, type: 'square' }); });
  add('burp', (t, h) => { for (let i = 0; i < 9; i++) t({ f: 82 + (i * 29) % 34, d: 0.09, v: 0.5, at: i * 0.075, type: 'sawtooth' }); h({ f: 300, f2: 160, q: 1, d: 0.7, v: 0.4 }); });
  add('paint', (t, h, p) => { h({ f: 1300 * p, f2: 700 * p, q: 1, a: 0.02, d: 0.12, v: 0.3 }); });
}
