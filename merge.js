// ===== 整理台：兩個一樣的疊在一起，就升一級 =====
// 等級 1 一個、2 袋裝（2 個）、3 籃（4 個）、4 禮盒（8 個）。商品清單在 data.js 自動產生
const lvOf=k=>ITEMS[k]?.lv||(ITEMS[k]?.kind=='crop'?1:0), rootOf=k=>ITEMS[k]?.root||k, upOf=k=>rootOf(k)+(lvOf(k)+1), canMerge=k=>{ const l=lvOf(k); return l>0&&l<4; };
const MC=6, MR=4, MN=MC*MR; let mg=null;
const mgKeys=()=>Object.keys(ITEMS).filter(k=>canMerge(k)&&S.inv[k]>0), MK_MAPS=['farm','town','store','home'], canBench=()=>MK_MAPS.includes(S.map);
const mgOn=k=>mg.cells.reduce((a,c)=>a+(c==k?1:0),0), mgLeft=k=>avail(k)-mgOn(k), mgFit=k=>!mg.tab||rootOf(k)==mg.tab;
function mgFill(){ const C=mg.cells; C.forEach((k,i)=>{ if(k&&(!mgFit(k)||mgOn(k)>avail(k))) C[i]=null; });
  for(let pass=0;pass<2;pass++){ const free=C.map((k,i)=>k?-1:i).filter(i=>i>=0).sort(()=>Math.random()-.5), ks=mgKeys().filter(mgFit), put=k=>{ const i=free.pop(); C[i]=k; mg.fresh[i]=clock; };
    for(const k of ks) if(free.length&&mgOn(k)%2&&mgLeft(k)>0) put(k); // 先湊成對
    while(free.length>1){ const l=ks.filter(k=>mgLeft(k)>=2); if(!l.length) break; const k=pick(l); put(k); put(k); }
    while(free.length){ const l=ks.filter(k=>mgLeft(k)>0); if(!l.length) break; put(pick(l)); }
    if(C.some((k,i)=>k&&C.indexOf(k)!=i)||!ks.some(k=>avail(k)>=2)) break; C.fill(null); } } // 滿格卻沒有成對的，就換一批
// 自己排的位置記在這台電腦（每個分頁各一份），下次打開還在
let mgLay={}; try{ mgLay=JSON.parse(localStorage.getItem('heli-bench'))||{}; }catch(e){}
const layGet=t=>{ const l=mgLay[t]; return Array.from({length:MN},(_,i)=>Array.isArray(l)&&ITEMS[l[i]]&&canMerge(l[i])?l[i]:null); };
function laySave(){ if(!mg) return; const s=JSON.stringify(mgLay[mg.tab]=[...mg.cells]); if(s==mg.lay) return; mg.lay=s; try{ localStorage.setItem('heli-bench',JSON.stringify(mgLay)); }catch(e){} }
// 移到空位，或和另一格交換
function mgMove(a,b,drag){ const C=mg.cells, k=C[a]; if(a==b||!k||b<0||(C[b]&&C[b]==k)) return false; const o=C[b], pa=mcAt(a), pb=mcAt(b); C[b]=k; C[a]=o; mg.sel=-1; mg.tsel=''; mg.idle=0; mg.pop=-1; draw();
  const go=(i,p,q)=>{ if(!p||!q||calm) return; document.querySelector(`[data-mc="${i}"] .gd`)?.animate([{transform:`translate(${p.x-q.x}px,${p.y-q.y}px)`},{transform:'none'}],{duration:200,easing:'cubic-bezier(.2,.9,.3,1.2)'}); };
  if(o) go(a,pb,pa); if(!drag) go(b,pa,pb); else if(!calm) document.querySelector(`[data-mc="${b}"] .gd`)?.animate([{transform:'scale(1.25)'},{transform:'scale(.92)'},{transform:'none'}],{duration:220});
  pop(o?460:400,o?620:500,.07,.07); if(o) pop(620,460,.07,.05,.06); return true; }
