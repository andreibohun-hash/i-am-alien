/* src/out.js — выход из укрытия (правило «Крампуса»). Первые WAIT секунд кнопки нет; пока снимают, идут смотреть или ищут — только удержанием «HOLD: come out»; чисто — обычный тап. В уроке, пока Донна смотрит, выхода нет. */
import { createRing, fillOf } from './ring.js';
export const OUT = { WAIT: 1.5, HOLD: 0.8 };      // с: столько после входа кнопки нет; сколько держать, пока опасно
export function createOut({ g, alarm, screen, L }) {
  const P = g.player, H = g.hides, ring = createRing(g), X = { hold: null }; let inAt = -9, told = 0; g.on('hide.in', () => { inAt = g.now; });
  const danger = () => alarm.busy() || alarm.film > 0;
  X.stay = () => !!P.hide && (H.phase !== 'inside' || g.now - inAt < OUT.WAIT || !!g.tutor?.active && danger()); X.guarded = () => !!P.hide && H.phase === 'inside' && danger();
  X.press = () => { X.hold ??= { k: 0, on: true }; X.hold.on = true; return 'hold'; };
  X.release = () => { const h = X.hold; if (!h?.on) return; h.on = false; if (told < 2 && h.k < 0.6) { told++; screen.boss(L(['Someone’s there. HOLD to climb out.', 'Там кто-то есть. ДЕРЖИ, чтобы вылезти.']), 2.4); } };
  X.step = (dt) => { const h = X.hold; if (!h) return; if (!X.guarded()) { X.hold = null; return; } h.k = fillOf(h.k, dt, OUT.HOLD, h.on); if (h.k >= 1) { X.hold = null; H.exit(); } else if (h.k <= 0 && !h.on) X.hold = null; };
  g.onFrame(() => ring(X.hold ? X.hold.k : X.guarded() && !X.stay() ? 0 : null)); return X;
}
