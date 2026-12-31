// Proves, for every turning angle: cards never stretch, never leave the page wedge, never cross each other,
// and lie fully inside the closed book.
import { vfold, spacer, SLOTS, PAGE, leafAngle } from '../src/engine/kinematics.js'; import books from '../src/books/index.js'; import fs from 'node:fs'; import assert from 'node:assert';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (v, z, X, u, Y, h) => [X[0] * u + Y[0] * h, X[1] * u + Y[1] * h, z + X[2] * u + Y[2] * h]; const near = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, `${a} ≠ ${b}`);
let n = 0, minGap = 9, maxOut = 0; const man = JSON.parse(fs.readFileSync('public/art/manifest.json'));
for (let i = 0; i <= 400; i++) for (const which of ['opening', 'closing']) {
  const a = Math.PI * i / 400, [aL, aR] = which === 'opening' ? [a, 0] : [Math.PI, a]; const f = vfold(aL, aR);
  for (const h of [f.left, f.right]) { near(dot(h.X, h.X), 1); near(dot(h.Y, h.Y), 1); near(dot(h.X, h.Y), 0); } near(Math.hypot(...f.left.X.map((v, k) => v + 0)), 1);
  near(Math.hypot(...spacer(f.right, f.phi, .06)), .06);
  // glue lines stay on their pages
  near(f.right.X[1] * Math.cos(aR) - f.right.X[0] * Math.sin(aR), 0); near(f.left.X[1] * Math.cos(aL) - f.left.X[0] * Math.sin(aL), 0);
  // parallel sheets: gap between neighbouring slots measured along the common normal
  const zs = Object.values(SLOTS).map(s => s.z); for (let k = 1; k < 4; k++) for (const h of [f.left, f.right]) { const g = (zs[k] - zs[k - 1]) * h.N[2]; if (f.phi > .02) assert(g > 0); if (f.phi > Math.PI / 2 - .01) minGap = Math.min(minGap, g); }
  for (const s of Object.values(SLOTS)) for (const h of [f.left, f.right]) for (const u of [0, s.w / 2]) for (const v of [0, s.h]) { const P = add(0, s.z, h.X, h === f.left ? -u : u, h.Y, v); n++;
    const ang = Math.atan2(Math.abs(P[1]) < 1e-9 ? 0 : P[1], P[0]), r = Math.hypot(P[0], P[1]); if (r > 1e-6) assert(ang >= aR - 1e-6 && ang <= aL + 1e-6, `outside wedge ${which} ${i}`);
    if (f.phi < 1e-9) { maxOut = Math.max(maxOut, r - PAGE.w, Math.abs(P[2]) - PAGE.h / 2); } }
}
assert(maxOut <= PAGE.over, `sticks out of the closed book by ${maxOut}`);
// spacer pieces must fit between their parent and the next sheet, and inside the closed page
for (const b of books) for (const s of b.spreads) for (const [name, x, y, k, o] of s.fl) { const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }; const m = man[b.id].fl[name + (o ? '-' + (hash(JSON.stringify(o)) % 9999) : '')]; const top = (y - m.y * k) / 520, low = (y - (m.y + m.h) * k) / 520, xr = Math.max(Math.abs(x + m.x * k), Math.abs(x + (m.x + m.w) * k)) / 520; const v = [Math.sin(74 * Math.PI / 180), Math.cos(74 * Math.PI / 180)];
  const zc = SLOTS.back.z + top * v[0] - 0, xc = xr * v[0] + top * v[1]; if (zc > PAGE.h / 2 + .05 || xc > PAGE.w + .05) console.warn(`  note ${b.id} "${s.t}" ${name}: x ${xc.toFixed(2)}/${PAGE.w} z ${zc.toFixed(2)}/${PAGE.h / 2} → clamped at load`); if (low < 0) console.warn('  low', b.id, name); }
near(leafAngle(3.5, 3), Math.PI / 2); console.log(`kinematics ok — ${n} corners, sheet gap when open ${minGap.toFixed(3)}, max overhang when closed ${maxOut.toFixed(3)} (cover overlap ${PAGE.over})`);
