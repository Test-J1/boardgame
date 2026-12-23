// ===== 장기 =====
{
const C=9,R=10;
const VAL={K:0,R:13,C:7,H:5,E:3,A:3,P:2};
const HAN={K:'漢',A:'士',R:'車',C:'包',H:'馬',E:'象',P:'兵'},CHO={K:'楚',A:'士',R:'車',C:'包',H:'馬',E:'象',P:'卒'};
const ix=(r,c)=>r*C+c,inb=(r,c)=>r>=0&&r<R&&c>=0&&c<C;
const inPal=(r,c)=>c>=3&&c<=5&&((r>=0&&r<=2)||(r>=7&&r<=9));
// 궁성 대각선 연결
const PD={};
for(const top of [0,7]){
  const ctr=ix(top+1,4),cs=[ix(top,3),ix(top,5),ix(top+2,3),ix(top+2,5)];
  PD[ctr]=cs.slice();for(const k of cs)PD[k]=[ctr];
}
// 대각선 한 줄(모서리→중앙→반대 모서리)
function palLines(i){
  const r=i/C|0,c=i%C,out=[];
  if(!PD[i])return out;
  for(const n of PD[i]){const nr=n/C|0,nc=n%C,dr=nr-r,dc=nc-c,line=[n];const r2=nr+dr,c2=nc+dc;if(inb(r2,c2)&&inPal(r2,c2)&&PD[ix(r2,c2)])line.push(ix(r2,c2));out.push(line)}
  return out;
}
const PL=Array.from({length:C*R},(_,i)=>palLines(i));
const sideOf=p=>p?+p[0]:-1,kind=p=>p?p[1]:'';
function pseudo(b,t){
  const out=[];
  for(let i=0;i<C*R;i++){
    const p=b[i];if(!p||sideOf(p)!==t)continue;
    const r=i/C|0,c=i%C,k=kind(p);
    const ok=j=>!b[j]||sideOf(b[j])!==t;
    const add=j=>out.push(i*100+j);
    if(k==='K'||k==='A'){
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(inb(rr,cc)&&inPal(rr,cc)&&((rr<=2)===(r<=2))&&ok(ix(rr,cc)))add(ix(rr,cc))}
      for(const j of PD[i]||[])if(ok(j))add(j);
    }else if(k==='R'){
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc;while(inb(rr,cc)){const j=ix(rr,cc);if(!b[j])add(j);else{if(sideOf(b[j])!==t)add(j);break}rr+=dr;cc+=dc}}
      for(const line of PL[i])for(const j of line){if(!b[j])add(j);else{if(sideOf(b[j])!==t)add(j);break}}
    }else if(k==='C'){
      const walk=cells=>{let screen=false;for(const j of cells){
        if(!screen){if(b[j]){if(kind(b[j])==='C')return;screen=true}continue}
        if(!b[j])add(j);else{if(kind(b[j])!=='C'&&sideOf(b[j])!==t)add(j);return}}};
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const cells=[];let rr=r+dr,cc=c+dc;while(inb(rr,cc)){cells.push(ix(rr,cc));rr+=dr;cc+=dc}walk(cells)}
      for(const line of PL[i])if(line.length===2)walk(line);
    }else if(k==='H'||k==='E'){
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const r1=r+dr,c1=c+dc;if(!inb(r1,c1)||b[ix(r1,c1)])continue;
        for(const s of [-1,1]){
          const ddr=dr||s,ddc=dc||s;
          const r2=r1+ddr,c2=c1+ddc;if(!inb(r2,c2))continue;
          if(k==='H'){if(ok(ix(r2,c2)))add(ix(r2,c2));continue}
          if(b[ix(r2,c2)])continue;
          const r3=r2+ddr,c3=c2+ddc;if(inb(r3,c3)&&ok(ix(r3,c3)))add(ix(r3,c3));
        }
      }
    }else if(k==='P'){
      const f=t===0?-1:1;
      for(const [dr,dc] of [[f,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(inb(rr,cc)&&ok(ix(rr,cc)))add(ix(rr,cc))}
      for(const j of PD[i]||[]){const jr=j/C|0;if(jr-r===f&&ok(j))add(j)}
    }
  }
  return out;
}
const kingSq=(b,t)=>b.indexOf(t+'K');
function attacked(b,sq,by){for(const m of pseudo(b,by))if(m%100===sq)return true;return false}
function playB(b,m){const nb=b.slice(),f=Math.floor(m/100),to=m%100;nb[to]=nb[f];nb[f]='';return nb}
function legal(s){
  const r=[];
  for(const m of pseudo(s.b,s.t)){const nb=playB(s.b,m);if(!attacked(nb,kingSq(nb,s.t),1-s.t))r.push(m)}
  return r;
}
const inCheck=s=>attacked(s.b,kingSq(s.b,s.t),1-s.t);
function material(b){let sc=0;for(const p of b)if(p){const v=VAL[p[1]]+(p[1]==='P'?0:0);sc+=p[0]==='0'?v:-v}return sc}
function search(b,t,d,a,be){
  if(d===0)return (t===0?1:-1)*material(b);
  const ms=pseudo(b,t);
  ms.sort((x,y)=>(b[y%100]?VAL[b[y%100][1]]:0)-(b[x%100]?VAL[b[x%100][1]]:0));
  let best=-1e9;
  for(const m of ms){
    const cap=b[m%100];if(cap&&cap[1]==='K')return 10000+d;
    const v=-search(playB(b,m),1-t,d-1,-be,-a);if(v>best)best=v;if(v>a)a=v;if(a>=be)break;
  }
  return best===-1e9?0:best;
}
const SETUPS=[['마상마상',['H','E','H','E']],['상마상마',['E','H','E','H']],['마상상마',['H','E','E','H']],['상마마상',['E','H','H','E']]];
function points(b){const p=[0,1.5];for(const x of b)if(x&&x[1]!=='K')p[+x[0]]+=VAL[x[1]];return p}
function bikjang(b){const a=kingSq(b,0),h=kingSq(b,1);if(a<0||h<0||a%C!==h%C)return false;for(let i=Math.min(a,h)+C;i<Math.max(a,h);i+=C)if(b[i])return false;return true}
// 빅장이 되었을 때 t가 점수로 이기는지
const bikWin=(b,t)=>{if(!bikjang(b))return false;const [a,h]=points(b);return (a>h?0:1)===t};
function evalJ(b){
  let sc=0;
  for(let i=0;i<C*R;i++){const p=b[i];if(!p)continue;const t=+p[0],k=p[1],r=i/C|0,c=i%C;
    let v=VAL[k]*100;
    if(k==='P'){const adv=t===0?9-r:r;v+=adv>=3?(adv-3)*12:0;if(c===4)v+=5}
    if(k==='H'||k==='C')v+=(4-Math.abs(c-4))*3;
    if(k==='R')v+=0;
    sc+=t===0?v:-v}
  return sc;
}
function engineJ(s,ms){
  const t0=Date.now();let nodes=0,stop=false;const killers=[];
  const ev=(b,t)=>(t===0?1:-1)*evalJ(b);
  function q(b,t,a,be,d){
    const stand=ev(b,t);if(stand>=be)return be;if(stand>a)a=stand;if(d<-5)return a;
    const caps=pseudo(b,t).filter(m=>b[m%100]).sort((x,y)=>VAL[b[y%100][1]]-VAL[b[x%100][1]]);
    for(const m of caps){if(b[m%100][1]==='K')return 50000;const v=-q(playB(b,m),1-t,-be,-a,d-1);if(v>=be)return be;if(v>a)a=v}
    return a;
  }
  function ab(b,t,d,a,be,ply){
    if((++nodes&511)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return 0;
    if(d<=0)return q(b,t,a,be,0);
    const k=killers[ply]||[];
    const mv=pseudo(b,t).map(m=>[m,(b[m%100]?1000+VAL[b[m%100][1]]*10:0)+(m===k[0]?500:m===k[1]?400:0)]).sort((x,y)=>y[1]-x[1]);
    let best=-1e9;
    for(const [m] of mv){
      const cap=b[m%100];if(cap&&cap[1]==='K')return 50000+d;
      const nb=playB(b,m);
      // 상대가 점수로 앞선 채 빅장을 부르면 그대로 지므로 피함
      const v=(ply&1)&&bikWin(nb,t)?20000:-ab(nb,1-t,d-1,-be,-a,ply+1);
      if(stop)return 0;
      if(v>best)best=v;if(v>a)a=v;
      if(a>=be){if(!cap)killers[ply]=[m,k[0]];break}
    }
    // 둘 수 있는 수가 모두 궁을 내주면 외통
    if(best<=-40000){const kq=kingSq(b,t);if(kq>=0&&!attacked(b,kq,1-t))return 0}
    return best===-1e9?0:best;
  }
  let root=legal(s);if(!root.length)return -1;
  const okB=root.filter(m=>!bikWin(playB(s.b,m),1-s.t));if(okB.length)root=okB;if(root.length===1)return root[0];
  let order=root.slice().sort((x,y)=>(s.b[y%100]?VAL[s.b[y%100][1]]:0)-(s.b[x%100]?VAL[s.b[x%100][1]]:0));
  let bestM=order[0];
  for(let d=1;d<20;d++){
    let a=-1e9,cur=null;const scored=[];
    for(const m of order){const v=-ab(playB(s.b,m),1-s.t,d-1,-1e9,-a,1);if(stop)break;scored.push([m,v]);if(v>a){a=v;cur=m}}
    if(cur!==null&&!stop)bestM=cur;else if(cur!==null&&scored.length>order.length/2)bestM=cur;
    if(stop)break;
    order=scored.sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
    if(a>40000||Date.now()-t0>ms*.5)break;
  }
  return bestM;
}
GAMES.push(G.rep(s=>s.setup[0]&&s.setup[1]?s.b.map(p=>p||'.').join(',')+s.t:null,{
  id:'janggi',name:'장기',blurb:'대한장기협회 규칙. 차림을 고른 뒤 초(녹색)가 먼저 둡니다. 외통으로 이기거나, 빅장·200수에는 점수로 판정합니다.',
  rules:['대한장기협회 규칙을 따릅니다. 시작할 때 초, 한 순서로 차림(마상마상·상마상마·마상상마·상마마상)을 고르고, 초가 먼저 둡니다.','차·포·마·상·사·졸과 궁성 대각선 규칙을 따릅니다. 포는 포를 넘거나 잡을 수 없습니다.','장군을 받은 쪽은 반드시 피해야 하고, 피할 수 없으면(외통) 집니다.','장군이 아닐 때는 "한 수 쉬기"를 할 수 있습니다.','빅장(두 궁이 가로막힘 없이 마주봄)이 되거나, 둘 다 연달아 쉬거나, 200수가 되면 점수로 판정합니다. 차 13, 포 7, 마 5, 상 3, 사 3, 졸 2점이고 한에게 덤 1.5점을 줍니다.','같은 국면이 3번 나오면(반복 수) 무승부입니다.'],
  names:['초','한'],chips:['cho','han'],aspect:(C-1+1.3)/(R-1+1.3),input:'move',flip:true,
  init(){
    const b=Array(C*R).fill(''),back=['R','','','A','','A','','','R'];
    for(const [t,row,kr,cr,pr] of [[1,0,1,2,3],[0,9,8,7,6]]){
      back.forEach((k,c)=>{if(k)b[ix(row,c)]=t+k});
      b[ix(kr,4)]=t+'K';b[ix(cr,1)]=t+'C';b[ix(cr,7)]=t+'C';
      for(const c of [0,2,4,6,8])b[ix(pr,c)]=t+'P';
    }
    return {b,t:0,n:0,last:-1,pass:0,setup:[0,0],bik:false};
  },
  turn:s=>s.t,
  moves(s){
    if(s.setup[s.t]===0)return [90001,90002,90003,90004];
    if(this.end(s))return [];
    const l=legal(s);if(!l.length&&inCheck(s))return [];return inCheck(s)?l:[...l,-1];
  },
  play(s,m){
    if(m>=90001){
      const k=m-90001,b=s.b.slice(),sl=SETUPS[k][1],row=s.t===0?9:0,cols=s.t===0?[1,2,6,7]:[7,6,2,1];
      cols.forEach((c,j)=>{b[ix(row,c)]=s.t+sl[j]});
      const setup=s.setup.slice();setup[s.t]=k+1;
      return {...s,b,setup,t:setup[0]&&setup[1]?0:1-s.t};
    }
    if(m===-1)return {...s,t:1-s.t,n:s.n+1,last:-1,pass:s.pass+1};
    const b=playB(s.b,m);
    return {...s,b,t:1-s.t,n:s.n+1,last:m,pass:0,bik:bikjang(b)};
  },
  end(s){
    if(!s.setup[0]||!s.setup[1])return null;
    if(inCheck(s)&&!legal(s).length)return {w:1-s.t,why:'외통입니다'};
    const why=s.bik?'빅장':s.pass>=2?'둘 다 한 수 쉼':s.n>=200?'200수 도달':'';
    if(why){const [a,h]=points(s.b);return {w:a>h?0:1,why:`${why} · 점수 초 ${a} : 한 ${h}`}}
    return null;
  },
  note(s){
    if(!s.setup[0]||!s.setup[1])return `${s.t===0?'초가':'한이'} 차림을 고르는 중`;
    const [a,h]=points(s.b);const sc=`점수 초 ${a} · 한 ${h}`;
    return (inCheck(s)&&legal(s).length?'장군! · ':s.pass&&s.last===-1&&s.n?`${s.t===0?'한이':'초가'} 한 수 쉬었어요 · `:'')+sc;
  },
  startHint:s=>(!s.setup[0]||!s.setup[1])?'차림을 고르세요.':'첫 수를 두세요.',
  extra(s){
    if(!s.setup[s.t])return SETUPS.map(([name],k)=>({label:name,move:90001+k}));
    return [{label:'한 수 쉬기',move:-1}];
  },
  geo(W,H){const pad=Math.min(W,H)*.065;return {pad,cw:(W-pad*2)/(C-1),ch:(H-pad*2)/(R-1)}},
  hit(px,py,W,H,flip){const g=this.geo(W,H);let c=Math.round((px-g.pad)/g.cw),r=Math.round((py-g.pad)/g.ch);if(c<0||r<0||c>=C||r>=R)return -1;if(flip){c=C-1-c;r=R-1-r}return ix(r,c)},
  draw(ctx,W,H,s,v){
    const g=this.geo(W,H),F=v.flip;
    const X=c=>g.pad+(F?C-1-c:c)*g.cw,Y=r=>g.pad+(F?R-1-r:r)*g.ch;
    const P=i=>[X(i%C),Y(i/C|0)];
    G.wood(ctx,W,H);
    ctx.strokeStyle='rgba(50,30,10,.85)';ctx.lineWidth=Math.max(1,W/600);ctx.beginPath();
    for(let r=0;r<R;r++){ctx.moveTo(X(0),Y(r));ctx.lineTo(X(C-1),Y(r))}
    for(let c=0;c<C;c++){ctx.moveTo(X(c),Y(0));ctx.lineTo(X(c),Y(R-1))}
    for(const top of [0,7]){ctx.moveTo(X(3),Y(top));ctx.lineTo(X(5),Y(top+2));ctx.moveTo(X(5),Y(top));ctx.lineTo(X(3),Y(top+2))}
    ctx.stroke();ctx.lineWidth=Math.max(1.6,W/380);ctx.strokeRect(Math.min(X(0),X(C-1)),Math.min(Y(0),Y(R-1)),g.cw*(C-1),g.ch*(R-1));
    const lf=s.last>=0?Math.floor(s.last/100):-1,lt=s.last>=0?s.last%100:-1;
    if(lf>=0){const [x,y]=P(lf);ctx.strokeStyle='rgba(229,83,61,.7)';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(x,y,g.cw*.2,0,7);ctx.stroke();ctx.setLineDash([])}
    const chk=inCheck(s)?kingSq(s.b,s.t):-1;
    for(let i=0;i<C*R;i++){
      const p=s.b[i];if(!p)continue;const [x,y]=P(i),k=p[1],t=+p[0];
      const sz=(k==='K'?.47:k==='P'||k==='A'?.34:.41)*Math.min(g.cw,g.ch);
      ctx.save();ctx.translate(x,y);
      const oct=rad=>{ctx.beginPath();for(let a=0;a<8;a++){const an=Math.PI/8+a*Math.PI/4;ctx.lineTo(Math.cos(an)*rad,Math.sin(an)*rad)}ctx.closePath()};
      ctx.translate(sz*.08,sz*.12);oct(sz);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();ctx.translate(-sz*.08,-sz*.12);
      oct(sz);const gr=ctx.createLinearGradient(-sz,-sz,sz,sz);gr.addColorStop(0,'#fffaf0');gr.addColorStop(1,'#e2d2a8');ctx.fillStyle=gr;ctx.fill();
      ctx.lineWidth=Math.max(1.5,sz*.09);ctx.strokeStyle=i===v.sel?'#2a9d6a':i===chk?'#e5283a':i===lt?'#e5533d':'#8a6a3a';ctx.stroke();
      ctx.fillStyle=t===0?'#1d6b4f':'#c0392b';
      ctx.font=`700 ${sz*1.05}px "Noto Serif KR","Batang","Apple SD Gothic Neo","Malgun Gothic",serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText((t===0?CHO:HAN)[k],0,sz*.06);
      ctx.restore();
    }
    for(const tq of v.targets){const [x,y]=P(tq);if(s.b[tq]){ctx.lineWidth=3;ctx.strokeStyle='rgba(42,157,106,.9)';ctx.beginPath();ctx.arc(x,y,g.cw*.46,0,7);ctx.stroke()}else G.dot(ctx,x,y,g.cw*.14,'rgba(42,157,106,.7)')}
  },
  ai(s,level){
    if(!s.setup[s.t])return 90001+(Math.random()*4|0);
    const ms=legal(s);
    if(!ms.length)return -1;
    if(level==='easy'){let best=ms[0],bv=-1e9;for(const m of G.shuffle(ms.slice())){const v=-search(playB(s.b,m),1-s.t,1,-1e9,-bv)+Math.random()*4;if(v>bv){bv=v;best=m}}return best}
    return engineJ(s,level==='god'?4500:level==='max'?3000:1000);
  }
}));
}
