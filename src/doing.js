/* src/doing.js — «что под рукой»: выбор места дела для главной кнопки, доворот взгляда, удержание. Одно на все главы; сами дела — diner.js, mart.js.
   Место дела (spot): { id, deed, at, label, icon, r?, hold?, quick?, do(), tick?(k) }. held — можно с вещью в лапах; hid — из укрытия; dark — луч не светит; own — подходит, только если это дело на карточке. */
import { angDiff } from '../kit/math.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export const NEAR = 2.15, AIM = 0.26;      // м: рядом; рад: «смотрит прямо»
/** last() — карточка в конце главы; instead — дела, где взять вещь рукой и есть дело. Дописывает в X: find, look, act, face, hands(dt), progress… */
export function doing({ g, D, X, HANDS, beam: Y, last, instead = [] }) {
  const { W, player: P } = g, S = D.state;
  const spots = () => { const l = []; if (X.only) { const s = HANDS[X.only]?.spot(); return s ? [{ id: X.only, ...s, deed: X.only }] : l; } const z = last(); for (const d of [...(X.main() === z ? [z] : []), ...(S.won ? [] : D.open())]) { const s = HANDS[d.id].spot(); if (s) l.push({ id: d.id, ...s, deed: d.id }); } return l; };
  const sight = (q) => { const e = W.eye(), r = W.ray(e, q, { onlyStatic: true, glass: true }); return r.clear || dist(r.pos, q) < 0.5; }, off = (q) => { const e = W.eye(), d = W.dir(), v = q.map((x, i) => x - e[i]); return Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (Math.hypot(...v) || 1))); };
  /** Что сделает главная кнопка из дел: рядом с делом карточки — куда бы ни смотрел; остальное — прямо под взглядом. */
  X.find = () => {
    if (P.seat || !P.enabled || Y.busy() || X.off) return null; const m = X.only ?? X.main()?.id, h = P.held; let best = null, cost = Infinity;
    for (const s of spots()) { if (!!P.hide !== !!s.hid) continue; const r = s.r ?? NEAR, d = flat(s.at, P.pos); if (d > r) continue; if (h && !s.held) continue; const a = off(s.at), mine = s.deed === m; if (!mine && (s.own || a > AIM)) continue; if (!s.hid && !s.through && !sight(s.at)) continue; const c = a * 1.4 + d * 0.12 - (mine ? 0.5 : 0); if (c < cost) { cost = c; best = s; } } return best;
  };
  let seenAt = -1; X.look = () => { if (g.now - seenAt > 0.08 || g.now < seenAt) { seenAt = g.now; X.now = X.hold ? X.hold.s : X.find(); } return X.now; };
  /** Взгляд доворачивается к точке за sec секунд. */
  let turn = null; X.face = (q, sec = 0.22) => { const e = W.eye(), v = q.map((x, i) => x - e[i]); turn = { t: 0, sec, y0: P.yaw, p0: P.pitch, y: P.yaw + angDiff(P.yaw, Math.atan2(-v[0], -v[2])), p: Math.atan2(v[1], Math.hypot(v[0], v[2])) }; };
  X.act = (s) => { if (S.pick !== s.deed && !S.done.has(s.deed)) D.pick(s.deed); const a = off(s.at); if (a > 0.1) X.face(s.at, Math.min(0.28, 0.1 + a * 0.15)); if (s.hold && X.hold?.s.id === s.id) { X.hold.down = true; X.hold.min = g.now + 0.7; return true; }      // отпустил и нажал снова — продолжает с того же места; частые тапы тоже доводят до конца
    if (s.hold) { X.hold = { s, t: 0, down: true, min: g.now + 0.7 }; return true; } if (s.quick || a < 0.25) s.do(); else g.after(Math.min(0.28, 0.1 + a * 0.15), () => s.do()); seenAt = -1; g.emit('deed.act', { id: s.id }); return true; };
  /** Кит берёт вещь рукой, а она — чьё-то дело: делаем дело. */
  X.instead = (p) => { if (Y.busy() || P.held) return false; for (const id of instead) { if (S.done.has(id)) continue; const s = HANDS[id].spot(); if (s && dist(s.at, W.center(p)) < 0.06) { X.act({ id, ...s, deed: id }); return true; } } return false; };
  X.release = () => { if (X.hold) X.hold.down = false; };
  const holding = (dt) => { const H = X.hold; if (!H) return; if (!!P.hide !== !!H.s.hid || !P.enabled || flat(H.s.at, P.pos) > (H.s.r ?? NEAR) + 0.9 || S.done.has(H.s.deed)) { X.hold = null; return; } if (H.down || g.now < H.min) { H.t += dt; if (!H.s.dark) Y.on = g.now + 0.15; H.s.tick?.(Math.min(1, H.t / H.s.hold), dt); } else { H.t -= dt * 0.15; H.s.loose?.(dt); if (H.t <= 0 || g.now > H.min + 2.5) { X.hold = null; return; } } if (H.t >= H.s.hold) { X.hold = null; seenAt = -1; H.s.do(); } };
  X.progress = () => (X.hold ? Math.min(1, X.hold.t / X.hold.s.hold) : 0); X.HANDS = HANDS; X.spots = spots;
  X.hands = (dt) => { if (turn) { turn.t += dt; const k = Math.min(1, turn.t / turn.sec), e = k * k * (3 - 2 * k); P.yaw = turn.y0 + (turn.y - turn.y0) * e; P.pitch = turn.p0 + (turn.p - turn.p0) * e; if (k >= 1) turn = null; } holding(dt); };
}
