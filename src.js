// ===== 點素材，看怎麼拿到：做得出來的列配方（配方裡的材料也能再點），撿得到的寫在哪裡 =====
const sFac=k=>FURN[k]&&{pic:furnPic(k,46),t:FURN[k].name}, sWant=o=>`<span class="srn">${Object.entries(o).map(([k,n])=>`<span class="need" data-src="${k}">${ic('i_'+k,1.4)}${ITEMS[k].name} ${n}</span>`).join('')}</span>`;
// 設施現在能不能用
const sState=k=>{ if(facOf(k)) return ['ok','已經蓋好了']; if(S.furn[k]>0) return ['ok','做好了，還沒放到地上']; const q=FURN[k].req; return q&&!tech(q)?['',TECH[q]&&!['astro','ship'].includes(q)?`先研究「${TECH[q].n}」，才能蓋`:'跟著主線故事走，就會開放']:['','還沒蓋。開拓區的「建造設施」可以做']; };
const sRow=(k,s,need,out)=>({...sFac(k),s,need,out,st:sState(k)});
const sAt=(a,t,s,st)=>({pic:ATLAS[a]?mobPic(a,44):ic('i_'+(NODES[a]?.item||a),2.6),t,s,st}), sIt=(k,t,s,st)=>({pic:ic('i_'+k,2.6),t,s,st});
const sMob=(k,where)=>sAt(k,'打敗'+ENEMIES[k].name,where), sBuy=(t,s)=>({pic:face(KEEPERS.shop.c,1.5,'n'),t,s});
const sGeo=()=>tech('geo')?null:['','先研究「礦物學」，礦坑裡才會出現'], sMat=k=>S.shop>=1?[sBuy('種子店：冒險素材','直接用買的，比較貴')]:[];
const SNAME=['春天','夏天','秋天','冬天'], BNAME=['第 1 到 5 層','第 6 到 10 層','第 11 到 15 層','第 16 層以下'];
const SRCM={
  wood:()=>[sAt('log','森林','把倒在地上的木頭敲開，一次 2 個'),sAt('r_red','開拓區的廢墟','拆木屋和木料堆，一次能拿好幾個')],
  orei:()=>[sAt('ore','礦坑、開拓區、雲頂山','敲開礦石'),sMob('mole','在森林西邊和礦坑前幾層')],
  wing:()=>[sMob('bat','在森林中間和東邊')], dust:()=>[sMob('ghost','在森林東邊，還有礦坑第 6、7 層附近')],
  silver:()=>[sAt('n_silver','礦坑第 2 層以下','敲開銀色的礦石。雲頂山也有'),sMob('knight','在礦坑第 3、4 層')],
  crystal:()=>[sAt('n_crystal','礦坑第 5 層以下','敲開水晶。雲頂山的雪地也有'),sAt('n_crystal','開拓區','敲開地上的水晶，一次 2 個')],
  chip:()=>[{...sRow('robo',`組裝一個，另外要 ${ITMAKE.coin} 元`,ITMAKE.need)}],
  water:()=>[{pic:ic('i_water',2.6),t:'海邊的海水過濾裝置',s:'每 30 秒做出 1 瓶',st:Object.keys(S.filt||{}).length?['ok','已經蓋好了']:['','還沒蓋。從賽馬場往西走到海邊，就能蓋']}],
  egg:()=>[{pic:mobPic('coop',46),t:'農場的雞舍',s:'每天早上去撿',st:S.coop?['ok','已經蓋好了']:['','還沒蓋。在農場可以蓋']}],
  mushroom:()=>[sAt('mushroom','森林','長在地上，走過去採'),sRow('herbg','種子店買種子，種在藥草園')],
  herb:()=>[sAt('herb','雲頂山的山腳和山路','走過去採，一次 2 個'),sRow('herbg','種子店買種子，種在藥草園')],
  iceflower:()=>[sAt('iceflower','雲頂山的雪地','走過去採'),sRow('herbg','有種子的話，可以種在藥草園')],
  berry:()=>[sAt('berrybush','森林、雲頂山的山腳','走到莓果叢旁邊採，一次 2 個')],
  sugar:()=>[sBuy('種子店','4 元一個',S.shop<1&&''),sMob('candy','在礦坑第 3 到 7 層')],
  pearl:()=>[sIt('pearl','在海邊釣魚','遇到美人魚的時候，有機會拿到')],
  cloudf:()=>[{...sAt('s_cloud','浮空島','採雲朵，或打敗雲綿羊'),st:sState('bal')}], stard:()=>[{...sAt('s_star','浮空島','敲開發亮的星石，或打敗雷雲怪'),st:sState('bal')}],
  fert:()=>[sRow('compost','放進用不到的東西，每 4 份變成 1 包')], potion:()=>[sRow('bottle','做好的藥水分裝成小瓶')],
  cshirt:()=>[sRow('dye','自己調顏色，把衣服染成彩色',{shirt:1,potion:1})], mshirt:()=>[sRow('dye','染成「今天流行」的顏色',{shirt:1,potion:1})],
  copper:()=>[sRow('smelt','用「精煉」，2 個礦石煉成 1 個。1 個煤可以煉 4 個',{chalco:2,coal:1})], tin:()=>[sRow('smelt','用「精煉」，2 個礦石煉成 1 個。1 個煤可以煉 4 個',{cass:2,coal:1})],
  iron:()=>[sRow('smelt','用「精煉」，2 個鐵礦煉成 1 個，兩種鐵礦都可以。煤和方解石各 1 個，可以煉 4 個',{magnet:2,coal:1,calcite:1})],
  bronze:()=>[sRow('smelt','先試做，找到剛好的比例，再開爐。一爐做 10 個',{copper:9,tin:1})], steel:()=>[sRow('smelt','先試做，找到剛好的比例，再開爐。一爐做 10 個',{iron:10,coal:3})],
  fgem:()=>[sRow('assay','在鑑定桌打磨',{fluor:1})], dgem:()=>[sRow('assay','在鑑定桌打磨',{diam:2})]};
