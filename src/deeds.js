/* src/deeds.js — дела Зиба: данные и правила. Чистый модуль: ни DOM, ни three.js — годится тестам и симулятору.
   Шкала «Samples» идёт от 0 к 100. Дело даёт cost; увидел, как люди это нашли, — ещё половину. Поймали — бежевые забирают TAKEN, сами дела целы.
   Новое дело — строка в DEEDS плюс его «руки» в src/diner.js (HANDS). Координаты — метры места assets/place/diner. */

/** id · cost · n — сколько раз · rep — повторы: крупный счётчик у вещи · who — кто находит · at — где · stand — куда встаёт нашедший · loud — грохот: человек идёт смотреть, пора прятаться · hint — что дальше · find — что скажет · seek — путь ищет сам игрок (seek.js); таких не меньше трёх, и не первыми. */
export const DEEDS = [
  { id: 'smash', cost: 6, n: 3, rep: true, each: 2, loud: true, who: 'donna', title: ['Yank 3 big shelves', 'Сорви лучом 3 большие полки'], hint: ['One beam. The whole shelf', 'Один луч — вся полка'], find: ['EARL! What did you DO?!', 'ЭРЛ! Ты что НАТВОРИЛ?!'], other: ['I ain’t even moved!', 'Да я сижу!'] },
  { id: 'mug', cost: 5, n: 2, who: 'earl', at: [19.38, 1, 13.46], title: ['Steal Earl’s coffee. Twice', 'Утащи кофе Эрла. Дважды'], hint: ['The mug next to his elbow', 'Кружка у его локтя'], next: ['Donna refills it. Steal it again', 'Донна нальёт новый. Утащи и его'], find: ['I was DRINKIN’ that.', 'Я его ПИЛ вообще-то.'] },
  { id: 'hat', cost: 5, n: 1, who: 'earl', at: [19.2, 1.7, 14], title: ['Beam up the leader’s hat', 'Забери шляпу их вождя'], hint: ['Take it and flick it up', 'Сними и подкинь вверх'], find: ['My HEAD is cold! Who took—', 'Голове ХОЛОДНО! Кто взял…'] },
  { id: 'bell', cost: 4, n: 1, who: 'donna', at: [15.75, 0.97, 13.4], title: ['Send the bell flying', 'Запусти звонок в полёт'], hint: ['By the till. Hold it and FLICK', 'У кассы. Держи и ВЗМАХНИ'], find: ['Comin’! …Hello?', 'Иду-иду! …Эй?'] },
  { id: 'juke', cost: 5, n: 1, who: 'donna', at: [25.45, 0.95, 14.72], title: ['Wake the glowing robot', 'Разбуди светящегося робота'], hint: ['Hold the beam on the jukebox', 'Держи луч на музыкальном автомате'], find: ['Ooh! That’s my SONG!', 'О! Моя ПЕСНЯ!'], seek: { hint: ['It glows. It SNORES. Find it', 'Светится. ХРАПИТ. Найди'], sfx: 'snore', who: 'donna', verb: ['Wake up!', 'Подъём!'], says: [['Somebody wake that thing up.', 'Разбудите уже эту штуку.'], ['It only needs a good poke.', 'Его бы ткнуть как следует.']], nudge: ['The snoring, Zib. Follow the snoring.', 'Храп, Зиб. Иди на храп.'], lures: [{ p: 'gumball_1', say: ['Candy robot. Too sweet to fight.', 'Конфетный робот. Слишком сладкий.'] }, { at: [16.5, 1.1, 9.75], say: ['It hums. It is COLD inside. Not him.', 'Гудит. Внутри ХОЛОД. Не он.'] }, { p: 'boombox_1', say: ['This is the robot’s BABY.', 'Это ДЕТЁНЫШ робота.'] }] } },
  { id: 'pies', cost: 6, n: 3, rep: true, whole: true, who: 'donna', at: [19.72, 1.1, 13.24], title: ['Free the pies from the dome', 'Освободи пироги из-под купола'], hint: ['Lift the dome, then SWEEP', 'Сними купол и СМАХНИ'], find: ['My PIES! …EARL.', 'Мои ПИРОГИ! …ЭРЛ.'] },
  { id: 'gnome', cost: 5, n: 1, who: 'donna', at: [21.88, 2.3, 11.64], title: ['Abduct Gary', 'Похить Гэри'], hint: ['The little bearded one, top shelf', 'Маленький бородатый, верхняя полка'], find: ['GARY?! They took GARY!', 'ГЭРИ?! Они забрали ГЭРИ!'], seek: { hint: ['He giggles. Donna keeps peeking', 'Хихикает. Донна косится на него'], sfx: 'giggle', who: 'donna', verb: ['Gary?', 'Гэри?'], says: [['You stay put, Gary.', 'Сиди смирно, Гэри.'], ['Gary sees everything from up there.', 'Гэри оттуда всё видно.']], nudge: ['Look where the apron looks, Zib.', 'Смотри, куда смотрит фартук, Зиб.'], lures: [{ p: 'gnome_window', say: ['That is LARRY. Gary lives HIGHER.', 'Это ЛАРРИ. Гэри живёт ВЫШЕ.'] }, { p: 'trophy_1', say: ['Golden. Shiny. No beard.', 'Золотой. Блестит. Бороды нет.'] }, { p: 'duck_1', sfx: 'squeak', say: ['A duck. Nice try, Gary.', 'Утка. Хитро, Гэри.'] }] } },
  { id: 'micro', cost: 8, n: 2, loud: true, who: 'donna', at: [17.45, 1.05, 11.2], title: ['Cook a fork', 'Свари вилку'], hint: ['A fork: on the counter', 'Вилка — на стойке'], hold: ['Into the kitchen microwave', 'В микроволновку на кухне'], find: ['That was the GOOD microwave.', 'Это была ХОРОШАЯ микроволновка.'], seek: { hint: ['Now find the box that COOKS', 'Теперь найди ящик, который ВАРИТ'], sfx: 'beep', who: 'donna', verb: ['Cook it!', 'Вари!'], says: [['Nobody touch my microwave!', 'Микроволновку не трогать!'], ['Is something beepin’ back there?', 'Там что-то пищит?']], nudge: ['It beeps, Zib. In the kitchen.', 'Она пищит, Зиб. На кухне.'], lures: [{ p: 'toaster_1', sfx: 'zap', say: ['It bit the fork. Toaster: 1, Zib: 0.', 'Укусил вилку. Тостер: 1, Зиб: 0.'] }, { at: [16.5, 1.1, 9.75], say: ['The fork got COLDER. Wrong way.', 'Вилка стала ХОЛОДНЕЕ. Не туда.'] }, { p: 'gumball_1', say: ['It wants a coin. Not cutlery.', 'Ему нужна монета. Не вилка.'] }] } },
  { id: 'spin', cost: 6, n: 1, who: 'earl', at: [19.2, 1.15, 14.02], title: ['Spin the big human', 'Раскрути большого человека'], hint: ['Hold the beam on Earl', 'Держи луч на Эрле'], find: ['Who… which one of you did that?', 'Кто… кто из вас двоих?'] },
  { id: 'ketchup', cost: 6, n: 1, loud: true, who: 'donna', at: [19.2, 2.35, 11.55], title: ['Paint the menu with ketchup', 'Разрисуй меню кетчупом'], hint: ['Take a red bottle', 'Возьми красную бутылку'], hold: ['Flick it at the menu board', 'Взмахом — в доску с меню'], find: ['BLOOD! …Oh. Ketchup.', 'КРОВЬ! …А. Кетчуп.'] },
  { id: 'till', cost: 6, n: 5, rep: true, loud: true, who: 'donna', at: [15.2, 1.15, 13.45], title: ['Milk the money machine', 'Подои денежную машину'], hint: ['The till. Hold it and SHAKE', 'Касса. Держи и ТРЯСИ'], find: ['We had FOUR dollars!', 'У нас было ЧЕТЫРЕ доллара!'] },
  { id: 'skull', cost: 8, n: 1, who: 'earl', at: [25.85, 2.5, 15.75], title: ['Show Earl his ancestor', 'Покажи Эрлу его предка'], hint: ['The skull on the wall', 'Череп на стене'], hold: ['Float it right up to Earl', 'Поднеси его прямо к Эрлу'], find: ['G-G-GRANDPA?!', 'Д-Д-ДЕДУШКА?!'] },
];
export const FINAL = { id: 'counter', need: 10, at: [19.5, 0.9, 13.5], title: ['TAKE THE WHOLE COUNTER', 'ЗАБЕРИ ВСЮ СТОЙКУ'], hint: ['Stools too. Jukebox too. Hold it', 'И табуреты. И автомат. Держи луч'], ask: ['Take the whole counter now', 'Забирай всю стойку сейчас'], take: ['Take the counter', 'Забрать стойку'] };
export const START = 4;       // % за каждый из двух шагов урока: сорвал стол, увидел, как нашли
export const CAP = 94, NIGH = 88, BIG = 45;      // % : выше CAP — только финалом; с NIGH финал открыт; с BIG карточка финала видна, с замком
export const TAKEN = 5;       // % забирают бежевые
export const MESS = 25;       // % : столько за главу можно набрать погромом, без карточек (mess.js)
export const SLOTS = 4;       // карточек в раскрытом списке
/** Глава целиком: её дела, финал и числа шкалы. Вторая — deeds2.js. */
export const BOOK = { n: 1, DEEDS, FINAL, START, CAP, NIGH, BIG, TAKEN, MESS };
export const byId = (id) => DEEDS.find((d) => d.id === id) ?? (id === FINAL.id ? FINAL : null);
export const SEEN = (d) => Math.ceil(d.cost / 2);

