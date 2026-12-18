// ===== 만칼라 (칼라 6구멍·4알) =====
{
// 0~5: 아래쪽(먼저 두는 쪽) 구멍, 6: 그 창고, 7~12: 위쪽 구멍, 13: 그 창고. 씨앗은 시계 반대 방향으로 뿌림
const STORE=[6,13],own=(t,i)=>t===0?i>=0&&i<=5:i>=7&&i<=12;
function play(s,m){
  const b=s.b.slice(),t=s.t;let k=b[m],i=m;b[m]=0;
  while(k){i=(i+1)%14;if(i===STORE[1-t])continue;b[i]++;k--}
  let cap=false,again=i===STORE[t];
  if(own(t,i)&&b[i]===1&&b[12-i]>0){b[STORE[t]]+=b[12-i]+1;b[12-i]=0;b[i]=0;cap=true}
  const sum=(a,z)=>{let x=0;for(let j=a;j<=z;j++)x+=b[j];return x};
  let done=false;
  if(!sum(0,5)||!sum(7,12)){b[6]+=sum(0,5);b[13]+=sum(7,12);for(let j=0;j<14;j++)if(j!==6&&j!==13)b[j]=0;done=true}
  return {b,t:done||!again?1-t:t,n:s.n+1,last:m,end:i,again:again&&!done,cap,done};
}
function gen(s){if(s.done)return [];const r=[],o=s.t?7:0;for(let j=o;j<o+6;j++)if(s.b[j])r.push(j);return r}
const evalK=(s,t)=>{const b=s.b;let v=(b[STORE[t]]-b[STORE[1-t]])*100;if(s.done)return v*10;
  // 남은 씨앗은 자기 쪽에 많을수록 조금 유리
  let mine=0,th=0;for(let j=0;j<6;j++){mine+=b[t?7+j:j];th+=b[t?j:7+j]}return v+(mine-th)*8};
function engine(s,ms){
  const t0=Date.now();let nodes=0,stop=false;
  function ab(st,d,a,be){
    if((++nodes&2047)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return 0;
    if(st.done||d<=0)return evalK(st,st.t);
    const mv=gen(st);
    // 한 번 더 두는 수를 먼저
    mv.sort((x,y)=>(((y+st.b[y])%13===STORE[st.t]%13)-((x+st.b[x])%13===STORE[st.t]%13)));
    let best=-1e9;
    for(const m of mv){const ns=play(st,m);const v=ns.t===st.t&&!ns.done?ab(ns,d,a,be):(ns.done?evalK(ns,st.t):-ab(ns,d-1,-be,-a));
      if(stop)return 0;if(v>best)best=v;if(v>a)a=v;if(a>=be)break}
    return best;
  }
  const root=gen(s);if(root.length===1)return root[0];
  let best=root[0];
  for(let d=1;d<60;d++){
    let a=-1e9,cur=null;
    for(const m of [best,...root.filter(x=>x!==best)]){
      const ns=play(s,m);const v=ns.t===s.t&&!ns.done?ab(ns,d,a,1e9):(ns.done?evalK(ns,s.t):-ab(ns,d-1,-1e9,-a));
      if(stop)break;if(v>a){a=v;cur=m}
    }
    if(stop)break;if(cur!==null)best=cur;
    if(Date.now()-t0>ms*.45)break;
  }
  return best;
}
GAMES.push({
  id:'kalah',name:'만칼라',blurb:'씨앗을 한 알씩 뿌려 내 창고에 더 많이 모으면 이기는 아프리카·아시아의 옛 놀이(칼라 규칙).',
  rules:['아래쪽(빨강)이 먼저 둡니다. 내 쪽 구멍 하나를 누르면 그 씨앗을 모두 꺼내 시계 반대 방향으로 한 알씩 뿌립니다.','내 창고에는 넣고, 상대 창고는 건너뜁니다.','마지막 씨앗이 내 창고에 들어가면 한 번 더 둡니다.','마지막 씨앗이 내 쪽 빈 구멍에 떨어지고 맞은편 상대 구멍에 씨앗이 있으면, 둘 다 내 창고로 가져옵니다.','어느 한쪽 구멍이 모두 비면 끝나고, 남은 씨앗은 각자 자기 창고에 넣습니다. 창고에 많은 쪽이 이깁니다.'],
  names:['빨강','초록'],chips:['red','green'],aspect:2.35,input:'place',flip:true,
  init:()=>({b:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],t:0,n:0,last:-1,end:-1,again:false,cap:false,done:false}),
  turn:s=>s.t,
  moves:gen,
  play,
  end(s){if(!s.done)return null;const a=s.b[6],c=s.b[13];if(a===c)return {w:-1,why:`창고 ${a} 대 ${c}, 무승부`};return {w:a>c?0:1,why:`창고 ${Math.max(a,c)} 대 ${Math.min(a,c)}`}},
  note(s){return `빨강 ${s.b[6]} · 초록 ${s.b[13]}`+(s.again?' · 창고에 넣어 한 번 더':s.cap?' · 맞은편을 잡았어요':'')},
  startHint:()=>'내 쪽 구멍을 눌러 씨앗을 뿌리세요.',
  // 칸: 0=왼쪽 창고, 1~6 구멍, 7=오른쪽 창고
  geo(W,H){const pad=H*.07,sw=(W-pad*2)/8;return {pad,sw,x:k=>pad+sw*(k+.5),yT:H*.3,yB:H*.7,r:Math.min(sw*.4,H*.17)}},
  place(i,flip){let slot,row;if(i===6){slot=7;row=.5}else if(i===13){slot=0;row=.5}else if(i<6){slot=i+1;row=1}else{slot=13-i;row=0}
    if(flip){slot=7-slot;row=1-row}return {slot,row}},
  hit(px,py,W,H,flip){const g=this.geo(W,H);const slot=Math.floor((px-g.pad)/g.sw);if(slot<1||slot>6)return -1;
    let row=py<H/2?0:1;let sl=slot;if(flip){sl=7-sl;row=1-row}return row===1?sl-1:13-sl},
  draw(ctx,W,H,s,v){
    const g=this.geo(W,H),F=v.flip;
    ctx.fillStyle='#163a31';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.beginPath();ctx.roundRect(g.pad*.4,g.pad*.4,W-g.pad*.8,H-g.pad*.8,H*.12);ctx.clip();G.wood(ctx,W,H);ctx.restore();
    const legal=new Set(v.canMove?v.legal:[]);
    const SEED=['#c0392b','#e8a33a','#2e86c1','#27ae60','#8e44ad','#f1f1f1'];
    const seeds=(cx,cy,R,n,idx)=>{let h=idx*97+13;const rnd=()=>{h=(h*16807)%2147483647;return h/2147483647};
      const show=Math.min(n,30);
      for(let k=0;k<show;k++){const a=rnd()*6.283,d=Math.sqrt(rnd())*R*.62;const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*(R>g.r*1.2?2.2:1);
        G.dot(ctx,x+1,y+1.5,R*.13,'rgba(0,0,0,.3)');G.dot(ctx,x,y,R*.13,SEED[(k+idx)%SEED.length])}};
    const label=(x,y,n,big)=>{ctx.font=`400 ${Math.max(13,g.r*(big?.75:.55))}px "Do Hyeon",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='rgba(40,22,6,.85)';ctx.fillText(n,x,y)};
    for(let i=0;i<14;i++){
      const {slot,row}=this.place(i,F),x=g.x(slot);
      if(i===6||i===13){
        const top=H*.16,bot=H*.84,w=g.r*1.05;
        ctx.beginPath();ctx.roundRect(x-w,top,w*2,bot-top,w);ctx.fillStyle='rgba(70,38,10,.45)';ctx.fill();
        ctx.lineWidth=3;ctx.strokeStyle=i===6?'#c0392b':'#1d6b4f';ctx.stroke();
        seeds(x,H/2,w*1.1,s.b[i],i);
        ctx.fillStyle='rgba(255,246,220,.85)';ctx.beginPath();ctx.roundRect(x-g.r*.55,H*.5-g.r*.38,g.r*1.1,g.r*.76,8);ctx.fill();
        label(x,H*.5,s.b[i],true);continue;
      }
      const y=row?g.yB:g.yT;
      ctx.beginPath();ctx.arc(x,y,g.r,0,7);ctx.fillStyle='rgba(70,38,10,.45)';ctx.fill();
      if(i===s.last){ctx.lineWidth=3;ctx.strokeStyle='#ffd25a';ctx.stroke()}
      if(legal.has(i)&&v.hover===i){ctx.beginPath();ctx.arc(x,y,g.r,0,7);ctx.fillStyle='rgba(80,200,130,.35)';ctx.fill()}
      seeds(x,y,g.r,s.b[i],i);
      const ly=row?y+g.r*1.32:y-g.r*1.32;label(x,ly,s.b[i],false);
    }
  },
  ai(s,level){
    const ms=gen(s);
    if(level==='easy'){let best=ms[0],bv=-1e9;for(const m of G.shuffle(ms.slice())){const ns=play(s,m);const v=evalK(ns,s.t)+(ns.t===s.t?150:0)+Math.random()*220;if(v>bv){bv=v;best=m}}return best}
    return engine(s,level==='god'?8000:level==='max'?2500:900);
  }
});
}
