// ===== 雙機連線 =====
// 村莊狀態存在 rooms/房號/state。金幣、庫存這類數字用「加減」同步，兩台同時賺錢也不會互相蓋掉。
// 線上資歷最久的一台負責時間、作物和換日（leader）；人在小鎮的那台負責客人（owner）。
const LOCAL_KEYS=new Set(['map','x','y','hp','sel','cur','bag','ring','starDay','den','nbIn','buf','mp','el','wp','mf']);
const LIST_KEYS=new Set(['plots','hens','eggs','shelf','trees','orders','rings','decor','goals']);
const INC=/^(coins$|gh\/u$|hg\/u$|trk2\/(s\/|[nm]$)|mach\/[^/]+\/([io]\/|n$)|glow$|poured$|inv\/|seeds\/|furn\/|hop\/|trn\/(load\/|[nm]$)|rst\/(n|mny)$|big\/\d\/g\/|sp\/g\/|tr\/g\/|bs\/|fl\/c$|sap\/|stat\/(?!learn_)|love\/|today\/(sales\/|k\/|buy$|invest$|kills$|harvest$|gather$|orders$|miss$|tips$)|players\/[^/]+\/(kills|crops|sold|days|xp)$)/;
const net={on:false,leader:false,owner:false,peers:{},base:{},id:Math.random().toString(36).slice(2,10),sleep:false,status:'',code:''};
const APP_VER=33; // 存檔內容有新增時加 1，舊版的電腦會被擋下來，避免蓋掉新資料
const others=()=>Object.entries(net.peers).filter(([id])=>id!=net.id).map(([id,p])=>({id,...p}));
const cleanName=n=>n.replace(/[.#$\[\]\/]/g,'').trim();

function flatten(st){ const o={}; const walk=(v,p)=>{ if(v===null||v===undefined||v===''||typeof v=='number'&&!isFinite(v)) return; if(typeof v=='object'){ for(const k in v) walk(v[k],p?p+'/'+k:k); return; } o[p]=v; };
  for(const k in st) if(!LOCAL_KEYS.has(k)&&k!='t') walk(st[k],k);
  for(const k in o) if(/^plots\/\d+\/p$/.test(k)) o[k]=Math.floor(o[k]/5)*5; // 生長進度不用每一格都傳
  if(net.leader) o.t=Math.floor(st.t); else if('t' in net.base) o.t=net.base.t; return o; }
function buildKey(K,flat){ // 由攤平的資料組回 S[K]
  if(K in flat) return flat[K];
  const root={}; let any=false; for(const p in flat){ if(!p.startsWith(K+'/')) continue; any=true; const s=p.split('/'); let o=root; for(let i=1;i<s.length-1;i++) o=o[s[i]]??(o[s[i]]={}); o[s[s.length-1]]=flat[p]; }
  if(K=='plots') return Array.from({length:PLOT_MAX},(_,i)=>Object.assign(blankPlot(),root[i]));
  if(K=='trees') return [0,1,2,3].map(i=>root[i]?{got:0,...root[i]}:null);
  if(K=='orders') return any?Object.values(root).map(o=>({done:0,need:{},...o})):null;
  if(K=='shelf'||K=='eggs'){ const a=[]; for(const i in root) a[i]=root[i]; for(let i=0;i<a.length;i++) a[i]??=K=='eggs'?0:null; return a; }
  if(LIST_KEYS.has(K)) return Object.values(root);
  if(K=='offers'){ if(!any) return null; for(const k in root) root[k]=Object.values(root[k]).map(o=>Object.values(o)); return root; }
  if(K=='today'){ const n=newDay(); for(const k in root) n[k]=root[k]; for(const k in n.sales) n.sales[k]={n:0,rev:0,cost:0,...n.sales[k]}; return n; }
  if(K=='players'){ for(const k in root) root[k]={c:0,kills:0,crops:0,sold:0,days:0,...root[k]}; return root; }
  if(K=='price'){ for(const k in ITEMS) root[k]??=ITEMS[k].base; return root; }
  if(K=='up') return {hoe:0,can:0,sword:0,bag:0,field:0,water:0,wand:0,rod:0,sickle:0,pot:0,tractor:0,pick:0,xbow:0,flint:0,rev:0,rifle:0,coil:0,laser:0,radar:0,...root};
  if(K=='bounty') return any?{done:0,...root}:null;
  const f=net.fresh[K]; return any?root:(f&&typeof f=='object'?(Array.isArray(f)?[]:{}):f??null);
}
function pushState(){ if(!net.on||!net.ready) return; const cur=flatten(S), up={}; let n=0;
  for(const p in cur) if(cur[p]!==net.base[p]){ const b=net.base[p]; up[p]=INC.test(p)&&typeof cur[p]=='number'?firebase.database.ServerValue.increment(cur[p]-(b||0)):cur[p]; n++; }
  for(const p in net.base) if(!(p in cur)){ up[p]=null; n++; }
  if(!n) return; for(const p in up) if(up[p]===null) for(const q in up) if(q.startsWith(p+'/')){ delete up[p]; break; } // 同一次更新不能同時改上下層
  net.base=cur; net.root.child('state').update(up).catch(e=>netStatus('無法寫入：'+e.code)); }
function onState(val){ if(!val){ return; } const inc={}, walk=(v,p)=>{ if(v===null||v===undefined) return; if(typeof v=='object'){ for(const k in v) walk(v[k],p?p+'/'+k:k); return; } inc[p]=v; }; walk(val,'');
  if(!net.ready) return; const cur=flatten(S), touched=new Set(), merged={...inc};
  for(const p of new Set([...Object.keys(cur),...Object.keys(net.base)])){ if(cur[p]===net.base[p]) continue; // 本機還沒送出的變更
    if(!(p in cur)) delete merged[p]; else if(INC.test(p)&&typeof cur[p]=='number') merged[p]=(inc[p]||0)+cur[p]-(net.base[p]||0); else merged[p]=cur[p]; }
  for(const p in merged) if(merged[p]!==cur[p]) touched.add(p.split('/')[0]); for(const p in cur) if(!(p in merged)) touched.add(p.split('/')[0]);
  net.base=inc; if(touched.size) applyKeys(touched,merged); }
function applyKeys(keys,flat){ const old={day:S.day,shop:S.shop,decor:S.decor.length,night:S.night,quest:S.quest,plots:S.plots,proj:{...S.proj},coop:S.coop,tree:treeLv(),goals:S.goals,ach:{...S.ach},nb:{...S.nb},mt:S.mt||0,giant:S.giant,camp:S.camp||0,filt:filtN(),fac:facAll().length,tech:{...S.tech}};
  for(const K of keys){ if(LOCAL_KEYS.has(K)) continue; if(K=='t'){ if(!net.leader&&Math.abs(S.t-flat.t)>1.5) S.t=flat.t; continue; }
    const v=buildKey(K,flat); if(K=='plots') v.forEach((p,i)=>{ const o=old.plots[i]; if(o&&o.c==p.c&&o.g==p.g) p.p=Math.max(p.p,o.p); else if(o&&o.c&&o.c==p.c&&p.g>o.g) FX[i]=.35; if(o&&(o.till!=p.till||o.w!=p.w||o.c!=p.c)) FX[i]=.35; }); S[K]=v; }
  if(S.shop!=old.shop||S.decor.length!=old.decor){ refreshVillage(); buildRoom('store'); if(S.shop!=old.shop){ customers.length=0; toast(`${SHOP[S.shop].name}開張了！`); sfx('win'); } }
  for(const p of PROJECTS) if(S.proj[p.id]&&!old.proj[p.id]){ toast(`${p.name}蓋好了！`); sfx('win'); }
  if(keys.has('deco')&&started) setTimeout(()=>{ const n=facAll().length; if(n>old.fac) toast('夥伴在開拓區蓋了新設施'); },0); if(keys.has('tech')&&started) for(const k in S.tech) if(!old.tech[k]&&TECH[k]) cheer({tag:'夥伴完成研究！',icon:ic(TECH[k].i,2.6),title:TECH[k].n,sub:TECH[k].t}); if(keys.has('deco')||keys.has('dens')||keys.has('rub')){ if(S.map=='den'&&keys.has('dens')) buildRoom('den'); refreshDeco(); }
  if(['psh','pbk','alc','pcb'].some(k=>keys.has(k))&&ALG.on()) ALG.sync(); if(['mt','giant','mchest','flags','camp','sno','nb'].some(k=>keys.has(k))){ if((S.mt||0)>old.mt&&started) gateOpened(S.mt-1); else refreshMount(); if(S.giant&&!old.giant&&started){ const i=mountE.findIndex(e=>e.k=='boss3'); if(i>=0) mountE.splice(i,1); cheer({big:1,tag:'雪山巨人認輸了！',icon:mobPic('boss3',60),title:'山頂可以上去了',sub:'快去插上自己的旗子'}); } }
  if(keys.has('nb')&&started) for(const id in S.nb) if(S.nb[id]!=old.nb[id]) cheer({tag:S.nb[id]==2?'搬進來了！':'新鄰居！',icon:face(NB[id].c,2,'n'),title:NB[id].name,sub:S.nb[id]==2?'到鄰居小路拜訪他吧':'到鄰居小路幫他蓋房子'});
  if(filtN()>old.filt&&started) cheer({tag:'夥伴蓋好了！',icon:ic('filt',1.4),title:'海水過濾裝置',sub:'到海邊看看吧'});
  if(S.coop&&!old.coop) toast('農場的雞舍蓋好了！');
  if(S.quest>old.quest&&started){ cheer({tag:'目標完成',icon:gl(3),title:QUESTS[S.quest-1]?.t||'做得好',sub:'微光 +1，15 元'}); }
  if(S.day!=old.day) onNewDay(); else if(S.night==S.day&&!ended&&started) endDay(true);
  netJoy(old); if(net.leader) checkQuest(); if(started) hud(); if(panel=='end'||panel=='board') draw(); if(keys.has('inv')||keys.has('orders')) mergeSync(); }
function onNewDay(){ net.sleep=false; ended=false; paintSeason(); fillForest(); if(!started) return; wake(); if(panel=='end'||panel=='wait'){ panel=null; $('modal').classList.remove('on'); } morning(); }

// ---- 夥伴的位置
let poseT=0, lastPose='', custT=0, stateT=0;
function pose(){ let f=-1; if(P.sit) f=7; else if(P.act) f=P.act.k=='harvest'||P.act.k=='lift'?2:P.act.k=='clear'?0:4; else if(P.swing>0||P.fish) f=4; else if(P.roll) f=1;
  return {n:S.cur,c:me().c,m:S.map,fl:S.map=='mine'?maps.mine.floor:0,r:S.map=='den'?S.den:S.map=='nbh'?S.nbIn:'',x:Math.round(S.x),y:Math.round(S.y),d:P.dir,mv:P.moving?1:0,f,h:P.hold&&!P.hold.startsWith('ring')?P.hold:'',hp:Math.max(0,Math.round(S.hp/maxHp()*100)),z:net.sleep?1:0,rd:P.ride?(myHorse()?.c||0)+1:0,bk:P.bike||0,tr:P.trac?tracMode=='sow'?1:2:0,ia:idleNow()?1:0,pz:pFlags(),...(E=>E?{qs:race.seed,qx:Math.round(E.x),ql:E.ln,qv:Math.round(E.v),qa:E.air>0?1:0,qf:E.ft?Math.round(E.ft*100)/100:0}:{qs:0,qx:0,ql:0,qv:0,qa:0,qf:0})(race&&race.mode=='vs'&&race.hs[race.me]),v:document.hidden?0:1}; }
function elect(){ const list=Object.entries(net.peers).filter(([,p])=>p.j).sort((a,b)=>(b[1].v-a[1].v)||(a[1].j-b[1].j)||(a[0]<b[0]?-1:1)), first=list[0]?.[0], was=net.owner;
  if(first==net.id&&!net.leader){ net.leader=true; } else if(first!=net.id) net.leader=false;
  const shop=list.find(([,p])=>p.v&&(p.m=='town'||p.m=='store')); net.ownerId=(shop||list[0]||[net.id])[0]; net.owner=net.ownerId==net.id;
  if(was&&!net.owner){ customers.forEach(c=>{ if(c.buy) finish(c,c.buy,0); }); } if(was!=net.owner) customers.length=0; }
function onPeers(v){ const old=net.peers; net.peers=v||{}; for(const id in net.peers){ const p=net.peers[id], o=old[id]; if(id==net.id) continue; p.rx=o&&o.m==p.m?o.rx:p.x; p.ry=o&&o.m==p.m?o.ry:p.y; p.w=o?.w||0; if(!o&&started&&p.n) toast(`${p.n} 加入村莊了！`);
    if(p.say&&p.sayId!=o?.sayId&&started&&o){ toast(`${p.n}：${p.say}`); sfx('bell'); } }
  for(const id in old) if(!net.peers[id]&&id!=net.id&&started&&old[id].n) toast(`${old[id].n} 離開了，村莊會繼續運作`);
  elect(); const o=others()[0]; $('mate').hidden=!o||!started; if(o) $('mate').innerHTML=`<b>${esc(o.n||'夥伴')}</b> ${{farm:'在農場',town:'在小鎮',forest:'在森林',mine:`礦坑第 ${o.fl|0} 層`,home:'在家',store:'顧店中',den:'在房間',lane:'在鄰居小路',land:'在開拓區',gh:'在溫室',sky:'在浮空島',resto:'在餐廳',beach:'在海邊',derby:o.qs?'比賽中':'在賽馬場',nbh:'在鄰居家',wares:'在家具店',mount:`在雲頂山 ${alt(o.y||0)} 公尺`}[o.m]||'在室內'}${o.z?'・睡覺中':o.m=='forest'||o.m=='mine'||o.m=='mount'?`・體力 ${o.hp|0}%`:''}${others().length>1?`，還有 ${others().length-1} 人`:''}`;
  for(const o of others()) if(o.z&&!old[o.id]?.z&&old[o.id]&&started&&!net.sleep&&!ended){ toast(`${o.n} 上床了，你也上床就會天亮`); sfx('bell'); }
  if(net.leader&&net.sleep) trySleep(); }
function drawPeers(L){ for(const o of others()){ const p=net.peers[o.id]; if(!p.n||p.m!=S.map||p.m=='mine'||p.m=='den'&&p.r!=S.den||p.m=='nbh'&&p.r!=S.nbIn) continue; const c=clamp(p.c|0,0,5), k=.22; p.rx+=(p.x-p.rx)*k; p.ry+=(p.y-p.ry)*k; p.w+=.16;
    L.push([p.ry,()=>{ const pz=String(p.pz||''); if(pz.includes('c')&&!(p.tr>0||p.bk>0||p.rd>0)){ drawRcat(p.rx,p.ry,clamp(p.d|0,0,3),p.mv); return label(String(p.n).slice(0,8),p.rx,p.ry-46,'#bfe8ff',7); } if(p.tr>0){ drawTrac(p.rx,p.ry,clamp(p.d|0,0,3),p.mv,p.tr==1?'sow':'cut',c); return label(String(p.n).slice(0,8),p.rx,p.ry-46,'#bfe8ff',7); } if(p.bk>0&&BIKES[p.bk]){ drawBike(p.bk,c,p.rx,p.ry,clamp(p.d|0,0,3),p.mv); return label(String(p.n).slice(0,8),p.rx,p.ry-44,'#bfe8ff',7); } if(p.rd>0){ drawRider(clamp(p.rd-1,0,5),c,p.rx,p.ry,clamp(p.d|0,0,3),p.mv); return label(String(p.n).slice(0,8),p.rx,p.ry-48,'#bfe8ff',7); } const sm=pz.includes('s'); if(sm){ cx.save(); cx.translate(p.rx,p.ry); cx.scale(.55,.55); cx.translate(-p.rx,-p.ry); } shadow(p.rx,p.ry+2,6); const d=clamp(p.d|0,0,3), f=p.f|0; if(f==7) seated(c,p.rx,p.ry); else if(f>=0&&f<6){ const a=ATLAS['a'+c]; cx.drawImage(img,a[0]+((f==2?3:d)*6+f)*16,a[1],16,32,Math.round(p.rx-8),Math.round(p.ry-28),16,32); if(p.h&&ATLAS['i_'+p.h]) itSpr(p.h,p.rx,p.ry-30); } else person(c,p.rx,p.ry,d,p.w,p.mv||Math.hypot(p.x-p.rx,p.y-p.ry)>2); if(sm) cx.restore(); label(String(p.n).slice(0,8),p.rx,p.ry-(sm?24:f==2?52:35),'#bfe8ff',7); }]); } }

// ---- 客人快照：不負責客人的那台只顯示
const custSnap=()=>customers.map((c,i)=>({i:c.nid||(c.nid=Math.floor(Math.random()*1e9)),c:c.c,m:c.map,x:Math.round(c.x),y:Math.round(c.y),d:c.d,mv:c.mv?1:0,s:c.say||'',b:c.buy?c.buy.k:'',q:c.inLine?1:0,v:c.vip?1:0}));
function onCust(v){ if(net.owner||!v||v.o!=net.ownerId) return; const l=Object.values(v.l||{}), old=Object.fromEntries(customers.map(c=>[c.nid,c])); customers.length=0;
  for(const r of l){ const o=old[r.i]; if(!ATLAS['n'+r.c]) continue; customers.push({nid:r.i,c:r.c,map:r.m,tx:r.x,ty:r.y,x:o&&o.map==r.m?o.x:r.x,y:o&&o.map==r.m?o.y:r.y,d:clamp(r.d|0,0,3),mv:r.mv,w:o?.w||0,say:r.s||null,buy:r.b&&ATLAS['i_'+r.b]?{k:r.b}:null,inLine:r.q,vip:r.v}); } }
function puppets(dt){ for(const c of customers){ c.x+=(c.tx-c.x)*Math.min(1,dt*9); c.y+=(c.ty-c.y)*Math.min(1,dt*9); c.w+=dt*9; } }
const sendOp=(to,o)=>net.root.child('live/ops').push({to,...o});
function onOp(s){ const o=s.val(); if(!o||o.to!=net.id) return; s.ref.remove(); if(raceOp(o)) return; if(o.a=='hyp'){ if(typeof o.n=='string') hypGo(o.n.slice(0,8)); return; } if(o.a=='pot'){ toast(`${String(o.n).slice(0,8)}送你一瓶「${String(o.t).slice(0,10)}」，按 G 打開餐盒就能喝`); sfx('get'); return; } if(o.a=='blow'){ if(typeof o.k=='string') blow(o.k,clamp(+o.dx||0,-200,200),clamp(+o.dy||0,-200,200)); return; } if(o.a=='serve'){ const c=customers.find(c=>c.nid==o.i); if(c&&c.inLine) checkout(c,1); } else if(o.a=='next'&&net.leader&&o.d==S.day&&S.night==S.day){ nextDay(); if(panel=='end'){ panel=null; $('modal').classList.remove('on'); } } else if(o.a=='sleep'&&net.leader) trySleep(); }

// ---- 睡覺：大家都上床，或時間到，才會換日
function trySleep(){ if(!net.leader||S.night==S.day) return; if(!awake().length&&(net.sleep||(idleNow()||document.hidden)&&others().some(o=>o.z))) endNight(); }
function endNight(){ if(S.night==S.day) return; S.night=S.day; pushState(); endDay(true); }
// 夥伴的畫面在背景、離線，或 40 秒沒有動作，就不用等他
let lastInput=Date.now(), bedT=0; for(const t of ['keydown','pointerdown','pointermove','wheel']) addEventListener(t,()=>{ lastInput=Date.now(); },{passive:true,capture:true});
const idleNow=()=>Date.now()-lastInput>40000&&!race&&!cook, awake=()=>others().filter(o=>o.v&&o.n&&!o.z&&!o.ia);
const bedText=()=>{ const l=awake(), s=Math.max(0,Math.ceil(DAY_SECONDS-S.t)); return l.length?`在等${l.map(o=>esc(o.n)).join('、')}上床。已經通知他了。<br>最多再等 ${Math.floor(s/60)} 分 ${String(s%60).padStart(2,'0')} 秒就會自動天亮。`:'準備天亮了…'; };
function bedStep(dt){ if(!net.on||!net.sleep||ended||(bedT-=dt)>0) return; bedT=1; const e=$('waitm'); if(e){ const h=bedText(); if(e.dataset.h!=h){ e.dataset.h=h; e.innerHTML=h; } } if(!awake().length){ if(net.leader) trySleep(); else if(net.leaderId()) sendOp(net.leaderId(),{a:'sleep'}); } }
function goBed(){ bedT=1; net.sleep=true; sendPose(true); if(!awake().length){ if(net.leader) return endNight(); } openPanel('wait'); if(net.leader) trySleep(); else if(net.leaderId()) sendOp(net.leaderId(),{a:'sleep'}); }
net.leaderId=()=>Object.entries(net.peers).filter(([,p])=>p.j).sort((a,b)=>(b[1].v-a[1].v)||(a[1].j-b[1].j)||(a[0]<b[0]?-1:1))[0]?.[0];
function askNext(){ if(net.leader) nextDay(); else sendOp(net.leaderId(),{a:'next',d:S.day}); }
const SAYS=['我需要木材！','我需要礦石！','我需要料理！','幫我顧店！','快來農場！','今天去打頭目吧！','謝謝你！','做得好！'];
function shout(t){ net.root.child('live/p/'+net.id).update({say:t,sayId:Date.now()}); float(S.map,S.x,S.y-40,t,'#fff'); closePanel(); }

function sendPose(force){ if(!net.on||!started) return; const p=pose(), s=JSON.stringify(p); if(!force&&s==lastPose) return; lastPose=s; net.root.child('live/p/'+net.id).update(p); }
function netStep(dt){ if(!net.on||!started) return; if((poseT-=dt)<0){ poseT=.12; sendPose(); } if((stateT-=dt)<0){ stateT=.3; pushState(); }
  if(net.owner&&(custT-=dt)<0){ custT=.2; if(others().some(o=>o.m=='town'||o.m=='store')) net.root.child('live/cust').set({o:net.id,l:custSnap()}); }
  if(!net.owner) puppets(dt); }
function netStatus(t){ net.status=t; const e=$('netmsg'); if(e) e.textContent=t; const b=$('offline'); if(b) b.hidden=!(net.on&&!net.connected); }

// ---- 進房
async function connect(code){
  code=code.trim(); if(!/^[A-Za-z0-9-]{8,30}$/.test(code)) return netStatus('房號要 8 到 30 個字，只能用英文、數字和減號。');
  netStatus('連線中…'); if(!net.app){ net.app=firebase.initializeApp({databaseURL:FIREBASE_URL}); net.db=firebase.database(); net.db.ref('.info/connected').on('value',s=>{ net.connected=s.val()===true; if(net.connected&&net.on) register(); netStatus(net.status); }); }
  net.root=net.db.ref('rooms/'+code); net.code=code; net.fresh=freshState(); let val;
  try{ val=await Promise.race([net.root.child('state').get().then(s=>s.val()),new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),12000))]); }catch(e){ return netStatus(e.code=='timeout'?'連不上，請檢查網路後再試一次。':'進不去這個房間，請確認資料庫規則已經發布。'); }
  const ver=(await net.root.child('ver').get()).val()||0; if(ver>APP_VER) return netStatus('這台電腦的遊戲是舊版，請重新整理頁面再連線。'); if(ver<APP_VER&&(val||net.create)) await net.root.child('ver').set(APP_VER);
  if(!val&&!net.create){ net.create=code; netStatus(''); return draw(); }
  try{ localStorage.setItem('heli-room',code); }catch(e){}
  return {val};
}
function alertOld(){ closeBuild(); panel='old'; draw(); $('modal').classList.add('on'); started=false; }
function register(){ const r=net.root.child('live/p/'+net.id); r.onDisconnect().remove(); r.update({...pose(),j:firebase.database.ServerValue.TIMESTAMP}); }
function enterRoom(val,seed){ // seed：新房間要用的村莊
  net.on=true; net.leader=false; S=seed||freshState(); S.night??=0;
  if(val){ net.base={}; const flat={}; const walk=(v,p)=>{ if(v===null||v===undefined) return; if(typeof v=='object'){ for(const k in v) walk(v[k],p?p+'/'+k:k); return; } flat[p]=v; }; walk(val,''); for(const K of Object.keys(net.fresh).concat('night')) if(!LOCAL_KEYS.has(K)) S[K]=K=='t'?flat.t||0:buildKey(K,flat); S.night??=0; net.base=flat; }
  net.ready=true; }
function listen(){ net.root.child('ver').on('value',s=>{ if(s.val()>APP_VER){ net.on=false; net.ready=false; firebase.database().goOffline(); alertOld(); } }); net.root.child('state').on('value',s=>onState(s.val())); net.root.child('live/p').on('value',s=>onPeers(s.val())); net.root.child('live/cust').on('value',s=>onCust(s.val())); net.root.child('live/ops').on('child_added',onOp); register(); pushState(); }
document.addEventListener('visibilitychange',()=>sendPose(true));
// ---- 每天備份，保留 5 份
const backup=()=>net.root.child('backup/'+S.day%5).set({day:S.day,data:JSON.stringify(flatten(S))});
async function restore(i){ const b=(await net.root.child('backup/'+i).get()).val(); if(!b) return; const flat=JSON.parse(b.data), tree={}; for(const p in flat){ const s=p.split('/'); let o=tree; for(let k=0;k<s.length-1;k++) o=o[s[k]]??(o[s[k]]={}); o[s[s.length-1]]=flat[p]; } tree.t=0; tree.night=0; net.ready=false; await net.root.child('state').set(tree); location.reload(); }
