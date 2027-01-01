/* src/people.js — Донна, Эрл и двое в бежевом: тела, обход, кто куда смотрит, кто кого винит. Правила тревоги — alarm.js, дела — deeds.js.
   Модель цеха подключается одной строкой: положил assets/people/<имя>.json + .glb — впиши имя в MADE. Пока её нет, стоит лепная фигура кита. */
import { parseGlb, modelOf } from '../kit/glb.js';
import { EARL, ROUND, SEARCH, OUT, DOOR } from './room.js';

const CAP = { size: 1.5, at: [0, 0.075, 0.0], tilt: -0.1 };      // как сидит: во сколько раз больше модели, куда сдвинута, наклон назад
const MADE = ['donna', 'earl', 'agent_a', 'agent_b'];
export const CAST = {
  donna: { height: 1.7, radius: 0.22, voice: { pitch: 225, speed: 1.15 }, walk: 'strut', fov: 105, look: { top: '#2f9d92', pants: '#2f9d92', apron: '#fff3df', skin: '#eeb592', hair: 'bun', hairColor: '#c9532b', nose: 'small', collar: '#fff3df', shoes: '#fff3df', blush: '#ef8f7e', head: 1.12 } },
  earl: { height: 1.82, radius: 0.33, voice: { pitch: 92, speed: 0.82 }, walk: 'waddle', fov: 95, look: { top: '#c58a35', pants: '#5a4a3c', collar: '#7a4f22', skin: '#eaa987', hair: 'short', hairColor: '#8a8178', nose: 'big', fat: 1.4, beard: true, head: 1.1, wear: {} } },
  agent_a: { height: 1.92, radius: 0.2, voice: { pitch: 120, speed: 1 }, walk: 'stride', fov: 110, look: { top: '#d8c19a', pants: '#c2a67c', skin: '#e6b08f', hair: 'short', hairColor: '#9a8462', nose: 'long', collar: '#f2e6cf', shoes: '#9a7f58', wear: { head: 'beanie', face: 'glasses' } } },
  agent_b: { height: 1.62, radius: 0.27, voice: { pitch: 165, speed: 1.1 }, walk: 'bouncy', fov: 110, look: { top: '#d8c19a', pants: '#c2a67c', skin: '#c98b66', hair: 'bald', nose: 'wide', fat: 1.35, collar: '#f2e6cf', shoes: '#9a7f58', wear: { face: 'mustache' } } },
};
export const NAME = { donna: ['Donna', 'Донна'], earl: ['Earl', 'Эрл'], agent_a: ['Beige', 'Бежевый'], agent_b: ['Beige', 'Бежевый'] };
const FAR = [64, 0, 60], flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), pick = (l, k) => l[k % l.length];
/** Реплики на ходу: кто ты такой, говорят другие. */
export const SAY = {
  hello: [['Aw! Cute costume, hon.', 'Ой! Милый костюм, малыш.'], ['Love the alien suit, sugar!', 'Классный костюм пришельца!'], ['Kids in costume eat free!', 'Детям в костюме — бесплатно!'], ['Those ears are so REAL!', 'Ушки прямо как НАСТОЯЩИЕ!']],
  earlHi: [['Nice costume, kid. Green.', 'Годный костюм, малой. Зелёный.'], ['You one of them space fellas?', 'Ты из этих, космических?']],
  blameEarl: [['EARL.', 'ЭРЛ.'], ['That’s goin’ on your TAB, Earl!', 'Это пойдёт в твой СЧЁТ, Эрл!'], ['Earl, I SWEAR…', 'Эрл, я КЛЯНУСЬ…']], earlNo: [['I ain’t even moved!', 'Да я сижу!'], ['Wasn’t me!', 'Это не я!'], ['I was eatin’!', 'Я ел вообще-то!']],
  blameDonna: [['DONNA!', 'ДОННА!'], ['Donna, that you?', 'Донна, это ты?']], donnaNo: [['Don’t look at ME!', 'На МЕНЯ не смотри!'], ['I got pies to watch!', 'У меня пироги!']],
  shrug: [['…Huh. Raccoons.', '…Хм. Еноты.'], ['This place is fallin’ apart.', 'Всё тут разваливается.'], ['I need a day off.', 'Мне нужен выходной.']],
  film: [['Is it FLOATING?! Where’s my phone!', 'Оно ЛЕТАЕТ?! Где телефон!'], ['HOLD STILL, I’m filmin’!', 'ЗАМРИ, я снимаю!']], huh: [['Where’d it go?', 'Куда делось?'], ['I KNOW what I saw.', 'Я ЗНАЮ, что видел.']],
  doubt: [['…I need new glasses.', '…Мне нужны новые очки.'], ['Too much coffee.', 'Перебор с кофе.'], ['Nope. Didn’t see that.', 'Не-а. Мне показалось.']], earlDoubt: [['Donna, what’s IN this pie?', 'Донна, что В ЭТОМ пироге?'], ['Long shift. Long, long shift.', 'Долгая смена. Очень долгая.']],
  enter: [['Good evening. We are… tourists.', 'Добрый вечер. Мы… туристы.'], ['Nobody move. Except to eat.', 'Никому не двигаться. Есть можно.']], seek: [['Smells like… toaster.', 'Пахнет… тостером.'], ['Here, spaceman…', 'Кис-кис-космос…'], ['Check under the pie.', 'Проверь под пирогом.'], ['Negative. That’s a napkin.', 'Нет. Это салфетка.']], leave: [['False alarm. Nice pie, though.', 'Ложная тревога. Но пирог хорош.'], ['Just a kid in a costume.', 'Просто ребёнок в костюме.']], got: ['Sir? Come with us, please.', 'Сэр? Пройдёмте с нами.'],
};

