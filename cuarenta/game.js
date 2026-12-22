'use strict';
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms));
document.body.insertAdjacentHTML('afterbegin',DEFS);
const read=k=>{try{return JSON.parse(localStorage.getItem('cuarenta-'+k))}catch{return null}},keep=(k,v)=>{try{v==null?localStorage.removeItem('cuarenta-'+k):localStorage.setItem('cuarenta-'+k,JSON.stringify(v))}catch{}};
const set={n:2,h:1,b:1,sound:true,deck:'andes',tab:'red',...read('set')};if(!DECKS[set.deck])set.deck='andes';deck=set.deck;
const clean=s=>String(s??'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim().slice(0,12);
const myName=()=>clean($('name').value)||'Player';
let myId=read('id');if(typeof myId!=='string'){myId=Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(36)).join('');keep('id',myId)}

/* ---------- sound ---------- */
let AC=null;const au=()=>{if(!AC)try{AC=new(window.AudioContext||webkitAudioContext)()}catch{}AC?.state==='suspended'&&AC.resume()};
addEventListener('pointerdown',au,{passive:true});
function tone(f,t=0,d=.35,v=.16,ty='triangle'){if(!AC||!set.sound)return;const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+d)}
function flick(t=0,v=.2){if(!AC||!set.sound)return;const n=AC.sampleRate*.05|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=2200;g.gain.value=v*2;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start(AC.currentTime+t)}
const tune=a=>a.forEach((f,i)=>tone(f,i*.1,.45));

/* ---------- the host device runs the game ----------
   S: seats [{id,name,bot,c}], G: the full game. Other devices only get what their seat may see. */
let S=null,G=null,net=null,role=null,tick=0,away={};
const PRE='family-cuarenta-game-',VER=1,CAN=typeof Peer==='function';
const newCode=()=>String(1000+E.rnd(9000));
const bots=['Rosa','Luis','Carmen'];
const seatsFor=n=>Array.from({length:n},(_,i)=>i?{id:null,name:bots[i-1],bot:true}:{id:myId,name:myName(),bot:false});
const pub=()=>S.map(s=>({name:s.name,bot:s.bot,on:s.bot||s.id===myId||!!s.c}));
const tx=(c,m)=>{try{c?.open&&c.send(m)}catch{}};
function cast(){if(!S)return;const p=pub();
 S.forEach((s,i)=>{if(s.bot)return;const m=G?{t:'view',v:VER,view:{...E.view(G,i),ps:p}}:{t:'lobby',v:VER,ps:p,me:i,code:net?.code};
  if(s.id===myId){if(G)onView(structuredClone(m.view));else lobby(m)}else tx(s.c,m)});
 if(G)keep('game',G.phase==='over'?null:{G,S:S.map(({id,name,bot})=>({id,name,bot})),code:net?.code||null,h:set.h})}
const pause=ev=>ev?.k==='play'?900+(ev.take.length?900:0)+(ev.caida||ev.limpia?1300:0):ev?.k==='deal'?1100+(ev.r.length||ev.four?1500:0):600;
function drive(){clearTimeout(tick);if(role!=='host'||!G)return;const d=pause(G.ev),go=(f,ms)=>tick=setTimeout(()=>{if(!G)return;f();cast();drive()},ms);
 if(G.phase==='deal')go(()=>E.deal(G),d);
 else if(G.phase==='count')go(()=>E.count(G),d);
 else if(G.phase==='play'){const s=S[G.turn],gone=!s.bot&&s.id!==myId&&!s.c;if(s.bot||gone)go(()=>{if(gone&&s.c)return;const b=E.bot(G,G.turn,set.h);E.play(G,G.turn,b.c,b.o)},gone?25000:d+500)}}
function act(i,m){if(!G)return;if(m.t==='play'&&m.sv===G.sv&&Number.isInteger(m.c)&&Number.isInteger(m.o)){if(E.play(G,i,m.c,m.o)){cast();drive()}}
 else if(m.t==='next'&&m.sv===G.sv){if(G.phase==='sum')E.next(G);else if(G.phase==='over')E.again(G);else return;cast();drive()}}
