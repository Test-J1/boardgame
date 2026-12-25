// ===== 공용 진행: 모드, 컴퓨터, 무르기, 점수, 온라인 =====
{
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),box=$('box');
let game=GAMES[0],hist=[],st=null,legalNow=[],sel=-1,hover=-1,thinking=false,aiTimer=0;
let mode='ai',human=0,level='hard',scores={},soloHuman=null;
let guestScores={},guestWallet=1000,betTier=0;
try{const s=JSON.parse(localStorage.getItem('boardgames')||'{}');if(s.mode&&s.mode!=='online')mode=s.mode;if(s.level)level=s.level;if(s.scores)guestScores=s.scores;if(Number.isFinite(s.wallet))guestWallet=s.wallet;if(Number.isInteger(s.bet))betTier=Math.min(3,Math.max(0,s.bet))}catch(e){}
G.betTier=betTier;
// ---- 간단 로그인: 이 기기에 이름(과 선택 비밀번호)별로 점수 저장 ----
let PROF={cur:null,list:{}};
try{const p=JSON.parse(localStorage.getItem('bg-profiles')||'null');if(p&&p.list&&typeof p.list==='object')PROF={cur:p.list[p.cur]?p.cur:null,list:p.list}}catch(e){}
scores=PROF.cur?PROF.list[PROF.cur].scores:guestScores;
const saveProf=()=>{try{localStorage.setItem('bg-profiles',JSON.stringify(PROF))}catch(e){}};
const save=()=>{try{localStorage.setItem('boardgames',JSON.stringify({mode:mode==='online'?'ai':mode,level,scores:guestScores,wallet:guestWallet,bet:betTier}))}catch(e){}if(PROF.cur)saveProf()};
const sc=()=>scores[game.id]||(scores[game.id]=[0,0]);
// 컴퓨터와 할 때는 색이 아니라 사람 기준(나·컴퓨터)으로 셈
const aiSc=()=>scores[game.id+':ai']||(scores[game.id+':ai']=[0,0]);
const ptsOf=e=>e&&e.pts>0?e.pts:1;
// ---- 칩 지갑: 돈 거는 게임(블랙잭·바카라·섯다·슬롯…)이 함께 씀. 컴퓨터와 할 때만 오감 ----
const WSTART=1000;
const getW=()=>{if(PROF.cur){const p=PROF.list[PROF.cur];if(!Number.isFinite(p.wallet))p.wallet=WSTART;return p.wallet}return guestWallet};
const setW=v=>{v=Math.max(0,Math.round(v));if(PROF.cur)PROF.list[PROF.cur].wallet=v;else guestWallet=v;save();if(typeof meUI==='function')meUI()};
let cmt=0;  // 이번 판에 이미 지갑에서 빼 둔 칩
const usesW=()=>mode==='ai'&&!!game.exposure;
function walletSync(){
  if(!usesW()||!st)return;
  const ex=game.exposure(st,human);if(ex>cmt){setW(getW()-(ex-cmt));cmt=ex}
  const e=game.end(st);
  if(e&&!st._paid){st._paid=true;const net=e.w===human?ptsOf(e):e.w>=0?-ptsOf(e):0;setW(getW()+cmt+net);cmt=0;fitTier()}
}
function afford(m,fresh){
  if(!usesW())return true;
  try{const base=fresh?game.init():st,ns=game.play(base,m);
    // 판을 시작할 때는 홀덤 빅 블라인드처럼 꼭 필요한 칩까지 확인
    const need=game.stake&&!cmt?Math.max(game.stake(ns),game.exposure(ns,human)):game.exposure(ns,human);return need-(fresh?0:cmt)<=getW()}catch(e){return true}
}
// 지갑으로 감당할 수 있는 만큼만 걸게 '걸 칩'을 낮춤
function fitTier(){if(!usesW()||cmt)return;while(betTier>0&&G.TIERS[betTier]>getW())betTier--;G.betTier=betTier}
// 칩을 건 판이 진행 중인지
const inHand=()=>usesW()&&cmt>0&&!game.end(st);
// 칩 게임의 새 판은 컴퓨터가 멋대로 시작하지 않고, 어느 쪽이든 사람이 눌러 시작
const humanDeals=()=>usesW()&&!hist.length;
const fmt=n=>n.toLocaleString('ko-KR');
const bump=(w,d)=>{const a=mode==='ai'?aiSc():sc(),i=mode==='ai'?(w===human?0:1):w;a[i]=Math.max(0,a[i]+d);save()};

let W=0,H=0;
function layout(){const r=box.getBoundingClientRect(),d=window.devicePixelRatio||1;W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);draw()}
// 판 위(제목·탭·설명)와 아래 버튼 줄 높이를 재서 판이 한 화면에 들어오게 함
function fit(){const top=box.getBoundingClientRect().top+window.scrollY,bl=$('extraBelow').offsetHeight;box.parentElement.style.setProperty('--used',Math.round(top+(bl?bl+14:0)+16)+'px')}
const ro=new ResizeObserver(layout);ro.observe(box);
const fo=new ResizeObserver(fit);for(const el of [document.querySelector('header'),$('blurb'),$('extraBelow')])fo.observe(el);

// 판 상태 = 처음 상태에 수를 차례로 적용
function replay(list){let s=game.init();for(const m of list)s=game.play(s,m);return s}
function validList(list){let s=game.init();for(const m of list){if(!game.moves(s).includes(m))return false;s=game.play(s,m)}return true}
function refresh(){legalNow=game.moves(st);sel=-1;ui();draw()}

const myColor=()=>{if(mode==='ai')return human;if(mode==='pvp')return game.turn(st);if(!net||!net.st||!net.me)return -1;return net.st.b===net.me?0:net.st.w===net.me?1:-1};
const flipView=()=>!!game.flip&&(mode==='ai'?human===1:mode==='online'?myColor()===1:false);
const canMove=()=>{
  if(thinking||game.end(st)||needCover())return false;
  if(humanDeals())return true;
  if(mode==='online')return !!(net&&net.st&&net.st.b&&net.st.w&&present(net.st.b)&&present(net.st.w)&&myColor()===game.turn(st));
  return mode==='pvp'||game.turn(st)===human;
};
// 둘이서 한 화면으로 하는 패 게임: 차례가 바뀌면 판을 가려 상대 패가 보이지 않게
let seenTurn=-1;
const needCover=()=>mode==='pvp'&&!!game.secret&&!!st&&st.dealt&&!game.end(st)&&game.turn(st)!==seenTurn;
function coverUI(){
  let d=$('cover');
  if(!needCover()){if(d)d.remove();return}
  const who=game.names[game.turn(st)];
  if(!d){d=document.createElement('div');d.id='cover';const p=document.createElement('p'),q=document.createElement('small'),b=document.createElement('button');
    b.className='btn main';b.type='button';b.textContent='패 보기';b.onclick=()=>{seenTurn=game.turn(st);ui();draw()};d.append(p,q,b);box.appendChild(d)}
  d.querySelector('p').textContent=who+' 차례예요';
  d.querySelector('small').textContent='상대가 화면을 보지 않을 때 눌러 주세요.';
}
let rafOn=false;
function draw(){
  if(!W||!st)return;
  ctx.clearRect(0,0,W,H);
  const targets=sel>=0?[...new Set(legalNow.filter(m=>m>=0&&Math.floor((m%10000)/100)===sel).map(m=>m%100))]:[];
  const more=game.draw(ctx,W,H,st,{sel,targets,hover,flip:flipView(),legal:legalNow,canMove:canMove(),me:myColor()});
  if(more===true&&!rafOn){rafOn=true;requestAnimationFrame(()=>{rafOn=false;draw()})}
}