/** emit(kind, data): samples { v, d, why } · deed.step { id, n, of } · deed.done { id } · deed.seen { id } · final.ready · won. */
export function createDeeds({ emit = () => {}, save = {}, book = BOOK } = {}) {
  const { DEEDS, FINAL, START, CAP, NIGH, TAKEN, MESS } = book, byId = (id) => DEEDS.find((d) => d.id === id) ?? (id === FINAL.id ? FINAL : null);
  const S = { v: save.v ?? 0, done: new Set(save.done ?? []), seen: new Set(save.seen ?? []), parts: new Map(Object.entries(save.parts ?? {}).map(([k, a]) => [k, new Set(a)])), wait: [...(save.wait ?? [])], school: save.school ?? 0, air: save.air ?? 0, mess: save.mess ?? 0, caught: save.caught ?? 0, photos: save.photos ?? 0, won: !!save.won, told: false, all: false, more: save.more ?? null, pick: null, best: save.best ?? null }, D = { state: S, book, list: DEEDS, final: FINAL, byId };
  const gain = (d, why) => { const was = S.v; S.v = Math.min(why === FINAL.id ? 100 : CAP, Math.max(0, S.v + d)); emit('samples', { v: S.v, d: S.v - was, why }); tell(); return S.v - was; };
  const tell = () => { if (!S.told && !S.won && D.ready()) { S.told = true; emit('final.ready', {}); } };
  D.count = (id) => S.parts.get(id)?.size ?? 0;
  D.ready = () => !S.won && (S.all || S.v >= NIGH || S.done.size >= FINAL.need);
  /** Сделан шаг дела; key — какая именно вещь, дважды не считается. */
  D.step = (id, key) => {
    const d = byId(id); if (!d || !d.n || S.done.has(id) || S.won) return false; const set = S.parts.get(id) ?? new Set(), k = String(key ?? set.size); if (set.has(k)) return false; set.add(k); S.parts.set(id, set); S.pick = id;
    emit('deed.step', { id, n: set.size, of: d.n }); if (set.size >= d.n) D.finish(id); else if (d.each) gain(d.each, id + ':part'); return true;
  };
  D.finish = (id) => { const d = byId(id); if (!d || S.done.has(id)) return false; S.done.add(id); S.wait.push(id); if (S.pick === id) S.pick = null; emit('deed.done', { id, n: S.done.size }); gain(d.cost - (d.each ?? 0) * (d.n - 1), id); return true; };
  /** Дело нашли; saw — игрок видел это своими глазами. */
  D.found = (id, saw) => { S.wait = S.wait.filter((x) => x !== id); if (!saw || S.seen.has(id) || !S.done.has(id)) return false; S.seen.add(id); S.best ??= id; emit('deed.seen', { id }); gain(SEEN(byId(id)), 'seen'); return true; };
  D.fresh = () => S.wait.at(-1) ?? null;
  /** Урок: 1 — сорвал первый стол, 2 — увидел, как нашли. */
  D.school = (k) => { if (S.school >= k) return false; S.school = k; gain(START, 'school'); return true; };
  /** Ещё n вещей в воздухе: для итога главы. */
  D.air = (n) => { S.air += n; };
  /** Серия погрома заплатила pct % → сколько зачтено: за главу не больше MESS. */
  D.messLeft = () => Math.max(0, Math.min(MESS - S.mess, S.won ? 0 : CAP - S.v)); D.mess = (pct) => { const d = Math.min(pct, D.messLeft()); if (!(d > 0)) return 0; S.mess += d; gain(d, 'mess'); return d; };
  D.caught = () => { S.caught++; const d = Math.min(TAKEN, S.v); gain(-d, 'caught'); return d; };
  /** Открытые карточки, главная первой: выбранная → начатая → по порядку. */
  D.open = () => { const l = DEEDS.filter((d) => !S.done.has(d.id)), hot = l.find((d) => d.id === S.pick) ?? l.find((d) => D.count(d.id) > 0) ?? l[0]; return hot ? [hot, ...l.filter((d) => d !== hot)] : []; };
  /** Весь список закрыт — тарелка золотая. */
  D.gold = () => S.done.size === DEEDS.length;
  D.pick = (id) => { S.pick = id; };
  D.win = () => { if (S.won) return false; S.won = true; gain(100, FINAL.id); emit('won', {}); return true; };
  D.set = (v) => { S.v = v; gain(0, 'cheat'); }; D.unlock = (on) => { S.all = on; tell(); };
  D.save = () => ({ v: S.v, done: [...S.done], seen: [...S.seen], parts: Object.fromEntries([...S.parts].map(([k, s]) => [k, [...s]])), wait: S.wait, school: S.school, air: S.air, mess: S.mess, more: S.more, caught: S.caught, photos: S.photos, won: S.won, best: S.best });
  return D;
}
