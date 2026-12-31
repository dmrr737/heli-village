// ===== 最終目標：找出流星從哪裡來。第一章「廢墟的謎」、重整後的科技樹順序 =====
// ---- 科技樹：AFTER 可以寫多個條件；不同路線的條件會直接標在圖上
{ const R=(n,l)=>{ const r=ROUTES.find(q=>q[0]==n); r.splice(1,r.length,...l); };
  R('農業',['wheat','compost','bee','breed','drip']); R('工業',['store','speed','smelt','hydro','train','blade']); R('美食',['pack','sweet','dairy','resto','truck']);
  R('機器人',['robo','farmer','stocker','fixer','miner']); R('探險',['geo','lift','quarry','radar','balloon']); R('武器',['xbow','flint','rev','rifle','coil','laser']);
  Object.assign(AFTER,{compost:'wheat',bee:'compost',breed:'bee',drip:'wheat',speed:'store',smelt:'geo',hydro:'smelt',train:'hydro',blade:'speed',sweet:'pack',dairy:'sweet',resto:['dairy','smelt'],truck:'sweet',miner:['robo','quarry','smelt'],quarry:'geo',radar:['geo','smelt'],xbow:'smelt'}); }

// ---- 五塊石板：藏在固定的五座廢墟裡。直接看廢墟拆了沒，所以舊存檔也算數，不會錯過
const SLAB=(()=>{ const f=(k,n=0)=>RUINS.map((q,i)=>q[0]==k?i:-1).filter(i=>i>=0)[n]; return [f('mill'),f('teal'),f('blue',1),f('green'),f('lab')]; })();
const slabN=()=>SLAB.filter(i=>S.rub?.[i]).length;
const SLABT=['今天，小小的芽冒出來了。大家輪流澆水，誰也沒有漏掉。','樹長到比屋頂還高的那個晚上，整座村子都亮了。從很遠很遠的地方，應該也看得見吧。','孩子問：「別的星星上面，也有人在種樹嗎？」沒有人答得出來。','房子留在這裡，給下一個來的人。要記得……（後面斷掉了）','抬頭的時候，找同一個方向。'];
const slabIc=s=>`<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M10 7l19-3 10 7 2 22-9 10-20 1-7-9z" fill="#b9b5c6" stroke="#6b4a3a" stroke-width="3" stroke-linejoin="round"/><path d="M12 10l16-3 8 6-23 3z" fill="#dcd9e6"/><path d="M15 23h9M15 30h14M15 37h8" stroke="#7d7892" stroke-width="3" stroke-linecap="round"/><path d="M33 19l1.6 3.6 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" fill="#ffdf7a"/></svg>`;
{ const b0=breakRub; breakRub=function(i){ const had=S.rub?.[i]; b0(i); if(had||!SLAB.includes(i)) return; const n=slabN(); slabSync(); later(.7,()=>cheer({big:1,tag:'廢墟底下有東西！',icon:slabIc(76),title:`找到第 ${n} 塊石板`,sub:n<5?'打開村莊手帳，看看上面寫什麼':'五塊都找齊了，可以拼起來看看'})); }; }
function slabSync(){ if(!S||net.on&&!net.leader) return; const n=slabN(), st=S.stat, v={slab:n,starmap:S.sm?1:0,t_geo:tech('geo')?1:0,t_smelt:tech('smelt')?1:0,t_steel:S.inv.steel>0||S.tech?.train||S.tech?.flint?1:0,t_bot:Object.values(S.bots||{}).some(b=>b?.lv>0)?1:0,t_star:S.inv.stard>0?1:0}; let ch=0; for(const k in v) if(v[k]>(st[k]||0)){ st[k]=v[k]; ch=1; } if(ch){ checkQuest(); save(); } }
QUESTS.push({t:'拆開會閃光的廢墟，找到一塊石板',k:'slab',n:1,at:'land'},{t:'找齊五塊石板',k:'slab',n:5,at:'land'},{t:'打開村莊手帳，把石板轉成一張星圖',k:'starmap',n:1,at:'land'},{t:'在研究所完成「礦物學」',k:'t_geo',n:1,at:'land'},{t:'在研究所完成「冶煉術」',k:'t_smelt',n:1,at:'land'},{t:'用冶煉爐煉出鋼',k:'t_steel',n:1,at:'land'},{t:'在檢修站造出第一台機器人',k:'t_bot',n:1,at:'land'},{t:'把合力樹養到第三階「枝葉茂盛」',k:'treeup',n:3,at:'vtree'},{t:'搭熱氣球到浮空島，找到星砂',k:'t_star',n:1,at:'land'});
{ const s0=starStep; let w=0; starStep=function(dt){ s0(dt); if((w-=dt)<0){ w=2; slabSync(); } }; }
// 藏著石板的廢墟會一閃一閃
{ const d0=drawRubs; drawRubs=function(L){ d0(L); for(const i of SLAB){ if(S.rub?.[i]) continue; const [k,X,Y]=RUINS[i], K=RKIND[k]; L.push([(Y+K[2])*T,()=>{ for(let j=0;j<3;j++){ const u=(clock*.45+j/3+i*.13)%1, r=Math.sin(u*Math.PI)*(j?2.4:4), x=(X+K[1]*[.5,.2,.8][j])*T, y=(Y+K[2]*.6)*T-6-j*5-u*4; if(r<.6) continue; cx.globalAlpha=Math.min(1,r/2); cx.fillStyle=j?'#ffe48a':'#fff'; cx.fillRect(x-r,y-.5,r*2,1); cx.fillRect(x-.5,y-r,1,r*2); cx.globalAlpha=1; } }]); } }; }

