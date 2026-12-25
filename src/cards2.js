
// =========================================================
// 777 슬롯머신: 릴 3개, 가운데 한 줄, 기대 환급률 약 96%
// =========================================================
const REEL=(()=>{const c=[6,7,6,5,4,2],a=[];c.forEach((n,i)=>{for(let k=0;k<n;k++)a.push(i)});const r=rng(4242);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})();
const RL=REEL.length,STOP=80000,SYMN=['체리','레몬','종','BAR','별','7'],PAY3=[8,10,18,30,60,300];
function slotPay(sym){if(sym[0]===sym[1]&&sym[1]===sym[2])return {x:PAY3[sym[0]],n:sym[0]===5?'777 잭팟!':SYMN[sym[0]]+' 세 개'};
  if(sym[0]===0&&sym[1]===0)return {x:3,n:'체리 두 개'};if(sym[0]===0)return {x:1,n:'체리 하나'};return {x:0,n:''}}
function symDraw(ctx,k,x,y,s){
  ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.textBaseline='middle';
  if(k===0){ctx.strokeStyle='#2e7d32';ctx.lineWidth=s*.06;ctx.beginPath();ctx.moveTo(-s*.18,s*.08);ctx.quadraticCurveTo(-s*.05,-s*.3,s*.12,-s*.34);ctx.moveTo(s*.2,s*.12);ctx.quadraticCurveTo(s*.15,-s*.2,s*.12,-s*.34);ctx.stroke();
    for(const [cx,cy] of [[-s*.2,s*.15],[s*.2,s*.18]]){const g=ctx.createRadialGradient(cx-s*.05,cy-s*.05,s*.02,cx,cy,s*.17);g.addColorStop(0,'#ff8a80');g.addColorStop(1,'#b71c1c');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,s*.17,0,7);ctx.fill()}}
  else if(k===1){const g=ctx.createRadialGradient(-s*.1,-s*.1,s*.03,0,0,s*.36);g.addColorStop(0,'#fff59d');g.addColorStop(1,'#f9a825');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,s*.36,s*.26,-.4,0,7);ctx.fill()}
  else if(k===2){const g=ctx.createLinearGradient(-s*.3,0,s*.3,0);g.addColorStop(0,'#ffe082');g.addColorStop(.5,'#ffca28');g.addColorStop(1,'#c79100');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(-s*.32,s*.2);ctx.quadraticCurveTo(-s*.26,-s*.36,0,-s*.36);ctx.quadraticCurveTo(s*.26,-s*.36,s*.32,s*.2);ctx.closePath();ctx.fill();ctx.fillStyle='#8d6e00';ctx.beginPath();ctx.arc(0,s*.26,s*.08,0,7);ctx.fill()}
  else if(k===3){ctx.fillStyle='#212121';ctx.beginPath();ctx.roundRect(-s*.4,-s*.18,s*.8,s*.36,s*.06);ctx.fill();ctx.fillStyle='#fff';ctx.font=`400 ${s*.3}px "Do Hyeon",sans-serif`;ctx.fillText('BAR',0,s*.02)}
  else if(k===4){ctx.fillStyle='#ffd600';ctx.strokeStyle='#ff8f00';ctx.lineWidth=s*.03;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.15:s*.36,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke()}
  else{ctx.font=`400 ${s*.82}px "Do Hyeon",sans-serif`;ctx.lineWidth=s*.07;ctx.strokeStyle='#ffd54f';ctx.strokeText('7',0,s*.04);ctx.fillStyle='#d50000';ctx.fillText('7',0,s*.04)}
  ctx.restore();
}
GAMES.push({
  id:'slot',name:'777 슬롯',blurb:'레버를 당겨 가운데 줄에 같은 그림 세 개를 맞히는 슬롯머신. 칩 지갑과 이어져 있어요.',
  rules:['걸 칩을 고르고 스핀을 누르면 릴 세 개가 차례로 멈춥니다.','가운데 줄 기준 배당(건 칩의 몇 배): 7·7·7 = 300배, 별 세 개 60배, BAR 세 개 30배, 종 세 개 18배, 레몬 세 개 10배, 체리 세 개 8배.','첫째·둘째 릴이 체리면 3배, 첫째 릴만 체리면 1배(건 칩을 돌려받음)입니다.','오래 하면 건 칩의 약 96%가 돌아오도록 맞춰져 있어요(카지노 슬롯과 비슷한 수준).'],
  names:['나','기계'],chips:['yellow','red'],aspect:1.25,input:'custom',solo:true,noUndo:true,noCount:true,cpuName:'기계',aiDelay:520,
  init:()=>({spun:false,k:0,stops:[],t:0,n:0,t0:0}),
  turn:s=>s.t,
  moves(s){if(!s.spun)return [DEAL,DEAL+1,DEAL+2,DEAL+3];if(s.stops.length<3)return SLOT_STOPS;return []},
  play(s,m){if(m>=DEAL)return {...s,spun:true,k:m-DEAL,stops:[],t:1,n:s.n+1};
    if(m>=STOP&&m<STOP+RL){const stops=[...s.stops,m-STOP];return {...s,stops,t:stops.length<3?1:0,n:s.n+1}}return s},
  end(s){if(s.stops.length<3)return null;const bet=TIERS[s.k],p=slotPay(s.stops.map(i=>REEL[i])),win=bet*p.x;
    if(win>bet)return {w:0,pts:win-bet,why:`${p.n} · ${p.x}배, ${win}칩을 받았어요`};
    if(win===bet)return {w:-1,why:p.n+' · 건 칩을 돌려받아요'};
    return {w:1,pts:bet,why:'꽝 · '+bet+'칩을 잃었어요'}},
  turnLabel(s){return !s.spun?'스핀!':s.stops.length<3?'돌아가는 중…':''},
  note:()=>'',startHint:()=>'걸 칩을 고르고 스핀을 누르세요.',
  extra:s=>[{label:'스핀 ('+TIERS[tier()]+'칩)',move:DEAL+tier(),main:true}],
  next:()=>[{label:'다시 스핀 ('+TIERS[tier()]+'칩)',move:DEAL+tier(),main:true}],
  exposure:s=>s.spun?TIERS[s.k]:0,
  tap:()=>null,hit:()=>-1,
  ai(){return STOP+rnd(RL)},
  draw(ctx,W,H,s){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5b0f12');g.addColorStop(1,'#2b0607');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // 기계 몸통
    const mx=W*.12,my=H*.05,mw=W*.76,mh=H*.9;const bg=ctx.createLinearGradient(mx,0,mx+mw,0);bg.addColorStop(0,'#b8860b');bg.addColorStop(.5,'#ffd54f');bg.addColorStop(1,'#b8860b');
    ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(mx,my,mw,mh,W*.04);ctx.fill();
    ctx.fillStyle='#3a0a0c';ctx.beginPath();ctx.roundRect(mx+W*.025,my+H*.03,mw-W*.05,mh-H*.06,W*.03);ctx.fill();
    txt(ctx,'★ 7 7 7 ★',W/2,my+H*.09,W*.05,'#ffd54f');
    const rw=mw*.26,rh=H*.42,ry=my+H*.16,gap=(mw-W*.05-rw*3)/4;
    let spinning=false;
    for(let i=0;i<3;i++){const rx=mx+W*.025+gap+(rw+gap)*i;
      ctx.fillStyle='#fffdf5';ctx.beginPath();ctx.roundRect(rx,ry,rw,rh,8);ctx.fill();
      ctx.save();ctx.beginPath();ctx.roundRect(rx,ry,rw,rh,8);ctx.clip();
      const cell=rh/3;let pos;
      if(i<s.stops.length)pos=s.stops[i];else if(s.spun){spinning=true;pos=(Date.now()/45+i*7)%RL}else pos=[3,11,19][i];
      const base=Math.floor(pos),frac=pos-base;
      for(let r=-2;r<=2;r++){const idx=((base+r)%RL+RL)%RL,cy=ry+rh/2+(r-frac)*cell*(i<s.stops.length||!s.spun?1:1);symDraw(ctx,REEL[idx],rx+rw/2,cy,cell*.95)}
      const sh=ctx.createLinearGradient(0,ry,0,ry+rh);sh.addColorStop(0,'rgba(0,0,0,.45)');sh.addColorStop(.25,'rgba(0,0,0,0)');sh.addColorStop(.75,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.45)');ctx.fillStyle=sh;ctx.fillRect(rx,ry,rw,rh);
      ctx.restore();
    }
    // 가운데 줄
    ctx.strokeStyle='rgba(229,83,61,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(mx+W*.03,ry+rh/2);ctx.lineTo(mx+mw-W*.03,ry+rh/2);ctx.stroke();
    // 배당표
    const py=ry+rh+H*.06;ctx.font='';const items=[[5,300],[4,60],[3,30],[2,18],[1,10],[0,8]];
    items.forEach(([k,x],j)=>{const cx=mx+mw*(.12+j*.152);symDraw(ctx,k,cx,py,W*.045);txt(ctx,'×'+x,cx,py+H*.065,W*.026,'#ffe9aa')});
    txt(ctx,'체리 두 개 ×3 · 체리 하나 ×1',W/2,py+H*.13,Math.max(11,W*.022),'rgba(255,233,170,.75)','center','"Gowun Dodum",sans-serif');
    if(s.stops.length===3){const p=slotPay(s.stops.map(i=>REEL[i]));if(p.x>1)pill(ctx,p.n+' ×'+p.x,W/2,ry-H*.035,W*.034,'#e5533d')}
    return spinning;
  }
});
let SLOT_STOPS=[...Array(RL).keys()].map(i=>STOP+i);

