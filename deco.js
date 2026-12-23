// ===== 布置模式：農場共用，每位玩家有一間自己的房間 =====
// lay：f 地面（可以踩、可以在上面放東西）、o 物件。walk：可以穿過。n：一次做幾個。at：farm 戶外、den 房間、both 都可以
const px=(c,x,y,w,h,f)=>{ c.fillStyle=f; c.fillRect(x,y,w,h); };
const PATHS={stone:['#8e8aa0','#b9b5c6','#d6d3de'],brick:['#8f4a3a','#c26a4e','#dd8f6c'],plank:['#7c4727','#b87b46','#d9a066']};
function drawPath(c,x,y,k){ const [a,b,l]=PATHS[k]; px(c,x,y,16,16,a);
  if(k=='stone') for(const [u,v,w,h] of [[1,1,8,6],[10,1,5,6],[1,8,5,7],[7,8,8,7]]){ px(c,x+u,y+v,w,h,b); px(c,x+u,y+v,w-1,1,l); }
  else if(k=='brick') for(let r=0;r<4;r++) for(let i=-1;i<2;i++){ const u=Math.max(0,i*8+(r%2?4:0)+1), e=Math.min(16,i*8+(r%2?4:0)+8); if(e-u<1) continue; px(c,x+u,y+r*4,e-u,3,b); px(c,x+u,y+r*4,e-u,1,l); }
  else for(let r=0;r<4;r++){ px(c,x,y+r*4,16,3,b); px(c,x,y+r*4,16,1,l); px(c,x+(r%2?3:12),y+r*4+1,1,1,a); } }
function fenceIcon(c){ for(const v of [4,9]){ px(c,2,v+7,18,4,'#4a3040'); px(c,2,v+8,18,2,'#b87b46'); px(c,2,v+8,18,1,'#e0ac70'); } drawFence(c,-3,8); drawFence(c,9,8); }
function drawFence(c,x,y,d){ const near=(a,b)=>d&&decoAt(d.x+a,d.y+b,'o')?.k=='fence', O='#4a3040', W='#b87b46', L='#e0ac70';
  if(near(1,0)){ for(const v of [4,9]){ px(c,x+8,y+v-1,16,4,O); px(c,x+8,y+v,16,2,W); px(c,x+8,y+v,16,1,L); } }
  if(near(0,1)){ px(c,x+6,y+8,4,14,O); px(c,x+7,y+8,2,14,W); }
  px(c,x+5,y,6,16,O); px(c,x+6,y+1,4,14,W); px(c,x+6,y+1,2,14,L); }
function drawWheel(c,x,y,d,t){ px(c,x+7,y-4,2,19,'#4a3040'); px(c,x+7,y-4,1,18,'#e0ac70'); c.save(); c.translate(x+8,y-6); c.rotate(t*1.6); const C=['#ff8a78','#ffd45a','#7fd0ff','#9be07a']; for(let i=0;i<4;i++){ c.rotate(Math.PI/2); c.fillStyle='#34325a'; c.beginPath(); c.moveTo(-1,1); c.lineTo(9.4,-1); c.lineTo(7,7); c.fill(); c.fillStyle=C[i]; c.beginPath(); c.moveTo(0,.6); c.lineTo(8,0); c.lineTo(6.4,5); c.fill(); } c.restore(); px(c,x+7,y-7,2,2,'#fff'); }
function drawFire(c,x,y,d,t){ for(const [u,v] of [[1,11],[5,13],[10,13],[13,11]]){ px(c,x+u-1,y+v-1,5,4,'#4a4660'); px(c,x+u,y+v-1,3,2,'#a9a4ba'); } px(c,x+3,y+10,10,3,'#7c4727'); px(c,x+3,y+10,10,1,'#b87b46'); const k=Math.sin(t*11)*1.4, q=Math.sin(t*7+1);
  for(const [w,h,f] of [[8,12,'#e8502e'],[6,9,'#ff9a3c'],[3,5,'#ffe48a']]){ c.fillStyle=f; c.beginPath(); c.moveTo(x+8-w/2,y+11); c.quadraticCurveTo(x+8-w/2-1,y+11-h*.5,x+8+q,y+11-h-k); c.quadraticCurveTo(x+8+w/2+1,y+11-h*.5,x+8+w/2,y+11); c.fill(); } }