const say=m=>role==='host'?act(S.findIndex(s=>s.id===myId),m):tx(net?.c,m);
function begin(){G=E.newGame(S.length,{both:!!set.b});cast();drive()}

/* ---------- linking devices (PeerJS, then straight from device to device) ---------- */
function unlink(){const n=net;net=null;if(!n)return;n.stop=true;clearTimeout(n.timer);clearInterval(n.beat);setTimeout(()=>{try{n.p?.destroy()}catch{}},400)}
const again=(n,ms)=>{if(n.stop)return;clearTimeout(n.timer);n.timer=setTimeout(()=>!n.stop&&n.dial(),ms)};
function openHost(code){unlink();const n=net={code,up:false,tries:0};
 n.dial=()=>{if(n.p&&!n.p.destroyed){if(n.p.open)return;if(n.p.disconnected&&n.up){try{n.p.reconnect()}catch{}return again(n,5000)}n.p.destroy()}
  const p=n.p=new Peer(PRE+n.code,window.CUA_PEER);
  p.on('open',()=>{if(n.p!==p||n.stop)return;n.up=true;clearTimeout(n.timer);if(!G)cast()});
  p.on('connection',c=>{if(n.p===p&&!n.stop){c.on('data',m=>hostHear(n,c,m));c.on('close',()=>drop(c));c.on('error',()=>drop(c));setTimeout(()=>{if(!S?.some(s=>s.c===c))c.close()},15000)}});
  p.on('disconnected',()=>{if(n.p===p)again(n,2000)});
  p.on('error',e=>{if(n.p!==p||n.stop)return;if(e.type==='unavailable-id'){p.destroy();if(!n.up&&!G){n.code=newCode();return again(n,100)}return again(n,4000)}
   if(e.type==='peer-unavailable')return;if(!n.up&&!G&&++n.tries>3)return fail('Could not start. Check the internet and try again.');if(!p.open)again(n,2500)});
  again(n,12000)};
 n.beat=setInterval(()=>S?.forEach(s=>{if(s.c){if(Date.now()-s.seen>12000)drop(s.c);else tx(s.c,{t:'hi'})}}),3000);n.dial()}
function drop(c){const s=S?.find(x=>x.c===c);if(!s)return;s.c=null;try{c.close()}catch{}if(!G){Object.assign(s,{id:null,bot:true,name:bots[S.indexOf(s)-1]})}cast();drive()}
function hostHear(n,c,m){if(n.stop||!m||typeof m!=='object'||!S)return;const s=S.find(x=>x.c===c);if(s)s.seen=Date.now();
 if(m.t==='join'){if(m.v!==VER)return tx(c,{t:'no',w:'Refresh the page on every device, then try again.'});const id=String(m.id||'').slice(0,60);if(!id||id===myId)return tx(c,{t:'no',w:'This device already has the game open.'});
  let q=S.find(x=>x.id===id)||(!G&&S.find((x,i)=>i&&x.bot));if(!q){tx(c,{t:'no',w:'That game is full.'});return setTimeout(()=>c.close(),600)}
  const old=q.c;Object.assign(q,{id,name:clean(m.name)||'Player',bot:false,c,seen:Date.now()});if(old&&old!==c)try{old.close()}catch{}cast();return drive()}
 if(!s)return;if(m.t==='bye'){const i=S.indexOf(s),nm=s.name;Object.assign(s,{id:null,bot:true,c:null,name:G?nm:bots[i-1]});cast();return drive()}
 act(S.indexOf(s),m)}
