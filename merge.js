// ===== 整理台：兩個一樣的疊在一起，就升一級 =====
// 等級 1 一個、2 一袋（2 個）、3 一籃（4 個）、4 禮盒（8 個）。商品清單在 data.js 自動產生
const lvOf=k=>ITEMS[k]?.lv||(ITEMS[k]?.kind=='crop'?1:0), rootOf=k=>ITEMS[k]?.root||k, upOf=k=>rootOf(k)+(lvOf(k)+1), canMerge=k=>{ const l=lvOf(k); return l>0&&l<4; };
const MC=6, MR=4, MN=MC*MR; let mg=null;
const mgKeys=()=>Object.keys(ITEMS).filter(k=>canMerge(k)&&S.inv[k]>0), MK_MAPS=['farm','town','store','home'], canBench=()=>MK_MAPS.includes(S.map);
const mgOn=k=>mg.cells.reduce((a,c)=>a+(c==k?1:0),0), mgLeft=k=>(S.inv[k]||0)-mgOn(k), mgFit=k=>!mg.tab||rootOf(k)==mg.tab;
function mgFill(){ const C=mg.cells; C.forEach((k,i)=>{ if(k&&(!mgFit(k)||mgOn(k)>(S.inv[k]||0))) C[i]=null; });
  for(let pass=0;pass<2;pass++){ const free=C.map((k,i)=>k?-1:i).filter(i=>i>=0).sort(()=>Math.random()-.5), ks=mgKeys().filter(mgFit), put=k=>{ const i=free.pop(); C[i]=k; mg.fresh[i]=clock; };
    for(const k of ks) if(free.length&&mgOn(k)%2&&mgLeft(k)>0) put(k); // 先湊成對
    while(free.length>1){ const l=ks.filter(k=>mgLeft(k)>=2); if(!l.length) break; const k=pick(l); put(k); put(k); }
    while(free.length){ const l=ks.filter(k=>mgLeft(k)>0); if(!l.length) break; put(pick(l)); }
    if(C.some((k,i)=>k&&C.indexOf(k)!=i)||!ks.some(k=>S.inv[k]>=2)) break; C.fill(null); } } // 滿格卻沒有成對的，就換一批
function openMerge(){ if(!canBench()||P.act||fade||build) return; mg={cells:Array(MN).fill(null),fresh:{},sel:-1,cur:-1,tab:'',pop:-1,run:0}; mgFill(); openPanel('merge'); }
const orderLine=(o,i)=>`<div class="od ${o.done?'off':''} ${!o.done&&has(o.need)?'go':''}"><b>${o.who}</b>${Object.entries(o.need).map(([k,n])=>`<span class="need ${o.done||(S.inv[k]||0)>=n?'ok':''}">${ic('i_'+k,1.7)}<span>${ITEMS[k].name}<br>${o.done?`×${n}`:`${Math.min(S.inv[k]||0,n)}/${n}`}</span></span>`).join('')}<button data-order="${i}" ${!o.done&&has(o.need)?'':'disabled'}>${o.done?'已交貨':`交貨 ${o.pay} 元`}</button></div>`;
const orderList=()=>{ const l=(S.orders||[]).map((o,i)=>[o,i]).sort((a,b)=>a[0].done-b[0].done); return l.length?`<div class="ods">${l.map(([o,i])=>orderLine(o,i)).join('')}</div>`:'<p class="sub">今天還沒有點單。先擺攤賣出 3 件商品，就會有客人來訂貨。</p>'; };
function mergePanel(){ if(!mg) return ''; const roots=[...new Set(Object.keys(ITEMS).filter(k=>lvOf(k)&&S.inv[k]>0).map(rootOf))], more=mgKeys().filter(mgFit).reduce((a,k)=>a+Math.max(0,mgLeft(k)),0), boxes=roots.filter(r=>S.inv[r+4]>0);
  return wrap('整理台',`<h3>今天的點單</h3>${orderList()}
  <div class="tabs"><button data-mt="" class="${mg.tab?'':'on'}">全部</button>${roots.map(r=>`<button data-mt="${r}" class="${mg.tab==r?'on':''}" aria-label="${ITEMS[r].name}">${ic('i_'+r,1.6)}</button>`).join('')}</div>
  <div class="mb">${mg.cells.map((k,i)=>`<button data-mc="${i}" class="mc ${k?'l'+lvOf(k):''} ${mg.sel==i?'sel':''} ${mg.cur==i?'cur':''} ${mg.pop==i?'pop':''} ${mg.sel>=0&&k&&i!=mg.sel&&k==mg.cells[mg.sel]?'same':''} ${mg.fresh[i]>clock-.3&&mg.pop!=i?'in':''}" ${k?`aria-label="${ITEMS[k].name}"`:'tabindex="-1" aria-label="空格"'}>${k?ic('i_'+k,2.2):''}</button>`).join('')}</div>
  <p class="sub">${mg.cells.some(k=>k)?`把兩個一樣的拖在一起，或先後點一下。${more?`倉庫還有 ${more} 個會自動補上來。`:''}`:'沒有可以整理的作物了，去田裡收成吧。'}</p>
  <div class="lad">${[1,2,3,4].map(l=>{ const r=mg.tab||roots[0]||'carrot', k=l>1?r+l:r; return `<span>${ic('i_'+k,1.4)}<small>${2**(l-1)} 個<br><b>${sellPrice(k)} 元</b></small></span>`; }).join('<i>▶</i>')}</div>${boxes.length?`<p class="sub">做好的禮盒：${boxes.map(r=>`${ITEMS[r].name} ${S.inv[r+4]} 盒`).join('、')}</p>`:''}`); }
