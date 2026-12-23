/* Build Bay: screens, drawing and touch. The science is in engine.js, the kits are in kits.js. */
{
const $=s=>document.querySelector(s), KEY='buildbay.v1', T=BB.TYPES;
let S={x:'auto',known:[],st:{},last:'',mute:false,b:{},th:{}};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KIT={},PACK={};PACKS.forEach(p=>p.kits.forEach((k,i)=>{KIT[k.id]=k;PACK[k.id]=p;k.no=i}));
const HELP={guide:'Step by step',hint:'Clues if you need them',solo:'On your own'};

/* ---------- sound ---------- */
let AC=null,bz=null;
const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
const tone=(f,d=.08,v=.12,ty='sine',at=0)=>{if(S.mute||!ac())return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)};
const click=()=>{tone(1300,.03,.08,'square');tone(420,.05,.1)}, win=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,.13,'triangle',i*.11)), bad=()=>{tone(150,.35,.18,'sawtooth');tone(90,.5,.15,'square')};
const buzz=on=>{if(on&&!S.mute&&!bz&&ac()){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=2300;g.gain.value=.05;o.connect(g).connect(AC.destination);o.start();bz=o}else if((!on||S.mute)&&bz){bz.stop();bz=null}};

/* ---------- small pieces ---------- */
const lv=(n,w=true)=>`<span class="lv" aria-label="Skill level ${n} of 5, ${LEVELS[n]}">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'f':''}"></i>`).join('')}${w?`<b>${LEVELS[n]}</b>`:''}</span>`;
const star=f=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L1.9 9.4 9 8.600z" fill="${f?'#ffcf24':'none'}" stroke="${f?'#ffcf24':'#b7a48d'}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const stars=id=>{const s=S.st[id]||0;return `<span class="stars" aria-label="${s} of 3 stars">${[1,2,3].map(i=>star(i<=s)).join('')}</span>`};
const img=(n,x,y,w,h,ex='')=>`<image href="${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${ex}/>`;
const ctr=(n,cx,cy,w,h,ex='')=>img(n,cx-w/2,cy-h/2,w,h,ex);

