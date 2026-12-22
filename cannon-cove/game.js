/* Cannon Cove: aiming, screens, power-ups, saving and sound. Rules live in sim.js, looks in art.js, levels in levels.js. */
import * as T from './three.js';
import R from './rapier.js';
import { Sim, dims, MUZZLE, aim, G, SPEED, STEP, GROUND } from './sim.js?v=2';
import { LEVELS } from './levels.js?v=2';
import * as A from './art.js?v=2';
const $ = q => document.querySelector(q), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- saving ---------- */
const KEY = 'cannon-cove', save = Object.assign({ top: 0, st: [], coins: 0, ps: { giant: 0, rocket: 0, bomb: 0, endless: 0 }, gift: {}, ball: 0, gun: 0, own: ['b0', 'g0'], mute: false, seen: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

const COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c08a00"/><circle cx="12" cy="11" r="10" fill="#ffc931"/><path d="M12 5l1.8 3.9 4.2.4-3.2 2.8 1 4.2L12 14l-3.8 2.3 1-4.2L6 9.300l4.200-.4z" fill="#fff3c2"/></svg>';
const STAR = y => `<svg viewBox="0 0 24 24"><path class="star ${y ? 'y' : ''}" d="M12 1.800l3 6.500 7.100.8-5.300 4.800 1.500 7L12 17.300l-6.300 3.600 1.500-7L1.900 9.100 9 8.300z"/></svg>`;
const PS = {
  giant: { n: 'Giant ball', lv: 3, c: 30, d: 'A huge ball that bowls stacks over.', i: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#333b47"/><circle cx="17" cy="16" r="7" fill="#7d8b9d"/></svg>' },
  rocket: { n: 'Rocket', lv: 6, c: 40, d: 'Flies straight and blows up when it hits.', i: '<svg viewBox="0 0 48 48"><path d="M24 2c9 7 11 17 9 29H15C13 19 15 9 24 2z" fill="#dfe8ec"/><path d="M24 2c5 4 7.500 8 8.700 13H15.300C16.500 10 19 6 24 2z" fill="#e8442e"/><circle cx="24" cy="21" r="4.500" fill="#0d8fa6"/><path d="M15 24l-8 11 9-3zM33 24l8 11-9-3z" fill="#e8442e"/><path d="M18 33h12l-6 13z" fill="#ffc931"/></svg>' },
  bomb: { n: 'Sticky bomb', lv: 9, c: 40, d: 'Sticks to a block, then goes boom.', i: '<svg viewBox="0 0 48 48"><path d="M24 9V3" stroke="#0b3346" stroke-width="4"/><circle cx="24" cy="3.500" r="3.500" fill="#e8442e"/><circle cx="24" cy="27" r="17" fill="#57c443"/><g fill="#3d9c2f"><circle cx="8" cy="22" r="5"/><circle cx="40" cy="22" r="5"/><circle cx="13" cy="39" r="5"/><circle cx="35" cy="39" r="5"/></g><circle cx="18" cy="21" r="5" fill="#b6f0a4"/></svg>' },
  endless: { n: 'Endless balls', lv: 12, c: 60, d: 'Hold down and fire non-stop for 5 seconds.', i: '<svg viewBox="0 0 48 48"><path d="M24 24c-5-8-9-10-13-10a10 10 0 000 20c4 0 8-2 13-10s9-10 13-10a10 10 0 010 20c-4 0-8-2-13-10z" fill="none" stroke="#e8442e" stroke-width="7"/></svg>' },
};

/* ---------- sound (made from scratch, no files) ---------- */
let ac, out, noise, lastK = 0;
function wake() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } out = ac.createGain(); out.gain.value = save.mute ? 0 : .55; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state !== 'running') ac.resume(); }
const tone = (f, f2, d, v, type = 'sine', at = 0) => { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d); };
const hiss = (f, d, v, type = 'lowpass', f2 = f, q = .8) => { if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d); };
const snd = {
  fire: () => { tone(150, 42, .32, .9); hiss(1800, .28, .7, 'lowpass', 200); }, boom: () => { tone(95, 28, .75, 1); hiss(1400, .8, 1, 'lowpass', 80); },
  jar: () => { hiss(3200, .16, .4, 'highpass'); [2100, 2900, 3600].forEach((f, i) => tone(f * (1 + Math.random() * .2), f * .9, .13, .1, 'triangle', i * .025)); }, ice: () => { hiss(5200, .2, .3, 'highpass'); [3100, 4200, 5200].forEach((f, i) => tone(f, f * 1.05, .22, .09, 'sine', i * .03)); },
  knock: (k, v) => { const n = performance.now(); if (n - lastK < 45) return; lastK = n; const a = Math.min(.5, v / 22); 'sH#'.includes(k) ? (tone(120, 70, .12, a), hiss(700, .08, a)) : k === 'm' ? (tone(620, 600, .3, a * .4, 'triangle'), tone(1470, 1440, .22, a * .25)) : (tone(260 + Math.random() * 90, 130, .09, a, 'triangle'), hiss(1500, .05, a * .6)); },
  splash: () => hiss(900, .4, .28, 'bandpass', 2200), coin: (i = 0) => { tone(988, 988, .08, .18, 'square', i); tone(1319, 1319, .25, .18, 'square', i + .07); }, tick: () => tone(520, 700, .07, .2, 'triangle'),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .35, .28, 'triangle', i * .11)), lose: () => [392, 349, 294].forEach((f, i) => tone(f, f * .98, .4, .25, 'triangle', i * .19)), stick: () => { tone(300, 760, .12, .4); tone(1400, 1400, .06, .2, 'square', .3); tone(1400, 1400, .06, .2, 'square', .55); tone(1800, 1800, .1, .25, 'square', .75); },
};
function paintSound() { const s = `<svg width="26" height="24" viewBox="0 0 26 24"><path fill="#fff" d="M2 8h5l7-6v20l-7-6H2z"/>${save.mute ? '<path stroke="#fff" stroke-width="3" d="M17 8l7 8M24 8l-7 8"/>' : '<path fill="none" stroke="#fff" stroke-width="3" d="M18 7q4 5 0 10M21.500 4q6 8 0 16"/>'}</svg>`; $('#snd').innerHTML = s; $('#snd2').textContent = save.mute ? 'Sound: off' : 'Sound: on'; }
const flip = () => { save.mute = !save.mute; wake(); if (out) out.gain.value = save.mute ? 0 : .55; keep(); paintSound(); snd.tick(); };

