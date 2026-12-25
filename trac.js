// ===== 耕耘機：播種、收割（全村一台，停在農場） =====
// S.trk 停車位置；S.hop 種子箱（大家共用）；P.trac 正在開（只存在這台電腦）
const HOP_MAX=80, TRAC_W=1; let tracMode='sow', tracLast='', tracIdle=0;
const hopN=()=>Object.values(S.hop||{}).reduce((a,n)=>a+Math.max(0,n),0), hopNext=()=>S.hop?.[S.sel]>0&&inSeason(S.sel)?S.sel:Object.keys(S.hop||{}).find(k=>S.hop[k]>0&&inSeason(k));
const tracSpot=()=>S.trk?.x?S.trk:{x:15.6*T,y:15.4*T}, tracMate=()=>others().find(o=>o.tr>0&&o.v);
const tracSpots=()=>S.up.tractor&&!P.trac&&!tracMate()?[{id:'trac',t:'使用耕耘機',x:tracSpot().x,y:tracSpot().y+2,r:24}]:[];
// 站在耕耘機旁：空白鍵、R、H 都以耕耘機優先（停在田裡也上得去）
const tracNear=(r=24)=>S.map=='farm'&&!P.trac&&!!S.up.tractor&&!tracMate()&&Math.hypot(tracSpot().x-S.x,tracSpot().y+2-S.y)<r;
function tracOn(){ if(!S.up.tractor||P.trac||P.act||fade||build||S.map!='farm') return; if(tracMate()) return toast('夥伴正在開耕耘機'); const s=tracSpot(); S.x=s.x; S.y=s.y; P.ride=P.bike=0; P.trac=1; tracLast=''; P.dir=0; if(tracMode=='sow'&&!hopN()) tracMode='cut'; if(blocked(maps.farm,S.x,S.y)) unstick(); closePanel(); sfx('dig'); burst(S.x-14,S.y-24,'#d8d2e0',8); toast('空白鍵切換播種和收割，按 R 下車'); }
function tracOff(){ if(!P.trac) return; P.trac=0; S.trk={x:Math.round(clamp(S.x,24,maps.farm.w*T-24)),y:Math.round(S.y)}; P.moving=false; sfx('roll'); if(S.map=='farm'){ for(const [a,b] of [[0,14],[-22,0],[22,0],[0,-14]]) if(!blocked(maps.farm,S.x+a,S.y+b)){ S.x+=a; S.y+=b; break; } } save(); hud(); }
function tracToggle(){ tracMode=tracMode=='sow'?'cut':'sow'; tracLast=''; sfx('tick'); ringFx(S.x,S.y-10,tracMode=='sow'?'#9be07a':'#ffd64a',30); float('farm',S.x,S.y-46,tracMode=='sow'?'播種模式':'收割模式',tracMode=='sow'?'#c8f59a':'#ffe48a'); }
// 農具的寬度是 3 格，和前進方向垂直；播種在車後、收割在車前
function tracCells(d=P.dir,x=S.x,y=S.y,m=tracMode){ const v=DV[d], q=m=='sow'?-10:12, cx0=Math.floor((x+v[0]*q)/T), cy0=Math.floor((y-3+v[1]*q)/T), out=[]; for(let i=-TRAC_W;i<=TRAC_W;i++){ const j=v[0]?plotAt(cx0,cy0+i):plotAt(cx0+i,cy0); if(j>=0) out.push(j); } return out; }
function tracWork(){ const l=tracCells(), key=tracMode+l.join(); if(!l.length||key==tracLast) return; tracLast=key; let n=0; l.forEach((j,i)=>{ const p=S.plots[j], [x,y]=plotXY(j);
    if(tracMode=='cut'){ if(p.c&&p.g>=3){ n++; later(i*.03,()=>reap(j)); } return; }
    if(p.c) return; const k=hopNext(); if(!k){ if(clock-tracIdle>2.5){ tracIdle=clock; float('farm',S.x,S.y-46,hopN()?'這些種子不合季節':'種子箱空了','#ffb4a8'); sfx('no'); } return; }
    if(p.deb){ p.deb=null; bump('clear'); } p.till=1; p.c=k; p.s=0; p.g=0; p.p=0; p.w=S.up.water||S.rain?1:0; S.hop[k]--; n++; FX[j]=.35; bump('plant'); burst(x,y,'#8a5a2c',5); parts.push({x,y:y-12,vx:rand(-12,12),vy:-30,t:.3,col:'#f7e3a8'}); });
  if(n){ if(tracMode=='sow') sfx('plant',pitch(chain('plant'))); praise(tracMode=='sow'?'plant':'harvest',chainS[tracMode=='sow'?'plant':'harvest']?.n||1,S.x,S.y-58); hud(); } }