function afterMove(local){
  const e=game.end(st);
  if(e&&local&&e.w>=0&&mode!=='online')bump(e.w,ptsOf(e));
  if(local)walletSync();
  refresh();maybeAI();
}
function doMove(m){
  if(mode==='online'){net.st={...net.st,m:[...net.st.m,m]};hist=net.st.m.slice();st=game.play(st,m);scoreNet();send();refresh();return}
  hist.push(m);st=game.play(st,m);afterMove(true);
}
// 컴퓨터 계산은 백그라운드(Web Worker)에서: 화면이 멈추지 않게
let worker=null,aiSeq=0;
try{
  const src=document.getElementById('games').textContent+`
self.onmessage=e=>{const d=e.data,g=GAMES.find(x=>x.id===d.gid);G.betTier=d.bet|0;let s=g.init();for(const m of d.hist)s=g.play(s,m);let m=null;try{m=g.ai(s,d.level)}catch(err){m=null}postMessage({id:d.id,m})};`;
  worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
  worker.onmessage=e=>onAI(e.data.id,e.data.m);
  // 백그라운드 계산이 막힌 환경이면, 기다리던 수를 여기서 바로 계산해 멈추지 않게
  worker.onerror=()=>{worker=null;if(aiReq){const id=aiReq.id;let m=null;try{m=game.ai(st,level)}catch(e){}onAI(id,m)}};
}catch(e){worker=null}
let aiReq=null;
function onAI(id,m){
  if(!aiReq||aiReq.id!==id)return;
  const r=aiReq;aiReq=null;thinking=false;
  if(mode!=='ai'||game.id!==r.gid||hist.length!==r.len){ui();draw();return}
  if(m===undefined||m===null||!legalNow.includes(m)){ui();draw();return}
  if(usesW()&&game.capAI)m=game.capAI(st,m,getW());
  doMove(m);
}
function maybeAI(){
  if(mode!=='ai'||humanDeals()||game.end(st)||game.turn(st)===human)return;
  thinking=true;sel=-1;ui();draw();
  const id=++aiSeq;aiReq={id,gid:game.id,len:hist.length};
  clearTimeout(aiTimer);
  const delay=game.aiDelay||120;
  aiTimer=setTimeout(()=>{
    if(!aiReq||aiReq.id!==id)return;
    if(worker){try{worker.postMessage({id,gid:game.id,hist:hist.slice(),level,bet:betTier});return}catch(e){worker=null}}
    let m=null;try{m=game.ai(st,level)}catch(e){}
    onAI(id,m);
  },delay);
}
function cancelAI(){aiReq=null;thinking=false;clearTimeout(aiTimer)}

function reset(){
  cancelAI();hidePromo();
  if(mode==='online'){if(net&&net.st&&myColor()>=0)netNewGame();else{hist=[];st=game.init();refresh()}return}
  cmt=0;seenTurn=-1;hist=[];st=game.init();fitTier();refresh();maybeAI();
}
function undo(){
  if(mode==='online'||thinking||!hist.length)return;
  if(game.noUndo)return;
  const e=game.end(st);if(e&&e.w>=0)bump(e.w,-ptsOf(e));
  if(mode==='ai'){
    let s=replay(hist);
    do{hist.pop();s=replay(hist)}while(hist.length&&game.turn(s)!==human);
    st=s;
  }else{hist.pop();st=replay(hist)}
  refresh();maybeAI();
}