const cellAt=(x,y)=>{ const r=document.querySelector('.mb')?.getBoundingClientRect(); if(!r||x<r.left||x>r.right||y<r.top||y>r.bottom||y<$('lane').getBoundingClientRect().bottom) return -1; let b=-1, bd=1e9; for(let i=0;i<MN;i++){ const p=mcAt(i), d=p?Math.hypot(p.x-x,p.y-y):1e9; if(d<bd){ bd=d; b=i; } } return b; };
function openMerge(){ if(!canBench()||P.act||fade||build) return; mg={cells:layGet(''),fresh:{},sel:-1,cur:-1,tab:'',pop:-1,run:0,line:[],cu:{},give:{},tsel:'',hold:0,first:1}; $('bench')?.remove(); mgFill(); openPanel('merge'); }
// ---- 手繪大圖（goods.png：16 種作物 × 4 級），面板專用
const GD_ORDER=['carrot','onion','asparagus','strawberry','corn','pineapple','watermelon','tomato','potato','yam','pumpkin','grape','radish','cauli','cabbage','blueberry'];
const gd=(k,px)=>{ const c=GD_ORDER.indexOf(rootOf(k)), l=lvOf(k); if(c<0||!l) return `<i class="gdx" style="width:${px}px;height:${px}px">${ic('i_'+k,px/18)}</i>`; return `<i class="gd" style="width:${px}px;height:${px}px;background-size:${px*16}px ${px*4}px;background-position:-${c*px}px -${(l-1)*px}px"></i>`; };
const benchHtml=()=>{ const roots=[...new Set(Object.keys(ITEMS).filter(k=>lvOf(k)&&S.inv[k]>0).map(rootOf))], more=mgKeys().filter(mgFit).reduce((a,k)=>a+Math.max(0,mgLeft(k)),0), tray=trayKeys(), held=mgHeld();
  return `<div class="tray">${tray.length?tray.map(k=>`<button data-tr="${k}" class="tri ${held==k?'sel':''}" aria-label="${ITEMS[k].name}，${avail(k)} 個">${gd(k,50)}<small>×${avail(k)}</small></button>`).join(''):'<span>做好的禮盒和客人要的料理會放在這裡</span>'}</div>
  <div class="mb">${mg.cells.map((k,i)=>`<button data-mc="${i}" class="mc ${k?'l'+lvOf(k):''} ${mg.sel==i?'sel':''} ${mg.cur==i?'cur':''} ${mg.hid==i?'hid':''} ${mg.sel>=0&&k&&i!=mg.sel&&k==mg.cells[mg.sel]?'same':''} ${mg.fresh[i]>clock-.3&&mg.pop!=i?'in':''}" ${k?`aria-label="${ITEMS[k].name}"`:'tabindex="-1" aria-label="空格"'}>${k?gd(k,68):''}</button>`).join('')}</div>
  <p class="sub">${mg.cells.some(k=>k)||tray.length?`一樣的拖在一起會升級，不一樣的會交換位置，也可以拖到空格。${more?`倉庫還有 ${more} 個會自動補上來。`:''}`:'沒有可以整理的作物了，去田裡收成吧。'}</p>
  <div class="tabs"><button data-mt="" class="${mg.tab?'':'on'}">全部</button>${roots.map(r=>`<button data-mt="${r}" class="${mg.tab==r?'on':''}" aria-label="${ITEMS[r].name}">${gd(r,34)}</button>`).join('')}</div>
  <div class="lad">${[1,2,3,4].map(l=>{ const r=mg.tab||roots[0]||'carrot', k=l>1?r+l:r; return `<span>${gd(k,42)}<small>${2**(l-1)} 個<br><b>${sellPrice(k)} 元</b></small></span>`; }).join('<i>▶\uFE0E</i>')}</div>`; };
const mergePanel=()=>mg?wrap('整理台',`<div id="lane"><svg class="wire" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 9 100 2" vector-effect="non-scaling-stroke"/></svg><div id="cus"></div><div class="desk"></div><p id="lmsg"></p></div><button id="lnext" data-lnext hidden></button><div id="bench">${benchHtml()}</div>`):'';
function mgMerge(a,b,drag){ const C=mg.cells, k=C[a]; if(a==b||!k||C[b]!=k||!canMerge(k)) return false; if(avail(k)<2){ mgFill(); draw(); return false; } const n=upOf(k), l=lvOf(n), c=(S.cost[k]||0)*2;
  S.inv[k]-=2; addItem(n,1,c); C[a]=null; C[b]=l<4?n:null; mg.sel=-1; mg.pop=b; mg.run=clock-(mg.rt??-9)<4?mg.run+1:0; mg.rt=clock; bump('merge'); if(l==4) bump('giftbox'); const pa=mcAt(a), pb=mcAt(b);
  mgFill(); draw(); mg.pop=-1; mg.idle=0; hud(); mfxMerge(k,n,l,pa,pb,drag,b); return true; }
