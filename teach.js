// ===== 設施教學：輸送帶練習場、每種設施的三步驟小卡、卡住時直接寫原因 =====
const PRL=[ // 每一關：設施位置、一開始就有的輸送帶
  {o:{k:'out',x:1,y:6},m:{k:'mill',x:6,y:5},i:{k:'into',x:11,y:5},b:[]},
  {o:{k:'out',x:1,y:3},m:{k:'mill',x:6,y:5},i:{k:'into',x:11,y:5},b:['3_3','4_3','4_4','4_6','5_6','9_6','10_6']}];
const PRS=[ // 每一步要做的事
  '從出貨站按住，一路拉到磨坊，鋪出輸送帶','選一樣東西，讓出貨站送出去','小麥送到了，看磨坊怎麼做','麵粉堆在磨坊門口。再拉一條，接到收貨站','麵粉會自己走進倉庫','這條線停住了。找出斷掉的地方，按一下補起來','接好了，東西又動起來'];
const PRW=15, PRH=8; let PR=null, prRun=0, prClk=0;
const prNew=(lv=0)=>({lv,s:lv?5:0,b:new Set(PRL[lv].b),f:lv?'wheat':'',it:[],w:0,fl:0,a:0,got:0,t:0,gap:0,say:'',dn:null});
const prPath=(a,b)=>beltPath({cells:PR.b},a,b), prBusy=(x,y)=>Object.values(PRL[PR.lv]).some(q=>q.k&&x>=q.x&&x<q.x+FURN[q.k].w&&y>=q.y&&y<q.y+FURN[q.k].h);
function prStep(dt){ const L=PRL[PR.lv], p1=prPath(L.o,L.m), p2=prPath(L.m,L.i), go=n=>{ PR.s=n; PR.say=''; sfx('get',n%5); if(panel=='prac') redraw(); }; PR.t+=dt;
  if((PR.gap-=dt)<0&&p1&&PR.f=='wheat'&&PR.w+PR.it.filter(q=>q.k=='wheat').length<4){ PR.gap=.8; PR.it.push({k:'wheat',p:p1,u:0,to:'m',a:L.o,b:L.m}); }
  if(p2&&PR.fl>0&&!PR.it.some(q=>q.k=='flour'&&q.u<.9)){ PR.fl--; PR.it.push({k:'flour',p:p2,u:0,to:'i',a:L.m,b:L.i}); }
  for(const q of PR.it) q.u+=dt*2.4; PR.it=PR.it.filter(q=>{ if(q.u<q.p.length+1) return true; if(q.to=='m') PR.w++; else { PR.got++; sfx('coin',PR.got); } return false; });
  if(PR.a>0){ if((PR.a-=dt)<=0){ PR.fl++; sfx('get'); } } else if(PR.w>=2&&PR.fl<3){ PR.w-=2; PR.a=1.8; }
  if(PR.s==0&&p1) go(1); else if(PR.s==1&&PR.f=='wheat') go(2); else if(PR.s==2&&PR.fl>0) go(p2?4:3); else if(PR.s==3&&p2) go(4); else if(PR.s==4&&PR.got>=2){ PR=prNew(1); sfx('win'); redraw(); } else if(PR.s==5&&p1&&p2) go(6); else if(PR.s==6&&PR.got>=2) prDone(); }
