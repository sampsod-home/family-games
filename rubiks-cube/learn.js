/* Lessons, live coach, real-cube helper, speed tricks and timer for the Rubik's Cube game. */
(() => {
'use strict';
const C = window.Coach, App = window.CubeApp, $ = (q, e = document) => e.querySelector(q);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const same = (a, b) => a.every((x, i) => x === b[i]);

// ---------- progress (kept on this device) ----------
const KEY = 'rubiks-learn';
let P = { stars: {}, cases: {}, real: [], screen: [], voice: false };
try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

// ---------- small pictures ----------
const COL = { U:'#ffd500', D:'#f4f4f4', F:'#19a155', B:'#2f6ff0', R:'#ff7a10', L:'#d0252f', x:'#4d5676' };
const poly = (pts, c) => `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join()).join(' ')}" fill="${c}" stroke="#0b0e1a" stroke-width="3" stroke-linejoin="round"/>`;
function iso(s, keep) { // corner view; keep(slotFaces) => colored, others gray
  const u = 15.5, X = [u, u * .52], Z = [-u, u * .52], Y = [0, u * 1.04], o = [50, 5]; let h = '';
  const at = (a, b, c) => [o[0] + X[0]*a + Z[0]*b + Y[0]*c, o[1] + X[1]*a + Z[1]*b + Y[1]*c];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (const [f, p, q] of [
    ['U', [i-1, 1, j-1], [at(i,j,0), at(i+1,j,0), at(i+1,j+1,0), at(i,j+1,0)]],
    ['F', [i-1, 1-j, 1], [at(i,3,j), at(i+1,3,j), at(i+1,3,j+1), at(i,3,j+1)]],
    ['R', [1, 1-j, i-1], [at(3,i,j), at(3,i+1,j), at(3,i+1,j+1), at(3,i,j+1)]]]) {
    const slot = C.FACES.split('').filter(g => C.N[g].some((n, k) => n && n === p[k]));
    const home = slot.map(g => s[C.index(g, p)]).join('');
    h += poly(q, !keep || keep(home) ? COL[s[C.index(f, p)]] : COL.x);
  }
  return `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${h}</svg>`;
}
function top(s, mode) { // looking straight down. mode: 'edges' | 'yellow' | 'sides'
  let h = ''; const r = (x, y, w, z, c) => `<rect x="${x}" y="${y}" width="${w}" height="${z}" rx="3" fill="${c}"/>`;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const c = s[C.index('U', [i, 1, j])], hide = mode === 'edges' && i && j;
    h += r(17 + (i+1)*22.5, 17 + (j+1)*22.5, 21, 21, c === 'U' && !hide ? COL.U : COL.x);
  }
  if (mode !== 'edges') for (let i = -1; i <= 1; i++) for (const [f, p, b] of [['F',[i,1,1],[17+(i+1)*22.5,87,21,9]],['B',[i,1,-1],[17+(i+1)*22.5,4,21,9]],['R',[1,1,i],[87,17+(i+1)*22.5,9,21]],['L',[-1,1,i],[4,17+(i+1)*22.5,9,21]]]) {
    const c = s[C.index(f, p)]; h += r(...b, mode === 'yellow' ? (c === 'U' ? COL.U : '#39415f') : COL[c]);
  }
  return `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${h}</svg>`;
}
const from = a => C.run(C.SOLVED, C.invert(a));
const ICON = { x:'<path d="M5 5l14 14M19 5L5 19"/>', back:'<path d="M15 4l-8 8 8 8"/>', say:'<path d="M4 9v6h4l5 4V5L8 9H4zM17 8.5a5 5 0 010 7"/>', eye:'<path d="M12 4v12M6 11l6 6 6-6"/>' };
const sq = (icon, label, fn) => { const b = el('button', 'sq', `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`); b.setAttribute('aria-label', label); b.title = label; b.onclick = fn; return b; };
const btn = (text, fn, cls = '') => { const b = el('button', 'b ' + cls); b.textContent = text; b.onclick = fn; return b; };

// ---------- words for each turn ----------
const WORDS = { R:['Right side up','Right side down'], L:['Left side down','Left side up'], U:['Top row to the left','Top row to the right'], D:['Bottom row to the right','Bottom row to the left'],
  F:['Front side, turn it right like a clock','Front side, turn it left, backwards'], B:['Back side: right edge goes up','Back side: right edge goes down'] };
const words = m => WORDS[m[0]][m.endsWith("'") ? 1 : 0] + (m.endsWith('2') ? ', two times' : '');
const Cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- the lessons ----------
const white = h => h.includes('D');
const KEEP = [ h => h.length < 2 || (white(h) && h.length === 2), h => h.length < 2 || (white(h) && h.length === 2), h => h.length < 2 || white(h),
  h => !(h.includes('U') && h.length > 1), h => h.length < 3 || white(h), null, null, null ];
const goalOf = [C.run(C.SOLVED, 'F2 R2 B2 L2')];
const sees = (l, svg) => ({ l, svg });
const STEPS = [
  { t:'Make a daisy', s:'4 white petals around yellow', goal:'Put the 4 white edges around the yellow center. It looks like a daisy!',
    idea:'An edge has 2 colors. Look for the white ones. Most need only one turn to reach the top.', tip:'Before you lift an edge, check the spot above it. If a petal is there, turn the top first.' },
  { t:'White cross', s:'Drop each petal to the bottom', goal:'Move each petal down to make a white cross on the bottom. The side colors must match the centers.', trick:'F2',
    idea:'Look at the side color of a petal. Turn the top until that color touches its own center. Then turn that side two times.', tip:'Centers never move. The center tells you the color of the whole side.' },
  { t:'White corners', s:'One easy 4-turn trick', goal:'Put the 4 white corners in. Then the bottom layer is done.', trick: C.A.trick,
    idea:'Put a white corner right above its home. Then do this trick until it drops in. It takes 1, 3 or 5 times.', tip:'Say it out loud: up, left, down, right. Your fingers will remember it.',
    look:() => [["R U R' U'",'White on the right: 1 time'],["R U R' U' R U R' U' R U R' U'",'White on top: 3 times'],["R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",'White in front: 5 times']].map(([a, l]) => sees(l, iso(from(a), h => h === 'D' || h.length < 2 || h.split('').sort().join('') === 'DFR'))) },
  { t:'Middle row', s:'Send edges right or left', goal:'Fill the 4 edges in the middle row. Then two layers are done!', trick: C.A.right, trick2: C.A.left,
    idea:'Find a top edge with no yellow. Match its side color to a center. Then look at its top color. Does it live on the right or on the left?', tip:'Both tricks start by moving the edge away from its home. That is right!',
    look:() => [[C.A.right,'Goes to the right'],[C.A.left,'Goes to the left']].map(([a, l]) => { const s = from(a); return sees(l, iso(s, h => h.length < 2 || white(h) || (!h.includes('U') && h.length === 2))); }) },
  { t:'Yellow cross', s:'Dot, L or line', goal:'Make a yellow cross on top. Corners do not matter yet.', trick: C.A.cross,
    idea:'Look only at the yellow edges on top. You see a dot, an L or a line. Hold it as in the picture, then do the trick.', tip:'A dot needs the trick 3 times, an L 2 times, and a line 1 time.',
    look:() => [["F R U R' U' F' U2 F U R U' R' F'",'Dot'],["F U R U' R' F'",'L: back and left'],[C.A.cross,'Line: left to right']].map(([a, l], i) => sees(l, top(i === 1 ? C.run(from(a), 'U2') : from(a), 'edges'))) },
  { t:'Yellow face', s:'The fish trick', goal:'Make the whole top yellow.', trick: C.A.sune,
    idea:'Count the yellow corners on top. Turn the top until it looks like a picture here. Then do the trick. Do it again until all the top is yellow.', tip:'With 1 yellow corner up, you see a fish. Its head points to the front left.',
    look:() => { const f = [[0, 'No corners: yellow on the left'], [1, 'Fish: head at front left'], [2, 'Two corners: yellow in front']], out = [];
      const ex = { 0:"R U R' U R U' R' U R U2 R'", 1:C.A.sune, 2:"R2 D R' U2 R D' R' U2 R'" };
      for (const [n, l] of f) { let s = from(ex[n]); const a = C.advise(s, 0); s = C.run(s, a.pre); out.push(sees(l, top(s, 'yellow'))); } return out; } },
  { t:'Place the corners', s:'Find two that match', goal:'Put the top corners in the right places.', trick: C.A.corners,
    idea:'Look at the top corners from each side. Find a side where both corners have the same color. Put that side at the back. Then do the trick.', tip:'No matching pair? Do the trick from any side. Then you will find one.',
    look:() => [sees('Matching pair at the back', top(C.run(from(C.A.corners), C.advise(from(C.A.corners), 0).pre), 'sides'))] },
  { t:'Last edges', s:'Finish the cube!', goal:'Move the last edges. Then the cube is solved!', trick: C.A.edges,
    idea:'Look for a side that is all one color. Put it at the back. Then do the trick, one or two times.', tip:'No finished side? Do the trick from any side first. At the end, you may need to turn the top once.',
    look:() => [sees('Finished side at the back', top(C.run(from(C.A.edges), C.advise(from(C.A.edges), 0).pre), 'sides'))] },
];
STEPS.forEach((x, i) => { x.id = 's' + i; x.g = i; });
const LESSONS = [{ id:'pieces', t:'Meet the pieces', s:'Centers, edges and corners' }, { id:'moves', t:'The turning letters', s:'R, U, F and friends' }, ...STEPS];
const pic = x => x.id === 'pieces' ? iso(C.SOLVED, h => h.length === 1) : x.id === 'moves' ? iso(C.run(C.SOLVED, 'R')) :
  [() => iso(goalOf[0], KEEP[0]), () => iso(C.SOLVED, h => h.length < 2 || (white(h) && h.length < 3)), () => iso(C.SOLVED, h => h.length < 2 || white(h)), () => iso(C.SOLVED, KEEP[3]), () => top(C.SOLVED, 'edges'), () => top(C.SOLVED, 'yellow'), () => iso(C.SOLVED, h => h.length !== 2 || !h.includes('U')), () => iso(C.SOLVED)][x.g]();

// ---------- faster tricks ----------
const f2l = s => C.TEST[1](s) && C.TEST[2](s) && C.TEST[3](s), barsOk = s => C.stage(s) >= 7 && [0,1,2,3].every(k => C.bar(s, k));
const pairKeep = h => h.length < 2 || !h.includes('U');
const FAST = [
  { id:'pairs', t:'Corner and edge together', s:'Fill two layers at once', big:'This is the biggest time saver. You put a white corner and its middle edge in at the same time. So steps 3 and 4 become one step. After these, try to find your own ways.', done:f2l, pic:s => iso(s, pairKeep), keep:pairKeep, mark:1,
    c:[["R U R'",'Apart, white on the right'],["F' U' F",'Apart, white in front'],["U R U' R'",'Stuck together, right hand'],["U' F' U F",'Stuck together, left hand'],["R U2 R' U' R U R'",'White on top, right hand'],["U R U2 R' U R U' R'",'White on top, longer one']] },
  { id:'fcross', t:'Yellow cross in one go', s:'3 shapes', big:'No more repeating. Each shape has its own trick, so you always finish the cross the first time.', done:s => C.stage(s) > 4, pic:s => top(s, 'edges'), keep:KEEP[4],
    c:[[C.A.cross,'Line'],["F U R U' R' F'",'L shape'],["F R U R' U' F' U2 F U R U' R' F'",'Dot: line trick, then L trick']] },
  { id:'fface', t:'Yellow face in one go', s:'7 shapes', big:'Learn one shape at a time. You already know the first one! Learn the next when this one feels easy.', done:s => C.stage(s) > 5, pic:s => top(s, 'yellow'),
    c:[[C.A.sune,'Fish'],["R U2 R' U' R U' R'",'Backwards fish'],["R U R' U R U' R' U R U2 R'",'Two pairs'],["R U2 R2 U' R2 U' R2 U2 R",'Pi'],["R2 D R' U2 R D' R' U2 R'",'Headlights'],["R' F' L F R F' L' F",'T shape'],["F' L F R' F' L' F R",'Bow tie']] },
  { id:'fcorn', t:'Corners in one go', s:'2 tricks', big:'These swap two corners. If one side has a matching pair, put it on the left and use Neighbors. If there is no pair, use Across.', done:s => C.stage(s) > 6, pic:s => top(s, 'sides'),
    c:[["R U R' U' R' F R2 U' R' U' R U R' F'",'Neighbors'],["F R U' R' U' R U R' F' R U R' U' R' F R F'",'Across']] },
  { id:'fedge', t:'Last edges in one go', s:'4 tricks', big:'After this you know a real speed method. People call it 2-look CFOP. Many kids get under one minute with it.', done:barsOk, pic:s => top(s, 'sides'),
    c:[[C.A.edges,'Three edges, one way'],["R2 U R U R' U' R' U' R' U R'",'Three edges, other way'],["R2 U2 R U2 R2 U2 R2 U2 R U2 R2",'Swap across'],["R' U' R U' R U R U' R' U R U R2 U' R' U2",'Swap neighbors']] },
];
for (const f of FAST) f.c = f.c.map(([a, l], i) => ({ id: f.id + i, a, l, f, s: from(a) }));
const RACE = { id:'race', t:'Fast fingers', s:'The trick 6 times: a race!', a: Array(6).fill(C.A.trick).join(' ') };

// ---------- the panel ----------
const panel = el('div'); panel.id = 'learn'; document.body.append(panel);
const title = el('h2'), pips = el('div', 'pips'), body = el('div', 'l-body'), foot = el('div', 'l-foot'), topbar = el('div', 'l-top');
let onExit = null, spoken = '';
const voice = sq('say', 'Read to me', () => { P.voice = !P.voice; save(); voice.setAttribute('aria-pressed', P.voice); P.voice ? talk(spoken, true) : speechSynthesis && speechSynthesis.cancel(); });
voice.setAttribute('aria-pressed', P.voice); if (!('speechSynthesis' in window)) voice.hidden = true;
let under = false; const peek = sq('eye', 'Look underneath', () => { under = !under; peek.setAttribute('aria-pressed', under); App.face(App.view(), under ? 2.15 : undefined); });
topbar.append(sq('back', 'Back to lessons', () => onExit ? onExit() : exit()), title, peek, voice); panel.append(topbar, pips, body, foot);
function talk(text, force) { spoken = text; if (!P.voice || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ' ')); u.rate = .95; u.lang = 'en-US'; speechSynthesis.speak(u); }
const setPips = (n, i, done = i) => { pips.innerHTML = ''; for (let j = 0; j < n; j++) pips.append(el('i', j < done ? 'on' : j === i ? 'cur' : '')); };
const show = (nodes, buttons) => { body.replaceChildren(...nodes.filter(Boolean)); foot.replaceChildren(...buttons.filter(Boolean)); body.scrollTop = 0; };
function look(k, ms) { under = false; peek.setAttribute('aria-pressed', false); App.face(k, undefined, ms); }
const nowBox = (m, text, cls = '') => el('div', 'now ' + cls, (m ? `<b>${m.replace("'", '′')}</b>` : '') + `<span>${text}</span>`);
const chips = (moves, idx) => { const d = el('div', 'chips'); moves.forEach((m, i) => { const c = el('span', i < idx ? 'd' : i === idx ? 'n' : ''); c.textContent = m.replace("'", '′'); d.append(c); }); return d; };
const para = (t, c) => el('p', c, t);
let run = 0; // changes whenever the screen changes, so old animations stop
function clear() { run++; App.onMove = App.onTap = App.onOrbit = App.onMiddle = null; App.locked = false; App.arrow(null); App.mark(); App.dim(null); onExit = null; }
function exit() { clear(); App.leave(); openHub(); }
function start() { closeSheets(); App.enter(); App.fit(); clear(); }

