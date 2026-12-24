/* Street Legends: screens, drawing, controls and online play */
const D=window.SL_DATA,CB=window.SL_COMBO,ATL=window.SL_ATLAS,{ORDER,C}=SIM;SIM.setup(ATL,CB);
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],BOSS=ORDER.slice(8),clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
const KEY='street-legends';let SV={un:[],lv:0,snd:true,st:null,ct:0};try{Object.assign(SV,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch{}};SND.on=SV.snd;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(any-pointer:coarse)').matches||'ontouchstart'in window;
const LV=['Easy','Normal','Hard'];let mode='',G=null,cur='title';
const show=id=>{cur=id;for(const s of['title','pick','fly','fight'])$('#'+s).hidden=s!==id;if(id!=='pick')$$('.sd video').forEach(v=>{v.pause()});if(id!=='fight'){SND.music(null);window.TR_OFF?.()}};
const box=(h,b,bs=[],cls)=>{const e=$('#box>div');e.innerHTML=`<h2>${h}</h2>${b}<div class="row"></div>`;e.setAttribute('aria-label',h);for(const[t,f,g]of bs){const x=document.createElement('button');x.className='bt'+(g?' g':'');x.innerHTML=`<span>${t}</span>`;x.onclick=()=>{SND.play('ui');f()};e.lastChild.append(x)}$('#box').hidden=false;(e.querySelector('input')||e.querySelector('button'))?.focus({preventScroll:true})},shut=()=>$('#box').hidden=true;
/* pictures */
const IM={},SP={};let ldN=0,ldD=0;const prog=()=>{const l=$('#ld');l.hidden=ldD>=ldN;l.firstChild.style.width=(ldN?ldD/ldN*100:0)+'%';if(ldD>=ldN)ldN=ldD=0};
const pic=s=>IM[s]||(IM[s]=new Promise((ok,no)=>{const i=new Image();ldN++;prog();i.onload=()=>{ldD++;prog();ok(i)};i.onerror=()=>{ldD++;prog();delete IM[s];no(Error(s))};i.src='art/'+s+(s[0]==='f'?'.webp':'.jpg')}));
/* one sheet has the colors and the outlines; put them together */
async function sheet(id){if(SP[id])return SP[id];for(const k of Object.keys(SP))if(!G||!G.ids.includes(k)){for(const c of SP[k])c.width=c.height=0;delete SP[k]}const n=C[id].n,A=ATL[n],im=await Promise.all(Array.from({length:A.n},(_,i)=>pic('f'+n+'-'+i))),cs=im.map((m,i)=>{const c=document.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);delete IM['f'+n+'-'+i];return c});
 return SP[id]=cs}
/* ---------- fight ---------- */
const cv=$('#cv'),g=cv.getContext('2d',{alpha:false}),tmp=document.createElement('canvas'),tg=tmp.getContext('2d');tmp.width=760;tmp.height=520;
let S=null,V=null,raf=0,last=0,acc=0,paused=false;
async function fight(o){/* ids, bg, ai:[lvA,lvB], net, seed, done */
 G={...o};show('fight');layout();g.fillStyle='#000';g.fillRect(0,0,1280,720);paused=true;const me=G;
 try{const[a,b,bg,...r]=await Promise.all([sheet(o.ids[0]),sheet(o.ids[1]),pic(D[o.bg].bg),pic('m'+C[o.ids[0]].n),pic('m'+C[o.ids[1]].n),pic('t'+C[o.ids[0]].n),pic('t'+C[o.ids[1]].n)]);if(G!==me)return;G.im={bg,m:[r[0],r[1]],t:[r[2],r[3]]}}catch{if(G===me)box('The pictures did not load','<p>Check the internet, then try again.</p>',[['Try again',()=>{shut();fight(o)}],['Menu',menu,1]]);return}
 S=SIM.make(o.ids[0],o.ids[1],o.seed||Date.now()|0);FX.clear();V={hp:[1000,1000],fl:[0,0],sh:0,cam:840,z:1.1,cb:[null,null],nm:[null,null],msg:null,amb:amb(D[o.bg].bg),t:0,bolt:0,dk:0,fin:0,sf:0};if(o.tr)TR.begin();else window.TR_OFF?.();paused=false;acc=0;last=performance.now();cancelAnimationFrame(raf);SND.music(ORDER.indexOf(o.bg));if(o.net)NET.begin();raf=requestAnimationFrame(loop)}
const stop=()=>{cancelAnimationFrame(raf);G=null;S=null;held.clear();keys.clear()};
let slowN=0,slowT=0;
function loop(n){if(!S)return;raf=requestAnimationFrame(loop);const dt=Math.min(.1,(n-last)/1000);last=n;if(paused){render(0);return}
 if(dt>.03)slowN++;if(++slowT>120){FX.low=slowN>40;slowN=slowT=0}
 const sp=S.ph==='ko'&&S.ko&&S.pt<50?.4:G.sp||(G.slow?.55:1);acc=Math.min(acc+dt*sp,G.net?.25:.07);
 while(acc>=1/60&&S){const f=S;if(G.net){const q=NET.get();if(!q)break;run(SIM.step(S,q[0],q[1]));NET.after()}else{const a=G.ai,p=G.pl;run(SIM.step(S,a[0]!=null?SIM.think(S,0,a[0],G.m0||(G.m0={})):p[0](),a[1]!=null?SIM.think(S,1,a[1],G.m1||(G.m1={})):p[1]()))}acc-=1/60;if(S!==f)return}
 if(S){FX.tick(dt*sp);render(dt*sp)}}
const el=i=>S.F[i].id;
function run(ev){V.t++;if(V.sh>0)V.sh*=.86;for(let i=0;i<2;i++){if(V.fl[i]>0)V.fl[i]--;const a=S.F[i];V.hp[i]+=(a.hp-V.hp[i])*(a.cc?.02:.09)}
 if(!S.hold&&!S.flash)for(const a of S.F)if(a.s==='atk'){const m=SIM.move(a.id,a.k,a.lv);if(m.kind==='rush'&&a.t>m.s&&a.t<m.s+m.a||m.kind==='super'&&a.t<m.s)FX.trail(a.id,a.x,655+a.y,a.f,'rush');if(m.kind==='up'&&a.t>2&&a.t<m.s+m.a)FX.trail(a.id,a.x+a.f*40,640+a.y,a.f,'up');if(m.kind==='turn'&&a.t>m.s&&a.t<m.s+m.a&&V.t%4===0)FX.add('ring',{x:a.x,y:655-150,r:50,r1:130,sy:1.3,w:7,c:FX.EL[a.id][1],l:.3});
  if(m.kind==='pull'&&a.t<m.s+m.a&&V.t%2===0)FX.add('ring',{x:a.x+a.f*170,y:600-Math.random()*200,r:220,r1:30,sy:.28,w:9,c:FX.EL[a.id][V.t%4?1:0],l:.35});if(m.kind==='super'&&a.con===1&&a.t<m.s+56){const o=S.F[1-S.F.indexOf(a)];if(V.t%3===0)FX.lash(a.id,o.x,470+(Math.random()-.5)*170,a.f)}}
 for(const e of ev)on(e)}
