// ===== 점과 상자 (5×5 상자) =====
{
const N=5,HE=(N+1)*N,E=HE*2;           // 가로선 30 + 세로선 30
const hI=(r,c)=>r*N+c, vI=(r,c)=>HE+r*(N+1)+c;
const BOX=[],ADJ=[];                   // 상자→네 변, 변→이웃 상자
for(let i=0;i<E;i++)ADJ.push([]);
for(let r=0;r<N;r++)for(let c=0;c<N;c++){const b=r*N+c,es=[hI(r,c),hI(r+1,c),vI(r,c),vI(r,c+1)];BOX.push(es);for(const e of es)ADJ[e].push(b)}
const sides=(e,b)=>{const q=BOX[b];return e[q[0]]+e[q[1]]+e[q[2]]+e[q[3]]};
// 그은 뒤 채워지는 상자 수
const gain=(e,m)=>{let k=0;for(const b of ADJ[m])if(sides(e,b)===3)k++;return k};
// 안전한 수: 어느 상자도 세 변이 되지 않음
const safe=(e,m)=>{for(const b of ADJ[m])if(sides(e,b)===2)return false;return true};
function play(s,m){
  const e=s.e.slice(),o=s.o.slice(),sc=s.sc.slice();e[m]=1;let k=0;
  for(const b of ADJ[m])if(sides(e,b)===4){o[b]=s.t;k++}
  sc[s.t]+=k;
  return {e,o,sc,t:k?s.t:1-s.t,n:s.n+1,last:m,again:k>0};
}
// ---- 탐색: 남은 상자에서 '둘 차례인 쪽'의 순득점 ----
function key(e){let a=0,b=0;for(let i=0;i<30;i++){if(e[i])a|=1<<i;if(e[i+30])b|=1<<i}return a+':'+b}
function capMoves(e){const r=[];for(let m=0;m<E;m++)if(!e[m]&&gain(e,m))r.push(m);return r}
function candidates(e){
  const caps=capMoves(e);
  if(caps.length){
    // 하나 잡기 + 일부러 두 칸(고리는 네 칸)을 남겨 주는 수
    const out=[caps[0]];
    for(let m=0;m<E;m++){if(e[m]||gain(e,m))continue;
      let ok=false;for(const b of ADJ[m])if(sides(e,b)===2)for(const q of BOX[b])if(!e[q]&&q!==m)for(const b2 of ADJ[q])if(b2!==b&&sides(e,b2)===3)ok=true;
      if(ok)out.push(m)}
    return {caps:true,list:out};
  }
  const sf=[];for(let m=0;m<E;m++)if(!e[m]&&safe(e,m))sf.push(m);
  if(sf.length)return {caps:false,safe:true,list:sf};
  const all=[];for(let m=0;m<E;m++)if(!e[m])all.push(m);
  return {caps:false,safe:false,list:all};
}
// 상대가 욕심껏 다 가져갈 때 내주는 상자 수
function handout(e,m){
  const f=e.slice();f[m]=1;let k=0;for(const b of ADJ[m])if(sides(f,b)===4)k++;
  if(k)return -1;                       // 그은 쪽이 가져감
  let given=0;for(;;){let got=false;for(let x=0;x<E;x++)if(!f[x]&&gain(f,x)){given+=gain(f,x);f[x]=1;got=true}if(!got)break}
  return given;
}
function solver(deadline){
  const memo=new Map();let nodes=0;
  function val(e,left){
    if(!left)return 0;
    if((++nodes&511)===0&&Date.now()>deadline)throw 0;
    const k=key(e);const h=memo.get(k);if(h!==undefined)return h;
    const c=candidates(e);let best=-1e9;
    let list=c.list;
    if(!c.caps&&!c.safe){ // 내주는 수: 같은 크기는 하나만 남기지 않고 모두 보되, 겹치는 결과는 걸러냄
      const seen=new Set(),uniq=[];for(const m of list){const f=e.slice();f[m]=1;const kk=key(f);if(!seen.has(kk)){seen.add(kk);uniq.push(m)}}list=uniq}
    for(const m of list){
      const f=e.slice();f[m]=1;let g=0;for(const b of ADJ[m])if(sides(f,b)===4)g++;
      const v=g?g+val(f,left-g):-val(f,left);
      if(v>best)best=v;
    }
    memo.set(k,best);return best;
  }
  return val;
}
function boxesLeft(s){return s.o.filter(x=>x<0).length}
function aiMove(s,level){
  const e=s.e,c=candidates(e),R=a=>a[Math.random()*a.length|0];
  if(level==='easy'){
    if(c.caps)return c.list[0];
    if(c.safe)return R(c.list);
    let best=[],bv=1e9;for(const m of c.list){const h=handout(e,m);if(h<bv){bv=h;best=[m]}else if(h===bv)best.push(m)}return R(best);
  }
  const ms=level==='god'?4000:level==='max'?2500:900,deadline=Date.now()+ms,lim=level==='god'?18:level==='max'?14:6;
  if(c.safe&&c.list.length>lim){
    // 아직 여유가 많을 때: 남이 잡기 쉬운 세 변 상자를 만들지 않는 수 중에서 고름
    return R(c.list);
  }
  const val=solver(deadline);const left=boxesLeft(s);
  try{
    let best=null,bv=-1e9;
    for(const m of (c.caps||c.safe)?c.list:c.list){
      const f=e.slice();f[m]=1;let g=0;for(const b of ADJ[m])if(sides(f,b)===4)g++;
      const v=g?g+val(f,left-g):-val(f,left);
      if(v>bv){bv=v;best=m}
    }
    return best;
  }catch(_){
    if(c.caps)return c.list[0];
    if(c.safe)return R(c.list);
    let best=c.list[0],bv=1e9;for(const m of c.list){const h=handout(e,m);if(h<bv){bv=h;best=m}}return best;
  }
}
GAMES.push({
  id:'dots',name:'점과 상자',blurb:'점 사이에 선을 하나씩 긋고, 상자의 네 번째 변을 그은 사람이 그 상자를 가집니다.',
  rules:['빨강이 먼저 둡니다. 차례마다 이웃한 두 점 사이에 선을 하나 긋습니다.','상자의 마지막 네 번째 변을 그으면 그 상자를 갖고 한 번 더 긋습니다.','선을 모두 그으면 상자를 많이 가진 쪽이 이깁니다(상자 25개라 비기지 않음).','요령: 세 변짜리 상자를 상대에게 넘기지 않도록 조심하세요. 끝판에는 일부러 두 칸을 내주고 주도권을 지키는 수도 있습니다.'],
  names:['빨강','파랑'],chips:['red','blue'],aspect:1,input:'place',
  init:()=>({e:Array(E).fill(0),o:Array(N*N).fill(-1),sc:[0,0],t:0,n:0,last:-1,again:false}),
  turn:s=>s.t,
  moves(s){const r=[];for(let m=0;m<E;m++)if(!s.e[m])r.push(m);return r},
  play,
  end(s){if(s.n<E)return null;return {w:s.sc[0]>s.sc[1]?0:1,why:`상자 ${Math.max(...s.sc)} 대 ${Math.min(...s.sc)}`}},
  note(s){return `빨강 ${s.sc[0]} · 파랑 ${s.sc[1]}`+(s.again&&s.n<E?' · 상자를 채워 한 번 더':'')},
  startHint:()=>'두 점 사이를 눌러 선을 그으세요.',
  geo(W,H){return G.grid(W,H,N+1,N+1,.07)},
  hit(px,py,W,H){
    const g=this.geo(W,H),fx=(px-g.pad)/g.cw,fy=(py-g.pad)/g.ch;
    let best=-1,bd=.42;
    const r=Math.round(fy),c=Math.floor(fx);if(r>=0&&r<=N&&c>=0&&c<N){const d=Math.abs(fy-r);if(d<bd){bd=d;best=hI(r,c)}}
    const c2=Math.round(fx),r2=Math.floor(fy);if(c2>=0&&c2<=N&&r2>=0&&r2<N){const d=Math.abs(fx-c2);if(d<bd){bd=d;best=vI(r2,c2)}}
    return best;
  },
  draw(ctx,W,H,s,v){
    const g=this.geo(W,H);
    ctx.fillStyle='#f4ecd8';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.strokeStyle='rgba(70,110,170,.13)';ctx.lineWidth=1;
    for(let y=g.ch/4;y<H;y+=g.ch/4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.restore();
    const COL=['#d8352a','#2a62c9'],FILL=['rgba(216,53,42,.28)','rgba(42,98,201,.28)'];
    for(let b=0;b<N*N;b++){if(s.o[b]<0)continue;const r=b/N|0,c=b%N,x=g.x(c),y=g.y(r);
      ctx.fillStyle=FILL[s.o[b]];ctx.fillRect(x,y,g.cw,g.ch);
      ctx.fillStyle=COL[s.o[b]];ctx.font=`700 ${g.cw*.42}px "Do Hyeon",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(s.o[b]?'파':'빨',x+g.cw/2,y+g.ch/2+g.cw*.02)}
    const ends=m=>m<HE?[[g.x(m%N),g.y(m/N|0)],[g.x(m%N+1),g.y(m/N|0)]]:(()=>{const k=m-HE,r=k/(N+1)|0,c=k%(N+1);return [[g.x(c),g.y(r)],[g.x(c),g.y(r+1)]]})();
    const line=(m,style,w)=>{const [[a,b],[c,d]]=ends(m);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=style;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()};
    const lw=Math.max(3,g.cw*.075);
    for(let m=0;m<E;m++)if(s.e[m])line(m,m===s.last?'#e0a020':'#2b2b33',lw);
    if(v.canMove&&v.hover>=0&&!s.e[v.hover])line(v.hover,'rgba(60,170,110,.7)',lw);
    const dr=Math.max(4,g.cw*.075);
    for(let r=0;r<=N;r++)for(let c=0;c<=N;c++)G.dot(ctx,g.x(c),g.y(r),dr,'#1f1f26');
  },
  ai:aiMove
});
}
