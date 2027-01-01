/* src/steer.js — «веди лучом»: держишь кнопку, а палец водит взгляд — по надувным, за струёй, по голосу. Палец, начавший с кнопки, взгляд в ките не крутит — крутим здесь.
   path — сколько радиан прошёл взгляд за шаг; idle — с, сколько стоит на месте: тогда взгляд едет сам, glide(q, dt), и дело выходит и без пальца. */
import { angDiff } from '../kit/math.js';
export const STEER = { TURN: 1.7, IDLE: 0.55, GLIDE: 1.9 };      // рад на высоту экрана; с; рад/с
export function createSteer({ g }) {
  const { player: P, W } = g, T = { path: 0, idle: 0, dy: 0 }; let ptr = null, y0 = P.yaw, p0 = P.pitch, own = 0;
  addEventListener('pointerdown', (e) => { if (!ptr && e.target?.closest?.('.btn.main')) { const [x, y] = g.display.at(e); ptr = { id: e.pointerId, x, y }; } }, true);
  addEventListener('pointermove', (e) => { if (!ptr || e.pointerId !== ptr.id || !T.on) return; const [x, y] = g.display.at(e), H = g.view.size[1]; P.yaw -= (x - ptr.x) / H * STEER.TURN; P.pitch = Math.max(-1, Math.min(1, P.pitch - (y - ptr.y) / H * STEER.TURN)); ptr.x = x; ptr.y = y; }, true);
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { if (ptr?.id === e.pointerId) ptr = null; }, true);
  T.step = (dt) => { const a = Math.abs(angDiff(y0, P.yaw)) + Math.abs(P.pitch - p0); T.dy = P.pitch - p0; T.path = Math.max(0, a - own); T.idle = T.path > 0.004 ? 0 : T.idle + dt; y0 = P.yaw; p0 = P.pitch; own = 0; };
  T.to = (q) => { const e = W.eye(), v = q.map((x, i) => x - e[i]); return [angDiff(P.yaw, Math.atan2(-v[0], -v[2])), Math.atan2(v[1], Math.hypot(v[0], v[2])) - P.pitch]; };
  /** Дело само повернуло взгляд на d рад: это не палец. */
  T.own = (d) => { own += Math.abs(d); };
  /** Угол от взгляда до точки, рад. */
  T.off = (q) => Math.hypot(...T.to(q));
  T.glide = (q, dt, k = 1) => { if (T.idle < STEER.IDLE) return; const [a, b] = T.to(q), m = Math.hypot(a, b), s = Math.min(1, STEER.GLIDE * k * dt / (m || 1)); P.yaw += a * s; P.pitch += b * s; own += (Math.abs(a) + Math.abs(b)) * s; };
  return T;
}