/* ---------- drawing real parts. One cell is 100 units. Pins of a two-pin part: (0,0) and (200,0) ---------- */
const lead=d=>`<path d="${d}" fill="none" stroke="#4a4a4a" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d9dde0" stroke-width="5" stroke-linecap="round"/>`;
const BAND={r220:['#d22','#d22','#7a4a1e'],r10k:['#7a4a1e','#111','#f58220'],r47k:['#ffd21c','#8a3fc0','#f58220'],r100k:['#7a4a1e','#111','#ffd21c']}, RL={r220:'220',r10k:'10k',r47k:'47k',r100k:'100k'};
const BOX={bat:[176,140],sw:[150,54],btn:[96,96],sp2:[90,150],lamp:[70,126],led:[66,100],ledg:[66,100],diode:[112,34],r220:[124,40],r10k:[124,40],r47k:[124,40],r100k:[124,40],pot:[112,112],potm:[112,112],pots:[112,112],mot:[150,150],motL:[136,136],motR:[136,136],buz:[108,108],npn:[66,72],cap:[134,64],capb:[112,54],scap:[100,100],ldr:[88,88],ldrL:[88,88],ldrR:[88,88],ntc:[76,76],solar:[176,104],door:[160,78],pads:[160,92],skin:[150,99]};
const MID=t=>t==='npn'?[58,0]:[100,0];
const tag=(x,y,s,r,c='#fff',b='#111c')=>`<g transform="translate(${x} ${y}) rotate(${-90*r})"><rect x="${-9-s.length*7}" y="-15" width="${18+s.length*14}" height="30" rx="9" fill="${b}"/><text y="8" text-anchor="middle" font-size="24" font-weight="700" fill="${c}">${s}</text></g>`;
const pm=(r,a=24,b=176,y=-30)=>tag(a,y,'+',r,'#fff','#c4261b')+tag(b,y,'\u2212',r,'#fff','#222');
function art(t,r=0,o={}){ // o: state for the picture
  const up=s=>`<g transform="rotate(${-90*r} 100 0)">${s}</g>`, L=lead('M0 0H200');
  const [w,h]=BOX[t];
  switch(t){
   case'bat':return L+ctr('bat',100,0,w,h)+pm(r,8,192,-46);
   case'sw':return L+ctr('sw',100,0,w,h)+`<g class="lev" transform="translate(${o.on?26:-26} 0)"><rect x="78" y="-20" width="44" height="34" rx="5" fill="#0a0a0a"/><rect x="82" y="-18" width="36" height="24" rx="4" fill="#d8322a"/><path d="M92-16v20M100-16v20M108-16v20" stroke="#8d1510" stroke-width="3"/></g>`;
   case'btn':return L+`<g class="lev">${ctr('btn',100,0,w,h)}</g>`;
   case'sp2':return lead('M0 0H70')+lead('M200-100L130-52')+lead('M200 100L130 52')+`<g transform="rotate(90 100 0)">${ctr('sw',100,0,w*1.7,h*.42)}</g><path class="arm" d="M70 0L132 ${o.pos?52:-52}" stroke="#ffcf24" stroke-width="7" stroke-linecap="round" opacity=".9"/><g class="lev" transform="translate(0 ${o.pos?30:-30})"><rect x="80" y="-22" width="40" height="44" rx="5" fill="#0a0a0a"/><rect x="84" y="-19" width="32" height="34" rx="4" fill="#d8322a"/><path d="M86-8h28M86 0h28M86 8h28" stroke="#8d1510" stroke-width="3"/></g>`;
   case'lamp':return L+up(`<g class="glo" opacity="0"><circle cx="100" cy="-30" r="150" fill="url(#gw)"/></g><g class="bulb">${ctr('lamp',100,-8,w,h)}<circle class="fil" cx="100" cy="-34" r="26" fill="url(#gf)" opacity="0"/></g>`);
   case'led':case'ledg':return L+up(`<g class="glo" opacity="0"><circle cx="100" cy="-14" r="140" fill="url(#${t==='led'?'gr':'gg'})"/></g>${ctr(t,100,-6,w,h)}<ellipse class="fil" cx="100" cy="-14" rx="22" ry="30" fill="#fff" opacity="0"/><g class="brn" opacity="0"><ellipse cx="100" cy="-10" rx="25" ry="36" fill="#0b0705" opacity=".85"/><path d="M88-36l10 16-8 12 14 18" stroke="#ff8a3a" stroke-width="3" fill="none"/></g>`)+pm(r,30,170,-28);
   case'diode':return L+ctr('diode',100,0,w,h)+`<path d="M62-34H128l-14-10M128-34l-14 10" stroke="#c4261b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
   case'r220':case'r10k':case'r47k':case'r100k':return L+ctr('res',100,0,w,h)+BAND[t].map((c,i)=>`<rect x="${70+i*16}" y="-15" width="9" height="30" rx="2" fill="${c}"/>`).join('')+`<rect x="126" y="-15" width="8" height="30" rx="2" fill="#c9a24a"/>`+tag(100,34,RL[t],r);
   case'pot':case'potm':case'pots':return L+lead('M100 0V100')+`<rect x="44" y="-56" width="112" height="112" rx="14" fill="#1d5b46"/><rect x="44" y="-56" width="112" height="112" rx="14" fill="none" stroke="#0c3426" stroke-width="4"/><g class="kn" transform="rotate(${((o.v??.5)-.5)*270} 100 0)">${ctr('knob',100,0,100,100)}<path d="M100-42V-14" stroke="#d8322a" stroke-width="7" stroke-linecap="round"/></g>`+tag(100,82,t==='pot'?'light':t==='potm'?'motor':'level',r);
   case'mot':return L+ctr('motor',100,0,120,120)+`<g class="spin">${ctr('prop',100,2,176,165)}</g>`+pm(r,14,186,-34);
   case'motL':case'motR':return L+ctr('motor',100,0,96,96)+`<g class="spin">${ctr('wheel',100,0,w,h)}</g>`+pm(r,14,186,-34)+tag(100,0,t[3]==='L'?'Left':'Right',r);
   case'buz':return L+`<g class="wav" fill="none" stroke="#ffcf24" stroke-width="6" opacity="0"><circle cx="100" cy="0" r="72"/><circle cx="100" cy="0" r="92"/></g>`+ctr('buz',100,0,w,h)+pm(r,18,182,-34);
   case'npn':return lead('M0 0H40')+lead('M100-100L74-40')+lead('M100 100L74 40')+`<g transform="rotate(${-90*r} 58 0)">${ctr('npn',58,0,w,h)}</g><g class="brn" opacity="0"><circle cx="58" cy="0" r="24" fill="#ff8a3a" opacity=".7"/></g>`+tag(-2,-34,'B',r)+tag(124,-58,'C',r)+tag(124,58,'E',r);
   case'cap':case'capb':return L+ctr('cap',100,0,w,h)+pm(r,26,174,-34);
   case'scap':return L+ctr('scap',100,0,w,h)+pm(r,26,174,-34);
   case'ldr':case'ldrL':case'ldrR':return L+ctr('ldr',100,0,w,h)+(t==='ldr'?'':tag(100,0,t[3]==='L'?'Left':'Right',r));
   case'ntc':return L+ctr('ntc',100,0,w,h);
   case'solar':return L+ctr('solar',100,0,w,h)+pm(r,8,192,-36);
   case'door':return L+img('door',22,-6,156,37)+`<g class="lev">${img('magnet',40,-42,120,35)}</g>`;
   case'pads':return L+ctr('pads',100,0,w,h);
   case'skin':return L+ctr('skin',100,0,w,h);
  }return ''}
const DEFS=`<defs><radialGradient id="gw"><stop offset="0" stop-color="#fff3b0"/><stop offset=".25" stop-color="#ffd75e" stop-opacity=".75"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient><radialGradient id="gf"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd75e" stop-opacity=".2"/></radialGradient><radialGradient id="gr"><stop offset="0" stop-color="#ff9a8a"/><stop offset=".25" stop-color="#ff3b2f" stop-opacity=".75"/><stop offset="1" stop-color="#ff1f10" stop-opacity="0"/></radialGradient><radialGradient id="gg"><stop offset="0" stop-color="#c8ffb0"/><stop offset=".25" stop-color="#3ee04a" stop-opacity=".75"/><stop offset="1" stop-color="#10d020" stop-opacity="0"/></radialGradient>
<linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#dcd8cd"/></linearGradient><radialGradient id="st" cx=".38" cy=".34"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#aeb4b8"/><stop offset="1" stop-color="#5f666b"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="5" dy="9" stdDeviation="6" flood-opacity=".38"/></filter>
<pattern id="p10" width="244" height="244" patternUnits="userSpaceOnUse" x="-122" y="-122"><image href="brass.webp" width="244" height="244"/></pattern><pattern id="p20" width="488" height="488" patternUnits="userSpaceOnUse" x="-244" y="-244"><image href="steel.webp" width="488" height="488"/></pattern><pattern id="p30" width="700" height="700" patternUnits="userSpaceOnUse" x="-350" y="-350"><image href="brass.webp" width="700" height="700"/></pattern><pattern id="wd" width="244" height="244" patternUnits="userSpaceOnUse"><image href="wood.webp" width="244" height="244"/></pattern><clipPath id="hol"/></defs>`;

/* ---------- circuit symbols, the kind engineers use ---------- */
function sym(t,rr=0){const p=(d,x='')=>`<path d="${d}" fill="none" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,arr=(x,y,dx,dy)=>p(`M${x} ${y}l${dx} ${dy}m0 0l${-dx*.1-dy*.35} ${-dy*.1+dx*.35}m${dx*.1+dy*.35} ${dy*.1-dx*.35}l${-dx*.45+dy*.12} ${-dy*.45-dx*.12}`),tx=(s,x=100,y=-46)=>`<text transform="translate(${x} ${rr&1&&s.length>1?Math.sign(y)*(34+s.length*9):y}) rotate(${-90*rr})" y="10" font-size="30" font-weight="700" text-anchor="middle" fill="#0b6d64">${s}</text>`;
  const k=T[t].k,res='M0 0H50l8-22 17 44 17-44 17 44 17-44 17 44 8-22H200';
  switch(k){
   case'bat':return p('M0 0H70M70-40V40M88-18V18M106-40V40M124-18V18M124 0H200')+tx('+',52,-20);
   case'sw':return p('M0 0H60M140 0H200M60 0L132-34')+`<circle cx="60" cy="0" r="7"/><circle cx="140" cy="0" r="7"/>`;
   case'btn':return p('M0 0H60M140 0H200M60-22H140M100-22V-48')+`<circle cx="60" cy="0" r="7"/><circle cx="140" cy="0" r="7"/>`;
   case'sp2':return p('M0 0H60M60 0L135-42M200-100L140-48M200 100L140 48')+`<circle cx="60" cy="0" r="7"/><circle cx="140" cy="-48" r="7"/><circle cx="140" cy="48" r="7"/>`;
   case'lamp':return p('M0 0H64M136 0H200M75-25L125 25M125-25L75 25')+`<circle cx="100" cy="0" r="36" fill="none" stroke="#1a1a1a" stroke-width="6"/>`;
   case'led':return p('M0 0H72M128 0H200M128-30V30')+`<path d="M72-30V30L126 0z" fill="${T[t].c}" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"/>`+arr(92,-38,20,-26)+arr(118,-34,20,-26);
   case'diode':return p('M0 0H72M128 0H200M128-30V30')+`<path d="M72-30V30L126 0z" fill="#1a1a1a"/>`;
   case'res':return p(res)+tx(RL[t]);
   case'pot':return p(res+'M100 100V34M88 50L100 32 112 50');
   case'mot':return p('M0 0H64M136 0H200')+`<circle cx="100" cy="0" r="36" fill="none" stroke="#1a1a1a" stroke-width="6"/>`+`<text transform="rotate(${-90*rr} 100 0)" x="100" y="14" font-size="40" font-weight="700" text-anchor="middle">M</text>`+tx('+',42,-22)+(t==='mot'?'':tx(t[3]==='L'?'Left':'Right',100,-64));
   case'buz':return p('M0 0H70M130 0H200M70 22V-22a30 30 0 0 1 60 0V22z')+tx('+',48,-12);
   case'npn':return p('M0 0H60M60-38V38M60-16L100-52V-100M60 16L100 52V100')+`<path d="M100 54l-26-6 12-16z" fill="#1a1a1a"/><circle cx="74" cy="0" r="58" fill="none" stroke="#1a1a1a" stroke-width="5"/>`+tx('B',2,-30)+tx('C',126,-74)+tx('E',126,92);
   case'cap':return p('M0 0H88M88-34V34M112 0H200M118-34Q102 0 118 34')+tx('+',66,-14);
   case'ldr':return p(res)+arr(60,-66,24,32)+arr(94,-66,24,32)+(t==='ldr'?'':tx(t[3]==='L'?'Left':'Right',100,58));
   case'ntc':return p(res+'M56 40H76L140-40');
   case'solar':return p('M0 0H82M82-34V34M106-16V16M106 0H200')+arr(60,-74,18,32)+arr(92,-74,18,32)+tx('+',60,-12);
   default:return p('M0 0H50V-26H150V26H50V0M150 0H200')+`<text x="100" y="9" font-size="24" font-weight="700" text-anchor="middle">${{door:'DOOR',pads:'TOUCH',skin:'SWEAT'}[k]}</text>`}
}
const symBox=t=>`<svg viewBox="-10 -${t==='npn'||T[t].k==='sp2'?110:80} 220 ${t==='npn'||T[t].k==='sp2'?220:T[t].k==='pot'?190:130}">${sym(t)}</svg>`;
/* Draws the plan: every wire finds its own clean path around the parts, like on a printed circuit diagram. */
function planRoute(k){const N=(x,y)=>(Math.round(y*2)+3)*26+Math.round(x*2)+3,XY=n=>[(n%26-3)/2,(Math.floor(n/26)-3)/2],ps=k.sol.filter(s=>!s.w),ws=k.sol.filter(s=>s.w);
  const net={},f=q=>net[q]===undefined||net[q]===q?q:(net[q]=f(net[q])),pin={},busy={};
  for(const s of ps){const P=BB.pins(s.t,s.x,s.y,s.r);P.forEach(q=>{const n=N(...q);pin[n]=(pin[n]||0)+1;net[n]??=n});
    const mid=(u,v)=>{busy[N(s.x+ROTV([u,v],s.r)[0],s.y+ROTV([u,v],s.r)[1])]=1};
    if(P.length===2)[[.5,0],[1,0],[1.5,0],[1,.5],[1,-.5]].forEach(m=>mid(...m));else if(T[s.t].k==='npn')[[.5,0],[1,0],[1,.5],[1,-.5],[.5,.5],[.5,-.5]].forEach(m=>mid(...m));else if(T[s.t].k==='pot')[[.5,0],[1,0],[1.5,0],[1,.5],[1,-.5]].forEach(m=>mid(...m));else [[.5,0],[1,0],[1,.5],[1,-.5],[1.5,.5],[1.5,-.5],[1.5,0],[1.5,1],[1.5,-1]].forEach(m=>mid(...m))}
  for(const w of ws){const A=N(...w.a),B=N(...w.b);net[A]??=A;net[B]??=B;net[f(A)]=f(B)}
  const own={},edge={};let bad=0;
  for(const w of [...ws].sort((p,q)=>Math.hypot(p.a[0]-p.b[0],p.a[1]-p.b[1])-Math.hypot(q.a[0]-q.b[0],q.a[1]-q.b[1]))){const A=N(...w.a),B=N(...w.b),id=f(A),D={},from={},Q=[[0,A,0]];D[A+',0']=0;let end=null;
    while(Q.length){Q.sort((p,q)=>p[0]-q[0]);const [d,n,dir]=Q.shift();if(d>D[n+','+dir])continue;if(n===B){end=n+','+dir;break}const x=n%26,y=Math.floor(n/26);
      for(const [m,e] of [[x>0?n-1:-1,1],[x<25?n+1:-1,1],[y>0?n-26:-1,2],[y<18?n+26:-1,2]]){if(m<0||busy[m])continue;const pn=pin[m]&&f(m)!==id;if(pn)continue;const ek=Math.min(n,m)+'-'+Math.max(n,m);let c=1;if(edge[ek]!==undefined){if(edge[ek]!==id)continue;c=.2}else if(own[m]!==undefined&&own[m]!==id)c=6;if(dir&&dir!==e)c+=1.500;
        const nd=d+c,key=m+','+e;if(nd<(D[key]??1e9)){D[key]=nd;from[key]=n+','+dir;Q.push([nd,m,e])}}}
    if(!end){bad++;continue}
    for(let c=end;from[c];c=from[c]){const n=+c.split(',')[0],m=+from[c].split(',')[0];edge[Math.min(n,m)+'-'+Math.max(n,m)]=id;own[n]??=id;own[m]??=id}}
  const dn={},deg={};Object.keys(edge).forEach(e=>e.split('-').forEach(n=>{const q=n+'|'+edge[e];dn[q]=(dn[q]||0)+1;deg[n]=Math.max(deg[n]||0,dn[q])})); // two wires that only cross get no dot
  return{bad,edges:Object.keys(edge).map(e=>e.split('-').map(n=>XY(+n))),dots:Object.keys({...deg,...pin}).filter(n=>(deg[n]||0)+(pin[n]||0)>2).map(n=>XY(+n))}}
function planSvg(k){const r=planRoute(k);const Q=[...r.edges.flat(),...k.sol.filter(s=>!s.w).flatMap(s=>BB.pins(s.t,s.x,s.y,s.r))],X=Q.map(q=>q[0]*100),Y=Q.map(q=>q[1]*100),x0=Math.min(...X)-110,y0=Math.min(...Y)-100;return `<svg class="plan" viewBox="${x0} ${y0} ${Math.max(...X)+170-x0} ${Math.max(...Y)+90-y0}" role="img" aria-label="Wiring plan"><path d="${r.edges.map(([a,b])=>`M${a[0]*100} ${a[1]*100}L${b[0]*100} ${b[1]*100}`).join('')}" fill="none" stroke="#1a1a1a" stroke-width="6" stroke-linecap="round"/>${k.sol.filter(s=>!s.w).map(s=>`<g transform="translate(${s.x*100} ${s.y*100}) rotate(${s.r*90})">${sym(s.t,s.r)}</g>`).join('')}${r.dots.map(d=>`<circle cx="${d[0]*100}" cy="${d[1]*100}" r="11" fill="#1a1a1a"/>`).join('')}</svg>`}

/* ---------- gears ---------- */
const gearPath=(r,n)=>{let d='';const R=r*100+8,I=r*100-11,st=2*Math.PI/n;for(let i=0;i<n;i++){const a=i*st;for(const [q,f] of [[-.34,I],[-.17,R],[.17,R],[.34,I]]){const b=a+q*st;d+=(d?'L':'M')+(Math.cos(b)*f).toFixed(1)+' '+(Math.sin(b)*f).toFixed(1)}}return d+'z'};
const GP={g10:gearPath(1,10),g20:gearPath(2,20),g30:gearPath(3,30)};
const gearArt=(t,x='')=>{const r=BB.GR[t],h=r>1?Array.from({length:r===2?5:6},(_,i)=>{const a=i*2*Math.PI/(r===2?5:6),q=r*56,s=r===2?34:52;return `M${(Math.cos(a)*q+s).toFixed(1)} ${(Math.sin(a)*q).toFixed(1)}a${s} ${s} 0 1 0 ${-2*s} 0a${s} ${s} 0 1 0 ${2*s} 0z`}).join(''):'';
  return `<path d="${GP[t]}${h}" fill="url(#p${t.slice(1)})" fill-rule="evenodd" stroke="#3b2c12" stroke-opacity=".7" stroke-width="3"/><circle r="${r*100-24}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="4"/><circle r="30" fill="url(#st)" stroke="#333" stroke-width="3"/><circle r="11" fill="#222"/><path d="M0-26V-14" stroke="#c4261b" stroke-width="6"/>${x}`};

/* ---------- dialogs ---------- */
const D=$('#dlg');let onClose=null;
const dlg=(h,wide)=>{D.className=wide?'wide':'';D.innerHTML=h;if(!D.open)D.showModal();D.scrollTop=0};
const shut=()=>{if(D.open)D.close()};
D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-shut]'))shut()});
D.addEventListener('close',()=>{const f=onClose;onClose=null;f&&f()});
const partPic=t=>{if(T[t]){const b=t==='npn'||T[t].k==='sp2'?[-10,-116,230,232]:[-12,-84,224,168];return `<svg viewBox="${b.join(' ')}">${DEFS}${art(t)}</svg>`}if(GP[t])return `<svg viewBox="-315 -315 630 630">${DEFS}<g transform="scale(${[0,2,1.3,1][BB.GR[t]]})">${gearArt(t)}</g></svg>`;return ''};
const card=(t,why)=>{const p=PARTS[t];return `<div class="card"><div class="pic">${partPic(t)}<div><h3>${p.n}</h3><b>${p.w}</b></div></div><p>${p.h}</p>${T[t]?`<div class="sym">${symBox(t)}<span>How it looks on a plan</span></div>`:''}${why?`<p class="why"><b>Why here:</b> ${why}</p>`:''}</div>`};
const about=t=>dlg(card(t)+`<div class="row"><button class="go" data-shut>OK</button></div>`);
function settings(){const o=[['auto','Automatic','Explains a part the first time. Stops once you have used it in a finished kit.'],['on','Always on','Explains every part in every kit.'],['off','Off','No explanations and no guessing questions. You can still tap a part and press Info.']];
  dlg(`<h2>Explanations</h2>${o.map(([v,n,d])=>`<button class="choice ${S.x===v?'on':''}" data-x="${v}">${n}<small>${d}</small></button>`).join('')}<div class="row"><button class="go" data-shut>Done</button><button id="wipe">Forget the parts I know</button></div>`);
  D.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{S.x=b.dataset.x;save();settings();if(G)panel()});
  $('#wipe').onclick=e=>{S.known=[];save();e.target.textContent='Done. Parts are new again.';if(G)panel()}}
