// ===== 타일 러미 (숫자 타일 러미, 국제 규칙 2인) =====
{
// 타일 0~103: 종류 = id%52 (색 = 종류/13, 숫자 = 종류%13+1), 104·105: 조커
const JK=52,isJ=id=>id>=104,typ=id=>id>=104?JK:id%52,col=t=>Math.floor(t/13),num=t=>t%13+1;
const DEAL=90000,MOVE=10000,BACK=30000,END=-2,DRAW=-5,UNDO=-6;
const COLS=['#1d1d22','#cf2b2b','#1f5fc4','#e07b00'],CNAME=['검정','빨강','파랑','주황'];
function rng(seed){let a=seed*2654435761>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// 묶음 판정: 같은 숫자 다른 색 3~4장(그룹) 또는 같은 색 연속 3장 이상(런). 조커는 아무 타일 대신
function infoT(types){
  const n=types.length;if(n<3)return null;
  const real=types.filter(t=>t!==JK),jk=n-real.length;let best=null;
  if(n<=4&&real.length){const v=num(real[0]);const cs=new Set(real.map(col));
    if(real.every(t=>num(t)===v)&&cs.size===real.length)best={kind:'g',value:v*n,start:v}}
  if(n<=13&&real.length){const c=col(real[0]),ns=real.map(num).sort((a,b)=>a-b);
    if(real.every(t=>col(t)===c)&&new Set(ns).size===ns.length&&ns[ns.length-1]-ns[0]+1<=n){
      const lo=ns[0],s=lo+n-1<=13?lo:14-n;let value=0;for(let k=s;k<s+n;k++)value+=k;
      if(!best||value>best.value)best={kind:'r',value,start:s}}}
  if(!real.length&&n>=3)best={kind:'g',value:0,start:1};
  return best;
}
const info=ids=>infoT(ids.map(typ));
function ordered(ids){
  const f=info(ids);if(!f)return ids.slice().sort((a,b)=>typ(a)-typ(b));
  const real=ids.filter(x=>!isJ(x)),jokers=ids.filter(isJ);
  if(f.kind==='g')return [...real.sort((a,b)=>col(typ(a))-col(typ(b))),...jokers];
  const out=[];let j=0;for(let k=f.start;k<f.start+ids.length;k++){const r=real.find(x=>num(typ(x))===k);out.push(r!==undefined?r:jokers[j++])}return out;
}
const tileVal=id=>isJ(id)?30:num(typ(id));
const cp=s=>({...s,racks:s.racks.map(r=>r.slice()),table:s.table.map(a=>a.slice()),fresh:s.fresh.slice(),init:s.init.slice(),pool:s.pool.slice()});
const freshSum=s=>{const f=new Set(s.fresh);let v=0;for(const a of s.table)if(a.length&&a.every(x=>f.has(x))){const i=info(a);if(i)v+=i.value}return v};
function canEnd(s){
  if(!s.fresh.length)return false;
  for(const a of s.table)if(!info(a))return false;
  return s.init[s.t]||freshSum(s)>=30;
}
function nextTurn(s){s.t=1-s.t;s.n++;s.mv=0;s.fresh=[];s.dirty=false;s.snap={table:s.table.map(a=>a.slice()),rack:s.racks[s.t].slice()}}
const rackSum=r=>r.reduce((a,x)=>a+tileVal(x),0);
function play(s0,m){
  const s=cp(s0);s.last=m;
  if(m>=DEAL){const r=rng(m-DEAL),ids=[...Array(106).keys()];for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
    s.racks=[ids.slice(0,14),ids.slice(14,28)];s.pool=ids.slice(28);s.dealt=true;s.t=1;nextTurn(s);s.n=0;return s}
  const me=s.t,R=s.racks[me];
  if(m===END){
    s.init[me]=true;s.passes=0;
    if(!R.length){const pts=rackSum(s.racks[1-me]);s.done={w:me,why:`타일을 모두 냈어요 (상대 남은 타일 ${pts}점)`};s.mv++;return s}
    nextTurn(s);return s;
  }
  if(m===DRAW||m===UNDO){
    s.table=s.snap.table.map(a=>a.slice());s.racks[me]=s.snap.rack.slice();s.fresh=[];s.dirty=false;s.mv=0;
    if(m===UNDO)return s;
    if(s.pool.length){s.racks[me].push(s.pool.pop());s.passes=0}else s.passes++;
    if(s.passes>=2||s.n>=400){const a=rackSum(s.racks[0]),b=rackSum(s.racks[1]);
      s.done=a===b?{w:-1,why:`남은 타일 점수가 ${a}점으로 같아요`}:{w:a<b?0:1,why:`더 둘 수 없어 남은 타일 점수로 ${Math.min(a,b)}점 대 ${Math.max(a,b)}점`};return s}
    nextTurn(s);return s;
  }
  s.dirty=true;s.mv++;
  if(m>=BACK){const t=m-BACK;for(const a of s.table){const i=a.indexOf(t);if(i>=0)a.splice(i,1)}s.table=s.table.filter(a=>a.length);R.push(t);s.fresh=s.fresh.filter(x=>x!==t);return s}
  const t=Math.floor((m-MOVE)/100),k=(m-MOVE)%100;
  const ri=R.indexOf(t);
  if(ri>=0){R.splice(ri,1);s.fresh.push(t)}else for(const a of s.table){const i=a.indexOf(t);if(i>=0)a.splice(i,1)}
  if(k>=s.table.length)s.table.push([t]);else s.table[k].push(t);
  s.table=s.table.filter(a=>a.length);
  return s;
}
let DEALS=null;
function gen(s){
  if(!s.dealt){if(!DEALS)DEALS=[...Array(10000).keys()].map(i=>DEAL+i);return DEALS}
  if(s.done)return [];
  const me=s.t,R=s.racks[me],f=new Set(s.fresh),T=s.table,ini=s.init[me],out=[];
  const okT=T.map(a=>ini||a.every(x=>f.has(x)));
  const add=(x,from)=>{for(let k=0;k<=T.length;k++){if(k===from)continue;if(k<T.length&&!okT[k])continue;if(k===T.length&&from>=0&&T[from].length===1)continue;out.push(MOVE+x*100+k)}};
  for(const x of R)add(x,-1);
  T.forEach((a,i)=>{for(const x of a)if(ini||f.has(x)){add(x,i)}});
  for(const x of s.fresh)out.push(BACK+x);
  if(canEnd(s))out.push(END);
  out.push(DRAW);
  if(s.dirty)out.push(UNDO);
  return out;
}
// ---------- 컴퓨터: 종류별 개수로 묶음 찾기 ----------
function candSets(x,av,jk){
  const out=[],n=num(x),c=col(x);
  if(av[x]<1)return out;
  // 그룹
  const oc=[0,1,2,3].filter(k=>k!==c);
  for(let mask=0;mask<8;mask++){const cs=oc.filter((_,i)=>mask>>i&1);
    for(const size of [3,4]){const need=size-1-cs.length;if(need<0||need>jk)continue;
      if(cs.some(k=>av[k*13+n-1]<1))continue;
      out.push([x,...cs.map(k=>k*13+n-1),...Array(need).fill(JK)])}}
  // 런
  for(let s=Math.max(1,n-12);s<=n;s++)for(let e=Math.max(n,s+2);e<=Math.min(13,s+12);e++){
    const set=[];let need=0;
    for(let k=s;k<=e;k++){if(k===n){set.push(x);continue}const t=c*13+k-1;if(av[t]>0)set.push(t);else{set.push(JK);need++}}
    if(need<=jk)out.push(set)}
  return out;
}
function solve(tableIds,rackIds,ms,mode){
  const t0=Date.now(),need=Array(53).fill(0),have=Array(53).fill(0),used=Array(53).fill(0);
  for(const x of tableIds){need[typ(x)]++;have[typ(x)]++}
  for(const x of rackIds)have[typ(x)]++;
  const vals=t=>t===JK?30:num(t);
  let best=null,stop=false,nodes=0;
  const chosen=[];
  const av=()=>have.map((h,i)=>h-used[i]);
  const apply=(set,d)=>{for(const t of set)used[t]+=d};
  function rackScore(){let c=0,v=0;for(let t=0;t<53;t++){const k=Math.max(0,used[t]-need[t]);c+=k;v+=k*vals(t)}return c*1000+v}
  function phase2(){
    // 남은 내 타일로만 새 묶음 더 만들기
    const extra=[];let bestX=null,bestS=-1;
    const L=av().map((v,i)=>i===JK?v:v);
    const excl=Array(53).fill(0);
    function rec(){
      if((++nodes&255)===0&&Date.now()-t0>ms)stop=true;
      const sc=rackScore();if(sc>bestS){bestS=sc;bestX=extra.map(a=>a.slice())}
      if(stop)return;
      let x=-1;for(let t=0;t<52;t++)if(have[t]-used[t]-excl[t]>0){x=t;break}
      if(x<0)return;
      const a=av();for(let t=0;t<53;t++)a[t]-=excl[t];
      for(const set of candSets(x,a,a[JK])){apply(set,1);extra.push(set);rec();extra.pop();apply(set,-1);if(stop)return}
      excl[x]++;rec();excl[x]--;
    }
    rec();return {score:bestS,sets:bestX};
  }
  function rec(){
    if((++nodes&255)===0&&Date.now()-t0>ms)stop=true;
    if(stop)return;
    let x=-1;for(let t=0;t<52;t++)if(used[t]<need[t]){x=t;break}
    if(x<0){
      // 탁자 위 조커는 만든 묶음에 붙이거나 내 타일 둘과 함께
      let jneed=need[JK]-used[JK];const added=[];
      for(const set of chosen){if(jneed<=0)break;if(infoT([...set,JK])){set.push(JK);used[JK]++;added.push(set);jneed--}}
      if(jneed<=0){const p=phase2();if(p.sets&&(!best||p.score>best.score))best={score:p.score,sets:[...chosen.map(a=>a.slice()),...p.sets]}}
      for(const set of added){set.pop();used[JK]--}
      return;
    }
    const a=av();const cs=candSets(x,a,a[JK]);
    cs.sort((p,q)=>q.length-p.length);
    for(const set of cs){apply(set,1);chosen.push(set);rec();chosen.pop();apply(set,-1);if(stop)return}
  }
  if(mode==='initial'){
    // 첫 등록: 내 타일로만, 30점 이상
    let bestI=null;const extra=[];const excl=Array(53).fill(0);
    function ri(){
      if((++nodes&255)===0&&Date.now()-t0>ms)stop=true;
      let v=0;for(const s of extra)v+=infoT(s).value;
      if(v>=30){const sc=rackScore();if(!bestI||sc>bestI.score)bestI={score:sc,sets:extra.map(a=>a.slice())}}
      if(stop)return;
      let x=-1;for(let t=0;t<52;t++)if(have[t]-used[t]-excl[t]>0){x=t;break}
      if(x<0)return;
      const a=av();for(let t=0;t<53;t++)a[t]-=excl[t];
      for(const set of candSets(x,a,a[JK])){apply(set,1);extra.push(set);ri();extra.pop();apply(set,-1);if(stop)return}
      excl[x]++;ri();excl[x]--;
    }
    ri();return bestI&&bestI.sets.length?bestI.sets:null;
  }
  rec();
  return best?best.sets:null;
}
// 종류 묶음 → 실제 타일 번호, 지금 탁자 묶음은 최대한 그대로
function assign(typeSets,table,rack){
  const tPool={},rPool={};
  for(const a of table)for(const x of a)(tPool[typ(x)]=tPool[typ(x)]||[]).push(x);
  for(const x of rack)(rPool[typ(x)]=rPool[typ(x)]||[]).push(x);
  const key=ts=>ts.slice().sort((a,b)=>a-b).join(',');
  const left=typeSets.map(ts=>ts.slice()),out=[];
  for(const a of table){const k=key(a.map(typ));const i=left.findIndex(ts=>ts&&key(ts)===k);
    if(i>=0){out.push(a.slice());for(const x of a){const p=tPool[typ(x)];p.splice(p.indexOf(x),1)}left[i]=null}}
  for(const ts of left){if(!ts)continue;const ids=[];
    for(const t of ts){const p=tPool[t]&&tPool[t].length?tPool[t]:rPool[t];ids.push(p.shift())}
    out.push(ids)}
  return out;
}
// 목표 배치로 가는 작은 수들
function planTo(s,target){
  let x=s;const out=[],anchors=new Set();
  const where=id=>x.table.findIndex(a=>a.includes(id));
  const isBase=a=>a.some(id=>anchors.has(id));
  for(const tg of target){
    const T=x.table;
    const same=T.find(a=>a.length===tg.length&&tg.every(id=>a.includes(id)));
    if(same){anchors.add(tg[0]);continue}
    let bi=-1,bo=0;T.forEach((a,i)=>{if(isBase(a))return;const o=a.filter(id=>tg.includes(id)).length;if(o>bo){bo=o;bi=i}});
    let anchor=-1;
    if(bi>=0){anchor=T[bi].find(id=>tg.includes(id));anchors.add(anchor)}
    for(const id of tg){
      if(anchor<0){
        const w=where(id);
        if(w>=0&&x.table[w].length===1){anchor=id;anchors.add(id);continue}
        const m=MOVE+id*100+x.table.length;if(!gen(x).includes(m))return null;out.push(m);x=play(x,m);anchor=id;anchors.add(id);continue}
      const k=where(anchor);if(x.table[k].includes(id))continue;
      const m=MOVE+id*100+k;if(!gen(x).includes(m))return null;out.push(m);x=play(x,m);
    }
  }
  if(!canEnd(x))return null;
  out.push(END);return out;
}
function easyTarget(s){
  const me=s.t,R=s.racks[me];
  const sets=solve([],R,250,s.init[me]?'free':'initial');
  let tgt=s.table.map(a=>a.slice()),rest=R.slice();
  if(sets){const ids=assign(sets,[],R);for(const a of ids){tgt.push(a);for(const x of a)rest.splice(rest.indexOf(x),1)}}
  if(s.init[me])for(const x of rest.slice()){for(const a of tgt){if(s.table.some(b=>b===a))continue;if(info([...a,x])){a.push(x);rest.splice(rest.indexOf(x),1);break}}}
  if(s.init[me])for(const x of rest.slice()){for(let i=0;i<s.table.length;i++){const a=tgt[i];if(info([...a,x])){a.push(x);rest.splice(rest.indexOf(x),1);break}}}
  return tgt;
}
let PLAN={key:'',list:[]};
function aiMove(s,level){
  if(!s.dealt)return DEAL+Math.floor(Math.random()*10000);
  const key=s.n+'|'+s.t+'|'+s.snap.rack.length+'|'+s.pool.length;
  if(PLAN.key===key&&PLAN.list[s.mv]!==undefined&&gen(s).includes(PLAN.list[s.mv]))return PLAN.list[s.mv];
  if(s.dirty)return UNDO;
  const me=s.t,R=s.racks[me];let target=null;
  if(level==='easy')target=easyTarget(s);
  else{
    const ms=level==='god'?3500:level==='max'?2200:800;
    if(!s.init[me]){const sets=solve([],R,ms,'initial');if(sets)target=[...s.table.map(a=>a.slice()),...assign(sets,[],R)]}
    else{const all=s.table.flat();const sets=solve(all,R,ms,'free');if(sets)target=assign(sets,s.table,R)}
  }
  const plan=target?planTo(s,target):null;
  if(!plan){PLAN={key:'',list:[]};return DRAW}
  PLAN={key,list:plan};return plan[0];
}
// ---------- 그리기 ----------
let uiSel=[],LAY=[],FLASH={t:'',until:0};
const flash=t=>{FLASH={t,until:Date.now()+2600}};
function layout(W,H,s,me){
  const pad=W*.025,tableH=H*.66,rects=[];
  let tw=Math.max(W/21,Math.min(26,W/13));
  for(let iter=0;iter<12;iter++){
    const th=tw*1.38,gap=tw*.45;let x=pad,y=pad+tw*.2,ok=true;rects.length=0;
    const slots=[...s.table.map(a=>ordered(a)),null];
    slots.forEach((a,k)=>{
      const n=a?a.length:1,wSet=n*tw+(n-1)*tw*.06;
      if(x+wSet>W-pad){x=pad;y+=th+gap*.8}
      if(y+th>tableH){ok=false}
      if(a)a.forEach((id,i)=>rects.push({x:x+i*tw*1.06,y,w:tw,h:th,id,set:k,where:'t'}));
      else rects.push({x,y,w:tw,h:th,id:-1,set:k,where:'new'});
      x+=wSet+gap;
    });
    if(ok)break;tw*=.9;
  }
  // 내 타일
  const R=me>=0?s.racks[me].slice().sort((a,b)=>{const x=typ(a),y=typ(b);if(x===JK||y===JK)return (x===JK)-(y===JK)||a-b;return num(x)-num(y)||col(x)-col(y)||a-b}):[];
  let rw=Math.max(W/16,Math.min(30,W/11));const top=H*.71,bottom=H-pad;
  for(let iter=0;iter<10;iter++){const per=Math.floor((W-pad*2)/(rw*1.06)),rows=Math.ceil(R.length/per)||1;if(rows*(rw*1.38+rw*.2)<=bottom-top)break;rw*=.9}
  const per=Math.floor((W-pad*2)/(rw*1.06));
  R.forEach((id,i)=>rects.push({x:pad+(i%per)*rw*1.06,y:top+Math.floor(i/per)*(rw*1.38+rw*.2),w:rw,h:rw*1.38,id,where:'r'}));
  return {rects,tableH,top,pad};
}
function tile(ctx,r,id,opt){
  const {x,y,w,h}=r;ctx.save();
  if(opt.sel){ctx.translate(0,-h*.12)}
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.roundRect(x+1.5,y+2.5,w,h,w*.14);ctx.fill();
  const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#eadfc6');
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,w*.14);ctx.fill();
  if(opt.sel){ctx.lineWidth=3;ctx.strokeStyle='#2fbf71';ctx.stroke()}
  else if(opt.fresh){ctx.lineWidth=2;ctx.strokeStyle='#e8b33a';ctx.stroke()}
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(isJ(id)){ctx.fillStyle=id===104?'#cf2b2b':'#1d1d22';ctx.font=`700 ${w*.62}px "Noto Sans Symbols 2","Segoe UI Symbol",sans-serif`;ctx.fillText('☺',x+w/2,y+h*.46)}
  else{const t=typ(id);ctx.fillStyle=COLS[col(t)];ctx.font=`400 ${w*.62}px "Do Hyeon",sans-serif`;ctx.fillText(num(t),x+w/2,y+h*.44);
    G.dot(ctx,x+w/2,y+h*.78,w*.07,COLS[col(t)])}
  ctx.restore();
}
GAMES.push({
  id:'rummy',name:'타일 러미',blurb:'숫자 타일을 같은 숫자 모음이나 같은 색 연속으로 내려놓아, 먼저 다 내면 이기는 러미 놀이(국제 규칙).',
  rules:['타일은 1~13 네 가지 색 두 벌과 조커 2장, 모두 106장입니다. 각자 14장씩 받고 시작합니다.','묶음은 두 가지예요. 같은 숫자 다른 색 3~4장(그룹), 같은 색 연속 숫자 3장 이상(런). 조커는 아무 타일 대신 쓸 수 있어요.','처음 내려놓을 때(첫 등록)는 내 타일로만 만든 묶음의 숫자 합이 30점 이상이어야 해요. 이때는 탁자 위 묶음을 건드릴 수 없어요.','첫 등록 뒤에는 탁자 위 묶음을 나누고 합치고 옮겨서 내 타일을 붙일 수 있어요. 턴이 끝날 때 탁자의 모든 묶음이 올바라야 합니다.','낼 타일이 없으면 한 장을 가져오고 턴이 넘어갑니다. 먼저 타일을 모두 낸 사람이 이겨요. 더미가 바닥나 둘 다 못 내면 남은 타일 점수가 낮은 쪽이 이깁니다(조커 30점).','조작: 내 타일을 여러 장 눌러 고른 뒤 점선 + 칸을 누르면 한꺼번에 놓여요(묶음 여러 개를 골라도 알아서 나눠 놓아요). 탁자 위 묶음의 타일을 누르면 그 묶음에 붙어요. 이번 턴에 낸 타일은 골라서 내 타일 칸을 누르면 돌아옵니다.'],
  names:['노랑','파랑'],chips:['yellow','blue'],aspect:1.05,input:'custom',extraBelow:true,secret:true,
  init:()=>({dealt:false,t:0,n:0,mv:0,racks:[[],[]],pool:[],table:[],fresh:[],init:[false,false],passes:0,dirty:false,snap:null,done:null,last:-1}),
  turn:s=>s.t,
  moves:gen,play,
  end:s=>s.done||null,
  extra(s){
    if(!s.dealt)return [{label:'타일 나누기',move:DEAL+Math.floor(Math.random()*10000)}];
    return [{label:'되돌리기',move:UNDO},{label:s.pool.length?'한 장 가져오기':'넘기기',move:DRAW},{label:'턴 끝내기',move:END,main:true}];
  },
  note(s){
    if(!s.dealt)return '';
    const me=s.t;let t=`남은 더미 ${s.pool.length} · 노랑 ${s.racks[0].length}장 · 파랑 ${s.racks[1].length}장`;
    if(!s.done&&!s.init[me]&&s.fresh.length)t+=` · 첫 등록 ${freshSum(s)}/30점`;
    return t;
  },
  startHint:s=>s.dealt?'타일을 눌러 고른 뒤 놓을 자리를 누르세요.':'타일 나누기를 누르면 시작해요.',
  _lay:()=>LAY,
  // 여러 장을 골라 한 번에 놓기: 고른 타일들을 눌러 둔 뒤 + 칸이나 묶음을 누르면 차례로 옮김
  tap(c,s,legal){
    const L=LAY;if(!L.rects)return null;
    const r=L.rects[c];if(!r)return null;
    const movable=id=>legal.some(m=>m>=MOVE&&m<BACK&&Math.floor((m-MOVE)/100)===id);
    const toggle=id=>{const i=uiSel.indexOf(id);if(i>=0)uiSel.splice(i,1);else if(movable(id))uiSel.push(id);else flash(s.init[s.t]?'이 타일은 옮길 수 없어요':'첫 등록 전에는 탁자 위 묶음을 건드릴 수 없어요')};
    const back=()=>{const ms=uiSel.filter(id=>legal.includes(BACK+id)).map(id=>BACK+id);uiSel=[];return ms.length?ms:null};
    if(r.where==='rack')return back();
    if(r.where==='r'){if(uiSel.length&&uiSel.every(id=>legal.includes(BACK+id)))return back();toggle(r.id);return null}
    if(r.where==='t'&&(!uiSel.length||uiSel.includes(r.id))){toggle(r.id);return null}
    // 새 묶음 칸에 여러 묶음을 한꺼번에: 고른 타일을 올바른 묶음들로 알아서 나눔
    if(r.where==='new'&&uiSel.length>=6&&!info(uiSel)){
      const ts=solve(uiSel,[],300,'free');
      if(ts&&ts.length>1){const groups=assign(ts,[uiSel.slice()],[]);let x=s;const out=[];
        for(const gp of groups){let anchor=-1;for(const id of gp){const k=anchor<0?x.table.length:x.table.findIndex(a=>a.includes(anchor));const m=MOVE+id*100+k;if(!gen(x).includes(m))break;out.push(m);x=play(x,m);if(anchor<0)anchor=id}}
        if(out.length===uiSel.length){uiSel=[];return out}}
    }
    // 옮기기
    let x=s;const out=[];let anchor=r.where==='t'?r.id:-1;
    for(const id of uiSel){
      const k=anchor>=0?x.table.findIndex(a=>a.includes(anchor)):x.table.length;
      if(k>=0&&x.table[k]&&x.table[k].includes(id))continue;
      const m=MOVE+id*100+k;
      if(!gen(x).includes(m)){if(!out.length){flash(!s.init[s.t]&&r.where==='t'&&!s.fresh.includes(r.id)?'첫 등록 전에는 내 타일로만 새 묶음을 만들어야 해요':'거기에는 놓을 수 없어요');return null}break}
      out.push(m);x=play(x,m);if(anchor<0)anchor=id;
    }
    uiSel=[];return out.length?out:null;
  },
  hit(px,py){const L=LAY;if(!L.rects)return -1;
    for(let i=L.rects.length-1;i>=0;i--){const r=L.rects[i];if(px>=r.x&&px<=r.x+r.w&&py>=r.y-r.h*.12&&py<=r.y+r.h)return i}
    if(py>=L.top-6){L.rects.push({where:'rack',id:-1});return L.rects.length-1}
    return -1},
  draw(ctx,W,H,s,v){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1f6b4f');g.addColorStop(1,'#175640');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    if(!s.dealt){ctx.fillStyle='rgba(255,255,255,.75)';ctx.font=`400 ${W*.05}px "Do Hyeon",sans-serif`;ctx.textAlign='center';ctx.fillText('타일 나누기를 눌러 시작하세요',W/2,H*.45);LAY={};return}
    const me=v.me;
    if(!v.canMove)uiSel=[];else uiSel=uiSel.filter(id=>v.legal.some(m=>m>=MOVE&&m<BACK&&Math.floor((m-MOVE)/100)===id));
    const L=layout(W,H,s,me);LAY=L;
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.roundRect(L.pad*.4,L.top-L.pad*.6,W-L.pad*.8,H-L.top+L.pad*.2,14);ctx.fill();
    const f=new Set(s.fresh),myTurn=v.canMove;
    const bad=new Set();s.table.forEach((a,k)=>{if(!info(a))bad.add(k)});
    // 안내 한 줄: 지금 무엇을 하면 되는지
    let hint='',hot=false;
    if(me<0)hint='관전 중';
    else if(!myTurn)hint=s.init[me]?'내 타일':'내 타일 · 첫 등록은 내 타일로만 30점 이상';
    else if(Date.now()<FLASH.until){hint=FLASH.t;hot=true}
    else if(canEnd(s)){hint='좋아요! 아래 턴 끝내기를 누르세요';hot=true}
    else if(bad.size&&s.dirty)hint='빨간 줄 묶음: 3장 이상, 같은 숫자 다른 색이나 같은 색 연속으로';
    else if(!s.init[me])hint=`첫 등록: 내 타일로만 30점 이상 (지금 ${freshSum(s)}점)`+(uiSel.length?` · ${uiSel.length}장 고름, + 칸을 누르세요`:' · 여러 장 골라 + 칸');
    else hint=uiSel.length?`${uiSel.length}장 고름 · 놓을 묶음이나 + 칸을 누르세요`:'타일을 여러 장 골라 묶음이나 + 칸을 누르세요';
    ctx.fillStyle=hot?'#ffd36a':'rgba(255,255,255,.75)';ctx.font=`400 ${Math.max(13,W*.024)}px "Gowun Dodum",sans-serif`;ctx.textAlign='left';ctx.textBaseline='bottom';
    // 좁은 화면에서 안내가 잘리지 않게 글자를 줄여 맞춤
    {const fs=Math.max(13,W*.024),w=ctx.measureText(hint).width,mw=W-L.pad*2;if(w>mw)ctx.font=`400 ${fs*mw/w}px "Gowun Dodum",sans-serif`}
    ctx.fillText(hint,L.pad,L.top-L.pad*.7);
    for(const r of L.rects){
      if(r.where==='new'){if(!myTurn)continue;ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,r.w*.14);ctx.stroke();ctx.restore();
        ctx.fillStyle='rgba(255,255,255,.6)';ctx.font=`400 ${r.w*.7}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+',r.x+r.w/2,r.y+r.h/2);continue}
      tile(ctx,r,r.id,{sel:uiSel.includes(r.id),fresh:r.where==='t'&&f.has(r.id)});
      if(r.where==='t'&&bad.has(r.set)&&s.dirty){ctx.fillStyle='#ff6b5a';ctx.fillRect(r.x,r.y+r.h+3,r.w*1.06,3)}
    }
  },
  ai:aiMove
});
}
