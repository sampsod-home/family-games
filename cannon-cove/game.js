/* Cannon Cove: aiming, screens, power-ups, saving and sound. Rules live in sim.js, looks in art.js, levels in levels.js. */
import * as T from './three.js?v=3';
import R from './rapier.js';
import { Sim, dims, MUZZLE, aim, G, SPEED, STEP, GROUND } from './sim.js?v=3';
import { LEVELS } from './levels.js?v=4';
import * as A from './art.js?v=4';
const $ = q => document.querySelector(q), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- saving ---------- */
const KEY = 'cannon-cove', save = Object.assign({ top: 0, st: [], coins: 0, ps: { giant: 0, rocket: 0, bomb: 0, endless: 0 }, gift: {}, ball: 0, gun: 0, own: ['b0', 'g0'], mute: false, seen: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
if (save.st[save.top]) save.top++; // the player had finished the last level before more were added
const placeOf = i => Math.floor(i / 20) % A.WORLDS.length;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

const ic = i => `<i class="ic" style="background-position:${(i % 4) * 100 / 3}% ${(i >> 2) * 100}%"></i>`, COIN = ic(4), STAR = y => ic(y ? 5 : 6);
const PS = {
  giant: { n: 'Giant ball', lv: 3, c: 30, d: 'A huge ball that bowls stacks over.', i: ic(0) },
  rocket: { n: 'Rocket', lv: 6, c: 40, d: 'Flies straight and blows up when it hits.', i: ic(1) },
  bomb: { n: 'Sticky bomb', lv: 9, c: 40, d: 'Sticks to a block, then goes boom.', i: ic(2) },
  endless: { n: 'Endless balls', lv: 12, c: 60, d: 'Hold down and fire non-stop for 5 seconds.', i: ic(3) },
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
let dpr = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(dpr); gl.shadowMap.enabled = true;  gl.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 700), hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(0xffffff, 3);
sun.position.set(-7, 14, 12); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -11, near: 2, far: 44 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3.5; scene.add(hemi, sun, sun.target);
const gun = A.cannon(); gun.paint(save.gun); cam.add(gun, A.backdrop); scene.add(cam);
const floor = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: .35 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, GROUND, 2); floor.receiveShadow = true; scene.add(floor);
const pm = new T.PMREMGenerator(gl), envs = []; let world = -1, pitch = .13;
function setWorld(i) { if (i === world) return; world = i; for (const k in pools) pools[k].b.forEach((b, j) => { b.life = 0; pools[k].m.setMatrixAt(j, zero); }); A.setTone(i % 4); const W = A.WORLDS[i]; envs[i] ||= pm.fromScene(A.envScene(i), .03).texture; scene.environment = envs[i]; scene.environmentIntensity = .5; sun.color.set(W.sun); sun.intensity = W.sunI; hemi.color.set(W.hemi[0]); hemi.groundColor.set(W.hemi[1]); hemi.intensity = W.hemi[2]; floor.material.opacity = W.shade; floor.material.color.set(W.tint); }

/* flying bits: shards, smoke, drops and confetti all share one fast pool */
const NB = 260, box = new T.BoxGeometry(1, 1, 1), pools = {};
function pool(k, n) { const m = new T.InstancedMesh(k === 'shard' ? box : A.fxGeo(k), k === 'shard' ? new T.MeshStandardMaterial({ roughness: .35 }) : A.fxMat(k), n); m.frustumCulled = false; m.renderOrder = { shard: 0, dark: 2, fire: 4 }[k] ?? 3; m.instanceMatrix.setUsage(T.DynamicDrawUsage); const w = new T.Color(1, 1, 1); for (let i = 0; i < n; i++) { m.setColorAt(i, w); m.setMatrixAt(i, zero); } if (k === 'shard') m.castShadow = true; scene.add(m); return pools[k] = { m, n, i: 0, b: Array.from({ length: n }, () => ({ life: 0 })) }; }
const zero = new T.Matrix4().makeScale(0, 0, 0), m4 = new T.Matrix4(), qt = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3(), col = new T.Color(), zAx = new T.Vector3(0, 0, 1);
pool('shard', NB); for (const [k, n] of [['smoke', 90], ['dust', 60], ['fire', 50], ['dark', 40], ['glint', 90]]) pool(k, n);
function bit(o) { const P = pools[o.k || 'shard'], i = P.i = (P.i + 1) % P.n, b = P.b[i]; Object.assign(b, { g: 14, sx: 1, sy: 1, sz: 1, sp: 6, drag: 0, grow: 0, tw: 0 }, o); b.max = b.life; b.a = Math.random() * 6; col.set(o.c ?? 0xffffff); P.m.setColorAt(i, col); P.m.instanceColor.needsUpdate = true; }
const J = a => (Math.random() - .5) * 2 * a, any = a => a[Math.floor(Math.random() * a.length)];
const shards = (at, cs, n, v = { x: 0, y: 0, z: 0 }, f = 4) => { for (let i = 0; i < n; i++) bit({ x: at.x + J(.3), y: at.y + J(.35), z: at.z + J(.3), vx: v.x * .35 + J(f), vy: v.y * .3 + Math.random() * f + 1, vz: v.z * .3 + J(f), s: .1 + Math.random() * .2, sx: 1.7, sy: .3, sz: .8, life: 1.3, c: any(cs) }); };
const cloud = (k, at, n, f = 2, s = 1, l = .7, c) => { for (let i = 0; i < n; i++) bit({ k, x: at.x + J(.25), y: at.y + J(.25), z: at.z + J(.25), vx: J(f), vy: J(f) + .7, vz: J(f), g: -1, drag: 3, s: s * (.7 + Math.random() * .6), grow: 1, sp: J(1), life: l * (.75 + Math.random() * .5), c }); };
function drawBits(dt) { for (const k in pools) { const P = pools[k]; let any = false; for (let i = 0; i < P.n; i++) { const b = P.b[i]; if (b.life <= 0) continue; any = true; b.life -= dt; if (b.life <= 0) { P.m.setMatrixAt(i, zero); continue; } b.vy -= b.g * dt; const d = Math.exp(-b.drag * dt); b.vx *= d; b.vy *= d; b.vz *= d; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += b.sp * dt; const h = b.life / b.max; let s = b.s;
  if (k === 'shard') { if (b.y < GROUND + .04 && b.vy < 0) { b.y = GROUND + .04; b.vy *= -.35; b.vx *= .6; b.vz *= .6; b.sp *= .5; } s *= Math.min(1, h * 4); qt.setFromEuler(eu.set(b.a, b.a * .7, b.a * .4)); } else { s *= b.grow ? (1.5 - h * .8) * Math.min(1, (1 - h) * 9 + .35) * Math.min(1, h * 2.6) : Math.sin(Math.min(1, h) * Math.PI) * (b.tw ? .6 + .4 * Math.sin(clock * b.tw + b.a) : 1); qt.copy(cam.quaternion).multiply(q2.setFromAxisAngle(zAx, b.a)); }
  P.m.setMatrixAt(i, m4.compose(v3.set(b.x, b.y, b.z), qt, s3.set(s * b.sx, s * b.sy, s * b.sz))); } if (any || P.was) P.m.instanceMatrix.needsUpdate = true; P.was = any; } }
/* little things that drift in the air: sparkles, snow, embers, fireflies */
function drift(dt) { if (still || Math.random() > dt * { glint: 3, snow: 16, ember: 9, fly: 5 }[A.WORLDS[world].bits]) return; const x = J(10), k = A.WORLDS[world].bits; if (k === 'glint') bit({ k: 'glint', x: J(16), y: -1.2 + J(.6), z: -16, vx: 0, vy: 0, vz: 0, g: 0, s: .9, sp: .5, life: 1.2 }); else if (k === 'snow') bit({ k: 'smoke', x, y: 8, z: J(5), vx: J(.5), vy: -1.6, vz: 0, g: 0, s: .11 + Math.random() * .1, sp: 1, life: 7 }); else if (k === 'ember') bit({ k: 'glint', x, y: GROUND, z: J(5), vx: J(.4), vy: 1 + Math.random(), vz: 0, g: 0, s: .28, sp: 2, tw: 9, life: 4.5, c: 0xff8a2a }); else bit({ k: 'glint', x, y: -1 + Math.random() * 5, z: J(4), vx: J(.5), vy: J(.3), vz: 0, g: 0, s: .34, sp: .4, tw: 5, life: 4, c: 0xffe27a }); }

/* aim dots and ring */
const dots = Array.from({ length: 22 }, () => { const d = new T.Mesh(A.sphere, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthTest: false })); d.renderOrder = 5; d.visible = false; scene.add(d); return d; });
const ring = new T.Group(); for (const [a, b, c] of [[.3, .4, 0xffffff], [.4, .47, 0x0b3346], [.0, .09, 0xe8442e]]) { const r = new T.Mesh(new T.RingGeometry(a, b, 32), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); r.renderOrder = 6; ring.add(r); } ring.visible = false; scene.add(ring);

