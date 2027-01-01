/* src/camera.js — камера Тайлера: главный приём главы 2. Тайлер верит только тому, что попало в объектив: луч в кадре — улика, вне кадра — делай что хочешь.
   Кадр — конус от телефона: FOV градусов, RANGE метров, стены его закрывают. На асфальте и плитке он нарисован, попал в него — по краям экрана рамка видоискателя.
   frame() — чистый расчёт, годится тестам; createCamera — картинка, снимок и пост с лайками. */
export const CAM = { FOV: 54, RANGE: 6.2, HIGH: 1.42, TURN: 62, CHASE: 46 };      // градусов; м; м: высота телефона; °/с: водит сам; °/с: ведёт за тобой — бегом обгонишь
const DEG = Math.PI / 180, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Насколько точка q в кадре: 0 — нет, до 1 — крупно и по центру. cam: { at, yaw } — градусы, 0 — на +Z. */
export function frame(cam, q, C = CAM) { const dx = q[0] - cam.at[0], dz = q[2] - cam.at[2], d = Math.hypot(dx, dz); if (d > C.RANGE || d < 0.25) return 0; const a = Math.abs(((Math.atan2(dx, dz) / DEG - cam.yaw + 540) % 360) - 180), half = C.FOV / 2; return a > half ? 0 : Math.min(1, 0.45 + 0.35 * (1 - a / half) + 0.35 * (1 - d / C.RANGE)); }

