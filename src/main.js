/* I Am Alien — сборка главы 1 на ките: тема, место, правила, руки дел, люди, экран, читы. Карта файлов — README.md. */
import { createGame } from '../kit/index.js';
import { START, DUMP, EARL } from './room.js';
import { createDeeds, DEEDS, FINAL } from './deeds.js';
import { createAlarm } from './alarm.js';
import { createBeam } from './beam.js';
import { createPeople, NAME } from './people.js';
import { createDiner } from './diner.js';
import { createDanger } from './danger.js';
import { createTrunk } from './trunk.js';
import { createScreen, ICON } from './hud.js';
import { createSay } from './say.js';
import { createWay } from './way.js';
import { createGo } from './go.js';
import { createLead } from './lead.js';
import { createTutorial } from './tutor.js';
import { createFinale } from './finale.js';
import { createSound } from './sound.js';
import { createOut } from './out.js';
import { createChoice } from './choice.js';
import { createStall } from './stall.js';

const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./alien.css', import.meta.url).href });
const ZIB = { skin: '#7fd36a', hair: 'bald', top: '#5a3fa6', pants: '#3b2a78', shoes: '#ffcf45', nose: 'small', jaw: 0.72, chin: 0.7, head: 1.35, fat: 0.85, eyes: '#1a0d33', browColor: '#4f9a3f', wear: { ant: [{ g: 'c', c: '#7fd36a', p: [0.08, 0.27, 0], s: [0.012, 0.16, 0.012], r: [0, 0, -18], m: 1 }, { g: 's', c: '#d6ff8f', p: [0.105, 0.36, 0], s: 0.035, m: 1, glow: 0.6 }] } };
const g = await createGame({
  id: 'i-am-alien-2', hook: 'I_AM_ALIEN', title: { en: 'I Am Alien', ru: 'Я — пришелец' }, seed: 7, settle: 1.2, save: { deeds: null },
  theme: { palette: {}, sky: ['#3d3a78', '#f0a070'], hud: { ink: '#2c1a3d', accent: '#8d5fe0', good: '#2c8a57', paper: '#fff6e2', soft: '#7a6a8f', bad: '#b3341f', round: 12 }, light: { hemi: { sky: '#8f86c8', ground: '#6a4a36', power: 0.5 }, sun: { color: '#ffb070', power: 0.5, dir: [-0.62, 0.36, -0.69] } } },
  player: { at: START.at, yaw: START.yaw, eye: 1.1, radius: 0.22, speed: 3.1, jump: 0.3, reach: 2.6, strength: 3.4, climb: 0.2, arms: 'alien', hold: 'float', quickTurn: true },
  buttons: ['grab', { id: 'flash', icon: 'flash', label: 'Flash', key: 'q' }],
  text: { ru: { Grab: 'Взять', Throw: 'Бросить', Put: 'Поставить', Use: 'Нажать', Flash: 'Вспышка', Yank: 'Рывок', Go: 'Идти', Hide: 'Прятаться', 'Get out': 'Вылезти' } },
});
document.head.append(css); g.view.keep(/^(static_hall|far_hall|static_ext)/);      // стойку и крышу финал вырезает на ходу (finale.js)
const { player: P, W } = g, ru = g.lang === 'ru', L = (x) => (Array.isArray(x) ? x[ru ? 1 : 0] : x ?? ''), root = g.hud.root, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const place = await g.world.place('assets/place/diner', { props: { jukebox_1: { grab: false }, skull_1: { mass: 1.4, grab: 'one' } } });
g.npc.load('assets/people/zib', { late: true }).catch(() => {});      // герой целиком виден только на снимке из багажника: модель едет после старта
const me = g.npc.add({ id: 'me', tag: 'me', model: 'zib', at: [70, 0, 64], height: 1.12, radius: 0.2, auto: false, sight: 0.1, grab: false, look: ZIB }); me.show(false);

