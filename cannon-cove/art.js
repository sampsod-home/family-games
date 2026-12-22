/* Everything you see in Cannon Cove is drawn here in code: textures, blocks, the cannon, and four places. */
import * as T from './three.js';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
let sd = 5; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + rnd() * (b - a);
const speck = (g, w, h, n, a, s = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rnd() * s + .5, rnd() * s * .6 + .5, 0, 0, 7); g.fill(); } };
const planks = (g, w, h, n, col, vert) => { for (let i = 0; i < n; i++) { const l = rr(-6, 6); g.fillStyle = `hsl(${col[0]} ${col[1]}% ${col[2] + l}%)`; vert ? g.fillRect(i * w / n, 0, w / n, h) : g.fillRect(0, i * h / n, w, h / n); for (let k = 0; k < 7; k++) { g.strokeStyle = `hsl(${col[0]} ${col[1]}% ${col[2] - 14}% / .35)`; g.lineWidth = 1.5; g.beginPath(); const o = (i + rr(.1, .9)) / n; if (vert) { g.moveTo(o * w, rnd() * h * .5); g.lineTo(o * w + rr(-3, 3), h * rr(.5, 1)); } else { g.moveTo(rnd() * w * .5, o * h); g.lineTo(w * rr(.5, 1), o * h + rr(-3, 3)); } g.stroke(); } g.fillStyle = `hsl(${col[0]} ${col[1]}% ${col[2] - 26}%)`; vert ? g.fillRect(i * w / n - 2, 0, 4, h) : g.fillRect(0, i * h / n - 2, w, 4); } };
const S = (o) => new T.MeshStandardMaterial({ roughness: .75, ...o });

const crate = cv(256, 256, (g, w) => { planks(g, w, w, 4, [32, 58, 52]); g.fillStyle = 'hsl(29 55% 42%)'; g.save(); g.translate(128, 128); g.rotate(-Math.PI / 4); g.fillRect(-170, -20, 340, 40); g.restore(); planks2(g); });
function planks2(g) { for (const [x, y, w, h] of [[0, 0, 256, 38], [0, 218, 256, 38], [0, 0, 38, 256], [218, 0, 38, 256]]) { g.fillStyle = 'hsl(33 60% 58%)'; g.fillRect(x, y, w, h); g.strokeStyle = 'hsl(26 50% 28%)'; g.lineWidth = 4; g.strokeRect(x + 1, y + 1, w - 2, h - 2); } g.fillStyle = 'hsl(24 35% 24%)'; for (const x of [19, 237]) for (const y of [19, 237]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
const wood = cv(256, 128, (g, w, h) => planks(g, w, h, 2, [34, 58, 60]));
const stave = (hue, sat, l, band) => cv(256, 128, (g, w, h) => { planks(g, w, h, 12, [hue, sat, l], 1); for (const y of [12, 100]) { g.fillStyle = band; g.fillRect(0, y, w, 16); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, y + 2, w, 3); } });
const stone = cv(256, 256, (g, w) => { g.fillStyle = '#a9a7b4'; g.fillRect(0, 0, w, w); speck(g, w, w, 500, .07, 9); g.strokeStyle = 'rgba(50,45,70,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 0); g.lineTo(96, 60); g.lineTo(80, 100); g.moveTo(256, 170); g.lineTo(200, 186); g.lineTo(176, 230); g.stroke(); });
const iron = cv(256, 256, (g, w) => { g.fillStyle = '#5f6b7a'; g.fillRect(0, 0, w, w); speck(g, w, w, 300, .05, 5); g.strokeStyle = '#3b4552'; g.lineWidth = 12; g.strokeRect(22, 22, 212, 212); for (const x of [46, 128, 210]) for (const y of [46, 128, 210]) { if (x === 128 && y === 128) continue; g.fillStyle = '#2f3843'; g.beginPath(); g.arc(x + 2, y + 3, 12, 0, 7); g.fill(); g.fillStyle = '#a9b6c4'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } });
const ice = cv(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, w, w); q.addColorStop(0, '#d9f6ff'); q.addColorStop(1, '#7fcdf0'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 90); g.lineTo(90, 30); g.moveTo(40, 130); g.lineTo(130, 40); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 120); g.lineTo(190, 150); g.lineTo(170, 256); g.stroke(); });
const chestT = cv(256, 256, (g, w) => { planks(g, w, w, 4, [8, 60, 40]); g.fillStyle = '#f2b632'; for (const x of [18, 208]) g.fillRect(x, 0, 30, w); g.fillRect(0, 92, w, 22); g.fillRect(100, 74, 56, 70); g.fillStyle = '#5a2b12'; g.beginPath(); g.arc(128, 100, 10, 0, 7); g.fill(); g.fillRect(123, 102, 10, 24); });
const jarT = (a, b) => cv(256, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 40, w, 34); g.fillStyle = a; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 32 - 16, 72); g.lineTo(i * 32, 44); g.lineTo(i * 32 + 16, 72); g.fill(); } speck(g, w, h, 80, .06); });