// ---- 石盤：五圈石環，轉到線條都接起來就是星圖
const SR=[42,76,110,144,178,212], SD={a:[2,7,4,9,5],v:[2,7,4,9,5],sel:0,win:0}; let sdArt=null;
const CH=[['廢墟的謎','以前住在這裡的人，去了哪裡？'],['天文台',''],['',''],['',''],['','']];
function discArt(){ if(sdArt) return sdArt; const c=document.createElement('canvas'); c.width=c.height=440; const g=c.getContext('2d'), r=rng(77); g.translate(220,220);
  g.fillStyle='#b4b0c4'; g.beginPath(); g.arc(0,0,212,0,7); g.fill();
  for(let i=0;i<520;i++){ const a=r()*6.28, d=Math.sqrt(r())*208; g.fillStyle=r()<.5?'#a5a1b8':'#c4c1d1'; g.beginPath(); g.ellipse(Math.cos(a)*d,Math.sin(a)*d,2+r()*7,1+r()*3,r()*3,0,7); g.fill(); }
  const Q=[92,-128], S0=[[-150,-90],[-176,34],[-108,142],[6,186],[118,136],[182,30],[-52,-176],[-70,20],[30,64],[-20,-60]];
  for(const [w,col] of [[8,'#77728c'],[4,'#ffe9a8']]){ g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; for(const p of S0){ g.beginPath(); g.moveTo(...p); g.lineTo(...Q); g.stroke(); } }
  const star=(x,y,R)=>{ g.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2, q=i%2?R*.45:R; g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q); } g.closePath(); g.fillStyle='#fff6d0'; g.strokeStyle='#77728c'; g.lineWidth=4; g.lineJoin='round'; g.stroke(); g.fill(); };
  for(const p of S0) star(...p,11); star(...Q,28); return sdArt=c; }
function drawDisc(){ const c=document.querySelector('canvas[data-disc]'); if(!c) return; const g=c.getContext('2d'), A=discArt(), n=S.sm?5:slabN(); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,440,440); g.translate(220,220);
  for(let i=4;i>=0;i--){ const R=i==4?SR[5]:SR[i+1], r=i?SR[i]:0; g.save(); g.beginPath(); g.arc(0,0,R-1,0,Math.PI*2); if(r){ g.closePath(); g.moveTo(r+1,0); g.arc(0,0,r+1,0,Math.PI*2,true); g.closePath(); } if(i>=n){ g.fillStyle='#efe5c8'; g.fill(); g.setLineDash([7,8]); g.strokeStyle='#cdbf97'; g.lineWidth=2.5; g.stroke(); g.restore(); continue; }
    g.clip(); g.rotate((S.sm?0:SD.v[i])*Math.PI/6); g.drawImage(A,-220,-220); g.restore(); g.lineWidth=!S.sm&&SD.sel==i?6:3.5; g.strokeStyle=!S.sm&&SD.sel==i?'#4fae95':'#6b4a3a'; g.beginPath(); g.arc(0,0,R-2,0,7); g.stroke(); if(r&&!S.sm&&SD.sel==i){ g.beginPath(); g.arc(0,0,r+2,0,7); g.stroke(); } }
  if(S.sm&&!calm){ const u=(Math.sin(performance.now()/500)+1)/2; g.fillStyle=`rgba(255,240,170,${.15+u*.3})`; g.beginPath(); g.arc(92,-128,34+u*10,0,7); g.fill(); } }
