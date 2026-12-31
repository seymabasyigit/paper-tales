import * as THREE from 'three'; import { clamp, lerp, rng, col, tex, cutout, paint, smooth, damp, freeGroup } from './util.js'; import man from '../../public/art/manifest.json';
/* Moods are mixes of the palette. ui: which ink stays readable on that sky. */
export const MOODS = {
  day: { top: '#9CBFD8', mid: '#BBD8EA', hor: '#E6EFF0', cloud: '#FAF7F0', sun: '#FFF1D6', sunI: 2.5, amb: '#E8F0F2', gnd: '#D8D3BE', ambI: 2.05, stars: 0, ui: 'dark', az: .45, el: .68 },
  dawn: { top: '#A9C2DA', mid: '#DCDCE6', hor: '#F6DCC6', cloud: '#FBEDE2', sun: '#FFEFDC', sunI: 2.3, amb: '#F0E6E4', gnd: '#C9C2A6', ambI: 1.7, stars: 0, ui: 'dark', az: -.9, el: .6 },
  gold: { top: '#A9BDD0', mid: '#EBD3BC', hor: '#F6E0BC', cloud: '#FBEEDD', sun: '#FFE9CB', sunI: 2.4, amb: '#F6EDE2', gnd: '#D6CAB0', ambI: 1.8, stars: 0, ui: 'dark', az: 1.05, el: .5 },
  lavender: { top: '#B7AED6', mid: '#CEC5E3', hor: '#F0DCE2', cloud: '#F8F0F4', sun: '#FFE9DC', sunI: 2.2, amb: '#EAE3F2', gnd: '#C6C2B4', ambI: 1.75, stars: .15, ui: 'dark', az: .7, el: .8 },
  dusk: { top: '#455673', mid: '#6C7196', hor: '#A17C91', cloud: '#A496B8', sun: '#FFD9C2', sunI: 2, amb: '#C3BBD6', gnd: '#8E8790', ambI: 1.6, stars: .5, ui: 'light', az: 1.1, el: .5 },
  night: { top: '#2C394E', mid: '#435470', hor: '#75819F', cloud: '#66769A', sun: '#D5E2F5', sunI: 1.75, amb: '#A9B7D6', gnd: '#5F6E78', ambI: 1.7, stars: 1, ui: 'light', az: -.6, el: .95 },
  snowday: { top: '#A7C2D8', mid: '#CFE0EA', hor: '#EEF1F0', cloud: '#FAF7F0', sun: '#F6F1EA', sunI: 1.9, amb: '#E6EEF4', gnd: '#D8E2EA', ambI: 1.85, stars: 0, ui: 'dark', az: .4, el: .8 },
  storm: { top: '#8293A3', mid: '#AEB8BE', hor: '#D8D3C4', cloud: '#C2C7CA', sun: '#F2EAD8', sunI: 1.6, amb: '#D5DADC', gnd: '#A9A78E', ambI: 1.8, stars: 0, ui: 'dark', az: .3, el: .9 },
};
const GROUND = { meadow: '#A6B98E', bank: '#A9BB92', sand: '#E3CD93', snow: '#E9EEEE' };
export const SPOT = new THREE.Vector3(0, 0, 8); // where stories are read
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
export { NOISE };
export const groundY = (x, z) => { const d = Math.hypot(x * .8, z - SPOT.z), flat = smooth((d - 5) / 14); const back = smooth((-z - 1) / 26); return flat * (Math.sin(x * .16 + 1) * .28 + Math.sin(z * .21 + x * .09) * .22) + back * (.75 + Math.sin(x * .085 + .6) * .8 + Math.sin(x * .19) * .3); };

