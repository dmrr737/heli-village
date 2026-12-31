// ===== 科技樹、電力、機器人檢修站、全自動農務員 =====
// ---- 科技樹：五條路線，前一項研究完才會打開下一項。已經研究好的永遠保留
Object.assign(TECH,{
  robo:{n:'機器人檢修站',i:'i_robo',t:'可以蓋機器人檢修站：製造、升級、修理機器人都在那裡',coin:10000,need:{gear:6,glass:8}},
  farmer:{n:'全自動農務員 I 型',i:'bf1F',t:'可以在檢修站製造農務員，幫忙一個一個收成、一格一格播種',coin:8000,need:{bread:10,gear:4}},
  stocker:{n:'全自動運輸員 I 型',i:'bs1F',t:'可以在檢修站製造運輸員，把開拓區做好的東西送到店裡，補上空的貨架',coin:10000,need:{gear:6,shirt:2}},
  compost:{n:'堆肥場',i:'i_fert',t:'可以蓋堆肥場，把用不到的東西變成肥料。撒了肥料的作物，成熟時多收 1 個',coin:18000,need:{wheat:30,wood:40,gear:3}},
  bee:{n:'養蜂場',i:'i_honey',t:'可以擺蜂箱。蜂箱旁邊的田長得比較快，還能收蜂蜜',coin:28000,need:{fert:15,glass:12,shirt:2}},
  sweet:{n:'甜點工坊',i:'i_fcake',t:'可以蓋甜點工坊，用麵粉、雞蛋和水果做蛋糕',coin:20000,need:{bread:15,egg:20,bjuice:10}},
  truck:{n:'美食餐車',i:'truck',t:'小鎮南邊會多一塊餐車的位置，買下餐車就能自動賣麵包、果汁和蛋糕',coin:32000,need:{fcake:12,gear:6,shirt:3}},
  herbg:{n:'藥草園',i:'i_herb',t:'可以蓋藥草園，自己種山藥草、蘑菇和冰晶花，要用純水澆灌',coin:20000,need:{herb:12,water:15,glass:10}},
  bottle:{n:'自動裝瓶機',i:'i_potion',t:'可以蓋自動裝瓶機，照著配方書的一頁，一直做同一種藥水',coin:35000,need:{glass:25,gear:10,cloth:6}},
  fixer:{n:'全自動檢修員',i:'bx1F',t:'可以在檢修站製造檢修員。機器人故障時，他會自己出動去修',coin:18000,need:{chip:4,gear:8}} });
const ROUTES=[['農業','wheat','drip','compost','bee'],['工業','store','speed','blade'],['美食','pack','sweet','truck'],['煉金','alch','herbg','bottle'],['機器人','robo','farmer','stocker','fixer']], AFTER={};
for(const [,...l] of ROUTES) l.forEach((k,i)=>{ if(i&&k[0]!='?') AFTER[k]=l[i-1]; }); AFTER.stocker='robo'; AFTER.fixer='farmer'; // 農務員和運輸員，先研究哪一個都可以
const techReq=k=>[].concat(AFTER[k]||[]), techMiss=k=>k=='fixer'&&tech('stocker')?[]:techReq(k).filter(q=>!tech(q)), TREQ={balloon:3,dye:3,rev:3,truck:4,fixer:4,miner:4,rifle:4,train:5,resto:5,coil:5,breed:6,laser:6}, treeMiss=k=>!tech(k)&&treeLv()<(TREQ[k]||0), treeTech=l=>Object.keys(TREQ).filter(k=>TREQ[k]==l), techOpen=k=>!techMiss(k).length&&!treeMiss(k), routeOf=k=>ROUTES.find(r=>r.includes(k)); let labSel='';
const tIc=(X,s)=>/^(b|sc)/.test(X.i)?`<i style="display:block;width:${36*s}px;height:${27*s}px;overflow:hidden">${ic(X.i,s)}</i>`:ic(X.i,s*({truck:.45,i_quarry:.34}[X.i]||1.35));
labPanel=()=>{ const all=Object.keys(TECH), n=all.filter(tech).length; if(!TECH[labSel]) labSel=all.find(k=>!tech(k)&&techOpen(k)&&S.coins>=TECH[k].coin&&has(TECH[k].need))||all.find(k=>!tech(k)&&techOpen(k))||all[0];
  const card=k=>{ const X=TECH[k], on=tech(k), op=techOpen(k), ok=op&&S.coins>=X.coin&&has(X.need); return `<div class="tdet"><span class="tdi">${tIc(X,1.9)}</span><div class="g"><b>${X.n}</b><small>${X.t}</small>${on?'':op?`<div>${needs(X.need)}</div>`:`<div class="tgo">${techMiss(k).length?'要先研究':''}${techMiss(k).map(q=>`<button data-tsel="${q}">${TECH[q].n}<small>${routeOf(q)[0]}路線</small></button>`).join('')}${treeMiss(k)?`<span>${techMiss(k).length?'，':''}合力樹要長到第 ${TREQ[k]} 階（現在第 ${treeLv()} 階）</span>`:''}</div>`}</div><button class="big" data-tech="${k}" ${ok&&!on?'':'disabled'}>${on?'完成了':op?`研究<small>${X.coin.toLocaleString()} 元</small>`:'尚未解鎖'}</button></div>`; };
  return wrap('研究所',`<p class="sub">有線相連的，要從左邊往右邊研究。沒有連線的，下面會寫要先完成哪一項。已完成 ${n}/${all.length} 項。</p><div class="ttree">${ROUTES.map(([name,...l],ri)=>`<div class="trt t${ri}"><h3>${name}</h3><div class="tns" style="--n:${l.length}">${l.map(k=>{ if(k[0]=='?') return `<span class="tn soon"><i class="tq">？</i><b>${k.slice(1)}</b><small>還在設計中</small></span>`; const X=TECH[k], on=tech(k), op=techOpen(k), ok=!on&&op&&S.coins>=X.coin&&has(X.need), pv=l[l.indexOf(k)-1], rq=techReq(k), ex=rq.filter(q=>q!=pv); return `<button class="tn ${pv&&!rq.includes(pv)?'cut':''} ${on?'on':op?ok?'ok':'':'lock'} ${labSel==k?'sel':''}" data-tsel="${k}"><i class="tq">${tIc(X,/^(b|sc)/.test(X.i)?1.3:1.85)}</i><b>${X.n}</b><small>${on?'完成':op?X.coin.toLocaleString()+' 元':'尚未解鎖'}</small>${ex.some(q=>!tech(q))&&!op?`<em>要先有：${ex.map(q=>`<u class="${tech(q)?'ok':''}">${TECH[q].n}</u>`).join('、')}</em>`:''}${treeMiss(k)?`<em>合力樹第 <u>${TREQ[k]}</u> 階</em>`:''}</button>`; }).join('')}</div>${l.includes(labSel)?card(labSel):''}</div>`).join('')}</div>`,wallet()); };
V.lab=()=>labPanel();
{ const d0=doTech; doTech=function(k){ if(TECH[k]&&!techOpen(k)) return; d0(k); }; }