// ---- 온라인: claude.ai에서는 room, 그 밖에서는 PeerJS ----
let net=null;
const ALPHA='abcdefghjkmnpqrstuvwxyz23456789';
const seated=(s,p)=>!!p&&(s.b===p||s.w===p);
const present=p=>!!p&&net&&net.peers.some(q=>q.peer===p);
const netMsg=t=>{$('netMsg').textContent=t};
function newCode(){let c='';const a=new Uint32Array(4);crypto.getRandomValues(a);for(const v of a)c+=ALPHA[v%ALPHA.length];return c}
let roomP=null;
async function getRoom(){
  for(let i=0;i<5&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,150));
  if(!(window.claude&&window.claude.use))return null;
  if(!roomP){try{roomP=window.claude.use('room').catch(()=>null)}catch(e){roomP=Promise.resolve(null)}}
  return await roomP;
}
function codeRoom(R,key){
  const subs=[];let known=new Set();
  const mine=p=>p.sameTab||(p.presence&&p.presence.bg===key);
  const track=u=>{subs.push(u);return u};
  return {
    on:(t,h)=>track(R.on(t,m=>{if(m.data&&m.data.r===key)h(m)})),
    emit:(t,d)=>R.emit(t,{...d,r:key}),
    onPeers:h=>track(R.onPeers(ch=>{const ps=ch.peers.filter(mine),now=new Set(ps.map(p=>p.peer));const joined=ps.filter(p=>!known.has(p.peer));known=now;h({peers:ps,joined})})),
    onConnection:h=>track(R.onConnection(h)),
    onError:()=>{},
    ready:()=>R.presence({bg:key}).catch(()=>{}),
    leave:async()=>{subs.forEach(u=>{try{u()}catch(e){}});await R.presence({bg:null}).catch(()=>{})}
  };
}
// 중계 서버(MQTT over WSS)로 주고받기: 휴대폰 데이터·공유기 뒤에서도 연결됨
const BROKERS=(typeof window!=='undefined'&&window.BG_BROKERS)||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
function mqttConnect(url,cid,topic,will){return new Promise((res,rej)=>{
  const te=new TextEncoder(),td=new TextDecoder();
  const str=x=>{const b=te.encode(x);return [b.length>>8,b.length&255,...b]};
  const len=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;o.push(d)}while(n);return o};
  const pkt=(h,body)=>new Uint8Array([h,...len(body.length),...body]);
  let ws;try{ws=new WebSocket(url,['mqtt'])}catch(e){rej(e);return}
  ws.binaryType='arraybuffer';let buf=new Uint8Array(0),ok=false,ping=0;const MH=[],CL=[];
  const to=setTimeout(()=>{if(!ok){try{ws.close()}catch(e){}rej(new Error('timeout'))}},6000);
  const send=a=>{if(ws.readyState===1)ws.send(a)};
  ws.onopen=()=>{
    const wb=te.encode(will);
    send(pkt(0x10,[...str('MQTT'),4,0x02|0x04,0,30,...str(cid),...str(topic),wb.length>>8,wb.length&255,...wb]));
  };
  ws.onmessage=e=>{
    const a=new Uint8Array(e.data),nb=new Uint8Array(buf.length+a.length);nb.set(buf);nb.set(a,buf.length);buf=nb;
    for(;;){
      if(buf.length<2)break;let m=1,n=0,i=1,d;
      do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128);
      if(buf.length<i+n)break;
      const t=buf[0]>>4,q=(buf[0]>>1)&3,body=buf.slice(i,i+n);buf=buf.slice(i+n);
      if(t===2){if(body[1]!==0){rej(new Error('refused'));try{ws.close()}catch(x){}return}
        ok=true;clearTimeout(to);send(pkt(0x82,[0,1,...str(topic),0]));ping=setInterval(()=>send(new Uint8Array([0xC0,0])),20000);res(api)}
      else if(t===3){const tl=(body[0]<<8)|body[1];let p=2+tl+(q?2:0);try{MH.forEach(h=>h(td.decode(body.slice(p))))}catch(x){}}
    }
  };
  ws.onerror=()=>{};
  ws.onclose=()=>{clearInterval(ping);clearTimeout(to);if(!ok)rej(new Error('closed'));else CL.forEach(h=>h())};
  const api={
    pub:x=>send(pkt(0x30,[...str(topic),...te.encode(x)])),
    onMsg:h=>MH.push(h),onClose:h=>CL.push(h),
    open:()=>ws.readyState===1,
    end:()=>{try{send(new Uint8Array([0xE0,0]));ws.close()}catch(e){}}
  };
})}
const BUILD='v1225b';
// 모든 중계 서버에 동시에 붙어서 같은 내용을 보냄: 서로 다른 서버에 붙어 못 만나는 일을 막음
function mqttRoom(key){return new Promise((res,rej)=>{
  const me='p'+newCode()+newCode(),topic='bgk7/'+key;
  const L=[],PH=[],CH=[],seen=new Map(),cl=new Map();let alive=true,hb=0,settled=false,tried=0;
  const names=new Map();
  const plist=()=>[{peer:me,sameTab:true,kind:'viewer'},...[...seen.keys()].map(id=>({peer:id,sameTab:false,kind:'viewer',name:names.get(id)||''}))];
  const fireP=j=>{const ps=plist();PH.forEach(h=>h({peers:ps,joined:j}))};
  const fireC=()=>CH.forEach(h=>h(cl.size>0));
  const pub=o=>{const x=JSON.stringify(o);for(const c of cl.values())c.pub(x)};
  const hi=()=>pub({k:'hi',from:me,name:lbName()});
  function onMsg(txt){
    let d;try{d=JSON.parse(txt)}catch(e){return}
    if(!d||typeof d!=='object'||typeof d.from!=='string'||d.from===me||d.from.length>40)return;
    if(d.k==='bye'){if(seen.delete(d.from))fireP([]);return}
    const isNew=!seen.has(d.from);seen.set(d.from,Date.now());
    const nm=cleanName(d.name);if(nm&&names.get(d.from)!==nm){names.set(d.from,nm);if(!isNew)fireP([])}
    if(isNew){fireP([{peer:d.from}]);hi()}
    if(d.k==='s')L.forEach(h=>h({data:d.data,peer:d.from,sameTab:false}));
  }
  const api={
    on:(t,h)=>{L.push(h);return()=>{}},
    emit:(t,d)=>{pub({k:'s',from:me,data:d});return Promise.resolve()},
    onPeers:h=>{PH.push(h);setTimeout(()=>h({peers:plist(),joined:plist()}));return()=>{}},
    onConnection:h=>{CH.push(h);setTimeout(()=>h(cl.size>0));return()=>{}},
    onError:()=>{},
    ready:()=>{},
    info:()=>`중계 ${cl.size}/${BROKERS.length} · ${BUILD}`,
    leave:async()=>{alive=false;clearInterval(hb);pub({k:'bye',from:me});const cs=[...cl.values()];cl.clear();setTimeout(()=>cs.forEach(c=>c.end()),150)}
  };
  function one(url,wait){
    if(!alive)return;
    mqttConnect(url,me+'-'+(Date.now()%100000),topic,JSON.stringify({k:'bye',from:me})).then(c=>{
      if(!alive){c.end();return}
      cl.set(url,c);c.onMsg(onMsg);
      c.onClose(()=>{if(cl.get(url)===c)cl.delete(url);fireC();setTimeout(()=>one(url,3000),1500)});
      fireC();hi();
      if(!settled){settled=true;res(api)}
    }).catch(()=>{
      if(!settled&&++tried===BROKERS.length){settled=true;alive=false;rej({type:'relay'});return}
      setTimeout(()=>one(url,Math.min(wait*2,30000)),wait);
    });
  }
  BROKERS.forEach(u=>one(u,4000));
  hb=setInterval(()=>{hi();const now=Date.now();let gone=false;for(const [id,t] of seen)if(now-t>11000){seen.delete(id);gone=true}if(gone)fireP([])},3000);
})}
function peerRoom(key,create){return new Promise((res,rej)=>{
  if(typeof Peer!=='function'){rej({type:'nolib'});return}
  const L=[],PH=[],CH=[],conns=new Map();let me=null,alive=true,opened=false,errH=null;
  const plist=()=>[{peer:me,sameTab:true,kind:'viewer'},...[...conns.keys()].map(id=>({peer:id,sameTab:false,kind:'viewer'}))];
  const fireP=j=>{const ps=plist();PH.forEach(h=>h({peers:ps,joined:j}))};
  const fireC=()=>CH.forEach(h=>h(!peer.disconnected));
  const hostId='bgk7-'+key;
  function hook(c){
    c.on('open',()=>{conns.set(c.peer,c);if(errH)errH('');fireP([{peer:c.peer}])});
    c.on('data',d=>{
      if(!d||typeof d!=='object')return;
      const from=create?c.peer:(typeof d.from==='string'?d.from:c.peer);
      if(create)for(const [id,o] of conns)if(id!==c.peer&&o.open)o.send({from:c.peer,data:d.data});
      L.forEach(h=>h({data:d.data,peer:from,sameTab:false}));
    });
    c.on('close',()=>{if(conns.get(c.peer)===c){conns.delete(c.peer);fireP([])}if(!create&&alive)setTimeout(connectHost,2500)});
    c.on('error',()=>{});
  }
  function connectHost(){if(alive&&!conns.size&&!peer.disconnected)hook(peer.connect(hostId,{reliable:true,serialization:'json'}))}
  const peer=create?new Peer(hostId):new Peer();
  peer.on('open',id=>{me=id;fireC();if(!opened){opened=true;if(create)peer.on('connection',hook);else connectHost();res(api)}});
  peer.on('error',e=>{
    if(!opened){rej(e);try{peer.destroy()}catch(x){}return}
    if(e.type==='peer-unavailable'&&alive)setTimeout(connectHost,3000);
  });
  peer.on('disconnected',()=>{fireC();if(alive)setTimeout(()=>{try{peer.reconnect()}catch(x){}},1500)});
  const api={
    on:(t,h)=>{L.push(h);return()=>{}},
    emit:(t,d)=>{for(const o of conns.values())if(o.open)o.send({from:me,data:d});return Promise.resolve()},
    onPeers:h=>{PH.push(h);setTimeout(()=>h({peers:plist(),joined:plist()}));return()=>{}},
    onConnection:h=>{CH.push(h);setTimeout(()=>h(!peer.disconnected));return()=>{}},
    onError:h=>{errH=h},
    ready:()=>{},
    leave:async()=>{alive=false;try{peer.destroy()}catch(x){}}
  };
})}
function clean(d){
  if(!d||typeof d!=='object'||d.gm!==game.id||typeof d.g!=='number'||!isFinite(d.g)||!Array.isArray(d.m)||d.m.length>1500)return null;
  for(const i of d.m)if(!Number.isInteger(i)||i<-9||i>99999)return null;
  const okp=v=>v===null||(typeof v==='string'&&v.length<=80);
  if(!okp(d.b??null)||!okp(d.w??null))return null;
  return {gm:d.gm,g:d.g,b:d.b??null,w:d.w??null,m:d.m.slice()};
}
const prefix=(a,b)=>a.every((v,i)=>b[i]===v);
function send(){if(net&&net.st)Promise.resolve(net.nr.emit('state',net.st)).catch(e=>{if(e&&e.code==='not_permitted')netMsg('수를 보낼 권한이 없어요. 공유 메뉴에서 참여자 이상으로 초대받아야 해요.')})}
function scoreNet(){
  const e=game.end(st);
  if(e&&e.w>=0&&!net.scored.has(net.st.g)){net.scored.add(net.st.g);const mc=myColor();if(mc>=0)net.score[mc===e.w?'me':'op']+=ptsOf(e)}
}
function applyNet(){hist=net.st.m.slice();st=replay(hist);scoreNet();refresh()}
function fixSeats(){
  if(!net||!net.st||myColor()<0)return;
  const other=myColor()===0?'w':'b';
  if(present(net.st[other]))return;
  const cand=net.peers.find(p=>p.kind==='viewer'&&p.peer!==net.me&&!seated(net.st,p.peer));
  if(cand){net.st={...net.st,[other]:cand.peer};send()}
  ui();
}
function onState(msg){
  if(!net||msg.sameTab)return;
  const s=clean(msg.data);if(!s)return;
  const cur=net.st;let ok=false;
  if(!cur)ok=true;
  else if(s.g>cur.g)ok=cur.m.length===0||seated(cur,msg.peer);
  else if(s.g===cur.g&&seated(cur,msg.peer)&&s.m.length>=cur.m.length&&prefix(cur.m,s.m)&&(s.m.length>cur.m.length||s.b!==cur.b||s.w!==cur.w))ok=true;
  if(!ok||!validList(s.m))return;
  net.st=s;applyNet();fixSeats();
  if($('netMsg').textContent.startsWith('방을 찾지')||$('netMsg').textContent.startsWith('방장에게'))netMsg('');
}
function initGame(){
  if(!net||net.st)return;
  if(!net.me){setTimeout(initGame,300);return}
  net.st={gm:game.id,g:Date.now(),b:net.me,w:null,m:[]};
  applyNet();fixSeats();send();
}
async function joinRoom(code,create){
  netMsg('연결하는 중…');
  await leaveRoom(true);
  const gid=game.id;
  let nr=null;const R=await getRoom();
  if(R)nr=codeRoom(R,gid+'-'+code);
  if(!nr){try{nr=await mqttRoom(gid+'-'+code)}catch(e){nr=null}}
  if(!nr)for(let i=0;i<4&&!nr;i++){
    try{nr=await peerRoom(gid+'-'+code,create)}
    catch(e){
      if(create&&e&&e.type==='unavailable-id'){code=newCode();continue}
      netMsg(e&&e.type==='nolib'?'연결 기능을 불러오지 못했어요. 새로고침해 주세요.':'연결 서버에 접속하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');return;
    }
  }
  if(!nr){netMsg('방을 만들지 못했어요. 다시 시도해 주세요.');return}
  if(mode!=='online'||game.id!==gid){nr.leave();return}
  const n=net={code,nr,me:null,st:null,peers:[],timer:0,score:{me:0,op:0},scored:new Set(),conn:true};
  nr.onError(t=>{if(net===n&&t)netMsg(t)});
  nr.on('state',onState);
  nr.onPeers(ch=>{if(net!==n)return;n.peers=ch.peers;
    if(!n.me){const me=ch.peers.find(p=>p.sameTab);if(me)n.me=me.peer}
    if(n.st&&myColor()>=0&&ch.joined.some(p=>!p.sameTab))send();
    fixSeats();ui();draw()});
  nr.onConnection(c=>{if(net!==n)return;n.conn=c;ui()});
  nr.ready();
  n.timer=setInterval(()=>{if(net===n&&n.st&&myColor()>=0){send();fixSeats()}},4000);
  if(create)setTimeout(()=>{if(net===n&&!n.st)initGame()},300);
  else setTimeout(()=>{if(net===n&&!n.st)netMsg('방을 찾지 못했어요. 코드와 게임 종류가 맞는지, 방장이 페이지를 열어 두었는지 확인해 주세요. 찾으면 바로 이어져요.'+(nr.info?' ('+nr.info()+')':''))},12000);
  lbPing();lbRender();
  hist=[];st=game.init();
  netMsg((create?'친구에게 방 코드를 알려 주세요. 같은 게임 탭에서 입장해야 해요.':'방장에게 연결하는 중…')+(nr.info?' ('+nr.info()+')':''));
  refresh();
}
async function leaveRoom(quiet){
  if(!net)return;
  const n=net;net=null;clearInterval(n.timer);
  try{await n.nr.leave()}catch(e){}
  if(!quiet){netMsg('');reset()}
  setTimeout(()=>{lbPing();lbRender()});
}
function netNewGame(){
  const s=net.st,g=Math.max(Date.now(),s.g+1);
  net.st=s.w?{gm:game.id,g,b:s.w,w:s.b,m:[]}:{gm:game.id,g,b:s.b,w:null,m:[]};
  applyNet();send();netMsg(s.w?'새 판을 시작했어요. 차례가 바뀌었어요.':'');
}

