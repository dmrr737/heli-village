// ===== 賽馬場：養馬、騎馬、比賽、馬券 =====
for(let c=0;c<6;c++){ const a=ATLAS['hs'+c]; ATLAS['hi'+c]=[a[0]+192,a[1],48,35]; }
const COATS=['栗毛','黑毛','白毛','金毛','灰毛','花馬'], CLS=['新手賽','進階賽','冠軍賽'], STYLE=['先衝型','後追型','穩定型'], PRIZE=[[150,60,30],[300,120,60],[600,240,120]], TK=10, TKMAX=20, HORSE=2500;
[['cup0','新手盃'],['cup1','進階盃'],['cup2','冠軍盃']].forEach(([k,n])=>FURN[k]={name:n,w:1,h:1,s:k,gift:1,coin:0,at:'both',fx:'賽馬冠軍的證明'});
const RACERS=[['閃電',3,0,1,.9],['紅豆',0,2,0,.93],['小旋風',4,0,-.5,.88],['麻糬',2,2,.3,.95],['黑糖',1,1,.8,.9],['布丁',3,1,-.6,.93],['流星',1,0,.6,.86],['雪球',2,1,-.2,.92],['栗子',0,1,.4,.9],['年糕',5,2,-.8,.96],['雷霆',4,0,.9,.85],['花生',5,2,.1,.92]];
const raceDay=(d=S.day)=>d%SEASON_DAYS==3, myHorse=()=>S.horses?.[S.cur], hLv=h=>h?.lv||0;
const hashN=s=>{ let h=7; for(const c of String(s)) h=Math.imul(h,31)+c.charCodeAt(0)|0; return h; };
const racesDone=()=>{ const v=S.rd?.[S.cur]||0; return Math.floor(v/10)==S.day?v%10:0; };

// ---- 比賽模擬：同一個種子，兩台電腦跑出來的對手完全一樣
const RL=3600, BENDS=[[850,1450],[2200,2800]], inBend=x=>BENDS.some(([a,b])=>x>a&&x<b);
function course(seed){ const r=rng(seed), h=[]; for(let x=520;x<RL-230;x+=370+r()*190) h.push(Math.round(x)); return h; }
const runner=(o,lane,seed)=>{ const q=rng(seed^0x5bd1), w=o.own?0:(q()+q()+q()-1.5)*7; return {x:0,v:0,ln:lane,ly:lane,sta:100,tired:0,air:0,stun:0,boost:0,hi:0,on:0,ft:0,r:rng(seed),reg:7,drain:21,hit:.9,...o,base:o.base+w}; }; // w：對手每場的臨場表現不同
const npcOf=(id,cls,cond)=>{ const [n,c,st,r,j]=RACERS[id]; return {id,n,c,st,j,cond,rc:(id*5+3)%14,base:92.5+cls*5+r*1.3+cond*1.5}; };
const ownOf=h=>({own:1,n:h.n,c:h.c,rc:-1,st:2,j:.93,cond:0,base:97+(h.sp||0)*.9,drain:21-(h.st||0)*.3,reg:7+(h.st||0)*.1,hit:.9-(h.love||0)*.05});
function field(day,k,name,n=6){ const r=rng(hashN(day+'/'+k+'/'+name)), ids=RACERS.map((_,i)=>i), out=[]; while(out.length<n) out.push(npcOf(ids.splice(Math.floor(r()*ids.length),1)[0],k,Math.floor(r()*3)-1)); return out; }
function stepHorse(e,dt,H,run,jump){
  if(e.ft) { e.x+=e.v*dt; e.v*=1-dt*.8; return; }
  if(jump&&e.air<=0&&e.stun<=0) e.air=.56; if(e.tired>0) e.tired-=dt; if(e.stun>0) e.stun-=dt; if(e.boost>0) e.boost-=dt;
  const go=run&&e.sta>0&&e.tired<=0&&e.stun<=0; e.go=go; if(go){ e.sta-=e.drain*dt; if(e.sta<=0){ e.sta=0; e.tired=2.4; } } else e.sta=Math.min(100,e.sta+e.reg*dt*(e.draft?1.8:1));
  let want=e.base*(go?1.42:e.tired>0?.86:1)*(e.boost>0?1.22:1)*(inBend(e.x)?1+(2.5-e.ln)*.026:1); if(e.stun>0) want=e.base*.42; if(e.cap) want=Math.min(want,e.cap);
  e.v+=(want-e.v)*Math.min(1,dt*(e.v<30?1.8:3.4)); const was=e.x; e.x+=e.v*dt; e.ly+=(e.ln-e.ly)*Math.min(1,dt*9);
  const h=H[e.hi]; if(h!==undefined&&e.x>=h){ e.hi++; e.dec=0; if(e.air>0){ if(e.air>.17&&e.air<.42){ e.boost=.5; e.perf=(e.perf||0)+1; e.ev='perf'; } } else { e.stun=e.hit; e.hits=(e.hits||0)+1; e.ev='hit'; } }
  if(e.air>0) e.air-=dt;
  return was; }
function npcCtl(e,H){ const p=e.x/RL; if(e.on){ if(e.sta<7) e.on=0; } else if(e.sta>(p>.84?14:e.st==0?(p<.4?30:86):e.st==1?(p>.5?30:98):62)) e.on=1;
  const h=H[e.hi]; let j=false; if(h!==undefined&&h-e.x<e.v*.29&&!e.dec){ e.dec=1; j=e.r()<e.j; } return [e.on,j]; }
