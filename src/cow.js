/* src/cow.js — Бетси: тело, походка, лицо. Кости и веса Tripo не годятся (бока висят на ногах, шея и уши — одна кость), поэтому скелет и веса здесь свои; сетка — assets/models/bessie.glb.
   Копыта стоят на земле по-настоящему: каждое помнит свою точку в мире и переставляется в очередь, поэтому не скользит ни на ходу, ни в повороте, ни когда корову сдвинули.
   Игры тут нет: createCow даёт тело, а куда идти и на кого смотреть, говорит herd.js. Оси модели: мордой в +Z, левый бок в +X, yaw — радианы, 0 — на +Z. */
import { parseGlb } from '../kit/glb.js';

const V = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Кости: имя → [родитель, точка]. Ноги считаются отдельно, от груди и крупа. */
const BONES = {
  root: [null, [0, 0, 0]], hips: ['root', [0, 0.9, -0.3]], chest: ['root', [0, 0.9, 0.0]], neck: ['chest', [0, 1.0, 0.27]], collar: ['neck', [0, 1.05, 0.42]], bell: ['collar', [0, 0.84, 0.56]], head: ['neck', [0, 1.14, 0.5]], jaw: ['head', [0, 1.03, 0.62]],
  earL: ['head', [0.2, 1.33, 0.55]], earR: ['head', [-0.2, 1.33, 0.55]], eyeL: ['head', [0.087, 1.275, 0.69]], eyeR: ['head', [-0.087, 1.275, 0.69]], lidL: ['head', [0.087, 1.275, 0.69]], lidR: ['head', [-0.087, 1.275, 0.69]], browL: ['head', [0.11, 1.435, 0.72]], browR: ['head', [-0.11, 1.435, 0.72]], tuft: ['head', [0, 1.45, 0.56]],
  tail1: ['hips', [0, 1.12, -0.84]], tail2: ['tail1', [0, 0.98, -0.95]], tail3: ['tail2', [0, 0.78, -0.96]], udder: ['hips', [0, 0.58, -0.45]],
};
const LEGS = { fl: { up: 'chest', H: [0.19, 0.7, 0.24], K: [0.19, 0.34, 0.235], A: [0.175, 0.08, 0.26], bend: 1 }, fr: { up: 'chest', H: [-0.19, 0.7, 0.24], K: [-0.19, 0.34, 0.235], A: [-0.175, 0.08, 0.26], bend: 1 }, rl: { up: 'hips', H: [0.19, 0.74, -0.58], K: [0.21, 0.35, -0.67], A: [0.215, 0.085, -0.645], bend: -1 }, rr: { up: 'hips', H: [-0.19, 0.74, -0.58], K: [-0.21, 0.35, -0.67], A: [-0.215, 0.085, -0.645], bend: -1 } };
for (const [k, l] of Object.entries(LEGS)) { BONES[k + 'U'] = ['root', l.H]; BONES[k + 'D'] = ['root', l.K]; BONES[k + 'H'] = ['root', l.A]; }
export const GAIT = { DUTY: 0.64, PHASE: { rl: 0, fl: 0.24, rr: 0.5, fr: 0.74 }, STRIDE: 0.34, LONG: 0.62, LIFT: 0.075, LOW: 0.035 };      // доля цикла на земле; очередь ног — коровья, по диагонали внахлёст; м: путь тела за опору шагом и рысью; подъём копыта; присед

