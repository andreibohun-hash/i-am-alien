/* src/mart.js — «руки» дел главы 2: что нажать, что ведёт палец, что при этом происходит, куда ведёт метка. Данные — deeds2.js, выбор места и удержание — doing.js, камера — camera.js, люди — people2.js. */
import { doing, NEAR } from './doing.js';
import { SEEN } from './deeds.js';
import { SETS, inSet0, EARL } from './room2.js';
import { createJets } from './jets.js';
import { createSteer } from './steer.js';
import { sounds2 } from './sound2.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), M = 'mart-';
const SLUSH = [35.72, 1.15, 11.62], PUMP = [28.5, 1.35, 23.2], ICE = [28.9, 1.05, 18.8], PHONE = [39.1, 1.3, 18.95], AIR = [38.72, 0.95, 21.6], DESK = [35.45, 1.0, 15.95], HOOD = [19.95, 1.17, 20.75], BUN = [23.95, 0.78, 21.42], CHOIR = [1, 2, 3, 4, 5].map((i) => 'inflatable-' + i);
const ids = (name, n, from = 1) => Array.from({ length: n }, (_, i) => `${M}${name}_${i + from}`), DUCKS = ids('rubberduck', 3), SAUCERS = ids('saucer', 6), PLUSH = ids('plush-alien', 11), BANDS = ids('headband', 7), GNOMES = ids('gnome', 3), BUCKETS = [M + 'washbucket_1', M + 'bucket_2', M + 'bucket_1'], MAGS = ids('mag-ufo', 4);