// ---- 화면 ----
function chip(el,i){const c=CHIP[game.chips[i]];el.style.background=c.bg;el.style.boxShadow=c.ring?`inset 0 0 0 4px ${c.ring},0 3px 5px rgba(0,0,0,.4)`:''}
function ui(){
  if(!st)return;
  coverUI();
  const on=mode==='online',t=game.turn(st),N=game.names,mc=myColor(),e=game.end(st);
  chip($('tChip'),e&&e.w>=0?e.w:t);
  const CPU=game.cpuName||'컴퓨터';
  const who=i=>mode==='ai'?(i===human?'나':CPU):on&&mc>=0?(i===mc?'나':'상대'):N[i];
  let tt,msg,win=false;
  if(on&&(!net||!net.st)){tt='온라인 대전';msg=net?'방장에게 연결하는 중…':'방을 만들거나 코드로 입장하세요.'}
  else if(e){
    if(e.w<0){tt='무승부';msg=e.why}
    else{tt=(mode==='pvp'||(on&&mc<0)?N[e.w]:who(e.w))+' 승리!';win=true;
      msg=e.why+'. '+(mode==='ai'?(e.w===human?'축하합니다!':'다시 도전해 보세요.'):on&&mc>=0?(e.w===mc?'축하합니다!':'새 게임으로 다시 붙어 보세요.'):'')}
  }else{
    tt=game.turnLabel?game.turnLabel(st,t,mc):N[t]+' 차례'+(mode==='ai'||(on&&mc>=0)?' · '+who(t):'');
    const nn=st.n!==undefined?st.n:hist.length;
    msg=thinking?(game.solo?'':CPU+(game.cpuName?'가 카드를 펼치는 중…':'가 생각하는 중…')):nn?(game.noCount?'':nn+'수째'):(game.startHint?game.startHint(st):'첫 수를 두세요.');
    if(on){
      if(mc<0)msg='관전 중이에요.';
      else if(!net.st.w||!present(net.st[mc===0?'w':'b']))msg='상대를 기다리는 중…';
      else if(t!==mc)msg='상대가 두는 중…';
      else msg='내 차례예요.';
    }
    const n=game.note?game.note(st):'';if(n)msg=msg?n+' · '+msg:n;
  }
  if(e&&game.note){const n=game.note(st);if(n&&!e.why.includes(n.split(' · ')[0]))msg=n+' · '+msg}
  $('tText').textContent=tt;$('msg').textContent=msg;$('msg').className='msg'+(win?' win':'');
  if(on&&net&&mc>=0){chip($('c0'),mc);chip($('c1'),1-mc);$('n0').textContent='나';$('n1').textContent='상대';$('s0').textContent=net.score.me;$('s1').textContent=net.score.op}
  else if(mode==='ai'){chip($('c0'),human);chip($('c1'),1-human);$('n0').textContent='나';$('n1').textContent=CPU;$('s0').textContent=aiSc()[0];$('s1').textContent=aiSc()[1]}
  else{chip($('c0'),0);chip($('c1'),1);$('n0').textContent=N[0];$('n1').textContent=N[1];
    $('s0').textContent=on?'–':sc()[0];$('s1').textContent=on?'–':sc()[1]}
  const noU=on||game.noUndo;$('undo').style.display=noU?'none':'';$('reset').style.gridColumn=noU?'1 / -1':'';
  document.body.classList.toggle('solo',!!game.solo);
  for(const b of $('modeSeg').children)b.disabled=(!!game.solo&&b.dataset.v!=='ai')||inHand();
  for(const id of ['sideSeg','lvSeg'])for(const b of $(id).children)b.disabled=inHand();
  $('reset').disabled=(on&&mc<0)||(usesW()&&cmt>0&&!e);$('reset').title=$('reset').disabled&&!on?'칩을 건 판이 끝나면 새로 시작할 수 있어요':'';
  $('undo').disabled=thinking||!hist.length||(mode==='ai'&&!replayHasHuman());
  $('aiOpts').style.display=mode==='ai'?'':'none';
  $('chartBtn').style.display=game.chart?'':'none';$('chartBtn').textContent=game.chart?'📜 '+(game.chart.btn||'족보 보기'):'';
  const hasBet=!!game.exposure;$('betOpts').style.display=hasBet?'':'none';
  if(hasBet){for(const b of $('betSeg').children){b.setAttribute('aria-pressed',+b.dataset.v===betTier);b.disabled=usesW()&&!cmt&&+b.dataset.v>0&&G.TIERS[+b.dataset.v]>getW()}
    $('walletShow').textContent=fmt(getW())+'칩'+(cmt?' (걸린 칩 '+fmt(cmt)+')':'');
    $('walletNote').textContent=inHand()?'판이 끝나기 전에 다른 게임으로 가면 걸린 칩은 잃어요.':mode==='ai'?'블랙잭·바카라·섯다·슬롯 등 칩 게임이 함께 쓰는 지갑이에요.':'둘이서·온라인에서는 지갑 칩이 오가지 않아요.';
    $('refill').style.display=mode==='ai'&&getW()<10&&!cmt?'':'none'}
  $('onOpts').style.display=on?'':'none';
  $('lobby').style.display=on&&!net?'':'none';$('inRoom').style.display=on&&net?'':'none';
  $('side0').textContent=N[0]+' (먼저)';$('side1').textContent=N[1]+' (나중)';
  // 게임별 추가 버튼
  $('extra').textContent='';$('extraBelow').textContent='';const nxt=!!(e&&game.next&&!(on&&mc<0));const exl=(nxt?game.next(st):(typeof game.extra==='function'?game.extra(st):game.extra))||[];document.body.classList.toggle('hasBelow',exl.length>0);
  const ex=$('extraBelow'),broke=usesW()&&!cmt&&getW()<10&&(!hist.length||!!e);
  if(broke){const b=document.createElement('button');b.className='btn main';b.textContent='칩이 떨어졌어요 · 1,000칩 다시 받기';b.onclick=()=>$('refill').click();ex.appendChild(b)}
  else for(const x of exl){const b=document.createElement('button');b.className='btn'+(x.main?' main':'');b.textContent=x.label;
    if(nxt){b.disabled=!afford(x.move,true);b.onclick=()=>{if(!afford(x.move,true))return;reset();if(canMove()&&legalNow.includes(x.move))doMove(x.move)}}
    else{b.disabled=!canMove()||!legalNow.includes(x.move)||!afford(x.move);b.onclick=()=>{if(canMove()&&legalNow.includes(x.move)&&afford(x.move))doMove(x.move)}}
    if(b.disabled&&usesW()&&!afford(x.move,nxt))b.title='칩이 모자라요';
    ex.appendChild(b)}
  if(on&&net){
    $('codeOut').textContent=net.code.toUpperCase();
    const w=$('who');w.textContent='';
    const add=(t,c)=>{const s=document.createElement('span');s.textContent=t;if(c)s.className=c;w.appendChild(s)};
    if(net.conn===false)add('다시 연결하는 중… ','off');
    if(net.st){
      if(mc>=0){const o=net.st[mc===0?'w':'b'];const op=o&&net.peers.find(q=>q.peer===o);add('상대: '+(op&&op.name?op.name+' · ':''));if(o&&present(o)){add('접속 중','on');if($('netMsg').textContent.startsWith('친구에게')||$('netMsg').textContent.startsWith('방장에게'))netMsg('')}else add(o?'나갔어요':'아직 안 들어왔어요','off')}
      const sp=net.peers.filter(p=>!seated(net.st,p.peer)).length;
      if(mc<0)add('관전 중');else if(sp)add(' · 관전 '+sp+'명');
    }
  }
  for(const [seg,val] of [['modeSeg',mode],['sideSeg',String(human)],['lvSeg',level]])for(const b of $(seg).children)b.setAttribute('aria-pressed',b.dataset.v===val);
}
function replayHasHuman(){let s=game.init();for(const m of hist){if(game.turn(s)===human)return true;s=game.play(s,m)}return false}