export class World {
  constructor(scene, { low, reduced }) {
    this.scene = scene; this.low = low; this.reduced = reduced; this.t = 0; this.group = new THREE.Group(); scene.add(this.group);
    this.cur = structuredClone(MOODS.day); this.env = null; this.props = []; this.fx = []; this.reading = 0;
    // sky
    this.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, top: { value: col('#9CBFD8') }, mid: { value: col('#BBD8EA') }, hor: { value: col('#E6EFF0') }, cloud: { value: col('#FAF7F0') }, sun: { value: new THREE.Vector3() }, sunC: { value: col('#FFF1D6') }, stars: { value: 0 }, aurora: { value: 0 }, tap: { value: new THREE.Vector4(0, 1, 0, 9) } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d; uniform float t, stars, aurora; uniform vec3 top, mid, hor, cloud, sun, sunC; uniform vec4 tap; ${NOISE}
      void main(){ vec3 n = normalize(d); float y = n.y; vec3 c = mix(hor, mid, smoothstep(-.02, .2, y)); c = mix(c, top, smoothstep(.16, .72, y));
        c += (fbm(n.xz * 3. / (abs(y) + .35) + 4.) - .5) * .035; // paper bloom
        float s = max(dot(n, normalize(sun)), 0.); c = mix(c, sunC, .5 * pow(s, 7.) + .35 * pow(s, 90.));
        vec2 q = n.xz / (abs(y) + .22); vec2 w = vec2(q.x * 1.1 + t * .008, q.y * 2.6); float f = fbm(w + fbm(w * 1.7 + 3.) * .55); float dabs = fbm(vec2(w.x * 7., w.y * 5.));
        float cl = smoothstep(.47, .72, f + (dabs - .5) * .17) * smoothstep(.0, .14, y) * (1. - smoothstep(.75, 1., y) * .5); c = mix(c, mix(cloud, mid, .22 * (1. - dabs)), cl * .82);
        if (aurora > .01) { float a = 0.; for (int i = 0; i < 3; i++) { float k = float(i); float line = .22 + k * .13 + .07 * sin(n.x * (3. + k) + t * .12 + k * 2.) + .03 * fbm(vec2(n.x * 6. + t * .05, k)); a += smoothstep(0., .015, y - line) * exp(-(y - line) * 8.) * (.5 + .5 * vn(vec2(n.x * 38. + t * .2, k))); } c = mix(c, mix(vec3(.64,.80,.74), vec3(.72,.66,.85), smoothstep(.2, .6, y)), clamp(a * aurora * .62, 0., .75)); }
        if (stars > .01) { vec2 g = vec2(atan(n.x, -n.z) * 26., asin(clamp(y, -1., 1.)) * 34.); vec2 id = floor(g), u = fract(g) - .5; float r = h21(id); vec2 o = vec2(h21(id + 7.), h21(id + 13.)) * .6 - .3; float tw = .65 + .35 * sin(t * (1. + r * 2.) + r * 40.); float dd = length(u - o); float st = step(.62, r) * smoothstep(.05 + .07 * r, .01, dd) * tw; c = mix(c, vec3(.98, .95, .86), st * stars * smoothstep(.02, .2, y) * (1. - cl * .7)); }
        float td = acos(clamp(dot(n, normalize(tap.xyz)), -1., 1.)); float k = exp(-tap.w * 1.6) * step(.001, tap.w); vec3 e1 = normalize(cross(tap.xyz, vec3(0, 1, .01))), e2 = cross(e1, tap.xyz); vec2 tp = vec2(dot(n, e1), dot(n, e2)); float cr = .0006 / (abs(tp.x) * abs(tp.y) * 14. + .0004) * smoothstep(.09, 0., td); c = mix(c, vec3(1., .95, .8), clamp((cr * .4 + smoothstep(.014, .004, td)) * k * 1.6, 0., 1.));
        gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
      }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 40, 24), this.sky); dome.renderOrder = -10; dome.frustumCulled = false; this.group.add(dome);
    // light
    this.sun = new THREE.DirectionalLight('#fff', 2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.setScalar(low ? 1024 : 2048); this.sun.shadow.radius = 4; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .012; scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#fff', '#ccc', 1.7); scene.add(this.hemi); scene.fog = new THREE.Fog('#E6EFF0', 16, 58);
    // ground
    const g = new THREE.PlaneGeometry(110, 80, 110, 90); g.rotateX(-Math.PI / 2); g.translate(0, 0, -18); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)) - .02); g.computeVertexNormals();
    const speck = paint(512, 512, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 2600; i++) { c.globalAlpha = .06 + r() * .08; c.fillStyle = r() > .45 ? '#fffdf4' : '#a5a78e'; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 16, 1 + r() * 4, r() * 3, 0, 7); c.fill(); } }, [34, 26]);
    this.ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: speck, roughness: 1, color: GROUND.meadow })); this.ground.receiveShadow = true; this.group.add(this.ground);
    this.#grass(); this.#daisies(); this.#water(); this.setMood(MOODS.day, 1);
  }
  #grass() {
    const n = this.low ? 24000 : 64000, r = rng(11); const b = new THREE.PlaneGeometry(1, 1, 1, 3); b.translate(0, .5, 0); const P = b.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (1 - y * y * .96)); }
    const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', P); const o = new Float32Array(n * 3), a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const near = r() < .74; let x, z; do { x = near ? (r() * 2 - 1) * (3.2 + r() * 3.6) : (r() * 2 - 1) * 24; z = near ? SPOT.z + 2.9 - r() ** 1.15 * 8.5 : SPOT.z + 3 - r() ** .8 * 26; } while (Math.abs(x) < 4.2 && z > -.75 && z < .75 && r() < .75); o.set([x, groundY(x, z) - .02, z], i * 3); const far = clamp((SPOT.z - z) / 20); a.set([r() * 6.28, (.17 + r() * .22) * (1 + far * 1.1), .02 + r() * .018 + far * .035, r()], i * 4); }
    g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 3)); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.gu = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, c1: { value: col('#758B65') }, c2: { value: col('#A5B99A') }, c3: { value: col('#91A68A') }, light: { value: col('#fff') }, dens: { value: 1 }, clear: { value: 0 }, wet: { value: 0 }, poke: { value: new THREE.Vector4(0, 0, 0, 9) } }]);
    this.grass = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: this.gu,
      vertexShader: `attribute vec3 o; attribute vec4 a; uniform float t, dens, clear, wet; uniform vec4 poke; varying float vy, vr, vs; varying vec2 vw;
#include <fog_pars_vertex>
      ${NOISE} void main(){ vec3 p = position; float keep = step(a.w * .999, dens); vec2 q = o.xz - vec2(0., ${SPOT.z.toFixed(1)}); vec2 e = max(abs(q) - vec2(1.36, .9), 0.); float edge = length(e); float book = mix(1., smoothstep(.02, .34, edge) * .75 + .25 * smoothstep(.2, .9, edge), clear); if (edge <= .001) book *= 1. - clear;
        float el = length(q / vec2(2.7, 1.75)) + (vn(q * 1.3) - .5) * .35; float pond = smoothstep(.98, 1.04, el) * (1. - smoothstep(1.75, 1.85, el)); float h = a.y * keep * book * (1. - wet * pond); vec2 cam = q - vec2(0., 3.1); h *= mix(1., smoothstep(.2, 1.4, length(cam * vec2(.8, 1.))), clear);
        float ca = cos(a.x), sa = sin(a.x); float w = sin(t * 1.25 + o.x * .75 + o.z * .5) * .5 + sin(t * 2.3 + o.x * 2.1) * .22 + .25; float pk = exp(-length(o.xz - poke.xy) * 2.2) * exp(-poke.w * 2.4) * sin(poke.w * 15.) * 1.5; float b = p.y * p.y * (w * .3 + pk + (a.w - .5) * .8);
        vec3 s = vec3(p.x * a.z * step(.012, h), p.y * h, 0.); vec3 W = vec3(o.x + s.x * ca + b * h, o.y + s.y * (1. - b * b * .25), o.z + s.x * sa + b * h * .4); vy = p.y; vr = a.w; vs = vn(o.xz * .55); vw = o.xz; vec4 mvPosition = viewMatrix * vec4(W, 1.); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
      }`,
      fragmentShader: `uniform vec3 c1, c2, c3, light; uniform float clear; varying float vy, vr, vs; varying vec2 vw;
#include <fog_pars_fragment>
      void main(){ vec3 c = mix(c1, c2, smoothstep(.1, .8, vs * .6 + vr * .5)); c = mix(c, c3, step(.7, fract(vr * 7.3)) * .7); c *= mix(.8, 1.2, vy); c = mix(c, vec3(.98, .95, .86), vy * vy * .13); vec2 q = vw - vec2(.18, ${(SPOT.z + .16).toFixed(2)}); float sh = 1. - smoothstep(0., .5, length(max(abs(q) - vec2(1.36, .9), 0.))); c *= 1. - sh * .34 * clear * (1. - vy * .5); gl_FragColor = vec4(c * light, 1.);
#include <colorspace_fragment>
      #include <fog_fragment>
      }` })); this.grass.frustumCulled = false; this.group.add(this.grass);
  }
  #daisies() {
    const n = this.low ? 160 : 420, r = rng(29); const tx = paint(128, 128, c => { c.translate(64, 64); for (let i = 0; i < 13; i++) { c.save(); c.rotate(i / 13 * 6.283); c.fillStyle = i % 2 ? '#FAF7F0' : '#F0E8DA'; c.strokeStyle = '#A48D78'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(36, 0, 25, 9, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#E3BE62'; c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill(); c.fillStyle = '#B18C3E'; for (let i = 0; i < 22; i++) { c.globalAlpha = .5; c.beginPath(); c.arc(Math.cos(i * 2.4) * i * .55, Math.sin(i * 2.4) * i * .55, 1.6, 0, 7); c.fill(); } });
    const g = new THREE.PlaneGeometry(.17, .17); g.rotateX(-.75); const m = new THREE.MeshLambertMaterial({ map: tx, alphaTest: .5, side: THREE.DoubleSide }); const M = this.daisies = new THREE.InstancedMesh(g, m, n); const cs = ['#ffffff', '#ffffff', '#ffffff', '#F3DFA2', '#E6B9BB', '#CEC5E3'].map(col), d = new THREE.Object3D(); this.dpos = [];
    for (let i = 0; i < n; i++) { let x, z; do { x = (r() * 2 - 1) * (r() < .5 ? 5 : 13); z = SPOT.z + 2.4 - r() ** 1.3 * 11; } while ((Math.abs(x) < 1.75 && Math.abs(z - SPOT.z) < 1.25) || (Math.abs(x) < 4.2 && Math.abs(z) < .8) || (Math.abs(x) < 1.6 && z > SPOT.z + 1.7)); const s = .7 + r() * .75 + clamp((SPOT.z - z) / 16) * .8; d.position.set(x, groundY(x, z) + .16 + r() * .12, z); d.rotation.set((r() - .5) * .4, (r() - .5) * .8, (r() - .5) * 2); d.scale.setScalar(s); d.updateMatrix(); M.setMatrixAt(i, d.matrix); M.setColorAt(i, cs[Math.floor(r() * 6)]); } this.group.add(M);
  }
  #water() {
    this.wu = { t: { value: 0 }, c: { value: col('#A3CBC9') }, sky: { value: col('#DCEBF2') }, light: { value: col('#fff') }, on: { value: 0 }, rp: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -99)) } }; this.ri = 0;
    const g = new THREE.PlaneGeometry(13, 9); g.rotateX(-Math.PI / 2); this.water = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.wu, vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 q; uniform float t, on; uniform vec3 c, sky, light; uniform vec3 rp[6]; ${NOISE}
      void main(){ float el = length(q / vec2(2.7, 1.75)) + (vn(q * 1.3) - .5) * .35; float m = smoothstep(.99, 1.03, el) * (1. - smoothstep(1.76, 1.82, el)); vec2 u = q; float rip = 0.; for (int i = 0; i < 6; i++) { float a = t - rp[i].z; if (a > 0. && a < 4.) { float d = length(q - rp[i].xy); float w = sin((d - a * .75) * 26.) * exp(-abs(d - a * .75) * 7.) * exp(-a * 1.1); rip += w; } }
        u += rip * .08; float flow = fbm(vec2(u.x * 1.4 - t * .1, u.y * 3.2 + sin(u.x + t * .2) * .2)); float line = smoothstep(.03, .0, abs(fract(flow * 5.) - .5) - .035); float ca = pow(1. - abs(vn(u * 4. + t * .25) - vn(u * 4.3 - t * .2 + 5.)), 9.); vec3 k = mix(c * .84, mix(c, sky, .45), flow * 1.25); k = mix(k, vec3(.98, .97, .92), line * .42 + ca * .22 + clamp(rip, 0., 1.) * .8); k *= 1. - .22 * smoothstep(1.12, 1.0, el) - .14 * smoothstep(1.66, 1.76, el); float foam = smoothstep(.05, .0, abs(el - 1.045 - .012 * sin(t + q.x * 6.))); k = mix(k, vec3(.98, .97, .92), foam * .6);
        gl_FragColor = vec4(k * light, m * on * .96);
#include <colorspace_fragment>
      }` })); this.water.position.set(SPOT.x, .012, SPOT.z); this.water.visible = false; this.water.renderOrder = 1; this.group.add(this.water);
  }
  setMood(M, k) { // blend current mood toward M
    const c = this.cur; for (const f of ['top', 'mid', 'hor', 'cloud', 'sun', 'amb', 'gnd']) { this['_' + f] ??= col(c[f]); this['_' + f].lerp(col(M[f]), k); } for (const f of ['sunI', 'ambI', 'stars', 'az', 'el']) c[f] = lerp(c[f], M[f], k);
    const s = this.sky.uniforms; s.top.value.copy(this._top); s.mid.value.copy(this._mid); s.hor.value.copy(this._hor); s.cloud.value.copy(this._cloud); s.sunC.value.copy(this._sun); s.stars.value = c.stars;
    this.sun.intensity *= 1; this.scene.fog.color.copy(this._hor).lerp(this._mid, .25); this.sun.color.copy(this._sun); this.sun.intensity = c.sunI * 1.12; this.hemi.color.copy(this._amb); this.hemi.groundColor.copy(this._gnd); this.hemi.intensity = c.ambI * 1.12;
    const d = new THREE.Vector3(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), Math.cos(c.az) * Math.cos(c.el)); this.sunDir = d; s.sun.value.set(d.x * 1.4, .34, -1); const L = this._light ??= col('#fff'); L.copy(this._sun).multiplyScalar(c.sunI / 3.3).add(this._t ??= col('#000')); L.lerp(this._amb, .45); this.gu.light.value.copy(L).multiplyScalar(1.12); this.wu.light.value.copy(L).multiplyScalar(1.08); this.wu.sky.value.copy(this._mid);
  }
  aim(target, size) { const s = this.sun; s.target.position.copy(target); s.position.copy(target).addScaledVector(this.sunDir, 12); const c = s.shadow.camera; if (this._sz !== size) { this._sz = size; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 26; c.updateProjectionMatrix(); } }
  /* story environment: props rise out of the ground while the library fades */
  async setEnv(book) {
    this.env = book?.env || null; for (const p of this.props) p.dying = true; this.fx.forEach(f => f.dying = true); this.bookId = book?.id; if (!book) return; const id = book.id, r = rng(book.n * 77 + 5), P = [];
    const metas = man[id].props, tx = await Promise.all(metas.map(m => tex(m.f, { group: id }))); if (this.bookId !== id) return; const taken = [];
    book.env.props.forEach(([, , sc, n, up], k) => { const m = metas[k], w = m.w / 520 * sc, h = m.h / 520 * sc; if (this.low) n = Math.ceil(n * .7); const g = new THREE.PlaneGeometry(w, h, 1, 6); g.translate((m.x + m.w / 2) / 520 * sc, -(m.y + m.h / 2) / 520 * sc, 0); const mat = cutout(tx[k], { h });
      for (let i = 0; i < n; i++) { let x, z, ok, tries = 0; const big = h > 1.4; do { const side = r() < .5 ? -1 : 1; x = side * (big ? 2.9 + r() * 7.5 : 2.2 + r() * 5.5); z = SPOT.z + (big ? -1.6 - r() * 9 : .9 - r() * 6.5); if (r() < .3 && h < 1.7) x = (r() * 2 - 1) * 6, z = SPOT.z - (big ? 9 : 4) - r() * 6; if (up) { x = side * (2.6 + r() * 3.5); z = SPOT.z - 6 - r() * 3; } const el = Math.hypot(x / 2.7, (z - SPOT.z) / 1.75); ok = taken.every(t => Math.hypot(t[0] - x, (t[1] - z) * 1.5) > (t[2] + w) * .34) && !(book.env.water && el > .85 && el < 2 && !/^(lily|reeds)$/.test(book.env.props[k][0])) && Math.abs(x) - w / 2 > (z > SPOT.z - 1.3 ? 1.75 : -9); } while (!ok && ++tries < 60); if (!ok) continue; taken.push([x, z, w]);
        const o = new THREE.Mesh(g, mat.clone()); o.material.onBeforeCompile = mat.onBeforeCompile; o.material.customProgramCacheKey = mat.customProgramCacheKey; const bend = { value: 0 }; o.material.userData.bend = bend; o.material.onBeforeCompile = s => { mat.onBeforeCompile(s); s.uniforms.uBend = bend; };
        o.position.set(x, groundY(x, z) - .03 - (w > 2.8 && !up ? h * .16 : 0) + (up || 0) * (.55 + r() * .5), z); o.rotation.y = -x * .055 + (r() - .5) * .3; o.scale.set(1, .001, 1); o.userData = { prop: true, bend, v: 0, b: 0, ph: r() * 6, delay: r() * .8, up: !!up, h }; o.castShadow = !up && !this.low; o.k = 0; if (r() < .5 && !up) o.userData.flip = 1; this.group.add(o); P.push(o); } });
    this.props.push(...P); for (const f of book.env.fx) this.fx.push(new Fx(this.group, f, this.low, this.reduced));
  }
  poke(hit) { const o = hit.object; if (o.userData.prop) o.userData.v += 2.6; }
  touchGrass(p) { this.gu.poke.value.set(p.x, p.z, 0, .001); }
  ripple(p) { this.wu.rp.value[this.ri++ % 6].set(p.x - SPOT.x, p.z - SPOT.z, this.t); }
  isWater(p) { if (!this.env?.water) return false; const e = Math.hypot((p.x - SPOT.x) / 2.7, (p.z - SPOT.z) / 1.75); return e > 1.02 && e < 1.75; }
  tapStar(dir) { this.sky.uniforms.tap.value.set(dir.x, dir.y, dir.z, .001); }
  /** progress 0..1 through the story chooses the time of day */
  moodAt(q) { const s = this.env?.sky; if (!s) return MOODS.day; const x = clamp(q) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(x)), a = MOODS[s[i]], b = MOODS[s[i + 1]], f = smooth(x - i); const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? lerp(a[k], b[k], f) : k === 'ui' ? (f < .5 ? a : b).ui : '#' + col(a[k]).lerp(col(b[k]), f).getHexString(); return o; }
  update(dt, q) {
    this.t += dt; const t = this.reduced ? this.t * .25 : this.t; this.sky.uniforms.t.value = t; this.gu.t.value = t; this.wu.t.value = this.t; this.sky.uniforms.tap.value.w += dt; this.gu.poke.value.w += dt;
    this.mood = this.moodAt(q); this.setMood(this.mood, 1 - Math.exp(-dt * 1.4)); const e = this.env, k = 1 - Math.exp(-dt * 1.7), gc = e?.grass || ['#758B65', '#A5B99A', '#91A68A']; ['c1', 'c2', 'c3'].forEach((c, i) => this.gu[c].value.lerp(col(gc[i]), k)); this.gu.dens.value = lerp(this.gu.dens.value, e ? e.density : 1, k); this.ground.material.color.lerp(col(GROUND[e?.ground || 'meadow']), k); this.gu.clear.value = this.reading; const wt = e?.water ? this.reading : 0; this.wu.on.value = lerp(this.wu.on.value, wt, k); this.gu.wet.value = this.wu.on.value; if (e?.water) this.wu.c.value.lerp(col(e.water), k); this.water.visible = this.wu.on.value > .01; this.sky.uniforms.aurora.value = lerp(this.sky.uniforms.aurora.value, e?.aurora ? smooth((this.cur.stars - .2) * 1.6) : 0, k);
    const da = e && e.ground !== 'meadow' && e.ground !== 'bank' ? 0 : 1; this.daisies.count = Math.round(this.daisies.instanceMatrix.count * (this._da = lerp(this._da ?? 1, da, k)));
    this.props = this.props.filter(o => { const u = o.userData; u.delay -= dt; if (u.delay < 0 || o.dying) o.k = clamp(o.k + (o.dying ? -dt * 1.8 : dt * .8)); const s = 1 - (1 - o.k) ** 3; o.scale.set(u.flip ? -s : s, Math.max(s, .001), 1); u.v += (-u.b * 42 - u.v * 3.2) * dt; u.b += u.v * dt; u.bend.value = u.b * .16 + (this.reduced || u.up ? 0 : Math.sin(t * 1.1 + u.ph) * .014); if (u.up && !this.reduced) o.position.y += Math.sin(t * .5 + u.ph) * .0006; if (o.dying && o.k <= 0) { this.group.remove(o); o.material.dispose(); return false; } return true; });
    this.fx = this.fx.filter(f => f.update(dt, t, this.reading, this.cur) || (f.dispose(), false));
  }
}
/* particles: one Points draw call per effect */
const FX = { snow: { n: 420, c: ['#FAF7F0', '#DCEBF2'], v: -.32, sway: .22, s: 34, sh: 0 }, bubbles: { n: 46, c: ['#DCEBF2', '#A3CBC9'], v: .24, sway: .1, s: 58, sh: 1 }, motes: { n: 60, c: ['#F3DFA2', '#FAF7F0'], v: .03, sway: .3, s: 13, sh: 0, tw: 1 }, petals: { n: 46, c: ['#E6B9BB', '#FAF7F0', '#F1C5A9'], v: -.16, sway: .5, s: 40, sh: 2 }, leaves: { n: 34, c: ['#B18C3E', '#BC8061', '#758B65'], v: -.2, sway: .55, s: 48, sh: 2 }, fireflies: { n: 60, c: ['#F3DFA2', '#F6E9B8'], v: .02, sway: .6, s: 26, sh: 3, tw: 1 }, dust: { n: 130, c: ['#F3DFA2', '#FAF7F0', '#CEC5E3'], v: -.05, sway: .4, s: 17, sh: 3, tw: 1 }, stars: { n: 30, c: ['#F3DFA2'], v: -.02, sway: .1, s: 30, sh: 4, tw: 1 } };
class Fx {
  constructor(g, kind, low, reduced) { const f = FX[kind], n = Math.round(f.n * (low ? .5 : 1) * (reduced ? .4 : 1)), r = rng(kind.length * 31); this.g = g; this.k = 0; const p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([(r() - .5) * 11, r() * 4.6, (r() - .5) * 8 - 1], i * 3); col(f.c[Math.floor(r() * f.c.length)]).toArray(c, i * 3); s[i] = r(); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.setAttribute('s', new THREE.BufferAttribute(s, 1)); this.u = { t: { value: 0 }, k: { value: 0 }, v: { value: f.v * (reduced ? .3 : 1) }, w: { value: f.sway }, z: { value: f.s }, sh: { value: f.sh }, tw: { value: f.tw || 0 } };
    this.m = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: this.u, vertexShader: `attribute float s; uniform float t, v, w, z, tw; varying vec3 vc; varying float a, vs; void main(){ vec3 p = position; p.y = mod(p.y + t * v * (.6 + s * .8), 4.6); p.x += sin(t * (.4 + s * .5) + s * 40.) * w; p.z += cos(t * (.3 + s * .4) + s * 21.) * w; vc = color; vs = s * 6.28 + t * (.6 + s); a = smoothstep(0., .5, p.y) * smoothstep(4.6, 3.6, p.y) * mix(1., .35 + .65 * sin(t * (1. + s * 2.) + s * 50.), tw); vec4 m = modelViewMatrix * vec4(p, 1.); gl_PointSize = z * (.6 + s * .8) * 5. / -m.z; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform float k; uniform int sh; varying vec3 vc; varying float a, vs; void main(){ vec2 q = gl_PointCoord - .5; float c = cos(vs), s = sin(vs), al; vec2 r = mat2(c, -s, s, c) * q; float d = length(q); if (sh == 0) al = smoothstep(.5, .28, d) * .9; else if (sh == 1) al = smoothstep(.5, .46, d) * (.12 + .75 * smoothstep(.34, .47, d)) + smoothstep(.1, .05, length(q - vec2(-.16, -.18))) * .8; else if (sh == 2) { r.y *= 1.6 + .9 * sin(vs * 1.7); al = smoothstep(.02, -.02, abs(r.y) - .34 * (1. - pow(abs(r.x) * 2.2, 2.))); } else if (sh == 3) al = pow(max(0., 1. - d * 2.), 2.2) + smoothstep(.12, .06, d) * .6; else { float g = atan(q.y, q.x); al = smoothstep(.03, 0., d - .2 - .15 * cos(g * 5. + 1.57)); } if (al * a * k < .01) discard; gl_FragColor = vec4(vc, al * a * k);
#include <colorspace_fragment>
      }` })); this.m.position.copy(SPOT); this.m.frustumCulled = false; this.m.renderOrder = 5; g.add(this.m); }
  update(dt, t, on) { this.k = clamp(this.k + (this.dying ? -dt : dt * .6)); this.u.t.value = t; this.u.k.value = this.k * on * .9; return !(this.dying && this.k <= 0); }
  dispose() { this.g.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
export { freeGroup };
