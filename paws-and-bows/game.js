/* Paws and Bows: the game. Pictures were made with Higgsfield for this family's Game Center. */
'use strict';
const $=i=>document.getElementById(i),cv=$('view'),g=cv.getContext('2d'),TAU=Math.PI*2;
const C=(v,a,b)=>v<a?a:v>b?b:v,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],D=(a,b,c,d)=>Math.hypot(a-c,b-d);
const INK='#4a2c23',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let vw=0,vh=0,dpr=1,t=0,mode='title',auto=true;

/* ---------- Icons ---------- */
const ic=(p,x='')=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="#4a2c23" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" ${x}>${p}</svg>`;
const I={coin:ic('<circle cx="12" cy="12" r="9.5" fill="#ffd45c"/><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#f0a92e" stroke-width="1.2"/>'),
paw:ic('<g fill="#e9604f"><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5" cy="11" r="2.2"/><circle cx="9.3" cy="6.5" r="2.3"/><circle cx="14.7" cy="6.5" r="2.3"/><circle cx="19" cy="11" r="2.2"/></g>'),
bone:ic('<path d="M7.5 14.500l7-7a2.600 2.600 0 1 1 4.300-1.300 2.600 2.600 0 1 1-1.300 4.300l-7 7a2.600 2.600 0 1 1-4.300 1.300 2.600 2.600 0 1 1 1.300-4.300z" fill="#fff"/>'),
house:ic('<path d="M3 11.500L12 4l9 7.500V20H3z" fill="#ff9d8f"/><path d="M10 20v-6h4v6" fill="#fff"/>'),
book:ic('<path d="M4 4h7a1.500 1.500 0 0 1 1 1v15a2 2 0 0 0-1-1H4zM20 4h-7a1.500 1.500 0 0 0-1 1v15a2 2 0 0 1 1-1h7z" fill="#bfe6df"/>'),
on:ic('<path d="M4 9h4l5-4v14l-5-4H4z" fill="#ffd45c"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),off:ic('<path d="M4 9h4l5-4v14l-5-4H4z" fill="#ddd"/><path d="M17 9.500l5 5M22 9.500l-5 5"/>'),
drop:ic('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#7cc8f2"/>'),
medal:ic('<path d="M8 13l-2 8 6-3 6 3-2-8" fill="#e9604f"/><circle cx="12" cy="9" r="6.500" fill="#ffd45c"/><path d="M12 5.500l1 2.200 2.400.3-1.800 1.600.5 2.400-2.100-1.200-2.100 1.200.5-2.400L8.600 8l2.400-.3z" fill="#fff" stroke-width="1"/>'),
bow:ic('<path d="M12 12L4 7v10zM12 12l8-5v10z" fill="#f59bb6"/><circle cx="12" cy="12" r="2.500" fill="#e9604f"/>'),
win:ic('<rect x="3" y="4" width="18" height="16" rx="1.500" fill="#c9ecf7"/><path d="M12 4v16M3 12h18"/>'),
walk:ic('<path d="M3 17c4 0 5-3 6-8l5 1 1 4 6 2v3H3z" fill="#e9604f"/>'),bag:ic('<path d="M5 8h14l1 12H4z" fill="#ffd45c"/><path d="M8.500 8a3.500 3.500 0 0 1 7 0"/>'),
bin:ic('<path d="M5 8h14l-1.500 12h-11z" fill="#b9c7d3"/><path d="M4 8h16M9 8V5h6v3M10 11.500v5M14 11.500v5"/>'),vet:ic('<path d="M4 9h16v11H4z" fill="#fff"/><path d="M9 9V5h6v4"/><path d="M12 11.500v6M9 14.500h6" stroke="#e9604f" stroke-width="3"/>'),heart:ic('<path d="M12 20S3.500 14.500 3.500 8.800A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8.500 2.100C20.500 14.500 12 20 12 20z" fill="#f0607a"/>'),eye:ic('<circle cx="10" cy="10" r="6" fill="#c9ecf7"/><path d="M15 15l6 6"/>'),
box:ic('<path d="M4 3v18M20 3v18M4 11h16M4 19h16"/><path d="M7 6h4v5H7zM13 14h4v5h-4z" fill="#ffd45c"/>'),
ball:ic('<circle cx="12" cy="12" r="9" fill="#7cc8f2"/><path d="M4 8c5 3 11 3 16 0M4 16c5-3 11-3 16 0"/>'),bowl:ic('<path d="M3 12h18l-2.500 7h-13z" fill="#e9604f"/><path d="M6 12c0-4 3-5 6-5s6 1 6 5" fill="#b77b4a"/>'),ask:ic('<path d="M3 4h18v12H11l-5 4v-4H3z" fill="#fff"/><path d="M8 10h8"/>')};
const html=(e,s)=>{e.innerHTML=s};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- Pictures ---------- */
const IM={},ready=n=>IM[n]&&IM[n].ok;
function load(n){if(IM[n])return IM[n].p;const m=new Image,o=IM[n]={m,ok:false};o.p=new Promise(r=>{m.onload=()=>{o.ok=true;r()};m.onerror=()=>{delete IM[n];r()}});m.src=n+'.webp?v='+(n==='acc3'?2:1);return o.p}
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const atl=(c,n,k,x,y,w,h)=>{const a=ATLAS[n][k];if(ready(n))c.drawImage(IM[n].m,a[0],a[1],a[2],a[3],x,y,w,h===undefined?w*a[3]/a[2]:h)};

/* ---------- Saved game ---------- */
const KEY='paws-and-bows-v1';
let S;
const blank=()=>({coins:20,food:5,toys:3,treats:5,trash:0,bag:[],clean:50,shop:[],n:{},badges:[],homes:[],award:false,pets:[],own:[],ups:[],book:{},mute:false,seen:{},id:1,done:false});
function read(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.pets)){o.pets=o.pets.filter(p=>SPECIES[p.sp]);return Object.assign(blank(),o)}}catch(e){}return null}
function save(){if(S&&mode!=='title')checkBadges();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const up=i=>S.ups.includes(i),maxLead=()=>up('leash')?5:3,has=q=>!q.p||S.own.includes(q.id),sh=i=>S.shop.includes(i),roomN=()=>12+(sh('bed')?2:0)+(sh('floor')?2:0),cnt=(k,n=1)=>{S.n[k]=(S.n[k]||0)+n},city=()=>S.clean<20?0:S.clean<40?1:S.clean<60?2:S.clean<80?3:4;
const PROG={rescue:()=>Object.values(S.book).reduce((a,b)=>a+b.r,0),kinds:()=>SPECIES.filter(s=>S.book[s.i]&&S.book[s.i].r).length,homes:()=>Object.values(S.book).reduce((a,b)=>a+b.a,0),allhomes:()=>SPECIES.filter(s=>S.book[s.i]&&S.book[s.i].a).length,baths:()=>S.baths||0,closet:()=>S.own.length,sparkle:()=>city()===4?1:0,shop:()=>S.shop.length};
const prog=q=>S.badges.includes(BADGES.indexOf(q))?q[2]:Math.min(q[2],PROG[q[3]]?PROG[q[3]]():S.n[q[3]]||0);
let medals=[],medalT=0;
function checkBadges(){BADGES.forEach((q,i)=>{if(!S.badges.includes(i)&&prog(q)>=q[2]){S.badges.push(i);medals.push(i)}})}
/* a badge slides in at the top and goes away by itself */
function stepMedal(dt){const m=$('medal');if(medalT>0){if((medalT-=dt)<=0)m.classList.add('off');return}if(medalT>-.4){medalT-=dt;return}if(!medals.length||isOpen()||mode==='bath')return;const l=medals.length>3?medals.splice(0):[medals.shift()];
 html(m,(l.length>1?pic('badge',l[l.length-1],60)+`<span><b>You earned ${l.length} badges!</b>Look in your badge book.</span>`:pic('badge',l[0],60)+`<span><b>New badge: ${BADGES[l[0]][0]}!</b>${BADGES[l[0]][1]}. Now you have ${S.badges.length} of 25.</span>`));pics(m);m.classList.remove('off');medalT=4.200;fx.yay()}
const rec=i=>S.book[i]||(S.book[i]={r:0,a:0});

/* ---------- Sound ---------- */
let ac=null,nb=null;
function wake(){if(S&&S.mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function tone(f,d=.12,v=.12,type='sine',at=0,to){if(!ac||S.mute)return;const o=ac.createOscillator(),k=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);k.gain.setValueAtTime(0,n);k.gain.linearRampToValueAtTime(v,n+.012);k.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(k).connect(ac.destination);o.start(n);o.stop(n+d+.02)}
function hiss(d=.1,v=.05,f=3000){if(!ac||S.mute)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource(),k=ac.createGain(),b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;s.buffer=nb;s.loop=true;k.gain.value=v;k.gain.setTargetAtTime(0,ac.currentTime+d*.5,d*.25);s.connect(b).connect(k).connect(ac.destination);s.start(0,Math.random()*.5);s.stop(ac.currentTime+d+.1)}
const fx={pop:()=>tone(420,.09,.12,'sine',0,760),tap:()=>tone(600,.05,.06,'triangle'),step:()=>hiss(.05,.012,900),coin:()=>{tone(880,.1,.1,'triangle');tone(1320,.18,.1,'triangle',.08)},
yay:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,.1,'triangle',i*.09)),no:()=>{tone(330,.16,.08,'triangle');tone(262,.24,.08,'triangle',.14)},bell:()=>{tone(1568,.5,.08);tone(1245,.6,.08,'sine',.16)},
soap:()=>hiss(.08,.03,5000),water:()=>hiss(.12,.05,2400),shine:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,.25,.06,'sine',i*.06)),
call(k){if(k==='dog'){tone(420,.09,.13,'sawtooth',0,190);tone(460,.1,.13,'sawtooth',.17,200)}else if(k==='cat'){tone(560,.16,.09,'triangle',0,880);tone(880,.26,.09,'triangle',.15,480)}else if(k==='bird'){[1700,2200,1900].forEach((f,i)=>tone(f,.07,.06,'sine',i*.09,f*1.2))}else tone(700,.13,.09,'sine',0,1150)}};

/* ---------- Drawing an animal ---------- */
const rng=s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296);
const small={};                                   /* half-size, body only: used for mud and for touch tests */
function bodyC(sp){if(small[sp.i])return small[sp.i];if(!ready(sp.fam+0))return null;const c=canv(274,310),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(IM[sp.fam+0].m,sp.sx,sp.sy,548,620,0,0,274,310);return small[sp.i]=c}
const muds={};
function mudC(p){const k=p.id;if(muds[k])return muds[k];const sp=SPECIES[p.sp],b=bodyC(sp);if(!b)return null;const c=canv(274,310),x=c.getContext('2d'),r=rng(p.seed||p.id*7919);
 let n=0,guard=0;while(n<11&&guard++<200){const px=70+r()*400,py=575-sp.h+r()*sp.h;if(D(px,py,sp.ex,sp.ey)<sp.d*1.05)continue;const a=b.getContext('2d').getImageData(px/2|0,py/2|0,1,1).data[3];if(a<200)continue;n++;
  const z=15+r()*19;for(const[col,o]of[['#6b4630',0],['#8a5f41',-3]]){x.fillStyle=col;for(let i=0;i<5;i++){const q=i/5*TAU+n;x.beginPath();x.arc(px/2+Math.cos(q)*z*.32,py/2+Math.sin(q)*z*.28+o*.6,z*(.26+((i*37+n*13)%10)/55)+o*.35,0,TAU);x.fill()}}}
 x.globalCompositeOperation='destination-in';x.drawImage(b,0,0);return muds[k]=c}
/* things for the neck. The back half of a loop goes behind the neck, so it is cut away. */
const cuts={};
function front(k,a){if(cuts[k])return cuts[k];const c=canv(a[2],a[3]),x=c.getContext('2d');x.drawImage(IM.acc.m,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);
 const e=k===13?[5,17,48]:[3,28,51];x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(-9,-9);x.lineTo(-9,e[1]);x.lineTo(e[0],e[1]);x.quadraticCurveTo(a[2]/2,e[2]*2-e[1],a[2]-e[0],e[1]);x.lineTo(a[2]+9,e[1]);x.lineTo(a[2]+9,-9);x.fill();
 x.globalCompositeOperation='source-atop';x.strokeStyle=k===13?'#1c5c5c':'#4a2766';x.lineWidth=5;x.beginPath();x.moveTo(e[0],e[1]);x.quadraticCurveTo(a[2]/2,e[2]*2-e[1],a[2]-e[0],e[1]);x.stroke();return cuts[k]=c}
function neckwear(c,sp,k,a){const n=NECKS[sp.i],cx=(n[0]+n[1])/2,w=n[1]-n[0],dip=n[3]-n[2];
 if(k===12){const z=C(w*.62,sp.d*1.05,sp.d*1.6)/a[2];c.drawImage(IM.acc.m,a[0],a[1],a[2],a[3],cx-a[2]*z/2,n[3]+8-a[3]*z*.4,a[2]*z,a[3]*z);return}
 if(k===14){const W=w*.94,h=C(W*.42,50,92);c.drawImage(IM.acc.m,a[0],a[1],a[2],a[3],cx-W/2,n[2]+4,W,h+Math.max(0,dip)*.5);return}
 const f=front(k,a),W=w+8,zx=W/a[2],zy=C(zx,.62,k===13?1.05:.95),rim=k===13?48:51;c.drawImage(f,cx-W/2,n[3]+2-rim*zy,W,a[3]*zy)}
function newer(c,sp,q){if(!ready(q.s))return;const a=ATLAS[q.s][q.a],d=sp.d,n=NECKS[sp.i],im=IM[q.s].m;
 if(q.m==='neck'){const w=n[1]-n[0],W=w*q.w+6,zx=W/a[2],zy=C(zx,.6,q.z);c.drawImage(im,a[0],a[1],a[2],a[3],(n[0]+n[1])/2-W/2,n[3]+3-q.r*zy,W,a[3]*zy);return}
 if(q.m==='eyes'){const w=a[2]*d/q.e*1.03,h=w*a[3]/a[2];
  /* open arms: short pieces that go back along the sides of the head */
  if(q.arm){const y=sp.ey-h/2+(q.y||0)*d/q.e+h*q.arm[0];c.strokeStyle=q.arm[2];c.lineJoin='round';for(const k of[-1,1]){const x=sp.ex+k*w*.47;c.beginPath();c.moveTo(x,y-h*.1);c.lineTo(x+k*w*.105,y-h*.13);c.lineTo(x+k*w*.105,y+h*.02);c.lineTo(x,y+h*.1);c.closePath();c.fillStyle=q.arm[1];c.lineWidth=w*.026;c.stroke();c.fill()}}
  c.drawImage(im,a[0],a[1],a[2],a[3],sp.ex-w/2,sp.ey-h/2+(q.y||0)*d/q.e,w,h);return}
 const w=d*q.w,H=q.cut||a[3],h=w*H/a[2];if(q.m==='side'){c.save();c.translate(sp.ex+d*.74,sp.top+d*.12);c.rotate(.2);c.drawImage(im,a[0],a[1],a[2],a[3],-w/2,-h/2,w,h);c.restore();return}
 const x=sp.ex-w/2,y=sp.top+d*q.k-h;if(!q.cut){c.drawImage(im,a[0],a[1],a[2],a[3],x,y,w,h);return}
 c.save();c.beginPath();c.moveTo(x-9,y-9);c.lineTo(x+w+9,y-9);c.lineTo(x+w+9,y+h);c.lineTo(x+w,y+h);c.quadraticCurveTo(x+w/2,y+h-w*.24,x,y+h);c.closePath();c.clip();c.drawImage(im,a[0],a[1],a[2],H,x,y,w,h);c.strokeStyle='#2f5c2c';c.lineWidth=7;c.beginPath();c.moveTo(x,y+h);c.quadraticCurveTo(x+w/2,y+h-w*.24,x+w,y+h);c.stroke();c.restore()}
/* the hat without its dark inside: everything under the curve is rubbed out and the edge gets a new outline */
function trim(id,im,a,t){const k='h'+id;if(cuts[k])return cuts[k];const c=canv(a[2],a[3]),x=c.getContext('2d'),m=t[2]*2-t[1],p=()=>{x.beginPath();x.moveTo(t[0],t[1]);x.quadraticCurveTo((t[0]+t[3])/2,m,t[3],t[1])};x.drawImage(im,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);
 x.globalCompositeOperation='destination-out';p();x.lineTo(a[2]+9,t[1]);x.lineTo(a[2]+9,a[3]+9);x.lineTo(-9,a[3]+9);x.lineTo(-9,t[1]);x.fill();
 x.globalCompositeOperation='source-atop';x.strokeStyle=t[4];x.lineWidth=6;p();x.stroke();return cuts[k]=c}
function hat(c,sp,q,back){const s=q.s||'acc';if(!ready(s))return;const a=ATLAS[s][q.a],h=HATS[q.id],[half,brow,top]=HEADS[sp.i],z=half*2*h.w/h.o,zy=z*(h.z||1),x=sp.ex-h.x*z,at=sp.ey+brow+(top-brow)*h.f,y=at-h.r*zy;
 let im=IM[s].m,sx=a[0],sy=a[1];if(h.cut){im=trim(q.id,im,a,h.cut);sx=sy=0}
 if(h.back){const b=h.back;if(back)c.drawImage(im,sx,sy,a[2],b,x,y,a[2]*z,b*zy);else c.drawImage(im,sx,sy+b,a[2],a[3]-b,x,y+b*zy,a[2]*z,(a[3]-b)*zy);return}
 if(!h.band){c.drawImage(im,sx,sy,a[2],a[3],x,y,a[2]*z,a[3]*zy);return}
 const b=h.band,end=Math.max(12,sp.ey+brow*.35-(y+b*z));c.drawImage(im,sx,sy,a[2],b+1,x,y,a[2]*z,(b+1)*z);c.drawImage(im,sx,sy+b,a[2],a[3]-b,x,y+b*z,a[2]*z,end)}
function thing(c,sp,id){const q=THINGS.find(a=>a.id===id);if(!q||q.a===undefined)return;if(HATS[q.id])return hat(c,sp,q);if(q.s)return newer(c,sp,q);if(!ready('acc'))return;const a=ATLAS.acc[q.a],d=sp.d,cx=sp.ex;let w,x,y,rot=0;
 const put=()=>{const h=w*a[3]/a[2];c.save();c.translate(x,y);if(rot)c.rotate(rot);c.drawImage(IM.acc.m,a[0],a[1],a[2],a[3],-w/2,-h/2,w,h);c.restore()},H=()=>w*a[3]/a[2];
 if(q.a<3){w=d*1.45;x=cx+d*.72;y=sp.top+d*.12;rot=.24}
 else if(q.a===3){w=d*2.15;x=cx;y=sp.top+d*.2}
 else if(q.a===4){w=d*1.55;x=cx;y=sp.top-H()/2+d*.3}
 else if(q.a===5){w=d*1.05;x=cx;y=sp.top-H()/2+d*.2}
 else if(q.a===6){w=d*2.1;x=cx+d*.12;y=sp.top-H()/2+d*.34}
 else if(q.a===7){w=d*2.4;x=cx;y=sp.top-H()/2+d*.36}
 else if(q.a<12){w=a[2]*d/106*1.04;x=cx;y=sp.ey+d*.02}
 else return neckwear(c,sp,q.a,a);
 put()}
/* x,y = where the paws are; z = size; o: sx, sy (squash), r (tilt), mud, flip */
function pet(c,p,x,y,z,o={}){const sp=SPECIES[p.sp],w=p.wear||{},b=w.body?THINGS.find(a=>a.id===w.body).b:0;let n=sp.fam+b;if(!ready(n)){load(n);n=sp.fam+0}if(!ready(n))return;
 c.save();c.translate(x,y);if(o.r)c.rotate(o.r);c.scale(z*(o.sx||1)*(o.flip?-1:1),z*(o.sy||1));c.translate(-274,-575);
 const hb=w.head&&HATS[w.head]&&HATS[w.head].back;if(hb)hat(c,sp,THINGS.find(a=>a.id===w.head),1);/* back of the flower crown goes behind the head */
 c.drawImage(IM[n].m,sp.sx,sp.sy,548,620,0,0,548,620);
 if(p.dirty&&o.mud!==false){const m=mudC(p);if(m)c.drawImage(m,0,0,548,620)}
 if(w.neck)thing(c,sp,w.neck);if(w.face)thing(c,sp,w.face);if(w.head)thing(c,sp,w.head);c.restore()}
