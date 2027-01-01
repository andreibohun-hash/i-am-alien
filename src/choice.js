/* src/choice.js — после десятого дела выбор: забрать стойку сейчас или добить список ради золотой тарелки. Спрашивает один раз и только в тишине. */
export function createChoice({ g, D, diner: X, alarm, beam: Y, screen, trunk, danger: Z, people: N, finale: F, L }) {
  const S = D.state, P = g.player; let at = 0, drop = 0, still = 0; X.asking = () => at > 0;      // пока вопрос не задан, стойка ждёт
  const left = () => D.list.filter((d) => !S.done.has(d.id)), quiet = () => !alarm.busy() && !Z.taken && !N.all.agent_a.on && N.all.agent_a.n.pos[0] > 60 && !(alarm.film > 0) && !P.hide && P.enabled && !P.held && !g.hud.opened && !trunk.on && !F.on && !X.hold && !Y.busy() && !Y.mess?.streak.n && !X.watch();
  g.on('final.ready', () => { const n = left().length; if (S.more === null && n && n <= 4) { at = g.now + 1.6; drop = g.now + 120; } });
  g.on('deed.done', () => { if (S.more && D.gold()) { screen.sign({ big: L(['GOLDEN SAUCER!', 'ЗОЛОТАЯ ТАРЕЛКА!']), sub: L(['Every single deed', 'Все дела до одного']), sec: 2.2 }); D.pick(D.final.id); } });
  const ask = async () => { g.hook?.go?.stop();
    const l = left(), n = l.length; if (S.more !== null || !n || n > 4) return; const few = n === 1 ? ['1 more deed', 'Ещё одно дело'] : [`${n} more deeds`, `Ещё ${n} дела`];
    S.more = (await g.hud.card({ title: L(['The tray is almost full!', 'Тарелка почти полна!']), html: `<p>${L([`${D.final.ask[0]}, or finish the list and fly home in a <b>GOLDEN SAUCER</b>:`, `${D.final.ask[1]} или добей список и улетай на <b>ЗОЛОТОЙ ТАРЕЛКЕ</b>:`])}</p><ul class="tally">${l.map((d) => `<li><span>${L(d.title)}</span><b>+${d.cost}%</b></li>`).join('')}</ul>`, buttons: [{ id: 'final', label: L(D.final.take) }, { id: 'more', label: L(few) + ' ★', kind: 'alt' }], cls: 'parch choice' })) === 'more';
    alarm.hush(4); D.pick(S.more ? l[0].id : D.final.id); g.emit('deed.step', { id: S.pick, n: 0, of: 1 });
  };
  g.onStep(() => { if (!at || g.now < at) return; if (!D.ready() || g.now > drop) at = 0; else if (!quiet()) still = g.now; else if (g.now - still > 2) { at = 0; ask(); } });      // две секунды полного покоя: ни тревоги, ни бежевых в зале, ни поимки на подходе, ни несчитанного погрома
}