function partsBook(){const a=Object.keys(PARTS);dlg(`<h2>Parts book</h2><p>You know ${S.known.length} of ${a.length} parts. Read about any part here.</p><div class="book" style="margin-top:14px">${a.map(t=>`<button class="choice" data-p="${t}"><b>${PARTS[t].n}${S.known.includes(t)?' (known)':''}</b><small>${PARTS[t].w}</small></button>`).join('')}</div><div class="row"><button class="go" data-shut>Close</button></div>`,1);
  D.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{dlg(card(b.dataset.p)+`<div class="row"><button class="go" id="bb">Back to the parts book</button></div>`);$('#bb').onclick=partsBook})}

/* ---------- screens ---------- */
const show=id=>{for(const s of['home','pack','bench'])$('#'+s).hidden=s!==id;scrollTo(0,0)};
const doneN=p=>p.kits.filter(k=>S.st[k.id]).length;
function home(){quit();show('home');
  $('#mute').textContent=S.mute?'Sound off':'Sound on';$('#cont').textContent=S.last?'Keep building':'Start building';
  $('#packs').innerHTML=PACKS.map(p=>`<button class="pk" data-p="${p.id}"><span class="ph" style="background-image:url(box-${p.id}.webp)"></span><span class="tx"><h2>${p.n}</h2>${lv(p.lv)}<p>${p.d}</p><span class="bar"><i style="width:${doneN(p)/p.kits.length*100}%"></i></span><small>${doneN(p)} of ${p.kits.length} kits built</small></span></button>`).join('');
  document.querySelectorAll('[data-p].pk').forEach(b=>b.onclick=()=>pack(b.dataset.p))}
function pack(id){quit();show('pack');const p=PACKS.find(q=>q.id===id),nx=p.kits.find(k=>!S.st[k.id]);
  $('#pack').innerHTML=`<header class="phead" style="background-image:linear-gradient(0deg,#17120d,#17120d99 45%,#17120d22),url(box-${id}.webp)"><div class="top"><button class="back" id="ph">All packs</button></div><h1>${p.n}</h1>${lv(p.lv)}<p style="max-width:60ch">${p.d}</p></header><div class="wrap"><div class="kits">${p.kits.map(k=>`<button class="kt" data-k="${k.id}" ${k===nx?'style="border-color:var(--teal)"':''}><h3>${k.n}</h3>${stars(k.id)}<p>${k.goal}</p><span class="meta">${lv(k.lv)}<span>${HELP[k.help]}</span>${k===nx?'<b style="color:var(--teal)">Next one</b>':''}</span></button>`).join('')}</div><p style="margin-top:16px;color:var(--soft)">You can start with any kit. Stars: one when it works, one if nothing burns or shorts, and one if you do it with no steps and no clues.</p></div>`;
  $('#ph').onclick=home;document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>open(b.dataset.k))}

/* ---------- the bench ---------- */
let G=null,raf=0;
const quit=()=>{cancelAnimationFrame(raf);buzz(false);G=null};
const isE=()=>G.k.b==='e',isG=()=>G.k.b==='g';
function open(id){quit();const k=KIT[id];S.last=id;save();
  G={k,parts:[],wires:[],gears:[],hist:[],sel:null,held:null,run:null,clue:0,ghost:k.help==='guide',usedSteps:k.help==='guide'&&!!k.sol,usedClue:false,trouble:false,done:k.goals.map(()=>0),note:'',env:{light:k.light??.5,temp:0,door:0,touch:0,sweat:0,time:0},set:{},shots:[],meter:null,read:'',ask:TEACH[id].q&&S.x!=='off'&&!S.st[id]};
  const sv=S.b[id];if(sv){G.parts=sv.p||[];G.wires=sv.w||[];G.gears=sv.g||[]}
  if(k.b==='g'&&k.m.g)G.fix={t:'g10',x:k.m.x,y:k.m.y,l:0,fix:1};
  if(k.slots)k.slots.forEach(s=>G.set[s]=OPTS[s][0][0]);
  if(k.b==='a')Object.assign(G,{arm:{s:0,e:0,c:0},ball:{x:826,y:0,in:0}});
  show('bench');$('#ttl').textContent=k.n;$('#stage').innerHTML='<div id="say" hidden></div>';
  draw();tray();acts();panel();
  if(!S.seen){S.seen=1;save();dlg(`<h2>How to build</h2><p><b>Place a part:</b> drag it from the tray onto the board. Or tap it, then tap the board.</p><p><b>Join with a wire:</b> put your finger on one metal stud and drag to another.</p><p><b>Turn or remove:</b> tap a part first, then use the buttons.</p><p>Then press <b>Power on</b> and see if it works. You cannot break anything for real.</p><div class="row"><button class="go" data-shut>Let us build</button></div>`)}}
$('#bk').onclick=()=>pack(PACK[G.k.id].id);
$('#ex2').onclick=settings;$('#setx').onclick=settings;$('#book').onclick=partsBook;
$('#mute').onclick=()=>{S.mute=!S.mute;save();home()};
$('#cont').onclick=()=>open(S.last||'l1');

const say=s=>{const e=$('#say');if(!e)return;e.textContent=s||'';e.hidden=!s;clearTimeout(say.t);if(s)say.t=setTimeout(()=>e.hidden=true,4200)};
const snap=()=>{G.hist.push(JSON.stringify([G.parts,G.wires,G.gears]));if(G.hist.length>60)G.hist.shift()};
const keep=()=>{S.b[G.k.id]={p:G.parts,w:G.wires,g:G.gears};save()};
const changed=()=>{G.sel=null;G.done=G.k.goals.map(()=>0);keep();draw();tray();acts();panel()};

/* what the next step is */
const pkey=(t,x,y,r)=>{const p=BB.pins(t,x,y,r).map(String);return t+(T[t].sym?p.sort().join('|'):p.join('|'))};
const wkey=w=>[w.a+'',w.b+''].sort().join('|');
function next(){const k=G.k;if(!k.sol)return null;
  if(isG())return k.sol.find(s=>!G.gears.some(g=>g.t===s.t&&g.x===s.x&&g.y===s.y&&g.l===s.l))||null;
  const have=G.parts.map(p=>pkey(p.t,p.x,p.y,p.r)),hw=G.wires.map(wkey);
  for(const s of k.sol){if(s.w){const i=hw.indexOf(wkey(s));if(i<0)return s;hw.splice(i,1)}else{const i=have.indexOf(pkey(s.t,s.x,s.y,s.r));if(i<0)return s;have.splice(i,1)}}return null}
const stepNo=()=>{const n=next();return n?G.k.sol.indexOf(n)+1:G.k.sol.length};
const counts=()=>{const c={};if(isG())return {...G.k.tray};G.k.sol.forEach(s=>{if(!s.w)c[s.t]=(c[s.t]||0)+1});return c};
const left=t=>counts()[t]-(isG()?G.gears:G.parts).filter(p=>p.t===t).length;

/* ---------- drawing the bench ---------- */
const COL=['#d22b2b','#1a1a1a','#1f6fe0','#f0b400','#1fa34a','#e8641b','#8a3fc0'];
const wpath=w=>{const [x,y]=w.a,[u,v]=w.b,X=x*100,Y=y*100,U=u*100,V=v*100,l=Math.hypot(U-X,V-Y)||1,b=Math.min(34,l*.12);return `M${X} ${Y}Q${(X+U)/2-(V-Y)/l*b} ${(Y+V)/2+(U-X)/l*b} ${U} ${V}`};
const wcol=w=>COL[(w.a[0]*3+w.a[1]*5+w.b[0]*7+w.b[1])%COL.length];
function draw(){const k=G.k;$('#stage').style.backgroundPosition=k.slots?'50% 100%':'50% 50%';$('#stage').style.boxShadow='';$('#stage').style.backgroundImage=`url(${{e:'bench',g:'bench',c:'yard',t:'yard',h:'shop',a:'shop'}[k.b]}.webp)`;
  let h='';
  if(isE()){
    let st='';for(let y=0;y<7;y++)for(let x=0;x<10;x++)st+=`<circle cx="${x*100}" cy="${y*100}" r="13" fill="url(#st)"/>`;
    const g=G.ghost&&!G.run?next():null;
    h=`<svg id="sv" viewBox="-82 -92 1064 784">${DEFS}<rect x="-66" y="-76" width="1032" height="752" rx="30" fill="url(#bd)" stroke="#b9b3a4" stroke-width="4" filter="url(#sh)"/>${st}
    ${g?(g.w?`<g class="gh"><path d="${wpath(g)}" fill="none" stroke="#0ea394" stroke-width="16" stroke-dasharray="6 22" stroke-linecap="round"/>${[g.a,g.b].map(p=>`<circle cx="${p[0]*100}" cy="${p[1]*100}" r="27" fill="none" stroke="#0ea394" stroke-width="8"/>`).join('')}</g>`:`<g class="gh" opacity=".42" transform="translate(${g.x*100} ${g.y*100}) rotate(${g.r*90})">${art(g.t,g.r)}</g>${BB.pins(g.t,g.x,g.y,g.r).map(p=>`<circle cx="${p[0]*100}" cy="${p[1]*100}" r="27" fill="none" stroke="#0ea394" stroke-width="8"/>`).join('')}`):''}
    <g id="ps">${G.parts.map((p,i)=>`<g data-i="${i}" transform="translate(${p.x*100} ${p.y*100}) rotate(${p.r*90})">${G.sel===p?selBox(p):''}${art(p.t,p.r,p)}</g>`).join('')}</g>
    <g id="ws">${G.wires.map((w,i)=>`<g data-w="${i}">${G.sel===w?`<path d="${wpath(w)}" fill="none" stroke="#ffcf24" stroke-width="26" stroke-linecap="round"/>`:''}<path d="${wpath(w)}" fill="none" stroke="#0006" stroke-width="15" transform="translate(4 7)" stroke-linecap="round"/><path d="${wpath(w)}" fill="none" stroke="${wcol(w)}" stroke-width="13" stroke-linecap="round"/><path d="${wpath(w)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" transform="translate(-2 -3)"/><path class="fl" d="${wpath(w)}" fill="none" stroke="#fff6b8" stroke-width="9" stroke-dasharray="1 33" stroke-linecap="round" opacity="0"/>${[w.a,w.b].map(p=>`<circle cx="${p[0]*100}" cy="${p[1]*100}" r="12" fill="${wcol(w)}" stroke="#0005" stroke-width="3"/>`).join('')}</g>`).join('')}</g><g id="tmp"></g></svg>`;
  }else if(isG()){
    const m=k.m,o=k.o;let st='';for(let y=0;y<9;y++)for(let x=0;x<15;x++)st+=`<circle cx="${x*100}" cy="${y*100}" r="10" fill="#2c3136"/>`;
    const g=G.ghost&&!G.run?next():null,all=[...(G.fix?[G.fix]:[]),...G.gears];G.sol=BB.gearSolve(all,m,o,o.load);G.all=all;
    const one=(x,i)=>`<g transform="translate(${x.x*100} ${x.y*100})" filter="url(#sh)">${G.sel===x?`<circle r="${BB.GR[x.t]*100+20}" fill="#ffcf2455" stroke="#ffcf24" stroke-width="8"/>`:''}<g class="gr" data-i="${i}" transform="rotate(${G.sol.ph[i]*180/Math.PI})">${gearArt(x.t)}</g></g>`;
    h=`<svg id="sv" viewBox="-60 -50 1520 900">${DEFS}<rect x="-40" y="-34" width="1480" height="868" rx="28" fill="#454c53" stroke="#23282c" stroke-width="5" filter="url(#sh)"/>${st}
    <g transform="translate(${m.x*100} ${m.y*100})">${ctr('motor',0,0,170,170)}</g><g transform="translate(${o.x*100} ${o.y*100})"><circle r="60" fill="#0ea394" opacity=".5"/><circle r="26" fill="url(#st)" stroke="#111" stroke-width="4"/></g>
    ${all.map((x,i)=>x.l?'':one(x,i)).join('')}${all.map((x,i)=>x.l?one(x,i):'').join('')}
    ${g?`<g transform="translate(${g.x*100} ${g.y*100})" opacity=".5">${gearArt(g.t)}<circle r="${BB.GR[g.t]*100+16}" fill="none" stroke="#1fc7b6" stroke-width="10" stroke-dasharray="26 18"/></g>`:''}
    <g transform="translate(${o.x*100} ${o.y*100})"><g id="load">${{ride:ctr('ride',0,0,150,150),prop:ctr('prop',0,2,176,165),clock:'<path d="M0 30V-190" stroke="#111" stroke-width="16" stroke-linecap="round"/><path d="M0 30V-186" stroke="#d8322a" stroke-width="9" stroke-linecap="round"/><circle r="24" fill="#d8322a" stroke="#111" stroke-width="4"/>',winch:'<circle r="52" fill="url(#wd)" stroke="#5a3a1c" stroke-width="6"/><path d="M-36-14h72M-36 0h72M-36 14h72" stroke="#efe2c4" stroke-width="7"/>',truck:ctr('wheel',0,0,116,116)}[o.kind]}</g></g>
    ${tag(m.x*100,m.y*100+128,'Motor',0)}${tag(o.x*100,o.y*100+(o.y>5?-150:150),{ride:'Ride',prop:'Propeller',clock:'Clock hand',winch:'Winch',truck:'Truck wheel'}[o.kind],0,'#04201d','#1fc7b6')}<g id="tmp"></g></svg>`;
  }else h=scene();
  const s=$('#say');$('#stage').innerHTML=h;$('#stage').append(s||Object.assign(document.createElement('div'),{id:'say',hidden:true}));
  cacheRefs();bindStage();if(G.arm0)swing(0)}