/* ---------- 3D stage ---------- */
const gl = new T.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(dpr); gl.shadowMap.enabled = true; gl.toneMapping = 7; gl.toneMappingExposure = 1; gl.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 700), hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(0xffffff, 3);
sun.position.set(-7, 14, 12); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -11, near: 2, far: 44 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(hemi, sun, sun.target);
const gun = A.cannon(); gun.position.set(0, -1.4, 9.2); gun.paint(save.gun); scene.add(gun, A.deck());
const pm = new T.PMREMGenerator(gl), worlds = [], envs = []; let world = -1;
function setWorld(i) { if (i === world) return; if (world >= 0) scene.remove(worlds[world]); world = i; A.setTone(i); const W = A.WORLDS[i]; worlds[i] ||= A.buildWorld(i); envs[i] ||= pm.fromScene(A.envScene(i), .03).texture; scene.add(worlds[i]); scene.environment = envs[i]; scene.environmentIntensity = .85; sun.color.set(W.sun); sun.intensity = W.sunI * .92; hemi.color.set(W.hemi[0]); hemi.groundColor.set(W.hemi[1]); hemi.intensity = W.hemi[2] * .62; }

/* flying bits: shards, smoke, drops and confetti all share one fast pool */
const NB = 420, bits = Array.from({ length: NB }, () => ({ life: 0 })), box = new T.BoxGeometry(1, 1, 1), puffG = new T.IcosahedronGeometry(1, 3);
const mk = (g, m) => { const o = new T.InstancedMesh(g, m, NB); o.frustumCulled = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < NB; i++) o.setColorAt(i, new T.Color(1, 1, 1)); scene.add(o); return o; };
const shardM = mk(box, new T.MeshStandardMaterial({ roughness: .6 })), puffM = mk(puffG, new T.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false })), m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3(), col = new T.Color(); let bi = 0;
const zero = new T.Matrix4().makeScale(0, 0, 0);
function bit(o) { const b = bits[bi = (bi + 1) % NB]; Object.assign(b, { puff: false, g: 14, grow: 0, sx: 1, sy: 1, sz: 1, sp: 6, drag: 0 }, o); b.max = b.life; b.a = Math.random() * 6; const i = bi; col.set(o.c); (b.puff ? puffM : shardM).setColorAt(i, col); (b.puff ? puffM : shardM).instanceColor.needsUpdate = true; (b.puff ? shardM : puffM).setMatrixAt(i, zero); }
const J = a => (Math.random() - .5) * 2 * a, any = a => a[Math.floor(Math.random() * a.length)];
const shards = (at, cs, n, v = { x: 0, y: 0, z: 0 }, f = 4) => { for (let i = 0; i < n; i++) bit({ x: at.x + J(.3), y: at.y + J(.35), z: at.z + J(.3), vx: v.x * .35 + J(f), vy: v.y * .3 + Math.random() * f + 1, vz: v.z * .3 + J(f), s: .1 + Math.random() * .2, sx: 1.4, sy: .35, sz: 1, life: 1.3, c: any(cs) }); };
const puffs = (at, cs, n, f = 2, s = .4, l = .6) => { for (let i = 0; i < n; i++) bit({ puff: true, x: at.x + J(.2), y: at.y + J(.2), z: at.z + J(.2), vx: J(f), vy: J(f) + .8, vz: J(f), g: -1, drag: 3, s: s * (.6 + Math.random() * .7), grow: 1, life: l * (.7 + Math.random() * .6), c: any(cs) }); };
function drawBits(dt) { for (let i = 0; i < NB; i++) { const b = bits[i]; if (b.life <= 0) continue; b.life -= dt; const M = b.puff ? puffM : shardM; if (b.life <= 0) { M.setMatrixAt(i, zero); continue; } b.vy -= b.g * dt; const d = Math.exp(-b.drag * dt); b.vx *= d; b.vy *= d; b.vz *= d; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += b.sp * dt; const k = b.life / b.max, s = b.s * (b.puff ? (1.6 - k) * Math.min(1, k * 2.5) : Math.min(1, k * 3)); m4.compose(v3.set(b.x, b.y, b.z), qt.setFromEuler(eu.set(b.a, b.a * .7, b.a * .4)), s3.set(s * b.sx, s * b.sy, s * b.sz)); M.setMatrixAt(i, m4); } shardM.instanceMatrix.needsUpdate = puffM.instanceMatrix.needsUpdate = true; }
for (let i = 0; i < NB; i++) { shardM.setMatrixAt(i, zero); puffM.setMatrixAt(i, zero); }

