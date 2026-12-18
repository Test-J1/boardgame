// ===== 체스 (FIDE 규칙) =====
{
const V={P:100,N:320,B:330,R:500,Q:900,K:0};
const GLYPH={K:'\u265A',Q:'\u265B',R:'\u265C',B:'\u265D',N:'\u265E',P:'\u265F'};
const PROMO=['','Q','R','B','N'],PNAME={Q:'퀸',R:'룩',B:'비숍',N:'나이트'};
const isW=p=>p&&p===p.toUpperCase();
const side=p=>!p?-1:isW(p)?0:1;
const KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],KG=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const ORTH=[[1,0],[-1,0],[0,1],[0,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]];
const at=(b,r,c)=>r>=0&&r<8&&c>=0&&c<8?b[r*8+c]:null;
// 말 위치 점수표(백 기준, 0행=8랭크)
const T=s=>s.trim().split(/\s+/).map(Number);
const PST={
P:T(`0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0`),
N:T(`-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50`),
B:T(`-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20`),
R:T(`0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0`),
Q:T(`-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20`),
K:T(`-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20`),
KE:T(`-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50`)
};
function attacked(b,sq,by){
  const r=sq>>3,c=sq&7;
  const pr=by===0?r+1:r-1,pw=by===0?'P':'p';
  if(at(b,pr,c-1)===pw||at(b,pr,c+1)===pw)return true;
  const n=by===0?'N':'n',k=by===0?'K':'k';
  for(const [dr,dc] of KN)if(at(b,r+dr,c+dc)===n)return true;
  for(const [dr,dc] of KG)if(at(b,r+dr,c+dc)===k)return true;
  for(const [dr,dc] of ORTH){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(side(p)===by&&(p.toUpperCase()==='R'||p.toUpperCase()==='Q'))return true;break}rr+=dr;cc+=dc}}
  for(const [dr,dc] of DIAG){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(side(p)===by&&(p.toUpperCase()==='B'||p.toUpperCase()==='Q'))return true;break}rr+=dr;cc+=dc}}
  return false;
}
const kingSq=(b,s)=>b.indexOf(s===0?'K':'k');
function pseudo(s,capsOnly){
  const b=s.b,t=s.t,out=[];
  for(let i=0;i<64;i++){
    const p=b[i];if(!p||side(p)!==t)continue;
    const r=i>>3,c=i&7,u=p.toUpperCase();
    const add=(rr,cc)=>{const to=rr*8+cc;if(capsOnly&&!b[to])return;out.push(i*100+to)};
    if(u==='P'){
      const d=t===0?-1:1,start=t===0?6:1,last=t===0?0:7;
      const push=(to)=>{if((to>>3)===last){for(let k=1;k<=4;k++)out.push(k*10000+i*100+to)}else out.push(i*100+to)};
      if(at(b,r+d,c)===''){if(!capsOnly||r+d===last)push((r+d)*8+c);if(!capsOnly&&r===start&&at(b,r+2*d,c)==='')out.push(i*100+(r+2*d)*8+c)}
      for(const dc of [-1,1]){const q=at(b,r+d,c+dc);if(q===null)continue;const to=(r+d)*8+c+dc;if((q&&side(q)!==t)||to===s.ep)push(to)}
    }else if(u==='N'||u==='K'){
      for(const [dr,dc] of u==='N'?KN:KG){const q=at(b,r+dr,c+dc);if(q!==null&&(q===''||side(q)!==t))add(r+dr,c+dc)}
      if(u==='K'&&!capsOnly){
        const row=t===0?7:0,cr=s.cr;
        if(i===row*8+4&&!attacked(b,i,1-t)){
          if(cr.includes(t===0?'K':'k')&&!b[row*8+5]&&!b[row*8+6]&&b[row*8+7]===(t===0?'R':'r')&&!attacked(b,row*8+5,1-t))add(row,6);
          if(cr.includes(t===0?'Q':'q')&&!b[row*8+3]&&!b[row*8+2]&&!b[row*8+1]&&b[row*8]===(t===0?'R':'r')&&!attacked(b,row*8+3,1-t))add(row,2);
        }
      }
    }else{
      const dirs=u==='R'?ORTH:u==='B'?DIAG:KG;
      for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr*8+cc];if(q===''){add(rr,cc)}else{if(side(q)!==t)add(rr,cc);break}rr+=dr;cc+=dc}}
    }
  }
  return out;
}
const keyOf=s=>s.b.map(p=>p||'.').join('')+s.t+s.cr+s.ep;
function play(s,m,fast){
  const pr=Math.floor(m/10000),mm=m%10000,f=Math.floor(mm/100),to=mm%100,b=s.b.slice(),p=b[f],u=p.toUpperCase(),t=s.t;
  let cap=b[to]!=='';
  b[to]=p;b[f]='';
  if(u==='P'&&to===s.ep){b[to+(t===0?8:-8)]='';cap=true}
  if(u==='P'&&(to<8||to>=56)){const k=PROMO[pr||1];b[to]=t===0?k:k.toLowerCase()}
  if(u==='K'&&Math.abs(to-f)===2){if(to%8===6){b[to-1]=b[to+1];b[to+1]=''}else{b[to+1]=b[to-2];b[to-2]=''}}
  let cr=s.cr;
  if(u==='K')cr=cr.replace(t===0?/[KQ]/g:/[kq]/g,'');
  for(const [sq,ch] of [[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(f===sq||to===sq)cr=cr.replace(ch,'');
  let ep=-1;
  if(u==='P'&&Math.abs(to-f)===16){const e=(f+to)/2,c=to&7,ep_=t===0?'p':'P';if(at(b,to>>3,c-1)===ep_||at(b,to>>3,c+1)===ep_)ep=e}
  const half=u==='P'||cap?0:s.half+1;
  const ns={b,t:1-t,cr,ep,half,n:s.n+1,last:m};
  if(!fast)ns.rep=half===0?[keyOf(ns)]:[...(s.rep||[]),keyOf(ns)];
  return ns;
}
function legal(s){
  const r=[];
  for(const m of pseudo(s)){const ns=play(s,m,true);if(!attacked(ns.b,kingSq(ns.b,s.t),1-s.t))r.push(m)}
  return r;
}
const inCheck=s=>attacked(s.b,kingSq(s.b,s.t),1-s.t);
function insufficient(b){
  const ps=[];for(let i=0;i<64;i++)if(b[i]&&b[i].toUpperCase()!=='K')ps.push([b[i],i]);
  if(!ps.length)return true;
  if(ps.length===1&&'NBnb'.includes(ps[0][0]))return true;
  if(ps.every(([p])=>'Bb'.includes(p))){const col=ps.map(([,i])=>((i>>3)+(i&7))%2);if(col.every(c=>c===col[0]))return true}
  return false;
}
const repCount=s=>{if(!s.rep)return 1;const k=s.rep[s.rep.length-1];let n=0;for(const x of s.rep)if(x===k)n++;return n};
function evalS(b){
  let sc=0,mat=0;
  for(let i=0;i<64;i++){const p=b[i];if(p&&'QRBNqrbn'.includes(p))mat+=V[p.toUpperCase()]}
  const endg=mat<=1500;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const u=p.toUpperCase(),w=isW(p),ix=w?i:(7-(i>>3))*8+(i&7);
    const v=V[u]+(u==='K'?(endg?PST.KE:PST.K)[ix]:PST[u][ix]);
    sc+=w?v:-v}
  return sc;
}
function mvvlva(b,m){const to=m%100,f=Math.floor((m%10000)/100),c=b[to];return (c?V[c.toUpperCase()]*10-V[b[f].toUpperCase()]/10:0)+(m>=10000?(Math.floor(m/10000)===1?8000:100):0)}
// 반복 심화 + 정적 탐색 + 킬러 수
function engine(s,ms){
  const t0=Date.now();let nodes=0,stop=false;const killers=[],hist={};
  const ev=st=>(st.t===0?1:-1)*evalS(st.b);
  function q(st,a,be,d){
    nodes++;
    const stand=ev(st);if(stand>=be)return be;if(stand>a)a=stand;if(d<-6)return a;
    const caps=pseudo(st,true).sort((x,y)=>mvvlva(st.b,y)-mvvlva(st.b,x));
    for(const m of caps){
      const to=m%100;if(st.b[to]&&st.b[to].toUpperCase()==='K')return 50000;
      const ns=play(st,m,true);if(attacked(ns.b,kingSq(ns.b,st.t),1-st.t))continue;
      const v=-q(ns,-be,-a,d-1);if(v>=be)return be;if(v>a)a=v;
    }
    return a;
  }
  function ab(st,d,a,be,ply){
    if((++nodes&1023)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return 0;
    const chk=inCheck(st);if(chk)d++;
    if(d<=0)return q(st,a,be,0);
    if(st.half>=100)return 0;
    const k=killers[ply]||[];
    const mv=pseudo(st).map(m=>[m,(st.b[m%100]?100000+mvvlva(st.b,m):0)+(m>=10000?90000:0)+(m===k[0]?80000:m===k[1]?70000:0)+(hist[m]||0)]).sort((x,y)=>y[1]-x[1]);
    let best=-1e9,n=0;
    for(const [m] of mv){
      const ns=play(st,m,true);if(attacked(ns.b,kingSq(ns.b,st.t),1-st.t))continue;
      n++;
      const v=-ab(ns,d-1,-be,-a,ply+1);
      if(stop)return 0;
      if(v>best)best=v;
      if(v>a){a=v;if(!st.b[m%100])hist[m]=(hist[m]||0)+d*d}
      if(a>=be){if(!st.b[m%100]){killers[ply]=[m,k[0]]}break}
    }
    if(!n)return chk?-100000+ply:0;
    return best;
  }
  const root=legal(s);if(root.length===1)return root[0];
  let order=root.map(m=>[m,mvvlva(s.b,m)]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  let bestM=order[0];
  for(let d=1;d<30;d++){
    let a=-1e9,cur=null;const scored=[];
    for(const m of order){
      const ns=play(s,m);
      let v=repCount(ns)>=2?0:-ab(ns,d-1,-1e9,-a,1);
      if(stop)break;
      scored.push([m,v]);if(v>a){a=v;cur=m}
    }
    if(stop&&!cur)break;
    if(cur!==null)bestM=cur;
    if(stop)break;
    order=scored.sort((x,y)=>y[1]-x[1]).map(x=>x[0]).concat(order.filter(m=>!scored.some(x=>x[0]===m)));
    if(a>90000||Date.now()-t0>ms*.55)break;
  }
  return bestM;
}
const FILES='abcdefgh';
GAMES.push({
  id:'chess',name:'체스',blurb:'FIDE 규칙. 상대 킹을 피할 수 없게 공격하면(체크메이트) 이깁니다.',
  rules:['백이 먼저 둡니다. 말을 누르면 갈 수 있는 칸이 표시됩니다.','캐슬링, 앙파상을 지원하고, 폰이 끝 줄에 닿으면 퀸·룩·비숍·나이트 중에서 고릅니다.','체크메이트면 승리. 스테일메이트, 같은 국면 3회 반복, 50수 규칙, 기물 부족(체크메이트 불가)은 무승부입니다(반복·50수는 자동 적용).'],
  names:['백','흑'],chips:['white','black'],aspect:1,input:'move',flip:true,
  init(){const b=Array(64).fill('');const back='rnbqkbnr';for(let c=0;c<8;c++){b[c]=back[c];b[8+c]='p';b[48+c]='P';b[56+c]=back[c].toUpperCase()}const s={b,t:0,cr:'KQkq',ep:-1,half:0,n:0,last:-1};s.rep=[keyOf(s)];return s},
  turn:s=>s.t,
  moves(s){if(this.end(s))return [];return legal(s)},
  play:(s,m)=>play(s,m,false),
  end(s){
    if(insufficient(s.b))return {w:-1,why:'기물이 부족해 무승부입니다'};
    if(repCount(s)>=3)return {w:-1,why:'같은 국면이 3번 나와 무승부입니다'};
    if(s.half>=100)return {w:-1,why:'50수 규칙으로 무승부입니다'};
    if(legal(s).length)return null;
    return inCheck(s)?{w:1-s.t,why:'체크메이트'}:{w:-1,why:'스테일메이트로 무승부입니다'};
  },
  note(s){return inCheck(s)&&legal(s).length?'체크!':''},
  moveLabel(m){const p=PROMO[Math.floor(m/10000)];return p?PNAME[p]:''},
  hit(px,py,W,H,flip){const g=G.cells(W,H,8,8,.04),p=g.hit(px,py);if(!p)return -1;return flip?(7-p.r)*8+7-p.c:p.r*8+p.c},
  draw(ctx,W,H,s,v){
    const g=G.cells(W,H,8,8,.04),F=v.flip;
    const pos=i=>{let r=i>>3,c=i&7;if(F){r=7-r;c=7-c}return [g.x(c),g.y(r)]};
    ctx.fillStyle='#3a2414';ctx.fillRect(0,0,W,H);
    const lm=s.last>=0?s.last%10000:-1,lf=lm>=0?Math.floor(lm/100):-1,lt=lm>=0?lm%100:-1;
    const chk=inCheck(s)?kingSq(s.b,s.t):-1;
    for(let i=0;i<64;i++){
      const [x,y]=pos(i),dark=((i>>3)+(i&7))%2===1;
      ctx.fillStyle=dark?'#b07d55':'#efd9b4';ctx.fillRect(x,y,g.cw+.5,g.ch+.5);
      if(i===lf||i===lt){ctx.fillStyle='rgba(255,214,90,.45)';ctx.fillRect(x,y,g.cw+.5,g.ch+.5)}
      if(i===v.sel){ctx.fillStyle='rgba(60,170,110,.55)';ctx.fillRect(x,y,g.cw+.5,g.ch+.5)}
      if(i===chk){const gr=ctx.createRadialGradient(x+g.cw/2,y+g.ch/2,2,x+g.cw/2,y+g.ch/2,g.cw*.7);gr.addColorStop(0,'rgba(229,40,30,.9)');gr.addColorStop(1,'rgba(229,40,30,0)');ctx.fillStyle=gr;ctx.fillRect(x,y,g.cw,g.ch)}
    }
    ctx.font=`${Math.max(10,g.cw*.2)}px "Gowun Dodum",sans-serif`;ctx.textBaseline='alphabetic';
    for(let k=0;k<8;k++){
      const c=F?7-k:k,r=F?7-k:k;
      ctx.fillStyle=k%2?'#efd9b4':'#b07d55';ctx.textAlign='left';ctx.fillText(String(8-r),g.x(0)+3,g.y(k)+g.ch*.24);
      ctx.fillStyle=k%2?'#b07d55':'#efd9b4';ctx.textAlign='right';ctx.fillText(FILES[c],g.x(k)+g.cw-3,g.y(8)-4);
    }
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=`${g.cw*.82}px "Noto Sans Symbols 2","Segoe UI Symbol","Apple Symbols","DejaVu Sans",serif`;
    for(let i=0;i<64;i++){
      const p=s.b[i];if(!p)continue;const [x,y]=pos(i),gl=GLYPH[p.toUpperCase()],cx=x+g.cw/2,cy=y+g.ch*.54;
      ctx.lineJoin='round';
      if(isW(p)){ctx.lineWidth=g.cw*.07;ctx.strokeStyle='#2b1d12';ctx.strokeText(gl,cx,cy);ctx.fillStyle='#fffaf0';ctx.fillText(gl,cx,cy)}
      else{ctx.lineWidth=g.cw*.05;ctx.strokeStyle='rgba(255,240,220,.55)';ctx.strokeText(gl,cx,cy);ctx.fillStyle='#1c1410';ctx.fillText(gl,cx,cy)}
    }
    for(const tq of v.targets){const [x,y]=pos(tq);if(s.b[tq]){ctx.lineWidth=g.cw*.08;ctx.strokeStyle='rgba(30,120,80,.75)';ctx.beginPath();ctx.arc(x+g.cw/2,y+g.ch/2,g.cw*.44,0,7);ctx.stroke()}else G.dot(ctx,x+g.cw/2,y+g.ch/2,g.cw*.15,'rgba(30,120,80,.6)')}
  },
  ai(s,level){
    const ms=legal(s);
    if(level==='easy'){let best=ms[0],bv=-1e9;for(const m of G.shuffle(ms.slice())){const ns=play(s,m,true);const v=-(ns.t===0?1:-1)*evalS(ns.b)+Math.random()*120;if(v>bv){bv=v;best=m}}return best}
    return engine(s,level==='god'?9000:level==='max'?3000:1000);
  }
});
}