const selBox=p=>{const [w,h]=BOX[p.t],m=MID(p.t);return `<rect x="${m[0]-w/2-12}" y="${m[1]-h/2-12}" width="${w+24}" height="${h+24}" rx="16" fill="#ffcf2466" stroke="#ffcf24" stroke-width="7"/>`};
let R=null;
function cacheRefs(){R={p:[...document.querySelectorAll('#ps>g')].map(g=>({glo:g.querySelector('.glo'),fil:g.querySelector('.fil'),spin:g.querySelector('.spin'),lev:g.querySelector('.lev'),arm:g.querySelector('.arm'),kn:g.querySelector('.kn'),brn:g.querySelector('.brn'),wav:g.querySelector('.wav'),bulb:g.querySelector('.bulb')})),w:[...document.querySelectorAll('#ws .fl')],g:[...document.querySelectorAll('.gr')].sort((a,b)=>a.dataset.i-b.dataset.i),load:$('#load')}}

/* launch and lift scenes. The picture uses true meters, so the drawing is also the math. */
function scene(){const k=G.k,s=G.set;
  if(k.b==='c'||k.b==='t'){const far=k.target.x+1.6,W=1376,px=(W-150)/far,X=m=>110+m*px,Y=m=>640-m*px;G.sc={X,Y,px};
    const L=k.b==='c'?BB.catapult(s):BB.trebuchet(s);G.L=L;const tb=k.target,bw=k.b==='c'?tb.w*px*1.15:1.05*px,bh=k.b==='c'?tb.h*px*1.35:2.1*px;
    let ln='';for(let m=0;m<=far;m++)ln+=`<path d="M${X(m)} 646v16" stroke="#fff" stroke-width="4"/><text x="${X(m)}" y="694" text-anchor="middle" font-size="26" font-weight="700" fill="#fff" stroke="#1b3a10" stroke-width="5" paint-order="stroke">${m} m</text>`;
    let q='';
    if(k.b==='c'){const l={short:.15,medium:.25,long:.35}[s.arm],px0=X(l*Math.sin(s.stop*Math.PI/180)),py=Y(.08);G.arm0={x:px0,y:py,l:l*px,rest:178,end:+s.stop+90};
      q=`<rect x="${px0-l*px-20}" y="${Y(.03)}" width="${l*px+80}" height="${.05*px}" rx="4" fill="url(#wd)" stroke="#5a3a1c" stroke-width="3"/><path d="M${px0+6} ${Y(0)}L${px0+10} ${Y(.24)}" stroke="#7a5228" stroke-width="12"/>${Array.from({length:+s.bands},(_,i)=>`<path class="bnd" d="M${px0+9} ${Y(.2)+i*7}L${px0-l*px*.4} ${Y(.07)}" stroke="#c4261b" stroke-width="4"/>`).join('')}<g id="sw"></g>`}
    else{const a=L.a||.5,b=L.b||.5,th=(90-s.release)*Math.PI/180,px0=X(b*Math.cos(th)),py=Y(.8);G.arm0={x:px0,y:py,a:a*px,b:b*px,rest:-50,end:90-s.release};
      q=`<path d="M${px0-.42*px} ${Y(0)}L${px0} ${py}L${px0+.42*px} ${Y(0)}M${px0-.6*px} ${Y(.02)}H${px0+.6*px}" stroke="#5a3a1c" stroke-width="20" fill="none" stroke-linejoin="round"/><path d="M${px0-.42*px} ${Y(0)}L${px0} ${py}L${px0+.42*px} ${Y(0)}M${px0-.6*px} ${Y(.02)}H${px0+.6*px}" stroke="url(#wd)" stroke-width="14" fill="none" stroke-linejoin="round"/><g id="sw"></g>`}
    const old=G.shots.map((f,i)=>`<polyline points="${f.pts.filter((_,j)=>j%6===0).map(p=>X(p[0]).toFixed(0)+','+Y(p[1]).toFixed(0)).join(' ')}" fill="none" stroke="#fff" stroke-opacity="${.3+.5*(i+1)/G.shots.length}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/><circle cx="${X(f.x)}" cy="${Y(0)}" r="8" fill="#ffcf24" stroke="#5a4300" stroke-width="3"/>`).join('');
    
    return `<svg id="sv" viewBox="0 0 1376 768" preserveAspectRatio="xMidYMax meet">${DEFS}${ln}${old}<g id="lau">${q}</g>${k.walls.map(w=>`<g>${Array.from({length:7},(_,i)=>`<rect x="${X(w.x)-16+(i%2?0:-6)}" y="${Y(w.h)+i*w.h*px/7}" width="44" height="${w.h*px/7-3}" rx="3" fill="${i%2?'#a8452c':'#b9553a'}" stroke="#6b2817" stroke-width="2"/>`).join('')}</g>`).join('')}${img(k.b==='c'?'bucket':'castle',X(tb.x)-bw/2,Y(0)-bh+8,bw,bh)}<circle id="ball" r="${Math.max(9,.05*px)}" fill="#ffb21c" stroke="#8a5200" stroke-width="3" cx="-99" cy="-99"/>${zoom(k.b==='c'?X(.06):X(.45),k.b==='c'?Y(.13):Y(.75),k.b==='c'?(k.target.x>4?3:2.6):1.35)}</svg>`}
  if(k.b==='h'){const y=G.lift||0,w={S:44,M:66,L:104},P=w[s.pump],C=w[s.cyl],a=G.push||0,fl=s.fluid==='air'?'#dff1f7':'#2f8fe8';
    return `<svg id="sv" viewBox="0 0 1376 768" preserveAspectRatio="xMidYMax meet">${DEFS}<path d="M520 ${560}C650 560 640 520 760 520H900" stroke="#dfeaf0" stroke-width="20" fill="none"/><path d="M520 560C650 560 640 520 760 520H900" stroke="${fl}" stroke-width="12" fill="none"/>
    <g transform="translate(200 560)"><rect x="0" y="${-P/2}" width="300" height="${P}" rx="10" fill="#eaf5fa66" stroke="#fff" stroke-width="5"/><rect x="${20+a*200}" y="${-P/2+5}" width="${275-a*200}" height="${P-10}" fill="${fl}" opacity=".85"/><rect x="${a*200}" y="${-P/2+3}" width="22" height="${P-6}" rx="4" fill="#222"/><rect x="${-150+a*200}" y="-9" width="152" height="18" fill="#cfd8dc" stroke="#5b666b" stroke-width="3"/><rect x="${-168+a*200}" y="-46" width="22" height="92" rx="8" fill="#ff7a2f" stroke="#8a3a08" stroke-width="3"/></g>
    <g transform="translate(900 575)"><rect x="${-C/2}" y="-200" width="${C}" height="200" rx="10" fill="#eaf5fa66" stroke="#fff" stroke-width="5"/><rect x="${-C/2+5}" y="${-24-y*30}" width="${C-10}" height="${20+y*30}" fill="${fl}" opacity=".85"/><rect x="${-C/2+3}" y="${-44-y*30}" width="${C-6}" height="22" rx="4" fill="#222"/><rect x="-10" y="${-224-y*30}" width="20" height="182" fill="#cfd8dc" stroke="#5b666b" stroke-width="3"/><rect x="-85" y="${-238-y*30}" width="170" height="18" rx="4" fill="url(#wd)" stroke="#5a3a1c" stroke-width="3"/>${img('crate',-70,-378-y*30,140,140)}<path d="M130 0V-430" stroke="#fff" stroke-width="4"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M130 ${-238-i*30}h${i%1?10:18}" stroke="#fff" stroke-width="4"/>${i%1?'':`<text x="158" y="${-230-i*30}" font-size="24" font-weight="700" fill="#fff">${i}</text>`}`).join('')}<path d="M120 ${-238-k.need*30}h70" stroke="#1fc7b6" stroke-width="7"/><text x="200" y="${-229-k.need*30}" font-size="28" font-weight="700" fill="#1fc7b6">Goal: 3 cm</text></g>
    ${tag(330,640,'Pump syringe',0)}${tag(900,625,'Lift syringe',0)}</svg>`}
  return armSvg()}
const zoom=(cx,cy,s)=>`<defs><clipPath id="zc"><rect x="26" y="26" width="440" height="310" rx="22"/></clipPath></defs><rect x="26" y="26" width="440" height="310" rx="22" fill="#fff8eee8"/><g clip-path="url(#zc)"><use href="#lau" transform="translate(${246-cx*s} ${190-cy*s}) scale(${s})"/></g><rect x="26" y="26" width="440" height="310" rx="22" fill="none" stroke="#241c15" stroke-width="6"/><text x="46" y="62" font-size="26" font-weight="700" fill="#241c15">Close-up</text>`;
function swing(t){const a=G&&G.arm0,e=$('#sw');if(!a||!e)return;const d=a.rest+(a.end-a.rest)*t*t,r=d*Math.PI/180;
  if(G.k.b==='c'){const x=a.x+a.l*Math.cos(r),y=a.y-a.l*Math.sin(r);e.innerHTML=`<path d="M${a.x} ${a.y}L${x} ${y}" stroke="#5a3a1c" stroke-width="15" stroke-linecap="round"/><path d="M${a.x} ${a.y}L${x} ${y}" stroke="url(#wd)" stroke-width="10" stroke-linecap="round"/><circle cx="${a.x}" cy="${a.y}" r="9" fill="url(#st)"/>${t<1?`<circle cx="${x}" cy="${y-10}" r="11" fill="#ffb21c" stroke="#8a5200" stroke-width="3"/>`:''}`}
  else{const x=a.x-a.b*Math.cos(r),y=a.y-a.b*Math.sin(r),u=a.x+a.a*Math.cos(r),v=a.y+a.a*Math.sin(r),z=22+Math.sqrt(+G.set.weight)*17;e.innerHTML=`<path d="M${u} ${v}L${x} ${y}" stroke="#5a3a1c" stroke-width="17" stroke-linecap="round"/><path d="M${u} ${v}L${x} ${y}" stroke="url(#wd)" stroke-width="11" stroke-linecap="round"/><path d="M${u} ${v}v14" stroke="#222" stroke-width="5"/><rect x="${u-z/2}" y="${v+12}" width="${z}" height="${z}" rx="4" fill="#4a5158" stroke="#1c2023" stroke-width="3"/><text x="${u}" y="${v+12+z*.66}" font-size="${z*.4}" text-anchor="middle" font-weight="700" fill="#fff">${G.set.weight}</text><circle cx="${a.x}" cy="${a.y}" r="11" fill="url(#st)"/>${t<1?`<circle cx="${x}" cy="${y-8}" r="11" fill="#ffb21c" stroke="#8a5200" stroke-width="3"/>`:''}`}}

/* robot arm */
const NEED={shoulder:{f:40,t:3.2},elbow:{f:15,t:8},claw:{f:5,t:16}};
const joint=j=>{const h=BB.hydro('M',G.set[j],'water');return{f:h.force,ok:h.force>=NEED[j].f,r:Math.min(1,h.travel/NEED[j].t)}};
function armPos(){const a=G.arm,m=j=>{const q=joint(j);return q.ok?q.r:0},s=(100-50*a.s*m('shoulder'))*Math.PI/180,e=s+(-20-70*a.e*m('elbow'))*Math.PI/180,c=a.c*m('claw'),B=[500,560],E=[B[0]+230*Math.cos(s),B[1]-230*Math.sin(s)],H=[E[0]+230*Math.cos(e),E[1]-230*Math.sin(e)];return{B,E,H,e,c}}
function armSvg(){const {B,E,H,e,c}=armPos(),b=G.ball,o=8+c*34,deg=-e*180/Math.PI;
  const bar=(p,q,w)=>`<path d="M${p}L${q}" stroke="#4d3114" stroke-width="${w+8}" stroke-linecap="round"/><path d="M${p}L${q}" stroke="#d6a876" stroke-width="${w}" stroke-linecap="round"/><path d="M${p}L${q}" stroke="#f0cfa2" stroke-width="${w*.3}" stroke-linecap="round" opacity=".7"/>`;
  const syr=(p,q,j,col)=>{const w={S:14,M:22,L:36}[G.set[j]],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;return `<path d="M${p}L${q}" stroke="#cfd8dc" stroke-width="8"/><path d="M${p}L${x} ${y}" stroke="#fff" stroke-width="${w+6}"/><path d="M${p}L${x} ${y}" stroke="${col}" stroke-width="${w}"/>`};
  const by=b.in===2?null:[b.x,560+16-b.y];
  return `<svg id="sv" viewBox="0 0 1376 768" preserveAspectRatio="xMidYMax meet">${DEFS}<rect x="606" y="446" width="88" height="142" fill="url(#wd)" stroke="#5a3a1c" stroke-width="4"/><g transform="translate(650 446)"><path d="M-44-70L-34 0H34L44-70z" fill="#1fc7b655" stroke="#1fc7b6" stroke-width="6" stroke-linejoin="round"/>${b.in===2?'<circle cx="0" cy="-20" r="20" fill="#ffb21c" stroke="#8a5200" stroke-width="4"/>':''}</g>${tag(650,520,'Cup',0)}
  <rect x="400" y="560" width="200" height="40" rx="8" fill="url(#wd)" stroke="#5a3a1c" stroke-width="4"/>${syr([420,560],[(B[0]+E[0])/2-6,(B[1]+E[1])/2],'shoulder','#2f8fe8')}${bar(B,E,30)}${syr([B[0]+(E[0]-B[0])*.45,B[1]+(E[1]-B[1])*.45-26],[E[0]+(H[0]-E[0])*.4,E[1]+(H[1]-E[1])*.4-18],'elbow','#e8641b')}${bar(E,H,24)}<circle cx="${B[0]}" cy="${B[1]}" r="17" fill="url(#st)"/><circle cx="${E[0]}" cy="${E[1]}" r="15" fill="url(#st)"/>
  <g transform="translate(${H[0]} ${H[1]})"><path d="M0 0V16M${-o} 16H${o}" stroke="#5b666b" stroke-width="12" stroke-linecap="round"/><path d="M${-o} 16q-16 26 4 48M${o} 16q16 26-4 48" stroke="#2b3136" stroke-width="13" fill="none" stroke-linecap="round"/><circle r="13" fill="url(#st)"/></g>
  ${by?`<circle cx="${by[0]}" cy="${by[1]}" r="20" fill="#ffb21c" stroke="#8a5200" stroke-width="4"/>`:''}</svg>`}
function armTick(){const {H,c}=armPos(),b=G.ball,gx=H[0],gy=560+16-(H[1]+46);
  if(b.in===1){if(c>.6){b.in=0;b.v=0}else{b.x=gx;b.y=gy}}
  else if(b.in===0){if(b.y>0){b.v=(b.v||0)+.9;const o=b.y;b.y=Math.max(0,b.y-b.v);if(Math.abs(b.x-650)<40&&o>=190&&b.y<200){b.in=2;finish();win()}else if(b.y<=130&&Math.abs(b.x-650)<56)b.x+=b.x<650?-6:6}
    else if(G.wide&&c<.5&&Math.abs(gx-b.x)<34&&Math.abs(gy-b.y)<44){b.in=1;click();say('Got it! Now lift it over the cup.')}}
  G.wide=c>.75||(G.wide&&c>=.5)||(G.wide&&b.in===1);if(c<.5&&b.in===0)G.wide=false;
  const s=$('#say');$('#sv').outerHTML=armSvg();if(b.in===0&&b.y>0)requestAnimationFrame(()=>G&&G.k.b==='a'&&armTick())}

/* ---------- tray and buttons ---------- */
const isNew=t=>S.x==='on'||(S.x==='auto'&&!S.known.includes(t));
function tray(){const e=$('#tray'),k=G.k;
  if(k.slots){e.hidden=false;e.innerHTML=k.slots.map(s=>`<div class="slot"><h3>${s==='shoulder'?'Shoulder syringe':s==='elbow'?'Elbow syringe':s==='claw'?'Claw syringe':PARTS[s].n}<button data-ab="${PARTS[s]?s:'cyl'}">About</button></h3><div>${OPTS[s].map(([v,n])=>`<button data-s="${s}" data-v="${v}" class="${G.set[s]==v?'on':''}">${n}</button>`).join('')}</div></div>`).join('');
    e.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(G.anim)return;click();G.set[b.dataset.s]=b.dataset.v;G.lift=G.push=0;tray();draw();panel()});
    e.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>about(b.dataset.ab));return}
  const c=counts();e.hidden=!!G.run;
  e.innerHTML=Object.keys(c).map(t=>`<button class="it ${G.held===t?'on':''}" data-t="${t}" ${left(t)>0?'':'disabled'} aria-label="${PARTS[t].n}, ${left(t)} left">${isNew(t)&&S.x!=='on'?'<u>New</u>':''}<em>${left(t)}</em>${partPic(t)}<span>${PARTS[t].n}</span></button>`).join('')+(isE()?`<button class="it" disabled style="opacity:.85"><svg viewBox="0 0 200 120"><path d="M20 80Q90 0 180 50" stroke="#1f6fe0" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="20" cy="80" r="14" fill="url(#st)"/><circle cx="180" cy="50" r="14" fill="url(#st)"/></svg><span>Wires: drag from stud to stud</span></button>`:'');
  e.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('pointerdown',ev=>grab(ev,b.dataset.t)))}
function acts(){const k=G.k,a=$('#acts'),run=!!G.run,b=(id,t,c='',d=false)=>`<button id="${id}" class="${c}" ${d?'disabled':''}>${t}</button>`;
  const m={e:run?'Power off':'Power on',g:run?'Stop':'Start motor',c:'Launch',t:'Launch',h:'Push',a:'Start over'}[k.b],sel=G.sel;
  a.innerHTML=b('pw',m,run?'stop':'go')+(k.sol&&!run?(isE()?b('tn','Turn','',!sel||!sel.t):b('ly','Front/back','',!sel||sel.fix))+b('rm','Remove','',!sel||sel.fix)+b('wt','Info','',!sel||!sel.t)+b('ud','Undo','',!G.hist.length)+b('cl','Clear','',!(G.parts.length+G.wires.length+G.gears.length)):'')+b('hp','Clue')+(isE()?b('pl','Plan'):'');
  $('#pw').onclick=power;$('#hp').onclick=clue;if($('#pl'))$('#pl').onclick=plan;if(!k.sol||run)return;
  if($('#tn'))$('#tn').onclick=turn;if($('#ly'))$('#ly').onclick=layer;$('#rm').onclick=remove;$('#wt').onclick=()=>about(G.sel.t);
  $('#ud').onclick=()=>{const h=G.hist.pop();if(h){[G.parts,G.wires,G.gears]=JSON.parse(h);changed()}};
  $('#cl').onclick=()=>{snap();G.parts=[];G.wires=[];G.gears=[];changed()}}
function turn(){const p=G.sel;if(!p||!p.t)return;snap();for(let i=1;i<4;i++){const r=(p.r+i)&3;// spin about the middle of the part
    const m=MID(p.t),o=ROTV(m,p.r),n=ROTV(m,r),x=Math.round(p.x+(o[0]-n[0])/100),y=Math.round(p.y+(o[1]-n[1])/100);if(fits(p.t,x,y,r)){p.x=x;p.y=y;p.r=r;break}}
  click();G.done=G.k.goals.map(()=>0);keep();draw();acts();panel()}
const ROTV=(m,r)=>[[m[0],m[1]],[-m[1],m[0]],[-m[0],-m[1]],[m[1],-m[0]]][r&3];
const fits=(t,x,y,r)=>BB.pins(t,x,y,r).every(p=>p[0]>=0&&p[0]<=9&&p[1]>=0&&p[1]<=6);
function layer(){const g=G.sel;if(!g)return;const o=G.all.filter(q=>q!==g),n={...g,l:1-g.l};if(BB.gearFits(o,n)){snap();g.l=n.l;click();keep();draw();acts()}else say('It does not fit there. Another gear is in the way.')}
function remove(){const s=G.sel;if(!s)return;snap();G.parts=G.parts.filter(p=>p!==s);G.wires=G.wires.filter(p=>p!==s);G.gears=G.gears.filter(p=>p!==s);click();changed()}
addEventListener('keydown',e=>{if(!G||D.open||G.run)return;if((e.key==='Delete'||e.key==='Backspace')&&G.sel){e.preventDefault();remove()}if(e.key==='r'&&isE())turn()});
function plan(){const k=G.k;if(k.help==='solo'&&!S.st[k.id])return dlg(`<h2>Plan locked</h2><p>This one is on your own. When it works, the plan unlocks so you can compare.</p><div class="row"><button class="go" data-shut>OK</button></div>`);
  if(k.help!=='guide'&&!S.st[k.id])G.usedClue=true;
  dlg(`<h2>Plan: ${k.n}</h2>${planSvg(k)}<p style="margin-top:12px">This is a real circuit diagram. Lines are wires, and a black dot means the wires join. Each part has its own symbol. You can lay out your parts in a different way, if the connections are the same.</p><div class="row"><button class="go" data-shut>Close</button></div>`,1)}
function clue(){const k=G.k;G.usedClue=true;G.clue++;if(k.sol&&G.clue>1&&!G.run){G.ghost=true;G.usedSteps=true;draw()}panel();$('#clu')?.scrollIntoView({block:'nearest'});say(k.sol&&G.clue===1?'Press again if you want to see the next step on the board.':'')}

/* ---------- side panel ---------- */
const tick=ok=>ok?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1fc7b6"/><path d="M6.500 12.500l3.500 3.500 7.500-8" stroke="#04201d" stroke-width="3" fill="none"/></svg>':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#a08d77" stroke-width="2.500"/></svg>';
const goalsHtml=()=>`<div id="gl"><h3>Goal</h3>${G.k.goals.length>1||G.k.goals[0].t!==G.k.goal?`<p style="margin-bottom:6px">${G.k.goal}</p>`:''}${G.k.goals.map((g,i)=>`<div class="goal ${G.done[i]?'ok':''}">${tick(G.done[i])}<span>${g.t}</span></div>`).join('')}</div>`;
function panel(){if(!G)return;const k=G.k,e=$('#side'),te=TEACH[k.id];let h='';
  if(G.run&&k.car)h+='<svg id="arena" viewBox="0 0 100 100"></svg>';
  if(G.run&&isG()&&(k.o.kind==='winch'||k.o.kind==='truck'))h+='<svg id="arena" viewBox="0 0 100 70"></svg>';
  h+=goalsHtml();
  if(G.note)h+=`<p class="warn" id="note">${G.note}</p>`;
  if(G.run&&isE())h+=controls();
  if(k.b==='a')h+=`<div><h3>Drive the arm</h3>${[['s','Shoulder','shoulder'],['e','Elbow','elbow'],['c','Open the claw','claw']].map(([v,n,j])=>{const q=joint(j);return `<div class="ctl"><label for="a_${v}">${n}</label><input type="range" id="a_${v}" min="0" max="1" step=".01" value="${G.arm[v]}">${q.ok?q.r<.95?`<span class="warn">Strong enough, but it runs out of movement (${Math.round(q.r*100)}% of the way).</span>`:'<span style="color:var(--teal)">Good match for this joint.</span>':`<span class="warn">Too weak. It pushes ${q.f} newtons, but needs ${NEED[j].f}.</span>`}</div>`}).join('')}</div>`;
  if(k.b==='h'){const q=BB.hydro(G.set.pump,G.set.cyl,G.set.fluid);h+=`<div><h3>Your numbers</h3><p>Force at the box: <b>${q.force.toFixed(0)} newtons</b>. It needs ${k.load}.</p><p>How far it can move: <b>${q.travel.toFixed(1)} cm</b>.</p></div>`}
  if((k.b==='c'||k.b==='t')&&G.shots.length)h+=`<div><h3>Your shots</h3>${G.shots.slice(-5).map((f,i)=>`<p>${f.txt}</p>`).join('')}</div>`;
  if(G.ask&&!G.run&&!G.done.every(Boolean))h+=`<div class="card think"><h3>What do you think?</h3><p>${te.q}</p>${te.a.map((a,i)=>`<button data-a="${i}">${a}</button>`).join('')}</div>`;
  else if(S.th[k.id]!=null&&TEACH[k.id].q&&S.x!=='off'&&G.done.every(Boolean))h+=`<div class="card"><h3>${S.th[k.id]===te.r?'You were right':'Now you know'}</h3><p>${te.x}</p></div>`;
  if(k.sol&&!G.run){const n=next();
    if(G.ghost){h+=n?`<div class="card"><h3>Step ${stepNo()} of ${k.sol.length}</h3><p>${n.w?'Drag a wire between the two green circles.':`Put the <b>${PARTS[n.t].n}</b> where you see the green ${isG()?'ring':'circles'}.${n.l?' It goes in front, on the same axle or plane as the ring shows.':''}`}</p>${n.why&&S.x!=='off'?`<p class="why"><b>Why:</b> ${n.why}</p>`:''}</div>`:`<div class="card"><h3>All parts are in</h3><p>Press <b>${isG()?'Start motor':'Power on'}</b> and test each goal.</p></div>`;
      if(n&&!n.w&&isNew(n.t))h+=card(n.t);
      h+=`<button id="hs">Hide the steps</button>`}
    else{const nw=[...new Set(k.sol.filter(s=>!s.w).map(s=>s.t))].filter(isNew);if(nw.length)h+=`<div><h3>${S.x==='on'?'Parts in this kit':'New in this kit'}</h3></div>`+nw.map(t=>card(t,(k.sol.find(s=>s.t===t&&s.why)||{}).why)).join('');if(k.help==='guide')h+=`<button id="hs">Show the steps</button>`}}
  if(k.slots&&k.b!=='a'){const nw=k.slots.filter(isNew);if(nw.length)h+=nw.map(t=>card(t)).join('')}
  if(G.clue)h+=`<div class="card" id="clu"><h3>Clue</h3><p>${k.clue}</p>${G.clue>1&&isE()?`<p class="why">${diagnose()||'All the ends are connected. Check that each part goes to the right place.'}</p>`:''}</div>`;
  if(k.note)h+=`<p style="color:var(--soft)">${k.note}</p>`;
  const y=e.scrollTop;e.innerHTML=h;e.scrollTop=y;
  e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{S.th[k.id]=+b.dataset.a;G.ask=false;save();click();say('Good. Now build it and find out.');panel()});
  if($('#hs'))$('#hs').onclick=()=>{G.ghost=!G.ghost;if(G.ghost)G.usedSteps=true;else if(!G.parts.length&&!G.wires.length&&!G.gears.length)G.usedSteps=false;draw();panel()};
  for(const v of['s','e','c']){const r=$('#a_'+v);if(r)r.oninput=()=>{G.arm[v]=+r.value;armTick()}}
  bindControls();if(k.car&&G.run)arena()}
const CN={light:['Dark','Bright'],temp:['Cold','Hot'],sweat:['Calm','Nervous']};
function controls(){const k=G.k,c=G.run.c;let h='<div id="ctl"><h3>Try it</h3>';
  for(const e of k.env||[]){if(e==='door')h+=`<button data-e="door" class="${G.env.door?'on':''}">${G.env.door?'Close the door':'Open the door'}</button>`;
    else if(e==='touch')h+=`<button data-h="touch">Hold to touch the pads</button>`;
    else h+=`<div class="ctl"><label for="e_${e}">${(k.envNames||{})[e]||{light:'Light',temp:'Heat',sweat:'How you feel'}[e]}: ${CN[e].join(' to ')}</label><input type="range" id="e_${e}" data-r="${e}" min="0" max="1" step=".01" value="${G.env[e]}"></div>`}
  const n={};c.parts.forEach((p,i)=>{const q=(n[p.t]=(n[p.t]||0)+1),m=c.parts.filter(z=>z.t===p.t).length>1?' '+q:'';
    if(p.k==='sw')h+=`<button data-c="${i}" class="${p.on?'on':''}">Switch${m}: ${p.on?'on':'off'}</button> `;
    if(p.k==='sp2')h+=`<button data-c="${i}" class="${p.pos?'on':''}">Flip switch${m}</button> `;
    if(p.k==='btn')h+=`<button data-b="${i}">Hold the push button</button> `;
    if(p.k==='lamp'&&k.id==='l3')h+=`<button data-c="${i}">${p.out?'Put bulb'+m+' back':'Take out bulb'+m}</button> `;
    if(p.k==='pot')h+=`<div class="ctl"><label for="k_${i}">${PARTS[p.t].n}</label><input type="range" id="k_${i}" data-k="${i}" min="0" max="1" step=".01" value="${p.v}"></div>`});
  return h+'<p style="color:var(--soft);margin-top:8px">Tap a wire or a part on the board to measure it.</p></div>'}
function toggle(p){if(p.k==='sw')p.on=!p.on;else if(p.k==='sp2')p.pos=1-p.pos;else if(p.k==='lamp'&&G.k.id==='l3')p.out=!p.out;else return false;click();return true}
function bindControls(){const e=$('#ctl');if(!e||!G.run)return;const c=G.run.c;
  e.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{G.env.door=G.env.door?0:1;click();panel()});
  e.querySelectorAll('[data-r]').forEach(b=>b.oninput=()=>G.env[b.dataset.r]=+b.value);
  e.querySelectorAll('[data-k]').forEach(b=>b.oninput=()=>c.parts[b.dataset.k].v=+b.value);
  e.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{toggle(c.parts[b.dataset.c]);panel()});
  const hold=(b,f)=>{b.style.touchAction='none';b.onpointerdown=ev=>{b.setPointerCapture(ev.pointerId);f(1);b.classList.add('on');click()};b.onpointerup=b.onpointercancel=()=>{f(0);b.classList.remove('on')};b.oncontextmenu=ev=>ev.preventDefault();b.onkeydown=ev=>{if(ev.key===' '&&!ev.repeat)f(1)};b.onkeyup=()=>f(0)};
  e.querySelectorAll('[data-h]').forEach(b=>hold(b,v=>G.env.touch=v));
  e.querySelectorAll('[data-b]').forEach(b=>hold(b,v=>c.parts[b.dataset.b].on=!!v))}

/* find the mistake, in plain words */
function diagnose(){const c=G.run?G.run.c:null,deg={};const add=p=>deg[p]=(deg[p]||0)+1;G.parts.forEach(p=>BB.pins(p.t,p.x,p.y,p.r).forEach(add));G.wires.forEach(w=>{add(w.a);add(w.b)});
  if(!G.parts.some(p=>p.t==='bat'||p.t==='solar'))return 'There is no battery yet. Nothing can push the electricity.';
  for(const p of G.parts){const pins=BB.pins(p.t,p.x,p.y,p.r),k=T[p.t].k;const lo=pins.map((q,i)=>deg[q]<2?i:-1).filter(i=>i>=0);
    if(k==='pot'){if(lo.length>1)return `The ${PARTS[p.t].n.toLowerCase()} needs its middle pin and one end pin connected.`;continue}
    if(lo.length)return k==='npn'?`Pin ${'BCE'[lo[0]]} of a transistor is not connected to anything.`:`One side of the ${PARTS[p.t].n.toLowerCase()} is not connected to anything.`}
  if(c)for(const p of c.parts)if((p.k==='led'||p.k==='buz')&&p.vab<-1)return `The ${PARTS[p.t].n} is backward. Its plus side must face the battery plus.`;
  if(c&&c.parts.some(p=>p.k==='sw'&&!p.on)&&c.peak<1e-4)return 'A switch is off. Tap it to turn it on.';
  return ''}

/* ---------- power ---------- */
function power(){const k=G.k;if(G.anim)return;ac();
  if(k.b==='c'||k.b==='t')return launch();if(k.b==='h')return pushLift();
  if(k.b==='a'){G.arm={s:0,e:0,c:0};G.ball={x:826,y:0,in:0};G.done=[0];draw();return panel()}
  if(G.run){stop();return}
  G.sel=G.held=null;G.note='';
  if(isE()){if(!G.parts.length)return say('Put some parts on the board first.');
    G.run={c:new BB.Circuit(G.parts,G.wires),hold:k.goals.map(()=>0),mem:k.goals.map(()=>({})),t0:0};if(k.car)G.env.car=new BB.Car(k.car);G.env.time=0;G.env.touch=0}
  else G.run={h:0,hold:[0],mem:{h:0},t0:0};
  tone(300,.15,.1);tone(600,.2,.1,'sine',.08);draw();tray();acts();panel();let last=performance.now();
  if(isG()){const s=G.sol;if(s.jam)G.note='The gears are jammed. Three gears that all touch each other cannot turn.';else if(!s.linked)G.note='The motor turns, but it does not reach the other axle. Look for a gap between the teeth.';else if(s.stall)G.note='The motor is not strong enough. It needs a slower, stronger set of gears.';if(G.note){bad();G.trouble=G.trouble||s.jam;panel()}}
  const loop=now=>{if(!G||!G.run)return;const dt=Math.min(.05,(now-last)/1000);last=now;isE()?tickE(dt):tickG(dt);if(G&&G.run)raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
function stop(){cancelAnimationFrame(raf);buzz(false);G.run=null;G.env.car=null;draw();tray();acts();panel()}
function tickE(dt){const r=G.run,c=r.c,k=G.k,E=G.env,n=Math.max(1,Math.round(dt/.005));
  for(let i=0;i<n;i++){const h=dt/n;E.time+=h;
    if(E.car){const s=E.car.sense();for(const p of c.parts){if(p.t==='ldrL')p.light=s.L;if(p.t==='ldrR')p.light=s.R}}
    c.step(h,E);
    if(E.car){const l=c.parts.find(p=>p.t==='motL'),q=c.parts.find(p=>p.t==='motR');E.car.move(l?l.w:0,q?q.w:0,h);if(k.car==='lamp'&&Math.hypot(E.car.x-E.car.lamp[0],E.car.y-E.car.lamp[1])<9){E.car.nextLamp();win()}}
    if(c.event){const v=c.event;bad();G.trouble=true;c.event=null;
      if(v.type==='short'){stop();G.note='Short circuit! The battery plus goes straight to minus with nothing in between. A real battery would get very hot, so the power is off. Find the shortcut.';panel();return}
      G.note=v.type==='ledburn'?'Pop! Too much current burned the LED. It needs a resistor in its path. Turn the power off to get a new one.':'The transistor got too hot and burned. Too much current went into it. Turn the power off to get a new one.';panel()}
    k.goals.forEach((g,j)=>{if(G.done[j])return;let ok=false;try{ok=!!g.f(c.parts,E,r.mem[j])}catch(e){}r.hold[j]=ok&&!c.parts.some(p=>p.burn)?r.hold[j]+h:0;if(r.hold[j]>=(g.hold??.3)&&(g.after==null||G.done[g.after])){G.done[j]=1;tone(880,.15,.12,'triangle');tone(1175,.2,.12,'triangle',.09);const gl=$('#gl');if(gl)gl.outerHTML=goalsHtml()}})}
  let bzOn=false;
  c.parts.forEach((p,i)=>{const q=R.p[i];if(!q)return;const b=Math.min(1,p.b||0);
    if(q.glo){q.glo.setAttribute('opacity',(b*.95).toFixed(2));q.fil.setAttribute('opacity',(b*.9).toFixed(2))}
    if(q.spin)q.spin.setAttribute('transform',`rotate(${(p.a*180/Math.PI%360).toFixed(1)} 100 0)`);
    if(q.brn)q.brn.setAttribute('opacity',p.burn?1:0);
    if(q.bulb)q.bulb.setAttribute('transform',p.out?'translate(46 -56) rotate(28 100 0)':'');
    if(p.k==='sw')q.lev.setAttribute('transform',`translate(${p.on?26:-26} 0)`);
    if(p.k==='sp2'){q.lev.setAttribute('transform',`translate(0 ${p.pos?30:-30})`);q.arm.setAttribute('d',`M70 0L132 ${p.pos?52:-52}`)}
    if(p.k==='btn')q.lev.setAttribute('transform',p.on?'translate(8 0) scale(.92)':'');
    if(p.k==='door')q.lev.setAttribute('transform',E.door?'translate(0 -34)':'');
    if(q.kn)q.kn.setAttribute('transform',`rotate(${(p.v-.5)*270} 100 0)`);
    if(p.k==='buz'){bzOn=bzOn||p.b>0;q.wav.setAttribute('opacity',p.b?.4+.5*Math.abs(Math.sin(E.time*30)):0)}});
  buzz(bzOn);
  c.wires.forEach((w,i)=>{const f=R.w[i];if(!f)return;const a=Math.abs(w.i);if(a<2e-5){f.setAttribute('opacity',0);return}w.ph=(w.ph||0)-Math.sign(w.i)*dt*Math.min(260,30+Math.sqrt(a)*620);f.setAttribute('opacity',Math.min(1,.45+a*20));f.setAttribute('stroke-dashoffset',w.ph.toFixed(1))});
  if(k.light!=null)$('#stage').style.boxShadow=`inset 0 0 0 2000px rgba(5,5,25,${(1-E.light)*.45})`,$('#sv').style.filter=`brightness(${.55+E.light*.45})`;
  if(E.car)arena();if(G.meter&&(r.mt=(r.mt||0)+dt)>.2){r.mt=0;meter()}
  r.t0+=dt;if(r.t0>2.5&&!r.dg&&k.help!=='solo'&&!G.done.some(Boolean)){r.dg=1;const d=diagnose();if(d&&!G.note){G.note=d;panel()}}
  if(G.done.every(Boolean)&&!r.won){r.won=1;finish()}}
const amps=i=>{i=Math.abs(i);return i<1e-6?'no current':i<1e-3?(i*1e6).toFixed(0)+' microamps':(i*1e3).toFixed(i<.01?1:0)+' milliamps'};
function meter(){const m=G.meter;if(!m||!G.run)return;const c=G.run.c;let s;if(m.w!=null)s=`Meter: ${amps(c.wires[m.w].i)} in this wire`;else{const p=c.parts[m.p];if(p.burn)s=`${PARTS[p.t].n}: burned`;else{const v=p.k==='npn'?c.V[p.n[1]]-c.V[p.n[2]]:p.k==='pot'?c.V[p.n[0]]-c.V[p.n[2]]:p.vab;s=`${PARTS[p.t].n}: ${Math.abs(v||0).toFixed(1)} volts`+(p.k==='pot'||p.k==='sp2'||p.i===undefined||['ldr','ntc','sw','btn','door','pads','skin','solar'].includes(p.k)?'':`, ${amps(p.i)}`)}}
  const e=$('#say');e.textContent=s;e.hidden=false;clearTimeout(say.t)}
function arena(){const e=$('#arena'),c=G.env.car;if(!e||!c)return;const m=G.k.car;
  if(!e.dataset.k){e.dataset.k=1;e.innerHTML=DEFS+(m==='line'?`<path d="M${BB.track.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}z" fill="none" stroke="#161616" stroke-width="5.6"/>`:m==='go'?Array.from({length:20},(_,i)=>`<rect x="${i*5}" y="${i%2?6:9}" width="5" height="3" fill="#161616"/><rect x="${i*5}" y="${i%2?9:6}" width="5" height="3" fill="#fff"/>`).join(''):'')+`<path id="trl" fill="none" stroke="#1fc7b6" stroke-width="1" stroke-dasharray="1 2" stroke-linecap="round"/><g id="tg"></g><g id="cr">${img('robot',-9.5,-7.5,19,15)}</g>`;
    if(m==='star')$('#tg').innerHTML=`<g transform="translate(${c.star[0]-8} ${c.star[1]-8}) scale(.67)">${star(1).replace(/<\/?svg[^>]*>/g,'')}</g>`}
  if(m==='lamp')$('#tg').innerHTML=`<circle cx="${c.lamp[0]}" cy="${c.lamp[1]}" r="17" fill="url(#gw)"/>${img('lamp',c.lamp[0]-3,c.lamp[1]-7,6,12)}<text x="4" y="8" font-size="6" font-weight="700" fill="#222">${Math.min(3,c.got)} of 3</text>`;
  const l=c.trail[c.trail.length-1];if(!l||Math.hypot(l[0]-c.x,l[1]-c.y)>1.5){c.trail.push([+c.x.toFixed(1),+c.y.toFixed(1)]);if(c.trail.length>220)c.trail.shift();$('#trl').setAttribute('d','M'+c.trail.map(p=>p.join(' ')).join('L'))}
  $('#cr').setAttribute('transform',`translate(${c.x} ${c.y}) rotate(${c.h*180/Math.PI})`)}
function tickG(dt){const r=G.run,s=G.sol,k=G.k;r.a=(r.a||0)+s.motor*dt*2.2;
  G.all.forEach((g,i)=>{if(R.g[i])R.g[i].setAttribute('transform',`rotate(${((s.ph[i]+(s.W[i]||0)*r.a)*180/Math.PI).toFixed(2)})`)});
  if(R.load&&s.linked)R.load.setAttribute('transform',`rotate(${(s.n*r.a*180/Math.PI).toFixed(2)})`);
  if(k.o.kind==='winch'||k.o.kind==='truck'){r.mem.h=Math.min(1,r.mem.h+Math.abs(s.out)*dt*(k.o.kind==='truck'?6:2));const h=r.mem.h,e=$('#arena');if(e)e.innerHTML=DEFS+(k.o.kind==='winch'?`<rect width="100" height="70" fill="#cfe3ee"/><path d="M0 64H100V70H0z" fill="#8a6a45"/><path d="M50 0V${36-h*34}" stroke="#333" stroke-width="1"/>${img('crate',37,36-h*34,26,26)}`:`<rect width="100" height="70" fill="#cfe3ee"/><path d="M0 64L100 30V70H0z" fill="#5f9a3f"/><g transform="translate(${14+h*68} ${59.2-h*68*.34}) rotate(-18.800)">${img('truck',-14,-15.500,28,16.500)}</g><path d="M92 33V12h8l-3 3 3 3h-8" fill="#d8322a" stroke="#333" stroke-width=".6"/>`)}
  k.goals.forEach((g,j)=>{if(G.done[j])return;r.hold[j]=!s.jam&&!s.stall&&g.f(s,r.mem)?r.hold[j]+dt:0;if(r.hold[j]>=(g.hold??.8)){G.done[j]=1;const gl=$('#gl');if(gl)gl.outerHTML=goalsHtml()}});
  r.t0+=dt;if(r.t0>1.2&&!r.dg&&!G.note&&s.linked&&!s.jam&&!s.stall&&(k.o.kind==='ride'||k.o.kind==='prop'||k.o.kind==='clock')&&!G.done.every(Boolean)){r.dg=1;const x=Math.abs(s.n);G.note=`Right now it turns ${x>=1?+x.toFixed(2)+' times the motor speed':+(1/x).toFixed(2)+' times slower than the motor'}, ${s.n>0?'the same way':'the opposite way'}.`;panel()}
  if(G.done.every(Boolean)&&!r.won){r.won=1;finish()}}
function launch(){const k=G.k,L=G.L,f=BB.fly(L,k.walls,k.target);G.anim=1;const t0=performance.now(),me=G;say('');
  const go=now=>{if(G!==me)return;const t=(now-t0)/260;if(t<1){swing(t);return requestAnimationFrame(go)}swing(1);const i=Math.min(f.pts.length-1,Math.floor((now-t0-260)/5)),b=$('#ball');if(!go.w){go.w=1;tone(220,.12,.2,'triangle')}
    b.setAttribute('cx',G.sc.X(f.pts[i][0]));b.setAttribute('cy',G.sc.Y(f.pts[i][1]));if(i<f.pts.length-1)return requestAnimationFrame(go);
    G.anim=0;const d=f.x-k.target.x,lab=k.slots.map(s=>OPTS[s].find(o=>o[0]==G.set[s])[1].toLowerCase()).join(', ');
    f.txt=f.hit==='target'?`Hit! ${lab}`:f.hit==='wall'?`Hit the wall. ${lab}`:`${f.x.toFixed(1)} m, ${Math.abs(d).toFixed(1)} m too ${d<0?'short':'far'}. ${lab}`;
    G.shots.push(f);if(G.shots.length>5)G.shots.shift();if(f.hit==='target'){G.done=[1];win();draw();panel();finish()}else{tone(110,.2,.2);say(f.txt.split('. ')[0]);setTimeout(()=>{if(G===me&&!G.anim){draw();panel()}},900)}};requestAnimationFrame(go)}
function pushLift(){const k=G.k,q=BB.hydro(G.set.pump,G.set.cyl,G.set.fluid),strong=q.force>=k.load,me=G;G.anim=1;const t0=performance.now();
  const go=now=>{if(G!==me)return;const t=Math.min(1,(now-t0)/1600);G.push=strong?t:Math.min(t,G.set.fluid==='air'?.3:.04);G.lift=strong?q.travel*t:0;const s=$('#say');$('#sv').outerHTML=scene();if(t<1)return requestAnimationFrame(go);G.anim=0;
    if(strong&&q.travel>=k.need){G.done=[1];win();panel();finish()}else{bad();G.note=!strong?`Not strong enough. It pushes with ${q.force.toFixed(0)} newtons, but the box needs ${k.load}.`:`Strong enough, but it lifts only ${q.travel.toFixed(1)} cm. ${G.set.fluid==='air'?'The air squeezes and wastes your push.':'It is too wide to go high.'}`;panel();setTimeout(()=>{if(G===me&&!G.anim){G.push=G.lift=0;draw()}},1400)}};G.note='';requestAnimationFrame(go)}
function finish(){const k=G.k,te=TEACH[k.id],me=G;G.done=k.goals.map(()=>1);let s=1+(G.trouble?0:1)+(G.usedSteps||G.usedClue?0:1);const old=S.st[k.id]||0;S.st[k.id]=Math.max(old,s);
  const ts=k.sol?k.sol.filter(q=>!q.w).map(q=>q.t):k.slots.map(q=>PARTS[q]?q:'cyl'),nw=[...new Set(ts)].filter(t=>!S.known.includes(t));S.known.push(...nw);save();if(k.b!=='c'&&k.b!=='t'&&k.b!=='h')win();
  const p=PACK[k.id],nx=p.kits[k.no+1],g=S.th[k.id];
  setTimeout(()=>{if(G!==me)return;dlg(`<h2>${k.n}: it works!</h2><div class="stars" style="margin-bottom:12px">${[1,2,3].map(i=>star(i<=s).replace('<svg','<svg style="width:46px;height:46px"')).join('')}</div>${te.q&&g!=null&&S.x!=='off'?`<p><b>${g===te.r?'Your guess was right.':'Your guess was not right, and that is a good way to learn.'}</b> ${te.x}</p>`:''}<p><b>Remember:</b> ${te.learn}</p>${nw.length&&S.x==='auto'?`<p style="color:var(--soft)">You now know: ${nw.map(t=>PARTS[t].n).join(', ')}. The game will not explain ${nw.length>1?'them':'it'} again unless you ask.</p>`:''}${s<3?`<p style="color:var(--soft)">${G.trouble?'Build it with nothing burning or shorting for one more star. ':''}${G.usedSteps||G.usedClue?'Clear the board and build it again with no steps and no clues for one more star.':''}</p>`:''}<div class="row">${nx?`<button class="go" id="nx">Next: ${nx.n}</button>`:`<button class="go" id="nx">Choose a new pack</button>`}<button data-shut>Keep playing</button><button id="ag">Build it again</button></div>`);
    $('#nx').onclick=()=>{shut();nx?open(nx.id):home()};$('#ag').onclick=()=>{shut();delete S.b[k.id];save();open(k.id);G.ghost=false;G.usedSteps=false;draw();panel();say('No steps this time. You can do it.')}},k.b==='e'||k.b==='g'?1500:900)}

/* ---------- touch ---------- */
const pt=e=>{const s=$('#sv'),m=s.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [p.x,p.y]};
const inBody=(p,q,m=0)=>{const dx=q[0]-p.x*100,dy=q[1]-p.y*100,l=ROTV([dx,dy],4-p.r),[w,h]=BOX[p.t],c=MID(p.t);const up=['lamp','led','ledg'].includes(p.t);const W=up&&(p.r&1)?h:w,H=up&&(p.r&1)?w:h;return Math.abs(l[0]-c[0])<W/2+m&&Math.abs(l[1]-c[1])<H/2+m};
const hitWire=q=>{let b=-1,bd=24;G.wires.forEach((w,i)=>{const e=document.querySelector(`#ws [data-w="${i}"] .fl`),L=e.getTotalLength();for(let s=0;s<=L;s+=12){const p=e.getPointAtLength(s),d=Math.hypot(p.x-q[0],p.y-q[1]);if(d<bd){bd=d;b=i}}});return b};
function bindStage(){const s=$('#sv');if(!s||G.k.slots)return;s.onpointerdown=down}
function where(t,q){ // best place for a part dropped at q
  if(isG()){let x=Math.round(q[0]/100),y=Math.round(q[1]/100);const n=G.ghost&&next();if(n&&n.t===t&&Math.hypot(n.x*100-q[0],n.y*100-q[1])<130)return {...n};x=Math.max(0,Math.min(14,x));y=Math.max(0,Math.min(8,y));return{t,x,y}}
  const n=G.ghost&&next();if(n&&n.t===t){const m=ROTV(MID(t),n.r);if(Math.hypot(n.x*100+m[0]-q[0],n.y*100+m[1]-q[1])<150)return{t,x:n.x,y:n.y,r:n.r}}
  const m=MID(t);let x=Math.round((q[0]-m[0])/100),y=Math.round((q[1]-m[1])/100);const tri=T[t].pins,mx=Math.max(...tri.map(p=>p[0])),mn=Math.min(...tri.map(p=>p[1])),My=Math.max(...tri.map(p=>p[1]));x=Math.max(0,Math.min(9-mx,x));y=Math.max(-mn,Math.min(6-My,y));return{t,x,y,r:0}}