/* aim dots and ring */
const dots = Array.from({ length: 22 }, () => { const d = new T.Mesh(A.sphere, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthTest: false })); d.renderOrder = 5; d.visible = false; scene.add(d); return d; });
const ring = new T.Group(); for (const [a, b, c] of [[.3, .4, 0xffffff], [.4, .47, 0x0b3346], [.0, .09, 0xe8442e]]) { const r = new T.Mesh(new T.RingGeometry(a, b, 32), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); r.renderOrder = 6; ring.add(r); } ring.visible = false; scene.add(ring);

/* ---------- one level ---------- */
let sim, holder = new T.Group(), n = 0, ammo = 0, mode = 'title', tries = 0, pow = null, endless = 0, cool = 0, aiming = false, target = null, shotClear = 0, slow = 0, wait = 0, shake = 0, kick = 0, meshes = new Map(), idle = 0, over = 0, dist = 16, prevLeft = 0;
scene.add(holder);
function load(i) {
  if (sim) { for (const s of [...sim.stands, ...sim.shields]) s.mesh.traverse(m => m.geometry?.dispose()); sim.free(); } holder.clear(); meshes.clear();
  n = i; setWorld(Math.floor(i / 20) % 4); const L = LEVELS[i]; sim = new Sim(R, L);
  for (const s of sim.stands) { s.mesh = A.standMesh(s, world); holder.add(s.mesh); }
  for (const s of sim.shields) { s.mesh = A.shieldMesh(s); holder.add(s.mesh); }
  for (const p of sim.pieces) { p.y0 = p.body.translation().y - (sim.level.t[0].y || 0); p.mesh = A.pieceMesh(p); p.mesh.userData.p = p; holder.add(p.mesh); meshes.set(p, p.mesh); }
  ammo = L.b + (tries >= 2 ? 2 : 0); pow = null; endless = 0; cool = .2; slow = 0; over = 0; wait = 0; shotClear = 0; idle = 0; target = null; aiming = false; hideAim(); sync(); fit(); hud();
}
function sync() {
  for (const s of sim.stands) { const q = s.body.translation(); s.mesh.position.set(q.x, q.y, q.z); s.mesh.quaternion.copy(s.body.rotation()); }
  for (const s of sim.shields) s.mesh.position.copy(s.body.translation());
  for (const p of sim.pieces) if (p.alive) { p.mesh.position.copy(p.body.translation()); p.mesh.quaternion.copy(p.body.rotation()); } else if (p.mesh.parent) p.mesh.removeFromParent();
  for (const b of sim.balls) if (b.mesh) { const q = b.stuck ? b.at : b.body.translation(); b.mesh.position.set(q.x, q.y, q.z); if (b.type === 'rocket') { v3.set(b.v.x, b.v.y, b.v.z).add(b.mesh.position); b.mesh.lookAt(v3); puffs(q, [0xffffff, 0xffc931, 0xff8a2e], 1, .4, .22, .4); } else if (!b.stuck) b.mesh.quaternion.copy(b.body.rotation()); if (b.stuck) { const e = b.mesh.lamp; e.visible = Math.sin(sim.time * 34) > 0; b.mesh.scale.setScalar(1 + .12 * Math.abs(Math.sin(sim.time * 17))); } }
}
function fit() {
  const w = innerWidth, h = innerHeight, asp = w / h; gl.setSize(w, h, false); cam.aspect = asp; cam.fov = asp < .8 ? 52 : 46;
  let hw = 3, top = 3.5; if (sim) for (const s of sim.level.t) { const d = dims(s), wide = s.r ? (d.hw + d.hd) * .72 : s.s ? Math.hypot(d.hw, d.hd) : d.hw; hw = Math.max(hw, Math.abs(s.x || 0) + wide + .55 + (s.m ? Math.abs(s.m[0]) : 0)); top = Math.max(top, (s.y || 0) + d.top); }
  const t = Math.tan(cam.fov * Math.PI / 360); dist = Math.max(16.8, hw / (t * asp), (top + 2) / t / 1.15); cam.baseY = asp < .8 ? 3.6 : 3; cam.lookY = asp < .8 ? .1 : .75 + Math.max(0, top - 5) * .25; cam.updateProjectionMatrix();
}
addEventListener('resize', fit);

