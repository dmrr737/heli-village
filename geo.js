// ===== 開拓區的地形：每格標價，拖曳拉出長方形，邊拉邊算要多少錢；放開才付錢 =====
const GEO_P={dirt:0,water:0,sand:0,plank:3,stone:3,brick:5,bridge:15,soil:300}; // 一格多少元。收回的先放倉庫，下次先用倉庫的
const geoP=k=>S.map=='land'?GEO_P[k]:undefined, geoSel=()=>!!build&&!build.mvd&&!!build.sel&&geoP(build.sel)!=null;
let geoD=null, geoC={k:''}, geoFree=0; // geoFree：預覽時不檢查「會不會把路擋住」，放下去時才逐格檢查
{ const r0=reachOK; reachOK=function(...a){ return geoFree?true:r0(...a); }; }
const geoStart=()=>{ geoD={x:build.x,y:build.y,tap:false}; hud(); };
function geoCalc(){ const k=build.sel, F=FURN[k], a=geoD||build, x0=Math.min(a.x,build.x), y0=Math.min(a.y,build.y), x1=Math.max(a.x,build.x), y1=Math.max(a.y,build.y), key=[k,x0,y0,x1,y1,decoVer,S.furn[k]||0,Math.floor(clock*2)].join(); if(geoC.k==key) return geoC;
  const ok=[], no=[], lay=F.lay||'o'; let same=0, why=''; geoFree=1; try{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ if(decoAt(x,y,lay)?.k==k){ same++; continue; } const w=whyNot(k,x,y); if(w){ no.push([x,y]); why||=w; } else ok.push([x,y]); } }finally{ geoFree=0; }
  if(k=='soil'){ const cap=Math.max(0,SOILN-soilIds().length); if(ok.length>cap){ no.push(...ok.splice(cap)); why=`農地最多 ${SOILN} 格`; } }
  const n=ok.length, use=F.free?0:Math.min(n,Math.max(0,S.furn[k]||0)), pr=GEO_P[k]; return geoC={k:key,ok,no,same,why,n,use,pr,pay:(n-use)*pr,w:x1-x0+1,h:y1-y0+1,x0,y0,x1,y1}; }
const geoYuan=n=>n.toLocaleString('en-US')+' 元', geoHint=()=>{ const q=geoCalc(), n=FURN[build.sel].name; return geoD?q.pay>S.coins?'錢不夠，拉小一點吧':q.n?`放開就鋪 ${q.n} 格${n}`:'這裡都不能放':q.n?`按住往旁邊拉，鋪${n}`:q.same?`這裡已經是${n}了`:q.why; };
function geoEnd(e){ const g=geoD; if(!g) return; if(!build||e?.type=='pointercancel'||e?.type=='blur'||!geoSel()){ geoD=null; return; } const q=geoCalc(), k=build.sel, F=FURN[k]; geoD=null; if(g.tap&&q.w*q.h==1) return hud(); // 手機：第一下只是移過去看價錢
  if(!q.n){ sfx('no'); toast(q.same&&!q.no.length?`這裡已經是${F.name}了。要拿掉，請用「收回」`:q.why); return hud(); } if(q.pay>S.coins){ sfx('no'); toast(`錢不夠，還差 ${geoYuan(q.pay-S.coins)}`); return hud(); }
  const D=S.deco.land??={}, lay=F.lay||'o', put=([x,y])=>{ const o=lay=='f'&&decoAt(x,y,'f'); if(o&&!FURN[o.k].free) S.furn[o.k]=(S.furn[o.k]||0)+1; D[lay+x+'_'+y]=k; }; let n=0, stop='';
  if(k=='water') for(const p of q.ok){ const w=whyNot(k,...p); if(w){ stop=w; continue; } put(p); refreshDeco(); n++; } else { q.ok.forEach(put); n=q.n; refreshDeco(); }
  if(!F.free) S.furn[k]=Math.max(0,(S.furn[k]||0)-q.use); if(q.pay){ S.coins-=q.pay; S.today.invest+=q.pay; } if(!F.free) bump('place',n); if(k=='water'&&n) bump('dig',n);
  const X=(q.x0+q.x1+1)*8, Y=(q.y0+q.y1+1)*8; if(n){ sfx('plant',chain('deco',4)); if(q.pay) sfx('coin'); ringFx(X,Y,'#fff3a8',14+Math.max(q.w,q.h)*8); float('land',X,Y-10,q.pay?`-${geoYuan(q.pay)}`:`${F.name} ${n} 格`,q.pay?'#ffd9a0':'#fff3a8'); } if(stop) toast(n?`有 ${q.n-n} 格會把路擋住，沒有挖`:stop); else $('toast').classList.remove('on'); save(); hud(); }