function advance(R,dt){ R.t+=dt; for(const e of R.hs){ if(e.me||e.mate) continue; const [a,b]=npcCtl(e,R.H), f=e.ft; stepHorse(e,dt,R.H,a,b); if(!f&&e.x>=RL) e.ft=R.t-(e.x-RL)/Math.max(20,e.v); } }
const rankOf=R=>[...R.hs].sort((a,b)=>(a.ft||1e6-a.x)-(b.ft||1e6-b.x));
function simWin(list,N=300){ const w=list.map(()=>0); for(let n=0;n<N;n++){ const s=(Math.random()*1e9)|0, off=n%list.length, R={t:0,H:course(s),hs:list.map((o,i)=>runner(o,(i+off)%6,s+i*977))}; while(R.t<60&&!R.hs.some(e=>e.ft)) advance(R,1/24); const b=rankOf(R)[0]; w[R.hs.indexOf(b)]++; } return w.map(x=>(x+1)/(N+list.length)); }
const oddsOf=p=>Math.max(1.2,Math.min(20,Math.round(9/p)/10));

// ---- 下注和開賽
let race=null, raceEnd=-9, rb=null, lastRace=null, inviteFrom=null;
function openBooth(k=racesDone()){ rb=null; if(raceDay()&&k<3){ const L=field(S.day,k,S.cur), p=simWin(L); rb={k,mode:'see',t:{},L,od:p.map(oddsOf)}; } openPanel('derby'); }
function enterMode(on){ if(!rb) return; rb.t={}; rb.mode=on?'run':'see'; if(on&&!rb.oo){ const L=field(S.day,rb.k,S.cur).slice(0,5).concat(ownOf(myHorse())); rb.oo=clamp(oddsOf(simWin(L)[5]),1.4,3.5); } draw(); }
const tkN=()=>Object.values(rb?.t||{}).reduce((a,b)=>a+b,0);
const hRow=(o,od,i)=>`<div class="row hr"><span class="hic">${ic('hi'+o.c,1.4)}</span><div class="g"><b>${esc(o.n)}</b><small>${o.own?`速度 ${myHorse().sp||0}・耐力 ${myHorse().st||0}`:`${STYLE[o.st]}・狀態${['差','普通','很好'][o.cond+1]}`}</small></div><b class="odd">${od.toFixed(1)} 倍</b><div class="btns tk"><button data-hz="tk:${i}:-1" ${rb.t[i]?'':'disabled'} aria-label="少買一張"><b>−</b></button><b>${rb.t[i]||0} 張</b><button data-hz="tk:${i}:1" ${tkN()<TKMAX&&S.coins>=(tkN()+1)*TK?'':'disabled'} aria-label="多買一張"><b>＋</b></button></div></div>`;
const betLine=()=>{ const b=S.bets?.[S.cur]; return b?`<p class="sub">你的馬券紀錄：一共花了 ${b.i} 元，贏回 ${b.o} 元，${b.o>=b.i?`賺了 ${b.o-b.i}`:`少了 ${b.i-b.o}`} 元。</p>`:''; };
function derbyPanel(){ const h=myHorse(), m=others().find(o=>o.m=='derby'&&S.horses?.[o.n]); let s='';
  if(rb){ const run=rb.mode=='run', n=tkN(), can=h&&hLv(h)>=rb.k;
    s=`<h3>第 ${rb.k+1} 場：${CLS[rb.k]}</h3><div class="foot"><button class="big ${run?'alt':''}" data-hz="mode:see">看比賽</button><button class="big ${run?'':'alt'}" data-hz="mode:run" ${can?'':'disabled'}>${can?`騎${esc(h.n)}參賽`:h?`先贏得${CLS[rb.k-1]}`:'還沒有馬'}</button></div>
    <p class="sub">馬券 1 張 ${TK} 元，猜中第 1 名就能領獎。賠率 3.2 倍，就是 1 張領回 32 元。每場最多 ${TKMAX} 張，也可以不買。</p>
    ${run?hRow(ownOf(h),rb.oo,'me')+`<p class="sub">參賽時只能買自己的馬。對手：${rb.L.slice(0,5).map(o=>o.n).join('、')}</p><p class="sub">獎金：第 1 名 ${PRIZE[rb.k][0]} 元，第 2 名 ${PRIZE[rb.k][1]} 元，第 3 名 ${PRIZE[rb.k][2]} 元</p>`:rb.L.map((o,i)=>hRow(o,rb.od[i],i)).join('')}
    <button class="big" data-hz="go">${n?`買 ${n} 張，付 ${n*TK} 元，`:''}${run?'出場比賽':'開始看比賽'}</button>`; }
  else s=raceDay()?'<div class="up"><b>今天的三場比賽都結束了</b><p class="sub">還可以繼續跑練習賽。</p></div>':`<div class="up"><b>下一次賽馬大會：第 ${S.day+((3-S.day%5+5)%5||5)} 天</b><p class="sub">大會當天有三場比賽，可以參賽或買馬券。</p></div>`;
  s+=`<h3>練習賽</h3>${h?`<p class="sub">隨時可以跑，沒有獎金和馬券。每天第一次跑完，速度會進步。</p><div class="foot">${CLS.map((c,i)=>`<button class="big alt" data-hz="train:${i}" ${hLv(h)>=i?'':'disabled'}>${c}${h['b'+i]?`<br><small>最佳 ${h['b'+i].toFixed(2)} 秒</small>`:''}</button>`).join('')}</div>`:'<p class="sub">先到左邊的馬廄養一匹小馬吧。</p>'}`;
  if(net.on&&h) s+=`<h3>和夥伴比賽</h3>${m?`<button class="big" data-hz="invite:${m.id}">邀請${esc(m.n)}比一場</button>`:'<p class="sub">夥伴也有馬、而且來到賽馬場時，就能邀請他比賽。</p>'}`;
  return wrap(raceDay()?'賽馬大會':'賽馬場',wallet()+s+betLine()); }