function mgTap(i){ const C=mg.cells; mg.tsel=''; if(!C[i]){ if(mg.sel>=0&&mgMove(mg.sel,i)) return; mg.sel=-1; return draw(); } if(mg.sel>=0&&mg.sel!=i&&C[mg.sel]==C[i]) return mgMerge(mg.sel,i); mg.sel=mg.sel==i?-1:i; mg.idle=0; pop(520,700,.05,.05); draw(); }
let mgD=null; // 拖曳中的東西：i 是台面格子（托盤的是 -1），k 是商品
document.addEventListener('pointerdown',e=>{ if(panel!='merge'||!mg||mgD) return; const b=e.target.closest?.('[data-mc],[data-tr]'); if(!b) return; const t=b.dataset.tr, i=t?-1:+b.dataset.mc, k=t||mg.cells[i]; if(!k){ if(mg.sel>=0){ e.preventDefault(); mgTap(i); } return; } e.preventDefault(); mgD={i,k,x:e.clientX,y:e.clientY,g:null}; });
const cuAt=(x,y)=>{ const L=$('lane')?.getBoundingClientRect(); if(!L||y>L.bottom+6||y<L.top-30) return -1; let b=-1, bd=100; for(const i of mg.line){ const c=mg.cu[i]; if(!c||c.out) continue; const d=Math.abs(L.left+c.x-x); if(d<bd){ bd=d; b=i; } } return b; };
document.addEventListener('pointermove',e=>{ const d=mgD; if(!d||!mg) return; if(!d.g&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>6){ const g=d.g=document.createElement('div'); g.className='mgh'; g.innerHTML=gd(d.k,86); mg.idle=0; document.body.append(g); mg.sel=d.i; mg.tsel=d.i<0?d.k:''; draw(); } if(d.g){ d.g.style.left=e.clientX+'px'; d.g.style.top=e.clientY+'px'; const o=cuAt(e.clientX,e.clientY); if(o!=d.o){ d.o=o; for(const i in mg.cu) mg.cu[i].el.classList.toggle('over',+i==o); } const t=o<0&&d.i>=0?cellAt(e.clientX,e.clientY):-1; if(t!=d.t){ d.t=t; document.querySelectorAll('.mc.dst').forEach(e=>e.classList.remove('dst')); if(t>=0&&t!=d.i) document.querySelector(`[data-mc="${t}"]`)?.classList.add('dst'); } } });
const mgUp=e=>{ const d=mgD; if(!d) return; mgD=null; d.g?.remove(); if(panel!='merge'||!mg) return; for(const i in mg.cu) mg.cu[i].el.classList.remove('over'); if(e.type=='pointercancel'){ mg.sel=-1; mg.tsel=''; return draw(); }
  if(!d.g){ if(d.i>=0) return mgTap(d.i); mg.sel=-1; mg.tsel=mg.tsel==d.k?'':d.k; pop(520,700,.05,.05); return draw(); }
  const o=cuAt(e.clientX,e.clientY); if(o>=0) return cuGive(o,d.k); const t=d.i<0||mg.cells[d.i]!=d.k?-1:cellAt(e.clientX,e.clientY); if(t<0||!(mgMerge(d.i,t,1)||mgMove(d.i,t,1))){ mg.sel=-1; mg.tsel=''; draw(); } };
document.addEventListener('pointerup',mgUp); document.addEventListener('pointercancel',mgUp);
document.addEventListener('click',e=>{ const b=e.target.closest?.('button'); if(!b) return; if('mg' in b.dataset) return openMerge(); if(panel=='merge'&&mg&&'cu' in b.dataset){ const k=mgHeld(), i=+b.dataset.cu; return k?cuGive(i,k):cuAll(i); } if(mg&&'lnext' in b.dataset) return laneTurn(); if('mt' in b.dataset&&mg){ laySave(); mg.tab=b.dataset.mt; mg.sel=-1; mg.cells=layGet(mg.tab); mgFill(); draw(); } });
function mergeKey(e){ const D={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-MC,KeyW:-MC,ArrowDown:MC,KeyS:MC}[e.code]; if(e.code=='Escape'||e.code=='KeyM') return closePanel(); const q=/^(?:Digit|Numpad)([1-4])$/.exec(e.code); if(q){ const i=mg.line[q[1]-1]; if(!e.repeat&&mg.cu[i]&&!mg.cu[i].out) cuAll(i); return; } if(D){ e.preventDefault(); mg.cur=mg.cur<0?0:(mg.cur+D+MN)%MN; return draw(); } if(e.code=='Space'||e.code=='Enter'){ e.preventDefault(); if(!e.repeat&&mg.cur>=0) mgTap(mg.cur); } }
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

// 賣完的格子直接清空，不留舊商品
let shT=0; function shelfClean(dt){ if((shT-=dt)>0) return; shT=.5; if(net.on&&!net.leader) return; S.shelf.forEach((k,i)=>{ if(k&&!(S.inv[k]>0)) S.shelf[i]=null; }); }

