import * as THREE from 'three';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const ease = { inOut: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out: t => 1 - (1 - t) ** 3, sine: t => .5 - Math.cos(Math.PI * t) / 2 };
export const rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
export const col = c => new THREE.Color(c);
export const BASE = import.meta.env.BASE_URL;
/* tweens: one list, driven by the render loop, cancellable by key so nothing fights over a value */
const tw = new Map();
export function tween(key, ms, fn, done, e = ease.inOut) { tw.set(key, { t: 0, ms, fn, done, e }); }
export const kill = key => tw.delete(key); export const tweening = key => tw.has(key);
export function stepTweens(dt) { for (const [k, o] of [...tw]) { o.t += dt * 1000; const u = clamp(o.t / o.ms); o.fn(o.e(u), u); if (u >= 1 && tw.get(k) === o) { tw.delete(k); o.done?.(); } } }
/* hosted single-page edition (vite build --mode pack): artwork travels in one pack per book instead of hundreds of files */
export const PACKED = import.meta.env.MODE === 'pack'; const packs = new Map(), packOf = p => /\/(cover|bump)-/.test(p) ? 'cover-' + p.split('/')[0] : /^common|\/(spine-.|stamp)\./.test(p) ? 'shelf' : p.split('/')[0];
export const pack = n => { if (!packs.has(n)) { const p = fetch(`${BASE}packs/${n}.json`).then(r => { if (!r.ok) throw Error('pack ' + n); return r.json(); }).then(j => Object.fromEntries(Object.entries(j).map(([k, v]) => [k, URL.createObjectURL(new Blob([Uint8Array.from(atob(v), c => c.charCodeAt(0))], { type: 'image/webp' }))]))); packs.set(n, p); p.catch(() => packs.delete(n)); } return packs.get(n); };
export const artURL = async p => PACKED ? (await pack(packOf(p)))[p] : BASE + 'art/' + p;
/* textures: cached + reference counted per book so closing a story frees its memory */
const cache = new Map(), loader = new THREE.TextureLoader(); let maxAniso = 4; export const setAniso = v => maxAniso = v;
export function tex(path, { srgb = true, group = 'app' } = {}) {
  if (cache.has(path)) return cache.get(path).p;
  const p = artURL(path).then(url => new Promise((res, rej) => loader.load(url, t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; res(t); }, undefined, () => rej(Error('art/' + path)))));
  cache.set(path, { p, group }); p.catch(() => cache.delete(path)); return p;
}
export function freeGroup(group) { for (const [k, v] of cache) if (v.group === group) { v.p.then(t => t.dispose()); cache.delete(k); } }
export function paint(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
/** Paper cut-out: alpha-tested sheet that can flex a little (uBend) without stretching visibly. */
export function cutout(map, { back = false, h = 1, tint = '#ffffff', wrap = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .5, alphaToCoverage: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, color: tint });
  m.userData.bend = { value: 0 }; m.onBeforeCompile = s => { s.uniforms.uBend = m.userData.bend; s.uniforms.uH = { value: h };
    s.vertexShader = 'uniform float uBend; uniform float uH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float bq = clamp(position.y / uH, 0., 1.); transformed.z += uBend * bq * bq * uH; transformed.y -= abs(uBend) * uBend * sign(uBend) * bq * uH * .5;');
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', back ? '#include <color_fragment>\n diffuseColor.rgb = vec3(.86, .80, .70);' : '#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(.86, .80, .70);'); };
  m.customProgramCacheKey = () => 'cut' + (back ? 1 : 0); return m;
}
