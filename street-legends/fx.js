/* powers, sparks and smoke, all drawn by code */
const FX=(()=>{
const EL={dex:['#e6f4ff','#6fb4ff'],juliana:['#fff0a8','#ff6a1f'],raka:['#d6fbff','#1fa8d8'],hana:['#ffffff','#b58cff'],mateo:['#d9ffe9','#18c878'],niran:['#fff6c8','#ffb52b'],mei:['#efffe8','#7fe0a0'],tetsu:['#ffe9c8','#c08a50'],devika:['#fff3b8','#e8a21c'],misha:['#ffe6b0','#ff9a2e'],kaito:['#ffffff','#8fd8ff'],krieg:['#ffffff','#5c8cff']};
const T=Math.PI*2,R=Math.random,cache={};
const glow=c=>{if(cache[c])return cache[c];const v=document.createElement('canvas');v.width=v.height=128;const g=v.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,c);q.addColorStop(.35,c+'99');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(0,0,128,128);return cache[c]=v};
let p=[],low=false;
const add=(k,o)=>{if(p.length<(low?170:340))p.push({k,t:0,l:.5,x:0,y:0,vx:0,vy:0,g:0,r:10,w:3,a:0,va:0,c:'#ffffff',...o})};
const G=(g,c,x,y,r,a=1)=>{g.globalAlpha=a;g.drawImage(glow(c),x-r,y-r,r*2,r*2);g.globalAlpha=1};
/* a sharp moon shape */
const moon=(g,x,y,r,a,sp,w,c,al=1)=>{g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=al;g.fillStyle=c;g.beginPath();const n=14;for(let i=0;i<=n;i++){const q=-sp+2*sp*i/n;g.lineTo(Math.cos(q)*r,Math.sin(q)*r)}for(let i=n;i>=0;i--){const u=2*i/n-1,q=sp*u,k=r-w*(1-u*u);g.lineTo(Math.cos(q)*k,Math.sin(q)*k)}g.closePath();g.fill();g.restore()};
const bolt=(g,x0,y0,x1,y1,w,c,c2,j=.16)=>{const n=9,d=Math.hypot(x1-x0,y1-y0),pt=[[x0,y0]];for(let i=1;i<n;i++)pt.push([x0+(x1-x0)*i/n+(R()-.5)*d*j,y0+(y1-y0)*i/n+(R()-.5)*d*j]);pt.push([x1,y1]);g.lineJoin='round';g.lineCap='round';for(const[ww,cc,al]of[[w*3.4,c2,.3],[w*1.5,c2,.9],[w*.6,c,1]]){g.globalAlpha=al;g.lineWidth=ww;g.strokeStyle=cc;g.beginPath();pt.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}g.globalAlpha=1};
function draw(g,back){for(const q of p){if(!!q.b!==back)continue;const u=q.t/q.l,o=1-u;g.save();
 if(q.k==='spark'){g.globalCompositeOperation='lighter';g.globalAlpha=o;g.strokeStyle=q.c;g.lineWidth=q.w*o+.5;g.lineCap='round';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.035,q.y-q.vy*.035);g.stroke()}
 else if(q.k==='glow'){g.globalCompositeOperation='lighter';G(g,q.c,q.x,q.y,q.r*(1+u*(q.gr??.6)),o*(q.al||1))}
 else if(q.k==='ring'){g.globalCompositeOperation='lighter';g.globalAlpha=o;g.strokeStyle=q.c;g.lineWidth=q.w*o+.5;g.beginPath();g.ellipse(q.x,q.y,q.r+(q.r1-q.r)*(1-o*o),(q.r+(q.r1-q.r)*(1-o*o))*(q.sy||1),q.a,0,T);g.stroke()}
 else if(q.k==='dust'){G(g,q.c,q.x,q.y,q.r*(1+u*1.6),o*(q.al||.5))}
 else if(q.k==='moon'){g.globalCompositeOperation='lighter';const e=1-(1-u)**3;moon(g,q.x,q.y,q.r*(1+u*.25),q.a+q.va*e,q.sp||1.2,q.w*o+2,q.c2||q.c,o*.7);moon(g,q.x,q.y,q.r*(1+u*.25)-2,q.a+q.va*e,(q.sp||1.2)*.9,q.w*.55*o+1,q.c,o)}
 else if(q.k==='shard'){g.globalAlpha=Math.min(1,o*2);g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle=q.c;g.beginPath();g.moveTo(-q.r,q.r*.5);g.lineTo(q.r*.2,-q.r);g.lineTo(q.r,q.r*.3);g.closePath();g.fill();g.fillStyle='#0003';g.beginPath();g.moveTo(-q.r,q.r*.5);g.lineTo(q.r*.2,-q.r);g.lineTo(0,q.r*.4);g.closePath();g.fill()}
 else if(q.k==='bolt'){g.globalCompositeOperation='lighter';g.globalAlpha=o;bolt(g,q.x,q.y,q.x1,q.y1,q.w*o+1,q.c,q.c2)}
 g.restore()}}
