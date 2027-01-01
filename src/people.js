/* src/people.js — Донна, Эрл и двое в бежевом: тела, обход, кто куда смотрит, кто кого винит. Правила тревоги — alarm.js, дела — deeds.js.
   Общее с другими главами — тела, дорога, бежевые — crowd.js. */
import { createCrowd } from './crowd.js';
import { EARL, ROUND, SEARCH, OUT, DOOR } from './room.js';

const CAP = { size: 1.5, at: [0, 0.075, 0.0], tilt: -0.1 };      // как сидит: во сколько раз больше модели, куда сдвинута, наклон назад
export const CAST = {
  donna: { height: 1.7, radius: 0.22, voice: { pitch: 225, speed: 1.15 }, walk: 'strut', fov: 105, look: { top: '#2f9d92', pants: '#2f9d92', apron: '#fff3df', skin: '#eeb592', hair: 'bun', hairColor: '#c9532b', nose: 'small', collar: '#fff3df', shoes: '#fff3df', blush: '#ef8f7e', head: 1.12 } },
  earl: { height: 1.82, radius: 0.33, voice: { pitch: 92, speed: 0.82 }, walk: 'waddle', fov: 95, look: { top: '#c58a35', pants: '#5a4a3c', collar: '#7a4f22', skin: '#eaa987', hair: 'short', hairColor: '#8a8178', nose: 'big', fat: 1.4, beard: true, head: 1.1, wear: {} } },
};
export const NAME = { donna: ['Donna', 'Донна'], earl: ['Earl', 'Эрл'], agent_a: ['Beige', 'Бежевый'], agent_b: ['Beige', 'Бежевый'] };
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Реплики на ходу: кто ты такой, говорят другие. */
export const SAY = {
  hello: [['Aw! Cute costume, hon.', 'Ой! Милый костюм, малыш.'], ['Love the alien suit, sugar!', 'Классный костюм пришельца!'], ['Kids in costume eat free!', 'Детям в костюме — бесплатно!'], ['Those ears are so REAL!', 'Ушки прямо как НАСТОЯЩИЕ!']],
  earlHi: [['Nice costume, kid. Green.', 'Годный костюм, малой. Зелёный.'], ['You one of them space fellas?', 'Ты из этих, космических?']],
  blameEarl: [['EARL.', 'ЭРЛ.'], ['That’s goin’ on your TAB, Earl!', 'Это пойдёт в твой СЧЁТ, Эрл!'], ['Earl, I SWEAR…', 'Эрл, я КЛЯНУСЬ…']], earlNo: [['I ain’t even moved!', 'Да я сижу!'], ['Wasn’t me!', 'Это не я!'], ['I was eatin’!', 'Я ел вообще-то!']],
  blameDonna: [['DONNA!', 'ДОННА!'], ['Donna, that you?', 'Донна, это ты?']], donnaNo: [['Don’t look at ME!', 'На МЕНЯ не смотри!'], ['I got pies to watch!', 'У меня пироги!']],
  shrug: [['…Huh. Raccoons.', '…Хм. Еноты.'], ['This place is fallin’ apart.', 'Всё тут разваливается.'], ['I need a day off.', 'Мне нужен выходной.']],
  film: [['Is it FLOATING?! Where’s my phone!', 'Оно ЛЕТАЕТ?! Где телефон!'], ['HOLD STILL, I’m filmin’!', 'ЗАМРИ, я снимаю!']], huh: [['Where’d it go?', 'Куда делось?'], ['I KNOW what I saw.', 'Я ЗНАЮ, что видел.']],
  doubt: [['…I need new glasses.', '…Мне нужны новые очки.'], ['Too much coffee.', 'Перебор с кофе.'], ['Nope. Didn’t see that.', 'Не-а. Мне показалось.']], earlDoubt: [['Donna, what’s IN this pie?', 'Донна, что В ЭТОМ пироге?'], ['Long shift. Long, long shift.', 'Долгая смена. Очень долгая.']],
};