export function createCamera({ g, L, me }) {
  const { THREE, W, player: P, view, fx, audio: A } = g, root = g.hud.root, K = { on: false, yaw: 0, at: [0, CAM.HIGH, 0], k: 0, fans: 12, red: 0, shots: 0 };
  // ---------- кадр на полу: сектор с рамкой ----------
  const geo = new THREE.BufferGeometry(), N = 28, pos = [], uv = [], ix = []; for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * CAM.FOV * DEG; for (const r of [0.06, 1]) { pos.push(Math.sin(a) * r * CAM.RANGE, 0, Math.cos(a) * r * CAM.RANGE); uv.push(i / N, r); } if (i < N) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uA: { value: 0 }, uR: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uA, uR, uT; varying vec2 vU; void main(){ float e = max(smoothstep(.055, .03, vU.x), smoothstep(.945, .97, vU.x)), c = smoothstep(.955, .975, vU.y) * step(.2, abs(vU.x - .5)), s = smoothstep(.02, .0, abs(fract(vU.y * 3. - uT * .5) - .5)) * .35; float a = (.16 * (1. - vU.y * .7) + max(e * (1. - vU.y * .45), c) * .75 + s * (1. - vU.y)) * uA; vec3 k = mix(vec3(.72, .92, 1.), vec3(1., .25, .2), uR); gl_FragColor = vec4(k * (1. + .6 * uR), a); }' });
  const floor = new THREE.Mesh(geo, mat); floor.frustumCulled = false; floor.renderOrder = 5; floor.visible = false; floor.userData.shy = true; view.scene.add(floor);
  // телефон в руке и огонёк записи
  const phone = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.165, 0.014), new THREE.MeshStandardMaterial({ color: '#16161c', roughness: 0.35 })), face = new THREE.Mesh(new THREE.PlaneGeometry(0.074, 0.15), new THREE.MeshBasicMaterial({ color: new THREE.Color('#bfe6ff').multiplyScalar(1.5) })), eye = new THREE.Mesh(new THREE.CircleGeometry(0.016, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3b30').multiplyScalar(2.6), fog: false })); face.position.z = -0.0078; face.rotation.y = Math.PI; eye.position.set(0.02, 0.055, 0.0078); phone.add(body, face, eye); phone.userData.shy = true; view.scene.add(phone); K.phone = phone;
  // ---------- рамка видоискателя на экране ----------
  const find = Object.assign(document.createElement('div'), { className: 'finder', innerHTML: `<i></i><i></i><i></i><i></i><b>● ${L(['IN TYLER’S SHOT', 'ТЫ В КАДРЕ'])}</b>` }); root.append(find);
  const post = Object.assign(document.createElement('div'), { className: 'post' }); root.append(post); let postTo = 0;
  /** Видна ли точка: в кадре и не за стеной. */
  K.sees = (q) => { const k = K.on ? frame(K, q) : 0; return k && W.ray(K.at, q, { onlyStatic: true, glass: true }).clear ? k : 0; };
  /** Точка перед объективом на r метров. */
  K.ahead = (r = 2.3, y = 0) => [K.at[0] + Math.sin(K.yaw * DEG) * r, y, K.at[2] + Math.cos(K.yaw * DEG) * r];
  let was = false; K.frame = (dt, now, hide) => {
    const on = K.on && !hide, d = flat(K.at, P.pos); K.k = on && !P.hide ? K.sees([P.pos[0], P.pos[1] + 0.85, P.pos[2]]) : 0; const inside = K.k > 0; K.red += ((inside ? 1 : 0) - K.red) * Math.min(1, dt * 8); mat.uniforms.uA.value += ((on && d < 16 ? 1 : 0) - mat.uniforms.uA.value) * Math.min(1, dt * 7); mat.uniforms.uR.value = K.red; mat.uniforms.uT.value = now; floor.visible = mat.uniforms.uA.value > 0.02; floor.position.set(K.at[0], K.ground ?? 0.03, K.at[2]); floor.rotation.y = K.yaw * DEG;
    const my = K.mine?.(); phone.visible = (!K.lost || !!my) && !hide; phone.position.set(...(my?.at ?? K.at)); phone.rotation.set(my?.flat ? Math.PI / 2 : 0, (my?.yaw ?? K.yaw) * DEG, 0, 'YXZ'); eye.visible = K.on && Math.sin(now * 7) > -0.3; if (inside !== was) { was = inside; find.classList.toggle('on', inside); if (inside && !P.hide) A.sfx('rec', { vol: 0.5 }); } if (postTo && now > postTo) { postTo = 0; post.classList.remove('on'); }
  };
  /** Снимок с телефона Тайлера. hero — с пришельцем в кадре; from, at — другая точка съёмки (селфи). → адрес картинки */
  K.shoot = async ({ hero = true, pose = 'cheer', from = null, at = null, fov = 50, mood = 'happy' } = {}) => {
    const f = from ?? [...K.at], q = at ?? (hero ? [P.pos[0], P.pos[1] + 0.72, P.pos[2]] : K.ahead(2, 1.3)), y = Math.atan2(f[0] - P.pos[0], f[2] - P.pos[2]) / DEG; A.sfx('shutter'); fx.flash('#ffffff', 0.5); const see = [floor.visible, phone.visible]; floor.visible = phone.visible = false;
    if (hero) { me.body.spec.place = g.place?.name; me.show(true); me.teleport([...P.pos], y); me.mood(mood).pose(pose === 'cheer' ? null : pose); if (pose === 'cheer') me.play('cheer'); await new Promise((ok) => setTimeout(ok, 220)); } const ph = g.photo({ from: f, at: q, fov, size: [300, 300] }); const url = ph.url(); if (hero) { me.show(false); me.teleport([70, 0, 64], 0); } [floor.visible, phone.visible] = see; K.shots++; return url;
  };
  /** Пост в ленте Тайлера: снимок, подпись, подписчики. */
  K.post = (url, text, fans = 1, sec = 4.2) => { const old = K.fans; K.fans += fans; post.innerHTML = `<img src="${url}"><p>${L(text)}</p><em>♥ ${3 + K.shots * 4} · ${old} → <b>${K.fans}</b> ${L(['followers', 'подписчиков'])}</em>`; post.classList.add('on'); postTo = g.now + sec; A.sfx('pop', { pitch: 1.5 }); };
  return K;
}
