/* Practice: learn every move and combo, one at a time */
const TR=(()=>{const T={};let id,pal,goals,at,cnt,demo,rest,last,peak,partner=0,wait=0,ps=0,mem={};
const PN=['stands still','blocks','jumps','fights back'],COL={P:'p',K:'k',O:'o',F:'o',D:'o',S:'s',B:'b'},NM={P:'Punch',K:'Kick',O:'Power',F:'Power',D:'Power',S:'Super',B:'Block'},KY={P:'F',K:'G',O:'H',F:'H',D:'H',S:'T',B:'R'};
const done=()=>(SV.tr||(SV.tr={}))[id]||(SV.tr[id]=[]);
const el=document.createElement('div'),op=document.createElement('div');el.id='tr';op.id='tro';el.hidden=op.hidden=true;$('#fight').append(el,op);
const mk=()=>{const m=D[id].mv;goals=[{n:m[0],s:'P',c:1,h:'Tap Punch.'},{n:m[1],s:'K',c:1,h:'Tap Kick.'},{n:m[2],s:'O',c:1,h:'Tap Power.'},{n:m[3],s:'F',c:1,h:'Hold forward and tap Power.'},{n:m[4],s:'D',c:1,h:'Hold down and tap Power.'},{n:'Block',s:'B',c:3,h:'Hold Block when they hit you.'},{n:m[5],s:'S',c:1,h:'Tap Super when your blue bar is full.'},...CB[id].map((c,i)=>({n:c[0],s:c[1],c:3,x:i,h:'Tap the next button when the hit lands.'}))]};
const say=(t,good)=>{const e=el.querySelector('.sy');e.textContent=t;e.classList.toggle('ok',!!good)};
const draw=()=>{const g=goals[at],f=S&&S.F[0].f<0;el.innerHTML=`<div class="g"><button data-t="b" aria-label="Move before">◀</button><div><strong>${g.n}${done().includes(at)?' <i aria-label="done">★</i>':''}</strong><span>${at+1} of ${goals.length}</span></div><button data-t="n" aria-label="Next move">▶</button></div><div class="q">${[...g.s].map(k=>`<span class="u">${k==='F'?`<em class="fw">${f?'◀':'▶'}</em>`:k==='D'?'<em>▼</em>':''}<b class="${COL[k]}">${NM[k]}${touch?'':`<small>${KY[k]}</small>`}</b></span>`).join('')}${g.c>1?`<span class="dt" aria-label="${cnt} of ${g.c}">${Array.from({length:g.c},(_,i)=>`<i class="${i<cnt?'y':''}"></i>`).join('')}</span>`:''}</div><p class="sy" role="status">${g.h}</p>`;op.innerHTML=`<button data-t="s">Show me</button><button data-t="p">Partner ${PN[partner]}</button><button data-t="w">Speed: ${G?.slow?'slow':'normal'}</button>`};
const lit=n=>el.querySelectorAll('.u').forEach((e,i)=>e.classList.toggle('y',i<n));
const spot=d=>{S.Z=[];S.hold=S.flash=0;S.F.forEach((a,i)=>{Object.assign(a,{x:i?840+d/2:840-d/2,f:i?-1:1,y:0,vx:0,vy:0,s:'idle',t:0,k:'',b:'',bt:0,con:0,n:0,str:'',sT:0,stun:0,inv:0,cc:0,jg:0,hp:1000,g:100,ice:0,ak:0,wd:0})})};
const goto=i=>{at=(i+goals.length)%goals.length;cnt=0;demo=null;rest=0;peak=0;draw()};
const win=()=>{if(demo||rest)return;const g=goals[at];cnt++;SND.play('combo');if(cnt<g.c){draw();lit(g.s.length);say(cnt===1?'Good! Two more times.':'Great! One more time.',1);return}
 const d=done(),all=d.length>=goals.length;if(!d.includes(at))d.push(at);save();draw();lit(g.s.length);say('You got it!',1);rest=75;T.end=!all&&d.length>=goals.length};
/* the computer shows the move */
const show=()=>{const g=goals[at];rest=0;spot(g.s==='O'?380:g.s==='F'?240:g.s==='S'?260:130);demo={i:0,h:0,n:0,t:0};lit(0);say('Watch this.')};
const BT=()=>({P:16,K:32,O:64,F:64|(S.F[0].f>0?2:1),D:72,S:256,B:128});
T.me=()=>{const a=S.F[0],o=S.F[1];S.T=3600;for(const f of S.F)if(!f.cc||f.s==='idle')f.hp=1000;if(!(a.s==='atk'&&a.k==='S'))a.m=1000;if(PN[partner]==='blocks')o.g=100;a.g=Math.max(a.g,40);
 el.classList.toggle('lf',a.f<0);const fw=el.querySelector('.fw');if(fw&&fw.textContent!==(a.f>0?'▶':'◀'))el.querySelectorAll('.fw').forEach(e=>e.textContent=a.f>0?'▶':'◀');
 if(rest>0&&--rest===0){if(T.end){T.end=false;paused=true;box(`You know all of ${D[id].name}'s moves!`,'<p>Ten out of ten. Now try them in a real fight.</p>',[['Fight!',()=>{shut();mode='cpu';P.a=id;P.b=pal;versus()}],['Keep practicing',resume],['Pick another fighter',()=>{shut();stop();pick('train')},1]])}goto(at+1)}
 const g=goals[at];
 if(demo){const d=demo;d.t++;if(g.s==='B'){if(d.t>170){demo=null;spot(300);say('Your turn!',1)}return 128}
  if(d.h>0){if(--d.h===0)d.n=0}else if(d.t>25&&d.i<g.s.length&&(d.i===0||((a.con||a.sT>0)&&!a.b))){d.n=BT()[g.s[d.i++]];d.h=3;lit(d.i)}
  if(d.t>(g.s==='S'?250:g.s.length>1?210:120)){demo=null;spot(180);lit(0);say('Your turn!',1);one();return 0}return d.n}
 if(g.x!=null&&!rest){const s=a.str,m=s&&g.s.startsWith(s)?s.length:0;if(s!==last){if(m>=peak){lit(m);peak=m}else if(!m){if(peak&&peak<g.s.length)say(s?'Not that button. Start again.':'Almost! Tap the next button faster.');lit(0);peak=0}else{lit(m);peak=m}last=s}}
 return one()};
T.pal=()=>{const a=S.F[1],o=S.F[0],g=goals[at],d=Math.abs(a.x-o.x);ps++;if(rest)return 0;if(g.s==='B')return d>165?(a.f>0?2:1):ps%75<3?16:0;if(demo)return 0;
 switch(partner){case 1:return 128;case 2:return a.s==='idle'&&ps%70<3?4:0;case 3:return SIM.think(S,1,LVN(),mem)}return 0};
T.ev=e=>{if(!goals||demo||rest)return;const g=goals[at];if(g.x!=null){if(e.k==='combo'&&e.i===0&&e.n===g.x)win();return}
 if(g.s==='B'?e.k==='block'&&e.i===0:g.s==='S'?e.k==='super'&&e.i===0:e.k==='swing'&&e.i===0&&e.m===g.s)win()};
T.start=(a,b,bg)=>{id=a;pal=b;mk();at=goals.findIndex((_,i)=>!done().includes(i));if(at<0)at=0;cnt=0;demo=null;rest=0;peak=0;last='';partner=0;mem={};T.end=false;
 fight({ids:[a,b],bg,ai:[null,null],pl:[T.me,T.pal],tr:1,done(){}})};
T.begin=()=>{S.ph='fight';S.pt=100;spot(260);el.hidden=op.hidden=false;draw();T.size()};
T.off=()=>{el.hidden=op.hidden=true};
T.size=()=>{if(el.hidden)return;const r=cv.getBoundingClientRect();el.style.top=r.top+r.height*.205+'px';el.style.fontSize=op.style.fontSize=clamp(12,19,r.width*.0155)+'px';op.style.top=r.top+r.height*.215+'px';op.style.right=innerWidth-r.right+r.width*.014+'px'};
for(const w of[el,op])w.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!S)return;SND.play('ui');switch(b.dataset.t){case'b':goto(at-1);break;case'n':goto(at+1);break;case's':show();break;case'p':partner=(partner+1)%4;mem={};draw();break;case'w':G.slow=!G.slow;draw()}b.blur()});
return T})();
window.TR_OFF=TR.off;window.TR_SIZE=TR.size;