/** Кому принадлежит вершина: [[кость, вес]…]. Куски сетки (глаз, бровь, рог, копыто) узнаём по их коробке. */
function weigh(p, c) {
  const [x, y, z] = p, L = x > 0 ? 'L' : 'R', size = c.b.map((v, i) => v - c.a[i]), mid = c.b.map((v, i) => (v + c.a[i]) / 2);
  if (c.n < 2000) {
    if (c.b[1] < 0.12) return [[(mid[2] > 0 ? 'f' : 'r') + (mid[0] > 0 ? 'l' : 'r') + 'H', 1]];
    if (Math.abs(mid[0]) < 0.06 && mid[1] < 0.84 && mid[2] > 0.5) return [['bell', 1]];
    if (size[0] > 0.4 || mid[1] < 1.15 && Math.abs(mid[0]) > 0.02) return [['collar', 1]];
    if (mid[1] > 1.4 && size[0] < 0.12 && mid[2] > 0.7) return [['brow' + L, 1]]; if (mid[1] > 1.4 && size[0] > 0.2) return [['tuft', 1]]; if (mid[1] > 1.45) return [['head', 1]];
    return [[(c.a[1] < 1.22 ? 'eye' : 'lid') + L, 1]];
  }
  const w = {}, add = (b, v) => { if (v > 0.001) w[b] = (w[b] ?? 0) + v; }; let left = 1; const take = (b, k) => { const v = left * k; add(b, v); left -= v; return v; };
  // хвост: отдельная полоса за крупом
  const tail = ss(-0.84, -0.89, z) * ss(0.16, 0.1, Math.abs(x)) * ss(1.17, 1.1, y); if (tail) { const a = ss(1.06, 0.96, y), b = ss(0.86, 0.74, y); add('tail3', tail * b); add('tail2', tail * a * (1 - b)); add('tail1', tail * (1 - a) * (1 - b)); left -= tail; }
  // шея и голова — по плоскости ошейника
  const t = (y - 1.02) * 0.42 + (z - 0.4) * 0.91, up = ss(0.55, 0.68, y), nk = ss(-0.17, 0.0, t) * up; let head = ss(0.02, 0.17, t) * up;
  const jaw = head * ss(0.985, 0.935, y - Math.max(0, 0.78 - z) * 0.35) * ss(0.6, 0.74, z), ear = head * ss(0.185, 0.25, Math.abs(x)) * ss(1.08, 1.15, y); take('jaw', jaw); take('ear' + L, ear); take('head', Math.max(0, head - jaw - ear) / (1 - Math.max(jaw, ear) + 1e-6)); take('neck', nk * (1 - head));
  // ноги: сверху растворяются в боку
  const s = x > 0 ? 'l' : 'r', front = ss(-0.06, 0.1, z) * ss(0.52, 0.42, z + Math.max(0, y - 0.5)), rear = ss(-0.3, -0.42, z), leg = (k, hi, lo, f) => { const side = Math.max(ss(0.02, 0.1, Math.abs(x)), ss(0.44, 0.36, y)), u = ss(hi, lo, y) * f * side; if (!u) return; const dn = ss(k === 'f' ? 0.4 : 0.42, k === 'f' ? 0.28 : 0.3, y); take(k + s + 'D', u * dn); take(k + s + 'U', u * (1 - dn) / (1 - u * dn + 1e-6)); };
  const ud = rear < 1 ? ss(0.52, 0.44, y) * ss(-0.68, -0.6, z) * ss(-0.1, -0.22, z) * ss(0.17, 0.1, Math.abs(x)) : ss(0.5, 0.42, y) * ss(0.13, 0.08, Math.abs(x)) * ss(-0.68, -0.6, z); take('udder', ud); leg('f', 0.78, 0.5, front); leg('r', 0.86, 0.5, rear);
  const h = ss(0.08, -0.36, z); take('hips', h); add('chest', left); return Object.entries(w);
}
/** Сетка коровы с нашими костями; bell — сетка одного колокольчика: его снимают и вешают. */
export function build(THREE, glb) {
  const prim = glb.mesh(glb.nodes.find((n) => n.mesh !== null).mesh).prims[0], P = Float32Array.from(glb.floats(prim.at.POSITION)), N = P.length / 3, I = prim.idx, f = Int32Array.from({ length: N }, (_, i) => i), root = (i) => { while (f[i] !== i) i = f[i] = f[f[i]]; return i; }, key = new Map();
  for (let i = 0; i < N; i++) { const k = `${Math.round(P[i * 3] * 1e4)},${Math.round(P[i * 3 + 1] * 1e4)},${Math.round(P[i * 3 + 2] * 1e4)}`; if (key.has(k)) f[root(i)] = root(key.get(k)); else key.set(k, i); } for (let i = 0; i < I.length; i += 3) { f[root(I[i])] = root(I[i + 1]); f[root(I[i + 1])] = root(I[i + 2]); }
  const parts = new Map(); for (let i = 0; i < N; i++) { const r = root(i); let c = parts.get(r); if (!c) parts.set(r, c = { n: 0, a: [9, 9, 9], b: [-9, -9, -9] }); c.n++; for (let j = 0; j < 3; j++) { c.a[j] = Math.min(c.a[j], P[i * 3 + j]); c.b[j] = Math.max(c.b[j], P[i * 3 + j]); } }
  const names = Object.keys(BONES), ix = Object.fromEntries(names.map((n, i) => [n, i])), J = new Uint16Array(N * 4), W = new Float32Array(N * 4), ring = []; for (let i = 0; i < N; i++) { const l = weigh([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], parts.get(root(i))).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((v, e) => v + e[1], 0) || 1; l.forEach(([b, v], k) => { J[i * 4 + k] = ix[b]; W[i * 4 + k] = v / s; }); if (l[0][0] === 'bell') ring.push(i); }
  const geo = new THREE.BufferGeometry(), F3 = (a, n) => new THREE.BufferAttribute(Float32Array.from(glb.floats(a)), n); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', F3(prim.at.NORMAL, 3)); geo.setAttribute('uv', F3(prim.at.TEXCOORD_0, 2)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const set = new Map(ring.map((v, i) => [v, i])), bell = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = geo.attributes[k], n = a.itemSize, o = new Float32Array(ring.length * n); ring.forEach((v, i) => { for (let j = 0; j < n; j++) o[i * n + j] = a.array[v * n + j] - (k === 'position' ? [0, 0.58, 0.6][j] : 0); }); bell.setAttribute(k, new THREE.BufferAttribute(o, n)); } bell.setIndex([...I].filter((_, i) => { const t = i - i % 3; return set.has(I[t]) && set.has(I[t + 1]) && set.has(I[t + 2]); }).map((v) => set.get(v)));
  return { geo, bell, names, mat: prim.mat };
}

