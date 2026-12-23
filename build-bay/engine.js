/* Build Bay: the science. Real circuit maths (nodal analysis), gear trains, launch physics, hydraulics and a small robot.
   No drawing in here, so it can be tested on its own. */
const BB = {};
const ROT = [(x,y)=>[x,y],(x,y)=>[-y,x],(x,y)=>[-x,-y],(x,y)=>[y,-x]];
const TWO=[[0,0],[2,0]], TRI=[[0,0],[1,-1],[1,1]];
/* k = kind of part for the maths */
BB.TYPES = {
  bat:{k:'bat',pins:TWO}, sw:{k:'sw',pins:TWO,sym:1}, btn:{k:'btn',pins:TWO,sym:1}, sp2:{k:'sp2',pins:[[0,0],[2,-1],[2,1]]},
  lamp:{k:'lamp',pins:TWO,sym:1}, led:{k:'led',pins:TWO,vf:1.9,c:'#ff3b2f'}, ledg:{k:'led',pins:TWO,vf:2.1,c:'#25c94a'},
  diode:{k:'diode',pins:TWO}, r220:{k:'res',pins:TWO,sym:1,r:220}, r10k:{k:'res',pins:TWO,sym:1,r:1e4}, r47k:{k:'res',pins:TWO,sym:1,r:4.7e4}, r100k:{k:'res',pins:TWO,sym:1,r:1e5},
  pot:{k:'pot',pins:[[0,0],[2,0],[1,1]],r:5000}, potm:{k:'pot',pins:[[0,0],[2,0],[1,1]],r:100}, pots:{k:'pot',pins:[[0,0],[2,0],[1,1]],r:1e5},
  mot:{k:'mot',pins:TWO}, motL:{k:'mot',pins:TWO}, motR:{k:'mot',pins:TWO}, buz:{k:'buz',pins:TWO},
  npn:{k:'npn',pins:TRI}, cap:{k:'cap',pins:TWO,c:100e-6}, capb:{k:'cap',pins:TWO,c:22e-6}, scap:{k:'cap',pins:TWO,c:.3},
  ldr:{k:'ldr',pins:TWO,sym:1}, ldrL:{k:'ldr',pins:TWO,sym:1}, ldrR:{k:'ldr',pins:TWO,sym:1}, ntc:{k:'ntc',pins:TWO,sym:1},
  solar:{k:'solar',pins:TWO}, door:{k:'door',pins:TWO,sym:1}, pads:{k:'pads',pins:TWO,sym:1}, skin:{k:'skin',pins:TWO,sym:1}
};
BB.pins = (t,x,y,r)=>BB.TYPES[t].pins.map(p=>{const q=ROT[r&3](p[0],p[1]);return [x+q[0],y+q[1]]});

