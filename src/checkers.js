// ===== 체커 (영미식 8×8) =====
{
const isK=p=>p==='B'||p==='W',own=(p,t)=>p&&(t===0?(p==='b'||p==='B'):(p==='w'||p==='W'));
const at=(b,r,c)=>r>=0&&r<8&&c>=0&&c<8?b[r*8+c]:null;
function stepsFor(p,t){const f=t===0?-1:1;return isK(p)?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[f,1],[f,-1]]}
function jumpsFrom(b,i,t){
  const p=b[i],r=i>>3,c=i&7,out=[];
  for(const [dr,dc] of stepsFor(p,t)){const m=at(b,r+dr,c+dc),l=at(b,r+2*dr,c+2*dc);if(m&&!own(m,t)&&l==='')out.push(i*100+(r+2*dr)*8+c+2*dc)}
  return out;
}
function gen(s){
  const b=s.b,t=s.t;
  if(s.chain>=0)return jumpsFrom(b,s.chain,t);
  let jumps=[];for(let i=0;i<64;i++)if(own(b[i],t))jumps.push(...jumpsFrom(b,i,t));
  if(jumps.length)return jumps;
  const out=[];
  for(let i=0;i<64;i++){if(!own(b[i],t))continue;const r=i>>3,c=i&7;for(const [dr,dc] of stepsFor(b[i],t))if(at(b,r+dr,c+dc)==='')out.push(i*100+(r+dr)*8+c+dc)}
  return out;
}
function play(s,m){
  const f=Math.floor(m/100),to=m%100,b=s.b.slice(),t=s.t;let p=b[f];
  b[f]='';const jump=Math.abs((to>>3)-(f>>3))===2;
  if(jump)b[(f+to)/2]='';
  let crowned=false;
  if(!isK(p)&&((t===0&&to<8)||(t===1&&to>=56))){p=t===0?'B':'W';crowned=true}
  b[to]=p;
  const quiet=!jump&&isK(s.b[f]);
  const ns={b,t,chain:-1,half:quiet?s.half+1:0,n:s.n+1,last:m};
  if(jump&&!crowned&&jumpsFrom(b,to,t).length){ns.chain=to;return ns}
  ns.t=1-t;return ns;
}
function evalC(b){
  let sc=0;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const r=i>>3,c=i&7,w=p==='b'||p==='B';
    let v=isK(p)?165:100;
    if(!isK(p))v+=(w?7-r:r)*4;
    if(c>=2&&c<=5&&r>=2&&r<=5)v+=6;
    if(!isK(p)&&(w?r===7:r===0))v+=8;
    sc+=w?v:-v}
  return sc;
}
function engine(s,ms){
  const t0=Date.now();let nodes=0,stop=false;
  function ab(st,d,a,be){
    if((++nodes&1023)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return 0;
    const mv=gen(st);
    if(!mv.length)return -100000-d;
    if(d<=0){const isJump=Math.abs(((mv[0]%100)>>3)-(Math.floor(mv[0]/100)>>3))===2;if(!isJump||d<-8)return (st.t===0?1:-1)*evalC(st.b)}
    let best=-1e9;
    for(const m of mv){
      const ns=play(st,m);
      const v=ns.t===st.t?ab(ns,d,a,be):-ab(ns,d-1,-be,-a);
      if(stop)return 0;
      if(v>best)best=v;if(v>a)a=v;if(a>=be)break;
    }
    return best;
  }
  const root=gen(s);if(root.length===1)return root[0];
  let best=root[0];
  for(let d=1;d<40;d++){
    let a=-1e9,cur=null;
    for(const m of [best,...root.filter(x=>x!==best)]){
      const ns=play(s,m);const v=ns.t===s.t?ab(ns,d,a,1e9):-ab(ns,d-1,-1e9,-a);
      if(stop)break;if(v>a){a=v;cur=m}
    }
    if(stop)break;
    if(cur!==null)best=cur;
    if(a>90000||Date.now()-t0>ms*.4)break;
  }
  return best;
}
GAMES.push(G.rep(s=>s.b.map(p=>p||'.').join('')+s.t+':'+s.chain,{
  id:'checkers',name:'체커',blurb:'영미식 8×8 체커. 상대 말을 모두 잡거나 움직일 수 없게 만들면 이깁니다.',
  rules:['흑이 먼저 둡니다. 말은 어두운 칸에서 앞쪽 대각선으로 한 칸씩 움직입니다.','잡을 수 있으면 반드시 잡아야 하고, 이어서 잡을 수 있으면 같은 말로 계속 잡습니다.','끝 줄에 닿은 말은 킹이 되어 뒤로도 움직일 수 있습니다(킹이 되면 그 차례는 끝).','상대가 둘 수 있는 수가 없으면 이기고, 잡거나 일반 말을 움직이지 않고 양쪽 40수가 지나거나 같은 국면이 3번 나오면 무승부입니다.'],
  names:['흑','백'],chips:['black','white'],aspect:1,input:'move',flip:true,
  init(){const b=Array(64).fill('');for(let i=0;i<64;i++){const r=i>>3,c=i&7;if((r+c)%2===1){if(r<3)b[i]='w';else if(r>4)b[i]='b'}}return {b,t:0,chain:-1,half:0,n:0,last:-1}},
  turn:s=>s.t,
  moves(s){if(s.half>=80)return [];return gen(s)},
  play,
  end(s){if(s.half>=80)return {w:-1,why:'40수 동안 잡거나 전진하지 않아 무승부입니다'};if(!gen(s).length)return {w:1-s.t,why:'상대가 둘 수 있는 수가 없습니다'};return null},
  note(s){const cnt=t=>s.b.filter(p=>own(p,t)).length;return `흑 ${cnt(0)} · 백 ${cnt(1)}`+(s.chain>=0?' · 같은 말로 이어서 잡으세요':'')},
  hit(px,py,W,H,flip){const g=G.cells(W,H,8,8,.04),p=g.hit(px,py);if(!p)return -1;return flip?(7-p.r)*8+7-p.c:p.r*8+p.c},
  draw(ctx,W,H,s,v){
    const g=G.cells(W,H,8,8,.04),F=v.flip;
    const pos=i=>{let r=i>>3,c=i&7;if(F){r=7-r;c=7-c}return [g.x(c),g.y(r)]};
    ctx.fillStyle='#3a2414';ctx.fillRect(0,0,W,H);
    const lf=s.last>=0?Math.floor(s.last/100):-1,lt=s.last>=0?s.last%100:-1;
    const must=new Set(v.canMove?v.legal.map(m=>Math.floor(m/100)):[]);
    for(let i=0;i<64;i++){
      const [x,y]=pos(i),dark=((i>>3)+(i&7))%2===1;
      ctx.fillStyle=dark?'#6e4a2c':'#e9d3ad';ctx.fillRect(x,y,g.cw+.5,g.ch+.5);
      if(i===lf||i===lt){ctx.fillStyle='rgba(255,214,90,.35)';ctx.fillRect(x,y,g.cw+.5,g.ch+.5)}
      if(i===v.sel){ctx.fillStyle='rgba(60,170,110,.55)';ctx.fillRect(x,y,g.cw+.5,g.ch+.5)}
    }
    const r=g.cw*.38;
    for(let i=0;i<64;i++){
      const p=s.b[i];if(!p)continue;const [x,y]=pos(i),cx=x+g.cw/2,cy=y+g.ch/2,black=p==='b'||p==='B';
      G.stone(ctx,cx,cy,r,black);
      ctx.beginPath();ctx.arc(cx,cy,r*.68,0,7);ctx.lineWidth=Math.max(1,r*.08);ctx.strokeStyle=black?'rgba(255,255,255,.18)':'rgba(0,0,0,.18)';ctx.stroke();
      if(isK(p)){ctx.fillStyle='#e8b33a';ctx.font=`700 ${r*1.1}px "Noto Sans Symbols 2","Segoe UI Symbol",serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♛',cx,cy+r*.05)}
      if(v.canMove&&must.has(i)&&v.sel<0&&s.chain>=0){ctx.beginPath();ctx.arc(cx,cy,r*1.08,0,7);ctx.strokeStyle='#e5533d';ctx.lineWidth=3;ctx.stroke()}
    }
    for(const tq of v.targets){const [x,y]=pos(tq);G.dot(ctx,x+g.cw/2,y+g.ch/2,g.cw*.14,'rgba(60,200,120,.75)')}
  },
  ai(s,level){
    const ms=gen(s);
    if(level==='easy'){let best=ms[0],bv=-1e9;for(const m of G.shuffle(ms.slice())){const ns=play(s,m);const v=(s.t===0?1:-1)*evalC(ns.b)+Math.random()*60;if(v>bv){bv=v;best=m}}return best}
    return engine(s,level==='god'?8000:level==='max'?2500:900);
  }
}));
}