function openGuest(code){unlink();const n=net={code,tries:0,live:false};
 const call=()=>{if(n.live||n.stop)return;try{n.c?.close()}catch{}const c=n.c=n.p.connect(PRE+code,{reliable:true,serialization:'json'});
  c.on('open',()=>{if(n.c!==c||n.stop)return;n.live=true;n.seen=Date.now();clearTimeout(n.timer);tx(c,{t:'join',v:VER,id:myId,name:myName()});say2()});
  c.on('data',m=>{if(n.c===c&&!n.stop){n.seen=Date.now();guestHear(m)}});
  const x=()=>{if(n.c!==c||n.stop)return;const was=n.live;n.live=false;if(was)say2();again(n,1200)};c.on('close',x);c.on('error',x);n.lost=x;again(n,9000)};
 n.dial=()=>{if(n.live)return;if(n.p&&!n.p.destroyed&&n.p.open)return call();try{n.p?.destroy()}catch{}const p=n.p=new Peer(window.CUA_PEER);
  p.on('open',()=>n.p===p&&!n.stop&&call());p.on('disconnected',()=>{if(n.p===p&&!n.live)again(n,2500)});
  p.on('error',e=>{if(n.p!==p||n.stop)return;if(!V&&!inLobby&&++n.tries>(e.type==='peer-unavailable'?1:3))return fail(e.type==='peer-unavailable'?'No game has that code. Check the numbers and try again.':'Could not connect. Check the internet and try again.');if(!n.live)again(n,e.type==='peer-unavailable'?1500:3000)});again(n,12000)};
 n.beat=setInterval(()=>{if(!n.live)return;tx(n.c,{t:'hi'});if(Date.now()-n.seen>12000){try{n.c.close()}catch{}n.lost()}},3000);n.dial()}
function guestHear(m){if(!m||typeof m!=='object')return;if(m.t==='no')return fail(String(m.w).slice(0,120));if(m.t==='end'){const had=V;quit(true);if(had)box('The game has ended','<p>The person who started it has left.</p>',[['OK']]);else fail('That game was closed.');return}
 if(m.v!=null&&m.v!==VER)return fail('Refresh the page on every device, then try again.');
 if(m.t==='lobby')lobby(m);else if(m.t==='view'&&m.view?.ps)onView(m.view)}
const say2=()=>V&&!run.busy&&status();
document.addEventListener('visibilitychange',()=>{if(document.hidden||!net||net.stop)return;if(role==='guest'){if(net.live){net.seen=Date.now()-8500;tx(net.c,{t:'hi'})}else net.dial()}else{S?.forEach(s=>s.seen=Date.now());if(!net.p?.open)net.dial()}});
addEventListener('pagehide',()=>{try{net?.p?.destroy()}catch{}});