function prDone(){ PR={end:1}; sfx('win'); if(!S.stat.prac){ PR.gift=1; S.furn.belt=(S.furn.belt||0)+8; } bump('prac'); save(); redraw(); }
function prDraw(c){ const g=c.getContext('2d'), k=c.width/(PRW*T), L=PRL[PR.lv]; g.setTransform(k,0,0,k,0,0); g.imageSmoothingEnabled=false; g.drawImage(maps.land.ground,3*T,22*T,PRW*T,PRH*T,0,0,PRW*T,PRH*T);
  const p1=prPath(L.o,L.m), p2=prPath(L.m,L.i), dir={}; for(const [p,d] of [[p1,L.m],[p2,L.i]]) p?.forEach(([x,y],i)=>{ const n=p[i+1]||edgeOf(d,x,y); dir[x+'_'+y]=HWD.findIndex(([a,b])=>a==Math.sign(n[0]-x)&&b==Math.sign(n[1]-y)); });
  const hint=PR.s==0?[3,4,5].map(x=>[x,6]):PR.s==3?[9,10].map(x=>[x,6]):[]; for(const [x,y] of hint) if(!PR.b.has(x+'_'+y)){ g.fillStyle=`rgba(255,226,120,${.4+Math.sin(prClk*4)*.18})`; g.fillRect(x*T+1,y*T+1,14,14); g.strokeStyle='#fff3c0'; g.lineWidth=1; g.strokeRect(x*T+1.5,y*T+1.5,13,13); }
  for(const q of PR.b){ const [x,y]=q.split('_').map(Number), A=HWD.map(([a,b])=>PR.b.has((x+a)+'_'+(y+b))?1:prBusy(x+a,y+b)?2:0); drawBelt(g,x*T,y*T,{x,y,A:A.some(Boolean)?A:[3,0,3,0],V:dir[q]??-1},dir[q]!==undefined&&PR.f=='wheat'?prClk:0); }
  for(const q of PR.it){ const P=[edgeOf(q.a,...q.p[0]),...q.p,edgeOf(q.b,...q.p[q.p.length-1])], i=Math.min(P.length-2,Math.floor(q.u)), z=q.u-i, X=(P[i][0]+(P[i+1][0]-P[i][0])*z)*T+8, Y=(P[i][1]+(P[i+1][1]-P[i][1])*z)*T+8; if(q.u<.5||q.u>P.length-1.5) continue; g.fillStyle='rgba(30,28,60,.35)'; g.fillRect(X-4,Y+3,8,2); g.drawImage(img,...ATLAS['i_'+q.k],X-7,Y-9,14,14); }
  for(const q of [L.o,L.m,L.i]){ const F=FURN[q.k], a=ATLAS[F.s], fr=q.k=='mill'&&PR.a>0?Math.floor(prClk*8)%4:0; g.drawImage(img,a[0]+fr*a[2],a[1],a[2],a[3],q.x*T+Math.round((F.w*T-a[2])/2)+(q.k=='out'?2:0),(q.y+F.h)*T-a[3],a[2],a[3]); }
  if(PR.f) g.drawImage(img,...ATLAS['i_'+PR.f],L.o.x*T+8,(L.o.y+1)*T-26,12,12);
  const bub=(x,y,k,n)=>{ g.fillStyle='#34325a'; g.beginPath(); g.roundRect(x-17,y-8,34,17,6); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.roundRect(x-15.5,y-6.5,31,14,5); g.fill(); g.drawImage(img,...ATLAS['i_'+k],x-14,y-6,13,13); prTx(g,'×'+n,x+7,y+1,8); }; const top=q=>(q.y+FURN[q.k].h)*T-ATLAS[FURN[q.k].s][3]-6;
  if(PR.fl) bub((L.m.x+1.5)*T,Math.max(9,top(L.m)),'flour',PR.fl); if(PR.got) bub((L.i.x+1.5)*T,top(L.i)-2,'flour',PR.got); if(PR.a>0){ g.fillStyle='#34325a'; g.fillRect(L.m.x*T+12,(L.m.y+2)*T-5,24,4); g.fillStyle='#8df07a'; g.fillRect(L.m.x*T+13,(L.m.y+2)*T-4,22*(1-PR.a/1.8),2); }
  for(const [q,n] of [[L.o,'出貨站'],[L.m,'磨坊'],[L.i,'收貨站']]) prTx(g,n,(q.x+FURN[q.k].w/2)*T,(q.y+FURN[q.k].h)*T+7,8,1);
  if(hint.length&&!PR.dn){ const u=(prClk*.55)%1, x0=hint[0][0]*T-6, x1=hint[hint.length-1][0]*T+14, X=x0+(x1-x0)*Math.min(1,u*1.3), Y=6*T+9; g.globalAlpha=u>.85?(1-u)/.15:1; prHand(g,X,Y); g.globalAlpha=1; }
  if(PR.s==5&&PR.t>7){ const b=Math.abs(Math.sin(prClk*4))*4, x=4*T+8, y=5*T-2-b; for(const [c0,o] of [['#34325a',1],['#ffc83c',0]]){ g.fillStyle=c0; for(let i=0;i<=6+o;i++) g.fillRect(x-6-o+i,y-7-o+i,12+o*2-i*2,1); } } }