const onBoard=q=>isG()?q[0]>-60&&q[0]<1460&&q[1]>-60&&q[1]<860:q[0]>-90&&q[0]<990&&q[1]>-90&&q[1]<690;
function place(t,q){const w=where(t,q);
  if(isG()){let g={t,x:w.x,y:w.y,l:w.l??0};if(!BB.gearFits(G.all,g)){g={...g,l:1-g.l};if(!BB.gearFits(G.all,g)){say('It does not fit there. The gears would overlap.');bad();return false}}snap();G.gears.push(g);changed();G.sel=G.gears[G.gears.length-1]}
  else{snap();const p={t:w.t,x:w.x,y:w.y,r:w.r};G.parts.push(p);changed();if(!G.ghost)G.sel=p}
  G.held=null;click();draw();tray();acts();return true}
function grab(ev,t){if(G.run||left(t)<1)return;const el=ev.currentTarget,x0=ev.clientX,y0=ev.clientY;let drag=false,gh=null;
  const mv=e=>{const dx=e.clientX-x0,dy=e.clientY-y0;if(!drag){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*.8||e.pointerType==='mouse'&&Math.hypot(dx,dy)>8){drag=true;gh=document.createElement('div');gh.style.cssText='position:fixed;z-index:50;width:130px;pointer-events:none;transform:translate(-50%,-60%);opacity:.92';gh.innerHTML=partPic(t);document.body.append(gh)}else return}
    e.preventDefault();gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px'};
  const end=e=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(gh)gh.remove();if(!G)return;
    if(drag&&e.type==='pointerup'){const q=pt(e);if(onBoard(q))place(t,q)}
    else if(!drag&&e.type==='pointerup'&&Math.abs(e.clientX-x0)<10){G.held=G.held===t?null:t;tray();if(G.held){say(`Now tap the board to place the ${PARTS[t].n.toLowerCase()}.`);tone(700,.04,.06)}}};
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',end);addEventListener('pointercancel',end)}
document.addEventListener('touchmove',e=>{if(e.target.closest&&e.target.closest('#sv'))e.preventDefault()},{passive:false});
function down(ev){const q=pt(ev),sv=$('#sv');ev.preventDefault();
  if(G.run)return test(ev,q);
  if(G.held){place(G.held,q);return}
  if(isG()){const c=[...G.all].filter(g=>Math.hypot(g.x*100-q[0],g.y*100-q[1])<BB.GR[g.t]*100).sort((a,b)=>b.l-a.l||BB.GR[a.t]-BB.GR[b.t])[0];G.sel=c&&!c.fix?c:null;draw();acts();if(c&&!c.fix)drag(ev,q,c,g=>{const n={...g,x:Math.max(0,Math.min(14,g.x)),y:Math.max(0,Math.min(8,g.y))},o=G.all.filter(z=>z!==c);if(BB.gearFits(o,n))return n;const m={...n,l:1-n.l};if(BB.gearFits(o,m))return m;say('It does not fit there.');return null});return}
  const gx=Math.round(q[0]/100),gy=Math.round(q[1]/100),near=gx>=0&&gx<10&&gy>=0&&gy<7&&Math.hypot(gx*100-q[0],gy*100-q[1])<36;
  const under=G.parts.some(p=>inBody(p,[gx*100,gy*100],-6)),body=[...G.parts].reverse().find(p=>inBody(p,q));
  if(near&&!under)return wire(ev,[gx,gy]);
  if(body){G.sel=body;draw();acts();drag(ev,q,body,n=>fits(n.t,n.x,n.y,n.r)?n:null);return}
  const w=hitWire(q);G.sel=w>=0?G.wires[w]:null;G.from=null;draw();acts()}
