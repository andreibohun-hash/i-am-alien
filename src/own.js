/* src/own.js — «играет игрок, а не игра»: один флаг OWN.ON на обе главы (ON: false — всё как раньше).
   own.on — игрок ходит и целится сам: кнопки «Go» нет, взгляд на цель не доводится, тап по метке ведёт, но последние LAST метров — за игроком.
   Первые DEEDS дел главы 1 герой ещё ходит сам. Простоял IDLE секунд — own.help: «Go» и доводка вернулись до конца этого дела или пока игрок сам не пошёл.
   Ещё здесь взгляд: после дела наверху возвращается к горизонту, если палец не ведёт. */
export const OWN = { ON: true, DEEDS: 3, IDLE: 6, SLOW: 18, MOVED: 0.4, WALK: 1.5, LAST: 2, AIM: 0.5, UP: 0.25, LEVEL: 0.5, AFTER: 0.45 };      // дел; с; с без шага к делу — баловство помощь уже не откладывает; м — «сдвинулся»; м своим ходом — помощь больше не нужна; м; рад — «смотрит на дело»; рад, выше — «в потолке»; с на возврат; с после дела
export function createOwn({ g, D, chapter, go, lesson, busy, free }) {
  const P = g.player, O = { on: false, help: false, idle: 0 }, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]); let at = null, walk = 0, last = null, finger = 0, level = null;
  const mine = () => OWN.ON && !lesson() && (chapter() > 1 || D.state.done.size >= OWN.DEEDS);
  g.on('deed.done', () => { O.help = false; O.idle = 0; }); for (const k of ['deed.step', 'deed.done']) g.on(k, () => { level = { from: g.now + OWN.AFTER, t: 0, p: null }; }); let step = 0; for (const k of ['deed.step', 'deed.done', 'deed.act', 'hide.out', 'dumped', 'own']) g.on(k, () => { step = g.now; O.idle = 0; }); for (const k of ['yank', 'grab', 'throw']) g.on(k, () => { if (g.now - step < OWN.SLOW) O.idle = 0; });
  addEventListener('pointerdown', (e) => { if (e.target?.tagName === 'CANVAS' && g.display.at(e)[0] > g.view.size[0] * 0.42) finger++; }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { finger = 0; }, true);
  O.step = (dt) => {
    last ??= [...P.pos]; at ??= [...P.pos]; const d = flat(last, P.pos); last = [...P.pos]; if (d > 1) { at = [...P.pos]; O.idle = 0; }
    if (!go.on && Math.hypot(...P.move) > 0.3) { walk += d; if (walk > OWN.WALK) { O.help = false; walk = 0; step = g.now; } } else if (!go.on) walk = 0;
    if (busy() || go.on || flat(at, P.pos) > OWN.MOVED) { at = [...P.pos]; O.idle = 0; } else O.idle += dt; if (O.idle > OWN.IDLE || g.now - step > OWN.SLOW + OWN.IDLE) O.help = true; const was = O.on; O.on = mine() && !O.help; if (O.on && !was) g.emit('own', {});
    const V = level; if (!V || g.now < V.from) return; if (finger || g.now > V.from + 3) { level = null; return; } if (!free() || go.on) return; V.p ??= P.pitch; if (Math.abs(V.p) < OWN.UP) { level = null; return; } V.t += dt; const k = Math.min(1, V.t / OWN.LEVEL); P.pitch = V.p * (1 - k * k * (3 - 2 * k)); if (k >= 1) level = null;
  };
  return O;
}