function drawScare(c,x,y){ const O='#4a3040'; px(c,x+7,y+2,3,14,O); px(c,x+7,y+2,2,13,'#b87b46'); px(c,x-1,y-1,18,5,O); px(c,x,y,16,3,'#4f86c6'); px(c,x+4,y,8,9,O); px(c,x+5,y,6,8,'#4f86c6'); px(c,x+7,y+1,2,6,'#ffd45a'); px(c,x-2,y,2,3,'#ffe48a'); px(c,x+16,y,2,3,'#ffe48a'); px(c,x+3,y-11,10,11,O); px(c,x+4,y-10,8,9,'#ffe2ac'); px(c,x+5,y-6,2,2,O); px(c,x+9,y-6,2,2,O); px(c,x+7,y-3,3,1,'#d9372f'); px(c,x+1,y-12,14,3,O); px(c,x+2,y-12,12,2,'#e0ac3c'); px(c,x+4,y-16,8,4,O); px(c,x+5,y-15,6,3,'#e0ac3c'); }
function drawMusic(c,x,y){ const O='#34325a'; px(c,x+1,y+5,14,11,O); px(c,x+2,y+6,12,9,'#c26a4e'); px(c,x+2,y+6,12,2,'#dd8f6c'); px(c,x+5,y+10,6,3,'#ffc83c'); px(c,x+7,y-1,2,6,O); px(c,x+5,y-5,6,5,O); px(c,x+6,y-4,4,3,'#ff9ac4'); }
const FURN={
  stone:{name:'石板路',w:1,h:1,lay:'f',d:drawPath,n:6,coin:6,need:{orei:1},at:'farm'}, brick:{name:'紅磚路',w:1,h:1,lay:'f',d:drawPath,n:6,coin:18,need:{orei:1},at:'farm'}, plank:{name:'木棧道',w:1,h:1,lay:'f',d:drawPath,n:6,coin:4,need:{wood:2},at:'both'},
  fence:{name:'木柵欄',w:1,h:1,d:drawFence,n:4,coin:4,need:{wood:2},at:'farm'},
  fl0:{name:'紅花',w:1,h:1,s:'flower0',walk:1,n:2,coin:10,at:'farm'}, fl1:{name:'藍花',w:1,h:1,s:'flower1',walk:1,n:2,coin:10,at:'farm'}, fl2:{name:'黃花',w:1,h:1,s:'flower2',walk:1,n:2,coin:10,at:'farm'}, fl3:{name:'白花',w:1,h:1,s:'flower3',walk:1,n:2,coin:10,at:'farm'},
  hedge:{name:'圓樹叢',w:1,h:1,s:'bush',n:2,coin:16,at:'farm'}, tree:{name:'庭園樹',w:2,h:1,s:'tree4',coin:50,need:{wood:2},at:'farm'}, planter:{name:'藍花箱',w:2,h:1,s:'planter',coin:30,need:{wood:3},at:'both'}, planter2:{name:'黃花箱',w:2,h:1,s:'planter2',coin:30,need:{wood:3},at:'both'}, fb:{name:'盆栽花台',w:3,h:1,s:'t_fb',coin:70,need:{wood:4},at:'both'},
  bench:{name:'長椅',w:2,h:1,s:'t_bench',sit:1,coin:30,need:{wood:4},at:'farm'}, picnic:{name:'野餐桌',w:2,h:1,s:'t_table',coin:40,need:{wood:6},at:'farm'}, lamp:{name:'路燈',w:1,h:1,s:'t_lamp',light:[0,-50,52],coin:60,need:{orei:3},at:'farm'}, fire:{name:'營火',w:1,h:1,d:drawFire,light:[0,-6,46],coin:30,need:{wood:4,orei:2},at:'farm'},
  wheel:{name:'彩色風車',w:1,h:1,d:drawWheel,coin:25,need:{wood:2,wing:1},at:'farm'}, scare:{name:'稻草人',w:1,h:1,d:drawScare,coin:30,need:{wood:3},at:'farm'}, menhir:{name:'景觀石',w:1,h:1,s:'stone',coin:20,need:{orei:3},at:'farm'}, barrel:{name:'水桶',w:1,h:1,s:'t_barrel',coin:20,need:{wood:2},at:'both'}, hay:{name:'乾草堆',w:2,h:1,s:'f_hay',coin:15,need:{wood:1},at:'farm'},
  stool:{name:'小凳子',w:1,h:1,s:'f_stool',sit:1,coin:12,need:{wood:1},at:'both'}, tableR:{name:'木桌',w:2,h:1,s:'f_tableR',coin:40,need:{wood:4},at:'den'}, desk:{name:'書桌',w:2,h:1,s:'f_desk',coin:70,need:{wood:5},at:'den'}, sofa:{name:'紅沙發',w:2,h:1,s:'f_sofa',sit:1,coin:110,need:{wood:4,wing:2},at:'den'}, bed2:{name:'黃色被子的床',w:2,h:2,s:'f_bed2',coin:90,need:{wood:6},at:'den'}, bed:{name:'藍色被子的床',w:2,h:2,s:'f_bed',coin:90,need:{wood:6},at:'den'},
  books:{name:'書櫃',w:3,h:1,s:'f_books2',coin:120,need:{wood:8},at:'den'}, jars:{name:'瓶罐櫃',w:2,h:1,s:'f_jars2',coin:80,need:{wood:6},at:'den'}, dresser:{name:'大衣櫃',w:4,h:1,s:'f_dresser',coin:120,need:{wood:10},at:'den'}, pot:{name:'室內盆栽',w:1,h:1,s:'f_plant',coin:35,need:{wood:1},at:'both'}, globe:{name:'地球儀',w:1,h:1,s:'f_globe',coin:60,need:{silver:1},at:'den'}, crate:{name:'木箱',w:1,h:1,s:'f_crate',coin:12,need:{wood:2},at:'both'},
  music:{name:'音樂盒',w:1,h:1,d:drawMusic,play:1,coin:100,need:{silver:2},at:'both'}, rug:{name:'條紋地毯',w:4,h:3,lay:'f',s:'f_rug',coin:80,need:{wing:2},at:'den'}, rugP:{name:'星紋地毯',w:4,h:4,lay:'f',s:'f_rugP',coin:140,need:{dust:3},at:'den'},
};
const WALLS=['home','shop','inn','lib','smith','store'], DECO_MAX=160, STARTER={stone:6,fl0:2,fl2:2,bench:1,fence:4};
let build=null, decoVer=0;
const area=()=>S.map=='farm'?'farm':S.map=='den'?'r_'+S.den:null, canBuild=()=>S.map=='farm'||S.map=='den'&&S.den==S.cur;
const decoList=m=>m.deco||[];
function decoAt(x,y,lay){ let r=null; for(const d of decoList(maps[S.map])){ const F=FURN[d.k]; if((!lay||d.l==lay)&&x>=d.x&&x<d.x+F.w&&y>=d.y&&y<d.y+F.h&&(!r||d.l=='o')) r=d; } return r; }
function refreshDeco(){ if(!S||!S.deco) return; decoVer++;
  for(const [id,key] of [['farm','farm'],['den','r_'+S.den]]){ const m=maps[id]; if(!m) continue; m.baseBoxes??=m.boxes.slice(); m.deco=[];
    for(const c in S.deco[key]||{}){ const k=S.deco[key][c], q=/^([fo])(\d+)_(\d+)$/.exec(c); if(!q||!FURN[k]) continue; m.deco.push({k,l:q[1],x:+q[2],y:+q[3],c}); }
    m.deco.sort((a,b)=>a.y-b.y); m.boxes=m.baseBoxes.concat(m.deco.filter(d=>d.l=='o'&&!FURN[d.k].walk).map(d=>[d.x*T+1,d.y*T+1,FURN[d.k].w*T-2,FURN[d.k].h*T-2])); } }