const lateNet=()=>net.on&&S.t>DAY_SECONDS-60;
function startRace(o){ // o:{seed,cls,list,me,mate,mode,bets,od}
  const H=course(o.seed); race={...o,H,t:0,cd:3.4,acc:0,hs:o.list.map((l,i)=>runner(l,i,o.seed+i*977)),k:{},fxs:[],cam:0,lead:0}; if(o.me>=0) race.hs[o.me].me=1; if(o.mate>=0) race.hs[o.mate].mate=o.mateId; P.ride=0; $('cheer').classList.remove('on'); openPanel('race'); sfx('neigh'); }
function goRace(){ if(!rb) return; if(lateNet()) return toast('天快黑了，明天再比吧'); const n=tkN(), cost=n*TK; if(S.coins<cost||racesDone()!=rb.k) return; const run=rb.mode=='run', h=myHorse(); if(run&&!(h&&hLv(h)>=rb.k)) return;
  S.coins-=cost; S.rd={...S.rd,[S.cur]:S.day*10+rb.k+1}; if(cost){ const b=S.bets?.[S.cur]||{i:0,o:0}; S.bets={...S.bets,[S.cur]:{i:b.i+cost,o:b.o}}; }
  const seed=(Math.random()*1e9)|0, me=run?Math.floor(Math.random()*6):-1; let list=rb.L, bets=[], od=rb.od; if(run){ list=rb.L.slice(0,5); list.splice(me,0,ownOf(h)); bets[me]=rb.t.me||0; od=[]; od[me]=rb.oo; } else for(const i in rb.t) bets[i]=rb.t[i];
  save(); startRace({seed,cls:rb.k,list,me,mode:'day',bets,od,cost}); rb=null; }
function trainRace(cls){ const h=myHorse(); if(!h||hLv(h)<cls) return; if(lateNet()) return toast('天快黑了，明天再練習吧'); const seed=(Math.random()*1e9)|0, me=Math.floor(Math.random()*6), list=field(S.day,cls,'練習'+seed,5); list.splice(me,0,ownOf(h)); startRace({seed,cls,list,me,mode:'train',bets:[]}); }
// 雙人同場：邀請的人在第 3 道，被邀請的人在第 4 道
function vsRace(o,host){ const a=S.horses[o.a], b=S.horses[o.b]; if(!a||!b||!net.peers[o.id]) return toast('夥伴離開了'); const list=field(S.day,o.cls,'雙人'+o.seed,4); list.splice(2,0,{...ownOf(a),rn:o.a},{...ownOf(b),rn:o.b}); const p=net.peers[o.id]; startRace({seed:o.seed,cls:o.cls,list,me:host?2:3,mate:host?3:2,mateId:o.id,mode:'vs',bets:[]}); }
function invite(id){ if(lateNet()) return toast('天快黑了，明天再比吧'); const o=net.peers[id]; if(!o||!S.horses[o.n]) return; sendOp(id,{a:'vs',f:net.id,n:S.cur}); closePanel(); toast(`已邀請${o.n}，等他答應`); }
function raceOp(o){
  if(o.a=='vs'){ if(S.map!='derby'||panel||race||fade||!myHorse()||lateNet()){ sendOp(o.f,{a:'vsno',n:S.cur}); return true; } inviteFrom=o; sfx('bell'); openPanel('vs'); return true; }
  if(o.a=='vsno'){ toast(`${o.n}現在不方便比賽`); return true; }
  if(o.a=='vsok'){ if(race||S.map!='derby') return true; vsRace({...o,a:o.h,id:o.f},true); return true; } return false; }
function acceptVs(){ const o=inviteFrom; inviteFrom=null; if(!o||!net.peers[o.f]) return closePanel(); const q={seed:(Math.random()*1e9)|0,cls:Math.min(hLv(S.horses[o.n]),hLv(myHorse())),a:o.n,b:S.cur}; sendOp(o.f,{seed:q.seed,cls:q.cls,b:q.b,f:net.id,h:o.n,a:'vsok'}); vsRace({...q,id:o.f},false); }
const vsPanel=()=>wrap('賽馬邀請',`<p>${esc(inviteFrom?.n||'')}想和你比一場賽馬，要接受嗎？</p><div class="foot"><button class="big" data-hz="yes">接受</button><button class="big alt" data-hz="no">現在不要</button></div>`);