// ---------- the guide: follows every turn he makes ----------
/* o: title, advise(s,k), done(s,count), stable(s,plan), help 1 (every turn) | 2 (trick only) | 3 (on your own), keep(h), goal, onDone, real */
function guide(o) {
  clear(); const id = run;
  let plan = null, S = [], idx = 0, half = null, hist = [], count = 0, showArrow = o.help === 1, showPlan = o.help < 3, hinted = false, off = [], last = App.state(), note = '', over = false, t0 = 0, busy = false;
  const api = { cube: () => last, get plan() { return plan; }, get idx() { return idx; }, step };
  function replan() {
    plan = o.advise(last, App.view()); idx = 0; half = null; off = []; hist = [];
    if (!plan) return;
    plan.absm = plan.moves.map(m => C.abs(m, plan.k)); S = [last]; for (const m of plan.absm) S.push(C.move(S[S.length - 1], m));
    if (o.help !== 1) { showArrow = false; } if (o.help === 3) showPlan = false;
    if (showPlan && App.view() !== plan.k) look(plan.k);
  }
  const keepFn = () => o.keep && o.keep(plan);
  function render() {
    if (id !== run) return;
    title.textContent = o.title(plan); if (o.pips) o.pips(plan);
    App.dim(keepFn() || null);
    const cur = plan && plan.moves[idx], nodes = [], bs = [];
    const undoM = off.length ? C.invert([off[off.length - 1]])[0] : null, k = App.view();
    if (undoM) { const u = C.abs(undoM, (4 - k) % 4); App.arrow(u, k); App.mark(); }
    else { App.arrow(showPlan && showArrow && cur ? cur : null, plan ? plan.k : 0);
      showPlan && plan ? App.mark(idx <= plan.pre.length ? targetNow() : [], plan.home) : App.mark(); }
    if (undoM) {
      const u = C.abs(undoM, (4 - k) % 4);
      nodes.push(nowBox(u, 'Oops, a different turn! Take it back. ' + words(u) + '.', 'oops'));
      bs.push(btn('Take it back for me', () => step(undoM), 'main'), btn('Plan again from here', () => { replanAnywhere(); }));
    } else if (showPlan && plan) {
      nodes.push(el('h3', '', plan.name), para(plan.say));
      if (cur && (showArrow)) nodes.push(nowBox(cur, words(cur) + (half ? '. One more time!' : '')));
      nodes.push(chips(plan.moves, idx));
      if (o.real) bs.push(btn('I did it. Next turn', () => step(plan.absm[idx]), 'main wide'), btn('Go back one turn', back), btn('Start again', o.restart));
      else { bs.push(btn(showArrow ? 'Do this turn for me' : 'Show me the arrows', () => showArrow ? step(half ? half : plan.absm[idx]) : (showArrow = true, hinted = true, render()), showArrow ? '' : ''), btn('Watch the trick', watch)); }
      if (App.view() !== plan.k) bs.unshift(btn(`Face the ${C.NAME[C.RING[plan.k]]} side again`, () => { look(plan.k); setTimeout(render, 600); }, 'main wide'));
    } else {
      nodes.push(el('h3', '', o.goalTitle || 'Your turn!'), para(o.goal));
      if (note) nodes.push(para(note, 'sm'));
      bs.push(btn('Give me a hint', () => { hinted = true; hintNow(); }), btn('New cube', o.restart));
      if (hist.length && !o.stable(last, plan)) bs.push(btn('Go back to the last good spot', rewind, 'wide'));
    }
    if (o.extra) nodes.push(...o.extra(plan));
    show(nodes, bs);
    const key = plan && showPlan && !undoM ? (idx === 0 && !half ? plan.name + '. ' + plan.say + ' ' : '') + (showArrow && cur ? words(cur) : '') : undoM ? 'Oops. Take it back.' : o.goal;
    if (key !== spoken) talk(key);
  }
  function targetNow() { // the piece moves when the top turns, so find where it is now
    if (!plan.target.length) return []; const back = C.invert(plan.absm.slice(0, idx)), out = [];
    for (const slot of plan.target) { const mark = C.SOLVED.map(() => '.'); mark[C.at(slot[0], slot)] = 'x'; const i = C.run(mark, plan.absm.slice(0, idx)).indexOf('x'), p = C.S[i].p;
      out.push(C.FACES.split('').filter(f => C.N[f].some((n, j) => n && n === p[j])).join('')); }
    return out;
  }
  function replanAnywhere() { off = []; hist = []; o.reset && o.reset(last); replan(); showPlan = true; render(); }
  function hintNow() {
    if (o.stable(last, plan)) { replan(); showPlan = true; showArrow = false; if (App.view() !== plan.k) look(plan.k); render(); }
    else { note = 'You are in the middle of a trick. Finish it, or go back to the last good spot.'; render(); }
  }
  async function rewind() { while (hist.length && !o.stable(last, plan) && id === run) await step(C.invert([hist[hist.length - 1]])[0], true); note = ''; render(); }
  async function back() { if (idx > 0) { const m = C.invert([plan.absm[idx - 1]])[0]; busy = true; await App.turn(m); busy = false; idx--; last = App.state(); hist.pop(); render(); } else if (o.prev && o.prev.length) { const p = o.prev.pop(); App.setState(p.s); last = App.state(); replan(); render(); } }
  async function step(m) { if (busy || over || id !== run || App.isBusy()) return; busy = true; App.locked = true; await App.turn(m, 360); App.locked = false; busy = false; if (id === run) moved(m, true); }
  async function watch() { if (busy || over) return; hinted = true; const n = plan; for (; plan === n && idx < n.moves.length && id === run && !over;) { await step(half || n.absm[idx]); if (off.length) return; await sleep(170); } }
  function moved(m, auto) {
    if (id !== run || over) return; if (!t0) t0 = performance.now();
    last = App.state(); count++; note = '';
    if (hist.length && hist[hist.length - 1] === C.invert([m])[0]) hist.pop(); else hist.push(m);
    if (o.done(last, count)) return finish();
    if (plan) {
      const want = plan.absm[idx], base = half ? C.move(S[idx], half) : S[idx];
      if (same(last, S[idx + 1])) { idx++; half = null; off = []; }
      else if (!off.length && !half && want.endsWith('2') && m[0] === want[0] && !m.endsWith('2')) half = m;
      else if (same(last, base)) off = [];
      else if (half && same(last, S[idx])) { half = null; off = []; }
      else if (o.stable(last, plan)) { replan(); return render(); }
      else if (showPlan) { if (off.length && off[off.length - 1] === C.invert([m])[0]) off.pop(); else off.push(m); }
      if (idx >= plan.moves.length) { if (o.prev) o.prev.push({ s: S[0] }); replan(); }
    }
    if (hist.length && o.stable(last, plan)) hist = o.help === 3 ? [] : hist;
    render();
  }
  function finish() { over = true; App.arrow(null); App.mark(); App.dim(null); App.locked = true; o.onDone({ hinted: hinted, ms: performance.now() - t0, count }); }
  App.onMove = m => moved(m); App.onOrbit = () => render();
  App.onMiddle = () => { note = ''; show([nowBox('', 'The middle row does not turn in lessons. Swipe near an edge of the cube.', 'oops')], [btn('OK', render, 'main wide')]); };
  look(0, 500); replan(); render(); return api;
}

