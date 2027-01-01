/* src/park.js — место следующей главы приехало, а идёт ещё прошлая. Кит такое место не рисует, но оболочки и вещи его стоят на улице невидимыми: пикап и столик преграждали дорогу из пустыни в дайнер.
   park(место, true) — убрать из физики и из-под руки; false — вернуть, как было. */
export function park(Pl, on) { for (const s of Pl.shells) if (!s.gone) for (const c of s.cols) c.setEnabled(!on); for (const p of [...Object.values(Pl.props), ...Object.values(Pl.doors)]) { if (on ? p.state !== 'free' : p.state !== 'parked') continue; p.state = on ? 'parked' : 'free'; p.body.setEnabled(!on); } }