function lu(A,b,n){
  for(let i=0;i<n;i++){
    let p=i; for(let r=i+1;r<n;r++) if(Math.abs(A[r][i])>Math.abs(A[p][i])) p=r;
    if(p!==i){[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]]}
    const d=A[i][i]||1e-12;
    for(let r=i+1;r<n;r++){const f=A[r][i]/d; if(f){for(let c=i;c<n;c++)A[r][c]-=f*A[i][c]; b[r]-=f*b[i]}}
  }
  const x=new Float64Array(n);
  for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/(A[i][i]||1e-12)}
  return x;
}
/* items: [{t,x,y,r,...}] parts and wires: [{a:[x,y],b:[x,y]}] */
BB.Circuit = class {
  constructor(parts,wires){
    this.ids={}; let n=0; const id=p=>{const k=p[0]+','+p[1]; return k in this.ids?this.ids[k]:(this.ids[k]=n++)};
    this.parts=parts.map((p,i)=>({src:p,t:p.t,k:BB.TYPES[p.t].k,d:BB.TYPES[p.t],n:BB.pins(p.t,p.x,p.y,p.r).map(id),
      on:false,pos:0,v:.5,out:false,w:0,a:0,b:0,i:0,q:0,vd:0,vbe:0,vbc:0,burn:false,beta:200-i*3,hot:0}));
    this.wires=wires.map(w=>({src:w,n:[id(w.a),id(w.b)],i:0}));
    this.n=n; this.V=new Float64Array(n); this.time=0; this.short=0; this.event=null; this.peak=0;
  }
  step(dt,env){
    const n=this.n,P=this.parts; if(!n) return;
    const lim=(v,o,vt,vc)=>{ if(v>vc&&Math.abs(v-o)>2*vt){ if(o>0){const a=1+(v-o)/vt; v=a>0?o+vt*Math.log(a):vc}else v=vt*Math.log(Math.max(v/vt,1e-9)) } return v };
    let V=this.V;
    for(let it=0;it<60;it++){
      const A=Array.from({length:n},()=>new Float64Array(n)), I=new Float64Array(n);
      for(let i=0;i<n;i++)A[i][i]=1e-9;
      const G=(a,b,g)=>{A[a][a]+=g;A[b][b]+=g;A[a][b]-=g;A[b][a]-=g};
      const J=(a,b,c)=>{I[a]-=c;I[b]+=c}; // current c flows a->b inside the part
      let ok=true;
      const dio=(p,a,b,vf,vt,rs)=>{ // diode with series resistance folded in
        const Is=.01/Math.exp(vf/vt); let v=V[a]-V[b]; v=lim(v,p.vd,vt,vf-.1);
        if(Math.abs(v-p.vd)>1e-4) ok=false; p.vd=v;
        const e=Math.exp(Math.min(v/vt,200)); let i=Is*(e-1), g=Is*e/vt+1e-10;
        G(a,b,g); J(a,b,i-g*v); p.i=i;
      };
      for(const w of this.wires) if(w.n[0]!==w.n[1]) G(w.n[0],w.n[1],50);
      for(const p of P){
        const [a,b,c]=p.n; if(p.burn) continue;
        switch(p.k){
          case'bat':G(a,b,1/.6);J(b,a,4.5/.6);break;
          case'solar':G(a,b,1/15);J(b,a,4.5*(env.light??1)/15);break;
          case'sw':case'btn':if(p.on)G(a,b,50);break;
          case'door':if(env.door)G(a,b,50);break;
          case'sp2':G(a,p.pos?c:b,50);break;
          case'lamp':if(!p.out)G(a,b,1/40);break;
          case'res':G(a,b,1/p.d.r);break;
          case'pot':G(a,c,1/Math.max(1,p.d.r*(1-p.v)));G(b,c,1/Math.max(1,p.d.r*p.v));break;
          case'ldr':G(a,b,1/Math.pow(10,6-3.4*(p.light??env.light??1)));break;
          case'ntc':G(a,b,1/Math.pow(10,5.3-2.5*(env.temp??0)));break;
          case'pads':if(env.touch)G(a,b,1/1e5);break;
          case'skin':G(a,b,1/Math.pow(10,5.5-(env.sweat??0)));break;
          case'mot':G(a,b,1/12);J(b,a,4*p.w/12);break;
          case'cap':{const g=p.d.c/dt;G(a,b,g);J(a,b,-g*p.q);break}
          case'led':dio(p,a,b,p.d.vf,.07);break;
          case'diode':dio(p,a,b,.65,.045);break;
          case'buz':dio(p,a,b,2.4,.25);break;
          case'npn':{
            const vt=.026,Is=1e-14,bf=p.beta,br=2;
            let vbe=lim(V[a]-V[c],p.vbe,vt,.6), vbc=lim(V[a]-V[b],p.vbc,vt,.6);
            if(Math.abs(vbe-p.vbe)>1e-4||Math.abs(vbc-p.vbc)>1e-4) ok=false; p.vbe=vbe;p.vbc=vbc;
            const ee=Math.exp(Math.min(vbe/vt,60)),ec=Math.exp(Math.min(vbc/vt,60));
            const gf=Is*ee/vt+1e-12, gr=Is*ec/vt+1e-12;
            const ic=Is*(ee-ec)-Is/br*(ec-1), ib=Is/bf*(ee-1)+Is/br*(ec-1);
            const cbe=gf, cbc=-gr-gr/br, bbe=gf/bf, bbc=gr/br;
            const add=(row,gbe,gbc,i,s)=>{ // current i into the part at node row
              A[row][a]+=s*(gbe+gbc);A[row][c]-=s*gbe;A[row][b]-=s*gbc;I[row]-=s*(i-gbe*vbe-gbc*vbc)};
            add(b,cbe,cbc,ic,1);add(a,bbe,bbc,ib,1);add(c,cbe+bbe,cbc+bbc,ic+ib,-1);
            p.ib=ib;p.i=ic;break}
        }
      }
      V=lu(A,I,n); if(ok&&it>0) break;
    }
    this.V=V; this.time+=dt; const near=(o,v,s)=>o+(v-o)*Math.min(1,dt*s);
    for(const w of this.wires) w.i=(V[w.n[0]]-V[w.n[1]])*50;
    let peak=0;
    for(const p of P){
      if(p.burn){p.i=0;p.b=0;continue}
      const [a,b]=p.n, v=V[a]-V[b]; p.vab=v;
      switch(p.k){
        case'bat':p.i=(4.5-v)/.6;peak=Math.max(peak,p.i);break;
        case'lamp':p.i=p.out?0:v/40;p.b=near(p.b,Math.min(1.2,Math.pow(v*v/40/.45,.8)*(p.out?0:1)),18);break;
        case'led':p.b=Math.min(1.5,Math.sqrt(Math.max(0,p.i)/.014));if(p.i>.05){p.hot+=dt;if(p.hot>.12){p.burn=true;this.event={type:'ledburn',p}}}else p.hot=0;break;
        case'buz':p.b=p.i>.004?1:0;if(p.i>.2)p.b=1;break;
        case'npn':if(p.ib>.08||p.i>1.2){p.hot+=dt;if(p.hot>.15){p.burn=true;this.event={type:'npnburn',p}}}else p.hot=0;break;
        case'mot':{const i=(v-4*p.w)/12;p.i=i;let d=(i-.06*p.w)/.1; if(Math.abs(p.w)<.03&&Math.abs(i)<.02){p.w=0;d=0} p.w+=d*dt; if(Math.abs(i)<.02)p.w*=Math.exp((p.t==='mot'?-1.4:-9)*dt); /* gearbox stops the wheel */p.a+=p.w*dt*14;break}
        case'cap':p.i=p.d.c*(v-p.q)/dt;p.q=v;break;
        case'res':p.i=v/p.d.r;break;
      }
    }
    this.peak=peak; if(peak>2.5){this.short+=dt;if(this.short>.25)this.event={type:'short'}}else this.short=0;
  }
};

