/* src/choice.js — после десятого дела выбор: забрать стойку сейчас или добить список ради золотой тарелки. Спрашивает один раз и только в тишине. */
import { DEEDS } from './deeds.js';
export function createChoice({ g, D, diner: X, alarm, beam: Y, screen, trunk, finale: F, L }) {
  const S = D.state, P = g.player; let at = 0, drop = 0; X.asking = () => at > 0;      // пока вопрос не задан, стойка ждёт
  const left = () => DEEDS.filter((d) => !S.done.has(d.id)), quiet = () => !alarm.busy() && !(alarm.film > 0) && !P.hide && P.enabled && !P.held && !g.hud.opened && !trunk.on && !F.on && !X.hold && !Y.busy() && !X.watch();
  g.on('final.ready', () => { const n = left().length; if (S.more === null && n && n <= 4) { at = g.now + 1.6; drop = g.now + 40; } });
  g.on('deed.done', () => { if (S.more && D.gold()) { screen.sign({ big: L(['GOLDEN SAUCER!', 'ЗОЛОТАЯ ТАРЕЛКА!']), sub: L(['Every single deed', 'Все дела до одного']), sec: 2.2 }); D.pick('counter'); } });
  const ask = async () => { g.hook?.go?.stop();
    const l = left(), n = l.length; if (S.more !== null || !n || n > 4) return; const few = n === 1 ? ['1 more deed', 'Ещё одно дело'] : [`${n} more deeds`, `Ещё ${n} дела`];
    S.more = (await g.hud.card({ title: L(['The tray is almost full!', 'Тарелка почти полна!']), html: `<p>${L(['Take the whole counter now, or finish the list and fly home in a <b>GOLDEN SAUCER</b>:', 'Забирай всю стойку сейчас или добей список и улетай на <b>ЗОЛОТОЙ ТАРЕЛКЕ</b>:'])}</p><ul class="tally">${l.map((d) => `<li><span>${L(d.title)}</span><b>+${d.cost}%</b></li>`).join('')}</ul>`, buttons: [{ id: 'final', label: L(['Take the counter', 'Забрать стойку']) }, { id: 'more', label: L(few) + ' ★', kind: 'alt' }], cls: 'parch choice' })) === 'more';
    D.pick(S.more ? l[0].id : 'counter'); g.emit('deed.step', { id: S.pick, n: 0, of: 1 });
  };
  g.onStep(() => { if (!at || g.now < at) return; if (!D.ready() || g.now > drop) at = 0; else if (quiet()) { at = 0; ask(); } });
}