// ---- 合成特效：畫在最上層的透明畫布
let mfx=null; const mcAt=i=>{ const r=document.querySelector(`[data-mc="${i}"]`)?.getBoundingClientRect(); return r?{x:r.left+r.width/2,y:r.top+r.height/2,w:Math.min(r.width,90)}:null; };
function pop(f0,f1,d=.1,v=.09,at=0){ if(muted||!started) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const t=ac.currentTime+at, o=ac.createOscillator(), g=ac.createGain(); o.type='sine'; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d*.7); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0005,t+d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+d+.02); }catch(e){} }
const JUICE={carrot:['#ff9a3c','#ffd08a','#8fd05e'],onion:['#f0b060','#ffe6b8','#c8803a'],asparagus:['#8fd05e','#d2f09a','#4f9a45'],strawberry:['#ff5a78','#ffb8c4','#8fd05e'],corn:['#ffd64a','#fff3a8','#8fd05e'],pineapple:['#ffc23c','#ffeaa0','#6fae4a'],watermelon:['#ff5a68','#8ad66a','#e9f7c8'],tomato:['#ff6a4a','#ffc0a8','#8fd05e'],potato:['#e0b26c','#f8e0b0','#b8843f'],yam:['#c8507f','#ffc86a','#e898b8'],pumpkin:['#ff8f33','#ffd08a','#6fae4a'],grape:['#9a62e0','#d9c0ff','#8fd05e'],radish:['#ff6f92','#ffd0dc','#8fd05e'],cauli:['#fffdf0','#ecdcb8','#8fd05e'],cabbage:['#b0e07a','#f0ffd0','#6fae4a'],blueberry:['#5f86f0','#c0d4ff','#8fd05e']};
function mfxOn(){ if(!mfx){ const c=document.createElement('canvas'); c.className='mfx'; document.body.append(c); mfx={c,x:c.getContext('2d'),p:[]}; } const d=mfx.d=Math.min(2,devicePixelRatio||1), W=Math.round(innerWidth*d), H=Math.round(innerHeight*d); if(mfx.c.width!=W||mfx.c.height!=H){ mfx.c.width=W; mfx.c.height=H; } return mfx.p; }
function mfxBurst(x,y,n,cols,v,life=.8){ if(calm) n=Math.ceil(n/4); for(let i=0;i<n;i++){ const a=rand(0,6.28), s=rand(.35,1)*v; mfx.p.push({k:pick(['dot','dot','star','leaf']),x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.35,g:v*1.9,t:0,d:life*rand(.7,1.2),r:rand(3.5,8),c:pick(cols),a:rand(0,6),w:rand(-9,9)}); } }
function mfxMerge(k,n,l,a,b,drag,cell){ if(!b) return; const J=JUICE[rootOf(k)], run=mg.run, big=[0,0,1,1.35,1.9][l];
  const go=()=>{ document.querySelector(`[data-mc="${cell}"]`)?.classList.remove('hid'); mg.hid=-1; if(panel!='merge') return; const P=mfxOn();
    P.push({k:'flash',x:b.x,y:b.y,t:0,d:.26,r:b.w*.75*big},{k:'ring',x:b.x,y:b.y,t:0,d:.42,r:b.w*1.05*big,c:'#fff'},{k:'ring',x:b.x,y:b.y,t:-.07,d:.5,r:b.w*1.4*big,c:J[0]}); mfxBurst(b.x,b.y,[0,0,16,26,44][l],J,b.w*2.6*big); for(let i=0;i<(calm?2:3+l*2);i++) P.push({k:'twk',x:b.x+rand(-.8,.8)*b.w*big,y:b.y+rand(-.7,.6)*b.w*big,t:-rand(0,.35),d:rand(.35,.6),r:rand(7,14)});
    const up=sellPrice(n)-2*sellPrice(k); if(l<4) P.push({k:'txt',s:ITEMS[n].name,s2:up>0?`多賺 ${up} 元`:'',x:b.x,y:b.y-b.w*.62,t:0,d:1.15,z:l>2?22:18}); if(run>0&&l<4) P.push({k:'combo',s:`${run+1} 連合成！`,x:b.x,y:b.y+b.w*.72,t:0,d:.8,z:Math.min(26,15+run*2)});
    document.querySelector(`[data-mc="${cell}"]`)?.classList.add('boom');
    if(!calm) [-1,1,-MC,MC].forEach(q=>{ if((q==-1&&cell%MC==0)||(q==1&&cell%MC==MC-1)) return; document.querySelector(`[data-mc="${cell+q}"] .gd`)?.animate([{transform:'none'},{transform:`translate(${q==1?7:q==-1?-7:0}px,${q==MC?7:q==-MC?-7:0}px) scale(.9)`},{transform:'none'}],{duration:260,easing:'ease-out'}); });
    const s=Math.min(9,run)*50; if(l<4){ pop(330+s,720+s,.13,.13); pop(660+s*1.3,990+s*1.3,.22,.07,.06); if(l==3) pop(1320+s,1320+s,.3,.05,.14); }
    else { [523,659,784,1047,1319].forEach((f,i)=>pop(f,f,.32,.09,i*.075)); pop(1568,1568,.7,.06,.42); if(!calm) document.querySelector('.mb')?.animate([{transform:'none'},{transform:'translate(-5px,3px)'},{transform:'translate(5px,-3px)'},{transform:'translate(-3px,-2px)'},{transform:'none'}],{duration:280}); mfxGift(n); } };
  if(drag||!a) return go(); // 點選時，先飛過去再合起來
  mg.hid=cell; document.querySelector(`[data-mc="${cell}"]`)?.classList.add('hid'); const P=mfxOn(); P.push({k:'fly',i:k,x0:b.x,y0:b.y,x:b.x,y:b.y,h:0,w:b.w,t:0,d:.16},{k:'fly',i:k,x0:a.x,y0:a.y,x:b.x,y:b.y,w:b.w,t:0,d:.16,end:go}); }