const hop=(k,a=1)=>{const s=Math.abs(Math.sin(k));return{y:-s*a,sy:1+(s-.4)*.06,sx:1-(s-.4)*.05}};
function shadow(c,x,y,w){c.fillStyle='#4a2c2333';c.beginPath();c.ellipse(x,y,w,w*.3,0,0,TAU);c.fill()}

/* ---------- Little bits: hearts, bubbles, stars ---------- */
let bits=[];
const bit=(k,x,y,o={})=>{if(bits.length<220)bits.push({k,x,y,vx:R(-40,40),vy:R(-90,-40),g:0,life:1.1,age:0,s:R(9,15),r:R(-.3,.3),c:pick(['#f0607a','#ffd45c','#4fb8ad','#8f6fd1','#f28b3c']),...o})};
function heartP(c,s){c.beginPath();c.moveTo(0,s*.9);c.bezierCurveTo(-s*1.6,-s*.2,-s*.8,-s*1.300,0,-s*.45);c.bezierCurveTo(s*.8,-s*1.300,s*1.6,-s*.2,0,s*.9);c.closePath()}
function starP(c,s){c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?s*.35:s;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
function drawBits(c){for(const b of bits){c.save();c.translate(b.x,b.y);c.rotate(b.r);c.globalAlpha=C((b.life-b.age)*3,0,1);c.lineWidth=2;c.strokeStyle=INK;
 if(b.k==='heart'){heartP(c,b.s);c.fillStyle='#f0607a';c.fill();c.stroke()}else if(b.k==='star'){starP(c,b.s);c.fillStyle='#fff6c9';c.fill();c.strokeStyle='#e5a72c';c.stroke()}
 else if(b.k==='conf'){c.fillStyle=b.c;c.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66)}else if(b.k==='drop'){c.fillStyle='#7cc8f2';c.beginPath();c.arc(0,0,b.s*.4,0,TAU);c.fill()}
 else if(b.k==='bub'){c.fillStyle='#ffffff88';c.strokeStyle='#7fb9d6';c.beginPath();c.arc(0,0,b.s,0,TAU);c.fill();c.stroke()}
 else if(b.k==='puff'){c.fillStyle='#fff8';c.beginPath();c.arc(0,0,b.s,0,TAU);c.fill()}c.restore()}}
function stepBits(dt){for(const b of bits){b.age+=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.k==='conf')b.r+=dt*4}bits=bits.filter(b=>b.age<b.life)}
const burst=(k,x,y,n,o={})=>{for(let i=0;i<n;i++)bit(k,x+R(-30,30),y+R(-30,30),{vx:R(-150,150),vy:R(-260,-60),g:k==='conf'?260:120,life:R(.8,1.700),...o})};

/* ---------- Screens and messages ---------- */
let tipT=0;
const untip=()=>{tipT=0;$('tip').classList.add('off')};
function tip(s,d=4){$('tip').textContent=s;$('tip').classList.remove('off');tipT=d}
function hud(){$('city').hidden=mode!=='city';const tr=$('trash');tr.hidden=!(mode==='city'&&S.trash);if(S.trash){html(tr,pic('extra',6,30)+S.trash);pics(tr)}html($('coins'),I.coin+S.coins);const of=vw<480?'/':' of ',n=mode==='city'?foll.length+of+maxLead():S.pets.length+of+roomN();html($('lead'),I.paw+n);html($('snd'),S.mute?I.off:I.on);$('snd').setAttribute('aria-pressed',!S.mute)}
function open(s,wide){if(medalT>0){medalT=0;$('medal').classList.add('off')}html($('card'),s);$('card').classList.toggle('wide',!!wide);$('veil').hidden=false;$('card').scrollTop=0;const b=$('card').querySelector('button');if(b&&matchMedia('(hover:hover)').matches)b.focus()}
function close(){$('veil').hidden=true;html($('card'),'')}
const isOpen=()=>!$('veil').hidden;
const btn=id=>(isOpen()&&$('card').querySelector('#'+id))||$(id);
function on(id,f){const b=btn(id);if(b)b.onclick=()=>{wake();fx.tap();f()}}
function bar(s){const b=$('bar');b.hidden=!s;html(b,s||'')}
function earn(n,x,y){S.coins+=n;fx.coin();save();hud()}
function facts(sp){return `<ul><li>${sp.lively?'Loves to run and play':'Calm and loves naps'}</li><li>${HOMES[sp.home]}</li><li>Eats ${sp.food}</li></ul>`}
function picOf(c,p,o={}){const x=c.getContext('2d'),k=c.width;x.clearRect(0,0,k,k);const sp=SPECIES[p.sp],hat=p.wear&&p.wear.head?130:0,z=k*.86/Math.max(sp.h+hat,430);pet(x,p,k/2,k*.94,z,o)}

/* ==================== THE CITY ==================== */
const P={x:1432,y:600,dir:0,flip:false,walk:0,moving:false,hist:[]};
let litter=[],job=null,jobT=16;
const crowd=()=>S.pets.length+foll.filter(p=>!p.client&&!S.pets.includes(p)).length;
let goal=null,foll=[],strays=[],peds=[],tossed=null,target=null,stuck=0,keys={},near=null,cam={x:0,y:0,z:1},ptr=null,seekT=0;
const DOOR={x:1432,y:560};
const pondHit=(x,y,m=0)=>((x-POND[0])/(POND[2]+m))**2+((y-POND[1])/(POND[3]+m))**2<1;
function solid(x,y,r=22){if(x<40||x>W-40||y<578||y>H-20)return true;if(pondHit(x,y,r*.6))return true;
 if(x>PEN[0]-r&&x<PEN[0]+PEN[2]+r&&y>PEN[1]-r*.6&&y<PEN[1]+PEN[3]+r*.5)return true;
 for(const b of BUILD)if(x>b.x+4-r&&x<b.x+b.w-14+r&&y>b.y-b.h*.62&&y<b.y+r*.5)return true;
 for(const q of PROPS){const w=q.k===5?120*q.s:q.k===4?80*q.s:q.k===9?95*q.s:q.k===3?80*q.s:q.k===10?0:q.k===11?80*q.s:q.k===7?60*q.s:26*q.s;if(w&&Math.abs(x-q.x)<w+r*.6&&y>q.y-(q.k===5?130*q.s:34)&&y<q.y+r*.5)return true}return false}
/* path-finding: how far every square is from where she wants to go */
const GC=30,GW=Math.ceil(W/GC),GH=Math.ceil(H/GC);let grid=null,field=null,fieldTo=-1;
const cell=(x,y)=>C(Math.floor(y/GC),0,GH-1)*GW+C(Math.floor(x/GC),0,GW-1);
function makeGrid(){grid=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)grid[j*GW+i]=solid(i*GC+GC/2,j*GC+GC/2,26)?1:0;
 /* keep only squares she can really reach from the shop door */
 const q=[cell(DOOR.x,612)],ok=new Uint8Array(GW*GH);ok[q[0]]=1;for(let h=0;h<q.length;h++)for(const n of near4(q[h]))if(!grid[n]&&!ok[n]){ok[n]=1;q.push(n)}for(let i=0;i<ok.length;i++)grid[i]=ok[i]?0:1}
const near4=c=>{const x=c%GW,o=[];if(x)o.push(c-1);if(x<GW-1)o.push(c+1);if(c>=GW)o.push(c-GW);if(c<GW*(GH-1))o.push(c+GW);return o};
function free(x,y,see){if(!grid)makeGrid();let c=cell(x,y),b=c,bd=1e9;if(!grid[c]&&!see)return c;const cx=c%GW,cy=c/GW|0;for(let j=Math.max(0,cy-9);j<Math.min(GH,cy+10);j++)for(let i=Math.max(0,cx-9);i<Math.min(GW,cx+10);i++)if(!grid[j*GW+i]){const d=D(i*GC+15,j*GC+15,x,y);if(d<bd&&(!see||clear(x,y,i*GC+15,j*GC+15))){bd=d;b=j*GW+i}}return b}
function clear(x,y,a,b){const n=Math.ceil(D(x,y,a,b)/4);for(let i=1;i<=n;i++)if(solid(x+(a-x)*i/n,y+(b-y)*i/n,19))return false;return true}
function heading(tx,ty){if(clear(P.x,P.y,tx,ty))return[tx,ty];if(!grid)makeGrid();const to=free(tx,ty);
 if(to!==fieldTo){fieldTo=to;field=new Int32Array(GW*GH).fill(-1);field[to]=0;const q=[to];for(let h=0;h<q.length;h++)for(const n of near4(q[h]))if(!grid[n]&&field[n]<0){field[n]=field[q[h]]+1;q.push(n)}}
 let c=free(P.x,P.y,true),best=null;const c0=c;const ex=to%GW*GC+15,ey=(to/GW|0)*GC+15;if(c===to)return clear(P.x,P.y,ex,ey)?[ex,ey]:null;
 for(let k=0;k<16;k++){const x=c%GW*GC+15,y=(c/GW|0)*GC+15;if(clear(P.x,P.y,x,y))best=[x,y];else if(k>3&&best)break;let m=c;for(const n of near4(c))if(field[n]>=0&&field[n]<field[m])m=n;if(m===c)break;c=m}
 if(!best)best=[c0%GW*GC+15,(c0/GW|0)*GC+15];
 if(D(P.x,P.y,best[0],best[1])<9){let m=c0;for(const n of near4(c0))if(field[n]>=0&&field[n]<field[m])m=n;if(m!==c0){P.x=c0%GW*GC+15;P.y=(c0/GW|0)*GC+15;best=[m%GW*GC+15,(m/GW|0)*GC+15]}}
 return best}
function spot(sp){for(let i=0;i<300;i++){let x,y;
  if(sp.home==='water'){const a=R(TAU);x=POND[0]+Math.cos(a)*(POND[2]+R(45,90));y=POND[1]+Math.sin(a)*(POND[3]+R(45,85))}
  else{const z=pick((sp.kind==='hop'||sp.kind==='small'||sp.i===17)?PARK:ZONES);x=z[0]+R(z[2]);y=z[1]+R(z[3])}
  if(!grid)makeGrid();if(!solid(x,y,34)&&!grid[cell(x,y)]&&D(x,y,P.x,P.y)>420&&!strays.some(s=>D(s.x,s.y,x,y)<230))return[x,y]}return null}
function newStray(){const have=new Set(strays.map(s=>s.p.sp).concat(foll.map(p=>p.sp)));let l=SPECIES.filter(s=>!have.has(s.i));const fresh=l.filter(s=>!S.book[s.i]);if(fresh.length&&R()<.7)l=fresh;const sp=pick(l);
 const p={id:S.id++,sp:sp.i,name:freeName(),seed:Math.floor(R(1e9))|1,dirty:true,hungry:true,wear:{},win:false},r=R();let how=!S.seen.first?'sit':sp.home==='water'?(r<.6?'sit':'shy'):r<.34?'sit':r<.67?'shy':'hide';
 if(how==='hide'){const l=PROPS.filter(q=>q.hide&&D(q.x,q.y,P.x,P.y)>420&&!strays.some(s=>s.prop===q||D(s.x,s.y,q.x,q.y)<200));if(l.length){const q=pick(l);strays.push({p,x:q.x,y:q.y+4,how,prop:q,t:R(9),love:0});return}how='sit'}
 let a=spot(sp);if(!S.seen.first&&!strays.length)a=[1130,615];if(a)strays.push({p,x:a[0],y:a[1],hx:a[0],hy:a[1],how,t:R(9),love:0,run:0,vx:0,vy:0,tired:0})}
function freeName(){const u=new Set(S.pets.map(p=>p.name).concat(foll.map(p=>p.name),strays.map(s=>s.p.name)));return pick(NAMES.filter(n=>!u.has(n)))||'Buddy'}
function toCity(){mode='city';goal=null;close();bar('');foll=[];strays=[];bits=[];tossed=null;target=null;P.x=DOOR.x;P.y=606;P.dir=0;P.hist=[];evict();for(let i=0;i<9;i++)newStray();litter=[];for(let i=0;i<LITTER[city()];i++)drop();lvNow=city();chat=null;chatT=5;
 peds=[];setPeds();cityPill();
 $('hud').hidden=false;$('pads').hidden=false;pads();hud();snapCam();tip(S.seen.first?'Find lost animals and lead them to your shop.':'Touch where you want to walk. Follow the paw to find a lost pet!',7)}
function drop(){for(let i=0;i<60;i++){const z=pick(ZONES),x=z[0]+R(z[2]),y=z[1]+R(z[3]);if(!grid)makeGrid();if(!grid[cell(x,y)]&&D(x,y,P.x,P.y)>170&&!litter.some(q=>D(q.x,q.y,x,y)<150)){litter.push({x,y,k:Math.floor(R(6)),r:R(-.4,.4)});return}}}
function dump(b){const n=S.trash*TRASH_PAY;cnt('trash',S.trash);S.clean=Math.min(100,S.clean+S.trash*3);tip(`You threw away ${S.trash} ${S.trash===1?'piece':'pieces'} of trash and earned ${n} coins. The city is cleaner now!`,5);S.trash=0;lvCheck();earn(n);hiss(.25,.05,700);burst('star',b.x,b.y-60,10)}
/* the city changes when it gets cleaner or dirtier */
let lvNow=-1,lastIn=0,chat=null,chatT=5;
const LITTER=[24,18,13,9,6],PEOPLE_N=[2,4,7,10,13],SPOTS_P=[[300,600,0],[2700,612,1],[700,875,2],[2500,880,5],[900,1430,6],[2300,1690,7],[1580,1100,4],[1700,610,3],[2050,1430,0],[1300,880,7],[500,1700,1],[3000,1690,2],[2150,620,6]];
function setPeds(){const n=PEOPLE_N[city()];if(peds.length>n)peds.length=n;while(peds.length<n){const i=peds.length,[x,y,k]=SPOTS_P[i];peds.push({x,y,k,d:i%2?1:-1,v:R(34,52),t:R(9),up:i===6})}}
function lvCheck(){const l=city();if(lvNow<0){lvNow=l;cityPill();return}if(l!==lvNow){const up1=l>lvNow;lvNow=l;tip(up1?CITY[l].up:CITY[l].down,7);up1?fx.yay():fx.no();if(mode==='city')setPeds();save()}cityPill()}
function cityPill(){const c=$('city'),q=CITY[city()];c.hidden=mode!=='city';html(c,`<b>City: ${q.n}</b><span class="mt"><i style="width:${Math.round(S.clean)}%;background:${q.c}"></i></span>`)}
function cityCard(){const l=city(),q=CITY[l];open(`<h2>Our city: ${q.n}</h2><div class="mt big"><i style="width:${Math.round(S.clean)}%;background:${q.c}"></i></div><p>Keeping the city clean makes people want to live here. Pick up trash and put it in a trash can.</p><ul><li><b>Clean city:</b> more people move in, shops get flowers and flags, and more visitors want a pet.</li><li><b>Dirty city:</b> people move out, shops close, and fewer visitors come.</li></ul><button class="ok" id="xB">Okay</button>`);on('xB',close)}
/* the longer nobody cleans, the dirtier it gets (only while she is playing) */
function stepClean(dt){if(t-lastIn>45)return;S.clean=Math.max(0,S.clean-dt/22);if(Math.floor(t)!==Math.floor(t-dt))lvCheck()}
const visitK=()=>[1.800,1.400,1,.8,.65][city()]*(sh('lights')?.7:1);
function pads(){html($('treat'),I.bone+'Treat '+S.treats);$('treat').disabled=!S.treats;html($('map'),I.bag+'Stores')}
/* on the shop street the camera looks up a little, to show the buildings */
const look=()=>55+C((720-P.y)/110,0,1)*105;
function snapCam(){const z=cam.z=C(Math.sqrt(vw*vh)/860,.62,1.5);cam.x=C(P.x-vw/2/z,0,Math.max(0,W-vw/z));cam.y=C(P.y-look()-vh/2/z,10,Math.max(10,H-vh/z));if(vw/z>W)cam.x=(W-vw/z)/2}
function befriend(s){strays.splice(strays.indexOf(s),1);foll.push(s.p);const sp=SPECIES[s.p.sp],b=rec(sp.i),first=!b.r;b.r++;S.seen.first=1;fx.call(sp.kind);setTimeout(fx.yay,220);burst('heart',s.x,s.y-60,9);save();hud();
 tip(foll.length>=maxLead()?`${s.p.name} is coming too! That is all you can lead. Go back to your shop.`:first?`New friend! You found ${/^[AO]/.test(sp.name)?'an':'a'} ${sp.name}. This is ${s.p.name}.`:`${s.p.name} the ${sp.name} wants to come with you!`,5)}
const full=()=>foll.length>=maxLead()||crowd()>=roomN();
function sayFull(){if(t-seekT<4)return;seekT=t;tip(foll.length>=maxLead()?'You are leading '+foll.length+' animals. Take them to your shop first!':'Your shop is full. Find homes for some pets first!',4)}
function act(){if(mode!=='city'||!near||isOpen())return;wake();if(near.bin)return dump(near.bin);if(near.door)return near.door==='home'?goIn():near.door==='park'?parkCard():toStore(near.door);const s=near.s;if(s&&s.how==='hide'){if(full())return sayFull();burst('puff',s.x,s.y-30,8);fx.pop();s.how='sit';s.x+=0;s.y+=26;s.prop=null;s.love=.75;s.hx=s.x;s.hy=s.y}}
function toss(){if(mode!=='city'||isOpen()||!S.treats||tossed)return;wake();const s=strays.filter(s=>s.how!=='hide').sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];S.treats--;save();pads();if(!S.treats)tip('That was your last treat! Buy more at the pet food store.',5);fx.pop();let a=s&&D(s.x,s.y,P.x,P.y)<460?Math.atan2(s.y-P.y,s.x-P.x):[Math.PI/2,-Math.PI/2,P.flip?Math.PI:0][P.dir],q=s?Math.min(170,D(s.x,s.y,P.x,P.y)*.55):130;
 let x=P.x+Math.cos(a)*q,y=P.y+Math.sin(a)*q;if(solid(x,y,14)){x=P.x+Math.cos(a)*50;y=P.y+Math.sin(a)*50}tossed={x0:P.x,y0:P.y-60,x,y,t:0,s:s&&D(s.x,s.y,P.x,P.y)<460?s:null};if(tossed.s)tossed.s.want=true}