// 從出口走得到所有重要的地方，才可以放
function reachOK(m,box){ const old=m.boxes; m.boxes=old.concat([box]); const seen=new Uint8Array(m.w*m.h), start=S.map=='farm'?[28,8]:[5,m.h-1], q=[start]; seen[m.i(...start)]=1;
  while(q.length){ const [x,y]=q.pop(); for(const [a,b] of DV){ const X=x+a, Y=y+b; if(X<0||Y<0||X>=m.w||Y>=m.h||seen[m.i(X,Y)]||blocked(m,X*T+8,Y*T+8)) continue; seen[m.i(X,Y)]=1; q.push([X,Y]); } } m.boxes=old;
  const need=S.map=='farm'?[[5,8],[8,8],[21,8],[17,15],[21,12],...TREE_X.map(x=>[Math.floor(x/T),8])]:[[5,7]]; if(S.map=='farm') for(let y=0;y<5;y++) for(let x=0;x<8;x++) need.push([FIELD.x+x,FIELD.y+y]);
  const me0=[Math.floor(S.x/T),Math.floor(S.y/T)]; if(!blocked(m,me0[0]*T+8,me0[1]*T+8)) need.push(me0); return need.every(([x,y])=>seen[m.i(x,y)]); }
function whyNot(k,x,y){ const F=FURN[k], m=maps[S.map], lay=F.lay||'o', farm=S.map=='farm', solid=lay=='o'&&!F.walk; if(F.at!='both'&&F.at!=S.map) return F.at=='farm'?'這個要放在戶外':'這個要放在房間裡';
  if(decoList(m).length>=DECO_MAX) return '東西太多了，先收回一些吧';
  for(let b=y;b<y+F.h;b++) for(let a=x;a<x+F.w;a++){ if(a<0||b<(farm?4:2)||a>=m.w||b>=m.h||m.solid[m.i(a,b)]) return '這裡放不下';
    if(farm&&a>=FIELD.x&&a<FIELD.x+FIELD.w&&b>=FIELD.y&&b<FIELD.y+5) return '農田要留著種東西'; if(farm&&b>=6&&b<=7&&TREE_X.some(t=>Math.abs(a*T+8-t)<17)) return '這裡要留給果樹'; if(decoAt(a,b,lay)) return '這裡已經有東西了';
    if(m.objs.some(o=>!o.shop&&/^(mail|arrow|bush|flower)/.test(o.s)&&Math.floor(o.x/T)==a&&Math.floor(o.y/T)==b)) return '這裡已經有東西了';
    if(lay=='o'&&m.baseBoxes.some(q=>a*T+15>q[0]&&a*T+1<q[0]+q[2]&&b*T+15>q[1]&&b*T+1<q[1]+q[3])) return '這裡已經有東西了';
    if(solid){ if(farm&&b>=8&&b<=9||farm&&(a==13||a==14)&&b>=10&&b<=16||!farm&&b==m.h-1&&a>=4&&a<=6) return '這裡是走道，要留給大家走'; if(a==Math.floor(S.x/T)&&b==Math.floor(S.y/T)) return '你正站在這裡'; } }
  if(solid&&!reachOK(m,[x*T+1,y*T+1,F.w*T-2,F.h*T-2])) return '會把路擋住，換個位置吧'; return ''; }
