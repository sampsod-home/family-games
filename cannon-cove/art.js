/* Cannon Cove's look. The pictures were painted with Higgsfield and cut into sheets:
   bg*.webp places (w = wide, p = tall), blocks.webp block faces, mats.webp wraps and woods,
   guns.webp + carriage.webp the cannon, fx.webp smoke and flashes, icons.webp and logo.webp for the screens. */
import * as T from './three.js?v=3';
const V = '?v=3', IMG = {};
const get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG['$' + n] = i; ok(i); }; i.onerror = no; i.src = n + '.webp' + V; });
export const load = () => Promise.all(['blocks', 'mats', 'guns', 'carriage', 'fx'].map(get)).then(build);
const tex = src => { const t = src.getContext ? new T.CanvasTexture(src) : new T.Texture(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
const S = o => new T.MeshStandardMaterial({ roughness: .4, ...o });

/* Where each place gets its light. hz = how far down the horizon sits in the wide and tall picture. */
export const WORLDS = [
  { name: 'Sunny Cove', sun: 0xfff2d8, sunI: 2.15, hemi: [0xf2f8ff, 0xffd9a0, 1.55], sky: 0x9adcff, hz: [.322, .27], shade: .34, tint: 0x6b3a10, dust: 0xffffff, bits: 'glint' },
  { name: 'Frozen Bay', sun: 0xfff0ea, sunI: 1.95, hemi: [0xeef4ff, 0xbfdcff, 1.7], sky: 0xcfe2ff, hz: [.315, .235], shade: .26, tint: 0x16427e, dust: 0xe6f4ff, bits: 'snow' },
  { name: 'Ember Isle', sun: 0xffd9a8, sunI: 2.2, hemi: [0xffe0d0, 0xe08a5a, 1.45], sky: 0xffb59a, hz: [.293, .243], shade: .38, tint: 0x3d0f14, dust: 0xe8a06c, bits: 'ember' },
  { name: 'Moonlit Harbour', sun: 0xdfe9ff, sunI: 1.75, hemi: [0xb9ccff, 0x8f86c8, 1.6], sky: 0x6f9be0, hz: [.32, .323], shade: .5, tint: 0x070a2c, dust: 0xaeb6e8, bits: 'fly' },
  { name: 'Jungle Temple', sun: 0xfff3cf, sunI: 2.1, hemi: [0xf0ffe6, 0xb9d489, 1.55], sky: 0xa6e8c8, hz: [.345, .315], shade: .36, tint: 0x1d3010, dust: 0xe6dcae, bits: 'fly' },
  { name: 'Candy Coast', sun: 0xfff0ea, sunI: 2.1, hemi: [0xfff2fb, 0xffc4c4, 1.6], sky: 0xc6c8ff, hz: [.322, .27], shade: .3, tint: 0x7a2348, dust: 0xffdfe6, bits: 'glint' },
  { name: 'Sky Islands', sun: 0xfff3d4, sunI: 2.15, hemi: [0xf4faff, 0xf0e2bd, 1.6], sky: 0xa8dcff, hz: [.322, .27], shade: .32, tint: 0x4a3a1c, dust: 0xffffff, bits: 'glint' },
  { name: 'Crystal Cave', sun: 0xe4e2ff, sunI: 1.75, hemi: [0xc8c8ff, 0x9a86d8, 1.65], sky: 0x7ab0e8, hz: [.322, .27], shade: .5, tint: 0x0d0a34, dust: 0xc4b8f2, bits: 'fly' },
];

/* ---------- backdrop: a painted picture held behind everything, lined up with the real horizon ---------- */
const bgM = new T.MeshBasicMaterial({ depthTest: false, depthWrite: false, toneMapped: false, fog: false }), bgT = {};
export const backdrop = new T.Mesh(new T.PlaneGeometry(1, 1), bgM); backdrop.renderOrder = -10; backdrop.frustumCulled = false;
let bgKey = '';
/* fetch a place's picture ahead of time */
export const ready = (i, aspect) => get(`bg${i}${aspect < .9 ? 'p' : 'w'}`);
export async function place(i, cam, pitch, aspect) {
  const tall = aspect < .9, k = `bg${i}${tall ? 'p' : 'w'}`; bgKey = k;
  const lay = () => { const t = Math.tan(cam.fov * Math.PI / 360), f = WORLDS[i].hz[tall ? 1 : 0], hor = Math.tan(pitch) / t, ia = tall ? 1000 / 1778 : 1800 / 1012, H = Math.max((1 - hor) / f, (1 + hor) / (1 - f), 2 * aspect / ia) * 1.015, D = 300; backdrop.scale.set(H * t * D * ia, H * t * D, 1); backdrop.position.set(0, (hor - (.5 - f) * H) * t * D, -D); };
  if (bgT[k]) { bgM.map = bgT[k]; bgM.needsUpdate = true; lay(); return; }
  const im = await get(k); bgT[k] = tex(im); if (bgKey !== k) return; bgM.map = bgT[k]; bgM.needsUpdate = true; lay();
}

/* ---------- block pictures ---------- */
let BL, MT, FACE = {}, M = {}, GEO = {};
const cell = (x, y) => [x * 256, y * 256];
/* Builds a picture for a block of any size from one square face: corners stay, edges and middle repeat. */
function slab(cx, cy, W, H, c, patch, stretch) {
  const s = 128, w = Math.round(W * s), h = Math.round(H * s), k = s / 256, cc = Math.round(c * k), [sx, sy] = cell(cx, cy), inn = 256 - 2 * c;
  return canvas(w, h, g => {
    g.imageSmoothingQuality = 'high'; const nx = stretch ? 1 : Math.max(1, Math.round((w - 2 * cc) / (inn * k))), ny = stretch ? 1 : Math.max(1, Math.round((h - 2 * cc) / (inn * k))), dx = (w - 2 * cc) / nx, dy = (h - 2 * cc) / ny, o = .6;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) g.drawImage(BL, sx + c, sy + c, inn, inn, cc + i * dx - o, cc + j * dy - o, dx + 2 * o, dy + 2 * o);
    for (let i = 0; i < nx; i++) { g.drawImage(BL, sx + c, sy, inn, c, cc + i * dx - o, 0, dx + 2 * o, cc + o); g.drawImage(BL, sx + c, sy + 256 - c, inn, c, cc + i * dx - o, h - cc - o, dx + 2 * o, cc + o); }
    for (let j = 0; j < ny; j++) { g.drawImage(BL, sx, sy + c, c, inn, 0, cc + j * dy - o, cc + o, dy + 2 * o); g.drawImage(BL, sx + 256 - c, sy + c, c, inn, w - cc - o, cc + j * dy - o, cc + o, dy + 2 * o); }
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.drawImage(BL, sx + a * (256 - c), sy + b * (256 - c), c, c, a * (w - cc), b * (h - cc), cc, cc);
    if (patch) { const [px, py] = cell(patch[0], patch[1]), r = patch[2]; g.drawImage(BL, px + 128 - r, py + 128 - r, 2 * r, 2 * r, w / 2 - r * k, h / 2 - r * k, 2 * r * k, 2 * r * k); }
    // a soft shine from the top left and a shaded foot
    const q = g.createLinearGradient(0, 0, w * .35, h); q.addColorStop(0, 'rgba(255,255,255,.26)'); q.addColorStop(.4, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(15,8,45,.2)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  });
}
const mat = (i, rep) => { const x = i < 8 ? (i % 4) * 512 : (i - 8) * 512, y = i < 8 ? (i >> 2) * 256 : 512, h = i < 8 ? 256 : 512; const t = tex(canvas(512, h, g => g.drawImage(MT, x, y, 512, h, 0, 0, 512, h))); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
const RB = (x, y, z, r = .07) => new T.RoundedBoxGeometry(x, y, z, 3, r);
const lathe = (p, n = 28) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
const flatV = (g, H) => { const a = g.attributes; for (let i = 0; i < a.uv.count; i++) a.uv.setY(i, a.position.getY(i) / H + .5); return g; };
let tone = 0; export const setTone = i => { tone = i; };
const JAR = [0xff5a36, 0x18b8c9, 0xffbb1c, 0xa552e6], sphereG = new T.SphereGeometry(1, 32, 22); export const sphere = sphereG;
export const SHARD = { n: [0xdfe6ea], s: [0x7d93a8, 0xa9bccb, 0x566a80], c: [[0x18a79c, 0xd9953c], [0xd42a63, 0xd9953c], [0xf27a0a, 0xe0a04a], [0x7a45d6, 0xd9953c]], p: JAR, i: [0xe4f8ff, 0x9fdcf8, 0xffffff], k: [0xd22a1c, 0x3a3338, 0xff9a2e] };
function build() {
  BL = IMG.$blocks; MT = IMG.$mats;
  const wood = mat(6);
  M = { p: JAR.map(c => S({ map: M_jar ||= mat(7, [2, 1]), color: new T.Color(c).multiplyScalar(1.25), roughness: .14, side: T.DoubleSide })), n: [0, 2, 4].map(i => S({ map: mat(i), roughness: .24, metalness: .12 })), b: S({ map: mat(3, [2, 1]), roughness: .4 }), k: S({ map: mat(5, [1, 1]), roughness: .3 }), wood: S({ map: wood, roughness: .32 }), post: S({ map: mat(6, [.5, 1]), roughness: .32 }) };
  const gt = tex(IMG.$guns), ct = tex(IMG.$carriage); gunM.map = gt; gunM.needsUpdate = true; carM.map = ct; carM.needsUpdate = true;
  const ft = tex(IMG.$fx); for (const k in fxM) { fxM[k].map = ft; fxM[k].needsUpdate = true; }
  tableM.top = mat(8, [1, 1]); tableM.leg = mat(9, [2, 1]); tableM.trim = mat(10); tableM.target = mat(11);
}
let M_jar; const tableM = {};
const SPEC = { c: () => [tone, 0, 58, [tone, 2, 52]], s: () => [0, 1, 58, [0, 3, 56]], H: () => [0, 1, 58], '#': () => [0, 1, 58], i: () => [1, 1, 76, null, 1], m: () => [2, 1, 58], '=': () => [tone, 0, 58], '|': () => [tone, 0, 58], t: () => [3, 1, 60, null, 1] };
const PROF = {
  p: [[0, -.48], [.22, -.48], [.29, -.45], [.38, -.26], [.42, -.06], [.4, .12], [.31, .26], [.24, .32], [.225, .37], [.29, .43], [.31, .47], [.28, .485], [.2, .47], [.17, .36], [0, .3]],
  b: [[0, -.48], [.36, -.48], [.42, -.28], [.45, 0], [.42, .28], [.36, .48], [.32, .48], [.31, .44], [0, .44]],
  n: [[0, -.49], [.4, -.49], [.47, -.45], [.47, .43], [.41, .485], [.38, .485], [.365, .455], [0, .455]],
  o: [[0, -.49], [.45, -.49], [.47, -.46], [.47, .46], [.45, .49], [.4, .49], [.38, .45], [0, .45]],
}; PROF.k = PROF.b;
const bamb = {}, fuseG = new T.CylinderGeometry(.03, .035, .24, 8), fuseM = S({ color: 0xffe08a, emissive: 0xff8a1e, emissiveIntensity: .8 });
let jn = 0, oneJar = -1; export const setJar = v => { oneJar = v; }; // number levels use jars of one colour
export function pieceMesh(p) {
  const k = p.k, [w, h, u] = p.big || [1, 1, 1], K = p.K; let g, m;
  if (SPEC[k]) {
    const X = p.big ? (w - 1 + K.x) * u : p.wd, Y = p.big ? (h - 1 + K.y) * u : K.y, Z = K.z * u, W = X / u, H = Y / u, key = [k, tone * ('c=|'.includes(k) ? 1 : 0), W.toFixed(1), H.toFixed(1)].join(), gk = [X, Y, Z].map(v => v.toFixed(2)).join();
    g = GEO[gk] ||= RB(X, Y, Z, Math.min(X, Y, Z) * .1);
    m = FACE[key] ||= (() => { const [a, b, c, pt, st] = SPEC[k](), cc = Math.min(c, W * 128 - 8, H * 128 - 8), map = tex(slab(a, b, W, H, cc, pt, st)); return S({ map, ...(k === 'i' ? { roughness: .05, transparent: true, opacity: .9, emissive: 0x2f8fd0, emissiveIntensity: .12 } : k === 'm' ? { roughness: .25, metalness: .25 } : k === 't' ? { roughness: .25 } : 'sH#'.includes(k) ? { roughness: .45, color: new T.Color(1.22, 1.3, 1.42) } : { roughness: .3 }) }); })();
  } else {
    const H = (h - 1 + K.h) * u, gk = k + h + '_' + u, base = PROF[k];
    g = GEO[gk] ||= flatV(lathe(base.map(([r, y]) => [r * u, y < 0 ? y * u - (H - K.h * u) / 2 : y * u + (H - K.h * u) / 2])), H);
    if (k === 'p') { p.tint = oneJar < 0 ? jn++ % 4 : oneJar; m = M.p[p.tint]; } else if (k === 'n') { p.tint = Math.floor(p.y0 / u + .2) % 3; m = M.n[p.tint]; } else if (k === 'o') m = bamb[h] ||= S({ map: mat(1, [1, h]), roughness: .3 }); else m = M[k];
  }
  const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true;
  if (k === 'k') { const f = new T.Mesh(fuseG, fuseM); f.position.y = .56 * u; f.scale.setScalar(u); o.add(f); }
  if (k === 'o') { const r = new T.Mesh(ropeG, ropeM); for (let i = 0; i < h; i++) { const q = i ? r.clone() : r; q.scale.set(.48 * u, u, .48 * u); q.position.y = (i - (h - 1) / 2) * u; o.add(q); } }
  return o;
}
const ropeG = new T.TorusGeometry(1, .07, 8, 28); ropeG.rotateX(Math.PI / 2);  const ropeM = S({ color: 0xe2b56c, roughness: .8 });

/* ---------- shop looks ---------- */
const speck = (g, w, h, n, a, s) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rnd() * s + .5, rnd() * s * .6 + .5, 0, 0, 7); g.fill(); } };
export const BALLS = [
  { n: 'Iron', c: 0, f: g => { g.fillStyle = '#2b313c'; g.fillRect(0, 0, 256, 128); speck(g, 256, 128, 160, .06, 4); }, m: { metalness: .5, roughness: .22 } },
  { n: 'Watermelon', c: 60, f: g => { g.fillStyle = '#58b947'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#1f6b35'; g.lineWidth = 11; for (let i = 0; i < 8; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 8) g.lineTo(i * 32 + 16 + Math.sin(y * .3 + i) * 5, y); g.stroke(); } } },
  { n: 'Beach ball', c: 120, f: g => ['#ff4b3e', '#fff', '#ffc931', '#fff', '#2a9ddb', '#fff', '#37b86a', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 32, 0, 32, 128); }) },
  { n: 'Pumpkin', c: 180, f: g => { for (let i = 0; i < 10; i++) { const q = g.createLinearGradient(i * 25.6, 0, i * 25.6 + 25.6, 0); q.addColorStop(0, '#c4560e'); q.addColorStop(.5, '#ff9a2e'); q.addColorStop(1, '#c4560e'); g.fillStyle = q; g.fillRect(i * 25.6, 0, 26, 128); } g.fillStyle = '#4f7a2a'; g.fillRect(0, 0, 256, 12); } },
  { n: 'Pearl', c: 260, f: g => { const q = g.createLinearGradient(0, 0, 256, 128); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#ffdff0'); q.addColorStop(.7, '#d6f2ff'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); }, m: { roughness: .08, metalness: .1 } },
  { n: 'Lava', c: 340, f: g => { g.fillStyle = '#2a1a1e'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#ff7a1e'; g.lineWidth = 7; for (let i = 0; i < 14; i++) { g.beginPath(); let x = rnd() * 256, y = rnd() * 128; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += rr(-34, 34), y += rr(-26, 26)); g.stroke(); } }, glow: 1 },
  { n: 'Planet', c: 450, f: g => { ['#7a5bd0', '#a07af0', '#f0a6d8', '#8a62d8', '#ffd7a0', '#7a5bd0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 22, 256, 23); }); g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(90, 76, 22, 11, 0, 0, 7); g.fill(); } },
];
export const GUNS = [{ n: 'Captain', c: 0 }, { n: 'Ruby', c: 100 }, { n: 'Sea blue', c: 200 }, { n: 'Royal gold', c: 400 }];
const bm = []; export const ballCanvas = [];
export function ballMat(i) { if (!bm[i]) { const b = BALLS[i], c = canvas(256, 128, b.f), t = tex(c); ballCanvas[i] = c; bm[i] = S({ map: t, roughness: .16, ...b.m }); if (b.glow) { bm[i].emissive.set(0xffffff); bm[i].emissiveMap = t; bm[i].emissiveIntensity = .9; } } return bm[i]; }

/* ---------- the cannon: painted, held in front of the camera ---------- */
const over = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false }, gunM = new T.MeshBasicMaterial(over), carM = new T.MeshBasicMaterial(over);
export function cannon() {
  const g = new T.Group(), bar = new T.Group(), gg = new T.PlaneGeometry(300 / 780, 1); gg.translate(0, .36, 0);
  const b = new T.Mesh(gg, gunM), c = new T.Mesh(new T.PlaneGeometry(1, 735 / 986), carM); c.renderOrder = 20; b.renderOrder = 21; bar.add(b); g.add(c, bar); g.bar = bar; g.car = c; g.b = b;
  g.paint = i => { const u = gg.attributes.uv; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([x, y], k) => u.setXY(k, (i + .004 + x * .992) / 4, y)); u.needsUpdate = true; }; g.paint(0); return g;
}

/* ---------- smoke, fire and flashes ---------- */
const FX = { fire: 0, smoke: 1, star: 2, ring: 3, dust: 4, dark: 5, glint: 6, beam: 7 }, fxM = {};
export function fxGeo(k) { const g = new T.PlaneGeometry(1, 1), u = g.attributes.uv, i = FX[k], x = i % 4, y = 1 - (i >> 2); for (let j = 0; j < 4; j++) u.setXY(j, (x + .01 + u.getX(j) * .98) / 4, (y + .01 + u.getY(j) * .98) / 2); return g; }
for (const k in FX) fxM[k] = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, ...('star ring glint beam'.includes(k) ? { blending: T.AdditiveBlending } : {}) });
export const fxMat = (k, own) => own ? fxM[k].clone() : fxM[k];
export const fxMesh = k => new T.Mesh(fxG[k] ||= fxGeo(k), fxMat(k, 1)); const fxG = {};
/* a power-up in flight uses its own icon */
const icG = {}; let icT;
export function iconMesh(i, s) { icT ||= (() => { const t = new T.TextureLoader().load('icons.webp' + V); t.colorSpace = T.SRGBColorSpace; return t; })(); const g = icG[i] ||= (() => { const g = new T.PlaneGeometry(1, 1), u = g.attributes.uv, x = i % 4, y = 1 - (i >> 2); for (let j = 0; j < 4; j++) u.setXY(j, (x + u.getX(j)) / 4, (y + u.getY(j)) / 2); return g; })(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: icT, transparent: true, toneMapped: false, alphaTest: .05 })); m.scale.setScalar(s); m.icon = 1; return m; }

const crackT = tex(canvas(256, 256, g => { g.lineCap = 'round'; sd = 21; for (let i = 0; i < 7; i++) { let x = 128, y = 128, a = i * .9 + rnd(); const pts = [[x, y]]; for (let k = 0; k < 5; k++) { a += rr(-.6, .6); pts.push([x += Math.cos(a) * 32, y += Math.sin(a) * 32]); } for (const [c, w, o] of [['rgba(255,255,255,.35)', 5, 5], ['#1d2433', 11, 0]]) { g.strokeStyle = c; g.beginPath(); pts.forEach(([X, Y], k) => { g.lineWidth = w; g.lineTo(X + o, Y + o); }); g.stroke(); } } }));
const crackM = new T.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false });
export function crackMesh(m) { const c = new T.Mesh(m.geometry, crackM); c.scale.setScalar(1.012); m.add(c); }

