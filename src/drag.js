/* src/drag.js — «вещь за пальцем»: держишь луч и ведёшь пальцем — вещь идёт следом; взмахнул — улетела; или трясёшь то, что не уносят. Общее для всех глав, живёт в луче: beam.drag.
   start({ p, out, r?, beat?, label? }) — взять вещь p; взмах зовёт out({ p, pos, dir: [вбок, вверх], side, fwd }). Дальше судьба вещи — забота out.
   up(p, done) — то же, а взмах отправляет её столбом в тарелку. shake({ at, n, beat(i), from?, done?, label? }) — тряска: за каждые BEAT пути пальца — beat(i).
   Промахнуться нельзя: отпустил без взмаха — вещь ждёт взмаха, ещё одно нажатие, HOLD секунд удержания или WAIT секунд бросают сами; в тряске держать или нажимать тоже хватает. */
export const DRAG = { SIDE: 1.5, UP: 1.2, FLICK: 0.07, FAR: 0.42, READY: 0.28, WAIT: 3.2, BEAT: 0.2, SLOW: 0.75, LOOK: 0, HOLD: 1.5 };      // м на высоту экрана; доли высоты: меньше — не взмах, дальше — бросок без отпускания; с; доля пути на удар; с на удар, если просто держит; доля взгляда: 0 — палец с вещью камеру не крутит; с: держишь без движения — жест сам, слабее
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V3 = (v) => ({ x: v[0], y: v[1], z: v[2] }), NONE = (16 << 16) | 0;