export async function createPeople({ g, L }) {
  const all = {}, N = { all }, W = g.W, P = g.player, count = {}, line = (k) => L(pick(SAY[k], count[k] = (count[k] ?? -1) + 1));
  if (MADE.length) { try { await g.npc.clips('assets/anims/base'); } catch { /* походки кита */ } await Promise.all(MADE.map((id) => g.npc.load('assets/people/' + id))); }
  for (const [id, C] of Object.entries(CAST)) { const agent = id.startsWith('agent'), sit = id === 'earl', n = g.npc.add({ id, tag: agent ? 'agent' : 'person', at: sit ? EARL.at : agent ? [FAR[0] + (id === 'agent_b' ? 2 : 0), 0, FAR[2]] : ROUND[3].at, yaw: sit ? EARL.yaw : 180, height: C.height, radius: C.radius, voice: C.voice, walk: C.walk, sight: agent ? 8 : 9, fov: C.fov, auto: false, tough: 1e9, grab: false, yields: false, ...(MADE.includes(id) ? { model: id } : { look: C.look }), ...(sit && { sit: true, sitHeight: 0.72 }) }); all[id] = { id, n, agent, blind: 0, busy: null, yaw: EARL.yaw }; if (agent) n.show(false); }
  /** Вещь цеха из assets/models: сетка одним куском, центр — низ модели. */
  N.thing = async (name) => { const r = await fetch(`assets/models/${name}.glb`); if (!r.ok) throw new Error('нет ' + name); const m = parseGlb(await r.arrayBuffer(), name), M = modelOf(m, m.nodes.find((x) => x.mesh !== null)); await g.view.models.load(m); W.lib.set('cex-' + name, M); return g.view.models.mesh(M); };
  // голова цеховой модели — там, где она нарисована, а не там, где её ждёт лепная фигура: реплика, взгляд, снимок
  for (const p of Object.values(all)) { const old = p.n.headPos, n = p.n; n.headPos = () => { const F = n.figure; if (!F?.sol || !F.def || p.down) return old(); const i = F.def.rest.ix.Head * 3, P3 = F.sol.P, b = n.body, s = Math.sin(b.yaw), c = Math.cos(b.yaw), x = P3[i], z = P3[i + 2] + 0.04; if (!(P3[i + 1] > 0.3)) return old(); return [b.pos[0] + x * c + z * s, b.pos[1] + P3[i + 1] + 0.1, b.pos[2] - x * s + z * c]; }; }
  /** Кепка Эрла: сидит на голове, пока не украли. */
  const cap = await N.thing('earl_cap'); N.capped = true; { const n = all.earl.n; n.wear('head', 'cap', {}); const w = n.figure.worn.head, s = w.parent; w.visible = false; w.castShadow = false; cap.scale.setScalar(CAP.size / s.scale.x); cap.position.set(...CAP.at.map((v) => v / s.scale.x)); cap.rotation.x = CAP.tilt; cap.traverse((o) => { o.castShadow = true; }); s.add(cap); } N.cap = cap;
  N.capAt = () => { const h = all.earl.n.headPos(); return [h[0], h[1] + 0.16, h[2]]; }; N.uncap = () => { if (!N.capped) return null; N.capped = false; cap.removeFromParent(); return cap; };
  const D = all.donna, E = all.earl, say = (id, text, sec) => all[id].n.say(text, sec); N.say = say; N.line = line;

  // ---------- Эрл сидит: повернуться на табурете ----------
  E.to = EARL.yaw; E.spin = 0; N.swivel = (deg) => { E.to = deg; }; const toYaw = (at) => Math.atan2(at[0] - EARL.at[0], at[2] - EARL.at[2]) * 180 / Math.PI;
  const seat = (dt) => { if (E.down || E.gone) return; if (Math.abs(E.spin) > 1) { E.yaw += E.spin * dt; E.spin *= Math.exp(-dt * 0.9); E.to = E.yaw; if (Math.abs(E.spin) < 60) { E.spin = 0; E.to = EARL.yaw + 360 * Math.round((E.yaw - EARL.yaw) / 360); } } else { const d = ((E.to - E.yaw + 540) % 360) - 180; if (Math.abs(d) < 0.2) return; E.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 260 * Math.min(1, Math.abs(d) / 40 + 0.15)); } E.n.sit(true, E.yaw); E.n.body.yaw = E.yaw * Math.PI / 180; };

  // ---------- дорога: идти и позвать, когда дошёл; не дошёл за срок — считаем, что дошёл ----------
  const goTo = (p, to, { run = false, speed, near = 0.35, sec = 9, done = null } = {}) => { p.goal = { to, near, till: g.now + sec, done, run, speed }; p.n.goTo(to, { run, speed, near }); };
  const stop = (p) => { p.goal = null; if (!p.n.body.sits) p.n.stop(); };
  const walk = (p) => { const G = p.goal; if (!G) return; if (flat(p.n.pos, G.to) < G.near + 0.25 || g.now > G.till) { stop(p); G.done?.(); } else if (!p.n.busy && g.now > (p.again ?? 0)) { p.again = g.now + 0.8; p.n.goTo(G.to, { run: G.run, speed: G.speed, near: G.near }); } };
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
  /** Донна пляшет под автомат: смотрит в потолок, никого не видит. */
  N.dance = (sec) => { D.busy = 'dance'; stop(D); D.blind = g.now + sec; D.n.mood('happy', sec); const beat = () => { if (D.busy !== 'dance') return; if (g.now > D.blind - 0.3) { N.home(); return; } D.n.play('dance'); g.after(1.1, beat); }; beat(); };
  N.dizzy = (sec) => { E.blind = g.now + sec; E.n.mood('dizzy', sec); };
  /** Телефон в руки: снимает; off — убрал. */
  N.film = (who, on) => { const p = all[who]; if (!p || p.agent) return; if (on) { p.was = p.busy; p.busy = 'film'; stop(p); p.n.pose('phone').mood('surprised').lookAt('player'); if (who === 'earl') N.swivel(toYaw(P.pos)); else p.n.turnTo('player'); say(who, line('film'), 1.7); g.audio.sfx('beep', { pos: p.n.headPos() }); } else { p.n.pose(null).lookAt(null).mood('suspicious', 2); p.busy = null; if (who === 'donna') N.home(); else g.after(1.5, () => !E.busy && !E.down && N.swivel(EARL.yaw)); } };

  // ---------- двое в бежевом ----------
  const A = [all.agent_a, all.agent_b]; N.enter = () => A.forEach((p, i) => { p.on = true; p.n.teleport([OUT[0] + i * 0.7 - 0.3, 0, OUT[2] + i * 0.5], 180); p.n.show(true); p.n.mood('suspicious'); const path = SEARCH[p.id]; let k = 0; const next = () => { if (!p.on) return; const q = path[k++]; if (!q) { p.n.play('shrug'); return; } goTo(p, q, { speed: 2.6, sec: 4, done: () => { p.n.turnTo([40, -70, 150][k % 3]); g.after(0.75, next); } }); }; next(); g.after(i * 1.6 + 0.5, () => p.on && say(p.id, line(i ? 'seek' : 'enter'), 1.9)); g.after(i * 1.5 + 3.6, () => p.on && say(p.id, line('seek'), 1.9)); });
  N.leave = () => { say('agent_a', line('leave'), 2); A.forEach((p, i) => { p.on = false; goTo(p, DOOR, { speed: 2.2, sec: 6, done: () => goTo(p, [OUT[0] + i, 0, OUT[2] + 2], { speed: 2.2, sec: 5, done: () => N.away(p) }) }); }); };
  N.away = (p) => { for (const q of p ? [p] : A) { q.on = false; q.goal = null; q.n.stop(); q.n.show(false); q.n.teleport([FAR[0] + (q === A[1] ? 2 : 0), 0, FAR[2]]); } };
  N.pounce = () => { for (const p of A) { p.on = false; stop(p); p.n.lookAt('player').turnTo('player'); } say('agent_a', L(SAY.got), 2); };

  /** Кто и насколько видит игрока: для alarm.tick. */
  N.eyes = () => Object.values(all).filter((p) => (p.agent ? p.on : true) && !p.down && !p.gone && g.now > p.blind).map((p) => ({ id: p.id, k: g.sees(p.id), agent: p.agent }));
  /** Игрок видит его лицо: в кадре и не заслонён. */
  N.seen = (id) => { const h = all[id].n.headPos(), e = W.eye(), d = W.dir(), v = h.map((x, i) => x - e[i]), D1 = Math.hypot(...v); if (D1 > 13 || (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / D1 < Math.cos(0.56)) return false; const r = W.ray(e, h, { onlyStatic: true, glass: true }); return r.clear || Math.hypot(r.pos[0] - h[0], r.pos[1] - h[1], r.pos[2] - h[2]) < 0.45; };
  // приветствие: «милый костюм» — первое, что слышит игрок, и почему его никто не боится
  let hi = 6; const greet = () => { if (g.now < hi || P.hide || N.quiet?.()) return; for (const p of [D, E]) if (!p.busy && !p.down && g.now > p.blind && flat(p.n.pos, P.pos) < 3.4 && g.sees(p.id) > 0.45) { hi = g.now + 38; say(p.id, line(p === D ? 'hello' : 'earlHi'), 2.3); p.n.lookAt('player').mood('happy', 2.4); if (p === D) p.n.play('wave'); g.after(2.4, () => !p.busy && p.n.lookAt(null)); return; } };
  g.onStep((dt) => { seat(dt); for (const p of Object.values(all)) walk(p); if (!N.still) { round(); greet(); } });
  N.goTo = goTo; N.stop = stop; N.toYaw = toYaw; return N;
}