// ---- 檢修站
FURN.robo={name:'機器人檢修站',s:'b_robo',w:5,h:2,coin:12000,need:{wood:40,orei:40,gear:3,glass:6},max:1,req:'robo',use:'robo',ut:'使用機器人檢修站',fx:'製造、升級、修理機器人。自帶 5 的電力',fac:1,land:1,at:'land',n:1,fd:drawFac};
FACS.splice(FACS.indexOf('alch'),0,'robo'); WANT.robo={};
// ---- 甜點工坊：左邊放材料、右邊拿蛋糕
const FRUIT=['berry','apple','peach','orange','strawberry','pineapple','watermelon','tomato','grape','blueberry'];
FURN.sweet={name:'甜點工坊',s:'b_sweet',w:5,h:2,coin:18000,need:{wood:30,orei:30,glass:10,gear:4},max:1,req:'sweet',use:'sweet',ut:'放材料',light:[-8,-8,34],R:[[{flour:2,egg:2,honey:2},'hcake',1,36],...FRUIT.map(k=>[{flour:2,egg:2,[k]:2},'fcake',1,36])],any:'麵粉 2、雞蛋 2、水果 2（或蜂蜜 2）',fx:'把麵粉、雞蛋和水果做成蛋糕，放蜂蜜會變成蜂蜜蛋糕。用電 3',fac:1,land:1,at:'land',n:1,fd:drawFac};
FACS.splice(FACS.indexOf('robo'),0,'sweet'); WANT.sweet=wantOf('sweet'); const sweetD=()=>facAll().find(d=>d.k=='sweet');
const sweetSpots=d=>{ const n=sumOf(S.mach?.[d.c]?.o); return [{id:'use-'+d.c,t:'在甜點工坊放材料',x:(d.x+.6)*T,y:(d.y+2)*T+4,r:19},{id:n?'take-'+d.c:'use-'+d.c,t:n?`拿 ${n} 個蛋糕`:'看看甜點工坊',x:(d.x+4.4)*T,y:(d.y+2)*T+4,r:19},{id:'use-'+d.c,t:'使用甜點工坊',x:(d.x+2.5)*T,y:(d.y+2)*T+4,r:17}]; };
const sweetUse=c=>{ machAt=c; openPanel('mach'); };
{ const m0=V.mach; V.mach=()=>{ const h=m0(), d=machD(); if(d?.k!='sweet') return h; const n=sumOf(S.mach?.[d.c]?.o), b=bot('stock'), low=pwMake()<pwUse(); const x=`${n?`<div class="row">${ic('i_fcake',2.4)}<div class="g"><b>做好 ${n} 個蛋糕</b></div><div class="btns"><button data-bot="cake"><b>全部拿走</b></button></div></div>`:''}<div class="row">${ic('i_robo',2.2)}<div class="g"><b>讓運輸員來做</b><small>${!b?'還沒有運輸員':b.lv<2?'運輸員升級到 II 型就會做蛋糕':'他會從倉庫拿材料，再把蛋糕送到店裡'}</small></div><div class="btns seg"><button data-bot="sw:1" class="${b?.lv>1&&b.sw!=0?'on':''}" ${b?.lv>1?'':'disabled'}>可以</button><button data-bot="sw:0" class="${b?.sw===0?'on':''}" ${b?.lv>1?'':'disabled'}>不用</button></div></div>${low?`<p class="sub">電力不夠，做得比較慢。</p>`:''}`; const i=h.lastIndexOf('<p class="sub">'); return i<0?h+x:h.slice(0,i)+x+h.slice(i); }; }
const ITMAKE={coin:800,need:{gear:2,glass:1}};

// ---- 各種機器人的數值（三個型號）
const RM=['','I','II','III'], BK={
  farm:{n:'農務員',sp:'bf',art:0,tech:'farmer',act:[0,2.6,1.75,1.1],walk:[0,46,66,100],bag:[0,12,20,32],start:'他在農場的田邊等著開工',about:'會一個一個收成作物，再去倉庫拿種子，一格一格種回去。',
    make:[null,{coin:8000,need:{gear:4,chip:2,glass:4}},{coin:22000,need:{gear:8,chip:3,cloth:4}},{coin:48000,need:{gear:14,chip:6,glass:12,shirt:2}}],
    note:['','','速度變快，一次帶 20 包種子，更耐用，還會去顧藥草園','速度更快，一次帶 32 包種子，最耐用']},
  stock:{n:'運輸員',sp:'bs',art:1,tech:'stocker',act:[0,1.6,1.1,.75],walk:[0,40,56,80],bag:[0,6,12,18],start:'他在檢修站門口等著開工',about:'會去工廠收做好的東西，走到店裡，把空的貨架補上。',
    make:[null,{coin:10000,need:{gear:5,chip:2,wood:30}},{coin:26000,need:{gear:9,chip:4,shirt:3}},{coin:52000,need:{gear:15,chip:7,glass:10,cloth:8}}],
    note:['','','速度變快，一次搬 12 個，還會用甜點工坊和裝瓶機','速度更快，一次搬 18 個，最耐用，還會幫美食餐車補貨']},
  fix:{n:'檢修員',sp:'bx',art:2,tech:'fixer',act:[0,3.4],walk:[0,74],bag:[0,0],start:'他在檢修站待命，永遠不會故障',about:'機器人故障時，他會帶著零件自己跑去修理。他永遠不會故障。',make:[null,{coin:30000,need:{gear:10,chip:6,glass:6}}],note:['','']} };
const BLIFE=[0,4,6,8], BUSE=[0,[1,2,3],[2,3,5],[2,4,6]], botName=(k,lv)=>`全自動${BK[k].n}${k=='fix'?'':` ${RM[lv]} 型`}`;
const BMODE=[{n:'節能',s:.7,w:.5,t:'慢慢做，省電又耐用'},{n:'均衡',s:1,w:1,t:'平常的速度'},{n:'超載',s:1.4,w:2.2,t:'做得最快，也最耗電、最傷機器'}], BFIELD={farm:'農場',land:'開拓區',both:'兩邊都顧'}, BMAP={farm:'農場',land:'開拓區',town:'小鎮',store:'店裡'}; const herbOk=b=>b.lv>=2&&b.hg!==0&&!!hgD();
const SELL=['bread','bjuice','shirt','fcake','hcake','honey','potion'];
const bot=k=>S.bots?.[k]?.lv?S.bots[k]:null, botAll=()=>Object.keys(BK).filter(k=>bot(k)), bmd=b=>BMODE[b.md??1]||BMODE[1], botDead=b=>!(b.w>0), botTired=b=>b.w<25;
// ---- 電力：檢修站自帶 5，風力發電機一座 10；檢修站、甜點工坊和機器人用電。不夠時大家一起變慢，不會停
const PWF={robo:2,sweet:3,bottle:4}, pwMake=()=>facAll().reduce((a,d)=>a+(d.k=='wind'?10:d.k=='robo'?5:d.k=='hydro'?hyInfo(d).p:0),0), pwUse=()=>facAll().reduce((a,d)=>a+(PWF[d.k]||0),0)+botAll().reduce((a,k)=>{ const b=bot(k); return a+(b.on!=0&&!botDead(b)?BUSE[b.lv][b.md??1]:0); },0), pwRate=()=>clamp(pwMake()/Math.max(1,pwUse()),.4,1);
const botSf=b=>bmd(b).s*pwRate();