/* ---------- tables and shields ---------- */
const gold = S({ color: 0xffbd33, metalness: .55, roughness: .22 }); const tm = {};
export function standMesh(s, wi) {
  const g = new T.Group(), h = s.y - .25 + 2.75, r = Math.min(s.round ? s.r : s.w / 2, 1.6) * .6, add = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const wide = s.round ? s.r * 2 : s.w, map = (t, x, y) => { const k = t + x.toFixed(1) + y; return tm[k] ||= (() => { const c = tableM[t].clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; })(); };
  const top = S({ map: map('top', Math.max(1, wide / 2.6), 1), roughness: .28 }), edge = S({ map: map('trim', s.round ? s.r * 2.2 : wide / 1.6, 1), roughness: .22 }), leg = S({ map: map('leg', 1, 1), roughness: .22, color: 0xffe2cc });
  if (s.round) { add(new T.CylinderGeometry(s.r, s.r, .2, 56), top, .15); add(new T.CylinderGeometry(s.r * 1.03, s.r * .97, .34, 56, 1, true), edge, -.1); add(new T.CylinderGeometry(s.r * .97, s.r * .8, .06, 56), leg, -.28); for (const y of [.07, -.27]) { const t = add(new T.TorusGeometry(s.r * (y > 0 ? 1.03 : .97), .035, 8, 64), gold, y); t.rotation.x = Math.PI / 2; } }
  else { add(RB(s.w, .2, s.d, .08), top, .15); add(RB(s.w * .985, .34, s.d * .97, .07), edge, -.1); }
  const L = lathe([[r * 1.3, -h], [r * 1.34, -h + .12], [r * 1.02, -h + .26], [r * .62, -h + .5], [r * .5, -h * .52], [r * .6, -.7], [r * .95, -.36], [r * 1.05, -.24]], 36); L.computeVertexNormals(); add(L, leg, 0);
  for (const [q, y, t] of [[1.33, -h + .1, .05], [.66, -h + .5, .055], [.62, -.72, .055]]) { const o = add(new T.TorusGeometry(r * q, t, 10, 40), gold, y); o.rotation.x = Math.PI / 2; }
  return g;
}
export function shieldMesh(h) { const m = new T.Mesh(RB(h.w, h.hh, .24, .07), S({ map: tableM.target, roughness: .3, metalness: .15 })); m.castShadow = true; return m; }
export function envScene(i) {
  const s = new T.Scene(), c = new T.Color(WORLDS[i].sky); s.add(new T.Mesh(new T.SphereGeometry(50, 16, 12), new T.MeshBasicMaterial({ side: T.BackSide, color: c.multiplyScalar(.45) })));
  const soft = (x, y, z, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(p, p, p), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) soft(-26 + a * 5.4, 17 + b * 4.6, 24, 4.6, 3.8, 30); soft(29, 9, 18, 1.5, 20, 28); soft(-33, 3, 4, 1.3, 20, 18); soft(0, 36, 5, 22, 2.4, 14); return s;
}
