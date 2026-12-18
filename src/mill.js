// ===== 나인 멘스 모리스 (서양 고누) =====
{
const P=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
const MILLS=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
const ADJ=P.map(()=>[]),IN=P.map(()=>[]);
for(const m of MILLS){for(const i of m)IN[i].push(m);for(let k=0;k<2;k++){ADJ[m[k]].push(m[k+1]);ADJ[m[k+1]].push(m[k])}}
const PLACE=5000,REM=6000,QUIET=100;
const inMill=(b,i)=>IN[i].some(m=>b[m[0]]===b[i]&&b[m[1]]===b[i]&&b[m[2]]===b[i]);
function gen(s){
  const b=s.b,t=s.t,out=[];
  if(s.rm){const o=1-t,all=[],free=[];for(let i=0;i<24;i++)if(b[i]===o){all.push(i);if(!inMill(b,i))free.push(i)}
    return (free.length?free:all).map(i=>REM+i)}
  if(s.hand[t]){for(let i=0;i<24;i++)if(b[i]<0)out.push(PLACE+i);return out}
  const fly=s.on[t]===3;
  for(let f=0;f<24;f++){if(b[f]!==t)continue;
    if(fly){for(let i=0;i<24;i++)if(b[i]<0)out.push(f*100+i)}
    else for(const i of ADJ[f])if(b[i]<0)out.push(f*100+i)}
  return out;
}
function play(s,m){
  const b=s.b.slice(),hand=s.hand.slice(),on=s.on.slice(),t=s.t;
  if(m>=REM){const i=m-REM;b[i]=-1;on[1-t]--;return {b,hand,on,t:1-t,rm:false,n:s.n+1,quiet:0,last:s.last,lastRm:i,mill:false}}
  let to;
  if(m>=PLACE){to=m-PLACE;b[to]=t;hand[t]--;on[t]++}
  else{const f=Math.floor(m/100);to=m%100;b[f]=-1;b[to]=t}
  const placing=hand[0]+hand[1]>0||m>=PLACE;
  const ns={b,hand,on,t,rm:false,n:s.n+1,quiet:placing?0:s.quiet+1,last:m,lastRm:-1,mill:false};
  if(inMill(b,to)&&on[1-t]>0){ns.rm=true;ns.mill=true;return ns}
  ns.t=1-t;return ns;
}
function end(s){
  if(s.rm)return null;
  const t=s.t;
  if(s.on[t]+s.hand[t]<3)return {w:1-t,why:'말이 둘만 남았습니다'};
  if(!gen(s).length)return {w:1-t,why:'움직일 수 있는 말이 없습니다'};
  if(s.quiet>=QUIET)return {w:-1,why:'50수 동안 잡지 못해 무승부입니다'};
  return null;
}
// ---- 평가: 말 수, 완성 직전(두 개+빈칸), 움직임 ----
function evalM(s,me){
  const b=s.b,op=1-me;
  let v=((s.on[me]+s.hand[me])-(s.on[op]+s.hand[op]))*120;
  for(const m of MILLS){let a=0,c=0,e=0;for(const i of m){if(b[i]===me)a++;else if(b[i]===op)c++;else e++}
    if(a===3)v+=14;else if(c===3)v-=14;else if(a===2&&e===1)v+=9;else if(c===2&&e===1)v-=9}
  if(!s.hand[0]&&!s.hand[1]){
    const mob=p=>{if(s.on[p]===3)return 8;let k=0;for(let i=0;i<24;i++)if(b[i]===p)for(const j of ADJ[i])if(b[j]<0)k++;return k};
    v+=(mob(me)-mob(op))*4;
  }
  return v;
}
function order(s,mv){
  const t=s.t,score=m=>{if(m>=REM)return inMill(s.b,m-REM)?0:1;const to=m>=PLACE?m-PLACE:m%100;
    let k=0;for(const L of IN[to]){let a=0,c=0;for(const i of L){if(i===to)continue;if(s.b[i]===t)a++;else if(s.b[i]===1-t)c++}
      if(a===2)k+=10;if(c===2)k+=6;if(a===1&&c===0)k+=1}return k};
  return mv.map(m=>[score(m),m]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
}
function engine(s,ms){
  const t0=Date.now();let nodes=0,stop=false;
  function ab(st,d,a,be){
    if((++nodes&1023)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return 0;
    const e=end(st);if(e)return e.w<0?0:(e.w===st.t?1:-1)*(100000+d);
    if(d<=0&&!st.rm)return evalM(st,st.t);
    let best=-1e9;
    for(const m of order(st,gen(st))){
      const ns=play(st,m);
      const v=ns.t===st.t?ab(ns,d,a,be):-ab(ns,d-1,-be,-a);
      if(stop)return 0;if(v>best)best=v;if(v>a)a=v;if(a>=be)break;
    }
    return best;
  }
  const root=order(s,gen(s));if(root.length===1)return root[0];
  let best=root[0];
  for(let d=1;d<30;d++){
    let a=-1e9,cur=null;
    for(const m of [best,...root.filter(x=>x!==best)]){
      const ns=play(s,m);const v=ns.t===s.t?ab(ns,d,a,1e9):-ab(ns,d-1,-1e9,-a);
      if(stop)break;if(v>a){a=v;cur=m}
    }
    if(stop)break;if(cur!==null)best=cur;
    if(a>90000||Date.now()-t0>ms*.4)break;
  }
  return best;
}
GAMES.push(G.rep(s=>s.b.join(',')+'|'+s.hand+'|'+s.t+(s.rm?'r':''),{
  id:'mill',name:'모리스',blurb:'나인 멘스 모리스(서양 고누). 말 셋을 한 줄로 세우면 상대 말을 하나 떼어 냅니다.',
  rules:['흑이 먼저 둡니다. 각자 말 9개를 번갈아 빈 점에 놓습니다.','줄 위의 세 점을 내 말로 채우면(밀) 상대 말 하나를 떼어 냅니다. 밀에 든 말은 다른 말이 있으면 뗄 수 없습니다.','말을 다 놓은 뒤에는 선을 따라 옆 빈 점으로 한 칸씩 옮깁니다.','말이 3개만 남으면 아무 빈 점으로나 날아갈 수 있습니다.','말이 2개가 되거나 움직일 수 없으면 집니다. 50수 동안 아무도 떼어 내지 못하거나 같은 국면이 3번 나오면 무승부입니다.'],
  names:['흑','백'],chips:['black','white'],aspect:1,input:'move',
  init:()=>({b:Array(24).fill(-1),hand:[9,9],on:[0,0],t:0,rm:false,n:0,quiet:0,last:-1,lastRm:-1,mill:false}),
  turn:s=>s.t,
  moves(s){if(end(s))return [];return gen(s)},
  play,end,
  direct:c=>[PLACE+c,REM+c],
  note(s){const st=s.hand[0]+s.hand[1]?`손에 흑 ${s.hand[0]} · 백 ${s.hand[1]}`:`흑 ${s.on[0]} · 백 ${s.on[1]}`;
    return st+(s.rm?' · 밀! 뗄 상대 말을 고르세요':'')},
  startHint:()=>'빈 점을 눌러 말을 놓으세요.',
  geo(W,H){const pad=Math.min(W,H)*.13,u=(Math.min(W,H)-pad*2)/6;return {pad,u,x:i=>pad+P[i][0]*u,y:i=>pad+P[i][1]*u}},
  hit(px,py,W,H){const g=this.geo(W,H);let best=-1,bd=g.u*.45;for(let i=0;i<24;i++){const d=Math.hypot(px-g.x(i),py-g.y(i));if(d<bd){bd=d;best=i}}return best},
  draw(ctx,W,H,s,v){
    const g=this.geo(W,H);G.wood(ctx,W,H);
    ctx.strokeStyle='#3b2410';ctx.lineWidth=Math.max(2,g.u*.06);ctx.lineCap='round';
    for(const m of MILLS){ctx.beginPath();ctx.moveTo(g.x(m[0]),g.y(m[0]));ctx.lineTo(g.x(m[2]),g.y(m[2]));ctx.stroke()}
    const legal=v.canMove?v.legal:[];
    const lastTo=s.last<0?-1:s.last>=PLACE?s.last-PLACE:s.last%100,lastFrom=s.last>=0&&s.last<PLACE?Math.floor(s.last/100):-1;
    for(let i=0;i<24;i++)G.dot(ctx,g.x(i),g.y(i),g.u*.09,'#3b2410');
    if(lastFrom>=0){ctx.beginPath();ctx.arc(g.x(lastFrom),g.y(lastFrom),g.u*.2,0,7);ctx.strokeStyle='rgba(255,214,90,.9)';ctx.lineWidth=2.5;ctx.stroke()}
    if(s.lastRm>=0){ctx.save();ctx.strokeStyle='rgba(200,40,30,.7)';ctx.lineWidth=3;const x=g.x(s.lastRm),y=g.y(s.lastRm),k=g.u*.16;ctx.beginPath();ctx.moveTo(x-k,y-k);ctx.lineTo(x+k,y+k);ctx.moveTo(x+k,y-k);ctx.lineTo(x-k,y+k);ctx.stroke();ctx.restore()}
    const r=g.u*.36;
    for(let i=0;i<24;i++){if(s.b[i]<0)continue;const x=g.x(i),y=g.y(i);
      G.stone(ctx,x,y,r,s.b[i]===0);
      if(i===v.sel){ctx.beginPath();ctx.arc(x,y,r*1.12,0,7);ctx.strokeStyle='#3cc47a';ctx.lineWidth=4;ctx.stroke()}
      else if(i===lastTo){ctx.beginPath();ctx.arc(x,y,r*.3,0,7);ctx.fillStyle='#e5533d';ctx.fill()}
      if(legal.includes(REM+i)){ctx.beginPath();ctx.arc(x,y,r*1.12,0,7);ctx.strokeStyle='#e5533d';ctx.lineWidth=3.5;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([])}
    }
    for(const tq of v.targets)G.dot(ctx,g.x(tq),g.y(tq),g.u*.14,'rgba(60,200,120,.8)');
    if(v.canMove&&s.hand[s.t]&&!s.rm)for(let i=0;i<24;i++)if(s.b[i]<0)G.dot(ctx,g.x(i),g.y(i),g.u*.07,'rgba(60,200,120,.65)');
    // 손에 남은 말
    const hr=g.u*.13;for(let p=0;p<2;p++)for(let k=0;k<s.hand[p];k++)G.stone(ctx,g.pad*.5+k*hr*2.3+hr,p?H-g.pad*.38:g.pad*.38,hr,p===0);
  },
  ai(s,level){
    const ms=gen(s);
    if(level==='easy'){let best=ms[0],bv=-1e9;for(const m of G.shuffle(ms.slice())){const ns=play(s,m);let v=evalM(ns,s.t)+Math.random()*40;if(ns.rm)v+=60;if(v>bv){bv=v;best=m}}return best}
    return engine(s,level==='god'?8000:level==='max'?2500:900);
  }
}));
}