/* ---------- one level ---------- */
let sim, holder = new T.Group(), n = 0, ammo = 0, mode = 'title', tries = 0, pow = null, endless = 0, cool = 0, aiming = false, target = null, shotClear = 0, slow = 0, wait = 0, shake = 0, kick = 0, meshes = new Map(), idle = 0, over = 0, dist = 16, prevLeft = 0;
scene.add(holder);
function load(i) {
  if (sim) { for (const s of [...sim.stands, ...sim.shields]) s.mesh.traverse(m => m.geometry?.dispose()); sim.free(); } holder.clear(); meshes.clear();
  n = i; setWorld(placeOf(i)); const L = LEVELS[i]; sim = new Sim(R, L);
  for (const s of sim.stands) { s.mesh = A.standMesh(s, world); holder.add(s.mesh); }
  for (const s of sim.shields) { s.mesh = A.shieldMesh(s); holder.add(s.mesh); }
  A.setJar((i + 1) % 100 === 0 ? (i + 1) / 100 % 4 === 1 ? 1 : 0 : -1); for (const p of sim.pieces) { p.y0 = p.body.translation().y - (sim.level.t[0].y || 0); p.mesh = A.pieceMesh(p); p.mesh.userData.p = p; holder.add(p.mesh); meshes.set(p, p.mesh); }
  ammo = L.b + (tries >= 2 ? 2 : 0); pow = null; endless = 0; cool = .2; slow = 0; over = 0; wait = 0; shotClear = 0; idle = 0; target = null; aiming = false; hideAim(); sync(); fit(); hud();
}
function sync() {
  for (const s of sim.stands) { const q = s.body.translation(); s.mesh.position.set(q.x, q.y, q.z); s.mesh.quaternion.copy(s.body.rotation()); }
  for (const s of sim.shields) s.mesh.position.copy(s.body.translation());
  for (const p of sim.pieces) if (p.alive) { p.mesh.position.copy(p.body.translation()); p.mesh.quaternion.copy(p.body.rotation()); } else if (p.mesh.parent) p.mesh.removeFromParent();
  for (const b of sim.balls) if (b.mesh) { const q = b.stuck ? b.at : b.body.translation(); b.mesh.position.set(q.x, q.y, q.z); if (b.mesh.icon) { b.mesh.quaternion.copy(cam.quaternion); if (b.type === 'rocket') { b.mesh.rotateZ(-b.v.x * .02); cloud('fire', q, 1, .4, .5, .3); cloud('smoke', q, 1, .4, .45, .5); } else { b.mesh.rotateZ(b.stuck ? Math.sin(sim.time * 30) * .12 : sim.time * 4); if (b.stuck) b.mesh.scale.setScalar(.95 + .2 * Math.abs(Math.sin(sim.time * 14))); } } else b.mesh.quaternion.copy(b.body.rotation()); }
}
function fit() {
  const w = innerWidth, h = innerHeight, asp = w / h; gl.setSize(w, h, false); cam.aspect = asp; cam.fov = asp < .8 ? 52 : 46;
  let hw = 3, top = 3.5; if (sim) for (const s of sim.level.t) { const d = dims(s), wide = s.r ? (d.hw + d.hd) * .72 : s.s ? Math.hypot(d.hw, d.hd) : d.hw; hw = Math.max(hw, Math.abs(s.x || 0) + wide + .55 + (s.m ? Math.abs(s.m[0]) : 0)); top = Math.max(top, (s.y || 0) + d.top); }
  const t = Math.tan(cam.fov * Math.PI / 360); dist = Math.max(16.8, hw / (t * asp), (top + 2) / t / 1.15); cam.baseY = asp < .8 ? 3.6 : 3; cam.lookY = asp < .8 ? .1 : .75 + Math.max(0, top - 5) * .25; cam.updateProjectionMatrix();
  pitch = Math.atan2(cam.baseY - cam.lookY, dist); if (world >= 0) A.place(world, cam, pitch, asp);
  // set the painted cannon so its mouth sits where the balls come out
  const D = 5, half = Math.tan(cam.fov * Math.PI / 360) * D, my = (cam.baseY - MUZZLE.y) / (dist - MUZZLE.z), tip = -Math.tan(Math.atan(my) - pitch) * D, len = half * (asp < .8 ? .68 : .74); gun.len = len; gun.tip = tip; gun.base = tip - len * .86; gun.position.set(0, gun.base, -D); gun.bar.scale.setScalar(len); gun.car.scale.setScalar(len * 1.62); gun.car.position.y = -len * .1;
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
  b.mesh = type === 'rocket' ? A.iconMesh(1, 1.5) : type === 'bomb' ? A.iconMesh(2, 1.1) : new T.Mesh(A.sphere, A.ballMat(save.ball)); if (type === 'ball' || type === 'giant') { b.mesh.scale.setScalar(b.r); b.mesh.castShadow = true; } holder.add(b.mesh);
  gun.want = [Math.atan2(-b.v.x, -b.v.z), Math.atan2(b.v.y, Math.hypot(b.v.x, b.v.z))]; gun.yaw = gun.want[0];
  const a = T.MathUtils.clamp(-gun.want[0] * 1.15, -.55, .55), mouth = { x: Math.sin(a) * gun.len * .86 * (dist - MUZZLE.z) / 5, y: MUZZLE.y, z: MUZZLE.z }, tip0 = { ...mouth }; fx(A.fxMesh('beam'), mouth, .45, (m, k) => { const q = b.alive && !b.stuck && !b.hit ? b.body.translation() : m.end || tip0; m.end = { x: q.x, y: q.y, z: q.z }; const d = v3.set(q.x - mouth.x, q.y - mouth.y, q.z - mouth.z), L = Math.max(.01, d.length()); d.divideScalar(L); s3.copy(cam.position).sub(m.position).normalize(); const X = new T.Vector3().crossVectors(d, s3).normalize(), Z = new T.Vector3().crossVectors(X, d); m.quaternion.setFromRotationMatrix(m4.makeBasis(X, d, Z)); m.position.set(mouth.x + d.x * L / 2, mouth.y + d.y * L / 2, mouth.z + d.z * L / 2); m.scale.set((type === 'giant' ? 9 : 4.5) * k, L * 1.15, 1); m.material.opacity = k; });
  fx(A.fxMesh('star'), mouth, .16, (m, k) => { m.quaternion.copy(cam.quaternion); m.scale.setScalar(2.4 - k); m.material.opacity = k; });
  kick = 1; shake = Math.max(shake, .25); shotClear = 0; idle = 0; snd.fire(); cloud('smoke', mouth, 7, 2, .95, .65); tip(''); hud();
}

