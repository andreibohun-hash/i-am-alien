/* src/seek3.js — три дела фермы, где путь или способ ищет сам игрок: стрелки и «Go» нет, подсказка — в мире, ложный ход тоже смешной и тоже платит.
   Ключ: кот смотрит туда, где он спрятан. Краска: два запаха, один ведёт в сортир. Шляпа: примерить можно что угодно, нужное ведро само дребезжит.
   Не нашёл за HELP секунд — стрелка возвращается. */
import { notes } from './seek.js';
export const SEEK = { HELP: 45, PAY: 2, CAT: [100.9, 1.3, 12.2] };      // с; % образцов за ложный ход; где сидит кот
/** Где может быть ключ: at — что обыскать, from — где встать. */
export const NOOKS = [
  { id: 'boots', at: [87.55, 0.5, 8.85], from: [87.1, 0.5, 10.2], gag: ['Two spiders. One is MARRIED.', 'Два паука. Один ЖЕНАТ.'] },
  { id: 'tyre', at: [107.7, 0.4, 9.95], from: [107.0, 0.5, 11.0], gag: ['A sock lives here. ALONE.', 'Тут живёт носок. ОДИН.'] },
  { id: 'frank', at: [99.6, 1.2, 20.2], from: [100.9, 0.5, 19.6], gag: ['Straw. Frank has nothing to hide.', 'Солома. Фрэнку скрывать НЕЧЕГО.'] },
];
/** Запахи: откуда и по каким поворотам тянутся. Краска — белая, сортир — зелёный. */
export const SMELLS = { paint: [[99.2, 0.5, 3.1], [102.6, 1.0, 5.2], [103.6, 1.2, 9.4], [103.8, 1.2, 14.5], [103.6, 1.1, 19.5]], loo: [[112, 1.2, 27], [111.4, 1.3, 25], [108.6, 1.2, 23.4], [105.4, 1.1, 21]] }, LOO = [112, 1.2, 26.9];
const HATS = { pumpkin: ['Too ORANGE. He looks rich.', 'Слишком РЫЖИЙ. Как миллионер.'], hay: ['That is his COUSIN, Zib.', 'Это его ДВОЮРОДНЫЙ брат, Зиб.'] }, HAT = [['Nope. His head says no.', 'Нет. Голова против.'], ['Bold. TOO bold.', 'Смело. СЛИШКОМ смело.'], ['He hates it. I can tell.', 'Ему НЕ нравится. Я вижу.']];
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export function createSeek({ g, X, D, L, sfx, main, has, found, key, cat, fly, hop, pail, head }) {
  const { THREE, W, view, fx, player: P } = g, R = g.rng, T = { nook: NOOKS[Math.floor(R() * NOOKS.length)], loo: false, tried: 0 }, opened = new Set(), worn = new Set(), flatP = (q) => flat(q, P.pos);
  let id = null, since = 0, rattle = 0, meow = 0; const pay = (text) => { const d = D.mess(SEEK.PAY); g.after(0.35, () => X.boss?.(L(text) + (d > 0 ? ` +${Math.round(d)}%` : ''), 3)); };
  // ---------- чего ищем ----------
  const GOAL = { tractor: () => (found.key || has('tractor', 'on') ? null : { at: T.nook.from, text: ['Look in there', 'Поищи там'] }), paint: () => (P.held ? null : { at: [99.0, 0.5, 3.1], text: ['Paint. In the barn', 'Краска в амбаре'] }), dress: () => (P.held?.id === pail ? null : { at: W.prop(pail) ? W.center(W.prop(pail)) : null, text: ['Take the bucket', 'Возьми ведро'] }) };
  /** Дело на карточке — поиск? → { to, text }: to есть, только если пора помочь; at — ответ для бота. */
  T.want = (d) => { const o = GOAL[d.id]?.(); if (!o?.at) return null; const help = since > SEEK.HELP; return { to: help ? o.at : null, text: help ? o.text : d.id === 'dress' ? d.hint.map((x) => x + ' ' + '♪'.repeat(notes(flatP(o.at)))) : d.hint, at: o.at }; };
  T.lures = () => [];      // общий поиск (seek.js) спрашивает ложные ходы; здесь они — свои кнопки
  // ---------- обыскать ----------
  T.search = () => { if (found.key || P.held || has('tractor', 'on')) return null; const n = NOOKS.filter((x) => !opened.has(x.id) && flatP(x.at) < 2.8).sort((a, b) => flatP(a.at) - flatP(b.at))[0]; return n ? { id: 'nook', at: n.at, through: true, own: true, label: ['Search it', 'Обыскать'], icon: 'grab', r: 2.8, do: () => open(n) } : null; };
  const open = (n) => { opened.add(n.id); if (n === T.nook) { found.key = true; sfx('chime', n.at, { pitch: 1.2 }); fx.burst(n.at, 'stars', { n: 12 }); key(n.at); return; } sfx('bwaak', n.at, { pitch: 1.2 }); fx.burst(n.at, 'poof', { n: 14 }); fx.burst(n.at, 'stars', { n: 6 }); fx.shake(0.2); fx.buzz(15); pay(n.gag); };
  T.door = () => (T.loo || P.held || flatP(LOO) > 2.6 ? null : { id: 'loo', at: LOO, through: true, own: true, label: ['Open it', 'Открыть'], icon: 'use', r: 2.6, do: () => { T.loo = true; sfx('prrt', LOO, { vol: 1.4 }); g.after(0.5, () => sfx('bwaak', LOO, { vol: 1.2 })); for (let i = 0; i < 5; i++) g.after(i * 0.12, () => fx.burst([LOO[0] + (R() - 0.5) * 0.6, 0.5 + i * 0.3, LOO[2] - 0.2], 'poof', { n: 7, color: '#a8d86a' })); fx.shake(0.5); fx.buzz([20, 30, 40]); pay(['NOT paint. A hen says: OCCUPIED.', 'НЕ краска. Курица говорит: ЗАНЯТО.']); } });
  // ---------- примерка ----------
  T.hat = (drag) => { const p = P.held; if (!p || p.id === pail || flatP(head) > 2.8) return null; return { id: 'try', at: head, through: true, held: true, own: true, label: ['Try it on', 'Примерить'], icon: 'throw', r: 2.8, do: () => drag({ p, label: ['On his head!', 'На голову!'], out: wear }) }; };
  const wear = ({ p }) => { const text = HATS[p.tag] ?? HATS[/^[a-z]+/.exec(p.id)?.[0]] ?? HAT[T.tried++ % HAT.length], first = !worn.has(p.tag); worn.add(p.tag); fly(p, [head[0], head[1] + 0.1, head[2]], { h: 0.5, spin: 2, then: () => { if (!W.props.includes(p)) return; p.ghostUntil = g.now + 2; p.body.lockTranslations?.(true, true); p.body.lockRotations?.(true, true); X.nod = g.now; sfx('boing', head); fx.burst(head, 'poof', { n: 6 }); if (first) pay(text); else X.boss?.(L(text), 2.4); g.after(1.5, () => { if (!W.props.includes(p)) return; p.body.lockTranslations?.(false, true); p.body.lockRotations?.(false, true); W.knock(p, [0.7, 0.5, 0.5], 2.2, 'player'); sfx('tink', head, { pitch: 0.7 }); }); } }); };
  // ---------- запах: клубы плывут от источника по ломаной, одним вызовом ----------
  const N = 15, puffs = []; for (const [k, l] of Object.entries(SMELLS)) { const len = []; let s = 0; for (let i = 1; i < l.length; i++) { s += Math.hypot(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2]); len.push(s); } for (let i = 0; i < N; i++) puffs.push({ k, l, len, s, u: i / N, w: R() * 6.28 }); }
  const S = 64, cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), q = cv.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.55, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, S, S);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(puffs.length * 3), col = new Float32Array(puffs.length * 4); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); const smell = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 0.62, transparent: true, depthWrite: false, vertexColors: true, fog: false })); smell.frustumCulled = false; smell.renderOrder = 6; smell.visible = false; smell.userData.shy = true; view.scene.add(smell); let air = 0;
  const waft = (dt, on) => { air += ((on ? 1 : 0) - air) * Math.min(1, dt * 2); smell.visible = air > 0.02; if (!smell.visible) return; puffs.forEach((o, i) => { o.u = (o.u + dt * 0.9 / o.s) % 1; const d = o.u * o.s, j = Math.max(0, o.len.findIndex((v) => v >= d)), a = o.l[j], b = o.l[j + 1], f = (d - (j ? o.len[j - 1] : 0)) / (o.len[j] - (j ? o.len[j - 1] : 0)), w = Math.sin(g.now * 1.7 + o.w) * 0.16; pos[i * 3] = a[0] + (b[0] - a[0]) * f + w; pos[i * 3 + 1] = a[1] + (b[1] - a[1]) * f + Math.sin(g.now * 2.3 + o.w * 2) * 0.13; pos[i * 3 + 2] = a[2] + (b[2] - a[2]) * f + w; const c = o.k === 'paint' ? [0.96, 0.93, 1] : [0.56, 0.86, 0.3]; col.set([...c, air * 0.75 * Math.min(1, o.u * 6, (1 - o.u) * 4) * (o.k === 'loo' && T.loo ? 0.25 : 1)], i * 4); }); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
  T.show = (x) => { if (!x) { smell.visible = false; air = 0; } };
  T.step = (dt) => {
    const m = main(); if (m !== id) { id = m; since = 0; } if (P.enabled && !P.hide && GOAL[m]?.()) since += dt; const seek = m === 'tractor' && !found.key && !has('tractor', 'on'), c = SEEK.CAT;
    const yaw = seek ? Math.atan2(T.nook.at[0] - c[0], T.nook.at[2] - c[2]) : 0.9, d = Math.atan2(Math.sin(yaw - cat.rotation.y), Math.cos(yaw - cat.rotation.y)); cat.rotation.y += d * Math.min(1, dt * 2.5); if (seek && g.now > meow && flatP(c) < 9) { meow = g.now + 5; sfx('meow', c, { pitch: 0.95 + R() * 0.1 }); fx.burst([c[0] + Math.sin(yaw) * 0.5, c[1] + 0.15, c[2] + Math.cos(yaw) * 0.5], 'stars', { n: 3 }); }
    waft(dt, m === 'paint' && !P.held && !D.state.done.has('paint')); if (m === 'dress' && P.held?.id !== pail && g.now > rattle && W.prop(pail) && flatP(W.prop(pail).pos) < 17) { rattle = g.now + 2.6; hop(pail, 0.07, 0.5); const q2 = W.center(W.prop(pail)); for (let i = 0; i < 4; i++) g.after(i * 0.11, () => sfx('tink', q2, { pitch: 0.75 + i * 0.06, vol: 0.9 })); }
  };
  return T;
}
