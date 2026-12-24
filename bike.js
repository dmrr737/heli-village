// ===== 腳踏車：小鎮廣場南邊的車行。買一次全村都能騎，按 R 上下車 =====
const BIKES=[null,
 {name:'破爛腳踏車',coin:200,sp:.7,note:'便宜是便宜……騎起來比走路還慢，還會一直嘎吱叫'},
 {name:'實惠腳踏車',coin:20000,sp:1.35,note:'前面有籃子，比走路快一些'},
 {name:'高級腳踏車',coin:50000,sp:2.1,note:'輕巧又順暢，比走路快很多，也比馬快'},
 {name:'宇宙噴射器腳踏車',coin:1000000,sp:4.2,note:'快到看不清楚！經過的人會被噴走（他們好像很開心）'}];
const BSHOP={x:14*T+4,y:19.5*T}, money=n=>n.toLocaleString('en-US'), bikeOwn=i=>!!S.bikes?.['b'+i], bikeBest=()=>[4,3,2,1].find(bikeOwn)||0;
let bikeSel=0, squeakT=0, blowT=0; try{ bikeSel=+localStorage.getItem('heli-bike')||0; }catch(e){}
const bikeCur=()=>bikeOwn(bikeSel)?bikeSel:bikeBest(), canBike=()=>bikeBest()>0&&outside();
function bikePick(i){ bikeSel=i; try{ localStorage.setItem('heli-bike',i); }catch(e){} if(P.bike) P.bike=i; }
function toggleBike(){ if(P.trac) return tracOff(); if(tracNear()&&playing()&&!fade&&!build){ P.bike=0; return tracOn(); } if(P.bike){ P.bike=0; return sfx('roll'); } if(!bikeBest()) return toast('還沒有腳踏車。小鎮廣場南邊有車行'); if(!outside()) return toast('室內不能騎車'); if(P.trac||P.act||P.fish||P.sit||fade||build) return; P.ride=0; P.bike=bikeCur(); P.swing=0; sfx(P.bike==4?'grand':P.bike==1?'odd':'bell'); if(P.bike==4){ ringFx(S.x,S.y-10,'#7fe0ff',44); burst(S.x,S.y-6,'#ffb04a',18); } }
function bikeBuy(i){ const B=BIKES[i]; if(!B||bikeOwn(i)||S.coins<B.coin) return; S.coins-=B.coin; S.today.invest+=B.coin; S.bikes=S.bikes||{}; S.bikes['b'+i]=1; bump('bike'); bikePick(i); if(i==4) confetti(90); cheer({big:1,tag:i==4?'全村的夢想成真！':'新車到手！',icon:ic(`bk${i}S0`,1.6),title:B.name,sub:'在戶外按 R 騎上去'}); sfx(i==4?'grand':'win'); save(); hud(); if(panel) draw(); }
const bikePanel=()=>{ const cur=bikeCur(); return wrap('腳踏車行',`<p class="sub">買一次，全村每個人都能騎。在戶外按 R 上車、下車。</p>${BIKES.map((B,i)=>{ if(!B) return ''; const own=bikeOwn(i), p=clamp(S.coins/B.coin,0,1); return `<div class="row"><span class="bkw">${ic(`bk${i}S0`,1.7)}</span><div class="g"><b>${B.name}</b><small>${B.note}</small><small>速度：走路的 ${B.sp} 倍</small>${own?'':`<small>${S.coins>=B.coin?'買得起了！':`已經存到 ${money(Math.max(0,S.coins))}／${money(B.coin)} 元`}</small>${pbar(p,1)}`}</div><div class="btns">${own?`<button data-bk="${i}" ${cur==i?'disabled':''}><b>${cur==i?'使用中':'換騎這台'}</b></button>`:`<button data-bkb="${i}" ${S.coins>=B.coin?'':'disabled'}><b>買</b>${money(B.coin)} 元</button>`}</div></div>`; }).join('')}`,wallet()); };
document.addEventListener('click',e=>{ const b=e.target.closest?.('button'); if(!b||b.disabled) return; if(b.dataset.bkb) bikeBuy(+b.dataset.bkb); else if(b.dataset.bk){ bikePick(+b.dataset.bk); sfx('bell'); draw(); } else if(b.id=='bikeb'&&playing()) toggleBike(); });

// ---- 被噴走的人：只是畫面上的位移，飛出去、坐著頭暈、再跑回原地
const blown={}, FLY=[.95,1.7,3.4];
function blow(key,dx,dy){ if(blown[key]) return; blown[key]={t:0,dx,dy,s:pick(['好好玩！','再來一次！','嚇我一跳！','我會飛耶！','頭好暈……'])}; }
function blowNear(){ const v=DV[P.dir], hit=(key,o)=>{ if(blown[key]||Math.hypot(o.x-S.x,o.y-S.y)>25) return; const side=v[0]?(o.y<S.y?-1:1):(o.x<S.x?-1:1), f=rand(85,135), l=rand(20,55)*side, dx=Math.round(clamp(o.x+(v[0]?v[0]*f:l),24,maps[S.map].w*T-24)-o.x), dy=Math.round(clamp(o.y+(v[1]?v[1]*f:l),70,maps[S.map].h*T-40)-o.y); blow(key,dx,dy); bump('blow'); sfx('boom'); later(.12,()=>sfx('spin')); ringFx(o.x,o.y-12,'#ffe48a',34); burst(o.x,o.y-8,'#fff',10); if(net.on) for(const p of others()) if(p.m==S.map) sendOp(p.id,{a:'blow',k:key,dx,dy}); };
  for(const id in FOLK) if(FOLK[id].map==S.map) hit('f'+id,FOLK[id]); for(const c of customers) if(c.map==S.map) hit('c'+(c.nid||(c.nid=Math.floor(Math.random()*1e9))),c); }