const prTx=(g,t,x,y,z,bg)=>{ g.font=`700 ${z}px "Zen Maru Gothic","Noto Sans TC",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; if(bg){ const w=g.measureText(t).width+8; g.fillStyle='#fbf6e4f2'; g.beginPath(); g.roundRect(x-w/2,y-6,w,12,4); g.fill(); } g.fillStyle='#5a4636'; g.fillText(t,x,y+.5); };
const PHD=['...oo.......','..owwo......','..owwo......','..owwooo....','..owwowwoo..','.oowwowwowo.','owowwwwwwwo.','owwwwwwwwwo.','.owwwwwwwwo.','..owwwwwwo..','..owwwwwwo..','...oooooo...']; // 指到哪裡的手，像素圖
const prHand=(g,x,y)=>PHD.forEach((r,j)=>[...r].forEach((q,i)=>{ if(q=='.') return; g.fillStyle=q=='o'?'#34325a':'#fff'; g.fillRect(Math.round(x)-3+i,Math.round(y)+j,1,1); }));
function prLoop(){ if(prRun) return; prRun=1; let t0=performance.now(); const f=now=>{ const c=document.querySelector('canvas[data-pr]'); if(panel!='prac'||!PR||PR.end){ prRun=0; return; } const dt=Math.min(.05,(now-t0)/1000); t0=now; prClk+=dt; if(c){ if(!c.pr){ c.pr=1; prBind(c); } prStep(dt); const d=document.querySelector('canvas[data-pr]'); if(d&&PR&&!PR.end) prDraw(d); } requestAnimationFrame(f); }; requestAnimationFrame(f); }
function prBind(c){ const at=e=>{ const r=c.getBoundingClientRect(); return [clamp(Math.floor((e.clientX-r.left)/r.width*PRW),0,PRW-1),clamp(Math.floor((e.clientY-r.top)/r.height*PRH),0,PRH-1)]; };
  const put=(x,y)=>{ if(prBusy(x,y)||y<1||PR.b.has(x+'_'+y)) return; PR.b.add(x+'_'+y); sfx('plant',PR.b.size%6); };
  c.onpointerdown=e=>{ e.preventDefault(); try{ c.setPointerCapture(e.pointerId); }catch(_){} const [x,y]=at(e); PR.dn=[x,y]; put(x,y); };
  c.onpointermove=e=>{ if(!PR?.dn) return; let [X,Y]=PR.dn; const [x,y]=at(e); while(X!=x||Y!=y){ if(Math.abs(x-X)>=Math.abs(y-Y)) X+=Math.sign(x-X); else Y+=Math.sign(y-Y); put(X,Y); } PR.dn=[x,y]; };
  c.onpointerup=c.onpointercancel=()=>{ if(PR) PR.dn=null; }; }
V.prac=()=>{ PR??=prNew(); if(PR.end) return wrap('輸送帶練習',`<div class="prok"><h3>你會接輸送帶了！</h3><ul><li>${ic('b_out',1.1)}<span><b>出貨站</b>要先選東西，才會從倉庫送出去</span></li><li><span class="prb">${furnPic('belt',34)}</span><span><b>輸送帶</b>不用電。設施的四邊都能接，中間斷一格就不會送</span></li><li>${ic('b_in',.8)}<span><b>收貨站</b>把做好的東西收進倉庫</span></li></ul>${PR.gift?'<p class="prg">送你們 8 格輸送帶，回開拓區接接看。</p>':''}</div><div class="foot"><button class="big" data-close>去接自己的</button><button class="big alt" data-bot="pr:new">再練一次</button></div>`);
  setTimeout(prLoop,0); return wrap('輸送帶練習',`<p class="prs"><b>${PR.lv?'第 2 關':'第 1 關'}</b><span>${PR.say||PRS[PR.s]}</span></p><div class="asw prw"><canvas data-pr width="${PRW*T*4}" height="${PRH*T*4}"></canvas></div><div class="prc">${PR.s==1?`<button class="big" data-bot="pr:wheat">${ic('i_wheat',1.6)} 送小麥</button><button class="big alt" data-bot="pr:wood">${ic('i_wood',1.6)} 送木材</button>`:`<small>這裡是練習，不花錢，也不會用掉材料。</small><button class="tiny" data-bot="pr:new">重來</button>`}</div>`); };
{ const x0=extraAct; extraAct=function(s){ if(s=='pr:open'){ PR=null; openPanel('prac'); return true; } if(s=='pr:new'){ PR=prNew(PR?.lv||0); redraw(); return true; } if(s=='pr:wheat'||s=='pr:wood'){ if(!PR||PR.end) return true; PR.f=s.slice(3); PR.say=PR.f=='wood'?'磨坊用不到木材，所以沒有東西在動。換成小麥看看':''; sfx(PR.f=='wood'?'no':'tick'); redraw(); return true; }
  if(s=='how:ok'||s.startsWith('how:')){ const k=s.slice(4), m=S.players[S.cur]; if(m){ (m.tf??={})[k]=m.tf[k]?0:1; save(); } redraw(); return true; } return x0(s); }; }

// ---- 三步驟小卡
const HOW={
  out:['選一樣倉庫裡的東西','從旁邊鋪輸送帶','東西會送到需要它的設施'], into:['從做東西的設施，鋪輸送帶過來','做好的東西沿著帶子走','自動收進倉庫'],
  lab:['選一項科技','交出需要的產品和錢','馬上學會，一直有效'], compost:['放進用不到的東西','每 4 份開始做一次','拿到 1 包肥料'], assay:['拿出不認識的礦物','用磁鐵、刮痕、硬度和醋試試看','說出它是什麼，猜錯可以再試'],
  smelt:['選要煉的金屬','備好材料，按「開爐」','過一會兒回來拿'], hydro:['蓋在河流旁邊','河流越長，發的電越多','電給機器人和用電的設施'], ranch:['買乳牛，放小麥','等乳牛吃飽','自己擠奶，一次 2 瓶'],
  train:['選一個城市','把貨裝上車廂','火車回來就有錢'], dye:['加顏色，調出想要的','準備手工衣服和小瓶藥水','染好的衣服可以賣'], breed:['選兩種作物','用刷子把花粉刷過去','成功就得到種子'],
  resto:['把料理放上菜單','決定賣貴還是便宜','客人會自己來吃'], bottle:['選配方書的一頁','準備那一頁的材料','一直做同一種藥水'], bot:['選一種機器人','湊齊零件，按「製造」','做好就會自己去工作'], hgt:['先加純水','站到空格子前種下去','長好了就能採收'],
  sweet:['放麵粉、雞蛋，再加水果或蜂蜜','等它做好','拿走蛋糕'], spfac:['選要做的零件','放進需要的材料','做好就來拿']};
const howIc=o=>Object.entries(o).map(([k,n])=>`<span class="hwi" data-src="${k}">${ic('i_'+k,1.7)}<u>${ITEMS[k].name} ${n}</u></span>`).join('');
function howSteps(k){ if(HOW[k]) return HOW[k].map(t=>`<p>${t}</p>`); const F=FURN[k], R=F?.R?.[0]; if(!R) return null; const no=!Object.keys(R[0]).length;
  return [no?'<p>不用放材料</p>':F.any?`<p>放${F.any}</p>`:`<p>放進材料</p>${howIc(R[0])}`,`<p>等 ${R[3]} 秒</p><small>可以先去做別的事</small>`,`<p>走回來拿</p>${howIc({[R[1]]:R[2]})}`]; }
const HWX={dredge:'旁邊要有河流或沙地。',purif:'旁邊一定要有河流。',field:'旁邊有河流，會長得更快。',fiber:'旁邊有河流，會做得更快。',sweet:'要用電 3。電不夠會變慢，不會停。',bottle:'要用電 4。電不夠會變慢，不會停。',bot:'機器人要用電。電不夠會變慢，不會停。'};
function howCard(k){ const s=howSteps(k); if(!s) return ''; const seen=!!S.players[S.cur]?.tf?.[k], belt=FURN[k]?.R&&!HOW[k]||k=='out'||k=='into'; if(seen) return `<div class="hwb"><button class="tiny" data-bot="how:${k}">怎麼用？</button></div>`;
  return `<div class="how"><ol>${s.map((h,i)=>`<li><i>${i+1}</i>${h}</li>`).join('')}</ol>${HWX[k]||belt?`<p class="hwx">${HWX[k]||''}${belt&&k!='out'&&k!='into'?'想自動做：出貨站送材料來，收貨站收成品，中間用輸送帶接。':''}${belt?'輸送帶不用電，四邊都能接。':''}</p>`:''}<div class="hwf"><button class="hwo" data-bot="how:${k}">知道了</button>${belt?'<button class="hwp" data-bot="pr:open">練習接輸送帶</button>':''}</div></div>`; }
const howIn=(h,c)=>{ if(!c) return h; const j=h.indexOf('<div class="ubd">'), i=j>0?j+17:h.indexOf('</header>')+9; return i<9?h:h.slice(0,i)+c+h.slice(i); };
// ---- 為什麼沒有在動
const netsOf=d=>nets().filter(N=>N.fac.some(q=>q.c==d.c));
function idleWhy(d){ const st=S.mach?.[d.c], N=netsOf(d); if(d.k=='out'){ if(!st?.f) return '還沒選要送什麼'; if(!N.length) return '沒接到輸送帶'; const n=ITEMS[st.f].name; if(!N.some(q=>q.fac.some(f=>f.c!=d.c&&wantD(f)?.[st.f]))) return `線上的設施用不到${n}`; if((S.inv[st.f]||0)<=(st.k||0)) return `倉庫的${n}送完了`; return ''; }
  if(d.k=='into'){ if(!N.length) return '沒接到輸送帶'; if(!N.some(q=>q.fac.some(f=>f.c!=d.c&&FURN[f.k].R))) return '還沒接到做東西的設施'; } return ''; }
{ const m0=machTags; machTags=function(){ m0(); if(panel||build) return; for(const d of facAll()){ if(d.k!='out'&&d.k!='into'||!inView(d)) continue; const w=idleWhy(d); if(!w) continue; const F=FURN[d.k], x=(d.x+F.w/2)*T, y=(d.y+F.h)*T; if(d.k=='out'&&!S.mach?.[d.c]?.f&&Math.hypot(x-S.x,y-S.y)<46) continue; label(w,x,y-ATLAS[F.s][3]-(d.k=='into'?16:8),'#34325a',7,'#ffc83c'); } }; }
// 放進各個面板
{ const m0=V.mach; V.mach=()=>{ const h=m0(), d=machD(); if(!d) return h; const w=idleWhy(d), io=d.k=='out'||d.k=='into'; return howIn(h,howCard(d.k)+(io&&w&&(d.k=='into'||S.mach?.[d.c]?.f)?`<div class="row hww"><div class="g"><b>現在沒有在送：${w}</b></div></div>`:'')); }; }
const howWrap=()=>{ for(const k of ['lab','compost','assay','smelt','hydro','ranch','train','dye','breed','resto','bottle','bot','hgt']){ const v0=V[k]; if(v0) V[k]=()=>{ const h=v0(); return k=='assay'&&typeof pol!='undefined'&&pol||/<canvas/.test(h)&&k!='train'&&!(k=='smelt'&&h.includes('開爐'))?h:howIn(h,howCard(k)); }; } }; howWrap();
{ const l0=V.lguide; V.lguide=()=>l0()+`<div class="prl"><button class="big alt" data-bot="pr:open">練習接輸送帶（不花錢）</button></div>`; }
{ const h0=hud; hud=function(){ h0(); if(started&&QUESTS[S.quest]?.k=='link'&&S.map=='land') $('quest').innerHTML=`<b>目標</b> <span>用輸送帶連起兩座設施，讓它自動送貨<small class="gqs">不會接的話，點這裡先練習</small></span>`; }; }
document.addEventListener('click',e=>{ if(e.target.closest?.('#quest')&&started&&!panel&&!build&&S.map=='land'&&QUESTS[S.quest]?.k=='link'){ PR=null; openPanel('prac'); } });