// ---- 工作：只由領頭的電腦決定下一步；工作內容寫成一行字，兩台電腦照時間各自畫
// 種類|編號|開始|秒數|走路秒數|地圖|路線|東西
const bjob=b=>{ if(!b?.jb) return null; const [k,j,t,d,w,m,p,c]=b.jb.split('|'); return {k,j,t:+t,d:+d,w:+w,m,p:p.split(';').map(q=>q.split(',').map(Number)),c}; };
const plen=p=>p.reduce((a,q,i)=>i?a+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);
const botHome=(k,m)=>{ if(m=='farm') return [(FIELD.x+9)*T+6,(FIELD.y+.9)*T]; const r=facAll().find(d=>d.k=='robo'), q={stock:3.4,fix:2.5,mine:4.4}[k]||1.6; return r?[(r.x+q)*T,(r.y+2.6)*T]:[LGX+(k=='stock'?14:-14),6*T]; };
function botSet(k,b,t,kind,j,to,act,c=''){ const pts=(Array.isArray(to[0])?to:[to]).map(q=>[Math.round(q[0]),Math.round(q[1])]), p=[[Math.round(b.x),Math.round(b.y)],...pts], sf=botSf(b), w=plen(p)/(BK[k].walk[b.lv]*sf), d=Math.max(.2,w+act/sf); b.jb=[kind,j,Math.round(t*10)/10,Math.round(d*100)/100,Math.round(w*100)/100,b.mp,p.map(q=>q.join(',')).join(';'),c].join('|'); }
const bagN=b=>Object.values(b.bag||{}).reduce((a,n)=>a+Math.max(0,n),0);
const botPal=m=>{ if(S.map==m) return [S.x+(S.x>40?-18:18),S.y]; const o=others().find(o=>o.m==m||o.map==m); return o&&o.x>0?[o.x-18,o.y]:null; };
function botAsk(k,b,t,ask,quiet){ const had=b.ask||''; if(had!=ask) b.ask=ask; if(!ask||ask==had||quiet) return false; const p=b.mp=='store'?null:botPal(b.mp); if(!p) return false; botSet(k,b,t,'ask',0,k=='farm'?p:botPath(b.mp,b.x,b.y,...p),2.5); return true; }

// ---- 農務員
const botIds=(m,b)=>m=='farm'?Array.from({length:fieldN()},(_,i)=>i):(b.fd=='land'||b.fd=='both'?soilIds():[]).concat(herbOk(b)?hgIds():[]), botMaps=b=>b.fd=='both'||b.fd!='land'&&herbOk(b)?['farm','land']:[b.fd=='land'?'land':'farm'], botWant=(b,j)=>j>=144?b.mm?.[j]||'':b.kd=='no'?'':b.kd||b.mm?.[j]||'';
function botSee(b,m){ for(const j of botIds(m,b)){ const c=S.plots[j].c; if(c&&b.mm?.[j]!=c) (b.mm??={})[j]=c; } }
function botWork(b,m){ const ids=botIds(m,b), at=j=>{ const [x,y]=plotXY(j); return Math.hypot(x-b.x,y-b.y); }, near=l=>l.reduce((a,j)=>a<0||at(j)<at(a)?j:a,-1);
  const dry=m=='land'&&herbOk(b)&&hgU()<3&&hgIds().some(j=>S.plots[j].c); if(dry&&S.inv.water>0) return {k:'tank'};
  const ripe=ids.filter(j=>S.plots[j].c&&S.plots[j].g>=3); if(ripe.length) return {k:'cut',j:near(m==b.mp?ripe:ripe.slice(0,1))};
  const em=ids.filter(j=>!S.plots[j].c&&botWant(b,j)), ok=em.filter(j=>inSeason(botWant(b,j))), bagged=ok.filter(j=>b.bag?.[botWant(b,j)]>0); if(bagged.length) return {k:'sow',j:near(m==b.mp?bagged:bagged.slice(0,1))};
  if(ok.some(j=>S.seeds[botWant(b,j)]>0)) return {k:'seed',l:ok}; if(b.fz&&b.lv>1&&S.inv.fert>0){ const l=ids.filter(j=>S.plots[j].c&&S.plots[j].g<3&&!S.plots[j].f); if(l.length) return {k:'fert',j:near(m==b.mp?l:l.slice(0,1))}; } const o=em.find(j=>!inSeason(botWant(b,j))); return {k:'',ask:dry&&!hgU()?'water:water':ok.length?'seed:'+botWant(b,ok[0]):o!==undefined?'season:'+botWant(b,o):''}; }
function farmNext(b,t,quiet){ const ms=botMaps(b), act=BK.farm.act[b.lv], set=(...a)=>botSet('farm',b,t,...a); if(!ms.includes(b.mp)) return set('go',0,[b.x,b.y],4,ms[0]);
  for(const m of ms) botSee(b,m); let w=botWork(b,b.mp), ask=w.ask||''; if(!w.k&&ms.length>1){ const o=ms.find(m=>m!=b.mp), w2=botWork(b,o); if(w2.k) return set('go',0,[b.x,b.y],4,o); ask=ask||w2.ask||''; }
  if(botAsk('farm',b,t,w.k?'':ask,quiet)) return;
  if(w.k=='cut'||w.k=='sow'||w.k=='fert'){ const [x,y]=plotXY(w.j); return set(w.k,w.j,[x,y+6],act,w.k=='fert'?'fert':w.k=='sow'?botWant(b,w.j):S.plots[w.j].c); }
  if(w.k=='tank'){ if(b.mp!='land') return set('go',0,[b.x,b.y],4,'land'); const [x,y]=hgTankXY(); return set('tank',0,[x+9,y+10],1,'water'); }
  const h=botHome('farm',b.mp); if(w.k=='seed') return set('seed',0,h,.9,botWant(b,w.l.find(j=>S.seeds[botWant(b,j)]>0)));
  if(bagN(b)||Math.hypot(h[0]-b.x,h[1]-b.y)>4) set('home',0,h,.3); }
function farmDone(b,q){ const p=S.plots[+q.j];
  if(q.k=='cut'&&p?.c&&p.g>=3){ const C=CROPS[p.c], n=(C.n||1)+(p.s?2:0)+(p.f?1:0); addItem(p.c,n,S.cost['seed_'+p.c]||0); p.s=0; p.f=0; if(C.again){ p.g=2; p.p=0; p.w=0; } else Object.assign(p,{c:null,g:0,w:0,p:0}); b.n=(b.n||0)+n; bump('botcut',n); }
  else if(q.k=='sow'&&p&&!p.c&&b.bag?.[q.c]>0){ b.bag[q.c]--; if(!b.bag[q.c]) delete b.bag[q.c]; Object.assign(p,{deb:null,till:1,c:q.c,s:0,g:0,p:0,w:+q.j<144&&(S.up.water||S.rain)?1:0}); }
  else if(q.k=='fert'){ if(p?.c&&p.g<3&&!p.f&&S.inv.fert>0){ S.inv.fert--; p.f=1; bump('fert'); } } else if(q.k=='tank') hgFill(5); else if(q.k=='seed'){ farmEmpty(b); let room=BK.farm.bag[b.lv]; for(const j of botIds(b.mp,b)){ const c=botWant(b,j); if(!room) break; if(S.plots[j].c||!c||!inSeason(c)||!(S.seeds[c]>0)) continue; S.seeds[c]--; (b.bag??={})[c]=(b.bag[c]||0)+1; room--; } }
  else if(q.k=='home') farmEmpty(b); else if(q.k=='go'){ b.mp=q.c; [b.x,b.y]=botHome('farm',q.c); } }
function farmEmpty(b){ for(const c in b.bag||{}) if(b.bag[c]>0) S.seeds[c]=(S.seeds[c]||0)+b.bag[c]; b.bag={}; }

