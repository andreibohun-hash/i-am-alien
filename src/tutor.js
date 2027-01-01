/* src/tutor.js — первая минута: рывок («весь стол в воздухе») → Донна кричит на Эрла → под стол и смотри → кофе Эрла → список дел. Провалить нельзя. */
export function createTutorial({ g, D, diner: X, alarm, people: N, danger: Z, beam: Y, way, screen, L }) {
  const P = g.player, root = g.hud.root, T = { yanked: false, over: false }, fresh = () => D.state.school < 2, on = () => !!g.tutor?.active;
  // рука: далеко — на метку («дойдёт сам»), рядом — на кнопку
  const show0 = g.guide.show; g.guide.show = (s) => { if (!s || !on() || s.at === undefined || typeof s.at === 'string') return show0(s); const p = typeof s.at === 'function' ? s.at() : s.at, o = { ...s, at: undefined }; const id = g.tutor.step?.id; if (id === 'hide' && g.hides.lit !== null) return show0({ ...o, do: 'tap', at: 'btn:grab' }); if (!p) return show0({ ...o, do: 'none' }); const ok = id === 'mug' ? X.now?.deed === 'mug' : !!Y.now; if (ok) return show0({ ...o, do: 'tap', at: 'btn:grab' }); if (g.hook?.go?.on) return show0({ ...o, do: 'none' }); return show0(way.at ? { ...o, do: 'tap', at: `screen:${way.at.join()}` } : { ...o, do: 'look', dir: 1 }); };
  g.on('yank', () => { if (T.yanked || !on()) return; T.yanked = true; D.school(1); g.after(1.5, () => { N.still = false; Z.lessonFind = find; Z.patient = true; alarm.noise({ who: 'donna', at: X.crash ?? [15, 0.9, 17], force: true }); }); });
  const find = () => { Z.lessonFind = null; T.found = true; N.react('donna', X.crash ?? [15, 0.9, 17], L(['EARL! What did you DO?!', 'ЭРЛ! Ты что НАТВОРИЛ?!']), { play: 'facepalm', sec: 3.6, then: () => { T.over = true; D.school(2); alarm.reset(); alarm.end(); g.hides.glow(false); } }); alarm.t = -3; };
  g.tutorial([
    { id: 'yank', text: { en: 'YANK IT!', ru: 'РВИ!' }, at: () => Y.now?.at ?? X.guide().to, when: () => T.yanked || D.state.school > 0, wait: 0.2 },
    { id: 'hide', text: { en: 'Hide under a table', ru: 'Прячься под стол' }, at: () => way.goal ?? g.hides.closest()?.h.at, on: 'hide.in', when: () => T.over || T.found, need: () => g.hides.lit !== null, wait: 0.2, early: true },
    { id: 'watch', do: 'none', when: () => T.over, wait: 0.2, early: true },
    { id: 'out', text: { en: 'Get out', ru: 'Вылезай' }, at: 'btn:grab', when: () => !P.hide, need: () => T.over, wait: 0.3, early: true },
    { id: 'mug', text: { en: 'Steal Earl’s coffee', ru: 'Стащи кофе Эрла' }, at: () => X.guide().to, when: () => D.count('mug') > 0, need: () => !alarm.busy() && !P.hide, wait: 0.3 },
  ], { onDone: () => { root.classList.remove('lesson', 'yank'); N.still = false; Z.lessonFind = null; if (D.state.school < 2) D.state.school = 2; if (D.book.n !== 1) return; g.after(1.6, () => { screen.open(8); screen.boss(L(['Good, Zib! Fill the tray. Bring me EVERYTHING.', 'Хорошо, Зиб! Набей тарелку. Тащи ВСЁ.'])); }); } });
  g.onStep(() => { const a = on(); root.classList.toggle('lesson', a); root.classList.toggle('yank', a && g.tutor.step?.id === 'yank' && !T.yanked); });
  /** Чем занята метка в уроке. */
  T.want = () => { const id = g.tutor?.step?.id; return !on() ? null : id === 'yank' ? 'smash' : id === 'mug' ? 'mug' : 'none'; }; T.fresh = fresh; T.begin = () => { N.still = true; D.pick('mug'); }; return T;
}
