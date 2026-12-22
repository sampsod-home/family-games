import * as T from './three.js';
import R from './rapier.js';
import PILE from './pile.js';
const $=q=>document.querySelector(q),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=a=>a[Math.random()*a.length|0];
const NAMES=['Gantry','Spanner','The Long Tow','Madam Static','The Boiler Brothers','Old Ninety','Vesper Quill','Dustport','The Glasswing'];
const ROLE=['Bounty hunter','Sidekick','Salvage tug','Wanted: crime boss','Wanted: scrap pirates','Wanted: void diver','Rival hunter','Home port','Beast of the belt'];
const SD=(()=>{try{return JSON.parse(localStorage.bountyrun)||{}}catch(e){return{}}})();
const S={bank:Math.max(SD.bank??50,30),pts:SD.pts||0,cards:SD.cards||Array(9).fill(0),sets:SD.sets||0,fuel:0,en:0,q:0,qt:0,wa:0,t:0,ph:0,push:0,slow:0,cool:0,regen:0,kick:0,flash:Array(10).fill(0),mode:'play',reel:0,rv:0,msg:'',mt:0,combo:0,scan:0};
let mute=!!SD.mute,live=false;
const save=()=>{try{localStorage.bountyrun=JSON.stringify({bank:S.bank,pts:S.pts,cards:S.cards,sets:S.sets,mute})}catch(e){}};
/* ---------- sound ---------- */
let ac;const snd=(f,f2,d,type='sine',v=.07,at=0)=>{if(mute||!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const tune=a=>a.forEach((f,i)=>{snd(f,f,.28,'triangle',.08,i*.1);snd(f*2,f*2,.16,'sine',.03,i*.1)});
let lc=0;const clink=(v=.035)=>{const n=performance.now();if(n-lc<38)return;lc=n;const f=rnd(2300,3600);snd(f,f*.985,.16,'sine',v);snd(f*1.51,f*1.5,.1,'sine',v*.6);snd(f*2.4,f*2.38,.05,'triangle',v*.4)};
const wake=()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)}catch(e){}if(ac&&ac.state!=='running')ac.resume()};
/* ---------- canvas helpers ---------- */
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'));return c};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const DF='"Big Shoulders Display",Impact,sans-serif';
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
function cover(x,i,X,Y,W,H,fy=.5){const k=Math.max(W/i.width,H/i.height),w=W/k,h=H/k;x.drawImage(i,(i.width-w)/2,(i.height-h)*fy,w,h,X,Y,W,H)}
/* ---------- start ---------- */
const [IM]=await Promise.all([Promise.all([...NAMES.map((_,i)=>img(`c${i}.jpg`)),img('back.jpg'),img('hero.jpg'),img('moon.jpg'),img('moonh.jpg')]),R.init(),document.fonts?Promise.race([Promise.all([document.fonts.load('800 40px "Big Shoulders Display"'),document.fonts.load('700 20px Barlow')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):0]);
const cardArt=NAMES.map((n,i)=>cnv(480,640,x=>{const rare=i===0;x.fillStyle=rare?'#d98a34':'#0d0f13';x.fillRect(0,0,480,640);x.save();x.beginPath();x.roundRect(12,12,456,616,16);x.clip();cover(x,IM[i],12,12,456,616,.3);const g=x.createLinearGradient(0,400,0,628);g.addColorStop(0,'rgba(8,9,12,0)');g.addColorStop(.6,'rgba(8,9,12,.82)');g.addColorStop(1,'rgba(8,9,12,.96)');x.fillStyle=g;x.fillRect(0,400,480,240);x.restore();
 x.fillStyle='#ffb95a';x.font='700 24px Barlow,sans-serif';x.fillText(ROLE[i]+(rare?'  (rare)':''),32,548);x.fillStyle='#fff';let z=62;do{x.font=`800 ${z}px ${DF}`;z-=2}while(x.measureText(n).width>360);x.fillText(n,32,602);x.fillStyle='#cfc9bd';x.font='700 22px Barlow,sans-serif';x.textAlign='right';x.fillText(i+1+'/9',450,602)}));
const ren=new T.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene;sc.background=new T.Color('#07080b');const cam=new T.PerspectiveCamera(34,1,1,80);
{const e=new T.Scene,b=(x,y,z,w,h,d,c,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};
 e.background=new T.Color('#0c0f16');b(0,9,0,9,.2,1.2,'#fff4e2',14);b(0,9,5,9,.2,.6,'#dfe9ff',9);b(-9,3,0,.2,7,1.2,'#ff8a2a',9);b(9,3,0,.2,7,1.2,'#ff8a2a',9);b(0,4,-9,12,5,.2,'#8fa3bd',1.5);b(-6,2,9,3,5,.2,'#5570a8',3);b(6,4,9,2,2,.2,'#ffffff',6);b(0,-6,0,30,.2,30,'#1a1410',1);
 const p=new T.PMREMGenerator(ren);sc.environment=p.fromScene(e,.02).texture;sc.environmentIntensity=1.05}
const std=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
// brushed steel texture
const brush=tex(cnv(256,256,x=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'60,60,60'},${Math.random()*.16})`;x.fillRect(Math.random()*256,0+Math.random()*256,rnd(30,200),1)}}),false);brush.wrapS=brush.wrapT=T.RepeatWrapping;brush.repeat.set(2,2);
const steel=std('#aeb4bb',1,.42,{roughnessMap:brush}),dark=std('#1a1d22',.7,.45),black=std('#0b0c0f',.4,.6),brass=std('#d69a4c',1,.28),paint=std('#c78a1f',.35,.5),teal=std('#1d5a5c',.4,.45);
const glow=(c,i=2.4)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:true});
function box(w,h,d,m,x,y,z,o={}){const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=o.cast!==false;b.receiveShadow=true;if(o.rx)b.rotation.x=o.rx;if(o.ry)b.rotation.y=o.ry;if(o.rz)b.rotation.z=o.rz;(o.p||sc).add(b);return b}
/* ---------- physics world ---------- */
const W=new R.World({x:0,y:-26,z:0});W.timestep=1/60;
const fixed=(hx,hy,hz,x,y,z,o={})=>{const d=R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(o.f??.25).setRestitution(.12);if(o.rx)d.setRotation({x:Math.sin(o.rx/2),y:0,z:0,w:Math.cos(o.rx/2)});return W.createCollider(d)};
const HX=4.5,EDGE=3,ZB=-4.2;
fixed(HX,.5,3.6,0,-.5,EDGE-3.6);fixed(7,8,.5,0,7,ZB-.5);
for(const s of[-1,1]){fixed(.5,4,2.95,s*(HX+.5),3.4,ZB+2.95);fixed(.3,6,5,s*6,0,2.5)}
fixed(6,.1,1.6,0,-1.75,4.25,{rx:.62,f:.06});fixed(6,2,.2,0,-1.5,5.7);fixed(7,6,.1,0,6,5.2);
for(const[x,y]of PEGS())W.createCollider(R.ColliderDesc.capsule(.6,.07).setTranslation(x,y,-3.6).setRotation({x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}).setRestitution(.35).setFriction(.1));
function PEGS(){return[[-3.6,2.55],[-2.4,2.55],[-1.2,2.55],[1.2,2.55],[2.4,2.55],[3.6,2.55],[-3,1.95],[-1.8,1.95],[1.8,1.95],[3,1.95]]}
fixed(HX,.05,.05,0,.05,EDGE-.05,{f:.1});const PH=.35,PD=2.6;const pusher=W.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,PH,-5));W.createCollider(R.ColliderDesc.cuboid(HX-.03,PH,PD).setFriction(.45),pusher);
const front=()=>pusher.translation().z+PD;
const CR=.47,CH=.065,coins=[],cards=[],fly=[];
function coin(x,y,z,q,v,k){const b=W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(q||{x:0,y:0,z:0,w:1}).setLinearDamping(.12).setAngularDamping(.5));W.createCollider(R.ColliderDesc.cylinder(CH,CR).setFriction(.22).setRestitution(.18).setDensity(2),b);if(v)b.setLinvel(v,true);const c={b,k:k??(Math.random()<.68?0:Math.random()<.7?1:2),out:0};coins.push(c);return c}
const QF={x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2};
function dropCoin(x,y=3.5,vx=0,vy=0){const a=rnd(-.4,.4),q=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2+a,0,rnd(-.3,.3)));const c=coin(x,y,-3.35,q,{x:vx,y:vy,z:rnd(.1,.6)});c.b.setAngvel({x:rnd(-3,3),y:rnd(-2,2),z:rnd(-3,3)},true)}
/* ---------- machine ---------- */
// deck, walls, trough
box(HX*2,.5,7.2,steel,0,-.25,EDGE-3.6);box(HX*2+.1,.7,.1,brass,0,-.25,EDGE+.03);
const pm=box(HX*2-.06,PH*2,PD*2,steel,0,PH,-5);const lip=new T.Mesh(new T.BoxGeometry(HX*2-.06,.1,.06),glow('#ff9a2e',1.6));lip.position.set(0,PH-.12,PD+.01);pm.add(lip);
box(12,.2,3.2,std('#3a3f46',.9,.5,{roughnessMap:brush}),0,-1.85,4.25,{rx:.62});
const glass=new T.MeshPhysicalMaterial({color:'#bcd2dc',metalness:0,roughness:.05,transparent:true,opacity:.13,envMapIntensity:2});
for(const s of[-1,1]){box(.16,1.1,5.8,dark,s*(HX+.12),.3,ZB+2.9);const g=box(.08,2.1,5.6,glass,s*(HX+.1),1.85,ZB+2.9,{cast:false});g.receiveShadow=false;box(.2,.08,5.7,brass,s*(HX+.1),2.92,ZB+2.9);
 box(1.1,.2,4,black,s*(HX+.75),-1.7,2.9);
 // cabinet sides with art and light strips
 const wall=new T.Group;wall.position.set(s*5.55,0,ZB-.2);wall.rotation.y=s*.36;sc.add(wall);box(.3,17,6.4,dark,s*.17,4.6,3.2,{p:wall});
 const a=new T.Mesh(new T.PlaneGeometry(4.3,7.7),new T.MeshStandardMaterial({map:tex(cnv(720,1280,x=>{cover(x,s<0?IM[10]:IM[2],0,0,720,1280,.4);x.strokeStyle='#d69a4c';x.lineWidth=14;x.strokeRect(7,7,706,1266)})),roughness:.35,metalness:0,emissiveIntensity:.55}));a.material.emissive=new T.Color('#fff');a.material.emissiveMap=a.material.map;a.position.set(-s*.02,6.6,2.75);a.rotation.y=-s*Math.PI/2;wall.add(a);
 for(const z of[.35,5.15]){const l=new T.Mesh(new T.BoxGeometry(.1,8.4,.1),glow('#ff9330',2.6));l.position.set(-s*.06,6.6,z);wall.add(l)}}
// back panel
const back=new T.Mesh(new T.PlaneGeometry(11.6,14.5),new T.MeshBasicMaterial({map:tex(cnv(1024,1280,x=>{cover(x,IM[9],0,0,1024,1280);x.fillStyle='rgba(6,8,14,.22)';x.fillRect(0,0,1024,1280)}))}));back.material.color.setScalar(.85);back.position.set(0,6.1,ZB-.05);sc.add(back);
box(11.4,.5,.5,dark,0,1.02,ZB-.2);
for(const[x,y]of PEGS()){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,1.1,12),brass);p.rotation.x=Math.PI/2;p.position.set(x,y,-3.65);p.castShadow=true;sc.add(p)}
// launcher: a crane mast that throws the coins
const gun=new T.Group;gun.position.set(0,2.15,-3.78);sc.add(gun);{const m=(g,mt,y,z=0)=>{const q=new T.Mesh(g,mt);q.position.set(0,y,z);q.castShadow=true;gun.add(q);return q};m(new T.CylinderGeometry(.34,.46,1.3,24),paint,-.3);m(new T.CylinderGeometry(.42,.42,.16,24),brass,.38);m(new T.CylinderGeometry(.5,.5,.12,24),dark,-.85);const r=m(new T.TorusGeometry(.42,.045,10,30),glow('#ffb347',3),.5);r.rotation.x=Math.PI/2}
// wheel
const WY=5.75,WR=2.32,TABS=['3','star','2','card','5','scan','3','star','2','10'],wheel=new T.Group;wheel.position.set(0,WY,-3.78);sc.add(wheel);
{const t=(r,w,m,z)=>{const q=new T.Mesh(new T.TorusGeometry(r,w,16,80),m);q.position.z=z;q.castShadow=true;wheel.add(q)};t(1.86,.16,paint,0);t(1.62,.06,brass,.12);t(2.02,.04,brass,.12);const d=new T.Mesh(new T.CylinderGeometry(1.8,1.8,.16,64),dark);d.rotation.x=Math.PI/2;d.position.z=-.12;wheel.add(d);for(let i=0;i<10;i++){const q=new T.Mesh(new T.BoxGeometry(.5,.12,.12),steel);const a=(i+.5)*TAU/10;q.position.set(Math.cos(a)*1.45,Math.sin(a)*1.45,.05);q.rotation.z=a;wheel.add(q)}}
const mt=new T.Texture(IM[11]),mh=new T.Texture(IM[12]);mt.colorSpace=T.SRGBColorSpace;for(const t of[mt,mh]){t.needsUpdate=true;t.anisotropy=4}
const moon=new T.Mesh(new T.SphereGeometry(1.18,64,48),new T.MeshStandardMaterial({map:mt,bumpMap:mh,bumpScale:5,roughness:.95,emissive:'#fff',emissiveMap:mt,emissiveIntensity:.18}));moon.position.set(0,WY,-3.75);moon.castShadow=true;sc.add(moon);
const icon=c=>tex(cnv(256,256,x=>{const col={card:'#c4481c',scan:'#0f7a6d',star:'#8a5a10','10':'#a3232a'}[c]||'#22384f';x.fillStyle=col;x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,110,10,128,128,170);g.addColorStop(0,'rgba(255,240,210,.5)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,256,256);x.strokeStyle='#ffe2ae';x.lineWidth=10;x.strokeRect(14,14,228,228);x.fillStyle='#fff';x.textAlign='center';
 const tt=(s,y,z)=>{x.font=`800 ${z}px ${DF}`;x.fillText(s,128,y)};if(c==='card'){x.save();x.translate(128,100);x.rotate(-.12);x.fillRect(-38,-52,76,104);x.fillStyle=col;x.fillRect(-28,-42,56,62);x.restore();tt('Card',222,72)}else if(c==='scan'){x.strokeStyle='#fff';x.lineWidth=9;for(const r of[20,42,62]){x.beginPath();x.arc(128,98,r,0,TAU);x.stroke()}x.beginPath();x.moveTo(128,98);x.lineTo(176,56);x.stroke();tt('Scan',224,72)}else if(c==='star'){tt('250',134,130);tt('points',206,64)}else{tt(c,150,170);tt('coins',220,70)}}));
const tabs=TABS.map((c,i)=>{const g=new T.Group,m=icon(c),b=new T.Mesh(new T.BoxGeometry(.92,.92,.2),[steel,steel,steel,steel,new T.MeshStandardMaterial({map:m,emissive:'#fff',emissiveMap:m,emissiveIntensity:.65,roughness:.3}),steel]);b.castShadow=true;const f=new T.Mesh(new T.BoxGeometry(1.04,1.04,.12),dark);f.position.z=-.06;g.add(b,f);wheel.add(g);g.m=b.material[4];return g});
const bulbs=[];for(let i=0;i<30;i++){const a=Math.PI/2-(i+.5)*TAU/30,b=new T.Mesh(new T.SphereGeometry(.075,12,8),new T.MeshBasicMaterial);b.position.set(Math.cos(a)*1.4,Math.sin(a)*1.4,-3.5);b.position.y+=WY;sc.add(b);bulbs.push(b)}
// screens
function screen(w,h,cw,ch,x,y,z,o={}){const c=cnv(cw,ch),t=tex(c),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.material.color.setScalar(o.k||1.5);const g=new T.Group;box(w+.3,h+.3,.3,o.m||dark,0,0,-.17,{p:g});m.position.z=.0;g.add(m);g.position.set(x,y,z);if(o.ry)g.rotation.y=o.ry;sc.add(g);return{c,x:c.getContext('2d'),t,k:''}}
const L=screen(1.75,1.15,280,184,-3.95,8.35,-3.7,{ry:.12}),P=screen(1.75,1.15,280,184,3.95,8.35,-3.7,{ry:-.12}),M=screen(5.3,.95,848,152,0,9.0,-3.6,{m:paint});
const SEG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
function digit(x,ch,X,Y,w,h){const s=ch===' '?'':SEG[+ch],t=w*.17,q={a:[t,0,w-2*t,t],d:[t,h-t,w-2*t,t],g:[t,h/2-t/2,w-2*t,t],f:[0,t*.6,t,h/2-t],b:[w-t,t*.6,t,h/2-t],e:[0,h/2+t*.4,t,h/2-t],c:[w-t,h/2+t*.4,t,h/2-t]};for(const k in q){x.fillStyle=s.includes(k)?'#ff4a22':'#2a0c07';x.fillRect(X+q[k][0],Y+q[k][1],q[k][2],q[k][3])}}
function led(s,label,v,n){const k=label+v;if(s.k===k)return;s.k=k;const x=s.x;x.fillStyle='#0a0604';x.fillRect(0,0,280,184);x.fillStyle='#ffd9a0';x.font=`800 44px ${DF}`;x.textAlign='center';x.fillText(label,140,50);const d=String(v).slice(-n).padStart(n,' '),w=Math.min(48,240/n-6),g=6,o=140-(n*(w+g)-g)/2;[...d].forEach((c,i)=>digit(x,c,o+i*(w+g),74,w,92));s.t.needsUpdate=true}
function board(){const x=M.x,sc=S.mode==='scan',k=sc?'s'+Math.round(S.scan*200):S.msg+S.fuel+S.mode;if(M.k===k)return;M.k=k;x.fillStyle='#100a04';x.fillRect(0,0,848,152);x.textAlign='center';
 if(sc){for(let i=0;i<21;i++){const d=Math.abs(i-10);x.fillStyle=d<1?'#ff5a2a':d<4?'#c98519':'#3a2a14';x.fillRect(24+i*38.5,58,30,70)}x.fillStyle='#fff';x.fillRect(24+(S.scan*.5+.5)*770,40,14,104);x.font=`800 38px ${DF}`;x.fillStyle='#ffd9a0';x.fillText('Tap to stop on the red mark',424,36)}
 else{x.fillStyle='#ffb347';let z=84;do{x.font=`800 ${z}px ${DF}`;z-=4}while(x.measureText(S.msg).width>800);x.fillText(S.msg,424,88);for(let i=0;i<8;i++){x.fillStyle=i<S.fuel?'#38d0b0':'#1d3a34';x.fillRect(150+i*82,112,72,24)}x.fillStyle='#ffd9a0';x.font=`800 32px ${DF}`;x.textAlign='right';x.fillText('Fuel',136,136)}
 M.t.needsUpdate=true}
// big reel
const DR=1.75,PRIZE=[['10 coins',()=>S.q+=10,'#22384f'],['1,000 points',()=>pts(1000),'#8a5a10'],['Free card',()=>dropCard(),'#a3431c'],['25 coins',()=>S.q+=25,'#22506a'],['500 points',()=>pts(500),'#5b4312'],['Full power',()=>power(100),'#0f6d61'],['15 coins',()=>S.q+=15,'#22384f'],['Mega haul 5,000',()=>{pts(5000);S.q+=20},'#a3232a']];
const RT=tex(cnv(512,2048,x=>PRIZE.forEach((p,i)=>{const y=i*256;x.fillStyle=p[2];x.fillRect(0,y,512,256);const g=x.createLinearGradient(0,y,0,y+256);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(.5,'rgba(255,235,200,.25)');g.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=g;x.fillRect(0,y,512,256);x.fillStyle='#ffdf9f';x.fillRect(0,y,512,6);x.fillStyle='#fff';x.textAlign='center';let z=120;do{x.font=`800 ${z}px ${DF}`;z-=4}while(x.measureText(p[0]).width>450);x.fillText(p[0],256,y+128+z*.36)})));
const drumG=new T.CylinderGeometry(1.75,1.75,3.5,64,1,true);{const u=drumG.attributes.uv;for(let i=0;i<u.count;i++){const a=u.getX(i),b=u.getY(i);u.setXY(i,1-b,a)}}
const drum=new T.Mesh(drumG,new T.MeshStandardMaterial({map:RT,emissive:'#fff',emissiveMap:RT,emissiveIntensity:.55,roughness:.35}));const drumP=new T.Group;drumP.position.set(0,10.65,-5.0);drum.rotation.z=Math.PI/2;drumP.add(drum);sc.add(drumP);
box(4.4,.3,.9,paint,0,11.72,-3.7);box(4.4,.2,.9,paint,0,9.63,-3.75);for(const s of[-1,1]){box(.42,2.2,.9,paint,s*2,10.66,-3.7);const n=new T.Mesh(new T.ConeGeometry(.2,.4,4),glow('#ff5a2a',2.5));n.rotation.z=s*Math.PI/2;n.position.set(s*1.62,10.65,-3.15);sc.add(n)}
// console with the big button
box(12.4,.5,4.6,dark,0,-1.55,7.6,{rx:.16});box(12.4,.3,.3,black,0,-.62,5.42);const strip=new T.Mesh(new T.BoxGeometry(12.2,.07,.07),glow('#ff9a35',3));strip.position.set(0,-.44,5.5);sc.add(strip);
const btn=new T.Group;btn.position.set(0,-1.12,7.35);btn.rotation.x=.16;sc.add(btn);{const c=new T.Mesh(new T.CylinderGeometry(1.32,1.42,.3,48),brass);c.castShadow=true;btn.add(c);const r=new T.Mesh(new T.TorusGeometry(1.2,.07,12,60),glow('#ffc067',3));r.rotation.x=Math.PI/2;r.position.y=.17;btn.add(r)}
const dome=new T.Mesh(new T.SphereGeometry(1.08,48,24,0,TAU,0,Math.PI/2),new T.MeshPhysicalMaterial({color:'#ff5a1f',roughness:.12,clearcoat:1,emissive:'#ff3c08',emissiveIntensity:.8}));dome.scale.y=.55;dome.position.y=.12;btn.add(dome);
{for(const s of[-1,1]){const c=tex(cnv(512,160,x=>{x.fillStyle=s<0?'#ffe3b4':'#ffab45';x.textAlign='center';x.font=`800 ${s<0?130:80}px ${DF}`;x.fillText(s<0?'Shoot':'Bounty Drop',256,s<0?122:110)}));const p=new T.Mesh(new T.PlaneGeometry(2.3,.72),new T.MeshBasicMaterial({map:c,transparent:true}));p.position.set(s*3.1,-1.22,7.4);p.rotation.x=-Math.PI/2+.16;sc.add(p)}}
// lights
const fill=new T.DirectionalLight('#ffe9cf',1.5);fill.position.set(-2,7,16);sc.add(fill);
const key=new T.SpotLight('#fff1dc',420,40,.62,.6,2);key.position.set(1.5,14.5,7.5);key.target.position.set(0,1,-1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.camera.near=6;key.shadow.camera.far=26;key.shadow.radius=4;sc.add(key,key.target);
for(const s of[-1,1]){const l=new T.PointLight('#ff8a35',26,14,2);l.position.set(s*4.2,4.4,0);sc.add(l)}const bl=new T.PointLight('#7fa6ff',22,14,2);bl.position.set(0,4,4);sc.add(bl);const hit=new T.PointLight('#ffd08a',0,12,2);hit.position.set(0,3.4,-2);sc.add(hit);
// coin model: raised rim, stamped crescent
const pr=[[0,CH*.62],[CR*.8,CH*.62],[CR*.86,CH],[CR*.96,CH],[CR,CH*.6],[CR,-CH*.6],[CR*.96,-CH],[CR*.86,-CH],[CR*.8,-CH*.62],[0,-CH*.62]].reverse().map(p=>new T.Vector2(...p));
const cg=new T.LatheGeometry(pr,36);{const p=cg.attributes.position,u=cg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/CR/2,.5+p.getZ(i)/CR/2);cg.computeVertexNormals()}
const bump=tex(cnv(256,256,x=>{x.fillStyle='#777';x.fillRect(0,0,256,256);x.filter='blur(1.5px)';x.fillStyle='#eee';x.beginPath();x.arc(128,128,56,0,TAU);x.fill();x.fillStyle='#777';x.beginPath();x.arc(152,114,48,0,TAU);x.fill();x.fillStyle='#ddd';for(let i=0;i<24;i++){const a=i*TAU/24;x.beginPath();x.arc(128+Math.cos(a)*86,128+Math.sin(a)*86,5,0,TAU);x.fill()}}),false);
const NC=330,cm=new T.InstancedMesh(cg,new T.MeshStandardMaterial({metalness:1,roughness:.24,bumpMap:bump,bumpScale:1.1}),NC);cm.castShadow=cm.receiveShadow=true;cm.frustumCulled=false;sc.add(cm);const CC=['#cfd3d8','#e8b04a','#c9794a'].map(c=>new T.Color(c));for(let i=0;i<NC;i++)cm.setColorAt(i,CC[0]);
const cbox=new T.BoxGeometry(1.35,.07,1.8),ctex=cardArt.map(c=>tex(c)),cback=std('#5a2a12',.3,.4),cedge=std('#e8dcc4',0,.6);
function dropCard(i,x=rnd(-2.4,2.4),y=3.2,z=rnd(.9,1.7)){if(i==null){const w=NAMES.map((_,j)=>(j?1:.45)*(S.cards[j]?1:2.2)*(cards.some(c=>c.i===j)?.05:1));let r=Math.random()*w.reduce((a,b)=>a+b);i=w.findIndex(v=>(r-=v)<0);if(i<0)i=1}
 const b=W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(new T.Quaternion().setFromEuler(new T.Euler(0,rnd(-.4,.4),0))).setCcdEnabled(true).setAngularDamping(2).setLinearDamping(.3));W.createCollider(R.ColliderDesc.cuboid(.675,.035,.9).setFriction(.35).setDensity(.9),b);
 const m=new T.Mesh(cbox,[cedge,cedge,new T.MeshStandardMaterial({map:ctex[i],roughness:.32,metalness:.05,emissive:'#fff',emissiveMap:ctex[i],emissiveIntensity:.22}),cback,cedge,cedge]);m.castShadow=m.receiveShadow=true;sc.add(m);cards.push({b,m,i});clink()}
/* ---------- rules ---------- */
const say=(s,t=2)=>{S.msg=s;S.mt=t;$('#say').textContent=s};
const pts=n=>S.pts+=n;
function power(n){const w=S.en;S.en=Math.min(100,S.en+n);if(w<100&&S.en>=100){say('Power ready!');tune([523,784,1047])}}
function fire(){if(!live)return;
 if(S.mode==='scan'){const d=Math.abs(S.scan);S.mode='play';if(d<.09){say('Bullseye! Reel spin!');startReel()}else if(d<.36){S.q+=8;say('Good scan: 8 coins');tune([659,784,988])}else{S.q+=3;say('Close: 3 coins');tune([440,523])}return}
 if(S.mode==='reel'){if(S.rv>5)S.rv=5;return}
 if(S.mode!=='play'||S.cool>0)return;if(S.bank<1){say('More coins coming');return}S.bank--;S.cool=.32;S.kick=1;fly.push({y:2.7,k:1,r:0});snd(180,620,.14,'sawtooth',.035);snd(90,60,.12,'sine',.12)}
function strike(){let best=-1,bd=9;for(let i=0;i<10;i++){let d=(S.wa+i*TAU/10-3*Math.PI/2)%TAU;d=Math.abs(d);d=Math.min(d,TAU-d);if(d<bd){bd=d;best=i}}
 const side=Math.random()<.5?-1:1;if(bd>.195){S.combo=0;power(2);dropCoin(side*.5,3.2,side*rnd(1,4),-1);snd(220,130,.14,'triangle',.08);return}
 const c=TABS[best];S.flash[best]=1;S.combo++;power(7);pts(25*S.combo);hit.intensity=90;S.fuel++;
 if(c==='card'){dropCard();say('Card drop!');tune([660,880,1175])}else if(c==='star'){pts(250);S.q++;say('250 points');tune([784,988])}else if(c==='scan'){S.mode='scan';S.sp=0;tune([440,660,880])}else{S.q+=+c;say(c+' coins');tune(c==='10'?[523,659,784,1047]:[659,784])}
 if(S.fuel>=8&&S.mode==='play'){say('Tank full! Reel spin!');startReel()}}
function startReel(){S.fuel=0;S.mode='reel';S.rv=rnd(13,16);S.tick=0}
function endReel(i){const p=PRIZE[i];S.mode='play';p[1]();say(p[0]+'!',3);hit.intensity=140;tune(i===7?[523,659,784,1047,1319,1568]:[523,659,784,1047])}
function use(p){if(S.en<100||!live)return;S.en=0;tune([392,523,659,784]);if(p==='rain'){S.q+=28;say('Coin rain!')}if(p==='push'){S.push=10;say('Big push!')}if(p==='slow'){S.slow=15;say('Slow wheel!')}}
let wt;function got(i){const nw=!S.cards[i];S.cards[i]++;pts(500);say(NAMES[i]+'!',3);tune([523,659,784,1047,1319]);const w=$('#win');w.textContent='';const c=cnv(480,640,x=>x.drawImage(cardArt[i],0,0)),p=document.createElement('p');p.textContent=nw?'New card!':'500 points';w.append(c,p);w.hidden=false;clearTimeout(wt);wt=setTimeout(()=>w.hidden=true,2100);drawCards();save()}
function turnIn(){if(!S.cards.every(n=>n>0))return;S.cards=S.cards.map(n=>n-1);S.sets++;pts(10000);S.q+=40;say('Full set: 10,000 points!',4);tune([523,659,784,1047,784,1047,1319,1568]);hit.intensity=200;drawCards();save()}
/* ---------- step ---------- */
function step(dt){S.t+=dt;S.cool-=dt;S.push-=dt;S.slow-=dt;S.kick*=.86;hit.intensity*=.94;
 if(S.mode!=='scan')S.wa=(S.wa+dt*(S.slow>0?.38:.95+.3*Math.sin(S.t*.37)))%TAU;
 if(S.mode==='scan'){S.sp+=dt;S.scan=Math.sin(S.sp*2.5+1.6);}
 if(S.mode==='reel'){S.reel+=S.rv*dt;if(S.rv>5)S.rv-=dt*3.4;else S.rv-=dt*2.6;const seg=Math.floor(S.reel/(TAU/8));if(seg!==S.tick){S.tick=seg;snd(900,700,.04,'square',.03)}
  if(S.rv<=.55){const n=Math.round(S.reel/(TAU/8))*(TAU/8);S.rv=.55;const d=n-S.reel;S.reel+=clamp(d,-dt*.9,dt*.9);if(Math.abs(d)<.01){S.reel=n;endReel((8-Math.round(n/(TAU/8))%8)%8)}else S.reel-=S.rv*dt}}
 if(S.bank<25){S.regen+=dt;if(S.regen>1.6){S.regen=0;S.bank++}}
 S.mt-=dt;if(S.mt<0)S.msg=S.bank<1?'More coins coming':'Tap to shoot';
 for(const f of fly){f.y+=dt*13;f.r+=dt*20;if(f.y>WY-WR-.1){f.dead=1;strike()}}for(let i=fly.length;i--;)if(fly[i].dead)fly.splice(i,1);
 S.qt-=dt;if(S.q>0&&S.qt<=0&&coins.length<270){S.q--;S.qt=.09;dropCoin(rnd(-3.8,3.8),rnd(3.2,3.7),rnd(-1,1),-2);clink(.02)}
 S.ph+=dt*1.55;const reach=S.push>0?3.1:1.75,want=-2.45+reach*(.5-.5*Math.cos(S.ph)),z=front();pusher.setNextKinematicTranslation({x:0,y:PH,z:z+clamp(want-z,-.05,.05)-PD});W.step();
 for(let i=coins.length;i--;){const c=coins[i],p=c.b.translation();if(!c.out&&p.y<-.75){c.out=.01;if(Math.abs(p.x)<HX+.15){S.bank++;pts(10);power(.6);clink(.05)}}if(c.out)c.out+=dt;if(c.out>1.5||p.y<-5||p.z>5.6&&c.out>.5){W.removeRigidBody(c.b);coins.splice(i,1)}}
 for(let i=cards.length;i--;){const c=cards[i],p=c.b.translation();if(p.y<-1.1){sc.remove(c.m);W.removeRigidBody(c.b);cards.splice(i,1);got(c.i)}}}
/* ---------- draw ---------- */
const O=new T.Object3D,on=new T.Color('#ffb347').multiplyScalar(3),off=new T.Color('#3a2210');
function draw(){let n=0;for(const c of coins){if(n>=NC)break;const p=c.b.translation(),q=c.b.rotation();O.position.set(p.x,p.y,p.z);O.quaternion.set(q.x,q.y,q.z,q.w);O.scale.setScalar(1);O.updateMatrix();cm.setMatrixAt(n,O.matrix);cm.setColorAt(n++,CC[c.k])}
 for(const f of fly){O.position.set(0,f.y,-3.45);O.rotation.set(Math.PI/2+f.r,0,0);O.updateMatrix();cm.setMatrixAt(n,O.matrix);cm.setColorAt(n++,CC[1])}cm.count=n;cm.instanceMatrix.needsUpdate=true;cm.instanceColor.needsUpdate=true;
 for(const c of cards){const p=c.b.translation(),q=c.b.rotation();c.m.position.set(p.x,p.y,p.z);c.m.quaternion.set(q.x,q.y,q.z,q.w)}
 pm.position.z=pusher.translation().z;lip.material.color.set(S.push>0?'#ff4a1c':'#ff9a2e').multiplyScalar(S.push>0?3.4:1.6);wheel.rotation.z=S.wa;moon.rotation.y=S.t*.12;
 tabs.forEach((g,i)=>{const a=i*TAU/10,f=S.flash[i]*=.94;g.position.set(Math.cos(a)*WR,Math.sin(a)*WR,.12+f*.35);g.rotation.z=-S.wa;g.scale.setScalar(1+f*.22);g.m.emissiveIntensity=.65+f*2.5});
 const lit=S.en/100*30;bulbs.forEach((b,i)=>b.material.color.copy(S.en>=100?(Math.floor(S.t*6)+i)%3?on:off:i<lit?on:off));
 drum.rotation.y=0;drumP.rotation.x=S.reel+RO;gun.position.y=2.15-S.kick*.2;dome.position.y=.12-S.kick*.2;dome.material.emissiveIntensity=.6+S.kick*2+.25*Math.sin(S.t*4);
 led(L,'Coins',Math.min(S.bank,9999),4);led(P,'Points',Math.min(S.pts,9999999),7);board();ren.render(sc,cam)}
let RO=-Math.PI/8;
/* ---------- page ---------- */
function drawCards(){const b=$('#cards');b.textContent='';NAMES.forEach((n,i)=>{const e=document.createElement('button');e.className=S.cards[i]?'':'no';e.setAttribute('aria-label',n+(S.cards[i]?', '+S.cards[i]+' collected':', not found yet'));e.append(cnv(180,240,x=>x.drawImage(cardArt[i],0,0,180,240)));if(S.cards[i]>1){const k=document.createElement('i');k.textContent=S.cards[i];e.append(k)}e.onclick=()=>show(i);b.append(e)});$('#turn').hidden=!S.cards.every(n=>n>0)}
function show(i){if(!S.cards[i]){say('Not found yet');return}const v=$('#view'),d=document.createElement('div'),x=document.createElement('button');v.textContent='';x.textContent='Close';d.append(cnv(480,640,g=>g.drawImage(cardArt[i],0,0)),x);v.append(d);v.hidden=false;v.onclick=()=>v.hidden=true;x.focus()}
let le=-1;function ui(){const e=Math.round(S.en);if(e!==le){le=e;$('#fill').style.width=e+'%';document.querySelectorAll('#powers button').forEach(b=>{b.disabled=e<100;b.classList.toggle('hot',e>=100)})}}
let dpr=Math.min(devicePixelRatio||1,2);
const FIT=[[-5.2,12.4,-3.9],[5.2,12.4,-3.9],[-5.6,-1.2,5.6],[5.6,-1.2,5.6],[0,-1.4,9]].map(p=>new T.Vector3(...p)),DIR=new T.Vector3(0,.4,1).normalize(),AT=new T.Vector3(0,3.6,0);
function size(){const w=innerWidth,h=innerHeight,port=w<=h;ren.setPixelRatio(dpr);ren.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();const a=$('#left').getBoundingClientRect(),b=$('#right').getBoundingClientRect(),r=port?[0,b.bottom+4,w,a.top+46]:[a.right+6,4,b.left-6,h-4],rw=r[2]-r[0],rh=r[3]-r[1];let lo=12,hi=70,bb;
 for(let i=0;i<22;i++){const d=(lo+hi)/2;cam.position.copy(AT).addScaledVector(DIR,d);cam.lookAt(AT);cam.updateMatrixWorld();cam.updateProjectionMatrix();bb=[9,9,-9,-9];for(const p of FIT){const q=p.clone().project(cam);bb=[Math.min(bb[0],q.x),Math.min(bb[1],q.y),Math.max(bb[2],q.x),Math.max(bb[3],q.y)]}if((bb[2]-bb[0])/2*w<=rw&&(bb[3]-bb[1])/2*h<=rh)hi=d;else lo=d}
 const cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2,tx=(r[0]+r[2])/w-1,ty=1-(r[1]+r[3])/h;cam.setViewOffset(w,h,(cx-tx)*w/2,-(cy-ty)*h/2,w,h);cam.updateProjectionMatrix();draw()}
let prev=0,acc=0,sv=0,slow=0,nf=0;
function loop(n){requestAnimationFrame(loop);const raw=(n-prev)/1000,dt=Math.min(.05,raw);prev=n;if(window.HOLD||document.hidden)return;if(live){acc+=dt;let k=0;while(acc>=1/60&&k++<3){step(1/60);acc-=1/60}if(k>=3)acc=0;if((sv+=dt)>4){sv=0;save()}}draw();ui();
 if(raw<.2){nf++;slow+=raw;if(nf===90){if(slow/90>.024&&dpr>1){dpr=Math.max(1,dpr-.35);size()}nf=slow=0}}}
$('#gl').addEventListener('pointerdown',e=>{e.preventDefault();wake();fire()});
addEventListener('keydown',e=>{if(e.code==='Space'&&live&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();wake();fire()}if(e.key==='Escape')$('#view').hidden=true});
document.querySelectorAll('#powers button').forEach(b=>b.onclick=()=>{use(b.dataset.p);b.blur()});$('#turn').onclick=turnIn;
const mi=()=>$('#mute').textContent=mute?'Sound off':'Sound on';mi();$('#mute').onclick=e=>{mute=!mute;mi();wake();save();e.currentTarget.blur()};
$('#go').onclick=()=>{wake();$('#menu').hidden=true;live=true;$('#go').blur();say('Good hunting');tune([392,523,659,784])};
addEventListener('resize',size);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
for(const p of PILE)coin(p[0],p[1],p[2],{x:p[3],y:p[4],z:p[5],w:p[6]},null,p[7]);
if(PILE.length){dropCard(null,-1.6,1.4,1.7);dropCard(null,1.4,1.4,.9);for(let i=0;i<40;i++)W.step()}
if(new URLSearchParams(location.search).has('test'))window.G={S,T,drum,cam,PRIZE,step,draw,ui,fire,use,coins,cards,coin,dropCard,dropCoin,got,W,front,startReel,turnIn,size,ren,setRO:v=>RO=v,live:()=>{live=true;$('#menu').hidden=true}};
drawCards();size();ui();$('#load').hidden=true;requestAnimationFrame(loop);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