// ---- 比賽進行
function raceStep(dt){ const R=race; if(!R||panel!='race') return; if(R.cd>0){ const w=Math.ceil(R.cd); R.cd-=dt; if(R.cd<=0) sfx('gun'); else if(Math.ceil(R.cd)!=w&&w<=4) sfx('bell'); return drawRace(R); }
  R.acc+=dt; const me=R.hs[R.me];
  while(R.acc>=1/60){ R.acc-=1/60; advance(R,1/60); if(me){ const ah=R.hs.filter(e=>e!=me&&!e.mate&&e.ln==me.ln&&e.x>me.x&&e.x-me.x<44&&!e.ft).sort((a,b)=>a.x-b.x)[0]; me.cap=ah&&me.air<=0?Math.max(40,ah.v+(ah.x-me.x-36)*3):0; me.draft=!!ah; const f=me.ft; stepHorse(me,1/60,R.H,R.k.run,R.k.jump); R.k.jump=0; if(!f&&me.x>=RL){ me.ft=R.t-(me.x-RL)/Math.max(20,me.v); sfx('win'); } } }
  if(R.mode=='vs'){ const m=R.hs[R.mate], p=net.peers[m.mate]; if(p&&p.qs==R.seed){ m.ok=1; const nx=p.qx||0; if(m.seen!=nx){ m.seen=nx; m.px=nx; m.v=p.qv||0; } else m.px+=m.v*dt; m.x+=(m.px-m.x)*Math.min(1,dt*10); m.ln=clamp(p.ql|0,0,5); m.ly+=(m.ln-m.ly)*Math.min(1,dt*9); if(p.qa&&!m.pa) m.air=.5; else if(m.air>0) m.air-=dt; m.pa=p.qa; if(p.qf) m.ft=p.qf; } else if(!p||m.ok||R.t>6) m.gone=1; }
  if(me?.ev){ const x=me.x,y=me.ly; if(me.ev=='hit'){ sfx('ouch'); R.shake=.3; R.fxs.push({t:0,s:'撞到了',c:'#ff8a78',x,y}); } else { sfx('get'); R.fxs.push({t:0,s:'漂亮！',c:'#ffe48a',x,y}); } me.ev=0; }
  const foc=me||rankOf(R)[0]; if((R.hoof=(R.hoof||0)-dt)<0&&foc.air<=0&&!foc.ft){ R.hoof=foc.go?.13:.2; sfx('hoof',Math.random()*3); }
  for(const f of [...R.fxs]) if((f.t+=dt)>.9) R.fxs.splice(R.fxs.indexOf(f),1); if(R.shake>0) R.shake-=dt;
  drawRace(R);
  const left=R.hs.filter(e=>!e.ft&&!e.gone); if(me?me.ft&&(R.t>me.ft+2.6)&&(R.mode!='vs'||R.hs[R.mate].ft||R.hs[R.mate].gone||R.t>me.ft+25):!left.length||R.t>70) endRace(); }
function finishSim(R){ let n=0; while(R.hs.some(e=>!e.ft&&!e.me&&!e.mate)&&n++<6000) advance(R,1/60); }
function endRace(quit){ const R=race; if(!R) return; race=null; const me=R.hs[R.me], h=myHorse(); finishSim(R); if(me&&!me.ft) me.quit=1; const rk=rankOf(R).sort((a,b)=>(a.quit||a.gone&&!a.ft?1:0)-(b.quit||b.gone&&!b.ft?1:0)); const o={rk,mode:R.mode,cls:R.cls,win:0,cost:R.cost||0,prize:0,me,quit:!!me?.quit}; lastRace=o;
  if(R.mode=='day'){ const w=R.hs.indexOf(rk[0]), n=R.bets[w]||0; if(n){ o.win=Math.round(n*TK*R.od[w]); S.coins+=o.win; const b=S.bets[S.cur]; S.bets={...S.bets,[S.cur]:{i:b.i,o:b.o+o.win}}; } }
  if(me&&me.ft&&h){ const p=rk.indexOf(me), nh={...h}; o.pos=p+1; const k='b'+R.cls; if(!nh[k]||me.ft<nh[k]){ o.rec=1; nh[k]=Math.round(me.ft*100)/100; } if(nh.tr!=S.day&&(nh.sp||0)<10){ nh.tr=S.day; nh.sp=(nh.sp||0)+1; o.up=1; }
    if(R.mode=='day'){ o.prize=PRIZE[R.cls][p]||0; S.coins+=o.prize; if(p==0){ const c='cup'+R.cls; if(!nh['w'+R.cls]){ nh['w'+R.cls]=1; S.furn[c]=(S.furn[c]||0)+1; o.cup=c; } if(hLv(nh)==R.cls&&R.cls<2){ nh.lv=R.cls+1; o.open=CLS[R.cls+1]; } glowUp(2); } }
    S.horses={...S.horses,[S.cur]:nh}; bump('race'); if(p==0){ bump('racewin'); } }
  raceEnd=clock; save(); hud(); if(quit===2){ if(o.win) toast(`馬券猜中了，領回 ${o.win} 元`); return; } panel='raced'; draw(); $('modal').classList.add('on'); sfx(o.win||o.pos==1?'grand':'win'); if(o.win||o.pos==1) confetti(70); }
function racedPanel(){ const o=lastRace; if(!o) return wrap('比賽結果',''); return wrap(o.quit?'這場棄權了':o.pos?`第 ${o.pos} 名！`:`${esc(o.rk[0].n)}獲勝！`,`<ol class="rk">${o.rk.map((e,i)=>`<li class="${e==o.me?'me':''}"><b>${i+1}</b>${ic('hi'+e.c,1)}<span>${esc(e.n)}${e.rn?`（${esc(e.rn)}）`:''}</span><em>${e.ft?e.ft.toFixed(2)+' 秒':'棄權'}</em></li>`).join('')}</ol>
  ${o.rec?'<p><b class="rec">個人最佳時間！</b></p>':''}${o.up?'<p class="sub">今天的練習完成，速度 +1</p>':''}${o.prize?`<p><b>獎金 ${o.prize} 元</b></p>`:''}${o.cup?`<p>${ic(o.cup,2)} <b>得到${FURN[o.cup].name}，可以拿去布置</b></p>`:''}${o.open?`<p><b>可以參加${o.open}了！</b></p>`:''}
  ${o.cost?`<div class="up"><b>馬券：花了 ${o.cost} 元，${o.win?`領回 ${o.win} 元`:'這次沒有猜中'}</b><p class="sub">${o.win?`${o.win} − ${o.cost} = ${o.win-o.cost} 元`:''}</p></div>`:''}${o.me?.hits?`<p class="sub">撞到 ${o.me.hits} 個柵欄。快到柵欄前再跳，會更順。</p>`:''}
  <div class="foot">${o.mode=='train'?`<button class="big" data-hz="train:${o.cls}">再跑一次</button>`:o.mode=='day'&&racesDone()<3?'<button class="big" data-hz="booth">下一場</button>':''}<button class="big alt" data-close>離開</button></div>`); }