function on(e){if(G.tr)TR.ev(e);const f=e.i!=null?S.F[e.i]:null;switch(e.k){
 case'swing':SND.play('swing');if(e.m==='T'||e.m==='Y')V.nm[e.i]={t:V.t,s:'Throw'};if(/[GH]/.test(e.m))V.nm[e.i]={t:V.t,s:SIM.SG[f.id][e.m].nm};if(/[OFD]/.test(e.m))V.nm[e.i]={t:V.t,s:D[f.id].mv['OFD'.indexOf(e.m)+2]};break;
 case'hit':if(e.th){V.sh=Math.max(V.sh,e.th===2?16:3);if(e.th===2){SND.play('hit',1);SND.play('thud');FX.dust(22,e.x,655,'#cbbba4',460);FX.add('ring',{x:e.x,y:650,r:30,r1:230,sy:.2,w:12,c:'#fff',l:.35})}if(e.c>1)V.cb[e.i]={...(V.cb[e.i]||{}),n:e.c,t:V.t,nm:e.c===2?null:V.cb[e.i]?.nm};break}if(e.sp&&!e.su)FX.pop(f.id,e.x,e.y,e.big,f.f);FX.hit(e.x,e.y,e.big,f.f);V.fl[1-e.i]=e.su?0:5;V.sh=Math.max(V.sh,e.big?15:e.su?7:5);SND.play('hit',e.big);if(e.sp&&!e.su)SND.el(f.id);if(e.c>1)V.cb[e.i]={...(V.cb[e.i]||{}),n:e.c,t:V.t,nm:e.c===2?null:V.cb[e.i]?.nm};break;
 case'combo':V.cb[e.i]={n:(S.F[1-e.i].cc||1)+1,t:V.t,nm:CB[f.id][e.n][0]};SND.play('combo');break;
 case'block':case'armor':FX.block(e.x,e.y,f.f);SND.play('block');break;
 case'parry':FX.block(e.x,e.y,f.f);FX.add('ring',{x:f.x,y:470,r:30,r1:210,w:16,c:'#4cc3ff',l:.35});V.nm[e.i]={t:V.t,s:'Parry!'};SND.play('bell');break;case'dash':SND.play('jump');FX.dust(6,f.x,655);break;
 case'grab':SND.play('block');FX.dust(5,e.x,655);break;case'pound':FX.dust(14,e.x,655,'#cbbba4',420);V.sh=12;SND.play('thud');break;case'taunt':SND.play('bell');break;case'break':FX.pop(S.F[1-e.i].id,e.x,e.y,1);V.nm[1-e.i]={t:V.t,s:'Block broken!'};SND.play('boom');break;
 case'shot':SND.el(f.id);FX.add('glow',{x:f.x+f.f*110,y:480,r:80,c:FX.EL[f.id][1],l:.2});break;
 case'rush':case'rise':case'pull':SND.el(f.id);if(e.k==='rise')FX.pop(f.id,f.x+f.f*50,560,0,f.f);break;
 case'turn':V.nm[e.i]={t:V.t,s:D[f.id].mv[4]};break;case'throw':if(!e.sl)SND.play('swing');break;
 case'jump':case'land':SND.play(e.k);FX.dust(5,f.x,655);break;case'thud':SND.play('thud');FX.dust(10,e.x,655,'#cbbba4',260);V.sh=Math.max(V.sh,8);break;
 case'clash':FX.hit(e.x,e.y,1,1);SND.play('block');break;case'pop':FX.pop(e.id,e.x,e.y,0,S.F[e.i].f);break;
 case'super':SND.play('super');V.sf=V.t;break;case'boom':FX.boom(f.id,e.x,f.f);SND.play('boom');SND.el(f.id);V.sh=30;V.wh=8;break;
 case'round':V.msg={t:V.t,s:'Round '+e.r,l:62};SND.say('Round '+['one','two','three','four','five'][e.r-1]);break;case'fight':V.msg={t:V.t,s:'Fight!',l:46,big:1};SND.say('Fight!');SND.play('combo');break;
 case'ko':V.msg={t:V.t,s:'K.O.',l:100,big:1,red:1};V.wh=10;V.sh=24;SND.play('ko');setTimeout(()=>S&&SND.say(e.p?'Knock out! Perfect!':'Knock out!'),500);break;case'time':V.msg={t:V.t,s:'Time!',l:100,big:1};SND.say('Time!');break;
 case'win':V.wq={i:e.i,t:V.t};FX.pop(f.id,f.x,420,1);SND.el(f.id);break;case'reset':V.hp=[1000,1000];V.wq=null;V.cb=[null,null];break;
 case'end':{const w=e.i,d=G.done;setTimeout(()=>{if(S)d(w)},250);break}}}
/* which picture to draw */
/* number of key poses that the timing below counts in; the sheets hold more pictures in between */
const KP={idle:5,walk:8,crouch:3,jump:4,block:2,hurt:3,fall:7,super:12,cast:7};
const fr=(id,k,i)=>{const L=ATL[C[id].n].a[k][0],o=KP[k]||L.length;return L[clamp(0,L.length-1,Math.round(i*(L.length-1)/(o-1)))]};
function pose(a){const A=ATL[C[a.id].n].a,q=(k,i)=>[fr(a.id,k,i),0],w=(k,i)=>[A[k][0][clamp(0,A[k][0].length-1,i|0)],0],N=k=>A[k][0].length,bt=r=>(r[1]=1,r),t=a.t;
 switch(a.s){
 case'idle':{if(a.wd){const i=t*(a.wd===a.f?1:.85)/5%8;return q('walk',a.wd===a.f?i:7-i)}const n=V.t/8%8;return q('idle',n<4?n:8-n)}
 case'dash':return q('walk',a.dd>0?t/3%8:7-t/3%8);
 case'crouch':return q('crouch',Math.min(2,t/2.5));case'block':return q('block',C[a.id].bk);
 case'jump':{if(a.ak){const j=SIM.JT[a.lv||2],k=SIM.jan(a),T=j[2];if(a.t2<T){const h=A[k][1],n=N(k);return bt(w(k,a.t2<j[0]?a.t2/j[0]*h:a.t2<T*.72?h:h+clamp(0,1,(a.t2-T*.72)/(T*.28))*(n-h-.01)))}}
  if(a.id==='mateo')return bt(q('jump',Math.min(3,t/12)));const u=clamp(0,1,(a.vy+19.5)/39);return bt(q('jump',t<4?t/5:u<.3?.8+u*3:u<.7?1.7+(u-.3):2.1-(u-.7)*3.6))}
 case'atk':{const m=SIM.move(a.id,a.k,a.lv),n=N(m.an),h=A[m.an][1],T=m.s+m.a+m.r;
  if(m.kind==='throw'&&a.con){const d=t-a.n,L=m.L,T=A.th[0],U=A.rise[0],at=(q,l)=>{let i=0;while(i<l.length-1&&d>=l[i+1][0])i++;return[q[l[i][1]],0]};
   if(m.bk){const B=A.bt[0];return at(B,B.length>16?[[0,0],[3,1],[6,2],[10,3],[12,4],[14,5],[16,6],[17,7],[19,8],[21,9],[23,10],[25,11],[31,12],[35,13],[39,14],[44,15],[52,16]]:[[0,1],[4,4],[9,6],[12,7],[16,8],[20,9],[24,10],[30,11],[38,12],[44,13],[50,14],[56,15]])}
   if(m.w&&m.w.p)return at(T,m.w.p);
   if(m.sh&&m.an==='rise')return at(U,[[0,2],[6,3],[11,10],[14,9],[18,4],[22,5],[27,6],[32,7],[36,8],[44,9],[52,10],[57,11]]);
   if(m.sh&&a.id==='hana')return at(T,[[0,3],[5,4],[9,5],[12,6],[17,7],[22,8],[32,7],[50,9]]);
   if(m.sh&&a.id==='juliana')return at(T,[[0,3],[6,5],[11,9],[14,14],[20,13],[24,12],[28,11],[36,13],[46,14]]);
   if(m.sh)return at(T,[[0,2],[5,3],[11,-1],[14,8],[20,9],[26,10],[34,11],[42,12],[50,15]].map(x=>x[1]<0?[x[0],16]:x).filter(x=>x[1]<16))}
  if(m.kind==='throw'){const g=m.big?n*.28:h,e=A[m.an][2]||n*.7;if(a.con)return w(m.an,t<a.n+m.L?g+(t-a.n)/m.L*(e-g):e+clamp(0,1,(t-a.n-m.L)/22)*(n-e-.01));return w(m.an,t<m.s?t/m.s*g:t<m.s+m.a?g:g*(1-clamp(0,1,(t-m.s-m.a)/m.r)))}
  if(m.u)return w(m.an,t<m.s?t/m.s*h:t<m.s+3?h:h+clamp(0,1,(t-m.s-3)/(m.a+m.r-3))*(n-h-.01));
  if(/[PKO]/.test(a.k))return w(m.an,t<m.s?t/m.s*h:h+clamp(0,1,(t-m.s-m.a)/m.r)*(n-h-.01));if(m.kind==='super'&&a.con===1&&t>m.s&&t<m.s+56)return q('super',2+(t-m.s)/4%7);const r=w(m.an,t/T*n);return air(a)&&m.kind==='rush'?bt(r):r}
 case'hurt':return q('hurt',a.ice?0:a.stun>40?t/9%2:a.stun<7?a.stun/7:Math.min(2,t/5));case'held':if(a.ct)return[fr(a.id,'fall',3.2),0];return q('hurt',Math.min(2,t/6));
 case'fall':if(a.sl)return bt(q('fall',5));return bt(q('fall',Math.min(4,1+t/7)));case'down':if(a.sl)return bt(q('fall',6));return bt(q('fall',Math.min(6,4+t/3)));case'ko':return bt(q('fall',6));case'up':return q('crouch',2-t/9);case'win':return w('win',t/88*N('win'))}return q('idle',0)}
