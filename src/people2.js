/* src/people2.js — заправка: Тайлер с телефоном, Эрл за столиком (его вернули) и двое в бежевом. Кто где стоит — room2.js, камера — camera.js, общее — crowd.js.
   Тайлер: идёт → снимает (кадр гуляет) → листает ленту (не снимает). Эрл был в тарелке и ничему не удивляется: луч его не пугает, телефона у него нет. */
import { createCrowd } from './crowd.js';
import { CAM } from './camera.js';
import { EARL, ROUND, SEARCH, OUT, DOOR, STAND } from './room2.js';

const DEG = Math.PI / 180, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), turn = (a, b) => ((b - a + 540) % 360) - 180, yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]) / DEG;
export const CAST = {
  tyler: { height: 1.74, radius: 0.2, voice: { pitch: 178, speed: 1.2 }, walk: 'shuffle', fov: 60, look: { top: '#c8324a', pants: '#3b4a6a', skin: '#eab58f', hair: 'curly', hairColor: '#6b3a1e', nose: 'small', shoes: '#f2f2f2' } },
  earl: { height: 1.82, radius: 0.33, voice: { pitch: 92, speed: 0.82 }, walk: 'waddle', fov: 95, look: { top: '#c58a35', pants: '#5a4a3c', skin: '#eaa987', hair: 'short', nose: 'big', fat: 1.4, beard: true } },
};
export const NAME = { tyler: ['Tyler', 'Тайлер'], earl: ['Earl', 'Эрл'] };
export const SAY = {
  intro: [['What is UP, twelve people!', 'Всем ПРИВЕТ, двенадцать человек!'], ['Day forty of nothing happening!', 'День сороковой: ничего не происходит!'], ['Smash that like. Please. Anyone.', 'Ставьте лайк. Пожалуйста. Кто-нибудь.'], ['This is a shelf. Stay tuned.', 'Это полка. Не переключайтесь.'], ['Ghost check! …No ghost.', 'Проверка на призраков! …Нет.']],
  scroll: [['…One like. It’s me.', '…Один лайк. Мой.'], ['Mom commented again.', 'Мама опять написала.'], ['Eleven. Who LEFT?!', 'Одиннадцать. Кто УШЁЛ?!'], ['Sponsor me, beans.', 'Фасоль, стань спонсором.']],
  hello: [['Sick costume, little dude.', 'Крутой костюм, мелкий.'], ['Store’s haunted. Costumes ten bucks.', 'Тут призраки. Костюмы по десять.'], ['You with the convention?', 'Ты с того слёта?']],
  earlHi: [['You again. …Put me back NICE this time.', 'Опять ты. …В тот раз положили криво.'], ['Yer saucer got no cupholders.', 'В вашей тарелке нет подстаканников.'], ['Don’t mind me. Been probed. Was fine.', 'Меня уже изучили. Нормально.']],
  film: [['Is that… FLOATING?! Chat!', 'Оно… ЛЕТАЕТ?! Чат!'], ['NOBODY MOVE, I’m LIVE!', 'НЕ ДВИГАЙСЯ, я в ЭФИРЕ!']], huh: [['No no no, I had it!', 'Нет-нет-нет, было же!'], ['It was RIGHT here, chat.', 'Оно было ТУТ, чат.']],
  doubt: [['…Is that a FILTER?', '…Это ФИЛЬТР такой?'], ['Lens is dirty again.', 'Опять линза грязная.'], ['Nice drone, little dude.', 'Классный дрон, мелкий.']],
  noise: [['Ooh. CONTENT.', 'О. КОНТЕНТ.'], ['Chat, did you HEAR that?', 'Чат, вы СЛЫШАЛИ?'], ['What fell? PLEASE be a ghost.', 'Что упало? ХОТЬ БЫ призрак.']],
  shrug: [['…Raccoons. It’s always raccoons.', '…Еноты. Всегда еноты.'], ['Nothing. Like my whole channel.', 'Ничего. Как весь мой канал.']], lost: [['Where’s my PHONE?!', 'Где ТЕЛЕФОН?!'], ['I can’t feel my THUMBS.', 'Я не чувствую ПАЛЬЦЕВ.'], ['Is this what OUTSIDE looks like?', 'Вот так выглядит МИР?']],
};