function tracStep(){ if(!P.trac) return; if(S.map!='farm'||fade||build||P.sit||ended){ P.trac=0; if(S.map=='farm') S.trk={x:Math.round(S.x),y:Math.round(S.y)}; return; } if(playing()&&P.moving){ tracWork(); if(Math.random()<.12) parts.push({x:S.x+(P.dir==2?-10:P.dir==0?10:7),y:S.y-34,vx:rand(-6,6),vy:-22,t:.6,col:'#cfcbe0',g:-10}); } }
function tracLoad(k,n){ S.hop=S.hop||{}; if(n>0) n=Math.min(n,S.seeds[k]||0,HOP_MAX-hopN()); else n=-Math.min(-n,S.hop[k]||0); if(!n) return; S.seeds[k]=(S.seeds[k]||0)-n; S.hop[k]=(S.hop[k]||0)+n; sfx('plant',n>0?4:-4); save(); hud(); if(panel) draw(); }
const tracPanel=()=>{ const n=hopN(), ks=CROP_KEYS.filter(k=>S.seeds[k]>0||S.hop?.[k]>0); return wrap('耕耘機',`<div class="row">${ic('trS0',1.8)}<div class="g"><b>種子箱 ${n}/${HOP_MAX}</b>${pbar(n,HOP_MAX)}<small>開過去一次處理 3 格寬。播種時會順便除草、翻土；收割只收成熟的作物。</small></div></div>
  <div class="foot"><button class="big" data-trac="sow" ${n?'':'disabled'}>${n?'開車播種':'先放種子'}</button><button class="big alt" data-trac="cut">開車收割</button></div><h3>放入種子</h3>${ks.map(k=>`<div class="row">${ic('i_'+k)}<div class="g"><b>${ITEMS[k].name}種子</b><small>箱子裡 ${S.hop?.[k]||0} 包，倉庫 ${S.seeds[k]||0} 包${inSeason(k)?'':`，要等${SEASONS[CROPS[k].season]}天才能種`}</small></div><div class="btns"><button data-hop="${k},10" ${S.seeds[k]>0&&n<HOP_MAX&&inSeason(k)?'':'disabled'}><b>放 10 包</b></button><button data-hop="${k},999" ${S.seeds[k]>0&&n<HOP_MAX&&inSeason(k)?'':'disabled'}><b>全部放入</b></button><button data-hop="${k},-999" ${S.hop?.[k]>0?'':'disabled'}><b>拿出來</b></button></div></div>`).join('')||'<p class="empty">沒有種子了。種子店有 20 包的大包裝。</p>'}`); };
document.addEventListener('click',e=>{ const b=e.target.closest?.('button'); if(!b||b.disabled) return; if(b.dataset.hop){ const [k,n]=b.dataset.hop.split(','); tracLoad(k,+n); } if(b.dataset.trac){ tracMode=b.dataset.trac; tracOn(); } });
// ---- 畫面
function drawTrac(x,y,d,mv,mode,pc,k){ x=Math.round(x); y=Math.round(y); const f=mv?Math.floor(clock*9)%2:0, bob=mv&&!calm?Math.round(Math.sin(clock*26)*.6):0, v=DV[d], q=mode=='sow'?-1:1, ix=x+v[0]*q*(mode=='sow'?22:24), iy=y-4+v[1]*q*(mode=='sow'?15:17);
  const tool=()=>{ if(!mode) return; const h=v[0]?'V':'H', k=mode=='sow'?'sow'+h:'cut'+h+(mv?Math.floor(clock*14)%2:0), a=ATLAS[k]; spr(cx,k,Math.round(ix-a[2]/2),Math.round(iy-a[3]/2)); };
  const man=(X,Y)=>{ if(pc==null) return; const p=ATLAS['c'+pc]; cx.drawImage(img,p[0]+d*96,p[1]+4,16,18,X-8,Y,16,18); };
  shadow(x,y+1,d%2?14:20); const front=v[1]*q<0; if(front) tool();
  if(d%2==0){ man(x+(d?7:-7),y-41+bob); cx.save(); cx.translate(x,y+bob); if(d==2) cx.scale(-1,1); spr(cx,'trS'+f,-22,-34); cx.restore(); } else if(d==3){ man(x-2,y-43+bob); spr(cx,'trF'+f,x-15,y-33+bob); } else { spr(cx,'trB'+f,x-15,y-33+bob); man(x,y-36+bob); }
  if(!front) tool(); if(k&&mode=='sow'){ const n=S.hop?.[k]||0; label(`×${hopN()}`,x+7,y-50,'#34325a',7,'#fff8ea'); spr(cx,'i_'+k,x-20,y-58); } }
function drawTracs(L){ if(S.map!='farm'||!S.up.tractor) return; if(P.trac){ cx.fillStyle=tracMode=='sow'?'rgba(155,224,122,.32)':'rgba(255,214,74,.32)'; for(const j of tracCells()){ const [x,y]=plotXY(j); cx.fillRect(x-8,y-8,16,16); } } else if(!tracMate()){ const s=tracSpot(); L.push([s.y,()=>{ drawTrac(s.x,s.y,0,0,'',null); if(tracNear()&&!panel) label('按 R 上車',s.x,s.y-46,'#fff',7,'#34325acc'); }]); } }
