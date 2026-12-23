/* Street Legends: the fight itself. No drawing here. Both devices run this with the same button presses, so it must give the same result everywhere. */
const SIM=(()=>{
const L=1,R=2,U=4,D=8,P=16,K=32,O=64,B=128,S=256;
const ORDER=['dex','juliana','raka','hana','mateo','niran','mei','tetsu','devika','misha','kaito','krieg'];
/* n picture number, s drawing scale, w half body width, sp speed, pw power, bk block picture, o/f/d kinds of the three powers */
const C={
dex:{n:73,s:1.42,w:52,sp:6,pw:9,bk:0,o:['shot',{v:11,r:46}],f:['rush',{v:12,ar:1}],d:['up',{}]},
juliana:{n:41,s:1.32,w:44,sp:8,pw:7,bk:0,o:['shot',{v:12,r:38}],f:['rush',{v:10,n:3,T:46}],d:['up',{}]},
raka:{n:42,s:1.36,w:58,sp:5,pw:9,bk:0,o:['shot',{v:7,r:62,dm:1.2}],f:['rush',{v:12,ar:1}],d:['pull',{}]},
hana:{n:69,s:1.3,w:42,sp:9,pw:6,bk:0,o:['shot',{v:15,r:40}],f:['rush',{v:8,n:4,T:52}],d:['up',{}]},
mateo:{n:71,s:1.2,w:46,sp:10,pw:6,bk:1,o:['shot',{v:16,r:44,n:3,dm:.4}],f:['rush',{v:15,hop:8}],d:['up',{sp:1}]},
niran:{n:45,s:1.36,w:46,sp:7,pw:8,bk:1,o:['shot',{v:11,r:48}],f:['rush',{v:12}],d:['up',{}]},
mei:{n:46,s:1.28,w:42,sp:9,pw:5,bk:0,o:['shot',{v:13,r:58}],f:['rush',{v:16,th:1}],d:['turn',{}]},
tetsu:{n:47,s:1.4,w:74,sp:3,pw:10,bk:0,o:['shot',{v:11,r:40,g:1}],f:['rush',{v:12,ar:1}],d:['throw',{}]},
devika:{n:48,s:1.26,w:46,sp:8,pw:7,bk:1,o:['shot',{v:12,r:40}],f:['rush',{v:12,lo:1}],d:['up',{}]},
misha:{n:70,s:1.48,w:64,sp:4,pw:10,bk:1,o:['shot',{v:10,r:44,g:1}],f:['rush',{v:12,ar:1}],d:['throw',{}]},
kaito:{n:64,s:1.36,w:46,sp:7,pw:8,bk:1,o:['shot',{v:10,r:44,ice:1}],f:['throw',{st:1}],d:['turn',{}]},
krieg:{n:51,s:1.52,w:58,sp:6,pw:10,bk:1,o:['shot',{v:12,r:46}],f:['rush',{v:16}],d:['quake',{}]}};
const FLOOR=655,LEFT=90,RIGHT=1590;
let REACH={},COMBO={};
/* how far each picture reaches */
const setup=(atlas,combos)=>{COMBO=combos;for(const id of ORDER){const c=C[id],a=atlas[c.n],r=REACH[id]={};const ext=i=>{const f=a.f[i];return Math.round((f[2]-f[6])*c.s)};
  for(const k of['punch','cast','kick'])r[k]=ext(a.a[k][0][a.a[k][1]]);for(const k of['fwd','rise','super'])r[k]=Math.max(...a.a[k][0].map(ext))}};
const mv=(id,k)=>{const c=C[id],r=REACH[id];
 if(k==='P')return{an:'punch',s:c.sp>7?5:6,a:3,r:9+((10-c.sp)*.4|0),dm:34+c.pw*3,rc:r.punch,hi:120,st:20,kb:5};
 if(k==='K')return{an:'kick',s:c.sp>7?8:9,a:4,r:13+((10-c.sp)*.4|0),dm:46+c.pw*4,rc:r.kick,hi:170,st:23,kb:7};
 if(k==='S')return{an:'super',kind:'super',s:16,a:60,r:26,dm:0,rc:330,hi:260};
 const[kd,o]=k==='O'?c.o:k==='F'?c.f:c.d,an=k==='O'?'cast':k==='F'?'fwd':'rise',w=c.pw*4;
 if(kd==='shot')return{an:id==='juliana'?'kick':an,kind:'shot',s:13,a:3,r:19,dm:(58+w)*(o.dm||1),o,rc:r.cast,hi:0};
 if(kd==='rush'){const n=o.n||1,T=o.T||38;return{an,kind:'rush',s:8,a:T-22,r:14,dm:(74+w*1.2)/(n>1?n*.8:1),n,o,rc:Math.max(110,r.fwd-10),hi:150,st:28,kb:10}}
 if(kd==='up')return{an,kind:'up',s:4,a:14,r:20,dm:80+w*1.3,o,rc:Math.max(105,r.rise-10),hi:340,st:30,kb:6};
 if(kd==='throw')return{an,kind:'throw',s:9,a:4,r:26,dm:110+w*1.4,o,rc:c.w+92,hi:70};
 if(kd==='turn')return{an,kind:'turn',s:3,a:26,r:12,dm:96+w*1.3,o,rc:150,hi:200};
 if(kd==='pull')return{an,kind:'pull',s:12,a:6,r:16,dm:52+w,o,rc:400,hi:200,st:34};
 return{an,kind:'shot',s:15,a:3,r:22,dm:66+w,o:{v:15,r:44,g:1,q:1},rc:r.rise,hi:0}};
const M={};const move=(id,k)=>M[id+k]||(M[id+k]=mv(id,k));
const fighter=(id,x,f)=>({id,x,y:0,vx:0,vy:0,f,hp:1000,m:0,g:100,s:'idle',t:0,k:'',con:0,n:0,str:'',sT:0,fin:-1,stun:0,inv:0,pi:0,b:'',bt:0,cc:0,cT:0,wd:0,ice:0,jg:0,bl:0,ak:0,ai:null});
const make=(a,b,seed)=>({F:[fighter(a,620,1),fighter(b,1060,-1)],Z:[],ph:'intro',pt:0,r:1,w:[0,0],T:60*60,hold:0,flash:0,fw:0,rng:seed|1,over:-1,last:-1,f:0,ko:-1});
let ev=[];const say=(k,o)=>ev.push({k,...o});
const rnd=s=>{let x=s.rng;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x|0;return(x>>>0)/4294967296};
const set=(a,s)=>{a.s=s;a.t=0};
const pre=(id,s)=>s.length&&COMBO[id].some(c=>c[1].startsWith(s)),full=(id,s)=>COMBO[id].findIndex(c=>c[1]===s);
const air=a=>a.y<0;
function start(s,a,k){const ns=a.str+k;a.str=k!=='S'&&a.sT>0&&(pre(a.id,ns)||(ns.length<4&&/^[PK]+$/.test(ns)))?ns:k==='S'?'':k;a.fin=full(a.id,a.str);
 a.k=k;a.con=0;a.n=0;a.b='';a.ak=0;set(a,'atk');a.vx=air(a)?a.vx:0;const o=s.F[1-s.F.indexOf(a)];if(!air(a)&&o.x!==a.x)a.f=o.x>a.x?1:-1;
 if(k==='S'){a.m=0;s.flash=46;s.fw=s.F.indexOf(a);a.inv=30;say('super',{i:s.fw})}else say('swing',{i:s.F.indexOf(a),m:k})}
function hurt(s,a,o,m,x){/* a hits o. x: dm, st, kb, up(launch), fin */
 let d=x.dm*Math.max(.4,1-.1*o.cc);if(x.fin>=0){d*=1.35;say('combo',{i:s.F.indexOf(a),n:x.fin})}
 d=Math.round(d);o.hp-=d;if(s.ph!=='fight'&&s.last===1-s.F.indexOf(a))o.hp=Math.max(1,o.hp);o.cc++;o.cT=70;a.m=Math.min(1000,a.m+d*1.15);o.m=Math.min(1000,o.m+d*.7);
 const up=x.up||air(o)||o.hp<=0;o.f=a.x>o.x?1:-1;o.k='';o.ice=x.ice?34:0;
 if(up){set(o,'fall');o.vy=o.hp<=0?-13:x.up||-8;o.vx=(x.kb||5)*-o.f;o.jg++}else{set(o,'hurt');o.stun=(x.st||20)+(x.ice?16:0);o.vx=(x.kb||5)*-o.f}
 s.hold=x.big?11:7;say('hit',{i:s.F.indexOf(a),x:x.x,y:x.y,big:x.big?1:0,d,c:o.cc,sp:x.sp?1:0})}
const canHit=o=>!(o.inv>0||o.s==='down'||o.s==='held'||o.s==='win'||o.s==='ko'||(o.s==='fall'&&o.jg>3));
function strike(s,a,o,m,x){/* returns 0 miss 1 hit 2 blocked */
 if(!canHit(o))return 0;const i=s.F.indexOf(a);
 if(o.s==='atk'){const om=move(o.id,o.k);
  if(om.kind==='turn'&&o.t>=om.s&&o.t<om.s+om.a&&!x.nt){o.con=1;a.vx=0;say('turn',{i:1-i});hurt(s,o,a,om,{dm:om.dm,up:-12,kb:9,big:1,x:a.x,y:FLOOR+a.y-170,sp:1});return 3}
  if(om.o?.ar&&om.kind==='rush'&&!x.nt&&!x.sp){o.hp-=Math.round(x.dm*.5);if(o.hp<=0)o.hp=1;say('armor',{i:1-i,x:x.x,y:x.y});s.hold=5;return 2}}
 if(o.s==='block'&&!x.nt&&!air(o)){const c=x.sp?Math.round(x.dm*.12):0;o.hp=Math.max(1,o.hp-c);o.g-=x.dm*.2;o.bl=13;o.vx=(x.kb||5)*(a.x>o.x?-1:1)*.9;a.m=Math.min(1000,a.m+x.dm*.4);s.hold=5;
  if(o.g<=0){o.g=100;set(o,'hurt');o.stun=85;say('break',{i:1-i,x:o.x,y:FLOOR-190})}else say('block',{i:1-i,x:x.x,y:x.y});return 2}
 hurt(s,a,o,m,x);return 1}
const near=(a,o,rc,hi)=>{const d=(o.x-a.x)*a.f;return d>-46&&d<rc+C[o.id].w*.7&&(o.y-a.y)>-hi&&(a.y-o.y)>-190};
function press(a,n,z){const e=n&~a.pi,fw=a.f>0?R:L;let k='';if(e&S)k='S';else if(e&O)k=n&D?'D':n&fw?'F':'O';else if(e&K)k='K';else if(e&P)k='P';if(k){a.b=k;a.bt=18}else if(!z&&a.bt>0&&--a.bt===0)a.b='';a.pi=n}
function tick(s,i,n){const a=s.F[i],o=s.F[1-i],c=C[a.id],g=!air(a);a.t++;if(a.inv>0)a.inv--;if(a.sT>0&&--a.sT===0&&a.s!=='atk')a.str='';if(a.cT>0&&--a.cT===0||(a.cc&&a.s==='idle'&&a.t>1))a.cc=0,a.jg=0;if(a.g<100&&a.s!=='block')a.g=Math.min(100,a.g+.35);
 const free=a.s==='idle'||a.s==='crouch',go=s.ph==='fight';
 if(a.s==='held'&&(a.t>80||!(o.s==='atk'&&o.k==='S'&&o.con===1))){set(a,a.hp>0?'hurt':'fall');a.stun=16;a.vx=0}
 if(a.s==='win'||a.s==='ko'||a.s==='held')return;
 if(!go&&s.ph!=='ko'){a.b='';if(free)set(a,'idle');return}
 if(!go)n=0;
 if(free){if(o.x!==a.x&&Math.abs(o.x-a.x)>20)a.f=o.x>a.x?1:-1;
  if(a.b&&(a.b!=='S'||a.m>=1000)){start(s,a,a.b);return}if(a.b==='S')a.b='';
  if(n&B){set(a,'block');a.vx=0;return}
  if(n&U){set(a,'jump');a.vy=-19.5;a.vx=(n&R?1:n&L?-1:0)*(5+c.sp*.28);a.y=-1;say('jump',{i});return}
  if(n&D){if(a.s!=='crouch')set(a,'crouch');a.vx=0;a.wd=0}
  else{const w=n&R?1:n&L?-1:0;if(a.s!=='idle')set(a,'idle');if(w!==a.wd){a.wd=w;a.t=0}a.vx=w*(w===a.f?3.4+c.sp*.24:2.9+c.sp*.16)}
 }else if(a.s==='block'){a.vx*=.8;if(a.bl>0)a.bl--;else if(!(n&B))set(a,'idle')
 }else if(a.s==='hurt'){a.vx*=.86;if(a.ice>0)a.ice--;if(--a.stun<=0){set(a,'idle');a.wd=0;a.vx=0}
 }else if(a.s==='down'){a.vx*=.8;if(a.hp<=0){if(a.t>4)set(a,'ko')}else if(a.t>26){set(a,'up');a.inv=34}
 }else if(a.s==='up'){a.vx=0;if(a.t>16){set(a,'idle');a.wd=0}
 }else if(a.s==='jump'){if((a.b==='P'||a.b==='K')&&!a.ak){a.ak=1;a.t2=0;a.k='A';a.b='';say('swing',{i,m:'K'})}
  if(a.ak===1){a.t2++;if(a.t2>4&&a.t2<16&&near(a,o,REACH[a.id].kick-10,120)){const m=move(a.id,'K'),r=strike(s,a,o,m,{dm:m.dm,st:26,kb:6,x:a.x+a.f*REACH[a.id].kick*.8,y:FLOOR+a.y-130,fin:-1});if(r){a.ak=2;if(r===1){a.str='';}}}}
 }else if(a.s==='atk'){attack(s,a,o,i,g)}
 /* move */
 if(air(a)||a.vy<0){a.vy+=.95;a.y+=a.vy;if(a.y>=0){a.y=0;a.vy=0;
   if(a.s==='jump'){set(a,'idle');a.wd=0;a.vx=0;a.ak=0;say('land',{i})}else if(a.s==='fall'){set(a,'down');say('thud',{i,x:a.x})}}}
 else if(a.s==='fall'){set(a,'down');say('thud',{i,x:a.x})}
 a.x+=a.vx}
function attack(s,a,o,i,g){const m=move(a.id,a.k),t=a.t,mid=pre(a.id,a.str)&&a.fin<0,kd=m.kind||'hit',hx=a.x+a.f*Math.min(m.rc,Math.abs(o.x-a.x)-10),hy=FLOOR+Math.min(a.y,o.y)-(a.k==='K'?150:175);
 const con=r=>{if(r){a.con=r;a.sT=34}},E=m.s+m.a+m.r;
 if(a.con&&kd!=='super'&&a.b&&a.b!=='S'){const ns=a.str+a.b,nm=/^[PK]$/.test(a.k);if(pre(a.id,ns)||(nm&&(/^[OFD]$/.test(a.b)||ns.length<4))){if(kd!=='rush'||t>m.s+2){a.sT=34;start(s,a,a.b);return}}}
 if(a.con&&a.b==='S'&&a.m>=1000&&/^[PKOF]$/.test(a.k)){start(s,a,'S');return}
 const act=t>=m.s&&t<m.s+m.a;
 if(kd==='hit'){a.vx=t<m.s?a.f*3:0;if(act&&!a.con&&near(a,o,m.rc-8,m.hi))con(strike(s,a,o,m,{dm:m.dm,st:mid?33:m.st,kb:mid?4:m.kb,fin:a.fin,up:a.fin>=0?-9:0,big:a.fin>=0||a.str.length>2,x:hx,y:hy}))}
 else if(kd==='shot'){a.vx=0;const q=m.o,nn=q.n||1;if(t>=m.s&&(t-m.s)%6===0&&(t-m.s)/6<nn){const j=(t-m.s)/6;s.Z.push({i,id:a.id,x:a.x+a.f*Math.min(m.rc*.8,110),y:q.g?FLOOR-26:FLOOR-175+(nn>1?(j-1)*34:0),f:a.f,v:q.v,r:q.r,dm:m.dm,g:q.g?1:0,q:q.q?1:0,ice:q.ice?1:0,fin:j===nn-1?a.fin:-1,t:0,l:nn>1&&j<nn-1?1:0});say('shot',{i})}if(t===m.s)a.sT=34}
 else if(kd==='rush'){if(t===m.s)say('rush',{i});if(t===m.s&&m.o.hop){a.vy=-m.o.hop;a.y=-1}
  if(act&&!(a.con&&!m.o.th&&a.n>=m.n))a.vx=a.f*m.o.v*(a.con?.45:1);else a.vx*=.8;
  if(act&&a.n<m.n&&(a.n===0||(t-m.s)%8===0)&&near(a,o,Math.min(m.rc,150),m.hi)){const l=a.n===m.n-1,r=strike(s,a,o,m,{dm:m.dm,st:l&&!mid?28:32,kb:l?(mid?4:m.kb):a.f*0+7,up:l&&!mid?-9:0,fin:l?a.fin:-1,big:l,sp:1,x:hx,y:hy});if(r){a.n++;con(r);if(r===3)return;if(m.o.th&&r===1&&l){a.x=Math.max(LEFT,Math.min(RIGHT,o.x+a.f*105))}}}}
 else if(kd==='up'){if(t===1)a.inv=9;if(t===m.s){a.vy=-10.5;a.y=-1;a.vx=a.f*4;say('rise',{i})}if(act&&a.n<1&&near(a,o,m.rc,m.hi)){const r=strike(s,a,o,m,{dm:m.dm,up:-15,kb:4,fin:a.fin,big:1,sp:1,x:hx,y:hy-60});if(r){a.n=1;con(r)}}if(!air(a)&&t>m.s+m.a)a.vx=0}
 else if(kd==='throw'){if(m.o.st&&t<m.s)a.vx=a.f*7;else a.vx=t<m.s?a.f*3:0;if(act&&!a.con&&!air(o)&&near(a,o,m.rc,m.hi)&&(o.s!=='fall')){const r=strike(s,a,o,m,{dm:m.dm,up:-13,kb:-9,nt:1,fin:a.fin,big:1,sp:1,x:o.x,y:FLOOR-170});if(r){con(r);say('throw',{i})}}}
 else if(kd==='turn'){a.vx=0;if(t===m.s)say('rise',{i});if((a.str.length>1)&&t===m.s+3&&!a.con&&near(a,o,m.rc,m.hi))con(strike(s,a,o,m,{dm:m.dm,up:-12,kb:8,fin:a.fin,big:1,sp:1,x:hx,y:hy}))}
 else if(kd==='pull'){a.vx=0;if(t===m.s)say('pull',{i});if(act&&!a.con&&near(a,o,m.rc,m.hi)){const r=strike(s,a,o,m,{dm:m.dm,st:36,kb:0,fin:a.fin,sp:1,x:o.x,y:FLOOR-150});if(r){con(r);if(r===1)o.vx=(a.x-o.x+a.f*110)*.14}}}
 else if(kd==='super'){const d=Math.abs(o.x-a.x);if(t<m.s){a.vx=d>150?a.f*19:0}else a.vx=0;
  if(t===m.s&&!a.con){if(near(a,o,m.rc,m.hi)&&canHit(o)){if(o.s==='block'&&!air(o)){strike(s,a,o,m,{dm:320,kb:14,sp:1,x:hx,y:hy});a.con=2}else{a.con=1;a.inv=70;s.Z=[];set(o,'held');o.y=Math.min(0,o.y);o.vx=o.vy=0;o.f=a.x>o.x?1:-1;say('lock',{i})}}}
  if(a.con===1&&t>m.s&&t<m.s+56&&(t-m.s)%7===0){const e=22+C[a.id].pw*1.4;o.hp=Math.max(1,o.hp-Math.round(e));o.cc++;o.cT=70;s.hold=3;say('hit',{i,x:o.x+(rnd(s)-.5)*90,y:FLOOR-110-rnd(s)*160,big:0,d:Math.round(e),c:o.cc,sp:1,su:1})}
  if(a.con===1&&t===m.s+58&&o.s==='held'){set(o,'hurt');o.cc=Math.min(o.cc,4);hurt(s,a,o,m,{dm:(110+C[a.id].pw*6)/.6,up:-16,kb:12,big:1,sp:1,x:o.x,y:FLOOR-180});s.hold=16;say('boom',{i,x:o.x})}}
 if(a.t>=E&&(!air(a))){if(a.s==='atk'){set(a,'idle');a.wd=0;a.vx=0;a.k=''}}}
function shots(s){for(const z of s.Z){z.t++;z.x+=z.v*z.f;const o=s.F[1-z.i],a=s.F[z.i];if(z.x<-80||z.x>1760||z.t>150){z.d=1;continue}
  for(const q of s.Z)if(q!==z&&!q.d&&!z.d&&q.i!==z.i&&Math.abs(q.x-z.x)<z.r&&q.g===z.g){z.d=q.d=1;say('clash',{x:(z.x+q.x)/2,y:z.y})}
  if(z.d)continue;const oy=FLOOR+o.y,duck=o.s==='crouch'||(o.s==='atk'&&move(o.id,o.k).o?.lo);
  if(Math.abs(o.x-z.x)<C[o.id].w+z.r*.55&&canHit(o)&&(z.g?o.y>-50:(duck?z.r>50&&!z.g&&false:z.y>oy-330&&z.y<oy+20))){
   const mid=pre(a.id,a.str)&&z.fin<0;const f=a.x;strike(s,a,o,null,{dm:z.dm,st:z.l?24:26,kb:z.l?2:7,ice:z.ice,fin:z.fin,up:z.g&&!z.l||z.fin>=0?-9:0,big:z.fin>=0,sp:1,x:z.x,y:z.g?FLOOR-90:z.y});z.d=1;say('pop',{x:z.x,y:z.y,i:z.i,id:z.id,g:z.g})}}
 s.Z=s.Z.filter(z=>!z.d)}
function step(s,n0,n1){ev=[];s.f++;const z=s.flash>0||s.hold>0;press(s.F[0],n0,z);press(s.F[1],n1,z);
 if(s.flash>0){s.flash--;return ev}if(s.hold>0){s.hold--;return ev}
 const[a,b]=s.F;s.pt++;tick(s,0,n0);tick(s,1,n1);shots(s);
 /* stay apart and on the stage */
 const md=(C[a.id].w+C[b.id].w)*.92,dx=b.x-a.x;if(Math.abs(dx)<md&&Math.abs(a.y-b.y)<200&&![a.s,b.s].some(q=>q==='down'||q==='fall'||q==='ko')&&!(a.s==='atk'&&move(a.id,a.k).o?.th)&&!(b.s==='atk'&&move(b.id,b.k).o?.th)){const p=(md-Math.abs(dx))/2,q=dx>=0?1:-1;a.x-=p*q;b.x+=p*q}
 for(const q of s.F)q.x=Math.max(LEFT,Math.min(RIGHT,q.x));
 if(Math.abs(a.x-b.x)>1120){const q=a.x<b.x?1:-1,e=(Math.abs(a.x-b.x)-1120)/2;a.x+=e*q;b.x-=e*q}
 if(s.ph==='intro'){if(s.pt>=(s.r===1?250:110)){s.ph='fight';s.pt=0;say('fight',{})}else if(s.pt===(s.r===1?170:30))say('round',{r:s.r})}
 else if(s.ph==='fight'){s.T--;const d=[a.hp<=0,b.hp<=0];if(d[0]||d[1]||s.T<=0){s.ph='ko';s.pt=0;s.last=d[0]&&d[1]?-1:d[0]?1:d[1]?0:a.hp>b.hp?0:b.hp>a.hp?1:-1;s.ko=d[0]||d[1]?1:0;if(s.last>=0)s.w[s.last]++;say(s.ko?'ko':'time',{i:s.last,p:s.last>=0&&s.F[s.last].hp>=1000?1:0})}}
 else if(s.ph==='ko'){if(s.pt===70&&s.last>=0){const q=s.F[s.last];if(!air(q)){set(q,'win');q.vx=0;say('win',{i:s.last})}else s.pt--}
  if(s.pt>=(s.last>=0?220:120)){if(s.w[0]>1||s.w[1]>1){s.ph='end';s.pt=0;s.over=s.w[0]>1?0:1;say('end',{i:s.over})}else{s.r++;const m=s.F.map(q=>q.m);s.F=[fighter(a.id,620,1),fighter(b.id,1060,-1)];s.F.forEach((q,i)=>q.m=m[i]);s.Z=[];s.ph='intro';s.pt=0;s.T=3600;say('reset',{})}}}
 return ev}
/* the computer player. lv 0 (very easy) to 10 */
const BIT={P,K,O,S};
function think(s,i,lv,m){const a=s.F[i],o=s.F[1-i];m.t=(m.t||0)+1;if(s.ph!=='fight'||s.flash>0||s.pt<80-lv*7)return 0;const fw=a.f>0?R:L,bw=a.f>0?L:R,d=Math.abs(a.x-o.x),r=Math.random;
 const give=k=>k==='F'?O|fw:k==='D'?O|D:BIT[k];
 if(m.p>0){m.p--;return m.p>0?m.n:(m.n&~(P|K|O|S))}
 const hit=k=>{m.n=give(k);m.p=3;return m.n};
 if(a.s==='atk'){if(a.con&&m.c&&m.c.length&&!a.b&&r()<.12+lv*.05){const k=m.c[0];m.c=m.c.slice(1);return hit(k)}return 0}
 if(a.s!=='atk'&&m.c&&m.c.length&&(a.s!=='idle'||a.t>20))m.c='';
 /* see an attack coming */
 if(o.s==='atk'&&m.seen!==s.f-o.t){m.seen=s.f-o.t;const k=move(o.id,o.k);if(d<(k.rc||150)+130&&r()<.1+lv*.065){m.hold=B;m.h=16+r()*14|0}}
 const z=s.Z.find(z=>z.i!==i&&Math.abs(z.x-a.x)<200&&(a.x-z.x)*z.f>0&&!z.a);if(z){z.a=1;if(r()<.16+lv*.07){const q=r();if(q<.45||z.g){m.hold=U|(r()<.5?fw:0);m.h=3}else if(q<.7){m.hold=D;m.h=26}else{m.hold=B;m.h=22}}}
 if(m.h>0){m.h--;return m.hold}
 if((m.w||0)>0){m.w--;return m.g||0}
 const wait=q=>{m.g=q;m.w=Math.max(4,(26-lv*1.6)*(.6+r()*.8)|0);return q};
 if(a.m>=1000&&d<360&&r()<.1+lv*.05)return hit('S');
 if(o.s==='down'||o.s==='fall'||o.s==='up')return wait(r()<.4?bw:0);
 const e=r();if(r()>.35+lv*.065&&d<260)return wait(r()<.4?bw:r()<.5?0:B);
 if(d>420)return e<.5?wait(fw):e<.72+lv*.01?hit('O'):e<.82?hit(C[a.id].f[0]==='rush'&&d<520?'F':'O'):e<.9?(m.hold=U|fw,m.h=3,m.hold):wait(0);
 if(d>190)return e<.46?wait(fw):e<.6?hit('O'):e<.74?hit(C[a.id].f[0]==='throw'?'K':'F'):e<.86?(m.hold=U|fw,m.h=3,m.jk=1,m.hold):wait(bw);
 if(o.y<-60&&r()<.3+lv*.06)return hit('D');
 const cs=COMBO[a.id];if(e<.2+lv*.055){m.c=cs[r()*cs.length|0][1];const k=m.c[0];m.c=m.c.slice(1);return hit(k)}
 if(e<.8){m.c='';const k='PPKKD'[r()*5|0];return hit(k)}return wait(e<.9?B:bw)}
return{L,R,U,D,P,K,O,B,S,ORDER,C,FLOOR,setup,make,step,think,move,full}})();
if(typeof module!=='undefined')module.exports=SIM;
