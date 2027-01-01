/* src/herd.js — как живёт Бетси: ходит за сеном и просто за тобой, скучает и мычит, уступает дорогу, закрывает от фонаря, даёт себя красить и снимать колокольчик. Тело — cow.js.
   Режимы: pen — стоит в загоне, hay — за сеном в лапах, pal — гуляет следом, post — ждёт в точке дела, up — висит в луче, script — ведёт финал. Мешать она не умеет: столкнулся — отходит сама. */
import { createCow } from './cow.js';
import { SPOT } from './room3.js';
export const HERD = { R: 0.5, WALK: 1.25, TROT: 2.7, TURN: 2.6, HAY: [1.5, 2.1], PAL: [2.4, 3.8], LOST: 9, BORED: 45, SIDE: 0.42, LONG: 0.72, CLEAR: 1.25, BLOCK: 2.5 };      // м; м/с; рад/с; ближе первого не подходит, дальше второго идёт; м: отстала; с до «скучно»; полутолщина и полудлина тела; рад от взгляда: ближе — заслоняет дело; с: столько может заслонять
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export async function createHerd({ g, on = true }) {
  const { THREE, W, player: P, view, fx, audio: A } = g, R = g.rng; let skin = null;
  const C = await createCow({ THREE, rng: R, teach: (m) => view.light.teach(m, 'actor'), material: async (glb, i) => { await view.models.load(glb); return skin = view.models.material(glb, i, 'actor', { skin: true, tweak: (m) => { m.metalness = 0; m.roughness = 0.82; m.roughnessMap = m.metalnessMap = null; } }); } });
  C.root.userData.shy = true; C.root.userData.person = true; C.root.visible = on; view.scene.add(C.root); C.place(SPOT.bessie.at, 0); const H = { cow: C, mode: 'pen', post: null, hay: null, friend: false, last: 0, path: null, goal: null, calm: true }; let planAt = 0, mooAt = 20, munchAt = 0, stuck = 0, hoof = 0, lick = 0;
  const sfx = (n, o = {}) => A.sfx(n, { pos: [C.at[0], 1.2, C.at[2]], ...o }); C.onstep = (k, p) => { if (flat(p, P.pos) < 9) A.sfx('hoof', { pos: p, vol: 0.35, pitch: 0.9 + R() * 0.25 }); };
  H.show = (x) => { C.root.visible = x; }; H.moo = (long = 1, pitch = 1) => { C.moo(long); sfx('moo', { vol: 1, pitch }); mooAt = g.now + 14 + R() * 14; };
  /** Дать сена: жуёт sec секунд и довольна. */
  H.feed = (sec = 9) => { C.chew = Math.max(C.chew, sec); C.bored = 0; H.last = g.now; sfx('munch'); };
  H.to = (at, yaw = null) => { H.mode = 'post'; H.post = { at: [...at], yaw }; }; H.free = () => { if (H.mode === 'post' || H.mode === 'up') { H.mode = H.friend ? 'pal' : 'pen'; C.pose = 'stand'; } H.post = null; };
  const open = (a, b) => { const l = flat(a, b) || 1, k = (l + HERD.R) / l, e = [a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k]; return [0.35, 1].every((y) => W.ray([a[0], y, a[2]], [e[0], y, e[2]], { onlyStatic: true }).clear); };
  /** Идти к точке: путь сеткой людей, поворот не быстрее TURN, скорость — по расстоянию. → дошла ли */
  const walk = (to, near, dt, top = HERD.TROT, quick = false) => {
    const d = flat(C.at, to); if (d < near) { H.path = null; C.v = 0; return true; } if (!H.path || g.now > planAt || H.goal && flat(H.goal, to) > 0.8) { planAt = g.now + 0.6; H.goal = [...to]; H.path = W.wayTo({ pos: [C.at[0], 0, C.at[2]], radius: HERD.R - 0.06 }, [to[0], 0, to[2]]) ?? [to]; if (!H.path.length) H.path = [to]; }
    while (H.path.length > 1 && flat(H.path[0], C.at) < 0.45) H.path.shift(); const q = H.path[0], want = Math.atan2(q[0] - C.at[0], q[2] - C.at[2]), da = wrap(want - C.yaw), w = clamp(da * 4, -HERD.TURN, HERD.TURN), sp = Math.min(top, quick || d > 4.5 ? HERD.TROT : d > 2.8 ? 1.8 : HERD.WALK) * Math.max(0, Math.cos(da)) ** 1.5; C.w = w; C.yaw += w * dt; C.v += (sp - C.v) * Math.min(1, dt * 4);
    const s = C.v * dt, at = [C.at[0] + Math.sin(C.yaw) * s, C.at[1], C.at[2] + Math.cos(C.yaw) * s]; if (s > 0 && !open(C.at, at) && Math.abs(da) < 0.6) { stuck += dt; C.v *= 0.5; if (stuck > 0.5) { C.at = [C.at[0] + Math.sin(want) * dt * 1.2, C.at[1], C.at[2] + Math.cos(want) * dt * 1.2]; } return false; } stuck = Math.max(0, stuck - dt); C.at = at; return false;
  };
  const face = (yaw, dt) => { const d = wrap(yaw - C.yaw); C.w = Math.abs(d) < 0.06 ? 0 : clamp(d * 3, -1.7, 1.7); C.yaw += C.w * dt; };
  /** Точка на боку (k: −1 хвост … 1 грудь) с той стороны, где стоит q. */
  H.side = (q, far = 1.15, k = 0) => { const l = C.local(q), s = Math.sign(l[0]) || 1; return C.world([s * far, 0, k]); };
  /** Закрывает ли Бетси отрезок: за ней прячутся от фонаря. */
  H.covers = (a, b) => { const p = C.local(a), q = C.local(b), n = 14; for (let i = 1; i < n; i++) { const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, z = p[2] + (q[2] - p[2]) * k; if (Math.abs(x) < HERD.SIDE && Math.abs(z) < HERD.LONG + 0.15 && y > 0.3 && y < 1.4) return true; } return false; };
  /** Догнать прыжком: за спину игрока, на свободное место. */
  const catchUp = () => { const b = P.yaw; for (const a of [0, 0.7, -0.7, 1.4, -1.4]) for (const r of [3.4, 2.6]) { const q = [P.pos[0] + Math.sin(b + a) * r, 0, P.pos[2] + Math.cos(b + a) * r]; if (open([P.pos[0], 0, P.pos[2]], q)) { C.place(q, Math.atan2(P.pos[0] - q[0], P.pos[2] - q[2])); C.hop(null, 0.45, 0.3); fx.burst(q, 'poof', { n: 6 }); H.path = null; return; } } };
  /** Игрок занят делом и смотрит в сторону a (рад): уйти вбок или за спину, не через него. → идёт ли; не вышло за BLOCK с — прыжком */
  let spot = null, block = 0; const aside = (a, dt) => {
    const rel = (q) => wrap(Math.atan2(q[0] - P.pos[0], q[2] - P.pos[2]) - a), d = flat(C.at, P.pos), r = rel(C.at), bad = Math.abs(r) < HERD.CLEAR && d < 6; block = bad ? block + dt : 0; if (spot && Math.abs(rel(spot)) < HERD.CLEAR) spot = null;
    if (!spot && (bad || d > 6)) { const s = Math.sign(r) || 1; for (const l of [2.5, 1.9, 1.3]) { for (const w of [2.1, 1.75, 2.6, -2.1, -1.75, -2.6, 3.1]) { const b = a + w * s, q = [P.pos[0] + Math.sin(b) * l, 0, P.pos[2] + Math.cos(b) * l]; if (open([P.pos[0], 0, P.pos[2]], q)) { spot = q; break; } } if (spot) break; } H.path = null; }
    if (!spot) return false; if (block > HERD.BLOCK && !C.hopping()) { C.place(spot, Math.atan2(P.pos[0] - spot[0], P.pos[2] - spot[2])); C.hop(null, 0.45, 0.3); fx.burst(spot, 'poof', { n: 6 }); H.path = null; spot = null; block = 0; return false; }
    if (walk(spot, 0.35, dt, HERD.TROT, true)) { spot = null; return false; } return true;
  };
  H.step = (dt) => {
    const d = flat(C.at, P.pos); C.v = C.v ?? 0; if (H.mode !== 'script' && H.mode !== 'up') {
      if (H.hay) H.last = g.now; const near = H.hay ? HERD.HAY : HERD.PAL, lead = H.mode === 'pal'; let go = false, busy = null;
      if (H.post) { if (!walk(H.post.at, 0.3, dt)) go = true; else if (H.post.yaw !== null) face(typeof H.post.yaw === 'function' ? H.post.yaw() : H.post.yaw, dt); else C.w = 0; if (flat(C.at, H.post.at) > HERD.LOST && d > 7 && !W.ray(W.eye(), [C.at[0], 1, C.at[2]], { onlyStatic: true }).clear) { C.place(H.post.at, C.yaw); H.path = null; } }
      else if (lead && (busy = H.away?.() ?? null) !== null) { go = aside(busy, dt); H.moving = false; if (!go) C.w = 0; }
      else if (lead && !P.hide) { if (d > near[1] || H.moving && d > near[0]) { H.moving = !walk([P.pos[0], 0, P.pos[2]], near[0], dt); go = H.moving; } else { H.moving = false; const a = Math.atan2(P.pos[0] - C.at[0], P.pos[2] - C.at[2]); if (Math.abs(wrap(a - C.yaw)) > 0.9) face(a, dt); else C.w = 0; } if (d > HERD.LOST && H.friend && !C.hopping()) catchUp(); } else C.w = 0; if (!go) C.v += (0 - C.v) * Math.min(1, dt * 8);
      // уступает дорогу: игрок вплотную — шаг в сторону
      const l = C.local(P.pos), ox = Math.abs(l[0]) - HERD.SIDE - 0.3, oz = Math.abs(l[2]) - HERD.LONG - 0.3; if (ox < 0 && oz < 0 && !P.hide && !H.hold) { const side = ox > oz ? [Math.sign(l[0]) || 1, 0] : [0, Math.sign(l[2]) || 1], k = Math.min(0.06, -Math.max(ox, oz)), to = C.world([-side[0] * k, 0, -side[1] * k]); if (open(C.at, to)) C.at = [to[0], C.at[1], to[2]]; if (g.now > lick) { lick = g.now + 5; C.flick(); } }
      for (const p of W.props) { if (p.state !== 'free' || p.fixed || p.size > 0.9) continue; const c = W.center(p); if (c[1] > 1 || flat(c, C.at) > 1.1) continue; const q = C.local(c); if (Math.abs(q[0]) < 0.38 && Math.abs(q[2]) < 0.95 && C.speed > 0.3) { const a = C.yaw + (q[0] > 0 ? 1.3 : -1.3); W.knock(p, [Math.sin(a), 0.5, Math.cos(a)], 1.3, 'bessie'); } }
    }
    // лицо и голос
    C.gaze = H.look ? (typeof H.look === 'function' ? H.look() : H.look) : H.hay && d < 9 ? W.center(H.hay) : d < 8 && !P.hide ? [P.pos[0], 1.05, P.pos[2]] : null; C.bored += ((g.now - H.last > HERD.BORED && H.mode !== 'up' ? 1 : 0) - C.bored) * Math.min(1, dt * 0.8); if (C.chew > 0 && g.now > munchAt) { munchAt = g.now + 0.83; if (d < 7) sfx('munch', { vol: 0.35, pitch: 0.9 + R() * 0.2 }); }
    if (g.now > mooAt && H.mode !== 'script') { H.moo(1, 0.95 + R() * 0.1); g.emit('moo', { bored: C.bored > 0.5 }); } if (C.bell && C.ring > 3.2 && g.now > hoof) { hoof = g.now + 0.28; if (d < 9) sfx('cowbell', { vol: Math.min(0.4, C.ring * 0.05), pitch: 0.95 + R() * 0.1 }); } C.step(dt);
  };
  // ---------- краска: пишем прямо в развёртку ----------
  const tex = C.glb.textures[C.glb.materials[0].pbrMetallicRoughness.baseColorTexture.index], raw0 = C.glb.image(tex.source ?? tex.extensions.EXT_texture_webp.source), face0 = await createImageBitmap(new Blob([raw0.bytes], { type: raw0.mime }), { resizeWidth: 1024, resizeHeight: 1024 });      // своя копия: картинку из видеопамяти кит после загрузки отпускает
  let art = null; const P0 = C.mesh.geometry.attributes.position, UV = C.mesh.geometry.attributes.uv, IX = C.mesh.geometry.index.array, ray = new THREE.Raycaster();
  const canvas = () => { if (art) return art; if (!skin.map) return art = { q: new Proxy({}, { get: () => () => {}, set: () => true }), S: 1024, t: {}, raw: new Uint8Array(4) };      /* node: без картинки */ const im = face0, S = 1024, c = Object.assign(document.createElement('canvas'), { width: S, height: S }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, S, S); const o = skin.map, t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = o.wrapS; t.wrapT = o.wrapT; skin.map = t; skin.needsUpdate = true; art = { c, q, S, t, raw: q.getImageData(0, 0, S, S).data, n: 0 }; return art; };
  const tone = (u, v) => { const a = canvas(), i = (Math.min(a.S - 1, v * a.S | 0) * a.S + Math.min(a.S - 1, u * a.S | 0)) * 4; return a.raw[i] + a.raw[i + 1] + a.raw[i + 2] > 300 ? '#1c1816' : '#f6f1e6'; };
  /** Луч взгляда по корове → { pos, k } (k — вдоль тела, −1…1) или null. */
  H.hit = (e, d) => { ray.set(new THREE.Vector3(...e), new THREE.Vector3(...d)); ray.far = 4.5; C.root.updateMatrixWorld(true); C.mesh.boundingSphere = null; C.mesh.boundingBox = null; const h = ray.intersectObject(C.mesh, false)[0]; if (!h) return null; return { pos: h.point.toArray(), uv: [h.uv.x, h.uv.y], k: clamp(C.local(h.point.toArray())[2] / 0.75, -1, 1) }; };
  /** Мазок: белое становится чёрным, чёрное — белым. */
  H.dab = (h, r = 0.022) => { const a = canvas(), x = h.uv[0] * a.S, y = h.uv[1] * a.S; a.q.fillStyle = tone(...h.uv); a.q.beginPath(); a.q.ellipse(x, y, r * a.S, r * a.S * (0.7 + R() * 0.5), R() * 3, 0, 7); a.q.fill(); a.t.needsUpdate = true; };
  /** Готовая зебра: полосы по форме тела — каждый треугольник красится в развёртке. */
  H.zebra = () => { const a = canvas(), q = a.q, v3 = (i) => [P0.getX(i), P0.getY(i), P0.getZ(i)]; for (let t = 0; t < IX.length; t += 3) { const I = [IX[t], IX[t + 1], IX[t + 2]], c = [0, 1, 2].map((j) => I.reduce((s, i) => s + v3(i)[j], 0) / 3), [x, y, z] = c; if (z > 0.3 && y > 0.8 || y < 0.1 || z < -0.86 || y < 0.5 && z < -0.1 && Math.abs(x) < 0.14 || z > 0.5) continue; const leg = y < 0.5, f = leg ? y * 44 : (z + Math.sin(y * 7) * 0.05) * 30 + Math.abs(x) * 3, w = Math.sin(f); q.fillStyle = w > 0 ? '#1c1816' : '#f6f1e6'; q.strokeStyle = q.fillStyle; q.lineWidth = 1.4; q.beginPath(); I.forEach((i, k) => { const X = UV.getX(i) * a.S, Y = UV.getY(i) * a.S; k ? q.lineTo(X, Y) : q.moveTo(X, Y); }); q.closePath(); q.fill(); q.stroke(); } a.t.needsUpdate = true; };
  return H;
}