/* ---------- gears ---------- */
BB.GR={g10:1,g20:2,g30:3};
BB.gearFits=(gs,g)=>{ // can gear g sit here? gs = other gears
  for(const o of gs){const d=Math.hypot(o.x-g.x,o.y-g.y),R=BB.GR[o.t]+BB.GR[g.t];
    if(d===0){if(o.l===g.l)return false;continue}
    if(o.l===g.l&&d<R-1e-6)return false;
    if((g.l===0&&d<BB.GR[g.t])||(o.l===0&&d<BB.GR[o.t]))return false}
  return true};
BB.gearSolve=(gs,m,o,load)=>{ // m motor axle, o output axle
  const W=gs.map(()=>null),ph=gs.map(()=>0),q=[]; let jam=false;
  gs.forEach((g,i)=>{if(g.x===m.x&&g.y===m.y){W[i]=1;q.push(i)}});
  while(q.length){const i=q.shift(),a=gs[i],ra=BB.GR[a.t];
    gs.forEach((b,j)=>{if(i===j)return;const d=Math.hypot(b.x-a.x,b.y-a.y),rb=BB.GR[b.t];let w=null,p=0;
      if(d===0)w=W[i],p=ph[i];
      else if(a.l===b.l&&Math.abs(d-ra-rb)<1e-6){w=-W[i]*ra/rb;const f=Math.atan2(b.y-a.y,b.x-a.x);p=f+Math.PI+Math.PI/(rb*10)-(ph[i]-f)*ra/rb}
      if(w===null)return; if(W[j]===null){W[j]=w;ph[j]=p;q.push(j)}else if(Math.abs(W[j]-w)>1e-6)jam=true})}
  const k=gs.findIndex((g,i)=>g.x===o.x&&g.y===o.y&&W[i]!==null), n=k<0?0:W[k];
  const need=Math.abs(n)*load, ms=jam?0:Math.max(0,1-need);
  return {W,ph,jam,n,linked:k>=0,motor:ms,out:n*ms,stall:!jam&&k>=0&&ms<=.02};
};

/* ---------- launchers ---------- */
BB.catapult=s=>{ // rubber band catapult. metres, kilograms
  const L={short:.15,medium:.25,long:.35}[s.arm],arm=.05*L, m=.01, E=.13*(+s.bands);
  return {v:Math.sqrt(2*E/(m+arm/3)),ang:+s.stop,h:.08+L*Math.cos(+s.stop*Math.PI/180),m,cd:.0009}};
