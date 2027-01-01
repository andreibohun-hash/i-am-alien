/* src/people3.js — ферма ночью: Эрл в обходе с фонарём и двое в бежевом. Кто где стоит — room3.js, общее — crowd.js, Бетси — herd.js.
   Эрл видит только лучом фонаря (g.torch): край пятна — край взгляда. Твой луч фонарь притягивает, но ведёт его Эрл не быстро: можно уйти вбок или за корову. Снимает полароидом. Винит всех, кроме Бетси, а чаще всего — её. */
import { createCrowd } from './crowd.js';
import { CAST as C2 } from './people2.js';
import { ROUND, SEARCH, OUT, DOOR, STAND } from './room3.js';

const DEG = Math.PI / 180, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), turn = (a, b) => ((b - a + 540) % 360) - 180, yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]) / DEG;
export const TORCH = { SCAN: 48, CHASE: 62, FAR: 5.2, PULL: 12, COVER: 0.1, LAG: 0.55 };      // °/с: водит сам; °/с: ведёт на луч; м: пятно перед ним; м: отсюда замечает твой луч; столько остаётся от его взгляда за коровой; с до того, как повернётся
export const NAME = { earl: ['Earl', 'Эрл'], bessie: ['Bessie', 'Бетси'] };
export const SAY = {
  walk: [['Forty years. Never seen ONE.', 'Сорок лет. Ни ОДНОГО не видел.'], ['Who’s there? …Besides everybody.', 'Кто здесь? …Кроме всех.'], ['Corn. Corn. Still corn.', 'Кукуруза. Опять кукуруза.'], ['Frank. Anything? …Same.', 'Фрэнк. Что-нибудь? …Вот и у меня.'], ['If it’s raccoons, I’m MOVING.', 'Если еноты — я ПЕРЕЕЗЖАЮ.']],
  hello: [['Halloween was MONTHS ago, kid.', 'Хэллоуин давно ПРОШЁЛ, малец.'], ['You again? …Mind the cow.', 'Опять ты? …Корову не пугай.'], ['Does your mom know you’re green?', 'Мама знает, что ты зелёный?']],
  girl: [['Easy, girl. I’m right here.', 'Тихо, девочка. Я тут.'], ['What is it, Bess? Bad dream?', 'Что, Бесс? Плохой сон?'], ['I KNOW. I miss him too.', 'ЗНАЮ. Я тоже по нему скучаю.']],
  film: [['HOLD IT! Lemme find the button!', 'СТОЯТЬ! Где тут кнопка?!'], ['Say CHEESE, spaceman!', 'Скажи СЫЫЫР, космонавт!']], huh: [['I SAW that. I think.', 'Я это ВИДЕЛ. Вроде бы.'], ['There was a LIGHT!', 'Тут был СВЕТ!']],
  earlDoubt: [['…Fireflies. BIG ones.', '…Светлячки. КРУПНЫЕ.'], ['That’s the cider talkin’.', 'Это сидр со мной говорит.'], ['Nope. Not tonight.', 'Не-а. Не сегодня.']], doubt: [['…Fireflies.', '…Светлячки.']],
  shrug: [['…Wind. It’s always wind.', '…Ветер. Всегда ветер.'], ['Nothin’. Like every night.', 'Ничего. Как каждую ночь.'], ['Bessie? That you? …Figures.', 'Бетси? Ты? …Ясно.']],
  seek: [['Smells like… cow.', 'Пахнет… коровой.'], ['It looked at me. The cow.', 'Она на меня посмотрела.'], ['Here, spaceman…', 'Кис-кис-космос…']],
};