function selectGame(id){
  const g=GAMES.find(x=>x.id===id)||GAMES[0];
  if(net)leaveRoom(true);
  cancelAI();hidePromo();
  if(g.solo){if(mode!=='ai'){mode='ai';if(typeof lobbyStop==='function')lobbyStop()}if(soloHuman===null){soloHuman=human;human=0}}
  else if(soloHuman!==null){human=soloHuman;soloHuman=null}
  game=g;hover=-1;
  for(const a of $('tabs').children)a.setAttribute('aria-current',a.dataset.id===g.id?'page':'false');
  $('blurb').textContent=g.blurb;
  const ul=$('rules');ul.textContent='';for(const r of g.rules){const li=document.createElement('li');li.textContent=r;ul.appendChild(li)}
  box.parentElement.style.setProperty('--ar',g.aspect);
  document.title=g.name+' · 보드게임 모음';
  if(mode==='online')netMsg('');
  cmt=0;seenTurn=-1;hist=[];st=g.init();fitTier();refresh();layout();maybeAI();
  if(typeof LB!=='undefined'&&LB){lbPing();lbRender()}
}
$('tabs').innerHTML=GAMES.map(g=>`<a href="#${g.id}" data-id="${g.id}">${g.name}</a>`).join('');
window.addEventListener('hashchange',()=>selectGame(location.hash.slice(1)));

