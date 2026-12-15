// 공용 도구: 게임 목록, 판 그리기 도우미
const GAMES=[];
const G={
  // 같은 국면이 3번 나오면 무승부: play가 국면 키를 쌓고, end·moves가 확인
  rep(key,g){
    const play=g.play,end=g.end,moves=g.moves;
    const cnt=s=>{const r=s.rep;if(!r||!r.length)return 0;const k=r[r.length-1];let n=0;for(const x of r)if(x===k)n++;return n};
    g.play=function(s,m){const ns=play.call(this,s,m);const k=key(ns);if(k!==null)ns.rep=[...(s.rep||[]),k];else ns.rep=s.rep;return ns};
    g.end=function(s){const e=end.call(this,s);if(e)return e;if(cnt(s)>=3)return {w:-1,why:'같은 국면이 3번 나와 무승부입니다'};return null};
    g.moves=function(s){if(cnt(s)>=3)return [];return moves.call(this,s)};
    g.repCount=cnt;
    return g;
  },
  wood(ctx,W,H){
    const g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#e4b96e');g.addColorStop(.5,'#d9a85a');g.addColorStop(1,'#cf9c4e');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle='#8a5a22';
    for(let i=0;i<46;i++){
      const y=(i/46)*H+Math.sin(i*1.7)*6;ctx.lineWidth=.6+((i*7)%5)*.35;
      ctx.beginPath();ctx.moveTo(0,y);
      for(let x=0;x<=W;x+=W/12)ctx.lineTo(x,y+Math.sin(x/W*6+i)*4+Math.sin(x/W*17+i*3)*1.2);
      ctx.stroke();
    }
    ctx.restore();
  },
  stone(ctx,x,y,r,black,alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    if(alpha===1){ctx.beginPath();ctx.arc(x+r*.12,y+r*.18,r,0,7);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill()}
    const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);
    if(black){g.addColorStop(0,'#6b6b6b');g.addColorStop(.35,'#1c1c1c');g.addColorStop(1,'#000')}
    else{g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#ebe8df');g.addColorStop(1,'#b9b4a6')}
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=g;ctx.fill();
    ctx.restore();
  },
  dot(ctx,x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()},
  // 교차점형 격자(오목·바둑·장기): cols×rows 점, 여백 pad 비율
  grid(W,H,cols,rows,padF){
    const pad=Math.min(W,H)*padF,cw=(W-pad*2)/(cols-1),ch=(H-pad*2)/(rows-1);
    return {pad,cw,ch,x:c=>pad+c*cw,y:r=>pad+r*ch,hit:(px,py)=>{const c=Math.round((px-pad)/cw),r=Math.round((py-pad)/ch);return c>=0&&r>=0&&c<cols&&r<rows?{c,r}:null}};
  },
  // 칸형 격자(체스·오델로·사목)
  cells(W,H,cols,rows,padF){
    const pad=Math.min(W,H)*padF,cw=(W-pad*2)/cols,ch=(H-pad*2)/rows;
    return {pad,cw,ch,x:c=>pad+c*cw,y:r=>pad+r*ch,hit:(px,py)=>{const c=Math.floor((px-pad)/cw),r=Math.floor((py-pad)/ch);return c>=0&&r>=0&&c<cols&&r<rows?{c,r}:null}};
  },
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
};
const CHIP={
  black:{bg:'radial-gradient(circle at 35% 30%,#666,#111 55%,#000)'},
  white:{bg:'radial-gradient(circle at 35% 30%,#fff,#e8e6df 55%,#bdb9ad)'},
  red:{bg:'radial-gradient(circle at 35% 30%,#ff8a7a,#d8352a 55%,#9c1f17)'},
  blue:{bg:'radial-gradient(circle at 35% 30%,#8fb4ff,#2a62c9 55%,#173c86)'},
  green:{bg:'radial-gradient(circle at 35% 30%,#8fe0b0,#27ae60 55%,#176b3b)'},
  yellow:{bg:'radial-gradient(circle at 35% 30%,#fff3a8,#f2c230 55%,#b98a0d)'},
  cho:{bg:'radial-gradient(circle at 35% 30%,#fdf6e3,#efe2c0 60%,#c9b685)',ring:'#1d6b4f'},
  han:{bg:'radial-gradient(circle at 35% 30%,#fdf6e3,#efe2c0 60%,#c9b685)',ring:'#c0392b'}
};