const air=a=>a.y<0;
function body(a,i){const[fi,fl]=pose(a),f=ATL[C[a.id].n].f[fi],c0=SP[a.id],k=C[a.id].s,lie=a.s==='fall'||a.s==='down'||a.s==='ko',ax=lie?f[2]/2:f[6],ay=fl?f[3]:f[7];let x=a.x,y=655+a.y+4;
 /* first round: both fighters drop in */
 let p=null;if(S.ph==='intro'&&S.r===1){const u=S.pt-(i?95:20);if(u<0)return;if(u<16){y-=(16-u)*46;p=fr(a.id,'jump',2)}else{if(u===16&&!V['in'+i]){V['in'+i]=1;FX.dust(16,x,655,'#cbbba4',420);FX.pop(a.id,x,520,1);SND.play('thud');SND.el(a.id);V.sh=14;V.nb={i,t:V.t}}if(u<66)p=fr(a.id,'cast',(u-16)/8)}}
 const F=p!=null?ATL[C[a.id].n].f[p]:f,Ax=p!=null?F[6]:ax,Ay=p!=null?F[3]:ay,c=c0[F[8]||0];if(S.hold&&V.fl[i])x+=(V.t%2?5:-5);
 g.save();g.fillStyle='#0006';g.beginPath();g.ellipse(a.x,662,C[a.id].w*(lie?2.4:1.5)*clamp(.5,1,1+a.y/600),13,0,0,7);g.fill();
 g.translate(x,y);if(a.s==='held'&&a.ct){/* rolling over a shoulder: turn around the middle of the body */g.rotate(a.rt+Math.PI*1.5*(a.f<0?1:-1));g.scale(a.f*k,k);g.translate(-F[2]/2+Ax,-F[3]/2+Ay);g.scale(a.f/k,1/k)}else if(a.s==='held'&&a.rt){g.translate(0,-120*k/1.3);g.rotate(a.rt);g.translate(0,120*k/1.3)}g.scale(a.f*k,k);g.imageSmoothingQuality='high';
 let t=null;if(V.fl[i]>1)t=['#ffffff',.72];else if(a.ice)t=['#8fdcff',.6];else if(a.id===S.F[1-i].id&&i)t=['#1f4dff',.24];else if(G.dm&&0)t=0;
 if(a.s==='atk'&&a.k==='S'&&a.t<16){g.globalAlpha=.3;for(let j=1;j<4;j++)g.drawImage(c,F[0],F[1],F[2],F[3],-Ax-j*34,-Ay,F[2],F[3]);g.globalAlpha=1}
 if(t){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,tmp.width,tmp.height);tg.drawImage(c,F[0]+1,F[1]+1,F[2]-2,F[3]-2,1,1,F[2]-2,F[3]-2);tg.globalCompositeOperation='source-atop';tg.globalAlpha=t[1];tg.fillStyle=t[0];tg.fillRect(0,0,F[2],F[3]);tg.globalAlpha=1;g.drawImage(tmp,0,0,F[2],F[3],-Ax,-Ay,F[2],F[3])}
 else g.drawImage(c,F[0]+1,F[1]+1,F[2]-2,F[3]-2,1-Ax,1-Ay,F[2]-2,F[3]-2);g.restore();
 if(a.id==='krieg'&&Math.random()<.12&&!lie)FX.add('bolt',{x:x+(Math.random()-.5)*90,y:y-120-Math.random()*180,x1:x+(Math.random()-.5)*150,y1:y-Math.random()*260,w:2.4,c:'#fff',c2:'#5c8cff',l:.1});
 if(a.s==='hurt'&&a.stun>40){g.save();for(let j=0;j<4;j++){const u=V.t*.09+j*1.57;star(a.x+Math.cos(u)*52,655-350*k/1.4+Math.sin(u)*13,11,'#ffd23d')}g.restore()}}
const star=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.fill()};
/* small moving things in each place */
const AMB={s73:['#c9b8b8',26,'mote'],p41:['#ffb04a',26,'ember'],p42:['#ffd7e6',24,'leaf'],p43:['#ffb6d3',44,'leaf'],p71:['',54,'conf'],p45:['#ffb347',26,'ember'],p46:['#dff0d8',24,'leaf'],p47:['#ffe2a8',26,'mote'],p48:['#ff9a3d',26,'ember'],p44:['#ffffff',80,'snow'],s16:['#d8401f',36,'leaf'],p28:['#a9c4e8',90,'rain']};
const amb=b=>{const[c,n,k]=AMB[b];return{k,p:Array.from({length:calm?n/3|0:n},()=>({x:Math.random()*1700,y:Math.random()*720,s:.5+Math.random(),a:Math.random()*6,c:c||['#ff4f6d','#ffd23d','#38c6a4','#4aa3ff','#ff8a2e'][Math.random()*5|0]}))}};
function weather(dt){const{k,p}=V.amb;for(const q of p){q.a+=dt*2;if(k==='rain'){q.x-=dt*260;q.y+=dt*1500*q.s;g.strokeStyle='#a9c4e866';g.lineWidth=1.5;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+7,q.y-34*q.s);g.stroke()}else{const up=k==='ember'||k==='mote';q.x+=dt*(up?14*Math.sin(q.a):-46*q.s+20*Math.sin(q.a));q.y+=dt*(up?-34*q.s:k==='snow'?74*q.s:58*q.s);
  if(up){g.globalAlpha=.35+.35*Math.sin(q.a*1.7);g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,k==='mote'?1.6:2.6*q.s,0,7);g.fill()}else if(k==='snow'){g.globalAlpha=.85;g.fillStyle='#fff';g.beginPath();g.arc(q.x,q.y,2.7*q.s,0,7);g.fill()}else{g.save();g.globalAlpha=.9;g.translate(q.x,q.y);g.rotate(q.a);g.scale(1,Math.sin(q.a*1.3));g.fillStyle=q.c;k==='conf'?g.fillRect(-5,-3,10,6):(g.beginPath(),g.ellipse(0,0,8*q.s,4*q.s,0,0,7),g.fill());g.restore()}g.globalAlpha=1}
  if(q.y>720)q.y=-10;if(q.y<-20)q.y=715;if(q.x<-20)q.x=1700;if(q.x>1710)q.x=0}}
