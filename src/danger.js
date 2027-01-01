/* src/danger.js — тревога на экране мира: кто бежит, кто снимает, двое в бежевом, где прятаться, багажник. Правила — alarm.js. */

import { ALARM } from './alarm.js';
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const FRONT = { table: { k: 'sofa', color: '#a8402f', top: 0.34 }, counter: { k: 'wood', side: 'right', color: '#8a5a38' }, juke: { k: 'wood', side: 'left', color: '#6a2f2a' }, bags: { k: 'curtain', color: '#2b2f2c' }, fridge: { k: 'wood', side: 'left', color: '#c9cdd0' } };

export function createDanger({ g, D, alarm, people: N, diner: X, beam: Y, L, room, rooms, trunk }) {
  const { W, player: P, fx, audio: A } = g, Z = { at: null, lesson: false };
  for (const r of rooms) for (const h of r.HIDES) { const o = g.hides.add({ ...h, label: L(h.label), front: h.front ?? FRONT[h.kind], width: 0.62 }); o.room = r; }
  Z.doors = () => { for (const h of g.hides.list) h.on = h.room === room(); }; Z.doors(); const lit = (on) => g.hides.glow(on);
  /** Лучшее укрытие: близко, не у ног того, кто идёт. */
  Z.refuge = () => { const foes = Object.values(N.all).filter((p) => p.agent ? p.on : p.id === N.comes).map((p) => p.n.pos); return g.hides.list.filter((h) => h.on).map((h) => { const q = h.exit ?? h.at, d = flat(q, P.pos), near = Math.min(...foes.map((f) => flat(f, q))); return { h, c: d + (near < 1.6 ? 4 : 0) + room().apart(q, P.pos) }; }).sort((a, b) => a.c - b.c)[0]?.h ?? null; };
  const nameOf = (id) => N.all[id];
  g.on('warn', (e) => {
    const who = e.who ?? N.comes, p = nameOf(who); lit(true); A.sfx('sting'); const at = e.at ?? (Z.last ? [...Z.last] : [...P.pos]); Z.at = [at[0], Math.max(0.6, at[1] ?? 1), at[2]];
    if (e.why === 'deed' || e.at) p.n.say(L(e.why === 'deed' && e.at ? ['What was THAT?!', 'Это ЧТО было?!'] : ['Hello?', 'Эй?']), 1.5); else p.n.say(N.line('huh'), 1.6);
    const come = () => N.come(who, Z.at, { run: true, there: () => alarm.arrive() }), from = g.now, hold = () => { if (!Z.patient || alarm.mode !== 'look') return alarm.mode === 'look' && come(); alarm.t = 0; if (P.hidden || g.now - from > 9) { Z.patient = false; come(); } else g.after(0.2, hold); }; hold();      // в первый раз ждёт, пока новичок спрячется
  });
  g.on('find', (e) => { const p = nameOf(e.who); if (e.deed) { X.show(e.deed, e.who); return; } if (Z.lessonFind) { Z.lessonFind(); return; } p.busy = 'react'; p.n.mood('suspicious', 2.6).play('think'); p.n.say(N.line('shrug'), 2); });
  g.on('clear', (e) => { lit(false); for (const id of N.locals) N.calm(id, e.why); });
  g.on('film', (e) => { Z.last = [...P.pos]; lit(true); N.film(e.id, true); }); g.on('film.off', (e) => { Z.last = [...P.pos]; if (e.id) N.film(e.id, false); if (!alarm.busy()) lit(false); });
  g.on('snap', (e) => { A.sfx('shutter'); fx.flash('#ffffff', 0.35); const p = nameOf(e.id); p?.n.say(L(N.sent ?? ['SENT!', 'ОТПРАВЛЕНО!']), 1.6); g.after(1.2, () => { for (const id of N.locals) if (N.all[id].busy === 'film') N.film(id, false); }); D.state.photos++; });
  g.on('doubt', (e) => { const p = nameOf(e.id); if (!p || p.agent || p.busy || p.down) return; p.n.say(N.line(e.id === 'earl' ? 'earlDoubt' : 'doubt'), 1.9).mood('dizzy', 2); }); g.on('deed.done', (e) => alarm.spend(e.id));
  // к нулю они уже в зале
  g.on('beige', () => { lit(true); A.sfx('van', { vol: 1 }); g.after(ALARM.CALL - 2.2, () => { if (alarm.mode !== 'beige') return; A.sfx('doorbell'); N.enter(); }); });
  g.on('peek', () => { A.sfx('sting'); for (const p of Object.values(N.all)) if (p.agent && p.on) { p.n.lookAt('player'); } N.say('agent_a', L(['…Did that one MOVE?', '…Оно ШЕВЕЛЬНУЛОСЬ?']), 1.4); });
  g.on('beige.out', () => { N.leave(); lit(false); A.sfx('doorbell'); g.after(0.5, () => A.sfx('chime2', { vol: 0.8 })); });
  // спрятался — луч гаснет, вещь падает: светящаяся вещь перед носом у бежевого выдала бы
  g.on('hide.in', () => { Y.drag?.stop(); if (P.held) W.drop({ soft: true }); Y.ray(() => null, 0.1, 0); Y.on = 0; });
  g.on('caught', () => { N.pounce(); X.face?.(N.all.agent_a.n.headPos(), 0.45); for (const p of Object.values(N.all)) if (p.agent) N.goTo(p, [...P.pos], { run: true, near: 0.9, sec: 2 }); lit(false); g.hides.glow(false); Z.taken = true; g.after(0.9, () => trunk.run()); }); g.on('dumped', () => { Z.taken = false; });
  Z.tick = (dt) => { if (X.off) return; if (!P.hide) Z.last = [...P.pos]; alarm.nofail = g.nofail; alarm.tick({ dt, eyes: N.eyes(), beam: Y.lit && X.hold?.s.id !== D.final.id, hidden: P.hidden || !!P.hide && g.hides.phase !== 'out' }); };
  Z.reset = () => { alarm.reset(); lit(false); N.away(); N.home(); }; return Z;
}