function goIn(){if(crowd()>roomN())return sayFull();goal=null;const back=job;job=null;foll=foll.filter(p=>!p.client);const add=foll.filter(p=>!S.pets.includes(p)),n=add.length;for(const p of S.pets)if(!p.win&&!p.park&&!foll.includes(p)&&R()<.45)p.hungry=true;for(const p of foll)if(S.pets.includes(p)&&!sh('fountain')&&R()<.6)p.thirsty=true;S.pets.push(...add);foll=[];strays=[];save();toShop();if(n)tip(n===1?'Time for a bath! Tap your new pet.':'Time for baths! Tap a pet to begin.',6);if(back)walkDone(back);else if(S.bag.length)toShelf()}
function slide(o,dx,dy,r){let m=false;if(!solid(o.x+dx,o.y,r)){o.x+=dx;m=m||Math.abs(dx)>.01}if(!solid(o.x,o.y+dy,r)){o.y+=dy;m=m||Math.abs(dy)>.01}return m}
function stepCity(dt){
 if(isOpen())return;
 let dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),dy=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);if(dx||dy)target=null;
 if(ptr&&ptr.city){target={x:cam.x+ptr.x/cam.z,y:cam.y+ptr.y/cam.z+(ptr.moved?0:0)}}
 if(target){const q=heading(target.x,target.y);dx=q?q[0]-P.x:0;dy=q?q[1]-P.y:0;if(!q||Math.hypot(dx,dy)<9){dx=dy=0;if(!ptr)target=null}}
 const l=Math.hypot(dx,dy);P.moving=false;if(!l){stuck=0;P.mark=null}
 if(l){const v=(up('shoes')?315:235)*dt;dx=dx/l*Math.min(v,target?l:v);dy=dy/l*Math.min(v,target?l:v);const ox=P.x,oy=P.y;P.moving=slide(P,dx,dy,18);walked(D(ox,oy,P.x,P.y));
  /* if she has hardly moved for most of a second, step to the middle of the nearest open square */
  stuck+=dt;if(!P.mark||stuck>.7){if(target&&P.mark&&stuck<1&&D(P.mark[0],P.mark[1],P.x,P.y)<22){const f=free(P.x,P.y);P.x=f%GW*GC+15;P.y=(f/GW|0)*GC+15;fieldTo=-1}stuck=0;P.mark=[P.x,P.y]}
  if(Math.abs(dx)>Math.abs(dy)*.8){P.dir=2;P.flip=dx<0}else{P.dir=dy>0?0:1}
  if(P.moving){const o=Math.floor(P.walk);P.walk+=dt*(up('shoes')?9:7.500);if(Math.floor(P.walk)!==o&&o%2)fx.step()}}
 const h=P.hist[0];if(!h||D(h[0],h[1],P.x,P.y)>7){P.hist.unshift([P.x,P.y]);P.hist.length=Math.min(P.hist.length,90)}
 /* treat in the air, then on the ground */
 if(tossed){tossed.t+=dt*2.200;const s=tossed.s;if(tossed.t>1&&s&&strays.includes(s)){const d=D(s.x,s.y,tossed.x,tossed.y);if(d>16){slideTo(s,tossed.x,tossed.y,150*dt);s.walk=(s.walk||0)+dt*9}else{fx.pop();burst('heart',s.x,s.y-50,3);s.how='sit';s.want=false;s.love=Math.max(s.love,.5);s.hx=s.x;s.hy=s.y;tossed=null}}if(tossed&&tossed.t>(s?9:3.500)){if(s)s.want=false;tossed=null}}
 near=null;
 for(const s of strays.slice()){s.t+=dt;const d=D(s.x,s.y,P.x,P.y);
  if(s.how==='hide'){if(d<125&&(!near||d<near.d))near={s,d};if(Math.floor(s.t/3)!==Math.floor((s.t-dt)/3)&&d<420){s.shake=.6;hiss(.12,.02,2500)}s.shake=Math.max(0,(s.shake||0)-dt);continue}
  if(s.how==='shy'&&!s.want){if(d<185&&P.moving&&s.tired<3&&!s.run){const a=Math.atan2(s.y-P.y,s.x-P.x)+R(-.5,.5);s.run=.85;s.vx=Math.cos(a)*300;s.vy=Math.sin(a)*300;s.tired++;fx.call(SPECIES[s.p.sp].kind);if(!S.seen.shy){S.seen.shy=1;tip('This one is shy! Toss a treat, or stand very still nearby.',6)}}
   if(s.run>0){s.run-=dt;if(!slide(s,s.vx*dt,s.vy*dt,24)){s.vx*=-1;s.vy=R(-200,200)}s.walk=(s.walk||0)+dt*14;if(s.run<=0){s.run=0;if(s.tired>=3)s.how='sit'}}
   else if(d<150&&!P.moving&&!full()){s.love+=dt*.55;if(s.love>=1)befriend(s)}/* shy pets warm up when she stands still */
   else if(s.love>0)s.love=Math.max(0,s.love-dt*.2);continue}
  if(d<140){if(full()){sayFull();continue}s.love+=dt*.95;if(Math.floor(s.love*5)!==Math.floor((s.love-dt*.95)*5)){tone(500+s.love*400,.07,.05);bit('heart',s.x+R(-20,20),s.y-90,{s:7})}if(s.love>=1)befriend(s)}else s.love=Math.max(0,s.love-dt*.3)}
 for(const d of SPOTS){const q=D(P.x,P.y,d.x,d.y);if(q<120&&(!near||!near.door||q<near.d))near={door:d.id,d:q}}
 if(S.trash&&(!near||!near.door&&full()))for(const b of PROPS)if(b.k===9&&D(b.x,b.y,P.x,P.y)<135)near={bin:b};
 for(const q of litter.slice())if(D(q.x,q.y,P.x,P.y)<48){if(S.trash>=10){if(t-seekT>4){seekT=t;tip('Your trash bag is full. Find a trash can!',4)}continue}litter.splice(litter.indexOf(q),1);S.trash++;save();hud();fx.pop();burst('star',q.x,q.y-20,4);if(!S.seen.trash){S.seen.trash=1;tip('You picked up trash! Throw it in a trash can to earn coins.',6)}}
 if(litter.length<LITTER[city()]*.75&&R()<dt*.14)drop();
 if((chatT-=dt)<=0){if(chat){chat=null;chatT=R(5,9)}else{const l=peds.filter(p=>D(p.x,p.y,P.x,P.y)<430);if(l.length){chat={p:pick(l),s:pick(CITY[city()].say)};chatT=4.500}else chatT=2}}
 if(job&&job.at<job.spots.length){const q=job.spots[job.at];if(D(q[0],q[1],P.x,P.y)<80){job.at++;fx.yay();burst('heart',q[0],q[1]-60,10);const l=job.spots.length-job.at;tip(l?`${job.p.name} loved it here! ${l} more ${l===1?'place':'places'} to visit.`:`Great walk! Take ${job.p.name} back to your shop to get paid.`,6)}}
 const a=$('act');a.hidden=!near;if(near){const w=near.bin?'bin':near.door||'look';if(a.dataset.w!==w){a.dataset.w=w;html(a,near.bin?I.bin+'Throw away':near.door==='park'?I.ball+'Pet Park':near.door?I.house+(w==='home'?'Go home':'Go in'):I.eye+'Look')}}
 if(strays.length<8&&R()<dt*.25)newStray();
 for(const p of peds){p.t+=dt;if(D(p.x,p.y,P.x,P.y)<80)continue;if(p.up){p.y+=p.d*p.v*dt;if(p.y>1360)p.d=-1;if(p.y<880)p.d=1}else{p.x+=p.d*p.v*dt;if(p.x>W-120)p.d=-1;if(p.x<120)p.d=1}}
 const tx=C(P.x-vw/2/cam.z,0,Math.max(0,W-vw/cam.z)),ty=C(P.y-look()-vh/2/cam.z,10,Math.max(10,H-vh/cam.z)),k=1-Math.exp(-dt*7);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;stepBits(dt)}
/* pets that asked for a walk are happy after a good long one */
function walked(d){for(const p of foll)if(p.walk&&(p.wd=(p.wd||0)+d)>2000){p.wd=0;p.walk=false;cnt('walk');care(p);burst('heart',p._x||P.x,(p._y||P.y)-60,8);fx.yay();tip(`${p.name} had a great walk!${paid('walk')}`,4)}}
/* ---------- The pet park ---------- */
function parkDraw(L,V){const[x,y,w,h]=PEN;if(x>V[2]||x+w<V[0]||y-120>V[3]||y+h<V[1])return;
 const post=(a,b)=>{g.fillStyle='#fff8ee';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(a-8,b);g.lineTo(a-8,b-40);g.lineTo(a,b-49);g.lineTo(a+8,b-40);g.lineTo(a+8,b);g.closePath();g.fill();g.stroke()},rail=(a,b,l)=>{for(const k of[13,29]){g.fillStyle='#f3e3cd';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.rect(a,b-k-4,l,8);g.fill();g.stroke()}};
 L.push([y,()=>{for(const[a,l]of[[x,GATE.x-48-x],[GATE.x+48,x+w-GATE.x-48]]){rail(a,y,l);for(let k=0;k<=l;k+=l/Math.round(l/29))post(a+k,y)}g.fillStyle='#b77b4a';g.strokeStyle=INK;g.lineWidth=4;for(const d of[-1,1]){g.beginPath();g.rect(GATE.x+d*56-8,y-62,16,64);g.fill();g.stroke();g.beginPath();g.rect(GATE.x-192+d*92-7,y-84,14,84);g.fill();g.stroke()}board(g,GATE.x-192,y-84,['Pet Park',0,'#6aa84f'])}]);
 for(let k=y+36;k<y+h;k+=36)L.push([k,()=>{post(x,k);post(x+w,k)}]);
 L.push([y+h,()=>{rail(x,y+h,w);for(let k=0;k<=w;k+=29)post(x+k,y+h)}]);
 L.push([y+150,()=>{const a=x+w-130,b=y+150;shadow(g,a,b,60);g.lineWidth=15;g.strokeStyle=INK;g.beginPath();g.arc(a,b-52,42,0,TAU);g.stroke();g.lineWidth=9;g.strokeStyle='#e9604f';g.stroke();g.strokeStyle='#ffd45c';g.setLineDash([22,22]);g.stroke();g.setLineDash([])}]);
 L.push([y+290,()=>{const a=x+w-190,b=y+290;shadow(g,a+30,b,92);for(let k=5;k>=0;k--){g.fillStyle=k%2?'#8f6fd1':'#ffd45c';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(a+k*19,b-34,35,0,TAU);g.fill();g.stroke()}g.fillStyle='#5a4470';g.beginPath();g.arc(a,b-32,25,0,TAU);g.fill();g.stroke()}]);
 S.pets.filter(p=>p.park).forEach((p,i)=>{const n=t*.55+i*1.900,q=i%3,cx=x+w*[.3,.62,.47][q],a=cx+Math.cos(n)*[95,120,150][q],b=y+h*[.45,.62,.75][q]+Math.sin(n)*[55,60,42][q],o=hop(t*8+i,15);L.push([b,()=>{shadow(g,a,b,30);pet(g,p,a,b+o.y,.19,{...o,flip:Math.sin(n)>0});if(p.park>PLAYT){g.save();g.translate(a,b-SPECIES[p.sp].h*.19-22);heartP(g,11);g.fillStyle='#f0607a';g.fill();g.lineWidth=2.500;g.strokeStyle=INK;g.stroke();g.restore()}}])});
 const n=t*1.300,bx=x+w*.5+Math.sin(n*.6)*150,by=y+h*.6+Math.cos(n*.43)*60;L.push([by,()=>{shadow(g,bx,by,14);atl(g,'goods',4,bx-14,by-28-Math.abs(Math.sin(n*3))*26,28)}])}
function parkCard(){const mine=foll.filter(p=>!p.client&&S.pets.includes(p)&&!p.sick&&!p.dirty),inn=S.pets.filter(p=>p.park),row=(p,k)=>`<div><canvas class="mini" width="124" height="124" data-p="${p.id}"></canvas><span><b>${esc(p.name)}</b>${k?p.park>PLAYT?'All done playing!':'Still having fun':'Wants to come in'}</span><button class="${k?'ok':'go'}" data-k="${p.id}">${k?'Pick up':'Let play'}</button></div>`;
 open(`<h2>Pet Park</h2><p>${mine.length||inn.length?'Pets can stay here and play. Go do other things, then come back to pick them up.':foll.length?'Pets need a home, a bath and good health first. Then they can play here.':'Bring your pets here to play. In your shop, tap a pet and pick Walk.'}</p>${mine.length||inn.length?`<div class="buy two2">${mine.map(p=>row(p,0)).join('')}${inn.map(p=>row(p,1)).join('')}</div>`:''}<button id="xB">Close</button>`,true);on('xB',close);
 for(const c of $('card').querySelectorAll('.mini'))picOf(c,S.pets.find(p=>p.id==c.dataset.p));
 for(const b of $('card').querySelectorAll('[data-k]'))b.onclick=()=>{wake();const p=S.pets.find(p=>p.id==b.dataset.k);if(!p.park){foll.splice(foll.indexOf(p),1);p.park=.01;p.walk=false;p.wd=0;fx.call(SPECIES[p.sp].kind);fx.yay()}else{if(foll.length>=maxLead()){fx.no();b.textContent='Hands full';return}const done=p.park>PLAYT;p.park=0;p._x=p._y=undefined;foll.push(p);fx.pop();if(done){p.bored=false;p.happy=true;p.thirsty=!sh('fountain');cnt('park');care(p);tip(`${p.name} had so much fun at the park!${paid('park')}`,4);fx.yay();burst('heart',GATE.x,GATE.y-40,8)}}save();hud();parkCard()}}
function walkCard(p){const l=S.pets.filter(q=>!q.dirty&&!q.sick&&!q.park),on1=new Set([p]);for(const q of l)if(q.walk&&on1.size<maxLead())on1.add(q);
 const draw1=()=>{for(const b of $('card').querySelectorAll('[data-k]')){const q=l.find(q=>q.id==b.dataset.k);b.setAttribute('aria-pressed',on1.has(q));b.lastElementChild.textContent=on1.has(q)?'Coming!':q.walk?'Wants to go':'Stay here'}for(const i of['yB','kB'])$(i).disabled=!on1.size};
 open(`<h2>Who is coming?</h2><p>You can lead ${maxLead()} pets.</p><div class="who">${l.map(q=>`<button data-k="${q.id}"><canvas class="mini" width="124" height="124" data-p="${q.id}"></canvas><b>${esc(q.name)}</b><small></small></button>`).join('')}</div><div class="row"><button class="go" id="yB">${I.walk}Go for a walk</button><button class="ok" id="kB">${I.ball}Go to the Pet Park</button><button id="xB">Not now</button></div>`,true);
 for(const c of $('card').querySelectorAll('.mini'))picOf(c,l.find(q=>q.id==c.dataset.p));
 for(const b of $('card').querySelectorAll('[data-k]'))b.onclick=()=>{wake();fx.tap();const q=l.find(q=>q.id==b.dataset.k);if(on1.has(q))on1.delete(q);else if(on1.size<maxLead())on1.add(q);else fx.no();draw1()};draw1();
 const out=()=>{toCity();foll=[...on1];for(const q of foll){q.win=false;q._x=q._y=undefined}hud()};on('xB',close);on('yB',()=>{out();tip('Walk around the city together!',5)});on('kB',()=>{out();travel('park')})}
function slideTo(o,x,y,v){const d=D(o.x,o.y,x,y)||1;o.x+=(x-o.x)/d*Math.min(v,d);o.y+=(y-o.y)/d*Math.min(v,d)}

