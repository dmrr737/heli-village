// ===== 四季、天氣、礦坑、戒指、冒險等級、圖鑑 =====
const SEASONS=['春','夏','秋','冬'], SEASON_DAYS=5;
const season=()=>Math.floor((S.day-1)/SEASON_DAYS)%4, fest=()=>S.day%SEASON_DAYS==0;
const wild=()=>S.map=='forest'||S.map=='mine'||S.map=='mount'||S.map=='sky', outside=()=>S.map=='farm'||S.map=='town'||S.map=='forest'||S.map=='lane'||S.map=='derby'||S.map=='beach'||S.map=='land';

// ---- 換季：把樹、草地重新上色
let curSeason=-1;
function paintSeason(){
  const s=season(); if(s==curSeason) return; curSeason=s;
  const c=document.createElement('canvas'); c.width=raw.naturalWidth; c.height=raw.naturalHeight; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(raw,0,0); img=c;
  const RAMP={ // [暗色, 亮色]
    0:{tree:[[120,52,96],[255,196,216]]}, 1:{}, 2:{tree:[[110,44,40],[255,176,58]],grass:[[150,130,56],[205,190,92]],alt:[[96,34,42],[238,96,52]]}, 3:{tree:[[92,112,150],[244,250,255]],grass:[[176,200,222],[236,244,250]]} }[s];
  const nature=/^(tree\d|grass|dirt|d_\w+|i_(br|bl|tr|tl)|bush|pond|daisy|rock|ore|berrybush|bigrock|stone)$/;
  for(const k in ATLAS){ if(!nature.test(k)) continue; const isTree=/^tree|^bush$/.test(k); if(s==0&&!/^tree[13]$/.test(k)) continue; if(s==1) break;
    const ramp=isTree?((k=='tree1'||k=='tree3')&&RAMP.alt||RAMP.tree):RAMP.grass; if(!ramp) continue;
    const a=ATLAS[k], d=x.getImageData(...a), p=d.data;
    for(let i=0;i<p.length;i+=4){ const r=p[i],g=p[i+1],b=p[i+2]; if(!p[i+3]) continue;
      const green=isTree?(g>r+6&&g>b-46):(g>r+14&&g>b+14); if(!green) continue;
      const l=clamp(((r*.3+g*.6+b*.1)-(isTree?52:110))/(isTree?140:70),0,1); for(let j=0;j<3;j++) p[i+j]=ramp[0][j]+(ramp[1][j]-ramp[0][j])*l; }
    x.putImageData(d,a[0],a[1]); }
  buildFarm(); buildLand(); buildLane(); buildDerby(); buildBeach(); buildTown(); buildForest(); buildMount(); buildSky(); refreshVillage(); refreshDeco();
}
// iPhone、iPad 記憶體不夠或切到別的 App 時，會把存在畫布裡的圖清空。每隔幾秒檢查一個點，空了就全部重畫；不動怪物、村民和進度
let artT=0, artBad=0; const probe=document.createElement('canvas'); probe.width=probe.height=2; const probeX=probe.getContext('2d',{willReadFrequently:true});
function artLost(){ const a=ATLAS.grass, g=maps[S.map]?.ground, m=maps[S.map]; probeX.clearRect(0,0,2,2); probeX.drawImage(img,a[0]+(a[2]>>1),a[1]+(a[3]>>1),1,1,0,0,1,1); if(g) probeX.drawImage(g,g.width>>1,g.height>>1,1,1,1,0,1,1); const d=probeX.getImageData(0,0,2,1).data; return !d[3]||!!g&&!m.mount&&!d[7]; }
// 不再用的畫布馬上把大小設成 0，手機才會立刻釋放記憶體
const artCanvases=()=>[img,sandC,...Object.values(treeArts),...Object.values(maps).flatMap(m=>[m.ground,m.floorC])].filter(c=>c&&c.getContext);
const freeArt=before=>{ const now=new Set(artCanvases()); for(const c of new Set(before)) if(!now.has(c)) c.width=c.height=0; };
{ const p0=paintSeason; paintSeason=function(){ if(season()==curSeason) return; const b=curSeason<0&&artBad?[]:artCanvases(); p0(); freeArt(b); }; }
function reart(){ const before=artCanvases();
  const old={...maps}, fe=[...forestE], me=[...mountE], se=[...skyE]; for(const k in treeArts) delete treeArts[k]; for(const k in picCache) delete picCache[k]; sandC=edgeM=null; paintGlow();
  curSeason=-1; paintSeason(); if(artBad>2) img=raw; buildRooms();
  for(const id in old){ const n=maps[id], o=old[id]; if(n!==o){ o.ground=n.ground; maps[id]=o; } o.floorV=-1; } maps.mine?.paint?.();
  forestE.length=mountE.length=0; forestE.push(...fe); mountE.push(...me); skyE.length=0; skyE.push(...se); refreshVillage(); refreshDeco(); refreshMount(); freeArt(before);
}
function artCheck(now){ if(!started||fade) return; const n=performance.now(); if(!now&&n-artT<3000*2**Math.min(artBad,5)) return; // 一直救不回來就越隔越久，不要拖垮手機
  artT=n; try{ if(artLost()){ artBad++; reart(); if(!artLost()) artBad=0; } else artBad=0; }catch(e){ console.error(e); } }