const tick=dt=>{for(const q of p){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;q.vx*=1-(q.dr||0)*dt;q.vy*=1-(q.dr||0)*dt;if(q.k!=='moon')q.a+=q.va*dt;if(q.fl&&q.y>q.fl){q.y=q.fl;q.vy*=-.35;q.vx*=.6}}p=p.filter(q=>q.t<q.l)};
const sparks=(n,x,y,c,v=700,o)=>{for(let i=0;i<n;i++){const a=R()*T,s=v*(.3+R()*.7);add('spark',{x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.18+R()*.25,w:2+R()*4,c,dr:4,...o})}};
const dust=(n,x,y,c='#b9a994',v=160,o)=>{for(let i=0;i<n;i++)add('dust',{x:x+(R()-.5)*50,y:y-R()*12,vx:(R()-.5)*2*v,vy:-R()*60,l:.35+R()*.4,r:16+R()*22,c,dr:3,al:.4,...o})};
/* how each power looks when it lands */
function pop(id,x,y,big,f=1){const[c,d]=EL[id],n=big?1.6:1;add('glow',{x,y,r:78*n,c:d,l:.26});add('glow',{x,y,r:32*n,c,l:.16});sparks(12*n|0,x,y,c,760*n);
 if(id==='dex'||id==='niran')for(let i=0;i<3;i++)add('ring',{x,y,r:20,r1:(90+i*60)*n,w:10-i*2,c:i?d:c,l:.32+i*.1});
 else if(id==='juliana'||id==='misha')for(let i=0;i<16*n;i++)add('glow',{x:x+(R()-.5)*60,y:y+(R()-.5)*60,vx:(R()-.5)*260,vy:-80-R()*240,r:14+R()*26,c:R()<.5?d:c,l:.3+R()*.35,gr:-.6});
 else if(id==='raka')for(let i=0;i<20*n;i++)add('spark',{x,y,vx:(R()-.5)*620,vy:-R()*620,g:1700,l:.6,w:5+R()*6,c:R()<.5?c:d});
 else if(id==='hana'||id==='mateo')for(let i=0;i<3;i++)add('moon',{x:x-f*50,y:y+(i-1)*26,r:88*n,a:f>0?(i-1)*.25:Math.PI+(i-1)*.25,sp:.95,w:22,c,c2:d,l:.24+i*.04,va:.2});
 else if(id==='mei')for(let i=0;i<5;i++)add('ring',{x,y,r:16+i*8,r1:(60+i*34)*n,sy:.45,a:i*.6,va:4,w:5,c:i%2?c:d,l:.45});
 else if(id==='tetsu')for(let i=0;i<12*n;i++)add('shard',{x,y,vx:(R()-.5)*520,vy:-200-R()*420,g:1700,r:6+R()*12,a:R()*6,va:(R()-.5)*16,c:R()<.5?'#8b6a48':'#c9a578',l:.8,fl:655});
 else if(id==='kaito')for(let i=0;i<14*n;i++)add('shard',{x,y,vx:(R()-.5)*560,vy:-R()*520,g:1300,r:5+R()*12,a:R()*6,va:(R()-.5)*12,c:R()<.5?'#dff6ff':'#8fd0f5',l:.75,fl:655});
 else if(id==='devika')for(let i=0;i<22*n;i++)add('glow',{x,y,vx:(R()-.5)*420,vy:(R()-.6)*380,g:260,r:5+R()*9,c:R()<.5?c:d,l:.5+R()*.4,gr:0});
 else if(id==='krieg')for(let i=0;i<5*n;i++){const a=R()*T,r=120*n;add('bolt',{x,y,x1:x+Math.cos(a)*r,y1:y+Math.sin(a)*r,w:4,c,c2:d,l:.2+R()*.12})}}