export function createMart({ g, D, beam: Y, people: N, alarm, cam, L }) {
  const { W, player: P, fx, audio: A, view } = g, S = D.state, R = g.rng, X = { now: null, hold: null, juke: 0 }, T = N.all.tyler, E = N.all.earl, prop = (id) => W.prop(id), free = (id) => { const p = prop(id); return p && p.state === 'free' ? p : null; }, at = (id) => { const p = prop(id); return p ? W.center(p) : null; }, sfx = (n, pos, o = {}) => A.sfx(n, { pos, ...o });
  const held = () => P.held?.id ?? null, has = (id, k) => !!S.parts.get(id)?.has(k), step = (id, k) => D.step(id, k), jets = createJets({ g }), steer = createSteer({ g }); sounds2(A);
  const nearest = (l) => l.map(free).filter(Boolean).sort((a, b) => dist(W.center(a), P.pos) - dist(W.center(b), P.pos))[0] ?? null, mine = (l) => l.includes(held());

  // ---------- вещи дел: рывок их не трогает, они не бьются, пропавшая возвращается на место ----------
  const NEED = { bomb: PLUSH.slice(0, 1), duck: DUCKS.slice(0, 1), ufo: SAUCERS.slice(2, 3), still: BANDS.slice(0, 1), gary: GNOMES.slice(0, 1), ice: BUCKETS.slice(0, 1), call: MAGS.slice(0, 1), blimp: [CHOIR[2]], choir: CHOIR, pump: ['slush-mine'] }, SPARE = { bomb: PLUSH, duck: DUCKS, ufo: SAUCERS, still: BANDS, gary: GNOMES, ice: BUCKETS, call: MAGS }, SPEC = {}, used = new Set();
  const tough = (p) => { if (p?.brk) p.brk = { ...p.brk, tough: true, speed: 99 }; return p; }, over = (id) => S.done.has(id) || used.has(id);
  for (const l of Object.values(NEED)) for (const id of l) { const p = prop(id); if (p) { SPEC[id] = { ...p.spec }; tough(p); } }
  X.loose = (p) => { if (/letter-|boothphone|register/.test(p.id)) return false; for (const [id, l] of Object.entries(NEED)) if (!over(id) && l.includes(p.id)) return false; return true; };
  const inside = (c) => c[0] > 5 && c[0] < 44 && c[2] > 6 && c[2] < 27.6 && c[1] > -0.3 && c[1] < 6; let saveAt = 0;
  const flyingNow = (id) => X.plug?.id === id || air.some((o) => o.p.id === id), bin = (p) => { if (W.props.includes(p)) W.removeProp(p); }; X.rescue = () => { if (Y.busy() || X.hold) return; for (const [id, l] of Object.entries(NEED)) { if (over(id)) continue; if (SPARE[id]?.some((k) => free(k) && inside(W.center(prop(k))) || prop(k) === P.held && P.held)) continue; for (const k of l) { const p = prop(k); if (!SPEC[k] || flyingNow(k) || p && (p === P.held || p.state === 'free' && inside(W.center(p)) || !/^(free|broken)$/.test(p.state))) continue; if (p) g.props.remove(k); tough(g.props.add({ ...SPEC[k] })); fx.burst(SPEC[k].at, 'poof', { n: 6 }); } } };

  // ---------- полки ----------
  const load = (s) => W.props.filter((p) => p.state === 'free' && !p.fixed && !p.use && p.mass <= 3.2 && p.size <= 0.8 && X.loose(p) && inSet0(s, W.center(p))); let bigAt = -9, big = [];
  X.shelves = () => { if (g.now - bigAt > 1.2 || g.now < bigAt) { bigAt = g.now; big = SETS.map((s) => ({ s, l: load(s) })).filter((o) => o.l.length >= 7).map((o) => ({ ...o, at: [0, 1, 2].map((i) => o.l.reduce((v, p) => v + W.center(p)[i], 0) / o.l.length) })); } return big; };
  const IN = (q) => q[0] > 28.1 && q[0] < 35.2 && q[2] > 11.1 && q[2] < 17.9;

  // ---------- дела ----------
  const grab = (l, label, o = {}) => { const p = nearest(l); return p && !P.held ? { id: 'take', at: W.center(p), label, icon: 'grab', r: 2.6, do: () => W.grab(p), ...o } : null; }, TAKE = ['Take', 'Взять'];
  const shotAt = () => (cam.on ? cam.ahead(2.1, 1) : T.n.body.sits ? null : cam.ahead(2.1, 1)), inShot = () => cam.on && cam.k > 0;
  const iced = () => has('ice', 'fill'), two = (id) => D.count(id) > 0, back = () => ({ to: DESK, room: 1.4, text: ['Give his phone back first', 'Сначала верни телефон'] });
  const HANDS = {
    bomb: {
      spot: () => { if (X.posing) return null; if (two('bomb') && !mine(PLUSH)) return grab(PLUSH, TAKE, { own: true }); return inShot() && !/lost|come|react/.test(T.busy ?? '') ? { id: 'pose', at: cam.at, label: ['POSE!', 'ПОЗА!'], icon: 'use', quick: true, held: true, own: true, through: true, r: 7, do: () => pose(two('bomb')) } : null; },
      guide: () => { const d = D.byId('bomb'); if (cam.lost) return back(); if (two('bomb') && !mine(PLUSH)) return null; return { to: shotAt(), room: 0.5, text: two('bomb') ? d.hold : d.hint }; },
    },
    smash: { spot: () => null, guide: () => { const l = X.shelves().filter((o) => !has('smash', o.s.id)).sort((a, b) => flat(a.at, P.pos) + (IN(a.at) ? 0 : 7) - flat(b.at, P.pos) - (IN(b.at) ? 0 : 7))[0]; return l ? { to: l.at, glow: l.l.slice(0, 8).map((p) => W.center(p)), room: 2.3 } : null; } },
    choir: { spot: () => ({ id: 'sing', at: nextVoice() ?? [29.1, 0.7, 17.2], label: ['HOLD & sweep', 'ДЕРЖИ и веди'], icon: 'turn', hold: 6, r: 3, own: true, tick: (k, dt) => conduct(dt), do: () => { for (const id of CHOIR) if (!has('choir', id)) voice(id); } }) },
    duck: { spot: () => (mine(DUCKS) ? { id: 'swap', at: BUN, through: true, held: true, label: ['Swap it', 'Подменить'], icon: 'throw', r: 2.6, do: () => Y.drag.start({ p: P.held, label: ['Into the bun!', 'В булку!'], out: swap }) } : grab(DUCKS, TAKE)), guide: () => (mine(DUCKS) ? { to: BUN, glow: [BUN], room: 1.9, text: D.byId('duck').hold } : null) },
    ufo: {
      spot: () => (mine(SAUCERS) ? (cam.on && flat(cam.at, P.pos) < 5.5 ? { id: 'pass', at: cam.ahead(2.2, 1.45), held: true, own: true, through: true, label: ['Throw!', 'Бросай!'], icon: 'throw', r: 6, do: () => Y.drag.start({ p: P.held, label: ['Past his camera!', 'Мимо камеры!'], out: pass }) } : null) : grab(SAUCERS, TAKE)),
      guide: () => { if (cam.lost) return back(); if (!mine(SAUCERS)) return null; const s = Math.sin((cam.yaw + 75) * Math.PI / 180), c = Math.cos((cam.yaw + 75) * Math.PI / 180); return { to: [cam.at[0] + s * 2.2, 0.9, cam.at[2] + c * 2.2], room: 1.2, text: D.byId('ufo').hold }; },
    },
    pump: {
      spot: () => { if (has('pump', 'pour') && !X.gush && !S.done.has('pump')) X.gush = g.now; if (X.gush) return { id: 'aim', at: [28.5, 1.9, 23], held: true, own: true, through: true, label: ['HOLD & aim', 'ДЕРЖИ и целься'], icon: 'turn', hold: 7, r: 5.5, tick: (k, dt) => gush(dt), do: () => { for (const w of ['tyler', 'earl']) if (!has('pump', w)) soak(w); } }; if (held() === CUP) return { id: 'pour', at: PUMP, through: true, held: true, label: ['Pour it in', 'Вылить'], icon: 'throw', r: 2.5, do: () => Y.drag.start({ p: P.held, label: ['Into the pump!', 'В колонку!'], out: refuel }) }; if (free(CUP)) return grab([CUP], TAKE); return P.held ? null : { id: 'fill', at: SLUSH, through: true, label: ['HOLD: fill', 'ДЕРЖИ: налить'], icon: 'use', hold: 1.3, r: 2.4, tick: (k) => slurp(k), do: () => { const p = g.props.add({ ...SPEC_CUP, id: CUP, at: [35.35, 1.0, 12.1] }); tough(p); step('pump', 'cup'); W.grab(p); } }; },
      guide: () => (X.gush ? { to: [28.5, 1.9, 23], room: 4.6, text: ['Hose them ALL. Hold and aim', 'Облей ВСЕХ. Держи и веди'] } : held() === CUP ? { to: PUMP, glow: [PUMP], text: D.byId('pump').hold } : null),
    },
    still: {
      spot: () => { if (!has('still', 'ears')) return grab(BANDS, ['Wear it', 'Надеть'], { do: () => { const p = nearest(BANDS); Y.steal(p, null, { hold: 0.3 }); g.after(0.55, () => { sfx('pop'); fx.burst(W.eye().map((v, i) => v + W.dir()[i] * 0.4), 'stars', { n: 10 }); used.add('still'); step('still', 'ears'); }); } }); if (!P.hide) return { id: 'line', at: [29.0, 0.9, 17.1], label: ['Line up', 'Встать в ряд'], icon: 'hide', r: 2.2, own: true, do: () => lineUp() }; return X.count ? { id: 'freeze', at: P.pos, hid: true, dark: true, hold: 5.6, r: 9, label: ['DON’T BLINK', 'НЕ МОРГАЙ'], icon: 'use', tick: (k, dt) => count(k, dt), loose: () => twitch(), do: () => counted() } : null; },
      guide: () => (has('still', 'ears') ? { to: [29.75, 0.9, 16.55], room: 0.9, text: D.byId('still').hold } : null),
    },
    gary: { spot: () => (mine(GNOMES) ? { id: 'seat', at: HOOD, through: true, held: true, label: ['Driver’s seat', 'За руль'], icon: 'throw', r: 2.7, do: () => Y.drag.start({ p: P.held, label: ['Onto the truck!', 'На пикап!'], out: drive }) } : grab(GNOMES, TAKE)), guide: () => (mine(GNOMES) ? { to: HOOD, glow: [HOOD], room: 2, text: D.byId('gary').hold } : null) },
    ice: {
      spot: () => { if (!mine(BUCKETS)) return grab(BUCKETS, TAKE); if (!iced()) return { id: 'scoop', at: ICE, through: true, held: true, label: ['HOLD: ice', 'ДЕРЖИ: лёд'], icon: 'use', hold: 1.5, r: 2.4, tick: () => { if (g.now > tickAt) { tickAt = g.now + 0.22; sfx('cubes', ICE, { vol: 0.6 }); jets.spray('ice', [ICE[0], 1.3, ICE[2]], [(P.pos[0] - ICE[0]) * 1.2, 1.6, 1.2], { n: 5, spread: 0.4 }); } }, do: () => { step('ice', 'fill'); sfx('chime', ICE); } }; return { id: 'dump', at: [E.n.pos[0], 1.5, E.n.pos[2] + 0.1], through: true, held: true, label: ['Dump it', 'Вывалить'], icon: 'throw', r: 2.7, do: () => Y.drag.start({ p: P.held, label: ['On his head!', 'На голову!'], out: dump }) }; },
      guide: () => { const d = D.byId('ice'); return !mine(BUCKETS) ? { ...(nearest(BUCKETS) ? { to: at(nearest(BUCKETS).id) } : {}), text: d.hint } : !iced() ? { to: ICE, glow: [ICE], text: d.hold } : { to: [E.n.pos[0], 1.4, E.n.pos[2]], room: 2, text: d.next }; },
    },
    call: {
      spot: () => { if (has('call', 'dial')) return { id: 'talk', at: PHONE, through: true, held: true, label: ['HOLD & wobble', 'ДЕРЖИ и води'], icon: 'turn', hold: 5.5, r: 2.4, dark: true, tick: (k, dt) => talk(k, dt), do: () => { hangUp(); step('call', 'talk'); } }; return mine(MAGS) ? { id: 'dial', at: PHONE, through: true, held: true, label: ['HOLD: dial', 'ДЕРЖИ: набрать'], icon: 'use', hold: 1.4, r: 2.3, tick: () => { if (g.now > tickAt) { tickAt = g.now + 0.17; sfx('dial', PHONE, { pitch: 0.8 + R() * 0.5 }); } }, do: () => { const p = P.held; if (p) { W.drop({ soft: true }); } used.add('call'); step('call', 'dial'); pickUp(); } } : grab(MAGS, TAKE); },
      guide: () => (has('call', 'dial') ? { to: PHONE, glow: [PHONE], text: D.byId('call').next } : mine(MAGS) ? { to: PHONE, glow: [PHONE], text: D.byId('call').hold } : null),
    },
    selfie: {
      spot: () => { if (!has('selfie', 'pull')) { const b = behind(); return b ? { id: 'pull', at: [T.n.pos[0], 1.25, T.n.pos[2]], own: true, through: true, label: ['HOLD: pull', 'ДЕРЖИ: тяни'], icon: 'grab', hold: 1.5, r: 1.9, tick: () => { X.tug = g.now + 0.2; T.until = Math.max(T.until ?? 0, g.now + 2); if (g.now > tickAt) { tickAt = g.now + 0.2; sfx('hum2', cam.at, { pitch: 1.3, vol: 0.5 }); } }, do: () => { step('selfie', 'pull'); sfx('pop', cam.at); X.phone = true; N.lose(true); } } : null; } if (!has('selfie', 'snap')) return X.posing ? null : { id: 'selfie', at: look(1.2), own: true, held: true, through: true, r: 9, quick: true, label: ['SELFIE!', 'СЕЛФИ!'], icon: 'use', do: () => selfie() }; return { id: 'leave', at: DESK, through: true, held: true, label: ['Leave it', 'Положить'], icon: 'drop', r: 2.5, do: () => { X.phone = false; X.desk = g.now; sfx('clink', DESK); g.after(1.1, () => { N.lose(false); step('selfie', 'back'); }); } }; },
      guide: () => { const d = D.byId('selfie'); if (!has('selfie', 'pull')) { const a = cam.yaw * Math.PI / 180; return { to: [T.n.pos[0] - Math.sin(a) * 1.05, 0.9, T.n.pos[2] - Math.cos(a) * 1.05], room: 0.45, text: d.hint }; } return has('selfie', 'snap') ? { to: DESK, glow: [DESK], text: d.next } : { to: null, text: d.hold }; },
    },
    blimp: {
      spot: () => { const p = prop(SMALL); if (X.plug) return { id: 'blow', at: [38.15, 0.9, 22.5], label: ['HOLD: bigger', 'ДЕРЖИ: больше'], icon: 'use', hold: 4, r: 3, tick: (k) => blow(k), loose: () => blow(X.progress()), do: () => launch() }; if (held() === SMALL) return { id: 'plug', at: AIR, through: true, held: true, label: ['Plug in', 'Подключить'], icon: 'use', r: 2.5, do: () => { W.drop({ soft: true }); fly(p, [38.15, 0.02, 22.5], { T: 0.45, h: 0.4, q: [0, 1, 0, 0], then: () => { X.plug = p; sfx('pop', AIR); step('blimp', 'plug'); } }); } }; return p?.state === 'free' && !P.held ? grab([SMALL], TAKE, { r: 2.8 }) : null; },
      guide: () => (X.plug ? { to: [38.15, 0.9, 22.5], room: 2.2, text: D.byId('blimp').next } : held() === SMALL ? { to: AIR, glow: [AIR], text: D.byId('blimp').hold } : null),
    },
  };
  HANDS.tea = { spot: () => null };

  // ---------- полёт в цель: взмахнул — попал, дуга одна и та же ----------
  const air = [], hops = new Map(), look = (r) => W.eye().map((v, i) => v + W.dir()[i] * r); let tickAt = 0;
  const fly = (p, to, { T: sec = 0.55, h = 0.7, q = [0, 0, 0, 1], spin = 2, then = null, path = null } = {}) => { if (p === P.held) W.drop({ soft: true }); p.ghostUntil = g.now + sec + 0.2; air.push({ p, a: [...p.pos], to, sec, h, q, spin, then, path, at: g.now }); };
  const flying = () => { for (let i = air.length - 1; i >= 0; i--) { const o = air[i], t = (g.now - o.at) / o.sec; if (!W.props.includes(o.p)) { air.splice(i, 1); o.then?.(o.p); continue; } const k = Math.min(1, t), a = (1 - k) * o.spin * Math.PI, s = Math.sin(a / 2), y = [0, s, 0, Math.cos(a / 2)], b = o.q, m = [y[3] * b[0] + y[1] * b[2], y[3] * b[1] + y[1] * b[3], y[3] * b[2] - y[1] * b[0], y[3] * b[3] - y[1] * b[1]]; W.move(o.p, o.path ? o.path(k) : [0, 1, 2].map((j) => o.a[j] + (o.to[j] - o.a[j]) * k + (j === 1 ? Math.sin(k * Math.PI) * o.h : 0)), m); if (t >= 1) { air.splice(i, 1); o.then?.(o.p); } } for (const [id, o] of hops) { const p = prop(id), t = g.now - o.at; if (!p || p === P.held || t > o.sec) { hops.delete(id); if (p && p !== P.held) W.move(p, o.pos, o.q); continue; } W.move(p, [o.pos[0], o.pos[1] + Math.abs(Math.sin(t * o.f)) * o.h, o.pos[2]], o.q); } };
  const hop = (id, h = 0.22, sec = 0.6, f = Math.PI / 0.3) => { const p = prop(id); if (!p || p.state !== 'free') return; const o = hops.get(id); hops.set(id, { pos: o?.pos ?? [...p.pos], q: o?.q ?? [...p.q], h, sec, f, at: g.now }); };

  // хор: кого коснулся луч, тот и запел; порядок взмаха — мелодия
  const NOTES = [1, 1.25, 1.5, 1.875, 2], nextVoice = () => { const l = CHOIR.filter((id) => !has('choir', id) && prop(id)); return l.length ? at(l.sort((a, b) => steer.off(at(a)) - steer.off(at(b)))[0]) : null; };
  const voice = (id) => { const n = D.count('choir'), c = at(id) ?? [29, 0.8, 17]; sfx('sing', c, { pitch: NOTES[n % 5], vol: 1.2 }); hop(id, 0.3); fx.burst([c[0], c[1] + 0.6, c[2]], 'stars', { n: 6, color: '#b6ff6a' }); fx.buzz(12); step('choir', id); if (n === 4) g.after(0.5, () => { for (let b = 0; b < 4; b++) g.after(b * 0.62, () => { for (const k of CHOIR) hop(k, 0.24 + R() * 0.1, 0.6); for (const i of b === 3 ? [0, 2, 4] : [[0, 2], [1, 3], [0, 4]][b]) sfx('sing', c, { pitch: NOTES[i] * (b === 3 ? 1 : 0.75), vol: 0.9 }); }); }); };
  const conduct = (dt) => { const q = nextVoice(); if (!q) return; steer.glide(q, dt, 0.8); Y.ray(() => look(2.1), 0.2, 0.2); if (g.now < tickAt) return; const id = CHOIR.filter((k) => !has('choir', k) && prop(k)).find((k) => { const c = at(k), [a, b] = steer.to(c); return Math.abs(a) < 0.13 && Math.abs(b) < 0.45; }); if (id) { tickAt = g.now + 0.2; voice(id); } };

  // утка в булке
  const swap = ({ p }) => { const dog = prop(M + 'hotdog_2'); fly(p, [BUN[0], 0.75, BUN[2]], { then: () => { sfx('quack', BUN); fx.burst(BUN, 'stars', { n: 8 }); if (dog?.state === 'free') { bin(dog); fx.burst(BUN, 'poof', { n: 6 }); } used.add('duck'); step('duck', 'swap'); E.n.lookAt(BUN).play('think'); g.after(1.2, () => { if (!prop(p.id)) return; fly(p, [E.n.pos[0], 1.2, E.n.pos[2] + 0.32], { T: 0.5, h: 0.1, spin: 0, then: () => { for (let i = 0; i < 3; i++) g.after(i * 0.35, () => sfx('quack', E.n.headPos(), { pitch: 1 + i * 0.12 })); E.n.mood('surprised', 2); g.after(1.1, () => prop(p.id) && fly(p, [BUN[0] + 0.3, 0.75, BUN[2]], { T: 0.5 })); } }); }); step('duck', 'take'); } }); };

  // тарелка через кадр: снимок — ровно посередине
  const pass = ({ p, pos }) => { const a = [...p.pos], y = cam.yaw * Math.PI / 180, mid = cam.ahead(2, 1.52), s = Math.sign((a[0] - cam.at[0]) * Math.cos(y) - (a[2] - cam.at[2]) * Math.sin(y)) || 1, end = [mid[0] - s * Math.cos(y) * 2.3, 1.1, mid[2] + s * Math.sin(y) * 2.3]; let shot = false; T.until = Math.max(T.until ?? 0, g.now + 3); used.add('ufo'); void pos; sfx('whee', a, { pitch: 1.3, vol: 0.7 });
    fly(p, end, { T: 1.25, spin: 8, path: (k) => { const u = 1 - k, b = mid.map((v, i) => v * 2 - (a[i] + end[i]) / 2); if (k > 0.5 && !shot) { shot = true; snapUfo(W.center(p)); } return [0, 1, 2].map((i) => u * u * a[i] + 2 * u * k * b[i] + k * k * end[i]); }, then: () => { p.ghostUntil = 0; } }); };
  const snapUfo = async (c) => { const url = await cam.shoot({ hero: false, at: c, fov: 24 }); cam.post(url, ['REAL UFO (real)', 'НАСТОЯЩЕЕ НЛО (правда)'], 9); S.fans = cam.fans; step('ufo', 'take'); step('ufo', 'pass'); };

  // слаш в колонке
  const SPEC_CUP = { ...(prop(M + 'slushcup_1')?.spec ?? {}), breakable: false }, CUP = 'slush-mine'; const slurp = () => { if (g.now > tickAt) { tickAt = g.now + 0.3; sfx('pour', SLUSH, { pitch: 1.2 }); } jets.spray('slush', [SLUSH[0], 1.3, SLUSH[2] + 0.12], [0, -0.6, 0.1], { n: 1, spread: 0.1, life: 0.5, size: 0.6 }); };
  const TOP = [28.5, 2.15, 23], refuel = ({ p }) => fly(p, [28.5, 1.95, 23], { h: 0.9, then: () => { bin(p); sfx('pour', PUMP, { vol: 1.4 }); fx.burst(TOP, 'splash', { n: 14, color: '#ff4f8f' }); step('pump', 'pour'); g.after(0.5, () => { X.gush = g.now; sfx('boom', TOP, { vol: 0.7 }); fx.shake(0.6); N.stop(T); T.busy = 'wet'; T.rec = false; T.look = null; if (flat(T.n.pos, TOP) > 12) T.n.teleport([31, 0, 18.4], 180); N.goTo(T, [30.9, 0, 20.3], { run: true, speed: 3.2, sec: 5, done: () => { T.look = () => TOP; N.say('tyler', L(['Is it… PINK?!', 'Он… РОЗОВЫЙ?!']), 1.8); } }); }); } });
  const jet = (q, n = 5) => { const d = flat(q, TOP), t = Math.max(0.35, d / 8); jets.spray('slush', TOP, [(q[0] - TOP[0]) / t, (q[1] - TOP[1]) / t + 4.9 * t, (q[2] - TOP[2]) / t], { n, spread: 0.35, life: t + 0.35, size: 1.25 }); }, wet = {};
  const gush = (dt) => { const l = ['tyler', 'earl'].filter((w) => !has('pump', w)).map((w) => ({ w, q: N.all[w].n.headPos() })); if (!l.length) return; steer.glide(l[0].q, dt); const hit = l.find((o) => steer.off(o.q) < 0.2), q = hit ? hit.q : look(5); Y.ray(() => TOP, 0.3, 0.2); jet([q[0], Math.max(0.1, q[1] - 0.15), q[2]], 6); if (g.now > tickAt) { tickAt = g.now + 0.24; sfx('splat', q, { vol: 0.5, pitch: 1.2 }); } if (hit) { wet[hit.w] = (wet[hit.w] ?? 0) + dt; fx.burst(hit.q, 'splash', { n: 2, color: '#ff4f8f' }); if (wet[hit.w] > 0.75) soak(hit.w); } };
  const soak = (w) => { const n = N.all[w].n; fx.burst(n.headPos(), 'splash', { n: 22, color: '#ff4f8f' }); sfx('splat', n.headPos(), { vol: 1.3 }); n.mood('surprised', 2.5).play(w === 'tyler' ? 'panic' : 'shrug'); N.say(w, L(w === 'tyler' ? ['MY LENS! MY HAIR!', 'ЛИНЗА! ПРИЧЁСКА!'] : ['Mmm. Cherry.', 'Ммм. Вишня.']), 2); if (w === 'tyler') T.blind = g.now + 14; step('pump', w); if (has('pump', 'tyler') && has('pump', 'earl')) { X.gush = 0; X.hold = null; if (T.busy === 'wet') N.home(); } };

  // Гэри за рулём
  const drive = ({ p }) => fly(p, [HOOD[0], 1.18, HOOD[2]], { q: [0, 1, 0, 0], then: () => { used.add('gary'); sfx('thud', HOOD); step('gary', 'take'); step('gary', 'seat'); for (let i = 0; i < 4; i++) g.after(0.4 + i * (i === 3 ? 0.5 : 0.36), () => { sfx('horn', HOOD, { vol: 1.2, pitch: i === 3 ? 0.94 : 1 }); hop(p.id, 0.12, 0.3); fx.burst([HOOD[0], 1, 19.6], 'ring', { n: 1, color: '#fff3a0' }); fx.shake(0.15); }); } });

  // ведро на голову
  const dump = ({ p }) => { const h = E.n.headPos(); fly(p, [h[0], h[1] + 0.35, h[2]], { T: 0.5, h: 0.5, q: [0, 0, 0, 1], spin: 0, then: () => { used.add('ice'); sfx('cubes', h, { vol: 1.4 }); fx.shake(0.3); for (let i = 0; i < 6; i++) g.after(i * 0.06, () => jets.spray('ice', [h[0], h[1] + 0.3, h[2]], [0, -0.6, 0.2], { n: 9, spread: 1 })); fly(p, [h[0], h[1] - 0.18, h[2]], { T: 0.35, h: 0.1, q: [1, 0, 0, 0], spin: 0, then: () => { sfx('clink', h); E.n.mood('surprised', 2).play('panic'); step('ice', 'take'); step('ice', 'dump'); g.after(1.5, () => prop(p.id) && fly(p, [25.5, 0.02, 20.2], { h: 0.6, then: () => { p.ghostUntil = 0; } })); } }); } }); };

  // звонок Тайлеру
  const pickUp = () => { N.stop(T); T.busy = 'call'; T.rec = false; T.look = null; sfx('ring2', T.n.headPos(), { vol: 1.3 }); g.after(0.9, () => { if (T.busy !== 'call') return; T.n.mood('surprised', 2); N.say('tyler', L(['A CALL?! People CALL?!', 'ЗВОНОК?! Мне ЗВОНЯТ?!']), 2); }); }, hangUp = () => { if (T.busy === 'call') N.home(); }, WOB = [['meep', 'мип'], ['ZORP', 'ЗОРП'], ['blip', 'блип'], ['GLORB', 'ГЛОРБ'], ['wub', 'вуб'], ['EEEE', 'ИИИИ']], ASK = [['Hello? HELLO?', 'Алло? АЛЛО?'], ['Is this… about my CHANNEL?', 'Вы… по поводу КАНАЛА?'], ['…Nobody else talks like that.', '…Так говорит только один человек.']]; let asked = -1, sway = 0;
  const talk = (k, dt) => { X.hold.t += Math.min(0.05, steer.path * 0.35); if (T.busy !== 'call') { asked = -1; pickUp(); } if (steer.idle > 0.55) { sway += dt; P.pitch += Math.cos(sway * 5) * dt * 0.9; } const hi = Math.max(-0.5, Math.min(0.5, P.pitch)); if (g.now > tickAt) { tickAt = g.now + 0.17; sfx('alien', PHONE, { pitch: 1.5 + hi * 2, vol: 0.9 }); if (R() < 0.45) X.word?.(L(WOB[R() * 6 | 0]), hi); } const n = Math.floor(k * 3); if (n > asked && n < 3) { asked = n; N.say('tyler', L(ASK[n]), 1.7); } };

  // чужой телефон
  const behind = () => { if (cam.lost || T.down || /come|react|film|call|wet|dance/.test(T.busy ?? '') || T.goal) return false; const a = Math.atan2(P.pos[0] - T.n.pos[0], P.pos[2] - T.n.pos[2]) * 180 / Math.PI, d = Math.abs(((a - cam.yaw + 540) % 360) - 180); return d > 75 && cam.k === 0; };
  const selfie = async () => { X.posing = true; const d = W.dir(), l = Math.hypot(d[0], d[2]) || 1, f = [P.pos[0] + d[0] / l * 0.95, 1.12, P.pos[2] + d[2] / l * 0.95], url = await cam.shoot({ hero: true, pose: 'wave', from: f, at: [P.pos[0], 0.86, P.pos[2]], fov: 52 }); cam.post(url, ['new haircut who dis', 'новая стрижка, кто это'], 40); S.fans = cam.fans; X.posing = false; step('selfie', 'snap'); };
  cam.mine = () => { if (X.desk) return g.now - X.desk < 1.1 ? { at: [DESK[0], 1.0, DESK[2]], yaw: 0, flat: true } : null; if (!X.phone) return null; const e = W.eye(), d = W.dir(), r = [Math.cos(P.yaw), 0, -Math.sin(P.yaw)]; return { at: [0, 1, 2].map((i) => e[i] + d[i] * 0.62 + r[i] * 0.17 + (i === 1 ? -0.16 + Math.sin(g.now * 2) * 0.008 : 0)), yaw: P.yaw * 180 / Math.PI }; };

  // маленький растёт
  const SMALL = CHOIR[2], size = (p, k) => { const m = view.meshOf(p); m.scale.setScalar(k); }; let puffAt = 0; const blow = (k) => { const p = X.plug; if (!p || !W.props.includes(p)) { X.plug = null; return; } const s = 1 + k * 1.7; size(p, s * (1 + Math.sin(g.now * 22) * 0.015 * k)); W.move(p, [38.15, 0.02 + k * 0.12, 22.5], [0, 1, 0, 0]); if (g.now > puffAt) { puffAt = g.now + 0.3; sfx('puff', p.pos, { pitch: 0.8 + k }); } fx.shake(k * 0.06); };
  const launch = () => { const p = X.plug, a = [...p.pos]; X.plug = null; step('blimp', 'blow'); used.add('blimp'); sfx('raspberry', a, { vol: 1.5 }); fx.shake(0.5); X.face([35, 3, 21]); N.point?.([35, 3, 21], 4); fly(p, a, { T: 5.5, spin: 14, path: (k) => { const w = k * 11, r = 1 + k * 7; size(p, 2.7 - k * 1.5); if (R() < 0.3) fx.burst([...p.pos], 'poof', { n: 1 }); return [a[0] - 3 + Math.cos(w) * r * 0.6 * Math.min(1, k * 4) + 3 * (1 - Math.min(1, k * 4)), 0.1 + k * 9 + Math.sin(w * 2.3) * 0.7 * Math.min(1, k * 5), a[2] - 1 + Math.sin(w) * r * 0.5 * Math.min(1, k * 4)]; }, then: () => { fx.burst([...p.pos], 'stars', { n: 16 }); size(p, 1); bin(p); } }); };

  // ---------- кадр: позы ----------
  const CAP = [[['new mascot??', 'новый талисман??'], 1], [['twins at my store lol', 'близнецы у меня в магазине'], 2]];
  const pose = async (again) => { X.posing = true; T.until = Math.max(T.until ?? 0, g.now + 3); g.hands.gesture('wave', { sec: 0.8 }); sfx('whee', T.n.headPos(), { vol: 0.5, pitch: 1.5 }); const url = await cam.shoot({ hero: true, pose: 'cheer' }), c = CAP[again ? 1 : 0]; cam.post(url, c[0], c[1]); S.fans = cam.fans; X.posing = false; if (again && P.held) W.drop({ soft: true }); step('bomb', again ? 'two' : 'one'); if (!again) g.after(0.7, () => N.say('tyler', L(['DUDE. You’re in my SHOT.', 'ЧЕЛ. Ты в КАДРЕ.']), 2)); };

  // ---------- в ряд со своими ----------
  const lineUp = () => { const h = g.hides.get('m-aliens'); g.hides.enter(h); X.count = null; g.after(0.7, () => { if (!P.hide) return; N.stop(T); T.busy = 'count'; T.look = null; T.rec = false; const go = () => { if (P.hide?.id !== 'm-aliens') { stopCount(); return; } T.look = () => [28.9, 1, 17.2]; T.rec = true; N.say('tyler', L(['Inventory time. Aliens…', 'Переучёт. Пришельцы…']), 1.5); X.count = { n: 0, slip: 0 }; }; if (flat(T.n.pos, [30.9, 0, 15.9]) > 7) T.n.teleport([31.6, 0, 13.2], 200); N.goTo(T, [30.75, 0, 15.75], { speed: 2.2, sec: 5, done: go }); }); };
  const WORDS = [['One…', 'Один…'], ['Two…', 'Два…'], ['Three…', 'Три…'], ['Four…', 'Четыре…'], ['Five…', 'Пять…'], ['…SIX?', '…ШЕСТЬ?']];
  const count = (k) => { const n = Math.floor(k * 6); if (X.count && n >= X.count.n && n < 6) { X.count.n = n + 1; N.say('tyler', L(WORDS[n]), 0.9); sfx('tick2', T.n.headPos(), { pitch: 1 + n * 0.08 }); if (n === 5) T.n.mood('suspicious', 2); } }, twitch = () => { const c = X.count; if (!c || g.now < (c.at ?? 0)) return; c.at = g.now + 1.6; N.say('tyler', L(['Did that one MOVE?', 'Этот ШЕВЕЛЬНУЛСЯ?']), 1.3); T.n.mood('surprised', 1.4); fx.shake(0.1); };
  const stopCount = () => { X.count = null; if (T.busy === 'count') N.home(); }, counted = () => { X.count = null; step('still', 'count'); T.busy = null; };
  g.on('hide.out', () => { if (X.count || T.busy === 'count') stopCount(); });

  // ---------- куда ведёт метка ----------
  X.main = () => (S.won ? null : D.ready() && (S.pick === D.final.id || S.pick === null && !S.more) ? D.final : D.open()[0] ?? (D.ready() ? D.final : null)); D.main = () => X.main()?.id;
  X.guide = () => { const d = X.main(); if (!d) return { id: null }; const H = HANDS[d.id], own = H.guide?.(), s = H.spot(), first = D.count(d.id) === 0; return { id: d.id, to: own?.to !== undefined ? own.to : s ? s.at : null, glow: own?.glow ?? (s && s.id !== 'pose' ? [s.at] : []), ring: own?.ring ?? null, room: own?.room ?? (s ? Math.min(1.5, (s.r ?? NEAR) - 0.5) : null), text: own?.text ?? (first ? d.hint : d.next ?? d.hint) }; };
  doing({ g, D, X, HANDS, beam: Y, last: () => D.final, instead: [] });
  N.keen = () => /^(bomb|ufo|selfie)$/.test(X.main()?.id ?? '');
  g.on('yank', (e) => { const m = D.air(e.n); if (m) g.emit('air', { n: m[0], pct: m[1] }); if (e.big && e.set) { bigAt = -9; D.step('smash', e.set.id); } X.crash = [...e.pos]; }); g.on('yank.crash', (e) => { X.crash = [e.pos[0], Math.max(0.5, e.pos[1]), e.pos[2]]; });
  X.step = (dt) => { steer.step(dt); steer.on = !!X.hold; X.hands(dt); flying(); finds(); jets.step(dt); if (g.now > saveAt || g.now < saveAt - 3) { saveAt = g.now + 1.5; X.rescue(); } };

  // ---------- люди находят: громкое — бегом и с камерой, тихое — сами ----------
  let next = 0, watch = null; X.watch = () => watch; X.placeOf = (id) => (id === 'smash' ? X.crash : id === 'bomb' ? P.pos : D.byId(id)?.at) ?? [31, 1, 15];
  const show = (id, who) => { const d = D.byId(id); if (!d) return; watch = { id, who, till: g.now + 4.6, k: 0, seen: S.seen.has(id) }; N.react(who, X.placeOf(id), d, { mood: d.dance ? 'happy' : who === 'earl' || id === 'smash' ? 'angry' : 'surprised', play: id === 'smash' ? 'facepalm' : 'gasp', sec: 4.4, then: () => { if (d.dance) N.dance(5); } }); }; X.show = show;
  const finds = () => {
    if (watch) { if (!watch.seen && N.seen(watch.who)) { watch.k += 1 / 60; if (watch.k > 0.3) { watch.seen = true; D.found(watch.id, true); } } if (g.now > watch.till) { D.found(watch.id, false); watch = null; } return; }
    if (X.off || N.still) return; const id = S.wait[0]; if (!id || alarm.mode !== 'calm' || alarm.film > 0 || g.now < next || Y.busy() || X.count || cam.lost && id !== 'selfie') { if (!id) next = g.now + 0.9; return; } const d = D.byId(id), who = d.who; if (N.all[who].busy && !/point|scroll/.test(N.all[who].busy) || N.all[who].down) return; next = g.now + 2;
    if (d.loud && alarm.noise({ who, at: X.placeOf(id), deed: id })) return; if (flat(N.all[who].n.pos, X.placeOf(id)) < 4 || flat(N.all[who].n.pos, P.pos) < 5) { show(id, who); return; } N.come(who, X.placeOf(id), { there: () => show(id, who) });
  };
  X.carry = () => { const m = X.main()?.id; return !!held() && mine(SPARE[m] ?? NEED[m] ?? []); }; X.pending = () => S.wait[0] ?? null; X.bonus = (id) => SEEN(D.byId(id)); X.pouring = () => false;
  g.onFrame((dt, t) => cam.frame(dt, t, g.hud.opened || X.off));
  cam.fans = S.fans ?? 12; void EARL; return X;
}