/* short light effects */
const fxs = []; function fx(m, at, life, f) { m.position.set(at.x, at.y, at.z); m.renderOrder = 4; scene.add(m); fxs.push({ m, life, max: life, f }); f(m, 1); return m; }
function drawFx(dt) { for (let i = fxs.length; i--;) { const e = fxs[i]; e.life -= dt; if (e.life <= 0) { e.m.removeFromParent(); e.m.material.dispose(); fxs.splice(i, 1); } else e.f(e.m, e.life / e.max); } }
/* ---------- what happened this step ---------- */
function react(e) {
  if (e.t === 'break') { const p = e.p; if (p.k === 'p') { shards(e.at, [A.SHARD.p[p.tint], A.SHARD.p[p.tint], 0xfbe3b9], 13, e.v); snd.jar(); } else if (p.k === 'i') { shards(e.at, A.SHARD.i, 15, e.v); snd.ice(); } else if (p.k === 'k') shards(e.at, A.SHARD.k, 14, e.v, 8); else { shards(e.at, A.SHARD.s, 14, e.v, 5); snd.knock('s', 22); snd.jar(); } if (p.inPlay) cleared(p, e.at); }
  else if (e.t === 'clear') cleared(e.p, e.at);
  else if (e.t === 'boom') { snd.boom(); shake = 1; cloud('dark', e.at, 3, 4, e.R * .55, .6); cloud('fire', e.at, 6, 5, e.R * .75, .5); cloud('smoke', e.at, 3, 4, e.R * .4, .7); fx(A.fxMesh('ring'), e.at, .45, (m, k) => { m.quaternion.copy(cam.quaternion); m.scale.setScalar(e.R * (1 + (1 - k) * 2)); m.material.opacity = k; }); fx(A.fxMesh('star'), e.at, .3, (m, k) => { m.quaternion.copy(cam.quaternion); m.scale.setScalar(e.R * 2.6 * (1.3 - k * .4)); m.material.opacity = k; }); shards(e.at, [0xffc931, 0xff7a2e], 12, undefined, 10); }
  else if (e.t === 'knock') snd.knock(e.k, e.dv);
  else if (e.t === 'gone') cloud('dust', e.at, 3, 1.1, .8, .5, A.WORLDS[world].dust);
  else if (e.t === 'crack') { snd.ice(); snd.knock('s', 20); A.crackMesh(e.p.mesh); shards(e.at, A.SHARD.s, 7, undefined, 4); }
  else if (e.t === 'poof') cloud('dust', e.at, 3, .8, .7, .45, A.WORLDS[world].dust);
  else if (e.t === 'stick') snd.stick(); else if (e.t === 'hit') { fx(A.fxMesh('star'), e.at, .3, (m, k) => { m.quaternion.copy(cam.quaternion); m.scale.setScalar(3.6 + (1 - k) * 2.4); m.material.opacity = k; }); cloud('smoke', e.at, 4, 2.4, .7, .5); shards(e.at, [...A.SHARD.c[world % 4], 0xffc931], 12, undefined, 8); for (let i = 0; i < 9; i++) bit({ k: 'glint', x: e.at.x, y: e.at.y, z: e.at.z, vx: J(8), vy: J(6) + 2, vz: J(4) + 2, g: 9, s: .5, life: .6 }); shake = Math.max(shake, .45); }
}
function cleared(p, at) { cloud('dust', { x: at.x, y: Math.max(at.y, GROUND + .5), z: at.z }, 1, .8, .8, .55, A.WORLDS[world].dust); shotClear++; if (p.k === 't') { save.coins += 15; keep(); snd.coin(); say('+15 coins'); shards(at, [0xffc931, 0xffe27a], 16, undefined, 7); } }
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
async function begin(i, again) {
  try { await A.ready(placeOf(i), innerWidth / innerHeight); } catch { }
  tries = again ? tries : 0; load(i); show('play');
  let gift = ''; for (const k in PS) if (!save.gift[k] && i + 1 >= PS[k].lv) { save.gift[k] = 1; save.ps[k] += 2; gift = `New power-up: ${PS[k].n}! ${PS[k].d} You get 2.`; } keep(); hud();
  const g = kidsOf(i), first = (k, t) => { if (save.seen[k]) return ''; save.seen[k] = 1; keep(); return t; };
  tip(gift || (i === 0 && 'Drag to aim. Let go to fire. Jars break when you touch them!') || (tries >= 2 && 'Here are 2 extra balls. You can do it!') || (g.includes('k') && first('k', 'Hit the red powder keg to blow it up!')) || (g.includes('t') && first('t', 'Knock off the treasure chest to win 15 coins.')) || (g.includes('i') && first('i', 'Ice is slippery, and it breaks when you hit it.')) || ((i + 1) % 100 === 0 && `Level ${i + 1}! Smash the number!`) || (LEVELS[i].h && first('h', 'Watch the moving shield. Fire when it is out of the way.')) || (g.includes('m') && first('m', 'Iron never breaks and is very heavy. Knock out what is under it.')) || (/[sH#]/.test(g) && first('s2', 'Stone cracks on the first hard hit and breaks on the second. A fall breaks it too.')) || (g.includes('n') && first('n', 'Tin cans never break. Knock them off the table.')) || (g.includes('o') && first('o', 'Bamboo is light and tall. Hit it low to tip the row.')) || (g.includes('c') && first('c', 'Wood never breaks. Hit what holds it up and push it off.')) || '');
}
function win() {
  A.ready(placeOf(n + 1), innerWidth / innerHeight).catch(() => { });
  const L = LEVELS[n], s = ammo >= L.s3 ? 3 : ammo >= 1 ? 2 : 1, old = save.st[n] || 0, c = 10 + ammo * 3 + (s > old ? (s - old) * 5 : 0); save.st[n] = Math.max(old, s); save.coins += c; save.top = Math.max(save.top, Math.min(LEVELS.length - 1, n + 1)); keep(); tries = 0;
  const last = n === LEVELS.length - 1, nw = !last && (n + 1) % 20 === 0;
  $('#eh').textContent = last ? 'You beat Cannon Cove!' : nw ? `Next stop: ${A.WORLDS[placeOf(n + 1)].name}!` : 'All smashed!'; $('#es').hidden = false; $('#es').innerHTML = [1, 2, 3].map(i => STAR(s >= i)).join('');
  $('#ep').textContent = s === 3 ? 'Three stars! Great aim.' : `Have ${L.s3} balls left to get three stars.`; $('#ec').hidden = false; $('#ec').innerHTML = COIN + '+' + c;
  $('#eb').innerHTML = (last ? '<button data-a="map">Levels</button>' : '<button data-a="next">Next level</button>') + '<button class="alt" data-a="again">Play again</button>'; show('end'); snd.win(); snd.coin(.7);
  for (let i = 0; i < (still ? 0 : 90); i++) bit({ x: J(6), y: 5 + Math.random() * 4, z: 3 + J(2), vx: J(2), vy: J(2), vz: J(1), g: 3, s: .2, sx: 1, sy: .1, sz: .6, sp: 9, life: 3, c: any([0xe8442e, 0xffc931, 0x0d8fa6, 0xffffff, 0x57c443]) });
}
function lose() {
  tries++; const c = 25, can = save.coins >= c; $('#eh').textContent = 'So close!'; $('#es').hidden = true; $('#ec').hidden = false; $('#ec').innerHTML = COIN + save.coins; $('#ep').textContent = `${sim.left} still standing. ${tries >= 2 ? 'Next try you get 2 extra balls.' : 'Try to hit low or near a corner.'}`;
  $('#eb').innerHTML = '<button data-a="retry">Try again</button>' + (can ? `<button class="alt" data-a="more">3 more balls for ${c} coins</button>` : '') + '<button class="alt" data-a="map">Levels</button>'; show('end'); snd.lose();
}
let page = 0; const PAGE = 100;
function map(p) { // 100 levels to a page, 20 to a place
  page = p ?? Math.floor(Math.min(save.top, LEVELS.length - 1) / PAGE); const pages = Math.ceil(LEVELS.length / PAGE), at = page * PAGE;
  $('#mstar').innerHTML = STAR(1) + save.st.reduce((a, b) => a + (b || 0), 0).toLocaleString() + ' / ' + (LEVELS.length * 3).toLocaleString();
  $('#pages').innerHTML = Array.from({ length: pages }, (_, i) => `<button data-page="${i}" class="alt ${i === page ? 'on' : ''}" ${i === page ? 'aria-current="page"' : ''}>${i * PAGE + 1}–${(i + 1) * PAGE}</button>`).join('');
  $('#isles').innerHTML = Array.from({ length: Math.min(PAGE, LEVELS.length - at) / 20 }, (_, g) => { const a = at + g * 20, w = placeOf(a); return `<section class="isle" style="background-image:linear-gradient(#0b334633,#0b334699),url(bg${w}w.webp?v=3)"><h3>${A.WORLDS[w].name}<span>${a + 1}–${a + 20}</span></h3><div class="grid">${Array.from({ length: 20 }, (_, i) => { const k = a + i, s = save.st[k] || 0; return `<button data-l="${k}" class="${k === save.top ? 'now' : ''}" ${k > save.top ? 'disabled' : ''} aria-label="Level ${k + 1}, ${s} stars">${k + 1}<small>${'★'.repeat(s)}</small></button>`; }).join('')}</div></section>`; }).join('');
  show('map'); const now = $('.now'); if (now) now.scrollIntoView({ block: 'center' }); else $('#map').scrollTop = 0;
  const P = $('#pages'), on = P.querySelector('.on'); P.scrollLeft = on.offsetLeft - (P.clientWidth - on.offsetWidth) / 2;
}
let from = 'title';
function shop() {
  $('#mcoin').innerHTML = COIN + save.coins; const buy = (id, c) => `<button data-b="${id}" ${save.coins < c ? 'disabled' : ''}>${COIN}${c}</button>`, look = (id, c, on) => on ? '<button disabled>Using</button>' : save.own.includes(id) ? `<button class="alt" data-b="${id}">Use</button>` : buy(id, c);
  $('#sb').innerHTML = Object.entries(PS).map(([k, P]) => `<div class="item">${P.i}<strong>${P.n}</strong><p>${P.d}</p><p>You have ${save.ps[k]}</p>${save.top + 1 < P.lv ? `<button disabled>Opens at level ${P.lv}</button>` : buy('p' + k, P.c)}</div>`).join('');
  $('#sk').innerHTML = A.BALLS.map((b, i) => { A.ballMat(i); return `<div class="item"><i style="background-image:url(${A.ballCanvas[i].toDataURL()});background-size:200% 100%"></i><strong>${b.n}</strong>${look('b' + i, b.c, save.ball === i)}</div>`; }).join('');
  $('#sg').innerHTML = A.GUNS.map((g, i) => { return `<div class="item"><i class="gun" style="background-position:${i * 100 / 3}% 0"></i><strong>${g.n}</strong>${look('g' + i, g.c, save.gun === i)}</div>`; }).join('');
  show('shop'); 
}
function ballIcon() { A.ballMat(save.ball); $('#balls i').style.backgroundImage = `url(${A.ballCanvas[save.ball].toDataURL()})`; $('#balls i').style.backgroundSize = '200% 100%'; }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); const d = b.dataset;
  if (d.l) { snd.tick(); begin(+d.l); }
  else if (d.page) { snd.tick(); map(+d.page); }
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
  if (!gun.want) gun.want = [0, .12]; gun.yaw = (gun.yaw || 0) + (gun.want[0] - (gun.yaw || 0)) * Math.min(1, dt * 14); gun.bar.rotation.z = T.MathUtils.clamp(gun.yaw * 1.15, -.55, .55); const kk = kick * kick; gun.bar.position.y = -kk * gun.len * .09; gun.b.scale.set(1 + kk * .05, 1 - kk * .07 + (gun.want[1] - .1) * .12, 1); gun.position.y = gun.base - kk * gun.len * .03;
  drift(dt); drawBits(dt); drawFx(dt);
  const sway = still ? 0 : 1, s = shake * shake * .28 * sway, tx = mode === 'title' ? Math.sin(clock * .25) * 1.6 * sway : 0; cam.position.x += (tx - cam.position.x) * Math.min(1, dt * 3); cam.position.y = cam.baseY + J(s); cam.position.z = dist; cam.lookAt(J(s), cam.lookY, 0);
}
function frame(t) { requestAnimationFrame(frame); const d = (t - last) / 1000; last = t; if (!(d > 0) || d > 1) return; if (mode !== 'halt' && mode !== 'map' && mode !== 'shop') { tick(Math.min(d, .05)); gl.render(scene, cam); if (d > .027) slowF++; else slowF = Math.max(0, slowF - .5); if (slowF > 80 && dpr > 1) { dpr = Math.max(1, dpr - .4); gl.setPixelRatio(dpr); fit(); slowF = 0; } } }

paintSound();
await Promise.all([R.init(), A.load(), A.ready(placeOf(Math.min(save.top, LEVELS.length - 1)), innerWidth / innerHeight)]); title(); setTimeout(() => A.ready(placeOf(save.top + 20), innerWidth / innerHeight).catch(() => { }), 3000); /* fetch the next place early */ ballIcon(); $('#play').disabled = false; $('#play').textContent = save.top ? 'Play level ' + (Math.min(save.top, LEVELS.length - 1) + 1) : 'Play';
window.CC = { tick, draw: () => gl.render(scene, cam), begin, save, win, lose, map, shop, get sim() { return sim; }, get mode() { return mode; }, get ammo() { return ammo; } , T, scene, cam, gun, gl, holder, setWorld };
if (!location.hash.includes('test')) requestAnimationFrame(frame);
