/* src/doing.js — «что под рукой»: выбор места дела для главной кнопки, доворот взгляда, удержание. Одно на все главы; сами дела — diner.js, mart.js.
   Место дела (spot): { id, deed, at, label, icon, r?, hold?, quick?, do(), tick?(k) }. held — можно с вещью в лапах; hid — из укрытия; dark — луч не светит; own — подходит, только если это дело на карточке. */
import { angDiff } from '../kit/math.js';
import { OWN } from './own.js';
import { createSeek } from './seek.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export const NEAR = 2.15, AIM = 0.26;      // м: рядом; рад: «смотрит прямо»
/** last() — карточка в конце главы; instead — дела, где взять вещь рукой и есть дело. Дописывает в X: find, look, act, face, hands(dt), progress… */
export function doing({ g, D, X, HANDS, beam: Y, last, instead = [], people = null, L = null }) {
  const { W, player: P } = g, S = D.state;
  const K = people ? X.seek = createSeek({ g, D, X, HANDS, people, L }) : null, kept = {}; if (people) { const guide0 = X.guide; X.guide = () => K.want(guide0()); }
  const spots = () => { const l = []; if (X.only) { const s = HANDS[X.only]?.spot(); return s ? [{ id: X.only, ...s, deed: X.only }] : l; } const z = last(); for (const d of [...(X.main() === z ? [z] : []), ...(S.won ? [] : D.open())]) { const s = HANDS[d.id].spot(); if (s) l.push({ id: d.id, ...s, deed: d.id }); } const m = K && X.main()?.id; if (m) for (const s of K.lures(m)) l.push({ ...s, deed: m }); return l; };
  const sight = (q) => { const e = W.eye(), r = W.ray(e, q, { onlyStatic: true, glass: true }); return r.clear || dist(r.pos, q) < 0.5; }, off = (q) => { const e = W.eye(), d = W.dir(), v = q.map((x, i) => x - e[i]); return Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (Math.hypot(...v) || 1))); };
  /** Что сделает главная кнопка из дел: рядом с делом карточки — куда бы ни смотрел; остальное — прямо под взглядом. */
  X.find = () => {
    if (P.seat || !P.enabled || Y.busy() || X.off) return null; const m = X.only ?? X.main()?.id, h = P.held; let best = null, cost = Infinity;
    for (const s of spots()) { if (!!P.hide !== !!s.hid) continue; const r = s.r ?? NEAR, d = flat(s.at, P.pos); if (d > r) continue; if (h && !s.held) continue; const a = off(s.at), mine = s.deed === m; if (!mine && (s.own || a > AIM)) continue; if (mine && Y.own?.on && !s.through && !s.hid && a > OWN.AIM) continue; if (!s.hid && !s.through && !sight(s.at)) continue; const c = a * 1.4 + d * 0.12 - (mine ? 0.5 : 0) + (s.lure ? 0.2 : 0); if (c < cost) { cost = c; best = s; } } return best;
  };
  let seenAt = -1; X.look = () => { if (g.now - seenAt > 0.08 || g.now < seenAt) { seenAt = g.now; X.now = X.hold ? X.hold.s : X.find(); } return X.now; };
  /** Взгляд доворачивается к точке за sec секунд. */
  let turn = null; X.face = (q, sec = 0.22) => { const e = W.eye(), v = q.map((x, i) => x - e[i]); turn = { t: 0, sec, y0: P.yaw, p0: P.pitch, y: P.yaw + angDiff(P.yaw, Math.atan2(-v[0], -v[2])), p: Math.atan2(v[1], Math.hypot(v[0], v[2])) }; };
  let acting = false; const perform = (s) => { acting = true; try { s.do(); } finally { acting = false; } };      // дело само берёт вещь — второй раз делом это не считаем
  X.act = (s) => { if (S.pick !== s.deed && !S.done.has(s.deed)) D.pick(s.deed); const own = Y.own?.on, a = own ? 0 : off(s.at); 
    if (s.hold && X.hold?.s.id === s.id) { X.hold.down = true; X.hold.min = g.now + 0.7; return true; }      // отпустил и нажал снова — продолжает с того же места; частые тапы тоже доводят до конца; взгляд не трогаем — собьёт прицел
    if (a > 0.1 && !(s.hold && kept[s.id] && a < 1.2)) X.face(s.at, Math.min(0.28, 0.1 + a * 0.15));      // целится игрок или вернулся к начатому — взгляд не доворачиваем
    if (s.hold) { X.hold = { s, t: kept[s.id] ?? 0, down: true, min: g.now + 0.7 }; return true; } if (s.quick || a < 0.25) perform(s); else g.after(Math.min(0.28, 0.1 + a * 0.15), () => perform(s)); seenAt = -1; g.emit('deed.act', { id: s.id }); return true; };
  /** Кит берёт вещь рукой, а она — чьё-то дело: делаем дело. */
  X.instead = (p) => { if (acting || Y.busy() || P.held) return false; for (const id of instead) { if (S.done.has(id)) continue; const s = HANDS[id].spot(); if (s && dist(s.at, W.center(p)) < 0.06) { X.act({ id, ...s, deed: id }); return true; } } return false; };
  X.release = () => { if (X.hold) X.hold.down = false; };
  const drop = (H) => { kept[H.s.id] = H.t; X.hold = null; };      // нажатия копятся: ушёл, отвлёкся — потом с того же места
  const holding = (dt) => { const H = X.hold; if (!H) return; if (!!P.hide !== !!H.s.hid || !P.enabled || flat(H.s.at, P.pos) > (H.s.r ?? NEAR) + 0.9 || S.done.has(H.s.deed)) { drop(H); return; } if (H.down || g.now < H.min) { H.last = g.now; H.t += dt; if (!H.s.dark) Y.on = g.now + 0.15; H.s.tick?.(Math.min(1, H.t / H.s.hold), dt); } else { H.s.loose?.(dt); if (g.now > H.last + 2.5) { drop(H); return; } } if (H.t >= H.s.hold) { X.hold = null; delete kept[H.s.id]; seenAt = -1; H.s.do(); } };
  X.progress = () => (X.hold ? Math.min(1, X.hold.t / X.hold.s.hold) : 0); X.HANDS = HANDS; X.spots = spots;
  X.hands = (dt) => { if (turn) { turn.t += dt; const k = Math.min(1, turn.t / turn.sec), e = k * k * (3 - 2 * k); P.yaw = turn.y0 + (turn.y - turn.y0) * e; P.pitch = turn.p0 + (turn.p - turn.p0) * e; if (k >= 1) turn = null; } holding(dt); if (people) K.step(dt, !X.hold && !Y.busy()); };
}
