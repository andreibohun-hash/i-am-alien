/* src/ch3.js — глава 3, ферма ночью: место, дела, люди, Бетси и финал одним объектом для main.js. Дела — deeds3.js и farm.js, место — room3.js. */
import * as room from './room3.js';
import { createDeeds } from './deeds.js';
import { BOOK, DEEDS, FINAL } from './deeds3.js';
import { createPeople, NAME } from './people3.js';
import { createHerd } from './herd.js';
import { createWheat } from './wheat.js';
import { createFarm } from './farm.js';
import { createFinale3 } from './finale3.js';
import { sounds3 } from './sound3.js';
import { BEAM } from './beam.js';
import { park } from './park.js';

export { NAME, room }; export const KEY = 'deeds3', MIDDLE = [104, 1, 15], MEANWHILE = ['Meanwhile, under a tarp…', 'А тем временем под брезентом…'];
export const SPOTS = { farm: room.START, pen: { at: [96.3, 0, 18.4], yaw: 0 }, barn: { at: [104, 0, 8.4], yaw: 0 }, porch: { at: [88, 0, 12.4], yaw: 0 }, wheat: { at: [94.5, 0, 17.8], yaw: 150 } };
const IDS = new Set([...Object.keys(SPOTS), ...DEEDS.map((d) => (d.id === 'smash' ? 'hay' : d.id)), FINAL.id, 'scarecrow', 'farmbell']), ALIAS = { hay: 'smash', scarecrow: 'still', farmbell: 'bell' }, TAKEN = new Set(['still', 'bell']);
/** Имена still и bell есть и в прошлых главах: в читах у фермы они свои. */
export const owns = (id) => IDS.has(id) && !TAKEN.has(id), real = (id) => ALIAS[id] ?? id; const cheat = (id) => Object.keys(ALIAS).find((k) => ALIAS[k] === id) ?? id;
export const places = () => [['farm', 'Farm', 'Ферма'], ['pen', 'Bessie’s pen', 'Загон'], ['barn', 'Barn', 'Амбар'], ['porch', 'Porch', 'Крыльцо'], ['wheat', 'Wheat', 'Пшеница'], ...[...DEEDS, FINAL].map((d) => [cheat(d.id), ...d.title])].map(([id, en, ru], i) => ({ id, label: { en, ru }, group: i < 5 ? { en: 'Farm', ru: 'Ферма' } : { en: 'Farm: deeds', ru: 'Ферма: дела' } }));
export const load = async (g, { on }) => { const Pl = await g.world.place('assets/place/farm', { on }); if (!on) park(Pl, true); return Pl; };
/** С третьей главы луч сильнее: стог — по силам. */
export const POWER = { MASS: 25, BIG: 1.1 };
export async function create({ g, raw, beam, alarm, L, save, me }) {
  if (!raw.places.farm) await load(raw, { on: true }); if (!document.querySelector('link[data-ch3]')) { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./farm.css', import.meta.url).href }); l.dataset.ch3 = 1; document.head.append(l); }
  sounds3(g.audio); const D = createDeeds({ emit: g.emit, save, book: BOOK }), N = await createPeople({ g, L, calm: () => alarm.mode === 'calm' && !(alarm.film > 0) }), H = await createHerd({ g }), W = createWheat({ g }), X = await createFarm({ g, D, beam, people: N, alarm, herd: H, wheat: W, L }), C = { n: 3, key: KEY, place: 'farm', room, D, X, N, F: null, herd: H, back: ['Your beam pulls his torch. Hide behind the cow', 'Луч тянет к себе фонарь. Прячься за корову'] }; X.stage(false);
  C.finish = (o) => { if (C.F) return; X.boss = o.screen.boss; X.say = o.say; C.F = createFinale3({ g, D, farm: X, people: N, herd: H, beam, alarm, L, ...o }); };
  C.enter = ({ boot = false, quick = false } = {}) => { if (boot && !quick) { g.player.teleport(room.START.at, room.START.yaw); g.player.pitch = room.START.pitch; } if (!boot) park(raw.places.farm, false); Object.assign(BEAM, POWER); g.player.strength = 9; N.show(true); X.stage(true); D.state.school = 2; X.restore(); N.leg(1); if (!D.state.done.size && !quick) g.after(1.2, () => g.player.enabled && o0?.boss(L(['Dark. Good. Something here says MOO. Find out WHY.', 'Темно. Хорошо. Кто-то тут говорит МУ. Узнай ЗАЧЕМ.']), 4.2)); }; let o0 = null; const fin = C.finish; C.finish = (o) => { o0 = o.screen; fin(o); }; void me;
  // ветряк на краю поля крутится сам: сетка места неподвижна, поэтому поворачиваем её матрицу вокруг оси лопастей
  { const { THREE } = g, hub = new THREE.Vector3(96.9, 9.75, -4.55), axis = new THREE.Vector3(Math.sin(0.349), 0, Math.cos(0.349)), m = new THREE.Matrix4(), q = new THREE.Vector3(); let fan = null, base = null, a = 0, look = 0; g.onFrame((dt) => { if (!fan) { if (g.now < look) return; look = g.now + 2; fan = g.view.scene.getObjectByName('far_fan_smooth') ?? null; if (!fan) return; base = fan.matrix.clone(); } a += Math.min(0.05, dt) * 0.7; q.copy(hub).applyMatrix4(m.makeRotationAxis(axis, a)); m.setPosition(hub.x - q.x, hub.y - q.y, hub.z - q.z); fan.matrix.multiplyMatrices(m, base); fan.matrixWorldNeedsUpdate = true; }); }
  return C;
}
