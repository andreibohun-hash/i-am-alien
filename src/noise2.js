/* src/noise2.js — грохот отвлекает Тайлера: он наводит камеру на звук и снимает пустое место. Этим пользуются, чтобы увести кадр. */
export function createNoise({ g, people: N, alarm, beam: Y, deeds: D }) {
  let next = 0, told = 0; const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const hear = (e) => { if (g.now < next || e.by !== 'player' || !e.pos || alarm.busy() || alarm.film > 0 || Y.busy() || D.main?.() === 'bomb') return; const T = N.all.tyler; if (flat(T.n.pos, e.pos) > 9 || flat(T.n.pos, e.pos) < 0.8) return; if (N.point([...e.pos])) { next = g.now + 9; if (!told++) g.emit('lured', {}); } };
  g.on('break', hear); g.on('land', (e) => { if ((e.speed ?? 0) > 3.2 && !e.bounce) hear(e); });
}
