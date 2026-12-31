import * as THREE from 'three'; import { PAGE, SLOTS, LIFT, PX, vfold, spacer, leafAngle } from './kinematics.js'; import { clamp, lerp, tex, cutout, paint, col, rng, freeGroup, smooth } from './util.js';
import man from '../../public/art/manifest.json'; import pal from '../design/palette.json';
const { w: W, h: H, cover: CT, over: OV } = PAGE; const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
let edge; export const edgeTex = () => edge ??= paint(256, 64, (c, w, h) => { c.fillStyle = '#F0E8DA'; c.fillRect(0, 0, w, h); const r = rng(9); for (let y = 0; y < h; y += 2) { c.fillStyle = r() > .5 ? '#DED2BF' : '#FAF7F0'; c.globalAlpha = .4 + r() * .5; c.fillRect(0, y, w, 1); } });
export function clothMat() { return new THREE.MeshStandardMaterial({ bumpScale: 2.4, roughness: .88, metalness: 0 }); }
/** planar UVs for a book board: a = +1 readable from above when lying as printed */
const planeXZ = (w, h, flipX) => { const g = new THREE.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2); if (flipX) { g.rotateZ(Math.PI); } return g; };

/** Thickness layout shared by the shelf copy and the reading copy, so both are the same object. */
export const layers = (stack, q = 0) => { const TL = stack / 2 - .012 + .024 * q, TR = stack - TL, y0 = -.0098; return { TL, TR, y0, bottom: y0 - TR - CT, mid: (TL - TR) / 2 }; };
export const SPN = 14; const spineB = [0, 0];
/** cloth arc from the lower board (A) to the upper board, which has turned by r about the gutter */
export function bendSpine(geo, ly, r) { const ay = ly.bottom, by = ly.y0 - ly.TL - CT; spineB[0] = -Math.sin(r) * by; spineB[1] = Math.cos(r) * by; const d = Math.hypot(spineB[0], spineB[1] - ay), bulge = Math.min(.02 + d * .24, .13) * Math.min(1, d / .08), P = geo.attributes.position; for (let i = 0; i <= SPN; i++) { const u = i / SPN, s = 1 - (2 * u - 1) ** 4, x = lerp(0, spineB[0], u) - s * bulge - .001, y = lerp(ay, spineB[1], u); P.setXYZ(i, x, y, -(H / 2 + OV)); P.setXYZ(SPN + 1 + i, x, y, H / 2 + OV); } P.needsUpdate = true; geo.computeVertexNormals(); }
export const spineGeo = () => new THREE.PlaneGeometry(1, 1, SPN, 1);