/* ---------- menu and lobby ---------- */
let inLobby=false;const show=w=>{for(const i of['menu','lobby','game'])$(i).hidden=i!==w};
const TABS={red:'Otavalo red',felt:'Green felt',sea:'Ocean',night:'Starry night',wood:'Bare wood'};if(!TABS[set.tab])set.tab='red';
const FAN=[0,7,18,29,33],fan=(a,d)=>a.map((c,i)=>`<div style="transform:rotate(${(i-(a.length-1)/2)*13}deg)">${c<0?back(d):cardSVG(c,d)}</div>`).join('');
function look(){deck=set.deck;document.body.dataset.tab=set.tab;$('fan').innerHTML=fan(FAN);els.forEach((e,c)=>e.innerHTML=cardSVG(c));if(V&&!run.busy){chrome(V);status();marks()}}
function looks(){box('Cards and table',`<h3>Cards</h3><div class="pk" role="group" aria-label="Cards">${Object.entries(DECKS).map(([k,d])=>`<button data-d="${k}"><span class="mini">${[-1,17,28,29+(k==='big'?-26:0)].map(c=>`<span>${c<0?back(k):cardSVG(c,k)}</span>`).join('')}</span>${d.n}</button>`).join('')}</div><h3>Table</h3><div class="pk" role="group" aria-label="Table">${Object.entries(TABS).map(([k,n])=>`<button data-t="${k}"><span class="sw" data-tab="${k}"><i></i></span>${n}</button>`).join('')}</div><p style="margin-top:12px">This changes only this device.</p>`,[['Done']]);
 const up=()=>$('db').querySelectorAll('.pk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===set.deck||b.dataset.t===set.tab));$('db').querySelectorAll('.pk button').forEach(b=>b.onclick=()=>{if(b.dataset.d)set.deck=b.dataset.d;else set.tab=b.dataset.t;keep('set',set);look();up()});up()}
$('look').onclick=looks;
$('name').value=clean(read('name'));$('name').onchange=()=>keep('name',myName()==='Player'?null:myName());
for(const k of['n','h','b']){const bs=[...$('s-'+k).children],up=()=>bs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===set[k]));bs.forEach(b=>b.onclick=()=>{set[k]=+b.dataset.v;keep('set',set);up()});up()}
$('host').onclick=()=>{if(!CAN)return;$('err').textContent='';role='host';G=null;S=seatsFor(set.n);inLobby=true;openHost(newCode());lobby({ps:pub(),me:0,code:null})};
$('solo').onclick=()=>{role='host';S=seatsFor(set.n);begin()};
$('jf').onsubmit=e=>{e.preventDefault();const c=$('code2').value.replace(/\D/g,'');if(c.length!==4){$('err').textContent='The code has 4 numbers.';return}join(c)};
function join(c){$('err').textContent='';$('code2').blur();role='guest';V=null;inLobby=false;openGuest(c);lobby({ps:null,code:c})}
function lobby(m){if(!$('game').hidden&&V)clearTable();if(m.ps)inLobby=true;show('lobby');const h=role==='host',n=m.ps?.length;$('lc').hidden=!h||!m.code;if(m.code)$('lcode').textContent=m.code;
 $('lt').textContent=!m.ps?'Looking for game '+m.code:h?(m.code?'Your game code':'Getting your code'):'You are in';$('lgo').hidden=!h||!m.code;$('lsend').hidden=!h||!m.code;$('lswap').hidden=!h||n!==4||m.ps.filter(p=>!p.bot).length<2;
 const box=$('seats');box.hidden=!m.ps;box.replaceChildren(...(m.ps||[]).map((p,i)=>{const d=document.createElement('div');d.className='seat';d.innerHTML='<span class="dot"></span><b></b><small></small>';d.children[0].classList.add('t'+i%2);d.children[0].textContent=p.name[0];d.children[1].textContent=p.name+(i===m.me?' (you)':'');d.children[2].textContent=(p.bot?'Computer':'')+(n===4?(p.bot?', ':'')+'Team '+(i%2+1):'');return d}));
 $('lnote').textContent=!m.ps?'':h?(m.ps.some(p=>p.bot)?'The computer plays any empty seat.':'Everyone is here.'):'Waiting for the game to start.'}
$('lgo').onclick=()=>{inLobby=false;begin()};
$('lswap').onclick=()=>{S.splice(1,3,S[3],S[1],S[2]);S.forEach((s,i)=>{if(s.bot&&i)s.name=bots[i-1]});cast()};
$('lsend').onclick=async()=>{const u=location.href.split('#')[0]+'#'+net.code;try{if(navigator.share)await navigator.share({title:'Cuarenta',text:'Play Cuarenta with me. Code '+net.code,url:u});else{await navigator.clipboard.writeText(u);$('lsend').textContent='Link copied';setTimeout(()=>$('lsend').textContent='Send link',2000)}}catch{}};
$('lout').onclick=()=>quit();
function fail(t){quit(true);$('err').textContent=t;$('err').scrollIntoView({block:'center'})}
function quit(quiet){if(role==='host')S?.forEach(s=>tx(s.c,{t:'end'}));else if(!quiet)tx(net?.c,{t:'bye'});if(!quiet||role==='guest')keep('join',null);if(role==='host')keep('game',null);unlink();clearTimeout(tick);G=S=role=null;inLobby=false;clearTable();home()}
function home(){show('menu');const g=read('game'),j=read('join'),b=$('resume');b.hidden=!g&&!j;b.textContent=g?'Continue your game':'Go back to game '+j;b.onclick=()=>g?resume(g):join(String(j))}
function resume(g){role='host';S=g.S;G=g.G;set.h=g.h;S[0]&&(away={});if(g.code&&CAN)openHost(g.code);cast();drive()}