const racePanel=()=>`<div class="ck rc"><canvas id="rcv" width="664" height="372" aria-label="賽馬畫面"></canvas><div class="rbtn">${race?.me>=0?'<button data-rk="up">內圈 ▲</button><button data-rk="down">外圈 ▼</button><button data-rk="jump">跳</button><button data-rk="run">衝刺</button>':''}<button data-hz="quit" class="q">${race?.me>=0?'棄權':'跳到結果'}</button></div><p class="sub">${race?.me>=0?'上下鍵換跑道，按住右鍵衝刺，空白鍵跳過柵欄':'正在比賽，看看誰會贏'}</p></div>`;
function laneMove(d){ const R=race, e=R?.hs[R.me]; if(!e||R.cd>0||e.ft) return; const n=clamp(e.ln+d,0,5); if(n==e.ln) return; if(R.hs.some(o=>o!=e&&!o.mate&&!o.ft&&o.ln==n&&Math.abs(o.x-e.x)<34)){ R.fxs.push({t:.3,s:'旁邊有馬',c:'#fff',x:e.x,y:e.ly}); return; } e.ln=n; }
function rk(k,on){ if(!race) return; if(k=='run') race.k.run=on; else if(on){ if(k=='jump'){ if(race.cd<=0) race.k.jump=1; } else laneMove(k=='up'?-1:1); } }
const RKEY={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowRight:'run',KeyD:'run',ShiftLeft:'run',Space:'jump',Enter:'jump'};
function raceKey(e){ if(e.code=='Escape') return endRace(); const k=RKEY[e.code]; if(k){ e.preventDefault(); if(!e.repeat) rk(k,true); } }
addEventListener('keyup',e=>{ if(RKEY[e.code]=='run') rk('run',false); }); addEventListener('blur',()=>rk('run',false));
document.addEventListener('pointerdown',e=>{ const b=e.target.closest?.('[data-rk]'); if(b){ e.preventDefault(); rk(b.dataset.rk,true); } }); for(const t of ['pointerup','pointercancel']) document.addEventListener(t,()=>rk('run',false));