// ---- 運輸員：開拓區 → 小鎮 → 店裡。走路會繞過建築和河流
function botPath(m,x0,y0,x1,y1){ if(m=='store') return [[x1,y1]]; const M=maps[m], W=M.w, H=M.h, c=v=>Math.floor(v/T), free=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!blocked(M,x*T+8,y*T+8), snap=(X,Y)=>{ let b=null,bd=1e9; for(let y=c(Y)-3;y<=c(Y)+3;y++) for(let x=c(X)-3;x<=c(X)+3;x++) if(free(x,y)){ const d=Math.hypot(x*T+8-X,y*T+8-Y); if(d<bd){ bd=d; b=[x,y]; } } return b; };
  const a=snap(x0,y0), z=snap(x1,y1); if(!a||!z) return [[x1,y1]]; const from=new Int32Array(W*H).fill(-1), q=[a[1]*W+a[0]], end=z[1]*W+z[0]; from[q[0]]=q[0]; for(let i=0;i<q.length&&from[end]<0;i++){ const x=q[i]%W, y=q[i]/W|0; for(const [u,v] of DV){ const X=x+u, Y=y+v, k=Y*W+X; if(X<0||Y<0||X>=W||Y>=H||from[k]>=0||!free(X,Y)) continue; from[k]=q[i]; q.push(k); } }
  if(from[end]<0) return [[x1,y1]]; const o=[]; for(let k=end;;k=from[k]){ o.unshift([k%W*T+8,(k/W|0)*T+8]); if(from[k]==k) break; } const r=o.filter((p,i)=>!i||i==o.length-1||(p[0]-o[i-1][0])!=(o[i+1][0]-p[0])||(p[1]-o[i-1][1])!=(o[i+1][1]-p[1])); r.push([x1,y1]); return r; }
const shopMap=()=>S.shop>=2?'store':'town', slotXY=i=>S.shop>=2?[maps.store.slots[i].x,maps.store.slots[i].y]:[(S.shop?16*T+10:17*T+12)+i*(S.shop?23:27),14.4*T];
const SGATE={farm:{town:()=>[maps.farm.w*T-12,9*T]},land:{town:()=>[LGX,1.4*T]},town:{farm:()=>[13,9*T],land:()=>[24*T,maps.town.h*T-12],store:()=>[DOORS.store.x,DOORS.store.y+4]},store:{town:()=>[maps.store.w*T/2,maps.store.h*T-12]}}, SIN={farm:()=>[maps.farm.w*T-22,9*T],land:()=>[LGX,2.4*T],town:o=>o=='farm'?[22,9*T]:o=='land'?[24*T,maps.town.h*T-22]:[DOORS.store.x,DOORS.store.y+8],store:()=>[maps.store.w*T/2,maps.store.h*T-14]};
const storePath=(x0,y0,x1,y1)=>{ const l=maps.store.slots, A=l[l.length-1].y+10, o=[], ex=maps.store.w*T/2, up=y=>y<A-20; if(up(y0)&&up(y1)) return [[x1,y0],[x1,y1]]; if(up(y0)) o.push([9,y0],[9,A]); else o.push([x0,A]); if(up(y1)) o.push([9,A],[9,y1]); else o.push([x1,A]); o.push([x1,y1]); return o; };
const selOn=(b,k)=>b.gd?.[k]!==0, slotsN=()=>Math.min(SHOP[S.shop].slots,S.shop>=2?maps.store.slots.length:9), onShelf=k=>S.shelf.slice(0,slotsN()).includes(k), keepN=b=>b.kp||0;
const emptySlot=()=>{ for(let i=0;i<slotsN();i++) if(!S.shelf[i]||!(S.inv[S.shelf[i]]>0)) return i; return -1; };
const wantPut=b=>SELL.find(k=>selOn(b,k)&&!onShelf(k)&&(S.inv[k]||0)>keepN(b)), wantOff=b=>keepN(b)?S.shelf.findIndex((k,i)=>i<slotsN()&&k&&SELL.includes(k)&&selOn(b,k)&&S.inv[k]>0&&S.inv[k]<=keepN(b)):-1;
const botGo=(k,b,t,m)=>{ const to=b.mp=='town'?m:'town', g=SGATE[b.mp][to](), p=b.mp=='store'?storePath(b.x,b.y,g[0],g[1]-20).concat([g]):botPath(b.mp,b.x,b.y,...g); botSet(k,b,t,'go',0,p,.3,to); };
const outsOf=(b,d)=>FURN[d.k].R||d.k=='bottle'&&b.lv>1&&b.bt!==0?SELL.reduce((a,k)=>a+(selOn(b,k)?Math.max(0,S.mach?.[d.c]?.o?.[k]||0):0),0):0, facPt=d=>[(d.x+(d.k=='sweet'||d.k=='bottle'?4.4:FURN[d.k].w/2))*T,(d.y+FURN[d.k].h)*T+7];
function sweetNeed(b){ const d=sweetD(); if(!d||b.lv<2||b.sw===0) return null; const st=S.mach?.[d.c]||{}, I=st.i||{}; if(sumOf(st.o)>=outMax()-2) return null; const hc=b.ck=='honey', fr=hc?I.honey>=2:FRUIT.some(k=>I[k]>=2)||I.honey>=2; if(I.flour>=2&&I.egg>=2&&fr) return null; const best=hc?'honey':FRUIT.reduce((a,k)=>(S.inv[k]||0)>(S.inv[a]||0)?k:a,FRUIT[0]), n=Math.floor(BK.stock.bag[b.lv]/6), need={flour:Math.max(0,n*2-(I.flour||0)),egg:Math.max(0,n*2-(I.egg||0))}; if(!fr) need[best]=n*2;
  if((I.flour||0)+(S.inv.flour||0)<2) return {ask:'mat:flour'}; if((I.egg||0)+(S.inv.egg||0)<2) return {ask:'mat:egg'}; if(!fr&&!(S.inv[best]>=2)) return {ask:hc?'mat:honey':'mat:fruit'}; return {d,need}; }
const siteNeed=b=>{ const l=[sweetNeed(b),bottleNeed(b)].filter(Boolean); return l.find(n=>n.d)||l[0]||null; };
function stockWork(b){ const has1=bagN(b), cap=BK.stock.bag[b.lv]; if(has1&&b.ld==1) return siteD(b)?{k:'load',m:'land'}:{k:'back',m:'land'}; const tk=truckWant(b);
  const facs=facAll().filter(d=>outsOf(b,d)>0), tot=facs.reduce((a,d)=>a+outsOf(b,d),0), nearF=()=>facs.reduce((a,d)=>{ const [x,y]=facPt(d), q=Math.hypot(x-b.x,y-b.y); return !a||q<a[1]?[d,q]:a; },null)[0];
  if(has1){ if(tk.some(k=>b.bag[k]>0)&&(b.mp!='land'||has1>=cap||!facs.length||b.ld==2)) return {k:'tload',m:'town'}; if(b.mp=='land'&&has1<cap&&facs.length&&b.ld!=2) return {k:'pick',m:'land',d:nearF()}; return {k:'drop',m:shopMap()}; }
  const inShop=b.mp==shopMap(), i=emptySlot(), w=wantPut(b), off=wantOff(b); if(inShop&&off>=0) return {k:'off',m:b.mp,i:off}; if(inShop&&i>=0&&w) return {k:'put',m:b.mp,i,c:w};
  const sw=siteNeed(b); if(sw?.d) return {k:'mat',m:'land',sw}; const bd=bottleRack(b); if(bd) return {k:'rack',m:'land',d:bd}; if(tk.some(k=>S.inv[k]>keepN(b))) return {k:'tget',m:'land'}; if(facs.length&&(tot>=3||tot>=cap/2||i>=0)) return {k:'pick',m:'land',d:nearF()}; if(off>=0) return {k:'off',m:shopMap(),i:off}; if(i>=0&&w) return {k:'put',m:shopMap(),i,c:w}; return {k:'',ask:sw?.ask||(b.lv>2&&b.tk!==0&&truckDry()?'truck:fcake':'')}; }