export async function createPeople({ g, L, calm }) {
  const N = await createCrowd({ g, L, SAY, room: () => ({ OUT, DOOR, SEARCH }), place: 'farm', ids: ['earl_robe'] }), { all, line, say, goTo, stop, walk } = N, { THREE, W, player: P, view } = g; N.locals = ['earl']; N.sent = ['GOT IT! …Gotta SHAKE it.', 'ЕСТЬ! …ПОТРЯСТИ надо.']; N.comes = 'earl'; N.far = 18;
  N.add('earl', { ...C2.earl, fov: 120 }, { at: ROUND[1].at, yaw: 0, sight: 12, place: 'farm' }, { body: 'earl3', model: 'earl_robe' }); const E = all.earl, Q = g.torch; E.blind = 0; let leg = 1, pan = -1, until = 0, there = false, litAt = 0, aim = 0, girlAt = 20, lineAt = 9, on = false;

  // ---------- полароид: в руках, только когда снимает ----------
  const cam = new THREE.Group(), bx = (w, h, d, c, p, glow) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glow ? new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(glow) }) : view.light.teach(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }), 'dyn')); m.position.set(...p); cam.add(m); return m; }, pm = await N.thing('polaroid').catch(() => null); if (pm) { pm.scale.setScalar(1.25); pm.position.y = -0.09; cam.add(pm); bx(0.05, 0.03, 0.01, '#fff4d0', [0, 0.065, 0.055], 1.6); } else { bx(0.17, 0.12, 0.1, '#efe3c8', [0, 0, 0]); bx(0.17, 0.035, 0.13, '#3a2c26', [0, -0.075, 0.015]); bx(0.17, 0.02, 0.102, '#d9482f', [0, -0.03, 0.001]); bx(0.06, 0.06, 0.05, '#1b1720', [0, 0.005, 0.06]); bx(0.05, 0.03, 0.02, '#fff4d0', [0.045, 0.045, 0.052], 1.6); } cam.visible = false; cam.userData.shy = true; view.scene.add(cam); N.cam = cam;

  // ---------- фонарь: своя «рука» — угол и точка на земле ----------
  const point = () => { const n = E.n, o = n.pos, to = typeof E.look === 'function' ? E.look() : E.look; if (to) return to; const a = aim * DEG, d = TORCH.FAR; return [o[0] + Math.sin(a) * d, 0.35, o[2] + Math.cos(a) * d]; };
  const lens = (dt) => {
    const n = E.n, to = typeof E.look === 'function' ? E.look() : E.look, want = to ? yawTo(n.pos, to) : E.pan ?? n.body.yaw / DEG, sp = (to ? TORCH.CHASE : TORCH.SCAN) * dt, d = turn(aim, want); aim += Math.max(-sp, Math.min(sp, d)); if (E.goal && !to) aim += turn(aim, n.body.yaw / DEG) * Math.min(1, dt * 4); E.aim = aim;
    const a = aim * DEG, r = to ? Math.max(1.2, flat(n.pos, to)) : TORCH.FAR, y = to ? to[1] : 0.35; E.beam = [n.pos[0] + Math.sin(a) * r, y, n.pos[2] + Math.cos(a) * r]; if (!E.goal && !n.busy && !n.body.sits && !E.down) n.turnTo(aim);
    cam.visible = on && E.busy === 'film'; if (cam.visible) { const h = n.headPos(); cam.position.set(h[0] + Math.sin(a) * 0.34, h[1] - 0.06, h[2] + Math.cos(a) * 0.34); cam.rotation.y = a; }
  };
  N.light = (x) => { if (on) Q.switch(x, x ? 0.1 : 0.05); };
  N.show = (x) => { on = x; E.n.show(x); if (x) Q.give('earl3').aim(() => E.beam ?? point(), { sec: 0.22 }); else if (Q.by === 'earl3') Q.give(null); };
  /** Твой луч горит, и Эрл не занят — фонарь ползёт туда. Корова между вами — не видит ничего. */
  const pull = () => { const d = flat(E.n.pos, P.pos); if (!N.beam?.() || P.hide || d > TORCH.PULL || N.quiet?.() || N.covered?.(E.n.headPos(), [P.pos[0], 0.7, P.pos[2]]) || !W.ray(E.n.headPos(), W.eye(), { onlyStatic: true }).clear) { litAt = 0; return false; } litAt ||= g.now; return g.now - litAt > TORCH.LAG; };

  // ---------- ночь Эрла: идёт, светит, бормочет; услышал Бетси — идёт утешать ----------
  N.leg = (k) => { leg = k; there = false; }; N.home = () => { E.busy = null; E.goal = null; E.look = null; there = false; E.n.pose(null).mood('calm').lookAt(null); }; N.swivel = () => {}; N.seenBeam = () => litAt > 0;
  const round = () => {
    if (E.busy || E.down) return; if (pull()) { if (!E.drawn) { E.drawn = true; stop(E); E.n.mood('surprised', 1.5); } E.look = () => [P.pos[0], 0.8, P.pos[2]]; return; } if (E.drawn) { E.drawn = false; E.look = null; there = false; until = 0; }
    if (E.goal) return; const R = ROUND[((leg % ROUND.length) + ROUND.length) % ROUND.length]; if (!there) { E.pan = null; goTo(E, R.at, { speed: 1.25, sec: 14, done: () => { there = true; pan = -1; until = g.now + 6.5; } }); return; }
    const k = Math.floor((1 - (until - g.now) / 6.5) * 2.99); if (k !== pan && k < 3) { pan = k; E.pan = R.look[k]; if (k === 1 && g.now > lineAt && flat(E.n.pos, P.pos) < 10) { lineAt = g.now + 16; say('earl', line('walk'), 2.3); } } if (g.now > until) { there = false; leg++; }
  };
  /** Бетси мычит: это не тревога. Подходит и гладит. */
  N.soothe = (at, force = false) => { if (E.busy || E.down || !calm() || N.still || !force && (g.now < girlAt || flat(E.n.pos, at()) > 16)) return false; girlAt = g.now + 55; E.busy = 'girl'; E.look = () => at(); goTo(E, N.stand(at(), 1.5), { speed: 1.7, sec: 8, done: () => { if (E.busy !== 'girl') return; E.n.mood('happy', 2.6).play('think'); say('earl', line('girl'), 2.3); g.after(2.8, () => E.busy === 'girl' && N.home()); } }); return true; };
  N.calm = (id, why) => { if (id !== 'earl') return; if (E.busy === 'film') N.film('earl', false); else if (E.busy === 'come' || E.busy === 'react' && why === 'shrug') N.home(); };
  /** Где встать у точки: ровный пол, видно, близко. */
  N.stand = (at, r = 1.7) => { const a0 = Math.atan2(E.n.pos[0] - at[0], E.n.pos[2] - at[2]), l = [...[0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1].map((d) => [at[0] + Math.sin(a0 + d) * r, 0, at[2] + Math.cos(a0 + d) * r]).filter((q) => q[0] > 81 && q[0] < 119 && q[2] > 1 && q[2] < 29), ...STAND]; let b = l[0], c = Infinity; for (const s of l) { const free = W.ray([s[0], 1.6, s[2]], [s[0], 0.25, s[2]], { onlyStatic: true }).clear && W.ray([s[0] - 0.3, 0.5, s[2]], [s[0] + 0.3, 0.5, s[2]], { onlyStatic: true }).clear && W.ray([s[0], 0.5, s[2] - 0.3], [s[0], 0.5, s[2] + 0.3], { onlyStatic: true }).clear, see = W.ray([s[0], 1.5, s[2]], [at[0], Math.max(at[1], 1), at[2]], { onlyStatic: true, glass: true }), v = Math.abs(flat(s, at) - r) * 2 + flat(s, E.n.pos) * 0.12 + (free ? 0 : 9) + (see.clear || Math.hypot(see.pos[0] - at[0], see.pos[2] - at[2]) < 0.9 ? 0 : 4); if (v < c) { c = v; b = s; } } return b; };
  N.come = (who, at, { run = false, there: ok = null } = {}) => { const p = all[who]; p.busy = 'come'; p.drawn = false; if (p.agent) return; p.n.mood('surprised'); E.look = at; goTo(p, N.stand(at), { run, speed: run ? 2.9 : 1.9, sec: 9, done: () => { if (p.busy === 'come') ok?.(); } }); };
  /** Слова над находкой: увидел — обвинил. */
  N.react = (who, at, d, { mood = 'surprised', play = 'gasp', sec = 4.4, then = null, second = null } = {}) => { const p = all[who]; stop(p); p.busy = 'react'; E.look = at; p.n.mood(mood, sec).lookAt(at).play(play === 'gasp' ? 'think' : play); say(who, L(d.find), 2.2); g.after(2.35, () => { if (p.busy !== 'react') return; second?.(); p.n.mood('angry', 2).play('shrug'); if (d.blame) say(who, L(d.blame), 2); }); g.after(sec, () => { if (p.busy !== 'react') return; p.n.lookAt(null).mood('calm'); N.home(); then?.(); }); };
  N.film = (who, x) => { if (who !== 'earl') return; if (x) { E.busy = 'film'; stop(E); E.look = () => [P.pos[0], 0.85, P.pos[2]]; E.n.pose('phone').mood('surprised').lookAt('player'); say('earl', line('film'), 1.8); g.audio.sfx('click2', { pos: E.n.headPos() }); } else { E.n.lookAt(null).mood('suspicious', 2); N.home(); } };
  /** Позвать в точку: идёт и стоит лицом к look, пока не отпустят N.home(). */
  N.fetch = (to, look, { run = false, sec = 7, busy = 'wait', done = null } = {}) => { stop(E); E.busy = busy; E.look = look; if (flat(E.n.pos, to) > 17) E.n.teleport([to[0] + 2.5, 0, to[2] + 3], 200); goTo(E, to, { run, speed: run ? 2.9 : 1.8, sec, done: () => { if (E.busy === busy) done?.(); } }); };

  N.eyes = () => { const l = []; if (!E.down && g.now > E.blind) { let k = g.sees('earl3'); if (k > 0 && N.covered?.(E.n.headPos(), [P.pos[0], 0.7, P.pos[2]])) k *= TORCH.COVER; if (N.blindTo?.()) k = 0; E.k = k; l.push({ id: 'earl', k: P.hide ? 0 : k }); } for (const id of ['agent_a', 'agent_b']) { const p = all[id]; if (p.on) l.push({ id, k: g.sees(id), agent: true }); } return l; };
  let hi = g.now + 8; const greet = () => { if (g.now < hi || P.hide || E.busy || E.down || !calm() || N.beam?.() || flat(E.n.pos, P.pos) > 4.5 || !(g.sees('earl3') > 0.4)) return; hi = g.now + 30; say('earl', line('hello'), 2.6); E.n.lookAt('player').mood('suspicious', 2.4); g.after(2.6, () => !E.busy && E.n.lookAt(null)); };
  N.show(false); g.onStep((dt) => { for (const p of Object.values(all)) walk(p); if (!N.still) { round(); greet(); } lens(dt); }); return N;
}
