/* src/trunk.js — поймали: багажник, нелепая шапка, край пустыни. Дела целы, видно, что потерял. */

const HATS = [['cowboy', ['Exhibit A: “a small sheriff”.', 'Улика А: «маленький шериф».']], ['tophat', ['They think you are a magician.', 'Они решили, что ты фокусник.']], ['chef', ['They asked you for soup.', 'Они попросили у тебя суп.']], ['crown', ['They bowed. Then threw you out.', 'Они поклонились. Потом выкинули.']], ['beanie', ['“Just a cold child.”', '«Просто замёрзший ребёнок».']]];
const TALK = [['It’s GREEN, Gary.', 'Он ЗЕЛЁНЫЙ, Гэри.'], ['Kids eat vegetables, Steve.', 'Дети едят овощи, Стив.'], ['…Did it just HISS at me?', '…Он на меня ШИПИТ?'], ['Put a hat on it. Looks human.', 'Надень шапку. Вылитый человек.']];

/** dump() — где его выкинули (там снимок), back() — куда он прокрался: сразу внутрь, мимо двери. */
export function createTrunk({ g, D, L, me, danger, dump, back }) {
  const P = g.player, root = g.hud.root, T = { on: false }, wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000 / Math.max(0.2, g.speed || 1))); let n = D.state.caught;
  T.run = async () => {
    if (T.on) return; T.on = true; P.enabled = false; if (P.held) g.W.drop({ soft: true }); if (g.hides.now) g.hides.exit({ quiet: true }); root.classList.add('show'); const e = Object.assign(document.createElement('div'), { className: 'trunk', innerHTML: '<i></i><p></p>' }); root.append(e); g.audio.sfx('trunk', { vol: 1.4 }); await wait(0.5); e.classList.add('on'); await wait(0.5);
    const p = e.querySelector('p'), hum = g.audio.loop('engine', { every: 0.5 }); for (let i = 0; i < 2; i++) { p.textContent = L(TALK[(n * 2 + i) % TALK.length]); p.className = 'on'; g.audio.voice(i ? { pitch: 165, speed: 1.1 } : { pitch: 120, speed: 1 }, 'suspicious', { sec: 0.9 }); await wait(1.5); p.className = ''; await wait(0.15); } hum.stop();
    danger.reset(); const DUMP = dump(); P.teleport(DUMP.at, DUMP.yaw); const lost = D.caught(), [hat, cap] = HATS[n++ % HATS.length]; const url = await shoot(hat); g.audio.sfx('shutter'); e.classList.remove('on'); await wait(0.25);
    await g.hud.card({ title: L(DUMP.title ?? ['Thrown out in the desert', 'Выкинули в пустыню']), html: `<img class="mug" src="${url}"><p>${L(cap)}</p><p class="lost">${L(['Samples', 'Образцы'])} −${Math.round(lost)}%. ${L([`Deeds are safe: ${D.state.done.size}`, `Дела целы: ${D.state.done.size}`])}</p>`, buttons: [{ id: 'ok', label: L(DUMP.back ?? ['Sneak back in', 'Обратно внутрь']) }], cls: 'dump' });
    e.classList.add('on'); p.className = ''; await wait(0.3); { const B = back(); P.teleport(B.at, B.yaw); P.pitch = 0; } await wait(0.25); e.classList.remove('on'); setTimeout(() => e.remove(), 400);
    root.classList.remove('show'); P.enabled = true; T.on = false; g.audio.sfx('pop'); T.back?.(); g.emit('dumped', {});
  };
  /** Снимок «дела»: пришелец в шапке на обочине. */
  const shoot = async (hat) => { const DUMP = dump(), at = [DUMP.at[0], 0, DUMP.at[2]]; me.show(true); me.teleport(at, 0); me.wear('head', hat); { const w = me.figure?.def && me.figure.worn.head; if (w) { me.wear('ant', null); w.scale.multiplyScalar(0.62); w.position.y += 0.12; } } me.mood('sad'); await wait(0.5); const a = g.photo({ from: [at[0] + 0.2, 0.86, at[2] + 1.5], at: [at[0], 0.84, at[2]], fov: 46, size: [360, 270] }); const url = a.url(); me.show(false); me.teleport([70, 0, 64], 0); return url; };
  T.shoot = shoot; return T;
}