let sdRun=0; function discLoop(){ if(sdRun) return; sdRun=1; const f=()=>{ if(panel!='star'||!document.querySelector('canvas[data-disc]')){ sdRun=0; return; } for(let i=0;i<5;i++) SD.v[i]+=(SD.a[i]-SD.v[i])*(calm?1:.25); drawDisc(); requestAnimationFrame(f); }; f(); }
function turnRing(d){ const n=slabN(); if(S.sm||SD.win||SD.sel>=n) return; SD.a[SD.sel]+=d; sfx('hit',2+SD.sel); if(n<5) return; const m=x=>((x%12)+12)%12, k=m(SD.a[0]); if(!SD.a.every(x=>m(x)==k)) return;
  SD.win=1; for(let i=0;i<5;i++) SD.a[i]=Math.round(SD.a[i]/12)*12; sfx('win'); setTimeout(()=>{ SD.win=0; S.sm=1; confetti(60); slabSync(); save(); cheer({big:1,tag:'石板拼好了！',icon:slabIc(76),title:'這是一張星圖',sub:'每一條線，都指向同一顆星'}); if(panel=='star') redraw(); },calm?100:700); }
V.star=()=>{ const n=slabN(), done=!!S.sm; setTimeout(discLoop,0);
  return wrap('流星的秘密',`<p>每天傍晚，都有一顆流星掉在附近。它們是從哪裡來的呢？</p>
  <div class="stw"><div class="std"><canvas data-disc width="440" height="440" role="img" aria-label="五圈石環組成的石盤"></canvas>${done||!n?'':`<div class="btns stb"><button data-ring="-1">往左轉</button><button data-ring="1">往右轉</button></div>`}</div>
  <div class="stt"><h3>第一章　廢墟的謎</h3>${done?'<p><b>星圖完成了。</b>每一條線都指向同一顆星。要看清楚它，得有一座天文台。</p>':n==5?'<p><b>五塊都找齊了。</b>點石環，再往左或往右轉，讓線條全部接起來。</p>':`<p><b>找到 ${n} / 5 塊石板。</b>${n?'剩下的':'石板'}藏在開拓區會閃光的廢墟裡，揮劍拆開就找得到。</p>`}
  ${SLABT.slice(0,n).map(t=>`<p class="stq">${t}</p>`).join('')}</div></div>
  <div class="stc">${CH.map(([t],i)=>`<span class="${i==0?done?'on':'now':i==1&&done?'now':''}"><i>${i+1}</i>${i==0||i==1&&done?t:'？？？'}</span>`).join('')}</div>${done?'<p class="sub">第二章還在準備中。</p>':''}`); };
document.addEventListener('pointerdown',e=>{ const c=e.target.closest?.('canvas[data-disc]'); if(!c||S.sm) return; const q=c.getBoundingClientRect(), d=Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2)*440/q.width, i=d<SR[1]?0:SR.findIndex(r=>d<r)-1; if(d<212&&i<slabN()){ SD.sel=i; sfx('tick'); } });
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-ring]'); if(b) turnRing(+b.dataset.ring); });
addEventListener('keydown',e=>{ if(panel!='star'||S.sm) return; const k=e.key, n=slabN(); if(!n) return; if(k=='ArrowUp') SD.sel=Math.min(n-1,SD.sel+1); else if(k=='ArrowDown') SD.sel=Math.max(0,SD.sel-1); else if(k=='ArrowLeft') turnRing(-1); else if(k=='ArrowRight') turnRing(1); else return; e.preventDefault(); e.stopPropagation(); },true);
{ const nb0=noteBook; noteBook=()=>{ const n=slabN(); return nb0().replace('<h3>小目標</h3>',`<h3>流星的秘密</h3><div class="row"><span class="cir2">${slabIc(44)}</span><div class="g"><b>${S.sm?'星圖完成了':`第一章　廢墟的謎`}</b><small>${S.sm?'每一條線都指向同一顆星':`找到 ${n} / 5 塊石板`}</small></div><div class="btns"><button data-go="star">${n==5&&!S.sm?'拼石板':'打開看看'}</button></div></div><h3>小目標</h3>`); }; V.goals=()=>noteBook(); }