function drag(ev,q0,p,ok){const id=ev.pointerId,o={x:p.x,y:p.y};let mv=false,cur=null;
  const m=e=>{if(e.pointerId!==id)return;const q=pt(e),dx=q[0]-q0[0],dy=q[1]-q0[1];if(!mv&&Math.hypot(dx,dy)<22)return;mv=true;cur=[dx,dy];$('#tmp').innerHTML=isG()?`<g opacity=".6" transform="translate(${o.x*100+dx} ${o.y*100+dy})">${gearArt(p.t)}</g>`:`<g opacity=".65" transform="translate(${o.x*100+dx} ${o.y*100+dy}) rotate(${p.r*90})">${art(p.t,p.r)}</g>`};
  const u=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);if(!G)return;if(mv&&e.type==='pointerup'){const X=o.x*100+cur[0],Y=o.y*100+cur[1];
      if(!onBoard([X+(isG()?0:ROTV(MID(p.t),p.r)[0]),Y+(isG()?0:ROTV(MID(p.t),p.r)[1])])){snap();G.sel=p;G.parts=G.parts.filter(z=>z!==p);G.gears=G.gears.filter(z=>z!==p);changed();say('Back in the tray.');return}
      const n=ok({...p,x:Math.round(X/100),y:Math.round(Y/100)});if(n&&(n.x!==o.x||n.y!==o.y)){snap();Object.assign(p,n);click();G.done=G.k.goals.map(()=>0);keep()}draw();panel();acts()}};
  addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u)}