for(const t of ['visibilitychange','pageshow','focus']) addEventListener(t,()=>{ if(!document.hidden){ artT=0; } },true);
function drawWeather(W,H){
  const s=season(), X=cam.x, Y=cam.y, wrap=(v,m)=>((v%m)+m)%m;
  if(S.rain){ cx.fillStyle='rgba(40,60,120,.2)'; cx.fillRect(X-9,Y-9,W+18,H+18); cx.strokeStyle='rgba(200,225,255,.6)'; cx.lineWidth=.8; cx.beginPath();
    for(let i=0;i<90;i++){ const x=X+wrap(i*73.7-clock*60-X,W+20)-10, y=Y+wrap(i*41.3+clock*330-Y,H+20)-10; cx.moveTo(x,y); cx.lineTo(x-2,y+9); } cx.stroke(); return; }
  if(s==1) return; const n=s==3?60:16; cx.fillStyle=['#ffd0e0','','#e8883a','#ffffff'][s];
  for(let i=0;i<n;i++){ const x=X+wrap(i*87.3+Math.sin(clock+i)*14-clock*12-X,W+20)-10, y=Y+wrap(i*53.9+clock*(16+i%5*4)-Y,H+20)-10; cx.fillRect(x,y,s==3?1.4:2.2,s==3?1.4:1.4); }
}
function drawFest(){ // 市集日的燈籠
  for(const [x0,x1,y] of [[9.4*T,17*T,10.2*T],[22*T,27*T,10.2*T],[9.4*T,27*T,17.6*T]]){ cx.strokeStyle='#5b4a6a'; cx.lineWidth=1; cx.beginPath(); const n=Math.round((x1-x0)/26);
    for(let i=0;i<=n*4;i++){ const t=i/(n*4), y2=y+Math.sin((t*n%1)*Math.PI)*5; i?cx.lineTo(x0+(x1-x0)*t,y2):cx.moveTo(x0,y); } cx.stroke();
    for(let i=0;i<n;i++) spr(cx,'lantern',x0+(x1-x0)*(i+.5)/n-6,y+3+Math.sin(clock*2+i)*.7); }
}