const tray=()=>Object.keys(FURN).filter(k=>S.furn[k]>0&&(FURN[k].at=='both'||FURN[k].at==S.map));
function openBuild(){ if(!playing()||fade||!canBuild()) return; standUp(); P.act=P.fish=null; for(const k in keys) keys[k]=false; build={x:clamp(Math.floor(S.x/T)+(P.dir==0?1:P.dir==2?-1:0),0,maps[S.map].w-1),y:clamp(Math.floor(S.y/T)+(P.dir==3?1:P.dir==1?-1:0),0,maps[S.map].h-1),sel:tray()[0]||'',fx:S.x,fy:S.y,mx:null}; document.body.classList.add('building'); sfx('get'); hud(); }
function closeBuild(){ if(!build) return; build=null; document.body.classList.remove('building'); $('tray').dataset.h=''; if(started){ save(); hud(); } }
const verdict=()=>{ const key=[build.sel,build.x,build.y,decoVer].join(); if(build.vk!=key){ build.vk=key; build.v=build.sel?whyNot(build.sel,build.x,build.y):''; } return build.v; };
function buildAct(){ const a=area(), D=S.deco[a]||(S.deco[a]={}), k=build.sel, w=k?verdict():'', top=decoAt(build.x,build.y), X=build.x*T+8, Y=build.y*T+8;
  if(k&&!w&&S.furn[k]>0){ const F=FURN[k]; D[(F.lay||'o')+build.x+'_'+build.y]=k; S.furn[k]--; refreshDeco(); bump('place'); sfx('plant',chain('deco',4)); ringFx(X+(F.w-1)*8,Y+(F.h-1)*8,'#fff3a8',12+F.w*7); if(!S.furn[k]) build.sel=tray()[0]||''; }
  else if(top&&(!k||w=='這裡已經有東西了')){ delete D[top.c]; S.furn[top.k]=(S.furn[top.k]||0)+1; refreshDeco(); sfx('pull'); ringFx(X,Y,'#fff',14); if(k) build.sel=top.k; }
  else { sfx('no'); toast(!k?'這裡沒有可以收回的東西':w||'這個用完了，再做一些吧'); return; }
  $('toast').classList.remove('on'); save(); hud(); }