const RS='"Racing Sans One",Barlow,sans-serif',BW='Barlow,system-ui,sans-serif';
const txt=(s,x,y,z,c='#fff',al='left',o='#14101c',f=RS,w=400)=>{g.font=`${w} ${z}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';if(o){g.strokeStyle=o;g.lineWidth=z*.17;g.lineJoin='round';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
function render(dt){if(!S||!G.im)return;const[a,b]=S.F,d=Math.abs(a.x-b.x),su=S.F.some(f=>f.s==='atk'&&f.k==='S'),z=G.tr?G.zoom||1:clamp(1,1.24,1280/(d+(su?640:760)));V.z+=(z-V.z)*.07;const hw=640/V.z,mx=clamp(hw,1680-hw,(a.x+b.x)/2);V.cam+=(clamp(hw,1680-hw,mx)-V.cam)*.12;V.cam=clamp(hw,1680-hw,V.cam);
 const k=cv.width/1280,sx=calm?0:(Math.random()-.5)*V.sh,sy=calm?0:(Math.random()-.5)*V.sh;g.setTransform(k,0,0,k,0,0);g.save();g.translate(640+sx,720+sy);g.scale(V.z,V.z);g.translate(-V.cam,-720);
 g.drawImage(G.im.bg,-14,-6,1708,732);if(D[G.bg].bg==='p28'&&!calm&&Math.random()<.006)V.bolt=5;if(V.bolt>0){V.bolt--;g.fillStyle=`rgba(190,210,255,${V.bolt*.05})`;g.fillRect(0,-20,1680,760)}
 V.dk+=((su||S.flash?.62:0)-V.dk)*.18;if(V.dk>.02){g.fillStyle=`rgba(8,5,18,${V.dk})`;g.fillRect(-20,-20,1720,780)}
 FX.draw(g,true);const top=a.s==='atk'||b.s==='hurt'||b.s==='fall'?0:1;body(S.F[1-top?1:0],1-top?1:0);body(S.F[1-top?0:1],1-top?0:1);
 for(const q of S.Z)FX.shot(g,q,V.t/60);FX.draw(g,false);weather(dt);g.restore();
 if(V.wh>0){V.wh--;if(!calm){g.fillStyle=`rgba(255,255,255,${V.wh*.06})`;g.fillRect(0,0,1280,720)}}
 if(S.flash>0)cut();hud()}
/* the big picture before a super */
function cut(){const i=S.fw,t=46-S.flash,e=Math.min(1,t/8),o=Math.min(1,S.flash/7),id=el(i),[c,c2]=FX.EL[id],m=i?-1:1;g.save();g.globalAlpha=o;g.beginPath();const h=170*e;g.moveTo(0,360-h+40);g.lineTo(1280,360-h-40);g.lineTo(1280,360+h-40);g.lineTo(0,360+h+40);g.clip();const q=g.createLinearGradient(0,0,1280,0);q.addColorStop(i?1:0,c2);q.addColorStop(i?0:1,'#14101c');g.fillStyle=q;g.fillRect(0,100,1280,520);g.strokeStyle='#ffffff50';for(let j=0;j<22;j++){const y=170+((j*97+t*3)%390),x=(j*233+t*70*(1+j%3))%1700-200;g.lineWidth=2+j%4;g.beginPath();g.moveTo(m>0?x:1280-x,y);g.lineTo(m>0?x+260:1020-x,y-9);g.stroke()}
 const w=620,x=i?1280-w-30+(1-e)*500:30-(1-e)*500;g.save();g.beginPath();g.moveTo(x+70,100);g.lineTo(x+w,100);g.lineTo(x+w-70,620);g.lineTo(x,620);g.clip();if(i){g.translate(x*2+w,0);g.scale(-1,1)}g.drawImage(G.im.m[i],964,484,472,472,x-10,40,w+20,w+20);g.restore();
 const X=i?320+(1-e)*-400:960+(1-e)*400;const s=D[id].mv[5],z=Math.min(74,960/s.length);txt(s,X,376,z,'#fff','center');txt(D[id].name,X,376+z*.72,32,c,'center');g.restore()}
function hud(){g.save();for(const i of[0,1]){g.save();if(i){g.translate(1280,0);g.scale(-1,1)}const f=S.F[i];
  g.fillStyle='#14101ce0';g.beginPath();g.moveTo(16,16);g.lineTo(575,16);g.lineTo(556,56);g.lineTo(106,56);g.lineTo(106,112);g.lineTo(16,112);g.fill();g.save();g.beginPath();g.rect(20,20,82,88);g.clip();g.drawImage(G.im.t[i],0,14,220,236,20,20,82,88);g.restore();
  const bar=(v,c)=>{const w=446*clamp(0,1,v/1000);g.fillStyle=c;g.beginPath();g.moveTo(566-w,22);g.lineTo(566,22);g.lineTo(552,50);g.lineTo(552-w,50);g.fill()};bar(1000,'#4a1420');bar(V.hp[i],'#fff3c9');const hc=f.hp<250?(V.t%20<10?'#ff5a3c':'#d8342c'):'#ffc928';bar(f.hp,hc);
  g.fillStyle='#ffffff40';const w=446*clamp(0,1,f.hp/1000);g.beginPath();g.moveTo(566-w,22);g.lineTo(566,22);g.lineTo(562,30);g.lineTo(562-w,30);g.fill();
  for(let r=0;r<2;r++){g.fillStyle='#14101c';g.beginPath();g.arc(536-r*32,74,13,0,7);g.fill();if(S.w[i]>r)star(536-r*32,75,12,'#ffc928')}
  /* super bar */
  const fu=f.m>=1000;g.fillStyle='#14101ce0';g.beginPath();g.moveTo(16,118);g.lineTo(376,118);g.lineTo(366,142);g.lineTo(16,142);g.fill();g.fillStyle=fu?(V.t%16<8?'#d9a6ff':'#9a45f0'):'#3d8bff';const mw=342*f.m/1000;g.beginPath();g.moveTo(21,122);g.lineTo(21+mw+4,122);g.lineTo(21+mw,138);g.lineTo(21,138);g.fill();
  if(f.s==='block'||f.g<60){g.fillStyle='#14101ce0';g.fillRect(16,146,200,11);g.fillStyle=f.g<35?'#ff5a3c':'#7fe0ff';g.fillRect(18,148,196*f.g/100,7)}g.restore();
  const L=i?1280:0,m=i?-1:1,al=i?'right':'left';txt(D[f.id].name,L+m*118,96,34,'#fff',al);if(fu)txt('Super ready!',L+m*388,141,25,'#e6c4ff',al);
  const nm=V.nm[i];if(nm&&V.t-nm.t<55)txt(nm.s,L+m*22,190,32,FX.EL[f.id][0],al);
  const c=V.cb[i];if(c&&V.t-c.t<75){const u=V.t-c.t,p=u<7?1+(7-u)*.09:1;txt(c.n+' hits!',L+m*24,262,54*p,'#ffc928',al);if(c.nm)txt(c.nm+'!',L+m*24,312,42*p,'#fff',al)}}
 const T=Math.ceil(S.T/60);g.fillStyle='#14101c';g.beginPath();g.moveTo(590,10);g.lineTo(690,10);g.lineTo(676,78);g.lineTo(604,78);g.fill();txt(G.tr?'∞':T,640,62,52,!G.tr&&T<=10?'#ff5a3c':'#fff','center',null);g.fillStyle='#fff9';g.fillRect(633,84,5,14);g.fillRect(642,84,5,14);
 if(V.nb&&V.t-V.nb.t<62){const n=V.nb,u=V.t-n.t,e=1-(1-Math.min(1,u/12))**3,f=D[el(n.i)],r=n.i;g.save();g.globalAlpha=Math.min(1,(62-u)/10);const x=r?1240+(1-e)*400:40-(1-e)*400;txt(f.name,x,560,88,'#fff',r?'right':'left');txt(f.city,x,606,34,'#ffc928',r?'right':'left');g.restore()}
 const q=V.msg;if(q&&V.t-q.t<q.l){const u=V.t-q.t,e=Math.min(1,u/7),s=(q.big?170:120)*(1+(1-e)*1.4);g.save();g.globalAlpha=e*Math.min(1,(q.l-u)/10);g.translate(640,q.big?330:360);g.transform(1,0,-.12,1,0,0);txt(q.s,0,s*.35,s,q.red?'#ff4a35':'#ffc928','center');g.restore()}
 if(V.wq&&V.t-V.wq.t>14){const w=V.wq.i,f=D[el(w)],e=1-(1-Math.min(1,(V.t-V.wq.t-14)/14))**3;g.save();g.translate(0,(1-e)*240);g.fillStyle='#14101ceb';g.beginPath();g.moveTo(150,560);g.lineTo(1150,540);g.lineTo(1130,652);g.lineTo(130,660);g.fill();txt(f.name+' wins!',200,600,38,'#ffc928','left',null);g.font=`600 27px ${BW}`;txt(f.say,200,638,27,'#fff','left',null,BW,600);g.restore()}
 if(G.net&&NET.wait>20)txt('Waiting for the other iPad',640,420,40,'#fff','center');g.restore()}
/* ---------- controls ---------- */
const keys=new Set(),held=new Map();const KM=[{KeyA:1,KeyD:2,KeyW:4,KeyS:8,KeyF:16,KeyG:32,KeyH:64,KeyR:128,KeyT:256},{ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyJ:16,KeyK:32,KeyL:64,KeyI:128,KeyO:256}];
const KT=[{KeyA:1,KeyD:2,KeyW:4,KeyS:8,KeyR:512,KeyT:1024,KeyY:2048,KeyF:4096,KeyG:8192,KeyH:16384},{ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyU:512,KeyI:1024,KeyO:2048,KeyJ:4096,KeyK:8192,KeyL:16384}];
const km=()=>SV.ct?KT:KM,sf=()=>SV.ct?32768:0;const kb=i=>{let b=0;for(const k of keys)b|=km()[i][k]||0;return b},tb=i=>{let b=0;for(const h of held.values())if(h.p===i)b|=h.b;return b};
const pads=i=>{try{const p=[...navigator.getGamepads()].filter(Boolean)[i];if(!p)return 0;const o=n=>p.buttons[n]?.pressed,[x=0,y=0]=p.axes;return(o(14)||x<-.5?1:0)|(o(15)||x>.5?2:0)|(o(12)||y<-.6?4:0)|(o(13)||y>.5?8:0)|(SV.ct?(o(2)?512:0)|(o(3)?1024:0)|(o(5)?2048:0)|(o(0)?4096:0)|(o(1)?8192:0)|(o(7)?16384:0):(o(2)?16:0)|(o(0)?32:0)|(o(1)||o(3)?64:0)|(o(4)||o(5)?128:0)|(o(6)||o(7)?256:0))}catch{return 0}};
/* a very quick tap still counts */
const qk=[0,0],tk=i=>{const b=qk[i];qk[i]=0;return b};
const one=()=>kb(0)|kb(1)|tb(0)|pads(0)|tk(0)|tk(1)|sf(),p1=()=>kb(0)|tb(0)|pads(0)|tk(0)|sf(),p2=()=>kb(1)|tb(1)|pads(1)|tk(1)|sf();
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(cur==='fight'&&$('#box').hidden){if(e.code==='Escape'||e.code==='KeyP'){pause();return}const Q=km();if(Q[0][e.code]||Q[1][e.code]){if(!e.repeat){keys.add(e.code);qk[0]|=Q[0][e.code]||0;qk[1]|=Q[1][e.code]||0}e.preventDefault()}}else if(e.code==='Escape'&&cur==='fight'&&paused&&!G?.net)resume()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();held.clear()});
let CT=[];const ctl=$('#ctl');
function layout(){const w=innerWidth,h=innerHeight,two=mode==='two',tc=touch,por=h>w;let sw,sh,x,y;const ins=k=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k))||0;
 const u=two?clamp(40,84,Math.min(w*.066,h*.115)):clamp(56,104,Math.min(w*(por?.16:.088),h*.17)),need=tc?(two?u*2.35:por?u*3.6:0):0;sw=Math.min(w,(h-need)*16/9);sh=sw*9/16;x=(w-sw)/2;y=tc&&h-sh>30?Math.min((h-sh)/2,por?h*.06:Math.max(0,h-sh-Math.max(need,(h-sh)))):(h-sh)/2;
 cv.style.cssText=`left:${x}px;top:${y}px;width:${sw}px;height:${sh}px`;const r=Math.min(2,devicePixelRatio||1),W=Math.min(1600,Math.round(sw*r));if(cv.width!==W){cv.width=W;cv.height=Math.round(W*9/16)}
 ctl.innerHTML='';CT=[];ctl.style.setProperty('--u',u+'px');const pz=$('#pz');pz.style.top=y+'px';if(!tc)return;
 const side=(p,L,Rr)=>{const bot=h-Math.max(12,h*.02)-(por?h*.05:0),R=u*(two?1.05:1.18),px=L+R+u*.14,py=bot-R,e=document.createElement('div');e.className='pad';e.style.cssText=`left:${px-R}px;top:${py-R}px;width:${R*2}px;height:${R*2}px`;e.innerHTML='<i class="l"></i><i class="r"></i><i class="u"></i><i class="d"></i><b></b>';ctl.append(e);CT.push({p,pad:1,x:px,y:py,r:R,e});
  const bx=(c,t,b,cx,cy,s=1)=>{const e=document.createElement('b');e.className=c;e.innerHTML=t.replace(' ','<br>');const q=u*s;e.style.cssText=`left:${cx-q/2}px;top:${cy-q/2}px;width:${q}px;height:${q}px`;ctl.append(e);CT.push({p,b,x:cx,y:cy,r:q/2,e})};const g=u*1.1,X=Rr-u*.62,Y=bot-u*.55;
  if(SV.ct){const v=g*1.02;['Light','Medium','Heavy'].forEach((n,j)=>{bx('p h'+j,n+' punch',512<<j,X-v*(2-j),Y-v-(j?u*.12:0));bx('k h'+j,n+' kick',4096<<j,X-v*(2-j),Y-(j?u*.12:0))});return}bx('o','Power',64,X,Y-g*.55,1.12);bx('k','Kick',32,X-g*1.08,Y);bx('p','Punch',16,X-g*1.08,Y-g);bx('b','Block',128,X-g*2.1,Y-g*.12,.92);bx('s','Super',256,X-g*2.1,Y-g*1.06,.92)};ctl.className='bts';
 if(two){side(0,8,w/2-10);side(1,w/2+10,w-8)}else side(0,Math.max(10,w*.012),w-Math.max(10,w*.012))}
const tch=(h,X,Y,down)=>{let c=h.c;if(down){let best=1e9;c=null;for(const q of CT){const d=Math.hypot(X-q.x,Y-q.y)/q.r;if(d<(q.pad?1.45:1.5)&&d<best){best=d;c=q}}h.c=c}else if(c&&!c.pad){for(const q of CT)if(!q.pad&&q.p===c.p&&Math.hypot(X-q.x,Y-q.y)<q.r)h.c=c=q}
 h.b=0;h.p=c?c.p:-1;if(!c)return;if(!c.pad){h.b=c.b;return}const dx=(X-c.x)/c.r,dy=(Y-c.y)/c.r;if(Math.hypot(dx,dy)<.2)return;const a=Math.abs(Math.atan2(dy,Math.abs(dx)))*57.3;if(a<62)h.b|=dx<0?1:2;if(a>34)h.b|=dy<0?4:8};
const lit=()=>{ctl.style.opacity=S&&(S.ph==='ko'&&S.pt>60||S.ph==='end')?.12:1;for(const c of CT){const on=tb(c.p);if(c.pad){const i=c.e.children;i[0].classList.toggle('on',!!(on&1));i[1].classList.toggle('on',!!(on&2));i[2].classList.toggle('on',!!(on&4));i[3].classList.toggle('on',!!(on&8));i[4].style.transform=`translate(${((on&2?1:0)-(on&1?1:0))*c.r*.32}px,${((on&8?1:0)-(on&4?1:0))*c.r*.32}px)`}else{c.e.classList.toggle('on',!!(on&c.b));if(c.b===256&&S)c.e.classList.toggle('rdy',S.F[G.net?NET.me:c.p].m>=1000)}}};setInterval(()=>{if(cur==='fight'&&S)lit()},120);
const fs=$('#fight');fs.addEventListener('pointerdown',e=>{if(e.target.closest('#pz,#tr button,#tro button')||e.pointerType==='mouse'&&!touch)return;SND.boot();const h={};held.set(e.pointerId,h);tch(h,e.clientX,e.clientY,true);if(h.p>=0)qk[h.p]|=h.b;lit();e.preventDefault()});addEventListener('pointermove',e=>{const h=held.get(e.pointerId);if(h){tch(h,e.clientX,e.clientY);lit()}});for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(held.delete(e.pointerId))lit()});
for(const k of['touchstart','touchmove'])fs.addEventListener(k,e=>{if(!e.target.closest('#pz,#tr button,#tro button'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>{if(cur==='fight')e.preventDefault()});
addEventListener('resize',()=>{if(cur==='fight'){layout();window.TR_SIZE?.()}});addEventListener('pointerdown',()=>SND.boot(),{capture:true});addEventListener('keydown',()=>SND.boot(),{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){SND.sleep(true);if(cur==='fight'&&S&&!G.net&&!paused)pause()}else{SND.sleep(false);NET.wake()}});
/* ---------- stop and list of moves ---------- */
const AR={2:'↓',3:'↘',6:'→',4:'←',1:'↙'},mo=q=>`<span class="mo">${[...q].map(x=>AR[x]).join(' ')}</span>`;
const LT={P:'Punch',K:'Kick',O:'Power',F:'Forward and Power',D:'Down and Power',S:'Super'},LS3={P:'Punch',K:'Kick',O:mo('236')+' Punch',F:mo('236')+' Kick',D:mo('623')+' Punch',S:mo('236236')+' Punch'};
const how1=k=>(SV.ct?LS3:LT)[k];
const list=id=>{const m=D[id].mv;return`<p><b>${D[id].name}</b></p><dl>${[['O',m[2]],['F',m[3]],['D',m[4]],['S',m[5]]].map(([a,b])=>`<dt>${how1(a)}</dt><dd>${b}</dd>`).join('')}</dl><p><b>Combos.</b> Tap the next button when the hit lands.</p><table>${CB[id].map(c=>`<tr><td><b>${c[0]}</b></td><td>${[...c[1]].map(how1).join(', ')}</td></tr>`).join('')}</table>${SV.ct?'<p>The arrows are for a fighter who looks to the right. Looking left, turn them around.</p>':''}`};
function pause(){if(!S||S.ph==='end')return;if(G.net){box('Stop playing?','<p>The fight will end for both of you.</p>',[['Keep playing',shut],['Stop',()=>NET.leave(),1]]);return}paused=true;held.clear();keys.clear();const two=mode==='two';box('Time out',list(el(0))+(two&&el(1)!==el(0)?list(el(1)):''),mode==='train'?[['Keep practicing',resume],['Pick another fighter',()=>{shut();stop();pick('train')},1],['Menu',menu,1]]:[['Keep playing',resume],['Menu',menu,1]])}
const resume=()=>{shut();paused=false;last=performance.now();acc=0};$('#pz').onclick=pause;
/* ---------- title ---------- */
function menu(){shut();NET.off();stop();mode='';show('title');$('#lv').textContent='Computer level: '+LV[SV.lv];$('#ct').textContent='Controls: '+(SV.ct?'standard':'simple');$('#snd').textContent='Sound: '+(SV.snd?'on':'off')}
const HOW0=()=>box('How to play',`<p>Win two rounds. Make the other fighter's yellow bar empty.</p><dl><dt>Move</dt><dd>Left and right. Up is jump. Down is duck.</dd><dt>Punch</dt><dd>Quick hit. Tap it again and again.</dd><dt>Kick</dt><dd>Slower, but longer and stronger.</dd><dt>Power</dt><dd>Your special power. Press Forward or Down with it for two more.</dd><dt>Block</dt><dd>Hold it to stay safe. It breaks if you hold it too long.</dd><dt>Super</dt><dd>It lights up when your blue bar is full.</dd></dl><p>To learn the moves and combos, tap Practice on the start screen. To see the list in a fight, tap the clock.</p><table><tr><td><b>Keyboard</b></td><td><b>Player 1</b></td><td><b>Player 2</b></td></tr><tr><td>Move</td><td>W A S D</td><td>Arrows</td></tr><tr><td>Punch, Kick, Power</td><td>F, G, H</td><td>J, K, L</td></tr><tr><td>Block, Super</td><td>R, T</td><td>I, O</td></tr></table>`,[['Got it',shut]]);
const HOW1=()=>box('Standard controls',`<p>Six buttons, like the classic arcade games. Three punches and three kicks.</p><dl><dt>Light</dt><dd>Very fast, but weak.</dd><dt>Medium</dt><dd>In the middle.</dd><dt>Heavy</dt><dd>Slow, but strong.</dd><dt>Block</dt><dd>Hold back, away from the other fighter.</dd><dt>Parry</dt><dd>Tap forward just before a hit. It stops the hit and doesn't hurt you.</dd><dt>Throw</dt><dd>Stand close and press light punch and light kick together. Hold back too for the back roll throw.</dd><dt>Own moves</dt><dd>Hold forward and press medium punch, or forward and medium kick. Every fighter has two different ones.</dd><dt>Leap attack</dt><dd>Press medium punch and medium kick together.</dd><dt>Taunt</dt><dd>Press heavy punch and heavy kick together. It fills your blue bar a little.</dd><dt>Duck and jump</dt><dd>All six buttons work there too.</dd><dt>Dash</dt><dd>Tap forward two times, or back two times.</dd><dt>${mo('236')}</dt><dd>Then a punch: your power.</dd><dt>${mo('236')}</dt><dd>Then a kick: your second power.</dd><dt>${mo('623')}</dt><dd>Then a punch: your third power. ${mo('214')} and a punch works too.</dd><dt>${mo('236236')}</dt><dd>Then a punch: your super, when the blue bar is full.</dd></dl><p>Slide your thumb around the pad for the arrows. They are for a fighter who looks to the right.</p><table><tr><td><b>Keyboard</b></td><td><b>Player 1</b></td><td><b>Player 2</b></td></tr><tr><td>Move</td><td>W A S D</td><td>Arrows</td></tr><tr><td>Punches</td><td>R, T, Y</td><td>U, I, O</td></tr><tr><td>Kicks</td><td>F, G, H</td><td>J, K, L</td></tr></table><p>When you play alone, you can use both sides.</p>`,[['Got it',shut]]);
const HOW=()=>SV.ct?HOW1():HOW0();
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;SND.play('ui');switch(b.dataset.go){case'menu':if(mode==='net')NET.leave();else menu();break;case'how':HOW();break;case'lv':SV.lv=(SV.lv+1)%3;save();$('#lv').textContent='Computer level: '+LV[SV.lv];break;case'ct':SV.ct=1-SV.ct;save();$('#ct').textContent='Controls: '+(SV.ct?'standard':'simple');break;case'snd':SV.snd=!SV.snd;SND.on=SV.snd;save();$('#snd').textContent='Sound: '+(SV.snd?'on':'off');break;case'story':if(SV.st&&D[SV.st.id])box('Story',`<p>${D[SV.st.id].name} is on fight ${SV.st.i+1} of 11.</p>`,[['Go on',()=>{shut();mode='story';next()}],['Start new',()=>{shut();pick('story')},1]]);else pick('story');break;case'net':NET.menu();break;default:pick(b.dataset.go)}});
/* ---------- pick your fighter ---------- */
let P=null;const ok=id=>!BOSS.includes(id)||SV.un.includes(id);
$('.tl').innerHTML=ORDER.map(id=>`<button data-f="${id}" aria-label="${D[id].name}"></button>`).join('');
function pick(m){mode=m;P={a:P?.a&&ok(P.a)?P.a:'dex',b:P?.b&&ok(P.b)?P.b:'hana',turn:m==='net'&&NET.me===1?'b':'a',ar:-1,rd:[false,false]};show('pick');$$('.tl button').forEach(b=>{b.style.backgroundImage=`url(art/t${C[b.dataset.f].n}.jpg)`;b.classList.toggle('lk',!ok(b.dataset.f))});$('#arena').hidden=m==='story'||m==='net';$('#go span').textContent=m==='net'?'Ready':m==='story'?'Start':m==='train'?'Practice':'Fight!';$('#go').disabled=false;
 const l=m==='two'?['Player 1','Player 2']:m==='net'?(NET.me?['Your friend','You']:['You','Your friend']):['You',m==='story'?'First fight':m==='train'?'Partner':'Computer'];$$('.sd .pl').forEach((e,i)=>e.textContent=l[i]);$$('.sd .ok').forEach(e=>e.textContent='');if(m==='story')P.b=route(P.a)[0];face('a');face('b');place();ask();SND.music(3)}