export async function createCow({ THREE, url = 'assets/models/bessie.glb', material = null, rng = () => 0.5, teach = (m) => m }) {
  const glb = parseGlb(await (await fetch(url)).arrayBuffer(), 'bessie'), B0 = build(THREE, glb), mat = await material(glb, B0.mat), bones = {}, list = B0.names.map((n) => { const [up, at] = BONES[n], b = bones[n] = new THREE.Bone(), o = up ? BONES[up][1] : [0, 0, 0]; b.name = n; b.position.set(at[0] - o[0], at[1] - o[1], at[2] - o[2]); b.userData.rest = b.position.clone(); if (up) bones[up].add(b); return b; });
  const mesh = new THREE.SkinnedMesh(B0.geo, mat), root = new THREE.Group(); mesh.add(list[0]); list[0].updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = true; root.add(mesh);
  const bellMesh = () => new THREE.Mesh(B0.bell, mat), E = new THREE.Euler(0, 0, 0, 'YXZ'), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), rot = (n, x = 0, y = 0, z = 0) => bones[n].quaternion.setFromEuler(E.set(x, y, z)), R = rng;
  // веко: чёрная скорлупка над глазом; моргает вместе с ресницами
  const lidG = new THREE.SphereGeometry(0.093, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), lidM = teach(new THREE.MeshStandardMaterial({ color: '#2b2523', roughness: 1 })), lids = ['L', 'R'].map((s) => { const m = new THREE.Mesh(lidG, lidM); m.userData.lid = s; bones['lid' + s].add(m); return m; });
  // клок сена во рту
  const hay = new THREE.Group(), hm = teach(new THREE.MeshStandardMaterial({ color: '#e0bf62', roughness: 0.9 })), hg = new THREE.CylinderGeometry(0.0035, 0.005, 0.26, 4); for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(hg, hm), a = (i / 10 - 0.5) * 1.9; m.position.set(Math.sin(a) * 0.15, 0.005 * (i % 3), Math.cos(a) * 0.05); m.rotation.set(0.5 + (i * 7 % 5) * 0.2, 0, Math.PI / 2 - a * 0.9 + (i % 2 ? 0.25 : -0.2)); hay.add(m); } hay.position.set(0, -0.075, 0.24); hay.visible = false; bones.jaw.add(hay);

  const C = { root, mesh, bones, glb, mat, bellMesh, at: [0, 0, 0], yaw: 0, v: 0, w: 0, speed: 0, pose: 'stand', gaze: null, chew: 0, bored: 0, joy: 0, scared: 0, bell: true, mouth: 0, tailUp: 0, steps: 0, spin: 0, tilt: 0 };
  const S = {}, spring = (k, to, dt, st = 60, d = 0.65) => { const o = S[k] ??= { x: to, v: 0 }; o.v += ((to - o.x) * st - o.v * 2 * d * Math.sqrt(st)) * dt; o.x += o.v * dt; return o.x; }, soft = (k, to, dt, r = 5) => { S[k] = (S[k] ?? to) + (to - (S[k] ?? to)) * Math.min(1, dt * r); return S[k]; };
  const world = (p, yaw = C.yaw, at = C.at) => { const s = Math.sin(yaw), c = Math.cos(yaw); return [at[0] + p[0] * c + p[2] * s, at[1] + p[1], at[2] - p[0] * s + p[2] * c]; }, local = (p) => { const x = p[0] - C.at[0], z = p[2] - C.at[2], s = Math.sin(C.yaw), c = Math.cos(C.yaw); return [x * c - z * s, p[1] - C.at[1], x * s + z * c]; };
  const feet = Object.fromEntries(Object.entries(LEGS).map(([k, l]) => [k, { k, l, p: null, from: null, t: 1, sec: 0.3, lift: 0, swing: false, pad: [l.A[0], 0, l.A[2] + 0.02] }])); let phase = 0, turnFoot = 0, blinkAt = 1.5, blink = 0, flick = { L: 0, R: 0 }, flickAt = 2, mooT = 9, mooK = 1, shakeT = 9, air = 0, lie = 0, hop = null, was = [0, 0, 0], t = 0, lick = 0;
  C.place = (at, yaw = C.yaw) => { C.at = [...at]; C.yaw = yaw; for (const f of Object.values(feet)) { f.p = world(f.pad); f.swing = false; f.t = 1; } };
  C.moo = (long = 1) => { mooT = 0; mooK = long; }; C.shake = () => { shakeT = 0; }; C.flick = () => { flick.L = flick.R = 1; }; C.blink = () => { blink = 1; };
  /** Прыжок: подскочила от радости или догоняет. */
  C.hop = (to = null, sec = 0.5, h = 0.35) => { hop = { a: [...C.at], b: to ?? [...C.at], t: 0, sec, h }; }; C.hopping = () => !!hop;
  C.place([0, 0, 0], 0);

  /** Один такт. v — м/с вперёд, w — рад/с: корову ведёт хозяин, он же пишет at и yaw; тело подстраивает ноги. */
  C.step = (dt) => {
    t += dt; C.speed = soft('speed', Math.hypot(C.at[0] - was[0], C.at[2] - was[2]) / Math.max(dt, 1e-4), dt, 12); was = [...C.at]; const mv = C.pose === 'hang' ? 0 : C.speed, run = ss(1.3, 2.4, mv), hang = air = soft('hang', C.pose === 'hang' ? 1 : 0, dt, 4), down = lie = soft('lie', C.pose === 'lie' ? 1 : 0, dt, 2.6), eat = soft('eat', C.pose === 'eat' ? 1 : 0, dt, 3.2); let jumpY = 0, tuck = 0;
    if (hop) { hop.t += dt; const k = Math.min(1, hop.t / hop.sec); C.at = [0, 1, 2].map((i) => hop.a[i] + (hop.b[i] - hop.a[i]) * k); jumpY = Math.sin(k * Math.PI) * hop.h; tuck = Math.sin(k * Math.PI); was = [...C.at]; if (k >= 1) { hop = null; for (const f of Object.values(feet)) f.p = world(f.pad); S.bob = { x: -0.09, v: -0.6 }; } }
    // ---------- ноги: очередь, точка приземления, дуга ----------
    const stride = GAIT.STRIDE + (GAIT.LONG - GAIT.STRIDE) * run, duty = GAIT.DUTY - run * 0.14, T = mv > 0.04 ? clamp(stride / mv / duty, 0.4, 1.5) : 0.9, go = mv > 0.07 && !hang && !hop || Math.abs(C.w) > 0.25 && !hang && !hop; if (go) phase = (phase + dt / T) % 1;
    for (const f of Object.values(feet)) {
      if (!f.p) f.p = world(f.pad); const ph = (phase - GAIT.PHASE[f.k] + 1 + (run > 0.5 && f.k[0] === 'f' ? 0.74 : 0)) % 1, home = world(f.pad), d = Math.hypot(home[0] - f.p[0], home[2] - f.p[2]); if (hop || hang > 0.5 || d > 1.1) { f.p = home; f.swing = false; f.lift = 0; continue; }
      if (!f.swing) { const idle = !go && d > 0.06 && !Object.values(feet).some((o) => o.swing); if (go && ph >= duty && ph < duty + 0.3 || idle) { f.swing = true; f.t = 0; f.sec = go ? (1 - duty) * T * (1 - (ph - duty) / (1 - duty) * 0.9) : 0.26; f.from = [...f.p]; C.steps++; } }
      if (f.swing) { f.t = Math.min(1, f.t + dt / f.sec); const left = (1 - f.t) * f.sec, lead = go ? left + duty * T * 0.5 : left, y2 = C.yaw + C.w * lead, at2 = [C.at[0] + Math.sin(C.yaw + C.w * lead * 0.5) * (C.v || 0) * lead, C.at[1], C.at[2] + Math.cos(C.yaw + C.w * lead * 0.5) * (C.v || 0) * lead], to = world(f.pad, y2, at2), k = ss(0, 1, f.t); f.p = [f.from[0] + (to[0] - f.from[0]) * k, 0, f.from[2] + (to[2] - f.from[2]) * k]; f.lift = Math.sin(f.t * Math.PI) * (GAIT.LIFT + run * 0.08) * (go ? 1 : 0.6); if (f.t >= 1) { f.swing = false; f.lift = 0; C.onstep?.(f.k, f.p); } }
    }
    // ---------- тело ----------
    const ph2 = phase * Math.PI * 4, amp = clamp(mv / 0.8, 0, 1) * (1 - hang), breath = Math.sin(t * 1.7), munch = C.chew > 0 ? 1 : 0, ham = C.joy; C.chew = Math.max(0, C.chew - dt);
    const low = GAIT.LOW * amp + run * 0.05 + down * 0.43, bob = spring('bob', Math.sin(ph2 + 0.6) * 0.013 * amp + run * Math.sin(ph2) * 0.02, dt, 160, 0.5) + ham * Math.abs(Math.sin(t * 7)) * 0.05, sway = spring('sway', Math.sin(phase * Math.PI * 2 + 0.4) * 0.035 * amp, dt, 120), y0 = C.at[1] + jumpY + bob - low; root.position.set(C.at[0], 0, C.at[2]); root.rotation.set(C.tilt, C.yaw, C.spin, 'YXZ'); bones.root.position.set(sway * 0.5, y0 + breath * 0.003, 0);
    rot('root', hang * Math.sin(t * 0.9) * 0.1 + tuck * -0.12 + run * Math.sin(ph2) * 0.03, 0, sway * 0.7 + hang * Math.sin(t * 0.7) * 0.12); rot('chest', eat * 0.24 - run * 0.02 + breath * 0.006, sway * -0.5, sway * -0.8); rot('hips', Math.sin(ph2) * 0.012 * amp, sway * 0.9, sway * 1.1 + ham * Math.sin(t * 7) * 0.1);
    // ---------- шея и голова: смотрит на цель, жуёт, кивает в такт шагу ----------
    mooT += dt; shakeT += dt; const mo = mooT < 1.5 * mooK ? Math.sin(Math.min(1, mooT / (1.5 * mooK)) * Math.PI) ** 0.5 : 0, sh = shakeT < 0.8 ? Math.sin(shakeT * 34) * (1 - shakeT / 0.8) : 0; let gy = 0, gp = 0.05 - amp * 0.04, far = 9; const g = typeof C.gaze === 'function' ? C.gaze() : C.gaze;
    if (g) { const l = local(g), dx = l[0], dz = l[2] - 0.55, dy = l[1] + C.at[1] - (1.24 - low + y0 * 0); far = Math.hypot(dx, dz); gy = wrap(Math.atan2(dx, dz)); gp = -Math.atan2(dy, Math.max(0.5, far)); if (Math.abs(gy) > 2.3) gy = Math.sign(S.hy?.x ?? gy) * 2.3; } const hy = clamp(gy, -1.25, 1.25), hp = clamp(gp, -0.5, 0.55), ny = spring('hy', hy * (1 - eat), dt, 46, 0.75), np = spring('hp', hp * (1 - eat), dt, 46, 0.7), nod = Math.sin(ph2 - 0.5) * 0.045 * amp + run * Math.sin(ph2) * 0.06, lag = spring('lag', clamp((C.v || 0) - C.speed, -1, 1) * 0.15, dt, 80, 0.4);
    const grind = munch * (1 - mo); S.ch = (S.ch ?? 0) + dt * (grind ? 7.6 : 0); const cx = Math.sin(S.ch) * 0.03 * grind, cy = (0.5 - 0.5 * Math.cos(S.ch * 2)) * grind; C.mouth = Math.max(mo, cy * 0.45); hay.visible = munch > 0; hay.scale.setScalar(clamp(C.chew / 1.5, 0.35, 1)); hay.rotation.z = Math.sin(S.ch) * 0.2;
    rot('neck', eat * 0.92 + np * 0.42 + nod - mo * 0.16 - run * 0.1 + hang * 0.1 + lag, ny * 0.52, sh * 0.12); rot('head', eat * 0.34 + np * 0.58 - nod * 0.6 - mo * 0.2 + cy * 0.02 + Math.sin(t * 0.8) * 0.01, ny * 0.5 + sh * 0.28, ny * -0.1 + sh * 0.25 + spring('cock', C.bored * 0.12 + (C.cock ?? 0), dt, 30)); rot('collar', -np * 0.1, -ny * 0.08, 0);
    bones.jaw.position.copy(bones.jaw.userData.rest); bones.jaw.position.x += cx; bones.jaw.position.y -= C.mouth * 0.028; rot('jaw', C.mouth * 0.24, cx * 2, 0);
    // ---------- лицо ----------
    if (t > blinkAt) { blink = 1; blinkAt = t + 1.6 + R() * 3.4; if (R() < 0.25) blinkAt = t + 0.3; } blink = Math.max(0, blink - dt * 5.5); const close = clamp(Math.max(blink > 0 ? Math.sin(Math.min(1, blink) * Math.PI) ** 0.6 : 0, C.bored * 0.5, mo * 0.75, eat * 0.35, C.sleep ?? 0, ham * 0.3) - C.scared * 0.3, 0, 1), ey = clamp(wrap(gy - ny), -0.42, 0.42) + Math.sin(t * 0.63) * 0.03, ep = clamp(gp - np, -0.25, 0.3); S.ey = soft('ey', ey, dt, 14); S.ep = soft('ep', ep, dt, 14);
    for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; rot('eye' + s, S.ep, S.ey, 0); rot('lid' + s, close * 0.62, 0, 0); const m = lids[k > 0 ? 0 : 1]; m.visible = close > 0.04; m.rotation.x = -1.25 + close * 1.85; bones['brow' + s].position.copy(bones['brow' + s].userData.rest); bones['brow' + s].position.y += C.scared * 0.028 + ham * 0.015 - C.bored * 0.018 + Math.sin(t * 0.9 + k) * 0.002 + mo * 0.01; rot('brow' + s, 0, 0, k * (C.bored * 0.25 - C.scared * 0.3)); }
    if (t > flickAt) { flick[R() < 0.5 ? 'L' : 'R'] = 1; flickAt = t + 1.2 + R() * 3; } for (const s of ['L', 'R']) { flick[s] = Math.max(0, flick[s] - dt * 2.4); const k = s === 'L' ? 1 : -1, a = Math.sin(flick[s] * 21) * flick[s] * 0.5, droop = C.bored * 0.5 + down * 0.15 - C.scared * 0.35 - mo * 0.1 + run * 0.3; rot('ear' + s, Math.sin(ph2 + k) * 0.03 * amp, k * (-0.1 + run * 0.35 + a * 0.5), k * -(droop - a * 0.4) + sh * 0.5); }
    rot('tuft', spring('tuft', -np * 0.1 + nod * 2, dt, 90, 0.25), 0, spring('tuftz', sh * 0.4 - C.w * 0.05, dt, 90, 0.25));
    // ---------- хвост, вымя, колокольчик ----------
    const sw = Math.sin(t * 1.5) * Math.sin(t * 0.37 + 1) ** 2, tl = C.tailUp + ham * 0.8 + run * 0.9 + hang * 0.5 + C.scared * 1.1; rot('tail1', soft('tl', tl, dt, 4) * 0.9, 0, sw * 0.4 + sway); rot('tail2', tl * 0.25 + Math.sin(t * 2.1) * 0.05 + hang * 0.3, 0, spring('t2', sw * 0.7 + sway * 2, dt, 40, 0.3)); rot('tail3', -tl * 0.25, 0, spring('t3', sw * 1.1 + sway * 3, dt, 30, 0.22)); rot('udder', spring('ud', Math.sin(ph2) * 0.1 * amp, dt, 120, 0.18), 0, spring('udz', sway * 3, dt, 120, 0.18)); const bl = spring('bell', -np * 0.5 + nod * 3 + run * Math.sin(ph2) * 0.4, dt, 110, 0.12); rot('bell', bl, 0, spring('bellz', -sway * 6 + cx * 3 + sh * 0.9 - ny * 0.1, dt, 110, 0.12)); bones.bell.scale.setScalar(C.bell ? 1 : 1e-4); C.ring = Math.abs(S.bell.v) + Math.abs(S.bellz.v);
    // ---------- ноги: колено ищется само ----------
    for (const b of ['chest', 'hips', 'root']) bones[b].updateMatrix(); for (const f of Object.values(feet)) {
      const l = f.l, up = bones[l.up], H = v1.set(l.H[0] - BONES[l.up][1][0], l.H[1] - BONES[l.up][1][1], l.H[2] - BONES[l.up][1][2]).applyMatrix4(up.matrix).applyMatrix4(bones.root.matrix).toArray(), lf = local(f.p), fl = f.lift, i = l.bend > 0 ? 1 : -1, hx = Math.sign(l.H[0]);
      let A = [lf[0] + (l.A[0] - f.pad[0]), l.A[1] + fl + (f.g ?? 0), lf[2] - 0.02], pitch = fl * 4.2 * (l.bend > 0 ? 1 : 0.8) + (f.swing ? (1 - f.t) * 0.3 : 0);
      if (hang > 0.01) { const p = t * 3.1 + GAIT.PHASE[f.k] * 6.28, D = [l.A[0] + hx * 0.09, y0 + 0.12 + Math.cos(p) * 0.05, l.A[2] + i * 0.06 + Math.sin(p) * 0.15]; A = A.map((v, j) => v + (D[j] - v) * hang); pitch += (0.5 + Math.sin(p) * 0.3) * hang; }
      if (tuck > 0) { A[1] = A[1] * (1 - tuck) + (y0 + 0.28) * tuck; A[2] -= tuck * 0.12 * i; pitch += tuck * 0.7; } if (down > 0.01) { const D = l.bend > 0 ? [hx * 0.17, 0.05, 0.16] : [hx * 0.34, 0.06, -0.3]; A = A.map((v, j) => v + (D[j] - v) * down); pitch += down * (l.bend > 0 ? 1.4 : 0.2); }
      const L1 = Math.hypot(...V(l.K, l.H, -1)), L2 = Math.hypot(...V(l.A, l.K, -1)); let D = V(A, H, -1), d = Math.hypot(...D); const mx = (L1 + L2) * 0.999; if (d > mx) { const k = mx / d; D = D.map((v) => v * k); A = V(H, D); d = mx; } const u = D.map((v) => v / (d || 1)), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d || 1), -1, 1)), po = [hx * (down * 0.9 + hang * 0.15), -Math.sign(u[2] || 1) * 0, l.bend], dt2 = po[0] * u[0] + po[1] * u[1] + po[2] * u[2], n0 = po.map((v, j) => v - u[j] * dt2), nl = Math.hypot(...n0) || 1, K = [0, 1, 2].map((j) => H[j] + u[j] * Math.cos(a) * L1 + n0[j] / nl * Math.sin(a) * L1);
      const put = (bn, at, from, to) => { const b = bones[bn]; b.position.set(...at); b.quaternion.setFromUnitVectors(v1.set(...from).normalize(), v2.set(...to).normalize()); }; put(f.k + 'U', H, V(l.K, l.H, -1), V(K, H, -1)); put(f.k + 'D', K, V(l.A, l.K, -1), V(A, K, -1)); bones[f.k + 'H'].position.set(...A); bones[f.k + 'H'].quaternion.setFromEuler(E.set(pitch, 0, 0));
      // кости ног лежат в корне, а корень качается: снимаем его поворот
      q1.copy(bones.root.quaternion).invert(); for (const s of ['U', 'D', 'H']) { const b = bones[f.k + s]; b.position.sub(bones.root.position).applyQuaternion(q1); b.quaternion.premultiply(q1); }
    }
  };
  /** Точки тела в мире: 'mouth', 'head', 'bell', 'udder', 'back', 'side'. */
  const MARK = { mouth: ['jaw', [0, -0.05, 0.3]], head: ['head', [0, 0.15, 0.12]], bell: ['bell', [0, -0.12, 0.03]], udder: ['udder', [0, -0.2, 0.04]], back: ['chest', [0, 0.42, -0.1]] }; C.mark = (n) => { const [b, o] = MARK[n]; root.updateMatrixWorld(true); return bones[b].localToWorld(v1.set(...o)).toArray(); };
  C.feet = feet; C.world = world; C.local = local; return C;
}