function mfxGift(n){ document.querySelector('.gift')?.remove(); const e=document.createElement('div'), quick=S.stat.giftbox>3; e.className='gift'; e.innerHTML=`<div class="gin"><span class="ray"></span>${gd(n,Math.round(Math.min(260,innerWidth*.55)))}<b>${ITEMS[n].name}完成！</b><small>一盒可以賣 ${sellPrice(n)} 元</small></div>`; document.body.append(e); const x=innerWidth/2,y=innerHeight*.42, P=mfxOn(); mfxBurst(x,y,60,['#ffe48a','#fff','#ff9ab0','#b48af0','#8fe0c0'],420,1.2); for(let i=0;i<(calm?3:14);i++) P.push({k:'twk',x:x+rand(-170,170),y:y+rand(-150,130),t:-rand(0,.7),d:.6,r:rand(10,22)}); setTimeout(()=>e.classList.add('out'),quick?900:1600); setTimeout(()=>e.remove(),quick?1200:1900); }
function mfxDeliver(x,y,pay){ const t=$('coins')?.getBoundingClientRect(), P=mfxOn(), tx=t?t.left+10:innerWidth-80, ty=t?t.top+14:30; for(let k=0;k<(calm?4:14);k++) P.push({k:'coin',x0:x+rand(-40,40),y0:y+rand(-20,26),x:tx,y:ty,t:-.15-k*.035,d:.62,h:rand(-90,40)}); mfxBurst(x,y,20,['#ffe48a','#fff','#9be07a'],240); P.push({k:'txt',s:`＋${pay} 元`,x,y:y-8,t:0,d:1.5,z:32}); [784,988,1319].forEach((f,i)=>pop(f,f,.2,.08,i*.07)); }
function star4(c,r){ c.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, q=i%2?r*.24:r; c.lineTo(Math.cos(a)*q,Math.sin(a)*q); } c.fill(); }
const gdImg=new Image(); gdImg.src=new URL('goods.png?'+(document.querySelector('script[src*="merge.js"]')?.getAttribute('src').split('?')[1]||''),location.href).href; document.documentElement.style.setProperty('--goods',`url("${gdImg.src}")`);
function mfxStep(dt){ if(panel=='merge'&&mg) laneStep(dt); if(panel=='merge'&&mg&&!mgD){ mg.idle=(mg.idle||0)+dt; if(mg.idle>5){ mg.idle=1.5; const C=mg.cells, i=mg.sel>=0||calm?-1:C.findIndex((k,i)=>k&&canMerge(k)&&C.indexOf(k,i+1)>0); if(i>=0) for(const j of [i,C.indexOf(C[i],i+1)]) document.querySelector(`[data-mc="${j}"] .gd`)?.animate([{transform:'none'},{transform:'rotate(-9deg) scale(1.1)'},{transform:'rotate(9deg) scale(1.1)'},{transform:'rotate(-6deg) scale(1.06)'},{transform:'none'}],{duration:620}); } }
  if(!mfx) return; if(!mfx.p.length){ if(mfx.dirty){ mfx.x.setTransform(1,0,0,1,0,0); mfx.x.clearRect(0,0,mfx.c.width,mfx.c.height); mfx.dirty=0; } return; }
  const P=mfxOn(), c=mfx.x, F='system-ui,"Noto Sans TC",sans-serif'; mfx.dirty=1; c.setTransform(mfx.d,0,0,mfx.d,0,0); c.clearRect(0,0,innerWidth,innerHeight);
  for(const p of [...P]){ p.t+=dt; if(p.t<0) continue; const u=p.t/p.d; if(u>=1){ P.splice(P.indexOf(p),1); if(p.k=='coin') pop(1500,1900,.05,.03); p.end?.(); continue; } const e=1-(1-u)**3; c.save();
    if(p.k=='flash'){ const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*(.6+e*.6)); g.addColorStop(0,`rgba(255,255,255,${1-u})`); g.addColorStop(.5,`rgba(255,244,190,${.75*(1-u)})`); g.addColorStop(1,'rgba(255,240,170,0)'); c.fillStyle=g; c.fillRect(p.x-p.r*1.3,p.y-p.r*1.3,p.r*2.6,p.r*2.6); }
    else if(p.k=='ring'){ c.globalAlpha=1-u; c.strokeStyle=p.c; c.lineWidth=9*(1-u)+1; c.beginPath(); c.arc(p.x,p.y,p.r*(.25+e*.75),0,7); c.stroke(); }
    else if(p.k=='twk'){ c.translate(p.x,p.y); c.rotate(u*1.4); const s=Math.sin(u*Math.PI)*p.r; c.fillStyle='#fff'; star4(c,s*1.25); c.fillStyle='#ffe98a'; star4(c,s*.8); }
    else if(p.k=='txt'||p.k=='combo'){ const s=p.t<.16?.4+p.t/.16*.75:p.t<.24?1.15-(p.t-.16)*1.9:1; c.translate(Math.max(90,Math.min(innerWidth-90,p.x)),Math.max(30,p.y-e*22)); c.scale(s,s); c.globalAlpha=u>.72?(1-u)/.28:1; c.font=`900 ${p.z}px ${F}`; c.textAlign='center'; c.lineJoin='round'; c.lineWidth=6; c.strokeStyle=p.k=='combo'?'#c23b4b':'#5b3a2e'; c.strokeText(p.s,0,0); c.fillStyle=p.k=='combo'?'#fff3a8':'#fff'; c.fillText(p.s,0,0); if(p.s2){ c.font=`900 ${p.z-3}px ${F}`; c.strokeText(p.s2,0,p.z+2); c.fillStyle='#ffe066'; c.fillText(p.s2,0,p.z+2); } }
    else if(p.k=='fly'||p.k=='coin'){ const q=u*u*(3-2*u), x=p.x0+(p.x-p.x0)*q, y=p.y0+(p.y-p.y0)*q+(p.h??-26)*Math.sin(u*Math.PI); if(p.k=='fly'){ const i=GD_ORDER.indexOf(rootOf(p.i)), w=p.w*(1+.18*Math.sin(u*Math.PI)); if(gdImg.width) c.drawImage(gdImg,i*144,(lvOf(p.i)-1)*144,144,144,x-w/2,y-w/2,w,w); } else { const w=Math.abs(Math.cos(p.t*13))*8+2; for(const [col,X,Y,A,B] of [['#b9771c',x,y,w+2,11],['#ffd64a',x,y,w,9],['#fff3a8',x-w*.25,y-2,w*.35,4]]){ c.fillStyle=col; c.beginPath(); c.ellipse(X,Y,A,B,0,0,7); c.fill(); } } }
    else { p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.g*dt; p.vx*=1-dt*1.5; p.a+=p.w*dt; c.translate(p.x,p.y); c.rotate(p.a); c.globalAlpha=u>.6?(1-u)/.4:1; c.fillStyle=p.c; const s=p.r*(1-u*.5); if(p.k=='star') star4(c,s*1.5); else { c.beginPath(); if(p.k=='leaf') c.ellipse(0,0,s*1.25,s*.55,0,0,7); else c.arc(0,0,s*.8,0,7); c.fill(); if(p.k=='dot'){ c.fillStyle='rgba(255,255,255,.6)'; c.beginPath(); c.arc(-s*.25,-s*.25,s*.22,0,7); c.fill(); } } }
    c.restore(); } }