function mgMerge(a,b){ const C=mg.cells, k=C[a]; if(a==b||!k||C[b]!=k||!canMerge(k)) return false; if((S.inv[k]||0)<2){ mgFill(); draw(); return false; } const n=upOf(k), l=lvOf(n), c=(S.cost[k]||0)*2;
  S.inv[k]-=2; addItem(n,1,c); C[a]=null; C[b]=l<4?n:null; mg.sel=-1; mg.pop=b; mg.run=clock-(mg.rt??-9)<4?mg.run+1:0; mg.rt=clock; bump('merge'); sfx(l==4?'grand':'spark',l==4?0:Math.min(12,(l-2)*3+Math.min(6,mg.run))); if(l==4){ bump('giftbox'); confetti(26); }
  mgFill(); draw(); mg.pop=-1; hud(); return true; }
function mgTap(i){ const C=mg.cells; if(!C[i]){ mg.sel=-1; return draw(); } if(mg.sel>=0&&mg.sel!=i&&C[mg.sel]==C[i]) return mgMerge(mg.sel,i); mg.sel=mg.sel==i?-1:i; sfx('tick'); draw(); }
let mgD=null;
document.addEventListener('pointerdown',e=>{ if(panel!='merge'||!mg) return; const b=e.target.closest?.('[data-mc]'); if(!b||!mg.cells[+b.dataset.mc]) return; e.preventDefault(); mgD={i:+b.dataset.mc,x:e.clientX,y:e.clientY,g:null}; });
document.addEventListener('pointermove',e=>{ if(!mgD) return; if(!mgD.g&&Math.hypot(e.clientX-mgD.x,e.clientY-mgD.y)>6){ const g=mgD.g=document.createElement('div'); g.className='mgh'; g.innerHTML=ic('i_'+mg.cells[mgD.i],2.6); document.body.append(g); mg.sel=mgD.i; draw(); } if(mgD.g){ mgD.g.style.left=e.clientX+'px'; mgD.g.style.top=e.clientY+'px'; } });
const mgUp=e=>{ const d=mgD; if(!d) return; mgD=null; d.g?.remove(); if(panel!='merge'||!mg) return; if(e.type=='pointercancel'){ mg.sel=-1; return draw(); } if(!d.g) return mgTap(d.i); const t=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-mc]'); if(!t||!mgMerge(d.i,+t.dataset.mc)){ mg.sel=-1; draw(); } };
document.addEventListener('pointerup',mgUp); document.addEventListener('pointercancel',mgUp);
document.addEventListener('click',e=>{ const b=e.target.closest?.('button'); if(!b) return; if('mg' in b.dataset) return openMerge(); if('mt' in b.dataset&&mg){ mg.tab=b.dataset.mt; mg.sel=-1; mg.cells.fill(null); mgFill(); draw(); } });
function mergeKey(e){ const D={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-MC,KeyW:-MC,ArrowDown:MC,KeyS:MC}[e.code]; if(e.code=='Escape'||e.code=='KeyM') return closePanel(); if(D){ e.preventDefault(); mg.cur=mg.cur<0?0:(mg.cur+D+MN)%MN; return draw(); } if(e.code=='Space'||e.code=='Enter'){ e.preventDefault(); if(!e.repeat&&mg.cur>=0) mgTap(mg.cur); } }
// 兩台同時拿走最後一對時會變成負數：由主機把高一級的拆回來，總數不變
let fixT=0; function invFix(dt){ if((fixT-=dt)>0) return; fixT=1.2; if(net.on&&!net.leader) return; let ch=0; for(const r of CROP_KEYS) for(const l of [1,2,3]){ const k=l>1?r+l:r, u=r+(l+1); while((S.inv[k]||0)<0){ S.inv[k]+=2; S.inv[u]=(S.inv[u]||0)-1; ch=1; } } if(ch) mergeSync(); }
function mergeSync(){ if(panel=='merge'&&mg&&!mgD){ mgFill(); draw(); } }

