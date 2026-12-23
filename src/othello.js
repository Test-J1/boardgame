// ===== 오델로 =====
{
const N=8,D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const W8=[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100];
function flips(b,i,t){
  if(b[i]>=0)return null;
  const x0=i%N,y0=i/N|0,out=[];
  for(const [dx,dy] of D){
    const run=[];let x=x0+dx,y=y0+dy;
    while(x>=0&&y>=0&&x<N&&y<N&&b[y*N+x]===1-t){run.push(y*N+x);x+=dx;y+=dy}
    if(run.length&&x>=0&&y>=0&&x<N&&y<N&&b[y*N+x]===t)out.push(...run);
  }
  return out.length?out:null;
}
const legal=(b,t)=>{const r=[];for(let i=0;i<64;i++)if(flips(b,i,t))r.push(i);return r};
const count=(b,t)=>b.filter(v=>v===t).length;
function evalB(b,me){
  let s=0;for(let i=0;i<64;i++)if(b[i]===me)s+=W8[i];else if(b[i]===1-me)s-=W8[i];
  return s+(legal(b,me).length-legal(b,1-me).length)*3;
}
function apply(b,i,t){const nb=b.slice();nb[i]=t;for(const f of flips(b,i,t))nb[f]=t;return nb}
let STOPAT=0,NODES=0,HALT=false;   // 시간 제한: 넘기면 HALT를 켜고 그 깊이 결과는 버림
function nega(b,t,d,a,be){
  if((++NODES&255)===0&&Date.now()>STOPAT)HALT=true;
  if(HALT)return 0;
  const ms=legal(b,t);
  if(!ms.length){const op=legal(b,1-t);if(!op.length){const df=count(b,t)-count(b,1-t);return df*1000}return -nega(b,1-t,d,-be,-a)}
  if(d===0)return evalB(b,t);
  // 깊은 곳에서는 상대가 둘 곳이 적은 수부터 봐서 빨리 줄임
  if(d>=5&&ms.length>1){const k={};for(const m of ms)k[m]=legal(apply(b,m,t),1-t).length*8-W8[m]*.2;ms.sort((x,y)=>k[x]-k[y])}
  else ms.sort((x,y)=>W8[y]-W8[x]);
  let best=-1e9;
  for(const m of ms){const v=-nega(apply(b,m,t),1-t,d-1,-be,-a);if(v>best)best=v;if(v>a)a=v;if(a>=be)break}
  return best;
}
GAMES.push({
  id:'othello',name:'오델로',blurb:'상대 돌을 내 돌 사이에 끼워 뒤집으세요. 끝났을 때 돌이 더 많으면 이깁니다.',
  rules:['흑이 먼저 둡니다.','상대 돌을 한 줄 이상 사이에 끼울 수 있는 칸에만 둘 수 있고, 끼운 돌은 모두 내 색으로 뒤집힙니다.','둘 곳이 없으면 자동으로 차례가 넘어가고, 둘 다 둘 곳이 없으면 끝납니다.'],
  names:['흑','백'],chips:['black','white'],aspect:1,input:'place',
  init(){const b=Array(64).fill(-1);b[27]=1;b[36]=1;b[28]=0;b[35]=0;return {b,t:0,last:-1,over:false}},
  turn:s=>s.t,
  moves:s=>s.over?[]:legal(s.b,s.t),
  play(s,m){
    const b=apply(s.b,m,s.t);let t=1-s.t,over=false,passed=false;
    if(!legal(b,t).length){if(legal(b,s.t).length){t=s.t;passed=true}else over=true}
    return {b,t,last:m,over,passed};
  },
  end(s){if(!s.over)return null;const a=count(s.b,0),c=count(s.b,1);return {w:a>c?0:c>a?1:-1,why:`흑 ${a} : 백 ${c}`}},
  note(s){const a=count(s.b,0),c=count(s.b,1);return `흑 ${a} · 백 ${c}`+(s.passed?` · ${s.t===0?'백':'흑'}은 둘 곳이 없어 넘어갔어요`:'')},
  hit(px,py,W,H){const g=G.cells(W,H,N,N,.04),p=g.hit(px,py);return p?p.r*N+p.c:-1},
  draw(ctx,W,H,s,v){
    const g=G.cells(W,H,N,N,.04);
    ctx.fillStyle='#14382e';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#2f8a5b';ctx.fillRect(g.pad,g.pad,g.cw*N,g.ch*N);
    ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=Math.max(1,W/500);ctx.beginPath();
    for(let i=0;i<=N;i++){ctx.moveTo(g.x(i),g.y(0));ctx.lineTo(g.x(i),g.y(N));ctx.moveTo(g.x(0),g.y(i));ctx.lineTo(g.x(N),g.y(i))}
    ctx.stroke();
    for(const [a,b] of [[2,2],[2,6],[6,2],[6,6]])G.dot(ctx,g.x(a),g.y(b),Math.max(2.5,g.cw*.06),'rgba(0,0,0,.55)');
    const r=g.cw*.4;
    for(let i=0;i<64;i++)if(s.b[i]>=0)G.stone(ctx,g.x(i%N)+g.cw/2,g.y(i/N|0)+g.ch/2,r,s.b[i]===0);
    if(s.last>=0)G.dot(ctx,g.x(s.last%N)+g.cw/2,g.y(s.last/N|0)+g.ch/2,g.cw*.08,'#e5533d');
    if(v.canMove)for(const m of v.legal)G.dot(ctx,g.x(m%N)+g.cw/2,g.y(m/N|0)+g.ch/2,g.cw*.1,s.t===0?'rgba(0,0,0,.35)':'rgba(255,255,255,.5)');
    if(v.hover>=0&&v.canMove&&v.legal.includes(v.hover))G.stone(ctx,g.x(v.hover%N)+g.cw/2,g.y(v.hover/N|0)+g.ch/2,r,s.t===0,.45);
  },
  ai(s,level){
    const ms=legal(s.b,s.t);
    if(level==='easy')return ms.slice().sort((a,b)=>W8[b]-W8[a]+(Math.random()-.5)*60)[0];
    const t0=Date.now(),lim=level==='god'?4000:level==='max'?2500:900,empties=s.b.filter(v=>v<0).length;
    const exact=empties<=(level==='god'?14:level==='max'?12:9);
    let best=ms[0];if(ms.length===1)return best;
    NODES=0;HALT=false;STOPAT=t0+lim;
    const root=d=>{let bv=-1e9,cur=null;const order=ms.slice().sort((x,y)=>(x===best?-1:y===best?1:W8[y]-W8[x]));
      for(const m of order){const v=-nega(apply(s.b,m,s.t),1-s.t,d-1,-1e9,-bv);if(HALT)return false;if(v>bv){bv=v;cur=m}}
      best=cur;return true};
    // 끝판이면 얕게 먼저 보고(시간이 모자랄 때 쓸 수) 끝까지 계산
    if(exact){for(let d=2;d<=Math.min(6,empties);d+=2)if(!root(d))return best;root(empties);return best}
    for(let d=2;d<=30;d+=2){if(!root(d)||Date.now()-t0>lim*.4)break}
    return best;
  }
});
}