const RB = (x, y, z, r = .06) => new T.RoundedBoxGeometry(x, y, z, 2, r);
const lathe = (p, n = 20) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
const geo = {
  c: RB(.96, .96, .96), s: RB(.97, .97, .97, .1), i: RB(.96, .96, .96, .07), m: RB(.96, .96, .96, .05), '|': RB(.46, .96, .6, .04), H: RB(.56, .97, .66, .08), t: RB(.98, .8, .8, .12),
  p: lathe([[0, -.48], [.24, -.48], [.3, -.44], [.41, -.12], [.38, .14], [.24, .3], [.22, .36], [.3, .42], [.3, .48], [.2, .48], [.16, .36], [0, .3]]),
  b: lathe([[0, -.48], [.36, -.48], [.43, -.24], [.46, 0], [.43, .24], [.36, .48], [0, .46]]),
};
geo.k = geo.b;
const M = {
  c: S({ map: crate }), s: S({ map: stone, roughness: .9 }), i: S({ map: ice, roughness: .12, transparent: true, opacity: .86, emissive: 0x3a8fb8, emissiveIntensity: .18 }), m: S({ map: iron, metalness: .65, roughness: .38 }),
  '|': S({ map: wood }), H: S({ map: stone, color: 0xe9dfd2, roughness: .9 }), '=': S({ map: wood, color: 0xffe2b8 }), '#': S({ map: stone, color: 0xd6cfe0, roughness: .9 }), t: S({ map: chestT, roughness: .5 }),
  b: S({ map: stave(26, 52, 44, '#4c5866') }), k: S({ map: stave(4, 76, 46, '#2b2b36') }),
  p: [['#d9683c', '#fbe3b9'], ['#2f9fb0', '#f4f0d8'], ['#e9b13a', '#b8402a'], ['#8d5bb5', '#ffd7e6']].map(a => S({ map: jarT(...a), roughness: .42, side: T.DoubleSide })),
};
export const SHARD = { p: [0xd9683c, 0x2f9fb0, 0xe9b13a, 0x8d5bb5], i: [0xd9f6ff, 0x9fdcf5, 0xffffff], k: [0xc23a22, 0x2b2b36, 0xff9a2e] };
let jn = 0;
export function pieceMesh(p) {
  let g = geo[p.k], m = M[p.k];
  if (p.k === 'p') { p.tint = jn++ % 4; m = m[p.tint]; }
  if (!g) { const key = p.k + p.wd.toFixed(2); g = geo[key] || (geo[key] = RB(p.wd, .36, .92, .05)); }
  const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true;
  if (p.k === 'k') { const f = new T.Mesh(fuseG, fuseM); f.position.y = .56; o.add(f); }
  return o;
}
const fuseG = new T.CylinderGeometry(.035, .035, .22, 6), fuseM = S({ color: 0xffd34a, emissive: 0xff8a1e, emissiveIntensity: .7 });

