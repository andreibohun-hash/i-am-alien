/* src/crowd.js — люди, общее для всех глав: тела из цеха, дорога, слова по очереди, двое в бежевом. Кто где ходит и что думает — people.js (дайнер), people2.js (заправка).
   Модель цеха подключается одной строкой: положил assets/people/<имя>.json + .glb — впиши имя в MADE. Пока её нет, стоит лепная фигура кита. */
import { parseGlb, modelOf } from '../kit/glb.js';

const MADE = ['donna', 'earl', 'earl_robe', 'agent_a', 'agent_b', 'tyler'];
export const AGENTS = {
  agent_a: { height: 1.92, radius: 0.2, voice: { pitch: 120, speed: 1 }, walk: 'stride', fov: 110, look: { top: '#d8c19a', pants: '#c2a67c', skin: '#e6b08f', hair: 'short', hairColor: '#9a8462', nose: 'long', collar: '#f2e6cf', shoes: '#9a7f58', wear: { head: 'beanie', face: 'glasses' } } },
  agent_b: { height: 1.62, radius: 0.27, voice: { pitch: 165, speed: 1.1 }, walk: 'bouncy', fov: 110, look: { top: '#d8c19a', pants: '#c2a67c', skin: '#c98b66', hair: 'bald', nose: 'wide', fat: 1.35, collar: '#f2e6cf', shoes: '#9a7f58', wear: { face: 'mustache' } } },
};
/** Что говорят бежевые: в любой главе. */
export const MESSY = [['What in the WORLD—', 'Да что ТВОРИТСЯ?!'], ['RACCOONS! HUNDREDS of ’em!', 'ЕНОТЫ! Их СОТНИ!'], ['Somebody call SOMEBODY!', 'Позвоните КОМУ-НИБУДЬ!']];
export const BEIGE = {
  enter: [['Good evening. We are… tourists.', 'Добрый вечер. Мы… туристы.'], ['Nobody move. Except to eat.', 'Никому не двигаться. Есть можно.']], seek: [['Smells like… toaster.', 'Пахнет… тостером.'], ['Here, spaceman…', 'Кис-кис-космос…'], ['Check under the pie.', 'Проверь под пирогом.'], ['Negative. That’s a napkin.', 'Нет. Это салфетка.']], leave: [['False alarm. Nice pie, though.', 'Ложная тревога. Но пирог хорош.'], ['Just a kid in a costume.', 'Просто ребёнок в костюме.']], got: ['Sir? Come with us, please.', 'Сэр? Пройдёмте с нами.'],
};
const FAR = [64, 0, 60], flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), pick = (l, k) => l[k % l.length], bodies = new Map();
let clips = null; const things = new Map();
/** room() → { OUT, DOOR, SEARCH } — откуда входят бежевые и где ищут. SAY — реплики главы. */
export async function createCrowd({ g, L, SAY, room, place, ids = [] }) {
  const all = {}, N = { all }, W = g.W, P = g.player, count = {}; N.line = (k) => L(pick(SAY[k] ?? BEIGE[k], count[k] = (count[k] ?? -1) + 1));
  clips ??= g.npc.clips('assets/anims/base').catch(() => {}); await clips; await Promise.all([...ids, 'agent_a', 'agent_b'].filter((id) => MADE.includes(id)).map((id) => g.npc.load('assets/people/' + id)));
  /** Вещь цеха из assets/models: сетка одним куском, центр — низ модели. */
  N.thing = async (name) => { if (!things.has(name)) things.set(name, fetch(`assets/models/${name}.glb`).then(async (r) => { if (!r.ok) throw new Error('нет ' + name); const m = parseGlb(await r.arrayBuffer(), name), M = modelOf(m, m.nodes.find((x) => x.mesh !== null)); await g.view.models.load(m); return M; })); const M = await things.get(name); W.lib.set('cex-' + name, M); return g.view.models.mesh(M); };
  /** Поставить человека. body — другое имя тела, если модель уже занята прошлой главой; model — другая модель того же человека. */
  N.add = (id, C, o = {}, more = {}) => {
    const key = more.body ?? id, agent = key.startsWith('agent'); let n = bodies.get(key); if (!n) { n = g.npc.add({ id: key, tag: agent ? 'agent' : 'person', height: C.height, radius: C.radius, voice: C.voice, walk: C.walk, fov: C.fov, auto: false, tough: 1e9, grab: false, yields: !agent, ...(MADE.includes(more.model ?? id) ? { model: more.model ?? id } : { look: C.look }), ...o }); bodies.set(key, n); }
    // голова цеховой модели — там, где она нарисована, а не там, где её ждёт лепная фигура: реплика, взгляд, снимок
    const p = all[id] = { id, n, agent, blind: 0, busy: null, ...more }; if (!n.head0) { const old = n.head0 = n.headPos; n.headPos = () => { const F = n.figure; if (!F?.sol || !F.def || n.lies?.()) return old(); const i = F.def.rest.ix.Head * 3, P3 = F.sol.P, b = n.body, s = Math.sin(b.yaw), c = Math.cos(b.yaw), x = P3[i], z = P3[i + 2] + 0.04; if (!(P3[i + 1] > 0.3)) return old(); return [b.pos[0] + x * c + z * s, b.pos[1] + P3[i + 1] + 0.1, b.pos[2] - x * s + z * c]; }; } n.lies = () => p.down; return p;
  };
  const A = Object.entries(AGENTS).map(([id, C], i) => { const was = bodies.has(id), p = N.add(id, C, { at: [FAR[0] + i * 2, 0, FAR[2]], yaw: 180, sight: 8 }); if (!was) p.n.show(false); return p; });
  const say = N.say = (id, text, sec) => all[id].n.say(text, sec), line = N.line;

  // ---------- дорога: идти и позвать, когда дошёл; не дошёл за срок — считаем, что дошёл ----------
  const goTo = N.goTo = (p, to, { run = false, speed, near = 0.35, sec = 9, done = null } = {}) => { p.goal = { to, near, till: g.now + sec, done, run, speed }; p.n.goTo(to, { run, speed, near }); };
  const stop = N.stop = (p) => { p.goal = null; if (!p.n.body.sits) p.n.stop(); };
  N.walk = (p) => { const G = p.goal; if (!G) return; if (flat(p.n.pos, G.to) < G.near + 0.25 || g.now > G.till) { stop(p); G.done?.(); } else if (!p.n.busy && g.now > (p.again ?? 0)) { p.again = g.now + 0.8; p.n.goTo(G.to, { run: G.run, speed: G.speed, near: G.near }); } };

  // ---------- двое в бежевом ----------
  N.enter = () => A.forEach((p, i) => { const { OUT, SEARCH } = room(); p.on = true; p.n.body.spec.place = place; p.n.teleport([OUT[0] + i * 0.7 - 0.3, 0, OUT[2] + i * 0.5], 180); p.n.show(true); p.n.mood('suspicious'); const path = SEARCH[p.id]; let k = 0; const next = () => { if (!p.on) return; const q = path[k++]; if (!q) { p.n.play('shrug'); return; } goTo(p, q, { speed: 2.6, sec: 4, done: () => { p.n.turnTo([40, -70, 150][k % 3]); g.after(0.75, next); } }); }; next(); g.after(i * 1.6 + 0.5, () => p.on && say(p.id, line(i ? 'seek' : 'enter'), 1.9)); g.after(i * 1.5 + 3.6, () => p.on && say(p.id, line('seek'), 1.9)); });
  N.leave = () => { const { OUT, DOOR } = room(); say('agent_a', line('leave'), 2); A.forEach((p, i) => { p.on = false; goTo(p, DOOR, { speed: 2.2, sec: 6, done: () => goTo(p, [OUT[0] + i, 0, OUT[2] + 2], { speed: 2.2, sec: 5, done: () => N.away(p) }) }); }); };
  N.away = (p) => { for (const q of p ? [p] : A) { q.on = false; q.goal = null; q.n.stop(); q.n.show(false); q.n.teleport([FAR[0] + (q === A[1] ? 2 : 0), 0, FAR[2]]); } };
  N.pounce = () => { for (const p of A) { p.on = false; stop(p); p.n.lookAt('player').turnTo('player'); } say('agent_a', L(BEIGE.got), 2); };

  /** Погром (mess.js): кто не занят — оборачивается на беспорядок и кричит; tier — 1…3. */
  N.gawk = (at, tier) => { let said = false; for (const p of Object.values(all)) { if (p.agent || p.down || p.gone || p.busy && p.busy !== 'sit' || flat(p.n.pos, at) > 14) continue; p.n.lookAt(at).mood(tier > 1 ? 'panic' : 'surprised', 2.2); if (!p.n.body.sits) p.n.turnTo(Math.atan2(at[0] - p.n.pos[0], at[2] - p.n.pos[2]) * 180 / Math.PI).play(tier > 1 ? 'panic' : 'gasp'); else p.n.play('think'); if (!said) { said = true; say(p.id, L(MESSY[Math.min(3, tier) - 1]), 1.9); } g.after(2.3, () => { if (!p.busy) p.n.lookAt(null); }); } };
  /** Игрок видит его лицо: в кадре и не заслонён. */
  N.seen = (id) => { const h = all[id].n.headPos(), e = W.eye(), d = W.dir(), v = h.map((x, i) => x - e[i]), D1 = Math.hypot(...v); if (D1 > (N.far ?? 13) || (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / D1 < Math.cos(0.56)) return false; const r = W.ray(e, h, { onlyStatic: true, glass: true }); return r.clear || Math.hypot(r.pos[0] - h[0], r.pos[1] - h[1], r.pos[2] - h[2]) < 0.45; };
  void P; return N;
}
