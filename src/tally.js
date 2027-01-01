/* src/tally.js — крупный счётчик повторов у самой вещи: «2/5» над курой, тыквой, стогом. Тем же счётом живёт карточка дела (X.mark): считаем вещи, а не внутренние шаги дела.
   rep[id] = { n(), of, at(), live?(), show?() } — сколько сделано, из скольких, над чем висит, идёт ли дело прямо сейчас; show — свои слова вместо «n/of». */
export const TALLY = { STAY: 1.3, TOP: 96, SIDE: 150 };      // с: висит после последнего раза; px: верх и правый край, где своё
export function createTally({ g, rep, done }) {
  const e = g.hud.el('tally3'), T = {}; g.hud.root.append(e); let cur = null, to = 0, key = '', at = null;
  const text = (id) => { const r = rep[id]; return r.show ? r.show() : `${done(id) ? r.of : Math.min(r.of, r.n())}/${r.of}`; };
  T.mark = (id) => (rep[id] ? text(id) : null);
  g.on('deed.step', (s) => { if (!rep[s.id] || !rep[s.id].n()) return; cur = s.id; to = g.now + TALLY.STAY; at = rep[cur].at() ?? at; });
  T.step = () => {
    const live = Object.keys(rep).find((id) => rep[id].live?.() && !done(id)); if (live) { cur = live; to = Math.max(to, g.now + 0.25); } if (!cur || g.now > to || g.hud.opened) { if (key) { key = ''; e.classList.remove('on'); } if (g.now > to) cur = null; return; }
    const k = text(cur); if (k !== key) { const grow = key && key !== k; key = k; e.textContent = k; e.classList.add('on'); if (grow) g.hud.bump(e); } at = rep[cur].at() ?? at; if (!at) return;
    const s = g.view.toScreen(at), [w, h] = g.view.size, x = s.front ? s.x : w / 2; e.style.left = Math.max(w * 0.36, Math.min(w - TALLY.SIDE, x)).toFixed(0) + 'px'; e.style.top = Math.max(TALLY.TOP, Math.min(h * 0.55, s.front ? s.y : h * 0.35)).toFixed(0) + 'px';
  };
  return T;
}