const D = createDeeds({ emit: g.emit, save: g.save.data.deeds ?? {} }), alarm = createAlarm({ emit: g.emit }); let X = null;
const Y = createBeam({ g, loose: (p) => X?.loose(p) ?? true }), N = await createPeople({ g, L }); X = createDiner({ g, D, beam: Y, people: N, alarm, L });
const screen = createScreen({ g, D, diner: X, alarm, people: N, beam: Y, L, names: NAME }); X.boss = screen.boss;
const way = createWay({ g }), trunk = createTrunk({ g, D, L, me, people: N, danger: { reset: () => Z.reset() } }), Z = createDanger({ g, D, alarm, people: N, diner: X, beam: Y, L, trunk }); way.refuge = Z.refuge;
const go = createGo({ g, way, busy: () => trunk.on || !!X.hold || F.on || Y.busy() }), say = createSay({ g, alarm }), sound = createSound({ g, alarm, diner: X });
const F = createFinale({ g, D, diner: X, people: N, beam: Y, screen, sound, alarm, danger: Z, L });
const T = createTutorial({ g, D, diner: X, alarm, people: N, danger: Z, beam: Y, way, screen, L });

// ---------- главная кнопка одна: тревога → спрятаться; дело под рукой; рывок; вещь; иначе — идти к делу ----------
const OUT = createOut({ g, alarm, screen, L }); createChoice({ g, D, diner: X, alarm, beam: Y, screen, trunk, finale: F, L });
const main0 = W.main, will0 = W.mainWill, hiding = () => !P.hide && g.hides.lit !== null && alarm.busy() | alarm.film > 0, smashing = () => X.main()?.id === 'smash';
const what = () => { if (!P.enabled) return null; if (P.hide) return OUT.stay() ? null : OUT.guarded() ? 'hold' : 'kit'; if (hiding()) return g.hides.near ? 'kit' : 'run'; const s = X.look(), y = P.held ? null : Y.look(); if (s && !(smashing() && y?.big && s.deed !== 'smash')) return 'deed'; const far = way.goal && flat(way.goal, P.pos) > 1; if (P.held) return far && X.carry() ? 'go' : 'put'; if (y && !(far && played())) return 'yank'; const w0 = will0(), a = P.aim; return w0 && !(far && played() && w0 !== 'unhide') && w0 !== 'hide' && !X.only && a?.kind !== 'npc' && !(a?.kind === 'prop' && !a.use && a.mass > 3.2) && !(a?.use?.toggle && a.on) ? 'kit' : way.goal ? 'go' : null; };
let play = 0, playAt = 0; const toy = () => { if (!smashing()) { play = g.now - playAt > 12 ? 1 : play + 1; playAt = g.now; } }; g.on('yank', toy); g.on('grab', () => { if (!X.carry()) toy(); }); for (const k of ['deed.step', 'deed.done']) g.on(k, () => { play = 0; }); const played = () => play >= 2 && g.now - playAt < 12 && !smashing();      // два баловства мимо дела — кнопка снова ведёт к делу
let now = null, at = -1; const look = () => { if (at !== g.now) { at = g.now; now = what(); } return now; };
W.mainWill = () => { const w = look(); return w === 'kit' ? will0() : w === 'put' ? 'drop' : w ? 'use' : null; };
W.main = () => { at = -1; const w = look(); if (!w) return null; if (w === 'hold') return OUT.press(); if (w === 'kit') return main0(); if (w === 'deed') return X.act(X.look()) && 'use'; if (w === 'yank') { Y.yank(); return 'use'; } if (w === 'put') { W.throwHeld(); return 'throw'; } if (w === 'run') { go.hide(Z.refuge()); return 'use'; } go.way(); return 'use'; };
go.hide = (h) => !!h && go.to([...(h.exit ?? h.at)], { near: 0.75, run: true, keep: true, done: () => { if (!P.hide) g.hides.enter(h); } });
go.ready = (q) => { const s = X.look(); return !!s && flat(s.at, q) < 0.8 || look() === 'yank' && flat(Y.now.at, q) < 1.3; }; go.look = () => { const s = X.look(); if (!s || s.deed !== X.main()?.id) return false; X.face(s.at); return true; }; go.room = () => X.guide().room ?? null;
g.on('button', (e) => { if (e.id === 'grab' && !e.down) { X.release(); OUT.release(); } if (e.id === 'flash' && e.down && !alarm.wipe()) g.audio.sfx('error'); });
const face = g.input.face; let flashOn = null; g.input.face = (id, o) => { if (id !== 'grab') return face(id, o); const w = look(), s = X.now; o = { ...o, hidden: false }; if (P.hide) return face(id, w === 'hold' ? { ...o, icon: 'unhide', label: L(['Hold: come out', 'Держи: выйти']), dim: false } : { ...o, hidden: !w }); if (w === 'deed') return face(id, { ...o, icon: s.icon, label: L(s.label), dim: false }); if (w === 'yank') return face(id, { ...o, icon: ICON.beam, label: 'Yank', dim: false }); if (w === 'run') return face(id, { ...o, icon: 'hide', label: 'Hide', dim: false }); if (w === 'go') return face(id, { ...o, icon: ICON.walk, label: 'Go', dim: false }); if (w === 'put') return face(id, { ...o, icon: 'throw', label: 'Throw', dim: false }); return face(id, o); };