function stockNext(b,t,quiet){ const set=(...a)=>botSet('stock',b,t,...a), act=BK.stock.act[b.lv], w=stockWork(b); if(botAsk('stock',b,t,w.k?'':w.ask||'',quiet)) return;
  const h=botHome('stock','land'); if(!w.k){ if(b.mp=='land'&&Math.hypot(h[0]-b.x,h[1]-b.y)<=5) return; w.k='home'; w.m='land'; }
  if(b.mp=='store'&&S.shop<2) { b.mp='town'; [b.x,b.y]=SIN.town(''); }
  if(w.m!=b.mp) return botGo('stock',b,t,w.m);
  const go=(x,y)=>b.mp=='store'?storePath(b.x,b.y,x,y):botPath(b.mp,b.x,b.y,x,y);
  if(w.k=='pick') return set('pick',w.d.c,go(...facPt(w.d)),act,SELL.find(k=>selOn(b,k)&&S.mach[w.d.c].o[k]>0)); if(w.k=='mat') return set('mat',0,go(...h),act,Object.keys(w.sw.need).find(k=>w.sw.need[k])||'flour');
  if(w.k=='tget') return set('tget',0,go(...h),act,TSELL.find(k=>truckWant(b).includes(k)&&S.inv[k]>keepN(b))||'bread'); if(w.k=='tload') return set('tload',0,go(...truckPt()),act*1.4,Object.keys(b.bag).find(k=>TSELL.includes(k))||'bread'); if(w.k=='rack'){ const a=facPt(w.d), al=facAll().find(d=>d.k=='alch'), p=go(...a); return set('rack',w.d.c,al?p.concat(botPath('land',...a,...facPt(al))):p,act,'potion'); }
  if(w.k=='load'){ const d=siteD(b); return set('load',d.c,go((d.x+.6)*T,(d.y+2)*T+7),act*1.5,Object.keys(b.bag)[0]); } if(w.k=='back'||w.k=='home') return set('home',0,go(...h),.3);
  if(w.k=='drop'){ const i=Math.max(0,emptySlot()); return set('drop',i,go(...slotXY(i)),act*.6,Object.keys(b.bag)[0]); } if(w.k=='put'||w.k=='off') return set(w.k,w.i,go(...slotXY(w.i)),act,w.c||S.shelf[w.i]); }
function stockDone(b,q){ const o=S.mach?.[q.j]?.o, cap=BK.stock.bag[b.lv];
  if(q.k=='go'){ const f=b.mp; b.mp=q.c; [b.x,b.y]=SIN[q.c](f); }
  else if(q.k=='pick'&&o){ let room=cap-bagN(b); for(const k of SELL){ if(!selOn(b,k)) continue; const n=Math.min(room,Math.max(0,o[k]||0)); if(n>0){ o[k]-=n; (b.bag??={})[k]=(b.bag[k]||0)+n; room-=n; } } b.ld=0; }
  else if(q.k=='drop'||q.k=='home'){ for(const k in b.bag||{}) if(b.bag[k]>0){ addItem(k,b.bag[k],0); if(q.k=='drop'){ b.n=(b.n||0)+b.bag[k]; bump('botput',b.bag[k]); } } b.bag={}; b.ld=0; }
  else if(q.k=='put'){ if((!S.shelf[+q.j]||!(S.inv[S.shelf[+q.j]]>0))&&!onShelf(q.c)&&S.inv[q.c]>0) S.shelf[+q.j]=q.c; } else if(q.k=='off'){ if(S.shelf[+q.j]==q.c) S.shelf[+q.j]=null; }
  else if(q.k=='tget'){ let room=cap; b.bag={}; for(const k of truckWant(b)){ const n=Math.min(room,TCAP-(S.trk2.s?.[k]||0),Math.max(0,(S.inv[k]||0)-keepN(b))); if(n>0){ S.inv[k]-=n; b.bag[k]=n; room-=n; } } b.ld=bagN(b)?2:0; } else if(q.k=='tload'){ for(const k of TSELL){ const n=Math.min(b.bag?.[k]||0,TCAP-(S.trk2.s?.[k]||0)); if(n>0){ (S.trk2.s??={})[k]=(S.trk2.s[k]||0)+n; b.bag[k]-=n; bump('bottruck',n); } } b.ld=0; }
  else if(q.k=='rack') bottleTake(facAll().find(d=>d.c==q.j)); else if(q.k=='mat'){ const w=siteNeed(b); if(w?.need){ let room=cap; b.bag={}; for(const k in w.need){ const n=Math.min(room,w.need[k],S.inv[k]||0); if(n>0){ S.inv[k]-=n; b.bag[k]=n; room-=n; } } b.ld=bagN(b)?1:0; b.tg=w.d.k; } }
  else if(q.k=='load'){ const st=M0(q.j); for(const k in b.bag||{}) st.i[k]=(st.i[k]||0)+Math.max(0,b.bag[k]); b.bag={}; b.ld=0; bump(b.tg=='bottle'?'botpot':'botcake'); } }

// ---- 共用：完成一件事、磨損、安排下一件
function botRun(k,t,quiet){ const b=bot(k); if(!b) return; const q=bjob(b); if(q){ if(t<q.t+q.d) return; [b.x,b.y]=q.p[q.p.length-1]; (k=='farm'?farmDone:k=='fix'?fixDone:k=='mine'?mineDone:stockDone)(b,q); b.jb=''; if(k!='fix'&&q.k!='home'&&q.k!='ask'){ b.w=Math.max(0,Math.round((b.w-q.d/(DAY_SECONDS*BLIFE[b.lv])*100*bmd(b).w*(S.rl?.windkey?.7:1))*100)/100); if(botDead(b)) return bump('botdown'); } if(quiet) t=q.t+q.d; }
  if(botDead(b)) return; if(b.on==0&&!(k=='stock'&&bagN(b))){ if(k!='farm'&&b.mp!='land') return botGo(k,b,t,'land'); const h=botHome(k,b.mp); if(bagN(b)||Math.hypot(h[0]-b.x,h[1]-b.y)>5) botSet(k,b,t,'home',0,k=='farm'?h:botPath(b.mp,b.x,b.y,...h),.3); return; } (k=='farm'?farmNext:k=='fix'?fixNext:k=='mine'?mineNext:stockNext)(b,t,quiet); }
let botT=0; { const i0=indStep; indStep=function(dt){ i0(dt); if((botT+=dt)<.1) return; botT=0; if(net.on&&!net.leader) return; for(const k of botAll()) botRun(k,nowT(),false); truckStep(nowT()); }; const k0=indSkip; indSkip=function(){ const run=botAll().length||S.trk2?.on, t0=nowT(); k0(); if(run) for(let t=t0, e=(S.day+1)*DAY_SECONDS;t<e;t+=.4) { for(const k of botAll()) botRun(k,t,true); truckStep(t); } }; } // 睡覺跳過的時間照常工作

// ---- 畫面：依照工作的時間算出位置
let bFx={}, bAsk0={}, bDead0={}, bHide=-1; const ITOP={cut:1,pick:1,mat:1};
function botPose(b){ const q=bjob(b); if(!q) return {x:b.x,y:b.y,m:b.mp,d:1,mv:0,k:'',a:0}; const e=clamp(nowT()-q.t,0,q.d), L=plen(q.p); let u=q.w>0?Math.min(1,e/q.w)*L:L, x=q.p[0][0], y=q.p[0][1], dx=0, dy=1; const mv=q.w>0&&e<q.w&&L>2;
  for(let i=1;i<q.p.length;i++){ const [x0,y0]=q.p[i-1],[x1,y1]=q.p[i], l=Math.hypot(x1-x0,y1-y0); if(!l) continue; dx=x1-x0; dy=y1-y0; if(u<=l){ x=x0+dx*u/l; y=y0+dy*u/l; break; } u-=l; x=x1; y=y1; }
  return {x,y,m:q.m,mv,d:mv?(Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3)):q.k=='put'||q.k=='off'||q.k=='drop'||q.k=='pick'||q.k=='load'||q.k=='tload'||q.k=='rack'||q.k=='tank'?3:1,k:q.k,a:q.d>q.w?clamp((e-q.w)/(q.d-q.w),0,1):0,q}; }