/* ground, drawn once into tiles so walking stays smooth */
const TS=640,tiles={};
function ground(c){
 c.fillStyle='#a8d672';c.fillRect(0,0,W,H);
 const r=rng(77);c.fillStyle='#97c962';for(let i=0;i<900;i++){const x=r()*W,y=r()*H;c.beginPath();c.ellipse(x,y,16+r()*30,6+r()*9,0,0,TAU);c.fill()}
 c.strokeStyle='#7fb350';c.lineWidth=3;c.lineCap='round';for(let i=0;i<650;i++){const x=r()*W,y=r()*H;c.beginPath();c.moveTo(x-7,y-7);c.lineTo(x,y);c.lineTo(x+6,y-8);c.stroke()}
 for(let i=0;i<330;i++){const x=r()*W,y=r()*H;c.fillStyle=['#fff','#ffd45c','#ff9db4'][i%3];for(let k=0;k<4;k++){c.beginPath();c.arc(x+Math.cos(k*1.570)*4,y+Math.sin(k*1.570)*4,3.400,0,TAU);c.fill()}c.fillStyle='#e8913a';c.beginPath();c.arc(x,y,2.600,0,TAU);c.fill()}
 for(const[w,col]of[[74,'#c79a63'],[64,'#efd3a0']]){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';for(const p of PATHS){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}}
 c.fillStyle='#efd3a0';c.strokeStyle='#c79a63';c.lineWidth=5;c.beginPath();c.ellipse(800,1165,215,130,0,0,TAU);c.fill();c.stroke();
 for(const[m,col]of[[34,'#e9cf98'],[14,'#4f8f9e'],[8,'#7fd0dd']]){c.fillStyle=col;c.beginPath();c.ellipse(POND[0],POND[1],POND[2]+m,POND[3]+m,0,0,TAU);c.fill()}
 c.fillStyle='#93dde6';c.beginPath();c.ellipse(POND[0]-30,POND[1]-20,POND[2]*.72,POND[3]*.62,0,0,TAU);c.fill();
 for(const[x,y,s]of[[650,2180,1],[720,2035,.8],[1060,2170,1.1],[1120,2080,.8],[590,2090,.7]]){c.fillStyle='#4d9b57';c.strokeStyle='#2f6e40';c.lineWidth=3;c.beginPath();c.ellipse(x,y,38*s,20*s,0,.35,TAU-.1);c.lineTo(x,y);c.closePath();c.fill();c.stroke();c.fillStyle='#ff9dc0';c.beginPath();c.arc(x-8*s,y-8*s,9*s,0,TAU);c.fill()}
 for(const[x,y,w,h]of ROADS){c.fillStyle='#8a8790';c.fillRect(x,y,w,h)}
 c.fillStyle='#fff3cf';for(const y of[740,1560])for(let x=10;x<W;x+=92)if(x<1590||x>1790)c.fillRect(x,y-5,50,10);for(let y=850;y<1460;y+=92)c.fillRect(1715,y,10,50);
 for(const[x,y,w,h]of WALKS){c.fillStyle='#e6d9c8';c.fillRect(x,y,w,h);c.strokeStyle='#cdbba5';c.lineWidth=3;c.beginPath();if(w>h)for(let q=x+((110-x%110)%110);q<x+w;q+=110){c.moveTo(q,y);c.lineTo(q,y+h)}else for(let q=y+((110-y%110)%110);q<y+h;q+=110){c.moveTo(x,q);c.lineTo(x+w,q)}c.stroke()}
 c.fillStyle='#b5a28d';for(const[x,y,w]of[[0,652,W],[0,1640,W]])c.fillRect(x,y,w,8);for(const[x,y,w]of[[0,820,1640],[1800,820,W-1800],[0,1472,1640],[1800,1472,W-1800]])c.fillRect(x,y,w,8);for(const x of[1632,1800])c.fillRect(x,820,8,660);
 c.fillStyle='#fffaf0';for(const x of[1380,2050])for(const y of[668,1488])for(let i=0;i<5;i++)c.fillRect(x+4,y+4+i*30,104,18);for(const y of[850,1380])for(let i=0;i<5;i++)c.fillRect(1650+i*30,y,18,86);
 {const[x,y,w,h]=PEN;c.fillStyle='#efd3a0';c.fillRect(GATE.x-48,y-50,96,70);c.fillStyle='#bfe88a';c.fillRect(x,y,w,h);c.fillStyle='#b1dd79';for(let k=0;k<w;k+=116)c.fillRect(x+k,y,58,h);c.fillStyle='#efd3a0';c.beginPath();c.ellipse(GATE.x,y+10,80,46,0,0,Math.PI);c.fill();c.fillStyle='#fff';c.strokeStyle='#4f8f9e';c.lineWidth=5;c.fillStyle='#8fdcea';c.beginPath();c.ellipse(x+120,y+265,82,40,0,0,TAU);c.fill();c.stroke()}
 for(const b of BUILD){c.fillStyle='#4a2c2326';c.beginPath();c.moveTo(b.x+6,b.y+8);c.lineTo(b.x+b.w*.84,b.y+10);c.lineTo(b.x+b.w+26,b.y-50);c.lineTo(b.x+b.w,b.y-90);c.lineTo(b.x+6,b.y-40);c.fill()}
 c.strokeStyle=INK;c.lineWidth=4;for(const d of DOORS){c.fillStyle={home:'#e9604f',food:'#f2a33a',clothes:'#b48ad6',toy:'#2aa79b',hats:'#f08bb0',vet:'#4f9bd6'}[d.id];c.beginPath();c.roundRect(d.x-46,d.y+2,92,30,8);c.fill();c.stroke()}}
let big=null;
function tile(i,j){const k=i+','+j;if(tiles[k])return tiles[k];const q=C(cam.z*dpr,1,1.500),c=canv(Math.ceil((TS+8)*q),Math.ceil((TS+8)*q)),x=c.getContext('2d');c.u=c.width/q;x.scale(q,q);x.translate(4-i*TS,4-j*TS);ground(x);return tiles[k]=c}
function drawCity(){const z=cam.z,px=z*dpr;const camx=Math.round(cam.x*px)/px,camy=Math.round(cam.y*px)/px,V=[cam.x-20,cam.y-20,cam.x+vw/z+20,cam.y+vh/z+20];g.save();g.scale(z,z);g.translate(-camx,-camy);
 if(cam.x<0){g.fillStyle='#a8d672';g.fillRect(cam.x,cam.y,vw/z,vh/z)}
 for(let i=Math.max(0,Math.floor(V[0]/TS));i*TS<Math.min(V[2],W);i++)for(let j=Math.max(0,Math.floor(V[1]/TS));j*TS<Math.min(V[3],H);j++){const c=tile(i,j);g.drawImage(c,i*TS-4,j*TS-4,c.u,c.u)};
 const L=[];
 for(const b of BUILD)if(b.x<V[2]&&b.x+b.w>V[0]&&b.y-b.h<V[3]&&b.y>V[1]-40)L.push([b.y,()=>house(g,b)]);
 for(const q of PROPS){const a=ATLAS.props[q.k],w=a[2]*q.s,h=a[3]*q.s;if(q.x+w<V[0]||q.x-w>V[2]||q.y<V[1]-20||q.y-h>V[3])continue;const s=strays.find(s=>s.prop===q),sh=s&&s.shake?Math.sin(t*46)*5*s.shake:0;
  L.push([q.y,()=>{shadow(g,q.x,q.y-4,w*(q.k<3?.32:.44));atl(g,'props',q.k,q.x-w/2+sh,q.y-h,w);if(s){const y=q.y-h-14+Math.sin(t*5)*4;bubble(q.x,y,'!')}}])}
 for(const s of strays)if(s.how!=='hide'){const m=s.run>0||s.want&&tossed&&tossed.t>1,o=m?hop(s.walk||0,16):{y:0,sy:1+Math.sin(s.t*3)*.012,sx:1};L.push([s.y,()=>{shadow(g,s.x,s.y,32);pet(g,s.p,s.x,s.y+o.y,.205,{...o,r:s.how==='shy'&&!m?Math.sin(t*22)*.012:0});
   const y=s.y-SPECIES[s.p.sp].h*.205-26;if(s.love>0){g.save();g.translate(s.x,y);heartP(g,17);g.fillStyle='#fff';g.fill();g.save();g.clip();g.fillStyle='#f0607a';g.fillRect(-30,16-34*C(s.love,0,1),60,40);g.restore();g.lineWidth=3;g.strokeStyle=INK;heartP(g,17);g.stroke();g.restore()}else if(s.how==='shy')bubble(s.x,y,'?')}])}
 foll.forEach((p,i)=>{const h=P.hist[Math.min(P.hist.length-1,(i+1)*8)]||[P.x,P.y],o=P.moving?hop(t*9+i,13):{y:0,sy:1+Math.sin(t*3+i)*.012,sx:1};p._x=p._x===undefined?h[0]:p._x+(h[0]-p._x)*.25;p._y=p._y===undefined?h[1]:p._y+(h[1]-p._y)*.25;L.push([p._y-1,()=>{shadow(g,p._x,p._y,30);pet(g,p,p._x,p._y+o.y,.19,o)}])});
 for(const q of litter)L.push([q.y-6,()=>{const a=ATLAS.extra[q.k];shadow(g,q.x,q.y,17);g.save();g.translate(q.x,q.y-14);g.rotate(q.r);atl(g,'extra',q.k,-a[2]*.09,-a[3]*.09,a[2]*.18);g.restore()}]);
 if(job)job.spots.forEach((q,i)=>{if(i>=job.at)L.push([q[1],()=>{const a=ATLAS.extra[7],z=.5+(i===job.at?Math.sin(t*4)*.03:0);shadow(g,q[0],q[1],20);if(i!==job.at)g.globalAlpha=.55;atl(g,'extra',7,q[0]-15,q[1]-a[3]*z,a[2]*z);g.globalAlpha=1}])});
 parkDraw(L,V);
 for(const p of peds)L.push([p.y,()=>{const a=ATLAS.folk[p.k],h=a[3]*.27,o=D(p.x,p.y,P.x,P.y)<80?{y:0,sx:1,sy:1}:hop(p.t*7,5);shadow(g,p.x,p.y,24);g.save();g.translate(p.x,p.y+o.y);g.rotate(Math.sin(p.t*7)*.035);g.scale(o.sx,o.sy);atl(g,'folk',p.k,-a[2]*.135,-h,a[2]*.27);g.restore()}]);
 L.push([P.y,()=>{const b=()=>bagPic(g,P.x+(P.dir===2?(P.flip?8:-8):19),P.y-9,30);if(P.dir===1)b();girl(g,P.x,P.y,.44,P.dir,P.moving?P.walk:0,P.flip);if(P.dir!==1)b()}]);
 L.sort((a,b)=>a[0]-b[0]);
 if(target&&!ptr){g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.ellipse(target.x,target.y,18+Math.sin(t*6)*3,9,0,0,TAU);g.stroke()}
 for(const e of L)e[1]();
 if(tossed){const k=C(tossed.t,0,1);bone(g,tossed.x0+(tossed.x-tossed.x0)*k,tossed.y0+(tossed.y-tossed.y0)*k-Math.sin(k*Math.PI)*90,k*7)}
 {const d=goal||(S.bag.length?DOORS[0]:null);if(d&&D(d.x,d.y,P.x,P.y)>70){const y=d.y-62+Math.sin(t*5)*8;g.fillStyle='#ffd45c';g.strokeStyle=INK;g.lineWidth=4;g.lineJoin='round';g.beginPath();g.moveTo(d.x,y+30);g.lineTo(d.x-26,y);g.lineTo(d.x-10,y);g.lineTo(d.x-10,y-28);g.lineTo(d.x+10,y-28);g.lineTo(d.x+10,y);g.lineTo(d.x+26,y);g.closePath();g.fill();g.stroke()}}
 {const l=city();if(l<2){g.fillStyle=l?'#7a5f3322':'#6b523044';g.fillRect(cam.x-9,cam.y-9,vw/z+18,vh/z+18);for(const q of litter){g.fillStyle='#3a2c22';for(let i=0;i<3;i++){g.beginPath();g.arc(q.x+Math.sin(t*5+i*2+q.x)*17,q.y-24+Math.cos(t*6+i*3)*9,2,0,TAU);g.fill()}}}
  else if(l>2)for(let i=0;i<(l-2)*5;i++){const x=cam.x+((i*271+t*26*(i%2?1:-1))%(vw/z)+vw/z)%(vw/z),y=cam.y+((i*173)%(vh/z))+Math.sin(t*1.700+i)*24,f=Math.abs(Math.sin(t*9+i))*7+2;g.fillStyle=['#f08bb0','#ffd45c','#7cc8f2'][i%3];g.beginPath();g.ellipse(x-f*.7,y,f,6,.4,0,TAU);g.ellipse(x+f*.7,y,f,6,-.4,0,TAU);g.fill()}}
 drawBits(g);g.restore();if(chat&&peds.includes(chat.p)){said=[];speech((chat.p.x-cam.x)*cam.z,(chat.p.y-118-cam.y)*cam.z,chat.s)}
 /* paw arrow to the nearest lost animal, house arrow to the shop */
 const on=job&&job.at<job.spots.length;if(on)point(job.spots[job.at][0],job.spots[job.at][1]-50,'flag');
 pts=[];const back=S.bag.length&&!goal;if(goal)point(goal.x,goal.y-60,'store');else if(back)point(DOOR.x,DOOR.y-60,'house');
 let s=null,b=1e9;if(foll.length<maxLead()&&!on&&!goal)for(const q of strays){const d=D(q.x,q.y,P.x,P.y);if(d<b){b=d;s=q}}
 if(s)point(s.x,s.y-40,'paw');if(goal||back);else if(!on&&foll.some(p=>!S.pets.includes(p)||!p.sick&&!p.walk))point(DOOR.x,DOOR.y-60,'house');else if(!on&&foll.some(p=>p.sick))point(DOORS[5].x,DOORS[5].y-60,'vet')}
let pts=[];
function point(x,y,k){const sx=(x-cam.x)*cam.z,sy=(y-cam.y)*cam.z,m=52,T=132,B=vh-104;if(sx>20&&sx<vw-20&&sy>90&&sy<vh-20)return;const cx=vw/2,cy=vh/2,a=Math.atan2(sy-cy,sx-cx),q=Math.min((sx>cx?vw-m-cx:cx-m)/Math.max(.001,Math.abs(Math.cos(a))),(sy>cy?B-cy:cy-T)/Math.max(.001,Math.abs(Math.sin(a)))),s=1+Math.sin(t*5)*.05;let px=cx+Math.cos(a)*q,py=cy+Math.sin(a)*q;for(const o of pts)if(D(o[0],o[1],px,py)<74){if(Math.abs(Math.cos(a))>.5)py=o[1]+(o[1]>cy?-76:76);else px=o[0]+(o[0]>cx?-76:76)}pts.push([px,py]);
 g.save();g.translate(px,py);g.scale(s,s);g.save();g.rotate(a);g.fillStyle=k==='paw'?'#ffd45c':'#fff';g.strokeStyle=INK;g.lineWidth=3.500;g.beginPath();g.moveTo(42,0);g.lineTo(22,-17);g.arc(0,0,28,-.65,.65,true);g.lineTo(22,17);g.closePath();g.fill();g.stroke();g.restore();if(k==='paw')paw(g,13);else if(k==='flag')atl(g,'extra',7,-13,-19,24);else if(k==='store'&&goal.id==='park')atl(g,'goods',4,-15,-15,30);else if(k==='store'){const b=BUILD.find(b=>b.store===goal.id),q=ATLAS[b.s][b.k],w=Math.min(38,42*q[2]/q[3]);atl(g,b.s,b.k,-w/2,-w*q[3]/q[2]/2,w)}else if(k==='vet'){g.fillStyle='#4f9bd6';heartP(g,13);g.fill();paw2()}else{g.fillStyle='#e9604f';g.lineWidth=3;g.beginPath();g.moveTo(-15,0);g.lineTo(0,-14);g.lineTo(15,0);g.lineTo(11,0);g.lineTo(11,13);g.lineTo(-11,13);g.lineTo(-11,0);g.closePath();g.fill();g.stroke()}g.restore()}
function paw2(){g.fillStyle='#fff';g.fillRect(-2,-7,4,12);g.fillRect(-6,-3,12,4)}
function paw(c,s){c.fillStyle='#e9604f';c.beginPath();c.ellipse(0,s*.45,s*.72,s*.56,0,0,TAU);for(const[x,y]of[[-.85,-.2],[-.33,-.72],[.33,-.72],[.85,-.2]]){c.moveTo(x*s+s*.27,y*s);c.arc(x*s,y*s,s*.27,0,TAU)}c.fill()}
/* one building, with what the city level and her own upgrades add to it */
const HOME=[null,{x:1233,z:.885,sy:148},{x:1251,z:.8,sy:134}],homeN=()=>sh('gold')?2:sh('floor')?1:0;
function lamps(c,x0,y0,x1,y1,sag,n,r){c.strokeStyle='#5a4a3a';c.lineWidth=2.500;c.beginPath();for(let i=0;i<=20;i++){const k=i/20;c.lineTo(x0+(x1-x0)*k,y0+(y1-y0)*k+Math.sin(k*Math.PI)*sag)}c.stroke();for(let i=0;i<n;i++){const k=(i+.5)/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k+Math.sin(k*Math.PI)*sag+r,o=Math.sin(t*3+i*2)>0;c.fillStyle=['#ffd45c','#f0607a','#7cc8f2','#8fd06a'][i%4];c.globalAlpha=o?1:.62;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;c.lineWidth=1.500;c.stroke()}}
function flags(c,x0,y0,x1,y1,sag){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();for(let i=0;i<=20;i++){const k=i/20;c.lineTo(x0+(x1-x0)*k,y0+(y1-y0)*k+Math.sin(k*Math.PI)*sag)}c.stroke();for(let i=0;i<9;i++){const k=(i+.5)/9,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k+Math.sin(k*Math.PI)*sag;c.fillStyle=['#e9604f','#ffd45c','#2aa79b','#7cc8f2','#f08bb0'][i%5];c.beginPath();c.moveTo(x-10,y);c.lineTo(x+10,y);c.lineTo(x+Math.sin(t*2+i)*2,y+20);c.closePath();c.fill();c.stroke()}}
function house(c,b){const k=b.s+b.k,l=city(),n=b.store==='home'?homeN():0,x=b.x,y=b.y,w=b.w,q=SHUT[k],shut=q&&l<=q[2],home=k==='build3'||k==='build27';
 if(n){const a=ATLAS.home2[n-1],H=HOME[n],W1=a[2]*H.z,H1=a[3]*H.z;atl(c,'home2',n-1,H.x,y-H1+6,W1);if(sh('lights'))lamps(c,H.x+6,y-128,H.x+W1*.7,y-122,10,11,5);board(c,H.x+W1*.36,y-H.sy,SIGNS.build0)}
 else{atl(c,b.s,b.k,x,y-b.h,w);if(b.store==='home'&&sh('lights'))lamps(c,x+8,y-152,x+w*.8,y-150,10,11,5)}
 if(l<=1&&b.store!=='home'){c.fillStyle='#5b4326';for(let i=0;i<(l?5:9);i++){const u=(i*37%60)/100+.1,v=20+(i*53%130);c.globalAlpha=.13;c.beginPath();c.ellipse(x+w*u,y-v,26+(i*7%18),15+(i*5%12),i,0,TAU);c.fill()}c.globalAlpha=1}
 if(shut)atl(c,'deco',8,x+w*q[0],y-158,w*(q[1]-q[0]),112);
 if(!n&&SIGNS[k])shut?board(c,x+w*.43,y-SIGNS[k][1],['Moved out',0,'#8a7a68']):sign(c,b);
 if(home&&l<=1){atl(c,'deco',11,x+w*.6,y-74,74);c.fillStyle=INK;c.font='700 15px Fredoka,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('For rent',x+w*.6+36,y-49)}
 if(l>=3&&!home&&b.store!=='home')atl(c,'deco',9,x+w*.02,y-60,42);if(l>=3&&home)atl(c,'deco',4,x+w*.5,y-34,62);
 if(l===4&&!home){const f=n?HOME[n].sy+60:(SIGNS[k]?SIGNS[k][1]:190)+58;flags(c,x+w*.03,y-f,x+w*.8,y-f+3,10)};
 if(b.store==='home'&&sh('garden')){const X0=n?HOME[n].x:x;atl(c,'deco',4,X0+w*.04,y-42,82);atl(c,'deco',4,X0+w*.3,y-42,82);atl(c,'deco',9,X0+w*.86,y-66,54)}}
/* the name board on the front of a shop */
function sign(c,b){const q=SIGNS[b.s+b.k];if(q)board(c,b.x+b.w*.43,b.y-q[1],q)}
function board(c,x,y,q){const w=236,h=50;c.save();c.translate(x,y);c.lineWidth=4;c.strokeStyle=INK;c.fillStyle='#4a2c2333';c.beginPath();c.roundRect(-w/2+3,-h/2+7,w,h,12);c.fill();c.fillStyle='#fff8e6';c.beginPath();c.roundRect(-w/2,-h/2,w,h,12);c.fill();c.stroke();c.strokeStyle=q[2];c.lineWidth=3;c.beginPath();c.roundRect(-w/2+6,-h/2+6,w-12,h-12,8);c.stroke();
 c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';let z=33;do c.font=`700 ${z--}px Fredoka,Arial`;while(c.measureText(q[0]).width>w-26);c.fillText(q[0],0,2);c.restore()}
/* the shopping bag she carries home */
function bagPic(c,x,y,w){const n=S.bag.length;if(!n)return;const a=ATLAS.goods[10],h=w*a[3]/a[2];atl(c,'goods',10,x-w/2,y-h,w);c.save();c.translate(x+w*.42,y-h*.8);c.fillStyle='#e9604f';c.strokeStyle=INK;c.lineWidth=w*.07;c.beginPath();c.arc(0,0,w*.33,0,TAU);c.fill();c.stroke();c.fillStyle='#fff';c.font=`700 ${w*.46}px Fredoka,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,w*.03);c.restore()}
function bubble(x,y,s){g.save();g.translate(x,y);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.stroke();g.fillStyle='#e9604f';g.font='700 25px Fredoka,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,1);g.restore()}
function bone(c,x,y,r){c.save();c.translate(x,y);c.rotate(r);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.roundRect(-13,-5,26,10,4);c.stroke();for(const[a,b]of[[-13,-5],[-13,5],[13,-5],[13,5]]){c.beginPath();c.arc(a,b,6,0,TAU);c.stroke()}for(const[a,b]of[[-13,-5],[-13,5],[13,-5],[13,5]]){c.beginPath();c.arc(a,b,5.500,0,TAU);c.fill()}c.fillRect(-13,-4,26,8);c.restore()}
function girl(c,x,y,z,dir,walk,flip){const f=walk?1+Math.floor(walk)%2:0,a=ATLAS.girl[dir*3+f],b=walk?Math.abs(Math.sin(walk*Math.PI))*5:0;shadow(c,x,y,62*z);c.save();c.translate(x,y-b);if(dir===2&&flip)c.scale(-1,1);atl(c,'girl',dir*3+f,-a[2]*z/2,-a[3]*z,a[2]*z);c.restore()}

/* ==================== ROOMS ==================== */
let rm={s:1,x:0,y:0,h:0};
function room(n,K,need,pin){const ui=$('bar').hidden?0:$('bar').offsetHeight,hh=vh-ui,s=Math.max(vw/1520,Math.min(hh/K,vw/need)),x=(vw-1520*s)/2;let y=hh-K*s;if(pin)y=Math.min(y,20);if(n==='shop')y=Math.max(y,-Math.min(400*s,C(700-hh,0,400)*s*2+(hh>560?1e4:0)));if(y>0&&!pin)y=Math.min(y,hh*.12);if(n[0]==='s'&&n!=='shop')y=Math.max(y,-318*s);rm={s,x,y,h:hh};
 if(!ready(n)){load(n);g.fillStyle='#fdebd0';g.fillRect(0,0,vw,vh);return}const m=IM[n].m;if(y>0)g.drawImage(m,0,1,1520,2,x,0,1520*s,y+1);const b=y+1140*s;if(b<vh)g.drawImage(m,0,1136,1520,2,x,b-1,1520*s,vh-b+2);g.drawImage(m,x,y,1520*s,1140*s)}
const X=v=>rm.x+v*rm.s,Y=v=>rm.y+v*rm.s;

/* ---------- Pet shop ---------- */
let boxes=[],passer=null,visitT=6,me={x:395,y:815,q:[],dir:0,flip:false,walk:0,has:null},talk={},needT=9;
function toShop(){mode='shop';untip();$('pads').hidden=true;$('hud').hidden=false;bits=[];passer=null;visitT=Math.max(visitT,3.500);me.q=[];me.has=null;me.busy=false;close();
 shopBar();hud();const n=S.pets.length;
 if(!n)tip('Your shop is empty. Go outside and rescue an animal!',6)}
function shopBar(){bar(`<div class="row"><span class="stock" aria-label="${S.food} meals">${pic('goods',11)}Food ${S.food}</span><span class="stock" aria-label="${S.toys} toy plays">${pic('goods',4)}Toys ${S.toys}</span><span class="stock" aria-label="${S.treats} treats">${pic('goods',2)}Treats ${S.treats}</span><button class="go" id="out">${I.walk}Go outside</button><button id="upB">${I.house}Upgrade</button><button id="stB">${I.bag}Stores</button><button id="shB" class="${S.bag.length?'sun':''}">${I.box}${S.bag.length?`Put away (${S.bag.length})`:'Shelves'}</button></div>`);pics($('bar'));on('out',()=>toCity());on('stB',places);on('shB',toShelf);on('upB',upCard)}
const winN=()=>sh('window')?4:3,WX3=[545,760,975],WX4=[505,675,845,1015];
function drawShop(){room('shop',1140,900,vh>vw);const s=rm.s;
 if(passer){g.save();g.beginPath();for(const[a,b]of[[420,208],[646,230],[894,204]])g.rect(X(a),Y(353),b*s,Y(550)-Y(353));g.clip();const a=ATLAS.folk[passer.k],z=.44*s;g.translate(X(passer.x),Y(585)-Math.abs(Math.sin(t*7))*5*s);if(passer.stop)g.rotate(Math.sin(t*3)*.03);atl(g,'folk',passer.k,-a[2]*z/2,-a[3]*z,a[2]*z);g.restore()}
 says=saying();boxes=[];const win=S.pets.filter(p=>p.win),fl=S.pets.filter(p=>!p.win&&!p.park),L=[];
 win.forEach((p,i)=>{const z=(win.length>3?.36:.4)*s,x=X((win.length>3?WX4:WX3)[i]),y=Y(645),o={sy:1+Math.sin(t*2.500+i)*.012,r:Math.sin(t*1.700+i*2)*.02};pet(g,p,x,y,z,o);boxes.push([p,x-110*z*1.500,y-SPECIES[p.sp].h*z,330*z,SPECIES[p.sp].h*z])});
 const put=(k,x,y,w)=>{const a=ATLAS.deco[k];L.push([Y(y),()=>atl(g,'deco',k,X(x)-w*s/2,Y(y)-w*s*a[3]/a[2],w*s)])};
 if(sh('rug')){const a=ATLAS.deco[0],w=(vh>vw?820:980)*s,y=Y(vh<520?800:930);atl(g,'deco',0,X(760)-w/2,y-w*.1,w,Math.min(w*a[3]/a[2]*.72,rm.h-y+w*.1-4))}
 if(sh('lights'))lamps(g,X(392),Y(238),X(1128),Y(238),34*s,17,8*s);if(S.award)put(6,440,668,96);if(sh('spa'))put(10,735,802,190);if(sh('bed'))put(1,540,800,170);if(sh('fountain'))put(3,925,802,150);if(sh('tower'))put(2,1110,812,200);if(sh('gold'))atl(g,'deco',7,X(760)-46*s,Y(182),92*s);
 L.push([Y(me.y),()=>{girl(g,X(me.x),Y(me.y),.88*s,me.dir,me.q.length?me.walk:0,me.flip);if(me.has)held(me.has,X(me.x)+(me.dir===2?(me.flip?-46:46):52)*s,Y(me.y)-62*s,62*s)}]);
 const top=Y(vh<520?722:845),h=rm.h-top-8,cols=C(Math.floor(vw/112),fl.length>12?4:3,6),rows=Math.max(1,Math.ceil(fl.length/cols)),per=Math.ceil(fl.length/rows),ch=Math.min(h/Math.max(rows,1.150),230),cw=Math.min(vw/per,ch*1.150);
 fl.forEach((p,i)=>{const r=Math.floor(i/per),n=Math.min(per,fl.length-r*per),x=vw/2+(i%per-(n-1)/2)*cw,y=top+ch*(r+.96),z=Math.min(ch*.92/545,cw/420),q=hopAt(p),o={...q,r:Math.sin(t*1.500+i)*.02};const b=SPECIES[p.sp].h*z,f=talk[p.id]&&talk[p.id].fun?hop(t*8,60*z):null;L.push([y,()=>{shadow(g,x,y,150*z);pet(g,p,x,y+(f?f.y:q.y*z*3),z,f?{...o,...f}:o);if(f)atl(g,'goods',4,x+cw*.2,y-60*z-Math.abs(Math.sin(t*6))*150*z,110*z)}]);boxes.push([p,x-cw/2,y-Math.max(b,ch*.7),cw,Math.max(b,ch*.7)]);L.push([1e9,()=>{if(!says.has(p))badge(p,x+cw*.3,y-Math.min(b,ch*.8)*.96,C(ch*.13,13,19))}])});
 L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());said=[];for(const[p,x,y,w]of boxes)if(says.has(p))speech(x+w/2,y-4,says.get(p));
 drawBits(g)}
function hopAt(p){const k=(t+p.id*1.700)%5;return k<.7&&SPECIES[p.sp].lively?hop(k/.7*TAU,14):{y:0,sx:1,sy:1+Math.sin(t*3+p.id)*.012}}
/* what a pet wants to say */
const NEEDS=[['dirty','I need a bath!'],['sick','I do not feel good.'],['hungry','I am hungry!'],['thirsty','I am thirsty!'],['bored','Play with me!'],['walk','I want to go for a walk!']],need1=p=>p.dirty?NEEDS[0]:NEEDS.find(n=>p[n[0]]);
let says=new Map;
function saying(){const m=new Map,l=S.pets.filter(p=>!p.park&&need1(p)&&!(talk[p.id]&&talk[p.id].t>0));for(const p of S.pets)if(talk[p.id]&&talk[p.id].t>0&&talk[p.id].s)m.set(p,talk[p.id].s);if(isOpen())return m;const k=Math.floor(t/3.400),n=vw>700?2:1;for(let i=0;i<Math.min(n,l.length);i++){const p=l[(k+i*Math.ceil(l.length/2))%l.length];m.set(p,need1(p)[1])}return m}
let said=[];
function speech(x,y,s){g.save();g.font=`600 ${vh<520||vw<480?16:19}px Fredoka,Arial`;const w=g.measureText(s).width+28,h=vh<520||vw<480?34:40,k=1+Math.sin(t*4)*.015,a=C(x,w/2+8,vw-w/2-8);y=Math.max(y,h+(vh<520?64:76));for(let k2=0;k2<3;k2++)for(const q of said)if(Math.abs(q[0]-a)<(q[2]+w)/2+4&&Math.abs(q[1]-y)<h+8)y=q[1]-h-9;said.push([a,y,w]);g.translate(a,y);g.scale(k,k);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.lineJoin='round';const q=C(x-a,-w/2+22,w/2-22);g.beginPath();g.moveTo(-w/2+14,-h-10);g.lineTo(w/2-14,-h-10);g.quadraticCurveTo(w/2,-h-10,w/2,-h+4);g.lineTo(w/2,-24);g.quadraticCurveTo(w/2,-10,w/2-14,-10);g.lineTo(q+9,-10);g.lineTo(q,3);g.lineTo(q-9,-10);g.lineTo(-w/2+14,-10);g.quadraticCurveTo(-w/2,-10,-w/2,-24);g.lineTo(-w/2,-h+4);g.quadraticCurveTo(-w/2,-h-10,-w/2+14,-h-10);g.fill();g.stroke();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,-h/2-9);g.restore()}
/* a small bowl of water, and whatever she has in her hands */
function held(k,x,y,w){if(k!=='water')return void atl(g,'goods',k==='food'?11:4,x-w/2,y-w*.4,w*(k==='food'?1:.72));g.fillStyle='#7cc8f2';g.strokeStyle=INK;g.lineWidth=Math.max(2,w*.05);g.beginPath();g.moveTo(x-w/2,y-w*.1);g.lineTo(x-w*.38,y+w*.28);g.lineTo(x+w*.38,y+w*.28);g.lineTo(x+w/2,y-w*.1);g.closePath();g.fillStyle='#4f9bd6';g.fill();g.stroke();g.fillStyle='#c9f0fb';g.beginPath();g.ellipse(x,y-w*.1,w/2,w*.13,0,0,TAU);g.fill();g.stroke()}
function badge(p,x,y,r){const n=need1(p);y+=Math.sin(t*3+p.id)*2;g.fillStyle=n?{dirty:'#dff3ff',sick:'#ffe3ea',hungry:'#ffe3c9',thirsty:'#dff3ff',bored:'#fff6c9',walk:'#e6f5d6'}[n[0]]:'#fff6c9';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();if(!n){g.save();g.translate(x,y);g.rotate(.2);starP(g,r*.68);g.fillStyle='#f0a92e';g.fill();g.restore();return}
 if(n[0]==='dirty'){g.save();g.translate(x,y);g.fillStyle='#55aee6';g.beginPath();g.moveTo(0,-r*.62);g.bezierCurveTo(r*.7,r*.1,r*.45,r*.6,0,r*.6);g.bezierCurveTo(-r*.45,r*.6,-r*.7,r*.1,0,-r*.62);g.fill();g.restore();return}if(n[0]==='thirsty')return held('water',x,y,r*1.3);
 const[u,k,z]={sick:['extra',9,1.300],hungry:['goods',11,1.550],bored:['goods',4,1.250],walk:['goods',8,1.450]}[n[0]],a=ATLAS[u][k],w=r*z;atl(g,u,k,x-w/2,y-w*a[3]/a[2]/2,w)}
/* Evanna walks around her shop. me.q is a list of places to go and what to do there */
function meStep(dt){for(const k in talk){const q=talk[k];q.t-=dt;if(q.fun&&(q.fun-=dt)<=0)q.fun=0;if(q.t<=0&&!q.fun)delete talk[k]}
 const e=me.q[0];if(!e){me.dir=0;return}const lo=(34-rm.x)/rm.s,hi=(vw-34-rm.x)/rm.s,x=C(e.x,lo,hi),y=C(e.y,770,Math.max(790,(rm.h-10-rm.y)/rm.s)),d=D(me.x,me.y,x,y),v=dt*Math.max(720,(hi-lo)*.75);
 if(d<=v){me.x=x;me.y=y;me.q.shift();if(!me.q.length){me.walk=0;me.dir=0}if(e.f)e.f();return}const o=Math.floor(me.walk);me.walk+=dt*9;if(o!==Math.floor(me.walk)&&o%2)fx.step();const dx=x-me.x,dy=y-me.y;me.x+=dx/d*v;me.y+=dy/d*v;if(Math.abs(dx)>Math.abs(dy)*.7){me.dir=2;me.flip=dx<0}else me.dir=dy>0?0:1}
function petAt(p){const b=boxes.find(b=>b[0]===p);if(!b)return{x:me.x,y:me.y};const x=(b[1]+b[3]/2-rm.x)/rm.s,y=(b[2]+b[4]-rm.y)/rm.s,o=(b[3]/2/rm.s)*.8+24;return{x:x+(me.x<x?-o:o),y:p.win?790:y+4}}
const goTo=(x,y,f)=>me.q.push({x,y,f}),say1=(p,s,fun)=>{talk[p.id]={s,t:3,fun:fun||0}},care=p=>{p.care=Math.min(5,(p.care||0)+1)};
/* a little pay each time she takes care of a real need */
const CARE={food:4,water:2,play:4,walk:5,park:5,heal:5},paid=k=>{earn(CARE[k]);return ` +${CARE[k]} coins`};
/* walk to the shelf, pick the thing up, carry it back and give it to the pet */
function fetchFor(k,p,done){close();me.q=[];me.busy=true;const x={food:1235,water:300,toy:300}[k];goTo(x,800,()=>{me.has=k;fx.pop();const a=petAt(p);goTo(a.x,a.y,()=>{me.has=null;me.busy=false;done();save();shopBar();const b=boxes.find(b=>b[0]===p);if(b)burst('heart',b[1]+b[3]/2,b[2]+b[4]/2,8);fx.yay();fx.call(SPECIES[p.sp].kind)})})}
function stepShop(dt){stepBits(dt);if(isOpen())return;meStep(dt);if(mode!=='shop'||isOpen())return;
 if((needT-=dt)<=0){needT=R(11,19)*(sh('rug')?1.500:1);const l=S.pets.filter(p=>!p.park&&!p.win&&!p.dirty&&!p.sick&&!need1(p));if(l.length){const p=pick(l),n=pick(['thirsty','bored','walk','walk','thirsty','bored','hungry']);if(!(n==='thirsty'&&sh('fountain')))p[n]=true;save()}}
 if(me.busy)return;if(S.badges.length===25&&!S.award&&!medals.length&&medalT<=0){fx.bell();open(`${pic('mayor',0,170)}<h2>The mayor is here!</h2><p>"Evanna, you have all 25 badges! Please come to the town square. Everyone is waiting for you!"</p><button class="go" id="yB">${I.heart}Let's go!</button>`);pics($('card'));on('yB',toParty);return}
 const w=S.pets.filter(p=>p.win);if(passer){const q=passer;if(q.stop){q.stop-=dt;if(q.stop<=0){passer=null;q.job?askWalk(q.k):visit(q.k)}}else{q.x+=q.d*210*dt;if(q.d*(q.x-760)>0){q.stop=1.300;fx.bell()}}return}
 if(Object.keys(S.book).length>1&&(jobT-=dt)<=0){jobT=R(50,80);const d=R()<.5?1:-1;passer={k:pickPerson(),x:d>0?330:1190,d,job:true};return}
 if(w.length){visitT-=dt;if(visitT<=0){const d=R()<.5?1:-1;passer={k:pickPerson(),x:d>0?330:1190,d};visitT=R(9,15)*visitK()}}}
let lastK=-1;const pickPerson=()=>{let k;do k=Math.floor(R(8));while(k===lastK);return lastK=k};
function petCard(p){const sp=SPECIES[p.sp],w=S.pets.filter(q=>q.win).length;fx.call(sp.kind);
 const well=!p.dirty&&!p.sick;
 open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>${esc(p.name)}</h2><p>${sp.name}</p>${p.dirty?'<p><b>I am so muddy!</b> I need a bath first.</p>':p.sick?`<p><b>I do not feel good.</b> ${esc(p.name)} ${ILLS[p.sick-1][0]}. The vet can help for ${FEE} coins.</p>`:NEEDS.some(n=>p[n[0]])?`<p><b>${NEEDS.filter(n=>p[n[0]]).map(n=>n[1]).join(' ')}</b></p>`:'<p><b>I feel great!</b></p>'}${well?facts(sp):''}
 ${p.dirty||p.sick?`<div class="row main">${p.dirty?`<button class="go" id="bB">${I.drop}Give a bath</button>`:`<button class="go" id="vB">${I.vet}Walk to the vet</button>`}</div>`:''}
 <div class="care"><button id="fB" class="${p.hungry?'sun':''}" ${p.hungry?'':'disabled'}>${pic('goods',11,40)}${p.hungry?`Feed (${S.food})`:'Not hungry'}</button><button id="wtB" class="${p.thirsty?'sun':''}">${I.drop}Water</button>${well?`<button id="pB" class="${p.bored?'sun':''}">${pic('goods',4,34)}Play${sh('tower')?'':` (${S.toys})`}</button><button id="lB" class="${p.walk?'sun':''}">${pic('goods',8,40)}Walk</button>`:''}</div>
 <div class="row">${p.dirty?'':`<button class="ok" id="dB">${I.bow}Dress up</button>`}${well?`<button class="go" id="wB" ${p.hungry||!p.win&&w>=winN()?'disabled':''}>${I.win}${p.win?'Take out of window':w>=winN()?'Window is full':p.hungry?'Feed before window':'Put in window'}</button>`:''}<button id="nB">New name</button><button id="xB">Close</button></div>`);
 picOf($('pc'),p);pics($('card'));on('bB',()=>toBath(p));on('vB',()=>travel('vet',p));on('dB',()=>toDress(p));on('xB',close);on('nB',()=>rename(p,()=>petCard(p)));on('lB',()=>walkCard(p));
 on('fB',()=>{if(!S.food)return empty('food','You are out of food!','Buy more at the pet food store.');fetchFor('food',p,()=>{cnt('feed');S.food--;p.hungry=false;care(p);say1(p,'Yum! Thank you!'+paid('food'))})});
 on('wtB',()=>fetchFor('water',p,()=>{cnt('water');let c='';if(p.thirsty){p.thirsty=false;care(p);c=paid('water')}say1(p,'Slurp, slurp!'+c)}));
 on('pB',()=>{if(!S.toys&&!sh('tower'))return empty('toy','You are out of toys!','Buy more at the toy store.');fetchFor('toy',p,()=>{const need=p.bored||!sh('tower');cnt('play');if(!sh('tower'))S.toys--;p.bored=false;p.happy=true;care(p);say1(p,'This is so fun!'+(need?paid('play'):''),2.800)})});
 on('wB',()=>{p.win=!p.win;save();close();if(p.win){visitT=Math.min(visitT,4);tip(`${p.name} is in the window. Someone may stop by soon!`,5)}})}
function empty(id,a,b){fx.no();if(S.bag.some(i=>itemOf(i).g&&itemOf(i).g[id==='toy'?'toys':'food'])){open(`${pic('goods',10,150)}<h2>Look in your bag!</h2><p>You bought more. Put it on the shelf first.</p><div class="row"><button class="go" id="gB">${I.box}Put it away</button><button id="xB">Later</button></div>`);pics($('card'));on('gB',toShelf);on('xB',close);return}
 open(`${pic('build'+(id==='toy'?'':'2'),id==='toy'?2:0,150)}<h2>${a}</h2><p>${b}</p><div class="row"><button class="go" id="gB">${I.walk}Take me there</button><button id="xB">Later</button></div>`);pics($('card'));on('gB',()=>travel(id));on('xB',close)}
function rename(p,back){open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>What is my name?</h2><div class="row" style="margin-bottom:12px"><input id="nm" maxlength="12" autocomplete="off" aria-label="Pet name" value="${esc(p.name)}"><button id="rnd">Surprise me</button></div><div class="row"><button class="ok" id="okB">That's it!</button></div>`);picOf($('pc'),p);on('rnd',()=>{$('nm').value=freeName()});on('okB',()=>{p.name=$('nm').value.trim().slice(0,12)||p.name;save();back()})}
/* small pictures inside buttons and cards */
const pic=(s,a,z=34)=>`<canvas class="pc" width="${z*2}" height="${z*2}" style="width:${z}px;height:${z}px" data-s="${s}" data-a="${a}"></canvas>`;
function pics(box){for(const c of box.querySelectorAll('canvas.pc')){const s=c.dataset.s,k=+c.dataset.a,x=c.getContext('2d'),w=c.width;if(s==='wear'){load('wear').then(()=>{if(ready('wear'))x.drawImage(IM.wear.m,(k-1)*200,0,200,220,w*.045,0,w*.91,w)});continue}const a=ATLAS[s][k],z=Math.min(w*.94/a[2],w*.94/a[3]);load(s).then(()=>atl(x,s,k,w/2-a[2]*z/2,w/2-a[3]*z/2,a[2]*z))}}
const thingPic=(q,z)=>q.b?pic('wear',q.b,z):q.slot?pic(q.s||'acc',q.a,z):pic('goods',q.a,z);
/* outfit pictures are big: drop the ones nobody is wearing */
function evict(){const keep=new Set(S.pets.concat(foll).filter(p=>p.wear&&p.wear.body).map(p=>SPECIES[p.sp].fam+THINGS.find(a=>a.id===p.wear.body).b));for(const n in IM)if(/^(dogs|cats|zoo)([1-9]|10)$/.test(n)&&!keep.has(n))delete IM[n]}
/* the list of stores, with a button to walk there */
function places(){open(`<h2>Where do you want to go?</h2><div class="buy two2">${DOORS.filter(d=>mode==='city'||d.id!=='home').map(d=>{const b=BUILD.find(b=>b.store===d.id);return `<div>${pic(b.s,b.k,62)}<span><b>${STORES[d.id].n}</b>${{home:'Wash, feed and dress your pets',food:'Food, treats and leashes',toy:'Toys to play with',clothes:'Outfits and fast sneakers',hats:'Hats, bows, glasses and collars',vet:`Check-ups for sick pets, ${FEE} coins`}[d.id]}</span><button class="go" data-g="${d.id}">Go</button></div>`}).join('')}<div>${pic('goods',4,62)}<span><b>Pet Park</b>Pets can stay and play</span><button class="go" data-g="park">Go</button></div></div><button id="xB">Close</button>`,true);pics($('card'));on('xB',close);for(const b of $('card').querySelectorAll('[data-g]'))b.onclick=()=>{wake();fx.tap();travel(b.dataset.g)}}
/* she walks there by herself, with an arrow over the place */
const SPOTS=DOORS.concat(GATE);
function travel(id,p){if(mode!=='city'){toCity();if(id==='vet'){const l=S.pets.filter(q=>q.sick&&!q.dirty&&q!==p&&!q.park);foll=(p?[p]:[]).concat(l).slice(0,maxLead());hud()}}close();const d=SPOTS.find(d=>d.id===id);goal=d;target={x:d.x,y:id==='park'?d.y:612};P.mark=null;tip('Walking to '+(id==='park'?'the Pet Park':id==='home'?STORES.home.n:'the '+STORES[id].n)+'. Tap anywhere to stop.',4)}
/* ---------- The other stores ---------- */
let store=null;
/* ---------- The vet ---------- */
let vet=null;
const TOOLS=[[8,'Listen'],[9,'Temperature']];
function toVet(){mode='vet';untip();bits=[];target=null;ptr=null;$('pads').hidden=true;load('svet');fx.bell();nextPatient();hud()}
function nextPatient(){const p=foll.find(p=>p.sick&&!p.client&&!p.dirty);vet={p,did:[],a:null,paid:false,fee:FEE};if(!p){vet.say='"Everyone looks healthy! If a pet gets sick, bring it here and I will help."';vetBar();return}
 vet.say=`"Hello, ${p.name}! Let me take a look at you."`;vetBar();
 open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>${esc(p.name)} ${ILLS[p.sick-1][0]}</h2><p>"A check-up costs ${FEE} coins. You have ${S.coins}.${S.coins<FEE?' Come back when you have enough. You can pick up trash or walk a dog to earn coins.':''}"</p><div class="row"><button class="ok" id="yB" ${S.coins<FEE?'disabled':''}>${I.coin}Pay ${FEE}</button><button id="xB">Not now</button></div>`);
 picOf($('pc'),p);on('yB',()=>{if(S.coins<FEE)return;close();S.coins-=vet.fee;vet.paid=true;if(vet.fee)fx.coin();save();hud();vet.say='"Help me with the check-up. Try each tool!"';vetBar()});on('xB',()=>{close();vet.say=`"Come back soon. ${p.name} needs some help."`;vetBar()})}
function vetBar(){const v=vet,p=v.p,l=p&&v.paid?TOOLS.concat([[ILLS[p.sick?p.sick-1:v.ill][1],ILLS[p.sick?p.sick-1:v.ill][2]]]):[];
 bar(`<div class="say" id="say">${esc(v.say)}</div>${l.length?`<div class="row tools">${l.map(([k,n],i)=>`<button data-k="${i}" ${v.did.includes(i)||v.a||(i===2&&v.did.length<2)?'disabled':''}>${pic('extra',k,46)}${n}</button>`).join('')}</div>`:''}<div class="row">${v.healed&&foll.some(q=>q.sick&&!q.client)?`<button class="go" id="nxB">Next pet</button>`:''}${p&&!v.paid&&p.sick?`<button class="go" id="chB">Start the check-up</button>`:''}<button class="ok" id="outB">${I.walk}Leave the clinic</button></div>`);pics($('bar'));
 on('outB',leave);on('nxB',nextPatient);on('chB',nextPatient);for(const b of $('bar').querySelectorAll('[data-k]'))b.onclick=()=>{wake();fx.tap();v.a={i:+b.dataset.k,k:l[+b.dataset.k][0],t:0};vetBar()}}
function stepVet(dt){stepBits(dt);const v=vet,a=v.a;if(!a)return;a.t+=dt;if(a.i===0&&Math.floor(a.t/.45)!==Math.floor((a.t-dt)/.45))tone(110,.12,.2);if(a.i===1&&Math.floor(a.t/.3)!==Math.floor((a.t-dt)/.3))tone(1200,.05,.04);
 if(a.t<1.700)return;v.a=null;v.did.push(a.i);const p=v.p,n=p.name,g2=vetGeo();if(a.i<2){fx.pop();v.say=a.i===0?`"Thump, thump. ${n}'s heart sounds strong!"`:`"Hmm, let me see. Now I know how to help ${n}."`;if(v.did.length===2)v.say+=` Now give ${n} the ${ILLS[p.sick-1][2].toLowerCase()}.`}
 else{cnt('heal');v.ill=p.sick-1;p.sick=0;v.healed=true;p.happy=true;paid('heal');fx.yay();fx.call(SPECIES[p.sp].kind);burst('heart',g2.x,g2.y-g2.h*.6,16);burst('star',g2.x,g2.y-g2.h*.6,10);v.say=`"All better! ${n} feels great now. You are a very good helper. Here are ${CARE.heal} coins for taking care of ${n}."`}vetBar()}
function vetGeo(){const s=rm.s,sp=SPECIES[vet.p.sp],z=.62*s;return{x:X(760),y:Y(642),z,h:sp.h*z}}
function drawVet(){room('svet',vh<520?800:960,vh>vw?760:900);if(!ready('svet'))return;const s=rm.s,v=vet,a=ATLAS.folk[2],z=.9*s;g.save();g.translate(X(vh>vw?1065:1120),Y(845));g.rotate(Math.sin(t*1.600)*.012);atl(g,'folk',2,-a[2]*z/2,-a[3]*z,a[2]*z);g.restore();
 girl(g,X(vh>vw?455:400),Y(850),s,0,0,false);foll.filter(p=>p!==v.p).forEach((p,i)=>{const x=X((vh>vw?560:500)+i*95),y=Y(900);shadow(g,x,y,50*s);pet(g,p,x,y,.3*s)});
 if(v.p){const q=vetGeo(),sick=v.p.sick;pet(g,v.p,q.x,q.y+(v.healed?-Math.abs(Math.sin(t*6))*8*s:0),q.z,{r:sick?Math.sin(t*3)*.015:0,sy:1+Math.sin(t*(sick?5:2.500))*.014});if(sick)for(const d of[-1,1]){g.fillStyle='#7cc8f2';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(q.x+d*34*s,q.y-q.h-12*s-Math.abs(Math.sin(t*3+d))*8*s,5*s,9*s,0,0,TAU);g.fill();g.stroke()}
  if(v.a){const k=v.a.k,b=ATLAS.extra[k],w=130*s,e=Math.sin(Math.min(1,v.a.t/.5)*Math.PI/2);atl(g,'extra',k,q.x+(1-e)*260*s-w*.2+Math.sin(t*7)*5*s,q.y-q.h*.45-w*.4,w)}}
 drawBits(g)}
/* ---------- Side job: walk a visitor's dog ---------- */
function askWalk(k){if(mode!=='shop')return;const sp=pick(SPECIES.filter(s=>s.kind==='dog')),p={id:S.id++,sp:sp.i,name:freeName(),seed:7,dirty:false,wear:{neck:'tag'},client:true},who=PEOPLE[k][0];
 open(`<canvas class="shot" id="ph" width="760" height="470"></canvas><h2>${who} needs help!</h2><p>"I am so busy today. Can you take ${esc(p.name)} for a walk? I will pay you ${WALK_PAY*3} coins."</p><div class="row"><button class="go" id="yB">${I.walk}Yes, let's walk!</button><button id="xB">Not today</button></div>`);
 const x=$('ph').getContext('2d');if(ready('shop'))x.drawImage(IM.shop.m,230,330,1060,656,0,0,760,470);const a=ATLAS.folk[k],z=.74;atl(x,'folk',k,250-a[2]*z/2,462-a[3]*z,a[2]*z);pet(x,p,500,460,.6);on('xB',close);
 on('yB',()=>{toCity();foll=[p];const l=[];for(let i=0;i<900&&l.length<3;i++){const z=pick(ZONES.slice(1).concat(PARK)),x=z[0]+R(z[2]),y=z[1]+R(z[3]),n=l.length?D(x,y,...l[l.length-1]):D(x,y,P.x,P.y);if(!grid[cell(x,y)]&&!solid(x,y,30)&&n>330&&n<950&&D(x,y,DOOR.x,DOOR.y)<1500&&!l.some(q=>D(q[0],q[1],x,y)<300))l.push([x,y])}job={p,k,spots:l,at:0};hud();tip(`Take ${p.name} to the ${l.length} red flags, then come back to your shop.`,7)})}
function walkDone(j){if(j.at===3)cnt('jobs');const n=j.at*WALK_PAY,who=PEOPLE[j.k][0];S.coins+=n;save();hud();if(n)setTimeout(fx.coin,200);else fx.pop();open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>${n?'Thank you!':'Back so soon?'}</h2><p>${n?`"${esc(j.p.name)} had a great walk!" ${who} paid you ${n} coins.`:`"${esc(j.p.name)} did not visit any flags. Maybe next time!"`}</p><button class="ok" id="xB">Bye, ${esc(j.p.name)}!</button>`);picOf($('pc'),j.p);on('xB',close)}
function toStore(id){goal=null;if(id==='vet')return toVet();mode='store';untip();bits=[];target=null;ptr=null;$('pads').hidden=true;const q=STORES[id];load(q.bg);store={id,tab:q.tabs?q.tabs[0]:'',say:q.say};fx.bell();storeBar();hud()}
function leave(){const d=DOORS.find(d=>d.id===(mode==='vet'?'vet':store.id));evict();mode='city';untip();bar('');bits=[];P.x=d.x;P.y=612;P.dir=0;P.hist=[];for(const p of foll)p._x=p._y=undefined;target=null;$('pads').hidden=false;pads();hud();snapCam()}
const stock=()=>{const q=STORES[store.id];return GOODS[store.id].concat(q.tabs?THINGS.filter(a=>a.p&&a.tab===store.tab):[])};
const owned=q=>q.up?up(q.id):q.slot?has(q)||S.bag.includes(q.id):false;
function storeBar(){const q=STORES[store.id],l=stock().filter(a=>!a.up||!q.tabs||store.tab===q.tabs[0]);
 bar(`<div class="say" id="say">${esc(store.say)}</div>${q.tabs&&q.tabs.length>1?`<div class="tabs" role="group" aria-label="Kinds of things">${q.tabs.map(n=>`<button data-t="${n}" aria-pressed="${n===store.tab}">${n}</button>`).join('')}</div>`:''}${strip(l.map(a=>`<button data-i="${a.id}" aria-label="${a.n}, ${owned(a)?'you have it':a.p+' coins'}" class="${owned(a)?'have':''}">${thingPic(a,68)}<span class="p">${owned(a)?'Got it':I.coin+a.p}</span></button>`).join(''))}<div class="row"><button class="ok" id="outB">${I.walk}Leave the store</button></div>`);
 pics($('bar'));wireStrip();for(const b of $('bar').querySelectorAll('[data-t]'))b.onclick=()=>{fx.tap();store.tab=b.dataset.t;storeBar()};on('outB',leave);for(const b of $('things').children)b.onclick=()=>{wake();fx.tap();offer(l.find(a=>a.id===b.dataset.i))}}
function offer(q){const h=owned(q),poor=S.coins<q.p,free=q.id==='f1'&&!S.food&&poor&&!S.bag.some(i=>i[0]==='f'&&+i[1]),fullB=!q.up&&S.bag.length>=BAG;
 open(`${thingPic(q,170)}<h2>${q.n}</h2><p>${q.t?q.t+'.':'Keep it and use it on any pet you like.'}</p>${h?`<p>${S.bag.includes(q.id)?'This one is in your bag.':'You already have this one.'}</p>`:fullB?'<p>Your bag is full! Walk home and put your things on the shelves first.</p>':free?'<p>"You have no food and not enough coins? This bag is a gift. Take good care of your pets!"</p>':`<p>It costs ${q.p} coins. You have ${S.coins}.${poor?' Wash pets and find them homes to earn more.':''}</p>`}<div class="row">${h?'':`<button class="ok" id="yB" ${poor&&!free||fullB?'disabled':''}>${free?'Thank you!':I.coin+'Buy it'}</button>`}<button id="xB">${h?'Close':'No thanks'}</button></div>`);pics($('card'));on('xB',close);
 on('yB',()=>{close();if(!free)S.coins-=q.p;if(q.up)S.ups.push(q.id);else S.bag.push(q.id);save();hud();fx.coin();setTimeout(fx.shine,160);store.say=q.up?'Great pick! You can use it right away.':`${q.n}: it is in your bag! Walk home and put it on the shelf.`;const sc=$('things').scrollLeft;storeBar();$('things').scrollLeft=sc;burst('star',X(STORES[store.id].x),Y(470),12)})}
/* a row of things with arrow buttons when it does not fit */
const strip=s=>`<div class="strip"><button class="ar" data-d="-1" aria-label="See more on the left">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><div class="things" id="things">${s}</div><button class="ar" data-d="1" aria-label="See more on the right">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div>`;
function wireStrip(){const t=$('things'),[a,b]=$('bar').querySelectorAll('.ar'),f=()=>{const m=t.scrollWidth-t.clientWidth;a.hidden=b.hidden=m<4;a.disabled=t.scrollLeft<4;b.disabled=t.scrollLeft>m-4};t.onscroll=f;for(const q of[a,b])q.onclick=()=>{fx.tap();t.scrollBy({left:q.dataset.d*t.clientWidth*.8,behavior:calm?'auto':'smooth'})};t.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){t.scrollLeft+=e.deltaY;e.preventDefault()}};f()}
function drawStore(){const q=STORES[store.id];room(q.bg,vh<520?900:1040,vh>vw?720:900);if(!ready(q.bg))return;const s=rm.s,a=ATLAS.folk[q.who],z=.7*s;
 g.save();g.beginPath();g.rect(0,0,vw,Y(q.cut));g.clip();g.translate(X(q.x),Y(q.cut+150));g.rotate(Math.sin(t*1.600)*.012);atl(g,'folk',q.who,-a[2]*z/2,-a[3]*z,a[2]*z);g.restore();
 const see=(rm.h-rm.y)/s,tight=see<860,f=Math.min(985,see-20),gx=tight?455:640,px=tight?1030:790;girl(g,X(gx),Y(f),s,0,0,false);bagPic(g,X(gx)+44*s,Y(f)-14*s,70*s);foll.forEach((p,i)=>{const o=hopAt(p),x=X(px+i*(tight?80:105));shadow(g,x,Y(f+4),60*s);pet(g,p,x,Y(f+4)+o.y*s,.36*s,o)});drawBits(g)}
/* ---------- Shelves: put away what she bought ---------- */
const BAG=10,itemOf=id=>Object.values(GOODS).flat().concat(THINGS).find(q=>q.id===id),rowOf=q=>q.slot?2:q.g.toys?1:0;
const ROWS=[['Food and treats','#f2a33a'],['Toys','#2aa79b'],['Clothes','#b48ad6']];
let shelf=null;
function toShelf(){mode='shelf';untip();close();bits=[];ptr=null;$('pads').hidden=true;$('hud').hidden=false;load('wear');shelf={list:S.bag.map(id=>({id,q:itemOf(id)})),drag:null};shelfBar();hud()}
function shelfBar(s){const n=S.bag.length;bar(`<div class="say" id="say">${s||(n?'Drag each thing to its shelf. You can also tap it.':'Your shelves. Buy more at the stores in the city.')}</div><div class="row"><button class="ok" id="okB">${n?'Finish later':'Back to shop'}</button></div>`);on('okB',()=>{for(const i of shelf.list.slice())if(i.fly!==undefined)store1(i);shelf=null;toShop()})}
function store1(i){const q=i.q,k=S.bag.indexOf(i.id);if(k<0)return;S.bag.splice(k,1);shelf.list.splice(shelf.list.indexOf(i),1);if(q.g)for(const g in q.g)S[g]+=q.g[g];else if(!S.own.includes(q.id))S.own.push(q.id);save()}
/* where everything is: the shelves on top (or on the left), the things from the bag below (or on the right) */
function shelfGeo(){const hh=vh-$('bar').offsetHeight,side=hh<430,top=side?66:78,w=side?vw*.56:Math.min(vw-24,820),x=side?14:(vw-w)/2,h=side?hh-top-10:(hh-top)*.66,z=side?[x+w+14,top,vw-w-42,hh-top-8]:[x+100,top+h+8,w-100,hh-top-h-14];return{hh,side,x,y:top,w,h,rh:h/3,z}}
function shelfSpot(k,n,G){const[x,y,w,h]=G.z;let c=1;while(Math.ceil(n/c)*w/c>h*1.15&&c<n)c++;const cw=w/c,rows=Math.ceil(n/c),ch=h/rows;return{x:x+(k%c+.5)*cw,y:y+(Math.floor(k/c)+.5)*ch,z:Math.min(cw,ch,120)*.9}}
function drawItem(c,q,x,y,z){/* middle bottom at x, y */
 if(q.b){if(ready('wear')){const w=z*.92;c.drawImage(IM.wear.m,(q.b-1)*200,0,200,220,x-w/2,y-w*1.1,w,w*1.1)}return}const n=q.slot?q.s||'acc':'goods',a=ATLAS[n][q.a],k=Math.min(z/a[2],z/a[3]);atl(c,n,q.a,x-a[2]*k/2,y-a[3]*k,a[2]*k)}
function stocked(){const f=[],y=[];let n=S.food;for(;n>12;n-=12)f.push(1);if(n)f.push(n>5?1:0);n=S.treats;for(;n>12;n-=12)f.push(3);if(n)f.push(n>5?3:2);n=S.toys;for(const[v,a]of[[15,7],[8,6],[5,5],[3,4]])for(;n>=v;n-=v)y.push(a);if(n)y.push(4);return[f.map(a=>({a})),y.map(a=>({a})),THINGS.filter(q=>q.p&&S.own.includes(q.id))]}
function shelfDown(x,y){const l=shelf.list;for(let k=l.length-1;k>=0;k--){const i=l[k];if(i.fly===undefined&&Math.abs(x-i.x)<Math.max(30,i.z*.55)&&Math.abs(y-i.y)<Math.max(30,i.z*.55)){shelf.drag=i;i.sx=x;i.sy=y;i.mv=false;fx.pop();return}}}
function shelfMove(x,y){const i=shelf.drag;if(!i)return;if(D(x,y,i.sx,i.sy)>9)i.mv=true;if(i.mv){i.x=x;i.y=y}}
function shelfUp(){const i=shelf.drag,G=shelfGeo();shelf.drag=null;if(!i)return;const over=i.x>G.x-20&&i.x<G.x+G.w+20&&i.y>G.y-30&&i.y<G.y+G.h+10?C(Math.floor((i.y-G.y)/G.rh),0,2):-1,r=rowOf(i.q);
 if(!i.mv||over===r){i.fly=0;i.fx=i.x;i.fy=i.y;return}if(over>=0){fx.no();tip(`That goes on the shelf for ${ROWS[r][0].toLowerCase()}.`,3)}}
function stepShelf(dt){stepBits(dt);const G=shelfGeo();for(const i of shelf.list.slice())if(i.fly!==undefined&&(i.fly+=dt/.4)>=1){const r=rowOf(i.q);store1(i);fx.pop();fx.shine();burst('star',G.x+G.w*.8,G.y+(r+.5)*G.rh,7);const n=S.bag.length;hud();shelfBar(n?'':`All done! Everything is on the shelves.`);if(!n)fx.yay()}}
function drawShelf(){const G=shelfGeo(),{x,y,w,h,rh}=G,fl=G.side?y+rh*.8:y+h-6;g.fillStyle='#fbd9c5';g.fillRect(0,0,vw,vh);g.fillStyle='#f9cdb5';for(let k=0;k<vw;k+=88)g.fillRect(k,0,44,fl);g.fillStyle='#e9c48c';g.fillRect(0,fl,vw,vh-fl);g.strokeStyle='#cf9f64';g.lineWidth=3;g.beginPath();g.moveTo(0,fl);g.lineTo(vw,fl);for(let k=-2;k<12;k++){g.moveTo(vw*k/10,fl);g.lineTo(vw/2+(vw*k/10-vw/2)*1.6,vh)}g.stroke();
 g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';g.fillStyle='#6cb8b2';g.beginPath();g.roundRect(x,y,w,h,10);g.fill();g.stroke();
 const st=stocked(),dr=shelf.drag&&shelf.drag.mv?rowOf(shelf.drag.q):-1,lb=C(rh*.24,19,30),txt=[`${ROWS[0][0]}: ${S.food} ${S.food===1?'meal':'meals'}, ${S.treats} ${S.treats===1?'treat':'treats'}`,`${ROWS[1][0]}: ${S.toys} play ${S.toys===1?'time':'times'}`,`${ROWS[2][0]}: ${st[2].length} bought`];
 for(let k=0;k<3;k++){const ty=y+k*rh+(k?2:8),by=y+(k+1)*rh-lb;g.fillStyle=dr===k?'#ffe9a8':'#3f8f8b';g.fillRect(x+10,ty,w-20,by-ty);const l=st[k],z=Math.min((by-ty)*.9,96),gap=Math.min(z*1.04,(w-34-z)/Math.max(1,l.length-1));l.forEach((q,i)=>drawItem(g,q,x+17+z/2+i*gap,by+1,z*.94));
  g.fillStyle='#8fd3cc';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(x-3,by,w+6,lb,6);g.fill();g.stroke();g.fillStyle=ROWS[k][1];g.beginPath();g.arc(x+16,by+lb/2,lb*.24,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.font=`700 ${Math.min(lb*.66,(w-50)/18)}px Fredoka,Arial`;g.textAlign='left';g.textBaseline='middle';g.fillText(txt[k],x+30,by+lb/2+1)}
 if(!G.side)girl(g,x+46,G.hh-8,Math.min(1,(G.hh-y-h-16)/ATLAS.girl[0][3]),0,0,false)
 const l=shelf.list;l.forEach((i,k)=>{const p=shelfSpot(k,l.length,G);i.z=p.z;if(i.x===undefined){i.x=p.x;i.y=p.y}else if(i.fly===undefined&&!(shelf.drag===i&&i.mv)){i.x+=(p.x-i.x)*.25;i.y+=(p.y-i.y)*.25}});
 for(const i of l.slice().sort((a,b)=>(a===shelf.drag)-(b===shelf.drag))){let X1=i.x,Y1=i.y,z=i.z;if(i.fly!==undefined){const e=C(i.fly,0,1),r=rowOf(i.q);X1=i.fx+(G.x+G.w*.8-i.fx)*e;Y1=i.fy+(G.y+(r+.5)*rh-i.fy)*e-Math.sin(e*Math.PI)*40}else if(shelf.drag===i)z*=1.12;else shadow(g,X1,Y1+z*.46,z*.4);drawItem(g,i.q,X1,Y1+z*.48,z)}
 drawBits(g)}
/* ---------- Make the shop better ---------- */
const upPic=k=>k>=0?pic('deco',k,62):k===-3?pic('home2',0,62):k===-4?pic('home2',1,62):`<span class="ico">${k===-1?ic('<path d="M2 6c6 7 14 7 20 0"/><circle cx="6" cy="12" r="2.500" fill="#ffd45c"/><circle cx="12" cy="14.500" r="2.500" fill="#f0607a"/><circle cx="18" cy="12" r="2.500" fill="#7cc8f2"/>'):I.win}</span>`;
function upCard(){open(`<h2>Make your shop better</h2><p>You have ${S.coins} coins and ${S.shop.length} of 10 upgrades.</p><div class="buy two2">${UPS.map(([id,n,x,p,k])=>{const got=sh(id),lock=id==='gold'&&!sh('floor');return `<div>${upPic(k)}<span><b>${n}</b>${x}</span>${got?'<b class="got">Got it</b>':`<button class="ok" data-u="${id}" ${lock||S.coins<p?'disabled':''}>${lock?'After 2nd floor':I.coin+p}</button>`}</div>`}).join('')}</div><button id="xB">Close</button>`,true);pics($('card'));on('xB',close);
 for(const b of $('card').querySelectorAll('[data-u]'))b.onclick=()=>{wake();const q=UPS.find(u=>u[0]===b.dataset.u);if(sh(q[0])||S.coins<q[3])return;S.coins-=q[3];S.shop.push(q[0]);if(q[0]==='fountain')for(const p of S.pets)p.thirsty=false;save();hud();close();shopBar();fx.coin();setTimeout(fx.yay,200);burst('star',vw/2,rm.h*.5,30);tip(`${q[1]}: ${q[2]}!`,5)}}
/* ---------- Badges ---------- */
function badgeCard(){const n=S.badges.length;open(`<div class="tabs"><button id="tA" aria-pressed="true">Badges</button><button id="tB" aria-pressed="false">Animals</button></div><h2>${n} of 25 badges</h2><p>${S.award?'You have them all! You won the Golden Paw Award.':'Get all 25 badges, and the mayor will come to see you!'}</p>${S.award?`<div class="row main"><button class="go" id="agB">${I.heart}See the party again</button></div>`:''}<div class="book bad">${BADGES.map((q,i)=>{const h=S.badges.includes(i),v=prog(q);return `<div class="${h?'':'no'}">${pic('badge',i,76)}<b>${q[0]}</b><small>${q[1]}</small>${h?'<span class="got">Done!</span>':`<span class="mt"><i style="width:${v/q[2]*100}%"></i></span><small>${v} of ${q[2]}</small>`}</div>`}).join('')}</div><button id="xB">Close</button>`,true);pics($('card'));on('xB',close);on('tB',album);on('agB',toParty)}
/* ---------- The mayor's party ---------- */
let gala=null;
function toParty(){close();untip();mode='party';bits=[];$('pads').hidden=true;$('hud').hidden=false;load('square');load('mayor');load('deco');
 const seen=new Set,l=[];for(const q of S.homes.slice().reverse())if(!seen.has(q.sp)){seen.add(q.sp);l.push(q)}for(const s of SPECIES)if(!seen.has(s.i)&&S.book[s.i]&&S.book[s.i].a)l.push({sp:s.i,name:s.name,wear:{}});
 gala={i:0,pets:l.slice(0,24).map(q=>({q,c:null})),t:0};const G=gala;
 /* outfits are big pictures, so take the photos one by one */
 (async()=>{for(const e of G.pets){if(gala!==G)return;const sp=SPECIES[e.q.sp],it=e.q.wear.body&&THINGS.find(a=>a.id===e.q.wear.body),n=sp.fam+(it?it.b:0);await Promise.all([load(n),load(sp.fam+0),load('acc'),load('acc2'),load('acc3')]);const c=canv(230,300);pet(c.getContext('2d'),{sp:e.q.sp,id:0,wear:e.q.wear},115,292,.4);e.c=c;if(it&&!S.pets.some(p=>p.wear&&p.wear.body===e.q.wear.body))delete IM[n]}})();
 partyBar();hud();fx.yay()}
const TALK=()=>{const a=PROG.rescue(),b=PROG.homes(),c=S.n.trash||0;return['Hello, everyone! I am the mayor of Paw City. Today is a very special day!',`Evanna, you rescued ${a} lost pets. You found ${b} of them a happy home!`,`You also threw away ${c} pieces of trash. Now people want to live in our city!`,'Look who came to say thank you! All the pets and all the people you helped.','You earned all 25 badges. For your big heart, I give you the Golden Paw Award!','Thank you, Evanna! You are the hero of Paw City!']};
function partyBar(){const l=TALK(),e=gala.i===l.length-1;bar(`<div class="say" id="say">${l[gala.i]}</div><div class="row"><button class="ok" id="nxB">${e?'Back to my shop':'Next'}</button></div>`);on('nxB',()=>{if(e){const first=!S.award;S.award=true;if(first)S.coins+=500;gala=null;save();toShop();if(first)tip('The Golden Paw Award is in your shop, with 500 coins! You can keep on playing.',8);return}gala.i++;gala.t=0;if(gala.i>=3)fx.yay();if(gala.i===4)setTimeout(fx.shine,300);partyBar()})}
function stepParty(dt){stepBits(dt);gala.t+=dt;if(gala.i>=4&&!calm&&R()<dt*26)bit('conf',R(vw),-10,{vy:R(110,230),vx:R(-30,30),life:5,s:R(8,15)})}
function drawParty(){room('square',1060,vh>vw?760:1000);const s=rm.s,lo=(8-rm.x)/s,hi=(vw-8-rm.x)/s,G=gala,joy=G.i>=3,L=[],bot=(rm.h-rm.y)/s,low=bot<930;
 const jump=(k,a)=>joy?hop(t*(G.i>4?7:4)+k*1.700,a*s):{y:0,sx:1,sy:1+Math.sin(t*3+k)*.012};
 const got=G.i>=5,give=G.i===4,mk=give?1:0,a=ATLAS.mayor[mk],mz=.5*s;L.push([Y(690),()=>{girl(g,X(give?690:665),Y(690),.95*s,0,0,false);if(got){const y=Y(690)-ATLAS.girl[0][3]*.95*s-6*s+Math.sin(t*5)*6*s;atl(g,'deco',6,X(665)-52*s,y-118*s,104*s)}shadow(g,X(875),Y(690),70*s);atl(g,'mayor',mk,X(875)-a[2]*mz/2-(give?20*s:0),Y(690)-a[3]*mz,a[2]*mz)}]);
 PEOPLE.forEach((p,i)=>{const left=i<4,k=i%4,wd=left?535-lo:hi-985,two=wd<330,x0=left?lo:985,u=two?(k%2+.5)/2:(k+.5)/4,x=x0+wd*u+(two&&k>1?(left?18:-18):0),y=(low?775:two?800:838)+(two?(k>1?62:0):(k%2)*16),f=ATLAS.folk[i],z=(two?.4:low?.44:.54)*s,o=jump(i,16);L.push([Y(y),()=>{shadow(g,X(x),Y(y),46*s);atl(g,'folk',i,X(x)-f[2]*z/2,Y(y)-f[3]*z+o.y,f[2]*z)}])});
 const two0=535-lo<330,n=G.pets.length,top=low?bot-125:two0?880:862,h=Math.max(low?118:120,bot-top-6),cols=Math.max(4,Math.min(low?24:12,Math.ceil(Math.sqrt(n*(hi-lo)/h*.8)))),rows=Math.ceil(n/cols),ch=h/rows,cw=(hi-lo)/cols;
 G.pets.forEach((e,i)=>{if(!e.c)return;const r=Math.floor(i/cols),m=Math.min(cols,n-r*cols),x=lo+(hi-lo)/2+(i%cols-(m-1)/2)*cw+(r%2?cw*.12:-cw*.12),y=top+ch*(r+.95),w=Math.min(cw*1.5,ch*1.75,205)*s,o=jump(i+3,20);L.push([Y(y),()=>{shadow(g,X(x),Y(y),w*.3);g.drawImage(e.c,X(x)-w/2,Y(y)-w*1.3*.97+o.y,w,w*1.3)}])});
 L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());drawBits(g)}
function album(){const n=SPECIES.filter(s=>S.book[s.i]&&S.book[s.i].r).length,h=Object.values(S.book).reduce((a,b)=>a+b.a,0);
 open(`<div class="tabs"><button id="tA" aria-pressed="false">Badges</button><button id="tB" aria-pressed="true">Animals</button></div><h2>Animal album</h2><p>You found ${n} of 24 kinds and gave ${h} ${h===1?'pet':'pets'} a home.</p><div class="book">${SPECIES.map(s=>{const b=S.book[s.i];return `<div><canvas id="k${s.i}" width="168" height="168"></canvas>${b&&b.r?s.name:'Not found yet'}</div>`}).join('')}</div><button id="xB">Close</button>`,true);
 for(const s of SPECIES){const c=$('k'+s.i),x=c.getContext('2d');picOf(c,{sp:s.i,id:0});if(!(S.book[s.i]&&S.book[s.i].r)){x.globalCompositeOperation='source-in';x.fillStyle='#c9b8a6';x.fillRect(0,0,168,168)}}on('xB',close);on('tA',badgeCard)}

/* ---------- Bath: soap, rinse, dry ---------- */
let bath=null;
const STEPS=[['Soap','Rub the sponge all over!'],['Rinse','Wash off all the bubbles!'],['Dry','Rub with the towel until dry!']];
function toBath(p){mode='bath';untip();close();bits=[];const sp=SPECIES[p.sp],b=bodyC(sp),q=b.getContext('2d').getImageData(0,0,274,310).data,pts=[],st=Math.max(26,sp.h*.075);
 for(let y=575-sp.h+8;y<470;y+=st)for(let x=20+(Math.round(y/st)%2)*st/2;x<530;x+=st)if(q[((y>>1)*274+(x>>1))*4+3]>200)pts.push({x:x+R(-4,4),y:y+R(-4,4),v:0,z:R(.8,1.250),p:R(TAU)});
 const m=canv(274,310);const mc=mudC(p);if(mc)m.getContext('2d').drawImage(mc,0,0);bath={p,sp,pts,m,step:0,st,x:0,y:0,on:false,done:0,wig:0};
 bar(`<div class="say" id="say"></div><div class="row"><button id="xB">Stop</button><div class="meter" role="progressbar" aria-label="How clean"><i id="mt"></i></div></div>`);on('xB',toShop);bathSay();$('hud').hidden=false;hud()}
function bathSay(){$('say').innerHTML=`<span><b>${STEPS[bath.step][0]}:</b> ${STEPS[bath.step][1]}</span>`;$('mt').style.width='0'}
function bathGeo(){const sp=bath.sp,vis=Y(843),k=Math.min(rm.h*.62,560*rm.s)/(sp.h-120);const z=C(k,.2,1.900);return{x:X(760),y:vis+105*z,z}}
function rub(px,py){const b=bath;if(!b||b.done)return;const a=bathGeo(),fx_=(px-a.x)/a.z+274,fy=(py-a.y)/a.z+575,r=Math.max(b.sp.h*.15,40/a.z);let hit=0;
 for(const q of b.pts)if(D(q.x,q.y,fx_,fy)<r){if(b.step===0&&q.v<1){q.v=Math.min(1,q.v+.16);hit=1}else if(b.step>0&&q.v>0){q.v=Math.max(0,q.v-(b.step===1?.17:.15));hit=1}}
 if(b.step===0){const x=b.m.getContext('2d');x.globalCompositeOperation='destination-out';x.globalAlpha=.16;x.beginPath();x.arc(fx_/2,fy/2,r*.55,0,TAU);x.fill();x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 if(hit){b.wig=.3;if(t-(b.snd||0)>.09){b.snd=t;b.step===1?fx.water():fx.soap()}if(R()<.3)bit(b.step===0?'bub':b.step===1?'drop':'puff',px+R(-20,20),py+R(-20,20),{s:R(5,12),vy:R(-70,-20),g:b.step===1?500:0,life:.9})}
 const n=b.pts.reduce((s,q)=>s+q.v,0)/b.pts.length,f=b.step===0?C(n/.86,0,1):C((1-n)/.94,0,1);$('mt').style.width=f*100+'%';
 if(f>=1){if(b.step===0){b.pts.forEach(q=>q.v=1);b.m.getContext('2d').clearRect(0,0,274,310);b.step=1;fx.yay();bathSay()}else if(b.step===1){b.step=2;b.pts.forEach(q=>q.v=1);fx.yay();bathSay()}else bathDone()}}
function bathDone(){const b=bath,p=b.p,a=bathGeo();b.done=1;b.pts.forEach(q=>q.v=0);p.dirty=false;S.baths=(S.baths||0)+1;if(!p.sick&&S.baths>2&&(S.baths===3||R()<.24))p.sick=1+Math.floor(R(ILLS.length));delete muds[p.id];earn(sh('spa')?10:5);fx.shine();fx.call(b.sp.kind);burst('star',a.x,a.y-b.sp.h*a.z*.6,20);
 $('bar').innerHTML=`<div class="say"><span><b>${esc(p.name)} is all clean!</b> You earned ${sh('spa')?10:5} coins.${p.sick?` But look, ${esc(p.name)} ${ILLS[p.sick-1][0]}. Time to see the vet.`:''}</span></div><div class="row">${p.sick?`<button class="go" id="vB">${I.vet}Walk to the vet</button>`:''}<button class="ok" id="dB">${I.bow}Dress up</button><button id="xB">Back to shop</button></div>`;on('vB',()=>travel('vet',p));on('dB',()=>toDress(p));on('xB',toShop)}
function drawBath(){room('bath',vh<520?905:1060,700);const b=bath,a=bathGeo(),z=a.z,wig=b.wig>0?Math.sin(t*30)*.018:0;
 pet(g,{...b.p,dirty:false},a.x,a.y,z,{r:wig,sy:b.done?1+Math.abs(Math.sin(t*6))*.03:1});
 g.save();g.translate(a.x,a.y);g.rotate(wig);g.scale(z,z);g.translate(-274,-575);if(!b.done)g.drawImage(b.m,0,0,548,620);
 if(b.step<2){for(const q of b.pts)if(q.v>.05){const r=b.st*.82*q.z*Math.sqrt(q.v);g.fillStyle='#fff';g.strokeStyle='#bfe3ef';g.lineWidth=2.500/Math.max(.6,z);g.beginPath();g.arc(q.x,q.y+Math.sin(t*2+q.p)*1.500,r,0,TAU);g.fill();g.stroke()}for(const q of b.pts)if(q.v>.05){const r=b.st*.6*q.z*Math.sqrt(q.v);g.fillStyle='#fff';g.beginPath();g.arc(q.x,q.y,r*1.150,0,TAU);g.fill();g.fillStyle='#d9f1f8';g.beginPath();g.arc(q.x+r*.25,q.y+r*.3,r*.5,0,TAU);g.fill()}}
 else if(!b.done)for(const q of b.pts)if(q.v>.05){const r=b.st*.3*q.z*q.v;g.fillStyle='#7cc8f2';g.strokeStyle='#3d8fc4';g.lineWidth=2;g.beginPath();g.moveTo(q.x,q.y-r*1.700);g.bezierCurveTo(q.x+r*1.500,q.y+r*.3,q.x+r,q.y+r*1.200,q.x,q.y+r*1.200);g.bezierCurveTo(q.x-r,q.y+r*1.200,q.x-r*1.500,q.y+r*.3,q.x,q.y-r*1.700);g.fill();g.stroke()}
 g.restore();
 /* front of the tub goes over the pet */
 if(ready('bath')){g.save();g.beginPath();g.moveTo(X(330),Y(806));g.lineTo(X(391),Y(806));g.bezierCurveTo(X(430),Y(850),X(1090),Y(850),X(1129),Y(806));g.lineTo(X(1190),Y(806));g.lineTo(X(1190),Y(1100));g.lineTo(X(330),Y(1100));g.closePath();g.clip();g.drawImage(IM.bath.m,rm.x,rm.y,1520*rm.s,1140*rm.s);g.restore()}
 for(let i=0;i<13;i++){const x=X(400+i*60),r=(30+(i*17%22))*rm.s;g.fillStyle='#fff';g.strokeStyle='#bfe3ef';g.lineWidth=2;g.beginPath();g.arc(x,Y(846)-Math.sin(i/12*Math.PI)*-4+Math.sin(t*1.500+i)*2,r,0,TAU);g.fill();g.stroke()}
 drawBits(g);if(!b.done){let x=b.x,y=b.y;if(!b.on){x=X(760)+Math.cos(t*2)*vw*.11;y=a.y-b.sp.h*z*.62+Math.sin(t*2)*30}tool(b.step,x,y,b.on)}}
function tool(k,x,y,on){const z=C(vh/820,.7,1.200);g.save();g.translate(x,y);g.scale(z,z);g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';
 if(k===0){g.rotate(-.12);g.fillStyle='#ffd45c';g.beginPath();g.roundRect(-46,-30,92,60,20);g.fill();g.stroke();g.fillStyle='#e8ae34';for(const[a,b,r]of[[-24,-8,6],[4,-14,4],[24,2,7],[-6,10,5],[-30,14,4],[12,16,4]]){g.beginPath();g.arc(a,b,r,0,TAU);g.fill()}}
 else if(k===1){if(on){g.strokeStyle='#7cc8f2';g.lineWidth=5;g.lineCap='round';for(let i=-3;i<4;i++){const q=(t*5+i*.37)%1;g.beginPath();g.moveTo(i*9,-10+q*60);g.lineTo(i*11,8+q*60);g.stroke()}g.strokeStyle=INK;g.lineWidth=4}g.fillStyle='#b9c7d3';g.beginPath();g.moveTo(-12,-50);g.lineTo(22,-110);g.lineTo(42,-98);g.lineTo(12,-44);g.closePath();g.fill();g.stroke();g.beginPath();g.ellipse(0,-34,42,19,0,0,TAU);g.fill();g.stroke();g.fillStyle='#e4edf3';g.beginPath();g.ellipse(0,-27,31,10,0,0,TAU);g.fill()}
 else{g.rotate(.1);g.fillStyle='#f7a1b8';g.beginPath();g.moveTo(-50,-34);g.quadraticCurveTo(0,-50,50,-32);g.lineTo(44,38);g.quadraticCurveTo(0,24,-46,38);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(-45,12,88,9)}g.restore()}

/* ---------- Dress up ---------- */
let dress=null;
const TABS=['Bows','Hats','Glasses','Collars','Outfits'];
function toDress(p){mode='dress';untip();close();bits=[];p.wear=p.wear||{};dress={p,tab:'Bows',pop:0};dressBar();hud()}
function dressBar(){bar(`<div class="tabs" role="group" aria-label="Kinds of clothes">${TABS.map(n=>`<button data-t="${n}" aria-pressed="${n===dress.tab}">${n}</button>`).join('')}</div>${strip('')}<div class="row"><button id="nB">New name</button><button class="ok" id="okB">Done</button></div>`);
 for(const b of $('bar').querySelectorAll('[data-t]'))b.onclick=()=>{fx.tap();dress.tab=b.dataset.t;dressBar()};things();
 on('okB',()=>{const p=dress.p;if(!p.styled&&Object.keys(p.wear).length){p.styled=true;cnt('dress')}save();toShop();if(!S.seen.win){S.seen.win=1;tip('So cute! Feed your pet, then put it in the window.',7)}});on('nB',()=>rename(dress.p,close))}
function things(){const p=dress.p,sp=SPECIES[p.sp],box=$('things');if(!box)return;const l=THINGS.filter(q=>q.tab===dress.tab&&has(q)),more=THINGS.filter(q=>q.tab===dress.tab&&!has(q)&&!S.bag.includes(q.id)).length,sl=box.scrollLeft;
 html(box,l.map(q=>`<button data-i="${q.id}" aria-label="${q.n}" aria-pressed="${p.wear[q.slot]===q.id}">${q.b?'<canvas class="me" width="148" height="148"></canvas>':thingPic(q,68)}</button>`).join('')+(more?`<button class="more" id="mB">${more} more at the store</button>`:''));pics(box);box.scrollLeft=sl;wireStrip();
 for(const b of box.querySelectorAll('[data-i]')){const q=THINGS.find(a=>a.id===b.dataset.i);if(q.b)load(sp.fam+q.b).then(()=>{if(b.isConnected){const x=b.firstChild.getContext('2d');x.clearRect(0,0,148,148);pet(x,{sp:p.sp,wear:{body:q.id}},74,142,132/Math.max(sp.h,430))}});b.onclick=()=>{wake();put(q)}}
 on('mB',()=>{const id=dress.tab==='Outfits'?'clothes':'hats',b=BUILD.find(b=>b.store===id);open(`${pic(b.s,b.k,150)}<h2>${STORES[id].n}</h2><p>There ${more===1?'is 1 more thing':'are '+more+' more things'} to buy there. Bring them home for any pet!</p><div class="row"><button class="go" id="gB">${I.walk}Take me there</button><button id="xB">Later</button></div>`);pics($('card'));on('xB',close);on('gB',()=>{save();travel(id)})})}
function put(q){const p=dress.p;if(p.wear[q.slot]===q.id)delete p.wear[q.slot];else{p.wear[q.slot]=q.id;const a=dressGeo();burst('star',a.x,a.y-SPECIES[p.sp].h*a.z*.6,8);fx.shine()}dress.pop=.35;save();things()}
function dressGeo(){const sp=SPECIES[dress.p.sp],k=Math.min(rm.h*.64,600*rm.s)/(sp.h+60);return{x:X(760),y:Y(905),z:C(k,.2,1.900)}}
function drawDress(){room('dress',vh<520?925:1035,640);const a=dressGeo(),k=dress.pop>0?Math.sin(dress.pop/.35*Math.PI)*.07:0;shadow(g,a.x,a.y,170*a.z);pet(g,dress.p,a.x,a.y,a.z,{sy:1+k+Math.sin(t*2.500)*.008,sx:1-k*.6,r:Math.sin(t*1.300)*.012});drawBits(g)}

/* ---------- Meeting a visitor ---------- */
let meet=null;
function visit(k){const w=S.pets.filter(p=>p.win);if(!w.length||mode!=='shop')return;const p=pick(w),who=PEOPLE[k];
 open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>${who[0]} is here!</h2><p>"${who[1]} May I meet <b>${esc(p.name)}</b>?"</p><div class="row"><button class="go" id="yB">${I.heart}Let them meet</button><button id="xB">Not today</button></div>`);
 const x=$('pc').getContext('2d'),a=ATLAS.folk[k];atl(x,'folk',k,190-a[2]*.5*.95,30,a[2]*.95);on('xB',()=>{close();visitT=R(9,14)});on('yB',()=>toMeet(p,k))}
function toMeet(p,k){mode='meet';untip();close();bits=[];
 /* most visitors are a good match; some still have a lot to learn */
 const good=R()<.6,ks=['ball','cuddle','snack','home'],ok={};if(good){ks.forEach(q=>ok[q]=true);if(R()<.45)ok[pick(['ball','snack'])]=false}else{const bad=ks.slice().sort(()=>R()-.5).slice(0,R()<.5?2:3);ks.forEach(q=>ok[q]=!bad.includes(q));if(ok.cuddle&&ok.home)ok[pick(['cuddle','home'])]=false}
 meet={p,k,ok,did:[],anim:null,t:0,mood:0,good:ks.filter(q=>ok[q]).length>=3&&ok.cuddle&&ok.home};meetBar(`${PEOPLE[k][0]} wants to play with ${p.name}. Try things and watch how it goes!`);hud()}
function meetBar(s){const m=meet,ics={ball:I.ball,cuddle:I.heart,snack:I.bone,home:I.ask};
 bar(`<div class="say" id="say">${esc(s)}</div><div class="row two">${Object.keys(BEATS).map(b=>`<button id="b_${b}" ${m.did.includes(b)||b==='ball'&&!S.toys||b==='snack'&&!S.treats?'disabled':''}>${ics[b]}${b==='ball'&&!S.toys&&!m.did.includes(b)?'No toys left':b==='snack'&&!S.treats&&!m.did.includes(b)?'No treats left':BEATS[b].b}</button>`).join('')}</div><div class="row"><button class="ok" id="yes" ${m.did.length<2?'disabled':''}>Yes, adopt!</button><button class="go" id="no" ${m.did.length<2?'disabled':''}>Not this time</button></div>`);
 for(const b in BEATS)on('b_'+b,()=>beat(b));on('yes',()=>decide(true));on('no',()=>decide(false))}
function beat(b){const m=meet,sp=SPECIES[m.p.sp],ok=m.ok[b];if(m.anim)return;m.did.push(b);if(b==='ball')S.toys--;if(b==='snack')S.treats--;save();m.anim={b,ok,t:0,hit:false};const s=(ok?BEATS[b].ok:BEATS[b].no)(sp).replaceAll('{P}',PEOPLE[m.k][0]).replaceAll('{N}',m.p.name);meetBar((b==='home'?PEOPLE[m.k][0]+' says, ':'')+s);
 for(const q of $('bar').querySelectorAll('button'))q.dataset.w=q.disabled?1:'',q.disabled=true}
function stepMeet(dt){stepBits(dt);const m=meet,a=m.anim;m.t+=dt;if(!a)return;a.t+=dt;const q=meetGeo();if(!a.hit&&a.t>.9){a.hit=true;if(a.ok){fx.call(SPECIES[m.p.sp].kind);burst('heart',q.px,q.py-q.ph*.7,8);tone(660,.15,.08,'triangle',.1);tone(880,.2,.08,'triangle',.22)}else fx.no()}
 if(a.t>2.300){m.anim=null;m.mood=a.ok?1:-1;for(const b of $('bar').querySelectorAll('button'))if(!b.dataset.w)b.disabled=false}}
function meetGeo(){const s=rm.s,a=ATLAS.folk[meet.k],lim=rm.h*.7,fz=Math.min(1.050*s,lim/578),sp=SPECIES[meet.p.sp],pz=fz*.62,gap=C(vw*.2,95,240*Math.max(1,s));return{fx:X(760)-gap*.85,fy:Y(1010),fz,fh:a[3]*fz,px:X(760)+gap*.9,py:Y(1030),pz,ph:sp.h*pz}}
function drawMeet(){room('play',1100,720);const m=meet,q=meetGeo(),a=m.anim,k=a?C(a.t/.9,0,1):0,e=a?Math.sin(C(a.t/1.800,0,1)*Math.PI):0;let fxx=q.fx,pxx=q.px,po={y:0,sy:1+Math.sin(t*2.600)*.012,sx:1},pr=0,fr=Math.sin(t*1.800)*.01;
 if(a){if(a.b==='cuddle'){fxx+=(q.px-q.fx)*(a.ok?.3:.48)*e;if(a.ok)pxx-=(q.px-q.fx)*.28*e;else if(a.hit)pxx+=60*e}if(a.b==='ball'&&!a.ok&&a.hit)pxx+=50*e;if(a.hit){if(a.ok&&SPECIES[m.p.sp].lively)po=hop(a.t*8,26*q.fz);else if(a.ok)pr=Math.sin(a.t*6)*.05;else pr=Math.sin(a.t*38)*.022}}
 const f=ATLAS.folk[m.k];shadow(g,fxx,q.fy,95*q.fz);shadow(g,pxx,q.py,150*q.pz);g.save();g.translate(fxx,q.fy);g.rotate(fr+(a&&a.b==='cuddle'?e*.07:0));atl(g,'folk',m.k,-f[2]*q.fz/2,-f[3]*q.fz,f[2]*q.fz);g.restore();
 pet(g,m.p,pxx,q.py+po.y,q.pz,{...po,r:pr});
 if(vw>620)girl(g,X(1235),Y(975),Math.min(.95*rm.s,q.fz),0,0,false);
 if(a&&a.b==='ball'){const x=q.fx+(q.px-q.fx)*(a.t<.9?k:1)+(a.t>=.9?(a.ok?-(q.px-q.fx)*C((a.t-.9)/.9,0,1):(a.t-.9)*vw*.6):0),y=q.fy-q.fh*.35-Math.abs(Math.sin(a.t*3.500))*q.fh*.35;g.fillStyle='#7cc8f2';g.strokeStyle=INK;g.lineWidth=3;const r=22*Math.max(.7,rm.s);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x,y,r*.55,0,Math.PI);g.stroke()}
 if(a&&a.b==='snack'&&a.t<1)bone(g,q.fx+(q.px-q.fx)*k*.8,q.fy-q.fh*.45-Math.sin(k*Math.PI)*40,k*4);
 if(a&&a.hit&&!a.ok){const x=pxx,y=q.py-q.ph-24;g.fillStyle='#7cc8f2';g.strokeStyle=INK;g.lineWidth=2.500;for(const d of[-34,0,34]){g.beginPath();g.ellipse(x+d,y-Math.abs(Math.sin(a.t*7+d))*9,5,9,d*.008,0,TAU);g.fill();g.stroke()}}
 /* signs so far */
 const n=m.did.length-(a&&!a.hit?1:0),r=C(vw*.022,15,21),y0=vh<520?34:C(rm.y+150*rm.s,128,190);for(let i=0;i<4;i++){const x=vw/2+(i-1.500)*r*2.700,d=m.did[i];g.fillStyle=i<n?(m.ok[d]?'#ffe3ea':'#dfeefa'):'#ffffffcc';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(x,y0,r,0,TAU);g.fill();g.stroke();if(i<n){if(m.ok[d]){g.save();g.translate(x,y0+1);heartP(g,r*.52);g.fillStyle='#f0607a';g.fill();g.restore()}else{g.strokeStyle='#3d7fb5';g.lineWidth=3.500;g.lineCap='round';g.beginPath();g.moveTo(x-r*.4,y0-r*.4);g.lineTo(x+r*.4,y0+r*.4);g.moveTo(x+r*.4,y0-r*.4);g.lineTo(x-r*.4,y0+r*.4);g.stroke()}}}
 drawBits(g)}