/* ---------- aiming ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2(), wall = new T.Plane(new T.Vector3(0, 0, 1), 0), at = new T.Vector3();
function look(e) {
  ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ptr, cam);
  const hit = ray.intersectObjects([...meshes.values()].filter(m => m.parent && m.userData.p.inPlay), false)[0];
  if (hit) at.copy(hit.point); else if (!ray.ray.intersectPlane(wall, at)) at.set(ray.ray.direction.x * 40, 12, 0);
  at.x = T.MathUtils.clamp(at.x, -12, 12); at.y = T.MathUtils.clamp(at.y, -5, 13); target = { x: at.x, y: at.y, z: at.z };
  if (mode === 'play') { point(); }
}
function point() {
  const rk = pow === 'rocket', v = aim(target, rk ? 34 : SPEED, rk ? 0 : G); gun.want = [Math.atan2(-v.x, -v.z), Math.atan2(v.y, Math.hypot(v.x, v.z))];
  const tEnd = (target.z - MUZZLE.z) / v.z; dots.forEach((d, i) => { const t = tEnd * (i + 2.5) / (dots.length + 2.5); d.visible = aiming; d.position.set(MUZZLE.x + v.x * t, MUZZLE.y + v.y * t - (rk ? 0 : G * t * t / 2), MUZZLE.z + v.z * t); d.scale.setScalar(.05 + .035 * d.position.distanceTo(cam.position) / 16); });
  ring.visible = aiming; ring.position.set(target.x, target.y, target.z + .05); ring.scale.setScalar(dist / 16);
}
const hideAim = () => { dots.forEach(d => d.visible = false); ring.visible = false; };
const cv = $('#view'); let pid = null;
cv.addEventListener('pointerdown', e => { wake(); if (mode !== 'play' || over || pid !== null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { } aiming = true; look(e); });
cv.addEventListener('pointermove', e => { if (aiming && e.pointerId === pid) look(e); });
const lift = e => { if (e.pointerId !== pid) return; pid = null; if (!aiming) return; aiming = false; hideAim(); if (e.type === 'pointerup' && mode === 'play' && endless <= 0) shoot(); };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
function shoot() {
  if (cool > 0 || over || !target || (ammo <= 0 && endless <= 0 && !pow)) return;
  let type = 'ball';
  if (endless > 0) cool = .13; else { cool = .32; if (pow) { type = pow; save.ps[pow]--; pow = null; keep(); } else ammo--; }
  const b = sim.fire(type, target);
  b.mesh = type === 'rocket' ? A.rocketMesh() : type === 'bomb' ? A.bombMesh() : new T.Mesh(A.sphere, A.ballMat(save.ball)); if (type === 'ball' || type === 'giant') { b.mesh.scale.setScalar(b.r); b.mesh.castShadow = true; } holder.add(b.mesh);
  gun.want = [Math.atan2(-b.v.x, -b.v.z), Math.atan2(b.v.y, Math.hypot(b.v.x, b.v.z))]; gun.rotation.y = gun.want[0]; gun.tilt.rotation.x = gun.want[1];
  const tip0 = { ...MUZZLE }; fx(A.beam(), MUZZLE, .5, (m, k) => { const q = b.alive && !b.stuck && !b.hit ? b.body.translation() : m.end || tip0; m.end = { x: q.x, y: q.y, z: q.z }; v3.set(q.x, q.y, q.z); m.lookAt(v3); const w = .3 * k * (type === 'giant' ? 2.4 : 1); m.scale.set(w, w, Math.max(.01, m.position.distanceTo(v3))); m.material.opacity = .85 * k; });
  kick = 1; shake = Math.max(shake, .25); shotClear = 0; idle = 0; snd.fire(); puffs(MUZZLE, [0xffffff, 0xe9eef0, 0xffe9b0], 9, 2.2, .34, .5); tip(''); hud();
}

/* short light effects */
const fxs = []; function fx(m, at, life, f) { m.position.set(at.x, at.y, at.z); m.renderOrder = 4; scene.add(m); fxs.push({ m, life, max: life, f }); f(m, 1); return m; }
function drawFx(dt) { for (let i = fxs.length; i--;) { const e = fxs[i]; e.life -= dt; if (e.life <= 0) { e.m.removeFromParent(); e.m.material.dispose(); fxs.splice(i, 1); } else e.f(e.m, e.life / e.max); } }
/* ---------- what happened this step ---------- */
function react(e) {
  if (e.t === 'break') { const p = e.p; if (p.k === 'p') { shards(e.at, [A.SHARD.p[p.tint], A.SHARD.p[p.tint], 0xfbe3b9], 13, e.v); snd.jar(); } else if (p.k === 'i') { shards(e.at, A.SHARD.i, 15, e.v); snd.ice(); } else if (p.k === 'k') shards(e.at, A.SHARD.k, 14, e.v, 8); else { shards(e.at, A.SHARD.s, 14, e.v, 5); snd.knock('s', 22); snd.jar(); } if (p.inPlay) cleared(p, e.at); }
  else if (e.t === 'clear') cleared(e.p, e.at);
  else if (e.t === 'boom') { snd.boom(); shake = 1; puffs(e.at, [0xffe27a, 0xffb02e, 0xff7a2e], 16, 7, e.R * .2, .5); puffs(e.at, [0x5a5560, 0x86808a, 0xffffff], 9, 4, e.R * .19, .95); shards(e.at, [0xffc931, 0xff7a2e], 12, undefined, 10); }
  else if (e.t === 'knock') snd.knock(e.k, e.dv);
  else if (e.t === 'gone') puffs(e.at, [0xffffff, 0xfff3d6], 5, 1.2, .3, .4);
  else if (e.t === 'crack') { snd.ice(); snd.knock('s', 20); A.crackMesh(e.p.mesh); shards(e.at, A.SHARD.s, 7, undefined, 4); }
  else if (e.t === 'poof') puffs(e.at, [0xffffff], 5, 1, .25, .4);
  else if (e.t === 'stick') snd.stick(); else if (e.t === 'hit') { fx(A.flash(), e.at, .28, (m, k) => { m.scale.setScalar(2.6 + (1 - k) * 2.6); m.material.opacity = k; }); shards(e.at, [...A.SHARD.c[world], 0xffc931], 12, undefined, 8); for (let i = 0; i < 12; i++) bit({ x: e.at.x, y: e.at.y, z: e.at.z, vx: J(9), vy: J(8) + 2, vz: J(6) + 3, g: 9, s: .09, sx: 1, sy: 1, sz: 1, life: .6, c: any([0xfff3a0, 0xffc931, 0xffffff]) }); shake = Math.max(shake, .45); }
}
function cleared(p, at) { shotClear++; if (p.k === 't') { save.coins += 15; keep(); snd.coin(); say('+15 coins'); shards(at, [0xffc931, 0xffe27a], 16, undefined, 7); } }
function say(t) { const s = $('#say'); s.textContent = t; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); }
function tip(t) { $('#tip').hidden = !t; $('#tip').textContent = t; }
function cheer() { if (shotClear >= 14) say('Kaboom!'); else if (shotClear >= 9) say('Super smash!'); else if (shotClear >= 6) say('Nice shot!'); }