/* Cannonball and cannon looks sold in the shop (for coins you win, never real money). */
export const BALLS = [
  { n: 'Iron', c: 0, f: g => { g.fillStyle = '#333b47'; g.fillRect(0, 0, 256, 128); speck(g, 256, 128, 160, .08, 4); }, m: { metalness: .6, roughness: .32 } },
  { n: 'Watermelon', c: 60, f: g => { g.fillStyle = '#58b947'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#1f6b35'; g.lineWidth = 11; for (let i = 0; i < 8; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 8) g.lineTo(i * 32 + 16 + Math.sin(y * .3 + i) * 5, y); g.stroke(); } } },
  { n: 'Beach ball', c: 120, f: g => ['#ff4b3e', '#fff', '#ffc931', '#fff', '#2a9ddb', '#fff', '#37b86a', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 32, 0, 32, 128); }) },
  { n: 'Pumpkin', c: 180, f: g => { for (let i = 0; i < 10; i++) { const q = g.createLinearGradient(i * 25.6, 0, i * 25.6 + 25.6, 0); q.addColorStop(0, '#c4560e'); q.addColorStop(.5, '#ff9a2e'); q.addColorStop(1, '#c4560e'); g.fillStyle = q; g.fillRect(i * 25.6, 0, 26, 128); } g.fillStyle = '#4f7a2a'; g.fillRect(0, 0, 256, 12); } },
  { n: 'Pearl', c: 260, f: g => { const q = g.createLinearGradient(0, 0, 256, 128); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#ffdff0'); q.addColorStop(.7, '#d6f2ff'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); }, m: { roughness: .12, metalness: .15 } },
  { n: 'Lava', c: 340, f: g => { g.fillStyle = '#2a1a1e'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#ff7a1e'; g.lineWidth = 7; for (let i = 0; i < 14; i++) { g.beginPath(); let x = rnd() * 256, y = rnd() * 128; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += rr(-34, 34), y += rr(-26, 26)); g.stroke(); } }, glow: 1 },
  { n: 'Planet', c: 450, f: g => { ['#7a5bd0', '#a07af0', '#f0a6d8', '#8a62d8', '#ffd7a0', '#7a5bd0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 22, 256, 23); }); g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(90, 76, 22, 11, 0, 0, 7); g.fill(); } },
];
export const GUNS = [{ n: 'Brass', c: 0, a: 0xd89a34, b: 0xb63a26 }, { n: 'Ruby', c: 100, a: 0xc7273f, b: 0x3a4456 }, { n: 'Sea blue', c: 200, a: 0x1f8fb8, b: 0xe9eef0 }, { n: 'Royal gold', c: 400, a: 0xffc52e, b: 0x5b3a9c }];
const bm = []; export const ballCanvas = []; 
export function ballMat(i) { if (!bm[i]) { const b = BALLS[i], t = cv(256, 128, b.f); ballCanvas[i] = t.image; bm[i] = S({ map: t, roughness: .4, ...b.m }); if (b.glow) { bm[i].emissive.set(0xffffff); bm[i].emissiveMap = t; bm[i].emissiveIntensity = .9; } } return bm[i]; }
export const sphere = new T.SphereGeometry(1, 28, 18);
export function rocketMesh() { const g = new T.Group(), red = S({ color: 0xe8442e, roughness: .4 }), wh = S({ color: 0xffffff, roughness: .4 }); const b = new T.Mesh(new T.CylinderGeometry(.22, .22, .8, 14), wh), n = new T.Mesh(new T.ConeGeometry(.22, .45, 14), red); n.position.y = .62; g.add(b, n); for (let i = 0; i < 4; i++) { const f = new T.Mesh(RB(.05, .34, .26, .02), red); f.position.set(Math.cos(i * 1.571) * .3, -.3, Math.sin(i * 1.571) * .3); f.rotation.y = -i * 1.571 + 1.571; g.add(f); } const h = new T.Group(); g.rotation.x = -Math.PI / 2; h.add(g); return h; }
export function bombMesh() { const g = new T.Group(), a = new T.Mesh(sphere, S({ color: 0x57c443, roughness: .18 })); a.scale.setScalar(.36); g.add(a); for (let i = 0; i < 9; i++) { const s = new T.Mesh(sphere, a.material), t = i * 2.4, y = 1 - i / 4.5; s.position.set(Math.cos(t) * Math.sqrt(1 - y * y) * .34, y * .34, Math.sin(t) * Math.sqrt(1 - y * y) * .34); s.scale.setScalar(.12); g.add(s); } const e = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: 0xff4030 })); e.position.set(0, .4, 0); e.scale.setScalar(.09); g.add(e); g.lamp = e; return g; }

export function cannon() {
  const g = new T.Group(), brass = S({ metalness: .75, roughness: .28 }), paint = S({ roughness: .55 }), dark = S({ color: 0x1c1b22, roughness: 1, side: T.DoubleSide }), tilt = new T.Group();
  const barrel = new T.Mesh(lathe([[0, -1.02], [.12, -1], [.17, -.9], [.12, -.8], [.42, -.7], [.5, -.5], [.5, -.36], [.56, -.34], [.56, -.22], [.48, -.2], [.42, .75], [.49, .78], [.49, .9], [.42, .92], [.4, 1.14], [.53, 1.2], [.55, 1.36], [.47, 1.42], [.36, 1.42], [.34, .6], [0, .6]], 32), brass);
  const hole = new T.Mesh(new T.CircleGeometry(.36, 24), dark); hole.rotation.x = -Math.PI / 2; hole.position.y = 1.1; barrel.add(hole);
  barrel.rotation.x = -Math.PI / 2; tilt.add(barrel); g.add(tilt);
  const sh = new T.Shape(); sh.moveTo(-1, -.75); sh.lineTo(1.05, -.75); sh.lineTo(1.05, -.4); sh.lineTo(.55, -.35); sh.lineTo(.4, .1); sh.lineTo(-.25, .12); sh.lineTo(-.4, -.2); sh.lineTo(-1, -.3);
  for (const x of [-.72, .56]) { const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .16, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), paint); m.rotation.y = Math.PI / 2; m.position.x = x; g.add(m); }
  const wh = new T.CylinderGeometry(.4, .4, .18, 24), hub = new T.CylinderGeometry(.14, .14, .24, 12);
  for (const x of [-.92, .92]) for (const z of [-.62, .62]) { const w = new T.Mesh(wh, S({ map: wood, color: 0xd9a066 })); w.rotation.z = Math.PI / 2; w.position.set(x, -.75, z); const h = new T.Mesh(hub, brass); w.add(h); g.add(w); }
  g.traverse(m => { m.castShadow = true; }); g.tilt = tilt; g.barrel = barrel; g.paint = i => { brass.color.set(GUNS[i].a); paint.color.set(GUNS[i].b); }; g.paint(0); return g;
}
export function deck() {
  const g = new T.Group(), t = cv(512, 512, (c, w, h) => planks(c, w, h, 9, [30, 42, 46], 1)); const f = new T.Mesh(new T.BoxGeometry(16, .4, 12), S({ map: t })); f.position.set(0, -2.75, 14.4); f.receiveShadow = true; g.add(f);
  const rm = S({ color: 0x8c4a26 }); for (const s of [-1, 1]) { const r = new T.Mesh(RB(6.1, .22, .4, .08), rm); r.position.set(s * 4.9, -1.55, 8.5); g.add(r); for (let i = 0; i < 6; i++) { const p = new T.Mesh(lathe([[.05, -.5], [.13, -.4], [.07, -.2], [.15, .05], [.07, .3], [.12, .45], [.05, .5]], 10), S({ color: 0xf4ead6 })); p.position.set(s * (2.1 + i * 1.12), -2.1, 8.5); g.add(p); } }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = new T.Mesh(sphere, ballMat(0)); b.scale.setScalar(.3); b.position.set(s * 2.3 + (i - 1) * .32, -2.25 + (i === 1 ? .5 : 0), 10.6); g.add(b); }
  return g;
}

/* The four places. Each has its sky, sea, light and far-away scenery. */
export const WORLDS = [
  { name: 'Sunny Cove', top: 0x1d8fdc, mid: 0x7fd4f2, low: 0xfff0cf, deep: 0x0d8fa6, shal: 0x4fd8cf, sun: 0xfff1cf, sunI: 3.1, hemi: [0xcdf1ff, 0xcaa877, 1.35], sp: [-.55, .5], stand: 0xf0cf96, leg: 0xc79a62, legMap: 'wood' },
  { name: 'Frozen Bay', top: 0x5b8fe0, mid: 0xb9d6ff, low: 0xffd9e2, deep: 0x1d6f96, shal: 0x8fe0ec, sun: 0xffeedd, sunI: 2.7, hemi: [0xe6f1ff, 0xa9c6e6, 1.5], sp: [-.5, .28], stand: 0xf6fbff, leg: 0x9fc9ea },
  { name: 'Ember Isle', top: 0x5c3f8f, mid: 0xf2788a, low: 0xffc27a, deep: 0x453a78, shal: 0xf08a7c, sun: 0xffc48a, sunI: 3.2, hemi: [0xffc4c0, 0x6a4a70, 1.35], sp: [-.6, .2], stand: 0x8a6f7e, leg: 0x54414f },
  { name: 'Moonlit Harbour', top: 0x0c1c4a, mid: 0x1f4f8c, low: 0x5fa6c4, deep: 0x0d2f5c, shal: 0x3f8fb0, sun: 0xcfe2ff, sunI: 2.5, hemi: [0x9fc2ff, 0x5b4a72, 1.5], sp: [.27, .2], stand: 0xc79468, leg: 0x7c5636, legMap: 'wood', night: 1 },
];
const SEA = -6.5;
function rock(w, h, d, col, top, seed, sharp) { // a lumpy cliff: a displaced ball with a coloured top
  sd = seed; const g = new T.IcosahedronGeometry(1, sharp ? 2 : 4), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(col), b = new T.Color(top), q = new T.Color(), o = [rnd() * 9, rnd() * 9, rnd() * 9];
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = Math.sin(x * 3.1 + o[0]) * Math.sin(y * 2.3 + o[1]) * Math.cos(z * 2.9 + o[2]) * .26 + Math.sin(x * 7 + o[1]) * Math.cos(z * 6 + o[0]) * .1, e = 1 + n; const yy = Math.max(-.25, y) ; const s = sharp ? 1 - Math.max(0, y) * .75 : Math.pow(Math.max(.05, 1 - Math.max(0, y) ** 6), .4); p.setXYZ(i, x * e * w * s, yy * h * (sharp ? 1 + n : 1 + n * .5), z * e * d * s); const band = Math.sin(yy * 16 + n * 9) * .05; q.copy(a).lerp(b, T.MathUtils.smoothstep(yy + n * .8, .5, .72)); q.offsetHSL(0, 0, band + (yy < .1 ? -.06 : 0)); c.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return new T.Mesh(g, S({ vertexColors: true, flatShading: !!sharp, roughness: .95 }));
}
function palm(h = 6, col = 0x3f9c4a) { const g = new T.Group(), t = S({ color: 0x9a6b3f }), l = S({ color: col, side: T.DoubleSide }); let x = 0; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.CylinderGeometry(.2, .27, h / 6 + .1, 7), t); x += i * .07; m.position.set(x, (i + .5) * h / 6, 0); m.rotation.z = -i * .05; g.add(m); } const lg = new T.PlaneGeometry(.95, 3.6, 2, 7), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.8) / 3.6; p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, v * .9 + .12)), Math.sin(v * 2.5) * 1.1 - v * v * .9 - Math.abs(p.getX(i)) * .4, v * 3.4); } lg.computeVertexNormals(); for (let i = 0; i < 8; i++) { const m = new T.Mesh(lg, l); m.position.set(x, h, 0); m.rotation.y = i * .785 + .2; g.add(m); } return g; }
function ship(sail) { const g = new T.Group(), w = S({ color: 0x8a4a28 }), s = S({ color: sail, side: T.DoubleSide }); const sh = new T.Shape(); sh.moveTo(-6, 2.2); sh.quadraticCurveTo(-5.4, -.6, -3.6, -1); sh.lineTo(3.6, -1); sh.quadraticCurveTo(5.6, -.4, 7, 2.6); sh.lineTo(4.4, 1.6); sh.lineTo(-3, 1.3); sh.lineTo(-3.4, 2.6); const h = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 2.4, bevelSize: .3, bevelThickness: .4 }), w); h.position.z = -1.2; g.add(h); for (const [x, k] of [[-2.6, .85], [.6, 1.1], [3.6, .8]]) { const m = new T.Mesh(new T.CylinderGeometry(.13, .18, 9 * k, 7), w); m.position.set(x, 1 + 4.5 * k, 0); g.add(m); for (let i = 0; i < 2; i++) { const a = new T.PlaneGeometry(3 * k * (1 - i * .22), 3.1 * k, 6, 5), p = a.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, .8 * Math.cos(p.getX(j) / k) * Math.cos(p.getY(j) / k * .8)); a.computeVertexNormals(); const q = new T.Mesh(a, s); q.position.set(x, 1 + (3.1 + i * 3.4) * k, .2); g.add(q); } } return g; }
function cloud(col, seed) { sd = seed; const g = new T.Group(), m = S({ color: col, roughness: 1, emissive: col, emissiveIntensity: .32 }); for (let i = 0; i < 9; i++) { const b = new T.Mesh(sphere, m), x = i - 4; b.position.set(x * 2.1, rr(0, 1.4) * (1 - Math.abs(x) / 6), rr(-1, 1)); const s = (2.9 - Math.abs(x) * .42) * rr(.8, 1.15); b.scale.set(s * 1.15, s * .8, s); g.add(b); } return g; }
function house(seed) { sd = seed; const g = new T.Group(), w = rr(5, 7), h = rr(4, 6), wall = new T.Mesh(new T.BoxGeometry(w, h, 5), S({ map: wood, color: [0xb0704a, 0x4c86a0, 0xb8536a, 0x8a78b8][Math.floor(rnd() * 4)] })); wall.position.y = 3.5 + h / 2; g.add(wall); const r = new T.Mesh(new T.ConeGeometry(w * .82, 3.4, 4), S({ color: 0x3a3f63 })); r.rotation.y = Math.PI / 4; r.position.y = 3.5 + h + 1.6; g.add(r); const f = new T.Mesh(new T.BoxGeometry(w + 2, .4, 7.4), S({ map: wood, color: 0x9a6b4a })); f.position.y = 3.3; g.add(f); const lm = new T.MeshBasicMaterial({ color: 0xffd98a }); for (let i = 0; i < 3; i++) { const a = new T.Mesh(new T.PlaneGeometry(1, 1.5), lm); a.position.set((i - 1) * w * .3, 3.5 + h * .5, 2.53); g.add(a); } for (const x of [-1, 1]) for (const z of [-2.6, 2.6]) { const l = new T.Mesh(new T.CylinderGeometry(.25, .25, 5, 7), S({ color: 0x5a3f2c })); l.position.set(x * w * .45, 1, z); g.add(l); } const la = new T.Mesh(sphere, lm); la.scale.setScalar(.4); la.position.set(w * .5 + .6, 5.6, 3); g.add(la); return g; }

