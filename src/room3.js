/* src/room3.js — ферма числами: зоны рывка, укрытия, обход Эрла, точки дел. Метры места assets/place/farm; план участка — DESIGN.md, «Глава 3: место farm». */
const box = (id, name, x, y, z) => ({ id, name, x, y, z }), at = (x, z, yaw = 0, y = 0) => ({ at: [x, y, z], yaw }), H = ['Haystack', 'Стог'], B = ['Barn shelf', 'Полка в амбаре'];
/** Всё, что стоит в коробке, срывается одним рывком. */
export const SETS = [
  box('hay-1', H, [101.4, 103.8], [0, 1.7], [18.3, 20.5]), box('hay-2', H, [104.2, 106.6], [0, 1.7], [25.1, 27.3]), box('hay-3', H, [109.4, 111.8], [0, 1.7], [19.3, 21.5]),
  box('woodpile', ['Woodpile', 'Поленница'], [92.3, 94.1], [0, 1.2], [9.1, 9.9]), box('porch', ['Porch shelf', 'Полка на крыльце'], [88.8, 90.4], [0.1, 0.9], [8.9, 9.5]), box('cans', ['Milk cans', 'Бидоны'], [98.1, 100.7], [0, 0.9], [9.8, 10.5]),
  box('barn-low', B, [98.2, 98.9], [0.5, 1.05], [3, 8]), box('barn-high', B, [98.2, 98.9], [1.1, 1.7], [3, 8]), box('barn-tack', ['Workbench', 'Верстак'], [104.8, 107.2], [0.7, 1.5], [1.8, 2.5]), box('nests', ['Baskets', 'Корзины'], [112.1, 114.3], [0, 0.8], [16.5, 17.1]),
];
const hide = (id, at, look, exit, eye, label, front) => ({ id: 'f-' + id, at, look, exit, eye, label, front });
export const HIDES = [
  hide('barrel', [92.3, 0, 9.75], [95, 0.8, 15], [92.3, 0, 10.6], 0.8, ['Behind the barrel', 'За бочку'], { k: 'wood', side: 'left', color: '#8a6a44' }),
  hide('wood', [93.2, 0, 8.55], [95, 0.8, 14], [94.6, 0, 8.6], 0.85, ['Behind the woodpile', 'За поленницу'], { k: 'sofa', color: '#7a5a3a', top: 0.34 }),
  hide('barn', [108.5, 0, 2.3], [104, 0.9, 8], [107.9, 0, 3.3], 0.8, ['Into the hay', 'В сено'], { k: 'curtain', color: '#c79a3c' }),
  hide('cart', [110.9, 0, 9.0], [107, 0.6, 14], [110.9, 0, 10.4], 0.5, ['Under the cart', 'Под телегу'], { k: 'wood', side: 'right', color: '#7a5a3a' }),
  hide('trough', [93.5, 0, 14.6], [98, 0.8, 15], [94.3, 0, 15.1], 0.6, ['Behind the trough', 'За корыто'], { k: 'sofa', color: '#6a4f34', top: 0.36 }),
  hide('coop', [112.3, 0, 17.6], [107, 0.8, 20], [111.4, 0, 17.8], 0.75, ['Behind the baskets', 'За корзины'], { k: 'wood', side: 'right', color: '#8a6a44' }),
  hide('outhouse', [112, 0, 27.75], [108, 0.9, 22], [112, 0, 26.5], 1.0, ['Into the outhouse', 'В будку'], { k: 'wood', side: 'left', color: '#6a4f34' }),
  hide('wheat', [97.4, 0, 27.0], [103, 0.9, 22], [98.9, 0, 26.8], 0.95, ['Into the wheat', 'В пшеницу'], { k: 'curtain', color: '#c9a24a' }),
  hide('scare', [99.72, 0, 21.4], [104, 0.9, 21.4], [100.8, 0, 21.4], 1.05, ['Next to Frank', 'Рядом с Фрэнком'], { k: 'curtain', color: '#8a6a3a' }),
  hide('pickup', [116.2, 0.66, 22.4], [109, 0.9, 21], [114.6, 0, 22.9], 0.55, ['Into the pickup', 'В кузов'], { k: 'sofa', color: '#4fa084', top: 0.34 }),
];
/** Модели цеха, которые уже лежат в assets/models. Пришла новая — впиши имя: заглушка из простых деталей уступит ей место. */
export const MADE3 = ['scarecrow', 'chicken', 'tractor', 'cat', 'tv_old', 'antenna', 'tractor_key', 'egg_glow'];
export const START = { at: [113.9, 0, 23.4], yaw: 82, pitch: 0.03 }, BACK = { at: [104, 0, 15.6], yaw: 60 }, DUMP = { at: [112.5, 0, 25.2], yaw: 75, title: ['Thrown out by the road', 'Выставили на дорогу'], back: ['Sneak back in', 'Обратно на ферму'] }, DOOR = [115.6, 0, 24.8], OUT = [118.4, 0, 24.8];
export const AREA = { X: [80.6, 119.3], Z: [0.7, 29.3] }, TOP = 4.6;
export { inSet as inSet0 } from './room.js';
const zone = (p) => (p[0] > 98.1 && p[0] < 110 && p[2] < 9.5 ? 'barn' : p[0] > 93 && p[0] < 99.5 && p[2] > 11 && p[2] < 16.5 ? 'pen' : 'yard');
/** Укрытие за стеной — в обход. */
export const apart = (a, b) => { const x = zone(a), y = zone(b); return x === y ? 0 : x === 'barn' || y === 'barn' ? 5 : 3; };
export { zone };
/** Обход Эрла: где встаёт и куда светит (градусы, 0 — на +Z, 90 — на +X). */
export const ROUND = [
  { id: 'porch', at: [88, 0, 11.8], look: [20, 60, -10] }, { id: 'lane', at: [94.4, 0, 17.7], look: [0, 50, 160] }, { id: 'cans', at: [101, 0, 11.3], look: [150, 100, 200] }, { id: 'barn', at: [104, 0, 7.6], look: [180, 230, 140] },
  { id: 'coop', at: [110.3, 0, 11.4], look: [70, 30, 110] }, { id: 'field', at: [106, 0, 17.4], look: [0, -60, 40] },
];
export const STAND = [...ROUND.map((r) => r.at), [86.5, 0, 12.4], [90.6, 0, 11.6], [96.4, 0, 17.6], [100.9, 0, 17.4], [100.9, 0, 21.8], [99.2, 0, 24.2], [103.4, 0, 22.4], [107.6, 0, 22.6], [108.2, 0, 26.2], [112.6, 0, 22.4], [110.6, 0, 15.2], [111.2, 0, 13], [104, 0, 11], [102, 0, 4.5], [106.4, 0, 4.2], [97.8, 0, 17.8]];
export const SEARCH = { agent_a: [[112, 0, 22.6], [107, 0, 18], [103, 0, 15.8]], agent_b: [[109.6, 0, 24.6], [103, 0, 23.4], [100.9, 0, 18.6]] };
export const EARL = { chair: [84.2, 0, 9.5], yaw: 0 };
/** Круг на поле и само поле: колосья стоят здесь (wheat.js). */
export const RING = { at: [90, 0, 23.8], r: 4 }, FIELD = { x: [81.5, 98.4], z: [18.7, 28.9] };
/** Точки места: те же имена у spot_* в Blender. */
export const SPOT = {
  start: at(113.9, 23.4, -98), bessie: at(96.3, 13.4), gate: at(96.3, 17.4), moo: at(90, 23.8), key: at(85.4, 8.62, 0, 1.2), tv: at(88.6, 8.1, 0, 0.95), antenna: at(86.6, 8.2, 0, 4.3), antenna_from: at(86.6, 14, 180), paint: at(98.6, 5.4, 90, 0.95), bucket: at(99.9, 10.7), egg: at(112.8, 14, -90, 0.75),
  hens_1: at(110.4, 13.2, 40), hens_2: at(111.3, 13.9, -60), hens_3: at(110.7, 14.9, 120), hens_4: at(111.7, 15.5, 200), hens_5: at(109.9, 15.8, -20), cat: at(100.9, 12.2, 0, 0.95), milk: at(100.6, 14.6), scare: at(99.6, 20.2, 90, 0.2), scare_me: at(99.6, 21.4, 90), earl_chair: at(84.2, 9.5), plate: at(86.9, 9.5, 0, 0.75), tractor: at(107.5, 12.5), road: at(118.8, 24.8, -90), road_in: at(115, 24.8, -90), saucer: at(90, 23.8, 0, 9),
};