export class PopBook {
  constructor({ low }) {
    this.root = new THREE.Group(); this.low = low; this.p = 0; this.vel = 0; this.shut = 0; /* 0…1: the whole left half swings over at once, wherever the reader is */ this.spreads = new Map(); this.left = new THREE.Group(); this.root.add(this.left); this.root.visible = false; this.hit = [];
    const paper = this.paper = new THREE.MeshStandardMaterial({ map: edgeTex(), color: '#F0E8DA', roughness: 1 }); this.cloth = new THREE.MeshStandardMaterial({ color: '#A3CBC9', roughness: .9 }); this.dark = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, side: THREE.DoubleSide }); this.stack = .36; this.scale = 1;
    const block = new THREE.BoxGeometry(1, 1, 1), sh = m => (m.castShadow = m.receiveShadow = true, m);
    this.blockR = sh(new THREE.Mesh(block, paper)); this.blockL = sh(new THREE.Mesh(block, paper)); this.boardR = sh(new THREE.Mesh(block, this.cloth)); this.boardL = sh(new THREE.Mesh(block, this.cloth)); this.root.add(this.blockR, this.boardR); this.left.add(this.blockL, this.boardL);
    // printed cover: outer face of the left board
    this.coverM = clothMat(); const cg = new THREE.PlaneGeometry(W + OV, H + OV * 2); cg.rotateX(Math.PI / 2); { const uv = cg.attributes.uv, P = cg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, -P.getX(i) / (W + OV) + .5, .5 - P.getZ(i) / (H + OV * 2)); } this.coverF = new THREE.Mesh(cg, this.coverM); this.coverF.receiveShadow = true; this.left.add(this.coverF);
    this.pageL = new THREE.Mesh(planeXZ(W, H), new THREE.MeshStandardMaterial({ roughness: 1 })); this.pageR = new THREE.Mesh(planeXZ(W, H), new THREE.MeshStandardMaterial({ roughness: 1 })); this.pageL.receiveShadow = this.pageR.receiveShadow = true; this.pageL.position.set(-W / 2, -.0092, 0); this.pageR.position.set(W / 2, -.0092, 0); this.left.add(this.pageL); this.root.add(this.pageR);
    // cloth spine: an arc rebuilt every frame between the two boards
    this.spine = sh(new THREE.Mesh(spineGeo(), this.dark)); this.spine.frustumCulled = false; this.root.add(this.spine);
    // leaves
    const lg = new THREE.BoxGeometry(W, .008, H); lg.translate(W / 2, 0, 0); this.leafG = lg; this.leaves = [];
    // card geometry per slot, both halves
    this.geo = {}; for (const [k, s] of Object.entries(SLOTS)) { const mk = sg2 => { const g = new THREE.PlaneGeometry(s.w / 2, s.h, 1, 8); g.translate(sg2 * s.w / 4, s.h / 2, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (sg2 > 0 ? .5 : 0)); return g; }; this.geo[k] = { left: mk(-1), right: mk(1) }; }
    this.ribbon = new Ribbon(); this.root.add(this.ribbon.mesh);
  }
  async setBook(b) {
    if (this.b && this.b.id !== b.id) this.clear(); this.b = b; const c = pal.book[b.id]; this.cloth.color.set(c.light); [this.stack, this.scale] = b.body; this.root.scale.setScalar(this.scale); this.ribbon.mesh.material.color.set('#B46055');
    const last = b.spreads.at(-1), first = b.spreads[0]; this.pages = [...b.spreads.map((s, i) => ({ ...s, hero: i })), { t: 'The End', x: '', g: first.g, c: [first.c[0], first.c[1], null, first.c[3]], hero: b.spreads.length - 1, fl: last.fl, end: true }]; this.N = this.pages.length;
    const [m, bu, sp] = await Promise.all([tex(`${b.id}/cover-e.webp`), tex(`${b.id}/bump-e.webp`, { srgb: false }), tex(`${b.id}/spine-e.webp`)]); if (this.b !== b) return; this.dark.map = sp; this.dark.needsUpdate = true; this.coverM.map = m; this.coverM.bumpMap = bu; this.coverM.needsUpdate = true;
    for (let i = 1; i < this.N; i++) if (!this.leaves[i]) { const l = this.leaves[i] = new THREE.Mesh(this.leafG, [this.paper, this.paper, new THREE.MeshStandardMaterial({ roughness: 1 }), new THREE.MeshStandardMaterial({ roughness: 1 }), this.paper, this.paper]); l.castShadow = l.receiveShadow = true; l.visible = false; this.root.add(l); }
  }
  async #ground(k) { const g = this.pages[k].g, id = this.b.id; const base = await tex(`${id}/ground-${g}.webp`, { group: id }); const half = r => { const t = base.clone(); t.repeat.set(.5, 1); t.offset.set(r ? .5 : 0, 0); t.needsUpdate = true; return t; }; return [half(0), half(1)]; }
  /** Load spread k (idempotent). Resolves once every sheet of paper is on the GPU-ready list. */
  load(k) {
    if (k < 0 || k >= this.N) return Promise.resolve(); if (this.spreads.has(k)) return this.spreads.get(k).ready; const b = this.b, id = b.id, pg = this.pages[k], S = { cards: [], group: new THREE.Group(), secret: null }; S.group.visible = false; this.root.add(S.group); this.spreads.set(k, S);
    S.ready = (async () => {
      const slots = [['back', `back-${pg.c[0]}`], ['mid', `mid-${pg.c[1]}`], ['hero', `hero-${pg.hero}`], ['front', `front-${pg.c[3]}`]]; const M = man[id];
      const fl = pg.fl.map(([n, x, y, s, o]) => ({ m: M.fl[n + (o ? '-' + (hash(JSON.stringify(o)) % 9999) : '')], x, y, s, slot: 0, n })); if (pg.sec !== undefined) fl.push({ m: M.secret, x: pg.sec, y: 34, s: b.secret[2] * 1.15, slot: 2, sec: true });
      const [tx, gr, ft] = await Promise.all([Promise.all(slots.map(s => tex(`${id}/${s[1]}.webp`, { group: id }))), this.#ground(k), Promise.all(fl.map(f => tex(f.m.f, { group: id })))]); if (this.b !== b || !this.spreads.has(k)) return; S.gr = gr;
      slots.forEach(([slot], i) => { const h = SLOTS[slot].h, fm = cutout(tx[i], { h }), bm = cutout(tx[i], { h, back: true }); bm.userData.bend = fm.userData.bend; const c = { slot, z: SLOTS[slot].z, bend: fm.userData.bend, b: 0, v: 0, ph: k * 1.7 + i, halves: {}, floats: [], mats: [fm, bm] };
        for (const sd of ['left', 'right']) { const g = new THREE.Group(); g.matrixAutoUpdate = false; const A = new THREE.Mesh(this.geo[slot][sd], fm), B = new THREE.Mesh(this.geo[slot][sd], bm); B.position.z = -.008; A.castShadow = true; A.receiveShadow = B.receiveShadow = true; A.userData.card = c; g.add(A, B); S.group.add(g); c.halves[sd] = g; } S.cards.push(c); });
      fl.forEach((f, i) => { const w = f.m.w * f.s / PX, h = f.m.h * f.s / PX; let cx = (f.x + (f.m.x + f.m.w / 2) * f.s) / PX, cy = (f.y - (f.m.y + f.m.h / 2) * f.s) / PX; const sd = cx < 0 ? 'left' : 'right', sg = cx < 0 ? -1 : 1, top = Math.min(cy + h / 2, f.slot === 0 ? 1.37 : .8); cy = top - h / 2; const lim = (1.35 - .276 * top) / .961; cx = sg * clamp(Math.abs(cx), w / 2 + .012, Math.max(w / 2 + .012, lim - w / 2)); // stay inside the closed page
        const g = new THREE.PlaneGeometry(w, h), fm = cutout(ft[i], { h: 9 }), bm = cutout(ft[i], { h: 9, back: true }); const G = new THREE.Group(), A = new THREE.Mesh(g, fm), B = new THREE.Mesh(g, bm); B.position.z = -.006; A.castShadow = true; G.add(A, B); const c = S.cards[f.slot]; c.halves[sd].add(G); const o = { G, sd, x: cx, y: cy, d: f.sec ? .06 : .085, spin: 0, sv: 0, ph: i * 2.1, sec: f.sec, n: f.n }; A.userData.float = o; A.userData.card = c; c.floats.push(o); c.mats.push(fm, bm); S.geos = (S.geos || []).concat(g); if (f.sec) S.secret = o; });
      if (k === 0) { this.pageL.material.map = gr[0]; this.pageL.material.needsUpdate = true; } else { const m = this.leaves[k].material[3]; m.map = gr[0]; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(-.5, -1); m.map.offset.set(.5, 1); m.map.needsUpdate = true; m.needsUpdate = true; } if (k === this.N - 1) { this.pageR.material.map = gr[1]; this.pageR.material.needsUpdate = true; } else { const m = this.leaves[k + 1].material[2]; m.map = gr[1]; m.needsUpdate = true; } S.ok = true;
    })(); return S.ready;
  }
  #drop(k) { const S = this.spreads.get(k); if (!S) return; this.spreads.delete(k); this.root.remove(S.group); S.cards.forEach(c => c.mats.forEach(m => m.dispose())); S.geos?.forEach(g => g.dispose()); S.gr?.forEach(t => t.dispose()); }
  clear() { for (const k of [...this.spreads.keys()]) this.#drop(k); if (this.b) freeGroup(this.b.id); this.leaves.forEach(l => l.visible = false); }
  /** The single source of truth: p = 0 closed, 1 … N = spread open. */
  update(p, dt, t, still) {
    const N = this.N || 9, SA = Math.PI * (1 - this.shut), ang = (q, i) => Math.min(leafAngle(q, i), SA); this.vel = lerp(this.vel, (p - this.p) / Math.max(dt, .001), .25); this.p = p; const a0 = ang(p, 0), k = Math.floor(p + 1e-6), q = clamp((p - 1) / (N - 1)) * (1 - this.shut); this.left.rotation.z = a0 - Math.PI;
    const ly = this.ly = layers(this.stack, q), { TL, TR, y0 } = ly; const box = (m, x, y, w, h, d) => { m.position.set(x, y, 0); m.scale.set(w, h, d); };
    box(this.blockR, W / 2, y0 - TR / 2, W - .004, TR, H - .01); box(this.boardR, (W + OV) / 2, y0 - TR - CT / 2, W + OV, CT, H + OV * 2); box(this.blockL, -W / 2, y0 - TL / 2, W - .004, TL, H - .01); box(this.boardL, -(W + OV) / 2, y0 - TL - CT / 2, W + OV, CT, H + OV * 2); this.coverF.position.set(-(W + OV) / 2, y0 - TL - CT - .0012, 0);
    bendSpine(this.spine.geometry, ly, a0 - Math.PI);
    for (let i = 1; i < N; i++) { const l = this.leaves[i]; if (!l) continue; l.visible = i >= k - 1 && i <= k + 1 && p > .001; l.rotation.z = ang(p, i); l.position.y = i === k ? 0 : -.0045; }
    this.pageL.visible = p > .001; const drag = clamp(this.vel * .05, -.12, .12); this.hit.length = 0;
    for (const [i, S] of this.spreads) {
      if (!this.keep && Math.abs(i - (p - 1)) > 2.6) { this.#drop(i); continue; } if (!S.ok) continue; const aL = ang(p, i), aR = i + 1 >= N ? 0 : ang(p, i + 1), f = vfold(aL, aR, S.f ??= {}); S.group.visible = f.phi > .012; if (!S.group.visible) continue; const open = f.phi / (Math.PI / 2);
      for (const c of S.cards) { c.v += (-c.b * 60 - c.v * 4.2 + drag * 26 * Math.sin(f.phi * 2)) * dt; c.b = clamp(c.b + c.v * dt, -.16, .16); c.bend.value = c.b * open + (still ? 0 : Math.sin(t * .9 + c.ph) * .006 * open);
        for (const sd of ['left', 'right']) { const h = f[sd], g = c.halves[sd], e = g.matrix.elements; e[0] = h.X[0]; e[1] = h.X[1]; e[2] = h.X[2]; e[4] = h.Y[0]; e[5] = h.Y[1]; e[6] = h.Y[2]; e[8] = h.N[0]; e[9] = h.N[1]; e[10] = h.N[2]; e[12] = f.up[0] * LIFT; e[13] = f.up[1] * LIFT; e[14] = c.z; g.matrixWorldNeedsUpdate = true; if (open > .9) this.hit.push(g.children[0]); }
        for (const o of c.floats) { o.sv += (-o.spin * 34 - o.sv * 2.4) * dt; o.spin += o.sv * dt; const s = Math.sin(f.phi) * o.d, cc = -Math.cos(f.phi) * o.d; o.G.position.set(o.x, o.y + cc, s); o.G.rotation.z = (o.spin + (still ? 0 : Math.sin(t * .8 + o.ph) * .035)) * open; if (o.found) { o.fly = (o.fly || 0) + dt; o.G.scale.setScalar(1 + .28 * Math.sin(Math.min(1, o.fly * 2) * Math.PI)); } if (open > .9) this.hit.push(o.G.children[0]); } }
    }
    this.ribbon.update(dt, this, still);
  }
  poke(mesh) { const c = mesh.userData.card, f = mesh.userData.float; if (f) f.sv += 5; else if (c) c.v += 1.5; return f; }
}
/* satin bookmark: verlet chain that leaves the gutter at the front edge and falls over the pages */
class Ribbon {
  constructor() { this.n = 13; this.pt = Array.from({ length: this.n }, (_, i) => new THREE.Vector3(.02, .02 - i * .02, H / 2 + i * .03)); this.pr = this.pt.map(p => p.clone()); this.len = .3; this.goal = .3; const g = new THREE.PlaneGeometry(1, 1, 1, this.n - 1); this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#B46055', roughness: .5, side: THREE.DoubleSide })); this.mesh.castShadow = true; this.mesh.frustumCulled = false; }
  update(dt, b, still) { dt = Math.min(dt, .03); this.len = lerp(this.len, this.goal, 1 - Math.exp(-dt * 5)); const seg = this.len / (this.n - 1), P = this.pt, Q = this.pr, floor = b.flying ? -9 : -b.root.position.y / b.scale + .012, w = Math.sin(performance.now() / 700) * (still ? 0 : .35) + b.vel * 1.4; const ax = .035 + clamp(b.p) * -.035;
    for (let i = 0; i < this.n; i++) { const p = P[i], o = Q[i], vx = (p.x - o.x) * .94, vy = (p.y - o.y) * .94, vz = (p.z - o.z) * .94; o.copy(p); p.x += vx + w * dt * dt * i * .3; p.y += vy - 9 * dt * dt; p.z += vz; }
    for (let it = 0; it < 7; it++) { P[0].set(ax, -.03, H / 2 - .03); P[1].set(ax, -.028, H / 2 + Math.min(seg, .05)); for (let i = 1; i < this.n; i++) { const a = P[i - 1], c = P[i], dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-4, k = (d - seg) / d, wa = i < 3 ? 0 : .5, wb = i < 2 ? 0 : 1 - wa; a.x += dx * k * wa; a.y += dy * k * wa; a.z += dz * k * wa; c.x -= dx * k * wb; c.y -= dy * k * wb; c.z -= dz * k * wb; } for (let i = 2; i < this.n; i++) { const p = P[i]; p.y = Math.max(p.y, floor); p.z = Math.max(p.z, H / 2 + (p.y < -.05 ? OV + .012 : .012)); } }
    const A = this.mesh.geometry.attributes.position; for (let i = 0; i < this.n; i++) { const e = i === this.n - 1 ? .012 : 0; A.setXYZ(i * 2, P[i].x - .024, P[i].y - e, P[i].z); A.setXYZ(i * 2 + 1, P[i].x + .024, P[i].y + e, P[i].z); } A.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); }
}