function hSide(x,c,X,Y,f,rider){ const a=ATLAS['hs'+c]; x.drawImage(img,a[0]+f*48,a[1],48,35,Math.round(X),Math.round(Y),48,35); if(rider){ const b=ATLAS[rider]; x.drawImage(img,b[0],b[1]+4,16,18,Math.round(X+14),Math.round(Y-9),16,18); x.drawImage(img,a[0]+f*48+17,a[1]+11,9,5,Math.round(X+17),Math.round(Y+11),9,5); } }
function drawRace(R){ const e=$('rcv'); if(!e) return; const x=e.getContext('2d'), W=332, H=186, me=R.hs[R.me], rank=rankOf(R), foc=me||rank[0], old=cx; x.imageSmoothingEnabled=false; x.setTransform(2,0,0,2,0,0);
  const goal=clamp(foc.x-(me?96:190),-60,RL-190); R.cam+=(goal-R.cam)*(R.cd>0?1:.14); const C=Math.round(R.cam), sk=R.shake>0&&!calm?Math.sin(clock*70)*1.5:0; x.fillStyle='#8fcdf0'; x.fillRect(0,0,W,40); x.fillStyle='#ffffffcc'; for(let i=0;i<5;i++){ const q=((i*110-C*.08)%520+520)%520-70; x.beginPath(); x.ellipse(q,12+i%2*9,26,5,0,0,7); x.fill(); }
  x.fillStyle='#6fae6a'; for(let i=0;i<8;i++){ const q=((i*70-C*.2)%560+560)%560-90; x.beginPath(); x.ellipse(q,42,56,18,0,0,7); x.fill(); }
  for(let s=0;s<4;s++){ const q=300+s*980-C*.75; if(q>W||q<-240) continue; x.fillStyle='#7c4a3a'; x.fillRect(q,24,220,24); x.fillStyle='#d9372f'; x.fillRect(q-4,18,228,6); x.fillStyle='#fff3dc'; for(let i=0;i<19;i++) x.fillRect(q-4+i*12,18,6,6); for(let i=0;i<54;i++){ const a=q+4+i%27*8, b=28+(i>26?10:0)+Math.abs(Math.sin(clock*5+i*1.7))*-2; x.fillStyle=['#ffd9b3','#e8b088','#f6c9a0'][i%3]; x.fillRect(a,b,4,4); x.fillStyle=['#4b7fe0','#e8502e','#ffc83c','#6cc04a','#7a4fc0'][i%5]; x.fillRect(a-1,b+4,6,4); } }
  x.save(); x.translate(sk,0); x.fillStyle='#79bd5c'; x.fillRect(-4,46,W+8,H); const top=62, lh=18; x.fillStyle='#c9905c'; x.fillRect(-4,top-3,W+8,lh*6+6); for(const [a,b] of BENDS){ const p=a-C,q=b-C; if(q<0||p>W) continue; x.fillStyle='#b97c4c'; x.fillRect(p,top-3,q-p,lh*6+6); x.fillStyle='rgba(255,243,168,.5)'; for(let u=p+20;u<q-10;u+=56) for(let l=0;l<2;l++){ x.beginPath(); x.moveTo(u,top+l*lh+13); x.lineTo(u+8,top+l*lh+4); x.lineTo(u+16,top+l*lh+13); x.lineTo(u+8,top+l*lh+9); x.fill(); } }
  x.fillStyle='rgba(90,50,30,.22)'; for(let i=0;i<60;i++){ const q=((i*97.3-C)%360+360)%360-14; x.fillRect(q,top+(i*41)%106,5,1); } x.fillStyle='rgba(255,255,255,.35)'; for(let l=1;l<6;l++) for(let q=-((C%24+24)%24);q<W;q+=24) x.fillRect(q,top+l*lh-1,10,1);
  for(const y of [top-10,top+lh*6+3]){ x.fillStyle='#fff'; x.fillRect(-4,y,W+8,2); x.fillStyle='#d8d2e0'; for(let q=-((C%30+30)%30);q<W;q+=30) x.fillRect(q,y,2,8); }
  for(const [u,n] of [[24,'起'],[RL,'終']]){ const q=u-C; if(q>-20&&q<W+20) for(let i=0;i<19;i++) for(let j=0;j<(n=='終'?2:1);j++){ x.fillStyle=n=='終'&&(i+j)%2?'#34325a':'#fff'; x.fillRect(q+j*6,top-3+i*6,6,6); } }
  for(let u=600;u<RL;u+=600){ const q=u-C; if(q>-30&&q<W){ x.fillStyle='#fff8ea'; x.fillRect(q,50,2,8); x.fillRect(q-10,44,22,9); cx=x; label(`${Math.round((RL-u)/3)}`,q+1,48.5,'#34325a',6); cx=old; } }
  const L=[]; for(const h of R.H){ const q=h-C; if(q>-20&&q<W+20) for(let l=0;l<6;l++) L.push([l+.45,()=>spr(x,'hurdle',Math.round(q-7),top+l*lh-1)]); }
  R.hs.forEach((o,i)=>{ const q=o.x-C-40; if(q<-60||q>W+20||o.gone&&!o.ft) return; L.push([o.ly+.5,()=>{ const y=top+o.ly*lh-17, up=o.air>0?Math.sin(clamp(o.air/.56,0,1)*Math.PI)*15:0, f=R.cd>0||o.v<8?4:o.air>0?0:Math.floor(o.x/15)%4; x.fillStyle='rgba(40,30,50,.28)'; x.beginPath(); x.ellipse(q+22,y+34,18-up*.4,3.2,0,0,7); x.fill(); const rd=o.me?'c'+me_c():o.mate?'c'+clamp(net.peers[o.mate]?.c|0,0,5):'n'+o.rc; x.save(); if(o.stun>0){ x.translate(q+22,y+20); x.rotate(Math.sin(clock*26)*.09); x.translate(-q-22,-y-20); } hSide(x,o.c,q,y-up,f,ATLAS[rd]?rd:'c0'); x.restore();
    if(o.go||o.boost>0){ x.fillStyle='rgba(255,255,255,.7)'; for(let k=0;k<3;k++) x.fillRect(q-8-((clock*90+k*13)%22),y+12+k*7,10,1); } if(o.tired>0){ x.fillStyle='#bfe8ff'; x.fillRect(q+40+Math.sin(clock*9)*2,y-2-up,2,3); }
    cx=x; const bt=R.bets[i]; if(!me||o.me||o.mate||bt) label((o.me?'▼ ':'')+(bt?'券 ':'')+o.n,q+24,y-14-up,o.me?'#ffe48a':o.mate?'#bfe8ff':bt?'#ffc83c':'#fff',7); cx=old; }]); });
  L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]()); cx=x; for(const f of R.fxs) label(f.s,f.x-C-14,top+f.y*lh-38-f.t*14,f.c,9); x.restore();
  // 上方賽程、名次、耐力
  x.fillStyle='rgba(52,50,90,.78)'; x.beginPath(); x.roundRect(6,4,W-12,12,5); x.fill(); x.fillStyle='#6d6884'; x.fillRect(14,9,W-34,2); for(const h of R.H){ x.fillStyle='#d9372f'; x.fillRect(14+h/RL*(W-34),7,1,6); } for(const o of [...rank].reverse()){ x.fillStyle=o.me?'#ffe48a':o.mate?'#7fd0ff':R.bets[R.hs.indexOf(o)]?'#ffc83c':'#fff'; const q=14+clamp(o.x/RL,0,1)*(W-34), s=o.me||o.mate?3.4:2.2; x.beginPath(); x.arc(q,10,s,0,7); x.fill(); } label('終',W-12,10,'#fff',7);
  if(me){ x.fillStyle='rgba(52,50,90,.85)'; x.beginPath(); x.roundRect(6,H-14,130,11,4); x.fill(); label('耐力',22,H-8,'#fff',7); x.fillStyle='#5a5770'; x.fillRect(38,H-11,92,5); x.fillStyle=me.tired>0?'#d9372f':me.sta<30?'#f58a2a':'#6cc04a'; x.fillRect(38,H-11,.92*me.sta,5); if(me.tired>0) label('喘口氣',84,H-19,'#ffb0a0',7); else if(me.draft) label('跟在後面，耐力恢復較快',68,H-19,'#c8f59a',7); label(`${rank.indexOf(me)+1} / 6`,W-26,H-10,'#ffe48a',13); if(inBend(me.x)) label('彎道，內圈比較快',W/2+30,H-9,'#fff3a8',8); }
  else label(`領先：${rank[0].n}`,W-50,H-9,'#ffe48a',9);
  if(R.cd>0) label(R.cd>3?'準備':Math.ceil(R.cd)+'',W/2,96,'#fff',R.cd>3?22:40); else if(R.t<.8) label('衝！',W/2,96,'#ffe48a',36); if(me?.ft) label(`${me.ft.toFixed(2)} 秒`,W/2,90,'#ffe48a',26); cx=old; }
