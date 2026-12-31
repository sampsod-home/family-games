import * as T from './three.js';
import R from './rapier.js';
import PILE from './pile.js';
/* Bounty Drop: a token shooter and pusher machine.
   Shoot tokens at the claws, land prizes on the dial, shoot the ball, spin the drum, tip it over for the super spin. */
const $=q=>document.querySelector(q),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=a=>a[Math.random()*a.length|0],mod=(a,n)=>((a%n)+n)%n;
const weigh=w=>{let r=Math.random()*w.reduce((a,b)=>a+b);const i=w.findIndex(v=>(r-=v)<0);return i<0?w.length-1:i};
const NAMES=['Gantry','Spanner','The Long Tow','Madam Static','The Boiler Brothers','Old Ninety','Vesper Quill','Dustport','The Glasswing'];
const ROLE=['Bounty hunter','Sidekick','Salvage tug','Wanted: crime boss','Wanted: scrap pirates','Wanted: void diver','Rival hunter','Home port','Beast of the belt'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- save ---------- */
const read=k=>{try{return JSON.parse(localStorage[k]||'null')}catch(e){return null}};
const OLD=read('bountyrun'),SD=read('bountydrop2')||(OLD?{plays:OLD.bank,tix:Math.round((OLD.pts||0)/10),cards:OLD.cards,sets:OLD.sets,mute:OLD.mute}:{});
const S={plays:Math.max(SD.plays??60,30),tix:SD.tix||0,cards:SD.cards||Array(9).fill(0),sets:SD.sets||0,lamps:SD.lamps||0,side:SD.side||0,
 nc:SD.nc||0,nb:SD.nb||0,ct:SD.ct||0,idle:9, // tokens played since the last card and ball, and seconds of play since the last card
 q:0,qt:0,tk:0,tkt:0,        // tokens and tickets waiting to be paid out, as shown on the red displays
 wa:0,t:0,ph:0,park:true,cool:0,regen:0,kick:0,ring:0,half:0,
 mode:'play',todo:[],party:null,held:false,bt:3,bonus:false,
 dial:{pos:0,q:0,on:false,a:0,b:0,t:0,d:1,flash:0,at:0},
 ball:{k:0,kt:0,on:false,hold:false,p:0,ht:0,fly:null,rows:[]},
 drum:{th:0,from:0,to:0,t:0,d:1,i:0,on:false,wait:0},wheel:{th:0,from:0,to:0,t:0,d:1,i:0,on:false,wait:0},tilt:0};
let mute=!!SD.mute,live=false;
const save=()=>{try{localStorage.bountydrop2=JSON.stringify({plays:S.plays,tix:S.tix,cards:S.cards,sets:S.sets,lamps:S.lamps,side:S.side,nc:S.nc,nb:S.nb,ct:S.ct,mute})}catch(e){}};

/* ---------- sound ---------- */
let ac;
const snd=(f,f2,d,type='sine',v=.07,at=0)=>{if(mute||!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const tune=(a,gap=.1)=>a.forEach((f,i)=>{snd(f,f,.28,'triangle',.08,i*gap);snd(f*2,f*2,.16,'sine',.03,i*gap)});
let lc=0;const clink=(v=.035)=>{const n=performance.now();if(n-lc<38)return;lc=n;const f=rnd(2300,3600);snd(f,f*.985,.16,'sine',v);snd(f*1.51,f*1.5,.1,'sine',v*.6);snd(f*2.4,f*2.38,.05,'triangle',v*.4)};
const wake=()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)}catch(e){}if(ac&&ac.state!=='running')ac.resume()};