// ---- 冒險等級和戒指
const RINGS={ruby:{name:'紅寶石戒指',note:'攻擊力 +6'}, jade:{name:'翡翠戒指',note:'體力上限 +30'}, wind:{name:'疾風戒指',note:'走路變快'}, luck:{name:'幸運項鍊',note:'怪物常常多掉一份東西'}};
const level=(p=me())=>1+Math.floor(Math.sqrt((p.xp||0)/25)), maxHp=()=>100+(level()-1)*6+(S.ring=='jade'?30:0)+(treeLv()>=3?20:0)+(fxOn('p_rest')?30:0);
function gainXp(n){ const p=me(), a=level(); p.xp=(p.xp||0)+n; if(level()>a){ S.hp=maxHp(); cheer({big:1,tag:'冒險等級提升！',icon:ic('sword'+S.up.sword,1.4),title:`等級 ${level()}`,sub:'攻擊力 +1，體力全滿'}); ringFx(S.x,S.y-10,'#ffe48a',46); burst(S.x,S.y-20,'#ffe48a',24); } }

// ---- 礦坑
const CAVE={x:22*T,y:8*T+8};
let shots=[];
const mineKinds=f=>f<3?['mole','mole','bat']:f<5?['knight','candy','mole']:f<8?['ghost','blade','candy']:['demon','blade','ghost'];
const isBoss=f=>f%5==0, scaleOf=f=>f>10?1+(f-10)*.1:1;
function makeMine(f){
  const w=26,h=20,m=makeMap(w,h); m.solid.fill(1); m.floor=f; m.mine=1; m.enemies=[]; m.spots=[];
  const rooms=[], carve=(x,y,a,b)=>{ x=clamp(x,1,w-2-a); y=clamp(y,2,h-2-b); m.rect(x,y,a,b,m.solid,0); return {x:x+(a>>1),y:y+(b>>1),a,b,x0:x,y0:y}; };
  if(isBoss(f)) rooms.push(carve(5,4,16,12));
  else { const n=6; for(let i=0;i<n;i++){ const g=[[2,3],[10,2],[18,3],[18,11],[10,12],[2,11]][i]; const r=carve(g[0]+Math.floor(rand(0,2)),g[1]+Math.floor(rand(0,2)),Math.floor(rand(4,7)),Math.floor(rand(4,6))); if(i){ const p=rooms[i-1]; m.rect(Math.min(p.x,r.x),p.y,Math.abs(p.x-r.x)+2,2,m.solid,0); m.rect(r.x,Math.min(p.y,r.y),2,Math.abs(p.y-r.y)+2,m.solid,0); } rooms.push(r); }
    for(let x=0;x<w;x++){ m.solid[x]=m.solid[w+x]=m.solid[(h-1)*w+x]=1; } for(let y=0;y<h;y++){ m.solid[y*w]=m.solid[y*w+w-1]=1; } }
  const st=rooms[0], en=rooms[rooms.length-1]; m.start={x:st.x*T+8,y:(isBoss(f)?14:st.y)*T+10};
  m.spots.push({id:'up',t:'爬梯子回到地面',x:m.start.x,y:m.start.y-10,r:18}); m.exit={x:(isBoss(f)?13:en.x)*T+8,y:(isBoss(f)?6:en.y)*T+8};
  if(!isBoss(f)) m.spots.push({id:'down',t:`往下到第 ${f+1} 層`,x:m.exit.x,y:m.exit.y,r:18});
  const free=[]; for(let y=2;y<h-1;y++) for(let x=1;x<w-1;x++) if(!m.solid[m.i(x,y)]) free.push([x,y]);
  const away=(d)=>{ for(let i=0;i<80;i++){ const p=pick(free), o={x:p[0]*T+8,y:p[1]*T+8}; if(dist(o,m.start)>d&&dist(o,m.exit)>26&&!m.nodes.some(n=>n.tx==p[0]&&n.ty==p[1])) return [p,o]; } return null; };
  const spawnAt=(k,o)=>{ const E=ENEMIES[k], hp=Math.round(E.hp*scaleOf(f)); m.enemies.push({k,x:o.x,y:o.y,hp,max:hp,st:'idle',tm:rand(.5,2),vx:0,vy:0,kx:0,ky:0,hit:0,a:rand(0,6),d:3,n:0}); };
  if(isBoss(f)) spawnAt(f%10==0?'boss2':'boss1',{x:13*T+8,y:7*T}); else for(let i=0;i<5+Math.min(4,f>>1)-(S.mf=='land'?2:0);i++){ const p=away(90); if(p) spawnAt(pick(mineKinds(f)),p[1]); }
  for(let i=0;i<(isBoss(f)?4:15);i++){ const p=away(24); if(!p) continue; const q=Math.random(), k=f>=5&&q<.16?'n_crystal':f>=2&&q<.42?'n_silver':q<.72?'ore':'n_rock'; m.nodes.push({k,tx:p[0][0],ty:p[0][1],x:p[1].x,y:p[1].y+1,hp:NODES[k].hits,sh:0}); }
  oreVeins(m,f,away); if(f%3==0){ const p=away(60); if(p) addChest(m,p[1]); }
  // 畫地板和岩壁
  m.paint=()=>{ const g=m.ground=document.createElement('canvas'); g.width=w*T; g.height=h*T; const c=g.getContext('2d'), S0=(x,y)=>x<0||y<0||x>=w||y>=h||m.solid[y*w+x], fl=ATLAS[f<5?'fl_smith':'fl_work'], wl=ATLAS.wl_work;
  c.fillStyle='#1f1d36'; c.fillRect(0,0,g.width,g.height);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const X=x*T,Y=y*T;
    if(!S0(x,y)){ c.drawImage(img,fl[0]+16,fl[1]+16,16,16,X,Y,16,16); if(S0(x,y-1)){ c.fillStyle='rgba(15,12,35,.35)'; c.fillRect(X,Y,16,4); } if(S0(x-1,y)){ c.fillStyle='rgba(15,12,35,.35)'; c.fillRect(X,Y,3,16); } if(Math.random()<.06){ c.fillStyle='rgba(20,18,40,.4)'; c.fillRect(X+4,Y+6,3,2); c.fillRect(X+9,Y+10,2,2); } }
    else if(!S0(x,y+1)){ c.drawImage(img,wl[0],wl[1]+16,16,16,X,Y,16,16); c.fillStyle='#4b465f'; c.fillRect(X,Y,16,3); c.fillStyle='rgba(20,18,40,.35)'; if((x+y)%3==0) c.fillRect(X+5,Y+7,6,2); }
    else { c.fillStyle='#34305060'; if((x*7+y*3)%5==0) c.fillRect(X+3,Y+5,8,3); } }
  const tint=['rgba(60,40,20,.12)','rgba(40,60,130,.22)','rgba(120,30,60,.2)'][Math.min(2,Math.floor((f-1)/5))]; c.globalCompositeOperation='source-atop'; c.fillStyle=tint; c.fillRect(0,0,g.width,g.height); }; m.paint();
  return m;
}
const addChest=(m,o)=>{ m.chest={x:o.x,y:o.y}; m.spots.push({id:'chest',t:'打開寶箱',x:o.x,y:o.y+2,r:20}); };
function toFloor(f){ const m=makeMine(f); go('mine',m.start.x,m.start.y+2,3,()=>{ maps.mine=m; enemies=m.enemies; shots=[]; S.deep=Math.max(S.deep||0,f); bump('mine'); if(isBoss(f)&&!m.pal){ HZ=[]; hzMap='mine'+f; bSay(BOS[m.enemies[0].k].how); } else toast(m.pal?`第 ${f} 層：${BOS[m.pal].n}在等你們`:`${S.mf=='land'?'礦洞':'礦坑'}第 ${f} 層`); }); sfx('door'); }
function toSurface(){ sfx('door'); if(S.mf=='land'){ const d=qryD(); return go('land',d?(d.x+2.7)*T:20*T,d?(d.y+2)*T+10:48,3,()=>{ enemies=forestE; shots=[]; }); } go('forest',CAVE.x+32,CAVE.y+12,3,()=>{ enemies=forestE; shots=[]; }); }
function openChest(){ const m=maps.mine, f=m.floor, c=m.chest; findRare(c,2); m.chest=null; m.spots=m.spots.filter(s=>s.id!='chest'); burst(c.x,c.y-6,'#ffe48a',26); sfx('win');
  const left=Object.keys(RINGS).filter(k=>!S.rings.includes(k)&&!RINGS[k].mt), first=!S.chests[f]; S.chests[f]=1;
  if(first&&left.length&&(f%5==0||f==3||f==8)){ const k=left[0]; S.rings.push(k); if(!S.ring) S.ring=k; P.act={k:'lift',i:-1,t:0,d:1.1,hit:9,list:[]}; P.hold='ring:'+k; sfx('lift'); cheer({big:1,tag:'寶箱裡有飾品！',icon:ic('r_'+k,2),title:RINGS[k].name,sub:RINGS[k].note}); }
  else { const co=40+f*12; S.coins+=co; coinFx(c.x,c.y,co); ringFx(c.x,c.y,'#ffe48a',40); const k=f>5?'crystal':'silver'; liftUp(k,2); toast(`寶箱裡有 ${co} 元和 ${ITEMS[k].name}`); } save(); hud(); }
