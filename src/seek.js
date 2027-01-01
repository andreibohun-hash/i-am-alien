/* src/seek.js — дело-поиск: путь или способ ищет сам игрок. Ни стрелки, ни «Go»; подсказка — в мире: вещь подаёт голос, человек на неё косится. Рядом с верным — ложные ходы: та же кнопка, смешной ответ и тоже плата.
   Данные — у дела в deeds*.js: seek: { hint, sfx, who, says, nudge, verb, lures: [{ p | at, say }] }. «Руки» дают HANDS[id].seek() → точка, пока искать есть что, иначе null.
   Ближе — больше нот на карточке: без звука тоже найдёшь. HELP секунд поиска — и стрелка возвращается. Ферма ищет по-своему: seek3.js. */
export const SEEK = { HELP: 40, NUDGE: 18, CUE: 2.8, TALK: 13, PAY: 1, EAR: [3.2, 6.5, 12], R: 2.4 };      // с до стрелки; до слов с тарелки; между голосами; между репликами; % за ложный ход; м: три ноты, две, одна; м до ложного хода
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Сколько нот на карточке: чем ближе, тем больше. */
export const notes = (d, C = SEEK) => C.EAR.filter((r) => d < r).length;
export function createSeek({ g, D, X, HANDS, people: N, L }) {
  const { W, player: P, fx, audio: A } = g, T = { since: {}, tried: new Set() }; let cueAt = 0, talkAt = 0, k = 0, last = null; const told = new Set();
  const on = (id) => (id && !D.state.done.has(id) && D.byId(id)?.seek ? HANDS[id].seek?.() ?? null : null), long = (id) => T.since[id] ?? 0;
  /** Куда ведёт карточка: пока ищет игрок — никуда; seek — ответ, для ботов. */
  T.want = (G) => { const q = on(G.id); if (!q || long(G.id) > SEEK.HELP) return G; const n = notes(flat(q, P.pos)), s = n ? ' ' + '♪'.repeat(n) : ''; return { id: G.id, to: null, glow: [], ring: null, room: null, text: D.byId(G.id).seek.hint.map((x) => x + s), seek: q }; };
  const where = (o) => { if (!o.p) return o.at; const p = W.prop(o.p); return p?.state === 'free' ? W.center(p) : null; };
  /** Ложные ходы дела id, которых ещё не пробовали. */
  T.lures = (id) => { if (!on(id)) return []; const s = D.byId(id).seek; return s.lures.map((o, i) => ({ o, key: id + i, at: where(o) })).filter((x) => x.at && !T.tried.has(x.key)).map((x) => ({ id: 'lure', lure: true, at: x.at, own: true, held: true, label: s.verb, icon: 'use', r: SEEK.R, do: () => fool(x) })); };
  const fool = ({ o, key, at }) => { T.tried.add(key); const p = o.p && W.prop(o.p); A.sfx(o.sfx ?? 'boing', { pos: at, vol: 1.1 }); fx.burst(at, 'poof', { n: 9 }); fx.burst(at, 'stars', { n: 5 }); fx.shake(0.18); fx.buzz(15); if (p && !p.fixed) W.knock(p, [0, 1, 0], 1.5, 'world'); const d = D.mess(SEEK.PAY); g.after(0.3, () => X.boss?.(L(o.say) + (d > 0 ? ` +${Math.round(d)}%` : ''), 3)); };
  T.step = (dt, calm = true) => {
    const id = X.main()?.id, q = on(id); if (!q || !P.enabled || P.hide || !calm) return; const s = D.byId(id).seek, d = flat(q, P.pos); if (last !== id) { last = id; cueAt = g.now + 0.8; talkAt = g.now + 2.5; k = 0; } T.since[id] = long(id) + dt;
    if (g.now > cueAt) { cueAt = g.now + SEEK.CUE; if (d < 20) { A.sfx(s.sfx, { pos: q, vol: 1.3 }); if (d < SEEK.EAR[2]) fx.burst([q[0], q[1] + 0.12, q[2]], 'stars', { n: 2, color: '#fff0a0' }); } }
    const who = N.all[s.who]; if (g.now > talkAt && who && !who.busy && !who.down && !N.still && flat(who.n.pos, P.pos) < 10) { talkAt = g.now + SEEK.TALK; N.say(s.who, L(s.says[k++ % s.says.length]), 2.3); who.n.lookAt(() => q); g.after(2.6, () => { if (!who.busy && !who.down) who.n.lookAt(null); }); }
    if (T.since[id] > SEEK.NUDGE && !told.has(id)) { told.add(id); X.boss?.(L(s.nudge), 3.2); }
  };
  return T;
}