const bspr=(k,x,y,fl)=>{ const a=ATLAS[k]; cx.save(); cx.translate(Math.round(x),Math.round(y)); if(fl) cx.scale(-1,1); cx.drawImage(img,...a,-12,-32,24,100/3); cx.restore(); };
const bitem=(c,x,y,s=1)=>{ const a=ATLAS['i_'+c]; if(a) cx.drawImage(img,...a,Math.round(x-8*s),Math.round(y),16*Math.min(1.2,a[2]/16)*s,16*Math.min(1.2,a[3]/16)*s); };
function drawBot(kk,b,p){ const dead=botDead(b), tired=botTired(b), k=BK[kk].sp+b.lv, fly=b.lv==3, al=p.k=='go'&&kk=='farm'?clamp(1-p.a*4,0,1):1, bg=kk=='stock'||kk=='mine'?Object.keys(b.bag||{}).find(c=>b.bag[c]>0):''; if(al<=0) return; cx.globalAlpha=al; let y=p.y, x=p.x, s='F', fl=0;
  const lift=!dead&&(p.k=='cut'&&p.a>.42||(p.k=='pick'||p.k=='mat'||p.k=='tget')&&p.a>.35); if(dead) s='X'; else if(lift) s='L'; else if(kk=='fix'){ s=p.d==3&&p.mv?'B':'F'; fl=p.d==0; } else if(p.d!=1){ s=p.d==3?'B':'S'; fl=p.d==2; }
  if(!dead&&!calm){ if(fly) y-=2+Math.sin(clock*3+(kk=='stock'?1:0))*1.4; else if(p.mv) y-=Math.abs(Math.sin(clock*(b.lv==1?13:9)))*(b.lv==1?1.6:kk=='stock'?1.8:.7); if(tired) x+=Math.sin(clock*(p.mv?16:5))*1.2; }
  if((p.k=='cut'&&p.a>0&&p.a<=.42||(p.k=='sow'||p.k=='fert')&&p.a>0)&&!calm) y+=Math.sin(p.a*(p.k=='cut'?30:9))*.9+1;
  if(p.k=='fix'&&p.a>0&&!calm){ x+=Math.sin(p.a*60)*.8; if(Math.random()<.3) parts.push({x:x+rand(-12,12),y:y-rand(6,20),vx:rand(-30,30),vy:rand(-60,-20),t:.3,col:pick(['#ffe48a','#fff','#ffb45a'])}); } shadow(p.x,p.y+1,k=='bf2'?9:7); bspr(k+s,x,y,fl);
  if(lift){ const u=clamp((p.a-(p.k=='cut'?.42:.35))/.2,0,1), a=ATLAS['i_'+p.q.c]; if(a) bitem(p.q.c,x,y-22-u*(kk=='stock'?25:21)-(a[3]-16)*.6); }
  else if(bg&&!dead) bitem(bg,x,y-44+(p.k=='load'||p.k=='drop'||p.k=='tload'?p.a*20:0),.8); else if(p.k=='rack'&&p.mv) bitem('potion',x,y-44,.8); else if(p.k=='put'&&p.a<.7) bitem(p.q.c,x,y-40-p.a*6,.9);
  if((p.k=='sow'||p.k=='fert')&&p.a>.15&&p.a<.8){ const u=(p.a-.15)/.65; for(let i=0;i<3;i++){ cx.fillStyle=i%2?'#f7e3a8':'#d9b06a'; cx.fillRect(Math.round(x-6+i*6),Math.round(p.y-15+u*u*15-Math.sin(u*3.1)*5),2,2); } }
  if(p.k=='seed'&&p.a>0){ const a=ATLAS['i_'+p.q.c+'2']; if(a) cx.drawImage(img,...a,x-8,y-46-Math.sin(p.a*3.1)*3,16,18); }
  if(tired&&!calm) for(let i=0;i<(dead?4:2);i++){ const u=(clock*.42+i/4)%1; cx.fillStyle=`rgba(96,92,116,${(dead?.62:.4)*(1-u)*al})`; cx.beginPath(); cx.arc(x+Math.sin(u*5+i)*3,y-27-u*18,1.8+u*4,0,7); cx.fill(); }
  cx.globalAlpha=1; if(panel) return; const t=dead?'要修理':b.ask?'？':b.on==0&&!p.mv?'休息中':''; if(t) label(t,x,y-(dead?45:39),'#34325a',dead?7:8,b.ask||dead?'#ffc83c':'#fff'); }
{ const n0=drawNbFinds; drawNbFinds=function(L){ n0(L); const f=bot('farm'); bHide=-1; if(f&&S.map=='farm'&&f.fd!='land'){ const [x,y]=botHome('farm','farm'); L.push([y-6,()=>spr(cx,'bpad',Math.round(x-12),Math.round(y-9))]); } for(const k of botAll()){ const b=bot(k), p=botPose(b); if(p.k=='cut'&&p.a>.42) bHide=+p.q.j; if(p.m==S.map&&!(k=='mine'&&p.k=='dig'&&p.a>0)) L.push([p.y+3,()=>drawBot(k,b,p)]); } }; const c0=drawCrop; drawCrop=function(p,i,x,y){ if(i===bHide) return; c0(p,i,x,y); }; }
// 小特效；有事要問、停下來時的提醒（每台電腦各自顯示）
{ const p0=potStep; potStep=function(dt){ p0(dt); for(const k of botAll()){ const b=bot(k), p=botPose(b), hit={cut:.42,sow:.75,fert:.75,pick:.35,put:.7,load:.6}[p.k]; if(hit&&p.a>hit&&bFx[k]!=b.jb){ bFx[k]=b.jb; if(p.m==S.map&&!panel){ const c=p.q.c, near=Math.hypot(p.x-S.x,p.y-S.y)<130;
        if(p.k=='cut'){ burst(p.x,p.y-4,'#8a5a2c',6); float(p.m,p.x,p.y-52,ITEMS[c]?.name+' +'+((CROPS[c]?.n||1)+(S.plots[p.q.j]?.s?2:0)+(S.plots[p.q.j]?.f?1:0)),'#fff3a8'); if(near) sfx('pull',2); } else if(p.k=='sow'||p.k=='fert') burst(p.x,p.y+2,'#8a5a2c',4); else if(p.k=='pick'){ burst(p.x,p.y-40,'#ffe48a',6); if(near) sfx('get'); } else if(p.k=='put'){ burst(p.x,p.y-22,'#fff3a8',8); float(p.m,p.x,p.y-46,'補上'+ITEMS[c]?.name,'#c8f59a'); if(near) sfx('plant'); } else { burst(p.x,p.y-20,'#fff3d2',8); if(near) sfx('plant',3); } } }
      const a=b.ask||'', d=botDead(b); if(k in bAsk0&&a&&a!=bAsk0[k]) { toast(BK[k].n+'：'+botAskT(b)); sfx('bell'); } if(bDead0[k]===false&&d) { toast(`${BK[k].n}停下來了，帶零件去修理他吧`); sfx('no'); } bAsk0[k]=a; bDead0[k]=d; } if(panel=='bot') botLive(dt); }; }
