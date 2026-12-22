/* Cannon Cove physics: no drawing here, so the same rules run in the game and in the level tester. */
export const G = 16, SPEED = 30, STEP = 1 / 60, GROUND = -2.75;
export const MUZZLE = { x: 0, y: -0.95, z: 7.6 };
/* d = density, f = friction, brk = how hard a knock breaks it (0 = never) */
export const KIND = {
  p: { name: 'jar',    d: .8, f: .6,  brk: 4.5, shape: 'cyl', r: .4,  h: .96 },
  c: { name: 'crate',  d: 1.0, f: .75, brk: 0,   shape: 'box', x: .96, y: .96, z: .96 },
  b: { name: 'barrel', d: 1.3, f: .6,  brk: 0,   shape: 'cyl', r: .44, h: .96 },
  s: { name: 'stone',  d: 3.0, f: .85, brk: 0,   shape: 'box', x: .97, y: .97, z: .97 },
  i: { name: 'ice',    d: .9,  f: .12, brk: 7.5, shape: 'box', x: .96, y: .96, z: .96 },
  m: { name: 'iron',   d: 5.5, f: .7,  brk: 0,   shape: 'box', x: .96, y: .96, z: .96 },
  k: { name: 'keg',    d: 1.0, f: .7,  brk: 7,   shape: 'cyl', r: .42, h: .96 },
  t: { name: 'chest',  d: 1.4, f: .8,  brk: 0,   shape: 'box', x: .98, y: .8,  z: .8 },
  '|':{ name: 'post',  d: 1.0, f: .75, brk: 0,   shape: 'box', x: .46, y: .96, z: .6 },
  H: { name: 'pillar', d: 3.0, f: .85, brk: 0,   shape: 'box', x: .56, y: .97, z: .66 },
  '=':{ name: 'plank', d: 1.0, f: .75, brk: 0,   shape: 'box', x: 1, y: .36, z: .92 },
  '#':{ name: 'slab',  d: 3.0, f: .85, brk: 0,   shape: 'box', x: 1, y: .36, z: .92 },
};
/* Big towers use "q" pieces: [kind, middle x, bottom y, wide, high, z], counted in cells of size u. */
Object.assign(KIND, {
  n: { name: 'tin', d: .7, f: .6, brk: 0, shape: 'cyl', r: .47, h: .98 },
  o: { name: 'bamboo', d: .7, f: .65, brk: 0, shape: 'cyl', r: .47, h: .98 },
});
export function dims(s) { // half width, height and depth of what stands on a stand
  if (s.q) { const u = s.u || .7; let a = 0, h = 0, d = 0; for (const [, x, y, w, g, z] of s.q) { a = Math.max(a, Math.abs(x) + w / 2); h = Math.max(h, y + g); d = Math.max(d, Math.abs(z || 0) + .5); } return { hw: a * u, top: h * u, hd: d * u }; }
  return { hw: Math.max(...s.g.map(r => r.length)) / 2, top: s.g.reduce((a, r) => a + (/[=#]/.test(r) ? .37 : .98), 0), hd: (s.n || 1) / 2 };
}
const len = (x, y, z) => Math.hypot(x, y, z);

/* Launch speed that makes a ball pass through the spot you aimed at (low arc). */
export function aim(to, speed = SPEED, g = G, from = MUZZLE) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, h = Math.hypot(dx, dz), v2 = speed * speed;
  const q = v2 * v2 - g * (g * h * h + 2 * dy * v2), a = q > 0 && g ? Math.atan2(v2 - Math.sqrt(q), g * h) : Math.atan2(dy, h);
  const c = Math.cos(a) * speed;
  return { x: dx / h * c, y: Math.sin(a) * speed, z: dz / h * c };
}

export class Sim {
  constructor(R, level) {
    this.R = R; this.level = level; this.time = 0; this.ev = []; this.pieces = []; this.balls = []; this.stands = []; this.shields = []; this.calm = 0; this.fuses = [];
    const w = this.world = new R.World({ x: 0, y: -G, z: 0 }); w.timestep = STEP;
    let low = 1e9;
    w.createCollider(R.ColliderDesc.cuboid(60, .5, 60).setTranslation(0, GROUND - .5, 0).setFriction(.9));
    for (const s of level.t) {
      const D = dims(s), n = D.hd * 2, wide = D.hw * 2, o = { x: s.x || 0, y: s.y || 0, z: s.z || 0, w: s.w || wide + .7, d: s.d || n + .7, spin: s.s || 0, move: s.m || null, round: !!s.s || !!s.o, yaw: s.r || 0 };
      if (o.round) o.r = Math.hypot(wide, n) / 2 + .35;
      low = Math.min(low, o.y);
      const moving = o.spin || o.move, body = w.createRigidBody((moving ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.fixed()).setTranslation(o.x, o.y - .25, o.z));
      w.createCollider((o.round ? R.ColliderDesc.cylinder(.25, o.r) : R.ColliderDesc.cuboid(o.w / 2, .25, o.d / 2)).setFriction(.8), body);
      o.body = body; this.stands.push(o); if (o.yaw) body.setRotation({ x: 0, y: Math.sin(o.yaw / 2), z: 0, w: Math.cos(o.yaw / 2) });
      if (s.q) { const u = s.u || .7, c = Math.cos(o.yaw), e = Math.sin(o.yaw); for (const [k, x, y, w, h, z = 0] of s.q) this.addPiece(k, { x: o.x + (x * c + z * e) * u, y: o.y + (y + h / 2) * u, z: o.z + (z * c - x * e) * u }, 0, o, [w, h, u]); continue; }
      for (let j = 0; j < n; j++) {
        let y = o.y;
        for (let r = s.g.length - 1; r >= 0; r--) {
          const row = s.g[r], flat = /[=#]/.test(row), hgt = flat ? .37 : .975;
          for (let i = 0; i < row.length; i++) {
            const ch = row[i]; if (ch === '.') continue;
            let e = i; if (flat) while (row[e + 1] === ch) e++;
            const K = KIND[ch], cx = (i + e) / 2 - (row.length - 1) / 2, wd = flat ? e - i + .96 : 0;
            const hy = K.shape === 'cyl' ? K.h : K.y;
            this.addPiece(ch, { x: o.x + cx, y: y + hy / 2, z: o.z + (j - (n - 1) / 2) }, wd, o);
            i = e;
          }
          y += hgt;
        }
      }
    }
    this.killY = low - .35;
    for (const h of level.h || []) {
      const o = { x: h.x || 0, y: h.y || 1.5, z: h.z || 3, w: h.w || 1.6, hh: h.t || 1.8, a: h.a ?? 2, v: h.v || 1, p: h.p || 0, up: !!h.up };
      o.body = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(o.x, o.y, o.z));
      w.createCollider(R.ColliderDesc.cuboid(o.w / 2, o.hh / 2, .12).setRestitution(.4), o.body); this.shields.push(o);
    }
    this.total = this.pieces.length;
  }
  addPiece(k, pos, wd, stand, big) {
    const R = this.R, K = KIND[k], b = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y, pos.z).setAngularDamping(.4));
    const [w, h, u] = big || [1, 1, 1], sx = big ? K.shape === 'cyl' ? 0 : (w - 1 + K.x) * u : wd || K.x, sy = (h - 1 + (K.shape === 'cyl' ? K.h : K.y)) * u;
    if (stand.yaw) b.setRotation({ x: 0, y: Math.sin(stand.yaw / 2), z: 0, w: Math.cos(stand.yaw / 2) }, true);
    const c = (K.shape === 'cyl' ? R.ColliderDesc.cylinder(sy / 2, K.r * u) : R.ColliderDesc.cuboid(sx / 2, sy / 2, K.z * u / 2)).setDensity(K.d).setFriction(K.f).setRestitution(.05);
    if (k === 'i') c.setFrictionCombineRule(R.CoefficientCombineRule.Min);
    this.world.createCollider(c, b);
    const p = { k, K, body: b, wd: sx, big, v: { x: 0, y: 0, z: 0 }, alive: true, inPlay: true, mass: b.mass() || 1 };
    if (!stand.spin && !stand.move) b.sleep();
    this.pieces.push(p); return p;
  }
  get left() { let n = 0; for (const p of this.pieces) if (p.alive && p.inPlay) n++; return n; }
  fire(type, to) {
    const R = this.R, r = type === 'giant' ? .95 : type === 'rocket' ? .3 : .34, g = type === 'rocket' ? 0 : 1, v = aim(to, type === 'rocket' ? 34 : SPEED, g * G);
    const b = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(MUZZLE.x, MUZZLE.y, MUZZLE.z).setLinvel(v.x, v.y, v.z).setCcdEnabled(true).setGravityScale(g));
    this.world.createCollider(R.ColliderDesc.ball(r).setDensity(type === 'giant' ? 5 : 19).setFriction(.5).setRestitution(.15), b);
    const o = { type, r, body: b, v, age: 0, slow: 0, alive: true, hit: false }; this.balls.push(o); this.calm = 0; return o;
  }
  blast(at, R0, pow, src) {
    this.ev.push({ t: 'boom', at, R: R0 });
    for (const p of this.pieces) {
      if (!p.alive || p === src) continue;
      const q = p.body.translation(), dx = q.x - at.x, dy = q.y - at.y, dz = q.z - at.z, d = len(dx, dy, dz) || .01;
      if (d > R0) continue;
      const f = 1 - d / R0 * .65;
      if (p.k === 'k') { if (!p.fuse) { p.fuse = 1; this.fuses.push({ p, at: this.time + .13 }); } continue; }
      if (p.K.brk && d < R0 * .75) { this.shatter(p); continue; }
      if ('sH#'.includes(p.k) && d < R0 * .7) { if (p.crack || d < R0 * .35) { this.shatter(p); continue; } p.crack = true; this.ev.push({ t: 'crack', p, at: { ...q } }); }
      const a = pow * f / Math.pow(p.mass, .55), v = p.body.linvel();
      p.body.setLinvel({ x: v.x + dx / d * a, y: v.y + (dy / d * .6 + .5) * a, z: v.z + dz / d * a }, true);
      p.body.setAngvel({ x: dz / d * a * .8, y: 0, z: -dx / d * a * .8 }, true); p.skip = 2;
    }
  }
  shatter(p) {
    if (!p.alive) return;
    p.alive = false; const at = { ...p.body.translation() };
    this.ev.push({ t: 'break', p, at, v: { ...p.body.linvel() } });
    this.world.removeRigidBody(p.body); this.wakeAll();
    if (p.k === 'k') this.blast(at, 3.1, 11, p);
  }
  wakeAll() { for (const p of this.pieces) if (p.alive) p.body.wakeUp(); }
  near(q, d) { return this.balls.some(b => b.alive && !b.stuck && len(b.body.translation().x - q.x, b.body.translation().y - q.y, b.body.translation().z - q.z) < d + b.r); }
  dropBall(b) { if (b.alive) { b.alive = false; this.world.removeRigidBody(b.body); } }
  step() {
    const T = this.time += STEP;
    for (const s of this.stands) {
      if (s.spin) { const a = s.spin * T / 2; s.body.setNextKinematicRotation({ x: 0, y: Math.sin(a), z: 0, w: Math.cos(a) }); }
      if (s.move) { const e = Math.min(1, T / 1.5); s.body.setNextKinematicTranslation({ x: s.x + Math.sin(T * s.move[1]) * s.move[0] * e, y: s.y - .25, z: s.z }); }
    }
    for (const s of this.shields) { const o = Math.sin(T * s.v + s.p) * s.a; s.body.setNextKinematicTranslation({ x: s.x + (s.up ? 0 : o), y: s.y + (s.up ? o : 0), z: s.z }); }
    this.world.step();
    for (const f of this.fuses) if (!f.done && T >= f.at) { f.done = true; this.shatter(f.p); }
    let moving = this.fuses.some(f => !f.done);
    for (const p of this.pieces) {
      if (!p.alive) continue;
      const q = p.body.translation();
      if (p.inPlay && q.y < this.killY) { p.inPlay = false; p.out = T; this.ev.push({ t: 'clear', p, at: { ...q } }); }
      if (p.out && T - p.out > 2.2) { p.alive = false; this.ev.push({ t: 'gone', p, at: { ...q } }); this.world.removeRigidBody(p.body); continue; }
      const v = p.body.linvel(), dv = len(v.x - p.v.x, v.y - p.v.y, v.z - p.v.z);
      p.v.x = v.x; p.v.y = v.y; p.v.z = v.z;
      if (p.skip) p.skip--;
      else if (dv > 2.5) {
        if (p.K.brk && dv > p.K.brk) { this.shatter(p); continue; }
        if ('sH#'.includes(p.k)) { // stone: a hard direct hit cracks it, the next one breaks it; a fall to the ground breaks it too
          if (!p.inPlay && dv > 4.5) { this.shatter(p); continue; }
          if (dv > 5 && T > (p.safe || 0) && this.near(q, 1.5)) { p.safe = T + .25; if (p.crack) { this.shatter(p); continue; } p.crack = true; this.ev.push({ t: 'crack', p, at: { ...q } }); }
        }
        this.ev.push({ t: 'knock', k: p.k, dv, at: { ...q } });
      }
      const w = p.body.angvel(); if (p.inPlay && (len(v.x, v.y, v.z) > .9 || len(w.x, w.y, w.z) > .8) && !this.stands.some(s => s.spin || s.move)) moving = true;
      else if (p.inPlay && Math.abs(v.y) > .5) moving = true;
    }
    for (const b of this.balls) {
      if (!b.alive) continue;
      b.age += STEP;
      if (b.stuck) {
        moving = true;
        if (b.stuck.p.alive) { const t = b.stuck.p.body.translation(); b.at = { x: t.x + b.stuck.o.x, y: t.y + b.stuck.o.y, z: t.z + b.stuck.o.z }; }
        if (T > b.boomAt) { b.alive = false; this.blast(b.at, 3.7, 14); }
        continue;
      }
      const q = b.body.translation(), v = b.body.linvel(), dv = len(v.x - b.v.x, v.y - b.v.y, v.z - b.v.z);
      b.v = { x: v.x, y: v.y, z: v.z };
      if (dv > 1.6 && !b.hit) {
        b.hit = true;
        if (b.type === 'rocket') { const at = { ...q }; this.dropBall(b); this.blast(at, 3.4, 13); moving = true; continue; }
        if (b.type === 'bomb') {
          let best = null, bd = 9; for (const p of this.pieces) if (p.alive) { const t = p.body.translation(), d = len(t.x - q.x, t.y - q.y, t.z - q.z); if (d < bd) { bd = d; best = { p, o: { x: q.x - t.x, y: q.y - t.y, z: q.z - t.z } }; } }
          b.at = { ...q };
          if (best && bd < 2.2) { b.stuck = best; b.boomAt = T + .9; this.world.removeRigidBody(b.body); this.ev.push({ t: 'stick', at: b.at }); moving = true; continue; }
          this.dropBall(b); this.blast(b.at, 3.7, 14); moving = true; continue;
        }
        this.ev.push({ t: 'hit', at: { ...q } });
      }
      const sp = len(v.x, v.y, v.z);
      b.slow = sp < 1.2 ? b.slow + STEP : 0;
      if (b.slow > .8 || b.age > 6 || q.z < -45) { this.ev.push({ t: 'poof', at: { ...q } }); this.dropBall(b); }
      else if (q.y > this.killY) moving = true;
    }
    this.balls = this.balls.filter(b => b.alive);
    this.calm = moving ? 0 : this.calm + STEP;
  }
  free() { this.world.free(); }
}