const grab0 = W.grab; W.grab = (p) => (p && X.instead(p) ? true : grab0(p));      // вещь дела, взятая просто рукой, — это само дело

// ---------- метка ----------
const guide = () => { const t = T.want(); if (t === 'none') return { id: null }; if (t && t !== X.main()?.id) { const H = X.HANDS[t], s = H.spot(), o = H.guide?.(); return { id: t, to: o?.to ?? s?.at ?? null, glow: o?.glow ?? (s ? [s.at] : []), ring: null }; } return X.guide(); };
const t2 = () => { const t = T.want(); return t === 'none' ? 'none' : t; }; let G = { id: null };
g.onStep((dt, now2) => { P.slow = trunk.on ? 0 : 1; go.step(dt, now2); OUT.step(dt); X.step(dt); Y.step(dt); F.step(dt); Z.tick(dt); });
const ui = (dt, t) => { G = guide(); X.only = t2(); const hide = !!P.hide || g.hud.opened || trunk.on || F.on || !!X.hold, main = X.main(); way.set(hide || T.want() === 'smash' && Y.now ? null : G.to, { glow: hide ? [] : G.glow ?? [], ring: hide ? null : G.ring ?? null }); way.close = X.now?.deed === main?.id && !!X.now; way.frame(dt, t, hide); Y.frame(dt, t); screen.frame(main ? G : { text: null }); sound.frame(t); const fl = alarm.canFlash(); if (fl !== flashOn) { flashOn = fl; face('flash', { hidden: !fl }); } }; g.onFrame(ui);

// ---------- хранение, возврат к делам ----------
const keep = () => g.save.patch({ deeds: D.save() }); for (const k of ['deed.step', 'deed.done', 'deed.seen', 'samples', 'won']) g.on(k, () => queueMicrotask(keep));
for (const [id, list] of Object.entries({ hat: [], gnome: ['gnome_1'], pies: ['dome_1', 'pie_cherry_1', 'pie_apple_1'], mug: ['mug_1', 'mug_new'] })) if (D.state.done.has(id)) for (const x of list) if (W.prop(x)) g.props.remove(x); for (const k of D.state.parts.get('pies') ?? []) { const x = k === 'dome' ? 'dome_1' : k; if (W.prop(x)) g.props.remove(x); } if (D.state.parts.get('micro')?.has('in') && !D.state.done.has('micro')) X.micro = 1;
trunk.back = () => say.tell(L(['They kept some samples', 'Часть образцов забрали']), L(['The door is open. Walk in like a customer', 'Дверь открыта. Заходи как клиент']), { sec: 4.5, rank: 'deed' });
g.on('heavy', () => screen.boss(L(['Too heavy, Zib. Bigger beam later.', 'Тяжело, Зиб. Луч побольше — потом.']), 2.6)); g.on('air', (e) => say.tell(L([`${e.n} things beamed! +${e.pct}%`, `${e.n} вещей в воздухе! +${e.pct} %`]), '', { rank: 'deed', sec: 2.4 }));