/* ---------- drawing the table ---------- */
let V=null,pick=null,opt=0,LAY=null,lastId=-1;const queue=[],els=new Map();
const mine=()=>V&&!run.busy&&!queue.length&&V.phase==='play'&&V.turn===V.me;
function onView(v){if(role==='guest'&&net)keep('join',net.code);queue.push(v);run()}
async function run(){if(run.busy)return;run.busy=true;const g=run.gen;try{while(queue.length&&g===run.gen){const v=queue.shift();await stepTo(v,g)}}finally{if(g===run.gen){run.busy=false;if(V){status();marks()}}}}run.gen=0;run.busy=false;
function clearTable(){run.gen++;run.busy=false;queue.length=0;V=null;lastId=-1;pick=null;els.forEach(e=>e.remove());els.clear();if($('dlg').open)$('dlg').close()}
const pos=(s,v=V)=>(s-v.me+v.n)%v.n;
function layout(v){const W=$('stage').clientWidth,H=$('stage').clientHeight,short=H<480,wide=W>=760&&!short,n=v.n,L={W,H,pl:{}};
 const top=74,hw=Math.min(W/5.5,(H*(short?.27:.21))/1.4,124),hh=hw*1.4,mh=short?34:50,tall=H>W*1.45,handY=H-hh-(short?4:12);L.hw=hw;L.hh=hh;L.handY=handY;
 let y0=top;const chip=short?46:58;
 if(n===2||wide){L.pl[n===2?1:2]=[W/2,top+chip/2];y0=top+chip+6;if(n===4){L.pl[1]=[W-88,(y0+handY-mh)/2];L.pl[3]=[88,(y0+handY-mh)/2]}}
 else{L.pl[3]=[W/6,top+chip/2];L.pl[2]=[W/2,top+chip/2];L.pl[1]=[W*5/6,top+chip/2];y0=top+chip+6}
 L.pl[0]=[W/2,handY+hh/2];const side=n===4&&wide?180:10,cols=short?10:tall?4:5,rows=short?1:tall?3:2,band=short?14:W<560?14:24,y1=handY-mh-2,aw=W-side*2-band*2,ah=y1-y0-(short?0:18);
 const g=W<560?7:14,tw=Math.min((aw-g*(cols+1))/cols,(ah-g*(rows+1))/rows/1.4,120),th=tw*1.4;L.tw=tw;L.th=th;
 const cw=Math.min(W-side*2,cols*(tw+g)+g+band*2+(W<560?0:50)),bh=y1-y0,cx=(W-cw)/2;L.cloth=[cx,y0,cw,bh,band];
 const gx=(W-(cols*tw+(cols-1)*g))/2,gy=y0+(ah-(rows*th+(rows-1)*g))/2;L.slot=k=>{const i=short?[8,2,4,3,1,9,6,5,7,0][k]:tall?[4,6,5,1,7,0,9,2,10,3][k]:k,r=Math.floor(i/cols),c=i%cols;return[gx+c*(tw+g),gy+r*(th+g)]};
 L.msg=[y1+2,mh];L.pile=t=>[t===v.me%2?40:W-40-tw*.4,20];return L}
function place(e,x,y,w,r=0,z=1){e.style.width=w+'px';e.style.height=w*1.4+'px';e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;e.style.zIndex=z}
function card(c,x,y,w){let e=els.get(c);if(e)return e;e=document.createElement('button');e.className='card';e.innerHTML=cardSVG(c);e.dataset.c=c;e.onclick=()=>tap(c);$('cards').append(e);els.set(c,e);e.style.transition='none';place(e,x,y,w);e.getBoundingClientRect();e.style.transition='';return e}
const names=(v,t)=>{const a=v.ps.map((p,i)=>i%2===t?(i===v.me?'You':p.name):null).filter(Boolean);return a.sort((x,y)=>(y==='You')-(x==='You')).join(' and ')};
function chrome(v){const L=LAY=layout(v),my=v.me%2;
 [my,1-my].forEach((t,i)=>{const e=$('tm'+i),s=v.score[t],a=Math.floor(s/10),b=(s%10)/2;e.style.borderColor=t?'#1e9c95':'#d2592a';e.innerHTML=`<span class="num">${s}</span><span class="who"><b></b><span></span></span><span class="tk">${back().repeat(a)}${Array.from({length:b},(_,k)=>tanto(k+t*2)).join('')}</span>`;
  e.querySelector('b').textContent=names(v,t);e.querySelector('.who span').textContent=s>=38&&s<40?'Only a caída wins':`${v.pile[t]} cards`+(v.games[t]?`, ${v.games[t]} won`:'')});
 const[x,y,w,h,b]=L.cloth,c=$('cloth');Object.assign(c.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});c.style.setProperty('--band',b+'px');$('deal').textContent=L.H<480?'':`Deal ${v.dealNo} of ${v.n===4?2:4}`;
 $('pls').replaceChildren(...v.ps.map((p,i)=>[p,i]).filter(([,i])=>i!==v.me).map(([p,i])=>{const d=document.createElement('div'),q=L.pl[pos(i,v)];d.className='pl'+(v.turn===i&&v.phase==='play'?' on':'')+(p.on?'':' off');d.innerHTML=`<span class="dot t${i%2}"></span><div><b></b><div class="h">${back().repeat(v.cnt[i])}</div></div>`;d.querySelector('.dot').textContent=p.name[0];d.querySelector('b').textContent=p.name;d.style.left=q[0]+'px';d.style.top=q[1]+'px';d.style.maxWidth=(v.n===4&&L.W<760?L.W/3-8:200)+'px';return d}));
 $('msg').style.top=L.msg[0]+'px';$('msg').style.height=L.msg[1]+'px';$('splash').style.top=y+h/2-50+'px'}