// ---- 排隊的客人：點菜單夾在鐵絲上，貨品拖到客人面前就交給他
// 還沒湊齊的先記在 mg.give（沒有真的扣掉），湊齊才一次交貨；中途關掉會全部退回
const resv=k=>{ let n=0; if(mg) for(const i in mg.give) n+=mg.give[i][k]||0; return n; }, avail=k=>(S.inv[k]||0)-resv(k), mgHeld=()=>mg.sel>=0?mg.cells[mg.sel]:mg.tsel;
const cuLeft=(i,k)=>(S.orders[i]?.need[k]||0)-(mg.give[i]?.[k]||0);
const trayKeys=()=>{ const s=new Set(); for(const k in ITEMS) if(lvOf(k)==4&&avail(k)>0) s.add(k); (S.orders||[]).forEach((o,i)=>{ if(!o.done) for(const k in o.need) if(cuLeft(i,k)>0&&avail(k)>0&&!mgOn(k)) s.add(k); }); return [...s]; };
const whoC=(w,i)=>[...Object.values(FOLK),...Object.values(KEEPERS)].find(v=>v.name==w)?.c??([...w].reduce((a,c)=>a+c.charCodeAt(0),i*5)%15);
const lanePer=()=>Math.max(2,Math.min(4,Math.floor(($('lane')?.clientWidth||640)/150)));
function laneSync(){ const L=$('lane'); if(!L||!mg) return; const O=S.orders||[], held=mgHeld();
  for(const i in mg.give) for(const k in mg.give[i]) if(!O[i]||O[i].done) delete mg.give[i][k]; else while(mg.give[i][k]>0&&avail(k)<0) mg.give[i][k]--; // 被別人賣掉就退回
  for(const i in mg.cu) if(!mg.cu[i].out&&(!O[i]||O[i].done)) cuOut(i,1);
  mg.line=mg.line.filter(i=>O[i]&&!O[i].done); O.forEach((o,i)=>{ if(!o.done&&!mg.line.includes(i)) mg.line.push(i); });
  const n=lanePer(), W=L.clientWidth;
  mg.line.forEach((i,p)=>{ let c=mg.cu[i]; if(p>=n){ if(c&&!c.out){ c.el.remove(); delete mg.cu[i]; } return; } if(c?.out) return; const o=O[i];
    if(!c){ const el=document.createElement('button'); el.className='cu'; el.dataset.cu=i; el.innerHTML='<span class="tick"></span><canvas width="16" height="32"></canvas><span class="who"></span><span class="bub"></span>'; el.querySelector('.who').textContent=o.who; el.style.setProperty('--sw',(-rand(0,3)).toFixed(2)+'s'); $('cus').append(el); c=mg.cu[i]={el,cv:el.querySelector('canvas'),x:mg.first?null:W+90+p*40,w:rand(0,6),mv:0}; }
    const E=Object.entries(o.need), h=`${E.map(([k,q])=>{ const g=mg.give[i]?.[k]||0; return `<span class="${g>=q?'ok':''}"><b>${ITEMS[k].name.replace(/^(袋裝|特級)/,'$1<wbr>').replace(/(禮盒|濃湯|拼盤|聖代|火鍋|烤魚)$/,'<wbr>$1')}</b>${gd(k,40)}<i>${g>=q?'✓':q>1||g?`${g}/${q}`:'×1'}</i></span>`; }).join('')}<em>${o.pay} 元</em>`;
    if(c.h!=h){ c.h=h; c.el.querySelector('.tick').innerHTML=h; c.el.setAttribute('aria-label',`${o.who}想要${E.map(([k,q])=>`${ITEMS[k].name} ${q} 個`).join('、')}，${o.pay} 元`); }
    c.el.classList.toggle('go',E.every(([k])=>avail(k)>=cuLeft(i,k))); c.el.classList.toggle('want',!!held&&cuLeft(i,held)>0); });
  const more=mg.line.length-n, b=$('lnext'); b.hidden=more<=0; if(more>0) b.innerHTML=`後面還有 ${more} 位，<u>先招呼下一位</u>`;
  $('lmsg').textContent=mg.line.length||Object.keys(mg.cu).length?'':O.length?'今天的客人都拿到貨了！':'今天還沒有客人來訂貨。先擺攤賣出 3 件商品，就會有人來。'; }
