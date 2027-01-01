/* src/beam.js — луч Зиба: рывок («вся полка в воздухе — и об стену»), кража вещи вверх сквозь потолок, удержание. Здесь физика и картинка луча; что можно брать, говорит игра (loose).
   Рывок: вещи срываются, LIFT секунд кружат облаком перед игроком, потом летят туда, куда он смотрит. */
import { inSet } from './room.js';

export const BEAM = {
  RANGE: 3.9, CONE: 26, MASS: 3.2, BIG: 0.8,      // м; градусов; кг и м: больше пока не по силам (вес растёт по главам)
  NEAR: 0.75, TALL: 0.5, MAX: 34, FULL: 6,        // м: соседи по кучке, если это не полка; вещей за раз; столько — уже «большая полка»
  LIFT: 0.62, SPREAD: 0.16, SPEED: 10.5,          // с: облако кружит; с: разброс вылета; м/с
  GAP: 0.75,                                      // с между рывками
};
const NONE = (16 << 16) | 0, THRU = (16 << 16) | 59;      // группы kit/world.js: «ни во что» и «сквозь игрока»
const V3 = (v) => ({ x: v[0], y: v[1], z: v[2] }), DEG = Math.PI / 180;

export function createBeam({ g, loose, sets }) {
  const { THREE, W, player: P, fx, audio: A, view } = g, R = g.rng, Y = { now: null, on: 0, last: -9, used: new Set(), total: 0, top: 3.05 }, sfx = (n, pos, o = {}) => A.sfx(n, { pos, ...o });
  // ---------- картинка: конус из ладоней, кольца по нему, столб вверх ----------
  const mat = (k = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uA: { value: 0 }, uK: { value: k } },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uT, uA, uK; varying vec2 vU; varying vec3 vN, vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))), e = pow(1. - f, 1.6) * .55 + .18, w = .7 + .3 * sin(vU.y * 26. - uT * 16. + sin(vU.x * 25.) * 1.2), s = .8 + .2 * sin(vU.x * 75.4 + uT * 3.), end = smoothstep(0., .12, vU.y) * smoothstep(1., .75, vU.y); gl_FragColor = vec4(vec3(.55, .2, 1.) * 1.05 * uK * e * w * s * uA * end, 1.); }' });
  const tube = (top, bot, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(top, bot, 1, 28, 1, true), mat(k)); m.visible = false; m.frustumCulled = false; m.renderOrder = 7; view.scene.add(m); return m; }, ringM = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#c48bff').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.visible = false; m.frustumCulled = false; m.renderOrder = 7; view.scene.add(m); return m; };
  const cone = tube(1, 0.14, 1), rings = [0, 1, 2].map(ringM), pair = [0, 1].map(ringM), col = tube(1, 1, 0.95), base = ringM(); const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion();
  let ray = null, pillar = null; const palm = () => { const e = W.eye(), d = W.dir(), r = [Math.cos(P.yaw), 0, -Math.sin(P.yaw)]; return [e[0] + d[0] * 0.5 + r[0] * 0.14, e[1] + d[1] * 0.5 - 0.24, e[2] + d[2] * 0.5 + r[2] * 0.14]; };
  /** Луч из ладоней к точке to() радиусом r на sec секунд. */
  Y.ray = (to, r, sec) => { ray = { to, r, at: W.t, sec }; };
  const draw = (m, a, b, r) => { v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v.length() || 1; q.setFromUnitVectors(UP, v.multiplyScalar(1 / l)); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.copy(q); m.scale.set(r, l, r); return l; };
  Y.frame = (dt, now) => {
    const h = P.held, want = ray && W.t - ray.at < ray.sec ? ray : h ? { to: () => W.center(h), r: Math.max(0.1, h.size * 0.42), at: -9, sec: 99, soft: true } : null, k = want ? want.soft ? 0.5 : Math.min(1, (W.t - want.at) / 0.1) * Math.min(1, (want.at + want.sec - W.t) / 0.2) : 0; cone.visible = k > 0.01; const on = cone.visible && !want.soft;
    if (cone.visible) { const a = palm(), b = want.to(); if (!b) { cone.visible = false; } else { draw(cone, a, b, want.r); cone.material.uniforms.uA.value = k; cone.material.uniforms.uT.value = now; rings.forEach((m, i) => { const t = ((now * 1.3 + i / 3) % 1), s = 0.14 + (want.r - 0.14) * t; m.visible = on; m.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); m.quaternion.copy(q).multiply(FLAT); m.scale.setScalar(s * 1.05); m.material.opacity = k * Math.sin(t * Math.PI) * 0.8; }); } } else for (const m of rings) m.visible = false;
    pair.forEach((m, i) => { m.visible = !!h; if (!h) return; const c = W.center(h), s = Math.max(0.09, Math.min(h.size, 0.6) * 0.55); m.position.set(c[0], c[1] + (i ? 0.25 : -0.2) * h.size + Math.sin(now * 2.4 + i * 2) * 0.03, c[2]); m.rotation.set(Math.PI / 2 + Math.sin(now * 1.7 + i) * 0.25, Math.cos(now * 1.4 + i * 2) * 0.25, 0); m.scale.setScalar(s); m.material.opacity = 0.75; });
    const p = pillar, kp = p ? Math.min(1, (W.t - p.at) / 0.15) * Math.max(0, Math.min(1, (p.at + p.sec - W.t) / 0.25)) : 0; col.visible = base.visible = kp > 0.01; if (col.visible) { draw(col, [p.pos[0], p.y0, p.pos[2]], [p.pos[0], p.y1, p.pos[2]], p.r); col.material.uniforms.uA.value = kp; col.material.uniforms.uT.value = now; base.position.set(p.pos[0], p.y1 - 0.02, p.pos[2]); base.rotation.set(Math.PI / 2, 0, 0); base.scale.setScalar(p.r * (1.1 + 0.15 * Math.sin(now * 12))); base.material.opacity = kp; } else if (p && W.t > p.at + p.sec) pillar = null;
  };
  const FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  Y.pillar = (pos, { r = 0.42, sec = 1.2, y0 = 0.02, y1 = Y.top + 0.13 } = {}) => { pillar = { pos: [...pos], r, sec, y0, y1, at: W.t }; };

  // ---------- что под лучом ----------
  const can = (p) => p.state === 'free' && !p.fixed && !p.use && p.grab !== false && p.mass <= BEAM.MASS && p.size <= BEAM.BIG && !run.some((f) => f.p === p) && Math.hypot(...p.v) < 1.4 && loose(p); const run = [];
  const clear = (e, c) => { const r = W.ray(e, c, { onlyStatic: true, glass: true }); return r.clear || Math.hypot(r.pos[0] - c[0], r.pos[1] - c[1], r.pos[2] - c[2]) < 0.16; };
  /** Кучка под взглядом: { list, at, set, big } или null. */
  Y.find = ({ range = BEAM.RANGE, cone: cn = BEAM.CONE, set: only = null } = {}) => {
    const e = W.eye(), d = W.dir(), l = []; for (const p of W.props) { if (!can(p)) continue; const c = W.center(p), x = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], D = Math.hypot(...x); if (D > range + 0.9) continue; const a = Math.acos(Math.min(1, (x[0] * d[0] + x[1] * d[1] + x[2] * d[2]) / (D || 1))) / DEG; l.push({ p, c, D, a }); }
    const hit = l.filter((o) => o.D <= range && o.a < cn + (o.D < 1.2 ? 14 : 0) && (!only || inSet(only, o.c))).sort((a, b) => a.a + a.D * 5 - b.a - b.D * 5).slice(0, 7).find((o) => clear(e, o.c)); if (!hit) return null;
    const S = sets().find((s) => inSet(s, hit.c)), list = l.filter((o) => (S ? inSet(S, o.c) : Math.hypot(o.c[0] - hit.c[0], o.c[2] - hit.c[2]) < BEAM.NEAR && Math.abs(o.c[1] - hit.c[1]) < BEAM.TALL)).sort((a, b) => a.D - b.D).slice(0, BEAM.MAX), at = [0, 1, 2].map((i) => list.reduce((s, o) => s + o.c[i], 0) / list.length);
    return { list: list.map((o) => o.p), at, hit: hit.c, set: S ?? null, big: list.length >= BEAM.FULL };
  };
  let seen = -1; Y.look = () => { if (W.t - seen > 0.09 || W.t < seen) { seen = W.t; Y.now = W.t - Y.last < BEAM.GAP || P.held || P.hide || !P.enabled ? null : Y.find(Y.hint ?? {}); } return Y.now; };
  /** Рывок. → сколько вещей полетело. */
  Y.yank = (s = Y.look()) => {
    if (!s || W.t - Y.last < BEAM.GAP) return 0; Y.last = W.t; Y.now = null; const e = W.eye(), d = W.dir(), wall = W.look(8).dist, far = Math.hypot(s.at[0] - e[0], s.at[1] - e[1], s.at[2] - e[2]), D = Math.max(0.95, Math.min(2.1, far * 0.62, wall - 0.35)), n = s.list.length, rad = Math.min(0.85, 0.16 + 0.11 * Math.sqrt(n)), fl = Math.max(-0.1, d[1]), l = Math.hypot(d[0], d[2]) || 1, f = [d[0] / l, fl, d[2] / l], H = [e[0] + f[0] * D, Math.min(2.3, Math.max(1.05, e[1] + 0.3 + fl * D)), e[2] + f[2] * D], side = [-f[2], 0, f[0]], hit = { at: W.t, n, set: s.set, big: s.big, pos: [...s.at] };
    s.list.forEach((p, i) => { const a = i * 2.4, r = rad * Math.sqrt((i + 0.5) / n); W.knock(p, [0, 1, 0], 0.01, 'player'); p.hp = Math.max(1, p.hp); p.body.setGravityScale(0, true); p.col.setCollisionGroups(NONE); p.ghostUntil = 1e9; if (p.brk) p.brk = { ...p.brk, tough: true }; run.push({ p, at: W.t + i * 0.006, out: BEAM.LIFT + R() * BEAM.SPREAD, a, r, y: (R() - 0.5) * rad * 1.3, H, f, side, hit }); if (!Y.used.has(p.id)) { Y.used.add(p.id); Y.total++; hit.fresh = (hit.fresh ?? 0) + 1; } });
    Y.ray(() => (W.t - hit.at < BEAM.LIFT * 0.55 ? s.at : H), Math.max(0.25, rad * 0.9), BEAM.LIFT + 0.12); Y.on = W.t + BEAM.LIFT + 0.3; g.hands.gesture('blast', { sec: BEAM.LIFT + 0.35 }); sfx('beam', null, { vol: 0.9 }); fx.buzz(25); fx.shake(0.12); g.after(BEAM.LIFT, () => { sfx('fling', H, { vol: 1.1 }); fx.shake(Math.min(0.5, 0.1 + n * 0.02)); fx.buzz([20, 15, 40]); if (s.big) fx.slowmo(0.45, 0.22); }); g.after(BEAM.LIFT + 0.35, () => g.emit('yank.crash', { ...hit, pos: crashAt(hit) })); g.emit('yank', hit); return n;
  };
  const crashAt = (h) => { const a = run0.filter((o) => o.hit === h && o.p.state === 'free').map((o) => o.p.pos); return a.length ? [0, 1, 2].map((i) => a.reduce((s, x) => s + x[i], 0) / a.length) : h.pos; }, run0 = [];
  Y.step = (dt) => {
    for (let i = run.length - 1; i >= 0; i--) {
      const o = run[i], p = o.p, t = W.t - o.at; if (p.state !== 'free') { run.splice(i, 1); continue; } if (t < 0) continue;
      if (t < o.out) { const a = o.a + t * 6.5, x = Math.cos(a) * o.r, c = W.center(p), to = [o.H[0] + o.side[0] * x + o.f[0] * Math.sin(a) * o.r * 0.5, o.H[1] + o.y + Math.sin(t * 9 + o.a) * 0.05, o.H[2] + o.side[2] * x + o.f[2] * Math.sin(a) * o.r * 0.5], k = 5 + t * 14, w = to.map((v2, j) => (v2 - c[j]) * k), L = Math.hypot(...w), m = Math.min(1, 9 / (L || 1)); p.body.setLinvel(V3(w.map((v2) => v2 * m)), true); if (t < dt * 2) p.body.setAngvel(V3([(R() - 0.5) * 14, (R() - 0.5) * 14, (R() - 0.5) * 14]), true); continue; }
      const sp = BEAM.SPEED * (0.8 + R() * 0.4) / (0.9 + p.mass * 0.25), s = (R() - 0.5) * 5.5, w = [o.f[0] * sp + o.side[0] * s, 1.2 + R() * 2.2 + o.f[1] * sp * 0.6, o.f[2] * sp + o.side[2] * s]; p.body.setGravityScale(1, true); p.col.setCollisionGroups(THRU); if (p.brk) p.brk = { ...p.brk, tough: false }; p.body.enableCcd(true); p.body.setLinvel(V3(w), true); p.v = w; p.by = 'player'; p.byAt = W.t; p.fresh = true; run.splice(i, 1); run0.push(o); g.after(3, () => { const j = run0.indexOf(o); if (j >= 0) run0.splice(j, 1); });
    }
    for (let i = lifts.length - 1; i >= 0; i--) { const o = lifts[i], p = o.p, t = W.t - o.at; if (!W.props.includes(p) || p.state !== 'free') { lifts.splice(i, 1); o.done?.(); continue; } const c = W.center(p); let w;
      if (t < o.hold) { const e = W.eye(), d = W.dir(), D = Math.min(0.95 + p.size * 0.4, W.look(3).dist - 0.1), to = o.hover ??= [e[0] + d[0] * D, Math.max(0.9, e[1] + 0.08), e[2] + d[2] * D]; w = to.map((v2, j) => (v2 - c[j]) * (4 + t * 16)); }
      else { if (!o.up) { o.up = true; o.y = c[1]; Y.pillar(c, { r: Math.max(0.3, p.size * 0.75), sec: 1.05, y0: 0.02 }); sfx('beamup', c, { vol: 1 }); } const u = t - o.hold; w = [(o.hover[0] - c[0]) * 8, 0.6 + u * u * 16, (o.hover[2] - c[2]) * 8]; if (c[1] > Y.top - 0.1 || u > (Y.top > 4 ? 1.7 : 1.3)) { fx.burst([c[0], c[1], c[2]], 'ring', { n: 3, color: '#c48bff' }); fx.burst([c[0], c[1], c[2]], 'stars', { n: 8, color: '#d9b0ff' }); sfx('pop', c, { pitch: 1.4 }); lifts.splice(i, 1); g.props.remove(p); o.done?.(); continue; } }
      const L = Math.hypot(...w), m = Math.min(1, 9 / (L || 1)); p.body.setLinvel(V3(w.map((v2) => v2 * m)), true); p.body.setAngvel(V3([0, 2.5 + Math.max(0, t - o.hold) * 9, 0]), true); }
  };
  // ---------- украсть: вещь подлетает, даёт себя рассмотреть и уходит столбом вверх, в тарелку ----------
  const lifts = []; Y.steal = (p, done = null, { hold = 0.62, hover = null } = {}) => { if (!p || p.state !== 'free') return false; W.knock(p, [0, 1, 0], 0.01, 'player'); p.hp = 9; if (p.brk) p.brk = { ...p.brk, tough: true, speed: 99 }; p.body.setGravityScale(0, true); p.col.setCollisionGroups(NONE); p.ghostUntil = 1e9; lifts.push({ p, at: W.t, hold, hover, done }); Y.ray(() => (W.props.includes(p) ? W.center(p) : null), Math.max(0.14, p.size * 0.5), hold + 0.1); Y.on = W.t + hold + 0.2; g.hands.gesture('take', { sec: hold }); sfx('beam', null, { vol: 0.6, pitch: 1.3 }); return true; };
  /** Светится ли луч прямо сейчас: это и видят люди. Мелочь в руке (вилка, кетчуп) — не в счёт. */
  Object.defineProperty(Y, 'lit', { get: () => W.t < Y.on || !!P.held && P.held.size > 0.3 });
  Y.busy = () => run.length > 0 || lifts.length > 0 || !!Y.drag?.on;      // drag.js: вещь за пальцем
  return Y;
}