// =========================================================
// 하이로우: 다음 카드가 높을지 낮을지 맞히며 배수를 키우고, 원할 때 멈춰 받기
// =========================================================
const HI=-1,LO=-2,CASH=-3,HL_DRAW=80000;
const hr=c=>rk(c)+1;  // A=1 … K=13
const pHi=r=>(14-r)/13,pLo=r=>r/13;   // 같은 숫자도 맞힌 것으로
const step=p=>Math.max(100,Math.floor(97/p))/100;    // 3% 하우스 몫(반드시 맞는 선택은 배수 그대로)
GAMES.push({
  id:'hilo',name:'하이로우',blurb:'다음 카드가 지금보다 높을지 낮을지 맞히며 배수를 키우는 카드 놀이. 칩 지갑과 이어져 있어요.',
  rules:['걸 칩을 고르고 시작하면 카드 한 장이 펼쳐집니다. A가 가장 낮고 K가 가장 높습니다.','다음 카드가 같거나 높을지(하이), 같거나 낮을지(로우) 고릅니다. 맞히면 확률에 맞춰 배수가 커지고, 틀리면 건 칩을 잃습니다.','한 번 이상 맞힌 뒤에는 언제든 "그만하고 받기"로 건 칩 × 배수를 받을 수 있습니다. 10번 연속 맞히면 자동으로 받습니다.','카드는 매번 새 덱에서 뽑는 것과 같습니다. 배수에는 3%의 하우스 몫이 들어 있어요.'],
  names:['나','딜러'],chips:['yellow','black'],aspect:1.25,input:'custom',solo:true,noUndo:true,noCount:true,cpuName:'딜러',aiDelay:450,
  init:()=>({dealt:false,k:0,cur:-1,hist:[],m:100,ok:0,g:0,t:0,done:false,lost:false,n:0}),
  turn:s=>s.t,
  moves(s){if(!s.dealt)return HL_DEALS||(HL_DEALS=[...Array(208).keys()].map(i=>DEAL+i));if(s.done)return [];
    if(s.t===1)return HL_CARDS;const out=[HI,LO];if(s.ok)out.push(CASH);return out},
  play(s,m){
    if(m>=DEAL){const k=Math.floor((m-DEAL)/52),c=(m-DEAL)%52;return {...s,dealt:true,k,cur:c,hist:[c],t:0,n:1}}
    if(m===CASH)return {...s,done:true,n:s.n+1};
    if(m===HI||m===LO)return {...s,g:m,t:1,n:s.n+1};
    if(m>=HL_DRAW){const c=m-HL_DRAW,r0=hr(s.cur),r1=hr(c),win=s.g===HI?r1>=r0:r1<=r0;
      const ns={...s,cur:c,hist:[...s.hist,c],t:0,n:s.n+1};
      if(!win){ns.done=true;ns.lost=true;return ns}
      ns.m=Math.floor(s.m*step(s.g===HI?pHi(r0):pLo(r0)));ns.ok=s.ok+1;if(ns.ok>=10)ns.done=true;return ns}
    return s},
  end(s){if(!s.done)return null;const bet=TIERS[s.k];if(s.lost)return {w:1,pts:bet,why:'틀렸어요 · '+bet+'칩을 잃었어요'};
    const win=Math.floor(bet*s.m/100);return win>bet?{w:0,pts:win-bet,why:`${s.ok}번 맞힘 · ×${(s.m/100).toFixed(2)}, ${win}칩을 받았어요`}:{w:-1,why:'건 칩을 돌려받아요'}},
  turnLabel(s){return !s.dealt?'걸고 시작':s.t===1?'카드를 펼치는 중':'하이? 로우?'},
  note(s){return s.dealt?`배수 ×${(s.m/100).toFixed(2)} · ${s.ok}번 맞힘`:''},
  startHint:()=>'걸 칩을 고르고 시작하세요.',
  extra(s){if(!s.dealt)return [{label:TIERS[tier()]+'칩 걸고 시작',move:DEAL+tier()*52+rnd(52),main:true}];
    const r=hr(s.cur),bet=TIERS[s.k];
    return [{label:`하이 ×${step(pHi(r)).toFixed(2)}`,move:HI,main:true},{label:`로우 ×${step(pLo(r)).toFixed(2)}`,move:LO,main:true},{label:`그만하고 받기 (${Math.floor(bet*s.m/100)}칩)`,move:CASH}]},
  next:()=>[{label:'다음 판 ('+TIERS[tier()]+'칩)',move:DEAL+tier()*52+rnd(52),main:true}],
  exposure:s=>s.dealt?TIERS[s.k]:0,
  tap:()=>null,hit:()=>-1,
  ai(s){return HL_DRAW+rnd(52)},
  draw(ctx,W,H,s){
    felt(ctx,W,H);
    if(!s.dealt){txt(ctx,'걸 칩을 고르고 시작을 누르세요',W/2,H*.45,W*.045,'rgba(255,255,255,.8)');return}
    const cw=Math.min(W*.2,H*.32);card(ctx,W/2-cw/2,H*.12,cw,s.cur,true,!s.lost);
    if(s.t===1){txt(ctx,s.g===HI?'하이!':'로우!',W/2,H*.08,W*.04,'#ffd36a')}
    // 지나간 카드
    const past=s.hist.slice(0,-1).slice(-8),sw=Math.min(W*.075,H*.11);past.forEach((c,i)=>card(ctx,W/2-(past.length*sw*.7)/2+i*sw*.7,H*.68,sw,c,true));
    pill(ctx,'×'+(s.m/100).toFixed(2),W*.85,H*.25,W*.04,'rgba(0,0,0,.4)','#ffd36a');
    if(s.lost)pill(ctx,'틀렸어요',W/2,H*.6,W*.04,'#c0392b');else if(s.done)pill(ctx,'받았어요!',W/2,H*.6,W*.04,'#2fbf71');
    else txt(ctx,'같은 숫자는 하이·로우 모두 맞힌 것',W/2,H*.6,Math.max(11,W*.024),'rgba(255,233,170,.7)','center','"Gowun Dodum",sans-serif');
  }
});
let HL_DEALS=null;const HL_CARDS=[...Array(52).keys()].map(i=>HL_DRAW+i);

