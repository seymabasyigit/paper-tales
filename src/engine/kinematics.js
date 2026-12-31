// Rigid pop-up kinematics. No scaling anywhere: every card is an isometry of its flat, printed shape.
//
// Book space: the gutter runs along z (+z = reader). A page lying flat on the right has angle 0,
// flat on the left π. A 74° V-fold is glued to both pages along lines that leave the gutter at ALPHA
// and has a 90° angle between glue line and crease, so its base is a straight cut in the flat sheet.
export const ALPHA = 74 * Math.PI / 180;
export const PAGE = { w: 1.32, h: 1.7, leaf: .01, cover: .034, over: .05 };
const SA = Math.sin(ALPHA), CA = Math.cos(ALPHA);

/** progress → leaf angle. leaf 0 is the front cover, leaf i turns while progress goes i → i+1 */
export const leafAngle = (p, i) => Math.PI * Math.min(1, Math.max(0, p - i));

/** Orthonormal frames of both halves of a V-fold. aL/aR: page angles. Returns null-safe plain arrays. */
export function vfold(aL, aR, out = {}) {
  const m = (aL + aR) / 2, phi = Math.max(0, (aL - aR) / 2), ux = Math.cos(m), uy = Math.sin(m), sp = Math.sin(phi), cp = Math.cos(phi);
  // crease elevation: solve C·R = 0 with C = (sinγ·up, -cosγ·z)
  const g = Math.atan2(SA * cp, CA) + Math.PI / 2, sg = Math.sin(g), cg = Math.cos(g);
  const sx = uy, sy = -ux; // side axis, points to the right page
  const R = [SA * (sp * sx + cp * ux), SA * (sp * sy + cp * uy), -CA], L = [SA * (sp * sx - cp * ux), SA * (sp * sy - cp * uy), CA]; // L is already −(left glue line)
  const C = [sg * ux, sg * uy, -cg];
  out.phi = phi; out.up = [ux, uy, 0]; out.C = C; out.right = { X: R, Y: C, N: cross(R, C) }; out.left = { X: L, Y: C, N: cross(L, C) }; return out;
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Parallel-fold spacer: a small cut-out held in front of its parent by two paper tabs of length d.
 *  Offset has constant length d; it swings from lying in the card plane (closed) to standing off it (open). */
export const spacer = (half, phi, d) => { const s = Math.sin(phi) * d, c = -Math.cos(phi) * d; return [0, 1, 2].map(i => half.N[i] * s + half.Y[i] * c); };

/** Slots along the gutter: z of the glue vertex and the size of the sheet (width across both pages, height). */
export const PX = 520;
export const SLOTS = { back: { z: -.5, w: 1040 / PX, h: 676 / PX }, mid: { z: -.22, w: 1092 / PX, h: 520 / PX }, hero: { z: .08, w: 1196 / PX, h: 390 / PX }, front: { z: .4, w: 1248 / PX, h: 208 / PX } };
export const LIFT = .007;