function cards(v,deal){const L=LAY,live=new Set(),n=v.hand.length,gap=Math.min(8,(L.W-n*L.hw)/(n+1)),x0=(L.W-(n*L.hw+(n-1)*gap))/2;
 v.table.forEach(({c,i})=>{live.add(c);const[x,y]=L.slot(i),e=card(c,x,y,L.tw);place(e,x,y,L.tw,((c*7)%5)-2,2);e.setAttribute('aria-label',cname(c)+', on the table')});
 const f=L.pl[pos(v.dealer,v)];v.hand.forEach((c,i)=>{live.add(c);const e=card(c,f[0]-L.tw/2,f[1]-L.th/2,L.tw*.6);const go=()=>place(e,x0+i*(L.hw+gap),L.handY-(pick===c?(L.H<480?6:10):0),L.hw,0,10+i);if(deal){e.style.zIndex=10+i;setTimeout(()=>{if(els.get(c)===e&&V===v){go();flick(0,.12)}},i*90)}else go();e.setAttribute('aria-label',cname(c)+', in your hand')});
 els.forEach((e,c)=>{if(!live.has(c)){e.remove();els.delete(c)}})}
function splash(t,s){const e=$('splash');e.innerHTML='<span></span><small></small>';e.children[0].textContent=t;e.children[1].textContent=s;e.classList.remove('go');e.offsetWidth;e.classList.add('go')}
async function stepTo(v,g){const first=!V,ev=v.ev,dead=()=>g!==run.gen;show('game');if($('dlg').open&&v.phase!=='sum'&&v.phase!=='over'&&dlgKind==='end')$('dlg').close();
 const fresh=!first&&ev&&ev.id!==lastId&&queue.length<3;lastId=ev?ev.id:-1;const who=ev?.s!=null?v.ps[ev.s].name:'';
 if(fresh&&ev.k==='play'){pick=null;marks();LAY=layout(V);const L=LAY,p=L.pl[pos(ev.s)],e=card(ev.c,p[0]-L.tw*.3,p[1]-L.th*.3,L.tw*.6);$('msg').textContent='';flick();
  if(!ev.take.length){const[x,y]=L.slot(ev.i);place(e,x,y,L.tw,((ev.c*7)%5)-2,30);await wait(480)}
  else{const m=V.table.find(q=>q.c===ev.take[0]),[x,y]=L.slot(m?m.i:2);place(e,x+L.tw*.16,y+L.th*.14,L.tw,4,40);await wait(450);if(dead())return;ev.take.forEach(c=>els.get(c)?.classList.add('hit'));e.classList.add('hit');flick(0,.25);
   const t=[ev.caida&&'¡Caída!',ev.limpia&&'¡Limpia!'].filter(Boolean),pts=ev.p?` +${ev.p}`:'';if(t.length){splash(t.length>1?'¡Caída y limpia!':t[0],(ev.s===v.me?'You':who)+pts);tune(ev.caida?[392,523,659,784]:[523,659,880]);await wait(1300)}else await wait(650);
   if(dead())return;const[px,py]=L.pile(ev.s%2);[ev.c,...ev.take].forEach(c=>{const k=els.get(c);if(k){k.classList.remove('hit');place(k,px,py,L.tw*.4,0,50);k.style.opacity=0}});await wait(380)}
  if(dead())return}
 V=v;pick=null;chrome(v);const deal=fresh&&ev.k==='deal';cards(v,deal||(first&&ev?.k==='deal'&&v.cnt.every(x=>x===5)));status();
 if((deal||first)&&ev?.k==='deal'){const quick=first&&v.table.length;if(!quick)await wait(700);if(dead())return;
  if(ev.four){const o=ev.four.s;splash('¡Doble ronda!',(o===v.me?'You have':v.ps[o].name+' has')+' four of a kind');tune([523,659,784,1047]);await wait(1500)}
  else for(const r of quick?[]:ev.r){splash('¡Ronda!',(r.s===v.me?'You':v.ps[r.s].name)+(r.p?` +${r.p}`:''));tune([440,554,659]);await wait(1400);if(dead())return}}
 if(dead())return;if((v.phase==='sum'||v.phase==='over')&&!queue.length)ending(v)}
