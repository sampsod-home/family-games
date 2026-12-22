/* Everything you see in Cannon Cove is drawn here in code: textures, blocks, the cannon, and four places. */
import * as T from './three.js';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
let sd = 5; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + rnd() * (b - a);
const speck = (g, w, h, n, a, s = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rnd() * s + .5, rnd() * s * .6 + .5, 0, 0, 7); g.fill(); } };
const planks = (g, w, h, n, col, vert) => { for (let i = 0; i < n; i++) { const l = rr(-6, 6); g.fillStyle = `hsl(${col[0]} ${col[1]}% ${col[2] + l}%)`; vert ? g.fillRect(i * w / n, 0, w / n, h) : g.fillRect(0, i * h / n, w, h / n); for (let k = 0; k < 7; k++) { g.strokeStyle = `hsl(${col[0]} ${col[1]}% ${col[2] - 14}% / .35)`; g.lineWidth = 1.5; g.beginPath(); const o = (i + rr(.1, .9)) / n; if (vert) { g.moveTo(o * w, rnd() * h * .5); g.lineTo(o * w + rr(-3, 3), h * rr(.5, 1)); } else { g.moveTo(rnd() * w * .5, o * h); g.lineTo(w * rr(.5, 1), o * h + rr(-3, 3)); } g.stroke(); } g.fillStyle = `hsl(${col[0]} ${col[1]}% ${col[2] - 26}%)`; vert ? g.fillRect(i * w / n - 2, 0, 4, h) : g.fillRect(0, i * h / n - 2, w, 4); } };
const S = (o) => new T.MeshStandardMaterial({ roughness: .75, ...o });
const P = (o) => new T.MeshPhysicalMaterial({ ior: 2.05, roughness: .1, ...o }); // candy gloss: reflects about three times more than plain paint

const crate = cv(256, 256, (g, w) => { planks(g, w, w, 4, [32, 58, 52]); g.fillStyle = 'hsl(29 55% 42%)'; g.save(); g.translate(128, 128); g.rotate(-Math.PI / 4); g.fillRect(-170, -20, 340, 40); g.restore(); planks2(g); });
function planks2(g) { for (const [x, y, w, h] of [[0, 0, 256, 38], [0, 218, 256, 38], [0, 0, 38, 256], [218, 0, 38, 256]]) { g.fillStyle = 'hsl(33 60% 58%)'; g.fillRect(x, y, w, h); g.strokeStyle = 'hsl(26 50% 28%)'; g.lineWidth = 4; g.strokeRect(x + 1, y + 1, w - 2, h - 2); } g.fillStyle = 'hsl(24 35% 24%)'; for (const x of [19, 237]) for (const y of [19, 237]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
const wood = cv(256, 128, (g, w, h) => planks(g, w, h, 2, [34, 58, 60]));
const stave = (hue, sat, l, band) => cv(256, 128, (g, w, h) => { planks(g, w, h, 12, [hue, sat, l], 1); for (const y of [12, 100]) { g.fillStyle = band; g.fillRect(0, y, w, 16); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, y + 2, w, 3); } });
const stone = cv(256, 256, (g, w) => { g.fillStyle = '#a9a7b4'; g.fillRect(0, 0, w, w); speck(g, w, w, 500, .07, 9); g.strokeStyle = 'rgba(50,45,70,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 0); g.lineTo(96, 60); g.lineTo(80, 100); g.moveTo(256, 170); g.lineTo(200, 186); g.lineTo(176, 230); g.stroke(); });
const iron = cv(256, 256, (g, w) => { g.fillStyle = '#5f6b7a'; g.fillRect(0, 0, w, w); speck(g, w, w, 300, .05, 5); g.strokeStyle = '#3b4552'; g.lineWidth = 12; g.strokeRect(22, 22, 212, 212); for (const x of [46, 128, 210]) for (const y of [46, 128, 210]) { if (x === 128 && y === 128) continue; g.fillStyle = '#2f3843'; g.beginPath(); g.arc(x + 2, y + 3, 12, 0, 7); g.fill(); g.fillStyle = '#a9b6c4'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } });
const ice = cv(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, w, w); q.addColorStop(0, '#d9f6ff'); q.addColorStop(1, '#7fcdf0'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 90); g.lineTo(90, 30); g.moveTo(40, 130); g.lineTo(130, 40); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 120); g.lineTo(190, 150); g.lineTo(170, 256); g.stroke(); });
const chestT = cv(256, 256, (g, w) => { planks(g, w, w, 4, [8, 60, 40]); g.fillStyle = '#f2b632'; for (const x of [18, 208]) g.fillRect(x, 0, 30, w); g.fillRect(0, 92, w, 22); g.fillRect(100, 74, 56, 70); g.fillStyle = '#5a2b12'; g.beginPath(); g.arc(128, 100, 10, 0, 7); g.fill(); g.fillRect(123, 102, 10, 24); });
const jarT = (a, b) => cv(256, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 40, w, 34); g.fillStyle = a; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 32 - 16, 72); g.lineTo(i * 32, 44); g.lineTo(i * 32 + 16, 72); g.fill(); } speck(g, w, h, 80, .06); });