function buildSel(d){ const l=['',...tray()], i=l.indexOf(build.sel); build.sel=l[(i+d+l.length)%l.length]; sfx('tick'); hud(); document.querySelector('#tray .on')?.scrollIntoView({block:'nearest',inline:'nearest'}); }
function buildKeyDown(e){ const v={ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code]; if(v||/^(Space|Enter|Tab|Key[BCEHQ]|Escape)$/.test(e.code)) e.preventDefault();
  if(v){ const m=maps[S.map]; build.x=clamp(build.x+v[0],0,m.w-1); build.y=clamp(build.y+v[1],0,m.h-1); build.fx=build.x*T+8; build.fy=build.y*T+8; build.mx=null; return; }
  if(e.repeat) return; if(e.code=='Space'||e.code=='Enter') return buildAct(); if(e.code=='KeyE'||e.code=='Tab') return buildSel(1); if(e.code=='KeyQ') return buildSel(-1); if(e.code=='KeyH'){ build.sel=''; return hud(); } if(e.code=='KeyC') return openPanel('furn'); if(e.code=='KeyB'||e.code=='Escape') return closeBuild(); }
function buildPoint(e,down){ if(!build||panel) return; const d=cv.width/innerWidth, m=maps[S.map], x=clamp(Math.floor((e.clientX*d/Z+cam.x)/T),0,m.w-1), y=clamp(Math.floor((e.clientY*d/Z+cam.y)/T),0,m.h-1), same=x==build.x&&y==build.y; if(e.pointerType!='touch') build.mx=[e.clientX/innerWidth,e.clientY/innerHeight]; build.x=x; build.y=y; if(down&&(same||e.pointerType!='touch')) buildAct(); }
cv.addEventListener('pointermove',e=>{ if(e.pointerType!='touch') buildPoint(e); }); cv.addEventListener('pointerdown',e=>buildPoint(e,true));
function buildStep(dt){ if(!build||!build.mx||panel) return; const m=maps[S.map], W=cv.width/Z/2, H=cv.height/Z/2, [x,y]=build.mx, p=q=>q<.06?-1:q>.94?1:0; if(p(x)) build.fx=clamp(clamp(build.fx,W,Math.max(W,m.w*T-W))+p(x)*150*dt,0,m.w*T); if(p(y)&&y<.8) build.fy=clamp(clamp(build.fy,H,Math.max(H,m.h*T-H))+p(y)*150*dt,0,m.h*T); else if(y>.8&&y<.86) build.fy=clamp(clamp(build.fy,H,Math.max(H,m.h*T-H))+150*dt,0,m.h*T); }
// ---- 畫面
function drawDeco(d,c=cx){ const F=FURN[d.k], x=d.x*T, y=d.y*T; if(F.d) return F.d(c,x,y+(F.h-1)*T,F.d==drawPath?d.k:d,clock); const a=ATLAS[F.s]; c.drawImage(img,...a,x+Math.round((F.w*T-a[2])/2),y+F.h*T-a[3],a[2],a[3]); }
function drawDecoFloor(m){ for(const d of decoList(m)) if(d.l=='f') drawDeco(d); }
function drawDecoObjs(m,L){ for(const d of decoList(m)) if(d.l=='o') L.push([(d.y+FURN[d.k].h)*T-2-(FURN[d.k].walk?6:0),()=>drawDeco(d)]); }
function drawDecoLight(m,f){ if(m.room) return; cx.globalCompositeOperation='lighter'; for(const d of decoList(m)){ const l=FURN[d.k].light; if(!l||(f<.72&&d.k!='fire')) continue; const x=d.x*T+8+l[0], y=d.y*T+14+l[1], r=l[2], g=cx.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,`rgba(255,170,90,${f<.72?.14:.3})`); g.addColorStop(1,'rgba(255,150,80,0)'); cx.fillStyle=g; cx.fillRect(x-r,y-r,r*2,r*2); } cx.globalCompositeOperation='source-over'; }
function drawBuild(W,H){ if(!build) return; const m=maps[S.map]; cx.strokeStyle='rgba(255,255,255,.16)'; cx.lineWidth=.5; cx.beginPath(); for(let x=Math.max(0,Math.floor(cam.x/T));x<=Math.min(m.w,Math.ceil((cam.x+W)/T));x++){ cx.moveTo(x*T,Math.max(0,cam.y)); cx.lineTo(x*T,Math.min(m.h*T,cam.y+H)); } for(let y=Math.max(0,Math.floor(cam.y/T));y<=Math.min(m.h,Math.ceil((cam.y+H)/T));y++){ cx.moveTo(Math.max(0,cam.x),y*T); cx.lineTo(Math.min(m.w*T,cam.x+W),y*T); } cx.stroke();
  const k=build.sel, F=k?FURN[k]:null, bad=k?verdict():'', top=decoAt(build.x,build.y); let x=build.x,y=build.y,w=F?F.w:1,h=F?F.h:1, col=bad?'#ff6a5a':'#8df07a';
  if((!k||bad=='這裡已經有東西了')&&top){ x=top.x; y=top.y; w=FURN[top.k].w; h=FURN[top.k].h; col='#ffd45a'; } else if(k){ cx.globalAlpha=.72; drawDeco({k,x,y,l:F.lay||'o'}); cx.globalAlpha=1; } else col='#ffffff';
  cx.fillStyle=col+'44'; cx.fillRect(x*T,y*T,w*T,h*T); cx.strokeStyle=col; cx.lineWidth=1.4; cx.strokeRect(x*T+.7,y*T+.7,w*T-1.4,h*T-1.4); }
