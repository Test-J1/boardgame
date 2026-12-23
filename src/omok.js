// ===== 오목 =====
{
const N=15,DIRS=[[1,0],[0,1],[1,1],[1,-1]];
const inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
function fiveAny(b,i,c){
  const x0=i%N,y0=i/N|0;
  for(const [dx,dy] of DIRS){
    const line=[i];
    for(let k=1;inb(x0+dx*k,y0+dy*k)&&b[(y0+dy*k)*N+x0+dx*k]===c;k++)line.push((y0+dy*k)*N+x0+dx*k);
    for(let k=1;inb(x0-dx*k,y0-dy*k)&&b[(y0-dy*k)*N+x0-dx*k]===c;k++)line.unshift((y0-dy*k)*N+x0-dx*k);
    if(line.length>=5)return line;
  }
  return null;
}
function lineScore(cnt,open,gap){
  if(cnt>=5)return gap?60000:1e7;
  if(cnt===4)return open===2?(gap?9000:500000):open===1?9000:0;
  if(cnt===3)return open===2?(gap?4000:6000):open===1?600:0;
  if(cnt===2)return open===2?400:open===1?60:0;
  if(cnt===1)return open===2?20:4;
  return 0;
}
function evalPoint(b,x,y,c){
  let total=0,threats=0;
  for(const [dx,dy] of DIRS){
    let cnt=1,open=0,gap=0;
    for(const s of [1,-1]){
      let k=1,used=false;
      for(;;){
        const nx=x+dx*k*s,ny=y+dy*k*s;
        if(!inb(nx,ny))break;
        const v=b[ny*N+nx];
        if(v===c){cnt++;k++;continue}
        if(v===-1&&!used){const mx=nx+dx*s,my=ny+dy*s;if(inb(mx,my)&&b[my*N+mx]===c){used=true;gap=1;k++;continue}open++}
        break;
      }
    }
    const sc=lineScore(cnt,open,gap);if(sc>=4000)threats++;total+=sc;
  }
  if(threats>=2)total+=200000;
  return total;
}

// 렌주: 흑은 정확히 다섯만 승리, 장목(6목 이상)·44·33 금지
const runLen=(b,i,c,dx,dy)=>{const x0=i%N,y0=i/N|0;let n=1;for(let k=1;inb(x0+dx*k,y0+dy*k)&&b[(y0+dy*k)*N+x0+dx*k]===c;k++)n++;for(let k=1;inb(x0-dx*k,y0-dy*k)&&b[(y0-dy*k)*N+x0-dx*k]===c;k++)n++;return n};
function five(b,i,c){
  const line=fiveAny(b,i,c);if(!line)return null;
  if(c!==0)return line;
  for(const [dx,dy] of DIRS)if(runLen(b,i,0,dx,dy)===5){const x0=i%N,y0=i/N|0,l=[i];
    for(let k=1;inb(x0+dx*k,y0+dy*k)&&b[(y0+dy*k)*N+x0+dx*k]===0;k++)l.push((y0+dy*k)*N+x0+dx*k);
    for(let k=1;inb(x0-dx*k,y0-dy*k)&&b[(y0-dy*k)*N+x0-dx*k]===0;k++)l.unshift((y0-dy*k)*N+x0-dx*k);return l}
  return null;
}
// 방향 하나에서 i를 포함해 흑 정확히 5가 되게 하는 빈칸들
function fivePoints(b,i,dx,dy){
  const x0=i%N,y0=i/N|0,out=[];
  for(let k=-4;k<=4;k++){if(!k)continue;const x=x0+dx*k,y=y0+dy*k;if(!inb(x,y))continue;const q=y*N+x;if(b[q]!==-1)continue;
    b[q]=0;if(runLen(b,i,0,dx,dy)===5&&runLen(b,q,0,dx,dy)===5)out.push(q);b[q]=-1}
  return out;
}
function fourCount(b,i,dx,dy){
  const ps=fivePoints(b,i,dx,dy);
  if(ps.length===2&&runLen(b,i,0,dx,dy)===4){const r=runLen(b,ps[0],0,dx,dy);if(r>=0)return 1}
  return ps.length;
}
function openThree(b,i,dx,dy){
  const x0=i%N,y0=i/N|0;
  for(let k=-4;k<=4;k++){if(!k)continue;const x=x0+dx*k,y=y0+dy*k;if(!inb(x,y))continue;const q=y*N+x;if(b[q]!==-1)continue;
    b[q]=0;let ok=false;
    if(runLen(b,i,0,dx,dy)===4&&runLen(b,q,0,dx,dy)===4){const ps=fivePoints(b,i,dx,dy);ok=ps.length>=2}
    b[q]=-1;if(ok)return true}
  return false;
}
function forbidden(b,i){
  if(b[i]!==-1)return false;
  b[i]=0;let res=false;
  if(five(b,i,0)){b[i]=-1;return false}
  let fours=0,threes=0;
  for(const [dx,dy] of DIRS){
    if(runLen(b,i,0,dx,dy)>=6){res=true;break}
    fours+=fourCount(b,i,dx,dy);
    if(openThree(b,i,dx,dy))threes++;
  }
  b[i]=-1;
  return res||fours>=2||threes>=2;
}
function nearStones(b,i,r){const x=i%N,y=i/N|0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(inb(x+dx,y+dy)&&b[(y+dy)*N+x+dx]>=0)return true}return false}
function near(b){const r=[];for(let i=0;i<N*N;i++)if(b[i]<0&&nearStones(b,i,2))r.push(i);return r}
function cands(b,t){return near(b).filter(i=>!(t===0&&forbidden(b,i)))}
function scoreMove(b,i,me){const x=i%N,y=i/N|0;return evalPoint(b,x,y,me)*1.1+evalPoint(b,x,y,1-me)}
function topMoves(b,t,k){
  const c=near(b).map(i=>[i,scoreMove(b,i,t)]).sort((x,y)=>y[1]-x[1]),out=[];
  for(const x of c){if(t===0&&forbidden(b,x[0]))continue;out.push(x);if(out.length>=k)break}
  return out;
}
function evalBoard(b,t){
  let a=0,d=0;const cs=near(b);
  const ma=cs.map(i=>evalPoint(b,i%N,i/N|0,t)).sort((x,y)=>y-x),mo=cs.map(i=>evalPoint(b,i%N,i/N|0,1-t)).sort((x,y)=>y-x);
  a=(ma[0]||0)+(ma[1]||0)*.3;d=(mo[0]||0)+(mo[1]||0)*.3;
  return a-d*1.1;
}
function searchOmok(b,t,d,al,be,deadline,K){
  if(Date.now()>deadline)return 0;
  const tops=topMoves(b,t,K);
  if(!tops.length)return 0;
  for(const [i] of tops){b[i]=t;const w=five(b,i,t);b[i]=-1;if(w)return 1e8+d}
  if(d===0)return evalBoard(b,t);
  // 상대의 다섯 자리가 있으면 막는 수만
  let list=tops;
  const opWin=near(b).filter(i=>{b[i]=1-t;const w=five(b,i,1-t);b[i]=-1;return w});
  if(opWin.length)list=opWin.filter(i=>!(t===0&&forbidden(b,i))).map(i=>[i,0]);
  if(!list.length)return -1e8;
  let best=-1e9;
  for(const [i] of list){b[i]=t;const v=-searchOmok(b,1-t,d-1,-be,-al,deadline,K);b[i]=-1;if(v>best)best=v;if(v>al)al=v;if(al>=be)break}
  return best;
}
GAMES.push({
  id:'omok',name:'오목',blurb:'렌주 규칙. 가로·세로·대각선으로 다섯 돌을 먼저 이으면 이깁니다. 흑은 33·44·장목 금지.',
  rules:['국제 표준 렌주 규칙입니다. 흑이 먼저 둡니다.','흑은 정확히 다섯 개를 이어야 이기고, 장목(6목 이상)·사사(4-4)·삼삼(3-3)이 되는 자리에는 둘 수 없습니다(판에 × 표시).','백은 금수가 없고, 다섯 개 이상 이으면 이깁니다.'],
  names:['흑','백'],chips:['black','white'],aspect:1,input:'place',
  init:()=>({b:Array(N*N).fill(-1),t:0,n:0,last:-1,win:null}),
  turn:s=>s.t,
  moves(s){if(s.win||s.n===N*N)return [];const r=[],b=s.b.slice();for(let i=0;i<N*N;i++)if(b[i]<0&&!(s.t===0&&nearStones(b,i,4)&&forbidden(b,i)))r.push(i);return r},
  play(s,m){const b=s.b.slice();b[m]=s.t;return {b,t:1-s.t,n:s.n+1,last:m,win:five(b,m,s.t)}},
  end(s){if(s.win)return {w:1-s.t,why:'다섯 돌을 이었습니다',line:s.win};if(s.n===N*N)return {w:-1,why:'판이 가득 찼습니다'};
    if(s.t===0&&s.n>150&&!this.moves(s).length)return {w:-1,why:'흑이 둘 수 있는 자리가 없어 무승부입니다'};return null},
  hit(px,py,W,H){const g=G.grid(W,H,N,N,.055),p=g.hit(px,py);return p?p.r*N+p.c:-1},
  draw(ctx,W,H,s,v){
    const g=G.grid(W,H,N,N,.055);G.wood(ctx,W,H);
    ctx.strokeStyle='rgba(59,42,20,.85)';ctx.lineWidth=Math.max(1,W/700);ctx.beginPath();
    for(let i=0;i<N;i++){ctx.moveTo(g.x(0),g.y(i));ctx.lineTo(g.x(N-1),g.y(i));ctx.moveTo(g.x(i),g.y(0));ctx.lineTo(g.x(i),g.y(N-1))}
    ctx.stroke();ctx.lineWidth=Math.max(1.6,W/380);ctx.strokeRect(g.x(0),g.y(0),g.x(N-1)-g.x(0),g.y(N-1)-g.y(0));
    for(const [a,b] of [[3,3],[3,11],[11,3],[11,11],[7,7]])G.dot(ctx,g.x(a),g.y(b),Math.max(2.5,g.cw*.1),'#3b2a14');
    const r=g.cw*.46;
    for(let i=0;i<N*N;i++)if(s.b[i]>=0)G.stone(ctx,g.x(i%N),g.y(i/N|0),r,s.b[i]===0);
    if(s.last>=0)G.dot(ctx,g.x(s.last%N),g.y(s.last/N|0),g.cw*.13,'#e5533d');
    if(s.win){ctx.save();ctx.strokeStyle='rgba(229,83,61,.9)';ctx.lineWidth=g.cw*.16;ctx.lineCap='round';const a=s.win[0],b=s.win[s.win.length-1];
      ctx.beginPath();ctx.moveTo(g.x(a%N),g.y(a/N|0));ctx.lineTo(g.x(b%N),g.y(b/N|0));ctx.stroke();ctx.restore()}
    if(s.t===0&&!s.win){ctx.strokeStyle='rgba(200,40,30,.85)';ctx.lineWidth=Math.max(1.5,g.cw*.08);const k=g.cw*.18;
      for(let i=0;i<N*N;i++)if(s.b[i]<0&&!v.legal.includes(i)){const x=g.x(i%N),y=g.y(i/N|0);ctx.beginPath();ctx.moveTo(x-k,y-k);ctx.lineTo(x+k,y+k);ctx.moveTo(x+k,y-k);ctx.lineTo(x-k,y+k);ctx.stroke()}}
    if(v.hover>=0&&v.canMove&&v.legal.includes(v.hover))G.stone(ctx,g.x(v.hover%N),g.y(v.hover/N|0),r,s.t===0,.45);
  },
  ai(s,level){
    if(!s.n)return 112;
    const b=s.b.slice(),t=s.t;
    if(level==='easy'){
      let best=-1,bs=-1;
      for(const i of cands(b,t)){const x=i%N,y=i/N|0;const sc=evalPoint(b,x,y,t)*.6+evalPoint(b,x,y,1-t)*.5+Math.random()*900;if(sc>bs){bs=sc;best=i}}
      return best<0?this.moves(s)[0]:best;
    }
    const K=level==='god'?12:level==='max'?10:8,maxD=level==='god'?10:level==='max'?8:6,deadline=Date.now()+(level==='god'?4000:level==='max'?2500:1000);
    const tops=topMoves(b,t,K);if(!tops.length)return this.moves(s)[0];
    for(const [i] of tops){b[i]=t;const w=five(b,i,t);b[i]=-1;if(w)return i}
    let best=tops[0][0];
    for(let d=2;d<=maxD;d+=2){
      let al=-1e9,cur=null;
      for(const [i] of tops){b[i]=t;const v=-searchOmok(b,1-t,d-1,-1e9,-al,deadline,K);b[i]=-1;if(Date.now()>deadline)break;if(v>al){al=v;cur=i}}
      if(Date.now()>deadline)break;
      if(cur!==null)best=cur;
      if(al>=1e8)break;
      const bi=tops.findIndex(x=>x[0]===best);if(bi>0)tops.unshift(tops.splice(bi,1)[0]);
    }
    return best;
  }
});
}