function srcOf(k){ const o=[], I=ITEMS[k]; if(!I) return o; const r=rootOf(k), lv=I.kind=='crop'||I.lv>1?lvOf(k):0;
  if(I.q) return [{pic:ic('i_water',2.6),t:'煮特級料理',s:'煮同一道菜的時候，多加 1 瓶純水',need:{[I.root]:1,water:1}}].map(q=>({...q,need:{water:1}})).concat(srcOf(I.root));
  if(lv>1){ const low=lv==2?r:r+(lv-1); o.push({pic:ic('i_'+low,2.6),t:'整理台',s:'把兩個一樣的疊在一起',need:ITEMS[low]?{[low]:2}:null}); }
  if(CROPS[r]&&HERBS.includes(r)==false&&!HYB.includes(r)){ const C=CROPS[r]; o.push(sIt(r,`種${ITEMS[r].name}`,`${SNAME[C.season]??''}的作物。${C.rare?'種子店沒有賣，要去冒險才拿得到種子':'種子店有賣種子'}`,season()==C.season?['ok','現在就可以種']:['','現在季節不對，農田種不了。溫室四季都能種'])); }
  if(HYB.includes(r)) o.push(sRow('breed','用兩種作物的花粉配出新種子，再種下去'));
  if(ORCHARD[r]) o.push(sIt(r,'農場的果樹',`種子店買${ITEMS[r].name}樹苗，種下 3 天後，每天結 2 顆`));
  if(SRCM[k]) o.push(...SRCM[k]());
  if(ORES.includes(k)){ const b=BAND.map((l,i)=>l.includes(k)?i:-1).filter(i=>i>=0), lay=NODES['v_'+k].lay; o.push({...sAt('v_'+k,'礦坑'+b.map(i=>BNAME[i]).slice(0,2).join('、'),lay?`石頭很硬，要用${PICKN[lay]}才敲得動`:'敲開礦脈，一次 2 個'),st:sGeo()||(lay>(S.up.pick||0)?['',`還沒有${PICKN[lay]}，去工坊打造`]:null)}); }
  for(const f in FURN){ const F=FURN[f]; if(!F.R) continue; const R=F.R.filter(q=>q[1]==k); if(!R.length) continue; if(F.any&&(R.length>1||f=='juicer')) o.push(sRow(f,'放'+F.any)); else o.push(sRow(f,`${Object.keys(R[0][0]).length?'':'不用材料，'}${R[0][3]} 秒做 ${R[0][2]} 個`,Object.keys(R[0][0]).length?R[0][0]:null)); }
  const c=RECIPES.find(q=>q.out==k); if(c) o.push({pic:mobPic('f_stove',30),t:'用爐子煮',...(known(k)?{s:'家裡或鎮上大店都有爐子',need:c.need}:{s:'這道菜還沒學會。多聊天，或在爐子試試不同的材料'})});
  if(!c&&!o.length&&['food','odd'].includes(I.kind)) o.push({pic:mobPic('f_stove',30),t:'用爐子煮',s:'材料隨意搭配，看看會煮出什麼'}); if(['slug','rbul','sball','cell','bolt','ball'].includes(k)) o.push({pic:face(KEEPERS.work.c,1.5,'n'),t:'小鎮的工坊',s:'買了對應的武器以後，就能在這裡做'});
  const F=Object.entries(SPOTS).filter(([,q])=>q[2][k]>0).sort((a,b)=>b[1][2][k]-a[1][2][k]); if(F.length) o.push(sIt(k,'釣魚',`${F.slice(0,3).map(([,q])=>q[0]).join('、')}都釣得到`.replace(/^([^、]+)都/,'$1')));
  if(['wood','orei','wing','dust','silver'].includes(k)) o.push(...sMat(k)); return o; }