// ---- 승격 고르기 ----
function showPromo(cand){
  hidePromo();
  const d=document.createElement('div');d.id='promo';d.setAttribute('role','dialog');d.setAttribute('aria-label','승격할 말 고르기');
  const t=document.createElement('p');t.textContent='무엇으로 승격할까요?';d.appendChild(t);
  for(const m of cand){const b=document.createElement('button');b.className='btn';b.textContent=game.moveLabel?game.moveLabel(m):String(m);b.onclick=()=>{hidePromo();if(canMove()&&legalNow.includes(m))doMove(m)};d.appendChild(b)}
  const x=document.createElement('button');x.className='btn';x.textContent='취소';x.onclick=()=>{hidePromo();sel=-1;draw()};d.appendChild(x);
  box.appendChild(d);d.querySelector('button').focus();
}
function hidePromo(){const d=document.getElementById('promo');if(d)d.remove()}


// ---- 온라인 대기실: 접속한 사람 목록, 대전 신청 (중계 서버) ----
function relayBus(topic,will,onMsg,onChange){
  const cl=new Map();let alive=true;
  function one(url,wait){
    if(!alive)return;
    mqttConnect(url,'l'+newCode()+newCode(),topic,will).then(c=>{
      if(!alive){c.end();return}
      cl.set(url,c);c.onMsg(onMsg);onChange();
      c.onClose(()=>{if(cl.get(url)===c)cl.delete(url);onChange();setTimeout(()=>one(url,4000),1500)});
    }).catch(()=>setTimeout(()=>one(url,Math.min(wait*2,30000)),wait));
  }
  BROKERS.forEach(u=>one(u,4000));
  return {pub:o=>{const x=JSON.stringify(o);for(const c of cl.values())c.pub(x)},size:()=>cl.size,
    close:()=>{alive=false;const cs=[...cl.values()];cl.clear();setTimeout(()=>cs.forEach(c=>c.end()),150)}};
}
let LB=null;
let guestName='';
const lbName=()=>{if(PROF.cur)return PROF.cur;if(!guestName)guestName='손님'+(1000+Math.floor(Math.random()*9000));return guestName};
const cleanName=x=>typeof x==='string'?x.replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,12):'';
const gname=id=>{const g=GAMES.find(x=>x.id===id);return g?g.name:''};
function lbPing(){if(LB)LB.bus.pub({k:'here',id:LB.id,name:lbName(),gid:game.id,busy:!!net})}
async function lobbyStart(){
  if(LB||mode!=='online')return;
  const R=await getRoom();if(R||mode!=='online'||LB)return;
  const id='u'+newCode()+newCode();
  LB={id,people:new Map(),pin:null,pout:null,hb:0,bus:null};
  LB.bus=relayBus('bgk7/lobby',JSON.stringify({k:'bye',id}),onLobby,()=>{lbRender();lbPing()});
  LB.hb=setInterval(()=>{lbPing();const now=Date.now();let ch=false;for(const [k,p] of LB.people)if(now-p.t>13000){LB.people.delete(k);ch=true}if(ch)lbRender()},4000);
  $('nickShow').textContent=lbName();$('people').style.display='';lbRender();
}
function lobbyStop(){
  if(!LB)return;const L=LB;LB=null;clearInterval(L.hb);
  if(L.pout)L.bus.pub({k:'cancel',id:L.id,to:L.pout.to,rid:L.pout.rid});
  L.bus.pub({k:'bye',id:L.id});L.bus.close();
  $('people').style.display='none';$('reqBox').style.display='none';$('outBox').style.display='none';
}
function lbRender(){
  if(!LB)return;const ul=$('plist');ul.textContent='';
  $('plistHead').textContent=LB.bus.size()?'지금 접속한 사람 · 눌러서 대전 신청':'대기실에 연결하는 중…';
  const ps=[...LB.people.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name));
  if(!ps.length){const li=document.createElement('li');li.className='empty';li.textContent=LB.bus.size()?'아직 아무도 없어요. 친구가 이 페이지에서 온라인을 누르면 여기에 보여요.':'잠시만 기다려 주세요.';ul.appendChild(li);return}
  for(const [pid,p] of ps){
    const li=document.createElement('li'),sp=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small'),bt=document.createElement('button');
    b.textContent=p.name;b.style.fontWeight='400';sm.textContent=(gname(p.gid)||'')+(p.busy?' · 대국 중':' · 기다리는 중');
    sp.append(b,sm);bt.className='btn';bt.textContent=game.name+' 신청';bt.disabled=p.busy||!!LB.pout||!!LB.pin;
    bt.onclick=()=>lbRequest(pid);li.append(sp,bt);ul.appendChild(li);
  }
}
function lbRequest(pid){
  if(!LB||LB.pout||net)return;const p=LB.people.get(pid);if(!p)return;
  const o={rid:newCode(),to:pid,name:p.name,gid:game.id,code:newCode()};
  o.timer=setTimeout(()=>{if(LB&&LB.pout===o){LB.pout=null;$('outBox').style.display='none';netMsg(o.name+'님이 응답하지 않았어요.');lbRender()}},35000);
  LB.pout=o;LB.bus.pub({k:'req',id:LB.id,to:pid,name:lbName(),gid:o.gid,code:o.code,rid:o.rid});
  $('outText').textContent=`${p.name}님에게 ${game.name} 대전을 신청했어요. 기다리는 중…`;$('outBox').style.display='';netMsg('');lbRender();
}
function lbAnswer(ok){
  if(!LB||!LB.pin)return;const q=LB.pin;LB.pin=null;clearTimeout(q.timer);$('reqBox').style.display='none';
  LB.bus.pub({k:'ans',id:LB.id,to:q.from,rid:q.rid,ok});lbRender();
  if(!ok)return;
  if(game.id!==q.gid){history.replaceState(null,'','#'+q.gid);selectGame(q.gid)}
  joinRoom(q.code,false);
}
function onLobby(txt){
  if(!LB)return;let d;try{d=JSON.parse(txt)}catch(e){return}
  if(!d||typeof d!=='object'||typeof d.id!=='string'||d.id.length>40||d.id===LB.id)return;
  if(d.k==='bye'){if(LB.people.delete(d.id))lbRender();if(LB.pout&&LB.pout.to===d.id){clearTimeout(LB.pout.timer);LB.pout=null;$('outBox').style.display='none';netMsg('상대가 나갔어요.');lbRender()}return}
  if(d.k==='here'){const name=cleanName(d.name);if(!name||!GAMES.some(g=>g.id===d.gid))return;
    const isNew=!LB.people.has(d.id);LB.people.set(d.id,{name,gid:d.gid,busy:!!d.busy,t:Date.now()});if(isNew)lbPing();lbRender();return}
  if(d.to!==LB.id||typeof d.rid!=='string')return;
  if(d.k==='req'){
    const name=cleanName(d.name);if(!name||!GAMES.some(g=>g.id===d.gid)||typeof d.code!=='string'||!/^[a-z0-9]{4}$/.test(d.code))return;
    if(LB.pin&&LB.pin.rid===d.rid)return;
    if(net||LB.pin||LB.pout){LB.bus.pub({k:'ans',id:LB.id,to:d.id,rid:d.rid,ok:false,busy:true});return}
    const q={rid:d.rid,from:d.id,name,gid:d.gid,code:d.code};
    q.timer=setTimeout(()=>{if(LB&&LB.pin===q)lbAnswer(false)},30000);
    LB.pin=q;$('reqText').textContent=`${name}님이 ${gname(d.gid)} 대전을 신청했어요.`;$('reqBox').style.display='';lbRender();return}
  if(d.k==='cancel'){if(LB.pin&&LB.pin.rid===d.rid){clearTimeout(LB.pin.timer);LB.pin=null;$('reqBox').style.display='none';netMsg('상대가 신청을 취소했어요.');lbRender()}return}
  if(d.k==='ans'){const o=LB.pout;if(!o||o.rid!==d.rid)return;clearTimeout(o.timer);LB.pout=null;$('outBox').style.display='none';
    if(!d.ok){netMsg(d.busy?o.name+'님은 지금 다른 대국 중이에요.':o.name+'님이 거절했어요.');lbRender();return}
    if(game.id!==o.gid){history.replaceState(null,'','#'+o.gid);selectGame(o.gid)}
    joinRoom(o.code,true);}
}
// ---- 입력 ----
const pt=e=>{const r=cv.getBoundingClientRect();return game.hit(e.clientX-r.left,e.clientY-r.top,W,H,flipView())};
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const h=pt(e);if(h!==hover){hover=h;if(game.input==='place')draw()}});
cv.addEventListener('pointerleave',()=>{hover=-1;draw()});
cv.addEventListener('click',e=>{
  if(!canMove())return;
  const c=pt(e);if(c<0)return;
  if(game.input==='place'){if(legalNow.includes(c))doMove(c);return}
  if(game.input==='custom'){const r=game.tap(c,st,legalNow);const list=r==null?[]:[].concat(r);if(list.length&&legalNow.includes(list[0])){for(const m of list){if(!canMove()||!legalNow.includes(m))break;doMove(m)}}else draw();return}
  if(game.direct){const d=game.direct(c).find(x=>legalNow.includes(x));if(d!==undefined){sel=-1;hidePromo();doMove(d);return}}
  if(sel>=0){
    const cand=legalNow.filter(m=>m>=0&&m%10000===sel*100+c);
    if(cand.length===1){doMove(cand[0]);return}
    if(cand.length>1){showPromo(cand);return}
  }
  hidePromo();
  sel=legalNow.some(m=>m>=0&&Math.floor((m%10000)/100)===c)?c:-1;draw();
});
$('reset').addEventListener('click',reset);
$('undo').addEventListener('click',undo);
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');
  if(b&&b.getAttribute('aria-pressed')!=='true'){  // 이미 고른 것을 다시 눌러도 두던 판은 그대로
    fn(b.dataset.v);save();reset()}});