BB.trebuchet=s=>{ // solved step by step: heavy weight on the short side, ball on the long side
  const M=+s.weight,b=1.0*(+s.ratio)/(1+ +s.ratio),a=1-b+.0,m=.05,mb=.12,g=9.81,rel=+s.release;
  const cb=(b-a)/2; let th=-50*Math.PI/180,w=0,t=0; // th = angle of the long arm from flat, moving up
  const I=M*a*a+m*b*b+mb*(1/12+cb*cb); const path=[];
  const goal=(180-rel-90+0)*Math.PI/180; // arm angle when the ball leaves
  while(th<goal&&t<4){const T=(M*a-m*b-mb*cb)*g*Math.cos(th);w+=T/I*.001;th+=w*.001;t+=.001;if(w<0)return{v:0,ang:rel,h:.1,m,cd:.0004,path};path.push(th)}
  return {v:w*b,ang:rel,h:.8+b*Math.sin(th),m,cd:.0004,path,b,a}};
BB.fly=(s,walls=[],target)=>{ // flight with air drag
  let x=0,y=s.h,vx=s.v*Math.cos(s.ang*Math.PI/180),vy=s.v*Math.sin(s.ang*Math.PI/180);const pts=[[x,y]],dt=.005;let hit=null;
  for(let i=0;i<4000&&y>0;i++){const v=Math.hypot(vx,vy);vx-=s.cd*v*vx/s.m*dt;vy-=(9.81+s.cd*v*vy/s.m)*dt;const ox=x;x+=vx*dt;y+=vy*dt;pts.push([x,y]);
    for(const w of walls)if(ox<w.x&&x>=w.x&&y<w.h){hit='wall';return{pts,x:w.x,hit}}
    if(target&&vy<0&&y<=target.h&&Math.abs(x-target.x)<target.w/2){hit='target';break}}
  return{pts,x,hit}};
/* ---------- hydraulics ---------- */
BB.AREA={S:1,M:2,L:5};
BB.hydro=(pump,cyl,fluid,hand=20,stroke=8)=>{const r=BB.AREA[cyl]/BB.AREA[pump],loss=fluid==='air'?.45:1;return{force:hand*r,travel:stroke/r*loss}};

/* ---------- robot ---------- */
BB.track=(()=>{const p=[];for(let i=0;i<240;i++){const a=i/240*2*Math.PI,r=33+5*Math.sin(3*a);p.push([50+r*Math.cos(a)*1.08,50+r*Math.sin(a)])}return p})();
BB.onLine=(x,y)=>{let d=1e9;for(const p of BB.track){const e=(p[0]-x)**2+(p[1]-y)**2;if(e<d)d=e}return Math.sqrt(d)<2.9};
BB.Car=class{
  constructor(mode){this.mode=mode;this.dist=0;this.lap=0;
    if(mode==='line'){const p=BB.track[0],q=BB.track[2];this.x=p[0];this.y=p[1];this.h=Math.atan2(q[1]-p[1],q[0]-p[0])}
    else{this.x=mode==='go'?50:20;this.y=88;this.h=-Math.PI/2}
    this.lamp=[78,24];this.star=[78,30];this.got=0;this.la=Math.atan2(this.y-50,this.x-50);this.trail=[]}
  sense(){const s={};for(const [k,g] of [['L',-1],['R',1]]){
      if(this.mode==='line'){const c=Math.cos(this.h),n=Math.sin(this.h),X=this.x+c*7-n*4.6*g,Y=this.y+n*7+c*4.6*g;s[k]=BB.onLine(X,Y)?.1:.85}
      else{const a=Math.atan2(this.lamp[1]-this.y,this.lamp[0]-this.x)-this.h-g*.7;s[k]=.08+.42*(1+Math.cos(a))}}
    return s}
  nextLamp(){this.got++;let best=null,bs=1e9;for(const q of [[78,24],[22,26],[76,76],[24,74],[50,18],[50,82],[84,50],[16,50]]){const d=Math.hypot(q[0]-this.x,q[1]-this.y);let a=Math.atan2(q[1]-this.y,q[0]-this.x)-this.h;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(d>34&&a<bs){bs=a;best=q}}this.lamp=best||[50,50]}
  move(l,r,dt){const k=24;l*=k;r*=k;const v=(l+r)/2;this.h+=(l-r)/9*dt;this.x+=Math.cos(this.h)*v*dt;this.y+=Math.sin(this.h)*v*dt;
    this.x=Math.max(4,Math.min(96,this.x));this.y=Math.max(4,Math.min(96,this.y));this.dist+=v*dt;
    if(this.mode==='line'){let a=Math.atan2(this.y-50,this.x-50),d=a-this.la;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;this.lap+=d/(2*Math.PI);this.la=a}}
};
if(typeof module!=='undefined')module.exports=BB;
