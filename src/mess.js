/* src/mess.js — погром без карточки: серия с крупным счётчиком. Сорвал лучом или разбил — счёт растёт и звенит всё выше; GAP секунд тишины — серия кончилась и платит.
   Чем длиннее серия, тем дороже каждая вещь. За главу — не больше MESS % (deeds.js). Вещь считается один раз: по второму кругу она держит серию, но не платит. */
export const MESS = { GAP: 4.5, MIN: 6, EACH: 0.09, LONG: 90, TIERS: [12, 28, 50], WINK: 2.8 };      // с; короче — не серия; % за вещь; столько вещей удваивают цену; на этих счётах люди кричат; с между бликами
export const payOf = (n) => (n < MESS.MIN ? 0 : Math.max(1, Math.round(n * MESS.EACH * (1 + n / MESS.LONG))));
export function createStreak(C = MESS) {
  const S = { n: 0, till: 0, best: 0 }; S.add = (k, now) => { S.n += k; if (S.n) S.till = now + C.GAP; S.best = Math.max(S.best, S.n); return S.n; };
  /** Серия кончилась → сколько в ней было, иначе 0. */
  S.tick = (now, hold = false) => { if (!S.n) return 0; if (hold) { S.till = Math.max(S.till, now + 0.6); return 0; } if (now < S.till) return 0; const n = S.n; S.n = 0; return n; }; return S;
}
/** Полка, которая просится в руку: впереди, в нескольких шагах, и на ней ещё полно целого. */
const tempting = (g, sets, used) => { const P = g.player, W = g.W; let best = null, far = 5.5; for (const s of sets) { const c = [(s.x[0] + s.x[1]) / 2, (s.y[0] + s.y[1]) / 2, (s.z[0] + s.z[1]) / 2], x = c[0] - P.pos[0], z = c[2] - P.pos[2], d = Math.hypot(x, z); if (d < 1 || d > far || (-x * Math.sin(P.yaw) - z * Math.cos(P.yaw)) / d < 0.6) continue; const l = W.props.filter((p) => p.state === 'free' && !used.has(p.id) && p.pos[0] > s.x[0] && p.pos[0] < s.x[1] && p.pos[1] > s.y[0] && p.pos[1] < s.y[1] && p.pos[2] > s.z[0] && p.pos[2] < s.z[1]); if (l.length < MESS.MIN || !W.ray(W.eye(), l[0].pos, { onlyStatic: true, glass: true }).clear) continue; best = l; far = d; } return best; };
export function createMess({ g, D, people: N, alarm, beam: Y, screen, busy, L, sets = () => [] }) {
  const root = g.hud.root, S = createStreak(), e = Object.assign(document.createElement('div'), { className: 'combo', innerHTML: `<small>${L(['MAYHEM', 'ПОГРОМ'])}</small><b></b><em></em><u><i></i></u>` }); root.append(e); const [, num, pay, bar] = e.children, fill = bar.firstChild, seen = new Set(); let shown = 0, tickAt = 0, tier = 0, at = null, told = '';
  const more = (k, pos) => { if (busy()) return; S.add(k, g.now); if (pos) at = [...pos]; };
  g.on('yank', (o) => more(o.fresh ?? 0, o.pos)); g.on('yank.crash', (o) => { at = [...o.pos]; });
  g.on('break', (o) => { if (o.by !== 'player' || seen.has(o.id)) return; seen.add(o.id); more(1, o.pos); });
  const shout = () => { const t = MESS.TIERS.filter((n) => shown >= n).length; if (t <= tier) return; tier = t; if (at && alarm.mode === 'calm') N.gawk?.(at, t); };
  let winkAt = 0; const wink = () => { winkAt = g.now + MESS.WINK; if (!Y.own?.on || !g.player.enabled || g.player.hide || alarm.mode !== 'calm' || S.n || D.messLeft() < 1 || Y.busy()) return; const l = tempting(g, sets(), Y.used); if (l) for (let i = 0; i < 3; i++) { const p = l[Math.floor(i * l.length / 3)]; g.after(i * 0.13, () => g.fx.burst([p.pos[0], p.pos[1] + p.size * 0.4, p.pos[2]], 'stars', { n: 2, color: '#a6ffc4' })); } };
  return { streak: S, step() {
    if (g.now > winkAt || g.now < winkAt - 5) wink();
    const end = S.tick(g.now, Y.busy()); if (S.n && shown < S.n && g.now > tickAt) { const jump = Math.max(1, Math.ceil((S.n - shown) / 12)); shown = Math.min(S.n, shown + jump); tickAt = g.now + 0.055; g.audio.sfx('combo', { pitch: 2 ** (Math.min(shown, 48) / 24), vol: 0.7 }); num.textContent = '×' + shown; const p = Math.min(payOf(shown), D.messLeft()), t = p ? `+${p}%` : ''; if (t !== told) pay.textContent = told = t; e.style.setProperty('--k', Math.min(1, shown / 50).toFixed(2)); e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 60); shout(); }
    e.classList.toggle('on', S.n >= 3 && !busy()); if (S.n) fill.style.width = Math.round(Math.max(0, Math.min(1, (S.till - g.now) / MESS.GAP)) * 100) + '%';
    if (end) { shown = tier = 0; const got = D.mess(payOf(end)); if (got > 0) screen.sign({ cls: 'mess', top: L(['MAYHEM ×', 'ПОГРОМ ×']) + end, big: L(['Samples ', 'Образцы ']) + `+${Math.round(got)}%`, v: D.state.v, sec: 1.3, sfx: 'chime2' }); }
  } };
}