function decide(y){const m=meet,p=m.p,who=PEOPLE[m.k][0],sp=SPECIES[p.sp];if(m.anim)return;visitT=R(8,13)*visitK();
 if(y&&m.good){S.pets=S.pets.filter(q=>q!==p);const b=rec(sp.i);b.a++;const best=Object.values(m.ok).every(Boolean),pay=[['Adoption',25],[best?'Perfect owner':'Good owner',best?20:10],['Great pet care',(p.happy?10:0)+(p.care||0)*2],['Cute clothes',Object.keys(p.wear||{}).length*3],['Shop upgrades',(sh('garden')?3:0)+(sh('gold')?10:0)]].filter(q=>q[1]),n=pay.reduce((a,q)=>a+q[1],0);S.homes.push({sp:p.sp,name:p.name,wear:p.wear||{},k:m.k});if(S.homes.length>60)S.homes.shift();S.coins+=n;save();hud();fx.yay();setTimeout(fx.coin,500);
  open(`<canvas class="shot" id="ph" width="760" height="600"></canvas><h2>${esc(p.name)} has a home!</h2><p>${who} and ${esc(p.name)} are so happy. You earned <b>${n} coins</b>!</p><div class="pay">${pay.map(q=>`<span>${q[0]} <b>+${q[1]}</b></span>`).join('')}</div><button class="ok" id="xB">Back to shop</button>`);photo($('ph'),p,m.k);if(!calm)for(let i=0;i<60;i++)bit('conf',R(vw),R(-200,0),{vy:R(120,260),vx:R(-30,30),life:4,s:R(8,15)});on('xB',()=>{toShop();party()});return}
 let a,b;if(y){a=`${p.name} came back`;b=`${who}'s home was not the right one, so ${p.name} came back to you. Look for the heart signs, and check what your pet needs.`;fx.no()}
 else if(m.good){a=`${p.name} will wait`;b=`${who} was a good match, but you can choose. ${p.name} will wait for the next visitor.`;fx.pop()}
 else{a='Good thinking!';b=`${who} is not ready yet and will learn more about pets. You kept ${p.name} safe. You earned 5 coins.`;S.coins+=5;save();hud();fx.coin()}
 open(`<canvas class="pic" id="pc" width="380" height="380"></canvas><h2>${esc(a)}</h2><p>${esc(b)}</p><button class="ok" id="xB">Back to shop</button>`);picOf($('pc'),p);on('xB',toShop)}
