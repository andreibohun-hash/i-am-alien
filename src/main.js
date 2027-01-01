/* I Am Alien — сборка на ките: тема, общий экран и правила, главная кнопка, читы. Сами главы — ch1.js (дайнер), ch2.js (заправка) и ch3.js (ферма): модули общие, отвечает за них та, что сейчас идёт (scope.js). Карта файлов — README.md. */
import { createGame } from '../kit/index.js';
import { createAlarm } from './alarm.js';
import { createBeam } from './beam.js';
import { createDrag } from './drag.js';
import { createOwn } from './own.js';
import { createMess } from './mess.js';
import { follow, scoped } from './scope.js';
import { AREA } from './path.js';
import * as CH1 from './ch1.js';
import * as CH2 from './ch2.js';
import * as CH3 from './ch3.js';
import { createDanger } from './danger.js';
import { createTrunk } from './trunk.js';
import { createScreen, ICON } from './hud.js';
import { createSay } from './say.js';
import { createWay } from './way.js';
import { createGo } from './go.js';
import { createLead } from './lead.js';
import { createTutorial } from './tutor.js';
import { createSound } from './sound.js';
import { createOut } from './out.js';
import { createChoice } from './choice.js';
import { createStall } from './stall.js';

/** Главы по порядку. Новая — одна строка import и имя здесь. Что обязана отдать глава — в README, «Глава». */
const CHAPTERS = [CH1, CH2, CH3], numOf = (id) => Math.max(0, CHAPTERS.findIndex((M) => M.owns?.(id))) + 1, mod = (n) => CHAPTERS[n - 1];