// ---- 客人點單：當天有效，只點當季的東西
const inSeason=k=>CROPS[k].season==season(), rareNow=()=>CROP_KEYS.find(k=>CROPS[k].rare&&inSeason(k)), giftSeed=()=>pick(CROP_KEYS.filter(k=>inSeason(k)&&!CROPS[k].rare&&cropOpen(k)))||'carrot';
const orderMax=()=>[3,4,6,8][S.shop], orderCrops=()=>CROP_KEYS.filter(k=>inSeason(k)&&!CROPS[k].rare&&cropOpen(k));
function mkOrder(who){ const L=S.shop, need={}, add=()=>{ const r=rareNow(), rare=r&&L>0&&Math.random()<.2&&[1,2,3,4].some(l=>S.inv[l>1?r+l:r]>0), dish=RECIPES.filter(x=>known(x.out)&&!Object.keys(x.need).some(k=>CROPS[k]&&!inSeason(k))&&Object.keys(x.need).some(k=>CROPS[k]));
    if(L>0&&!rare&&dish.length&&Math.random()<.18){ need[pick(dish).out]=1; return; } const k=rare?r:pick(orderCrops())||'carrot', lv=rare?1+Math.floor(Math.random()*2):Math.floor(rand(...[[1,3],[1,4],[2,5],[2,5]][L])), n=Math.floor(rand(...{1:[2,5],2:[1,4],3:[1,3],4:[1,2]}[lv])); need[lv>1?k+lv:k]=n; };
  add(); if(L>=2&&Math.random()<.5) add(); const v=Object.entries(need).reduce((s,[k,n])=>s+ITEMS[k].base*n,0); return {who:who||pick(VILLAGERS),need,pay:Math.round(v*1.35/5)*5+5,done:0}; }
function newOrder(c){ if((S.orders||[]).length>=orderMax()) return false; const o=mkOrder(pick(['路過的旅人','隔壁鎮的太太','廚師學徒','慶生的一家人','小鎮的孩子'])); S.orders.push(o); const k=Object.keys(o.need)[0]; c.say=`我想訂${ITEMS[k].name}！`; c.sayT=2.6; toast(`新的點單：${Object.entries(o.need).map(([k,n])=>ITEMS[k].name+' ×'+n).join('、')}`); sfx('bell'); mergeSync(); return true; }
// ---- 稀有種子：只能從冒險帶回來
function findRare(p,n=1){ const r=rareNow(); if(!r) return; S.seeds[r]=(S.seeds[r]||0)+n; bump('rare',n); dropFx(r,p.x,p.y-8,Math.min(3,n)); cheer({tag:'稀有種子！',icon:ic('i_'+r,2.6),title:`${ITEMS[r].name}種子 ×${n}`,sub:'帶回農場種種看，能賣出好價錢'}); }
const rareRoll=(p,b)=>{ if(Math.random()<b*(S.ring=='luck'?1.5:1)) findRare(p); };
// ---- 物價改版：把舊村莊的定價換成新行情，只做一次
function econFix(){ if((S.econ||0)>=14) return; for(const k in ITEMS) S.price[k]=ITEMS[k].base; S.offers=null; S.econ=14; }