seg('modeSeg',v=>{if(v!=='online'&&net)leaveRoom(true);if(v==='online'&&mode!=='online')netMsg('');mode=v;if(v==='online')lobbyStart();else lobbyStop()});
seg('sideSeg',v=>human=+v);
seg('lvSeg',v=>level=v);
$('mk').addEventListener('click',()=>joinRoom(newCode(),true));
$('joinF').addEventListener('submit',e=>{e.preventDefault();const c=$('codeIn').value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length<3){netMsg('코드 4자리를 입력해 주세요.');return}joinRoom(c,false)});
$('leave').addEventListener('click',()=>leaveRoom(false));
$('reqYes').addEventListener('click',()=>lbAnswer(true));
$('reqNo').addEventListener('click',()=>lbAnswer(false));
$('outCancel').addEventListener('click',()=>{if(!LB||!LB.pout)return;const o=LB.pout;clearTimeout(o.timer);LB.pout=null;LB.bus.pub({k:'cancel',id:LB.id,to:o.to,rid:o.rid});$('outBox').style.display='none';lbRender()});
$('nickBtn').addEventListener('click',()=>openLogin());
$('meBtn').addEventListener('click',()=>openLogin());
// ---- 족보 보기 ----
function chip2(tok){const sp=document.createElement('span');
  if(tok[0]==='h'){const m=parseInt(tok.slice(1)),k=tok.slice(-1);sp.className='hw'+(k==='g'?' g':'');sp.textContent=m;const sm=document.createElement('small');sm.textContent=k==='g'?'光':k==='y'?'열끗':'';sp.appendChild(sm)}
  else if(tok[0]==='t'){const v=tok.slice(1);sp.className='tc'+(/[♥♦]/.test(v)?' r':'');sp.textContent=v}
  else if(tok[0]==='j'){sp.className='tc jk'+tok[1];sp.textContent='★'}   // 조커: jC 컬러, jB 흑백
  else{const i=document.createElement('i');i.textContent=tok;return i}
  return sp}
