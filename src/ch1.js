/* src/ch1.js — глава 1, дайнер: место, дела, люди и финал одним объектом для main.js. */
import * as room from './room.js';
import { createDeeds, DEEDS, FINAL } from './deeds.js';
import { createPeople, NAME } from './people.js';
import { createDiner } from './diner.js';
import { createFinale } from './finale.js';

export { NAME, room }; export const KEY = 'deeds', MIDDLE = [19.2, 1, 13.4], SPOTS = { door: room.START, kitchen: { at: [18.9, 0, 10.35], yaw: 90 }, desert: room.DUMP };
export const places = () => [['door', 'Front door', 'Вход'], ['kitchen', 'Kitchen', 'Кухня'], ['desert', 'Desert', 'Пустыня'], ...[...DEEDS, FINAL].map((d) => [d.id, ...d.title])].map(([id, en, ru], i) => ({ id, label: { en, ru }, group: i < 3 ? 'Diner' : 'Diner: deeds' }));
export async function create({ g, raw, beam, alarm, L, save }) {
  await raw.world.place('assets/place/diner', { props: { jukebox_1: { grab: false }, skull_1: { mass: 1.4, grab: 'one' } } });
  const D = createDeeds({ emit: g.emit, save }), N = await createPeople({ g, L }), X = createDiner({ g, D, beam, people: N, alarm, L }), C = { n: 1, key: KEY, place: 'diner', room, D, X, N, F: null, back: ['You’re back inside. Act like a customer', 'Ты снова внутри. Веди себя как клиент'] };
  C.finish = (o) => { if (C.F) return; X.boss = o.screen.boss; C.F = createFinale({ g, D, diner: X, people: N, beam, alarm, L, ...o }); };
  // уже сделанное — убрано со своих мест
  const S = D.state; for (const [id, list] of Object.entries({ gnome: ['gnome_1'], pies: ['dome_1', 'pie_cherry_1', 'pie_apple_1'], mug: ['mug_1', 'mug_new'] })) if (S.done.has(id)) for (const x of list) if (g.W.prop(x)) g.props.remove(x); for (const k of S.parts.get('pies') ?? []) { const x = k === 'dome' ? 'dome_1' : k; if (g.W.prop(x)) g.props.remove(x); } if (S.parts.get('micro')?.has('in') && !S.done.has('micro')) X.micro = 1; if (S.done.has('hat')) N.uncap();
  return C;
}
