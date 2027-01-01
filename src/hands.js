/* src/hands.js — общее для рук дел: полёт в цель (взмахнул — попал), подпрыгивание, струи и россыпь, спасатель вещей. Картинка и физика; что куда летит, решают сами дела. */
export function createHands({ g }) {
  const { THREE, W, view, fx } = g, R = g.rng, air = [], hops = new Map(), H = {};
  /** Вещь p летит в to по дуге и зовёт then. path(k) — своя дорога. Вещь удержать нельзя: рука её отпускает. */
  H.fly = (p, to, { T: sec = 0.55, h = 0.7, q = [0, 0, 0, 1], spin = 2, then = null, path = null } = {}) => { if (p === g.player.held) W.drop({ soft: true }); p.ghostUntil = g.now + sec + 0.2; air.push({ p, a: [...p.pos], to, sec, h, q, spin, then, path, at: g.now }); };
  H.flying = (id) => air.some((o) => o.p.id === id);
  H.hop = (id, h = 0.22, sec = 0.6, f = Math.PI / 0.3) => { const p = W.prop(id); if (!p || p.state !== 'free') return; const o = hops.get(id); hops.set(id, { pos: o?.pos ?? [...p.pos], q: o?.q ?? [...p.q], h, sec, f, at: g.now }); };
  H.step = () => {
    for (let i = air.length - 1; i >= 0; i--) { const o = air[i], t = (g.now - o.at) / o.sec; if (!W.props.includes(o.p)) { air.splice(i, 1); o.then?.(o.p); continue; } const k = Math.min(1, t), a = (1 - k) * o.spin * Math.PI, y = [0, Math.sin(a / 2), 0, Math.cos(a / 2)], b = o.q, m = [y[3] * b[0] + y[1] * b[2], y[3] * b[1] + y[1] * b[3], y[3] * b[2] - y[1] * b[0], y[3] * b[3] - y[1] * b[1]], to = typeof o.to === 'function' ? o.to() : o.to; W.move(o.p, o.path ? o.path(k) : [0, 1, 2].map((j) => o.a[j] + (to[j] - o.a[j]) * k + (j === 1 ? Math.sin(k * Math.PI) * o.h : 0)), m); if (t >= 1) { air.splice(i, 1); o.then?.(o.p); } }
    for (const [id, o] of hops) { const p = W.prop(id), t = g.now - o.at; if (!p || p === g.player.held || t > o.sec) { hops.delete(id); if (p && p !== g.player.held) W.move(p, o.pos, o.q); continue; } W.move(p, [o.pos[0], o.pos[1] + Math.abs(Math.sin(t * o.f)) * o.h, o.pos[2]], o.q); }
  };
  H.tough = (p) => { if (p?.brk) p.brk = { ...p.brk, tough: true, speed: 99 }; return p; };
  /** Спасатель: list — [{ id, spec }], кого вернуть на место, если пропал или улетел за inside(точка). Вещь в полёте и в руке не трогает. */
  H.rescue = (list, inside) => { for (const { id, spec } of list) { const p = W.prop(id); if (H.flying(id) || p && (p === g.player.held || p.state === 'free' && inside(W.center(p)) || !/^(free|broken)$/.test(p.state))) continue; if (p) g.props.remove(p); H.tough(g.props.add({ ...spec })); fx.burst(spec.at, 'poof', { n: 6 }); } };
  return H;
}
/** Струи: kinds — { имя: { n, color, glow, size, long } }. Летят по баллистике, на земле остаются ненадолго. */
export function createSprays({ g, kinds }) {
  const { THREE, view } = g, R = g.rng, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), K = {};
  for (const [k, o] of Object.entries(kinds)) { const m = new THREE.InstancedMesh(o.box ? new THREE.BoxGeometry(o.size, o.size * 0.15, o.size * 3) : new THREE.IcosahedronGeometry(o.size ?? 0.03, 1), new THREE.MeshStandardMaterial({ color: o.color, emissive: o.glow ?? '#000000', emissiveIntensity: 0.6, roughness: 0.3 }), o.n); m.frustumCulled = false; m.userData.shy = true; m.visible = false; view.scene.add(m); K[k] = { ...o, m, i: 0, live: 0, a: Array.from({ length: o.n }, () => ({ t: 9, life: 1, p: [0, -9, 0], v: [0, 0, 0], r: [0, 0, 0], k: 1 })) }; }
  const J = { spray(kind, at, vel, { n = 3, spread = 0.6, life = 1.8, size = 1, jit = 0.06 } = {}) { const o = K[kind]; for (let i = 0; i < n; i++) { const a = o.a[o.i++ % o.n]; a.t = 0; a.life = life * (0.8 + R() * 0.4); a.p = at.map((x) => x + (R() - 0.5) * jit); a.v = vel.map((x) => x + (R() - 0.5) * 2 * spread); a.r = [R() * 6, R() * 6, R() * 9]; a.k = size * (0.7 + R() * 0.8); } o.m.visible = true; o.live = 1; } };
  J.step = (dt) => { for (const o of Object.values(K)) { if (!o.live) continue; let on = 0; for (let i = 0; i < o.n; i++) { const a = o.a[i]; if (a.t < a.life) { on++; a.t += dt; a.v[1] -= (o.fall ?? 9.8) * dt; for (let j = 0; j < 3; j++) a.p[j] += a.v[j] * dt; if (a.p[1] < 0.04) { a.p[1] = 0.04; a.v = [a.v[0] * 0.4, Math.abs(a.v[1]) * 0.15, a.v[2] * 0.4]; } } const k = a.t < a.life ? a.k * Math.min(1, (a.life - a.t) * 4) : 0, sp = Math.hypot(...a.v), st = o.long && sp > 0.5 ? 1 + sp * o.long : 1; if (o.long && sp > 0.5) q.setFromUnitVectors(UP, v.set(a.v[0] / sp, a.v[1] / sp, a.v[2] / sp)); else q.setFromEuler(e.set(a.r[0] + a.t * a.r[2], a.r[1], 0)); m4.compose(v.set(...a.p), q, s.set(k, k * st, k)); o.m.setMatrixAt(i, m4); } o.m.instanceMatrix.needsUpdate = true; if (!on) { o.live = 0; o.m.visible = false; } } };
  return J;
}