const addWire=(a,b)=>{if(a+''===b+'')return;const w={a,b};if(G.wires.some(z=>wkey(z)===wkey(w)))return say('There is already a wire there.');snap();G.wires.push(w);click();G.from=null;changed()};
function wire(ev,a){const id=ev.pointerId;if(G.from){const f=G.from;G.from=null;if(f+''!==a+'')return addWire(f,a);$('#tmp').innerHTML='';return}
  const snapTo=q=>{const x=Math.round(q[0]/100),y=Math.round(q[1]/100);return x>=0&&x<10&&y>=0&&y<7&&Math.hypot(x*100-q[0],y*100-q[1])<48?[x,y]:null};let to=null,moved=false;
  $('#tmp').innerHTML=`<circle cx="${a[0]*100}" cy="${a[1]*100}" r="26" fill="none" stroke="#ffcf24" stroke-width="8"/>`;
  const m=e=>{if(e.pointerId!==id)return;const q=pt(e);to=snapTo(q);if(Math.hypot(q[0]-a[0]*100,q[1]-a[1]*100)>45)moved=true;const e2=to||[q[0]/100,q[1]/100];$('#tmp').innerHTML=`<path d="${wpath({a,b:e2})}" fill="none" stroke="${to?'#0ea394':'#888'}" stroke-width="13" stroke-linecap="round"/><circle cx="${e2[0]*100}" cy="${e2[1]*100}" r="${to?28:14}" fill="none" stroke="#ffcf24" stroke-width="8"/>`};
  const u=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);if(!G||!$('#tmp'))return;if(e.type!=='pointerup'){$('#tmp').innerHTML='';return}
    if(moved){$('#tmp').innerHTML='';if(to)addWire(a,to)}else{G.from=a;$('#tmp').innerHTML=`<circle cx="${a[0]*100}" cy="${a[1]*100}" r="28" fill="none" stroke="#ffcf24" stroke-width="9"/>`;say('Now tap another stud to join them with a wire.')}};
  addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u)}
