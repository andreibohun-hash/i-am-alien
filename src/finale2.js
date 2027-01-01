/* src/finale2.js — конец главы 2: буквы вывески EAT меняются местами за пальцем, по дороге выходят ATE и ETA; сложилось TEA — слово уходит в тарелку. Тайлер снял всё. На фронтальную камеру. */
import { EARL } from './room2.js';

const SLOT = [19.4, 21, 22.6], Z = 17.47, STAND = [21, 0, 23.4], UP = 5.2, SAY = {
  ATE: ['earl', ['Already did.', 'Уже поел.']], ETA: ['tyler', ['ETA?! WHO’S ARRIVING?!', 'ETA?! КТО ПРИБЫВАЕТ?!']], TAE: ['tyler', ['Tae? …I don’t speak roof.', 'Тэ? …Я по-крышному не говорю.']], AET: ['earl', ['That ain’t a word. I know four.', 'Нет такого слова. Я знаю четыре.']], EAT: ['earl', ['Now yer talkin’.', 'Вот это дело.']],
};
export function createFinale2({ g, D, mart: X, people: N, cam, beam: Y, alarm, L, screen, sound, danger, cross }) {
  const { THREE, W, player: P, fx, audio: A, view } = g, F = { on: false, word: 'EAT' }, root = g.hud.root, wait = (s) => new Promise((ok) => g.after(s, ok)), T = N.all.tyler, E = N.all.earl, steer = X.steer, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  g.on('final.ready', () => { screen.boss(L(['Zib. That sign is ordering us to EAT. Rude. Fix it.', 'Зиб. Вывеска приказывает ЕСТЬ. Грубо. Исправь.']), 4.5); if (!D.state.more) D.pick('tea'); });

  // ---------- буквы: каждая знает своё место в слове ----------
  const GOAL = ['t', 'e', 'a'], l = ['e', 'a', 't'].map((id) => { const p = W.prop('letter-' + id); return { id, p, x: 0, lift: 0, y: p ? p.pos[1] : 4, q: p ? [...p.q] : [0, 0, 0, 1] }; }); l.forEach((o, i) => { o.x = SLOT[i]; o.at = i; }); let hush = 0, pick = null, moved = 0, tick = 0;
  const spell = () => [...l].sort((a, b) => a.at - b.at).map((o) => o.id).join('').toUpperCase(), c = (o) => [o.x, o.y + 0.62 + o.lift, Z + 0.1], ok = () => F.word === 'TEA';
  /** Куда упирается взгляд на линии букв. */
  const aimX = () => { const e = W.eye(), d = W.dir(); return d[2] < -0.05 ? e[0] + d[0] * (Z - e[2]) / d[2] : 21; };
  const next = () => ok() ? l[0] : l.find((o) => o.id === 't' && o.at !== 0) ?? l.find((o) => o.id === 'e' && o.at !== 1) ?? l[1];
  const react = () => { const s = SAY[F.word]; if (!s) return; N.say(s[0], L(s[1]), 1.9); };
  const place = (dt) => { for (const o of l) { const held = o === pick, to = held ? Math.max(SLOT[0] - 0.5, Math.min(SLOT[2] + 0.5, aimX())) : SLOT[o.at], k = Math.min(1, dt * (held ? 9 : 8)); o.x += (to - o.x) * k; o.lift += ((held ? 0.55 : 0) - o.lift) * Math.min(1, dt * 9); if (o.p && W.props.includes(o.p)) W.move(o.p, [o.x, o.y + o.lift, Z + (held ? 0.5 : 0)], o.q); } };
  const drag = (dt) => {
    if (!pick) { if (X.hold.t < 0.34) return; const x = aimX(), m = [...l].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; pick = m; moved = 0; A.sfx('beam', { vol: 0.7, pitch: 0.8 }); g.hands.gesture('take', { sec: 0.6 }); }
    const to = SLOT[GOAL.indexOf(pick.id)]; if (g.now > hush) steer.glide([to + Math.sign(to - 21) * 0.35, 4.9, Z], dt, 0.15); Y.ray(() => pick && c(pick), 0.7, 0.2); if (g.now > tick) { tick = g.now + 0.18; A.sfx('hum2', { pos: c(pick), pitch: 0.7, vol: 0.6 }); fx.shake(0.05); }
    for (const o of l) if (o !== pick && Math.abs(o.at - pick.at) === 1 && (o.at > pick.at ? pick.x > SLOT[o.at] - 0.55 : pick.x < SLOT[o.at] + 0.55)) { const a = o.at; o.at = pick.at; pick.at = a; moved++; hush = g.now + 1.3; F.word = spell(); A.sfx('thud', { pos: c(o) }); fx.shake(0.25); fx.burst(c(o), 'spark', { n: 8 }); react(); if (ok()) { X.hold = null; drop(); g.after(0.5, () => F.run()); } break; }
  };
  const drop = () => { if (!pick) return; pick = null; A.sfx('thud', { vol: 0.8 }); };
  X.HANDS.tea = {
    spot: () => (D.ready() && !X.asking?.() && !F.on && !ok() ? { id: 'letters', at: c(next()), held: true, own: true, through: true, label: ['HOLD & drag', 'ДЕРЖИ и тащи'], icon: 'turn', hold: 30, r: 7, tick: (k, dt) => drag(dt), do: () => drop() } : null),
    guide: () => ({ to: [STAND[0], 1.2, STAND[2]], room: 1.6, glow: [c(next())], text: [`${F.word} → TEA. Drag the letters`, `${F.word} → TEA. Тащи буквы`] }),
  };

  // ---------- тарелка ----------
  let disc = null, model = null, lift = null; F.load = () => N.thing('saucer').then((m) => { model = m; }).catch(() => {});
  const ship = () => { if (disc) return disc; disc = new THREE.Group(); const eye = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9b0ff').multiplyScalar(1.9), fog: false })); eye.rotation.x = Math.PI / 2; if (model) { model.scale.setScalar(2.2); model.position.y = -1.1; eye.position.y = -1.14; disc.add(model); } else disc.add(new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 12).scale(1, 0.24, 1), new THREE.MeshStandardMaterial({ color: '#8f9bc4', metalness: 0.5, roughness: 0.4, emissive: '#2b2350' }))); disc.add(eye); disc.traverse((o) => { o.frustumCulled = false; }); view.scene.add(disc); return disc; };
  F.step = (dt) => {
    if (!F.on && D.ready()) { if (pick && !X.hold) drop(); if (pick || l.some((o) => Math.abs(o.x - SLOT[o.at]) > 0.005 || o.lift > 0.005)) place(dt); } if (!lift) return;
    const t = g.now - lift.at, sh = ship(), come = Math.min(1, t / 1.6), e = 1 - (1 - come) ** 3, go = Math.max(0, t - lift.go), y = UP + 4.6 + (1 - e) * 16 + Math.sin(t * 1.5) * 0.18 + go * go * 1.9; sh.visible = true; sh.position.set(21 + go * go * 1.2, y, 15.6 - (1 - e) * 8 - go * go * 2.6); sh.rotation.y += dt * (0.8 + go * 2); sh.rotation.x = Math.min(0.4, go * 0.25);
    const up = Math.max(0, t - 2), k = Math.min(1, up / 3); for (const o of l) { if (!o.p || !W.props.includes(o.p)) continue; const i = o.at - 1, h = k * k * (3 - 2 * k), x = 21 + i * (1.6 + 0.1 * Math.sin(t * 2 + i)) * (1 - h * 0.35) + go * go * 1.2; W.move(o.p, [x, o.y + h * (y - 2.9 - o.y) + Math.sin(t * 3 + i * 2) * 0.08 * Math.min(1, up) + (up < 0.01 ? Math.sin(t * 40) * 0.02 * e : 0), Z + (sh.position.z + 0.6 - Z) * h], o.q); }
    const w = W.eye(), q = [sh.position.x, lift.look ?? 5, sh.position.z]; if (t > 0.2) { const Yw = Math.atan2(-(21 - w[0]), -(Z - w[2])), p1 = Math.min(0.62, Math.atan2((t < 2 ? 5.2 : y - 1.8) - w[1], Math.hypot(q[0] - w[0], q[2] - w[2]))); P.yaw += Math.atan2(Math.sin(Yw - P.yaw), Math.cos(Yw - P.yaw)) * Math.min(1, dt * 4); P.pitch += (p1 - P.pitch) * Math.min(1, dt * 3); }
  };
  F.run = async () => {
    if (F.on) return; F.on = true; X.off = true; N.still = true; alarm.reset(); danger.reset(); P.enabled = false; if (P.held) W.drop({ soft: true }); root.classList.add('show'); sound.hold = true; A.music(null); A.sfx('task'); for (const o of l) fx.burst(c(o), 'stars', { n: 12, color: '#fff0a0' });
    cam.lost = false; N.stop(T); T.busy = 'final'; T.rec = true; T.blind = 0; T.n.teleport([23.2, 0, 20.6], 190); T.look = () => [21, 5, Z]; T.n.pose('phone').mood('surprised'); await wait(0.5); N.say('tyler', L(['TEA?! It’s a SIGN! …From a SIGN!', 'TEA?! Это ЗНАК! …От ВЫВЕСКИ!']), 2.2); await wait(1.3);
    A.sfx('mega', { vol: 1.3 }); g.hands.gesture('blast', { sec: 2 }); lift = { at: g.now, go: 1e9 }; await wait(1.5); Y.pillar([21, 0, Z], { r: 2.6, sec: 7, y0: 3.9, y1: UP + 3.6 }); fx.shake(0.9); A.sfx('crack2', { vol: 1.4 }); for (let i = 0; i < 7; i++) fx.burst([18.6 + i * 0.8, 4, Z], 'poof', { n: 7 }); await wait(0.9); E.n.lookAt(() => [21, 7, 17]).mood('surprised'); N.say('earl', L(['There goes lunch.', 'Прощай, обед.']), 2); await wait(2.2); N.say('tyler', L(['I GOT IT! ALL OF IT! I’M FAMOUS!', 'СНЯЛ! ВСЁ СНЯЛ! Я ЗВЕЗДА!']), 2.4); await wait(1.3); lift.go = g.now - lift.at; A.sfx('whee', { vol: 1.3 }); await wait(2.4);
    lift = null; ship().visible = false; for (const o of l) if (o.p && W.props.includes(o.p)) g.props.remove(o.p);
    // проверяет запись: там он сам
    const h = T.n.headPos(); P.yaw = Math.atan2(-(h[0] - P.pos[0]), -(h[2] - P.pos[2])); P.pitch = 0.16; T.look = null; T.rec = false; T.n.turnTo(Math.atan2(P.pos[0] - h[0], P.pos[2] - h[2]) * 180 / Math.PI); await wait(0.9); T.n.mood('surprised'); const a = T.aim * Math.PI / 180, url = await cam.shoot({ hero: false, from: [h[0] + Math.sin(a) * 0.62, h[1] - 0.14, h[2] + Math.cos(a) * 0.62], at: [h[0], h[1] + 0.02, h[2]], fov: 46 }); N.say('tyler', L(['…It was on SELFIE mode.', '…Снимала ФРОНТАЛКА.']), 2.6); await wait(1.4); T.n.mood('sad').play('facepalm'); await wait(1.5);
    D.win(); A.sfx('task'); fx.confetti(null, 60); await wait(0.9); screen.hush();
    const r = await g.hud.card({ title: L(D.gold?.() ? ['STATION: COLLECTED. ALL OF IT', 'ЗАПРАВКА: СОБРАНА. ВСЯ'] : ['STATION: COLLECTED', 'ЗАПРАВКА: СОБРАНА']), html: `<div class="wrap2"><div class="last"><img src="${url}"><em>${L(['“UFO!!!” · 9 minutes of this', '«НЛО!!!» · 9 минут вот этого'])}</em></div>` + screen.tally() + `</div><p>${L(['Next stop: the farm. It is dark there. Something says MOO.', 'Дальше — ферма. Там темно. И кто-то говорит МУ.'])}</p>`, buttons: [{ id: 'next', label: L(['To the farm', 'На ферму']) }, { id: 'stay', label: L(['Stay a bit', 'Ещё побуду']), kind: 'alt' }, { id: 'again', label: L(['Play again', 'Ещё раз']), kind: 'alt' }], cls: 'parch' });
    if (r === 'again') { F.again(); return; } root.classList.remove('show'); P.enabled = true; N.still = false; X.off = false; F.on = false; sound.hold = false; N.home(); if (r === 'next') { X.leave(); return; } screen.boss(L(['Earl’s pickup goes home tonight. So do you.', 'Пикап Эрла едет домой. И ты с ним.']), 4);
  };
  F.again = () => { g.save.patch({ deeds2: null, ch: 2 }); location.hash = ''; location.reload(); }; X.finale = F.run; X.leave = () => cross(3); void EARL; void flat; return F;
}
