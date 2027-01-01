/* src/cut.js — вынуть кусок запечённого дома: чулок, звезду, всю ёлку. Треугольники уходят из общей сетки в свою, материал и запечённый свет — те же.
   cut(scene, /static_living/, (x, y, z) => …) → THREE.Group; точки в координатах мира. hide() — пропало, move(dx, dy, dz)… — как у обычной группы. */
export function cut({ THREE, scene, names, test, pivot = [0, 0, 0], take = true }) {
  const root = new THREE.Group(), found = []; root.position.set(...pivot); scene.traverse((m) => { if (m.isMesh && names.test(m.name) && m.geometry.index) found.push(m); });
  for (const m of found) {
    const G = m.geometry, p = G.attributes.position, ix = G.index.array, U = G.userData, full = U.lean ? U.full : ix.length, ok = new Uint8Array(p.count), v = new THREE.Vector3(); m.updateWorldMatrix(true, false);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); ok[i] = test(v.x, v.y, v.z) ? 1 : 0; }
    // тяжёлая сетка места у кита — куски одного BatchedMesh с адресами в общем индексе: длину не менять, вынутое вырождать в точку. Хвост за full — облегчённые треугольники тени, их не брать
    const mine = []; for (let i = 0; i < ix.length; i += 3) if (ok[ix[i]] && ok[ix[i + 1]] && ok[ix[i + 2]] && (ix[i] !== ix[i + 1] || ix[i] !== ix[i + 2])) { if (i < full) mine.push(ix[i], ix[i + 1], ix[i + 2]); ix[i + 1] = ix[i + 2] = ix[i]; } if (!mine.length) continue; G.index.needsUpdate = true;
    if (take) { const map = new Map(), idx = mine.map((i) => { if (!map.has(i)) map.set(i, map.size); return map.get(i); }), geo = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(G.attributes)) { const n = a.itemSize, arr = new a.array.constructor(map.size * n); for (const [from, to] of map) for (let j = 0; j < n; j++) arr[to * n + j] = a.array[from * n + j]; geo.setAttribute(k, new THREE.BufferAttribute(arr, n, a.normalized)); }
      geo.setIndex(idx); geo.applyMatrix4(m.matrixWorld); geo.translate(-pivot[0], -pivot[1], -pivot[2]); const o = new THREE.Mesh(geo, m.material); o.name = 'cut:' + m.name; o.renderOrder = m.renderOrder; o.matrixAutoUpdate = true; o.frustumCulled = false; root.add(o); }
  }
  root.hide = () => { root.visible = false; }; if (take) scene.add(root); return root;
}
/** Убрать кусок дома, не заводя для него своих сеток: места треугольников запомнены заранее, hide() схлопывает их на месте. Ноль лишних вызовов, пока вещь висит. */
export function snip({ THREE, scene, names, test }) {
  const list = [], v = new THREE.Vector3(); scene.traverse((m) => {
    if (!m.isMesh || !names.test(m.name) || !m.geometry.index) return; const p = m.geometry.attributes.position, ix = m.geometry.index.array, ok = new Uint8Array(p.count), at = []; m.updateWorldMatrix(true, false); let n = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); n += ok[i] = test(v.x, v.y, v.z) ? 1 : 0; } if (!n) return; for (let i = 0; i < ix.length; i += 3) if (ok[ix[i]] && ok[ix[i + 1]] && ok[ix[i + 2]]) at.push(i); if (at.length) list.push([m.geometry.index, at]);
  });
  return { hide() { for (const [index, at] of list.splice(0)) { const ix = index.array; let lo = Infinity, hi = 0; for (const i of at) { ix[i + 1] = ix[i + 2] = ix[i]; lo = Math.min(lo, i); hi = Math.max(hi, i + 3); } index.addUpdateRange(lo, hi - lo); index.needsUpdate = true; } } };
}