const hit=(x,y,big,f)=>{add('glow',{x,y,r:big?92:58,c:'#ffe9b0',l:.16});sparks(big?22:11,x,y,'#fff2c4',big?1100:760);add('ring',{x,y,r:10,r1:big?150:84,w:big?12:7,c:'#fff',l:.2});add('moon',{x:x-f*30,y,r:big?100:62,a:f>0?0:Math.PI,sp:1,w:big?34:20,c:'#fff',c2:'#ffb53d',l:.18,va:.3})};
const block=(x,y,f)=>{add('moon',{x:x+f*40,y,r:92,a:f>0?Math.PI:0,sp:.9,w:20,c:'#fff',c2:'#4cc3ff',l:.22});sparks(7,x,y,'#bfe8ff',480)};
/* flying powers */
function shot(g,z,t){const[c,d]=EL[z.id],{x,y,r,f}=z;g.save();
 if(z.g){const id=z.id;if(z.q){g.globalCompositeOperation='lighter';bolt(g,x-f*150,652,x+f*30,652,7,c,d,.1);bolt(g,x,655,x+(R()-.5)*50,655-90-R()*70,5,c,d);G(g,d,x,640,80,.8)}
  else{const col=id==='misha'?['#ffb14a','#ffe2a4']:['#c9a578','#ffe9c8'];if(R()<.8)add('shard',{x,y:650,vx:(R()-.5)*200,vy:-260-R()*300,g:1800,r:7+R()*13,a:R()*6,va:(R()-.5)*16,c:R()<.5?'#8b6a48':'#b8946a',l:.5,fl:655});dust(1,x,650,'#c8b79c',90);
   g.fillStyle='#1c1410cc';g.beginPath();g.moveTo(x-f*170,656);for(let i=0;i<=8;i++)g.lineTo(x-f*(170-i*24),655-(i%2?9:3)-(i*1.2));g.lineTo(x+f*24,658);for(let i=8;i>=0;i--)g.lineTo(x-f*(170-i*24),660+(i%2?8:2));g.fill();
   g.fillStyle=col[0];for(let i=0;i<4;i++){const h=(38+((t*60+i*17)%23)*1.7)*(1-i*.2);g.beginPath();g.moveTo(x-f*i*34-16,656);g.lineTo(x-f*i*34+f*10,656-h*1.6);g.lineTo(x-f*i*34+18,656);g.fill()}g.globalCompositeOperation='lighter';G(g,col[0],x,640,90,.55)}g.restore();return}
 g.globalCompositeOperation='lighter';G(g,d,x,y,r*2.1,.75);
 switch(z.id){
 case'dex':for(let i=0;i<4;i++){const u=(t*3+i/4)%1;g.globalAlpha=1-u;g.strokeStyle=i%2?c:d;g.lineWidth=8*(1-u)+1;g.beginPath();g.ellipse(x-f*i*14,y,r*(.35+u*.5),r*(.7+u*.8),0,0,T);g.stroke()}g.globalAlpha=1;G(g,c,x,y,r*.8);break;
 case'niran':for(let i=0;i<3;i++){const k=1+Math.sin(t*22-i)*.08;g.globalAlpha=1-i*.28;g.strokeStyle=i?d:c;g.lineWidth=11-i*3;g.beginPath();g.ellipse(x-f*i*26,y,r*.42*k,r*1.15*k,0,0,T);g.stroke()}g.globalAlpha=1;G(g,c,x,y,r*.6,.8);break;
 case'juliana':for(let i=0;i<9;i++){const u=(t*2.6+i/9)%1;G(g,i%3?d:'#ffb52b',x-f*u*r*2.4,y+Math.sin(t*18+i*2)*r*.35*u,r*(.95-u*.7),1-u*.8)}G(g,c,x,y,r*.75);G(g,'#ffffff',x+f*4,y,r*.4);break;
 case'raka':g.globalCompositeOperation='source-over';{const q=g.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);q.addColorStop(0,'#eaffff');q.addColorStop(.4,'#52cdee');q.addColorStop(1,'#0f6f9ee0');g.fillStyle=q;g.beginPath();for(let i=0;i<=26;i++){const a=i/26*T,k=r*(1+Math.sin(a*5+t*14)*.05);g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=5;for(let i=0;i<3;i++){g.beginPath();g.arc(x,y,r*(.45+i*.2),t*9+i*2,t*9+i*2+1.7);g.stroke()}}if(R()<.5)add('spark',{x:x-f*r,y:y+(R()-.5)*r,vx:-f*120,vy:-120,g:900,c,l:.4,w:6});break;
 case'hana':moon(g,x-f*r,y,r*1.9,f>0?0:Math.PI,.75,34,d,.8);moon(g,x-f*r,y,r*1.86,f>0?0:Math.PI,.7,17,'#fff',1);if(R()<.7)add('glow',{x,y:y+(R()-.5)*r*2,r:9,c,l:.3,gr:-.5});break;
 case'mateo':for(let i=-1;i<2;i++){moon(g,x-f*r*1.1-f*Math.abs(i)*10,y+i*20,r*1.35,f>0?i*.22:Math.PI-i*.22,.62,20,d,.85);moon(g,x-f*r*1.1-f*Math.abs(i)*10,y+i*20,r*1.32,f>0?i*.22:Math.PI-i*.22,.55,9,'#fff',1)}break;
 case'mei':g.lineCap='round';for(let i=0;i<7;i++){const a=t*12+i*.9;g.globalAlpha=.9-i*.1;g.strokeStyle=i%2?c:d;g.lineWidth=7-i*.6;g.beginPath();g.ellipse(x-f*i*17,y+Math.sin(a)*9,r*(.3+i*.03),r*(.95-i*.08),0,a,a+3.6);g.stroke()}break;
 case'devika':{const n=16;g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round';const pt=i=>[x-f*i*15,y+Math.sin(t*16-i*.55)*(12+i*1.4)];for(const[w,cc]of[[27,'#8a5200'],[21,'#e8a21c'],[8,'#fff0ae']]){g.strokeStyle=cc;for(let i=0;i<n;i++){g.lineWidth=w*(1-i/n*.8);g.beginPath();g.moveTo(...pt(i));g.lineTo(...pt(i+1));g.stroke()}}const[a,b]=pt(0);g.translate(a,b);g.scale(f,1);g.strokeStyle='#8a5200';g.lineWidth=4;g.fillStyle='#e8a21c';g.beginPath();g.moveTo(8,-12);g.quadraticCurveTo(-14,-46,-44,-34);g.quadraticCurveTo(-34,0,-44,34);g.quadraticCurveTo(-14,46,8,12);g.closePath();g.fill();g.stroke();g.strokeStyle='#fff0ae';g.lineWidth=3;for(const q of[-1,1]){g.beginPath();g.moveTo(-32,q*22);g.quadraticCurveTo(-16,q*26,0,q*10);g.stroke()}g.strokeStyle='#8a5200';g.lineWidth=4;g.fillStyle='#ffd65c';g.beginPath();g.moveTo(-6,-17);g.quadraticCurveTo(22,-20,44,-5);g.lineTo(28,2);g.lineTo(42,11);g.quadraticCurveTo(18,20,-6,15);g.closePath();g.fill();g.stroke();g.fillStyle='#c4160a';g.beginPath();g.moveTo(10,-10);g.lineTo(25,-6);g.lineTo(13,-3);g.fill();g.strokeStyle='#c4160a';g.lineWidth=2.5;g.beginPath();g.moveTo(32,3);g.lineTo(54,4);g.lineTo(62,-2);g.moveTo(54,4);g.lineTo(62,9);g.stroke();g.scale(f,1);g.translate(-a,-b);if(R()<.6)add('glow',{x:x-f*60,y,vx:0,vy:(R()-.5)*90,r:9,c:d,l:.5,gr:0})}break;
 case'kaito':g.globalCompositeOperation='source-over';for(let i=0;i<6;i++){const a=i/6*T+t*5;g.fillStyle=i%2?'#e9faff':'#a5dcf7';g.beginPath();g.moveTo(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15);g.lineTo(x+Math.cos(a+.6)*r*.45,y+Math.sin(a+.6)*r*.45);g.lineTo(x+Math.cos(a-.6)*r*.45,y+Math.sin(a-.6)*r*.45);g.fill()}g.globalCompositeOperation='lighter';G(g,'#ffffff',x,y,r*.8);if(R()<.7)add('dust',{x,y,vx:-f*60,vy:20,r:22,c:'#d7eefc',l:.6,al:.4});break;
 default:G(g,c,x,y,r*.95);G(g,'#ffffff',x,y,r*.55);for(let i=0;i<4;i++){const a=R()*T;bolt(g,x,y,x+Math.cos(a)*r*1.9,y+Math.sin(a)*r*1.9,3.4,c,d,.3)}}
 g.restore()}
/* streaks behind a rush, light around a rise, and the smoke that follows a super */
function trail(id,x,y,f,k){const[c,d]=EL[id];add('glow',{x:x-f*20,y:y-60-R()*200,vx:-f*120,r:24+R()*30,c:d,l:.3,al:.6,b:1});if(k==='rush')add('spark',{x,y:y-40-R()*260,vx:f*-900,vy:0,l:.2,w:5,c,b:1});else add('spark',{x:x+(R()-.5)*130,y:y-R()*160,vx:0,vy:-700,l:.25,w:5,c});
 if(id==='krieg'&&R()<.6)add('bolt',{x:x+(R()-.5)*120,y:y-R()*300,x1:x+(R()-.5)*220,y1:y-R()*320,w:3,c,c2:d,l:.12});if(id==='tetsu'||id==='misha'||id==='dex')dust(1,x-f*30,655)}
function boom(id,x,f){const[c,d]=EL[id];for(let i=0;i<4;i++)add('ring',{x,y:470,r:30,r1:260+i*150,w:22-i*4,c:i%2?d:c,l:.5+i*.12});for(let i=0;i<4;i++)pop(id,x+(R()-.5)*240,470+(R()-.5)*240,1,f);dust(14,x,650,'#c8b79c',520)}
function lash(id,x,y,f){const[c,d]=EL[id];add('moon',{x:x-f*20,y,r:110+R()*60,a:R()*T,sp:.8+R()*.5,w:26,c:'#ffffff',c2:d,l:.22,va:(R()-.5)*2});if(R()<.6)pop(id,x,y,0,f)}
return{EL,add,draw,tick,sparks,dust,pop,hit,block,shot,trail,boom,lash,bolt,moon,G,glow,clear(){p=[]},set low(v){low=v},get n(){return p.length}}})();