function test(ev,q){if(!isE())return;const c=G.run.c,i=[...G.parts].map((p,j)=>j).reverse().find(j=>inBody(G.parts[j],q,8));
  if(i!=null){const p=c.parts[i];
    if(p.k==='btn'){p.on=true;click();const u=e=>{if(e.pointerId===ev.pointerId){p.on=false;removeEventListener('pointerup',u);removeEventListener('pointercancel',u)}};addEventListener('pointerup',u);addEventListener('pointercancel',u);return}
    if(p.k==='pads'){G.env.touch=1;const u=()=>{if(G)G.env.touch=0;removeEventListener('pointerup',u)};addEventListener('pointerup',u);return}
    if(p.k==='door'){G.env.door=G.env.door?0:1;click();return panel()}
    if(p.k==='pot'){const v0=p.v,x0=ev.clientX,y0=ev.clientY,m=e=>{p.v=Math.max(0,Math.min(1,v0+(e.clientX-x0-(e.clientY-y0))/170));const r=$('#k_'+i);if(r)r.value=p.v},u=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u)};addEventListener('pointermove',m);addEventListener('pointerup',u);G.meter=null;return}
    if(toggle(p)){panel();return}
    G.meter={p:i};return meter()}
  const w=hitWire(q);if(w>=0){G.meter={w};meter()}else{G.meter=null;say('')}}

window.__bb={planRoute,planSvg,get G(){return G},S,open,home,pack,power,next,place,addWire,panel,draw,tray,KIT,about};
home();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