const ask=()=>{$('#ps').textContent=mode==='two'?`Player ${P.turn==='a'?1:2}, tap a fighter`:mode==='net'?'Tap a fighter, then tap Ready':mode==='story'?'Tap your fighter':P.turn==='a'?'Tap your fighter':mode==='train'?'Tap a partner':'Tap who you want to fight'};
const face=s=>{const id=P[s],e=$('.sd.'+s),v=e.querySelector('video'),i=e.querySelector('img'),n=C[id].n;if(e.dataset.n!==id){e.dataset.n=id;i.src=`art/h${n}.jpg`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;v.src=`art/v${n}.mp4`;e.querySelector('strong').textContent=D[id].name;e.querySelector('em').textContent=D[id].style+'. '+D[id].city}if(!calm)v.play().catch(()=>{});$$('.tl button').forEach(b=>{b.toggleAttribute('data-a',b.dataset.f===P.a);b.toggleAttribute('data-b',b.dataset.f===P.b&&mode!=='story')})};
const place=()=>$('#arena span').textContent=P.ar<0?'Any place':D[ORDER[P.ar]].home;
$('#arena').onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.play('ui');P.ar=(P.ar+1+(b===$('#arena').lastElementChild?1:12)+0)%13-1;place()};
$('.tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.f;if(!ok(id)){$('#ps').textContent='Beat '+D[id].name+' in the story to unlock';return}if(mode==='net'){if(P.rd[NET.me])return;P[NET.me?'b':'a']=id;face(NET.me?'b':'a');NET.send({t:'pick',id});SND.play('pick');return}SND.play('pick');P[P.turn]=id;if(mode==='story'){P.b=route(id)[0];face('b')}face(P.turn);if(mode!=='story')P.turn=P.turn==='a'?'b':'a';ask()};
$$('.sd').forEach((e,i)=>e.onclick=()=>{if(mode==='two'||mode==='cpu'||mode==='train'){P.turn=i?'b':'a';ask()}});
$('#go').onclick=()=>{SND.play('ui');if(mode==='net'){NET.ready();return}if(mode==='story'){SV.st={id:P.a,i:0};save();box('The story','<p>General Krieg has a secret glove. It can steal the power of any fighter in the world, and he wants them all.</p><p>So he started a big tournament with a ten million dollar prize. It is a trap.</p><p>Get on the jet, beat every fighter, and stop him.</p>',[['Let\'s go',()=>{shut();next()}]]);return}if(mode==='train'){TR.start(P.a,P.b,P.ar<0?ORDER[Math.random()*12|0]:ORDER[P.ar]);return}versus()};
const LVN=()=>[1.2,4.5,8][SV.lv];
function versus(){const bg=P.ar<0?ORDER[Math.random()*12|0]:ORDER[P.ar],a=P.a,b=P.b,two=mode==='two';fight({ids:[a,b],bg,ai:[null,two?null:LVN()],pl:two?[p1,p2]:[one],done:w=>{const t=two?`${D[[a,b][w]].name} wins!`:w?'You lost this one':'You win!';box(t,`<p>${D[[a,b][w]].say}</p>`,[['Fight again',()=>{shut();versus()}],['Pick again',()=>{shut();stop();pick(mode)}],['Menu',menu,1]])}})}
/* ---------- story ---------- */
const route=id=>{const s=ORDER.slice(0,8).filter(x=>x!==id),k=ORDER.indexOf(id);if(k<8)s.push(...s.splice(0,k%7));return[...s,...BOSS.filter(x=>x!==id)]};
let globe=null,flying=0;const loadGlobe=()=>window.SLGlobe?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='art/globe.js';s.onload=y;s.onerror=n;document.head.append(s)});
async function next(){const{id,i}=SV.st,r=route(id),o=r[i],from=i?r[i-1]:id;stop();show('fly');const F=$('#fly'),me=++flying;F.classList.remove('in');F.querySelector('.rt').textContent=`${D[from].city} → ${o==='krieg'?'A secret base in the ice':D[o].city}`;F.querySelector('.av>img').src=`art/${D[o].bg}.jpg`;F.querySelector('.fc').style.backgroundImage=`url(art/h${C[o].n}.jpg)`;F.querySelector('h2').textContent=o==='krieg'?'Krieg\'s secret base':D[o].city;F.querySelector('.tx p').textContent=`Fight ${i+1} of 11. ${i>6?'Boss: ':''}${D[o].name}, ${D[o].style}.`;
 sheet(o).catch(()=>{});sheet(id).catch(()=>{});const land=()=>{if(me!==flying||F.classList.contains('in'))return;F.classList.add('in');SND.play('pick');setTimeout(()=>{if(me===flying)globe?.run(false)},700)};F.querySelector('.sk').onclick=land;F.querySelector('.go').onclick=()=>{SND.play('ui');globe?.run(false);duel(id,o,i)};
 try{await loadGlobe();if(me!==flying)return;if(!globe){globe=SLGlobe(F.querySelector('canvas'),'art/',()=>next.land?.())}next.land=()=>setTimeout(land,350);globe.route(D[from].at,D[o].at);globe.size();globe.run(true);setTimeout(()=>{if(me===flying)globe.fly()},500)}catch{setTimeout(land,900)}}