function bossDown(e){ if(e.k=='boss3') return giantDown(e); const m=maps.mine; bump('boss'); if(e.k=='boss2') bump('king'); S.chests['b'+m.floor]=1; S.coins+=e.k=='boss2'?300:150; shots=[]; m.enemies.length=0; addChest(m,{x:13*T+8,y:9*T}); m.spots.push({id:'down',t:`往下到第 ${m.floor+1} 層`,x:m.exit.x,y:m.exit.y,r:18}); P.stop=calm?0:.3; ringFx(e.x,e.y-20,'#ffe48a',90); coinFx(e.x,e.y-20,150); cheer({big:1,tag:'打敗守衛！',icon:mobPic(e.k,60),title:ENEMIES[e.k].name,sub:`獎金 ${e.k=='boss2'?300:150} 元，寶箱出現了`}); for(let i=0;i<4;i++) later(i*.15,()=>burst(e.x+rand(-20,20),e.y-rand(0,40),'#ffe48a',16)); }
function shoot(x,y,a,s,dmg,k='i_candy'){ shots.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:3.2,dmg,k}); }
function updateShots(dt){ const m=maps[S.map]; for(const b of [...shots]){ b.x+=b.vx*dt; b.y+=b.vy*dt; b.t-=dt; const tx=Math.floor(b.x/T), ty=Math.floor(b.y/T); if(b.t<0||m.solid[ty*m.w+tx]){ shots.splice(shots.indexOf(b),1); continue; } if(Math.hypot(b.x-S.x,b.y-S.y+10)<10){ shots.splice(shots.indexOf(b),1); hurtMe(b.dmg); if(!wild()) return; } } }
function bossAI(e,dt,dx,dy,d,m){ if(e.k=='boss3'&&(d>190||S.y>23*T)) return; const rage=e.hp<e.max*.5;
  if(e.st=='idle'){ const s=rage?42:30; if(d>34) move(m,e,dx/d*s*dt,dy/d*s*dt); if(e.tm<=0){ e.n++; e.st=e.n%2?'wind':'cast'; e.tm=rage?.55:.7; } }
  else if(e.st=='wind'){ if(e.tm<=0){ e.st='dash'; e.tm=.6; e.vx=dx/d*165; e.vy=dy/d*165; } }
  else if(e.st=='dash'){ move(m,e,e.vx*dt,e.vy*dt); if(e.tm<=0){ e.st='idle'; e.tm=rage?.7:1.2; P.shake=.12; } }
  else if(e.st=='cast'&&e.tm<=0){ if(e.k!='boss2'||rage){ const n=rage?12:8, o=rand(0,1); for(let i=0;i<n;i++) shoot(e.x,e.y-14,o+i/n*Math.PI*2,70,e.k=='boss1'?12:16,e.k=='boss3'?'i_snowb':'i_candy'); sfx('swing'); }
    if(e.k=='boss2'&&m.enemies.length<6) for(const s of [-1,1]) m.enemies.push({k:'mole',x:e.x+s*24,y:e.y+4,hp:30,max:30,st:'idle',tm:.6,vx:0,vy:0,kx:0,ky:0,hit:0,a:0,d:3}); e.st='idle'; e.tm=rage?.8:1.3; }
}
function drawMine(m,W,H){ // 礦坑的黑暗和頭目血條
  const lr=0, g=cx.createRadialGradient(S.x,S.y-10,fxOn('p_glow')?120:40+lr,S.x,S.y-10,fxOn('p_glow')?300:170+lr*1.3); g.addColorStop(0,'rgba(18,14,42,0)'); g.addColorStop(1,'rgba(18,14,42,.72)'); cx.fillStyle=g; cx.fillRect(cam.x-9,cam.y-9,W+18,H+18);
  const b=enemies.find(e=>e.k.startsWith('boss')); if(b){ const w=W*.44, x=cam.x+(W-w)/2, y=cam.y+30; label(ENEMIES[b.k].name,cam.x+W/2,y-8,'#ffe48a',9); cx.fillStyle='#34325a'; cx.fillRect(x-1.5,y-1.5,w+3,8); cx.fillStyle='#f0413a'; cx.fillRect(x,y,w*Math.max(0,b.hp)/b.max,5); }
}

