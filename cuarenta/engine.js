/* Cuarenta rules. No screen code here. A card is a number 0-39: rank = n%10+1 (8=J, 9=Q, 10=K), suit = n/10. */
const rk=c=>c%10+1, st=c=>Math.floor(c/10);
const E={
 rnd:n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n},
 newGame(n,o){const G={n,both:o.both!==false,score:[0,0],games:[0,0],dealer:E.rnd(n),sv:0,ev:null};E.hand(G);return G},
 again(G){G.score=[0,0];G.win=null;G.sum=null;G.dealer=(G.dealer+1)%G.n;E.hand(G)},
 hand(G,deck){if(!deck){deck=[...Array(40).keys()];for(let i=39;i>0;i--){const j=E.rnd(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}}
  G.deck=deck;G.table=[];G.pile=[0,0];G.caught=[];G.seen=[];G.dealNo=0;G.sum=null;E.deal(G)},
 /* points: at 38 only a caída counts */
 add(G,t,p,base=G.score[t]){if(base>=38)return 0;const b=G.score[t];G.score[t]=Math.min(40,b+p);return G.score[t]-b},
 check(G){const w=G.score.findIndex(s=>s>=40);if(w>=0&&G.win==null){G.win=w;G.games[w]++;G.phase='over'}return w>=0},
 deal(G){G.dealNo++;G.last=null;G.hands=[];G.ronda=[];for(let s=0;s<G.n;s++)G.hands.push([]);
  for(let k=1;k<=G.n;k++)G.hands[(G.dealer+k)%G.n]=G.deck.splice(0,5).sort((a,b)=>rk(a)-rk(b)||a-b);
  G.turn=(G.dealer+1)%G.n;G.phase='play';const ev={k:'deal',r:[]};
  for(let k=1;k<=G.n;k++){const s=(G.dealer+k)%G.n,m={};for(const c of G.hands[s])m[rk(c)]=(m[rk(c)]||0)+1;
   for(const r in m){if(m[r]===4&&G.win==null){ev.four={s,r:+r};G.win=s%2;G.games[s%2]++;G.phase='over'}
    if(m[r]===3){G.ronda.push({s,r:+r});ev.r.push({s,p:G.score[s%2]<30?E.add(G,s%2,4):0})}}}
  if(G.win==null)E.check(G);E.mark(G,ev)},
 mark(G,ev){G.sv++;G.ev={...ev,id:G.sv}},
 /* every way card c can take cards from the table */
 options(table,c){const r=rk(c),t=table.map(x=>x.c),out=[],run=[];
  for(let q=r+1;q<=10;q++){const x=t.find(y=>rk(y)===q);if(x==null)break;run.push(x)}
  const m=t.find(x=>rk(x)===r);if(m!=null)out.push({t:'match',c:[m],run});
  if(r<=7){const low=t.filter(x=>rk(x)<r);
   for(let b=1;b<1<<low.length;b++){const s=low.filter((_,i)=>b>>i&1);if(s.length>1&&s.reduce((a,x)=>a+rk(x),0)===r)out.push({t:'sum',c:s,run})}}
  return out},
 play(G,s,c,o){if(G.phase!=='play'||G.turn!==s||!G.hands[s].includes(c))return false;
  const op=E.options(G.table,c);if(op.length?!op[o]:o!==0)return false;const x=op[o],tm=s%2,base=G.score[tm];
  G.hands[s]=G.hands[s].filter(y=>y!==c);G.seen.push(c);const ev={k:'play',s,c,take:[],p:0};
  if(x){ev.take=[...x.c,...x.run];ev.run=x.run.length;ev.sum=x.t==='sum';G.table=G.table.filter(y=>!ev.take.includes(y.c));G.pile[tm]+=ev.take.length+1;
   if(x.t==='match'&&G.last&&x.c[0]===G.last.c){ev.caida=true;const b=G.score[tm];G.score[tm]=Math.min(40,b+2);ev.p+=G.score[tm]-b;
    if(base<30&&G.ronda.some(q=>q.s===G.last.s&&q.r===rk(c)))G.caught.push({t:tm,r:rk(c)})}
   if(!G.table.length){ev.limpia=true;if(!ev.caida||G.both)ev.p+=E.add(G,tm,2,base)}}
  else{const u=G.table.map(y=>y.i);let i=[2,1,3,7,6,8,0,4,5,9].find(k=>!u.includes(k));G.table.push({c,i});ev.i=i}
  G.last={s,c};G.turn=(s+1)%G.n;
  if(!E.check(G)&&G.hands.every(h=>!h.length))G.phase=G.deck.length?'deal':'count';
  E.mark(G,ev);return true},
 count(G){const nd=(G.dealer+1)%2,sum={pile:[...G.pile],rows:[[],[]]},give=(t,p,w)=>{if(G.win==null){const g=E.add(G,t,p);sum.rows[t].push({w,p:g,full:p});E.check(G)}};
  for(const q of G.caught)give(q.t,10,'ronda');
  const[a,b]=G.pile;if(a<20&&b<20)give(a===b?nd:a>b?0:1,2,a===b?'tie':'more');
  else if(a===20&&b===20)give(nd,6,'both');else{const t=a>=20?0:1;give(t,6+Math.ceil((G.pile[t]-20)/2)*2,'carton')}
  sum.score=[...G.score];G.sum=sum;if(G.win==null)G.phase='sum';E.mark(G,{k:'count'})},
 next(G){G.dealer=(G.dealer+1)%G.n;E.hand(G)},
 /* computer player: uses only what a person at that seat could know */
 bot(G,s,hard){const h=G.hands[s],tm=s%2,known=[...G.seen,...h],best={v:-1e9};
  for(const c of h){const op=E.options(G.table,c),r=rk(c);(op.length?op:[null]).forEach((x,o)=>{let v=0,left=G.table.map(y=>y.c);
   if(x){const tk=[...x.c,...x.run];left=left.filter(y=>!tk.includes(y));v+=(tk.length+1)*1.1;const ca=x.t==='match'&&G.last?.c===x.c[0];if(ca)v+=G.score[tm]>=38?100:7;if(!left.length&&G.score[tm]<38)v+=ca&&!G.both?0:6}
   else{const un=4-known.filter(y=>rk(y)===r).length;v-=un*1.5;if(h.filter(y=>rk(y)===r).length===3&&G.score[1-tm]<30)v-=2.5;left=[...left,c];v-=r>7?0:.3}
   if(hard){const t=left.map(y=>({c:y}));let risk=0;for(let q=0;q<10;q++){const un=4-known.filter(y=>rk(y)===q+1).length;if(un)risk+=un*Math.max(0,...E.options(t,q).map(z=>{const n=z.c.length+z.run.length;return n*.5+(n===left.length?3:0)}))}v-=risk/14}
   else v+=Math.random()*6;
   v+=Math.random()*.1;if(v>best.v)Object.assign(best,{v,c,o})})}
  return best},
 /* what one seat may see */
 view(G,s){return{n:G.n,me:s,both:G.both,hand:G.hands[s],cnt:G.hands.map(h=>h.length),table:G.table,turn:G.turn,dealer:G.dealer,score:G.score,games:G.games,pile:G.pile,dealNo:G.dealNo,phase:G.phase,win:G.win??null,sum:G.sum,sv:G.sv,ev:G.ev}}
};
if(typeof module!=='undefined')module.exports={E,rk,st};