// =========================================================
// 텍사스 홀덤(헤즈업): 개인 카드 2장 + 공용 카드 5장 중 가장 좋은 5장
// =========================================================
const HCAT=['하이카드','원 페어','투 페어','트리플','스트레이트','플러시','풀하우스','포카드','스트레이트 플러시'];
const pr=c=>rk(c)===0?14:rk(c)+1;
function eval5(cs){
  const r=cs.map(pr).sort((a,b)=>b-a),fl=cs.every(c=>su(c)===su(cs[0]));
  const cnt={};for(const x of r)cnt[x]=(cnt[x]||0)+1;
  const g=Object.entries(cnt).map(([v,n])=>[n,+v]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  let st=0;const u=[...new Set(r)];if(u.length===5){if(u[0]-u[4]===4)st=u[0];else if(u[0]===14&&u[1]===5)st=5}
  let cat,k;
  if(st&&fl){cat=8;k=[st]}else if(g[0][0]===4){cat=7;k=[g[0][1],g[1][1]]}else if(g[0][0]===3&&g[1][0]===2){cat=6;k=[g[0][1],g[1][1]]}
  else if(fl){cat=5;k=r}else if(st){cat=4;k=[st]}else if(g[0][0]===3){cat=3;k=g.map(x=>x[1])}else if(g[0][0]===2&&g[1][0]===2){cat=2;k=g.map(x=>x[1])}
  else if(g[0][0]===2){cat=1;k=g.map(x=>x[1])}else{cat=0;k=r}
  let v=cat;for(let i=0;i<5;i++)v=v*15+(k[i]||0);return v;
}
const C5=[];for(let a=0;a<7;a++)for(let b=a+1;b<7;b++)C5.push([a,b]);
function eval7(cs){let best=0;for(const [a,b] of C5){const h=cs.filter((_,i)=>i!==a&&i!==b);const v=eval5(h);if(v>best)best=v}return best}
const catOf=v=>Math.floor(v/759375);
const RAISE_H=-3,FOLD=-5;
function hdStreet(s){s.street++;s.acted=[false,false];s.raises=0;s.t=1;if(s.street>3)s.done=true}
function hdPlay(s0,m){
  const s={...s0,put:s0.put.slice(),acted:s0.acted.slice(),act:s0.act.slice(),n:s0.n+1};
  if(m>=DEAL){const k=Math.floor((m-DEAL)/2500),d=shuffled(52,(m-DEAL)%2500+k*2531),bb=TIERS[k];
    return {...s,dealt:true,bb,hole:[[d[0],d[2]],[d[1],d[3]]],board:d.slice(4,9),put:[bb/2,bb],t:0,street:0}}
  const t=s.t,owe=s.put[1-t]-s.put[t],pot=s.put[0]+s.put[1];s.act[t]=m;s.acted[t]=true;
  if(m===FOLD){s.fold=t;s.done=true;return s}
  if(m===CHECK||m===CALL){s.put[t]+=owe}
  else{s.put[t]+=owe+(s.street<2?s.bb:s.bb*2);s.raises++;s.acted[1-t]=false}
  if(s.acted[0]&&s.acted[1]&&s.put[0]===s.put[1])hdStreet(s);else s.t=1-t;
  return s;
}
let HD_DEALS=null;
function hdMoves(s){
  if(!s.dealt)return HD_DEALS||(HD_DEALS=[...Array(10000).keys()].map(i=>DEAL+i));if(s.done)return [];
  const owe=s.put[1-s.t]-s.put[s.t],r=s.raises<4;
  return owe===0?(r?[CHECK,RAISE_H,FOLD]:[CHECK,FOLD]):(r?[CALL,RAISE_H,FOLD]:[CALL,FOLD]);
}
const shownBoard=s=>s.board.slice(0,s.done&&s.fold<0?5:[0,3,4,5][Math.min(3,s.street)]);
function hdEquity(hole,board,N){
  const used=new Set([...hole,...board]),rest=[...Array(52).keys()].filter(c=>!used.has(c));let w=0;
  for(let i=0;i<N;i++){const a=rest.slice();const pick=()=>a.splice(Math.floor(Math.random()*a.length),1)[0];
    const op=[pick(),pick()],b=board.slice();while(b.length<5)b.push(pick());
    const x=eval7([...hole,...b]),y=eval7([...op,...b]);w+=x>y?1:x===y?.5:0}
  return w/N;
}
GAMES.push({
  id:'holdem',name:'홀덤',blurb:'리밋 텍사스 홀덤 1:1. 내 카드 2장과 공용 카드 5장으로 가장 좋은 패를 만듭니다. 칩 지갑과 이어져 있어요.',
  rules:['국제 표준 리밋 텍사스 홀덤(헤즈업)입니다. 선(딜러)이 스몰 블라인드, 후가 빅 블라인드를 냅니다. 빅 블라인드는 걸 칩만큼, 스몰은 그 절반.','각자 카드 2장을 받고, 프리플롭 → 플롭(공용 3장) → 턴(1장) → 리버(1장) 순서로 베팅합니다. 프리플롭은 선이, 그 뒤로는 후가 먼저 합니다.','리밋 방식: 체크·콜, 레이즈, 폴드(포기). 레이즈 금액은 정해져 있어요(프리플롭·플롭은 빅 블라인드만큼, 턴·리버는 두 배). 한 단계에 베팅·레이즈는 4번까지.','패 순위: 스트레이트 플러시 > 포카드 > 풀하우스 > 플러시 > 스트레이트 > 트리플 > 투 페어 > 원 페어 > 하이카드. 7장 중 가장 좋은 5장으로 겨룹니다.','이기면 상대가 낸 칩을 가져옵니다. 컴퓨터는 내 카드를 보지 않고 확률로 판단하고, 내 남은 칩으로 받을 수 있는 만큼만 올립니다.'],
  names:['선','후'],chips:['red','blue'],aspect:1.25,input:'custom',noUndo:true,noCount:true,aiDelay:650,
  chart:{title:'홀덤 족보',note:'위에서부터 높은 순서예요. 내 카드 2장 + 공용 카드 5장 중 가장 좋은 5장으로 겨뤄요. 노란 줄이 지금 내 패예요.',
    rows:[
      {n:'스트레이트 플러시',ex:['t10♠','tJ♠','tQ♠','tK♠','tA♠'],d:'같은 무늬 연속 5장 (A부터면 로열 플러시)',names:['스트레이트 플러시']},
      {n:'포카드',ex:['t9♠','t9♥','t9♦','t9♣','tK♠'],d:'같은 숫자 4장',names:['포카드']},
      {n:'풀하우스',ex:['tQ♠','tQ♥','tQ♦','t5♣','t5♠'],d:'트리플 + 원 페어',names:['풀하우스']},
      {n:'플러시',ex:['t2♥','t6♥','t9♥','tJ♥','tK♥'],d:'같은 무늬 5장',names:['플러시']},
      {n:'스트레이트',ex:['t5♣','t6♦','t7♠','t8♥','t9♣'],d:'숫자 연속 5장 (A-2-3-4-5도 됨)',names:['스트레이트']},
      {n:'트리플',ex:['t7♠','t7♥','t7♦','tK♣','t2♠'],d:'같은 숫자 3장',names:['트리플']},
      {n:'투 페어',ex:['tJ♠','tJ♥','t4♦','t4♣','tA♠'],d:'페어 두 개',names:['투 페어']},
      {n:'원 페어',ex:['t10♠','t10♥','tK♦','t6♣','t3♠'],d:'같은 숫자 2장',names:['원 페어']},
      {n:'하이카드',ex:['tA♠','tJ♦','t8♥','t6♣','t2♠'],d:'아무것도 없으면 높은 카드로',names:['하이카드']}],
    special:[{n:'같은 족보끼리',ex:[],d:'더 높은 숫자가 이겨요(A가 가장 높음). 그래도 같으면 남은 카드(키커)를 비교하고, 완전히 같으면 판돈을 나눠요.'}],spTitle:'비길 때'},
  myHand(s,me){if(!s.dealt)return '';const cs=[...s.hole[me],...shownBoard(s)];
    if(cs.length>=5){let best=0;const n=cs.length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++)for(let e=d+1;e<n;e++){const v=eval5([cs[a],cs[b],cs[c],cs[d],cs[e]]);if(v>best)best=v}return HCAT[catOf(best)]}
    return pr(cs[0])===pr(cs[1])?'원 페어':'하이카드'},
  init:()=>({dealt:false,bb:10,hole:[[],[]],board:[],put:[0,0],t:0,street:0,acted:[false,false],act:[0,0],raises:0,fold:-1,done:false,n:0}),
  turn:s=>s.t,moves:hdMoves,play:hdPlay,
  end(s){if(!s.done)return null;const N=['선','후'];
    if(s.fold>=0)return {w:1-s.fold,pts:s.put[s.fold],why:N[s.fold]+(s.fold?'가':'이')+' 폴드'};
    const a=eval7([...s.hole[0],...s.board]),b=eval7([...s.hole[1],...s.board]);const sh=HCAT[catOf(a)]+' 대 '+HCAT[catOf(b)];
    if(a===b)return {w:-1,why:sh+' · 비겼어요(판돈 나눔)'};const w=a>b?0:1;return {w,pts:s.put[1-w],why:sh}},
  turnLabel(s,t){if(!s.dealt)return '카드를 돌려 시작';return ['선','후'][t]+' 차례 · '+['프리플롭','플롭','턴','리버'][Math.min(3,s.street)]},
  note:s=>s.dealt?`판돈 ${s.put[0]+s.put[1]}칩`:'',
  startHint:()=>'아래 카드 돌리기를 누르세요.',
  extra(s){
    if(!s.dealt)return [{label:`카드 돌리기 (블라인드 ${TIERS[tier()]/2}/${TIERS[tier()]})`,move:tierDeal(2500),main:true}];
    const owe=s.done?0:s.put[1-s.t]-s.put[s.t];
    const ra=s.street<2?s.bb:s.bb*2;
    return [owe?{label:`콜 (${owe}칩)`,move:CALL,main:true}:{label:'체크',move:CHECK,main:true},{label:(owe?'레이즈':'베팅')+` (+${ra}칩)`,move:RAISE_H},{label:'폴드',move:FOLD}];
  },
  next:()=>[{label:`다음 판 (블라인드 ${TIERS[tier()]/2}/${TIERS[tier()]})`,move:tierDeal(2500),main:true}],
  exposure:(s,me)=>s.dealt?s.put[me]:0,stake:s=>s.dealt?s.bb:0,secret:true,capAI:capRaise(hdPlay,CALL,CHECK),
  tap:()=>null,hit:()=>-1,
  ai(s,level){
    if(!s.dealt)return tierDeal(2500);
    const ms=hdMoves(s),t=s.t,owe=s.put[1-t]-s.put[t],pot=s.put[0]+s.put[1],r=Math.random();
    const N={easy:60,hard:250,max:600,god:1200}[level]||250;
    const eq=hdEquity(s.hole[t],shownBoard(s),N);
    if(level==='easy'){if(owe>0&&eq<.35&&r<.6)return FOLD;if(eq>.75&&ms.includes(RAISE_H)&&r<.5)return RAISE_H;return owe?CALL:CHECK}
    const smart=level==='max'||level==='god',bluff=smart&&owe===0&&s.raises===0&&r<(level==='god'?.06:.04);
    const need=owe/(pot+owe)+(smart?.06:.02)*s.raises;
    if(owe>0){
      if(eq<need)return FOLD;
      if(ms.includes(RAISE_H)&&eq>(smart?.75+.04*s.raises:.72))return RAISE_H;
      return CALL;
    }
    if(ms.includes(RAISE_H)&&(eq>.62||bluff))return RAISE_H;
    return CHECK;
  },
  draw(ctx,W,H,s,v){
    felt(ctx,W,H);
    if(!s.dealt){txt(ctx,'카드 돌리기를 누르세요',W/2,H*.45,W*.045,'rgba(255,255,255,.8)');return}
    const cw=Math.min(W*.095,H*.15),me=v.me>=0?v.me:0,op=1-me,show=i=>(s.done&&s.fold<0)||(v.me>=0&&i===v.me);
    const N=['선','후'],who=i=>v.me<0?N[i]:i===v.me?'나 ('+N[i]+')':'상대 ('+N[i]+')';
    const AN={[-1]:'체크',[-2]:'콜',[-3]:'레이즈',[-5]:'폴드'};
    const seat=(i,y,top)=>{row(ctx,W/2,y,cw,s.hole[i],()=>show(i),false);
      txt(ctx,who(i)+' · 낸 칩 '+s.put[i]+(s.act[i]?' · '+AN[s.act[i]]:''),W/2,top?y+cw*1.42+H*.04:y-H*.035,Math.max(12,W*.026),s.t===i&&!s.done?'#ffd36a':'#ffe9aa');
      if(show(i)&&s.done&&s.fold<0)pill(ctx,HCAT[catOf(eval7([...s.hole[i],...s.board]))],W/2+cw*1.5,y+cw*.7,Math.max(12,W*.028),'rgba(0,0,0,.45)')};
    seat(op,H*.04,true);seat(me,H*.96-cw*1.42,false);
    const b=shownBoard(s),bw=cw*.95;for(let i=0;i<5;i++){const x=W/2-(bw*5+bw*.15*4)/2+i*bw*1.15;if(i<b.length)card(ctx,x,H*.38,bw,b[i],true);else{ctx.strokeStyle='rgba(255,255,255,.25)';ctx.setLineDash([4,4]);ctx.beginPath();ctx.roundRect(x,H*.38,bw,bw*1.42,bw*.09);ctx.stroke();ctx.setLineDash([])}}
    pill(ctx,'판돈 '+(s.put[0]+s.put[1])+'칩',W*.13,H*.38+bw*.71,Math.max(12,W*.026),'rgba(0,0,0,.35)','#ffe9aa');
  }
});