// ---------- lessons 3 to 10: idea, then three rounds that need less and less help ----------
const starsRow = n => `<span class="stars" aria-label="${n} of 3 stars">${[0,1,2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const award = (id, n) => { P.stars[id] = Math.max(P.stars[id] || 0, n); save(); };
function openStep(x) {
  start(); const id = run; App.locked = true; title.textContent = `${LESSONS.indexOf(x) + 1}. ${x.t}`; setPips(4, 0);
  App.setState(x.g === 0 ? goalOf[0] : C.SOLVED); App.dim(x.g === 0 ? KEEP[0] : [null, h => h.length < 2 || (white(h) && h.length < 3), h => h.length < 2 || white(h), KEEP[3], h => h.length < 3 || white(h)][x.g] || null);
  look(0); if (x.g === 1 || x.g === 2) App.face(0, 2.0, 900);
  const nodes = [el('h3', '', x.goal), para(x.idea)];
  if (x.look) { const d = el('div', 'shapes'); for (const q of x.look()) d.append(el('figure', '', q.svg + q.l)); nodes.push(d); }
  if (x.trick) { nodes.push(para('<strong>The trick</strong>' + (x.trick2 ? ' to go right' : ''), 'sm'), chips(C.list(x.trick), -1)); if (x.trick2) nodes.push(para('The same trick to go left', 'sm'), chips(C.list(x.trick2), -1)); }
  nodes.push(para(x.tip, 'sm'));
  const got = P.stars[x.id] || 0;
  show(nodes, [btn(got ? 'Practice with arrows' : 'Try it with me', () => round(x, 1), got ? '' : 'main wide'), got > 0 && btn(got > 1 ? 'On my own' : 'Try with less help', () => round(x, Math.min(3, got + 1)), 'main')]);
  talk(x.goal + ' ' + x.idea);
}
const HELP = ['', 'With arrows', 'You do the trick', 'On your own'];
function round(x, h) {
  App.locked = false; App.setState(C.practice(x.g)); let floor = x.g;
  guide({ help: h, title: () => `${x.t}: ${HELP[h].toLowerCase()}`, pips: () => setPips(4, h), keep: () => KEEP[x.g],
    advise: (s, k) => C.stage(s) < 8 && C.stage(s) <= x.g ? C.advise(s, k) : null, done: s => C.stage(s) > x.g, stable: s => C.stage(s) >= floor, reset: s => { floor = Math.min(floor, C.stage(s)); },
    goal: x.goal, restart: () => round(x, h),
    onDone: r => { const clean = h < 3 || !r.hinted; award(x.id, clean ? h : 2); App.cheer(h === 3 && clean); setPips(4, h, h + 1);
      const last = LESSONS.indexOf(x) === LESSONS.length - 1, nx = LESSONS[LESSONS.indexOf(x) + 1];
      show([nowBox('', h < 3 ? 'You did it!' : clean ? 'All by yourself!' : 'You did it, with a hint.', 'win'), para(h === 1 ? 'Now a new cube. You get the trick, but no arrows.' : h === 2 ? 'Next, a new cube with no help. You can ask for a hint.' : clean ? (last ? 'You know every step. You can solve a whole cube now!' : `You know this step. Next: ${nx.t.toLowerCase()}.`) : 'Try one more without a hint to get the last star.'), el('div', '', starsRow(P.stars[x.id]))],
        [h < 3 ? btn('Next cube', () => round(x, h + 1), 'main wide') : clean ? btn(last ? 'Solve a whole cube' : 'Next lesson', () => last ? solve(1) : openLesson(nx), 'main wide') : btn('Try again', () => round(x, 3), 'main wide'), btn('One more like this', () => round(x, h)), btn('All lessons', exit)]);
      talk(h < 3 ? 'You did it!' : 'You did it, all by yourself!'); } });
}

// ---------- lesson 1: pieces ----------
function openPieces() {
  start(); App.setState(C.SOLVED); look(0); title.textContent = '1. Meet the pieces';
  const Q = [[1,'center','Centers have 1 color. They never move, so a center tells you the color of its side.','Tap a center.'],[2,'edge','Edges have 2 colors. There are 12 of them.','Tap an edge.'],[3,'corner','Corners have 3 colors. There are 8 of them.','Tap a corner.'],
    [2,'edge','Now a harder one. You can drag around the cube to spin it.','Find the edge with yellow and red.','UL'],[3,'corner','White is on the bottom. Use the arrow button to look underneath.','Find the corner with white, green and orange.','DFR']];
  let i = 0; const next = msg => { if (i >= Q.length) { award('pieces', 3); App.cheer(); App.dim(null); App.onTap = null; setPips(Q.length, i); show([nowBox('', 'You know all the pieces!', 'win'), para('A cube has 6 centers, 12 edges and 8 corners. You solve it piece by piece, not sticker by sticker.')], [btn('Next lesson', () => openLesson(LESSONS[1]), 'main wide')]); return; }
    const [n, name, fact, ask, exact] = Q[i]; setPips(Q.length, i); App.dim(exact ? null : h => h.length === n);
    show([msg, el('h3', '', ask), para(fact)], []); talk(ask + ' ' + fact);
    App.onTap = hit => { const h = App.pieceAt(hit), good = exact ? [...h].sort().join('') === [...exact].sort().join('') : h.length === n;
      if (good) { i++; next(nowBox('', 'Yes!', 'win')); } else next(nowBox('', `That is ${['', 'a center', 'an edge', 'a corner'][h.length]}${exact ? ' with ' + [...h].map(f => C.NAME[f]).join(' and ') : ''}. Try again.`, 'oops')); }; };
  App.onMove = async m => { App.locked = true; await sleep(120); await App.turn(C.invert([m])[0], 200); App.locked = false; };
  next();
}

// ---------- lesson 2: turning letters ----------
function openMoves() {
  start(); title.textContent = '2. The turning letters';
  const A = ['R',"R'",'U',"U'",'F',"F'",'L',"L'",'D',"D'",'R2'], quiz = ["R'",'U','F',"U'",'L',"R",'D',"F'"]; let phase = 0, i = 0, half = null, msg = null, help = false;
  const intro = () => { App.setState(C.SOLVED); look(0); setPips(3, 0); App.locked = true; show([el('h3', '', 'Each side has a letter'), para('<strong>R</strong> is right, <strong>L</strong> is left, <strong>U</strong> is up (the top), <strong>D</strong> is down (the bottom), <strong>F</strong> is front and <strong>B</strong> is back.'), para('A letter alone means: turn that side like a clock. A small mark, as in <strong>R′</strong>, means turn it the other way. A <strong>2</strong> means turn it two times.'), para('People all over the world use these letters.', 'sm')], [btn('Try the turns', () => { phase = 1; i = 0; ask(); }, 'main wide')]); talk('Each side has a letter.'); };
  const ask = () => {
    const L = phase === 1 ? A : quiz; App.locked = false;
    if (i >= L.length) { award('moves', phase === 1 ? 2 : 3); App.arrow(null); App.cheer(); App.locked = true; msg = null;
      if (phase === 1) { setPips(3, 2); show([nowBox('', 'Great turning!', 'win'), para('Now a small quiz. You see only the letter, no arrow.')], [btn('Start the quiz', () => { phase = 2; i = 0; App.setState(C.SOLVED); ask(); }, 'main wide')]); }
      else { setPips(3, 3); show([nowBox('', 'You can read cube letters!', 'win'), para('Now you can follow any cube trick.')], [btn('Next lesson', () => openLesson(LESSONS[2]), 'main wide')]); }
      return; }
    setPips(3, phase); const m = L[i], k = App.view(); App.arrow(phase === 1 || help ? m : null, k);
    show([msg, nowBox(m, phase === 1 || help ? words(m) + (half ? '. One more time!' : '') : 'Do this turn!'), para(`${i + 1} of ${L.length}`, 'sm')], [btn('Do it for me', async () => { if (App.isBusy()) return; const r = run; App.locked = true; await App.turn(C.abs(half || m, half ? 0 : k)); if (r === run) got(half || C.abs(m, k)); }, 'wide')]);
    talk(phase === 1 ? words(m) : m.replace("'", ' prime')); };
  const got = async mv => { const L = phase === 1 ? A : quiz, want = C.abs(L[i], App.view());
    if (mv === want || (half && mv === half)) { i++; half = null; help = false; msg = nowBox('', 'Yes!', 'win'); }
    else if (want.endsWith('2') && mv[0] === want[0] && !half) { half = mv; msg = null; }
    else { App.locked = true; const r = run; await sleep(250); await App.turn(C.invert([mv])[0], 260); if (r !== run) return; help = true; msg = nowBox('', 'Not that one. Follow the arrow.', 'oops'); }
    ask(); };
  App.onMove = got; App.onOrbit = () => phase && ask(); App.onMiddle = () => { msg = nowBox('', 'Only the outside sides turn here.', 'oops'); if (phase) ask(); };
  intro();
}
const openLesson = x => x.id === 'pieces' ? openPieces() : x.id === 'moves' ? openMoves() : openStep(x);

// ---------- solve a whole cube ----------
function solve(help = 1, state, real) {
  start(); const s0 = state || C.run(C.SOLVED, C.scramble(22)); App.setState(s0); let floor = C.stage(s0), at = floor; const prev = [];
  if (floor === 8) { App.locked = true; title.textContent = 'Coach'; setPips(8, 8); look(0); show([nowBox('', 'This cube is already solved!', 'win')], [btn('All lessons', exit, 'main wide')]); return; }
  guide({ help, real, prev: real ? prev : null, title: p => p ? `Step ${p.stage + 1} of 8: ${STEPS[p.stage].t.toLowerCase()}` : 'Coach', pips: p => setPips(8, p ? p.stage : at),
    keep: p => p ? KEEP[p.stage] : null, advise: (s, k) => { const a = C.advise(s, k); if (a) { floor = Math.max(floor, a.stage); at = a.stage; } return a; },
    done: C.solved, stable: s => C.stage(s) >= floor, reset: s => { floor = C.stage(s); }, goalTitle: 'Solve the cube!', goal: 'Solve it all by yourself. Tap for a hint if you get stuck.',
    restart: () => real ? paint() : solve(help),
    extra: p => real && p && p.k !== undefined ? [para(`On your cube: yellow center on top, ${C.NAME[C.RING[p.k]]} center facing you.`, 'sm')] : [],
    onDone: () => { App.cheer(true); setPips(8, 8); show([nowBox('', real ? 'Your real cube is solved!' : 'You solved the whole cube!', 'win'), para(real ? 'Mix it up and try again. See how far you get before you need help.' : help === 1 ? 'Next time, try it with less help.' : help === 2 ? 'Next time, try it on your own.' : 'No help at all! Time to get fast.')],
      [real ? btn('Another cube', paint, 'main wide') : btn(help < 3 ? 'New cube, less help' : 'Go to the speed timer', () => help < 3 ? solve(help + 1) : (clear(), App.leave(), openTimer()), 'main wide'), btn('All lessons', exit, 'wide')]); talk('You solved it!'); } });
}
function helpScreen() { // coach for the cube that was on the game screen
  let s = App.state(); const R = 'URF'.split('').map(f => C.N[s[C.index(f, C.N[f])]]), turn = p => [0,1,2].map(i => p[0]*R[1][i] + p[1]*R[0][i] + p[2]*R[2][i]);
  const n = []; C.S.forEach((q, i) => n[C.index(C.letter(turn(C.N[q.f])), turn(q.p))] = s[i]); solve(1, n);
}

// ---------- copy a real cube ----------
function paint() {
  start(); App.locked = true; App.setState(C.SOLVED); const s = new Array(54).fill(null); C.FACES.split('').forEach(f => s[C.index(f, C.N[f])] = f);
  const V = [['F',0,'Hold yellow on top and green in front. Copy the green side.'],['R',1,'Turn the whole cube to the left. Now orange is in front. Yellow stays on top.'],['B',2,'Turn it to the left again. Now blue is in front.'],['L',3,'One more time. Now red is in front.'],
    ['U',0,'Turn back to green in front. Then tip the cube toward you and look at the yellow top. Green is at the bottom of this picture.'],['D',0,'Now tip it the other way and look at the white bottom. Green is at the top of this picture.']];
  let i = 0, pick = 'D', msg = '';
  const cells = f => { const r = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) r.push(C.index(f, f === 'F' ? [x-1,1-y,1] : f === 'R' ? [1,1-y,1-x] : f === 'B' ? [1-x,1-y,-1] : f === 'L' ? [-1,1-y,x-1] : f === 'U' ? [x-1,1,y-1] : [x-1,-1,1-y])); return r; };
  const draw = () => {
    const [f, k, t] = V[i], ids = cells(f), g = el('div', 'grid9'), pal = el('div', 'pal'); title.textContent = 'My real cube'; setPips(6, i); App.paint(s);
    for (const [j, n] of ids.entries()) { const b = el('button'); b.style.background = s[n] ? COL[s[n]] : ''; b.setAttribute('aria-label', `Sticker ${j + 1}: ${s[n] ? C.NAME[s[n]] : 'empty'}`); if (j !== 4) b.onclick = () => { s[n] = pick; msg = ''; draw(); }; g.append(b); }
    for (const c of 'DURLFB') { const b = el('button', pick === c ? 'on' : ''); b.style.background = COL[c]; b.setAttribute('aria-label', C.NAME[c]); b.onclick = () => { pick = c; draw(); }; pal.append(b); }
    const full = ids.every(n => s[n]), st = body.scrollTop;
    show([msg && nowBox('', msg, 'oops'), para(t), g, para('Tap a color, then tap the stickers.', 'sm'), pal], [btn('Back', () => { i--; go(); }), btn(i < 5 ? 'Next side' : 'Show me how to solve it', () => { if (i < 5) { i++; go(); } else { const bad = s.every(x => x) ? C.check(s) : 'Some stickers are still empty.'; if (bad) { msg = bad; draw(); talk(bad); } else { App.paint(null); solve(1, s, true); } } }, 'main')]);
    foot.firstChild.disabled = i === 0; foot.lastChild.disabled = !full; body.scrollTop = msg ? 0 : st; };
  const go = () => { const [f, k, t] = V[i]; App.face(k, f === 'U' ? .3 : f === 'D' ? 2.84 : 1.35, 600, f === 'U' || f === 'D' ? -.55 : -.3); draw(); talk(t); };
  go();
}

// ---------- faster tricks ----------
const caseLv = c => (P.cases[c.id] || {}).lv || 0, fmt = ms => { const s = ms / 1000; return s < 60 ? s.toFixed(1) : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
const fastStars = f => Math.min(...f.c.map(caseLv));
function drill(c, h) {
  start(); const f = c.f, pre = h > 1 ? C.scrambleTop() : [], race = h > 3, help = Math.min(3, h);
  App.setState(C.run(c.s, pre)); const alg = C.list(c.a);
  const adv = s => { for (const n of [[], ['U'], ["U'"], ['U2']]) if (f.done(C.run(s, [...n, ...alg]))) return { k: 0, stage: 0, name: c.l, say: n.length ? 'Turn the top until it looks like the picture. Then do the trick.' : 'It looks like the picture. Do the trick.', pre: n, alg, moves: [...n, ...alg], home: [], target: f.mark ? pieces(s) : [] }; return null; };
  const pieces = s => { const t = []; for (const sl of [...C.EDGES, ...C.CORNERS]) if ([...sl].map(x => C.col(s, x, sl)).sort().join('') === (sl.length === 2 ? 'FR' : 'DFR')) t.push(sl); return t; };
  guide({ help, title: () => `${c.l}: ${race ? 'race!' : HELP[help].toLowerCase()}`, pips: () => setPips(3, Math.min(h, 3) - 1), keep: () => f.keep, advise: adv, done: f.done, stable: s => !!adv(s),
    goalTitle: race ? 'Go! The time starts with your first turn.' : 'Do it from memory', goal: `${f.t}: ${c.l.toLowerCase()}.`, extra: () => help === 3 ? [] : [el('div', 'shapes', `<figure>${f.pic(c.s)}</figure>`)], restart: () => drill(c, h),
    onDone: r => { const q = P.cases[c.id] = P.cases[c.id] || {}, clean = help < 3 || !r.hinted; q.lv = Math.max(q.lv || 0, clean ? help : 2); let nb = false; if (help === 3 && clean) { nb = !q.best || r.ms < q.best; if (nb) q.best = Math.round(r.ms); } save(); App.cheer(nb && race);
      const nx = f.c[f.c.indexOf(c) + 1]; setPips(3, help - 1, help);
      show([nowBox('', help === 3 ? `${fmt(r.ms)} seconds${nb ? '. Your best!' : ''}` : 'You did it!', 'win'), para(help === 1 ? 'Now do it with no arrows.' : help === 2 ? 'Now try it from memory.' : clean ? `Your best time is ${fmt(q.best)} seconds. Can you beat it?` : 'Try again without a hint.')],
        [btn(help < 3 ? 'Next' : 'Race again', () => drill(c, help < 3 ? h + 1 : clean ? 4 : 3), 'main' + (nx && help === 3 ? '' : ' wide')), nx && help === 3 && btn('Next shape', () => drill(nx, 1)), btn('All shapes', () => { clear(); App.leave(); openFast(f); }, 'wide')]); } });
  onExit = () => { clear(); App.leave(); openFast(f); };
}
C.scrambleTop = () => [[], ['U'], ["U'"], ['U2']][Math.random() * 4 | 0];
function race() {
  start(); App.setState(C.SOLVED); const alg = C.list(RACE.a), best = (P.cases.race || {}).best;
  guide({ help: best ? 2 : 1, title: () => 'Fast fingers', pips: () => setPips(1, 0), advise: s => C.solved(s) ? { k: 0, stage: 0, name: 'The trick, 6 times', say: 'Do this trick 6 times. Magic: the cube is solved again! The time starts with your first turn.', pre: [], alg, moves: alg, home: [], target: [] } : null,
    done: (s, n) => n >= 24 && C.solved(s), stable: s => C.solved(s), restart: race, goal: '', extra: () => [para('Good fingers: use your right hand for R, and push the top with one finger. Do not turn the whole cube.', 'sm')],
    onDone: r => { const q = P.cases.race = P.cases.race || {}, nb = !r.hinted && (!q.best || r.ms < q.best); if (nb) q.best = Math.round(r.ms); save(); App.cheer(nb); show([nowBox('', `${fmt(r.ms)} seconds${nb ? '. Your best!' : ''}`, 'win'), para(q.best ? `Your best is ${fmt(q.best)} seconds.` : 'Now do it with no help to get a time.')], [btn('Race again', race, 'main wide'), btn('All lessons', exit, 'wide')]); } });
}

// ---------- full screens ----------
const hub = el('div', 'sheet'), fast = el('div', 'sheet'), timer = el('div', 'sheet'); for (const s of [hub, fast, timer]) document.body.append(s);
function sheet(s, nodes) { closeSheets(); const w = el('div', 'wrap'); w.append(...nodes); s.replaceChildren(w); s.classList.add('show'); s.scrollTop = 0; document.body.classList.add('sheet-open'); }
function closeSheets() { for (const s of [hub, fast, timer]) s.classList.remove('show'); document.body.classList.remove('sheet-open'); stopTimer(); }
const header = (t, fn, label) => { const h = el('header'); h.append(sq(label ? 'back' : 'x', label || 'Close', fn), el('h1', '', t)); return h; };
const card = (svg, t, s, st, fn, next) => { const b = el('button', 'les' + (next ? ' next' : ''), `${svg}<span><strong>${t}</strong><small>${s}</small>${st == null ? '' : starsRow(st)}</span>`); b.onclick = fn; return b; };
const grid = a => { const d = el('div', 'path'); d.append(...a); return d; };
function openHub() {
  const nx = LESSONS.find(x => (P.stars[x.id] || 0) < 3);
  const played = App.size() === 3 && !App.learn && !App.solved();
  sheet(hub, [header('Learn to solve', closeSheets), 
    el('h2', '', 'Learn it step by step'), para('Do them in order. The last star means you did it with no help.', 'sub'),
    grid(LESSONS.map((x, i) => card(pic(x), `${i + 1}. ${x.t}`, x === nx ? (P.stars[x.id] ? 'Keep going here' : i ? 'Next lesson' : 'Start here') : x.s, P.stars[x.id] || 0, () => openLesson(x), x === nx))),
    el('h2', '', 'Solve a whole cube with the coach'), para('The coach looks at any cube and tells you the next turn, and why.', 'sub'),
    grid([card(iso(C.run(C.SOLVED, "R U F' L2 D B R' U2 F")), 'A mixed cube', 'Pick how much help you want', null, pickHelp), card(iso(C.run(C.SOLVED, "F R2 U' B L D2 F'")), 'My real cube', 'Copy your own cube and solve it', null, paint), played && card(iso(C.run(C.SOLVED, "U R2 F' D L")), 'The cube on my screen', 'Get help with your game', null, helpScreen)].filter(Boolean)),
    el('h2', '', 'Get faster'), para('Start these when you can solve the cube without help.', 'sub'),
    grid([card(iso(C.run(C.SOLVED, "R U R' U'")), RACE.t, P.cases.race && P.cases.race.best ? `Best: ${fmt(P.cases.race.best)} seconds` : RACE.s, null, race), ...FAST.map(f => card(f.pic(f.c[0].s), f.t, f.s, fastStars(f), () => openFast(f))), card(iso(C.SOLVED), 'Speed timer', 'Time yourself and beat your best', null, openTimer)]) ]);
}
function pickHelp() { sheet(fast, [header('How much help?', openHub, 'Back'), grid([card('', 'Every turn', 'Arrows show each turn, and the coach says why', null, () => solve(1)), card('', 'Only the trick', 'The coach names the case. You do the turns', null, () => solve(2)), card('', 'On my own', 'Ask for a hint when you need one', null, () => solve(3))])]); }
function openFast(f) {
  const d = el('div', 'cases'); for (const c of f.c) { const q = P.cases[c.id] || {}, b = el('button', 'case', `${f.pic(c.s)}${c.l}<em>${q.best ? `Best: ${fmt(q.best)} seconds` : ''}</em>${starsRow(caseLv(c))}`); b.onclick = () => drill(c, Math.min(4, caseLv(c) + 1)); d.append(b); }
  sheet(fast, [header(f.t, openHub, 'Back to lessons'), para(f.big), d]);
}

// ---------- speed timer ----------
let T = { on: false, raf: 0, t0: 0, hold: 0, ready: false, scr: null, stopAt: 0 };
const GOALS = [[180,'3 minutes'],[120,'2 minutes'],[90,'1:30'],[60,'1 minute'],[45,'45 seconds'],[30,'30 seconds'],[20,'20 seconds']];
const avg5 = a => { if (a.length < 5) return null; const l = a.slice(-5).sort((x, y) => x - y); return (l[1] + l[2] + l[3]) / 3; };
function stopTimer() { cancelAnimationFrame(T.raf); clearTimeout(T.hold); T.on = T.ready = false; }
function openTimer() {
  T.scr = C.scramble(20); const a = P.real, best = a.length ? Math.min(...a) : null, av = avg5(a);
  const all = [...a, ...P.screen], top1 = all.length ? Math.min(...all) : Infinity;
  const pad = el('div', '', `<b>${T.last ? fmt(T.last) : '0.0'}</b><span>Hold your finger here until it turns green. Let go to start.</span>`); pad.id = 'pad'; pad.tabIndex = 0; pad.setAttribute('role', 'button'); pad.setAttribute('aria-label', 'Timer');
  const nums = el('div', 'nums', [['Best', best && fmt(best)], ['Last 5 average', av && fmt(av)], ['Solves', a.length], ['Best on screen', P.screen.length && fmt(Math.min(...P.screen))]].map(([l, v]) => `<div><b>${v || '-'}</b>${l}</div>`).join(''));
  const goals = el('div', 'goals', GOALS.map(([s, l]) => `<span class="${top1 < s * 1000 ? 'on' : ''}">${l}</span>`).join(''));
  const row = el('div', 'row2'); row.append(btn('New mix', () => { T.last = 0; openTimer(); }), btn('Play on the screen', () => { closeSheets(); App.scramble(); })); if (a.length) row.append(btn('Remove last time', () => { P.real.pop(); T.last = 0; save(); openTimer(); }));
  sheet(timer, [header('Speed timer', closeSheets), para('For your real cube. Hold it with yellow on top and green in front. Then mix it with these turns:'), el('div', 'scr', T.scr.join(' ').replace(/'/g, '′')), pad, nums, el('h2', '', 'Beat these times'), goals, row,
    el('h2', '', 'How to get fast'), para('Turn slowly but never stop. Stopping to look costs more time than slow turns. While you put one piece in, look for the next one.'), para('Before you start, look at the white edges and plan your cross. Do 5 solves a day, and learn one new trick a week.')]);
  const down = e => { if (e) e.preventDefault(); if (T.on) { const ms = performance.now() - T.t0; stopTimer(); T.stopAt = performance.now(); const nb = !P.real.length || ms < Math.min(...P.real); P.real.push(Math.round(ms)); P.real = P.real.slice(-200); T.last = ms; save(); App.cheer(nb); openTimer(); $('#pad span').textContent = nb ? 'New best time!' : 'Nice solve! Mix it again with the new turns.'; return; }
    if (performance.now() - T.stopAt < 500) return; pad.className = 'hold'; clearTimeout(T.hold); T.hold = setTimeout(() => { T.ready = true; pad.className = 'ready'; }, 450); };
  const up = () => { clearTimeout(T.hold); pad.className = ''; if (!T.ready) return; T.ready = false; T.on = true; T.t0 = performance.now(); $('span', pad).textContent = 'Tap to stop'; const b = $('b', pad), f = () => { if (!T.on) return; b.textContent = fmt(performance.now() - T.t0); T.raf = requestAnimationFrame(f); }; f(); };
  pad.onpointerdown = down; pad.onpointerup = pad.onpointercancel = up; T.down = down; T.up = up;
}
let spaceHeld = false;
document.addEventListener('keydown', e => { if (e.code === 'Space' && timer.classList.contains('show')) { e.preventDefault(); if (!e.repeat && !spaceHeld) { spaceHeld = true; T.down(); } } });
document.addEventListener('keyup', e => { if (e.code === 'Space' && spaceHeld) { spaceHeld = false; e.preventDefault(); if (timer.classList.contains('show')) T.up(); } });

App.openHub = openHub;
App.onSolve = ms => { const nb = !P.screen.length || ms < Math.min(...P.screen); P.screen.push(Math.round(ms)); P.screen = P.screen.slice(-200); save(); return nb ? `New best time: ${fmt(ms)}!` : `Your best is ${fmt(Math.min(...P.screen))}`; };
$('#btn-speed').onclick = () => { if (!App.isBusy()) openTimer(); };
window.Learn = { solve, round, STEPS, FAST, drill, race, paint, openLesson, LESSONS, P };
})();