let SRS=[]; const srOff=()=>{ SRS=[]; $('srcp')?.remove(); };
function srDraw(){ const k=SRS[SRS.length-1]; if(!k) return srOff(); let e=$('srcp'); if(!e){ e=document.createElement('div'); e.id='srcp'; document.body.append(e); } const l=srcOf(k), n=S.inv[k]||0;
  e.innerHTML=`<div class="srb" role="dialog" aria-label="${ITEMS[k].name}怎麼拿到"><div class="srh">${SRS.length>1?`<button data-srx="back" aria-label="回上一個">‹</button>`:''}<span class="srp">${ic('i_'+k,3)}</span><div class="g"><h3>${ITEMS[k].name}</h3><small>倉庫有 ${n} 個</small></div><button data-srx="off" aria-label="關閉">×</button></div><div class="srl">${l.map(q=>`<div class="srr"><span class="srp">${q.pic}</span><div class="g"><b>${q.t}</b><p>${q.s}</p>${q.need?sWant(q.need):''}${q.st?`<em class="${q.st[0]}">${q.st[1]}</em>`:''}</div></div>`).join('')||'<p class="empty">還不知道要去哪裡找。</p>'}</div></div>`; e.querySelector('[data-srx=off]').focus({preventScroll:true}); }
const srOpen=k=>{ if(!ITEMS[k]) return; if(SRS[SRS.length-1]!=k) SRS.push(k); sfx('tick'); srDraw(); };
document.addEventListener('click',e=>{ const x=e.target.closest?.('[data-srx]'), s=e.target.closest?.('[data-src]'), on=$('srcp'); if(!x&&!s&&!on) return; if(s){ e.preventDefault(); e.stopImmediatePropagation(); if(!on) SRS=[]; return srOpen(s.dataset.src); }
  e.stopImmediatePropagation(); if(x?.dataset.srx=='back'){ SRS.pop(); sfx('tick'); return srDraw(); } if(x||e.target.id=='srcp') { sfx('tick'); srOff(); } },true);
addEventListener('keydown',e=>{ if(!$('srcp')) { if((e.code=='Enter'||e.code=='Space')&&e.target.dataset?.src){ e.preventDefault(); e.stopImmediatePropagation(); SRS=[]; srOpen(e.target.dataset.src); } return; } if(e.code=='Tab') return; e.stopImmediatePropagation(); if(e.code=='Escape'){ e.preventDefault(); srOff(); } },true);
{ const c0=closePanel; closePanel=function(...a){ srOff(); return c0(...a); }; }