const botAskT=b=>{ const [k,c]=(b.ask||'').split(':'), n=c=='fruit'?'水果':ITEMS[c]?.name||''; return k=='seed'?`${n}種子用完了`:k=='season'?`${n}過季了，要改種什麼？`:k=='mat'?`甜點工坊缺${n}`:k=='bot'?`自動裝瓶機缺${n}`:k=='truck'?'美食餐車沒有東西賣了':k=='water'?'藥草園沒有純水了':k=='fix'?`修理需要${n}`:''; };
{ const n0=nearSpot; nearSpot=function(){ let s=n0(), sd=s?dist(s,S):1e9; for(const k of botAll()){ const b=bot(k), p=botPose(b); if(p.m!=S.map||p.k=='go'&&k=='farm'||p.k=='dig'&&p.a>0) continue; const d=Math.hypot(p.x-S.x,p.y-S.y); if(d<20&&d<sd){ sd=d; s={id:'bot-'+k,t:botDead(b)?`修理${BK[k].n}`:b.ask?`問${BK[k].n}怎麼了`:`看看${BK[k].n}`,x:p.x,y:p.y,r:20}; } } return s; }; const i0=interact; interact=function(id){ if(id.startsWith('bot-')){ botSel=id.slice(4); return openPanel('bot'); } if(id.startsWith('take-')){ const d=facAll().find(d=>d.c==id.slice(5)); return d&&machTake(d); } i0(id); }; }

// ---- 機器人畫面
let botFix=0, botSel='farm'; const botArt=(k,lv,cl='')=>k=='mine'?`<div class="bart sca ${cl}"><i style="background-position:${(lv-1)*50}% 0"></i></div>`:`<div class="bart ${cl}"><i style="background-position:${(lv-1)*50}% ${BK[k].art*50}%"></i></div>`;
const botSay=b=>{ if(botDead(b)) return '停在原地，等人來修理'; if(b===bot('mine')) return mineSay(b); const q=bjob(b), m=BMAP[b.mp], n=ITEMS[q?.c]?.name||''; if(!q) return b.on==0?'休息中':b.ask?botAskT(b):b===bot('farm')?`田裡沒事，在${m}等著`:b===bot('fix')?'大家都很好，在檢修站待命':'貨架都補好了，在檢修站等著'; if(b.on==0) return '要回去休息了'; return {cut:`正在${m}收成${n}`,sow:`正在${m}種${n}`,fert:`正在${m}撒肥料`,seed:'去倉庫拿種子',go:`正在往${BMAP[q.c]||''}走`,home:'走回去休息',ask:'有事要找你',pick:`去收${n}`,drop:`把${n}送到店裡`,put:`把${n}擺上貨架`,off:`把${n}收回倉庫`,mat:'去拿做蛋糕的材料',load:b.tg=='bottle'?'幫裝瓶機放材料':'在甜點工坊做蛋糕',tank:'幫藥草園加純水',tget:'去拿餐車要賣的東西',tload:'幫美食餐車補貨',rack:'把藥水送到藥水架',fix:'正在修理夥伴'}[q.k]||''; };
const botWt=b=>botDead(b)?'故障':botTired(b)?'快要壞了':b.w<60?'有點累':'狀況很好', botDays=b=>Math.max(0,b.w/100*BLIFE[b.lv]/bmd(b).w);
const botPw=()=>{ const a=pwMake(), u=pwUse(); return `<b>電力</b><span>發電 <em>${a}</em></span><span>用電 <em>${u}</em></span><small class="${a<u?'low':''}">${a<u?`還差 ${u-a}，速度剩 ${Math.round(pwRate()*100)}%。一座風力發電機可以發 10`:`還有 ${a-u} 可以用`}</small>`; };
const botRep=b=>({chip:1,gear:b.lv}), costRow=M=>`<div>${needs(M.need)}</div>`, seg=(l,cur,pre)=>`<div class="btns seg">${l.map(([k,n,dis])=>`<button data-bot="${pre}:${k}" class="${cur==k?'on':''}" ${dis?'disabled':''}>${n}</button>`).join('')}</div>`;
V.bot=()=>{ const k=botSel, K=BK[k], b=bot(k), tabs=`<div class="btabs">${Object.entries(BK).map(([i,X])=>`<button data-bot="sel:${i}" class="${i==k?'on':''}">${X.n}${bot(i)&&(botDead(bot(i))||bot(i).ask)?'<i></i>':''}</button>`).join('')}</div>`, chip=`<div class="row">${ic('i_chip',2.4)}<div class="g"><b>組裝電子零件</b><small>在海邊也釣得到</small><div>${needs(ITMAKE.need)}</div></div><div class="btns"><button data-bot="chip" ${S.coins>=ITMAKE.coin&&has(ITMAKE.need)?'':'disabled'}><b>做 1 個</b>${ITMAKE.coin} 元</button></div></div>`, pw=`<div class="bpw" id="bpw">${botPw()}</div>`, near=facAll().some(d=>d.k=='robo');
  if(!b){ const M=K.make[1], op=tech(K.tech); return wrap('機器人',`${tabs}${pw}<div class="bcard">${botArt(k,1,'ghost')}<div class="g"><h3>${botName(k,1)}</h3><p>${K.about}</p>${costRow(M)}<button class="big" data-bot="make" ${op&&near&&S.coins>=M.coin&&has(M.need)?'':'disabled'}>${op?near?`製造　${M.coin.toLocaleString()} 元`:'要先蓋好檢修站':`先在研究所研究${K.n}`}</button></div></div>${chip}`,wallet()); }
  const M=K.make[b.lv+1], md=b.md??1, cs=CROP_KEYS.filter(k=>inSeason(k)), [ak,ac]=(b.ask||'').split(':'), rep=b.w<70, ks=HERBS.includes(ac)?HERBS:cs;
  const set=k=='mine'?mineSet(b):k=='farm'?`<h3>要顧哪裡的田</h3>${seg(Object.entries(BFIELD).map(([i,n])=>[i,n,i!='farm'&&!soilIds().length]),b.fd||'farm','fd')}<h3>空出來的格子種什麼</h3>${seg([['','種回原本的'],...cs.map(i=>[i,ITEMS[i].name]),['no','不要種']],b.kd||'','kd')}${hgD()&&b.lv>1?`<h3>幫忙顧藥草園</h3>${seg([[1,'可以'],[0,'不用']],b.hg===0?0:1,'hg')}`:''}${b.lv>1&&tech('compost')?`<h3>幫忙撒肥料</h3>${seg([[1,'可以'],[0,'不用']],b.fz?1:0,'fz')}`:''}`
    :`<h3>要補哪些東西</h3><div class="btns seg">${SELL.map(i=>`<button data-bot="gd:${i}" class="${selOn(b,i)?'on':''}">${ic('i_'+i,1.2)}${ITEMS[i].name}</button>`).join('')}</div><h3>倉庫每種至少留幾個</h3>${seg([[0,'不用留'],[5,'5 個'],[10,'10 個'],[20,'20 個']],keepN(b),'kp')}${sweetD()&&b.lv>1?`<h3>幫忙做蛋糕</h3>${seg([[1,'可以'],[0,'不用']],b.sw===0?0:1,'sw')}${b.sw===0||!facN('bee')?'':`<h3>做哪一種蛋糕</h3>${seg([['','水果蛋糕'],['honey','蜂蜜蛋糕']],b.ck||'','ck')}`}`:''}${facAll().some(d=>d.k=='bottle')&&b.lv>1?`<h3>幫忙裝瓶</h3>${seg([[1,'可以'],[0,'不用']],b.bt===0?0:1,'bt')}`:''}${S.trk2?.on&&b.lv>2?`<h3>幫美食餐車補貨</h3>${seg([[1,'可以'],[0,'不用']],b.tk===0?0:1,'tk')}`:''}`; if(k=='fix') return fixPanel(b,tabs,pw,chip);
  return wrap('機器人',`${tabs}${pw}<div class="bcard">${botArt(k,b.lv,botDead(b)?'dead':botTired(b)?'tired':'')}<div class="g"><h3>${botName(k,b.lv)}</h3><p id="bsay">${botSay(b)}</p><div class="bwr"><span>保養度</span><span class="pb ${botTired(b)?'low':''}"><i id="bw" style="width:${b.w}%"></i></span><b id="bwt">${botWt(b)}</b></div><small id="bwd">${botDead(b)?'修好就會接著做，東西都不會不見':`照現在的功率，還能工作大約 ${botDays(b).toFixed(1)} 天`}</small>
    ${rep?`<div class="brep"><div>${needs(botRep(b))}</div><button class="big" data-bot="fix" ${has(botRep(b))?'':'disabled'}>${botFix?`再鎖緊 ${3-botFix} 下`:'修理'}</button></div>`:''}</div></div>
    ${ak=='seed'||ak=='season'?`<div class="bask"><b>${botAskT(b)}</b><div class="btns">${ks.filter(k=>k!=ac).map(k=>`<button data-bot="swap:${k}" ${S.seeds[k]>0?'':'disabled'}>${ic('i_'+k,1.3)}${ITEMS[k].name}<small>${S.seeds[k]||0} 包</small></button>`).join('')}<button data-bot="skip">先空著</button></div></div>`:ak?`<div class="bask"><b>${botAskT(b)}</b>${ac=='flour'?'磨坊可以把小麥磨成麵粉。':ac=='egg'?'雞舍和養雞場會有雞蛋。':ac=='honey'?'蜂箱會有蜂蜜。':ak=='truck'?'做一些麵包、果汁或蛋糕，':ak=='water'?'淨水廠和海邊的過濾裝置會有純水。':ak=='bot'?ac=='glass'?'玻璃窯可以燒玻璃。':(WHERE[ac]||'')+'。':'果樹、森林和農田都有水果，至少要 2 個一樣的。'}放進倉庫，他就會自己去拿。</div>`:''}
    <div class="bpm"><h3>功率</h3><div class="bsl m${md}" id="bsl"><i class="bth"></i><input type="range" min="0" max="2" step="1" value="${md}" id="bmd" aria-label="功率">${BMODE.map((m,i)=>`<span class="s${i}">${m.n}</span>`).join('')}</div><p id="bmt">${botMt(b,md)}</p></div>
    ${set}<div class="foot"><button class="big alt" data-bot="on">${b.on==0?'叫他開工':'讓他休息'}</button></div>
    ${M?`<div class="bcard up">${botArt(k,b.lv+1)}<div class="g"><h3>升級成 ${RM[b.lv+1]} 型</h3><p>${K.note[b.lv+1]}</p>${costRow(M)}<button class="big" data-bot="up" ${near&&S.coins>=M.coin&&has(M.need)?'':'disabled'}>${near?`升級　${M.coin.toLocaleString()} 元`:'要先蓋好檢修站'}</button></div></div>`:''}${chip}`,wallet()); };
