// ===== 果樹、裝潢、鎮民作息、料理大賽、存檔碼 =====
const TREE_X=[10.5*T,12.7*T,18*T,25.6*T], HOST={x:10.4*T,y:11.4*T};
const treeAge=t=>S.day-t.day, treeRipe=t=>treeAge(t)>=TREE_DAYS&&t.got!=S.day;
const treeText=i=>{ const t=S.trees[i]; return !t?(Object.values(S.sap).some(n=>n>0)?'種下果樹苗':'可以種果樹'):treeAge(t)<TREE_DAYS?`還要 ${TREE_DAYS-treeAge(t)} 天長大`:treeRipe(t)?`搖一搖${ITEMS[t.k].name}樹`:'明天再來採'; };
let shakeTree=[0,0,0,0];
function drawTree(L,x,i){ const t=S.trees[i], y=7*T+4; if(shakeTree[i]>0) shakeTree[i]-=.016;
  if(!t){ L.push([y-20,()=>{ cx.fillStyle='rgba(120,70,30,.28)'; cx.beginPath(); cx.ellipse(x,y-2,11,5,0,0,7); cx.fill(); }]); return; }
  const o=shakeTree[i]>0?Math.sin(shakeTree[i]*70)*1.6:0;
  if(treeAge(t)<TREE_DAYS){ L.push([y,()=>spr(cx,treeAge(t)<1?'i_sapling':'tree4',x-(treeAge(t)<1?8:16)+o,y-(treeAge(t)<1?16:32))]); return; }
  L.push([y,()=>{ spr(cx,'tree0',x-16+o,y-40); if(treeRipe(t)) for(const [a,b] of [[-13,-30],[1,-35],[-5,-22]]) cx.drawImage(img,...ATLAS['i_'+t.k],x+a+o,y+b,11,11); }]); }
function useTree(i){ const t=S.trees[i];
  if(!t){ const ks=Object.keys(S.sap).filter(k=>S.sap[k]>0); if(!ks.length) return say('空的樹穴','sap',S.shop?'種子店有賣果樹苗，種下 3 天後，每天都能採水果。':'把攤位升級後，種子店就會開始賣果樹苗。');
    const k=ks[0]; S.sap[k]--; S.trees[i]={k,day:S.day,got:0}; burst(TREE_X[i],7*T,'#8a5a2c',14); sfx('plant'); bump('tree'); toast(`種下${ITEMS[k].name}樹，3 天後就會結果`); return save(); }
  if(!treeRipe(t)) return toast(treeText(i));
  t.got=S.day; shakeTree[i]=.5; sfx('pull'); for(let n=0;n<12;n++) parts.push({x:TREE_X[i]+rand(-14,14),y:7*T-rand(10,30),vx:rand(-16,16),vy:rand(0,20),t:.8,col:pick(['#7fbf4c','#9ad84c','#5fae3a']),g:30}); later(.35,()=>liftUp(t.k,2)); }
// 鎮民依時間走動
function updateFolk(dt){ placeNb(); const f=S.t/DAY_SECONDS; for(const id in FOLK){ if(FOLK[id].nb) continue; const o=FOLK[id], g=[...o.route].reverse().find(r=>f>=r[0]), dx=g[1]-o.x, dy=g[2]-o.y, d=Math.hypot(dx,dy); o.mv=d>2&&!(o.map==S.map&&dist(o,S)<24); if(!o.mv) continue; o.x+=dx/d*26*dt; o.y+=dy/d*26*dt; o.w=(o.w||0)+dt*8; o.d=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1); } }
// 市集日料理大賽
const RIVALS=['阿福伯','麵包師傅','老闆娘'];
function enterContest(k){ if(S.contest==S.day||!S.inv[k]) return; S.inv[k]--; S.contest=S.day; const mine=Math.round(ITEMS[k].base*rand(.85,1.2)+10), top=Math.min(175,46+S.day*4);
  const all=[...RIVALS.map(n=>({n,p:Math.round(rand(.55,1.05)*top)})),{n:S.cur,p:mine,me:1}].sort((a,b)=>b.p-a.p), r=all.findIndex(a=>a.me), prize=[300,150,80,30][r]; S.coins+=prize; if(!r){ bump('champ'); for(let i=0;i<5;i++) later(i*.2,()=>burst(HOST.x+rand(-40,40),HOST.y-rand(10,60),pick(['#ffe48a','#ff8aa0','#7fd0ff']),16)); } sfx(r?'get':'win'); if(!r) confetti(80);
  say('主持人',12,`${ITEMS[k].name}得到第 ${r+1} 名，獎金 ${prize} 元！<table>${all.map((a,i)=>`<tr${a.me?' class="sum"':''}><td>第 ${i+1} 名　${esc(a.n)}</td><td>${a.p} 分</td></tr>`).join('')}</table>`); save(); hud(); }
// 存檔碼：把村莊搬到另一台電腦
const saveCode=()=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S))));
function loadCode(c){ try{ const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g,'')),x=>x.charCodeAt(0)))); if(!o.v||!Array.isArray(o.plots)||![40,80,PLOT_MAX].includes(o.plots.length)||!o.inv||!o.players) return false; localStorage.setItem(SAVE_KEY,JSON.stringify(o)); return !!load(); }catch(e){ return false; } }