const buildHint=()=>{ const k=build.sel, bad=k?verdict():'', top=decoAt(build.x,build.y); if((!k||bad=='這裡已經有東西了')&&top) return `收起${FURN[top.k].name}`; return k?(bad||`放下${FURN[k].name}`):'點選要收回的東西'; };
// ---- 圖示、面板
const picCache={}; function furnPic(k,size=44){ if(!picCache[k]){ const F=FURN[k], a=F.s&&ATLAS[F.s], w=F.d?(F.lay?16:22):a[2], h=F.d?(F.lay?16:k=='fence'?25:32):a[3], c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); if(k=='fence') fenceIcon(x); else if(F.d) F.d(x,F.lay?0:3,F.lay?0:16,F.d==drawPath?k:null,.3); else x.drawImage(raw,...a,0,0,w,h); picCache[k]=[c.toDataURL(),w,h]; } const [u,w,h]=picCache[k], s=Math.min(size/w,size/h,3); return `<img class="fp" src="${u}" width="${Math.round(w*s)}" height="${Math.round(h*s)}" alt="">`; }
function trayHud(){ const e=$('tray'), b=$('buildb'); b.hidden=!canBuild()||!!build; e.hidden=!build; if(!build) return; if(build.sel&&!(S.furn[build.sel]>0)) build.sel=''; const h=`<button data-bsel="" class="${build.sel?'':'on'}"><span class="hand">收回</span></button>`+tray().map(k=>`<button data-bsel="${k}" class="${build.sel==k?'on':''}" aria-label="${FURN[k].name}">${furnPic(k,40)}<b>${S.furn[k]}</b></button>`).join('');
  const all=`<div class="its">${h}</div><div class="cmd"><button data-go="furn">製作</button>${S.map=='den'?'<button data-wall>換牆壁</button>':''}<button data-bdone>完成</button></div>`; if(e.dataset.h!=all){ const s=e.querySelector('.its')?.scrollLeft||0; e.innerHTML=all; e.dataset.h=all; e.querySelector('.its').scrollLeft=s; } }
