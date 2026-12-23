// ===== 카드게임: 블랙잭 · 바카라 · 섯다 (칩은 놀이용 점수일 뿐, 돈이 오가지 않음) =====
{
const DEAL=90000;
function rng(seed){let a=(seed+7)*2654435761>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffled(n,seed){const r=rng(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const rnd=n=>Math.floor(Math.random()*n);
// 걸 칩 단계: 화면의 '걸 칩' 선택(G.betTier)을 따름
const TIERS=[10,50,100,500];G.TIERS=TIERS;const tier=()=>Math.min(3,Math.max(0,G.betTier|0));
const SUIT=['♠','♥','♦','♣'],RANK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const rk=c=>c%52%13,su=c=>Math.floor(c%52/13);
// ---- 그리기 도우미 ----
function felt(ctx,W,H){const g=ctx.createRadialGradient(W/2,H*.45,W*.05,W/2,H/2,W*.75);g.addColorStop(0,'#2a7a5a');g.addColorStop(1,'#14503a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,233,170,.25)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(W*.02,H*.025,W*.96,H*.95,W*.03);ctx.stroke()}
function txt(ctx,s,x,y,sz,col='#fff',al='center',font='"Do Hyeon",sans-serif'){ctx.fillStyle=col;ctx.font=`400 ${sz}px ${font}`;ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function pill(ctx,s,x,y,sz,bg,col='#fff'){ctx.font=`400 ${sz}px "Do Hyeon",sans-serif`;const w=ctx.measureText(s).width+sz*1.1;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x-w/2,y-sz*.75,w,sz*1.5,sz*.75);ctx.fill();txt(ctx,s,x,y+1,sz,col)}
function back(ctx,x,y,w,h,r,c1,c2){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  ctx.save();ctx.beginPath();ctx.roundRect(x+w*.09,y+w*.09,w*.82,h-w*.18,r*.6);ctx.clip();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;
  for(let k=-h;k<w+h;k+=w*.14){ctx.beginPath();ctx.moveTo(x+k,y);ctx.lineTo(x+k+h,y+h);ctx.moveTo(x+k+h,y);ctx.lineTo(x+k,y+h);ctx.stroke()}ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x+w*.09,y+w*.09,w*.82,h-w*.18,r*.6);ctx.stroke()}
function shadow(ctx,x,y,w,h,r){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.roundRect(x+2,y+3,w,h,r);ctx.fill()}
// 트럼프 카드 한 장
function card(ctx,x,y,w,c,open=true,hl=false){
  const h=w*1.42,r=w*.09;ctx.save();shadow(ctx,x,y,w,h,r);
  if(!open)back(ctx,x,y,w,h,r,'#c0392b','#7d1d16');
  else{
    ctx.fillStyle='#fdfcf7';ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    const red=su(c)===1||su(c)===2,col=red?'#c62828':'#1d1d22',R=RANK[rk(c)],S=SUIT[su(c)];
    txt(ctx,R,x+w*.06+w*.14,y+w*.2,w*(R==='10'?.26:.3),col,'center');
    txt(ctx,S,x+w*.2,y+w*.46,w*.24,col,'center','"Noto Sans Symbols 2","Segoe UI Symbol",sans-serif');
    if(rk(c)>=10){ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x+w*.34,y+h*.3,w*.5,h*.56,w*.05);ctx.stroke();txt(ctx,R,x+w*.59,y+h*.5,w*.36,col);txt(ctx,S,x+w*.59,y+h*.72,w*.22,col,'center','"Noto Sans Symbols 2","Segoe UI Symbol",sans-serif')}
    else txt(ctx,S,x+w*.56,y+h*.6,w*.58,col,'center','"Noto Sans Symbols 2","Segoe UI Symbol",sans-serif');
  }
  if(hl){ctx.lineWidth=3;ctx.strokeStyle='#ffd36a';ctx.beginPath();ctx.roundRect(x-1,y-1,w+2,h+2,r);ctx.stroke()}
  ctx.restore();return h;
}
// 카드 여러 장을 겹쳐 가운데 정렬
function row(ctx,cx,y,w,cards,openFn,hl){const step=w*.62,tot=w+step*(cards.length-1);let x=cx-tot/2;cards.forEach((c,i)=>{card(ctx,x,y,w,c,openFn(i),hl);x+=step});return tot}

// =========================================================
// 블랙잭: 6벌, 딜러는 소프트 17에서 멈춤, 블랙잭 3:2, 보험 2:1, 더블·스플릿·항복
// =========================================================
const HIT=-1,STAND=-2,DBL=-3,SPLIT=-4,SURR=-5,INS=-6,NOINS=-7,NEXT=-8;
const bv=c=>{const r=rk(c);return r===0?11:r>=9?10:r+1};
function tot(h){let t=0,a=0;for(const c of h){const v=bv(c);t+=v;if(v===11)a++}while(t>21&&a){t-=10;a--}return {t,soft:a>0}}
const natural=(s,h)=>s.hands.length===1&&!h.split&&h.c.length===2&&tot(h.c).t===21;
const dealerBJ=s=>s.d.length===2&&tot(s.d).t===21;
let DEALS8=null;const deals=()=>DEALS8||(DEALS8=[...Array(8000).keys()].map(i=>DEAL+i));
const tierDeal=(span)=>DEAL+tier()*span+rnd(span);
function bjCopy(s){return {...s,hands:s.hands.map(h=>({...h,c:h.c.slice()})),d:s.d.slice()}}
function bjSettle(s){
  let net=0;const lines=[];const dbj=dealerBJ(s),dt=tot(s.d).t;
  if(s.ins){if(dbj){net+=s.ins*2;lines.push('보험 +'+s.ins*2)}else{net-=s.ins;lines.push('보험 -'+s.ins)}}
  s.hands.forEach((h,i)=>{let r,d;const pt=tot(h.c).t,nat=natural(s,h);
    if(h.surr){d=-h.bet/2;r='항복'}
    else if(pt>21){d=-h.bet;r='버스트'}
    else if(nat&&!dbj){d=h.bet*1.5;r='블랙잭'}
    else if(dbj&&!nat){d=-h.bet;r='딜러 블랙잭'}
    else if(nat&&dbj){d=0;r='둘 다 블랙잭'}
    else if(dt>21){d=h.bet;r='딜러 버스트'}
    else if(pt>dt){d=h.bet;r=pt+' 대 '+dt}
    else if(pt<dt){d=-h.bet;r=pt+' 대 '+dt}
    else{d=0;r='같은 점수'}
    net+=d;h.out=d;h.why=r;lines.push((s.hands.length>1?(i+1)+'번 ':'')+r);
  });
  s.res={net,why:lines.join(', ')};s.phase='done';s.t=1;
}
function bjAdvance(s){
  while(s.cur<s.hands.length){const h=s.hands[s.cur];if(!h.done&&tot(h.c).t>=21)h.done=true;if(!h.done)break;s.cur++}
  if(s.cur>=s.hands.length){s.phase='dealer';s.t=1}
  return s;
}
function bjPlay(s0,m){
  const s=bjCopy(s0);s.n++;s.last=m;const draw=()=>s.shoe[s.ptr++];
  if(m>=DEAL){s.ptr=0;s.dealt=true;
    const k=Math.floor((m-DEAL)/2000);s.shoe=shuffled(312,(m-DEAL)%2000+k*7919);s.bet0=TIERS[k];
    const p=[draw()],d=[draw()];p.push(draw());d.push(draw());s.hands=[{c:p,bet:s.bet0}];s.d=d;s.cur=0;s.t=0;
    if(bv(d[0])===11){s.phase='ins';return s}
    return bjAfterIns(s);
  }
  if(m===INS||m===NOINS){s.ins=m===INS?s.bet0/2:0;return bjAfterIns(s)}
  if(s.phase==='play'){const h=s.hands[s.cur];
    if(m===HIT)h.c.push(draw());
    else if(m===STAND)h.done=true;
    else if(m===DBL){h.bet*=2;h.dbl=true;h.c.push(draw());h.done=true}
    else if(m===SURR){h.surr=true;h.done=true}
    else if(m===SPLIT){const a=h.c[1],aces=bv(a)===11;h.c=[h.c[0],draw()];h.split=true;const nh={c:[a,draw()],bet:s.bet0,split:true};
      s.hands.splice(s.cur+1,0,nh);if(aces){h.aces=nh.aces=true;h.done=nh.done=true}}
    return bjAdvance(s);
  }
  if(s.phase==='dealer'&&m===NEXT){
    if(!s.reveal)s.reveal=true;else s.d.push(draw());
    const live=s.hands.some(h=>!h.surr&&tot(h.c).t<=21);
    if(!live||tot(s.d).t>=17)bjSettle(s);
    return s;
  }
  return s;
}
function bjAfterIns(s){
  s.phase='play';const up=bv(s.d[0]);
  if((up===11||up===10)&&dealerBJ(s)){s.reveal=true;bjSettle(s);return s}
  if(natural(s,s.hands[0])){s.reveal=true;bjSettle(s);return s}
  return bjAdvance(s);
}
function bjMoves(s){
  if(!s.dealt)return deals();
  if(s.phase==='ins')return [INS,NOINS];
  if(s.phase==='dealer')return [NEXT];
  if(s.phase!=='play')return [];
  const h=s.hands[s.cur],out=[HIT,STAND];
  if(h.c.length===2&&!h.aces){out.push(DBL);if(bv(h.c[0])===bv(h.c[1])&&s.hands.length<4)out.push(SPLIT);if(s.hands.length===1)out.push(SURR)}
  return out;
}
GAMES.push({
  id:'blackjack',name:'블랙잭',blurb:'딜러보다 21에 가깝게. 21을 넘으면(버스트) 집니다. 칩은 놀이용 점수예요.',
  rules:['걸 칩(10·50·100·500)을 골라 겁니다. 카드 6벌(312장)을 섞어 씁니다. 2~10은 숫자대로, J·Q·K는 10, A는 1 또는 11입니다.','처음 두 장이 A와 10점 카드면 블랙잭: 건 칩의 1.5배(3:2)를 받습니다. 딜러도 블랙잭이면 비깁니다.','히트(한 장 더), 스탠드(멈춤), 더블(두 장일 때 칩을 두 배로 하고 딱 한 장), 스플릿(같은 점수 두 장을 두 손으로, 최대 4손; A는 한 장씩만), 항복(처음 두 장일 때 절반만 잃고 포기).','딜러의 보이는 카드가 A면 보험(건 칩의 절반)을 들 수 있고, 딜러가 블랙잭이면 2배로 돌려받습니다. 딜러는 A나 10점 카드가 보이면 블랙잭인지 먼저 확인합니다.','딜러는 16 이하면 반드시 받고, 17 이상(소프트 17 포함)이면 멈춥니다.','점수판에는 나와 딜러가 딴 칩이 쌓입니다.'],
  names:['나','딜러'],chips:['yellow','black'],aspect:1.25,input:'custom',solo:true,noUndo:true,noCount:true,cpuName:'딜러',aiDelay:650,
  init:()=>({dealt:false,bet0:10,shoe:null,ptr:0,hands:[],cur:0,d:[],t:0,phase:'bet',ins:0,reveal:false,res:null,n:0,last:0}),
  turn:s=>s.t,moves:bjMoves,play:bjPlay,
  end(s){if(s.phase!=='done')return null;const r=s.res;
    if(r.net>0)return {w:0,pts:r.net,why:r.why+` · ${r.net}칩을 땄어요`};
    if(r.net<0)return {w:1,pts:-r.net,why:r.why+` · ${-r.net}칩을 잃었어요`};
    return {w:-1,why:r.why+' · 건 칩을 돌려받아요(푸시)'}},
  turnLabel(s,t){return !s.dealt?'칩을 걸고 시작':s.phase==='ins'?'보험을 들까요?':t===0?'내 차례':'딜러 차례'},
  note(s){if(!s.dealt)return '';if(s.phase==='play'){const h=s.hands[s.cur];return (s.hands.length>1?(s.cur+1)+'번 손 · ':'')+'내 점수 '+tot(h.c).t}return ''},
  startHint:()=>'걸 칩을 고르고 아래 버튼으로 시작하세요.',
  extra(s){
    if(!s.dealt)return [{label:TIERS[tier()]+'칩 걸고 시작',move:tierDeal(2000),main:true}];
    if(s.phase==='ins')return [{label:'보험 들기 ('+s.bet0/2+'칩)',move:INS},{label:'보험 안 함',move:NOINS,main:true}];
    return [{label:'히트',move:HIT,main:true},{label:'스탠드',move:STAND},{label:'더블',move:DBL},{label:'스플릿',move:SPLIT},{label:'항복',move:SURR}];
  },
  next:()=>[{label:'다음 판 ('+TIERS[tier()]+'칩)',move:tierDeal(2000),main:true}],
  exposure:s=>s.dealt?s.hands.reduce((a,h)=>a+h.bet,0)+s.ins:0,
  tap:()=>null,hit:()=>-1,
  ai(s){if(!s.dealt)return tierDeal(2000);if(s.phase==='dealer')return NEXT;if(s.phase==='ins')return NOINS;const t=tot(s.hands[s.cur].c).t;return t<17?HIT:STAND},
  draw(ctx,W,H,s,v){
    felt(ctx,W,H);const cw=Math.min(W*.11,H*.15);
    txt(ctx,'블랙잭 3:2 · 딜러 소프트 17 멈춤 · 보험 2:1',W/2,H*.5,Math.max(11,W*.022),'rgba(255,233,170,.55)','center','"Gowun Dodum",sans-serif');
    if(!s.dealt){txt(ctx,'걸 칩을 고르고 시작을 누르세요',W/2,H*.3,W*.045,'rgba(255,255,255,.8)');return}
    // 딜러
    const dOpen=i=>i===0||s.reveal;
    txt(ctx,'딜러'+(s.reveal?' · '+tot(s.d).t:' · '+bv(s.d[0])+(bv(s.d[0])===11?'(A)':'')),W/2,H*.07,W*.032,'#ffe9aa');
    row(ctx,W/2,H*.11,cw,s.d,dOpen,false);
    // 내 손들
    const n=s.hands.length,slot=W/n,cw2=Math.min(cw,slot*.42);
    s.hands.forEach((h,i)=>{const cx=slot*(i+.5),act=s.phase==='play'&&i===s.cur;
      row(ctx,cx,H*.6,cw2,h.c,()=>true,act&&n>1);
      const t=tot(h.c);let lab=(t.soft&&t.t<21?'소프트 ':'')+t.t;if(t.t>21)lab='버스트 '+t.t;if(natural(s,h))lab='블랙잭!';if(h.surr)lab='항복';
      txt(ctx,lab,cx,H*.55,W*.032,act?'#ffd36a':'#fff');
      pill(ctx,h.bet+'칩'+(h.dbl?' (더블)':''),cx,H*.6+cw2*1.42+H*.05,Math.max(11,W*.024),'rgba(0,0,0,.35)','#ffe9aa');
      if(h.out!==undefined)pill(ctx,h.out>0?'+'+h.out:h.out<0?String(h.out):'±0',cx,H*.6+cw2*1.42+H*.115,Math.max(12,W*.028),h.out>0?'#2fbf71':h.out<0?'#c0392b':'#666');
    });
    if(s.ins)pill(ctx,'보험 '+s.ins+'칩',W*.12,H*.5,Math.max(11,W*.022),'rgba(0,0,0,.35)','#ffe9aa');
  }
});

// =========================================================
// 바카라(푼토 방코): 8벌, 정해진 3번째 카드 규칙, 뱅커 승리는 5% 수수료
// =========================================================
const bacV=c=>{const r=rk(c);return r>=9?0:r+1};
const pv=h=>h.reduce((a,c)=>a+bacV(c),0)%10;
function bacSeq(seed){
  const shoe=shuffled(416,seed);let i=0;const P=[shoe[i++]],B=[shoe[i++]];P.push(shoe[i++]);B.push(shoe[i++]);
  const seq=[[0,P[0]],[1,B[0]],[0,P[1]],[1,B[1]]];
  if(pv(P)<8&&pv(B)<8){let x=null;
    if(pv(P)<=5){x=shoe[i++];P.push(x);seq.push([0,x])}
    const bt=pv(B);let dr;
    if(x===null)dr=bt<=5;else{const v=bacV(x);dr=bt<=2||(bt===3&&v!==8)||(bt===4&&v>=2&&v<=7)||(bt===5&&v>=4&&v<=7)||(bt===6&&v>=6&&v<=7)}
    if(dr){const y=shoe[i++];B.push(y);seq.push([1,y])}}
  return seq;
}
const BETN=['플레이어','뱅커','타이'];
let BAC_DEALS=null;
function bacHands(s){const P=[],B=[];for(let i=0;i<s.shown;i++){const [w,c]=s.seq[i];(w?B:P).push(c)}return [P,B]}
function bacResult(s){const [P,B]=bacHands(s),p=pv(P),b=pv(B),win=p>b?0:b>p?1:2;let d;
  const A=s.amt;if(win===2)d=s.bet===2?A*8:0;else d=s.bet===win?(win===1?Math.floor(A*.95):A):-A;
  return {p,b,win,d}}
GAMES.push({
  id:'baccarat',name:'바카라',blurb:'플레이어와 뱅커 중 9에 더 가까운 쪽을 맞히는 카드 놀이(푼토 방코). 칩은 놀이용 점수예요.',
  rules:['걸 칩을 골라 플레이어·뱅커·타이 중 한 곳에 겁니다. 카드 8벌(416장)을 섞어 씁니다.','A는 1, 2~9는 숫자대로, 10·J·Q·K는 0점. 합의 일의 자리만 셉니다(예: 7+8=15 → 5).','처음 두 장씩 받아 한쪽이라도 8이나 9(내추럴)면 바로 끝납니다.','플레이어는 0~5면 한 장 더 받고 6·7이면 멈춥니다. 뱅커는 플레이어의 세 번째 카드에 따라 정해진 표대로 받습니다(국제 표준 규칙).','플레이어 적중은 1배, 뱅커 적중은 수수료 5%를 떼고 0.95배, 타이 적중은 8배를 받습니다. 타이가 나오면 플레이어·뱅커에 건 칩은 돌려받습니다.','카드는 정해진 순서대로 자동으로 나옵니다. 고르는 것은 어디에 걸지뿐입니다.'],
  names:['나','딜러'],chips:['yellow','black'],aspect:1.25,input:'custom',solo:true,noUndo:true,noCount:true,cpuName:'딜러',aiDelay:550,
  init:()=>({dealt:false,bet:-1,amt:10,seq:[],shown:0,t:0,n:0,last:0}),
  turn:s=>s.t,
  moves(s){if(!s.dealt)return BAC_DEALS||(BAC_DEALS=[...Array(9000).keys()].map(i=>DEAL+i));if(s.shown<s.seq.length)return [NEXT];return []},
  play(s,m){if(m>=DEAL){const c=Math.floor((m-DEAL)/750),k=Math.floor(c/4),seed=(m-DEAL)%750;return {...s,dealt:true,bet:k,amt:TIERS[c%4],seq:bacSeq(seed+c*751),shown:0,t:1,n:s.n+1,last:m}}
    if(m===NEXT)return {...s,shown:s.shown+1,n:s.n+1,last:m};return s},
  end(s){if(!s.dealt||s.shown<s.seq.length)return null;const r=bacResult(s);
    const why=`플레이어 ${r.p} : 뱅커 ${r.b} · ${r.win===2?'타이':BETN[r.win]+' 승'}`;
    if(r.d>0)return {w:0,pts:r.d,why:why+` · ${BETN[s.bet]} 적중, ${r.d}칩을 땄어요`};
    if(r.d<0)return {w:1,pts:-r.d,why:why+` · ${-r.d}칩을 잃었어요`};
    return {w:-1,why:why+' · 건 칩을 돌려받아요'}},
  turnLabel(s){return !s.dealt?'어디에 걸까요?':'카드를 펼치는 중'},
  note:()=>'',startHint:()=>'아래에서 걸 곳을 고르세요.',
  extra(s){const r=rnd(750),a=tier();return [0,1,2].map(k=>({label:BETN[k]+(k===1?' (0.95배)':k===2?' (8배)':' (1배)'),move:DEAL+(k*4+a)*750+r,main:k===s.bet}))},
  next(){const r=rnd(750),a=tier();return [0,1,2].map(k=>({label:'다음 판 · '+BETN[k],move:DEAL+(k*4+a)*750+r,main:k===1}))},
  exposure:s=>s.dealt?s.amt:0,
  tap:()=>null,hit:()=>-1,
  ai(s){return s.dealt?NEXT:DEAL+(4+tier())*750+rnd(750)},
  draw(ctx,W,H,s,v){
    felt(ctx,W,H);const cw=Math.min(W*.1,H*.16),sz=W*.034;
    const spots=[[W*.27,'플레이어','#2a62c9'],[W*.73,'뱅커','#c0392b']];
    const [P,B]=s.dealt?bacHands(s):[[],[]];
    spots.forEach(([cx,name,col],k)=>{
      ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.roundRect(cx-W*.21,H*.08,W*.42,H*.6,W*.03);ctx.fill();
      ctx.strokeStyle=s.bet===k?'#ffd36a':'rgba(255,255,255,.2)';ctx.lineWidth=s.bet===k?3:1.5;ctx.stroke();
      pill(ctx,name,cx,H*.14,sz,col);
      const h=k?B:P;if(h.length)txt(ctx,String(pv(h)),cx,H*.58,W*.07,'#fff');
      if(h.length){const step=cw*.62,tw=cw+step*(h.length-1);h.forEach((c,i)=>card(ctx,cx-tw/2+i*step,H*.22,cw,c,true))}
    });
    // 타이 자리
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.roundRect(W*.36,H*.74,W*.28,H*.12,W*.03);ctx.fill();
    ctx.strokeStyle=s.bet===2?'#ffd36a':'rgba(255,255,255,.2)';ctx.lineWidth=s.bet===2?3:1.5;ctx.stroke();
    txt(ctx,'타이 8배',W/2,H*.8,sz,'#9be7b5');
    if(!s.dealt){txt(ctx,'플레이어 1배 · 뱅커 0.95배 · 타이 8배',W/2,H*.93,Math.max(11,W*.024),'rgba(255,233,170,.7)','center','"Gowun Dodum",sans-serif');return}
    if(s.bet>=0){const cx=s.bet===2?W*.66:spots[s.bet][0]+W*.15,cy=s.bet===2?H*.8:H*.14;G.dot(ctx,cx,cy,W*.025,'#f2c230');txt(ctx,String(s.amt),cx,cy+1,W*.02,'#5a3d00')}
    if(s.shown>=s.seq.length){const r=bacResult(s);txt(ctx,r.win===2?'타이!':BETN[r.win]+' 승',W/2,H*.93,W*.042,r.d>0?'#9be7b5':'#ffe9aa')}
  }
});

// =========================================================
// 섯다(두 장 섯다): 화투 20장, 광땡·땡·끗 족보, 암행어사·땡잡이·구사
// =========================================================
const MON=['송학','매조','벚꽃','흑싸리','난초','모란','홍싸리','공산','국진','단풍'];
const mon=c=>(c>>1)+1,spc=c=>(c&1)===0;
const gwang=c=>spc(c)&&[1,3,8].includes(mon(c)),yeol=c=>spc(c)&&[4,7,9].includes(mon(c));
function jokbo(a,b){
  const ma=mon(a),mb=mon(b),lo=Math.min(ma,mb),hi=Math.max(ma,mb);
  if(gwang(a)&&gwang(b))return lo===3?{v:1000,n:'38광땡'}:{v:900,n:lo===1&&hi===3?'13광땡':'18광땡'};
  if(ma===mb)return {v:800+ma*9,n:ma===10?'장땡':ma+'땡',dd:ma};
  const by=m=>mon(a)===m?a:b;
  if(lo===4&&hi===7&&yeol(a)&&yeol(b))return {v:1,n:'암행어사',am:true};
  if(lo===3&&hi===7&&gwang(by(3))&&yeol(by(7)))return {v:0,n:'땡잡이',dj:true};
  if(lo===4&&hi===9)return {v:3,n:yeol(a)&&yeol(b)?'멍텅구리구사':'구사',gs:yeol(a)&&yeol(b)?2:1};
  for(const [x,y,n,v] of [[1,2,'알리',700],[1,4,'독사',690],[1,9,'구삥',680],[1,10,'장삥',670],[4,10,'장사',660],[4,6,'세륙',650]])if(lo===x&&hi===y)return {v,n};
  const k=(ma+mb)%10;return {v:k,n:k===9?'갑오':k===0?'망통':k+'끗'};
}
// 0/1 승자, -1 비김, -2 재경기
function judge(A,B){
  if((A.gs===2&&B.v<=881)||(B.gs===2&&A.v<=881)||(A.gs===1&&B.v<=700)||(B.gs===1&&A.v<=700))return -2;
  if(A.am&&B.v===900)return 0;if(B.am&&A.v===900)return 1;
  if(A.dj&&B.dd&&B.dd<10)return 0;if(B.dj&&A.dd&&A.dd<10)return 1;
  return A.v>B.v?0:B.v>A.v?1:-1;
}
const ANTE=10,CHECK=-1,CALL=-2,HALF=-3,DDA=-4,DIE=-5,MAXR=4;
const ACTN={[-1]:'체크',[-2]:'콜',[-3]:'하프',[-4]:'따당',[-5]:'다이'};
function sdPlay(s0,m){
  const s={...s0,put:s0.put.slice(),act:s0.act.slice(),n:s0.n+1,last:m};
  if(m>=DEAL){const k=Math.floor((m-DEAL)/2500),d=shuffled(20,(m-DEAL)%2500+k*2503);s.ante=TIERS[k];s.h=[[d[0],d[2]],[d[1],d[3]]];s.dealt=true;s.t=0;s.put=[s.ante,s.ante];return s}
  const t=s.t,owe=s.put[1-t]-s.put[t],pot=s.put[0]+s.put[1];s.act[t]=m;
  if(m===DIE){s.fold=t;s.done=true;return s}
  if(m===CHECK){if(s.checked){s.done=true;return s}s.checked=true;s.t=1-t;return s}
  if(m===CALL){s.put[t]+=owe;s.done=true;return s}
  if(m===HALF){s.put[t]+=owe+Math.max(s.ante,Math.round((pot+owe)/2/5)*5);s.raises++;s.t=1-t;return s}
  if(m===DDA){s.put[t]+=owe*2;s.raises++;s.t=1-t;return s}
  return s;
}
// 상대(사람)의 남은 칩으로 받을 수 없을 만큼은 컴퓨터가 올리지 않음: 대신 콜·체크
const capRaise=(play,call,check)=>(s,m,left)=>{const t=s.t,ns=play(s,m);if(ns.put[t]-ns.put[1-t]<=left)return m;return s.put[1-t]>s.put[t]?call:check};
let SD_DEALS=null;
function sdMoves(s){
  if(!s.dealt)return SD_DEALS||(SD_DEALS=[...Array(10000).keys()].map(i=>DEAL+i));if(s.done)return [];
  const owe=s.put[1-s.t]-s.put[s.t];
  if(owe===0)return s.raises<MAXR?[CHECK,HALF,DIE]:[CHECK,DIE];
  return s.raises<MAXR?[CALL,HALF,DDA,DIE]:[CALL,DIE];
}
function sdOutcome(s){
  if(s.fold>=0)return {w:1-s.fold,how:'fold'};
  const A=jokbo(...s.h[0]),B=jokbo(...s.h[1]),j=judge(A,B);return {w:j,A,B};
}
// 내 패가 모르는 상대 패를 이길 확률(남은 18장에서 153가지)
function equity(mine){
  const me=jokbo(...mine),rest=[...Array(20).keys()].filter(c=>!mine.includes(c));let w=0,n=0;
  for(let i=0;i<rest.length;i++)for(let j=i+1;j<rest.length;j++){const r=judge(me,jokbo(rest[i],rest[j]));w+=r===0?1:r===1?0:.5;n++}
  return w/n;
}
GAMES.push({
  id:'seotda',name:'섯다',blurb:'화투 두 장으로 족보를 겨루는 섯다. 베팅으로 상대를 접게 만들 수도 있어요. 칩은 놀이용 점수예요.',
  rules:['화투 1~10월 20장을 씁니다. 둘 다 기본 칩(걸 칩에서 고름)을 내고 두 장씩 받습니다. 선이 먼저 베팅합니다.','베팅: 체크(걸지 않고 넘김), 하프(판돈 절반만큼 올림), 따당(상대가 올린 만큼 두 배로), 콜(받기), 다이(포기). 올리기는 한 판에 4번까지입니다.','족보(높은 순): 38광땡 > 13·18광땡 > 장땡(10땡)~1땡 > 알리(1·2) > 독사(1·4) > 구삥(1·9) > 장삥(1·10) > 장사(4·10) > 세륙(4·6) > 갑오(9끗)~1끗 > 망통(0끗).','암행어사(4·7 열끗)는 13·18광땡을 잡고, 땡잡이(3광·7 열끗)는 1~9땡을 잡습니다. 그 밖에는 각각 1끗, 망통입니다.','구사(4·9)는 상대가 알리 이하면, 멍텅구리구사(4·9 열끗)는 상대가 9땡 이하면 재경기(비김)입니다.','이기면 상대가 낸 칩을 가져옵니다. 점수판에는 딴 칩이 쌓입니다.','컴퓨터는 내 남은 칩으로 받을 수 있는 만큼만 올립니다.'],
  names:['선','후'],chips:['red','blue'],aspect:1.25,input:'custom',noUndo:true,noCount:true,aiDelay:700,
  chart:{title:'섯다 족보',note:'위에서부터 높은 순서예요. 노란 줄이 지금 내 패예요.',
    rows:[
      {n:'38광땡',ex:['h3g','+','h8g'],d:'가장 높음',names:['38광땡']},
      {n:'18·13광땡',ex:['h1g','+','h8g','·','h1g','+','h3g'],d:'둘은 같은 급',names:['18광땡','13광땡']},
      {n:'장땡',ex:['h10','+','h10'],d:'10 두 장',names:['장땡']},
      {n:'9땡 ~ 1땡',ex:['h9','+','h9','…','h1','+','h1'],d:'같은 월 두 장, 숫자 클수록 높음',names:['9땡','8땡','7땡','6땡','5땡','4땡','3땡','2땡','1땡']},
      {n:'알리',ex:['h1','+','h2'],names:['알리']},
      {n:'독사',ex:['h1','+','h4'],names:['독사']},
      {n:'구삥',ex:['h1','+','h9'],names:['구삥']},
      {n:'장삥',ex:['h1','+','h10'],names:['장삥']},
      {n:'장사',ex:['h4','+','h10'],names:['장사']},
      {n:'세륙',ex:['h4','+','h6'],names:['세륙']},
      {n:'갑오 (9끗)',ex:['h2','+','h7','·','h4','+','h5'],d:'두 장 합의 끝자리 9',names:['갑오']},
      {n:'8끗 ~ 1끗',ex:['h3','+','h5','…','h2','+','h9'],d:'합의 끝자리 숫자가 클수록 높음',names:['8끗','7끗','6끗','5끗','4끗','3끗','2끗','1끗']},
      {n:'망통 (0끗)',ex:['h2','+','h8','·','h3','+','h7'],d:'합의 끝자리 0, 가장 낮음',names:['망통']}],
    spTitle:'특수 패',
    special:[
      {n:'암행어사',ex:['h4y','+','h7y'],d:'18·13광땡을 잡아요. 그 밖에는 1끗',names:['암행어사']},
      {n:'땡잡이',ex:['h3g','+','h7y'],d:'9땡~1땡을 잡아요(장땡은 못 잡음). 그 밖에는 망통',names:['땡잡이']},
      {n:'구사',ex:['h4','+','h9'],d:'상대가 알리 이하면 재경기. 그 밖에는 3끗',names:['구사']},
      {n:'멍텅구리구사',ex:['h4y','+','h9y'],d:'상대가 9땡 이하면 재경기. 그 밖에는 3끗',names:['멍텅구리구사']}]},
  myHand:(s,me)=>s.dealt?jokbo(...s.h[me]).n:'',
  init:()=>({dealt:false,ante:10,h:[[],[]],t:0,put:[0,0],act:[0,0],raises:0,checked:false,fold:-1,done:false,n:0,last:0}),
  turn:s=>s.t,moves:sdMoves,play:sdPlay,
  end(s){if(!s.done)return null;const o=sdOutcome(s),N=['선','후'];
    if(o.how==='fold')return {w:o.w,pts:s.put[1-o.w],why:`${N[1-o.w]}${o.w?'이':'가'} 다이`};
    const sh=`${o.A.n} 대 ${o.B.n}`;
    if(o.w===-2)return {w:-1,why:sh+' · 구사 재경기, 칩을 돌려받아요'};
    if(o.w===-1)return {w:-1,why:sh+' · 같은 족보라 비겼어요'};
    return {w:o.w,pts:s.put[1-o.w],why:sh+((o.A.am&&o.B.v===900)||(o.B.am&&o.A.v===900)?' · 암행어사!':'')+((o.A.dj&&o.B.dd&&o.B.dd<10)||(o.B.dj&&o.A.dd&&o.A.dd<10)?' · 땡잡이!':'')}},
  turnLabel(s,t,me){if(!s.dealt)return '패를 돌려 시작';return ['선','후'][t]+' 베팅 차례'},
  note(s){if(!s.dealt)return '';return `판돈 ${s.put[0]+s.put[1]}칩`},
  startHint:()=>'아래 패 돌리기를 누르세요.',
  extra(s){
    if(!s.dealt)return [{label:'패 돌리기 (기본 '+TIERS[tier()]+'칩)',move:tierDeal(2500),main:true}];
    const owe=s.done?0:s.put[1-s.t]-s.put[s.t];
    return owe===0?[{label:'체크',move:CHECK,main:true},{label:'하프',move:HALF},{label:'다이',move:DIE}]
      :[{label:`콜 (${owe}칩)`,move:CALL,main:true},{label:'하프',move:HALF},{label:`따당 (${owe*2}칩)`,move:DDA},{label:'다이',move:DIE}];
  },
  next:()=>[{label:'다음 판 (기본 '+TIERS[tier()]+'칩)',move:tierDeal(2500),main:true}],
  exposure:(s,me)=>s.dealt?s.put[me]:0,secret:true,capAI:capRaise(sdPlay,CALL,CHECK),
  tap:()=>null,hit:()=>-1,
  ai(s,level){
    if(!s.dealt)return tierDeal(2500);
    const ms=sdMoves(s);if(!ms.length)return null;
    const t=s.t,owe=s.put[1-t]-s.put[t],pot=s.put[0]+s.put[1];
    const eq=equity(s.h[t]),r=Math.random();
    if(level==='easy'){if(owe>0&&eq<.35&&r<.6)return DIE;if(eq>.8&&ms.includes(HALF)&&r<.5)return HALF;return owe?CALL:CHECK}
    const smart=level==='max'||level==='god';
    // 상대가 많이 올릴수록 강한 패로 봄
    // 상대가 올린 만큼 상대 패를 강하게 봄: 올리기 한 번마다 필요한 승률을 높임
    const need=owe/(pot+owe)+(smart?.07:.03)*s.raises;
    const bluff=smart&&owe===0&&s.raises===0&&r<(level==='god'?.06:.04);
    if(owe>0){
      if(eq<need)return DIE;
      if(eq>.92&&ms.includes(DDA)&&r<.5)return DDA;
      if(ms.includes(HALF)&&eq>(smart?.82+.04*s.raises:.8))return HALF;
      return CALL;
    }
    if(ms.includes(HALF)&&(eq>(smart?.66:.68)||bluff))return HALF;
    return CHECK;
  },
  draw(ctx,W,H,s,v){
    felt(ctx,W,H);const cw=Math.min(W*.13,H*.2),ch=cw*1.55;
    if(!s.dealt){txt(ctx,'패 돌리기를 누르세요',W/2,H*.45,W*.045,'rgba(255,255,255,.8)');return}
    // 내 자리는 아래: 컴퓨터 대전/온라인은 내 색, 둘이서는 지금 차례
    const me=v.me>=0?v.me:0,op=1-me,show=i=>s.done&&s.fold<0||(v.me>=0&&i===v.me);
    const N=['선','후'],who=i=>v.me<0?N[i]:i===v.me?'나 ('+N[i]+')':'상대 ('+N[i]+')';
    const hw=(i,y)=>{const cs=s.h[i];cs.forEach((c,k)=>hwatu(ctx,W/2-cw*1.08+k*cw*1.16,y,cw,c,show(i)));
      const lab=who(i)+' · 낸 칩 '+s.put[i]+(s.act[i]?' · '+ACTN[s.act[i]]:'');txt(ctx,lab,W/2,i===op?y+ch+H*.045:y-H*.045,Math.max(12,W*.028),s.t===i&&!s.done?'#ffd36a':'#ffe9aa');
      if(show(i)){const j=jokbo(...cs);pill(ctx,j.n,W/2+cw*1.6,y+ch/2,Math.max(13,W*.034),'rgba(0,0,0,.45)','#fff')}};
    hw(op,H*.05);hw(me,H*.95-ch);
    pill(ctx,'판돈 '+(s.put[0]+s.put[1])+'칩',W/2,H*.5,W*.036,'rgba(0,0,0,.35)','#ffe9aa');
    if(s.fold>=0)txt(ctx,(v.me>=0?(s.fold===v.me?'내가':'상대가'):N[s.fold]+(s.fold?'가':'이'))+' 다이했어요',W/2,H*.585,W*.03,'#fff');
  }
});
// 화투 한 장
function hwatu(ctx,x,y,w,c,open){
  const h=w*1.55,r=w*.08;ctx.save();shadow(ctx,x,y,w,h,r);
  if(!open){back(ctx,x,y,w,h,r,'#b3261e','#6e140f');ctx.restore();return}
  ctx.fillStyle='#fbf6ea';ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  ctx.fillStyle='#1d1d22';ctx.beginPath();ctx.roundRect(x+w*.06,y+w*.06,w*.88,h-w*.12,r*.6);ctx.fill();
  const m=mon(c),hue=[0,330,345,280,265,320,350,40,45,15][m-1];
  const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,`hsl(${hue},55%,38%)`);g.addColorStop(1,`hsl(${hue},60%,22%)`);
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x+w*.1,y+w*.1,w*.8,h-w*.2,r*.5);ctx.fill();
  txt(ctx,String(m),x+w*.5,y+h*.36,w*.62,'#fff7e0');
  txt(ctx,MON[m-1],x+w*.5,y+h*.68,w*.2,'rgba(255,247,224,.85)','center','"Gowun Dodum",sans-serif');
  if(gwang(c)){G.dot(ctx,x+w*.76,y+w*.26,w*.15,'#e5533d');txt(ctx,'光',x+w*.76,y+w*.27,w*.17,'#fff','center','"Noto Serif KR",serif')}
  else if(yeol(c)){pill(ctx,'열끗',x+w*.5,y+h*.85,w*.15,'rgba(255,211,106,.9)','#3a2a00')}
  ctx.restore();
}
}