function cuSay(i,t){ const c=mg.cu[i]; if(!c) return; const b=c.el.querySelector('.bub'); b.textContent=t; b.classList.add('on'); c.sayT=1.3; }
function cuOut(i,ok){ const c=mg.cu[i]; if(!c) return; c.out=1; c.wait=ok?.8:0; if(ok){ cuSay(i,'謝謝！'); mg.hold=.8; } c.el.classList.remove('go','want','over'); c.el.classList.add('out'); c.el.tabIndex=-1; mg.cu['x'+(mg.xn=(mg.xn||0)+1)]=c; delete mg.cu[i]; if(ok){ const o=S.orders[i]; if(o) c.got=Object.keys(o.need)[0]; if(c.got){ const g=document.createElement('span'); g.className='got'; g.innerHTML=gd(c.got,48); c.el.append(g); } c.sayT=1.6; c.el.querySelector('.bub').textContent='謝謝！'; } }
function laneTurn(){ if(mg.line.length<2) return; const i=mg.line.shift(); mg.line.push(i); cuOut(i,0); pop(440,560,.07,.06); draw(); }
const cuPos=i=>{ const r=mg.cu[i]?.el.querySelector('canvas').getBoundingClientRect(); return r?{x:r.left+r.width/2,y:r.top+r.height*.35}:{x:innerWidth/2,y:200}; };
// 把手上的 k 交給第 i 位客人：需要幾個就給幾個
function cuGive(i,k,quiet){ const c=mg.cu[i]; if(!c||c.out||!S.orders[i]||S.orders[i].done) return; const need=cuLeft(i,k), n=Math.min(need,avail(k)), from=mg.sel; mg.sel=-1; mg.tsel='';
  if(n<=0){ if(need>0) mgFill(); else { cuSay(i,S.orders[i].need[k]?'這個夠了':'我沒有點這個'); if(!calm) c.el.querySelector('canvas').animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],{duration:320}); pop(300,240,.12,.06); } draw(); return; }
  (mg.give[i]??={})[k]=(mg.give[i]?.[k]||0)+n; if(from>=0&&mg.cells[from]==k&&mgOn(k)>avail(k)) mg.cells[from]=null; const p=cuPos(i); mfxOn(); mfxBurst(p.x,p.y,10,JUICE[rootOf(k)]||['#ffe48a','#fff','#ffb8a0'],150,.6); pop(620,930,.12,.1);
  if(Object.keys(S.orders[i].need).every(q=>cuLeft(i,q)<=0)){ const g=mg.give[i], pay=S.orders[i].pay; delete mg.give[i]; if(deliverOrder(i)) mfxDeliver(p.x,p.y-66,pay); else mg.give[i]=g; } else if(!quiet) cuSay(i,avail(k)<=0&&cuLeft(i,k)>0?`還要 ${cuLeft(i,k)} 個`:'還差一樣喔');
  mgFill(); draw(); hud(); }