function photo(c,p,k){const x=c.getContext('2d');if(ready('play'))x.drawImage(IM.play.m,240,330,1040,821,0,0,760,600);const a=ATLAS.folk[k],z=.9;atl(x,'folk',k,250-a[2]*z/2,585-a[3]*z,a[2]*z);pet(x,p,500,585,.72);for(const[u,v,s]of[[390,70,26],[90,130,18],[690,110,22],[640,40,13]]){x.save();x.translate(u,v);heartP(x,s);x.fillStyle='#f0607a';x.fill();x.lineWidth=3;x.strokeStyle=INK;x.stroke();x.restore()}}
function party(){if(!S.done&&SPECIES.every(s=>S.book[s.i]&&S.book[s.i].a)){S.done=true;S.coins+=200;save();hud();fx.yay();open(`<h2>You did it!</h2><p>You found a home for every kind of animal in the city. Here are 200 coins.</p><button class="ok" id="xB">Keep playing</button>`);on('xB',close)}}

/* ==================== RUNNING THE GAME ==================== */
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);const z=cam.z;if(mode==='city')snapCam();if(z!==cam.z)for(const k in tiles)delete tiles[k]}
function step(dt){t+=dt;stepMedal(dt);if(mode!=='party')stepClean(dt);for(const p of S.pets)if(p.park)p.park+=dt;if(tipT>0&&(tipT-=dt)<=0)$('tip').classList.add('off');if(mode==='city')stepCity(dt);else if(mode==='shop')stepShop(dt);else if(mode==='meet')stepMeet(dt);else if(mode==='vet')stepVet(dt);else if(mode==='shelf')stepShelf(dt);else if(mode==='party')stepParty(dt);else stepBits(dt);if(bath&&bath.wig>0)bath.wig-=dt;if(dress&&dress.pop>0)dress.pop-=dt}
function draw(){g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(mode==='city')drawCity();else if(mode==='shop')drawShop();else if(mode==='bath')drawBath();else if(mode==='dress')drawDress();else if(mode==='meet')drawMeet();else if(mode==='store')drawStore();else if(mode==='vet')drawVet();else if(mode==='shelf')drawShelf();else if(mode==='party')drawParty()}
let last=0;function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(auto&&mode!=='title'){step(dt);draw()}requestAnimationFrame(frame)}
addEventListener('pointerdown',()=>{lastIn=t},true);
cv.addEventListener('pointerdown',e=>{wake();if(isOpen())return;ptr={id:e.pointerId,x:e.clientX,y:e.clientY,city:mode==='city'};if(ptr.city)target={x:cam.x+ptr.x/cam.z,y:cam.y+ptr.y/cam.z};try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(mode==='bath'){bath.on=true;bath.x=e.clientX;bath.y=e.clientY;rub(e.clientX,e.clientY)}else if(mode==='shelf')shelfDown(e.clientX,e.clientY);else if(mode==='dress'){dress.pop=.35;fx.call(SPECIES[dress.p.sp].kind)}});
/* pets open on a full tap, so the same tap cannot also press a button on the card */
cv.addEventListener('click',e=>{if(mode!=='shop'||isOpen()||me.busy)return;for(const[p,x,y,w,h]of boxes.slice().reverse())if(e.clientX>x&&e.clientX<x+w&&e.clientY>y&&e.clientY<y+h){const a=petAt(p);me.q=[];goTo(a.x,a.y,()=>petCard(p));return}me.q=[];goTo((e.clientX-rm.x)/rm.s,(e.clientY-rm.y)/rm.s)});
cv.addEventListener('pointermove',e=>{if(!ptr||ptr.id!==e.pointerId)return;if(mode==='shelf')shelfMove(e.clientX,e.clientY);if(mode==='bath'&&bath.on){const x0=bath.x,y0=bath.y,n=C(Math.ceil(D(x0,y0,e.clientX,e.clientY)/28),1,14);for(let i=1;i<=n&&mode==='bath'&&!bath.done;i++)rub(x0+(e.clientX-x0)*i/n,y0+(e.clientY-y0)*i/n);bath.x=e.clientX;bath.y=e.clientY}ptr.x=e.clientX;ptr.y=e.clientY});
const lift=e=>{if(ptr&&ptr.id===e.pointerId){ptr=null;if(bath)bath.on=false;if(mode==='shelf'&&shelf)shelfUp()}};cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.key==='Enter')btn('okB').click();return}if(e.key==='Escape'&&isOpen()&&$('card').querySelector('#xB')){btn('xB').click();return}if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;lastIn=t;keys[e.code]=true;if(mode==='city'){if(/^Arrow|Space/.test(e.code))e.preventDefault();if(!e.repeat&&(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'))act();if(!e.repeat&&e.code==='KeyT')toss()}});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{keys={};ptr=null});
$('act').onclick=act;$('treat').onclick=toss;$('map').onclick=()=>{wake();fx.tap();if(mode==='city'&&!isOpen())places()};$('city').onclick=()=>{wake();fx.tap();if(!isOpen())cityCard()};$('bookB').onclick=()=>{wake();if(!isOpen()&&mode!=='meet'&&mode!=='party')badgeCard()};$('snd').onclick=()=>{S.mute=!S.mute;save();hud();if(!S.mute){wake();fx.pop()}};
$('veil').addEventListener('click',e=>{if(e.target===$('veil')&&$('card').querySelector('#xB')&&mode==='shop'&&!$('yB'))btn('xB').click()});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S)save();if(ac)ac.suspend()}else if(ac&&!S.mute)ac.resume()});
html($('home'),I.house);html($('bookB'),I.medal);addEventListener('resize',size);
S=read()||blank();const had=S.pets.length||Object.keys(S.book).length;hud();size();
const need=['deco','badge','mayor','home2','extra','vet','acc2','acc3','build2','goods','dogs0','cats0','zoo0','girl','build','props','acc','folk','shop','bath','dress','play'];let got=0;
Promise.all(need.map(n=>load(n).then(()=>{got++;$('play').textContent='Loading '+Math.round(got/need.length*100)+'%'}))).then(()=>{$('play').textContent=had?'Keep playing':'Play';$('fresh').hidden=!had;$('play').onclick=()=>{wake();fx.yay();$('title').hidden=true;had&&S.pets.length?toShop():toCity();save()};
 $('fresh').onclick=()=>{const b=$('fresh');if(b.dataset.s){S={...blank(),mute:S.mute};save();$('title').hidden=true;toCity()}else{b.dataset.s=1;b.textContent='Tap again to erase everything'}}});
requestAnimationFrame(frame);
window.G={toParty,badgeCard,upCard,cityCard,checkBadges,get medals(){return medals},get gala(){return gala},parkCard,walkCard,get me(){return me},get boxes(){return boxes},setNeed(v){needT=v},toShelf,shelfGeo,get shelf(){return shelf},get goal(){return goal},putAll(){const k=shelf;shelf={list:S.bag.map(id=>({id,q:itemOf(id)}))};for(const i of shelf.list.slice())store1(i);shelf=k},step,draw,get S(){return S},set S(v){S=v},get mode(){return mode},P,get strays(){return strays},get foll(){return foll},get meet(){return meet},get bath(){return bath},manual(){auto=false},rub,bathGeo,act,toss,toShop,toCity,toBath,toDress,toMeet,visit,petCard,album,solid,toStore,leave,travel,places,offer,get store(){return store},get litter(){return litter},get job(){return job},set jobT(v){jobT=v},askWalk,toVet,get vet(){return vet},setVisit(v){visitT=v},get near(){return near},DOOR,go(x,y){target={x,y}},spot};
if('serviceWorker'in navigator&&location.protocol==='https:'&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