function bikeStep(dt){ for(const k in blown) if((blown[k].t+=dt)>FLY[2]) delete blown[k];
  if(P.bike&&(P.ride||P.trac||!outside()||P.act||P.swing>0||P.roll||P.sit||P.fish||P.cast>0||build||ended||!bikeOwn(P.bike))) P.bike=0;
  const b=$('bikeb'), nr=tracNear(), v=!nr&&(!bikeBest()||!outside()||!!P.trac)||!!build; if(b.hidden!=v) b.hidden=v; const t=nr?'開耕耘機':P.bike?'下車':'騎車'; if(b.dataset.t!=t){ b.dataset.t=t; b.innerHTML=`${t} <kbd>R</kbd>`; }
  if(!P.bike||!P.moving||!playing()||fade) return; const dv=DV[P.dir];
  if(P.bike==1&&(squeakT-=dt)<0){ squeakT=rand(1.1,2.2); float(S.map,S.x+rand(-8,8),S.y-44,pick(['嘎吱','喀啦','吱——']),'#d9c8a8',7); sfx('tick',-14); }
  if(P.bike==3&&Math.random()<.25) parts.push({x:S.x-dv[0]*16,y:S.y-2-dv[1]*8,vx:-dv[0]*30,vy:-dv[1]*30-6,t:.3,col:'#e8fff8',g:0});
  if(P.bike==4){ for(let i=0;i<(calm?1:3);i++) parts.push({x:S.x-dv[0]*20+rand(-4,4),y:S.y-10-dv[1]*8+rand(-4,4),vx:-dv[0]*rand(90,170)+rand(-20,20),vy:-dv[1]*rand(90,170)+rand(-20,20),t:rand(.2,.5),col:pick(['#ff7a2a','#ffd64a','#fff3b0','#7fe0ff','#c9b8ff']),g:0}); if(!calm) P.shake=Math.max(P.shake||0,.02); if((blowT-=dt)<0){ blowT=.05; blowNear(); } } }
// 飛行中的人畫在這裡；回傳 true 表示原本的不用再畫
function drawFly(key,kc,x,y,L){ const f=blown[key]; if(!f) return false; const [a,b,c]=FLY, t=f.t; let u=1,h=0,rot=0,mv=0,d=3; if(t<a){ u=t/a; h=Math.sin(u*Math.PI)*62; rot=u*Math.PI*4*Math.sign(f.dx||1); } else if(t>=b){ u=1-(t-b)/(c-b); mv=1; d=Math.abs(f.dx)>Math.abs(f.dy)?(f.dx>0?2:0):(f.dy>0?1:3); } const X=x+f.dx*u, Y=y+f.dy*u;
  L.push([Y,()=>{ shadow(X,Y+2,5-h*.03); if(h||t<a){ cx.save(); cx.translate(X,Y-14-h); cx.rotate(rot); person(kc,0,14,3,0,0,'n'); cx.restore(); label('哇啊啊——',X,Y-46-h,'#fff',8); } else { person(kc,X,Y,d,t*14,mv,'n'); if(!mv) for(let i=0;i<3;i++){ const q=clock*5+i*2.1; label('★',X+Math.cos(q)*9,Y-31+Math.sin(q)*3,'#ffe48a',6); } else label(f.s,X,Y-37,'#34325a',7,'#fff'); } }]); return true; }
// ---- 畫車和騎士
function drawBike(t,pc,x,y,d,mv){ x=Math.round(x); y=Math.round(y); const ph=mv?Math.floor(clock*(t==1?5:t==4?22:11))%2:0, bob=mv?t==1?Math.round(Math.sin(clock*17)*1.4):t==4?Math.round(rand(-.6,.6)):0:0, up=t==4&&mv?-3:0, p=ATLAS['c'+pc], fr=mv?Math.floor(clock*(t==4?16:9))%6:0;
  shadow(x,y+1,d%2?8:15); const man=()=>cx.drawImage(img,p[0]+(d*6+fr)*16,p[1]+(mv?32:0),16,32,x-8,y-(d==1?37:42)+bob+up,16,32); const flame=(X,Y,w,h)=>{ if(t!=4||!mv) return; for(const [k,c] of [[1,'#ff7a2a'],[.65,'#ffd64a'],[.35,'#fff']]){ cx.fillStyle=c; const j=rand(.75,1.2)*k; if(h) cx.fillRect(X-w*k/2,Y,w*k,h*j); else cx.fillRect(X-22*j,Y-w*k/2,22*j,w*k); } };
  if(d%2==0){ man(); cx.save(); cx.translate(x,y+bob+up); if(d==2) cx.scale(-1,1); flame(-17,-13,6,0); spr(cx,`bk${t}S${ph}`,-19,-25); cx.restore(); }
  else if(d==3){ man(); spr(cx,`bk${t}F${ph}`,x-10,y-23+bob+up); } else { spr(cx,`bk${t}B${ph}`,x-10,y-23+bob+up); man(); flame(x-5,y-4+up,4,14); flame(x+5,y-4+up,4,14); } }
function drawBshop(L){ L.push([BSHOP.y-2,()=>{ spr(cx,'bshop',BSHOP.x,BSHOP.y-52); const a=ATLAS.n7; cx.drawImage(img,a[0]+(18+Math.floor(clock*5)%6)*16,a[1]+4,16,19,BSHOP.x+28,BSHOP.y-31,16,19); }]); L.push([BSHOP.y+6,()=>{ spr(cx,'bk2S0',BSHOP.x-6,BSHOP.y-20); spr(cx,'bk3S0',BSHOP.x+42,BSHOP.y-20); }]); }
