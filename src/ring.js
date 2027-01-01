/* src/ring.js — кольцо «держи» вокруг главной кнопки: белая дуга растёт, пока палец на кнопке. Одно на всех: улики Мии (clues.js), выход из укрытия (out.js). */
/** Доля готовности 0…1: держат — растёт, отпустили раньше — откатывается втрое быстрее. */
export const fillOf = (k, dt, sec, on) => Math.min(1, Math.max(0, k + (on ? dt / sec : -dt * 3 / sec)));
/** → set(k): 0…1 — показать, null — спрятать. Кнопка перерисовывает себя, поэтому кольцо каждый раз прикрепляется заново. */
export function createRing(g) {
  const e = Object.assign(document.createElement('div'), { className: 'hold-ring' }); if (!document.getElementById('hold-ring')) document.head.append(Object.assign(document.createElement('style'), { id: 'hold-ring', textContent: '#iam .hold-ring { position: absolute; inset: -9px; border-radius: 50%; pointer-events: none; opacity: 0; background: conic-gradient(#fff calc(var(--k, 0) * 1turn), #fff3 0); -webkit-mask: radial-gradient(closest-side, #0000 86%, #000 88%); mask: radial-gradient(closest-side, #0000 86%, #000 88%); } #iam .hold-ring.on { opacity: 1; }' }));
  return (k) => { if (k !== null) { const b = g.input.btns.get('grab')?.e; if (b && e.parentElement !== b) b.append(e); e.style.setProperty('--k', k.toFixed(3)); } e.classList.toggle('on', k !== null); };
}