function duel(id,o,i){const lv=[.2+i*.3,2+i*.5,4.5+i*.55][SV.lv];fight({ids:[id,o],bg:o,ai:[null,lv],pl:[one],done:w=>{if(w){box('So close!',`<p>${D[o].say}</p><p>You don't lose your place. Try again!</p>`,[['Try again',()=>{shut();duel(id,o,i)}],['Menu',menu,1]]);return}
  const nw=BOSS.includes(o)&&!SV.un.includes(o);if(nw)SV.un.push(o);if(i>=10){SV.st=null;save();box('You beat the game!',`<p>${D[id].end}</p>${nw?`<p><b>${D[o].name} is unlocked!</b> Now you can play as ${D[o].name}.</p>`:''}<p>Play the story again with another fighter to see a new ending.</p>`,[['Menu',menu]]);SND.play('combo');return}
  SV.st={id,i:i+1};save();box(nw?`${D[o].name} is unlocked!`:'You win!',nw?`<p>Now you can play as ${D[o].name} in every kind of fight.</p>`:`<p>${D[id].say}</p>`,[['Next fight',()=>{shut();next()}],['Menu',menu,1]]);if(nw)SND.play('combo')}})}
/* ---------- two iPads ---------- */
const NET=(()=>{const ROOM='street-legends-sampsod-',DL=5;let p=null,c=null,n={},beat=0,seen=0,tm=0,tries=0,role='',code='',shown=false;const N={me:0,wait:0};
const send=m=>{try{if(c&&c.open)c.send(m)}catch{}};N.send=send;
N.off=()=>{clearInterval(beat);clearTimeout(tm);const q=p;p=null;c=null;role='';if(q)setTimeout(()=>{try{q.destroy()}catch{}},300)};
N.wake=()=>{const q=p;if(role==='host'&&shown&&q&&!(c&&c.open)&&(q.disconnected||q.destroyed)){try{if(!q.destroyed){q.reconnect();return}}catch{}dial()}};
N.leave=()=>{send({t:'bye'});menu()};
const lib=()=>window.Peer?Promise.resolve():new Promise((y,x)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=y;s.onerror=x;document.head.append(s)});
const fail=t=>{N.off();if(cur!=='title'){menu()}box('Two iPads',`<p>${t}</p>`,[['Try again',N.menu],['Menu',menu,1]])};
N.menu=(v='')=>{if(typeof v!=='string')v='';box('Two players, two iPads','<p>One person makes a game and gets a code. The other person types the code.</p><p><label>Code<br><input inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Code"></label></p>',[['Make a game',host],['Join',()=>{const k=$('#box input').value.replace(/\D/g,'');if(k.length!==5){$('#box input').focus();return}join(k)}],['Back',shut,1]]);$('#box input').value=v};
async function go(r,k){N.off();role=r;code=k;tries=0;shown=false;try{await lib()}catch{return fail('Could not connect. Check the internet and try again.')}if(role===r)dial()}
function dial(){const q=p=role==='host'?new Peer(ROOM+code,window.SL_PEER):new Peer(window.SL_PEER);
 q.on('open',()=>{if(p!==q)return;tries=0;if(role==='host'){if(shown||(c&&c.open))return;shown=true;const u=location.href.split('#')[0]+'#'+code;box('Your code',`<p class="big">${code}</p><p>On the other iPad, open Street Legends and tap <b>Two players, two iPads</b>. Type this code and tap <b>Join</b>.</p><p>Waiting for the other player.</p>`,[['Send link',async()=>{try{if(navigator.share)await navigator.share({title:'Street Legends',text:'Fight me in Street Legends',url:u});else await navigator.clipboard.writeText(u)}catch{}}],['Cancel',menu,1]])}else call()});
 q.on('connection',x=>{if(p!==q||role!=='host')return;if(c&&c.open){x.on('open',()=>{x.send({t:'full'});setTimeout(()=>x.close(),500)});return}take(x)});
 const redo=ms=>{clearTimeout(tm);tm=setTimeout(()=>{if(p!==q||(c&&c.open))return;try{if(!q.destroyed&&q.disconnected&&q.id){q.reconnect();redo(5000);return}if(!q.destroyed&&q.open)return;q.destroy()}catch{}dial()},ms)};
 q.on('disconnected',()=>{if(p===q&&role==='host'&&shown&&!(c&&c.open))redo(700)});
 q.on('error',e=>{if(p!==q||(c&&c.open))return;if(role==='host'&&shown){redo(e.type==='unavailable-id'?3000:1500);return}if(e.type==='unavailable-id'){q.destroy();code=mk();setTimeout(dial,150);return}if(++tries>(e.type==='peer-unavailable'?6:3))return fail(e.type==='peer-unavailable'?'No game found with that code. Check the numbers and try again.':'Could not connect. Two iPads need the internet, and this works in the Game Center.');clearTimeout(tm);tm=setTimeout(()=>{if(p!==q)return;if(e.type==='peer-unavailable')call();else{try{q.destroy()}catch{}dial()}},1300)})}
const mk=()=>String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);
const host=()=>{box('Getting your code','<p>One moment.</p>',[['Cancel',menu,1]]);go('host',mk())},join=k=>{box('Joining','<p>Looking for the game.</p>',[['Cancel',menu,1]]);go('guest',k)};N.join=join;
const call=()=>take(p.connect(ROOM+code,{reliable:true,serialization:'json'}));
function take(x){c=x;x.on('open',()=>{if(c!==x)return;seen=Date.now();N.me=role==='host'?0:1;clearInterval(beat);beat=setInterval(()=>{send({t:'hi'});if(Date.now()-seen>9000)gone('The connection was lost.')},2000);send({t:'v',v:2,un:SV.un});shut();pick('net')});x.on('data',m=>{if(c===x){seen=Date.now();hear(m)}});x.on('close',()=>{if(c===x)gone('The other player left.')})}
const gone=t=>{if(!role)return;N.off();stop();box('The game ended',`<p>${t}</p>`,[['Menu',menu]])};
N.ready=()=>{if(P.rd[N.me])return;P.rd[N.me]=true;$$('.sd .ok')[N.me].textContent='Ready!';$('#go').disabled=true;$('#ps').textContent='Waiting for your friend';send({t:'rdy',id:P[N.me?'b':'a']});start()};
const start=()=>{if(role==='host'&&P.rd[0]&&P.rd[1]){const m={t:'go',ids:[P.a,P.b],bg:ORDER[Math.random()*12|0],seed:Math.random()*1e9|0};send(m);fire(m)}};
const fire=m=>{shut();N.lastGo=m;n={f:0,in:[{},{}],h:{},up:false,peer:false};N.go=false;for(let i=0;i<DL;i++)n.in[0][i]=n.in[1][i]=0;n.s=DL;fight({ids:m.ids,bg:m.bg,seed:m.seed,net:1,done:w=>{N.again=[false,false];const i=w===N.me;box(i?'You win!':'Your friend wins!',`<p>${D[m.ids[w]].say}</p><p id="rq"></p>`,[['Fight again',()=>{N.again[N.me]=true;send({t:'again'});$('#rq').textContent='Waiting for your friend';re()}],['Pick again',()=>{send({t:'repick'});shut();stop();pick('net')}],['Stop',N.leave,1]]);if(n.wants){N.again[1-N.me]=true;$('#rq').textContent='Your friend wants to fight again!'}}})};
const re=()=>{if(role==='host'&&N.again[0]&&N.again[1]){const m={...N.lastGo,seed:Math.random()*1e9|0,bg:ORDER[Math.random()*12|0]};send(m);fire(m)}};
/* both iPads must have their pictures before the first frame */
N.begin=()=>{n.up=true;send({t:'up'})};
N.get=()=>{const o=1-N.me;while(n.s<=n.f+DL){n.in[N.me][n.s]=one();send({t:'i',f:n.s,b:n.in[N.me][n.s]});n.s++}if(!n.peer||n.in[o][n.f]===undefined){N.wait++;return null}N.wait=0;return[n.in[0][n.f],n.in[1][n.f]]};
const hash=()=>{let h=0;for(const a of S.F)h=(h*31+Math.round(a.x*8)+a.hp*7+Math.round(a.y*4)+a.m*3|0)|0;return h};
N.after=()=>{delete n.in[0][n.f-900];delete n.in[1][n.f-900];n.f++;if(n.f%120===0){n.h[n.f]=hash();if(role==='host')send({t:'h',f:n.f,h:n.h[n.f]});else chk()}};
const chk=()=>{const q=n.hh;if(q&&n.h[q.f]!==undefined&&n.h[q.f]!==q.h){send({t:'fix'})}if(q&&n.h[q.f]!==undefined)n.hh=null};
const good=id=>ORDER.includes(id);
function hear(m){if(!m||typeof m!=='object')return;switch(m.t){case'v':if(m.v!==2)fail('Refresh the page on both iPads, then try again.');break;case'full':fail('That game already has two players.');break;case'bye':gone('The other player left.');break;
 case'pick':case'rdy':if(!good(m.id)||cur!=='pick')break;P[N.me?'a':'b']=m.id;face(N.me?'a':'b');if(m.t==='rdy'){P.rd[1-N.me]=true;$$('.sd .ok')[1-N.me].textContent='Ready!';start()}break;
 case'go':if(role==='guest'&&Array.isArray(m.ids)&&m.ids.every(good)&&good(m.bg)&&Number.isInteger(m.seed))fire(m);break;case'up':n.peer=true;break;
 case'i':if(Number.isInteger(m.f)&&Number.isInteger(m.b)&&n.in&&m.f>=n.f-5&&m.f<n.f+2000)n.in[1-N.me][m.f]=m.b&65535;break;
 case'again':n.wants=true;if(N.again){N.again[1-N.me]=true;const q=$('#rq');if(q&&!N.again[N.me])q.textContent='Your friend wants to fight again!';re()}break;case'repick':if(S||cur==='fight'){shut();stop();pick('net')}break;
 case'h':if(role==='guest'){n.hh=m;chk()}break;case'fix':if(role==='host'&&S)send({t:'st',f:n.f,s:S});break;case'st':if(role==='guest'&&S&&m.s?.F?.length===2){S=m.s;n.f=m.f;n.h={};n.hh=null}break}}
return N})();
const hm=location.hash.match(/^#(\d{5})$/);menu();if(/family-games|games/.test(location.pathname))$('#home').hidden=false;if(hm){history.replaceState(null,'',location.pathname+location.search);NET.join(hm[1])}
if('serviceWorker'in navigator&&location.protocol==='https:'&&/family-games/.test(location.pathname))navigator.serviceWorker.register('sw.js').catch(()=>{});