// =========================================================
// 원카드: 같은 무늬나 같은 숫자를 내며 먼저 손패를 다 털면 승리
// =========================================================
const OC_PLAY=1000,OC_DRAW=-1,BJK=52,CJK=53;
const isJk=c=>c>=52;
const atk=c=>c===CJK?7:c===BJK?5:rk(c)===0?(su(c)===0?5:3):rk(c)===1?2:0;
const ocSuitN=['♠','♥','♦','♣'];
function ocCanPlay(s,c){
  if(s.pen>0&&isJk(s.top))return c===0||(s.top===BJK&&c===CJK);   // 컬러 조커는 ♠A로만, 흑백 조커는 ♠A·컬러 조커로 막음
  if(s.pen>0)return atk(c)>0&&(isJk(c)||s.anyNext||su(c)===s.suit||rk(c)===rk(s.top)&&!isJk(s.top));
  if(isJk(c)||s.anyNext)return true;
  return su(c)===s.suit||(!isJk(s.top)&&rk(c)===rk(s.top));
}
function ocDrawN(s,n){
  for(let i=0;i<n;i++){
    if(!s.deck.length){if(s.pile.length<=1)break;const keep=s.pile[s.pile.length-1],r=rng(s.n*31+s.pile.length);const a=s.pile.slice(0,-1);for(let j=a.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[a[j],a[k]]=[a[k],a[j]]}s.deck=a;s.pile=[keep]}
    s.hands[s.t].push(s.deck.pop());
  }
}
function ocPlay(s0,m){
  const s={...s0,hands:s0.hands.map(h=>h.slice()),deck:s0.deck.slice(),pile:s0.pile.slice(),n:s0.n+1,last:m};
  if(m>=DEAL){const d=shuffled(54,m-DEAL);let ti=d.findIndex(c=>!isJk(c)&&atk(c)===0&&rk(c)!==6&&rk(c)<10);const top=d.splice(ti,1)[0];
    s.hands=[d.splice(0,7),d.splice(0,7)];s.deck=d;s.pile=[top];s.top=top;s.suit=su(top);s.dealt=true;s.t=0;return s}
  if(m===OC_DRAW){ocDrawN(s,s.pen>0?s.pen:1);s.pen=0;s.t=1-s.t;if(s.hands[1-s.t].length>=20){s.bust=1-s.t;s.done=true}return s}
  const c=Math.floor((m-OC_PLAY)/10),ch=(m-OC_PLAY)%10,h=s.hands[s.t];h.splice(h.indexOf(c),1);s.pile.push(c);s.top=c;
  s.anyNext=isJk(c);s.suit=isJk(c)?-1:rk(c)===6&&ch<4?ch:su(c);s.pen+=atk(c);
  if(!h.length){s.win=s.t;s.done=true;return s}
  const again=!isJk(c)&&rk(c)>=10;   // J·Q·K: 둘이 할 때는 한 번 더
  if(!again)s.t=1-s.t;
  return s;
}
let OC_DEALS=null;
function ocMoves(s){
  if(!s.dealt)return OC_DEALS||(OC_DEALS=[...Array(10000).keys()].map(i=>DEAL+i));if(s.done)return [];
  const out=[];for(const c of s.hands[s.t])if(ocCanPlay(s,c)){if(!isJk(c)&&rk(c)===6&&s.pen===0)for(let k=0;k<4;k++)out.push(OC_PLAY+c*10+k);else out.push(OC_PLAY+c*10+9)}
  out.push(OC_DRAW);return out;
}
let OCL={},ocPick=-1;
function ocAI(s,level){
  const ms=ocMoves(s);if(ms.length===1)return ms[0];const plays=ms.filter(m=>m!==OC_DRAW);if(!plays.length)return OC_DRAW;
  if(level==='easy')return plays[rnd(plays.length)];
  const h=s.hands[s.t],opN=s.hands[1-s.t].length,cnt=[0,0,0,0];for(const c of h)if(!isJk(c))cnt[su(c)]++;
  const score=m=>{const c=Math.floor((m-OC_PLAY)/10),ch=(m-OC_PLAY)%10;let v=0;
    if(s.pen>0)return 100-atk(c)+(isJk(c)?-20:0);   // 막을 때는 약한 공격 카드부터
    if(atk(c))v+=opN<=3?40:level==='hard'?5:-8;     // 상대 손패가 적으면 공격
    if(isJk(c))v-=level==='hard'?10:30;              // 조커는 아껴 둠
    if(!isJk(c)&&rk(c)>=10)v+=12;                    // 한 번 더
    if(!isJk(c)&&rk(c)===6)v+=(ch<4?cnt[ch]*6:0)-15;
    if(!isJk(c))v+=cnt[su(c)]*2;
    return v+Math.random()*(level==='hard'?6:2)};
  return plays.reduce((a,b)=>score(b)>score(a)?b:a);
}
GAMES.push({
  id:'onecard',name:'원카드',blurb:'같은 무늬나 같은 숫자를 내며 손패를 먼저 다 털면 이기는 카드 놀이. 공격 카드와 조커가 있어요.',
  rules:['트럼프 52장과 조커 2장을 씁니다. 7장씩 받고, 바닥 카드와 무늬나 숫자가 같은 카드를 냅니다. 낼 카드가 없으면 한 장 가져옵니다.','공격: 2는 2장, A는 3장, ♠A는 5장, 흑백 조커는 5장, 컬러 조커는 7장. 공격을 받으면 공격 카드(무늬·숫자가 맞거나 조커)로 막아 넘기거나, 쌓인 장수만큼 가져옵니다. 단, 컬러 조커 공격은 ♠A로만, 흑백 조커 공격은 ♠A나 컬러 조커로만 막을 수 있습니다.','J·Q·K를 내면 한 번 더 냅니다(둘이 할 때 건너뛰기·방향 바꾸기와 같음). 7을 내면 다음 무늬를 정합니다. 조커 공격이 끝난 다음에는 아무 카드나 낼 수 있습니다.','손패를 먼저 다 털면 승리, 손패가 20장 이상이 되면 파산으로 집니다.'],
  names:['선','후'],chips:['red','blue'],aspect:1.25,input:'custom',noUndo:true,noCount:true,aiDelay:600,
  chart:{title:'원카드 카드 효과',btn:'카드 효과 보기',note:'공격 카드는 위로 갈수록 세요. 공격을 받으면 공격 카드로 막아 넘기거나, 쌓인 장수만큼 가져와요. 컬러 조커는 ♠A로만, 흑백 조커는 ♠A나 컬러 조커로만 막을 수 있어요.',
    rows:[
      {n:'컬러 조커',ex:['jC'],d:'7장 공격 · 아무 데나 냄 · ♠A로만 막음',names:[]},
      {n:'흑백 조커',ex:['jB'],d:'5장 공격 · 아무 데나 냄 · ♠A나 컬러 조커로 막음',names:[]},
      {n:'♠A',ex:['tA♠'],d:'5장 공격 · 조커도 막음',names:[]},
      {n:'A',ex:['tA♥','tA♦','tA♣'],d:'3장 공격',names:[]},
      {n:'2',ex:['t2♠','t2♥'],d:'2장 공격',names:[]},
      {n:'J · Q · K',ex:['tJ♠','tQ♥','tK♦'],d:'한 번 더 내기 (둘이 할 때)',names:[]},
      {n:'7',ex:['t7♣'],d:'다음 무늬를 내가 정함',names:[]}]},
  secret:true,
  init:()=>({dealt:false,hands:[[],[]],deck:[],pile:[],top:-1,suit:0,pen:0,anyNext:false,t:0,done:false,win:-1,bust:-1,n:0,last:0}),
  turn:s=>s.t,moves:ocMoves,play:ocPlay,
  end(s){if(!s.done)return null;const N=['선','후'];if(s.bust>=0)return {w:1-s.bust,why:N[s.bust]+' 손패 20장, 파산'};return {w:s.win,why:'손패를 다 털었어요'}},
  turnLabel(s,t){return s.dealt?['선','후'][t]+' 차례':'카드를 돌려 시작'},
  note(s){if(!s.dealt)return '';return (s.pen?`공격 ${s.pen}장! · `:'')+(s.pen&&isJk(s.top)?(s.top===CJK?'컬러 조커는 ♠A로만 막아요':'흑백 조커는 ♠A나 컬러 조커로 막아요'):s.anyNext?'아무 카드나':'무늬 '+ocSuitN[s.suit])+` · 남은 카드 ${s.hands[0].length}:${s.hands[1].length}`},
  startHint:()=>'아래 카드 돌리기를 누르세요.',
  extra(s){if(!s.dealt)return [{label:'카드 돌리기',move:DEAL+rnd(10000),main:true}];return [{label:s.pen?`${s.pen}장 가져오기`:'한 장 가져오기',move:OC_DRAW}]},
  next:()=>[{label:'다음 판',move:DEAL+rnd(10000),main:true}],
  tap(c,s,legal){const r=OCL.rects&&OCL.rects[c];if(!r)return null;
    if(r.k==='deck')return OC_DRAW;
    if(r.k==='suit'){const m=OC_PLAY+ocPick*10+r.v;ocPick=-1;return m}
    if(r.k==='card'){const ms=legal.filter(m=>m>=OC_PLAY&&Math.floor((m-OC_PLAY)/10)===r.v);if(!ms.length){ocPick=-1;return null}
      if(ms.length>1){ocPick=r.v;return null}ocPick=-1;return ms[0]}
    ocPick=-1;return null},
  hit(px,py){const L=OCL.rects||[];for(let i=L.length-1;i>=0;i--){const r=L[i];if(px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h)return i}return -1},
  ai:ocAI,
  draw(ctx,W,H,s,v){
    felt(ctx,W,H);OCL={rects:[]};
    if(!s.dealt){txt(ctx,'카드 돌리기를 누르세요',W/2,H*.45,W*.045,'rgba(255,255,255,.8)');return}
    const me=v.me>=0?v.me:0,op=1-me,cw=Math.min(W*.085,H*.14),ch=cw*1.42;
    if(!v.canMove)ocPick=-1;
    // 상대 손패(뒷면)
    const oh=s.hands[op],ostep=Math.min(cw*.45,(W*.8-cw)/Math.max(1,oh.length-1));oh.forEach((c,i)=>{const x=W/2-(cw+ostep*(oh.length-1))/2+i*ostep;if(s.done)jcard(ctx,x,H*.03,cw*.8,c);else card(ctx,x,H*.03,cw*.8,c,false)});
    txt(ctx,(v.me>=0?'상대':['선','후'][op])+' · '+oh.length+'장',W/2,H*.03+cw*.8*1.42+H*.035,Math.max(12,W*.026),s.t===op&&!s.done?'#ffd36a':'#ffe9aa');
    // 더미와 바닥
    const dx=W*.36,dy=H*.36;back(ctx,dx-cw/2,dy,cw,ch,cw*.09,'#c0392b','#7d1d16');txt(ctx,String(s.deck.length),dx,dy+ch+H*.03,Math.max(11,W*.022),'rgba(255,255,255,.7)');
    OCL.rects.push({k:'deck',x:dx-cw/2,y:dy,w:cw,h:ch});
    jcard(ctx,W*.56-cw/2,dy,cw,s.top);
    if(s.pen)pill(ctx,'공격 '+s.pen+'장',W*.78,dy+ch*.3,Math.max(13,W*.03),'#c0392b');
    pill(ctx,s.pen&&isJk(s.top)?(s.top===CJK?'♠A로만':'♠A·컬러만'):s.anyNext?'아무거나':'무늬 '+ocSuitN[s.suit],W*.78,dy+ch*.75,Math.max(13,W*.03),'rgba(0,0,0,.4)',s.suit===1||s.suit===2?'#ff8a80':'#fff');
    // 내 손패
    const h=s.hands[me].slice().sort((a,b)=>(isJk(a)?99:su(a)*13+rk(a))-(isJk(b)?99:su(b)*13+rk(b)));
    const step=Math.min(cw*.7,(W*.9-cw)/Math.max(1,h.length-1)),y=H*.95-ch,x0=W/2-(cw+step*(h.length-1))/2;
    const playable=new Set(v.canMove?v.legal.filter(m=>m>=OC_PLAY).map(m=>Math.floor((m-OC_PLAY)/10)):[]);
    h.forEach((c,i)=>{const up=playable.has(c)?H*.025:0;jcard(ctx,x0+i*step,y-up-(ocPick===c?H*.03:0),cw,c,ocPick===c);
      OCL.rects.push({k:'card',v:c,x:x0+i*step,y:y-up,w:i===h.length-1?cw:step,h:ch})});
    txt(ctx,(v.me>=0?'나':['선','후'][me])+' · '+h.length+'장',W/2,y-H*.05,Math.max(12,W*.026),s.t===me&&!s.done?'#ffd36a':'#ffe9aa');
    // 7을 고르면 무늬 선택
    if(ocPick>=0){const bw=W*.1;ctx.fillStyle='rgba(0,0,0,.6)';ctx.beginPath();ctx.roundRect(W/2-bw*2.4,H*.56,bw*4.8,bw*1.1,12);ctx.fill();
      for(let k=0;k<4;k++){const bx=W/2-bw*2.2+k*bw*1.1;ctx.fillStyle='#fdfcf7';ctx.beginPath();ctx.roundRect(bx,H*.56+bw*.1,bw,bw*.9,8);ctx.fill();
        txt(ctx,ocSuitN[k],bx+bw/2,H*.56+bw*.55,bw*.6,k===1||k===2?'#c62828':'#1d1d22','center','"Noto Sans Symbols 2","Segoe UI Symbol",sans-serif');OCL.rects.push({k:'suit',v:k,x:bx,y:H*.56+bw*.1,w:bw,h:bw*.9})}}
  }
});
// 조커까지 그리는 카드
const JKC=['#d63a3a','#c96a10','#2f8f46','#2467c9','#8a3bb5'];
function jcard(ctx,x,y,w,c,hl){if(!isJk(c))return card(ctx,x,y,w,c,true,hl);
  const h=w*1.42,r=w*.09;ctx.save();shadow(ctx,x,y,w,h,r);const col=c===CJK;
  // 컬러 조커는 무지개색 바탕, 흑백 조커는 검은 바탕
  if(col){const g=ctx.createLinearGradient(x,y,x+w,y+h);JKC.forEach((k,i)=>g.addColorStop(i/(JKC.length-1),k));ctx.fillStyle=g}else ctx.fillStyle='#26262c';
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.shadowColor='transparent';
  const f='"Noto Sans Symbols 2","Segoe UI Symbol",sans-serif',st='#fff';
  // 겹쳐 있어도 알아보게 왼쪽 위에도 표시
  txt(ctx,'★',x+w*.17,y+h*.12,w*.24,st,'center',f);txt(ctx,'★',x+w/2,y+h*.42,w*.58,st,'center',f);
  txt(ctx,col?'컬러':'흑백',x+w/2,y+h*.7,w*.25,st);txt(ctx,'조커',x+w/2,y+h*.86,w*.25,st);
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.stroke();
  if(hl){ctx.lineWidth=3;ctx.strokeStyle='#ffd36a';ctx.stroke()}ctx.restore()}