const RB = (x, y, z, r = .06) => new T.RoundedBoxGeometry(x, y, z, 3, r);
const lathe = (p, n = 20) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
const geo = {
  c: RB(.96, .96, .96), s: RB(.97, .97, .97, .1), i: RB(.96, .96, .96, .07), m: RB(.96, .96, .96, .05), '|': RB(.46, .96, .6, .04), H: RB(.56, .97, .66, .08), t: RB(.98, .8, .8, .12),
  p: lathe([[0, -.48], [.24, -.48], [.3, -.44], [.41, -.12], [.38, .14], [.24, .3], [.22, .36], [.3, .42], [.3, .48], [.2, .48], [.16, .36], [0, .3]]),
  b: lathe([[0, -.48], [.36, -.48], [.43, -.24], [.46, 0], [.43, .24], [.36, .48], [0, .46]]),
};
geo.k = geo.b;
const M = {
  c: S({ map: crate }), s: S({ map: stone, roughness: .9 }), i: S({ map: ice, roughness: .12, transparent: true, opacity: .86, emissive: 0x3a8fb8, emissiveIntensity: .18 }), m: S({ map: iron, metalness: .65, roughness: .38 }),
  '|': S({ map: wood, roughness: .18 }), H: S({ map: stone, color: 0xb9c4de, roughness: .28 }), '=': S({ map: wood, color: 0xffe2b8, roughness: .18 }), '#': S({ map: stone, color: 0xb9c4de, roughness: .28 }), t: P({ map: chestT, roughness: .15 }),
  b: P({ map: stave(26, 52, 44, '#4c5866'), roughness: .18 }), k: P({ map: stave(4, 76, 46, '#2b2b36'), roughness: .18 }),
  p: [['#ff6242', '#ffe9b8'], ['#22b4c4', '#fff6d8'], ['#ffc22e', '#d9482c'], ['#a35be0', '#ffd7ee']].map(a => P({ map: jarT(...a), roughness: .07, side: T.DoubleSide })),
};
export const SHARD = { n: [0xdfe6ea],  s: [0x6f86bd, 0xb4c6ee, 0x46598c], c: [[0x1fb7ad, 0xffe7ae], [0xe2527a, 0xfff0d2], [0xf0a02c, 0xffeec4], [0x7c5ad6, 0xffe2a0]], p: [0xff6242, 0x22b4c4, 0xffc22e, 0xa35be0], i: [0xd9f6ff, 0x9fdcf5, 0xffffff], k: [0xc23a22, 0x2b2b36, 0xff9a2e] };
/* long and tall blocks: the picture is drawn to fit each size, so nothing looks stretched */
const bigM = {}, bigG = {};
const frame = (g, W, H, a, b, line) => { g.fillStyle = a; g.fillRect(0, 0, W, 15); g.fillRect(0, 0, 15, H); g.fillStyle = b; g.fillRect(0, H - 15, W, 15); g.fillRect(W - 15, 0, 15, H); g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(15, 15, W - 30, H - 30); };
const PANEL = [['#04a99e', '#027a76', '#ffcf5e', '#c97a1c'], ['#e02462', '#a30d42', '#ffe2a6', '#cf8f3a'], ['#f28a07', '#c05c00', '#ffe08a', '#a3521c'], ['#6a3fe0', '#4722ad', '#ffd05a', '#c57d1c']];
let tone = 0; export const setTone = i => { tone = i; };
const anchor = (g, x, y, r, c) => { g.strokeStyle = c; g.lineWidth = r * .26; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - r * .72, r * .2, 0, 7); g.moveTo(x, y - r * .5); g.lineTo(x, y + r * .85); g.moveTo(x - r * .42, y - r * .22); g.lineTo(x + r * .42, y - r * .22); g.moveTo(x - r * .75, y + r * .3); g.quadraticCurveTo(x - r * .6, y + r * .85, x, y + r * .85); g.quadraticCurveTo(x + r * .6, y + r * .85, x + r * .75, y + r * .3); g.stroke(); };
const DRAW = {
  c: (g, W, H, v) => { const [a, b, l, d] = PANEL[v]; g.fillStyle = a; g.fillRect(0, 0, W, H); const n = Math.max(2, Math.round(Math.max(W, H) / 48)); for (let i = 1; i < n; i++) { g.fillStyle = b; W > H ? g.fillRect(i * W / n - 2, 0, 4, H) : g.fillRect(0, i * H / n - 2, W, 4); } const f = 17; g.fillStyle = l; g.fillRect(0, 0, W, f); g.fillRect(0, 0, f, H); g.fillRect(W - f, 0, f, H); g.fillRect(0, H - f, W, f); g.fillStyle = d; g.fillRect(f, H - f, W - 2 * f, 4); g.fillRect(f - 3, f, 4, H - 2 * f); g.fillRect(0, H - 6, W, 6); g.fillRect(W - 6, 0, 6, H); g.fillRect(f, f - 3, W - 2 * f, 4); for (const x of [9, W - 10]) for (const y of [9, H - 10]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } anchor(g, W / 2, H / 2, 25, l); },
  m: (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dfe8f0'); q.addColorStop(.5, '#8fa1b3'); q.addColorStop(1, '#c2d0dc'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(20, 20, W - 40, H - 40); g.clip(); g.fillStyle = '#ffc931'; g.fillRect(0, 0, W, H); g.fillStyle = '#34404e'; for (let x = -H; x < W + H; x += 44) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 22, H); g.lineTo(x + 22 + H, 0); g.lineTo(x + H, 0); g.fill(); } g.restore(); g.fillStyle = '#5c6c7d'; for (const x of [10, W - 10]) for (const y of [10, H - 10]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } },
  s: (g, W, H) => { g.fillStyle = '#6f86bd'; g.fillRect(0, 0, W, H); speck(g, W, H, W * H / 150, .08, 7); frame(g, W, H, '#b4c6ee', '#46598c', '#3c4d7c'); g.strokeStyle = '#4d5877'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, H / 2, 17, 0, 7); g.moveTo(W / 2 - 9, H / 2); g.lineTo(W / 2 + 9, H / 2); g.moveTo(W / 2, H / 2 - 9); g.lineTo(W / 2, H / 2 + 9); g.stroke(); },
  i: (g, W, H) => { const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#d5f5ff'); q.addColorStop(.5, '#6fc9f2'); q.addColorStop(1, '#a5e2fa'); g.fillStyle = q; g.fillRect(0, 0, W, H); frame(g, W, H, 'rgba(255,255,255,.75)', 'rgba(60,150,205,.4)', 'rgba(255,255,255,.5)'); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 8; for (let y = 60; y < H + 60; y += 150) { g.beginPath(); g.moveTo(28, y); g.lineTo(70, y - 38); g.stroke(); } },
  n: (g, W, H, v) => { const [a, b] = [['#f5411f', '#fff1cc'], ['#03988c', '#fff1cc'], ['#ffb300', '#143f78']][v]; g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.fillRect(0, H * .3, W, H * .4); g.fillStyle = a; for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4, y = H / 2; g.beginPath(); g.ellipse(x, y, W * .06, H * .11, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + W * .045, y); g.lineTo(x + W * .095, y - H * .09); g.lineTo(x + W * .095, y + H * .09); g.fill(); } g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, W, H * .09); g.fillRect(0, H * .91, W, H * .09); g.fillStyle = '#93a3ad'; g.fillRect(0, H * .085, W, 3); g.fillRect(0, H * .9, W, 3); },
  o: (g, W, H, v) => { const c = [['#74bf12', '#3f7d05'], ['#efb022', '#a8690a']][v % 2]; g.fillStyle = c[0]; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(40,60,0,.12)'; g.fillRect(rnd() * W, 0, 4, H); } for (let y = 0; y <= H; y += 128) { g.fillStyle = c[1]; g.fillRect(0, y - 6, W, 12); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y + 6, W, 4); } },
};
function bigMesh(p) {
  const [w, h, u] = p.big || [1, 1, 1], cyl = 'no'.includes(p.k), v = p.k === 'n' ? p.tint = Math.floor(p.y0 / u + .2) % 3 : p.k === 'o' ? p.tint = h > 1 ? 0 : 1 : p.k === 'c' ? tone : 0, key = p.k + w + '_' + h, mk = key + v;
  const mat = bigM[mk] ||= P({ map: cv(cyl ? 256 : Math.round(w * 128), Math.round(h * 128), (g, W, H) => { DRAW[p.k](g, W, H, v); if (!cyl) { const q = g.createLinearGradient(0, 0, W * .5, H); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(.42, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(20,10,60,.2)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.78)'; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(26, 25); g.lineTo(Math.max(46, W * .42), 25); g.moveTo(26, 25); g.lineTo(26, Math.max(44, Math.min(H * .32, 90))); g.stroke(); g.fillStyle = 'rgba(255,255,255,.78)'; g.beginPath(); g.arc(Math.max(46, W * .42) + 15, 25, 4.5, 0, 7); g.fill(); } }), ...(p.k === 'i' ? { roughness: .04, transparent: true, opacity: .86, emissive: 0x3a8fb8, emissiveIntensity: .18 } : p.k === 'n' ? { roughness: .16, metalness: .38 } : p.k === 's' ? { roughness: .26 } : p.k === 'm' ? { roughness: .16, metalness: .6 } : { roughness: .13 }) });
  let geoB = bigG[key + u];
  if (!geoB) {
    const K = p.K, H = (h - 1 + (cyl ? K.h : K.y)) * u, r = K.r * u;
    if (cyl) { geoB = lathe(p.k === 'n' ? [[0, -H / 2], [r * .84, -H / 2], [r, -H / 2 + .05], [r, H / 2 - .05], [r * .86, H / 2], [r * .8, H / 2], [r * .77, H / 2 - .03], [0, H / 2 - .03]] : [[0, -H / 2], [r * .95, -H / 2], [r, -H / 2 + .04], [r * .95, 0], [r, H / 2 - .04], [r * .95, H / 2], [r * .7, H / 2], [r * .66, H / 2 - .06], [0, H / 2 - .06]], 22); const a = geoB.attributes; for (let i = 0; i < a.uv.count; i++) a.uv.setY(i, a.position.getY(i) / H + .5); }
    else geoB = RB((w - 1 + K.x) * u, H, K.z * u, .085);
    bigG[key + u] = geoB;
  }
  return [geoB, mat];
}
let jn = 0;
export function pieceMesh(p) {
  let g = geo[p.k], m = M[p.k];
  if (p.k === 'p') { p.tint = jn++ % 4; m = m[p.tint]; }
  if (DRAW[p.k]) [g, m] = bigMesh(p);
  if (!g) { const key = p.k + p.wd.toFixed(2); g = geo[key] || (geo[key] = RB(p.wd, .36, .92, .05)); }
  const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true;
  if (p.big && !DRAW[p.k]) o.scale.setScalar(p.big[2]);
  if (p.k === 'k') { const f = new T.Mesh(fuseG, fuseM); f.position.y = .56; o.add(f); }
  return o;
}
const fuseG = new T.CylinderGeometry(.035, .035, .22, 6), fuseM = S({ color: 0xffd34a, emissive: 0xff8a1e, emissiveIntensity: .7 });

/* Cannonball and cannon looks sold in the shop (for coins you win, never real money). */
export const BALLS = [
  { n: 'Iron', c: 0, f: g => { g.fillStyle = '#333b47'; g.fillRect(0, 0, 256, 128); speck(g, 256, 128, 160, .08, 4); }, m: { metalness: .75, roughness: .14 } },
  { n: 'Watermelon', c: 60, f: g => { g.fillStyle = '#58b947'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#1f6b35'; g.lineWidth = 11; for (let i = 0; i < 8; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 8) g.lineTo(i * 32 + 16 + Math.sin(y * .3 + i) * 5, y); g.stroke(); } } },
  { n: 'Beach ball', c: 120, f: g => ['#ff4b3e', '#fff', '#ffc931', '#fff', '#2a9ddb', '#fff', '#37b86a', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 32, 0, 32, 128); }) },
  { n: 'Pumpkin', c: 180, f: g => { for (let i = 0; i < 10; i++) { const q = g.createLinearGradient(i * 25.6, 0, i * 25.6 + 25.6, 0); q.addColorStop(0, '#c4560e'); q.addColorStop(.5, '#ff9a2e'); q.addColorStop(1, '#c4560e'); g.fillStyle = q; g.fillRect(i * 25.6, 0, 26, 128); } g.fillStyle = '#4f7a2a'; g.fillRect(0, 0, 256, 12); } },
  { n: 'Pearl', c: 260, f: g => { const q = g.createLinearGradient(0, 0, 256, 128); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#ffdff0'); q.addColorStop(.7, '#d6f2ff'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); }, m: { roughness: .12, metalness: .15 } },
  { n: 'Lava', c: 340, f: g => { g.fillStyle = '#2a1a1e'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#ff7a1e'; g.lineWidth = 7; for (let i = 0; i < 14; i++) { g.beginPath(); let x = rnd() * 256, y = rnd() * 128; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += rr(-34, 34), y += rr(-26, 26)); g.stroke(); } }, glow: 1 },
  { n: 'Planet', c: 450, f: g => { ['#7a5bd0', '#a07af0', '#f0a6d8', '#8a62d8', '#ffd7a0', '#7a5bd0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 22, 256, 23); }); g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(90, 76, 22, 11, 0, 0, 7); g.fill(); } },
];
export const GUNS = [{ n: 'Captain', c: 0, a: 0x12a897, b: 0xf0563a }, { n: 'Ruby', c: 100, a: 0xc7273f, b: 0x3a4456 }, { n: 'Sea blue', c: 200, a: 0x1f8fb8, b: 0xe9eef0 }, { n: 'Royal gold', c: 400, a: 0xffc52e, b: 0x5b3a9c }];
const bm = []; export const ballCanvas = []; 
export function ballMat(i) { if (!bm[i]) { const b = BALLS[i], t = cv(256, 128, b.f); ballCanvas[i] = t.image; bm[i] = P({ map: t, roughness: .12, ...b.m }); if (b.glow) { bm[i].emissive.set(0xffffff); bm[i].emissiveMap = t; bm[i].emissiveIntensity = .9; } } return bm[i]; }
export const sphere = new T.SphereGeometry(1, 28, 18);
export function rocketMesh() { const g = new T.Group(), red = S({ color: 0xe8442e, roughness: .4 }), wh = S({ color: 0xffffff, roughness: .4 }); const b = new T.Mesh(new T.CylinderGeometry(.22, .22, .8, 14), wh), n = new T.Mesh(new T.ConeGeometry(.22, .45, 14), red); n.position.y = .62; g.add(b, n); for (let i = 0; i < 4; i++) { const f = new T.Mesh(RB(.05, .34, .26, .02), red); f.position.set(Math.cos(i * 1.571) * .3, -.3, Math.sin(i * 1.571) * .3); f.rotation.y = -i * 1.571 + 1.571; g.add(f); } const h = new T.Group(); g.rotation.x = -Math.PI / 2; h.add(g); return h; }
export function bombMesh() { const g = new T.Group(), a = new T.Mesh(sphere, S({ color: 0x57c443, roughness: .18 })); a.scale.setScalar(.36); g.add(a); for (let i = 0; i < 9; i++) { const s = new T.Mesh(sphere, a.material), t = i * 2.4, y = 1 - i / 4.5; s.position.set(Math.cos(t) * Math.sqrt(1 - y * y) * .34, y * .34, Math.sin(t) * Math.sqrt(1 - y * y) * .34); s.scale.setScalar(.12); g.add(s); } const e = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: 0xff4030 })); e.position.set(0, .4, 0); e.scale.setScalar(.09); g.add(e); g.lamp = e; return g; }

export function cannon() {
  const g = new T.Group(), body = P({ metalness: .1, roughness: .07 }), brass = S({ color: 0xffbf2e, metalness: .85, roughness: .16 }), paint = P({ roughness: .1 }), dark = S({ color: 0x1c1b22, roughness: 1, side: T.DoubleSide }), tilt = new T.Group();
  const barrel = new T.Mesh(lathe([[0, -1.02], [.12, -1], [.17, -.9], [.12, -.8], [.42, -.7], [.5, -.5], [.5, -.36], [.56, -.34], [.56, -.22], [.48, -.2], [.42, .75], [.49, .78], [.49, .9], [.42, .92], [.4, 1.14], [.53, 1.2], [.55, 1.36], [.47, 1.42], [.36, 1.42], [.34, .6], [0, .6]], 32), body);
  for (const [r, y, t] of [[.5, -.28, .085], [.49, .84, .075], [.52, 1.32, .1], [.42, -.72, .06]]) { const k = new T.Mesh(new T.TorusGeometry(r, t, 10, 36), brass); k.rotation.x = Math.PI / 2; k.position.y = y; barrel.add(k); }
  const knob = new T.Mesh(sphere, brass); knob.scale.setScalar(.2); knob.position.y = -1; barrel.add(knob);
  for (let i = 0; i < 9; i++) { const d = new T.Mesh(sphere, brass), a = i * .698; d.scale.setScalar(.06); d.position.set(Math.cos(a) * .47, .28, Math.sin(a) * .47); barrel.add(d); }
  const hole = new T.Mesh(new T.CircleGeometry(.36, 24), dark); hole.rotation.x = -Math.PI / 2; hole.position.y = 1.1; barrel.add(hole);
  barrel.rotation.x = -Math.PI / 2; tilt.add(barrel); g.add(tilt);
  const sh = new T.Shape(); sh.moveTo(-1, -.75); sh.lineTo(1.05, -.75); sh.lineTo(1.05, -.4); sh.lineTo(.55, -.35); sh.lineTo(.4, .1); sh.lineTo(-.25, .12); sh.lineTo(-.4, -.2); sh.lineTo(-1, -.3);
  for (const x of [-.72, .56]) { const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .16, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), paint); m.rotation.y = Math.PI / 2; m.position.x = x; g.add(m); }
  const wh = new T.CylinderGeometry(.4, .4, .18, 24), hub = new T.CylinderGeometry(.14, .14, .24, 12);
  for (const x of [-.92, .92]) for (const z of [-.62, .62]) { const w = new T.Mesh(wh, S({ map: wood, color: 0xd9a066 })); w.rotation.z = Math.PI / 2; w.position.set(x, -.75, z); const h = new T.Mesh(hub, brass); w.add(h); g.add(w); }
  g.traverse(m => { m.castShadow = true; }); g.tilt = tilt; g.barrel = barrel; g.paint = i => { body.color.set(GUNS[i].a); paint.color.set(GUNS[i].b); }; g.paint(0); return g;
}
export function deck() { // round wooden stage under the cannon
  const g = new T.Group(), put = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; o.receiveShadow = true; g.add(o); return o; };
  const t = cv(512, 512, c => { planks(c, 512, 512, 9, [34, 62, 60], 1); c.lineWidth = 34; c.strokeStyle = '#f0563a'; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.stroke(); c.lineWidth = 14; c.strokeStyle = '#fff3d6'; c.beginPath(); c.arc(256, 256, 208, 0, 7); c.stroke(); });
  put(new T.CylinderGeometry(2.6, 2.75, .24, 48), S({ map: t, roughness: .5 }), 0); const r = put(new T.TorusGeometry(2.68, .13, 10, 60), S({ color: 0xf2d6a0 }), .06); r.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) for (const [x, y, z] of [[0, 0, 0], [.36, 0, .1], [.17, .3, .05], [.15, 0, -.33]]) { const b = new T.Mesh(sphere, ballMat(0)); b.scale.setScalar(.19); b.position.set(s * (1.75 + x * .9), .3 + y, .5 + z); b.castShadow = true; g.add(b); }
  g.position.set(0, -2.68, 9.3); return g;
}

/* The four places. Each has its sky, sea, light and far-away scenery. */
export const WORLDS = [
  { name: 'Sunny Cove', top: 0x1487ea, mid: 0x74d3ff, low: 0xe6f9ff, deep: 0x0f9fc4, shal: 0x43dccf, sun: 0xfff3d6, sunI: 3.3, hemi: [0xd8f2ff, 0xffd89a, 1.6], sp: [-.55, .5], land: ['#dda75a', '#b97f38'], leg: 0xb8652c, band: 0x1fa9d8, trim: 0xf0563a },
  { name: 'Frozen Bay', top: 0x3f7fe8, mid: 0xa7d3ff, low: 0xfff0f6, deep: 0x2683b8, shal: 0x8be6f2, sun: 0xfff2e4, sunI: 2.7, hemi: [0xeaf4ff, 0xcfe4ff, 1.6], sp: [-.5, .28], land: ['#c3d8ea', '#8fb4d6'], leg: 0x7d5cc4, band: 0xffc931, trim: 0x2f9fe0 },
  { name: 'Ember Isle', top: 0x6b3fae, mid: 0xff7f8f, low: 0xffd08a, deep: 0x7a4a9c, shal: 0xff9d84, sun: 0xffd3a0, sunI: 3.2, hemi: [0xffd6cc, 0xc9785a, 1.5], sp: [-.6, .2], land: ['#b0603f', '#87432c'], leg: 0x7a3f5a, band: 0xffb52e, trim: 0xe8442e },
  { name: 'Moonlit Harbour', top: 0x10246a, mid: 0x2a5fb0, low: 0x7fc4e0, deep: 0x123a78, shal: 0x4aa0cc, sun: 0xdbe8ff, sunI: 2.7, hemi: [0xb4ccff, 0x7a78b8, 1.75], sp: [.27, .2], land: ['#3f8f68', '#2f7355'], leg: 0x9a5a34, band: 0xe2527a, trim: 0xffc23a, night: 1 },
];
const SEA = -3.3, LAND = -2.75;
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
    for (const [x, z, y, h] of [[-40, -56, 15, 7], [-49, -54, 16, 8], [-31, -76, 7, 7], [41, -54, 13, 7], [50, -54, 14, 8], [30, -82, 5, 6]]) { const p = put(palm(h), x, z, 1.2, y + 3.2); p.rotation.y = rnd() * 6; }
    put(ship(0xfff6e2), 14, -105, 1.7).rotation.y = .4;
  } else if (i === 1) {
    [[-44, -60, 17, 34, 12, 3], [-29, -76, 9, 18, 8, 8], [43, -62, 16, 30, 12, 5], [28, -88, 9, 15, 8, 6], [-90, -120, 34, 52, 20, 2], [88, -130, 38, 46, 20, 9], [-10, -140, 12, 13, 8, 12]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x86bfe8, 0xffffff, s, 1), x, z));
    sd = 4; for (let k = 0; k < 16; k++) { const f = new T.Mesh(new T.CylinderGeometry(1, 1.05, .5, 7), S({ color: 0xf2faff })); put(f, rr(-42, 42), rr(-70, -14), rr(1.2, 4)).scale.y = 1; f.rotation.y = rnd() * 6; }
    put(ship(0xcfe0f2), 12, -100, 1.6).rotation.y = -.5;
  } else if (i === 2) {
    const v = new T.Mesh(lathe([[52, 0], [38, 7], [25, 20], [15, 34], [10, 42], [7, 43], [5, 39], [0, 38]], 26), S({ color: 0x5b3e58, flatShading: true, roughness: 1 })); put(v, -12, -170);
    const hot = new T.MeshBasicMaterial({ color: 0xff8a2e }); const pool = new T.Mesh(new T.CircleGeometry(6.4, 20), hot); pool.rotation.x = -Math.PI / 2; put(pool, -12, -170, 1, 37.7);
    for (const [a, l] of [[.1, 1], [-.32, .6], [.5, .5]]) { const pts = [[8.5, 43], [10.6, 41.6], [15.5, 34], [25.5, 20.3], [38.5, 7.4]].slice(0, l > .8 ? 5 : l > .55 ? 4 : 3); const q = [], ix = []; pts.forEach(([r, y], k) => { for (const e of [-1, 1]) { const t = a + e * (.1 - k * .012) + Math.sin(k * 2) * .05; q.push(Math.sin(t) * (r + .7), y + .4, Math.cos(t) * (r + .7)); } if (k) { const n = k * 2; ix.push(n - 2, n, n - 1, n - 1, n, n + 1); } }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(q, 3)); b.setIndex(ix); const m = new T.Mesh(b, new T.MeshBasicMaterial({ color: 0xffa13a, side: T.DoubleSide })); put(m, -12, -170); }
    for (let k = 0; k < 4; k++) put(cloud(0xc87f92, 40 + k), -12 + k * 5, -172, .75 + k * .35, 44 + k * 9);
    [[-45, -60, 17, 25, 12, 4], [-30, -80, 10, 13, 8, 9], [44, -60, 16, 27, 12, 6], [31, -84, 9, 14, 8, 2], [92, -120, 34, 36, 20, 7]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x6b4c5e, 0x4d8a5a, s), x, z)); sd = 3;
    for (const [x, z, y, h] of [[-41, -53, 15, 7], [-50, -52, 15, 8], [40, -53, 16, 7], [49, -53, 17, 8]]) put(palm(h, 0x35745a), x, z, 1.2, y + 3.2).rotation.y = rnd() * 6;
  } else {
    [[-52, -78, 24, 24, 12, 4], [52, -80, 24, 28, 12, 6], [-95, -130, 34, 34, 20, 7], [96, -130, 34, 30, 20, 5]].forEach(([x, z, w, h, d, s]) => put(rock(w, h, d, 0x2f5278, 0x3c7a86, s), x, z));
    [[-20, -34, 1], [-28, -44, 2], [-37, -52, 3], [-23, -60, 4], [21, -35, 5], [30, -45, 6], [38, -54, 7], [25, -62, 8]].forEach(([x, z, s]) => { put(house(s * 31), x, z, 1.15).rotation.y = x < 0 ? .45 : -.45; });
    put(ship(0xb9cdea), 4, -115, 1.7).rotation.y = .3; g.fire = [];
  }
  props(g, i, W); return g;
}
function props(g, i, W) {
  const add = (m, x, y, z, s = 1, ry = 0) => { m.position.set(x, y, z); m.scale.multiplyScalar(s); m.rotation.y = ry; g.add(m); return m; };
  const shade = m => { m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return m; };
  sd = 17 + i;
  const lt = cv(512, 512, (c, w, h) => { c.fillStyle = W.land[0]; c.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { c.fillStyle = W.land[1]; c.globalAlpha = .3; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, rr(20, 90), rr(5, 16), 0, 0, 7); c.fill(); } c.globalAlpha = 1; if (i === 3) for (let k = 0; k < 900; k++) { c.strokeStyle = rnd() < .5 ? '#6cc08e' : '#2f7a5c'; c.lineWidth = 3; const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rr(-5, 5), y - rr(8, 18)); c.stroke(); } else speck(c, w, h, 700, i === 1 ? .1 : .05, 2.6); });
  lt.wrapS = lt.wrapT = T.RepeatWrapping; lt.repeat.set(9, 5);
  const lg = new T.PlaneGeometry(150, 62, 60, 20), lp = lg.attributes.position; for (let k = 0; k < lp.count; k++) { const x = lp.getX(k), y = lp.getY(k); if (y > 30.5) lp.setXYZ(k, x, y + Math.sin(x * .16) * 2.4 + Math.sin(x * .43) * .8, -1.2); } lg.computeVertexNormals();
  const land = new T.Mesh(lg, S({ map: lt, roughness: .95 })); land.rotation.x = -Math.PI / 2; land.position.set(0, LAND, 6); land.receiveShadow = true; g.add(land);
  const foam = new T.Mesh(new T.PlaneGeometry(150, 3, 60, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: W.night ? .35 : .75 })), fp = foam.geometry.attributes.position; for (let k = 0; k < fp.count; k++) { const x = fp.getX(k); fp.setY(k, fp.getY(k) * .5 + Math.sin(x * .16) * 2.4 + Math.sin(x * .43) * .8); } foam.rotation.x = -Math.PI / 2; foam.position.set(0, SEA + .06, -25.6); g.add(foam);
  const bush = (col, n = 5) => { const b = new T.Group(), m = S({ color: col, roughness: .8 }); for (let k = 0; k < n; k++) { const o = new T.Mesh(sphere, m); const r = rr(.55, 1); o.scale.set(r * 1.15, r * .9, r); o.position.set(rr(-1.3, 1.3), r * .55, rr(-.6, .6)); b.add(o); } return shade(b); };
  const stoneP = (s, col) => { const m = rock(1, .8, 1, col, col, Math.floor(rnd() * 90) + 1); m.scale.setScalar(s); return shade(m); };
  const flagT = [0xf0563a, 0xffc931, 0x1fb7ad, 0xffffff, 0x7c5ad6];
  const pennant = (h, c) => { const o = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(.09, .12, h, 10), S({ color: 0xfff3d6 })); p.position.y = h / 2; o.add(p); const k = new T.Mesh(sphere, S({ color: 0xffc23a, metalness: .5, roughness: .3 })); k.scale.setScalar(.2); k.position.y = h; o.add(k); const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.9, -.55); sh.lineTo(0, -1.1); const f = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false }), S({ color: c, side: T.DoubleSide, roughness: .6 })); f.position.set(.08, h - .25, 0); f.rotation.y = -.25; o.add(f); return shade(o); };
  [[-7.4, -7], [7.4, -7], [-13.5, -14], [13.5, -14]].forEach(([x, z], k) => add(pennant(5.2, flagT[k]), x, LAND, z));
  const string = (x1, y1, z1, x2, y2, z2, n, f) => { for (let k = 0; k <= n; k++) { const t = k / n; f(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 1.1, z1 + (z2 - z1) * t, k); } };
  if (W.night) { const lm = [0xffd98a, 0xff9f7a, 0x9ff0e0].map(c => new T.MeshBasicMaterial({ color: c })); string(-13.5, 2.4, -14, 13.5, 2.4, -14, 17, (x, y, z, k) => { const o = new T.Mesh(sphere, lm[k % 3]); add(o, x, y, z, .3); }); }
  if (i === 0) {
    const G = 0x3fb04a; for (const [x, z, h] of [[-12, -12, 6.5], [-16, -15, 8], [13, -13, 7.5], [17.5, -11, 6.5], [-21, -10, 7], [23, -16, 8]]) add(shade(palm(h, G)), x, LAND, z, 1.1, rnd() * 6);
    for (const [x, z] of [[-13.5, -10.5], [-17, -13], [14.5, -11.5], [18, -9.5], [-22, -8]]) add(bush(0x46b551), x, LAND, z);
    const lh = new T.Group(); for (let k = 0; k < 5; k++) { const r = 1.75 - k * .2, c = new T.Mesh(new T.CylinderGeometry(r - .2, r, 1.7, 24), S({ color: k % 2 ? 0xffffff : 0xf0563a, roughness: .4 })); c.position.y = .85 + k * 1.7; lh.add(c); } const gal = new T.Mesh(new T.CylinderGeometry(1.25, 1.1, .3, 24), S({ color: 0x2f5a78 })); gal.position.y = 8.6; const lamp = new T.Mesh(new T.CylinderGeometry(.62, .62, 1.1, 16), new T.MeshBasicMaterial({ color: 0xffe98a })); lamp.position.y = 9.3; const cap = new T.Mesh(new T.ConeGeometry(1.05, 1.1, 24), S({ color: 0xf0563a, roughness: .4 })); cap.position.y = 10.4; lh.add(gal, lamp, cap); add(shade(lh), 10.8, LAND, -19, 1);
  } else if (i === 1) {
    const pine = h => { const o = new T.Group(), m = S({ color: 0x2f9a86 }), w = S({ color: 0xffffff }); for (let k = 0; k < 3; k++) { const a = new T.Mesh(new T.ConeGeometry(1.7 - k * .4, 2.2, 14), m); a.position.y = 1.7 + k * 1.3; const b = new T.Mesh(new T.ConeGeometry(1.15 - k * .3, 1.35, 14), w); b.position.y = 2.2 + k * 1.3; o.add(a, b); } const t = new T.Mesh(new T.CylinderGeometry(.25, .3, 1, 8), S({ color: 0x8a5a3c })); t.position.y = .4; o.add(t); o.scale.setScalar(h); return shade(o); };
    for (const [x, z, h] of [[-12, -12, 1.2], [-15.5, -15, 1.6], [-19, -11, 1.1], [17, -15, 1.6], [20.5, -11, 1.2], [23, -17, 1.7]]) add(pine(h), x, LAND, z);
    const ig = new T.Group(), dome = new T.Mesh(new T.SphereGeometry(2.6, 24, 12, 0, 7, 0, Math.PI / 2), S({ map: stone, color: 0xdff3ff, roughness: .5 })), tn = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 1.6, 20, 1, false, 0, Math.PI * 2), S({ color: 0xeaf8ff })), hole = new T.Mesh(new T.CircleGeometry(.8, 20), S({ color: 0x2f5a86 })); tn.rotation.x = Math.PI / 2; tn.position.set(0, .35, 2.4); hole.position.set(0, .35, 3.22); ig.add(dome, tn, hole); add(shade(ig), 10.6, LAND, -10.5, 1.15, -.45);
    const sn = new T.Group(), wt = S({ color: 0xffffff }), bl = S({ color: 0x26323e }); for (const [y, r] of [[.75, .95], [2, .7], [3, .5]]) { const o = new T.Mesh(sphere, wt); o.position.y = y; o.scale.setScalar(r); sn.add(o); } for (const x of [-.17, .17]) { const o = new T.Mesh(sphere, bl); o.position.set(x, 3.1, .45); o.scale.setScalar(.07); sn.add(o); } const no = new T.Mesh(new T.ConeGeometry(.1, .55, 10), S({ color: 0xff8a2e })); no.rotation.x = Math.PI / 2; no.position.set(0, 2.97, .7); const hat = new T.Mesh(new T.ConeGeometry(.5, .8, 18), S({ color: 0xf0563a })); hat.position.y = 3.75; const sc = new T.Mesh(new T.TorusGeometry(.5, .13, 8, 24), S({ color: 0x1fb7ad })); sc.rotation.x = Math.PI / 2; sc.position.y = 2.6; sn.add(no, hat, sc); add(shade(sn), -9.6, LAND, -9.5, .95, .35);
  } else if (i === 2) {
    for (const [x, z, h] of [[-13, -13, 7], [-17.5, -11, 6.5], [15, -13, 7.5], [20, -12, 6.5]]) add(shade(palm(h, 0x3a9a5c)), x, LAND, z, 1.1, rnd() * 6);
    for (const [x, z] of [[-14, -10], [-19, -9.5], [16, -10.5], [21, -9.5], [12.6, -14]]) add(bush(0x3f9f5e), x, LAND, z);
    for (const x of [-10.6, 10.6]) { const o = new T.Group(), p = new T.Mesh(lathe([[.16, 0], [.2, 2.4], [.42, 3], [.46, 3.3], [.2, 3.3]], 12), S({ color: 0x8a4a2c })), f = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: 0xffa52e })), f2 = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: 0xffe98a })); f.scale.set(.42, .75, .42); f.position.y = 3.8; f2.scale.set(.24, .45, .24); f2.position.set(0, 3.65, .3); o.add(p, f, f2); add(o, x, LAND, -8.5); }
  } else for (const [x, z] of [[-13, -11], [-17, -13], [13, -11], [18, -13], [22, -9]]) add(bush(0x3d8f74), x, LAND, z);
  // a small rowing boat, an anchor and stones near the front
  const bt = new T.Group(), sh = new T.Shape(); sh.moveTo(-2.1, .9); sh.quadraticCurveTo(-1.7, 0, -1.1, 0); sh.lineTo(1.1, 0); sh.quadraticCurveTo(1.8, 0, 2.2, 1); const hull = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1.1, bevelSize: .16, bevelThickness: .2, bevelSegments: 2 }), S({ color: 0x1fa9d8, roughness: .4 })); hull.position.z = -.55; const rim = new T.Mesh(RB(4.1, .14, 1.6, .05), S({ color: 0xffe7ae })); rim.position.y = .98; bt.add(hull, rim); if (i !== 1) add(shade(bt), -9, LAND - .1, -5.6, 1.05, .55).rotation.z = .1;
  const an = new T.Group(), am = S({ color: 0x4a5a70, metalness: .5, roughness: .35 }), arc = new T.Mesh(new T.TorusGeometry(.8, .13, 10, 24, Math.PI), am), st = new T.Mesh(new T.CylinderGeometry(.11, .11, 2, 10), am), cr = new T.Mesh(new T.CylinderGeometry(.09, .09, 1.1, 10), am), ri = new T.Mesh(new T.TorusGeometry(.24, .08, 8, 18), am); arc.rotation.z = Math.PI; arc.position.y = .7; st.position.y = .95; cr.rotation.z = Math.PI / 2; cr.position.y = 1.6; ri.position.y = 2.15; an.add(arc, st, cr, ri); add(shade(an), 6.7, LAND - .1, -1.5, .9, -.5).rotation.z = -.35;
  for (const [x, z, s] of [[-5.6, 2.4, .32], [-6.1, 2, .2], [5.7, 4, .28], [7.6, .6, .4], [-8.4, -1.2, .45], [4.6, 6.6, .2], [-4.4, 6.1, .24]]) add(stoneP(s, [0xf0b274, 0xbfe0f4, 0x8f5560, 0x7f9fb8][i]), x, LAND, z);
}
export function standMesh(s, wi) { // a fairground table on a short turned leg
  const W = WORLDS[wi], g = new T.Group(), h = s.y - .25 - LAND, r = Math.min(s.round ? s.r : s.w / 2, 1.5) * .62, M2 = (c, o) => P({ color: c, roughness: .1, ...o }), add = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(s.round ? new T.CylinderGeometry(s.r, s.r, .3, 48) : RB(s.w, .3, s.d, .1), S({ map: wood, color: 0xffcf8c, roughness: .16 }), .1);
  add(s.round ? new T.CylinderGeometry(s.r * 1.03, s.r * .96, .22, 48) : RB(s.w * .97, .22, s.d * .95, .08), M2(W.trim), -.14);
  add(lathe([[r * 1.25, -h], [r * 1.3, -h + .16], [r * .95, -h + .3], [r * .62, -h + .55], [r * .5, -h * .5], [r * .62, -.6], [r * 1.05, -.24]], 24), M2(W.leg), 0);
  const b = add(new T.CylinderGeometry(r * .66, r * .72, .34, 24), M2(W.band), -h + .72); for (let i = 0; i < 8; i++) { const d = new T.Mesh(sphere, M2(0xfff3d6)); d.scale.setScalar(r * .1); d.position.set(Math.cos(i * .785) * r * .69, 0, Math.sin(i * .785) * r * .69); b.add(d); }
  if (s.round) for (let i = 0; i < 10; i++) { const d = new T.Mesh(sphere, M2(0xffc931, { metalness: .4 })); d.scale.setScalar(.1); d.position.set(Math.cos(i * .628) * s.r, -.14, Math.sin(i * .628) * s.r); g.add(d); }
  return g;
}
export function shieldMesh(h) { const g = new T.Group(), m = new T.Mesh(RB(h.w, h.hh, .24, .08), S({ map: iron, metalness: .5, roughness: .4, color: 0xffd9a0 })); m.castShadow = true; g.add(m); const e = new T.Mesh(new T.TorusGeometry(Math.min(h.w, h.hh) * .27, .07, 8, 24), S({ color: 0xe8442e, roughness: .4 })); e.position.z = .14; g.add(e); const b = e.clone(); b.scale.setScalar(.42); g.add(b); return g; }
export function envScene(i) { const W = WORLDS[i], s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(50, 16, 12), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(W.mid) }, b: { value: new T.Color(W.deep) } }, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform vec3 a,b;void main(){gl_FragColor=vec4(y>0.?mix(vec3(1.),a,smoothstep(0.,.45,y))*.62:b*.3,1.);}' }))); const l = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: new T.Color(9, 8.5, 7.5) })); l.position.set(-20, 26, 20); l.scale.setScalar(1.6); s.add(l);
  const soft = (x, y, z, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(p, p, p), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) soft(-26 + i * 5.4, 17 + j * 4.6, 24, 4.6, 3.8, 34);
  soft(29, 9, 18, 1.5, 20, 34); soft(-33, 3, 4, 1.3, 20, 22); soft(0, 36, 5, 22, 2.4, 18); soft(-7, 26, -20, 15, 4, 30); soft(15, 22, -26, 6, 3, 24); return s; }

