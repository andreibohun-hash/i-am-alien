/* src/alarm.js — опасность, правила без картинки. Одна мысль: «луч на глазах у людей — они достают телефон».
   calm   — можно ходить у всех на виду: «милый костюм, малыш». Луч при свидетеле заполняет его телефон (film).
   look   — грохнуло или снимали: человек идёт смотреть. Увидит тебя — снимает. Спрятался или скрылся из виду — пожмёт плечами.
   beige  — снимок отправлен, идёт отсчёт. Правило одно: к нулю на виду — ловят всегда; спрятался — не ловят никогда.
   search — ищут, а ты в укрытии: пересидел — уезжают; вылез при них — оборачиваются: PEEK секунд нырнуть обратно, иначе поймали.
   Наказание — только после предупреждения, на которое можно ответить: оно на экране не меньше WARN секунд.
   Кто кого видит, решает вызывающий: tick({ dt, eyes: [{ id, k }], beam, hidden, there }). k — 0…1, насколько ясно видит. */
export const ALARM = {
  SEE: 0.3,                       // яснее этого — видит
  FILM: 3.8, LOOK: 2.6,           // с: за столько телефон дописывает, когда видел луч; когда пришёл на грохот и застал тебя
  GRACE: 2.6,                     // с после грохота: бежим прятаться, ещё не снимают
  FADE: 1.1,                      // с: не видит — съёмка стирается
  HUH: 2.2,                       // с: потерял из виду — идёт смотреть
  COME: 6, FIND: 3.1, MEH: 1.5,   // с: дольше не идёт; столько ругается над находкой; столько смотрит, если ничего не нашёл
  SURE: 0.3,                      // доля съёмки: меньше — «показалось», смотреть не идёт
  CALL: 4.5, SEARCH: 4.5, PEEK: 1.5,      // с: отсчёт; ищут; столько можно высунуться, пока они здесь
  WARN: 1.5,                      // с: меньше предупреждать нельзя (тест)
  REST: 35, GAP: 90,              // с: столько тишины после тревоги; от начала одной тревоги до начала следующей — не меньше
};
/** emit: doubt { id } · warn { who, at, why } · film { id } · film.off · snap { id } · find { who, deed } · clear { why } · beige { sec } · search · peek · beige.out · caught. */
export function createAlarm({ emit = () => {}, C = ALARM } = {}) {
  const A = { mode: 'calm', t: 0, film: 0, by: null, who: null, at: null, deed: null, arrived: false, rest: 0, grab: 0, safe: 0, off: false, nofail: false, clock: 0, since: 0, spare: false, excuse: null, n: 0 }; let lost = 0, top = 0;
  /** Тревога началась · кончилась. После неё тишина, и первое дело проходит даром: spare. */
  const start0 = () => { A.since = A.clock; A.n++; }; A.end = () => { A.rest = Math.max(A.rest, C.REST, C.GAP - (A.clock - A.since)); A.spare = true; }; A.ease = () => A.rest > 0 || A.spare; let doubt = 0;
  /** Сделано дело id: бесплатное потрачено, но и само оно тревоги не поднимет. */
  A.spend = (id) => { if (!A.spare) return; A.spare = false; A.excuse = id; A.rest = Math.max(A.rest, 3); };
  const go = (mode) => { A.mode = mode; A.t = 0; }, calm = (why) => { const was = A.mode; go('calm'); A.film = 0; A.by = A.who = A.deed = null; A.grab = 0; A.end(); emit('clear', { why, was }); };
  /** Грохот или найденное дело: who идёт к at. quiet — без беготни в укрытие (его не зовут, пока отдых). */
  A.noise = ({ who, at, deed = null, force = false, chain = false }) => { if (A.off || A.safe > 0 || A.mode === 'beige' || A.mode === 'search' || A.mode === 'look' || !force && (A.ease() || deed && deed === A.excuse)) return false; if (!chain) start0(); A.who = who; A.at = at; A.deed = deed; A.arrived = false; A.film = 0; A.by = null; go('look'); emit('warn', { who, at, why: deed ? 'deed' : 'noise' }); return true; };
  A.arrive = () => { if (A.mode === 'look' && !A.arrived) { A.arrived = true; A.t = 0; emit('find', { who: A.who, deed: A.deed }); } };
  /** Столько секунд никто не приходит и не снимает: после карточки выбора. */
  A.hush = (sec) => { A.safe = Math.max(A.safe, sec); };
  A.reset = () => { go('calm'); A.film = A.grab = 0; A.by = A.who = A.deed = null; A.rest = Math.max(A.rest, 7); };
  A.busy = () => A.mode !== 'calm'; const got = () => { go('calm'); A.film = A.grab = 0; A.end(); emit('caught', {}); };
  A.tick = ({ dt, eyes = [], beam = false, hidden = false }) => {
    A.t += dt; A.clock += dt; A.rest = Math.max(0, A.rest - dt); A.safe = Math.max(0, A.safe - dt); if (A.off) return;
    const best = hidden || A.nofail || A.safe > 0 && A.mode === 'calm' ? null : eyes.filter((e) => e.k > C.SEE).sort((a, b) => b.k - a.k)[0] ?? null;
    if (A.mode === 'beige') { if (A.t < C.CALL) return; if (!hidden && !A.nofail) return got(); go('search'); A.grab = 0; emit('search', {}); return; }
    if (A.mode === 'search') {
      if (!hidden && !A.nofail) { if (!A.grab) emit('peek', {}); A.grab += dt / C.PEEK; if (A.grab >= 1) got(); return; } A.grab = Math.max(0, A.grab - dt);
      if (A.t >= C.SEARCH) { emit('beige.out', {}); calm('beige'); } return;
    }
    // телефон: начинает тот, кто увидел луч; в «look» хватает и самого инопланетянина
    const look = A.mode === 'look', easy = !look && A.ease(), start = best && (beam && !easy || look && A.t > (A.arrived ? 0.4 : C.GRACE)), on = best && (start || A.by);
    if (easy && best && beam && A.clock > doubt) { doubt = A.clock + 12; emit('doubt', { id: best.id }); }      // тишина: видит луч и не верит глазам
    if (on) { if (!A.by) { if (!look) start0(); A.by = best.id; emit('film', { id: best.id }); } lost = 0; A.film += dt / (look ? C.LOOK : C.FILM) * (0.55 + 0.45 * Math.min(1, best.k)); top = Math.max(top, A.film); if (A.film >= 1) { top = 0; A.film = 0; emit('snap', { id: A.by }); A.by = A.who = null; go('beige'); emit('beige', { sec: C.CALL }); return; } }
    else if (A.film > 0) { lost += dt; A.film = Math.max(0, A.film - dt / C.FADE); if (A.film === 0 && A.by && !look) { const id = A.by, sure = top > C.SURE; top = 0; A.by = null; emit('film.off', { id }); if (sure) A.noise({ who: id, at: null, force: true, chain: true }); else A.end(); return; } if (A.film === 0) { const id = A.by; top = 0; A.by = null; emit('film.off', { id }); } }
    if (look && !A.by) { if (!A.arrived && A.t > C.COME) A.arrive(); else if (A.arrived && A.t > (A.deed ? C.FIND : C.MEH)) calm(A.deed ? 'found' : 'shrug'); }
  };
  return A;
}