// 沒有拿東西就點客人（或按數字鍵）：倉庫裡他要的全部交給他
function cuAll(i){ const o=S.orders[i]; if(!o||o.done||mg.cu[i]?.out) return; const l=Object.keys(o.need).filter(k=>cuLeft(i,k)>0&&avail(k)>0); if(!l.length){ const k=Object.keys(o.need).find(k=>cuLeft(i,k)>0); cuSay(i,`我想要${ITEMS[k].name}`); pop(420,420,.08,.05); return; } for(const k of l) if(!o.done) cuGive(i,k); }
function laneStep(dt){ const L=$('lane'), W=L?.clientWidth; if(!W) return; const n=lanePer(); if(mg.n!=n){ mg.n=n; laneSync(); } if(mg.hold>0) mg.hold-=dt; mg.first=0;
  for(const i in mg.cu){ const c=mg.cu[i]; let tx; if(c.out){ if(c.wait>0){ c.wait-=dt; tx=c.x; } else tx=-110; } else { const p=mg.line.indexOf(+i); tx=mg.hold>0&&c.x!=null?c.x:(p+.5)*W/n; c.x??=tx; }
    const d=tx-c.x, s=270*dt; c.x+=Math.abs(d)<=s?d:Math.sign(d)*s; const mv=Math.abs(d)>1; if(mv!=c.mv){ c.mv=mv; c.el.classList.toggle('mv',mv); } c.el.style.transform=`translateX(${c.x.toFixed(1)}px) translateX(-50%)`;
    if(c.sayT>0&&(c.sayT-=dt)<=0) c.el.querySelector('.bub').classList.remove('on');
    if(c.out&&c.x<=-105){ c.el.remove(); delete mg.cu[i]; if(!Object.keys(mg.cu).length) laneSync(); continue; }
    c.w+=dt*(mv?10:5); const f=Math.floor(c.w)%6, dir=mv?(d<0?2:0):3, key=dir*12+f+(mv?6:0); if(key!=c.key&&img.width){ c.key=key; const who=c.c??=whoC(S.orders[c.el.dataset.cu]?.who||'',+c.el.dataset.cu); if(typeof who=='string'){ if(c.cv.width!=24){ c.cv.width=24; c.cv.style.cssText+=';width:72px;margin-left:-36px'; } const x=c.cv.getContext('2d'), a=ATLAS['a_'+who]; x.clearRect(0,0,24,32); x.drawImage(img,a[0]+(dir%2*6+f)*24,a[1]+((dir>>1)+(mv?2:0))*32,24,32,0,0,24,32); return; } const a=ATLAS['n'+who], x=c.cv.getContext('2d'); x.clearRect(0,0,16,32); x.drawImage(img,a[0]+(dir*6+f)*16,a[1]+(mv?32:0),16,32,0,0,16,32); } } }
