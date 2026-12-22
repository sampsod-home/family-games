/* Cube coach: reads a 3x3 cube and works out the next step of the beginner method.
   Fixed colors: U yellow, D white, F green, B blue, R orange, L red (a real cube held yellow up, green front).
   State = 54 letters, one per sticker, naming the face that color belongs to. */
(function (root) {
'use strict';
const N = { U:[0,1,0], D:[0,-1,0], F:[0,0,1], B:[0,0,-1], R:[1,0,0], L:[-1,0,0] };
const FACES = 'URFDLB';
const S = [], KEY = {};
for (const f of FACES) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
  const n = N[f], ax = n.findIndex(v => v), p = [0,0,0], o = [0,1,2].filter(i => i !== ax);
  p[ax] = n[ax]; p[o[0]] = a; p[o[1]] = b;
  KEY[f + p] = S.length; S.push({ f, p });
}
const letter = v => FACES.split('').find(f => N[f].every((c, i) => c === v[i]));
const rot = { // quarter turn, counter-clockwise about the + axis
  x: ([x,y,z]) => [x,-z,y], y: ([x,y,z]) => [z,y,-x], z: ([x,y,z]) => [-y,x,z] };
const DEF = { U:['y',1,3], D:['y',-1,1], R:['x',1,3], L:['x',-1,1], F:['z',1,3], B:['z',-1,1], M:['x',0,1] };
const AX = { x:0, y:1, z:2 }, PERM = {};
for (const m in DEF) for (const [suf, q] of [['',1],['2',2],["'",3]]) {
  const [ax, layer, dir] = DEF[m], to = [];
  S.forEach((s, i) => {
    let p = s.p, n = N[s.f];
    if (p[AX[ax]] === layer) for (let j = 0; j < (dir * q) % 4; j++) { p = rot[ax](p); n = rot[ax](n); }
    to[i] = KEY[letter(n) + p];
  });
  PERM[m + suf] = to;
}
const SOLVED = S.map(s => s.f);
const move = (s, m) => { const to = PERM[m], r = new Array(54); for (let i = 0; i < 54; i++) r[to[i]] = s[i]; return r; };
const list = a => Array.isArray(a) ? a : a.trim().split(/\s+/).filter(Boolean);
const run = (s, a) => list(a).reduce(move, s);
const invert = a => list(a).slice().reverse().map(m => m.endsWith("'") ? m[0] : m.endsWith('2') ? m : m + "'");
/* k = which side faces you: 0 green, 1 orange, 2 blue, 3 red */
const RING = 'FRBL';
const absF = (f, k) => { const i = RING.indexOf(f); return i < 0 ? f : RING[(i + k) % 4]; };
const abs = (m, k) => absF(m[0], k) + m.slice(1);
const runK = (s, a, k) => run(s, list(a).map(m => abs(m, k)));
const at = (face, slot) => { const p = [0,0,0]; for (const c of slot) N[c].forEach((v, i) => p[i] += v); return KEY[face + p]; };
/* color on `face` of the piece in `slot`, both named as seen from side k */
const col = (s, face, slot, k = 0) => s[at(absF(face, k), [...slot].map(c => absF(c, k)))];
const slotK = (slot, k) => [...slot].map(c => absF(c, k)).join('');
const EDGES = ['UF','UR','UB','UL','FR','BR','BL','FL','DF','DR','DB','DL'];
const CORNERS = ['UFR','URB','UBL','ULF','DFR','DRB','DBL','DLF'];
const ok = (s, slot) => [...slot].every(f => col(s, f, slot) === f);
const petal = (s, e) => e[0] === 'U' && col(s, 'U', e) === 'D';
const petals = s => EDGES.slice(0, 4).filter(e => petal(s, e)).length;
const crossE = ['DF','DR','DB','DL'], botC = ['DFR','DRB','DBL','DLF'], midE = ['FR','BR','BL','FL'], topE = ['UF','UR','UB','UL'], topC = ['UFR','URB','UBL','ULF'];
const headlights = (s, k) => col(s, 'F', 'UFL', k) === col(s, 'F', 'UFR', k);
const bar = (s, k) => headlights(s, k) && col(s, 'F', 'UF', k) === col(s, 'F', 'UFR', k);
const K4 = [0,1,2,3];
const solved = s => s.every((c, i) => c === S[i].f);
const TEST = [
  s => crossE.every(e => ok(s, e)) || petals(s) + crossE.filter(e => ok(s, e)).length === 4,
  s => crossE.every(e => ok(s, e)),
  s => botC.every(c => ok(s, c)),
  s => midE.every(e => ok(s, e)),
  s => topE.every(e => col(s, 'U', e) === 'U'),
  s => topC.every(c => col(s, 'U', c) === 'U'),
  s => K4.every(k => headlights(s, k)),
  solved ];
/* first step not finished yet: 0..7, or 8 when solved */
const stage = s => { for (let i = 0; i < 8; i++) if (!TEST[i](s)) return i; return 8; };
const NAME = { U:'yellow', D:'white', F:'green', B:'blue', R:'orange', L:'red' };
const A = {
  trick: "R U R' U'", right: "U R U' R' U' F' U F", left: "U' L' U L U F U' F'",
  cross: "F R U R' U' F'", sune: "R U R' U R U2 R'", corners: "R' F R' B2 R F' R' B2 R2", edges: "R U' R U R U R U' R' U' R2" };
const Us = n => ['', 'U', 'U2', "U'"][n] ? [['', 'U', 'U2', "U'"][n]] : [];
const kOrder = k => [k, (k + 1) % 4, (k + 3) % 4, (k + 2) % 4];
const turnCost = (a, b) => (a === b ? 0 : (a - b + 4) % 4 === 2 ? 2 : 1);
const plan = (o, pre, alg) => Object.assign(o, { pre, alg: list(alg), moves: [...pre, ...list(alg)] });
const best = arr => arr.reduce((a, b) => !a || b.cost < a.cost ? b : a, null);

function daisy(s, k0) {
  const have = petals(s), sides = [];
  for (const f of 'FRLB') for (const x of ['', "'", '2']) sides.push(f + x);
  const lost = r => crossE.filter(e => ok(s, e) && !ok(r, e)).length;
  let b = null;
  const tryIt = (r, pre, alg) => {
    if (petals(r) <= have) return;
    for (const k of kOrder(k0)) {
      const rel = alg.map(m => abs(m, (4 - k) % 4));
      const c = alg.length * 3 + pre.length * 2 + lost(r) * 2 + turnCost(k, k0) + rel.filter(m => m[0] === 'B').length * 4 + alg.filter(m => m.endsWith('2')).length;
      if (!b || c < b.cost) b = { cost: c, k, pre, alg: rel, absAlg: alg, end: r };
    }
  };
  for (let u = 0; u < 4; u++) {
    const p = Us(u), s1 = run(s, p);
    for (const m of sides) tryIt(move(s1, m), p, [m]);
  }
  if (!b) for (let u = 0; u < 4; u++) {
    const p = Us(u), s1 = run(s, p);
    for (const m of sides) { const s2 = move(s1, m); if (petals(s2) < have) continue;
      for (let v = 0; v < 4; v++) for (const n of sides) tryIt(run(s2, [...Us(v), n]), p, [m, ...Us(v), n]); }
  }
  // which white edge became the new petal? run the moves backwards from the end to find it
  const all = [...b.pre, ...b.absAlg], back = invert(all);
  let target = null;
  for (const e of topE) if (petal(b.end, e)) {
    const mark = SOLVED.map(() => '.'); mark[at('U', e)] = 'x';
    const o = S[run(mark, back).indexOf('x')], slot = FACES.split('').filter(f => N[f].some((v, i) => v && o.p[i] === v)).join('');
    if (!(slot.includes('U') && o.f === 'U')) target = { slot, face: o.f };
  }
  const mid = !/[UD]/.test(target.slot), down = target.face === 'D';
  const name = b.alg.length > 1 ? 'White is facing sideways' : mid ? 'White edge in the middle row' : down ? 'White edge on the bottom' : 'White edge';
  let say = b.alg.length > 1 ? 'This white edge is facing sideways. First bring it to the middle row, then lift it up.' :
    mid ? 'This white edge is in the middle row. One turn lifts it up beside the yellow center.' :
    'This white edge is on the bottom. Turn its side twice to bring it all the way up.';
  if (b.pre.length) say += ' First turn the top, so you do not knock a finished petal away.';
  return plan({ k: b.k, name, say, target: [target.slot], home: [] }, b.pre, b.alg);
}
function cross(s, k0) {
  return best(topE.filter(e => petal(s, e)).map(e => {
    const c = col(s, e[1], e), k = RING.indexOf(c), n = (RING.indexOf(e[1]) - k + 4) % 4;
    const pre = Us(n), fit = !n;
    return plan({ cost: pre.length + turnCost(k, k0), k, target: [e], home: ['D' + c], name: 'Match ' + NAME[c] + ', then drop it',
      say: (fit ? `The side color is ${NAME[c]}, and it already touches the ${NAME[c]} center.` : `The side color of this petal is ${NAME[c]}. Turn the top until it touches the ${NAME[c]} center.`) + ' Then turn that side twice. White drops to the bottom.' }, pre, 'F2');
  }));
}
function corners(s, k0) {
  const opts = [];
  for (const c of topC) {
    const cols = [...c].map(f => col(s, f, c)); if (!cols.includes('D')) continue;
    const k = K4.find(q => ['F', 'R'].every(f => cols.includes(absF(f, q))));
    for (let n = 0; n < 4; n++) {
      let r = run(s, Us(n)); const got = ['U','F','R'].map(f => col(r, f, 'UFR', k));
      if (!cols.every(x => got.includes(x))) continue;
      const w = got.indexOf('D'); let reps = 0;
      while (!ok(r, slotK('DFR', k)) && reps < 6) { r = runK(r, A.trick, k); reps++; }
      const [a, b] = [absF('F', k), absF('R', k)].map(f => NAME[f]);
      opts.push(plan({ cost: reps * 2 + Us(n).length + turnCost(k, k0), k, target: [c], home: [slotK('DFR', k)], reps,
        name: ['White faces up', 'White faces the front', 'White faces the right'][w],
        say: `This corner is white, ${a} and ${b}, so it lives between the ${a} and ${b} centers. ${n ? 'Turn the top to put it right above its home. ' : 'It is right above its home. '}` +
          (reps === 1 ? 'White faces right, so do the trick once.' : `White faces ${w ? 'the front' : 'up'}, so do the trick ${reps} times. Keep going until it drops in.`) }, Us(n), Array(reps).fill(A.trick).join(' ')));
    }
  }
  if (opts.length) return best(opts);
  for (const k of kOrder(k0)) if (!ok(s, slotK('DFR', k)))
    return plan({ k, target: [slotK('DFR', k)], home: [], reps: 1, name: 'Corner stuck on the bottom', say: 'This corner is on the bottom, but it is in the wrong place or twisted. Do the trick once to pop it up to the top.' }, [], A.trick);
}
function middle(s, k0) {
  const opts = [];
  for (const e of topE) {
    const t = col(s, 'U', e), c = col(s, e[1], e); if (t === 'U' || c === 'U') continue;
    const k = RING.indexOf(c), n = (RING.indexOf(e[1]) - k + 4) % 4, right = absF('R', k) === t;
    opts.push(plan({ cost: Us(n).length + turnCost(k, k0) + (right ? 0 : .5), k, target: [e], home: [slotK(right ? 'FR' : 'FL', k)], name: right ? 'It goes to the right' : 'It goes to the left',
      say: `${n ? `The side color is ${NAME[c]}. Turn the top until it touches the ${NAME[c]} center.` : `The side color is ${NAME[c]}, and it already touches the ${NAME[c]} center.`} The color on top is ${NAME[t]}, and ${NAME[t]} is on the ${right ? 'right' : 'left'}, so send it ${right ? 'right' : 'left'}.` }, Us(n), right ? A.right : A.left));
  }
  if (opts.length) return best(opts);
  for (const k of kOrder(k0)) if (!ok(s, slotK('FR', k)))
    return plan({ k, target: [slotK('FR', k)], home: [], name: 'Edge stuck in the middle', say: 'No edge on top can go down now, but this one is wrong. Do the right trick once to pop it out.' }, [], A.right);
}
const spin = (s, k, test) => K4.find(n => test(run(s, Us(n))));
function yCross(s, k) {
  const up = q => ['F','R','B','L'].filter(f => col(q, 'U', 'U' + f, k) === 'U').join('');
  const u = up(s), T = { target: topE.filter(e => col(s, 'U', e) !== 'U'), home: [], k };
  if (!u) return plan({ ...T, name: 'Only a dot', say: 'You see only the yellow center. Hold it any way you like and do the trick.' }, [], A.cross);
  if (u === 'FB' || u === 'RL') { const n = spin(s, k, q => up(q) === 'RL');
    return plan({ ...T, name: 'A line', say: `You see a yellow line. ${n ? 'Turn the top so the line goes left to right' : 'It already goes left to right'}, then do the trick.` }, Us(n), A.cross); }
  const n = spin(s, k, q => up(q) === 'BL');
  return plan({ ...T, name: 'An L shape', say: `You see a yellow L. ${n ? 'Turn the top so' : 'Good:'} the L points to the back and the left, then do the trick.` }, Us(n), A.cross);
}
function yFace(s, k) {
  const c = topC.filter(x => col(s, 'U', x) === 'U').length;
  const n = spin(s, k, q => col(q, c === 0 ? 'L' : c === 1 ? 'U' : 'F', 'UFL', k) === 'U');
  const turn = n ? 'Turn the top until' : 'Good:';
  return plan({ k, home: [], target: topC.filter(x => col(s, 'U', x) !== 'U'), name: ['No yellow corners up', 'One yellow corner up (the fish)', 'Two yellow corners up'][c],
    say: c === 1 ? `This shape is the fish. ${turn} the yellow corner is at the front left. Then do the trick.` :
      `Look at the front left corner. ${turn} its yellow is on the ${c ? 'front' : 'left'} side. Then do the trick.` }, Us(n), A.sune);
}
function yCorners(s, k) {
  const q = K4.filter(i => headlights(s, i));
  if (!q.length) return plan({ k, home: [], target: topC, name: 'No matching corners', say: 'No side has two top corners with the same color. Do the trick from any side.' }, [], A.corners);
  const n = spin(s, k, r => headlights(r, (k + 2) % 4));
  return plan({ k, home: [], target: topC, name: 'One matching pair', say: `One side has two top corners of the same color. ${n ? 'Turn the top until that side is at the back' : 'That side is already at the back'}, then do the trick.` }, Us(n), A.corners);
}
function yEdges(s, k) {
  const done = K4.filter(i => bar(s, i));
  if (done.length === 4) { const n = spin(s, k, solved); return plan({ k, home: [], target: [], name: 'One last turn', say: 'Everything matches. Turn the top until all the sides line up!' }, Us(n), ''); }
  if (!done.length) return plan({ k, home: [], target: topE, name: 'No finished side', say: 'No side is finished on top yet. Do the trick from any side.' }, [], A.edges);
  const n = spin(s, k, r => bar(r, (k + 2) % 4));
  return plan({ k, home: [], target: topE.filter(e => !bar(s, RING.indexOf(e[1]))), name: 'One finished side', say: `One side is all one color. ${n ? 'Turn the top until that side is at the back' : 'It is already at the back'}, then do the trick. You may need it twice.` }, Us(n), A.edges);
}
const STEP = [daisy, cross, corners, middle, yCross, yFace, yCorners, yEdges];
/* next piece of advice, seen from side k: {stage,k,name,say,pre,alg,moves,target,home} or null when solved */
function advise(s, k = 0) { const g = stage(s); return g > 7 ? null : Object.assign({ stage: g }, STEP[g](s, k)); }
function scramble(n = 20) {
  const o = []; const opp = { U:'D', D:'U', R:'L', L:'R', F:'B', B:'F' };
  while (o.length < n) { const f = FACES[Math.random() * 6 | 0], a = o[o.length - 1], b = o[o.length - 2];
    if (a && (a[0] === f || (b && a[0] === opp[f] && b[0] === f))) continue;
    o.push(f + ['', "'", '2'][Math.random() * 3 | 0]); }
  return o;
}
/* random cube where every step before g is finished and step g is not */
function practice(g) {
  for (;;) { let s = run(SOLVED, scramble(25)), a, i = 0;
    while (stage(s) < g && i++ < 60) { a = advise(s, 0); s = runK(s, a.moves, a.k); }
    if (stage(s) === g) return s; }
}
/* check a painted cube. Returns null if good, or a plain-words problem */
function check(s) {
  const n = {}; for (const c of s) n[c] = (n[c] || 0) + 1;
  for (const f of FACES) if (n[f] !== 9) return `There are ${n[f] || 0} ${NAME[f]} stickers, but there should be 9. Check the ${NAME[f]} ones.`;
  const seen = {}, id = {}; let twist = 0, flip = 0; const cp = [], ep = [];
  const sort = a => [...a].sort().join('');
  const CC = ['UFR','URB','UBL','ULF','DRF','DBR','DLB','DFL']; // all listed the same way round
  CC.forEach((c, i) => id[sort(c)] = i); EDGES.forEach((c, i) => id[sort(c)] = i);
  const say = c => [...c].map(f => NAME[f]).join(', ');
  for (const [L, P] of [[CC, cp], [EDGES, ep]]) for (const slot of L) {
    const c = [...slot].map(f => col(s, f, slot)), key = sort(c);
    if (id[key] === undefined) return `One ${c.length === 3 ? 'corner' : 'edge'} has the colors ${say(c)}. A real cube has no piece like that. Look at the ${say(slot)} sides.`;
    if (seen[key]) return `The ${say(c)} piece is there twice. Check those stickers again.`;
    seen[key] = 1; P.push(id[key]);
    if (c.length === 3) {
      const home = CC[id[key]], t = c.findIndex(x => x === 'U' || x === 'D'); twist += t;
      if (home[1] !== c[(t + 1) % 3]) return `The ${say(c)} corner has two colors swapped. Check it again.`;
    } else { const home = EDGES[id[key]]; flip += c[0] === home[0] ? 0 : 1; }
  }
  const par = p => { let x = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) x ^= p[i] > p[j]; return x; };
  if (twist % 3) return 'The colors are all there, but one corner is twisted. Check the corners. If they are right, a corner on the real cube got twisted by hand.';
  if (flip % 2) return 'The colors are all there, but one edge is flipped. Check the edges again.';
  if (par(cp) !== par(ep)) return 'The colors are all there, but two pieces are swapped. Check the stickers again.';
  return null;
}
const api = { index: (f, p) => KEY[f + p], S, N, FACES, SOLVED, RING, EDGES, CORNERS, NAME, A, TEST, PERM, move, run, runK, abs, absF, invert, list, col, at, slotK, ok, stage, advise, scramble, practice, check, solved, letter, headlights, bar };
if (typeof module !== 'undefined') module.exports = api; else root.Coach = api;
})(this);