/* ---------- canvas helpers ---------- */
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'));return c};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const DF='"Big Shoulders Display",Impact,sans-serif',HF='Montserrat,"Arial Black",Arial,sans-serif',NF='"Russo One",Impact,sans-serif';
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
function cover(x,i,X,Y,W,H,fy=.5){const k=Math.max(W/i.width,H/i.height),w=W/k,h=H/k;x.drawImage(i,(i.width-w)/2,(i.height-h)*fy,w,h,X,Y,W,H)}
// chunky outlined sign lettering: strokes run from the outside in, as [colour,width]
function word(x,s,cx,cy,z,fill,strokes=[],font=HF,max=1e9){x.save();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';do{x.font=`${font===HF?900:400} ${z}px ${font}`;z-=2}while(x.measureText(s).width>max&&z>8);for(const[c,w]of strokes){x.strokeStyle=c;x.lineWidth=w;x.strokeText(s,cx,cy)}x.fillStyle=fill;x.fillText(s,cx,cy);x.restore()}
const rr=(x,X,Y,W,H,r,f,s,w)=>{x.beginPath();x.roundRect(X,Y,W,H,r);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w||4;x.stroke()}};
const lin=(x,x0,y0,x1,y1,...c)=>{const g=x.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
const rad=(x,cx,cy,r,...c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
const SIDE=[{name:'Blue',main:'#2f7bff',deep:'#123a9c',dark:'#0d2f33',mid:'#1c5a50',tag:'#1f6f8c',big:'#2b2fae',line:'#7fd0ff',ring:'#3f86ff'},
 {name:'Red',main:'#ff4a35',deep:'#9c1a18',dark:'#2c0b1a',mid:'#6b1626',tag:'#b0202c',big:'#c8342a',line:'#ffc0a0',ring:'#ff4a6a'}];

/* ---------- start ---------- */
const fonts=document.fonts?Promise.race([Promise.all(['800 40px "Big Shoulders Display"','700 20px Barlow','900 40px Montserrat','400 40px "Russo One"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):0;
const [IM]=await Promise.all([Promise.all([...NAMES.map((_,i)=>`c${i}.jpg`),'desert.jpg','side-blue.jpg','side-red.jpg','guard.webp','helm.webp','burst.jpg'].map(img)),R.init(),fonts]);
const ART={bg:IM[9],center:[IM[10],IM[11]],guard:IM[12],helm:IM[13],burst:IM[14]};
const cardArt=NAMES.map((n,i)=>cnv(480,640,x=>{const rare=i===0;x.fillStyle=rare?'#d98a34':'#0d0f13';x.fillRect(0,0,480,640);x.save();x.beginPath();x.roundRect(12,12,456,616,16);x.clip();cover(x,IM[i],12,12,456,616,.3);const g=x.createLinearGradient(0,400,0,628);g.addColorStop(0,'rgba(8,9,12,0)');g.addColorStop(.6,'rgba(8,9,12,.82)');g.addColorStop(1,'rgba(8,9,12,.96)');x.fillStyle=g;x.fillRect(0,400,480,240);x.restore();
 x.fillStyle='#ffb95a';x.font='700 24px Barlow,sans-serif';x.fillText(ROLE[i]+(rare?'  (rare)':''),32,548);x.fillStyle='#fff';let z=62;do{x.font=`800 ${z}px ${DF}`;z-=2}while(x.measureText(n).width>360);x.fillText(n,32,602);x.fillStyle='#cfc9bd';x.font='700 22px Barlow,sans-serif';x.textAlign='right';x.fillText(i+1+'/9',450,602)}));
const ren=new T.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene;sc.background=new T.Color('#05060b');const cam=new T.PerspectiveCamera(34,1,1,90);
{const e=new T.Scene,b=(x,y,z,w,h,d,c,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};
 e.background=new T.Color('#141a26');b(0,9,0,9,.2,1.2,'#ffffff',15);b(0,9,5,9,.2,.6,'#e8efff',10);b(-9,3,0,.2,7,1.2,'#9db8ff',8);b(9,3,0,.2,7,1.2,'#b58cff',7);b(0,4,-9,12,5,.2,'#ffe2a8',2);b(-6,2,9,3,5,.2,'#5570a8',3);b(6,4,9,2,2,.2,'#ffffff',6);b(0,-6,0,30,.2,30,'#1a1a20',1);
 const p=new T.PMREMGenerator(ren);sc.environment=p.fromScene(e,.02).texture;sc.environmentIntensity=1.1}
const std=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
const brush=tex(cnv(256,256,x=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'60,60,60'},${Math.random()*.16})`;x.fillRect(Math.random()*256,Math.random()*256,rnd(30,200),1)}}),false);brush.wrapS=brush.wrapT=T.RepeatWrapping;brush.repeat.set(2,2);
const steel=std('#b9bec6',1,.36,{roughnessMap:brush}),dark=std('#1a1d26',.6,.45),black=std('#0a0b10',.4,.6),gold=std('#d9a648',.35,.5),navy=std('#1b2a78',.3,.4);
const flat=(c,i=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:false});
const glow=(c,i=2.4)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});
const clear=(c,o)=>new T.MeshPhysicalMaterial({color:c,metalness:0,roughness:.06,transparent:true,opacity:o,envMapIntensity:2,side:T.DoubleSide,depthWrite:false});
function box(w,h,d,m,x,y,z,o={}){const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=o.cast!==false;b.receiveShadow=true;if(o.rx)b.rotation.x=o.rx;if(o.ry)b.rotation.y=o.ry;if(o.rz)b.rotation.z=o.rz;(o.p||sc).add(b);return b}
// a printed sign on a flat panel. redraw() repaints it only when its key changes
function sign(w,h,cw,ch,draw,x,y,z,o={}){const c=cnv(cw,ch),t=tex(c),m=new T.Mesh(o.geo||new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:o.clear!==false,alphaTest:o.cut||0}));m.position.set(x,y,z);if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;(o.p||sc).add(m);if(o.order)m.renderOrder=o.order;
 m.redraw=(key='',...a)=>{if(m.key===key)return;m.key=key;const g=c.getContext('2d');g.clearRect(0,0,cw,ch);draw(g,...a);t.needsUpdate=true};if(!o.wait)m.redraw('first');return m}

/* ---------- physics world ---------- */
const W=new R.World({x:0,y:-26,z:0});W.timestep=1/60;
const fixed=(hx,hy,hz,x,y,z,o={})=>{const d=R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(o.f??.25).setRestitution(.12);if(o.rx)d.setRotation({x:Math.sin(o.rx/2),y:0,z:0,w:Math.cos(o.rx/2)});return W.createCollider(d)};
const HX=4.5,EDGE=3,ZB=-4.2;
fixed(HX,.5,3.6,0,-.5,EDGE-3.6);fixed(7,8,.5,0,7,ZB-.5);
for(const s of[-1,1]){fixed(.5,4,2.95,s*(HX+.5),3.4,ZB+2.95);fixed(.3,6,5,s*6,0,2.5)}
fixed(6,.1,1.6,0,-1.75,4.25,{rx:.62,f:.06});fixed(6,2,.2,0,-1.5,5.7);fixed(7,6,.1,0,6,5.2);
fixed(HX,.05,.05,0,.05,EDGE-.05,{f:.1});const PH=.35,PD=2.6;const pusher=W.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,PH,-5));W.createCollider(R.ColliderDesc.cuboid(HX-.03,PH,PD).setFriction(.45),pusher);
const front=()=>pusher.translation().z+PD;
const CR=.47,CH=.065,coins=[],cards=[],fly=[];
function coin(x,y,z,q,v,k){const b=W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(q||{x:0,y:0,z:0,w:1}).setLinearDamping(.12).setAngularDamping(.5));W.createCollider(R.ColliderDesc.cylinder(CH,CR).setFriction(.22).setRestitution(.18).setDensity(2),b);if(v)b.setLinvel(v,true);const c={b,k:(k??(Math.random()*20|0))%3===1&&Math.random()<.5?1:(Math.random()<.12?2:0),out:0};coins.push(c);return c}
function dropCoin(x,y=3.2,vx=0,vy=0){const a=rnd(-.4,.4),q=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2+a,0,rnd(-.3,.3)));const c=coin(x,y,-3.35,q,{x:vx,y:vy,z:rnd(.1,.6)});c.b.setAngvel({x:rnd(-3,3),y:rnd(-2,2),z:rnd(-3,3)},true)}

/* ---------- cabinet ---------- */
box(HX*2,.5,7.2,steel,0,-.25,EDGE-3.6);box(HX*2+.1,.7,.1,steel,0,-.25,EDGE+.03);
const pm=box(HX*2-.06,PH*2,PD*2,steel,0,PH,-5);
box(12,.2,3.2,std('#3a3f4c',.9,.5,{roughnessMap:brush}),0,-1.85,4.25,{rx:.62});
const glass=clear('#d5e4ff',.12);
const strips=[];
for(const s of[-1,1]){box(.16,1.1,5.8,steel,s*(HX+.12),.3,ZB+2.9);const g=box(.06,1.3,5.6,glass,s*(HX+.1),1.45,ZB+2.9,{cast:false});g.receiveShadow=false;
 box(1.1,.2,4,black,s*(HX+.75),-1.7,2.9);
 const wall=new T.Group;wall.position.set(s*5.75,0,ZB-.2);wall.rotation.y=s*.34;sc.add(wall);box(.3,20,6.6,black,s*.17,5.6,3.3,{p:wall});
 const a=new T.Mesh(new T.PlaneGeometry(4.4,8.2),new T.MeshBasicMaterial({map:tex(cnv(512,954,x=>cover(x,ART.burst,0,0,512,954))),toneMapped:false}));a.material.color.setScalar(.8);a.position.set(-s*.02,5.6,3.1);a.rotation.y=-s*Math.PI/2;wall.add(a);
 for(const z of[.3,5.75]){const l=new T.Mesh(new T.BoxGeometry(.09,13,.09),glow('#5a6bff',2.6));l.position.set(-s*.06,6.6,z);wall.add(l);strips.push(l)}}
// painted back wall: mint sky down to golden sand, with the bounty hunter looking on
const back=new T.Mesh(new T.PlaneGeometry(11.8,13),new T.MeshBasicMaterial({toneMapped:false,map:tex(cnv(1024,1128,x=>{cover(x,ART.bg,0,0,1024,1128);x.globalAlpha=.62;const g=ART.guard,h=1500,w=h*g.width/g.height;x.save();x.beginPath();x.rect(0,230,400,560);x.clip();x.drawImage(g,-395,330,w,h);x.restore();x.globalAlpha=1;x.fillStyle=lin(x,0,560,0,800,'rgba(240,200,120,0)','rgba(236,188,96,.95)');x.fillRect(0,560,420,240);x.fillStyle=lin(x,0,430,0,1128,'rgba(226,160,50,0)','rgba(226,160,50,.6)','rgba(214,140,30,.75)');x.fillRect(0,430,1024,698);x.fillStyle=lin(x,0,0,0,430,'rgba(90,170,150,.35)','rgba(90,170,150,0)');x.fillRect(0,0,1024,430)}))}));back.position.set(0,5.9,ZB-.05);sc.add(back);
box(11.4,.4,.5,gold,0,.94,ZB-.18);box(11.8,.5,.4,black,0,12.45,ZB+.1);
box(1.2,.06,1.5,gold,3.9,1.25,-3.4,{rx:.5});
for(const y of[11.9])for(let i=0;i<2;i++)box(2.4,.05,.05,flat('#fff',1),-3+i*6,y,ZB+.02,{cast:false});

/* ---------- header: the three games ---------- */
const FACE=[['30','Tokens','tok',30],['PARTY','TIME x5','party',5],['35','Tokens','tok',35],['20','Tickets','tix',20],['25','Tokens','tok',25],['SUPER','SPIN','super',0],['20','Tokens','tok',20],['30','Tickets','tix',30]];
const WEDGE=[['PARTY TIME','x10','party',10],['100','Tickets','tix',100],['500','Tickets','tix',500],['200','Tickets','tix',200],['1000','Tickets','tix',1000],['100','Tickets','tix',100],['400','Tickets','tix',400],['200','Tickets','tix',200]];
function face(x,f,W,H){const k=f[2],red=k==='party'||k==='super',c=red?['#ff7a3a','#a01422','#2c0610']:k==='tok'?['#fff25a','#a08a08','#241f04']:['#4ff2c8','#147a70','#0a2a40'];x.fillStyle=c[2];x.fillRect(0,0,W,H);x.fillStyle=rad(x,W/2,H*.42,W*.62,c[0],c[1],c[2]);x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=2;for(let i=1;i<12;i++){x.beginPath();x.moveTo(W*i/12,0);x.lineTo(W*i/12,H);x.moveTo(0,H*i/12);x.lineTo(W,H*i/12);x.stroke()}
 x.fillStyle=c[0];x.beginPath();x.moveTo(W/2,H*.08);x.lineTo(W*.64,H*.3);x.lineTo(W*.36,H*.3);x.fill();
 rr(x,W*.08,H*.08,W*.84,H*.84,6,null,'#fff',W*.018);x.fillStyle=red?'#ffe23a':'#ff3a2a';for(const[a,b,r]of[[.17,.17,.78],[.83,.17,2.35],[.17,.83,-.78],[.83,.83,-2.35]]){x.save();x.translate(W*a,H*b);x.rotate(r);x.beginPath();x.moveTo(W*.05,0);x.lineTo(-W*.03,-W*.025);x.lineTo(-W*.03,W*.025);x.fill();x.restore()}
 if(red){word(x,f[0],W/2,H*.4,W*.25,'#ffe92e',[['#5a0a12',W*.07]],NF,W*.74);word(x,f[1],W/2,H*.64,W*.22,'#ffe92e',[['#5a0a12',W*.07]],NF,W*.74)}
 else{word(x,f[0],W/2,H*.45,W*.46,'#fff',[[k==='tix'?'#d0202c':'#2b2f38',W*.06]],NF);word(x,f[1],W/2,H*.75,W*.15,'#fff',[['#2b2f38',W*.045]])}}
function disc(x,Z){const c=Z/2;x.translate(c,c);const oct=(r,o=Math.PI/8)=>{x.beginPath();for(let i=0;i<8;i++)x.lineTo(Math.cos(i*TAU/8+o)*r,Math.sin(i*TAU/8+o)*r);x.closePath()};oct(c);x.fillStyle='#2a2fa0';x.fill();
 WEDGE.forEach((w,i)=>{x.save();x.rotate(i*TAU/8);const y0=-c*.4,y1=-c*.86,a=c*.115,b=c*.3,go=w[3]===1000||w[2]==='party';x.beginPath();x.moveTo(-a,y0);x.lineTo(-b,y1);x.lineTo(b,y1);x.lineTo(a,y0);x.closePath();x.fillStyle=go?lin(x,0,y1,0,y0,'#fff7a0','#c79c10'):lin(x,0,y1,0,y0,'#f4f8ff','#8fa6c8');x.fill();x.strokeStyle='#12166a';x.lineWidth=c*.018;x.stroke();
  if(w[2]==='party'){word(x,'PARTY',0,-c*.75,c*.13,'#ffe92e',[['#3a2a06',c*.035]],NF);word(x,'TIME',0,-c*.63,c*.12,'#ffe92e',[['#3a2a06',c*.035]],NF);word(x,'x10',0,-c*.51,c*.12,'#fff',[['#c01c28',c*.035]],NF)}else{word(x,w[0],0,-c*.7,c*.21,go?'#ffe92e':'#fff',[['#20242e',c*.04]],NF,c*.5);word(x,'TICKETS',0,-c*.54,c*.07,'#fff',[['#20242e',c*.022]])}x.restore()});
 oct(c*.37);x.fillStyle=rad(x,0,0,c*.37,'#3b46c8','#151a66');x.fill();x.strokeStyle='rgba(140,170,255,.35)';x.lineWidth=2;for(let i=-5;i<6;i++){x.beginPath();x.moveTo(i*c*.06,-c*.32);x.lineTo(i*c*.06,c*.32);x.moveTo(-c*.32,i*c*.06);x.lineTo(c*.32,i*c*.06);x.stroke()}x.fillStyle='#e8ecf5';x.beginPath();x.arc(0,0,c*.03,0,TAU);x.fill();oct(c*.985);x.strokeStyle='#5a66e8';x.lineWidth=c*.03;x.stroke()}
const head=sign(10.7,1.65,2048,314,(x)=>{const P=[['#f59a5c','#ffb27a'],['#7ecb52','#a7e070'],['#3c8df0','#6ab4ff']];P.forEach((p,i)=>{x.fillStyle=lin(x,0,0,0,314,p[1],p[0]);x.fillRect(i*683,0,675,314)});
 const cap=(n,a,b,X)=>{word(x,n,X-6,190,140,'#fff',[['#c03050',16]]);word(x,a,X+175,130,54,'#fff',[['#c03050',12]],HF,250);word(x,b,X+175,205,54,'#fff',[['#c03050',12]],HF,250)};
 // 1: ball shoot
 x.save();x.translate(125,150);x.rotate(-.25);rr(x,-95,-80,190,120,14,'#1a4a86','#e8f34a',7);word(x,'BALL',0,-44,48,'#fff',[['#1a1a2a',12]]);word(x,'SHOOT',0,8,48,'#fff',[['#1a1a2a',12]]);x.restore();rr(x,130,150,110,86,10,'#8d88b8','#ffe08a',7);rr(x,164,170,44,34,4,'#4a0a10','#222',4);x.fillStyle='#ffe08a';x.fillRect(174,236,22,48);cap('1','BALL SHOOT','GAME',300);
 // 2: bonus spin
 x.save();x.translate(705,46);face2(x,FACE[5],120,150);x.translate(122,0);face2(x,FACE[0],120,150);x.restore();rr(x,705,214,242,62,8,'#1e6a2a','#d8ffd0',5);word(x,'BONUS SPIN',826,246,34,'#fff',[['#c03050',8]]);cap('2','BONUS SPIN','GAME',1000);
 // 3: super spin
 x.save();x.translate(1390,18);x.drawImage(DISC,0,0,278,278);x.restore();cap('3','SUPER SPIN','GAME',1712)},0,13.35,-2.2,{rx:.06,clear:false,wait:true});
function face2(x,f,w,h){x.save();x.beginPath();x.rect(0,0,w,h);x.clip();face(x,f,w,h);x.restore()}
const DISC=cnv(1024,1024,x=>disc(x,1024));head.redraw('go');
box(11.8,2.1,.3,black,0,13.35,-2.4,{rx:.06});box(11.8,.3,2.4,black,0,12.35,-3.3);

/* ---------- the claw wheel and prize dial ---------- */
const CLAW=.15,DX=-.45,WY=5,N=10,WR=2.62,WZ=-3.85;
const ringM=new T.MeshBasicMaterial({color:'#3f86ff',transparent:true,opacity:.95,toneMapped:false});const ringG=new T.Mesh(new T.RingGeometry(1.7,2.3,72),ringM);ringG.position.set(DX,WY,ZB+.06);sc.add(ringG);
const halo=new T.Mesh(new T.PlaneGeometry(7.4,7.4),new T.MeshBasicMaterial({map:tex(cnv(256,256,x=>{x.fillStyle=rad(x,128,128,128,'rgba(255,255,255,1)','rgba(255,255,255,.9)','rgba(255,255,255,.35)','rgba(255,255,255,0)');x.fillRect(0,0,256,256)})),transparent:true,depthWrite:false,toneMapped:false,opacity:.5}));halo.position.set(DX,WY,ZB+.03);sc.add(halo);
const wheel=new T.Group;wheel.position.set(DX,WY,WZ);sc.add(wheel);
{const q=new T.Mesh(new T.RingGeometry(1.8,2.28,72),clear('#cfe0ff',.22));wheel.add(q)}
const clawM=[];
{const sh=new T.Shape;[[-.2,-.62],[-.27,.08],[-.52,0],[-.44,.24],[-.52,.5],[-.25,.4],[0,.56],[.25,.4],[.52,.5],[.44,.24],[.52,0],[.27,.08],[.2,-.62]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const g=new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2});
 const m=new T.MeshStandardMaterial({color:'#2f7bff',roughness:.5,metalness:0,envMapIntensity:.12,emissive:'#2f7bff',emissiveIntensity:.4});clawM.push(m);
 const ht=tex(cnv(256,256,x=>x.drawImage(ART.helm,8,8,240,240))),hm=new T.MeshBasicMaterial({map:ht,transparent:true,opacity:.42,toneMapped:false,depthWrite:false});
 const net=tex(cnv(256,160,x=>{x.fillStyle='rgba(225,236,255,.2)';x.fillRect(12,12,232,136);x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=3;for(let i=0;i<=9;i++){x.beginPath();x.moveTo(12+i*25.7,12);x.lineTo(40+i*19.5,148);x.stroke()}for(let i=0;i<=5;i++){x.beginPath();x.moveTo(12+i*5,12+i*27);x.lineTo(244-i*5,12+i*27);x.stroke()}x.lineWidth=9;x.strokeStyle='#fff';x.strokeRect(12,12,232,30)})),nm=new T.MeshBasicMaterial({map:net,transparent:true,toneMapped:false,depthWrite:false,opacity:.12});
 for(let i=0;i<N;i++){const a=i*TAU/N,c=new T.Group;const b=new T.Mesh(g,m);b.castShadow=true;c.add(b);const h=new T.Mesh(new T.PlaneGeometry(.62,.62),hm);h.position.set(0,.24,.14);c.add(h);c.position.set(Math.cos(a)*(WR-.22),Math.sin(a)*(WR-.22),0);c.rotation.z=a-Math.PI/2;c.scale.x=.78;wheel.add(c);
  const e=a+Math.PI/N,k=new T.Mesh(new T.PlaneGeometry(.78,.46),nm);k.position.set(Math.cos(e)*2.1,Math.sin(e)*2.1,.06);k.rotation.z=e-Math.PI/2;wheel.add(k)}}
// 24 stops, clockwise from the top
const STOP=Array.from({length:24},(_,i)=>i===0?'card':i===8||i===16?'ball':i%4===0?'t4':i%2?'k5':'t2');
// like the real machine: a card is owed every 130 tokens (or two minutes of play), a ball at least every 180
const CARD_AT=130,CARD_S=120,BALL_AT=180;
const nextStop=()=>{if(S.nc>=CARD_AT||S.ct>=CARD_S){S.nc=S.ct=0;return 0}const i=S.nb>=BALL_AT?pick([8,16]):1+(Math.random()*23|0);if(STOP[i]==='ball')S.nb=0;return i};
const dial=sign(3.9,3.9,1024,1024,x=>{const c=SIDE[S.side];x.save();x.translate(512,512);x.beginPath();x.arc(0,0,508,0,TAU);x.fillStyle=rad(x,0,0,508,c.mid,c.mid,c.dark);x.fill();x.strokeStyle=c.line;x.lineWidth=7;x.stroke();x.beginPath();x.arc(0,0,318,0,TAU);x.fillStyle=c.big;x.fill();
 STOP.forEach((s,i)=>{x.save();x.rotate(i*TAU/24);const big=i%4===0;const a=big?40:27,b=big?66:36,y0=-(big?326:336),y1=-(big?470:428);x.beginPath();x.moveTo(-a,y0);x.lineTo(-b,y1);x.lineTo(b,y1);x.lineTo(a,y0);x.closePath();x.fillStyle=big?c.big:c.tag;x.fill();x.strokeStyle=c.line;x.lineWidth=4;x.stroke();
  if(s==='t4'){word(x,'4',0,-388,86,'#fff',[[c.deep,14]]);rr(x,-72,-486,144,38,6,c.big,c.line,4);word(x,'TICKETS',0,-466,28,'#fff')}else if(!big){word(x,s==='k5'?'5':'2',0,-368,54,'#fff',[[c.deep,8]]);word(x,s==='k5'?'TOKENS':'TICKETS',0,-411,15,'#fff',[],HF,66)}else{x.fillStyle='#ffe92e';x.beginPath();x.moveTo(0,-332);x.lineTo(-22,-364);x.lineTo(-9,-364);x.lineTo(-9,-410);x.lineTo(9,-410);x.lineTo(9,-364);x.lineTo(22,-364);x.fill()}x.restore()});
 x.save();x.beginPath();x.arc(0,0,262,0,TAU);x.clip();cover(x,ART.center[S.side],-262,-262,524,524);x.restore();x.restore()},DX,WY,WZ+.3,{wait:true});
const badge=(a,b,i)=>{const an=i*TAU/24,r=1.78;return sign(1.35,.98,440,320,x=>{const c=SIDE[S.side];rr(x,10,10,420,300,34,c.dark,'#dff0ff',7);word(x,a,220,108,126,'#ffe92e',[['#ffe92e',30],['#14101c',19]],HF,340);word(x,b,220,218,126,'#fff',[['#ffe92e',30],['#14101c',19]],HF,340)},DX+Math.sin(an)*r,WY+Math.cos(an)*r,WZ+.36,{rz:i===0?0:i===8?Math.PI/3:-Math.PI/3,wait:true})};
const badges=[badge('CARD','DROP',0),badge('BALL','SHOOT',8),badge('BALL','SHOOT',16)];
const bulbs=[];{const g=new T.SphereGeometry(1,14,10);for(let i=0;i<24;i++){const a=i*TAU/24,b=new T.Mesh(g,new T.MeshBasicMaterial({toneMapped:false}));b.scale.setScalar(i%4?.075:.115);b.position.set(DX+Math.sin(a)*1.12,WY+Math.cos(a)*1.12,WZ+.36);sc.add(b);bulbs.push(b)}}
// starry cover plate over the left claws
sign(3.1,1.35,620,270,x=>{rr(x,4,4,612,262,4,'#07131f','#6fa3a8',4);for(let i=0;i<150;i++){x.fillStyle=`rgba(${pick(['120,240,220','255,255,255','150,190,255'])},${Math.random()*.8})`;const r=rnd(.5,2.6);x.beginPath();x.arc(rnd(14,606),rnd(14,256),r,0,TAU);x.fill()}x.fillStyle='#c8d0dc';for(const[a,b]of[[24,24],[24,246],[596,24],[596,246],[300,24],[300,246]]){x.beginPath();x.arc(a,b,6,0,TAU);x.fill()}},-3.45,6.0,WZ+.24,{rz:-.3});

/* ---------- red number displays ---------- */
const SEG={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abcdfg','-':'g',F:'afge',r:'eg',E:'afged',H:'fgbce',o:'gcde',L:'fed',' ':'','=':'gd',a:'a',b:'b',c:'c',d:'d',e:'e',f:'f'};const RUN=[' a',' b',' c',' d','d ','e ','f ','a '];
function digit(x,ch,X,Y,w,h){const s=SEG[ch]||'',t=w*.17,q={a:[t,0,w-2*t,t],d:[t,h-t,w-2*t,t],g:[t,h/2-t/2,w-2*t,t],f:[0,t*.6,t,h/2-t],b:[w-t,t*.6,t,h/2-t],e:[0,h/2+t*.4,t,h/2-t],c:[w-t,h/2+t*.4,t,h/2-t]};for(const k in q){x.fillStyle=s.includes(k)?'#ff3a24':'#2c0808';x.fillRect(X+q[k][0],Y+q[k][1],q[k][2],q[k][3])}}
const digits=(x,v,n,X,Y,W,H)=>{const d=String(v).slice(-n).padStart(n,' '),w=Math.min(H*.56,W/n*.8),g=W/n;[...d].forEach((c,i)=>digit(x,c,X+i*g+(g-w)/2,Y,w,H))};
const led=(w,h,n,label,x,y,z,top,cw=256)=>{const ch=Math.round(cw*h/w);return sign(w,h,cw,ch,(g,v=' ')=>{const L=label?ch*.27:0;if(label)word(g,label,cw/2,top?L*.5:ch-L*.46,L*.86,'#fff',[['#3a4fb0',L*.22]]);rr(g,3,(top?L:0)+3,cw-6,ch-L-6,6,'#120406','#454a86',5);digits(g,v,n,14,(top?L:0)+16,cw-28,ch-L-32)},x,y,z,{wait:true})};
const LT=led(1.75,1.0,4,'TICKETS',-4.45,10.55,ZB+.08,true,300),LK=led(1.4,1.0,3,'TOKENS',-4.55,9.2,ZB+.08,true),LM=led(.62,.56,2,'TIME',DX,WY+.66,WZ+.36,false),LP=led(.98,.66,3,'PLAYS',DX,WY-.6,WZ+.36,true);

/* ---------- lamps: five bonus spins earn a super spin ---------- */
sign(5.6,1.95,1400,488,x=>{x.beginPath();x.moveTo(12,40);x.lineTo(430,10);x.lineTo(430,150);x.lineTo(970,150);x.lineTo(970,10);x.lineTo(1388,40);x.lineTo(1388,440);x.quadraticCurveTo(700,520,12,440);x.closePath();x.fillStyle=lin(x,0,0,0,488,'#b9bdd8','#6f78b8','#4552a8');x.fill();x.strokeStyle='#3a56c8';x.lineWidth=10;x.stroke();
 x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=4;for(let i=0;i<16;i++){const a=i*TAU/16;x.beginPath();x.moveTo(210+Math.cos(a)*170,170+Math.sin(a)*120);x.lineTo(210+Math.cos(a)*225,170+Math.sin(a)*155);x.stroke()}
 x.fillStyle='#2356e0';x.beginPath();x.moveTo(210,8);x.lineTo(300,96);x.lineTo(120,96);x.fill();
 const B=[['#fff',34],['#1c3fae',24]],G=[['#ffd23a',44],['#e0301c',30]];word(x,'GO',210,104,110,'#fff',B);word(x,'BONUS',210,196,84,'#fff',B,HF,350);word(x,'SPIN',210,274,84,'#fff',B);word(x,'GO',1190,86,116,'#fff',G);word(x,'SUPER',1190,182,88,'#fff',G,HF,340);word(x,'SPIN',1190,264,88,'#fff',G);
 x.strokeStyle='#1c3fae';x.lineWidth=26;x.beginPath();x.moveTo(150,380);x.lineTo(1000,380);x.stroke();x.strokeStyle='#ffd23a';x.lineWidth=40;x.beginPath();x.moveTo(1040,380);x.lineTo(1200,380);x.lineTo(1200,310);x.stroke();x.strokeStyle='#e0301c';x.lineWidth=24;x.stroke();
 for(let i=0;i<5;i++){x.beginPath();x.arc(330+i*180,380,70,0,TAU);x.fillStyle=i<4?'#1c3fae':'#e0301c';x.fill();x.strokeStyle=i<4?'#dfe8ff':'#ffd23a';x.lineWidth=7;x.stroke()}},DX,8.55,WZ-.12);
const lamps=[];for(let i=0;i<5;i++){const b=new T.Mesh(new T.SphereGeometry(.2,20,14),new T.MeshBasicMaterial({toneMapped:false}));b.scale.z=.5;b.position.set(DX-2.8+(330+i*180)/250,8.55+.975-380/250,WZ-.06);sc.add(b);lamps.push(b)}

/* ---------- prize drum. tips forward to show the super spin wheel ---------- */
const DR=2.05,DH=1.75,drumO=new T.Group,drumS=new T.Group;sc.add(drumO);drumO.add(drumS);const facets=[];
{const w=2*DR*Math.tan(Math.PI/8);FACE.forEach((f,i)=>{const a=i*TAU/8,m=sign(w*.985,DH,360,372,x=>face(x,f,360,372),Math.sin(a)*DR,0,Math.cos(a)*DR,{ry:a,p:drumS,clear:false});facets.push(m)});
 const shell=new T.Mesh(new T.CylinderGeometry(DR/Math.cos(Math.PI/8)-.02,DR/Math.cos(Math.PI/8)-.02,DH+.06,8,1),std('#262b8c',.3,.35));shell.rotation.y=Math.PI/8;shell.scale.set(.985,1,.985);drumS.add(shell);
 for(const y of[-1,1]){const r=new T.Mesh(new T.CylinderGeometry(DR/Math.cos(Math.PI/8)+.05,DR/Math.cos(Math.PI/8)+.05,.09,8,1),std('#3a42c8',.4,.3));r.rotation.y=Math.PI/8;r.position.y=y*(DH/2+.04);drumS.add(r)}
 const t=new T.Mesh(new T.CircleGeometry(DR/Math.cos(Math.PI/8)+.03,8,Math.PI/8),new T.MeshBasicMaterial({map:tex(DISC),toneMapped:false}));t.rotation.x=-Math.PI/2;t.position.y=DH/2+.1;drumS.add(t);
 const hub=new T.Mesh(new T.CylinderGeometry(.1,.1,.1,16),steel);hub.position.y=DH/2+.14;drumS.add(hub);
 sign(1.2,.62,360,186,x=>{rr(x,6,6,348,130,10,'#10122a','#dfe6ff',7);word(x,'YOU WIN',180,72,66,'#fff',[['#d0202c',12]]);x.fillStyle='#e0202c';x.beginPath();x.moveTo(180,184);x.lineTo(146,138);x.lineTo(214,138);x.fill()},0,DH/2+.2,-DR-.12,{rx:-Math.PI/2,p:drumO})}
const youwin=new T.Group;sc.add(youwin);box(1.75,1.0,.5,navy,0,0,-.26,{p:youwin});sign(1.75,1.35,420,324,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(210,0);x.lineTo(275,86);x.lineTo(145,86);x.fill();x.fillStyle='#e0202c';x.beginPath();x.moveTo(210,14);x.lineTo(256,78);x.lineTo(164,78);x.fill();x.fillStyle=lin(x,0,84,0,324,'#26368c','#0d1236');x.fillRect(0,84,420,240);word(x,'YOU',210,150,92,'#fff',[['#101430',12]]);word(x,'WIN',210,236,92,'#fff',[['#101430',12]]);word(x,'BOUNTY DROP',210,300,26,'#ffcf4a')},0,.18,.02,{p:youwin});youwin.position.set(DX,8.8,WZ+1.1);
const cave=new T.Mesh(new T.PlaneGeometry(5.1,2.5),flat('#0a0c14'));cave.position.set(DX,10.65,ZB-.02);sc.add(cave);

/* ---------- ball shoot ladder and chute ---------- */
const ROWS=6,RY=5.75,RP=1.0,LX=4.12,LW=2.9,LH=7.0,LYC=8.45;
const ladder=sign(LW,LH,580,1400,x=>{const py=y=>(LYC+LH/2-y)*200,A=S.ball.rows,c=SIDE[S.side];x.fillStyle=lin(x,0,0,0,1400,'#b4dcb8','#d8cc70','#e2aa38');x.fillRect(0,0,580,1400);x.strokeStyle='rgba(110,70,10,.55)';x.lineWidth=5;x.strokeRect(3,3,574,1394);
 x.fillStyle='#ffe92e';x.beginPath();x.moveTo(420,14);x.lineTo(462,60);x.lineTo(438,60);x.lineTo(438,84);x.lineTo(402,84);x.lineTo(402,60);x.lineTo(378,60);x.fill();word(x,'MERCY 5',420,112,48,'#ff3a2a',[['#fff',12],['#5a0a12',5]]);
 for(let i=0;i<ROWS;i++){const y=py(RY+i*RP),r=A[i]||{};x.fillStyle='#0d1016';x.fillRect(330,y-82,225,140);x.fillStyle=lin(x,340,0,550,0,'#5d6876','#e9f1f8','#aab6c4');x.fillRect(340,y-74,205,124);x.fillStyle='rgba(20,28,40,.8)';x.beginPath();x.ellipse(445,y+36,60,20,0,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.fillRect(452,y-74,16,124);
  word(x,'BONUS',88,y-74,31,'#fff',[[c.deep,9]]);word(x,'SPIN',96,y-44,31,'#fff',[[c.deep,9]]);
  x.strokeStyle='#fff';x.lineWidth=22;x.lineCap='round';x.beginPath();x.moveTo(186,y-50);x.lineTo(306,y+44);x.stroke();x.strokeStyle=c.main;x.lineWidth=14;x.stroke();x.fillStyle=c.main;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(340,y+72);x.lineTo(276,y+62);x.lineTo(322,y+10);x.closePath();x.stroke();x.fill();
  x.beginPath();x.arc(182,y-56,22,0,TAU);const on=r.lit&&(S.ball.k>>1)%2===0;x.fillStyle=on?'#ffffff':'#8d97a8';if(on){x.shadowColor='#fff';x.shadowBlur=36}x.fill();x.shadowBlur=0;x.strokeStyle=c.deep;x.lineWidth=6;x.stroke();
  rr(x,34,y-22,134,84,5,'#120406',c.deep,6);digits(x,r.lit?RUN[S.ball.k%8]:r.n??'0',2,44,y-10,114,60);word(x,'TICKETS',232,y+52,23,'#fff',[[c.deep,7]])}
 if(S.ball.on&&S.ball.win!=null){const y=py(RY+S.ball.win*RP);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(20,y-98,545,172)}},LX,LYC,ZB+.05,{wait:true,clear:false});
// a lit row wins a bonus spin: three are lit, then two once three lamps are on, never side by side
const newRows=()=>{const a=[10,20,10,20,30,10].sort(()=>Math.random()-.5).map(n=>({n}));for(const i of pick(S.lamps<3?[[0,2,4],[0,2,5],[0,3,5],[1,3,5]]:[[0,2],[0,3],[1,3],[1,4],[2,4],[2,5],[3,5]]))a[i].lit=1;S.ball.rows=a};newRows();
const TX=4.98,path=new T.CatmullRomCurve3([[TX+.05,.5,4.6],[TX+.02,1.0,2.6],[TX,1.9,.2],[TX-.05,3.1,-2],[TX-.12,4.6,-3.35],[TX-.2,5.6,-3.72],[TX-.25,7.5,-3.75],[TX-.25,9.5,-3.75],[TX-.25,11.7,-3.75]].map(p=>new T.Vector3(...p)));
const PL=path.getLength(),yToU=[];for(let i=0;i<=400;i++)yToU.push(path.getPointAt(i/400).y);const uAt=y=>{const i=yToU.findIndex(v=>v>=y);return i<0?1:i/400};
{const t=new T.Mesh(new T.TubeGeometry(path,90,.3,14),clear('#7fe8ee',.2));t.renderOrder=3;sc.add(t);for(const o of[-.3,.3]){const c=new T.CatmullRomCurve3(path.getPoints(30).map(p=>new T.Vector3(p.x+o,p.y,p.z-.05)));const m=new T.Mesh(new T.TubeGeometry(c,80,.045,8),std('#dfe5ee',.6,.3));m.castShadow=true;sc.add(m)}}
const chuteGlow=[];for(let i=0;i<14;i++){const p=path.getPointAt(.02+i*.035),q=path.getTangentAt(.02+i*.035),m=new T.Mesh(new T.ConeGeometry(.13,.26,3),new T.MeshBasicMaterial({toneMapped:false}));m.position.copy(p).add(new T.Vector3(0,-.24,0));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q);m.scale.z=.3;sc.add(m);chuteGlow.push(m)}
const ballM=new T.Mesh(new T.SphereGeometry(.25,28,20),new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.3,clearcoat:.6,emissive:'#fff',emissiveIntensity:.25}));ballM.castShadow=true;sc.add(ballM);
sign(1.5,1.5,440,440,x=>{rr(x,70,20,300,400,16,'#101a2c','#8fa3c8',7);x.fillStyle='#fff';x.beginPath();x.arc(220,350,48,0,TAU);x.fill();x.fillStyle='#2f7bff';x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.moveTo(14,130);x.lineTo(330,130);x.lineTo(330,84);x.lineTo(430,170);x.lineTo(330,256);x.lineTo(330,210);x.lineTo(14,210);x.closePath();x.stroke();x.fill();word(x,'BALL',220,70,72,'#ffe92e',[['#14101c',16]]);word(x,'SHOOT',200,170,72,'#fff',[['#14101c',16]]);word(x,'GAME',220,262,62,'#ffe92e',[['#14101c',16]])},3.75,2.75,-3.3,{rz:.08});

/* ---------- card drop corner, token rail and launcher ---------- */
box(1.25,1.5,.7,std('#e6ecf6',.1,.4),-4.75,2.75,-3.75);for(let i=0;i<9;i++)box(.95,.045,.6,flat(i%2?'#ffffff':'#c4d0e6'),-4.75,2.15+i*.13,-3.42,{cast:false});
box(1.35,1.5,.25,navy,-4.75,1.55,-3.35);
sign(1.5,.95,440,280,x=>{rr(x,6,6,428,268,18,'#2347c8','#cfe0ff',8);word(x,'CARD',150,88,88,'#fff',[['#101a4a',14]]);word(x,'DROP',150,186,88,'#fff',[['#101a4a',14]]);x.fillStyle='#fff';for(const a of[300,356]){x.beginPath();x.moveTo(a,80);x.lineTo(a+52,140);x.lineTo(a,200);x.fill()}},-4.55,1.75,-3.05);
{const g=ART.guard,h=2.5,w=h*g.width/g.height;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(cnv(Math.round(512*w/h),512,x=>x.drawImage(g,0,0,Math.round(512*w/h),512))),transparent:true,toneMapped:false,alphaTest:.3}));m.position.set(-3.65,2.7,-3.2);sc.add(m)}
const chute=new T.Group;chute.position.set(-2.75,2.0,-3.1);chute.rotation.set(.5,0,-.5);sc.add(chute);box(1.7,.05,1.0,clear('#dfe9ff',.35),0,0,0,{p:chute,cast:false});for(const s of[-1,1])box(1.7,.16,.05,steel,0,.06,s*.5,{p:chute});
const bonus=sign(1.25,1.0,360,288,(x,on)=>{x.beginPath();for(let i=0;i<8;i++)x.lineTo(180+Math.cos(i*TAU/8+Math.PI/8)*178,144+Math.sin(i*TAU/8+Math.PI/8)*140);x.closePath();x.fillStyle=on?rad(x,180,120,170,'#fffbe0','#ffd84a','#b8860b'):'#4a4336';x.fill();x.strokeStyle='#e8c860';x.lineWidth=7;x.stroke();word(x,'BONUS',180,112,72,'#ffe92e',[['#2a2008',16]]);word(x,'TOKEN',180,184,72,'#ffe92e',[['#2a2008',16]])},-3.15,3.85,ZB+.12,{wait:true});
const LAX=DX,rail=new T.CatmullRomCurve3([[-4.9,1.75,1.6],[-4.0,1.55,.3],[-2.6,1.4,-1.1],[-1.2,1.35,-2.3],[LAX-.12,1.5,-3.1],[LAX,1.95,-3.55]].map(p=>new T.Vector3(...p)));
{const n=60,h=.34,pos=[],ix=[];for(let i=0;i<=n;i++){const p=rail.getPointAt(i/n);pos.push(p.x,p.y-.2,p.z,p.x,p.y+h,p.z);if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,clear('#dbe6ff',.24));m.renderOrder=2;sc.add(m);
 for(const o of[-.2,h]){const c=new T.CatmullRomCurve3(rail.getPoints(24).map(p=>new T.Vector3(p.x,p.y+o,p.z)));const q=new T.Mesh(new T.TubeGeometry(c,60,.035,8),steel);sc.add(q)}}
box(.75,.4,.3,steel,LAX,1.75,-3.95);for(const s of[-1,1])box(.1,.75,.32,steel,LAX+s*.3,1.95,-3.8);
sign(1.5,1.0,440,294,x=>{x.fillStyle='#c01826';x.strokeStyle='#ffcf4a';x.lineWidth=10;x.beginPath();x.moveTo(8,50);x.lineTo(270,50);x.lineTo(270,10);x.lineTo(430,147);x.lineTo(270,284);x.lineTo(270,244);x.lineTo(8,244);x.closePath();x.fill();x.stroke();word(x,'SHOOT',180,147,76,'#fff',[['#4a0610',14]],HF,310)},-4.35,1.75,2.1,{ry:.2});

/* ---------- console: big button and ball lever ---------- */
box(12.4,.5,4.6,dark,0,-1.55,7.6,{rx:.16});box(12.4,.3,.3,black,0,-.62,5.42);const strip=new T.Mesh(new T.BoxGeometry(12.2,.07,.07),glow('#38a8ff',3));strip.position.set(0,-.44,5.5);sc.add(strip);strips.push(strip);
const btn=new T.Group;btn.position.set(-.6,-1.12,7.2);btn.rotation.x=.16;sc.add(btn);{const c=new T.Mesh(new T.CylinderGeometry(1.32,1.42,.3,48),steel);c.castShadow=true;btn.add(c);const r=new T.Mesh(new T.TorusGeometry(1.2,.07,12,60),glow('#bfe0ff',3));r.rotation.x=Math.PI/2;r.position.y=.17;btn.add(r)}
const dome=new T.Mesh(new T.SphereGeometry(1.08,48,24,0,TAU,0,Math.PI/2),new T.MeshPhysicalMaterial({color:'#ff3a1f',roughness:.12,clearcoat:1,emissive:'#ff2008',emissiveIntensity:.8}));dome.scale.y=.55;dome.position.y=.12;btn.add(dome);
sign(1.7,.6,512,180,x=>word(x,'SHOOT',256,92,120,'#fff',[['#2f7bff',26]]),-2.95,-1.2,7.2,{rx:-Math.PI/2+.16});
const lever=new T.Group;lever.position.set(2.55,-1.05,6.9);lever.rotation.x=.16;sc.add(lever);box(1.9,.5,1.5,std('#8a86b8',.2,.4),0,0,0,{p:lever});
const LB=sign(1.8,1.4,440,342,(x,v)=>{word(x,'BALL',220,52,66,'#fff',[['#2a2a6a',14]]);rr(x,150,96,140,122,6,'#120406','#2a2a6a',8);digit(x,v?'1':'0',190,112,58,90);word(x,'PULL THE LEVER',220,276,42,'#ffe92e',[['#2a2a6a',10]],HF,420)},0,.27,-.02,{rx:-Math.PI/2,p:lever,wait:true});
const plunger=new T.Group;lever.add(plunger);{const r=new T.Mesh(new T.CylinderGeometry(.09,.09,1.1,16),steel);r.rotation.x=Math.PI/2;r.position.set(0,-.02,1.0);plunger.add(r);const k=new T.Mesh(new T.CylinderGeometry(.18,.3,.5,24),std('#dfe5ee',1,.2));k.rotation.x=Math.PI/2;k.position.set(0,-.02,1.65);plunger.add(k)}

/* ---------- lights ---------- */
const fill=new T.DirectionalLight('#eef2ff',1.5);fill.position.set(-2,7,16);sc.add(fill);
const key=new T.SpotLight('#ffffff',430,40,.62,.6,2);key.position.set(1.5,14.5,7.5);key.target.position.set(0,1,-1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.camera.near=4;key.shadow.camera.far=28;key.shadow.radius=4;sc.add(key,key.target);
const sideL=[-1,1].map(s=>{const l=new T.PointLight(s<0?'#6f8cff':'#a070ff',30,14,2);l.position.set(s*4.1,3.6,.5);sc.add(l);return l});
const hit=new T.PointLight('#ffd08a',0,14,2);hit.position.set(DX,3.6,-2);sc.add(hit);

/* ---------- tokens and cards ---------- */
const pr=[[0,CH*.62],[CR*.8,CH*.62],[CR*.86,CH],[CR*.96,CH],[CR,CH*.6],[CR,-CH*.6],[CR*.96,-CH],[CR*.86,-CH],[CR*.8,-CH*.62],[0,-CH*.62]].reverse().map(p=>new T.Vector2(...p));
const cg=new T.LatheGeometry(pr,36);{const p=cg.attributes.position,u=cg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/CR/2,.5+p.getZ(i)/CR/2);cg.computeVertexNormals()}
const bump=tex(cnv(256,256,x=>{x.fillStyle='#777';x.fillRect(0,0,256,256);x.drawImage(ART.helm,62,62,132,132);x.fillStyle='#ddd';for(let i=0;i<24;i++){const a=i*TAU/24;x.beginPath();x.arc(128+Math.cos(a)*90,128+Math.sin(a)*90,5,0,TAU);x.fill()}}),false);
const NC=330,cm=new T.InstancedMesh(cg,new T.MeshStandardMaterial({metalness:1,roughness:.22,bumpMap:bump,bumpScale:.55}),NC);cm.castShadow=cm.receiveShadow=true;cm.frustumCulled=false;sc.add(cm);const CC=['#dfe3ea','#c9cfe4','#cfc6b6'].map(c=>new T.Color(c));for(let i=0;i<NC;i++)cm.setColorAt(i,CC[0]);
const cbox=new T.BoxGeometry(1.35,.07,1.8),ctex=cardArt.map(c=>tex(c)),cback=std('#23409c',.3,.4),cedge=std('#e8ecf4',0,.6);
const nextCard=()=>weigh(NAMES.map((_,j)=>(j?1:.45)*(S.cards[j]?1:2.2)*(cards.some(c=>c.i===j)?.05:1)));
function dropCard(i=nextCard(),x=rnd(-2.4,2.4),y=3.2,z=rnd(.9,1.7),v){
 const b=W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(new T.Quaternion().setFromEuler(new T.Euler(0,rnd(-.4,.4),0))).setCcdEnabled(true).setAngularDamping(2).setLinearDamping(.3));W.createCollider(R.ColliderDesc.cuboid(.675,.035,.9).setFriction(.35).setDensity(.9),b);if(v)b.setLinvel(v,true);
 const m=new T.Mesh(cbox,[cedge,cedge,new T.MeshStandardMaterial({map:ctex[i],roughness:.32,metalness:.05,emissive:'#fff',emissiveMap:ctex[i],emissiveIntensity:.16}),cback,cedge,cedge]);m.castShadow=m.receiveShadow=true;sc.add(m);cards.push({b,m,i});clink()}
// a card slides off the stack and sails onto the tokens
const slideCard=()=>dropCard(undefined,-2.5,2.5,-2.4,{x:rnd(4,11),y:1.5,z:rnd(6.5,9.5)});

/* ---------- rules ---------- */
let mtimer=0;const say=(s,t=1.8,big)=>{const m=$('#msg');m.textContent=s;m.className=big?'big show':'show';mtimer=t;$('#say').textContent=s};
const mult=()=>S.party?S.party.x:1;
const pay=n=>{S.tix+=n;S.tk+=n;return n},tickets=n=>pay(n*mult());
const count=(n,w)=>n.toLocaleString()+' '+w+(n===1?'':'s');
// shoot a token along the rail and up at the claws
function shoot(){if(S.cool>0||S.mode!=='play'||S.todo.length)return;if(!S.party&&S.plays<1){say('More plays coming');return}
 if(S.party)S.party.go=true;else{S.plays--;S.nc++;S.nb++}S.idle=0;S.cool=.5;S.kick=1;fly.push({t:0});snd(180,520,.16,'sawtooth',.03);snd(90,60,.12,'sine',.12)}
function strike(){let bd=9;for(let i=0;i<N;i++){const d=Math.abs(mod(S.wa+i*TAU/N-3*Math.PI/2+Math.PI,TAU)-Math.PI);bd=Math.min(bd,d)}
 const s=Math.random()<.5?-1:1;
 // like the real machine: the claws are the targets, and a token between two claws wins nothing
 if(bd>=CLAW){dropCoin(DX+s*.4,2.9,s*rnd(1,3),0);snd(240,130,.14,'triangle',.05);say('Missed',.7);return}
 dropCoin(DX+rnd(-.6,.6),2.4,rnd(-2.5,2.5),0);snd(520,260,.12,'triangle',.1);S.ring=1;hit.intensity=70;S.dial.q++;if(S.bonus){S.q+=2;S.bonus=false;S.bt=rnd(7,12);say('Bonus token: 2 extra',1)}tune([659,880],.06)}
function dialStep(dt){const d=S.dial;d.flash-=dt;
 if(!d.on){if(d.q>0&&d.flash<=0&&S.mode==='play'&&!S.todo.length){d.q--;d.on=true;d.t=0;d.a=Math.floor(d.pos);const i=nextStop();d.at=i;const turn=S.party?12:24;d.b=d.a+turn+mod(i-d.a-turn,24);d.d=S.party?.42:1.05}else d.pos+=dt*13;return}
 d.t+=dt/d.d;const e=1-Math.pow(1-Math.min(1,d.t),2.2),p=d.a+(d.b-d.a)*e;if(Math.floor(p)!==Math.floor(d.pos))snd(700+mod(p,24)*22,680+mod(p,24)*22,.035,'square',.018);d.pos=p;
 if(d.t>=1){d.on=false;d.pos=d.b;d.flash=S.party?.18:.55;const s=STOP[d.at];
  if(s==='k5'){S.q+=5;if(S.party)say('5 tokens and '+count(tickets(5),'ticket'),1.1);else say('5 tokens',1.1);tune([659,784])}else if(s==='t2'||s==='t4'){const n=tickets(s==='t2'?2:4);say(count(n,'ticket'),1.1);tune([784,988])}
  else if(s==='card'){slideCard();say('Card drop!',2,1);tune([660,880,1175])}else{S.todo.push('ball');say('Ball shoot!',1.4,1);tune([523,659,784,1047])}}}
/* ball shoot: hold to pull the lever, let go to shoot */
function startBall(){S.mode='ball';Object.assign(S.ball,{on:true,hold:false,p:0,ht:0,fly:null,win:null,idle:0});newRows();ladder.redraw('n'+Math.random());$('#power').hidden=false;say('Hold to pull the lever, let go to shoot',3)}
function pull(on){const b=S.ball;if(S.mode!=='ball'||b.fly)return;if(on){b.hold=true;b.ht=0;b.p=0}else if(b.hold){b.hold=false;const y=3.6+b.p*8.7+rnd(-.22,.22);b.fly={t:0,y,u:uAt(y),T:1.15+b.p*.35};snd(120,900,.3,'sawtooth',.05)}}
function ballStep(dt){const b=S.ball;if((b.kt+=dt)>.13){b.kt=0;b.k++;ladder.redraw('k'+b.k+'/'+b.win)}if(b.hold){b.ht+=dt;const k=mod(b.ht/1.25,2);b.p=k<1?k:2-k}
 const f=b.fly;if(!f)return;f.t+=dt;
 if(!f.end&&f.t>=f.T){f.end=1;f.row=Math.floor((f.y-(RY-.5))/RP);if(f.row<0)f.back=true;else{snd(320,150,.2,'triangle',.1);if(f.row<ROWS){b.win=f.row;ladder.redraw('w'+Math.random());const r=b.rows[f.row];if(r.lit){say('Bonus spin!',1.6,1);tune([523,659,784,1047]);S.todo.unshift('drum')}else{say(count(tickets(r.n),'ticket')+'!',1.6,1);tune([659,784,988])}}else{say('Mercy: '+count(tickets(5),'ticket'),1.6,1);tune([523,494])}}}
 if(f.back&&f.t>f.T*1.9){b.fly=null;b.p=0;say('Too soft. Pull it back further',1.8)}
 else if(f.end&&!f.back&&f.t>f.T+1.5){b.fly=null;b.on=false;b.win=null;ladder.redraw('d'+Math.random());$('#power').hidden=true;S.mode='play'}}
/* bonus spin drum and super spin wheel */
function startDrum(){S.mode='drum';S.lamps=Math.min(5,S.lamps+1);const d=S.drum;d.th=mod(d.th,TAU);d.v=-SPIN;roll(d);say('Bonus spin! Press to stop it',2,1)}
function startSuper(){S.mode='super';const d=S.wheel;S.drum.th=mod(S.drum.th,TAU);d.on=false;d.wait=0;d.phase=0;say('SUPER SPIN!',2.4,1);tune([392,523,659,784,1047,1319])}
const ease=t=>1-Math.pow(1-t,3.2);
// the reel and the super wheel roll until the button is pressed. Then they slow down over 2 to 6 more clicks, picked at random each time so nobody can count it out
const SPIN=TAU*.95;
function roll(d){d.on=true;d.stop=false;d.age=0;d.wait=0;d.tick=0}
function brake(d){if(!d.on||d.stop||d.age<.6)return;const s=Math.sign(d.v),w=TAU/8;d.stop=true;d.from=d.th;d.to=Math.round(d.th/w)*w+s*(2+Math.floor(Math.random()*5))*w;d.i=mod(s*Math.round(d.to/w),8);d.t=0;d.d=2*Math.abs(d.to-d.from)/SPIN;snd(300,140,.12,'square',.06)}
function spin(d,dt,cb){d.age+=dt;if(d.stop){d.t=Math.min(1,d.t+dt/d.d);d.th=d.from+(d.to-d.from)*(1-(1-d.t)**2)}else d.th+=d.v*dt*Math.min(1,d.age/.5);const k=Math.floor(d.th/(TAU/8)+.5);if(k!==d.tick){d.tick=k;snd(900,700,.04,'square',.03)}if(d.stop&&d.t>=1){d.on=false;cb()}}
function win(p){hit.intensity=150;if(p[2]==='tok'){S.q+=p[3];say(p[3]+' tokens!',2.4,1);tune([523,659,784,1047])}else if(p[2]==='tix'){const n=tickets(p[3]);say(count(n,'ticket')+'!',2.6,1);tune(n>=400?[523,659,784,1047,1319,1568]:[523,659,784,1047])}
 else if(p[2]==='party')party(p[3]);else{S.todo.unshift('super');say('Super spin!',2,1);tune([523,784,1047,1568])}save()}
function spinStep(dt){
 if(S.mode==='drum'){const d=S.drum;if(d.on)spin(d,dt,()=>win(FACE[d.i]));else if((d.wait+=dt)>1.9){S.mode='play';if(S.lamps>=5&&!S.todo.includes('super'))S.todo.unshift('super')}}
 const w=S.wheel,up=S.mode==='super'&&w.phase<2;S.tilt=clamp(S.tilt+(up?dt:-dt)/1.5,0,1);
 if(S.mode==='super'){if(w.phase===0&&S.tilt>=1){w.phase=1;w.th=S.drum.th;w.v=SPIN;roll(w);say('Press to stop it',1.6)}
  else if(w.phase===1){if(w.on){spin(w,dt,()=>win(WEDGE[w.i]));S.drum.th=w.th}else if((w.wait+=dt)>2.3){w.phase=2;if(S.lamps>=5)S.lamps=0;save()}}else if(w.phase===2&&S.tilt<=0)S.mode='play'}}
function party(x){S.party={x:Math.max(x,mult()),t:10,go:false};$('#party').hidden=false;$('#px').textContent='x'+S.party.x;say('PARTY TIME! Free plays, tickets x'+S.party.x,3,1);tune([523,659,784,1047,784,1047,1319,1568],.09)}
let beat=0;function partyStep(dt){const p=S.party;if(!p)return;if(p.go&&S.mode==='play'){p.t-=dt;beat-=dt;if(beat<=0){beat=.16;p.n=(p.n||0)+1;const s=[262,330,392,523,392,330,294,349,440,587,440,349][p.n%12];snd(s,s,.13,'triangle',.05);if(p.n%2)snd(s/2,s/2,.12,'square',.018)}}
 if(p.t<=0&&!S.dial.q&&!S.dial.on&&!fly.length){S.party=null;$('#party').hidden=true;say('Party over',1.4)}}
let wt;function got(i){const nw=!S.cards[i];S.cards[i]++;pay(50);$('#msg').className='';$('#say').textContent=NAMES[i]+(nw?', new card, 50 tickets':', 50 tickets');tune([523,659,784,1047,1319]);const w=$('#win');w.textContent='';const c=cnv(480,640,x=>x.drawImage(cardArt[i],0,0)),p=document.createElement('p');p.textContent=nw?'New card! 50 tickets':'50 tickets';w.append(c,p);w.hidden=false;clearTimeout(wt);wt=setTimeout(()=>w.hidden=true,2100);drawCards();save()}
function turnIn(){if(!S.cards.every(n=>n>0))return;S.cards=S.cards.map(n=>n-1);S.sets++;pay(5000);say('Super card bonus: 5,000 tickets!',4,1);tune([523,659,784,1047,784,1047,1319,1568]);hit.intensity=200;drawCards();save()}

/* ---------- step ---------- */
function step(dt){S.t+=dt;S.cool-=dt;S.idle+=dt;const wd=S.mode==='drum'?S.drum:S.wheel;if(S.mode==='ball'?S.ball.hold||S.ball.fly:S.mode!=='play'&&!(wd.on&&!wd.stop))S.idle=0;if(S.idle<4)S.ct+=dt;S.kick*=.86;hit.intensity*=.94;S.ring*=.955;if(mtimer>0&&(mtimer-=dt)<=0)$('#msg').className='';
 S.wa=mod(S.wa-dt*(S.party?.75:.52),TAU);
 if(S.held&&S.mode==='play')shoot();
 S.bt-=dt;if(S.bt<0){S.bonus=!S.bonus;S.bt=S.bonus?4:rnd(6,11)}
 dialStep(dt);partyStep(dt);
 if(S.mode==='play'&&S.todo.length&&!S.dial.on&&S.dial.flash<=0&&!fly.length&&S.tilt<=0){const k=S.todo.shift();k==='ball'?startBall():k==='drum'?startDrum():startSuper()}
 else if(S.mode==='ball')ballStep(dt);
 spinStep(dt);
 if(S.plays<25){S.regen+=dt;if(S.regen>1.6){S.regen=0;S.plays++}}
 for(const f of fly){f.t+=dt/.4;if(f.t>=1){f.dead=1;strike()}}for(let i=fly.length;i--;)if(fly[i].dead)fly.splice(i,1);
 S.qt-=dt;if(S.q>0&&S.qt<=0&&coins.length<270){S.q--;S.qt=S.q>20?.09:.13;dropCoin(rnd(-3.6,3.3),rnd(2.4,3),rnd(-1,1),-2);clink(.02)}
 S.tkt-=dt;if(S.tk>0&&S.tkt<=0){S.tkt=.05;S.tk-=Math.max(1,Math.round(S.tk/30))}
 const run=S.idle<5||S.q>0||S.dial.on||S.dial.q>0,np=S.ph+dt*1.55;if(run)S.park=false;else if(Math.floor(np/TAU)>Math.floor(S.ph/TAU)){S.park=true;S.ph=0}if(!S.park)S.ph=np;const want=-2.45+(S.party?2.3:1.8)*(.5-.5*Math.cos(S.ph)),z=front();pusher.setNextKinematicTranslation({x:0,y:PH,z:z+clamp(want-z,-.05,.05)-PD});W.step();
 for(let i=coins.length;i--;){const c=coins[i],p=c.b.translation();if(!c.out&&p.y<-.75){c.out=.01;if(Math.abs(p.x)<HX+.15){pay(1);if(++S.half%4!==0)S.plays++;clink(.05)}}if(c.out)c.out+=dt;if(c.out>1.5||p.y<-5||p.z>5.6&&c.out>.5){W.removeRigidBody(c.b);coins.splice(i,1)}}
 for(let i=cards.length;i--;){const c=cards[i],p=c.b.translation();if(p.y<-1.1){sc.remove(c.m);W.removeRigidBody(c.b);cards.splice(i,1);got(c.i)}}}

/* ---------- draw ---------- */
const O=new T.Object3D,WHITE=new T.Color('#ffffff'),IDLE=new T.Color('#8c9bb4'),TMP=new T.Color,V=new T.Vector3;
const HOT=new T.Color('#ffb060');
function draw(){let n=0;for(const c of coins){if(n>=NC)break;const p=c.b.translation(),q=c.b.rotation();O.position.set(p.x,p.y,p.z);O.quaternion.set(q.x,q.y,q.z,q.w);O.scale.setScalar(1);O.updateMatrix();cm.setMatrixAt(n,O.matrix);cm.setColorAt(n++,CC[c.k])}
 for(const f of fly){const k=f.t<.68?f.t/.68:1;rail.getPointAt(k,V);if(f.t>.68)V.y+=(f.t-.68)/.32*.75;O.position.copy(V);O.rotation.set(0,.7,-f.t*16);O.rotateX(Math.PI/2);O.scale.setScalar(.62);O.updateMatrix();cm.setMatrixAt(n,O.matrix);cm.setColorAt(n++,WHITE)}cm.count=n;cm.instanceMatrix.needsUpdate=true;cm.instanceColor.needsUpdate=true;
 for(const c of cards){const p=c.b.translation(),q=c.b.rotation();c.m.position.set(p.x,p.y,p.z);c.m.quaternion.set(q.x,q.y,q.z,q.w)}
 pm.position.z=pusher.translation().z;wheel.rotation.z=S.wa;
 const c=SIDE[S.side],hue=S.party&&!calm?TMP.setHSL(mod(S.t*.45,1),.9,.6):null;
 ringM.color.set(c.ring);if(hue)ringM.color.copy(hue);ringM.color.multiplyScalar(.85+.15*Math.sin(S.t*3));if(S.ring>.05)ringM.color.lerp(WHITE,S.ring);if(S.ring<-.05)ringM.color.multiplyScalar(1+S.ring);
 halo.material.color.copy(S.ring>.05?HOT:ringM.color);halo.material.opacity=.26+Math.max(0,S.ring)*.6;
 strips.forEach((s,i)=>{if(S.party&&!calm)s.material.color.setHSL(mod(S.t*.45+i*.17,1),.9,.55).multiplyScalar(2.4);else s.material.color.set(i===4?'#38a8ff':S.side?'#c050ff':'#5a6bff').multiplyScalar(2.4)});sideL.forEach((l,i)=>{if(S.party&&!calm)l.color.setHSL(mod(S.t*.45+i*.5,1),.9,.6);else l.color.set(i?'#a070ff':'#6f8cff')});
 const d=S.dial,at=mod(Math.floor(d.pos),24);bulbs.forEach((b,i)=>{const k=mod(at-i,24);let v=0;if(d.on)v=k<7?1-k*.06:0;else if(d.flash>0)v=i===d.at&&Math.floor(d.flash*12)%2===0?1:0;else v=k===0||k===12?1:0;b.material.color.copy(IDLE);if(v>0){b.material.color.set(d.on&&k?c.main:'#ffffff').multiplyScalar(1.1)}b.scale.setScalar((i%4?.075:.115)*(v>0?1.5:1))});
 const next=S.mode==='drum'&&S.drum.on;lamps.forEach((l,i)=>l.material.color.set(i<S.lamps&&!(next&&i===S.lamps-1&&Math.floor(S.t*5)%2)?'#ffffff':'#7d86a6'));
 const e=S.tilt<.5?2*S.tilt*S.tilt:1-Math.pow(-2*S.tilt+2,2)/2;drumO.position.set(DX,10.65-e*1.35,ZB-.35+e*2.3);drumO.rotation.x=.04+e*(Math.PI/2-.12);drumS.rotation.y=S.drum.th;facets.forEach((m,i)=>m.material.color.setScalar(.42+.58*Math.max(0,Math.cos(i*TAU/8+S.drum.th))));youwin.position.z=WZ+1.1-e*1.35;
 dome.position.y=.12-S.kick*.2;dome.material.emissiveIntensity=.6+S.kick*2+.25*Math.sin(S.t*4);
 const b=S.ball,f=b.fly;LB.redraw(b.on?1:0,b.on);plunger.position.z=b.hold?b.p*.55:0;ballM.visible=b.on;if(b.on){let u=.025-(b.hold?b.p*.02:0),out=0;if(f){const t=Math.min(1,f.t/f.T);u=.025+(f.u-.025)*(1-(1-t)*(1-t));if(f.back){const g=clamp((f.t-f.T)/(f.T*.9),0,1);u=.025+(f.u-.025)*(1-g*g)}else if(f.end&&f.row<ROWS)out=clamp((f.t-f.T)/.35,0,1)}path.getPointAt(clamp(u,0,1),ballM.position);if(out){ballM.position.x-=out*.42;ballM.position.y+=(RY+f.row*RP+.0-ballM.position.y)*out;ballM.position.z-=out*.12}}
 chuteGlow.forEach((m,i)=>m.material.color.set(b.on&&(b.hold?i/14<b.p:Math.floor(S.t*9-i)%5===0)?'#40ffe8':'#31557c'));
 LT.redraw(Math.min(S.tk,9999),Math.min(S.tk,9999));LK.redraw(Math.min(S.q,999),Math.min(S.q,999));
 const wt2=S.mode!=='play'||S.todo.length?'HoL':S.party?'FrE':Math.min(S.plays,999);LP.redraw(wt2,wt2);const tm=S.party?Math.max(0,Math.ceil(S.party.t)):pick2();LM.redraw(tm,tm);
 bonus.redraw(S.bonus&&Math.floor(S.t*4)%2?1:0,S.bonus&&Math.floor(S.t*4)%2===1);
 look();ren.render(sc,cam)}
const pick2=()=>Math.floor(S.t*2)%2?'--':'==';

/* ---------- page ---------- */
function drawCards(){const b=$('#cards');b.textContent='';NAMES.forEach((n,i)=>{const e=document.createElement('button');e.className=S.cards[i]?'':'no';e.setAttribute('aria-label',n+(S.cards[i]?', '+S.cards[i]+' collected':', not found yet'));e.append(cnv(180,240,x=>x.drawImage(cardArt[i],0,0,180,240)));if(S.cards[i]>1){const k=document.createElement('i');k.textContent=S.cards[i];e.append(k)}e.onclick=()=>show(i);b.append(e)});$('#turn').hidden=!S.cards.every(n=>n>0)}
function show(i){if(!S.cards[i]){say('Not found yet');return}const v=$('#view'),d=document.createElement('div'),x=document.createElement('button');v.textContent='';x.textContent='Close';d.append(cnv(480,640,g=>g.drawImage(cardArt[i],0,0)),x);v.append(d);v.hidden=false;v.onclick=()=>v.hidden=true;x.focus()}
function paint(){const c=SIDE[S.side];dial.redraw('s'+S.side);badges.forEach(b=>b.redraw('s'+S.side));ladder.redraw('s'+S.side+Math.random());clawM.forEach(m=>{m.color.set(c.main).multiplyScalar(.26);m.emissive.set(c.main)});$('#side').textContent=SIDE[1-S.side].name+' side'}
let lt=-1;function ui(){if(S.tix!==lt){lt=S.tix;$('#tix').textContent=S.tix.toLocaleString()}const lb=S.mode==='ball'?'PULL':S.mode==='play'?'SHOOT':'STOP';if(lb!==ui.l)$('#fire').textContent=ui.l=lb;if(S.mode==='ball')$('#pfill').style.width=Math.round(S.ball.p*100)+'%';if(S.party)$('#pt').textContent=Math.max(0,Math.ceil(S.party.t))}
let dpr=Math.min(devicePixelRatio||1,2);
const FIT=[[-5.35,14.1,-2.3],[5.35,14.1,-2.3],[-5.0,-.6,4],[5.0,-.6,4],[-.6,-1.3,5.6]].map(p=>new T.Vector3(...p)),DIR=new T.Vector3(0,.3,1).normalize(),AT=new T.Vector3(0,5,0);let DIST=30,VO=[0,0];
// the camera leans in on whichever game is running
const SHOT={play:[new T.Vector3(DX+.25,3.7,-1),.7],ball:[new T.Vector3(2.9,6.6,-2),.7],drum:[new T.Vector3(DX,8.2,-3),.68],super:[new T.Vector3(DX,7.9,-2),.7]},view={at:AT.clone(),k:1};
function look(){const s=SHOT[S.mode],r=calm?1:.06;view.at.lerp(s[0],r);view.k+=(s[1]-view.k)*r;cam.position.copy(view.at).addScaledVector(DIR,DIST*view.k);cam.lookAt(view.at)}
function size(){const w=innerWidth,h=innerHeight,port=w<=h;ren.setPixelRatio(dpr);ren.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();const a=$('#left').getBoundingClientRect(),b=$('#right').getBoundingClientRect(),r=port?[0,b.bottom+4,w,a.top+30]:[a.right+6,4,b.left-6,h-4],rw=r[2]-r[0],rh=r[3]-r[1];let lo=12,hi=80,bb;
 for(let i=0;i<22;i++){const d=(lo+hi)/2;cam.position.copy(AT).addScaledVector(DIR,d);cam.lookAt(AT);cam.updateMatrixWorld();cam.updateProjectionMatrix();bb=[9,9,-9,-9];for(const p of FIT){const q=p.clone().project(cam);bb=[Math.min(bb[0],q.x),Math.min(bb[1],q.y),Math.max(bb[2],q.x),Math.max(bb[3],q.y)]}if((bb[2]-bb[0])/2*w<=rw&&(bb[3]-bb[1])/2*h<=rh)hi=d;else lo=d}
 DIST=hi;const cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2,tx=(r[0]+r[2])/w-1,ty=1-(r[1]+r[3])/h;const q=new T.Vector3(DX,2.1,-1).project(cam);$('#msg').style.top=clamp((1-q.y+cy-ty)/2*h,60,h-160)+'px';$('#msg').style.left=(1+q.x-cx+tx)/2*w+'px';cam.setViewOffset(w,h,(cx-tx)*w/2,-(cy-ty)*h/2,w,h);cam.updateProjectionMatrix();draw()}
let prev=0,acc=0,sv=0,slow=0,nf=0;
function loop(n){requestAnimationFrame(loop);const raw=(n-prev)/1000,dt=Math.min(.05,raw);prev=n;if(window.HOLD||document.hidden)return;if(live){acc+=dt;let k=0;while(acc>=1/60&&k++<3){step(1/60);acc-=1/60}if(k>=3)acc=0;if((sv+=dt)>4){sv=0;save()}}draw();ui();
 if(raw<.2){nf++;slow+=raw;if(nf===90){if(slow/90>.024&&dpr>1){dpr=Math.max(1,dpr-.35);size()}nf=slow=0}}}
// one control for everything: tap or hold to shoot tokens, hold and let go to shoot the ball, tap to hurry a spin
function down(){if(!live)return;wake();if(S.mode==='ball')pull(true);else if(S.mode==='drum')brake(S.drum);else if(S.mode==='super')brake(S.wheel);else{S.held=true;shoot()}}
function up(){S.held=false;pull(false)}
// only the round button does anything. A tap elsewhere on the machine is ignored
$('#fire').addEventListener('pointerdown',e=>{e.preventDefault();down()});$('#fire').addEventListener('contextmenu',e=>e.preventDefault());$('#gl').addEventListener('pointerdown',e=>{e.preventDefault()});for(const k of['pointerup','pointercancel','blur'])addEventListener(k,up);
addEventListener('keydown',e=>{if(e.code==='Space'&&live&&!e.target.closest('button:not(#fire),a')){e.preventDefault();if(!e.repeat)down()}if(e.key==='Escape')$('#view').hidden=true});addEventListener('keyup',e=>{if(e.code==='Space')up()});
$('#turn').onclick=turnIn;$('#side').onclick=e=>{S.side=1-S.side;paint();save();e.currentTarget.blur()};
const mi=()=>$('#mute').textContent=mute?'Sound off':'Sound on';mi();$('#mute').onclick=e=>{mute=!mute;mi();wake();save();e.currentTarget.blur()};
$('#go').onclick=()=>{wake();$('#menu').hidden=true;live=true;$('#go').blur();say('Good hunting');tune([392,523,659,784])};
addEventListener('resize',size);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){up();save()}});
for(const p of PILE)coin(p[0],p[1],p[2],{x:p[3],y:p[4],z:p[5],w:p[6]},null,p[7]);
if(PILE.length){dropCard(undefined,-1.6,1.4,1.7);dropCard(undefined,1.4,1.4,.9);dropCard(undefined,3,1.6,1.6);for(let i=0;i<40;i++)W.step()}
if(new URLSearchParams(location.search).has('test'))window.G={S,T,cam,FACE,WEDGE,STOP,step,draw,ui,shoot,down,up,pull,coins,cards,fly,view,startBall,startDrum,startSuper,party,win,got,slideCard,turnIn,paint,size,look,live:()=>{live=true;$('#menu').hidden=true}};
paint();drawCards();size();ui();$('#load').hidden=true;requestAnimationFrame(loop);
try{if(location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