export async function createPeople({ g, L, cam, calm }) {
  const N = await createCrowd({ g, L, SAY, room: () => ({ OUT, DOOR, SEARCH }), place: 'station', ids: ['tyler', 'earl'] }), { all, line, say, goTo, stop, walk } = N, W = g.W, P = g.player; N.locals = ['tyler']; N.comes = 'tyler'; N.far = 16;
  N.add('tyler', CAST.tyler, { at: ROUND[3].at, yaw: 0, sight: 9, place: 'station' }); N.add('earl', CAST.earl, { at: EARL.at, yaw: EARL.yaw, sight: 9, sit: true, sitHeight: 0.44, place: 'station' }, { body: 'earl2' });
  const T = all.tyler, E = all.earl; E.n.sit(true, EARL.yaw); N.show = (on) => { T.n.show(on); E.n.show(on); };
  const cap = await N.thing('earl_cap'); { const n = E.n; n.wear('head', 'cap', {}); const w = n.figure?.worn?.head; if (w) { const s = w.parent; w.visible = false; cap.scale.setScalar(1.5 / s.scale.x); cap.position.set(0, 0.075 / s.scale.x, 0); cap.rotation.x = -0.1; s.add(cap); } }

  // ---------- объектив: где телефон и куда смотрит ----------
  T.aim = 0; T.rec = false; const lens = (dt) => {
    const n = T.n, h = n.headPos(), to = typeof T.look === 'function' ? T.look() : T.look, want = to ? yawTo(n.pos, to) : T.pan ?? n.body.yaw / DEG, sp = (T.busy === 'film' ? CAM.CHASE : to ? 150 : CAM.TURN) * dt, d = turn(T.aim, want); T.aim += Math.max(-sp, Math.min(sp, d)); const walking = !!T.goal; if (walking && !to) T.aim += turn(T.aim, n.body.yaw / DEG) * Math.min(1, dt * 5);
    const y = T.aim * DEG, s = Math.sin(y), c = Math.cos(y); if (!walking && !n.busy) n.turnTo(T.aim); cam.yaw = T.aim; cam.at = [h[0] + s * 0.4 + c * -0.06, n.pos[1] + CAM.HIGH, h[2] + c * 0.4 + s * 0.06]; cam.away = /^(react|call|dance)$/.test(T.busy ?? ''); cam.on = T.rec && !T.down && !cam.lost && g.now > T.blind; cam.ground = (n.pos[2] > 18 && n.pos[2] < 19.55 ? 0.1 : 0) + 0.03;
  };
  const arm = (on) => { if (T.armed === on) return; T.armed = on; T.n.pose(on ? 'phone' : null); };

  // ---------- день Тайлера: идёт, снимает, листает ----------
  let leg = 2, pan = -1, nap = false; N.leg = (k) => { leg = k; T.there = false; }; N.legNow = () => ((leg % ROUND.length) + ROUND.length) % ROUND.length;
  const round = () => {
    if (T.busy || T.goal || T.down || cam.lost) return; const R = ROUND[((leg % ROUND.length) + ROUND.length) % ROUND.length];
    if (!T.there) { T.rec = false; T.look = null; goTo(T, R.at, { speed: 1.35, sec: 12, done: () => { T.there = true; nap = false; pan = -1; T.pan = T.aim = R.pan[0]; T.rec = true; T.until = g.now + (N.keen?.() ? 14 : 7.5); arm(true); if (flat(T.n.pos, P.pos) < 9) say('tyler', line('intro'), 2.2); } }); arm(true); return; }
    if (N.keen?.() && !nap) { T.pan = R.pan[0] + Math.sin(g.now * 0.7) * 6; if (flat(T.n.pos, P.pos) < 8) T.until = Math.max(T.until, g.now + 1.5); if (g.now <= T.until) return; }      // дело про его кадр: камера почти стоит, за ней не надо бегать
    if (g.now > T.until) { if (!nap) { nap = true; T.rec = false; T.until = g.now + (N.keen?.() ? 1.6 : 4.2); T.n.mood('sad', 3); if (flat(T.n.pos, P.pos) < 7) say('tyler', line('scroll'), 2); return; } T.there = false; if (!N.keen?.()) leg++; return; }
    if (!nap) { const q = R.pan, k = Math.floor((1 - (T.until - g.now) / 7.5) * 3.99); if (k !== pan) { pan = k; T.pan = q[((k % q.length) + q.length) % q.length]; } }
  };
  N.home = () => { T.busy = null; T.goal = null; T.look = null; T.there = false; T.n.mood('calm').lookAt(null); E.n.lookAt(null).mood('calm'); }; N.swivel = () => {};
  /** Камера — на точку: шум, находка. */
  N.point = (at, sec = 3.4) => { if (T.busy || cam.lost || T.down) return false; T.busy = 'point'; stop(T); T.rec = true; arm(true); T.look = at; say('tyler', line('noise'), 1.7); g.after(sec, () => { if (T.busy === 'point') { T.look = null; T.busy = null; T.there = false; } }); return true; };
  N.calm = (id, why) => { const p = all[id]; if (p.busy === 'film') N.film(id, false); else if (p.busy === 'come' || p.busy === 'react' && why === 'shrug') N.home(); };

  // ---------- находка: подошёл, сказал, обвинил ----------
  N.stand = (at) => STAND.map((s) => { const d = flat(s, at); return { s, d: Math.abs(d - 1.5) + flat(s, T.n.pos) * 0.12 + (W.ray([s[0], 1.5, s[2]], [at[0], Math.max(at[1], 1), at[2]], { onlyStatic: true, glass: true }).clear ? 0 : 3) }; }).sort((a, b) => a.d - b.d)[0].s;
  N.come = (who, at, { run = false, there = null } = {}) => { const p = all[who]; p.busy = 'come'; if (who === 'earl') { p.n.lookAt(at).mood('surprised'); g.after(0.8, () => p.busy === 'come' && there?.()); return; } arm(true); p.n.mood('surprised'); T.look = null; T.rec = run; const s = N.stand(at); goTo(p, s, { run, speed: run ? 3 : 1.9, sec: 9, done: () => { if (p.busy !== 'come') return; T.look = at; T.rec = run; there?.(); } }); };
  /** Слова над находкой: сам, потом кого винит, потом ответ второго. */
  N.react = (who, at, d, { mood = 'surprised', play = 'gasp', sec = 4.2, then = null } = {}) => {
    const p = all[who], o = who === 'tyler' ? E : T, other = who === 'tyler' ? 'earl' : 'tyler'; p.busy = 'react'; p.n.mood(mood, sec).lookAt(at); if (play === 'gasp') p.n.play('think'); else p.n.play(play); say(who, L(d.find), 2.2);
    if (d.blame) g.after(2.3, () => { if (p.busy !== 'react') return; p.n.mood(who === 'tyler' ? 'suspicious' : 'angry', 2).play(d.reply ? 'point' : 'shrug'); if (d.reply) p.n.lookAt(() => o.n.headPos()); say(who, L(d.blame), 2); });
    if (d.reply) g.after(3.9, () => { if (o.down || o.busy && o.busy !== 'react' || flat(o.n.pos, P.pos) > 15) return; say(other, L(d.reply), 1.9); o.n.play('shrug'); });
    g.after(sec, () => { if (p.busy !== 'react') return; p.busy = null; p.n.lookAt(null).mood('calm'); if (who === 'tyler') N.home(); then?.(); });
  };
  N.dance = (sec) => { T.busy = 'dance'; stop(T); T.rec = false; T.look = null; T.n.mood('happy', sec); const end = g.now + sec, beat = () => { if (T.busy !== 'dance') return; if (g.now > end - 0.3) { N.home(); return; } T.n.play('dance'); g.after(1.1, beat); }; beat(); };
  N.film = (who, on) => { if (who !== 'tyler') return; if (on) { T.busy = 'film'; stop(T); T.look = () => P.pos; T.rec = true; arm(true); T.n.mood('surprised').lookAt('player'); say('tyler', line('film'), 1.7); g.audio.sfx('beep', { pos: T.n.headPos() }); } else { T.look = null; T.n.lookAt(null).mood('suspicious', 2); N.home(); } };
  /** Телефон пропал: ищет по карманам, снимать нечем. */
  N.lose = (on) => { cam.lost = on; stop(T); T.look = null; T.rec = false; arm(false); if (!on) { N.home(); return; } T.busy = 'lost'; let k = 0; const SPOTS = [[34.2, 0, 15.9], [31.7, 0, 13.4], [34.2, 0, 13.6], [30, 0, 16.9]], step = () => { if (T.busy !== 'lost') return; T.n.mood(k % 2 ? 'panic' : 'sad').play(k % 2 ? 'facepalm' : 'think'); if (flat(T.n.pos, P.pos) < 11) say('tyler', line('lost'), 2); goTo(T, SPOTS[k++ % 4], { speed: 2, sec: 7, done: () => g.after(1.6, step) }); }; step(); };
  /** Поскользнулся: едет и садится. */
  N.slip = (who, o) => { const p = all[who]; if (p.down) return; p.down = true; stop(p); p.n.slip(o); g.after(3.4, () => { p.down = false; }); };

  /** Кто видит луч: только объектив. Бежевые — глазами. */
  N.eyes = () => { const l = []; if (!T.down && g.now > T.blind) l.push({ id: 'tyler', k: cam.on && !P.hide ? cam.sees([P.pos[0], P.pos[1] + 0.85, P.pos[2]]) : 0 }); for (const id of ['agent_a', 'agent_b']) { const p = all[id]; if (p.on) l.push({ id, k: g.sees(id), agent: true }); } return l; };
  let hi = g.now + 9; const greet = () => { if (g.now < hi || P.hide || N.quiet?.() || !calm()) return; for (const p of [T, E]) if ((!p.busy || p === E && p.busy !== 'react') && !p.down && flat(p.n.pos, P.pos) < (p === E ? 4 : 3) && g.sees(p.n.id) > 0.4) { hi = g.now + 26; say(p.id, line(p === T ? 'hello' : 'earlHi'), 2.6); p.n.lookAt('player').mood(p === T ? 'happy' : 'suspicious', 2.4); g.after(2.6, () => !p.busy && p.n.lookAt(null)); return; } };
  T.aim = T.pan = ROUND[3].pan[0]; lens(0.001); g.onStep((dt) => { for (const p of Object.values(all)) walk(p); if (!N.still) { round(); greet(); } lens(dt); }); return N;
}