function status(){if(!V)return;const v=V,m=$('msg'),p=v.ps[v.turn];let t='',me=false;
 if(role==='guest'&&!net?.live)t='Connection lost. Trying again.';
 else if(v.phase==='play'){if(v.turn===v.me){me=true;t='Your turn'}else t=p.on?`${p.name}'s turn`:`Waiting for ${p.name} to come back`}
 m.className=me?'me':'';m.textContent=t}
function marks(){const my=mine();els.forEach((e,c)=>{e.classList.toggle('pick',c===pick);e.classList.remove('hit');const h=V?.hand.includes(c);e.classList.toggle('wait',!my&&h);e.tabIndex=h&&my?0:-1});
 if(!V||!my)return;const o=pick==null?null:E.options(V.table,pick);
 if(o){const x=o[opt];if(x)[...x.c,...x.run].forEach(c=>els.get(c)?.classList.add('hit'));const nm=c=>RNAME[rk(c)];
  $('msg').textContent=x?`Takes ${[...x.c,...x.run].map(nm).join(', ')}. ${o.length>1?'Tap again to play, or tap another table card.':'Tap again to play.'}`:'Takes nothing. Tap again to put it down.'}}
function tap(c){if(!mine())return;if(V.hand.includes(c)){if(pick===c)return play();pick=c;opt=0;const o=E.options(V.table,c);opt=Math.max(0,o.reduce((b,x,i)=>x.c.length+x.run.length>(o[b].c.length+o[b].run.length)?i:b,0));flick(0,.08);cards(V);marks()}
 else if(pick!=null){const o=E.options(V.table,pick);for(let k=1;k<=o.length;k++){const i=(opt+k)%o.length;if(o[i].c.includes(c)){opt=i;break}}marks()}}
function play(){const c=pick;pick=null;say({t:'play',sv:V.sv,c,o:opt})}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(V&&!run.busy){chrome(V);cards(V);marks()}},80)});