function exLine(toks,el){for(const x of toks)el.appendChild(chip2(x))}
function openChart(){
  const c=game.chart;if(!c)return;
  $('chartT').textContent=c.title;$('chartNote').textContent=c.note||'';
  let mine='';try{if(st&&game.myHand){const me=myColor();mine=game.myHand(st,me>=0?me:0)||''}}catch(e){}
  const ol=$('chartList');ol.textContent='';
  for(const r of c.rows){const li=document.createElement('li');if(mine&&r.names.includes(mine))li.className='me';
    const b=document.createElement('b');b.textContent=r.n;const ex=document.createElement('span');ex.className='ex';exLine(r.ex,ex);
    if(r.d){const i=document.createElement('i');i.textContent=' '+r.d;ex.appendChild(i)}li.append(b,ex);ol.appendChild(li)}
  const sp=$('chartSp');sp.textContent='';
  if(c.special&&c.special.length){const box=document.createElement('div');box.className='jsp';const h=document.createElement('h3');h.textContent=c.spTitle||'특수 패';box.appendChild(h);
    for(const r of c.special){const p=document.createElement('p');const b=document.createElement('b');b.textContent=r.n;p.appendChild(b);exLine(r.ex,p);const i=document.createElement('i');i.textContent=r.d;p.appendChild(i);if(mine&&r.names&&r.names.includes(mine))p.style.color='#ffd36a';box.appendChild(p)}
    sp.appendChild(box)}
  $('chart').hidden=false;$('chartClose').focus();
}
$('chartBtn').addEventListener('click',openChart);
$('chartClose').addEventListener('click',()=>{$('chart').hidden=true});
$('chart').addEventListener('click',e=>{if(e.target.id==='chart')$('chart').hidden=true});
$('chart').addEventListener('keydown',e=>{if(e.key==='Escape')$('chart').hidden=true});
$('betSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;betTier=+b.dataset.v;G.betTier=betTier;save();ui()});
$('refill').addEventListener('click',()=>{if(getW()<10&&!cmt){setW(WSTART);fitTier();ui()}});
// 로그인 창: 이 기기 안에서만 쓰는 가벼운 잠금(진짜 보안 아님)
const pinHash=(name,pin)=>{let h=2166136261;for(const c of name+':'+pin+':bg'){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
let pinFor=null,delFor=null;
function meUI(){$('meBtn').textContent=(PROF.cur?'👤 '+PROF.cur:'👤 로그인')+' · 💰 '+fmt(getW());if(st)ui();$('nickShow').textContent=lbName()}
function afterLogin(){fitTier();meUI();if(LB){lbPing();lbRender()}ui()}
// 판 도중에 이름을 바꾸면 건 칩은 원래 지갑으로 돌려주고 새 판으로
function dropHand(){if(!usesW()||!hist.length)return;if(cmt){setW(getW()+cmt);cmt=0}cancelAI();hist=[];st=game.init();refresh()}
function loginAs(name){dropHand();PROF.cur=name;scores=PROF.list[name].scores;saveProf();$('login').hidden=true;pinFor=delFor=null;afterLogin()}
function renderProfs(){
  const box=$('profList');box.textContent='';
  for(const n of Object.keys(PROF.list)){
    const row=document.createElement('div');row.className='prof'+(n===PROF.cur?' cur':'');
    const b=document.createElement('b');b.textContent=(PROF.list[n].pin?'🔒 ':'')+n+(n===PROF.cur?' (지금)':'');
    const go=document.createElement('button');go.className='btn main';go.type='button';go.textContent=n===PROF.cur?'계속':'들어가기';
    const del=document.createElement('button');del.className='btn';del.type='button';del.textContent=delFor===n?'정말 지우기':'지우기';
    row.append(b,go,del);
    let pin=null;
    if(PROF.list[n].pin&&(pinFor===n||delFor===n)){pin=document.createElement('input');pin.inputMode='numeric';pin.maxLength=4;pin.placeholder='비밀번호 4자리';pin.setAttribute('aria-label',n+' 비밀번호');row.append(pin);setTimeout(()=>pin.focus())}
    const okPin=()=>!PROF.list[n].pin||(pin&&pinHash(n,pin.value.trim())===PROF.list[n].pin);
    go.onclick=()=>{
      if(n===PROF.cur){$('login').hidden=true;return}
      if(PROF.list[n].pin&&pinFor!==n){pinFor=n;delFor=null;$('loginMsg').textContent='';renderProfs();return}
      if(!okPin()){$('loginMsg').textContent='비밀번호가 맞지 않아요.';return}
      loginAs(n)};
    del.onclick=()=>{
      if(delFor!==n){delFor=n;pinFor=null;$('loginMsg').textContent='한 번 더 누르면 이 이름과 점수가 지워져요.';renderProfs();return}
      if(!okPin()){$('loginMsg').textContent='비밀번호가 맞지 않아요.';return}
      if(PROF.cur===n)dropHand();delete PROF.list[n];if(PROF.cur===n){PROF.cur=null;scores=guestScores}saveProf();delFor=null;$('loginMsg').textContent='';afterLogin();renderProfs()};
    if(pin)pin.addEventListener('keydown',e=>{if(e.key==='Enter')(delFor===n?del:go).click()});
    box.appendChild(row);
  }
  $('logoutBtn').style.display=PROF.cur?'':'none';
  $('guestBtn').textContent=PROF.cur?'닫기':'손님으로 하기';
}
function openLogin(){pinFor=delFor=null;$('pName').value='';$('pPin').value='';$('loginMsg').textContent='';renderProfs();$('login').hidden=false;setTimeout(()=>$('pName').focus())}
$('newProf').addEventListener('submit',e=>{e.preventDefault();
  const n=cleanName($('pName').value),pin=$('pPin').value.trim();
  if(!n){$('loginMsg').textContent='이름을 적어 주세요.';return}
  if(PROF.list[n]){$('loginMsg').textContent='이 기기에 이미 있는 이름이에요. 위에서 들어가기를 누르세요.';return}
  if(pin&&!/^[0-9]{4}$/.test(pin)){$('loginMsg').textContent='비밀번호는 숫자 4자리로 적어 주세요.';return}
  dropHand();
  // 처음 만드는 이름에는 손님일 때 쌓은 점수와 칩을 옮겨 줌
  const first=!Object.keys(PROF.list).length;
  PROF.list[n]={pin:pin?pinHash(n,pin):'',scores:first?JSON.parse(JSON.stringify(guestScores)):{},wallet:first?guestWallet:WSTART};
  loginAs(n)});
$('guestBtn').addEventListener('click',()=>{$('login').hidden=true});
$('logoutBtn').addEventListener('click',()=>{dropHand();PROF.cur=null;scores=guestScores;saveProf();afterLogin();renderProfs()});
$('login').addEventListener('keydown',e=>{if(e.key==='Escape')$('login').hidden=true});
meUI();
if(!PROF.cur)openLogin();
$('cp').addEventListener('click',()=>{if(!net)return;const t=net.code.toUpperCase();navigator.clipboard.writeText(t).then(()=>{$('cp').textContent='복사됨';setTimeout(()=>$('cp').textContent='복사',1500)}).catch(()=>netMsg('복사가 막혀 있어요. 코드를 직접 알려 주세요: '+t))});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'&&e.target.tagName!=='INPUT'){e.preventDefault();undo()}});
if(document.fonts)document.fonts.ready.then(draw);

selectGame(location.hash.slice(1));
}