export async function createPeople({ g, L }) {
  const N = await createCrowd({ g, L, SAY, room: () => ({ OUT, DOOR, SEARCH }), place: 'diner', ids: ['donna', 'earl'] }), { all, line, say, goTo, stop, walk } = N, W = g.W, P = g.player; N.locals = ['donna', 'earl']; N.comes = 'donna';
  for (const [id, C] of Object.entries(CAST)) { const sit = id === 'earl'; N.add(id, C, { at: sit ? EARL.at : ROUND[3].at, yaw: sit ? EARL.yaw : 180, sight: 9, ...(sit && { sit: true, sitHeight: 0.72 }) }, { yaw: EARL.yaw }); }
  /** Кепка Эрла: сидит на голове, пока не украли. */
  const cap = await N.thing('earl_cap'); N.capped = true; { const n = all.earl.n; n.wear('head', 'cap', {}); const w = n.figure.worn.head, s = w.parent; w.visible = false; w.castShadow = false; cap.scale.setScalar(CAP.size / s.scale.x); cap.position.set(...CAP.at.map((v) => v / s.scale.x)); cap.rotation.x = CAP.tilt; cap.traverse((o) => { o.castShadow = true; }); s.add(cap); } N.cap = cap;
  N.capAt = () => { const h = all.earl.n.headPos(); return [h[0], h[1] + 0.16, h[2]]; }; N.uncap = () => { if (!N.capped) return null; N.capped = false; cap.removeFromParent(); return cap; };
  const D = all.donna, E = all.earl;

  // ---------- Эрл сидит: повернуться на табурете ----------
  E.to = EARL.yaw; E.spin = 0; N.swivel = (deg) => { E.to = deg; }; const toYaw = (at) => Math.atan2(at[0] - EARL.at[0], at[2] - EARL.at[2]) * 180 / Math.PI;
  const seat = (dt) => { if (E.down || E.gone) return; if (Math.abs(E.spin) > 1) { E.yaw += E.spin * dt; E.spin *= Math.exp(-dt * 0.9); E.to = E.yaw; if (Math.abs(E.spin) < 60) { E.spin = 0; E.to = EARL.yaw + 360 * Math.round((E.yaw - EARL.yaw) / 360); } } else { const d = ((E.to - E.yaw + 540) % 360) - 180; if (Math.abs(d) < 0.2) return; E.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 260 * Math.min(1, Math.abs(d) / 40 + 0.15)); } E.n.sit(true, E.yaw); E.n.body.yaw = E.yaw * Math.PI / 180; };

  /** Откуда удобно смотреть на точку: Донна за стойку не лезет — ближайшая из точек обхода, что видит место. */
  const STAND = [...ROUND.map((r) => r.at), [16.2, 0, 15.2], [20.8, 0, 15.2], [24.2, 0, 15.2], [17.2, 0, 12.45], [23.6, 0, 12.45], [16.4, 0, 10.4], [21.6, 0, 10.3], [13.6, 0, 13.6]];
  N.stand = (at) => STAND.map((s) => ({ s, d: flat(s, at) + (flat(s, at) < 0.8 ? 1.5 : 0) + (W.ray([s[0], 1.5, s[2]], [at[0], Math.max(at[1], 1), at[2]], { onlyStatic: true }).clear ? 0 : 3) })).sort((a, b) => a.d - b.d)[0].s;

  // ---------- обход Донны ----------
  let leg = 4, step = 0; const ACT = { coffee: 'hold', earl: null, till: null, kitchen: null, wipe: null };
  const round = () => { if (D.busy || D.goal || g.now < (D.rest ?? 0)) return; const R = ROUND[leg % ROUND.length]; if (!D.there) { goTo(D, R.at, { speed: 1.15, done: () => { D.there = true; step = 0; D.until = g.now + R.wait; } }); return; }
    if (g.now > D.until) { D.there = false; leg++; return; } const k = Math.min(R.look.length - 1, Math.floor((1 - (D.until - g.now) / R.wait) * R.look.length)); if (k + 1 > step) { step = k + 1; D.n.turnTo(R.look[k]); if (R.do === 'kitchen') D.n.play('think'); if (R.do === 'wipe') D.n.play('wave'); } };
  N.leg = (k) => { leg = k; D.there = false; }; N.home = () => { D.busy = null; D.goal = null; D.there = false; D.n.mood('calm').pose(null).lookAt(null); };

  // ---------- реакция: подошёл, увидел, обвинил другого ----------
  /** who идёт к at; run — бегом; there — позвать на месте. */
  N.come = (who, at, { run = false, there = null } = {}) => { const p = all[who]; p.busy = 'come'; if (who === 'earl') { N.swivel(toYaw(at)); g.after(0.9, () => p.busy === 'come' && there?.()); return; } p.n.lookAt(at).mood('surprised'); const s = N.stand(at); goTo(p, s, { run, speed: run ? 2.7 : 1.5, sec: 8, done: () => { if (p.busy !== 'come') return; p.n.turnTo(Math.atan2(at[0] - p.n.pos[0], at[2] - p.n.pos[2]) * 180 / Math.PI); there?.(); } }); };
  /** Лицо и слова над находкой; sec — сколько длится. */
  N.react = (who, at, text, { mood = 'surprised', play = 'facepalm', blame = true, sec = 3.1, then = null } = {}) => {
    const p = all[who], o = who === 'donna' ? E : D, other = who === 'donna' ? 'earl' : 'donna'; p.busy = 'react'; p.n.mood(mood, sec).play(play).lookAt(at); say(who, text, 2.1);
    if (blame && !o.agent && o.busy !== 'down' && !E.down) { g.after(1.5, () => { if (p.busy !== 'react') return; p.n.mood('angry', 2).play('point').lookAt(() => o.n.headPos()); if (who === 'earl') N.swivel(toYaw(o.n.pos)); }); g.after(2, () => { if (o.busy && o.busy !== 'react') return; say(other, line(who === 'donna' ? 'earlNo' : 'donnaNo'), 1.6); o.n.play('shrug').mood('suspicious', 2); if (other === 'earl') N.swivel(toYaw(p.n.pos)); }); }
    g.after(sec, () => { if (p.busy !== 'react') return; p.busy = null; p.n.lookAt(null).mood('calm'); if (who === 'donna') N.home(); g.after(0.8, () => { if (!E.busy && !E.down) N.swivel(EARL.yaw); }); then?.(); });
  };
  /** Люди главы спокойны и дома. */
  N.calm = (id, why) => { const p = all[id]; if (p.busy === 'film') N.film(id, false); else if (p.busy === 'come' || p.busy === 'react' && why === 'shrug') { if (id === 'donna') N.home(); else { p.busy = null; N.swivel(EARL.yaw); } } };
  /** Донна пляшет под автомат: смотрит в потолок, никого не видит. */
  N.dance = (sec) => { D.busy = 'dance'; stop(D); D.blind = g.now + sec; D.n.mood('happy', sec); const beat = () => { if (D.busy !== 'dance') return; if (g.now > D.blind - 0.3) { N.home(); return; } D.n.play('dance'); g.after(1.1, beat); }; beat(); };
  N.dizzy = (sec) => { E.blind = g.now + sec; E.n.mood('dizzy', sec); };
  /** Телефон в руки: снимает; off — убрал. */
  N.film = (who, on) => { const p = all[who]; if (!p || p.agent) return; if (on) { p.was = p.busy; p.busy = 'film'; stop(p); p.n.pose('phone').mood('surprised').lookAt('player'); if (who === 'earl') N.swivel(toYaw(P.pos)); else p.n.turnTo('player'); say(who, line('film'), 1.7); g.audio.sfx('beep', { pos: p.n.headPos() }); } else { p.n.pose(null).lookAt(null).mood('suspicious', 2); p.busy = null; if (who === 'donna') N.home(); else g.after(1.5, () => !E.busy && !E.down && N.swivel(EARL.yaw)); } };

  /** Кто и насколько видит игрока: для alarm.tick. */
  N.eyes = () => Object.values(all).filter((p) => (p.agent ? p.on : true) && !p.down && !p.gone && g.now > p.blind).map((p) => ({ id: p.id, k: g.sees(p.id), agent: p.agent }));
  // приветствие: «милый костюм» — первое, что слышит игрок, и почему его никто не боится
  let hi = 6; const greet = () => { if (g.now < hi || P.hide || N.quiet?.()) return; for (const p of [D, E]) if (!p.busy && !p.down && !p.gone && g.now > p.blind && flat(p.n.pos, P.pos) < 3.4 && g.sees(p.id) > 0.45) { hi = g.now + 38; say(p.id, line(p === D ? 'hello' : 'earlHi'), 2.3); p.n.lookAt('player').mood('happy', 2.4); if (p === D) p.n.play('wave'); g.after(2.4, () => !p.busy && p.n.lookAt(null)); return; } };
  g.onStep((dt) => { seat(dt); for (const p of Object.values(all)) walk(p); if (!N.still) { round(); greet(); } });
  N.toYaw = toYaw; return N;
}
