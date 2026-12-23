// ===== 바둑 (중국식 규칙: 면적 계가, 덤 7.5, 동형반복 금지) =====
{
const KOMI=7.5,SIZES=[9,13,19];
const NBC={};
function nbs(N){
  if(NBC[N])return NBC[N];
  const a=Array.from({length:N*N},(_,i)=>{const x=i%N,y=i/N|0,r=[];if(x>0)r.push(i-1);if(x<N-1)r.push(i+1);if(y>0)r.push(i-N);if(y<N-1)r.push(i+N);return r});
  return NBC[N]=a;
}
// 동형반복 판정용 해시(32비트 둘)
let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed};
const ZA=Array.from({length:361*2},rnd),ZB=Array.from({length:361*2},rnd);
function group(b,i,NB){
  const c=b[i],st=[i],seen=new Set([i]),libs=new Set();
  while(st.length){const p=st.pop();for(const q of NB[p]){if(b[q]<0)libs.add(q);else if(b[q]===c&&!seen.has(q)){seen.add(q);st.push(q)}}}
  return {stones:[...seen],libs:libs.size};
}
function tryPlace(s,i){
  const N=s.N,NB=nbs(N);
  if(s.b[i]>=0)return null;
  const b=s.b.slice(),t=s.t;b[i]=t;
  let ha=s.ha^ZA[i*2+t],hb=s.hb^ZB[i*2+t];
  const captured=[];
  for(const q of NB[i])if(b[q]===1-t){const g=group(b,q,NB);if(g.libs===0)for(const p of g.stones){b[p]=-1;captured.push(p);ha^=ZA[p*2+1-t];hb^=ZB[p*2+1-t]}}
  const mine=group(b,i,NB);
  if(mine.libs===0)return null;
  const key=ha+':'+hb;
  if(s.hist.includes(key))return null;
  return {b,captured,mine,ha,hb,key};
}
function area(b,N,dead){
  const NB=nbs(N),bb=b.map((v,i)=>dead&&dead[i]?-1:v),sc=[0,0],own=new Int8Array(N*N).fill(-1),seen=new Uint8Array(N*N);
  for(let i=0;i<N*N;i++){
    if(bb[i]>=0){sc[bb[i]]++;own[i]=bb[i];continue}
    if(seen[i])continue;
    const st=[i],reg=[];let touch=0;seen[i]=1;
    while(st.length){const p=st.pop();reg.push(p);for(const q of NB[p]){if(bb[q]<0){if(!seen[q]){seen[q]=1;st.push(q)}}else touch|=1<<bb[q]}}
    if(touch===1||touch===2){const o=touch===1?0:1;sc[o]+=reg.length;for(const p of reg)own[p]=o}
  }
  return {sc,own};
}
// ---- 컴퓨터: 무작위 대국(플레이아웃)으로 수의 승률을 재는 방식 ----
function playout(b0,t,N,NB,maxMoves){
  const b=Int8Array.from(b0),mark=new Int32Array(N*N);let stamp=1,passes=0,moves=0;
  const empt=[];for(let i=0;i<N*N;i++)if(b[i]<0)empt.push(i);
  const libsOf=(i)=>{stamp++;const c=b[i],st=[i];mark[i]=stamp;let libs=0;const ls=new Set();const stones=[i];
    while(st.length){const p=st.pop();for(const q of NB[p]){if(b[q]<0){if(!ls.has(q)){ls.add(q);libs++}}else if(b[q]===c&&mark[q]!==stamp){mark[q]=stamp;st.push(q);stones.push(q)}}}
    return {libs,stones}};
  while(passes<2&&moves<maxMoves){
    let played=false;
    for(let tries=0;tries<empt.length&&!played;tries++){
      const k=Math.random()*empt.length|0,i=empt[k];
      if(b[i]>=0){empt[k]=empt[empt.length-1];empt.pop();continue}
      // 자기 눈은 메우지 않기
      let eye=true;for(const q of NB[i])if(b[q]!==t){eye=false;break}
      if(eye)continue;
      b[i]=t;let cap=0;
      for(const q of NB[i])if(b[q]===1-t){const g=libsOf(q);if(g.libs===0){for(const p of g.stones){b[p]=-1;empt.push(p)}cap+=g.stones.length}}
      if(!cap&&libsOf(i).libs===0){b[i]=-1;continue}
      empt[k]=empt[empt.length-1];empt.pop();
      played=true;
    }
    passes=played?0:passes+1;t=1-t;moves++;
  }
  // 간단 면적 계가
  const sc=[0,0];
  for(let i=0;i<N*N;i++){if(b[i]>=0)sc[b[i]]++;else{let o=-1,ok=true;for(const q of NB[i]){if(o<0)o=b[q];else if(b[q]!==o){ok=false;break}}if(ok&&o>=0)sc[o]++}}
  return {w:sc[0]>sc[1]+KOMI?0:1,b};
}
function heuristic(s,i){
  const N=s.N,NB=nbs(N),t=s.t,b=s.b;
  const r=tryPlace(s,i);if(!r)return null;
  let sc=r.captured.length*10;
  if(r.mine.libs===1&&!r.captured.length)sc-=12+r.mine.stones.length*3;
  for(const q of NB[i]){
    if(b[q]===1-t&&r.b[q]===1-t){const g=group(r.b,q,NB);if(g.libs===1)sc+=4+g.stones.length;else if(g.libs===2)sc+=1}
    if(b[q]===t){const g0=group(b,q,NB);if(g0.libs===1&&r.mine.libs>=2)sc+=8+g0.stones.length*3}
  }
  const x=i%N,y=i/N|0,line=Math.min(x,y,N-1-x,N-1-y);
  if(line===0)sc-=4;else if(line===1&&s.n<N*3)sc-=1;else if((line===2||line===3)&&s.n<N*3)sc+=2;
  if(NB[i].every(q=>b[q]===t))sc-=30;
  return sc;
}
GAMES.push({
  id:'go',name:'바둑',blurb:'중국식 규칙(덤 7.5). 판 크기는 첫 수 전에 9·13·19줄 중에서 고릅니다.',
  rules:['흑이 먼저 둡니다. 첫 수 전에 9줄·13줄·19줄 판을 고를 수 있습니다(기본 19줄).','활로가 모두 막힌 돌은 따냅니다. 자충수와, 이전에 나왔던 판 모양을 다시 만드는 수(동형반복)는 둘 수 없습니다.','둘 다 연달아 "한 수 쉬기"를 하면 사석 정리 단계가 됩니다. 죽은 돌을 눌러 표시하고, 둘 다 "계가 확정"을 누르면 끝납니다. 의견이 다르면 "이어 두기"로 돌아갈 수 있습니다.','판 위의 돌과 둘러싼 빈 곳을 세는 면적 계가이며 백에게 덤 7.5집을 줍니다.'],
  names:['흑','백'],chips:['black','white'],aspect:1,input:'place',
  init(N=19){return {N,b:Array(N*N).fill(-1),t:0,pass:0,cap:[0,0],last:-1,n:0,phase:'play',dead:null,conf:0,seen:[0,0],ha:0,hb:0,hist:['0:0']}},
  turn:s=>s.t,
  moves(s){
    if(s.phase==='done')return [];
    if(s.phase==='mark'){const r=[-3,-4];for(let i=0;i<s.N*s.N;i++)if(s.b[i]>=0)r.push(20000+i);return r}
    const r=[-1];
    if(s.n===0)for(const z of SIZES)if(z!==s.N)r.push(90000+z);
    const NB=nbs(s.N);
    for(let i=0;i<s.N*s.N;i++){if(s.b[i]>=0)continue;if(tryPlace(s,i))r.push(i)}
    return r;
  },
  play(s,m){
    if(m>=90000)return this.init(m-90000);
    if(s.phase==='mark'){
      if(m===-3){const conf=s.conf+1,seen=s.seen.slice();seen[s.t]=1;return {...s,t:1-s.t,conf,seen,phase:conf>=2?'done':'mark'}}
      if(m===-4)return {...s,phase:'play',pass:0,dead:null,conf:0};
      const i=m-20000,g=group(s.b,i,nbs(s.N)),dead=s.dead.slice(),v=dead[i]?0:1;for(const p of g.stones)dead[p]=v;
      return {...s,dead,conf:0};
    }
    if(m===-1){const pass=s.pass+1;const ns={...s,t:1-s.t,pass,last:-1,n:s.n+1};if(pass>=2){ns.phase='mark';ns.dead=Array(s.N*s.N).fill(0);ns.conf=0;ns.seen=[0,0]}return ns}
    const r=tryPlace(s,m),cap=s.cap.slice();cap[s.t]+=r.captured.length;
    return {...s,b:r.b,t:1-s.t,pass:0,cap,last:m,n:s.n+1,ha:r.ha,hb:r.hb,hist:[...s.hist,r.key]};
  },
  end(s){
    if(s.phase!=='done')return null;
    const {sc}=area(s.b,s.N,s.dead),a=sc[0],w=sc[1]+KOMI;
    return {w:a>w?0:1,why:`흑 ${a}집 : 백 ${w}집 (덤 포함) · ${Math.abs(a-w)}집 차`};
  },
  note(s){
    if(s.phase==='mark'){const {sc}=area(s.b,s.N,s.dead);return `사석 정리 중: 죽은 돌을 누르세요 · 현재 흑 ${sc[0]} : 백 ${sc[1]+KOMI}`+(s.conf?` · ${s.t===0?'백':'흑'}이 확정했어요`:'')}
    return `${s.N}줄 · 따낸 돌 흑 ${s.cap[0]} · 백 ${s.cap[1]}`+(s.pass&&s.phase==='play'?` · ${s.t===0?'백':'흑'}이 한 수 쉬었어요`:'');
  },
  startHint:s=>`${s.N}줄 판입니다. 판 크기를 바꾸거나 첫 수를 두세요.`,
  extra(s){
    if(s.phase==='mark')return [{label:'계가 확정',move:-3},{label:'이어 두기',move:-4}];
    const r=[];
    if(s.n===0)for(const z of SIZES)if(z!==s.N)r.push({label:z+'줄 판',move:90000+z});
    r.push({label:'한 수 쉬기',move:-1});
    return r;
  },
  hit(px,py,W,H,f){const st=this._lastN||19;const g=G.grid(W,H,st,st,st<12?.07:.045),p=g.hit(px,py);return p?p.r*st+p.c:-1},
  draw(ctx,W,H,s,v){
    const N=s.N;this._lastN=N;
    const g=G.grid(W,H,N,N,N<12?.07:.045);G.wood(ctx,W,H);
    ctx.strokeStyle='rgba(40,28,12,.85)';ctx.lineWidth=Math.max(1,W/800);ctx.beginPath();
    for(let i=0;i<N;i++){ctx.moveTo(g.x(0),g.y(i));ctx.lineTo(g.x(N-1),g.y(i));ctx.moveTo(g.x(i),g.y(0));ctx.lineTo(g.x(i),g.y(N-1))}
    ctx.stroke();ctx.lineWidth=Math.max(1.5,W/420);ctx.strokeRect(g.x(0),g.y(0),g.x(N-1)-g.x(0),g.y(N-1)-g.y(0));
    const hs=N===19?[3,9,15]:N===13?[3,6,9]:[2,4,6];
    for(const a of hs)for(const b of hs)if(N!==9||(a===4)===(b===4))G.dot(ctx,g.x(a),g.y(b),Math.max(2.2,g.cw*.12),'#2a1c0a');
    const r=g.cw*.47,mark=s.phase!=='play';
    const own=mark?area(s.b,N,s.dead).own:null;
    for(let i=0;i<N*N;i++){
      if(s.b[i]>=0){const dead=mark&&s.dead[i];G.stone(ctx,g.x(i%N),g.y(i/N|0),r,s.b[i]===0,dead?.4:1)}
      if(own&&own[i]>=0&&(s.b[i]<0||s.dead[i])){ctx.fillStyle=own[i]===0?'#111':'#fff';const k=g.cw*.16;ctx.fillRect(g.x(i%N)-k,g.y(i/N|0)-k,k*2,k*2)}
    }
    if(s.last>=0&&!mark)G.dot(ctx,g.x(s.last%N),g.y(s.last/N|0),g.cw*.16,'#e5533d');
    if(v.hover>=0&&v.canMove&&!mark&&v.hover<N*N&&s.b[v.hover]<0&&v.legal.includes(v.hover))G.stone(ctx,g.x(v.hover%N),g.y(v.hover/N|0),r,s.t===0,.45);
  },
  ai(s,level){
    const N=s.N,NB=nbs(N),t=s.t;
    if(s.phase==='mark'){
      // 무작위 대국으로 소유를 추정해 죽은 돌 표시 후 확정
      // 상대가 먼저 확정했더라도 한 번은 꼭 확인(죽은 돌이 산 돌로 세어지지 않게)
      if(!s.seen[t]){
        const own=new Float32Array(N*N);const K=N<12?200:N<15?120:60;
        for(let k=0;k<K;k++){const {b}=playout(s.b,t,N,NB,N*N*3);for(let i=0;i<N*N;i++){const o=b[i]>=0?b[i]:(()=>{let x=-1;for(const q of NB[i]){if(x<0)x=b[q];else if(b[q]!==x)return -1}return x})();if(o===0)own[i]+=1;else if(o===1)own[i]-=1}}
        for(let i=0;i<N*N;i++){if(s.b[i]<0)continue;const o=own[i]/K;const sign=s.b[i]===0?o:-o;if(!s.dead[i]&&sign<-.5)return 20000+i;if(s.dead[i]&&sign>.2)return 20000+i}
      }
      return -3;
    }
    if(s.pass===1){const {sc}=area(s.b,N,null);const mine=t===0?sc[0]-sc[1]-KOMI:sc[1]+KOMI-sc[0];if(mine>0||s.n>N*N*1.2)return -1}
    const cand=[];
    for(let i=0;i<N*N;i++){if(s.b[i]>=0)continue;const h=heuristic(s,i);if(h===null)continue;cand.push([i,h+Math.random()*(level==='easy'?9:1.5)])}
    if(!cand.length)return -1;
    cand.sort((a,b)=>b[1]-a[1]);
    if(level==='easy'||(N===19&&level==='hard'&&s.n<8))return cand[0][1]<-10?-1:cand[0][0];
    // 몬테카를로: 상위 후보들에 플레이아웃을 나눠 주고 승률이 높은 수
    const top=cand.filter(c=>c[1]>-10).slice(0,N<12?30:N<15?24:18);
    if(!top.length)return -1;
    const ms=level==='god'?4500:level==='max'?3000:1000,t0=Date.now(),stats=top.map(()=>[0,0]);let total=0;
    const after=top.map(([i])=>tryPlace(s,i).b);
    while(Date.now()-t0<ms){
      let bi=0,bu=-1;
      for(let k=0;k<top.length;k++){const [w,n]=stats[k];const u=n?w/n+Math.sqrt(2*Math.log(total+1)/n)+top[k][1]*.004:1e9;if(u>bu){bu=u;bi=k}}
      const {w}=playout(after[bi],1-t,N,NB,N*N*3);
      stats[bi][1]++;if(w===t)stats[bi][0]++;total++;
    }
    let best=0,bn=-1;for(let k=0;k<top.length;k++){if(stats[k][1]>bn){bn=stats[k][1];best=k}}
    const wr=stats[best][0]/Math.max(1,stats[best][1]);
    if(wr<.03&&s.n>N*N*.6)return -1;
    return top[best][0];
  }
});
}
