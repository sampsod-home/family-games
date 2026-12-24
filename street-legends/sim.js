/* Street Legends: the fight itself. No drawing here. Both devices run this with the same button presses, so it must give the same result everywhere. */
const SIM=(()=>{
const L=1,R=2,U=4,D=8,P=16,K=32,O=64,B=128,S=256;
const ORDER=['dex','juliana','raka','hana','mateo','niran','mei','tetsu','devika','misha','kaito','krieg'];
/* n picture number, s drawing scale, w half body width, sp speed, pw power, bk block picture, o/f/d kinds of the three powers */
const C={
dex:{n:73,s:1.42,w:52,sp:6,pw:9,bk:0,o:['shot',{v:11,r:46}],f:['rush',{v:12,ar:1}],d:['up',{}]},
juliana:{n:41,s:1.32,w:44,sp:8,pw:7,bk:0,o:['shot',{v:13,r:60,kb:13}],f:['rush',{v:10,n:3,T:46}],d:['up',{}]},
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
/* the two moves that only this fighter has: G = forward + medium punch, H = forward + medium kick */
/* s start, a active, r rest, dm strength, v walks in, w walks while hitting, hop jumps, inv cannot be hit at first, n hits, kb push, st dizzy time, up throws up, pl pulls in, gd hurts a block more, lo under shots, rc reach */
const SG={
dex:{G:{nm:'Slip Hook',s:14,a:4,r:16,dm:1.35,v:4,inv:12,kb:9},H:{nm:'Shoulder Check',s:9,a:7,r:16,dm:1.1,v:6,w:8,kb:15,gd:2,rc:85}},
juliana:{G:{nm:'Cartwheel',s:12,a:18,r:12,dm:.75,v:4,w:6,n:2,inv:10,rc:120},H:{nm:'Low Sweep',s:11,a:5,r:16,dm:1.05,up:-7,lo:1,hi:70,rc:165}},
raka:{G:{nm:'Wave Chop',s:17,a:5,r:18,dm:1.5,v:3,gd:4,st:32},H:{nm:'Tiger Hook',s:13,a:5,r:18,dm:1,lo:1,hi:80,pl:1,st:34,rc:190}},
hana:{G:{nm:'Two Step Punch',s:8,a:14,r:12,dm:.7,v:5,w:5,n:2},H:{nm:'Crescent Kick',s:14,a:6,r:12,dm:1.2,hop:9,v:4,gd:3,rc:125}},
mateo:{G:{nm:'Low Claw',s:13,a:6,r:15,dm:1.05,v:7,lo:1,hi:90,rc:150},H:{nm:'Escape Kick',s:7,a:6,r:15,dm:1,hop:9,v:-2,w:-9,inv:6,rc:175}},
niran:{G:{nm:'Double Elbow',s:8,a:14,r:13,dm:.8,v:5,w:4,n:2,rc:110},H:{nm:'Push Kick',s:11,a:5,r:15,dm:.95,kb:19,rc:190}},
mei:{G:{nm:'Circle Hand',s:13,a:4,r:12,dm:1.1,inv:15,kb:8},H:{nm:'Butterfly Kick',s:10,a:16,r:14,dm:.7,n:2,w:4,rc:140}},
tetsu:{G:{nm:'Belly Bump',s:12,a:7,r:18,dm:1.15,v:4,w:6,kb:18,gd:2,rc:105},H:{nm:'Big Stomp',s:20,a:4,r:18,dm:1.1,up:-9,hi:60,rc:260,gr:1}},
devika:{G:{nm:'Snake Reach',s:13,a:5,r:17,dm:1,rc:235},H:{nm:'Peacock Turn',s:13,a:7,r:12,dm:1.15,hop:10,v:5,rc:135}},
misha:{G:{nm:'Head Butt',s:12,a:4,r:18,dm:1.25,v:4,st:44,kb:3,rc:85},H:{nm:'Bear Knee',s:12,a:5,r:17,dm:1.15,v:5,up:-13,rc:95}},
kaito:{G:{nm:'Side Step Palm',s:15,a:4,r:13,dm:1.15,inv:17,kb:10},H:{nm:'Snow Slide',s:12,a:8,r:15,dm:1,v:4,w:8,lo:1,hi:80,up:-6,rc:135}},
krieg:{G:{nm:'Iron Grab',s:14,a:5,r:17,dm:1,pl:1,st:36,rc:240},H:{nm:'Storm Knee',s:11,a:6,r:16,dm:1.2,v:8,w:6,gd:3,rc:95}}};
/* throws. v: where the thrown body is at each time: [time, forward, height of its middle, turn in degrees (-90 stands, 0 and -360 lie on the back), side]
   p: the thrower's pictures [time, picture]; c: from this time the body is carried; e: speed after letting go; g: lands on the floor right there */
const LIFT=[[0,0,-160,-90],[8,92,-155,-72],[16,78,-250,-24],[23,14,-385,0],[31,-8,-398,5],[37,95,-372,-4],[42,235,-250,0]];
const SWING=[[0,0,-160,-90],[7,95,-165,-62],[13,0,-185,-84],[14,-2,-185,-84,-1],[19,-125,-200,-34,-1],[25,-2,-185,-84,-1],[26,0,-185,-84],[31,130,-205,-36],[36,225,-200,0]];
const TH={
tetsu:{L:40,c:8,g:1,e:[10,-5],v:[[0,0,-160,-90],[8,98,-165,-84],[15,84,-225,-58],[22,70,-282,-14],[29,86,-292,2],[34,150,-200,0],[40,205,-38,0]],p:[[0,1],[5,3],[9,4],[12,5],[15,6],[19,7],[23,8],[29,10],[33,11],[44,12],[50,13],[56,14]]},
misha:{L:42,c:6,e:[17,-3],v:LIFT,p:[[0,3],[5,4],[9,5],[13,6],[18,7],[24,8],[29,9],[34,10],[40,11],[50,12],[57,13]]},
raka:{L:42,c:6,e:[17,-3],v:LIFT,p:[[0,1],[7,3],[12,4],[17,5],[21,6],[26,7],[31,9],[35,10],[39,11],[50,13],[58,14]]},
krieg:{L:42,c:6,e:[18,-3],v:LIFT,p:[[0,1],[7,4],[12,5],[16,6],[20,7],[27,8],[32,9],[36,10],[40,11],[50,13],[57,14]]},
dex:{L:36,c:6,e:[20,-5],v:SWING,p:[[0,2],[5,4],[8,5],[12,6],[18,7],[22,8],[26,9],[30,10],[34,11],[46,13],[54,15]]},
mateo:{L:36,c:6,e:[19,-5],v:SWING,p:[[0,3],[5,5],[9,6],[13,7],[19,8],[24,9],[29,10],[33,11],[46,13],[52,14]]},
devika:{L:36,c:6,e:[19,-5],v:SWING,p:[[0,2],[5,3],[8,5],[12,6],[18,7],[22,8],[26,9],[30,10],[34,11],[46,13],[54,15]]},
niran:{L:34,c:6,g:1,e:[14,-6],v:[[0,0,-160,-90],[6,95,-155,-112],[13,92,-150,-160],[19,112,-185,-215],[26,165,-170,-290],[34,228,-38,-360]],p:[[0,3],[5,4],[9,5],[14,6],[19,7],[24,9],[28,10],[32,11],[42,13],[50,14]]},
mei:{L:36,c:6,e:[15,-2],v:[[0,0,-160,-90],[7,92,-170,-112],[14,84,-235,-165],[21,112,-290,-228],[28,165,-265,-295],[36,255,-150,-360]],p:[[0,3],[5,4],[8,5],[11,6],[15,7],[18,8],[22,9],[26,10],[30,11],[42,13],[50,14]]}};
/* back roll throw, the same way for all: pull, sit down, push up with the feet, over and away */
const ROLL={L:36,c:9,e:[-19,-6],v:[[0,0,-160,-90],[9,96,-155,-98],[15,84,-160,-125],[20,62,-225,-155],[25,18,-330,-184],[29,-40,-345,-222],[36,-205,-200,-360]]};
/* the wheel: sit back with a foot in the belly, roll over backward together one full turn, then kick the other one away. go = how far back it rolls, r = time to get up */
/* every fighter: soft start and stop, own win show, own way in, a little faster on the feet */
for(const id of ORDER)Object.assign(C[id],{ez:1,wl:50,il:60,ws:/tetsu|misha/.test(id)?1.12:1.18});
const WHEEL={wl:1,L:58,c:99,go:330,r:46,v:[[0,0,0,0],[58,0,0,0]],e:[-13,-6.5]};
/* over the back, like in judo: step in, turn the back to him, load him, heave him over and slam him flat on the other side. go = how far behind he lands */
const FLIP={wl:2,L:40,c:99,go:214,r:32,v:[[0,0,0,0],[40,0,0,0]],e:[1.6,-4.5]};
/* smooth way through the times */
const way=(v,d)=>{let i=0;while(i<v.length-2&&d>=v[i+1][0])i++;const a=v[i],b=v[i+1],p=v[i-1]||a,q=v[i+2]||b,T=b[0]-a[0],u=Math.min(1,(d-a[0])/T),u2=u*u,u3=u2*u,sd=b[4]||1,cut=(a[4]||1)!==sd,o=[];
 for(let k=1;k<4;k++){const m0=(b[k]-p[k])/((b[0]-p[0])||1)*T,m1=(q[k]-a[k])/((q[0]-a[0])||1)*T;o.push(cut?b[k]:(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*m1)}o.push(a[4]||1);return o};
const FLOOR=655,LEFT=90,RIGHT=1590;
let REACH={},COMBO={};
/* how far each picture reaches */
const setup=(atlas,combos)=>{COMBO=combos;for(const id of ORDER){const c=C[id],a=atlas[c.n],r=REACH[id]={};const ext=i=>{const f=a.f[i];return Math.round((f[2]-f[6])*c.s)};
  for(const k of['punch','cast','kick'])r[k]=ext(a.a[k][0][a.a[k][1]]);for(const k of['ug','uh','ov','clp','cmp','chp','clk','cmk','chk'])r[k]=a.a[k]?Math.max(k==='chp'?140:85,ext(a.a[k][0][a.a[k][1]])):120;for(const k of['lp','hp','lk','hk'])r[k]=a.a[k]?Math.max(ext(a.a[k][0][a.a[k][1]]),Math.round(r[k[1]==='p'?'punch':'kick']*(k[0]==='l'?.7:.85))):0;for(const k of['jlp','jmp','jhp','jlk','jmk','jhk'])r[k]=Math.max(k[2]==='p'?Math.round(r.punch*.85):Math.round(r.kick*.8),a.a[k]?ext(a.a[k][0][a.a[k][1]]):0);for(const k of['fwd','rise','super'])r[k]=Math.max(...a.a[k][0].map(ext))}};
const mv=(id,k)=>{const c=C[id],r=REACH[id];
 if(k==='P')return{an:'punch',s:c.sp>7?5:6,a:3,r:9+((10-c.sp)*.4|0),dm:34+c.pw*3,rc:r.punch,hi:120,st:20,kb:5};
 if(k==='K')return{an:'kick',s:c.sp>7?8:9,a:4,r:13+((10-c.sp)*.4|0),dm:46+c.pw*4,rc:r.kick,hi:170,st:23,kb:7};
 if(k==='S')return{an:'super',kind:'super',s:16,a:60,r:26,dm:0,rc:330,hi:260};
 if(k==='T'||k==='Y')return{an:k==='T'?'th':'bt',kind:'throw',bk:k==='Y'?1:0,sh:k==='T'&&/kaito|hana|juliana/.test(id)?1:0,w:k==='Y'?WHEEL:FLIP,L:k==='Y'?58:40,s:5,a:3,r:24,dm:120+c.pw*4,o:{},rc:c.w+84,hi:60};
 if(k==='G'||k==='H'){const u=SG[id][k];return{an:k==='G'?'ug':'uh',u,s:u.s,a:u.a,r:u.r,dm:(42+c.pw*4)*u.dm,rc:u.rc||r[k==='G'?'ug':'uh'],hi:u.hi||180,st:u.st||24,kb:u.kb??6,up:u.up||0,cr:u.lo||0}}
 if(k==='V')return{an:'ov',u:{hop:11,v:6,gd:5},s:14,a:7,r:9,dm:44+c.pw*4,rc:Math.max(95,r.ov*.9),hi:170,st:26,kb:5};
 if(k==='Z')return{an:'ta',kind:'taunt',s:1,a:1,r:72,dm:0,rc:-999,hi:0};
 const[kd,o]=k==='O'?c.o:k==='F'?c.f:c.d,an=k==='O'?'cast':k==='F'?'fwd':'rise',w=c.pw*4;
 if(kd==='shot')return{an:id==='juliana'?'kick':an,kind:'shot',s:13,a:3,r:19,dm:(58+w)*(o.dm||1),o,rc:r.cast,hi:0};
 if(kd==='rush'){const n=o.n||1,T=o.T||38;return{an,kind:'rush',s:8,a:T-22,r:14,dm:(74+w*1.2)/(n>1?n*.8:1),n,o,rc:Math.max(110,r.fwd-10),hi:150,st:28,kb:10}}
 if(kd==='up')return{an,kind:'up',s:4,a:14,r:20,dm:80+w*1.3,o,rc:Math.max(105,r.rise-10),hi:340,st:30,kb:6};
 if(kd==='throw')return{an:id==='misha'?an:'th',kind:'throw',big:1,sh:id==='tetsu'?0:1,w:id==='tetsu'?TH.tetsu:id==='kaito'?FLIP:0,L:id==='tetsu'||id==='kaito'?40:38,s:9,a:4,r:26,dm:110+w*1.4,o,rc:c.w+92,hi:70};
 if(kd==='turn')return{an,kind:'turn',s:3,a:26,r:12,dm:96+w*1.3,o,rc:150,hi:200};
 if(kd==='pull')return{an,kind:'pull',s:12,a:6,r:16,dm:52+w,o,rc:400,hi:200,st:34};
 return{an,kind:'shot',s:15,a:3,r:22,dm:66+w,o:{v:15,r:44,g:1,q:1},rc:r.rise,hi:0}};
/* light, medium and heavy (standard controls). lv 0 is the simple button */
const LVL=(id,k,l)=>{if(l>3&&(k==='P'||k==='K')){const m={...LVL(id,k,l-3)},j='_lmh'[l-3]+(k==='P'?'p':'k');m.an='c'+j;m.rc=REACH[id][m.an];m.cr=1;m.dm*=.92;if(k==='P'){m.hi=l===6?310:110;if(l===6){m.up=-10;m.kb=4}}else{m.hi=60;if(l===6){m.up=-7;m.kb=5;m.r+=3}}return m}
 const m={...mv(id,k)};if(k==='P'||k==='K'){if(l===1){m.s-=2;m.r=Math.round(m.r*.7);m.dm*=.65;m.kb*=.6;m.st-=1}if(l===3){m.s+=4;m.a++;m.r=Math.round(m.r*1.4);m.dm*=1.5;m.kb*=1.6;m.st+=4;if(k==='K')m.hi=240}if(l!==2){m.an=(l===1?'l':'h')+(k==='P'?'p':'k');m.rc=REACH[id][m.an]}}
 else if(/[OFD]/.test(k)){m.dm*=[.92,1,1.1][l-1];if(m.kind==='shot')m.o={...m.o,v:m.o.v*[.8,1,1.25][l-1]}}return m};
const M={};const move=(id,k,l=0)=>M[id+k+l]||(M[id+k+l]=l?LVL(id,k,l):mv(id,k));
const fighter=(id,x,f)=>({id,x,y:0,vx:0,vy:0,f,hp:1000,m:0,g:100,s:'idle',t:0,k:'',con:0,n:0,str:'',sT:0,fin:-1,stun:0,inv:0,pi:0,b:'',bt:0,cc:0,cT:0,wd:0,ice:0,jg:0,bl:0,ak:0,jk:'K',ai:null,lv:0,blv:0,h:[],hd:5,par:0,pl:0,dv:0});
const make=(a,b,seed)=>({F:[fighter(a,620,1),fighter(b,1060,-1)],Z:[],ph:'intro',pt:0,r:1,w:[0,0],T:60*60,hold:0,flash:0,fw:0,rng:seed|1,over:-1,last:-1,f:0,ko:-1});
let ev=[];const say=(k,o)=>ev.push({k,...o});
const rnd=s=>{let x=s.rng;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x|0;return(x>>>0)/4294967296};
const set=(a,s)=>{a.s=s;a.t=0};
const pre=(id,s)=>s.length&&COMBO[id].some(c=>c[1].startsWith(s)),full=(id,s)=>COMBO[id].findIndex(c=>c[1]===s);
const air=a=>a.y<0;
function start(s,a,k){const ns=a.str+k;a.str=k!=='S'&&a.sT>0&&(pre(a.id,ns)||(ns.length<4&&/^[PK]+$/.test(ns)))?ns:k==='S'?'':k;a.fin=full(a.id,a.str);
 a.k=k;a.lv=a.blv;a.con=0;a.n=0;a.b='';a.ak=0;set(a,'atk');a.vx=air(a)?a.vx:0;const o=s.F[1-s.F.indexOf(a)];if(!air(a)&&o.x!==a.x)a.f=o.x>a.x?1:-1;
 if(k==='S'){a.m=0;s.flash=46;s.fw=s.F.indexOf(a);a.inv=30;say('super',{i:s.fw})}else say('swing',{i:s.F.indexOf(a),m:k})}
function hurt(s,a,o,m,x){/* a hits o. x: dm, st, kb, up(launch), fin */
 let d=x.dm*Math.max(.4,1-.1*o.cc);if(x.fin>=0){d*=1.35;say('combo',{i:s.F.indexOf(a),n:x.fin})}
 d=Math.round(d);o.hp-=d;if(s.ph!=='fight'&&s.last===1-s.F.indexOf(a))o.hp=Math.max(1,o.hp);o.cc++;o.cT=70;a.m=Math.min(1000,a.m+d*1.15);o.m=Math.min(1000,o.m+d*.7);
 const up=x.up||air(o)||o.hp<=0;o.f=a.x>o.x?1:-1;o.k='';o.sl=0;o.ct=0;o.ice=x.ice?34:0;
 if(up){set(o,'fall');o.vy=o.hp<=0?-13:x.up||-8;o.vx=(x.kb||5)*-o.f;o.jg++}else{set(o,'hurt');o.stun=(x.st||20)+(x.ice?16:0);o.vx=(x.kb||5)*-o.f}
 s.hold=x.th===2?9:x.th?2:x.big?11:7;say('hit',{i:s.F.indexOf(a),x:x.x,y:x.y,big:x.big?1:0,d,c:o.cc,sp:x.sp?1:0,th:x.th||0})}
const canHit=o=>!(o.inv>0||o.s==='down'||o.s==='held'||o.s==='win'||o.s==='ko'||(o.s==='fall'&&o.jg>3));
function strike(s,a,o,m,x){/* returns 0 miss 1 hit 2 blocked */
 if(!canHit(o))return 0;const i=s.F.indexOf(a);
 if(o.par>0&&!x.nt&&(o.s==='idle'||o.s==='crouch')){o.par=0;o.pl=0;o.m=Math.min(1000,o.m+80);s.hold=9;say('parry',{i:1-i,x:x.x,y:x.y});return 4}
 if(o.s==='atk'){const om=move(o.id,o.k,o.lv);
  if(om.kind==='turn'&&o.t>=om.s&&o.t<om.s+om.a&&!x.nt){o.con=1;a.vx=0;say('turn',{i:1-i});hurt(s,o,a,om,{dm:om.dm,up:-12,kb:9,big:1,x:a.x,y:FLOOR+a.y-170,sp:1});return 3}
  if(om.o?.ar&&om.kind==='rush'&&!x.nt&&!x.sp){o.hp-=Math.round(x.dm*.5);if(o.hp<=0)o.hp=1;say('armor',{i:1-i,x:x.x,y:x.y});s.hold=5;return 2}}
 if(o.s==='block'&&!x.nt&&!air(o)){const c=x.sp?Math.round(x.dm*.12):0;o.hp=Math.max(1,o.hp-c);o.g-=x.dm*.2*(x.gd||1);o.bl=13;o.vx=(x.kb||5)*(a.x>o.x?-1:1)*.9;a.m=Math.min(1000,a.m+x.dm*.4);s.hold=5;
  if(o.g<=0){o.g=100;set(o,'hurt');o.stun=85;say('break',{i:1-i,x:o.x,y:FLOOR-190})}else say('block',{i:1-i,x:x.x,y:x.y});return 2}
 hurt(s,a,o,m,x);return 1}
/* jump attacks: first hit time, last hit time, end */
const JT=[0,[3,12,15],[4,16,20],[8,20,26]],jan=a=>'j'+'_lmh'[a.lv||2]+(a.jk==='P'?'p':'k');
const near=(a,o,rc,hi)=>{const d=(o.x-a.x)*a.f;return d>-46&&d<rc+C[o.id].w*.7&&(o.y-a.y)>-hi&&(a.y-o.y)>-190};
/* standard controls: 512 1024 2048 are light, medium, heavy punch; 4096 8192 16384 are the kicks; 32768 says that this player uses them */
const LP=512,MP=1024,HP=2048,LK=4096,MK=8192,HK=16384,STD=32768,PP=LP|MP|HP,KK=LK|MK|HK;
/* which way the stick points, as on a number pad, when you look to the right */
const dir=(n,f)=>{const x=(n&R?1:n&L?-1:0)*f,y=n&U?1:n&D?-1:0;return 5+x+y*3};
/* did the stick go through these places, in order, just now? */
const seq=(s,a,q,max)=>{let i=a.h.length-1,last=null;for(let k=q.length-1;k>=0;k--){while(i>=0&&dir(a.h[i][0],a.f)!==q[k])i--;if(i<0)return false;if(last===null){last=1;const end=i+1<a.h.length?a.h[i+1][1]:s.f;if(s.f-end>9)return false}if(s.f-(i+1<a.h.length?a.h[i+1][1]:s.f)>max)return false;i--}return true};
function press(s,a,n,z){const e=n&~a.pi,fw=a.f>0?R:L;let k='',l=0;if(e&S)k='S';else if(e&O)k=n&D?'D':n&fw?'F':'O';else if(e&K)k='K';else if(e&P)k='P';
 if(n&STD){const w=n&15,d=dir(w,a.f),was=a.hd;if(a.par>0&&!z)a.par--;if(a.pl>0&&!z)a.pl--;if(a.dv>0)a.dv--;
  if(!a.h.length||a.h[a.h.length-1][0]!==w){if(was===5&&(d===6||d===4)){if(a.dv>0&&a.dd===d){a.b='';a.dash=d===6?1:-1;a.dv=0}else{a.dv=13;a.dd=d}if(d===6&&!a.pl){a.par=9;a.pl=22}}a.h.push([w,s.f]);if(a.h.length>12)a.h.shift()}a.hd=d;
  const p=e&PP,q=e&KK;if(p||q){l=e&(HP|HK)?3:e&(MP|MK)?2:1;
   if((n&LP)&&(n&LK)&&!(n&~a.pi&~(LP|LK)&(PP|KK)))k=d===4||d===1?'Y':'T',l=0;else if((n&MP)&&(n&MK)&&!(n&(LP|LK|HP|HK)))k='V',l=0;else if((n&HP)&&(n&HK)&&!(n&(LP|LK|MP|MK)))k='Z',l=0;
   else if(p){if(a.m>=1000&&(seq(s,a,[2,6,2,6],52)||seq(s,a,[2,3,2,3],40)))k='S',l=0;else if(d!==6&&seq(s,a,[6,2,3],30))k='D';else if(seq(s,a,[2,6],26))k='O';else if(seq(s,a,[2,4],26))k='D';else k=l===2&&d===6?'G':'P'}
   else k=seq(s,a,[2,6],26)?'F':l===2&&d===6?'H':'K';if(/[OFDS]/.test(k))a.h=[[w,s.f]]}}
 if((k==='P'||k==='K')&&n&D&&!air(a))l=(l||2)+3;
 if(k){a.b=k;a.blv=l;a.bt=18}else if(!z&&!(a.s==='atk'&&a.con&&s.F[1-s.F.indexOf(a)].s==='held'&&a.k!=='S')&&a.bt>0&&--a.bt===0)a.b='';a.pi=n}
/* is something about to hit? then holding back is a block */
const danger=(s,a,o)=>{const d=Math.abs(o.x-a.x);if(o.s==='atk'){const m=move(o.id,o.k,o.lv);if(o.t<=m.s+m.a+2&&d<(m.kind==='rush'||m.kind==='super'?420:m.kind==='shot'?200:(m.rc||150)+110))return true}if(o.s==='jump'&&o.ak===1&&d<260)return true;return s.Z.some(z=>z.i!==s.F.indexOf(a)&&(a.x-z.x)*z.f>-40&&Math.abs(z.x-a.x)<300)};
function tick(s,i,n){const a=s.F[i],o=s.F[1-i],c=C[a.id],g=!air(a);a.t++;if(a.inv>0)a.inv--;if(a.sT>0&&--a.sT===0&&a.s!=='atk')a.str='';if(a.cT>0&&--a.cT===0||(a.cc&&a.s==='idle'&&a.t>1))a.cc=0,a.jg=0;if(a.g<100&&a.s!=='block')a.g=Math.min(100,a.g+.35);
 const free=a.s==='idle'||a.s==='crouch',go=s.ph==='fight';
 if(a.s==='held'&&(a.t>80||!(o.s==='atk'&&o.con===1&&(o.k==='S'||move(o.id,o.k,o.lv).kind==='throw')))){set(a,a.hp>0?'hurt':'fall');a.stun=16;a.vx=0}
 if(a.s==='win'||a.s==='ko'||a.s==='held')return;
 if(!go&&s.ph!=='ko'){a.b='';if(free)set(a,'idle');return}
 if(!go)n=0;
 if(free){if(o.x!==a.x&&Math.abs(o.x-a.x)>20)a.f=o.x>a.x?1:-1;
  if(a.b&&(a.b!=='S'||a.m>=1000)){start(s,a,a.b);return}if(a.b==='S')a.b='';
  const bk=n&STD&&(n&(a.f>0?L:R))&&!(n&U)&&danger(s,a,o);
  if(n&B||bk){set(a,'block');a.vx=0;a.dash=0;return}
  if(a.dash){a.vx=a.dash*a.f*(12+c.sp*.5);a.wd=a.dash*a.f;a.dd=a.dash;a.dash=0;set(a,'dash');say('dash',{i});return}
  if(n&U){set(a,'jump');a.vy=-19.5;a.vx=(n&R?1:n&L?-1:0)*(5+c.sp*.28);a.y=-1;say('jump',{i});return}
  if(n&D){if(a.s!=='crouch')set(a,'crouch');a.vx=0;a.wd=0}
  else{const w=n&R?1:n&L?-1:0;if(a.s!=='idle')set(a,'idle');if(w!==a.wd){a.wd=w;a.t=0}const v=w*(w===a.f?3.4+c.sp*.24:2.9+c.sp*.16)*(c.ws||1);/* ez: gets going and stops softly */a.vx=c.ez&&(Math.abs(v-a.vx)>.4)?a.vx+(v-a.vx)*(w?.3:.42):v}
 }else if(a.s==='dash'){a.vx*=c.ez?.915:.93;if(a.b&&a.t>5&&(a.b!=='S'||a.m>=1000)){start(s,a,a.b);return}if(a.t>(c.ez?19:14)){set(a,'idle');a.wd=0;a.vx=0}
 }else if(a.s==='block'){a.vx*=.8;if(a.bl>0)a.bl--;else if(!(n&B)&&!(n&STD&&(n&(a.f>0?L:R))&&danger(s,a,o)))set(a,'idle')
 }else if(a.s==='hurt'){a.vx*=.86;if(a.ice>0)a.ice--;if(--a.stun<=0){set(a,'idle');a.wd=0;a.vx=0}
 }else if(a.s==='down'){a.vx*=.8;if(a.hp<=0){if(a.t>4)set(a,'ko')}else if(a.t>26){set(a,'up');a.inv=34}
 }else if(a.s==='up'){a.vx=0;if(a.t>16){set(a,'idle');a.wd=0}
 }else if(a.s==='jump'){if((a.b==='P'||a.b==='K')&&!a.ak){a.ak=1;a.t2=0;a.k='A';a.jk=a.b;a.lv=a.blv>3?a.blv-3:a.blv;a.b='';say('swing',{i,m:a.jk,j:1})}
  if(a.ak===1){a.t2++;const j=JT[a.lv||2],rc=REACH[a.id][jan(a)]-10;if(a.t2>j[0]&&a.t2<j[1]&&near(a,o,rc,120)){const m=move(a.id,a.jk,a.lv),r=strike(s,a,o,m,{dm:m.dm,st:[26,22,26,30][a.lv],kb:[6,4,6,9][a.lv],big:a.lv===3,x:a.x+a.f*rc*.8,y:FLOOR+a.y-130,fin:-1});if(r){a.ak=2;if(r===1){a.str='';}}}}
 }else if(a.s==='atk'){if(/^[TYVZ]$/.test(a.b)&&!a.con&&a.t<6&&/^[PKGH]$/.test(a.k)){a.str='';start(s,a,a.b)}else attack(s,a,o,i,g)}
 /* move */
 if(air(a)||a.vy<0){a.vy+=.95;a.y+=a.vy;if(a.y>=0){a.y=0;a.vy=0;
   if(a.s==='jump'){set(a,'idle');a.wd=0;a.vx=0;a.ak=0;say('land',{i})}else if(a.s==='fall'){set(a,'down');say('thud',{i,x:a.x,th:a.th||0});a.th=0}}}
 else if(a.s==='fall'){set(a,'down');say('thud',{i,x:a.x})}
 a.x+=a.vx}
function attack(s,a,o,i,g){const m=move(a.id,a.k,a.lv),t=a.t,mid=pre(a.id,a.str)&&a.fin<0,kd=m.kind||'hit',hx=a.x+a.f*Math.min(m.rc,Math.abs(o.x-a.x)-10),hy=FLOOR+Math.min(a.y,o.y)-(a.k==='K'?150:175);
 const con=r=>{if(r){a.con=r;a.sT=34}},E=kd==='throw'&&a.con?a.n+m.L+(m.w?.r||22):m.s+m.a+m.r;
 if(a.con&&kd!=='super'&&!(kd==='throw'&&t<a.n+m.L+3)&&a.b&&!/^[STYVZ]$/.test(a.b)){const ns=a.str+a.b,nm=/^[PK]$/.test(a.k);if(pre(a.id,ns)||(nm&&(/^[OFDGH]$/.test(a.b)||ns.length<4))||(/^[GH]$/.test(a.k)&&/^[OFD]$/.test(a.b))){if(kd!=='rush'||t>m.s+2){a.sT=34;start(s,a,a.b);return}}}
 if(a.con&&a.b==='S'&&kd!=='throw'&&a.m>=1000&&/^[PKOFGH]$/.test(a.k)){start(s,a,'S');return}
 const act=t>=m.s&&t<m.s+m.a;
 if(kd==='taunt'){a.vx=0;if(t===56){a.m=Math.min(1000,a.m+130);say('taunt',{i})}}
 else if(kd==='hit'&&m.u){const u=m.u,N=u.n||1;if(t===1){if(u.inv)a.inv=u.inv;if(u.hop){a.vy=-u.hop;a.y=-1}}a.vx=a.con&&!u.hop?a.f*(u.w||0)*.4:t<m.s?a.f*(u.v||0):t<m.s+m.a||air(a)?a.f*(u.w??(u.hop?u.v:0)):0;
  if(u.gr&&t===m.s)say('pound',{i,x:a.x+a.f*70});
  if(act&&a.n<N&&(t-m.s)%8<(a.n?1:8)&&t>=m.s+a.n*8&&near(a,o,m.rc-8,m.hi)){const l=a.n===N-1,q=strike(s,a,o,m,{dm:m.dm,st:l?m.st:30,kb:l?m.kb:3,gd:u.gd,fin:-1,up:l?m.up:0,big:l&&(m.up<0||m.kb>12||m.st>30),x:hx,y:u.lo||u.gr?FLOOR-50:hy});if(q){a.n++;con(q);if(q===3)return;if(q===1&&u.pl)o.vx=(a.x-o.x+a.f*105)*.14}}}
 else if(kd==='hit'){a.vx=t<m.s&&!m.cr?a.f*3:0;if(act&&!a.con&&near(a,o,m.rc-8,m.hi))con(strike(s,a,o,m,{dm:m.dm,st:mid?33:m.st,kb:mid?4:m.kb,fin:a.fin,up:a.fin>=0?-9:m.up||0,big:a.fin>=0||a.str.length>2||!!m.up,x:hx,y:m.cr&&a.k==='K'?FLOOR-40:hy}))}
 else if(kd==='shot'){a.vx=0;const q=m.o,nn=q.n||1;if(t>=m.s&&(t-m.s)%6===0&&(t-m.s)/6<nn){const j=(t-m.s)/6;s.Z.push({i,id:a.id,x:a.x+a.f*Math.min(m.rc*.8,110),y:q.g?FLOOR-26:FLOOR-175+(nn>1?(j-1)*34:0),f:a.f,v:q.v,r:q.r,dm:m.dm,g:q.g?1:0,q:q.q?1:0,ice:q.ice?1:0,kb:q.kb||0,fin:j===nn-1?a.fin:-1,t:0,l:nn>1&&j<nn-1?1:0});say('shot',{i})}if(t===m.s)a.sT=34}
 else if(kd==='rush'){if(t===m.s)say('rush',{i});if(t===m.s&&m.o.hop){a.vy=-m.o.hop;a.y=-1}
  if(act&&!(a.con&&!m.o.th&&a.n>=m.n))a.vx=a.f*m.o.v*(a.con?.45:1);else a.vx*=.8;
  if(act&&a.n<m.n&&(a.n===0||(t-m.s)%8===0)&&near(a,o,Math.min(m.rc,150),m.hi)){const l=a.n===m.n-1,r=strike(s,a,o,m,{dm:m.dm,st:l&&!mid?28:32,kb:l?(mid?4:m.kb):a.f*0+7,up:l&&!mid?-9:0,fin:l?a.fin:-1,big:l,sp:1,x:hx,y:hy});if(r){a.n++;con(r);if(r===3)return;if(m.o.th&&r===1&&l){a.x=Math.max(LEFT,Math.min(RIGHT,o.x+a.f*105))}}}}
 else if(kd==='up'){if(t===1)a.inv=9;if(t===m.s){a.vy=-10.5;a.y=-1;a.vx=a.f*4;say('rise',{i})}if(act&&a.n<1&&near(a,o,m.rc,m.hi)){const r=strike(s,a,o,m,{dm:m.dm,up:-15,kb:4,fin:a.fin,big:1,sp:1,x:hx,y:hy-60});if(r){a.n=1;con(r)}}if(!air(a)&&t>m.s+m.a)a.vx=0}
 else if(kd==='throw'){
  if(!a.con){if(m.o.st&&t<m.s)a.vx=a.f*7;else a.vx=t<m.s?a.f*3:0;
   if(act&&!air(o)&&canHit(o)&&near(a,o,m.rc,m.hi)&&!((a.k==='T'||a.k==='Y')&&o.s==='hurt')){a.con=1;a.n=t;a.vx=0;a.inv=m.L+16;set(o,'held');o.vx=o.vy=0;o.rt=0;o.f=-a.f;o.k='';o.ice=0;say('grab',{i,x:a.x+a.f*60})}}
  else if(m.w&&m.w.wl&&t<=a.n+m.L&&o.s==='held'){const d=t-a.n,W=m.w,f=a.f,u=Math.max(0,Math.min(1,(d-(W.wl===1?10:4))/(W.wl===1?38:40)));a.vx=0;if(d===1){a.x0=a.x;a.go=W.wl===2?Math.max(0,W.go+110-(f>0?a.x-LEFT:RIGHT-a.x)):Math.max(0,Math.min(W.go,f>0?a.x-LEFT-70:RIGHT-70-a.x))}
   if(W.wl===2){/* one way only: he starts in front, goes over the back and lands behind */a.x=a.x0+f*a.go*u;o.x=a.x+f*(d<16?84-3*d:36-(W.go+36)*(d-16)/(m.L-16));o.y=0;
    if(d===m.L){const kx=a.x-f*W.go;o.x=kx;hurt(s,a,o,m,{dm:m.dm,up:-6,kb:6,fin:a.fin,big:1,th:2,x:kx,y:FLOOR-20});o.f=-f;a.f=-f;o.x=kx;o.y=-2;o.vy=mid?-15:W.e[1];o.vx=mid?f*3.2:-f*W.e[0];o.jg=mid?1:4;o.sl=5;con(1);say('throw',{i,x:kx,sl:1})}
    return}
   a.x=a.x0-f*a.go*u;o.x=Math.max(LEFT-20,Math.min(RIGHT+20,a.x+f*(80-150*u)));o.y=0;
   if(d===m.L){const kx=o.x;hurt(s,a,o,m,{dm:m.dm,up:-6,kb:6,fin:a.fin,big:1,th:1,x:kx,y:FLOOR-240});o.f=-f;o.x=Math.max(LEFT,Math.min(RIGHT,a.x-f*150));o.y=-225;a.f=-f;o.vx=f*W.e[0];o.vy=W.e[1];o.jg=4;o.sl=3;con(1);say('throw',{i,x:kx,sl:0})}}
  else if(m.sh&&t<=a.n+m.L&&o.s==='held'){/* shoulder throw: pull in, turn around, load on the back, roll over the shoulder, slam */
   a.vx=0;const d=t-a.n;if(d===1)a.tn=0;if(d===11&&!/hana|juliana/.test(a.id)){a.f=-a.f;a.tn=1}const F=a.tn?-a.f:a.f,w=C[a.id].w*.6+C[o.id].w*.6+14,e=(p,q)=>{const v=Math.max(0,Math.min(1,(d-p)/(q-p)));return v*v*(3-2*v)};
   const put=x=>o.x=Math.max(LEFT-20,Math.min(RIGHT+20,a.x+F*x));
   if(d<12){o.ct=0;put(w*(1-.3*e(0,11)));o.y=0;o.rt=-F*.22*e(2,11)}
   else{o.ct=1;const v=e(12,22),q=Math.max(0,Math.min(1,(d-22)/(m.L-22))),g=q*q*.55+q*.45;put(w*.7+(18-w*.7)*v-(1-(1-q)*(1-q)*(1+.4*q))*((mid?125:215)+C[o.id].w*.3));o.y=-150-88*v-Math.sin(g*Math.PI)*46+g*g*202;o.rt=-F*(.45+1.05*v+g*3.21)}
   if(d===m.L){const kx=o.x;hurt(s,a,o,m,{dm:m.dm,up:-6,kb:6,fin:a.fin,big:1,th:2,x:kx,y:FLOOR-20});o.f=-F;o.y=-2;o.vy=mid?-15:-6;o.vx=-F*(mid?0:9);o.jg=mid?1:4;o.sl=1;con(1);say('throw',{i,x:kx,sl:1})}}
  else if(t<=a.n+m.L&&o.s==='held'){a.vx=0;const d=t-a.n,f=a.f,W=m.w,w0=C[a.id].w*.6+C[o.id].w*.6+14,q=way(W.v,d),near0=Math.max(0,1-d/W.v[1][0]);
   o.ct=d>=W.c?1:0;o.f=-f*q[3];o.x=Math.max(LEFT-20,Math.min(RIGHT+20,a.x+f*(q[0]+near0*w0)));o.y=o.ct?q[1]:0;o.rt=o.ct?-o.f*(q[2]+90)*Math.PI/180:0;
   if(d===m.L){const kx=o.x;hurt(s,a,o,m,{dm:m.dm,up:-6,kb:6,fin:a.fin,big:1,th:W.g?2:1,x:kx,y:FLOOR-20});o.f=-f;o.y=W.g?-2:q[1]+36;o.vx=f*W.e[0];o.vy=W.e[1];o.jg=4;o.sl=W.g?1:2;con(1);say('throw',{i,x:kx,sl:W.g?1:0})}}
  else a.vx=0}
 else if(kd==='turn'){a.vx=0;if(t===m.s)say('rise',{i});if((a.str.length>1)&&t===m.s+3&&!a.con&&near(a,o,m.rc,m.hi))con(strike(s,a,o,m,{dm:m.dm,up:-12,kb:8,fin:a.fin,big:1,sp:1,x:hx,y:hy}))}
 else if(kd==='pull'){a.vx=0;if(t===m.s)say('pull',{i});if(act&&!a.con&&near(a,o,m.rc,m.hi)){const r=strike(s,a,o,m,{dm:m.dm,st:36,kb:0,fin:a.fin,sp:1,x:o.x,y:FLOOR-150});if(r){con(r);if(r===1)o.vx=(a.x-o.x+a.f*110)*.14}}}
 else if(kd==='super'){const d=Math.abs(o.x-a.x);if(t<m.s){a.vx=d>150?a.f*19:0}else a.vx=0;
  if(t===m.s&&!a.con){if(near(a,o,m.rc,m.hi)&&canHit(o)){if(o.s==='block'&&!air(o)){strike(s,a,o,m,{dm:320,kb:14,sp:1,x:hx,y:hy});a.con=2}else{a.con=1;a.inv=70;s.Z=[];set(o,'held');o.y=Math.min(0,o.y);o.vx=o.vy=0;o.f=a.x>o.x?1:-1;say('lock',{i})}}}
  if(a.con===1&&t>m.s&&t<m.s+56&&(t-m.s)%7===0){const e=22+C[a.id].pw*1.4;o.hp=Math.max(1,o.hp-Math.round(e));o.cc++;o.cT=70;s.hold=3;say('hit',{i,x:o.x+(rnd(s)-.5)*90,y:FLOOR-110-rnd(s)*160,big:0,d:Math.round(e),c:o.cc,sp:1,su:1})}
  if(a.con===1&&t===m.s+58&&o.s==='held'){set(o,'hurt');o.cc=Math.min(o.cc,4);hurt(s,a,o,m,{dm:(110+C[a.id].pw*6)/.6,up:-16,kb:12,big:1,sp:1,x:o.x,y:FLOOR-180});s.hold=16;say('boom',{i,x:o.x})}}
 if(a.t>=E&&(!air(a))){if(a.s==='atk'){const cr=m.cr&&!m.u;set(a,cr?'crouch':'idle');if(cr)a.t=9;a.wd=0;a.vx=0;a.k=''}}}
function shots(s){for(const z of s.Z){z.t++;z.x+=z.v*z.f;const o=s.F[1-z.i],a=s.F[z.i];if(z.x<-80||z.x>1760||z.t>150){z.d=1;continue}
  for(const q of s.Z)if(q!==z&&!q.d&&!z.d&&q.i!==z.i&&Math.abs(q.x-z.x)<z.r&&q.g===z.g){z.d=q.d=1;say('clash',{x:(z.x+q.x)/2,y:z.y})}
  if(z.d)continue;const oy=FLOOR+o.y,duck=o.s==='crouch'||(o.s==='atk'&&(q=>q.cr||q.o?.lo)(move(o.id,o.k,o.lv)));
  if(Math.abs(o.x-z.x)<C[o.id].w+z.r*.55&&canHit(o)&&(z.g?o.y>-50:(duck?z.r>50&&!z.g&&false:z.y>oy-330&&z.y<oy+20))){
   const mid=pre(a.id,a.str)&&z.fin<0;const f=a.x;strike(s,a,o,null,{dm:z.dm,st:z.l?24:26,kb:z.kb||(z.l?2:7),ice:z.ice,fin:z.fin,up:z.g&&!z.l||z.fin>=0?-9:0,big:z.fin>=0,sp:1,x:z.x,y:z.g?FLOOR-90:z.y});z.d=1;say('pop',{x:z.x,y:z.y,i:z.i,id:z.id,g:z.g})}}
 s.Z=s.Z.filter(z=>!z.d)}
/* a fighter who blocks keeps the other one at arm's length: the hit lands on the guard and does not go through the body */
const guard=(a,b,m)=>{for(const[x,o]of[[a,b],[b,a]])if(o.s==='block'&&!air(o)&&!air(x)){if(x.s!=='atk')m=Math.max(m,m*1.3);else{const q=move(x.id,x.k,x.lv);if(!q.kind||q.kind==='rush'||q.kind==='up'||q.kind==='super')m=Math.max(m*1.3,Math.min(q.rc+C[o.id].w*.5,270))}}return m};
function step(s,n0,n1){ev=[];s.f++;const z=s.flash>0||s.hold>0;press(s,s.F[0],n0,z);press(s,s.F[1],n1,z);
 if(s.flash>0){s.flash--;return ev}if(s.hold>0){s.hold--;return ev}
 const[a,b]=s.F;s.pt++;tick(s,0,n0);tick(s,1,n1);shots(s);
 /* stay apart and on the stage */
 const md0=(C[a.id].w+C[b.id].w)*.92,dx=b.x-a.x,md=Math.max(md0,Math.min(guard(a,b,md0),Math.abs(dx)+13));if(Math.abs(dx)<md&&Math.abs(a.y-b.y)<200&&![a.s,b.s].some(q=>q==='down'||q==='fall'||q==='ko')&&!(a.s==='held'||b.s==='held')&&!(a.s==='atk'&&move(a.id,a.k,a.lv).o?.th)&&!(b.s==='atk'&&move(b.id,b.k,b.lv).o?.th)){const p=(md-Math.abs(dx))/2,q=dx>=0?1:-1;a.x-=p*q;b.x+=p*q}
 for(const q of s.F)q.x=Math.max(LEFT,Math.min(RIGHT,q.x));
 if(Math.abs(a.x-b.x)>1120){const q=a.x<b.x?1:-1,e=(Math.abs(a.x-b.x)-1120)/2;a.x+=e*q;b.x-=e*q}
 if(s.ph==='intro'){/* il: this fighter shows some moves on the way in */const il=s.r===1&&s.F.some(q=>C[q.id].il)?100:0;if(s.pt>=(s.r===1?250+il:110)){s.ph='fight';s.pt=0;say('fight',{})}else if(s.pt===(s.r===1?170+il:30))say('round',{r:s.r})}
 else if(s.ph==='fight'){s.T--;const d=[a.hp<=0,b.hp<=0];if(d[0]||d[1]||s.T<=0){s.ph='ko';s.pt=0;s.last=d[0]&&d[1]?-1:d[0]?1:d[1]?0:a.hp>b.hp?0:b.hp>a.hp?1:-1;s.ko=d[0]||d[1]?1:0;if(s.last>=0)s.w[s.last]++;say(s.ko?'ko':'time',{i:s.last,p:s.last>=0&&s.F[s.last].hp>=1000?1:0})}}
 else if(s.ph==='ko'){if(s.pt===70&&s.last>=0){const q=s.F[s.last];if(!air(q)){set(q,'win');q.vx=0;say('win',{i:s.last})}else s.pt--}
  if(s.pt>=(s.last>=0?220+(C[s.F[s.last].id].wl||0):120)){if(s.w[0]>1||s.w[1]>1){s.ph='end';s.pt=0;s.over=s.w[0]>1?0:1;say('end',{i:s.over})}else{s.r++;const m=s.F.map(q=>q.m);s.F=[fighter(a.id,620,1),fighter(b.id,1060,-1)];s.F.forEach((q,i)=>q.m=m[i]);s.Z=[];s.ph='intro';s.pt=0;s.T=3600;say('reset',{})}}}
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
 if(o.s==='atk'&&m.seen!==s.f-o.t){m.seen=s.f-o.t;const k=move(o.id,o.k,o.lv);if(d<(k.rc||150)+130&&r()<.1+lv*.065){m.hold=B;m.h=16+r()*14|0}}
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
return{SG,STD,LP,MP,HP,LK,MK,HK,L,R,U,D,P,K,O,B,S,ORDER,C,FLOOR,setup,make,step,think,move,full,JT,jan}})();
if(typeof module!=='undefined')module.exports=SIM;