const botMt=(b,i)=>`${BMODE[i].t}。用電 ${BUSE[b.lv][i]}，保養一次能工作 ${(BLIFE[b.lv]/BMODE[i].w).toFixed(1).replace('.0','')} 天`;
let bLT=0; function botLive(dt){ if((bLT+=dt)<.4) return; bLT=0; const b=bot(botSel); if($('bpw')) $('bpw').innerHTML=botPw(); if(!b||!$('bsay')) return; $('bsay').textContent=botSay(b); if(!$('bw')) return; $('bw').style.width=b.w+'%'; $('bwt').textContent=botWt(b); if(!botDead(b)) $('bwd').textContent=`照現在的功率，還能工作大約 ${botDays(b).toFixed(1)} 天`; }
const redraw=()=>{ const y=sc().scrollTop; draw(); sc().scrollTop=y; };
document.addEventListener('input',e=>{ if(e.target.id!='bmd') return; const b=bot(botSel), v=+e.target.value; if(!b) return; $('bsl').className='bsl m'+v; if(v!=(b.md??1)) sfx('tick',v*4); b.md=v; $('bmt').textContent=botMt(b,v); bLT=9; });
document.addEventListener('change',e=>{ if(e.target.id=='bmd'){ save(); e.target.blur(); } });
function botPay(M){ if(S.coins<M.coin||!has(M.need)) return false; spend(M.need); S.coins-=M.coin; S.today.invest+=M.coin; return true; }
document.addEventListener('click',e=>{ const q=e.target.closest?.('[data-tsel],[data-bot]'); if(!q||q.disabled) return; if(extraAct(q.dataset.bot||'')) return; if(q.dataset.tsel){ labSel=q.dataset.tsel; sfx('tick'); return redraw(); } const [a,v]=q.dataset.bot.split(':'), k=a=='sw'||a=='bt'||a=='tk'?'stock':botSel, K=BK[k], b=bot(k);
  if(a=='sel'){ botSel=v; botFix=0; sfx('tick'); return draw(); } if(a=='cake'){ const d=machD(); if(d) machTake(d); return redraw(); }
  if(a=='chip'){ if(!botPay(ITMAKE)) return; addItem('chip',1,0); sfx('get'); save(); hud(); return redraw(); }
  if(a=='make'){ if(b||!tech(K.tech)||!botPay(K.make[1])) return; const m=k=='farm'?'farm':'land', [x,y]=botHome(k,m); (S.bots??={})[k]={lv:1,md:1,on:1,w:100,mp:m,x:Math.round(x),y:Math.round(y)}; bump('botmake'); save(); hud(); closePanel(); return cheer({big:1,tag:'新夥伴來了！',icon:botArt(k,1,'ch'),title:botName(k,1),sub:K.start}); }
  if(!b) return;
  if(a=='up'){ const M=K.make[b.lv+1]; if(!M||!botPay(M)) return; b.lv++; b.w=100; b.jb=''; bump('botup'); save(); hud(); closePanel(); sfx('grand'); return cheer({big:1,tag:'升級完成！',icon:botArt(k,b.lv,'ch'),title:botName(k,b.lv),sub:K.note[b.lv]}); }
  if(a=='fix'){ if(b.w>=70||!has(botRep(b))) return; botFix++; sfx('hit'); if(botFix<3){ redraw(); document.querySelector('.bart')?.classList.add('bonk'); return; } botFix=0; spend(botRep(b)); b.w=100; bump('botfix'); sfx('star'); toast(`修好了！${K.n}又有精神了`); save(); hud(); return redraw(); }
  if(a=='fd') b.fd=v; if(a=='mo') b.mo=v; if(a=='kd') b.kd=v; if(a=='on') b.on=b.on==0?1:0; if(a=='sw'||a=='hg'||a=='bt'||a=='tk'||a=='pr'||a=='fz') b[a]=+v; if(a=='ck') b.ck=v; if(a=='kp') b.kp=+v; if(a=='gd') (b.gd??={})[v]=selOn(b,v)?0:1; if(a=='swap'||a=='skip'){ const [k,c]=(b.ask||'').split(':'); for(const j in b.mm||{}) if(k=='season'?!inSeason(b.mm[j]):b.mm[j]==c) a=='swap'?b.mm[j]=v:delete b.mm[j]; if(b.kd&&(b.kd==c||!inSeason(b.kd))) b.kd=a=='swap'?v:''; b.ask=''; }
  sfx('tick'); save(); redraw(); });
{ const c0=closePanel; closePanel=function(...a){ botFix=0; return c0(...a); }; }