/* ---------- windows ---------- */
let dlgKind='';const D=$('dlg');
function box(t,html,acts,kind='',lock){dlgKind=kind;D.oncancel=e=>{if(lock)e.preventDefault()};$('db').innerHTML='<h2></h2>'+html;$('db').firstChild.textContent=t;$('da').replaceChildren(...acts.map(([n,f,alt])=>{const b=document.createElement('button');b.className='btn'+(alt?' alt':'');b.textContent=n;b.onclick=()=>{D.close();f?.()};return b}));if(!D.open)D.showModal();D.scrollTop=0}
const WHY={ronda:'Took a ronda card with a caída',more:'Most cards',tie:'Same number of cards, did not deal',both:'20 cards, did not deal',carton:'20 cards or more'};
function ending(v){const my=v.me%2,ts=[my,1-my],sv=v.sv,over=v.phase==='over';let h='';
 if(v.sum){const rows=ts.flatMap(t=>v.sum.rows[t].map(r=>[t,r]));h='<table><tr><th></th><th class="a"></th><th class="b"></th></tr><tr><td>Cards taken</td>'+ts.map(t=>`<td>${v.sum.pile[t]}</td>`).join('')+'</tr>'+rows.map(([t,r])=>`<tr><td>${WHY[r.w]}${r.p<r.full&&!r.p?' (does not count at 38)':''}</td>${ts.map(q=>`<td>${q===t?'+'+r.p:''}</td>`).join('')}</tr>`).join('')+'<tr class="tot"><td>Score</td>'+ts.map(t=>`<td>${v.score[t]}</td>`).join('')+'</tr></table>'}
 else h=`<p style="font-size:20px">${v.score[my]} to ${v.score[1-my]}${v.ev?.four?', with four of a kind':''}</p>`;
 if(over)h+=`<p style="margin-top:12px">Games won: ${ts.map(t=>v.games[t]).join(' to ')}</p>`;
 if(over)tune(v.win===my?[523,659,784,1047,1319]:[392,349,330]);
 box(over?(v.win===my?(v.n===4?'Your team wins!':'You win!'):names(v,v.win)+(v.n===4?' win':' wins')):'End of the hand',h,over?[['Play again',()=>say({t:'next',sv})],['Leave',()=>quit(),1]]:[['Next hand',()=>say({t:'next',sv})]],'end',true);
 const th=$('db').querySelectorAll('th');if(th.length)ts.forEach((t,i)=>th[i+1].textContent=names(v,t))}
const HOW=`<p>Reach 40 points first. With four players, partners sit across from each other.</p>
<h3>Your turn</h3><p>Play one card. It can take cards from the table in these ways:</p><ul><li><b>Match:</b> a 5 takes a 5.</li><li><b>Add:</b> a 7 takes a 4 and a 3. Only A to 7 can add. The ace is 1.</li><li><b>Run:</b> after a match or an add, you also take the next cards up. If a 5 takes a 5, it also takes 6, 7 and J if they are there. After 7 come J, Q and K.</li></ul><p>If it takes nothing, it stays on the table.</p>
<h3>Points</h3><ul><li><b>Caída, 2 points:</b> match the card the last player just put down.</li><li><b>Limpia, 2 points:</b> take every card on the table.</li><li><b>Ronda, 4 points:</b> you are dealt three of the same card. The game says so but keeps the card secret. You need less than 30 points.</li><li><b>Ronda caught, 10 points:</b> get a caída on a card from someone's ronda. You need less than 30 points. It counts at the end of the hand.</li><li><b>Four of a kind:</b> you win the game right away.</li></ul>
<h3>End of the hand</h3><p>Count the cards you took. 20 cards give 6 points. Every 1 or 2 cards more give 2 more points. If no one has 20, the side with more cards gets 2.</p>
<h3>At 38 points</h3><p>Only a caída can win the game.</p>`;
const how=()=>box('How to play',HOW,[['Got it']]);$('how').onclick=how;
$('mb').onclick=()=>{if(D.open)return;box('Menu',net?.code?`<p>Game code: <b>${net.code}</b></p>`:'',[['Keep playing'],['Cards and table',()=>setTimeout(looks),1],['How to play',()=>setTimeout(how),1],[set.sound?'Turn sound off':'Turn sound on',()=>{set.sound=!set.sound;keep('set',set)},1],['Leave game',()=>box('Leave the game?',role==='host'&&net?'<p>You started this game, so it will end for everyone.</p>':role==='host'?'<p>This game will not be saved.</p>':'<p>The computer will play your cards.</p>',[['Stay'],['Leave',()=>quit(),1]]),1]]);if(V&&(V.phase==='sum'||V.phase==='over'))dlgKind='end'};
$('host').disabled=!CAN;look();home();
if(/^#\d{4}$/.test(location.hash)){$('code2').value=location.hash.slice(1);history.replaceState(null,'',location.pathname);$('code2').scrollIntoView({block:'center'})}