// ---- 收藏圖鑑
function see(k){ if(S.seen[k]||ITEMS[k]?.lv>1||ITEMS[k]?.q) return; S.seen[k]=1; if(started&&!hush&&(NOTES[k]||k.startsWith('m_'))) found(k); const n=Object.keys(S.seen).length; if(started&&n%8==0){ const c=n*8; S.coins+=c; toast(`收藏圖鑑達到 ${n} 種！獎勵 ${c} 元`); sfx('win'); } }

// ---- 轉場：貓咪剪影
function catPath(x,y,R){ const p=(a,b)=>[x+a*R,y+b*R]; cx.moveTo(...p(-1,0)); cx.lineTo(...p(-.9,-1.18)); cx.lineTo(...p(-.36,-.8)); cx.quadraticCurveTo(...p(0,-.88),...p(.36,-.8)); cx.lineTo(...p(.9,-1.18)); cx.lineTo(...p(1,0)); cx.bezierCurveTo(...p(1.02,.62),...p(.5,.86),...p(0,.86)); cx.bezierCurveTo(...p(-.5,.86),...p(-1.02,.62),...p(-1,0)); cx.closePath(); }
function drawFade(){ const t=fade.t, k=t<.34?1-t/.34:t<.62?0:(t-.62)/.34, R=Math.hypot(cv.width,cv.height)*.78*clamp(k,0,1)**1.4, x=(S.x-cam.x)*Z, y=(S.y-10-cam.y)*Z;
  cx.fillStyle='#1c1a33'; cx.beginPath(); cx.rect(0,0,cv.width,cv.height); if(R>1) catPath(x,y,R); cx.fill('evenodd');
  if(k<=0){ const q=Math.sin(clamp((t-.34)/.28,0,1)*Math.PI), r=17*Z*(.8+q*.2), X=cv.width/2, Y=cv.height/2; cx.globalAlpha=Math.min(1,q*2); cx.fillStyle='#fff3dc'; cx.beginPath(); catPath(X,Y,r); cx.fill(); cx.fillStyle='#1c1a33'; for(const s of [-1,1]){ cx.beginPath(); cx.ellipse(X+s*r*.42,Y-r*.02,r*.11,r*.17,0,0,7); cx.fill(); } cx.beginPath(); cx.moveTo(X-r*.09,Y+r*.27); cx.lineTo(X+r*.09,Y+r*.27); cx.lineTo(X,Y+r*.38); cx.fill(); cx.strokeStyle='#1c1a33'; cx.lineWidth=r*.045; cx.beginPath(); for(const s of [-1,1]) for(const v of [.24,.4]){ cx.moveTo(X+s*r*.55,Y+r*v); cx.lineTo(X+s*r*1.15,Y+r*(v*1.5-.14)); } cx.stroke(); cx.globalAlpha=1; } }