// 工具列會蓋住畫面下緣，鏡頭多往下捲一段，最下面幾排才摸得到
let trayPx=[0,'']; const trayPad=()=>{ const e=$('tray'), k=(e.dataset.h||'').length+'_'+innerWidth+'_'+innerHeight; if(trayPx[1]!=k||!trayPx[0]) trayPx=[e.offsetHeight?e.offsetHeight+66:0,k]; return trayPx[0]*cv.width/innerWidth/Z; };
// 布置時遊戲時間停住，扣款數字和亮圈還是要跑完
{ const s0=buildStep; buildStep=function(dt){ s0(dt); if(build&&!panel&&!playing()) for(const f of [...floats]) if((f.t+=dt)>1.1) floats.splice(floats.indexOf(f),1); }; }

// ---- 畫面：能放的格子先畫出來，不能放的打叉，旁邊寫算式
function geoText(){ const k=build.sel, q=geoCalc(), F=FURN[k], A=[]; if(!geoD) return [[q.pr?`${F.name}　一格 ${q.pr} 元`:`${F.name}　不用錢`],0];
  A.push(q.w*q.h>1?`${q.w} × ${q.h} ＝ ${q.w*q.h} 格${q.n<q.w*q.h?`，要鋪 ${q.n} 格`:''}`:`${F.name} ${q.n} 格`); const m=q.n-q.use, short=q.pay-S.coins;
  if(q.n){ if(q.use) A.push(`先用倉庫的 ${q.use} 格`); if(m||!q.use) A.push(q.pr?m>1?`${m} 格 × ${q.pr} 元 ＝ ${geoYuan(q.pay)}`:geoYuan(q.pay):'0 元'); if(short>0) A.push(`錢不夠，還差 ${geoYuan(short)}`); } else A.push(q.same&&!q.no.length?`已經是${F.name}了`:q.why); return [A,short>0||!q.n]; }
{ const b0=drawBuild; drawBuild=function(W,H){ if(!geoSel()) return b0(W,H); const sel=build.sel, F=FURN[sel]; build.sel=''; const mv=build.mv; b0(W,H); build.sel=sel; build.mv=mv; const q=geoCalc(), [A,bad]=geoText();
  if(['soil'].includes(sel)&&typeof beeHives=='function') for(const d of beeHives()) beeRect(d.x,d.y,.13);
  cx.globalAlpha=.78; for(const [x,y] of q.ok) drawDeco({k:sel,x,y,l:F.lay||'o'}); cx.globalAlpha=1; cx.fillStyle='rgba(220,70,60,.34)'; for(const [x,y] of q.no) cx.fillRect(x*T+1,y*T+1,14,14); cx.strokeStyle='rgba(255,240,236,.95)'; cx.lineWidth=1.4; cx.beginPath(); for(const [x,y] of q.no){ cx.moveTo(x*T+5,y*T+5); cx.lineTo(x*T+11,y*T+11); cx.moveTo(x*T+11,y*T+5); cx.lineTo(x*T+5,y*T+11); } cx.stroke();
  const c=bad?'#ff6a5a':'#8df07a', w=q.w*T, h=q.h*T; cx.strokeStyle=c; cx.lineWidth=1.6; cx.strokeRect(q.x0*T+.8,q.y0*T+.8,w-1.6,h-1.6);
  if(geoD&&q.w*q.h>1){ cx.strokeStyle='rgba(255,255,255,.55)'; cx.lineWidth=.6; cx.beginPath(); for(let x=1;x<q.w;x++){ cx.moveTo((q.x0+x)*T,q.y0*T+2); cx.lineTo((q.x0+x)*T,q.y1*T+14); } for(let y=1;y<q.h;y++){ cx.moveTo(q.x0*T+2,(q.y0+y)*T); cx.lineTo(q.x1*T+14,(q.y0+y)*T); } cx.stroke(); }
  const s=9, lh=13, X=clamp((q.x0+q.x1+1)*8,cam.x+70,cam.x+W-70), top=q.y0*T-8-A.length*lh, Y=top<cam.y+130*cv.width/innerWidth/Z*(innerWidth<700?1:.55)?Math.min(q.y1*T+T+14,cam.y+H-90):top+lh/2; A.forEach((t,i)=>label(t,X,Y+i*lh,bad&&i==A.length-1?'#fff':'#5a4638',i==A.length-1&&A.length>1?s+1:s,bad&&i==A.length-1?'#e0604c':i==A.length-1&&A.length>1?'#ffe48a':'#fffaf0')); }; }