const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./alien.css', import.meta.url).href });
const ZIB = { skin: '#7fd36a', hair: 'bald', top: '#5a3fa6', pants: '#3b2a78', shoes: '#ffcf45', nose: 'small', jaw: 0.72, chin: 0.7, head: 1.35, fat: 0.85, eyes: '#1a0d33', browColor: '#4f9a3f', wear: { ant: [{ g: 'c', c: '#7fd36a', p: [0.08, 0.27, 0], s: [0.012, 0.16, 0.012], r: [0, 0, -18], m: 1 }, { g: 's', c: '#d6ff8f', p: [0.105, 0.36, 0], s: 0.035, m: 1, glow: 0.6 }] } };
const g = await createGame({
  id: 'i-am-alien-2', hook: 'I_AM_ALIEN', title: { en: 'I Am Alien', ru: 'Я — пришелец' }, seed: 7, settle: 1.2, save: { ...Object.fromEntries(CHAPTERS.map((M) => [M.KEY, null])), ch: 1 },
  theme: { palette: {}, sky: ['#3d3a78', '#f0a070'], hud: { ink: '#2c1a3d', accent: '#8d5fe0', good: '#2c8a57', paper: '#fff6e2', soft: '#7a6a8f', bad: '#b3341f', round: 12 }, light: { hemi: { sky: '#8f86c8', ground: '#6a4a36', power: 0.5 }, sun: { color: '#ffb070', power: 0.5, dir: [-0.62, 0.36, -0.69] } } },
  player: { at: CH1.room.START.at, yaw: CH1.room.START.yaw, eye: 1.1, radius: 0.22, speed: 3.1, jump: 0.3, reach: 2.6, strength: 3.4, climb: 0.2, arms: 'alien', hold: 'float', quickTurn: true },
  buttons: ['grab'],
  text: { ru: { Grab: 'Взять', Throw: 'Бросить', Put: 'Поставить', Use: 'Нажать', Yank: 'Рывок', Go: 'Идти', Hide: 'Прятаться', 'Get out': 'Вылезти' } },
});
document.head.append(css); g.view.keep(/^(static_hall|far_hall|static_ext)/);      // стойку и крышу финал вырезает на ходу (finale.js)
const { player: P, W } = g, ru = g.lang === 'ru', L = (x) => (Array.isArray(x) ? x[ru ? 1 : 0] : x ?? ''), root = g.hud.root, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
// ---------- какая глава: по ссылке, по сохранению; до неё грузится только её место ----------
const HASH = /(?:^|[#&])go=([\w-]+)/.exec(location.hash)?.[1] ?? null, BOOT = HASH ? numOf(HASH) : mod(g.save.data.ch) ? g.save.data.ch : 1, CH = {}; let C = null, want = BOOT; const live = (n) => () => C ? C.n === n : want === n;
g.npc.load('assets/people/zib', { late: true }).catch(() => {});      // герой целиком виден только на снимке из багажника: модель едет после старта
const me = g.npc.add({ id: 'me', tag: 'me', model: 'zib', at: [70, 0, 64], height: 1.12, radius: 0.2, auto: false, sight: 0.1, grab: false, look: ZIB }); me.show(false);

const alarm = createAlarm({ emit: g.emit }), cur = () => C, S0 = follow(() => C.D.state), D = new Proxy({}, { get: (_, k) => (k === 'state' ? S0 : C.D[k]) }), X = follow(() => C?.X), N = follow(() => C.N), F = follow(() => C.F ?? { on: false }), room = () => C.room;
const Y = createBeam({ g, loose: (p) => X.loose(p) ?? true, sets: () => C.room.SETS }); const DR = Y.drag = createDrag({ g, beam: Y, L });
/** Собрать главу: её место уже на экране или спрятано. */
const build = async (n) => { const M = mod(n), c = await M.create({ g: scoped(g, live(n)), raw: g, beam: Y, alarm, L, save: g.save.data[M.KEY] ?? {}, me }); CH[n] = c; return c; };
C = await build(BOOT); Object.assign(AREA, C.room.AREA); Y.top = C.room.TOP ?? 3.05;
const screen = createScreen({ g, D, diner: X, alarm, people: N, beam: Y, L, names: NAMES() }); function NAMES() { return Object.assign({}, ...CHAPTERS.map((M) => M.NAME)); }
const way = createWay({ g }), trunk = createTrunk({ g, D, L, me, dump: () => C.room.DUMP, back: () => C.room.BACK ?? C.room.START, danger: { reset: () => Z.reset() } }), Z = createDanger({ g, D, alarm, people: N, diner: X, beam: Y, L, room, rooms: CHAPTERS.map((M) => M.room), trunk }); way.refuge = Z.refuge;
const go = createGo({ g, way, busy: () => trunk.on || !!X.hold || F.on || Y.busy() || crossing }), say = createSay({ g, alarm }), sound = createSound({ g, alarm, diner: X }); let crossing = false;
const shared = { screen, way, trunk, danger: Z, go, say, sound, me, near: (q) => near(q), cross: (n, o) => cross(n, o) }; C.finish(shared);
const T = createTutorial({ g, D, diner: X, alarm, people: N, danger: Z, beam: Y, way, screen, L });

const own = go.own = Y.own = createOwn({ g, D, chapter: () => C.n, go, lesson: () => !!g.tutor?.active, busy: () => !P.enabled || !!P.hide || g.hud.opened || trunk.on || F.on || crossing || !!X.hold || !!DR.on || Y.busy() || alarm.busy() || alarm.film > 0 || !way.goal, free: () => P.enabled && !P.hide && !X.hold && !DR.on && !F.on && !trunk.on });
const mess = Y.mess = createMess({ g, D, people: N, alarm, beam: Y, screen, busy: () => !!g.tutor?.active || F.on || trunk.on || crossing || D.state.won, L, sets: () => C.room.SETS });
g.on('own', () => { if (g.save.data.ownTold) return; g.save.patch({ ownTold: 1 }); g.after(1.6, () => screen.boss(L(['Walk by yourself now, Zib. And WRECK things. Mayhem pays.', 'Дальше ходи сам, Зиб. И КРУШИ. За погром платят.']), 4.2)); });

// ---------- главная кнопка одна: вещь за пальцем → взмах; тревога → спрятаться; дело под рукой; рывок; вещь; иначе — идти к делу ----------
const OUT = createOut({ g, alarm, screen, L }); createChoice({ g, D, diner: X, alarm, beam: Y, screen, trunk, danger: Z, people: N, finale: F, L });
const main0 = W.main, will0 = W.mainWill, hiding = () => !P.hide && g.hides.lit !== null && alarm.busy() | alarm.film > 0, smashing = () => X.main()?.id === 'smash';
let fled = false, scare = -9; g.on('go.end', () => { fled = false; }); const fleeing = () => fled && go.on;      // нажал «Прятаться» — бежит и сидит, пока сам не вылезет; кнопка под пальцем на «Идти» не подменяется
const what = () => { if (!P.enabled) return null; if (P.hide) return OUT.stay() ? null : OUT.guarded() ? 'hold' : X.look()?.hid ? 'deed' : 'kit'; const hot = hiding(); if (hot) scare = g.now; if (DR.on && (DR.down || !hot)) return 'drag'; if (fleeing()) return 'run'; if (hot) return g.hides.near ? 'kit' : 'run'; if (g.now - scare < 0.7 && g.now >= scare) return 'wait'; const s = X.look(), y = P.held ? null : Y.look(); if (s && !(smashing() && y?.big && s.deed !== 'smash')) return 'deed'; const far = way.goal && flat(way.goal, P.pos) > 1; if (P.held) return !X.carry() ? 'put' : own.on || !way.goal ? 'carry' : far ? 'go' : 'put'; if (y && (own.on || !(far && played()))) return 'yank'; const w0 = will0(), a = P.aim; return w0 && !(far && !own.on && played() && w0 !== 'unhide') && w0 !== 'hide' && !X.only && a?.kind !== 'npc' && !(a?.kind === 'prop' && !a.use && a.mass > 3.2) && !(a?.use?.toggle && a.on) ? 'kit' : way.goal && !own.on ? 'go' : null; };
let play = 0, playAt = 0; const toy = () => { if (!smashing()) { play = g.now - playAt > 12 ? 1 : play + 1; playAt = g.now; } }; g.on('yank', toy); g.on('grab', () => { if (!X.carry()) toy(); }); for (const k of ['deed.step', 'deed.done']) g.on(k, () => { play = 0; }); const played = () => play >= 2 && g.now - playAt < 12 && !smashing();      // два баловства мимо дела — кнопка снова ведёт к делу
let now = null, at = -1; const look = () => { if (at !== g.now) { at = g.now; now = what(); } return now; };
W.mainWill = () => { const w = look(); return w === 'kit' ? will0() : w === 'put' ? 'drop' : w && w !== 'wait' && w !== 'carry' ? 'use' : null; };
W.main = () => { at = -1; const w = look(); if (!w) return null; if (w === 'hold') return OUT.press(); if (w === 'drag') return DR.press() && 'use'; if (w === 'wait' || w === 'carry') return 'use'; if (w === 'run' && fleeing()) return 'use'; DR.stop(); if (w === 'kit') return main0(); if (w === 'deed') return X.act(X.look()) && 'use'; if (w === 'yank') { Y.yank(); return 'use'; } if (w === 'put') { W.throwHeld(); return 'throw'; } if (w === 'run') { go.hide(Z.refuge()); return 'use'; } go.way(); return 'use'; };
go.hide = (h) => !!h && (fled = go.to([...(h.exit ?? h.at)], { near: 0.75, run: true, keep: true, done: () => { if (!P.hide) g.hides.enter(h); } }));
go.ready = (q) => { const s = X.look(); return !!s && flat(s.at, q) < 0.8 || look() === 'yank' && flat(Y.now.at, q) < 1.3; }; go.look = () => { const s = X.look(); if (!s || s.deed !== X.main()?.id) return false; X.face(s.at); return true; }; go.room = () => X.guide().room ?? null;
g.on('button', (e) => { if (e.id === 'grab' && !e.down) { X.release(); OUT.release(); DR.release(); } });
const face = g.input.face; g.input.face = (id, o) => { if (id !== 'grab') return face(id, o); const w = look(), s = X.now; o = { ...o, hidden: false }; if (P.hide && w !== 'deed') return face(id, w === 'hold' ? { ...o, icon: 'unhide', label: L(['HOLD: come out', 'ДЕРЖИ: выйти']), dim: false } : { ...o, hidden: !w }); if (w === 'drag') return face(id, { ...o, icon: DR.on.shake ? 'use' : 'throw', label: L(DR.label()), dim: false }); if (w === 'wait') return face(id, { ...o, icon: 'hide', label: 'Hide', dim: true }); if (w === 'carry') return face(id, { ...o, icon: 'grab', label: L(['Bring it', 'Неси']), dim: true }); if (!w) return face(id, { ...o, hidden: true }); if (w === 'deed') return face(id, { ...o, icon: s.icon, label: L(s.label), dim: false }); if (w === 'yank') return face(id, { ...o, icon: ICON.beam, label: 'Yank', dim: false }); if (w === 'run') return face(id, { ...o, icon: 'hide', label: 'Hide', dim: false }); if (w === 'go') return face(id, { ...o, icon: ICON.walk, label: 'Go', dim: false }); if (w === 'put') return face(id, { ...o, icon: 'throw', label: 'Throw', dim: false }); return face(id, o); };

const grab0 = W.grab; W.grab = (p) => (DR.on || p && X.instead(p) ? true : grab0(p));      // вещь дела, взятая просто рукой, — это само дело

// ---------- метка ----------
const guide = () => { const t = T.want(); if (t === 'none') return { id: null }; if (t && t !== X.main()?.id) { const H = X.HANDS[t], s = H.spot(), o = H.guide?.(); return { id: t, to: o?.to ?? s?.at ?? null, glow: o?.glow ?? (s ? [s.at] : []), ring: null }; } return X.guide(); };
const GLASS = /^(entrance|booth|shop_|cool_|lot)/;      // контур стеклянной двери виден сквозь неё белым листом
const t2 = () => { const t = T.want(); return t === 'none' ? 'none' : t; }; let G = { id: null };
g.onStep((dt, now2) => { P.slow = trunk.on ? 0 : 1; go.step(dt, now2); OUT.step(dt); X.step(dt); DR.step(dt); Y.step(dt); own.step(dt); mess.step(); F.step(dt); Z.tick(dt); });
const ui = (dt, t) => { g.view.hideTarget = GLASS.test(P.aim?.id ?? ''); G = guide(); X.only = t2(); const hide = !!P.hide || g.hud.opened || trunk.on || F.on || !!X.hold || !!DR.on, main = X.main(); way.set(hide || T.want() === 'smash' && Y.now ? null : G.to, { glow: hide ? [] : G.glow ?? [], ring: hide ? null : G.ring ?? null }); way.close = X.now?.deed === main?.id && !!X.now; way.frame(dt, t, hide); Y.frame(dt, t); screen.frame(main ? G : { text: null }); sound.frame(t); }; g.onFrame(ui);

// ---------- хранение, возврат к делам ----------
const keep = () => g.save.patch({ [C.key]: D.save(), ch: C.n }); for (const k of ['deed.step', 'deed.done', 'deed.seen', 'samples', 'won']) g.on(k, () => queueMicrotask(keep));
trunk.back = () => say.tell(L(['They kept some samples', 'Часть образцов забрали']), L(C.back), { sec: 4.5, rank: 'deed' });
g.on('heavy', () => screen.boss(L(['Too heavy, Zib. Bigger beam later.', 'Тяжело, Зиб. Луч побольше — потом.']), 2.6));

// ---------- из главы в главу: темнеет, место меняется, общие модули слушают новую ----------
/** Следующая глава едет за спиной, пока играют эту. */
const jobs = {}, fetchCh = (n) => (jobs[n] ??= (async () => { const M = mod(n); if (M.load) await g.later.add('place/' + M.KEY, () => M.load(g, { on: false }), { rank: 4 }); CH[n] ??= await build(n); })().catch((e) => { jobs[n] = null; throw e; })), ahead = () => { if (mod(C.n + 1)) fetchCh(C.n + 1).catch(() => {}); };
/** Перейти в главу n. Назад, в дайнер, — страницей заново: его крыша уже улетела. */
const cross = async (n, { quick = false, then = null } = {}) => {
  if (crossing) return; if (C.n === n) return then?.(); if (!mod(n)) return; if (n < C.n) { g.save.patch({ ch: n }); location.reload(); return; } crossing = true; P.enabled = false; go.stop(); if (P.held) W.drop({ soft: true }); const e = Object.assign(document.createElement('div'), { className: 'trunk cross', innerHTML: '<i></i><p class="on"></p>' }); root.append(e); requestAnimationFrame(() => e.classList.add('on')); if (!quick) e.querySelector('p').textContent = L(mod(n).MEANWHILE ?? ['Meanwhile, across the road…', 'А тем временем через дорогу…']);
  try {
    const t0 = performance.now(); g.emit('place.wait', {}); await Promise.race([fetchCh(n), new Promise((_, no) => setTimeout(() => no(new Error('не догрузилась за 25 с')), 25000))]); await new Promise((r) => setTimeout(r, Math.max(0, (quick ? 300 : 1500) - (performance.now() - t0)))); while (g.travelling) await new Promise((r) => setTimeout(r, 60)); Z.reset(); const c = CH[n];
    await g.travel({ place: c.place, to: c.room.START.at, yaw: c.room.START.yaw, out: 0.02, hold: 0.2, into: 0.5, mid: () => { root.classList.remove('show'); C = c; want = n; Object.assign(AREA, c.room.AREA); Y.top = c.room.TOP ?? 3.05; way.road.forget(); Z.doors(); alarm.reset(); c.finish(shared); c.enter?.({ quick }); keep(); P.pitch = c.room.START.pitch ?? 0; e.classList.remove('on'); setTimeout(() => e.remove(), 500); } }); P.enabled = true; 
  } catch (err) { console.warn('глава ' + n + ' не открылась: ' + err.message); e.remove(); root.classList.remove('show'); P.enabled = true; crossing = false; screen.boss(L(['Road’s closed, Zib. Next place — soon.', 'Дорога закрыта, Зиб. Следующее место — скоро.']), 3.4); return; }      // места ещё нет или связь пропала — остаёмся, где были
  crossing = false; then?.(); ahead();
};

// ---------- читы и ссылки ----------
/** Встать рядом с точкой лицом к ней, на свободном полу. */
const near = (q) => { const s = [1.3, 1.7, 2.1].flatMap((d) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return [q[0] + Math.sin(a) * d, 0, q[2] + Math.cos(a) * d]; })).filter((c) => way.road.free(Math.round(c[0] / 0.2), Math.round(c[2] / 0.2)) === 2 && W.ray([c[0], 1.1, c[2]], q, { onlyStatic: true, glass: true }).clear).sort((a, b) => flat(a, q) - flat(b, q))[0] ?? [q[0], 0, q[2] + 1.5]; way.road.list?.(); P.teleport(s, Math.atan2(-(q[0] - s[0]), -(q[2] - s[2])) * 57.2958); P.pitch = Math.atan2(q[1] - 1.1, flat(q, s)); };
const skip = () => { if (g.tutor?.active) g.tutor.skip(); Z.reset(); N.still = false; if (g.hides.now) g.hides.exit({ quiet: true }); };
const cheats = g.cheats({
  go: () => CHAPTERS.flatMap((M) => M.places()).map((p) => ({ ...p, done: C.D.state.done.has(p.id) })),
  onGo(id) {
    const n = numOf(id), M = mod(n); if (C.n !== n) { if (n < C.n) { g.save.patch({ ch: n }); location.hash = 'skiptutor&go=' + id; location.reload(); return; } skip(); cross(n, { quick: true, then: () => this.onGo(id) }); return; }
    skip(); if (D.state.school < 2) D.state.school = 2; const to = M.SPOTS[id]; if (to) return P.teleport(to.at, to.yaw); if (id === D.final.id) D.unlock(true); id = M.real?.(id) ?? id; D.pick(id); near(X.guide().to ?? X.guide().seek ?? M.MIDDLE);
  },
  onUnlock(on) { D.unlock(on); }, onNofail() {},
  extra: [{ id: 'samples10', label: { en: 'Samples +10%', ru: 'Образцы +10 %' }, on: () => D.set(Math.min(94, D.state.v + 10)) }, { id: 'final', label: { en: 'Open the finale', ru: 'Открыть финал' }, on: () => D.unlock(true) }, { id: 'beige', label: { en: 'Call the men in beige', ru: 'Вызвать людей в бежевом' }, on: () => { alarm.reset(); alarm.mode = 'beige'; alarm.t = 0; g.emit('beige', { sec: 3.5 }); } }, { id: 'trunk', label: { en: 'Get caught', ru: 'Попасться' }, on: () => trunk.run() }, { id: 'unseen', label: { en: 'Nobody sees me', ru: 'Меня никто не видит' }, on: () => { alarm.off = !alarm.off; } }, { id: 'wipe', label: { en: 'Start over', ru: 'Начать заново' }, on: () => F.again() }],
});
createStall({ g, wait: () => false, keep }); createLead({ g, way, go, busy: () => trunk.on || F.on || !say.free('tip') });
const title = () => { const e = Object.assign(document.createElement('div'), { className: 'title', innerHTML: `<b>${L(['YOU ARE ZIB', 'ТЫ — ЗИБ'])}</b><span>${L(['Small. Green. Here for samples.', 'Маленький. Зелёный. Прилетел за образцами.'])}</span>` }); root.append(e); setTimeout(() => e.classList.add('off'), 2300); setTimeout(() => e.remove(), 2900); };
g.on('tutor.start', () => { if (C.n === 1) { T.begin(); title(); } });
await g.start(); Object.assign(g.hook, { core: D, D, alarm, cur, cross, fetchCh, own, mess, beam: Y, diner: X, people: N, danger: Z, trunk, screen, way, go, tutor: T, finale: F, out: OUT, say, sound, near, cheats, g, me, will: look, ui: () => { at = -1; ui(0.016, g.now); } });
if (C.n === 1 && g.tutor?.active) { T.begin(); title(); } else if (C.n > 1) { g.tutor?.skip(); C.enter?.({ quick: !!HASH, boot: true }); }
g.later.add('thing/saucer', () => C.F.load()); ahead();