/* ---------- screens ---------- */
const kidsOf = i => LEVELS[i].t.map(t => t.q ? t.q.map(p => p[0]).join('') : t.g.join('')).join('');
function hud() {
  $('#lvl').textContent = 'Level ' + (n + 1); prevLeft = sim.left; $('#left').textContent = prevLeft + ' left';
  const B = $('#balls'); B.lastElementChild.textContent = endless > 0 ? '∞' : ammo; B.classList.toggle('low', ammo <= 1 && endless <= 0);
  const bt = k => { const P = PS[k], lock = save.top + 1 < P.lv; return `<button data-p="${k}" class="${lock ? 'lock' : ''} ${pow === k || (k === 'endless' && endless > 0) ? 'on' : ''}" aria-label="${P.n}">${P.i}<b>${lock ? 'Lv ' + P.lv : save.ps[k] || '+'}</b></button>`; };
  $('#bl').innerHTML = bt('giant') + bt('rocket'); $('#br').innerHTML = bt('bomb') + bt('endless');
}
function show(m) { mode = m; for (const s of ['title', 'map', 'shop', 'end', 'halt']) $('#' + s).hidden = s !== m; $('#hud').hidden = !['play', 'end', 'halt'].includes(m); if (m !== 'play') { aiming = false; pid = null; hideAim(); } }
function begin(i, again) {
  tries = again ? tries : 0; load(i); show('play');
  let gift = ''; for (const k in PS) if (!save.gift[k] && i + 1 >= PS[k].lv) { save.gift[k] = 1; save.ps[k] += 2; gift = `New power-up: ${PS[k].n}! ${PS[k].d} You get 2.`; } keep(); hud();
  const g = kidsOf(i), first = (k, t) => { if (save.seen[k]) return ''; save.seen[k] = 1; keep(); return t; };
  tip(gift || (i === 0 && 'Drag to aim. Let go to fire. Jars break when you touch them!') || (tries >= 2 && 'Here are 2 extra balls. You can do it!') || (g.includes('k') && first('k', 'Hit the red powder keg to blow it up!')) || (g.includes('t') && first('t', 'Knock off the treasure chest to win 15 coins.')) || (g.includes('i') && first('i', 'Ice is slippery, and it breaks when you hit it.')) || (LEVELS[i].h && first('h', 'Watch the moving shield. Fire when it is out of the way.')) || (g.includes('m') && first('m', 'Iron never breaks and is very heavy. Knock out what is under it.')) || (/[sH#]/.test(g) && first('s2', 'Stone cracks on the first hard hit and breaks on the second. A fall breaks it too.')) || (g.includes('n') && first('n', 'Tin cans never break. Knock them off the table.')) || (g.includes('o') && first('o', 'Bamboo is light and tall. Hit it low to tip the row.')) || (g.includes('c') && first('c', 'Wood never breaks. Hit what holds it up and push it off.')) || '');
}
function win() {
  const L = LEVELS[n], s = ammo >= L.s3 ? 3 : ammo >= 1 ? 2 : 1, old = save.st[n] || 0, c = 10 + ammo * 3 + (s > old ? (s - old) * 5 : 0); save.st[n] = Math.max(old, s); save.coins += c; save.top = Math.max(save.top, Math.min(LEVELS.length - 1, n + 1)); keep(); tries = 0;
  const last = n === LEVELS.length - 1, nw = !last && (n + 1) % 20 === 0;
  $('#eh').textContent = last ? 'You beat Cannon Cove!' : nw ? `Next stop: ${A.WORLDS[(n + 1) / 20].name}!` : 'All smashed!'; $('#es').hidden = false; $('#es').innerHTML = [1, 2, 3].map(i => STAR(s >= i)).join('');
  $('#ep').textContent = s === 3 ? 'Three stars! Great aim.' : `Have ${L.s3} balls left to get three stars.`; $('#ec').hidden = false; $('#ec').innerHTML = COIN + '+' + c;
  $('#eb').innerHTML = (last ? '<button data-a="map">Levels</button>' : '<button data-a="next">Next level</button>') + '<button class="alt" data-a="again">Play again</button>'; show('end'); snd.win(); snd.coin(.7);
  for (let i = 0; i < (still ? 0 : 90); i++) bit({ x: J(6), y: 5 + Math.random() * 4, z: 3 + J(2), vx: J(2), vy: J(2), vz: J(1), g: 3, s: .2, sx: 1, sy: .1, sz: .6, sp: 9, life: 3, c: any([0xe8442e, 0xffc931, 0x0d8fa6, 0xffffff, 0x57c443]) });
}
function lose() {
  tries++; const c = 25, can = save.coins >= c; $('#eh').textContent = 'So close!'; $('#es').hidden = true; $('#ec').hidden = false; $('#ec').innerHTML = COIN + save.coins; $('#ep').textContent = `${sim.left} still standing. ${tries >= 2 ? 'Next try you get 2 extra balls.' : 'Try to hit low or near a corner.'}`;
  $('#eb').innerHTML = '<button data-a="retry">Try again</button>' + (can ? `<button class="alt" data-a="more">3 more balls for ${c} coins</button>` : '') + '<button class="alt" data-a="map">Levels</button>'; show('end'); snd.lose();
}
function map() {
  $('#mstar').innerHTML = STAR(1) + save.st.reduce((a, b) => a + (b || 0), 0) + ' / ' + LEVELS.length * 3; const cs = ['#0d8fa6', '#4f7fc4', '#a8455a', '#1d3a72'];
  $('#isles').innerHTML = A.WORLDS.map((W, w) => `<section class="isle" style="background:${cs[w]}"><h3>${W.name}<span>${w * 20 + 1}–${w * 20 + 20}</span></h3><div class="grid">${Array.from({ length: 20 }, (_, i) => { const k = w * 20 + i, s = save.st[k] || 0; return `<button data-l="${k}" class="${k === save.top ? 'now' : ''}" ${k > save.top ? 'disabled' : ''} aria-label="Level ${k + 1}, ${s} stars">${k + 1}<small>${'★'.repeat(s)}</small></button>`; }).join('')}</div></section>`).join('');
  show('map'); $('.now')?.scrollIntoView({ block: 'center' });
}
let from = 'title';
function shop() {
  $('#mcoin').innerHTML = COIN + save.coins; const buy = (id, c) => `<button data-b="${id}" ${save.coins < c ? 'disabled' : ''}>${COIN}${c}</button>`, look = (id, c, on) => on ? '<button disabled>Using</button>' : save.own.includes(id) ? `<button class="alt" data-b="${id}">Use</button>` : buy(id, c);
  $('#sb').innerHTML = Object.entries(PS).map(([k, P]) => `<div class="item">${P.i}<strong>${P.n}</strong><p>${P.d}</p><p>You have ${save.ps[k]}</p>${save.top + 1 < P.lv ? `<button disabled>Opens at level ${P.lv}</button>` : buy('p' + k, P.c)}</div>`).join('');
  $('#sk').innerHTML = A.BALLS.map((b, i) => { A.ballMat(i); return `<div class="item"><i style="background-image:url(${A.ballCanvas[i].toDataURL()});background-size:200% 100%"></i><strong>${b.n}</strong>${look('b' + i, b.c, save.ball === i)}</div>`; }).join('');
  $('#sg').innerHTML = A.GUNS.map((g, i) => { const h = x => '#' + x.toString(16).padStart(6, '0'); return `<div class="item"><svg viewBox="0 0 64 64"><g transform="rotate(-28 30 36)"><rect x="10" y="22" width="44" height="20" rx="8" fill="${h(g.a)}"/><rect x="48" y="18" width="9" height="28" rx="4" fill="${h(g.a)}"/><rect x="14" y="25" width="34" height="5" rx="2" fill="#fff" opacity=".5"/><circle cx="8" cy="32" r="5" fill="${h(g.a)}"/></g><path d="M12 40h34l4 12H8z" fill="${h(g.b)}"/><circle cx="18" cy="53" r="8" fill="#9a6b3f"/><circle cx="42" cy="53" r="8" fill="#9a6b3f"/><circle cx="18" cy="53" r="3" fill="${h(g.a)}"/><circle cx="42" cy="53" r="3" fill="${h(g.a)}"/></svg><strong>${g.n}</strong>${look('g' + i, g.c, save.gun === i)}</div>`; }).join('');
  show('shop'); 
}
function ballIcon() { A.ballMat(save.ball); $('#balls i').style.backgroundImage = `url(${A.ballCanvas[save.ball].toDataURL()})`; $('#balls i').style.backgroundSize = '200% 100%'; }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); const d = b.dataset;
  if (d.l) { snd.tick(); begin(+d.l); }
  else if (d.go) { snd.tick(); const g = d.go === 'back' ? from : d.go; g === 'map' ? map() : g === 'play' ? (show('play'), hud()) : (title()); }
  else if (d.b) { const t = d.b[0], id = d.b.slice(1); const c = t === 'p' ? PS[id].c : t === 'b' ? A.BALLS[id].c : A.GUNS[id].c; if (t === 'p' || !save.own.includes(d.b)) { if (save.coins < c) return; save.coins -= c; if (t === 'p') save.ps[id]++; else save.own.push(d.b); } if (t === 'b') { save.ball = +id; ballIcon(); } if (t === 'g') { save.gun = +id; gun.paint(+id); } keep(); snd.coin(); const y = $('#shop').scrollTop; shop(); $('#shop').scrollTop = y; }
  else if (d.p && mode === 'play' && !over) { const P = PS[d.p]; snd.tick(); if (save.top + 1 < P.lv) return tip(`${P.n} opens at level ${P.lv}.`); if (pow === d.p) { pow = null; return hud(); } if (!save.ps[d.p]) { from = 'play'; return shop(); } if (d.p === 'endless') { if (endless > 0) return; save.ps.endless--; endless = 5; pow = null; keep(); tip('Hold down and sweep!'); } else { pow = d.p; tip(P.d); } hud(); }
  else if (d.a) { snd.tick(); if (d.a === 'next') begin(n + 1); else if (d.a === 'again') begin(n); else if (d.a === 'retry') begin(n, 1); else if (d.a === 'map') map(); else if (d.a === 'more' && save.coins >= 25) { save.coins -= 25; keep(); ammo += 3; over = 0; idle = 0; tries--; show('play'); hud(); } }
});
$('#play').onclick = () => { snd.tick(); begin(Math.min(save.top, LEVELS.length - 1)); }; $('#toMap').onclick = () => { snd.tick(); map(); }; $('#toShop').onclick = () => { snd.tick(); from = 'title'; shop(); };
$('#pause').onclick = () => { if (mode === 'play') { snd.tick(); show('halt'); } }; $('#go').onclick = () => { snd.tick(); show('play'); }; $('#redo').onclick = () => { snd.tick(); begin(n, 1); }; $('#snd').onclick = $('#snd2').onclick = flip;
addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'play') show('halt'); else if (mode === 'halt') show('play'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') show('halt'); if (document.hidden) ac?.suspend(); else ac?.resume(); });
function title() { load(Math.min(save.top, LEVELS.length - 1)); show('title'); }

/* ---------- every frame ---------- */
let last = 0, acc = 0, slowF = 0, clock = 0;
function tick(dt) {
  clock += dt; cool -= dt; shake = Math.max(0, shake - dt * 2.6); kick = Math.max(0, kick - dt * 4.5);
  const run = mode === 'play' || mode === 'title' || mode === 'end';
  if (sim && run) {
    if (endless > 0 && mode === 'play') { endless -= dt; if (aiming && target) shoot(); if (endless <= 0) { aiming = false; hideAim(); tip(''); hud(); idle = 0; } }
    acc += dt * (slow > 0 ? .35 : 1); slow -= dt; let k = 0;
    while (acc >= STEP && k++ < 4) { acc -= STEP; const bs = sim.balls.slice(); sim.step(); for (const b of bs) if (!b.alive) b.mesh?.removeFromParent(); for (const e of sim.ev) react(e); sim.ev.length = 0; } if (k > 4) acc = 0;
    sync(); const left = sim.left; if (left !== prevLeft) { prevLeft = left; $('#left').textContent = left + ' left'; }
    if (mode === 'play') {
      if (!over && !left) { over = 1; slow = .7; wait = 1.5; cheer(); } else if (!over && shotClear && sim.calm > .25) { cheer(); shotClear = 0; }
      if (over === 1 && (wait -= dt) <= 0) { over = 2; win(); }
      if (!over && ammo <= 0 && endless <= 0) { idle += dt; if (!pow && ((sim.calm > .9 && !sim.balls.length) || idle > 11)) { over = 3; lose(); } }
    }
  }
  if (!gun.want) gun.want = [0, .12]; const g = Math.min(1, dt * 14); gun.rotation.y += (gun.want[0] - gun.rotation.y) * g; gun.tilt.rotation.x += (gun.want[1] - gun.tilt.rotation.x) * g; gun.barrel.position.z = kick * kick * .5; gun.position.z = 9.2 + kick * .18;
  const W = worlds[world]; if (W) { W.sea.material.uniforms.t.value = clock; if (!still) W.clouds.forEach((c, i) => { c.position.x += dt * (.4 + i * .1); if (c.position.x > 170) c.position.x = -170; }); if (W.fire && !still && Math.random() < dt * .5) { const c = any([0xff7f9f, 0xffd34a, 0x7fe0ff, 0xb9ff9a]), x = J(50), y = 34 + J(9); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, u = J(1), r = Math.sqrt(1 - u * u) * 11; bit({ puff: true, x, y, z: -130, vx: Math.cos(a) * r, vy: Math.sin(a) * r, vz: u * 11, g: 3, drag: .9, s: .75, life: 1.7, c }); } } }
  drawBits(dt); drawFx(dt);
  const sway = still ? 0 : 1, s = shake * shake * .28 * sway, tx = mode === 'title' ? Math.sin(clock * .25) * 1.6 * sway : (target && aiming ? target.x * .05 : 0); cam.position.x += (tx - cam.position.x) * Math.min(1, dt * 3); cam.position.y = cam.baseY + J(s); cam.position.z = dist; cam.lookAt(J(s), cam.lookY, 0);
}
function frame(t) { requestAnimationFrame(frame); const d = (t - last) / 1000; last = t; if (!(d > 0) || d > 1) return; if (mode !== 'halt' && mode !== 'map' && mode !== 'shop') { tick(Math.min(d, .05)); gl.render(scene, cam); if (d > .027) slowF++; else slowF = Math.max(0, slowF - .5); if (slowF > 80 && dpr > 1) { dpr = Math.max(1, dpr - .4); gl.setPixelRatio(dpr); fit(); slowF = 0; } } }

paintSound();
await R.init(); title(); ballIcon(); $('#play').disabled = false; $('#play').textContent = save.top ? 'Play level ' + (Math.min(save.top, LEVELS.length - 1) + 1) : 'Play';
window.CC = { tick, draw: () => gl.render(scene, cam), begin, save, win, lose, map, shop, get sim() { return sim; }, get mode() { return mode; }, get ammo() { return ammo; } , T, scene, cam, gun, gl, holder, setWorld };
if (!location.hash.includes('test')) requestAnimationFrame(frame);