export function createDrag({ g, beam: Y, L }) {
  const { W, player: P, fx, audio: A } = g, root = g.hud.root, T = { on: null, down: false, seen: { ...(g.save.data.drag ?? {}) } }; let ptr = null, key = false, sens0 = null, calmAt = 0, hand = null;
  const zero = () => ({ x: 0, y: 0, path: 0, last: [] }); let M = zero();
  const quiet = (on) => { if (on) { sens0 ??= g.input.sens; g.input.sens = sens0 * DRAG.LOOK; calmAt = Infinity; } else calmAt = g.now + 0.45; };      // пока вещь за пальцем, камера стоит; и ещё миг после взмаха
  /** Палец прошёл dx, dy — в долях высоты экрана. */
  T.feed = (dx, dy) => { M.x += dx; M.y += dy; M.path += Math.hypot(dx, dy); M.last.push([dx, dy]); if (M.last.length > 7) M.last.shift(); };
  T.press = () => { key = true; T.down = true; const o = T.on; if (!o) return false; o.taps++; o.idle = 0; if (o.shake && M.path < DRAG.FLICK) o.extra += 1; return true; };
  T.pull = () => [M.x, M.y];
  T.release = () => { if (!ptr) { key = false; T.down = false; } };

  // ---------- палец: с главной кнопки или с любого места вне джойстика; мышь — и в захвате ----------
  const at = (e) => g.display.at(e), H = () => g.view.size[1];
  addEventListener('pointerdown', (e) => { if (ptr) return; const btn = e.target?.closest?.('.btn.main'), [x, y] = at(e); if (!btn && (e.target?.tagName !== 'CANVAS' || e.pointerType !== 'mouse' && x < g.view.size[0] * 0.42 && y > H() * 0.22)) return; ptr = { id: e.pointerId, x, y }; T.down = true; M = zero(); if (T.on) T.on.idle = 0; }, true);
  addEventListener('pointermove', (e) => { if (document.pointerLockElement) { if (T.on) T.feed(e.movementX / 500, e.movementY / 500); return; } if (!ptr || e.pointerId !== ptr.id) return; const [x, y] = at(e); T.feed((x - ptr.x) / H(), (y - ptr.y) / H()); ptr.x = x; ptr.y = y; }, true);
  const lift = (e) => { if (!ptr || e.pointerId !== ptr.id) return; ptr = null; key = false; T.down = false; }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, lift, true);

  // ---------- рука: показывает движение, пока его ни разу не сделали ----------
  const show = (kind, words) => { if (!kind) { hand?.forEach((e) => e.remove()); hand = null; return; } if (hand) return; const src = root.querySelector('.guide .hand'), e = g.hud.el('guide on do-look' + (kind === 'flick' ? ' vert' : ''), '<div class="rail"></div>'), c = g.hud.el('guide-cap on strong'); if (src) e.append(src.cloneNode(true)); c.textContent = L(words ?? (kind === 'flick' ? ['HOLD and FLICK UP', 'ДЕРЖИ и ВЗМАХНИ'] : ['HOLD and SHAKE', 'ДЕРЖИ и ТРЯСИ'])); const [w, h] = g.view.size; e.style.cssText += `;--dir:${kind === 'flick' ? -1 : 1};transform:translate(${w - 190}px, ${h * 0.56}px)`; c.style.transform = `translate(${w / 2}px, 0) translate(-50%, 0)`; root.append(e, c); hand = [e, c]; };
  const learnt = (k) => { if (T.seen[k]) return; T.seen = { ...T.seen, [k]: 1 }; g.save.patch({ drag: T.seen }); };

  const begin = (o) => { if (T.on) finish(false); T.on = { at: W.t, idle: 0, taps: 0, extra: 0, beats: 0, held: 0, ...o }; if (!T.down) M = zero(); M.last = []; quiet(true); return true; };
  const finish = (ok = true) => { const o = T.on; if (!o) return; T.on = null; show(null); quiet(false); Y.ray(() => null, 0.1, 0); if (!ok && o.p && W.props.includes(o.p) && o.p.state === 'free') { o.p.body.setGravityScale(1, true); o.p.ghostUntil = W.t + 0.2; } };
  T.stop = () => finish(false);
  T.start = ({ p, out, r = null, beat = null, label = ['Flick it!', 'Взмахни!'], say = null }) => { if (p && p === P.held) W.drop({ soft: true }); if (!p || p.state !== 'free') return false; if (p.brk) p.brk = { ...p.brk, tough: true, speed: 99 }; p.hp = 9; W.knock(p, [0, 1, 0], 0.01, 'player'); p.body.setGravityScale(0, true); p.col.setCollisionGroups(NONE); p.ghostUntil = 1e9; begin({ p, out, beat, label, say, c0: W.center(p) }); Y.ray(() => (W.props.includes(p) ? W.center(p) : null), r ?? Math.max(0.14, p.size * 0.5), 60); g.hands.gesture('take', { sec: 0.6 }); A.sfx('beam', { vol: 0.6, pitch: 1.3 }); return true; };
  T.up = (p, done) => T.start({ p, out: (f) => { const hover = [0, 1, 2].map((i) => f.pos[i] + f.side[i] * f.dir[0] * 0.55 + (i === 1 ? Math.max(0.12, f.dir[1] * 0.35) : 0)); Y.steal(p, done, { hold: 0.16, hover }); } });
  T.shake = ({ at: pos, n, beat, from = 0, done = null, label = ['Shake it!', 'Тряси!'] }) => { begin({ shake: true, pos, n, beat, done, label, beats: from }); Y.ray(() => pos, 0.34, 60); g.hands.gesture('take', { sec: 0.6 }); return true; };
  T.label = () => T.on?.label ?? null;

  const axes = () => ({ side: [Math.cos(P.yaw), 0, -Math.sin(P.yaw)], fwd: [-Math.sin(P.yaw), 0, -Math.cos(P.yaw)] });
  const toss = () => { const o = T.on, l = M.last.reduce((s, v) => [s[0] + v[0], s[1] - v[1]], [0, 0]), n = Math.hypot(...l), dir = n > 0.03 ? l.map((v) => v / n) : [0, 1]; if (M.path > DRAG.FLICK) learnt('flick'); finish(); g.hands.gesture('blast', { sec: 0.35 }); A.sfx('fling', { vol: 0.9 }); fx.buzz([15, 10, 30]); o.p.body.setGravityScale(1, true); o.p.ghostUntil = W.t + 0.3; o.out({ p: o.p, pos: W.center(o.p), dir, ...axes() }); };
  T.step = (dt) => {
    if (W.t > calmAt) { if (sens0 !== null) g.input.sens = sens0; sens0 = null; calmAt = Infinity; }
    const o = T.on; if (!o) return; const t = W.t - o.at; if (!P.enabled || P.hide || o.p && (!W.props.includes(o.p) || o.p.state !== 'free')) { finish(false); return; } Y.on = W.t + 0.15; o.idle = T.down ? 0 : o.idle + dt; o.still = T.down && M.path < DRAG.FLICK ? (o.still ?? 0) + dt : 0;
    if (!T.seen[o.shake ? 'shake' : 'flick'] && t > 0.25 && M.path < DRAG.FLICK && !root.classList.contains('alarmed')) show(o.shake ? 'shake' : o.beat ? 'sweep' : 'flick', o.say); else show(null);
    if (o.shake) {
      if (Math.hypot(o.pos[0] - P.pos[0], o.pos[2] - P.pos[2]) > 3.4) { finish(false); return; } if (T.down && M.path < DRAG.FLICK) o.held += dt; const k = Math.floor(M.path / DRAG.BEAT) + Math.floor(o.held / DRAG.SLOW) + o.extra; if (k > (o.k ?? 0)) { if (M.path > DRAG.FLICK) learnt('shake'); o.k = (o.k ?? 0) + 1; o.beat(o.beats++); if (o.beats >= o.n) { const f = o.done; finish(); f?.(); return; } } if (o.idle > DRAG.WAIT) finish(false); return;
    }
    // вещь висит перед лицом и ходит за пальцем
    const e = W.eye(), d = W.dir(), { side } = axes(), D = Math.max(0.55, Math.min(0.95 + o.p.size * 0.4, W.look(3).dist - 0.1)), x = clamp(M.x * DRAG.SIDE, -0.75, 0.75), y = clamp(-M.y * DRAG.UP, -0.4, 0.55), to = [e[0] + d[0] * D + side[0] * x, Math.max(0.7, e[1] + d[1] * D * 0.5 + 0.06 + y), e[2] + d[2] * D + side[2] * x], c = W.center(o.p), w = to.map((v, i) => (v - c[i]) * (5 + Math.min(1, t) * 13)), l = Math.hypot(...w), m = Math.min(1, 9 / (l || 1)); o.p.body.setLinvel(V3(w.map((v) => v * m)), true); o.p.body.setAngvel(V3([0, 2.2, x * 4]), true);
    if (o.beat && Math.floor(M.path / 0.16) > o.beats) { o.beats++; o.beat(o.beats); } if (t < DRAG.READY) return; const net = Math.hypot(M.x, M.y);
    if (!T.down && M.path > DRAG.FLICK || net > DRAG.FAR || !T.down && o.taps > 0 || o.still > DRAG.HOLD || o.idle > DRAG.WAIT || t > 12) toss();
  };
  return T;
}
