/* src/ch2.js — глава 2, заправка: место, дела, люди, камера Тайлера и финал одним объектом для main.js. Дела — deeds2.js и mart.js, место — room2.js. */
import * as room from './room2.js';
import { createDeeds } from './deeds.js';
import { BOOK, DEEDS, FINAL } from './deeds2.js';
import { createPeople, NAME } from './people2.js';
import { createCamera } from './camera.js';
import { createMart } from './mart.js';
import { createFinale2 } from './finale2.js';
import { createNoise } from './noise2.js';
import { park } from './park.js';

export { NAME, room }; export const KEY = 'deeds2', MIDDLE = [31, 1, 15], SPOTS = { station: room.START, shop: { at: [30.95, 0, 17.0], yaw: 0 }, stock: { at: [32.2, 0, 9.7], yaw: 0 }, booth: { at: [37.6, 0, 19.6], yaw: -60 }, pumps: { at: [30.2, 0, 21.6], yaw: 180 }, desert2: room.DUMP };
const IDS = new Set([...Object.keys(SPOTS), ...DEEDS.map((d) => d.id === 'smash' ? 'shelves' : d.id), FINAL.id]); export const owns = (id) => IDS.has(id), real = (id) => (id === 'shelves' ? 'smash' : id);
export const places = () => [['station', 'Gas station', 'Заправка'], ['shop', 'Dusty’s Mart', 'Магазин'], ['stock', 'Storage', 'Склад'], ['booth', 'Phone booth', 'Будка'], ['pumps', 'Pumps', 'Колонки'], ...[...DEEDS, FINAL].map((d) => [d.id === 'smash' ? 'shelves' : d.id, ...d.title])].map(([id, en, ru], i) => ({ id, label: { en, ru }, group: i < 5 ? { en: 'Station', ru: 'Заправка' } : { en: 'Station: deeds', ru: 'Заправка: дела' } }));
/** on — глава начинается прямо с этого места; иначе едет спрятанной и не мешает дайнеру. */
export const load = async (g, { on }) => { const Pl = await g.world.place('assets/place/station', { on, skip: on ? [] : ['col_diner_body'] }); if (!on) park(Pl, true); return Pl; };
export async function create({ g, raw, beam, alarm, L, save, me }) {
  if (!raw.places.station) await load(raw, { on: true }); if (!document.querySelector('link[data-ch2]')) { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./station.css', import.meta.url).href }); l.dataset.ch2 = 1; document.head.append(l); }
  const D = createDeeds({ emit: g.emit, save, book: BOOK }), cam = createCamera({ g, L, me }), N = await createPeople({ g, L, cam, calm: () => alarm.mode === 'calm' && !(alarm.film > 0) }), X = createMart({ g, D, beam, people: N, alarm, cam, L }), C = { n: 2, key: KEY, place: 'station', room, D, X, N, cam, F: null, back: ['Stay out of Tyler’s shot when you beam', 'Светишь лучом — не стой у Тайлера в кадре'] };
  createNoise({ g, people: N, alarm, beam, deeds: D });
  C.finish = (o) => { if (C.F) return; X.boss = o.screen.boss; X.say = o.say; C.F = createFinale2({ g, D, mart: X, people: N, cam, beam, alarm, L, ...o }); };
  /** Вошли: двери магазина настежь, вещи прошлого места не мешают, Тайлер уже снимает. */
  C.enter = ({ boot = false, quick = false } = {}) => { if (boot && !quick) { g.player.teleport(room.START.at, room.START.yaw); g.player.pitch = room.START.pitch; } const Pl = raw.places.station; if (!boot) park(Pl, false); for (const id of ['shop_l', 'shop_r', 'stock']) { const d = g.W.prop(id); if (d && !d.on) g.W.use(d, true, 'world'); } N.show(true); N.leg(3); D.state.school = 2; X.enter?.(boot); };
  return C;
}