function furnPanel(){ const here=S.map=='den'?'den':'farm', line=k=>{ const F=FURN[k], ok=S.coins>=F.coin&&has(F.need||{}); return `<div class="row"><span class="fpw">${furnPic(k)}</span><div class="g"><b>${F.name}</b>${S.furn[k]?`<small>倉庫有 ${S.furn[k]} 個</small>`:''}<div>${needs(F.need||{})}</div></div><div class="btns"><button data-craft="${k}" ${ok?'':'disabled'}><b>做 ${F.n||1} 個</b>${F.coin} 元</button></div></div>`; }, ks=Object.keys(FURN), a=ks.filter(k=>FURN[k].at==here||FURN[k].at=='both'), b=ks.filter(k=>!a.includes(k)); return wrap('製作布置', `<p class="sub">做好的東西可以隨時收回倉庫，不會不見。</p>${a.map(line).join('')}<details><summary>${here=='farm'?'房間用的':'戶外用的'}</summary>${b.map(line).join('')}</details>`, wallet()); }
function craft(k){ const F=FURN[k]; if(S.coins<F.coin||!has(F.need||{})) return; spend(F.need||{}); S.coins-=F.coin; S.today.invest+=F.coin; S.furn[k]=(S.furn[k]||0)+(F.n||1); bump('furn'); sfx('lift'); if(build&&(F.at=='both'||F.at==S.map)) build.sel=k; }
// ---- 自己的房間
function visitDen(name){ if(!S.dens[name]){ if(name!=S.cur) return; S.dens[name]='home'; S.deco['r_'+name]={o1_2:'bed2',o4_2:'stool',o9_2:'pot'}; } S.den=name; buildRoom('den'); refreshDeco(); if(panel) closePanel(); enter('den'); }
function densPanel(){ const l=Object.keys(S.dens).filter(n=>n!=S.cur&&S.dens[n]); return wrap('要去哪個房間？', `<div class="slots"><button class="slot on" data-den="${esc(S.cur)}">${furnPic('bed2')}<b>我的房間</b></button>${l.map(n=>`<button class="slot" data-den="${esc(n)}">${furnPic('bed')}<b>${esc(n)}的房間</b></button>`).join('')}</div><p class="sub">別人的房間可以參觀，但不能改。</p>`); }
// ---- 可以互動的擺設
const decoSpots=()=>decoList(maps[S.map]).flatMap(d=>{ const F=FURN[d.k]; return F.sit||F.play?[{id:(F.sit?'sit-':'play-')+d.c,t:F.sit?'坐下休息':'聽音樂盒',x:(d.x+F.w/2)*T,y:(d.y+F.h)*T+2,r:17}]:[]; });
function sitOn(c){ const d=decoList(maps[S.map]).find(d=>d.c==c); if(!d) return; const F=FURN[d.k]; P.sit={px:S.x,py:S.y,t:0,c}; S.x=(d.x+F.w/2)*T; S.y=(d.y+F.h)*T-1; P.dir=3; P.moving=false; sfx('plant'); }
function standUp(){ if(!P.sit) return; S.x=P.sit.px; S.y=P.sit.py; P.sit=null; }
function sitStep(dt){ const s=P.sit; if(!maps[S.map].deco?.some(d=>d.c==s.c)) return standUp(); s.t+=dt; if(s.t>1.6){ s.t=0; if(S.hp<maxHp()){ S.hp=Math.min(maxHp(),S.hp+5); hud(); } float(S.map,S.x+rand(-8,8),S.y-28,pick(['♪','～','♥']),'#fff3dc'); } }
function seated(c,x,y){ const a=ATLAS['c'+c], f=Math.floor(clock*5)%6; cx.drawImage(img,a[0]+(18+f)*16,a[1],16,25,Math.round(x-8),Math.round(y-31),16,25); }
function playMusic(c){ const d=decoList(maps[S.map]).find(d=>d.c==c); if(!d) return; sfx('music'); for(let i=0;i<5;i++) later(i*.35,()=>float(S.map,d.x*T+8+rand(-12,12),d.y*T-4,'♪',pick(['#ffe48a','#ff9ac4','#bfe8ff']))); }