/* cracks painted over a stone that has been hit once */
const crackT = cv(256, 256, g => { g.strokeStyle = '#2b3148'; g.lineCap = 'round'; sd = 21; for (let i = 0; i < 7; i++) { let x = 128, y = 128, a = i * .9 + rnd(); g.lineWidth = 11; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += rr(-.6, .6); g.lineTo(x += Math.cos(a) * 32, y += Math.sin(a) * 32); } g.stroke(); } });
const crackM = new T.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false });
export function crackMesh(m) { const c = new T.Mesh(m.geometry, crackM); c.scale.setScalar(1.012); m.add(c); }
/* light trail and hit flash */
const beamG = new T.CylinderGeometry(1, .55, 1, 16, 1, true); beamG.translate(0, .5, 0); beamG.rotateX(Math.PI / 2);
export const beam = () => new T.Mesh(beamG, new T.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide }));
const flashT = cv(256, 256, g => { g.translate(128, 128); const q = g.createRadialGradient(0, 0, 0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,240,150,.9)'); q.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = q; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, i % 2 ? -124 : -84); g.lineTo(9, 0); g.fill(); } g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); });
export const flash = () => new T.Sprite(new T.SpriteMaterial({ map: flashT, transparent: true, blending: T.AdditiveBlending, depthTest: false }));
