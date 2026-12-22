// ===== 사목 (네 개 잇기) =====
{
const C=7,R=6;
function four(b,i,c){
  const x0=i%C,y0=i/C|0;
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
    const line=[i];
    for(let k=1;;k++){const x=x0+dx*k,y=y0+dy*k;if(x<0||y<0||x>=C||y>=R||b[y*C+x]!==c)break;line.push(y*C+x)}
    for(let k=1;;k++){const x=x0-dx*k,y=y0-dy*k;if(x<0||y<0||x>=C||y>=R||b[y*C+x]!==c)break;line.unshift(y*C+x)}
    if(line.length>=4)return line;
  }
  return null;
}
const drop=(b,col)=>{for(let r=R-1;r>=0;r--)if(b[r*C+col]<0)return r*C+col;return -1};
function heur(b,me){
  let sc=0;
  for(let r=0;r<R;r++)if(b[r*C+3]===me)sc+=3;else if(b[r*C+3]===1-me)sc-=3;
  const win=(cells)=>{let m=0,o=0;for(const i of cells){if(b[i]===me)m++;else if(b[i]===1-me)o++}
    if(m&&o)return 0;if(m===3)return 5;if(m===2)return 2;if(o===3)return -6;if(o===2)return -2;return 0};
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
    const ex=c+dx*3,ey=r+dy*3;if(ex<0||ex>=C||ey<0||ey>=R)continue;
    sc+=win([0,1,2,3].map(k=>(r+dy*k)*C+c+dx*k));
  }
  return sc;
}
const ORDER=[3,2,4,1,5,0,6];
function nega(b,t,d,a,be){
  let any=false;
  for(const col of ORDER){
    const i=drop(b,col);if(i<0)continue;any=true;
    b[i]=t;const w=four(b,i,t);b[i]=-1;
    if(w)return 100000+d;
  }
  if(!any)return 0;
  if(d===0)return heur(b,t);
  let best=-1e9;
  for(const col of ORDER){
    const i=drop(b,col);if(i<0)continue;
    b[i]=t;const v=-nega(b,1-t,d-1,-be,-a);b[i]=-1;
    if(v>best)best=v;if(v>a)a=v;if(a>=be)break;
  }
  return best;
}
GAMES.push({
  id:'connect4',name:'사목',blurb:'칸을 골라 돌을 떨어뜨려 가로·세로·대각선으로 네 개를 먼저 이으면 이깁니다.',
  rules:['빨강이 먼저 둡니다.','원하는 줄을 누르면 돌이 맨 아래 빈칸까지 떨어집니다.','네 개를 한 줄로 이으면 승리, 판이 차면 무승부입니다.'],
  names:['빨강','노랑'],chips:['red','yellow'],aspect:C/(R+.6),input:'place',
  init:()=>({b:Array(C*R).fill(-1),t:0,n:0,last:-1,win:null}),
  turn:s=>s.t,
  moves(s){if(s.win||s.n===C*R)return [];const r=[];for(let c=0;c<C;c++)if(s.b[c]<0)r.push(c);return r},
  play(s,m){const b=s.b.slice(),i=drop(b,m);b[i]=s.t;return {b,t:1-s.t,n:s.n+1,last:i,win:four(b,i,s.t)}},
  end(s){if(s.win)return {w:1-s.t,why:'네 개를 이었습니다'};if(s.n===C*R)return {w:-1,why:'판이 가득 찼습니다'};return null},
  geo(W,H){const top=H*.09;const g=G.cells(W,H-top,C,R,.03);return {...g,top}},
  hit(px,py,W,H){const g=this.geo(W,H);const c=Math.floor((px-g.pad)/g.cw);return c>=0&&c<C?c:-1},
  draw(ctx,W,H,s,v){
    const g=this.geo(W,H);
    ctx.fillStyle='#163a31';ctx.fillRect(0,0,W,H);
    const bg=ctx.createLinearGradient(0,g.top,0,H);bg.addColorStop(0,'#2a62c9');bg.addColorStop(1,'#1d4796');
    ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(g.pad*.4,g.top,W-g.pad*.8,H-g.top-g.pad*.2,14);ctx.fill();
    const r=Math.min(g.cw,g.ch)*.38;
    for(let i=0;i<C*R;i++){
      const x=g.x(i%C)+g.cw/2,y=g.top+g.y(i/C|0)+g.ch/2;
      ctx.beginPath();ctx.arc(x,y,r,0,7);
      if(s.b[i]<0){ctx.fillStyle='#0f2a24';ctx.fill()}
      else{const gr=ctx.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);
        if(s.b[i]===0){gr.addColorStop(0,'#ff8a7a');gr.addColorStop(.6,'#d8352a');gr.addColorStop(1,'#9c1f17')}
        else{gr.addColorStop(0,'#fff3a8');gr.addColorStop(.6,'#f2c230');gr.addColorStop(1,'#b98a0d')}
        ctx.fillStyle=gr;ctx.fill()}
      if(s.win&&s.win.includes(i)){ctx.lineWidth=r*.18;ctx.strokeStyle='#fff';ctx.stroke()}
      else if(i===s.last){G.dot(ctx,x,y,r*.18,'rgba(255,255,255,.75)')}
    }
    if(v.hover>=0&&v.canMove&&s.b[v.hover]<0){
      const x=g.x(v.hover)+g.cw/2;ctx.globalAlpha=.6;G.dot(ctx,x,g.top/2+2,Math.min(r,g.top*.42),s.t===0?'#d8352a':'#f2c230');ctx.globalAlpha=1;
    }
  },
  ai(s,level){
    const b=s.b.slice(),t=s.t,ms=this.moves(s);
    if(level==='easy'&&Math.random()<.35)return ms[Math.random()*ms.length|0];
    for(const col of ms){const i=drop(b,col);b[i]=t;const w=four(b,i,t);b[i]=-1;if(w)return col}
    const t0=Date.now(),lim=level==='god'?4000:level==='max'?2500:level==='hard'?900:0;
    let best=ms.includes(3)?3:ms[0];
    for(let d=level==='easy'?3:4;d<=42;d++){
      let bv=-1e9,cur=best;
      for(const col of [best,...ORDER.filter(c=>c!==best)]){if(!ms.includes(col))continue;
        const i=drop(b,col);b[i]=t;const v=-nega(b,1-t,d-1,-1e9,-bv);b[i]=-1;
        if(v>bv){bv=v;cur=col}}
      best=cur;
      if(level==='easy'||bv>50000||Date.now()-t0>lim*.3)break;
    }
    return best;
  }
});
}