const me_c=()=>clamp(me().c|0,0,5);

// ---- 馬廄：養馬和照顧
let newCoat=0;
function stablePanel(){ const h=myHorse(); if(!h) return wrap('馬廄',`${wallet()}<p>養一匹自己的馬。養熟了可以騎著到處走，也能參加比賽。</p><div class="slots">${COATS.map((n,i)=>`<button class="slot ${i==newCoat?'on':''}" data-hz="coat:${i}">${ic('hi'+i,1.6)}<b>${n}</b></button>`).join('')}</div><label class="nm">馬的名字<input id="hname" maxlength="6" value="${esc($('hname')?.value||'')}" placeholder="最多 6 個字"></label><button class="big" data-hz="adopt" ${S.coins>=HORSE?'':'disabled'}>${S.coins>=HORSE?`帶牠回家，${HORSE} 元`:'還差 '+(HORSE-S.coins)+' 元'}</button>`);
  const bar=(t,v,s)=>`<div class="row"><div class="g"><b>${t}　${v||0}/10</b>${pbar(v||0,10)}<small>${s}</small></div></div>`; return wrap(esc(h.n),`<div class="done">${ic('hi'+h.c,3)}</div>${bar('速度',h.sp,h.tr==S.day?'今天已經練習過了':'每天跑完一次比賽或練習，就會進步')}${bar('耐力',h.st,'每天餵一個作物，就會進步，最愛胡蘿蔔')}${bar('感情',h.love,'每天刷毛，就會更親近。撞到柵欄時恢復得更快')}
  <div class="foot"><button class="big" data-hz="brush" ${h.br==S.day?'disabled':''}>${h.br==S.day?'今天刷過毛了':'刷毛'}</button><button class="big" data-hz="feed" ${h.fed==S.day||!horseFood()?'disabled':''}>${h.fed==S.day?'今天吃飽了':horseFood()?`餵${ITEMS[horseFood()].name}`:'需要 1 個作物'}</button></div><button class="big alt" data-hz="ride" ${(h.love||0)>=2?'':'disabled'}>${(h.love||0)>=2?'騎馬出門（戶外按 H）':'再刷毛 '+(2-(h.love||0))+' 天，就能騎'}</button>`); }
function careHorse(k){ const h=myHorse(); if(!h) return; const n={...h}; if(k=='brush'){ if(h.br==S.day) return; n.br=S.day; n.love=Math.min(10,(h.love||0)+1); } else { const fk=horseFood(); if(h.fed==S.day||!fk) return; S.inv[fk]--; n.fed=S.day; n.st=Math.min(10,(h.st||0)+1); } S.horses={...S.horses,[S.cur]:n}; bump('hcare'); closePanel(); sfx('neigh'); for(let i=0;i<12;i++) parts.push({x:HX+rand(-18,18),y:8*T+rand(-20,0),vx:rand(-20,20),vy:rand(-46,-18),t:.8,col:k=='brush'?'#ff8aa0':'#f58a2a',g:0}); float('derby',HX,7*T-14,k=='brush'?'♥ 感情 +1':'耐力 +1','#ffe48a'); if(k=='brush'&&n.love==2) cheer({big:1,tag:'越來越熟了！',icon:ic('hi'+n.c,1.6),title:`可以騎${n.n}了`,sub:'在戶外按 H 或「騎馬」'}); save(); }
function adopt(){ if(myHorse()||S.coins<HORSE) return; const nm=cleanName($('hname')?.value||'').slice(0,6)||'小紅'; S.coins-=HORSE; S.horses={...S.horses,[S.cur]:{n:nm,c:newCoat,love:0,sp:0,st:0,lv:0}}; bump('horse'); closePanel(); sfx('neigh'); confetti(50); cheer({big:1,tag:'新夥伴！',icon:ic('hi'+newCoat,1.6),title:nm,sub:'每天刷毛、餵作物，牠會越來越厲害'}); save(); hud(); }
const horseFood=()=>S.inv.carrot>0?'carrot':CROP_KEYS.filter(k=>S.inv[k]>0).sort((a,b)=>ITEMS[a].base-ITEMS[b].base)[0];
const canRide=()=>(myHorse()?.love||0)>=2&&outside();
function toggleRide(){ if(P.trac) return tracOff(); if(tracNear()&&!fade&&!build){ P.bike=0; return tracOn(); } P.bike=0; if(P.ride){ P.ride=0; return sfx('roll'); } if(!canRide()||P.act||P.fish||P.sit||fade||build) return; P.ride=1; P.swing=0; sfx('neigh'); burst(S.x,S.y,'#e8d8b0',10); }
function rideStep(){ if(P.ride&&(P.trac||!canRide()||P.act||P.swing>0||P.roll||P.sit||P.fish||P.cast>0||build)) P.ride=0; const b=$('rideb'), v=!P.trac&&(!canRide()||!!build); if(b.hidden!=v) b.hidden=v; const t=P.trac?'下車':P.ride?'下馬':'騎馬'; if(b.dataset.t!=t){ b.dataset.t=t; b.innerHTML=`${t} <kbd>${P.trac?'R':'H'}</kbd>`; } }
function drawRider(c,pc,x,y,d,mv){ x=Math.round(x); y=Math.round(y); const bob=mv?Math.round(Math.sin(clock*18)):0, p=ATLAS['c'+pc], top=(X,Y)=>cx.drawImage(img,p[0]+d*96,p[1]+4,16,18,X-8,Y,16,18); shadow(x,y+1,d%2?9:17);
  if(d%2==0){ const a=ATLAS['hs'+c], f=mv?Math.floor(clock*11)%4:4; cx.save(); cx.translate(x,y); if(d==2) cx.scale(-1,1); cx.drawImage(img,a[0]+f*48,a[1],48,35,-22,-32,48,35); cx.restore(); top(x,y-41+bob); cx.save(); cx.translate(x,y); if(d==2) cx.scale(-1,1); cx.drawImage(img,a[0]+f*48+17,a[1]+11,9,5,-5,-21,9,5); cx.restore(); return; }
  const a=ATLAS['hf'+c], f=mv?Math.floor(clock*9)%2:0; if(d==3){ top(x,y-42+bob); cx.drawImage(img,a[0]+f*20,a[1],20,33,x-10,y-31,20,33); } else { cx.drawImage(img,a[0]+40+f*20,a[1],20,33,x-10,y-31,20,33); top(x,y-39+bob); } }