if (D.state.done.has('hat')) N.uncap();

// ---------- читы и ссылки ----------
/** Встать рядом с точкой лицом к ней, на свободном полу. */
const near = (q) => { const s = [1.3, 1.7, 2.1].flatMap((d) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return [q[0] + Math.sin(a) * d, 0, q[2] + Math.cos(a) * d]; })).filter((c) => way.road.free(Math.round(c[0] / 0.2), Math.round(c[2] / 0.2)) === 2 && W.ray([c[0], 1.1, c[2]], q, { onlyStatic: true, glass: true }).clear).sort((a, b) => flat(a, q) - flat(b, q))[0] ?? [q[0], 0, q[2] + 1.5]; way.road.list?.(); P.teleport(s, Math.atan2(-(q[0] - s[0]), -(q[2] - s[2])) * 57.2958); P.pitch = Math.atan2(q[1] - 1.1, flat(q, s)); };
const skip = () => { if (g.tutor?.active) g.tutor.skip(); Z.reset(); N.still = false; if (g.hides.now) g.hides.exit({ quiet: true }); };
const cheats = g.cheats({
  go: () => [{ id: 'door', label: { en: 'Front door', ru: 'Вход' }, group: 'Diner' }, { id: 'kitchen', label: { en: 'Kitchen', ru: 'Кухня' }, group: 'Diner' }, { id: 'desert', label: { en: 'Desert', ru: 'Пустыня' }, group: 'Diner' }, ...DEEDS.map((d) => ({ id: d.id, label: { en: d.title[0], ru: d.title[1] }, done: D.state.done.has(d.id), group: 'Deeds' })), { id: 'counter', label: { en: FINAL.title[0], ru: FINAL.title[1] }, group: 'Deeds' }],
  onGo(id) { skip(); if (D.state.school < 2) D.state.school = 2; if (id === 'door') return P.teleport(START.at, START.yaw); if (id === 'kitchen') return P.teleport([18.9, 0, 10.35], 90); if (id === 'desert') return P.teleport(DUMP.at, DUMP.yaw); if (id === 'counter') D.unlock(true); D.pick(id); const q = X.guide().to ?? [19.2, 1, 13.4]; near(q); },
  onUnlock(on) { D.unlock(on); }, onNofail() {},
  extra: [{ id: 'samples10', label: 'Samples +10%', on: () => D.set(Math.min(94, D.state.v + 10)) }, { id: 'final', label: 'Open the finale', on: () => D.unlock(true) }, { id: 'beige', label: 'Call the men in beige', on: () => { alarm.reset(); alarm.mode = 'beige'; alarm.t = 0; g.emit('beige', { sec: 3.5 }); } }, { id: 'trunk', label: 'Get caught', on: () => trunk.run() }, { id: 'unseen', label: 'Nobody sees me', on: () => { alarm.off = !alarm.off; } }, { id: 'wipe', label: 'Start over', on: () => F.again() }],
});
createStall({ g, wait: () => false, keep }); createLead({ g, way, go, busy: () => trunk.on || F.on || !say.free('tip') });
const title = () => { const e = Object.assign(document.createElement('div'), { className: 'title', innerHTML: `<b>${L(['YOU ARE ZIB', 'ТЫ — ЗИБ'])}</b><span>${L(['Small. Green. Here for samples.', 'Маленький. Зелёный. Прилетел за образцами.'])}</span>` }); root.append(e); setTimeout(() => e.classList.add('off'), 2300); setTimeout(() => e.remove(), 2900); };
g.on('tutor.start', () => { T.begin(); title(); }); face('flash', { hidden: true }); void EARL;
await g.start(); Object.assign(g.hook, { core: D, D, alarm, beam: Y, diner: X, people: N, danger: Z, trunk, screen, way, go, tutor: T, finale: F, out: OUT, say, sound, near, cheats, g, place, me, will: look, ui: () => { at = -1; ui(0.016, g.now); } });
if (g.tutor?.active) { T.begin(); title(); }
g.later?.add ? g.later.add('thing/saucer', F.load) : F.load();