export function buildWorld(i) {
  const W = WORLDS[i], g = new T.Group(), put = (m, x, z, s = 1, y = SEA) => { m.position.set(x, y, z); m.scale.multiplyScalar(s); g.add(m); return m; };
  const C = c => ({ value: new T.Color(c) });
  const sunDir = new T.Vector3(W.sp[0], W.sp[1], -1).normalize();
  const sky = new T.Mesh(new T.SphereGeometry(320, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: C(W.top), b: C(W.mid), c: C(W.low), s: { value: sunDir }, sc: C(W.sun), n: { value: W.night || 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c,s,sc;uniform float n;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
      void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 k=mix(c,b,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.1,.62,y));float q=dot(d,s);
      if(n>.5){float m=smoothstep(.9975,.9979,q);k+=sc*.35*pow(max(q,0.),40.);k=mix(k,vec3(.98,.97,.88)-.1*smoothstep(.3,.7,h(floor(d.xy*70.))),m);vec2 g=d.xy/(.4-d.z)*90.;vec2 f=fract(g)-.5;float r=h(floor(g));k+=(1.-m)*step(.93,r)*smoothstep(.16*r,0.,length(f))*smoothstep(.05,.3,y);}
      else{k+=sc*(.55*pow(max(q,0.),14.)*.6+smoothstep(.9962,.9975,q));}
      gl_FragColor=vec4(k,1.);#include <colorspace_fragment>
      }`.replace(/#include/, '\n#include') }));
  sky.renderOrder = -2; g.add(sky);
  const sea = new T.Mesh(new T.PlaneGeometry(640, 640), new T.ShaderMaterial({ uniforms: { t: { value: 0 }, d: C(W.deep), s: C(W.shal), h: C(W.low), sc: C(W.sun), sx: { value: W.sp[0] } },
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float t,sx;uniform vec3 d,s,h,sc;
      float wave(vec2 p){return sin(p.x*.5+t*.9+sin(p.y*.8+t*.5)*1.6)*sin(p.y*1.25-t*.7+sin(p.x*.4)*1.4);}
      void main(){vec2 p=w.xz;float r=length(p-vec2(0.,16.)),f=smoothstep(30.,230.,r);float a=wave(p*.55),b=wave(p*vec2(.9,1.3)+7.),e=1.-smoothstep(20.,120.,r);
      vec3 k=mix(s,d,smoothstep(4.,60.,r));k+=(s-d)*a*.22*e;float l=smoothstep(.62,.9,a*b+.35*a);k=mix(k,vec3(1.),l*.4*e);
      float g=exp(-pow((p.x-sx*(16.-p.y))/(5.+r*.07),2.));k+=sc*g*(.16+.5*smoothstep(.1,.8,b))*.7;k=mix(k,h,f*.6);gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }` })); sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; g.add(sea); g.sea = sea;
  const cl = W.night ? 0x35588f : i === 2 ? 0xffb09a : 0xffffff; g.clouds = [];
  for (const [x, y, z, s, k] of [[-62, 34, -170, 2.6, 3], [46, 44, -180, 3, 8], [6, 27, -200, 2, 12], [104, 26, -170, 2.4, 21], [-125, 22, -190, 2.8, 33]]) g.clouds.push(put(cloud(cl, k), x, z, s, y));
  if (i === 0) {
    const R = [[-46, -62, 17, 25, 13, 4], [-31, -78, 10, 15, 9, 9], [45, -60, 16, 22, 12, 6], [30, -84, 9, 12, 8, 2], [-88, -110, 34, 34, 20, 5], [90, -120, 36, 40, 20, 7]];
    R.forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0xe6b883, 0x63b54c, s), x, z)); sd = 11;
    for (const [x, z, y, h] of [[-40, -56, 15, 7], [-49, -54, 16, 8], [-31, -76, 7, 7], [41, -54, 13, 7], [50, -54, 14, 8], [30, -82, 5, 6]]) { const p = put(palm(h), x, z, 1.2, y); p.rotation.y = rnd() * 6; }
    const fall = new T.Mesh(new T.PlaneGeometry(3, 19), new T.MeshBasicMaterial({ color: 0xe9fbff, transparent: true, opacity: .85 })); fall.position.set(-37, 2, -48.5); g.add(fall);
    put(ship(0xfff6e2), 14, -105, 1.7).rotation.y = .4;
  } else if (i === 1) {
    [[-44, -60, 17, 34, 12, 3], [-29, -76, 9, 18, 8, 8], [43, -62, 16, 30, 12, 5], [28, -88, 9, 15, 8, 6], [-90, -120, 34, 52, 20, 2], [88, -130, 38, 46, 20, 9], [-10, -140, 12, 13, 8, 12]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x86bfe8, 0xffffff, s, 1), x, z));
    sd = 4; for (let k = 0; k < 16; k++) { const f = new T.Mesh(new T.CylinderGeometry(1, 1.05, .5, 7), S({ color: 0xf2faff })); put(f, rr(-42, 42), rr(-70, -14), rr(1.2, 4)).scale.y = 1; f.rotation.y = rnd() * 6; }
    put(ship(0xcfe0f2), 12, -100, 1.6).rotation.y = -.5;
  } else if (i === 2) {
    const v = new T.Mesh(lathe([[52, 0], [38, 7], [25, 20], [15, 34], [10, 42], [7, 43], [5, 39], [0, 38]], 26), S({ color: 0x5b3e58, flatShading: true, roughness: 1 })); put(v, -12, -170);
    const hot = new T.MeshBasicMaterial({ color: 0xff8a2e }); const pool = new T.Mesh(new T.CircleGeometry(6.4, 20), hot); pool.rotation.x = -Math.PI / 2; put(pool, -12, -170, 1, 34.5);
    for (const [a, l] of [[.1, 1], [-.32, .6], [.5, .5]]) { const pts = [[8.5, 43], [10.6, 41.6], [15.5, 34], [25.5, 20.3], [38.5, 7.4]].slice(0, l > .8 ? 5 : l > .55 ? 4 : 3); const q = [], ix = []; pts.forEach(([r, y], k) => { for (const e of [-1, 1]) { const t = a + e * (.1 - k * .012) + Math.sin(k * 2) * .05; q.push(Math.sin(t) * (r + .7), y + .4, Math.cos(t) * (r + .7)); } if (k) { const n = k * 2; ix.push(n - 2, n, n - 1, n - 1, n, n + 1); } }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(q, 3)); b.setIndex(ix); const m = new T.Mesh(b, new T.MeshBasicMaterial({ color: 0xffa13a, side: T.DoubleSide })); put(m, -12, -170); }
    for (let k = 0; k < 4; k++) put(cloud(0xc87f92, 40 + k), -12 + k * 5, -172, .75 + k * .35, 44 + k * 9);
    [[-45, -60, 17, 25, 12, 4], [-30, -80, 10, 13, 8, 9], [44, -60, 16, 27, 12, 6], [31, -84, 9, 14, 8, 2], [92, -120, 34, 36, 20, 7]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x6b4c5e, 0x4d8a5a, s), x, z)); sd = 3;
    for (const [x, z, y, h] of [[-41, -53, 15, 7], [-50, -52, 15, 8], [40, -53, 16, 7], [49, -53, 17, 8]]) put(palm(h, 0x35745a), x, z, 1.2, y).rotation.y = rnd() * 6;
  } else {
    [[-52, -78, 24, 24, 12, 4], [52, -80, 24, 28, 12, 6], [-95, -130, 34, 34, 20, 7], [96, -130, 34, 30, 20, 5]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x2f5278, 0x3c7a86, s), x, z));
    [[-20, -34, 1], [-28, -44, 2], [-37, -52, 3], [-23, -60, 4], [21, -35, 5], [30, -45, 6], [38, -54, 7], [25, -62, 8]].forEach(([x, z, s]) => { put(house(s * 31), x, z, 1.15).rotation.y = x < 0 ? .45 : -.45; });
    put(ship(0xb9cdea), 4, -115, 1.7).rotation.y = .3; g.fire = [];
  }
  return g;
}
export function standMesh(s, wi) {
  const W = WORLDS[wi], g = new T.Group(), top = S({ color: W.stand, map: W.legMap ? wood : stone }), leg = S({ color: W.leg, map: W.legMap ? wood : stone, roughness: .9 });
  const t = new T.Mesh(s.round ? new T.CylinderGeometry(s.r, s.r, .5, 40) : RB(s.w, .5, s.d, .08), top); t.receiveShadow = true; g.add(t);
  const trim = new T.Mesh(s.round ? new T.CylinderGeometry(s.r * .97, s.r * .8, .24, 40) : RB(s.w * .94, .24, s.d * .9, .06), S({ color: [0xe8442e, 0x4f8fd0, 0xe07a34, 0x3f9fb0][wi], roughness: .6 })); trim.position.y = -.36; g.add(trim);
  const h = s.y + 7.5, r = Math.min(s.round ? s.r : s.w / 2, 1.3), l = new T.Mesh(lathe([[r * .62, -h], [r * .6, -h * .6], [r * .46, -h * .3], [r * .48, -.9], [r * .72, -.46]], 14), leg); g.add(l);
  if (s.round) for (let i = 0; i < 8; i++) { const d = new T.Mesh(sphere, S({ color: 0xffd34a, metalness: .5, roughness: .3 })); d.scale.setScalar(.09); d.position.set(Math.cos(i * .785) * s.r, 0, Math.sin(i * .785) * s.r); g.add(d); }
  return g;
}
export function shieldMesh(h) { const g = new T.Group(), m = new T.Mesh(RB(h.w, h.hh, .24, .08), S({ map: iron, metalness: .5, roughness: .4, color: 0xffd9a0 })); m.castShadow = true; g.add(m); const e = new T.Mesh(new T.TorusGeometry(Math.min(h.w, h.hh) * .27, .07, 8, 24), S({ color: 0xe8442e, roughness: .4 })); e.position.z = .14; g.add(e); const b = e.clone(); b.scale.setScalar(.42); g.add(b); return g; }
export function envScene(i) { const W = WORLDS[i], s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(50, 16, 12), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(W.mid) }, b: { value: new T.Color(W.deep) } }, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform vec3 a,b;void main(){gl_FragColor=vec4(y>0.?mix(vec3(1.),a,smoothstep(0.,.5,y))*1.1:b*.5,1.);}' }))); const l = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: new T.Color(9, 8.5, 7.5) })); l.position.set(-20, 26, 20); l.scale.setScalar(7); s.add(l); return s; }