// ---- 賽馬場地圖
const HX=12.4*T;
function buildDerby(){ const m=maps.derby=makeMap(44,26), r=rng(41); m.rect(0,8,44,2,m.dirt); m.rect(21,10,2,3,m.dirt); m.rect(6,12,32,3,m.dirt); m.rect(6,20,32,3,m.dirt); m.rect(6,12,3,11,m.dirt); m.rect(35,12,3,11,m.dirt); border(m,r,1,1);
  m.objs.push({s:'stable',x:4*T-2,y:8*T-84,f:8*T-6}); m.rect(4,5,6,2,m.solid); m.objs.push({s:'booth',x:19*T-2,y:8*T-64,f:8*T-6}); m.rect(19,5,4,2,m.solid); for(const [s,x,y] of [['bush',16,7],['bush',25,7],['flower0',14,17],['flower3',27,18],['flower1',20,16],['bush',30,17],['flower2',12,18]]) m.objs.push({s,x:x*T,y:y*T,f:y*T+13}); for(const x of [15,27]) for(const y of [12,13,14]) { m.objs.push({s:'hurdle',x:x*T,y:y*T-4,f:y*T+13}); }
  paint(m,9); const c=m.ground.getContext('2d'), rail=(x,y,w,h)=>{ c.fillStyle='rgba(40,60,40,.25)'; c.fillRect(x,y+5,w,2); c.fillRect(x,y+h+5,w,2); c.fillStyle='#fff'; c.fillRect(x,y,w,2); c.fillRect(x,y+h,w,2); c.fillRect(x,y,2,h); c.fillRect(x+w-2,y,2,h+2); for(let a=x;a<=x+w-2;a+=16){ c.fillRect(a,y,2,6); c.fillRect(a,y+h,2,6); } }; rail(9*T+4,15*T+4,26*T-8,5*T-10); for(let i=0;i<8;i++) for(let j=0;j<2;j++){ c.fillStyle=(i+j)%2?'#34325a':'#fff'; c.fillRect(31*T+j*6,12*T+i*6,6,6); }
  m.spots.push({id:'stable',t:'到馬廄',x:7*T,y:8*T,r:34},{id:'booth',t:'到售票亭',x:21*T,y:8*T,r:30}); }
function drawDerbyObjs(L){ const h=myHorse(); if(h&&!P.ride) L.push([8*T,()=>{ const a=ATLAS['hs'+h.c]; shadow(HX,8*T,16); cx.drawImage(img,a[0]+192,a[1],48,35,HX-22,8*T-33+(Math.sin(clock*2)>.6?1:0),48,35); label(h.n,HX,8*T-42,'#fff',7,'#34325acc'); }]);
  [[14,18.6,2],[24,19,4],[30,16.6,0]].forEach(([x,y,c],i)=>L.push([y*T,()=>{ const a=ATLAS['hs'+c], q=Math.sin(clock*.35+i*2), mv=Math.abs(Math.cos(clock*.35+i*2))>.5, X=x*T+q*26, fl=Math.cos(clock*.35+i*2)<0; shadow(X,y*T,15); cx.save(); cx.translate(Math.round(X),Math.round(y*T)); if(fl) cx.scale(-1,1); cx.drawImage(img,a[0]+(mv?[1,3][Math.floor(clock*4)%2]:4)*48,a[1],48,35,-22,-33,48,35); cx.restore(); }]));
  L.push([8*T-7,()=>{ person(3,21*T,7*T+2,3,0,0,'n'); }]); }
const derbyTags=tag=>{ tag('馬廄',7*T,3.1*T); tag(raceDay()?'賽馬大會，今天開賽！':'售票亭',21*T,3.3*T); tag('鄰居小路 ▶',41*T,6.6*T); tag('◀ 海邊',2.6*T,6.6*T); };
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-hz]'); if(!b||b.disabled) return; const [k,a,c]=b.dataset.hz.split(':'); if(k=='mode') enterMode(a=='run'); else if(k=='tk'&&rb){ const n=(rb.t[a]||0)+ +c; if(n<0||+c>0&&(tkN()>=TKMAX||S.coins<(tkN()+1)*TK)) return; rb.t[a]=n; if(!n) delete rb.t[a]; sfx('coin'); draw(); } else if(k=='go') goRace(); else if(k=='train') trainRace(+a); else if(k=='booth') openBooth(); else if(k=='quit') endRace(); else if(k=='coat'){ newCoat=+a; draw(); } else if(k=='adopt') adopt(); else if(k=='brush'||k=='feed') careHorse(k); else if(k=='ride'){ closePanel(); toggleRide(); } else if(k=='invite') invite(a); else if(k=='yes') acceptVs(); else if(k=='no'){ if(inviteFrom) sendOp(inviteFrom.f,{a:'vsno',n:S.cur}); inviteFrom=null; closePanel(); } });
