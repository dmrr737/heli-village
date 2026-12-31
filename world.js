// ===== 地圖、角色、怪物與畫面 =====
const T = 16, $ = id => document.getElementById(id);
const cv = $('game'); let cx = cv.getContext('2d');
const raw = new Image(); let img = raw; // img 會隨季節換色
const rand = (a,b) => a + Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v)), dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
function rng(s){ return () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function spr(c, n, x, y){ const a = ATLAS[n]; c.drawImage(img, a[0],a[1],a[2],a[3], x,y,a[2],a[3]); }
// 物品以底邊中央為準（袋裝、籃、禮盒的圖比單個大）
const itSpr=(k,x,b)=>{ const a=ATLAS['i_'+k]; if(a) spr(cx,'i_'+k,Math.round(x-a[2]/2),Math.round(b-a[3])); };

const FIELD = {x:4, y:13, w:8}, PLOT_MAX=156, GHF={x:2,y:4,w:8,rows:2,b:80}, blankPlot=()=>({deb:null,till:0,c:null,g:0,p:0,w:0}); // 農田一排 8 格，擴建後往南加
const rowsAt=l=>[3,5,7,10][l||0], fieldRows=()=>rowsAt(S.up.field), fieldN=()=>fieldRows()*8;
const BOARD = {x:23*T, y:13*T};
const LOTS = {inn:{x:15*T, w:48}, smith:{x:20*T, w:58}, lib:{x:25*T+8, w:80}};
const maps = {};
if(!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){ this.rect(x,y,w,h); }; // 舊版 Safari

function makeMap(w,h){
  const m = {w,h, dirt:new Uint8Array(w*h), solid:new Uint8Array(w*h), boxes:[], spots:[], objs:[], nodes:[], ground:null};
  m.i = (x,y) => y*w+x;
  m.rect = (x,y,rw,rh,arr,v=1) => { for(let b=y;b<y+rh;b++) for(let a=x;a<x+rw;a++) if(a>=0&&b>=0&&a<w&&b<h) arr[b*w+a]=v; };
  m.tree = (x,y,k) => { m.objs.push({s:'tree'+k, x:x*T, y:y*T-(k==4?16:24), f:y*T+15}); m.rect(x,y,2,1,m.solid); };
  return m;
}
function paint(m, seed, extra){
  const g = m.ground = document.createElement('canvas'); g.width=m.w*T; g.height=m.h*T;
  const c = g.getContext('2d'), r = rng(seed);
  const d = (x,y) => { x=clamp(x,0,m.w-1); y=clamp(y,0,m.h-1); return m.dirt[y*m.w+x]; };
  for(let y=0;y<m.h;y++) for(let x=0;x<m.w;x++){
    let n = 'grass';
    if(d(x,y)){
      const N=!d(x,y-1), S=!d(x,y+1), L=!d(x-1,y), R=!d(x+1,y);
      n = S&&R?'d_br': S&&L?'d_bl': N&&R?'d_tr': N&&L?'d_tl': S?'d_b': N?'d_t': R?'d_r': L?'d_l':
          !d(x+1,y+1)?'i_br': !d(x-1,y+1)?'i_bl': !d(x+1,y-1)?'i_tr': !d(x-1,y-1)?'i_tl':'dirt';
    }
    spr(c,n,x*T,y*T);
    if(n=='grass' && !m.solid[m.i(x,y)] && r()<(curSeason==3?.012:.045)) spr(c, r()<.6?'daisy':'flower'+Math.floor(r()*5), x*T, y*T);
  }
  if(extra) extra(c);
}
// 自家農場和小鎮共用的小工具
function border(m,r,gapL,gapR){ const k=()=>Math.floor(r()*4); for(let x=0;x<m.w;x+=2){ m.tree(x,1,k()); m.tree(x,m.h-1,k()); } for(let y=3;y<m.h-1;y+=2){ if(!gapL||y<7||y>10) m.tree(0,y,k()); if(!gapR||y<7||y>10) m.tree(m.w-2,y,k()); } return k; }
function house(m,s,x){ const a=ATLAS[s]; m.objs.push({s, x, y:8*T-58, f:8*T-6}); m.rect(Math.round(x/T),5,Math.round(a[2]/T),2,m.solid); }
const deco=(m,s,x,y,solid)=>{ const a=ATLAS[s]; m.objs.push({s,x,y:y-a[3],f:y-2}); if(solid) m.boxes.push([x+2,y-Math.min(10,a[3]),a[2]-4,Math.min(10,a[3])]); };
const POND={x:18,y:13,w:8,h:5};
function buildFarm(){
  const m=maps.farm=makeMap(30,27), r=rng(7);
  m.rect(0,8,30,2,m.dirt); m.rect(7,10,2,3,m.dirt); m.rect(3,12,10,12,m.dirt);
  const k=border(m,r,1,1); [[14,20],[16,19],[21,20],[25,20],[18,23],[24,24]].forEach(p=>m.tree(p[0],p[1],k()));
  house(m,'houseA',3*T);
  for(const [s,x,y] of [['mail',8,7],['bush',9,11],['bush',6,11],['flower2',13,17],['flower0',10,7],['flower3',11,7],['bush',16,11],['arrow',27,7]]) m.objs.push({s,x:x*T,y:y*T,f:y*T+13});
  deco(m,'f_hay',14*T,7*T+6,1); deco(m,'f_hay',15*T+6,7*T+8,1); deco(m,'t_barrel',2*T+2,8*T,1); m.rect(20,5,3,2,m.solid);
  m.rect(POND.x,POND.y,POND.w,POND.h,m.solid);
  paint(m,3,c=>{ const a=ATLAS.pond; for(let y=0;y<POND.h;y++) for(let x=0;x<POND.w;x++){ const u=x==0?0:x==POND.w-1?2:1, v=y==0?0:y==POND.h-1?2:1; c.drawImage(img,a[0]+u*T,a[1]+v*T,T,T,(POND.x+x)*T,(POND.y+y)*T,T,T); } });
}
const LAMPS=[[9*T,8*T-2],[14*T-4,8*T-2],[19*T,8*T-2],[9*T+6,17*T],[27*T-8,17*T],[31*T,8*T-2]];
function buildTown(){
  const m=maps.town=makeMap(36,23), r=rng(11);
  m.rect(0,8,36,2,m.dirt); m.rect(9,10,18,7,m.dirt); m.rect(23,17,2,6,m.dirt);
  const k=border(m,r,1,1); m.objs=m.objs.filter(o=>!(o.f==22*T+15&&(o.x==22*T||o.x==24*T))); m.rect(22,22,4,1,m.solid,0); [[2,16],[5,18],[11,20],[19,20],[8,20],[32,17]].forEach(p=>m.tree(p[0],p[1],k()));
  house(m,'houseB',3*T); house(m,'houseC',10*T);
  for(const id in LOTS){ const l=LOTS[id]; m.rect(Math.round(l.x/T),5,Math.round(l.w/T),2,m.solid); }
  deco(m,'board',BOARD.x,BOARD.y,1); m.fount={x:11*T,y:12*T-4}; m.boxes.push([m.fount.x+1,m.fount.y+26,30,20]);
  for(const [x,y] of LAMPS) deco(m,'t_lamp',x,y,1);
  deco(m,'t_bench',10*T,16*T+6,1); deco(m,'t_bench',12*T+6,16*T+6,1); deco(m,'t_bench2',19.4*T,16*T+8,1); m.objs.push({s:'house2',x:29*T,y:14*T-58,f:14*T-6}); m.rect(29,11,4,2,m.solid);
  deco(m,'t_table',29*T,17*T,1); deco(m,'t_barrel',13*T+2,7*T+8,1); deco(m,'planter',31*T+8,7*T+4,1);
  for(const [s,x,y] of [['bush',8,11],['bush',27,11],['flower1',4,16],['flower0',8,15],['arrow',33,7],['bush',2,11]]) m.objs.push({s,x:x*T,y:y*T,f:y*T+13});
  m.boxes.push([VT.x-9,VT.y-7,18,8]); m.boxes.push([BSHOP.x,BSHOP.y-14,72,16]);
  paint(m,5,c=>flowerTown(c,m));
}
function buildForest(){
  const m = maps.forest = makeMap(54,30), r = rng(21), cy = x => Math.round(15+5*Math.sin(x/6.5)*Math.min(1,x/8));
  for(let x=0;x<50;x++){ m.rect(x,Math.min(cy(x),cy(x-1)),2,Math.abs(cy(x)-cy(x-1))+2,m.dirt); }
  const kind = x => x<18 ? (r()<.6?1:0) : x<35 ? (r()<.6?3:1) : (r()<.7?2:3);
  for(let x=0;x<54;x+=2){ m.tree(x,1,kind(x)); m.tree(x,29,kind(x)); }
  for(let y=3;y<29;y+=2){ if(y<13||y>18) m.tree(0,y,1); m.tree(52,y,2); }
  m.rect(STREAM.x,STREAM.y,STREAM.w,STREAM.h,m.solid);
  for(let y=4;y<28;y+=2) for(let x=3;x<51;x+=3){ if(x>STREAM.x-4&&x<STREAM.x+STREAM.w+3&&y>STREAM.y-4&&y<STREAM.y+STREAM.h+3) continue;
    const X=x+(r()<.5?0:1); if(Math.abs(y-cy(X))<3.4||(X>19&&X<28&&y>3&&y<12)) continue; const q=r();
    if(q<.36) m.tree(X,y,kind(X));
    else if(q<.42){ m.objs.push({s:'bigrock',x:X*T,y:y*T-16,f:y*T+14}); m.rect(X,y,2,1,m.solid); }
    else if(q<.46){ m.objs.push({s:'stone',x:X*T,y:y*T-16,f:y*T+14}); m.rect(X,y,1,1,m.solid); }
  }
  m.objs.push({s:'cave',x:CAVE.x-2,y:CAVE.y-56,f:CAVE.y-4}); m.rect(22,6,4,2,m.solid); m.boxes.push([CAVE.x,CAVE.y-20,64,18]); m.spots.push({id:'cave',t:'進入礦坑',x:CAVE.x+32,y:CAVE.y+8,r:22});
  // 只在走得到的地方放東西
  const seen=new Uint8Array(m.w*m.h), q=[[2,15]]; seen[m.i(2,15)]=1; m.free=[];
  while(q.length){ const [x,y]=q.pop(); m.free.push([x,y]);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+a,Y=y+b; if(X<1||Y<2||X>=m.w-1||Y>=m.h-1) continue; const i=m.i(X,Y); if(!seen[i]&&!m.solid[i]){seen[i]=1;q.push([X,Y]);} } }
  buildTrail(m); pondSpots(m,STREAM); fSign(m,(STREAM.x-1.6)*T,STREAM.y*T); paint(m, 9, c=>drawPond(c,STREAM));
  spriteSigns(m);
}
// ---- 室內：每間房子都進得去
const ROOM_SIZE = {home:[11,9], shop:[11,8], work:[11,8], inn:[13,9], smith:[12,8], lib:[13,8], store:[13,9], coop:[10,8], den:[11,9], wares:[13,8], nbh:[9,8], gh:[13,9], resto:[14,10]};
const DOORS = {resto:{map:'land',x:20*T,y:3*T}, gh:{map:'land',x:20*T,y:3*T}, nbh:{map:'lane',x:28*T,y:9*T}, wares:{x:29*T+29,y:14*T}, den:{map:'home',x:150,y:86}, home:{map:'farm',x:3*T+36,y:8*T}, coop:{map:'farm',x:20*T+24,y:8*T}, shop:{x:3*T+40,y:8*T}, work:{x:10*T+23,y:8*T}, store:{x:17*T+36,y:13*T},
  inn:{x:LOTS.inn.x+24,y:8*T}, smith:{x:LOTS.smith.x+22,y:8*T}, lib:{x:LOTS.lib.x+40,y:8*T}};
const doorMap = id => DOORS[id].map||'town';
const doorOpen = id => id=='coop' ? !!S.coop : id=='store' ? S.shop>=2 : PROJECTS.some(p=>p.id==id) ? !!S.proj[id] : true;
function buildRoom(id){
  let [w,h]=ROOM_SIZE[id]; if(id=='store'&&S.shop>=3) w=22;
  const m=maps[id]=makeMap(w,h), W=w*T, H=h*T, cx0=W/2; m.room=id; m.rect(0,0,w,2,m.solid);
  const g=m.ground=document.createElement('canvas'); g.width=W; g.height=H; const c=g.getContext('2d'); if(id=='gh') return buildGh(m);
  const tx=id=='coop'||id=='resto'?'shop':id=='den'?(S.dens?.[S.den]||'home'):id=='wares'?'shop':id=='nbh'?(NB[S.nbIn]?.style||'home'):id, fl=ATLAS['fl_'+tx], wl=ATLAS['wl_'+tx];
  for(let y=2;y<h;y++) for(let x=0;x<w;x++) c.drawImage(img, fl[0]+(x==0?0:16), fl[1]+(y==2?0:16),16,16,x*T,y*T,16,16);
  for(let x=0;x<w;x++) c.drawImage(img,wl[0],wl[1],16,32,x*T,0,16,32);
  c.fillStyle='rgba(40,36,80,.18)'; c.fillRect(0,32,W,3);
  const flat=(s,x,y)=>spr(c,'f_'+s,x,y);                       // 貼在地上或牆上
  const put=(s,x,y,sh)=>{ const a=ATLAS['f_'+s]; sh=sh??Math.min(a[3]-4,22); m.objs.push({s:'f_'+s,x,y,f:y+a[3]-2}); m.boxes.push([x,y+a[3]-sh,a[2],sh]); };
  const top=(s,x,y,f)=>m.objs.push({s,x,y,f});                  // 放在家具上
  const spot=(id,t,x,y,r=18)=>m.spots.push({id,t,x,y,r});
  const keeper=(x,y)=>{ m.keeper={...KEEPERS[id],x,y,d:3}; m.boxes.push([x-6,y-4,12,7]); };
  flat('mat',cx0-16,H-13);
  if(id=='home'){
    flat('window',46,1); flat('rug',62,72); put('stove',10,24); put('fridge',28,14); put('kcounter',46,25); put('dresser',80,13); put('bed',149,26,34);
    put('table',14,72,26); put('stool',54,84,5); put('chest',150,102); put('plant',10,110,8); top('i_soup',20,76,107); m.cat={x:93,y:92};
    spot('cook','煮料理',26,52,26); spot('who','換角色',112,54,20); spot('bed','上床睡覺',146,64,20); spot('box','看倉庫',150,122,20); spot('cat','摸摸貓咪',93,96,17); c.fillStyle='#34325a'; c.fillRect(165,70,11,31); c.fillStyle='#b87b46'; c.fillRect(167,72,9,27); c.fillStyle='#e0ac70'; c.fillRect(167,72,9,2); c.fillStyle='#ffc83c'; c.fillRect(168,86,2,3); spot('den','去自己的房間',160,88,17);
  } else if(id=='wares'){
    put('rack',8,12,8); flat('window',52,1); flat('paint',96,10); put('counter2',146,42,20); keeper(168,40); put('crate',192,58,10); spot('wares','和阿樹買家具',168,74,24); m.show=[[30,62],[84,62],[30,108],[84,108],[140,108]]; m.show.forEach(([x,y],i)=>{ c.fillStyle='rgba(52,50,90,.16)'; c.fillRect(x-22,y-12,44,14); spot('ware-'+i,'看這件家具',x,y+8,17); });
  } else if(id=='shop'){
    put('jars',8,6); put('jars',38,6); flat('window',72,1); put('jars2',108,6); put('jars2',138,6); put('counter2',65,56,20); keeper(88,54);
    for(const [k,x,y] of CROP_KEYS.filter(k=>CROPS[k].season==season()).map((k,i)=>[k,i<2?12:146,i%2?102:82])){ put('crate',x,y,10); top('i_'+k,x-2,y-7,y+15); top('i_'+k,x+5,y-6,y+15.1); }
    spot('shop','和小綠買種子',88,90,22);
  } else if(id=='work'){
    put('forge',12,3); flat('rack',62,8); flat('rack',98,8); put('anvil',58,58,10); put('counter2',88,58,20); keeper(111,56); put('crate',148,40,10); put('crate',148,54,10); put('stool',18,92,5); top('i_orei',146,33,56); top('i_wood',147,46,70);
    spot('work','請大熊升級工具',111,92,24); m.fire=[30,36];
  } else if(id=='inn'){
    flat('window',64,1); flat('window',150,1); flat('paint',112,10); put('counter2',14,56,20); keeper(37,54); put('sofa',116,24); put('plant',190,14,8); put('table',84,66,26); put('table',146,66,26);
    put('stool',72,80,5); put('stool',188,80,5); top('i_soup',92,70,101); top('i_pie',156,70,101); m.guests=[{c:6,x:136,y:86,d:0},{c:11,x:103,y:114,d:1}];
    spot('inn','和老闆娘說話',37,90,22); spot('guest0','和旅人聊天',134,92,14); spot('guest1','和旅人聊天',103,120,14);
  } else if(id=='smith'){
    flat('bounty',76,3); flat('rack',22,8); flat('rack',130,8); flat('rugP',67,48); keeper(96,64); put('jars',158,6); put('crate',12,90,10); put('crate',30,90,10); put('crate',21,78,10); put('chest',160,88);
    spot('smith','問隊長懸賞任務',96,72,24);
  } else if(id=='lib'){
    put('books3',6,2,18); put('books',82,2,18); put('books2',150,2,18); put('desk',22,76,14); put('desk',156,76,14); put('globe',60,70,8); put('plant',186,48,8); keeper(104,66);
    spot('lib','翻閱圖鑑',104,74,24); spot('lib','翻閱圖鑑',36,106,16); spot('lib','翻閱圖鑑',170,106,16);
  } else if(id=='resto'){ restoRoom(m,{flat,put,top,spot,c,W,H});
  } else if(id=='coop'){
    flat('window',60,1); m.nests=[]; for(let i=0;i<4;i++){ const x=12+i*24+(i>1?44:0), y=36; flat('nest',x,y); m.nests.push({x:x+10,y:y+8}); spot('nest-'+i,'撿雞蛋',x+10,y+18,15); }
    put('trough',14,92,8); put('hay',128,88); put('hay',112,94); spot('hens','照顧雞群',30,110,22);
  } else if(id=='store'){
    const big=S.shop>=3, W1=big?272:W, n=big?5:3; flat('window',20,1); flat('paint',66,10); if(n>3){ flat('window',96,1); flat('paint',142,10); flat('window',170,1); }
    const has=k=>S.decor.includes(k); if(has('rug')) flat('rug',cx0-30,H-52); if(has('lantern')) for(let i=0;i<5;i++) spr(c,'lantern',8+i*(W1-20)/4.4,14); if(has('star')) for(let i=0;i<3;i++) spr(c,'i_star',W1-66+i*15,1+(i==1?-1:2));
    if(has('flower')){ m.objs.push({s:'t_fb',x:W1-76,y:20,f:52}); m.boxes.push([W1-76,44,48,9]); } if(has('cat')){ m.cat={x:cx0+2,y:H-28}; spot('shopcat','摸摸店貓',cx0,H-24,12); }
    m.slots=[]; for(let i=0;i<n*2;i++){ const x=14+(i%n)*40, y=i<n?46:88; put(i<n?'bench':'bench2',x,y,11); m.slots.push({x:x+15,y:y+26}); spot('slot-'+i,'擺商品',x+15,y+22,15); }
    const X=W1-54; put('counter2',X,84,18); top('f_register',X+28,74,109); put('plant',W1-22,18,8); m.till={x:X+20,y:120}; spot('till','打開整理台',X+22,78,20); spot('till','打開整理台',X+10,118,17); m.objs.push({s:'pboard',x:W1-28,y:H-34,f:H-7}); m.boxes.push([W1-27,H-14,20,7]); m.pb={x:W1-17,y:H-37}; spot('price','看價目表',W1-17,H-12,19);
    if(big){ // 大店的廚房：在店裡就能煮
      const k=W1+4, F2=ATLAS.fl_home, w2=ATLAS.wl_home; for(let y=2;y<h;y++) for(let x=17;x<w;x++) c.drawImage(img,F2[0]+(x==17?0:16),F2[1]+(y==2?0:16),16,16,x*T,y*T,16,16); for(let x=17;x<w;x++) c.drawImage(img,w2[0],w2[1],16,32,x*T,0,16,32); c.fillStyle='rgba(40,36,80,.18)'; c.fillRect(W1,32,W-W1,3);
      c.fillStyle='#34325a'; c.fillRect(W1-2,0,6,52); c.fillStyle='#b87b46'; c.fillRect(W1-1,0,4,51); c.fillStyle='#e0ac70'; c.fillRect(W1-1,0,1,51); m.boxes.push([W1-2,30,6,20]);
      flat('window',k+48,1); put('fridge',k+4,14); put('stove',k+22,24); put('kcounter',k+42,25); put('table',k+20,76,24); put('stool',k+6,92,5); put('stool',k+60,92,5); top('i_soup',k+31,80,111); spot('cook','煮料理',k+34,54,26); m.kit={x:k+30,y:10};
    }
  }
}
function buildRooms(){ if(!S.dens?.[S.den]) S.den=S.cur; for(const id in ROOM_SIZE) buildRoom(id); refreshDeco(); }
function refreshVillage(){ // 攤位升級後換外觀
  const m=maps.town; m.objs=m.objs.filter(o=>!o.shop); m.rect(16,10,7,3,m.solid,0);
  if(S.shop==0){ m.objs.push({s:'stall',shop:1,x:17*T,y:13*T-46,f:13*T-2}); m.rect(17,12,4,1,m.solid); }
  else if(S.shop==1){ m.objs.push({s:'stall2',shop:1,x:16*T,y:13*T-46,f:13*T-2}); m.rect(16,12,6,1,m.solid); }
  else { m.objs.push({s:'store'+S.shop,shop:1,x:17*T,y:13*T-58,f:13*T-6}); m.rect(17,10,5,2,m.solid); }
  DOORS.store.x=17*T+(S.shop>=3?40:36);
}
let fade=null; // 圓形轉場
function go(map,x,y,dir,then){ if(fade) return; keys.act=false; fade={t:0,fn(){ S.map=map; S.x=x; S.y=y; P.dir=dir; P.act=P.fish=null; if(then) then(); hud(); save(); }}; }
function enter(id){ sfx('door'); const m=maps[id]; go(id,m.w*T/2,m.h*T-16,1); }
function leave(){ sfx('door'); const d=DOORS[S.map]; go(doorMap(S.map),d.x,d.y+2,3); }
function spriteSigns(m){ m.objs.push({s:'sign',x:4*T,y:13*T,f:13*T+13}); }

let enemies = []; const forestE = enemies;
const customers = [], floats = [], parts = [];
function forestSpot(x0,x1){ const m=maps.forest; let p; for(let i=0;i<60;i++){ p=pick(m.free); if(p[0]>=x0&&p[0]<x1&&!m.nodes.some(n=>n.tx==p[0]&&n.ty==p[1])) return p; } return p; }
function addNode(){
  const x=rand(5,50), k = x<18 ? pick(['mushroom','berrybush','berrybush','log']) : x<35 ? pick(['log','ore','mushroom','berrybush']) : pick(['ore','ore','log']);
  const p=forestSpot(Math.max(5,x-6),x+6); if(maps.forest.dirt[maps.forest.i(p[0],p[1])]) return;
  maps.forest.nodes.push({k, tx:p[0], ty:p[1], x:p[0]*T+8, y:p[1]*T+9, hp:NODES[k].hits, sh:0});
}
function addEnemy(far){
  const x=rand(9,50), k = x<20?'mole': x<36?(Math.random()<.65?'bat':'mole'):(Math.random()<.65?'ghost':'bat');
  const p=forestSpot(Math.max(9,x-5),x+5), e={k,x:p[0]*T+8,y:p[1]*T+8,hp:ENEMIES[k].hp,st:'idle',tm:rand(0,2),vx:0,vy:0,kx:0,ky:0,hit:0,a:rand(0,6),d:3};
  if(far && S.map=='forest' && dist(e,S)<150) return; forestE.push(e);
}
function fillForest(){ fillMount(); maps.forest.nodes.length=0; forestE.length=0; for(let i=0;i<34;i++) addNode(); for(let i=0;i<15;i++) addEnemy(); }

// 建築正面的牆：整排擋住，只留門口。x、w 是牆的範圍，y 是牆腳，d 是門的中心（沒有門就是 null）
const DOOR_W=11; function wallsOf(m){ if(!S) return []; if(m.wl&&m.wlT==clock) return m.wl; const L=[], add=(x,w,y,d=null)=>L.push({x,w,y,d}), a=s=>ATLAS[s][2];
  if(m==maps.farm){ add(3*T,a('houseA'),8*T,DOORS.home.x); if(S.coop) add(20*T,a('coop'),8*T,DOORS.coop.x); }
  else if(m==maps.town){ add(3*T,a('houseB'),8*T,DOORS.shop.x); add(10*T,a('houseC'),8*T,DOORS.work.x); add(29*T,a('house2'),14*T,DOORS.wares.x); if(S.shop>=2) add(17*T,a('store'+Math.min(3,S.shop)),13*T,DOORS.store.x); for(const id in LOTS) add(LOTS[id].x,LOTS[id].w,8*T,S.proj[id]?DOORS[id].x:null); }
  else if(m==maps.lane){ for(const id of residents()){ const h=homeOf(id); add(h.tx*T,NB[id].w*T,h.y,h.x); } }
  else if(m==maps.derby){ add(4*T,a('stable'),8*T); add(19*T,a('booth'),8*T); }
  m.wlT=clock; return m.wl=L; }
const inWall=(m,x,y)=>wallsOf(m).some(w=>x+4>w.x+1&&x-4<w.x+w.w-1&&y-3<w.y-2&&y+2>w.y-18&&!(w.d!=null&&Math.abs(x-w.d)<DOOR_W-4));
// 往上走撞到牆、門就在旁邊時，順著牆滑到門口
function doorSlide(m,step){ for(const w of wallsOf(m)){ if(w.d==null||S.y>w.y+10||S.y<w.y-6) continue; const d=w.d-S.x; if(Math.abs(d)<20&&Math.abs(d)>.5){ const n=Math.sign(d)*Math.min(Math.abs(d),step); if(!blocked(m,S.x+n,S.y)) S.x+=n; return; } } }
function blocked(m,x,y){ if(inWall(m,x,y)) return true;
  for(const [a,b] of [[-5,-3],[5,-3],[-5,3],[5,3]]){ const X=Math.floor((x+a)/T), Y=Math.floor((y+b)/T); if(X<0||Y<1||X>=m.w||Y>=m.h||m.solid[Y*m.w+X]) return true; }
  for(const b of m.boxes) if(x+4>b[0]&&x-4<b[0]+b[2]&&y+2>b[1]&&y-3<b[1]+b[3]) return true;
  return false;
}
function move(m,o,dx,dy){ if(!blocked(m,o.x+dx,o.y)) o.x+=dx; if(!blocked(m,o.x,o.y+dy)) o.y+=dy; }
function float(map,x,y,text,col='#fff',size=8){ floats.push({map,x,y,text,col,size,t:0}); if(floats.length>40) floats.shift(); }
function burst(x,y,col,n=8){ for(let i=0;i<n;i++) parts.push({x,y,vx:rand(-50,50),vy:rand(-70,10),t:rand(.25,.55),col}); }

// ---- 主角
const timers = []; const later=(t,fn)=>timers.push({t,fn});
const FX = Array.from({length:PLOT_MAX},()=>0); // 作物彈跳
const P = {act:null, hold:null, dir:3, walk:0, moving:false, swing:0, inv:0, buff:0, shake:0};
const DV = [[1,0],[0,-1],[-1,0],[0,1]];  // 右、上、左、下
const keys = {}, joy = {x:0,y:0};
const atk = () => SWORDS[S.up.sword].atk + (S.proj.smith?5:0) + (level()-1) + (S.ring=='ruby'?6:0) + (P.buff>0?8:0)+potAtk();
const bagCount = () => Object.values(S.bag).reduce((a,b)=>a+b,0);
function takeBag(item,n,from){
  const room = bagMax()-bagCount(), g=Math.min(n,room);
  if(g>0){ S.bag[item]=(S.bag[item]||0)+g; float(S.map,S.x,S.y-26,`+${g} ${ITEMS[item].name}`,'#fff3a8'); sfx('get'); if(from) dropFx(item,from.x,from.y-6,g); }
  if(g<n){ float(S.map,S.x,S.y-38,'背包滿了，先回小鎮','#ffb4a8'); }
  hud(); return g;
}
function emptyBag(){ let n=0; for(const k in S.bag){ addItem(k,S.bag[k],0); n+=S.bag[k]; } S.bag={}; if(n) toast(`背包裡的 ${n} 件物品已放進倉庫`); hud(); }

function plotAt(x,y){ if(S.map=='land') { const h=hgAt(x,y); if(h>=0) return h; } if(S.map=='land') return maps.land.tk?.[y*LW+x]=='soil'?soilAt(x,y):-1; if(S.map=='gh'){ const a=x-GHF.x, b=y-GHF.y; return a<0||a>=GHF.w||b<0||b>=GHF.rows?-1:GHF.b+b*GHF.w+a; } const a=x-FIELD.x, b=y-FIELD.y; if(a<0||a>=FIELD.w||b<0||b>=fieldRows()) return -1; return b*FIELD.w+a; }
const tillable=()=>S.map=='farm'||S.map=='gh'||S.map=='land';
function target(){ const v=DV[P.dir]; return plotAt(Math.floor((S.x+v[0]*9)/T), Math.floor((S.y-1+v[1]*9)/T)); }
function plotAction(i){
  const p=S.plots[i];
  if(p.deb) return {k:'clear', t:{weed:'拔雜草',twig:'撿樹枝',rock:'搬石頭'}[p.deb]};
  if(!p.till) return {k:'till', t:'翻土'};
  if(!p.c) return S.seeds[S.sel]>0 ? {k:'plant', t:`撒${ITEMS[S.sel].name}種子`} : {k:'none', t:'種子用完了，去綠屋頂的種子店'};
  if(p.g>=3) return {k:'harvest', t:'收成'};
  if(!p.w) return plotMap(i)=='gh'?{k:'none', t:ghU()?'水箱正在送水':'水箱空了，去加純水'}:{k:'water', t:'澆水'};
  return {k:'none', t:'喝飽了，正在長大'};
}
// 農具等級越高，一次影響的格子越多
function areaOf(kind,i){
  const lv = kind=='till'?S.up.hoe : kind=='water'?S.up.can : kind=='harvest'?S.up.sickle||0 : 0, x=(plotXY(i)[0]-8)/T, y=(plotXY(i)[1]-8)/T, v=DV[P.dir], out=[];
  const add=(a,b)=>{ const j=plotAt(a,b); if(j>=0&&!out.includes(j)&&plotAction(j).k==kind) out.push(j); };
  if(lv==0) add(x,y); else if(lv==1) for(let n=0;n<3;n++) add(x+v[0]*n,y+v[1]*n);
  else for(let b=-1;b<2;b++) for(let a=-1;a<2;a++) add(x+v[0]+a,y+v[1]+b);
  return out;
}
const plotXY = i => i>=144?hgXY(i):i>=96?(([x,y])=>[x*T+8,y*T+8])((S.plots[i].at||'0_0').split('_').map(Number)):i>=GHF.b?[(GHF.x+i%8)*T+8,(GHF.y+((i-GHF.b)>>3))*T+8]:[(FIELD.x+i%8)*T+8,(FIELD.y+(i>>3))*T+8];
const folkSpots = () => nbSpots().concat(catSpot(),Object.entries(FOLK).filter(([,f])=>f.map==S.map).map(([id,f])=>({id:'folk-'+id, t:'和'+f.name+'聊天', x:f.x, y:f.y, r:22})));
const farmSpots = () => [
  {id:'mail', t:hasMail()?'讀信':'看信箱', x:8*T+8, y:8*T, r:14}, ...TREE_X.map((x,i)=>({id:'tree-'+i, t:treeText(i), x, y:8*T, r:15})), ...(S.coop?[]:[{id:'coop', t:'看雞舍計畫', x:21*T+8, y:8*T+4, r:24}]),
  {id:'fish', t:'釣魚', x:POND.x*T-8, y:15*T+8, r:26}, {id:'fish', t:'釣魚', x:21*T, y:POND.y*T-4, r:26}, {id:'fish', t:'釣魚', x:24*T, y:POND.y*T-4, r:26}, {id:'fish', t:'釣魚', x:22*T, y:(POND.y+POND.h)*T+8, r:30},
  ...tracSpots(), ...HENS.slice(0,S.hens.length).map((h,i)=>({id:'hen-'+i, t:'摸摸'+S.hens[i].name, x:h.x, y:h.y, r:17})), ...folkSpots() ];
const townSpots = () => [ {id:'bike', t:'看腳踏車', x:BSHOP.x+36, y:BSHOP.y+6, r:30}, {id:'bike', t:'看腳踏車', x:BSHOP.x+36, y:BSHOP.y-20, r:24},
  ...(S.shop<2?[{id:'stall', t:'整理攤位', x:19*T, y:13*T+6, r:34}]:[]), {id:'board', t:'看點單', x:BOARD.x+16, y:BOARD.y+6, r:22}, {id:'wish', t:'向噴水池許願', x:12*T, y:15*T-2, r:20}, {id:'vtree', t:treeLv()>=1&&S.tgift!=S.day?'撿樹下的種子':(S.glow||0)>0?'把微光送給合力樹':'看看合力樹', x:VT.x, y:VT.y+6, r:24}, ...(fest()?[{id:'contest', t:'參加料理大賽', x:HOST.x, y:HOST.y, r:24}]:[]),
  ...PROJECTS.filter(p=>!S.proj[p.id]).map(p=>({id:'proj-'+p.id, t:'看重建計畫', x:LOTS[p.id].x+LOTS[p.id].w/2, y:8*T+4, r:22})), ...folkSpots() ];
const hasMail = () => S.mail!=S.day && !!todayLetter();
// 雞群在院子裡散步
const YARD={x0:15*T,x1:27*T,y0:10*T+8,y1:12*T+6}, HENS=[0,1,2,3].map(i=>({x:(17+i*2.5)*T,y:11.4*T,tm:i,vx:0,vy:0,peck:0,f:1}));
function updateHens(dt){ for(const h of HENS){ if((h.tm-=dt)<0){ h.tm=rand(1,3.2); const g=Math.random(); h.peck=g<.45; h.vx=g>.6?rand(-17,17):0; h.vy=g>.6?rand(-9,9):0; if(h.vx) h.f=Math.sign(h.vx); } h.x=clamp(h.x+h.vx*dt,YARD.x0,YARD.x1); h.y=clamp(h.y+h.vy*dt,YARD.y0,YARD.y1); } }
// 高高舉起剛得到的東西
function liftUp(k,n=1){ P.act={k:'lift',i:-1,t:0,d:.85,hit:9,list:[]}; P.hold=k; addItem(k,n,0); sfx('lift'); float(S.map,S.x,S.y-48,`${ITEMS[k].name} +${n}`,'#fff3a8'); hud(); }
const biting=()=>P.fish&&P.fish.t>P.fish.bite;
function updateFish(dt,moving){ const f=P.fish; if(!f) return; const w=f.t; f.t+=dt; if(w<=f.bite&&f.t>f.bite){ const r=RARE[f.k]>=2; sfx(r?'find':'bell'); burst(f.x,f.y,r?'#ffe48a':'#bfe8ff',r?16:8); float(S.map,f.x,f.y-12,r?'！！':'！',r?'#ffe48a':'#fff'); if(r) ringFx(f.x,f.y,'#ffe48a',26); } if(f.t>f.bite+[1,1.5,1.8][S.up.rod||0]){ P.fish=null; toast('魚跑掉了，再試一次'); } else if(moving) P.fish=null; }
function nearSpot(){ let b=null,bd=1e9; for(const s of (S.map=='farm'?farmSpots():S.map=='town'?townSpots():S.map=='lane'||S.map=='nbh'||S.map=='forest'||S.map=='mount'||S.map=='beach'?maps[S.map].spots.concat(folkSpots(),snowSpots()):maps[S.map].spots).concat(decoSpots())){ const d=dist(s,S); if(d<(s.r||22)&&d<bd){b=s;bd=d;} } return b; }

let lastPlot=-1;
const DUR={fert:.42, till:.46, water:.55, plant:.4, clear:.42, harvest:.95};
function startWork(i,a){ P.act={k:a.k,i,t:0,d:DUR[a.k]*(a.k=='harvest'&&clock-(chainS.harvest?.t??-9)<2.6?.72:1),hit:{fert:.17,till:.24,water:.2,plant:.16,clear:.2,harvest:.2}[a.k],list:areaOf(a.k,i)}; if(a.k!='harvest') sfx('swing'); }
function workHit(A){
  const each=(fn)=>A.list.forEach((j,n)=>later(n*.045,()=>{ if(plotAction(j).k!=A.k) return; const [x,y]=plotXY(j); fn(S.plots[j],x,y,j,pitch(chain(A.k))); praise(A.k,chainS[A.k].n,S.x,S.y-40); FX[j]=.35; bump(A.k); }));
  if(A.k=='till'){ P.shake=.09; each((p,x,y,j,q)=>{ p.till=1; burst(x,y,'#8a5a2c',10); burst(x,y,'#c98d4f',5); sfx('dig',q); }); }
  else if(A.k=='water') each((p,x,y,j,q)=>{ p.w=1; burst(x,y+2,'#bfe8ff',5); ringFx(x,y+3,'#bfe8ff',11); sfx('water',q/2); });
  else if(A.k=='plant') each((p,x,y,j,q)=>{ S.seeds[S.sel]--; p.c=S.sel; p.s=0; p.g=0; p.p=0; p.w=S.up.water&&plotMap(j)!='gh'&&plotMap(j)!='hg'?1:0; sfx('plant',q); });
  else if(A.k=='clear') each((p,x,y,j,q)=>{ const d=p.deb; p.deb=null; burst(x,y,d=='rock'?'#b8b2c0':d=='twig'?'#a8693a':'#7fbf4c',12); sfx(d=='rock'?'hit':'pull',q); if(d=='twig') dropFx('wood',x,y); if(d=='twig'){ addItem('wood',1,0); float('farm',x,y-10,'+1 木材','#fff3a8'); } if(d=='weed') cmpWeed(x,y); });
  else if(A.k=='fert') each((p,x,y,j,q)=>fertDo(p,x,y,q));
  else if(A.k=='harvest'){ const p=S.plots[A.i], [x,y]=plotXY(A.i), k=p.c, big=p.s, n=CROPS[k].n||1, q=chain('harvest'); p.s=0; const fz=(p.f?1:0)+(bless('harv')?1:0), lk=fxOn('harvest')&&Math.random()<.4?1:0; p.f=0; if(fz) addItem(k,fz,S.cost['seed_'+k]||0); if(lk) addItem(k,1,S.cost['seed_'+k]||0); P.hold=k; P.stop=calm?0:.04; if(big){ addItem(k,2,S.cost['seed_'+k]||0); glowUp(1,S.x,S.y-60); cheer({tag:'閃亮大作物！',icon:ic('i_'+k,4),title:`特大號${ITEMS[k].name}`,sub:'多收 2 個，微光 +1'}); } burst(x,y,'#8a5a2c',12); sfx('pull'); addItem(k,1,S.cost['seed_'+k]||0); const C=CROPS[k]; if(C.n) addItem(k,C.n-1,S.cost['seed_'+k]||0); if(C.again){ p.g=2;p.p=0;p.w=0; } else { p.c=null;p.g=0;p.w=0;p.p=0; } me().crops++; if(plotMap(A.i)=='gh') bump('ghcrop');
    later(.18,()=>{ sfx('lift',pitch(q)/2); praise('harvest',q,S.x,S.y-58); ringFx(S.x,S.y-36,'#ffe48a',big?48:22); float(S.map,S.x,S.y-46,ITEMS[k].name+' +'+(n+(big?2:0)+lk+fz)+(lk?'　幸運！':''),'#fff3a8'); for(let n=0;n<8;n++) parts.push({x:S.x,y:S.y-36,vx:Math.cos(n*.785)*55,vy:Math.sin(n*.785)*55,t:.4,col:'#ffe48a',g:0}); }); bump('harvest'); A.list.filter(j=>j!=A.i).forEach((j,n)=>later(.1+n*.05,()=>reap(j))); }
  hud();
}
function updateWork(dt){
  const A=P.act; if(!A) return; const was=A.t; A.t+=dt;
  if(was<A.hit&&A.t>=A.hit) workHit(A);
  if(A.k=='water'&&A.t>.14&&A.t<.46){ const v=DV[P.dir]; for(let n=0;n<2;n++){ const j=pick(A.list.length?A.list:[A.i]), [x,y]=plotXY(j), sx=S.x+v[0]*15, sy=S.y-9+v[1]*6; parts.push({x:sx,y:sy,vx:(x+rand(-6,6)-sx)/.3,vy:(y+rand(-3,5)-sy)/.3-30,t:.3,col:pick(['#7fd0ff','#bfe8ff'])}); } }
  if(A.k=='plant'&&was<.06&&A.t>=.06){ const [x,y]=plotXY(A.i); for(let n=0;n<7;n++) parts.push({x:S.x,y:S.y-13,vx:(x+rand(-6,6)-S.x)/.32,vy:(y+rand(-4,4)-S.y+13)/.32-32,t:.32,col:'#f7e3a8'}); }
  if(A.t>=A.d){ P.act=null; P.hold=null; if(clock-(P.buf??-9)<.4&&!wild()&&target()>=0){ P.buf=-9; act(true); } }
}
function act(fresh){ if(P.trac){ if(fresh) tracToggle(); return; }
  if(P.sit){ if(fresh) standUp(); return; }
  if(P.act||fade){ if(fresh&&P.act) P.buf=clock; return; } // 動作還沒做完就按，會接著做
  if(P.fish){ if(fresh) reel(); return; }
  if(!wild()){
    if(fresh&&tracNear(17)) return interact('trac'); const i=tillable()?target():-1, s=nearSpot();
    if(i>=0){
      if(!fresh && i==lastPlot) return; lastPlot=i;
      const a=plotAction(i);
      if(a.k!='none') startWork(i,a); else if(fresh) { toast(a.t); }
      return;
    }
    const ru=nearRub(); if(ru>=0){ if(P.swing<=0) hitRub(ru); return; }
    if(fresh && s) interact(s.id);
    return;
  }
  if(P.swing>0){ if(fresh) P.buf=clock; return; }
  if(fresh){ const s=nearSpot(); if(s&&P.swing<=0&&(s.id=='cave'||s.id=='trail'||s.id=='finfo'||s.id.startsWith('rest')||!enemies.some(e=>dist(e,S)<36))) return interact(s.id); }
  let near=null, nd=38; for(const e of enemies){ const d=dist(e,S); if(d<nd){nd=d;near=e;} }
  if(!near) for(const n of maps[S.map].nodes){ const d=dist(n,S); if(d<Math.min(nd,24)){nd=d;near=n;} }
  if(near){ const dx=near.x-S.x, dy=near.y-S.y; P.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1); }
  P.pick=0; P.combo=P.comboT>0?P.combo%3+1:1; P.comboT=.75; const spin=P.combo==3; P.spin=spin; P.swing=P.swingD=spin?.38:.28; sfx(spin?'spin':'swing');
  const v=DV[P.dir], hx=S.x+v[0]*14, hy=S.y-4+v[1]*14, nodes=maps[S.map].nodes;
  for(const b of [...shots]) if(Math.hypot(b.x-(spin?S.x:hx),b.y-(spin?S.y-10:hy-4))<(spin?38:22)){ shots.splice(shots.indexOf(b),1); burst(b.x,b.y,'#ff9ac4',6); }
  for(const e of [...enemies]) if(spin?Math.hypot(e.x-S.x,e.y-S.y)<36+ENEMIES[e.k].r*.6:Math.hypot(e.x-hx,e.y-4-hy)<18+ENEMIES[e.k].r*.5) hurtEnemy(e,spin?1.5:1);
  for(const n of [...nodes]) if(Math.hypot(n.x-hx,n.y-hy)<16){
    if((NODES[n.k].lay||0)>(S.up.pick||0)){ rockHard(n); break; } P.pick=NODES[n.k].lay!==undefined?1:0; n.hp-=1+(NODES[n.k].lay!==undefined&&(S.up.pick||0)>NODES[n.k].lay?1:0); n.sh=.2; sfx('hit',3-n.hp*2); P.stop=calm?0:.03; burst(n.x,n.y-4,S.map=='mine'||n.k=='ore'?'#d8d2e0':'#a8d468',4);
    if(n.hp<=0){ const N=NODES[n.k]; const lucky=!N.odds||Math.random()<N.odds; if(!lucky||takeBag(N.item,N.n,n)>0){ nodes.splice(nodes.indexOf(n),1); ringFx(n.x,n.y,'#fff',16); burst(n.x,n.y,S.map=='mine'||n.k=='ore'?'#b8b2c0':'#7fbf4c'); bump('gather'); rareRoll(n,.025); } else n.hp=1; }
    break;
  }
}
function hurtEnemy(e,mul=1,o={}){ if(e.hp<=0||!enemies.includes(e)) return; const ice=!o.dmg&&e.fz>0; if(ice){ e.fz=0; mul*=1.6; burst(e.x,e.y-12,'#dff4ff',14); ringFx(e.x,e.y-8,'#dff4ff',30); }
  const a=Math.max(1,Math.round((o.dmg||atk())*mul)); e.hp-=a; e.hit=.18; const d=Math.max(1,dist(e,S)); const kb=ENEMIES[e.k].ai=='boss'?12:o.kb??150; e.kx=(e.x-S.x)/d*kb; e.ky=(e.y-S.y)/d*kb;
  float(S.map,e.x,e.y-22,(ice?'碎冰 ':o.tag?o.tag+' ':'')+'-'+a+(mul>1?'！':''),o.col||(mul>1?'#ffe48a':'#fff')); sfx('hit',mul>1?-4:0); e.sq=.16; P.stop=calm||o.soft&&e.hp>0?0:e.hp<=0?.08:mul>1?.06:.035; P.shake=mul>1?.14:.08; burst(e.x,e.y-10,mul>1?'#ffe48a':'#fff',mul>1?9:4);
  if(e.hp<=0){ enemies.splice(enemies.indexOf(e),1); burst(e.x,e.y-6,e.k=='ghost'?'#e8e0f4':'#ffb45c',14); takeBag(ENEMIES[e.k].drop, (e.k=='ghost'||Math.random()<.3?2:1)+(S.ring=='luck'&&Math.random()<.6?1:0),e); ringFx(e.x,e.y-10,'#fff',30); { const n=chain('kill',5); sfx('down',pitch(n)); praise('kill',n,S.x,S.y-46); } see('m_'+e.k); gainXp(ENEMIES[e.k].xp); if(ENEMIES[e.k].ai=='boss') findRare(e,4); else rareRoll(e,{mine:.08,mount:.12}[S.map]||.06); if(ENEMIES[e.k].ai=='boss') bossDown(e); me().kills++; S.today.k[e.k]=(S.today.k[e.k]||0)+1; bump('kill'); }
}
function hurtMe(n){
  if(P.inv>0||P.roll) return; if(fxOn('guard')) n=Math.max(1,Math.round(n*.5)); S.hp-=n; P.inv=.9; P.stop=calm?0:.05; P.shake=.18; P.fish=null; sfx('ouch'); float(S.map,S.x,S.y-26,'-'+n,'#ff8a78');
  if(S.hp<=0){ let lost=0; for(const k in S.bag){ const l=Math.ceil(S.bag[k]/2); S.bag[k]-=l; lost+=l; if(!S.bag[k]) delete S.bag[k]; }
    S.map='home'; enemies=forestE; shots=[]; S.x=140; S.y=72; P.dir=3; S.hp=50; emptyBag(); toast(lost?`體力用完，被村民背回家，掉了 ${lost} 件物品`:'體力用完，被村民背回家了'); }
  hud();
}
function eat(){
  const mx=maxHp(); if(S.hp>=mx && P.buff>0) return;
  const want = mx-S.hp, have=FOODS.filter(k=>S.inv[k]>0);
  if(!have.length){ toast('沒有料理了，回家煮一些'); return; }
  if(S.hp>=mx && !have.some(k=>ITEMS[k].buff)){ toast('體力已滿'); return; }
  const k = S.hp>=mx ? have.find(k=>ITEMS[k].buff) : have.find(k=>ITEMS[k].heal>=want)||have[have.length-1];
  eatOne(k);
}

// ---- 每一格更新
function updatePlayer(dt){
  let x=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0)+joy.x, y=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0)+joy.y;
  updateFish(dt,Math.hypot(x,y)>.3); if(P.sit){ if(Math.hypot(x,y)>.3) standUp(); else { P.moving=false; for(const k of ['inv','buff','shake']) if(P[k]>0) P[k]-=dt; return sitStep(dt); } } if(P.act||fade||P.fish) x=y=0;
  if(P.roll){ const R=P.roll; R.t+=dt; x=y=0; move(maps[S.map],S,R.x*250*dt,R.y*250*dt); R.trail.push([S.x,S.y]); if(R.t>.26){ P.roll=null; P.rollCd=.45; } }
  const l=Math.hypot(x,y); P.moving=l>.15;
  if(P.moving){
    if(l>1){x/=l;y/=l;}
    if(P.swing<=0) P.dir=Math.abs(x)>Math.abs(y)?(x>0?0:2):(y>0?3:1);
    const sp=(wild()?84:94)*(S.map=='sky'?1.08:1)*(S.ring=='wind'?1.2:1)*(fxOn('speed')?1.28:1)*(bless('walk')&&!P.bike?1.2:1)*(P.ride||P.trac||P.bike?1:potSpeed())*(P.ride?1.55:P.trac?.92:P.bike?BIKES[P.bike].sp:1)*(P.odd?.k=='rocky'?.8:1)*(P.slow>0?.5:1); { const y0=S.y, n=Math.max(1,Math.ceil(sp*dt/4)); for(let i=0;i<n;i++) move(maps[S.map],S,x*sp*dt/n,y*sp*dt/n); if(y<-.3&&S.y==y0&&Math.abs(x)<.5) doorSlide(maps[S.map],sp*dt); } P.walk+=dt*10;
  }
  for(const k of ['swing','inv','buff','shake','comboT','rollCd']) if(P[k]>0) P[k]-=dt;
  if(wild()&&P.swing<=0&&P.buf>0&&!P.roll){ const b=P.buf; P.buf=-9; if(clock-b<.3) act(true); }
  if(keys.act) act(false); else lastPlot=-1;
  updateWork(dt);
  if(fade) return;
  if(blocked(maps[S.map],S.x,S.y)) unstick();
  if(S.map=='beach'){ if(S.x>BW*T-10) go('derby',16,9*T,0); }
  else if(S.map=='derby'){ if(S.x>maps.derby.w*T-10) go('lane',16,9*T,0); else if(S.x<9) go('beach',BW*T-18,9*T,2); }
  else if(S.map=='lane'){ if(S.x>maps.lane.w*T-10) go('farm',16,9*T,0); else if(S.x<9) go('derby',maps.derby.w*T-18,9*T,2); else if(P.moving&&P.dir==1) for(const id of residents()){ const d=homeOf(id); if(Math.abs(S.x-d.x)<9&&S.y<d.y-6&&S.y>d.y-16){ enterNb(id); break; } } }
  else if(S.map=='farm'||S.map=='town'){
    const farm=S.map=='farm'; if(P.trac){ S.x=clamp(S.x,22,maps.farm.w*T-22); return; } if(!farm&&S.y>maps.town.h*T-12) return go('land',LGX,40,3,()=>{ if(!S.stat.land){ bump('land'); cheer({big:1,tag:'新土地！',icon:furnPic('wind',70),title:'開拓區',sub:'按 B 開始規劃：挖河、鋪路、蓋設施'}); } }); if(farm&&S.x<9) return go('lane',maps.lane.w*T-18,9*T,2);
    if(S.x>maps[S.map].w*T-10) farm?go('town',16,9*T,0):go('forest',16,16*T,0,()=>toast('越往東走，怪物越強'));
    else if(!farm&&S.x<9) go('farm',maps.farm.w*T-18,9*T,2);
    else if(P.moving&&P.dir==1) for(const id in DOORS){ const d=DOORS[id]; if(doorMap(id)==S.map&&doorOpen(id)&&Math.abs(S.x-d.x)<9&&S.y<d.y-6&&S.y>d.y-16){ enter(id); break; } }
  } else if(S.map=='land'){ const g=ghAt(); if(S.y<24) go('town',24*T,maps.town.h*T-26,1); else if(g&&P.moving&&P.dir==1&&Math.abs(S.x-(g.x+3.5)*T)<9&&S.y>(g.y+3)*T&&S.y<(g.y+4)*T+7) enterGh();
  } else if(S.map=='mount'||S.map=='sky'){
  } else if(S.map=='forest'){ if(S.x<9) go('town',maps.town.w*T-18,9*T,2,emptyBag); }
  else if(P.moving&&P.dir==3){ const m=maps[S.map]; if(S.y>m.h*T-8&&Math.abs(S.x-m.w*T/2)<16) leave(); }
}
// 翻滾閃避：短時間不會受傷
function roll(){ if(!wild()||P.roll||P.rollCd>0||fade||P.act) return; let x=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0)+joy.x, y=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0)+joy.y; const l=Math.hypot(x,y); if(l<.2){ [x,y]=DV[P.dir]; } else { x/=l; y/=l; } P.roll={t:0,x,y,trail:[]}; P.swing=0; sfx('roll'); }
function unstick(){ const m=maps[S.map]; for(let r=2;r<80;r+=3) for(let a=0;a<16;a++){ const x=S.x+Math.cos(a*.3927)*r, y=S.y+Math.sin(a*.3927)*r; if(x>8&&x<m.w*T-8&&!blocked(m,x,y)){ S.x=x; S.y=y; return; } } }
function updateField(dt){
  const sp=(S.proj.lib?1.2:1)*(treeLv()>=2?1.1:1)*dt;
  S.plots.forEach((p,i)=>{ if(FX[i]>0) FX[i]-=dt; if(p.c&&p.g<3){ if(plotMap(i)=='gh'){ if(!p.w&&ghU()>0){ S.gh.u=ghU()-1; p.w=1; } } else if(plotMap(i)=='hg'){ if(!p.w&&hgU()>0){ S.hg.u=hgU()-1; p.w=1; } } else if(S.up.water||S.rain||i>=96&&!p.w&&wetSoil(i)) p.w=1; if(p.w){ p.p+=sp*(i>=96&&beePlot(i)?1.25:1)*(plotMap(i)=='gh'&&ghAt()&&windy(ghAt())?1.4:1); if(p.p>=CROPS[p.c].sec*((S.stat.harvest||0)<6?.5:1)) grow(p,i); } } });
}
function grow(p,i){ p.g++; if(p.g==3){ S.grown=(S.grown||0)+1; p.s=S.grown%10==0?1:0; } // 每長成 10 株，第 10 株是閃亮大作物
  p.p=0; p.w=S.up.water&&plotMap(i)!='gh'&&plotMap(i)!='hg'?1:0; FX[i]=.35; const [x,y]=plotXY(i); if(S.map==plotMap(i).replace('hg','land')){ for(let n=0;n<5;n++) parts.push({x:x+rand(-6,6),y:y+rand(-8,2),vx:0,vy:-28,t:.5,col:p.g>=3?'#ffe48a':'#c8f59a',g:0}); if(p.g>=3) sfx('ripe'); } }
function updateEnemies(dt){
  const m=maps[S.map=='mine'||S.map=='mount'||S.map=='sky'?S.map:'forest'], on=wild();
  for(const e of [...enemies]){ const E=ENEMIES[e.k];
    if(e.fz>0){ e.fz-=dt; if(e.hit>0) e.hit-=dt; if(e.sq>0) e.sq-=dt; if(E.ai!='boss'||Math.random()<.6) continue; }
    e.tm-=dt; e.a+=dt*5; if(e.sq>0) e.sq-=dt; if(e.hit>0) e.hit-=dt;
    if(Math.abs(e.kx)+Math.abs(e.ky)>4){ move(m,e,e.kx*dt,e.ky*dt); e.kx*=1-7*dt; e.ky*=1-7*dt; }
    if(!on) continue;
    const dx=S.x-e.x, dy=S.y-e.y, d=Math.max(1,Math.hypot(dx,dy)), see=d<(S.map=='mine'?120:95) && (S.map!='forest'||S.x>40) && !fxOn('hide');
    if(E.ai=='boss') bossAI(e,dt,dx,dy,d,m);
    else if(E.ai=='shoot'){ if(see&&d<60) move(m,e,-dx/d*26*dt,-dy/d*26*dt); else if(see) move(m,e,dx/d*16*dt,dy/d*16*dt); if(see&&e.tm<=0){ e.tm=2; shoot(e.x,e.y-14,Math.atan2(dy-0,dx),84,E.dmg,E.shot); sfx('swing'); } }
    else if(E.ai=='dash'){
      if(e.st=='idle'&&see&&e.k!='mole'&&d>30) move(m,e,dx/d*26*dt,dy/d*26*dt);
      if(e.st=='idle'){ if(see&&e.tm<=0){e.st='wind';e.tm=e.k=='blade'?.42:.55;} else if(e.tm<=0){e.tm=rand(1,2);e.vx=rand(-22,22);e.vy=rand(-22,22);} else move(m,e,e.vx*dt,e.vy*dt); }
      else if(e.st=='wind'){ if(e.tm<=0){e.st='dash';e.tm=.5;e.vx=dx/d*E.sp;e.vy=dy/d*E.sp;} }
      else { move(m,e,e.vx*dt,e.vy*dt); if(e.tm<=0){e.st='idle';e.tm=1.1;e.vx=e.vy=0;} }
    } else if(E.ai=='fly'){
      const f=e.st=='flee'?-1:1; if(e.st=='flee'&&e.tm<=0) e.st='idle';
      const s=see?50:14; e.x+=(dx/d*f*s*(see?1:0)+Math.cos(e.a)*26)*dt; e.y+=(dy/d*f*s*(see?1:0)+Math.sin(e.a*1.3)*26)*dt;
    } else if(see){ e.x+=dx/d*30*dt; e.y+=dy/d*30*dt; e.d=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1); }
    if(m.mine||m.mount||m.sky){ e.x=clamp(e.x,20,m.w*T-20); } else e.x=clamp(e.x,60,m.w*T-40); e.y=clamp(e.y,40,m.h*T-30);
    if(d<ENEMIES[e.k].r+(E.ai=='boss'?0:5) && e.hit<=0 && (E.ai!='boss'||e.st=='dash')){ hurtMe(ENEMIES[e.k].dmg); if(!wild()) return; if(E.ai=='fly'){e.st='flee';e.tm=1;} }
  }
}
let spawnE=0, spawnN=0, spawnC=2;
function spawnWild(dt){
  if((spawnE-=dt)<0){ spawnE=9; if(forestE.length<15) addEnemy(true); }
  if((spawnN-=dt)<0){ spawnN=7; if(maps.forest.nodes.length<34) addNode(); }
}
function updateSpawns(dt){
  spawnWild(dt);
  if((spawnC-=dt)<0){ spawnC=rand(.8,1.2)*[7,7,7,6][S.shop]*DISC[S.disc]*(S.proj.inn?.88:1)*(fest()?.55:1)*(S.rain?1.25:1)*(S.shop>=2?.96**S.decor.length:1)*(treeLv()>=4?.92:1); if(customers.length<[6,6,13,18][S.shop] && S.t/DAY_SECONDS<.94) addCustomer(); }
}
// ---- 客人：照著步驟清單走
function addCustomer(){
  const left=Math.random()<.5, Y=9*T+rand(-6,6), end={x:left?35*T:12,y:Y}, c={c:Math.floor(rand(0,15)),map:'town',x:left?12:35*T,y:Y,d:0,w:0,mv:1,tm:0,vip:Math.random()<(S.shop?.2:.12)};
  const col=15.5*T;
  if(S.shop<2){
    const slots=S.shop?[0,1,2,3,4,5]:[0,1,2,3], slot=slots.find(i=>!customers.some(o=>o.slot==i)); if(slot===undefined) return; c.slot=slot;
    c.q=[{x:col-14,y:Y},{x:col-14,y:14.6*T},{x:(S.shop?16*T:17*T)+10+slot*15,y:14.2*T},{face:1},{wait:.6},{fn(){ const b=choose(c); if(b) finish(c,b,0); }},{wait:1.4},{fn(){c.slot=-1;}},{x:col-14,y:14.8*T},{x:col-14,y:9*T},end];
  } else {
    const d=DOORS.store, m=maps.store, ex=m.w*T/2, ey=m.h*T-12;
    const listed=S.shelf.map((k,i)=>k&&S.inv[k]>0?i:-1).filter(i=>i>=0&&i<m.slots.length), s=m.slots[listed.length?pick(listed):Math.floor(rand(0,m.slots.length))];
    const out=[{x:ex,y:m.till.y+10},{x:ex,y:ey},{map:'town',x:d.x,y:d.y-6},{x:d.x,y:14.4*T},{x:col-14,y:14.4*T},{x:col-14,y:9*T},end], aisle=m.slots[m.slots.length-1].y+10;
    c.q=[{x:col-14,y:Y},{x:col-14,y:14.4*T},{x:d.x,y:14.4*T},{x:d.x,y:d.y-8},{map:'store',x:ex,y:ey},{x:ex,y:aisle},...(s.y<aisle-20?[{x:9,y:aisle},{x:9,y:s.y}]:[]),{x:s.x,y:s.y},{face:1},{wait:.9},{fn(){
      const b=choose(c); if(!b) return; c.buy=b; const back=s.y<aisle-20?[{x:9,y:s.y},{x:9,y:aisle}]:[];
      c.q.splice(1,0,{wait:.5},...back,{line:1},{face:1},{pay:1},{wait:.9});
    }},{wait:.8},...out];
  }
  customers.push(c);
}
const queue=()=>customers.filter(c=>c.inLine);
function updateCustomers(dt){
  for(const c of [...customers]){
    if(c.say&&(c.sayT-=dt)<=0) c.say=null;
    const s=c.q[0]; c.mv=0;
    if(!s){ customers.splice(customers.indexOf(c),1); continue; }
    if(s.map){ c.map=s.map; c.x=s.x; c.y=s.y; c.q.shift(); }
    else if('face' in s){ c.d=s.face; c.q.shift(); }
    else if(s.wait){ if((c.tm+=dt)>=s.wait){ c.tm=0; c.q.shift(); } }
    else if(s.fn){ s.fn(); c.q.shift(); }
    else if(s.pay){ c.inLine=1; c.lt=(c.lt||0)+dt; const pos=queue().indexOf(c), gx=maps.store.till.x-pos*15; if(Math.abs(c.x-gx)>2){ c.x+=Math.sign(gx-c.x)*40*dt; c.mv=1; c.d=0; } else c.d=1; if(c.lt>4.5&&pos==0) checkout(c,0); }
    else { const tx=s.line?maps.store.till.x-queue().length*15:s.x, ty=s.line?maps.store.till.y:s.y, dx=tx-c.x, dy=ty-c.y, d=Math.hypot(dx,dy); if(d<2){ c.q.shift(); continue; } c.mv=1; c.x+=dx/d*48*dt; c.y+=dy/d*48*dt; c.w+=dt*9; c.d=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1); }
  }
}
function checkout(c,tip){ if(!c.inLine) return; c.inLine=0; c.q.shift(); finish(c,c.buy,tip?Math.max(1,Math.round(c.buy.p*c.buy.n*.15)):0); c.buy=null; }

// ---- 畫面
let Z=3, cam={x:0,y:0}, clock=0;
function resize(){ const d=matchMedia('(pointer:coarse)').matches?Math.max(1,Math.min(window.devicePixelRatio||1,Math.sqrt(1.9e6/(innerWidth*innerHeight)))):window.devicePixelRatio||1; // 手機、平板降低畫布解析度，省一半記憶體
  cv.width=Math.round(innerWidth*d); cv.height=Math.round(innerHeight*d); Z=Math.max(2,Math.round(Math.min(cv.width/360,cv.height/240))); if(cv.height>cv.width) Z=Math.max(2,Math.round(cv.width/230)); }
function person(c,x,y,dir,walk,moving,kind='c'){ const f=Math.floor(moving?walk:clock*5)%6; if(typeof c=='string'){ const a=ATLAS['a_'+c]; cx.drawImage(img,a[0]+(dir%2*6+f)*24,a[1]+((dir>>1)+(moving?2:0))*32,24,32,Math.round(x-12),Math.round(y-29),24,32); return; } const a=ATLAS[kind+c]; // 文字代號是動物鄰居
  cx.drawImage(img,a[0]+(dir*6+f)*16,a[1]+(moving?32:0),16,32,Math.round(x-8),Math.round(y-28),16,32); }
function shadow(x,y,w){ cx.fillStyle='rgba(40,40,70,.25)'; cx.beginPath(); cx.ellipse(x,y,w,w*.4,0,0,7); cx.fill(); }
const plain=s=>s.replace(/[◀▶]/g,'$&\uFE0E'); // iPhone 會把箭頭變成表情符號
function label(text,x,y,col,size=8,bg){ text=plain(text); if(bg=='#34325acc'){ bg='#fbf6e4f2'; col='#6f5a4c'; }
  cx.font=`700 ${size}px "Huninn","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; cx.textAlign='center'; cx.textBaseline='middle';
  if(bg){ const w=cx.measureText(text).width+8; cx.fillStyle=bg; cx.beginPath(); cx.roundRect(x-w/2,y-size*.8,w,size*1.6,3); cx.fill(); }
  else { cx.lineWidth=2.4; cx.lineJoin='round'; cx.strokeStyle='#34325a'; cx.strokeText(text,x,y); }
  cx.fillStyle=col; cx.fillText(text,x,y);
}
function drawPlots(){
  if(S.map=='farm'&&(S.up.field||0)<3&&S.shop>=1){ const y=(FIELD.y+fieldRows())*T, h=(rowsAt((S.up.field||0)+1)-fieldRows())*T; cx.strokeStyle='rgba(255,243,220,.6)'; cx.lineWidth=1; cx.setLineDash([4,3]); cx.strokeRect(FIELD.x*T+1.5,y+2.5,8*T-3,h-4); cx.setLineDash([]); if(!panel&&!build) label('到工坊可以擴建',(FIELD.x+4)*T,y+h/2,'#fff3dc',7); }
  for(const i of plotIds()){
    const p=S.plots[i], x=plotXY(i)[0]-8, y=plotXY(i)[1]-8, g=FX[i]>0?Math.sin(FX[i]/.35*Math.PI)*1.6:0;
    if(!p.till){ cx.fillStyle='rgba(120,70,30,.16)'; cx.fillRect(x+2,y+2,12,12); continue; }
    cx.fillStyle=p.w?'#6b4526':'#a4682f'; cx.beginPath(); cx.roundRect(x+.5-g/2,y+.5-g/2,15+g,15+g,3); cx.fill();
    cx.fillStyle=p.w?'#553419':'#875223'; for(let k=0;k<3;k++) cx.fillRect(x+2,y+4+k*4,12,1);
    if(p.w){ cx.fillStyle='rgba(160,215,255,.28)'; cx.fillRect(x+3,y+2,4,1); cx.fillRect(x+9,y+10,4,1); }
  }
}
function drawCrop(p,i,x,y){
  const s=p.deb||(p.g==0?'g0':p.g==1&&!ATLAS[p.c+1]?'g1':p.c+p.g), a=ATLAS[s], f=Math.max(0,FX[i])/.35, q=Math.sin(f*Math.PI*2)*.28*f, dx=S.x-(x+8), near=Math.abs(dx)<13&&Math.abs(S.y-y-10)<10&&P.moving;
  const lean=p.deb&&p.deb!='weed'||p.g==0?0:near?-Math.sign(dx||1)*.22:Math.sin(clock*1.8+i)*(p.deb?.06:.05);
  cx.save(); cx.translate(x+8,y+(p.deb?15:14)); cx.transform(1+q*.6,0,-lean,1-q,0,0); if(p.s&&p.g>=3){ const k=1.4+Math.sin(clock*3)*.04; cx.scale(k,k); } cx.drawImage(img,a[0],a[1],a[2],a[3],-a[2]/2,-a[3]+(p.deb?0:1),a[2],a[3]); cx.restore();
  if(p.c&&p.g>=3){ const k=(clock*.7+i*.37)%1.6; if(p.s){ cx.strokeStyle='rgba(255,228,138,.9)'; cx.lineWidth=1; const r=9+Math.sin(clock*4)*1.5; cx.beginPath(); for(let j=0;j<6;j++){ const A=clock*.8+j*1.047; cx.moveTo(x+8+Math.cos(A)*r,y+3+Math.sin(A)*r); cx.lineTo(x+8+Math.cos(A)*(r+4),y+3+Math.sin(A)*(r+4)); } cx.stroke(); } if(k<.4){ cx.fillStyle='#fff8d0'; const r=Math.sin(k/.4*Math.PI)*3; cx.fillRect(x+12-r,y+.5,r*2,1); cx.fillRect(x+11.5,y+1-r,1,r*2); } }
  if(p.c&&!p.w&&p.g<3){ const b=Math.sin(clock*4+i)*.8; cx.fillStyle='#34325a'; cx.beginPath(); cx.arc(x+13,y+b,3.6,0,7); cx.fill(); cx.fillStyle='#7fd0ff'; cx.beginPath(); cx.arc(x+13,y+.5+b,2,0,7); cx.moveTo(x+11.2,y-.3+b); cx.lineTo(x+13,y-2.8+b); cx.lineTo(x+14.8,y-.3+b); cx.fill(); }
}
function mark(x,y){ const b=Math.abs(Math.sin(clock*4))*5; cx.fillStyle='#34325a'; cx.beginPath(); cx.moveTo(x-8,y-13-b); cx.lineTo(x+8,y-13-b); cx.lineTo(x,y-1-b); cx.fill(); cx.fillStyle='#ffc83c'; cx.beginPath(); cx.moveTo(x-5.4,y-11.5-b); cx.lineTo(x+5.4,y-11.5-b); cx.lineTo(x,y-3.6-b); cx.fill(); }
const PLACE={visitor:()=>{ const v=visitor(); return v?[FOLK[v].x,FOLK[v].y-46]:[-99,-99]; }, lane:()=>[22*T,7*T], beach:()=>[8.5*T,19*T], derby:()=>myHorse()?[21*T,4*T]:[7*T,3*T], deco:()=>[16.5*T,11*T], vtree:()=>[VT.x,VT.y-treeArt(treeLv(),season()).height-14], field:()=>[8*T,13*T], mail:()=>[8*T+8,7*T], fish:()=>[POND.x*T-6,14*T], tree:()=>[TREE_X[0],6*T], stall:()=>S.shop>=2?[DOORS.store.x,DOORS.store.y-60]:[19*T,13*T-46], board:()=>[BOARD.x+16,BOARD.y-30], mai:()=>[FOLK.mai.x,FOLK.mai.y-32]};
const AT={deco:'farm',field:'farm',home:'farm',mail:'farm',fish:'farm',coop:'farm',tree:'farm',forest:'forest',mine:'forest'}, ORDER=['beach','derby','lane','farm','town','forest']; Object.defineProperty(AT,'visitor',{get(){ const v=visitor(); return v?FOLK[v].map:S.map; }}); AT.lane='lane'; AT.derby='derby'; AT.beach='beach'; AT.mount='forest'; AT.wares='town'; AT.land='land';
function drawGuide(){ // 黃色箭頭：目標在別張地圖時，指向出口
  if(S.map=='mount'&&!panel) return mtGuide();
  const q=QUESTS[S.quest]; if(!q||panel||build||S.map=='mine'||S.map=='sky') return; const m=maps[S.map];
  if(m.room){ if((S.map=='store'?'stall':S.map)!=q.at&&(S.y<m.h*T-44||Math.abs(S.x-m.w*T/2)>24)) mark(m.w*T/2,m.h*T-12); return; }
  if(S.map=='land'){ if(q.at!='land') mark(LGX,2.6*T); return; } if(q.at=='land'&&S.map=='town') return mark(24*T,21.6*T);
  const a=ORDER.indexOf(S.map), b=ORDER.indexOf(q.at=='land'?'town':AT[q.at]||'town');
  if(a<b) return mark((m.w-1.6)*T,8.6*T); if(a>b) return mark(1.6*T,S.map=='forest'?15*T:8.6*T); if(S.map=='forest'&&q.at!='visitor'){ if(q.at=='mine') mark(CAVE.x+32,CAVE.y-54); if(q.at=='mount') mark(TRAIL.x,TRAIL.y-40); return; }
  if(q.at=='inn'||q.at=='smith'){ const p=PROJECTS.find(p=>!S.proj[p.id]); if(p) mark(LOTS[p.id].x+LOTS[p.id].w/2,4*T); return; }
  if(q.at=='field'&&target()>=0) return;
  const p=PLACE[q.at]?PLACE[q.at]():[DOORS[q.at].x,DOORS[q.at].y-62]; mark(p[0],p[1]);
}
function render(){
  const m=maps[S.map], W=cv.width/Z, H=cv.height/Z, mw=m.w*T, mh=m.h*T;
  const [fx,fy]=build?[build.fx,build.fy]:bossCam(W,H); cam.x = mw<W ? (mw-W)/2 : clamp(fx-W/2,0,mw-W); const pad=build?trayPad():0; cam.y = mh<H-pad ? (mh-H+pad)/2 : clamp(fy-(H-pad)/2-4,0,mh-H+pad);
  const sh=P.shake>0&&!calm?rand(-1.8,1.8):0, sv=P.shake>0&&!calm?rand(-1.2,1.2):0;
  cx.setTransform(Z,0,0,Z,-Math.round((cam.x+sh)*Z),-Math.round((cam.y+sv)*Z)); cx.imageSmoothingEnabled=false;
  cx.fillStyle=m.room?'#25233f':m.bg?m.bg:m.mine?'#1f1d36':m.mount||m.sky?'#9fc8e0':['#4f9a58','#4f9a58','#a8954a','#c8d8e6'][curSeason]; cx.fillRect(cam.x-9,cam.y-9,W+18,H+18);
  if(m.room){ cx.fillStyle='#34325a'; cx.beginPath(); cx.roundRect(-5,-5,mw+10,mh+10,4); cx.fill(); cx.fillStyle='#e9dcc3'; cx.fillRect(-2,-2,mw+4,mh+4); }
  cx.drawImage(m.ground,0,0); drawDecoFloor(m);
  const L=[]; drawDecoObjs(m,L);
  const vis=(x,y)=>x>cam.x-90&&x<cam.x+W+10&&y>cam.y-70&&y<cam.y+H+50;
  for(const o of m.objs) if(vis(o.x,o.y)) L.push([o.f,()=>spr(cx,o.s,o.x,o.y)]);
  for(const id in FOLK){ const f=FOLK[id]; if(f.map==S.map&&!npDraw(id,f,L)&&!drawFly('f'+id,f.c,f.x,f.y,L)) L.push([f.y,()=>{ shadow(f.x,f.y+2,5); person(f.c,f.x,f.y,f.d,f.w||0,f.mv,'n'); if(f.nb&&!S.nb[id]) label('！',f.x,f.y-36+Math.sin(clock*4),'#34325a',9,'#ffc83c'); else if(f.emo) label(f.emo,f.x,f.y-35,'#34325a',7,'#fff'); }]); }
  drawNbFinds(L);
  if(S.map=='farm'){
    drawPlots(); drawTracs(L);
    S.plots.forEach((p,i)=>{ if(!p.c&&!p.deb||i>=fieldN()) return; const x=(FIELD.x+i%8)*T, y=(FIELD.y+(i>>3))*T; L.push([y+12,()=>drawCrop(p,i,x,y)]); });
    if(S.coop) L.push([8*T-6,()=>spr(cx,'coop',20*T,8*T-58)]); else L.push([7*T,()=>{ cx.fillStyle='rgba(120,70,30,.3)'; cx.beginPath(); cx.roundRect(20*T,5*T,48,2.4*T,5); cx.fill(); spr(cx,'log',20*T+4,5.2*T); spr(cx,'f_hay',22*T-8,5.2*T); spr(cx,'sign',21*T,6.5*T); }]);
    HENS.slice(0,S.hens.length).forEach((h,i)=>L.push([h.y,()=>{ const a=ATLAS['hen'+i%2], n=h.vx?Math.floor(clock*7)%2:h.peck&&clock*2%1<.5?2:0; shadow(h.x,h.y+1,5); cx.save(); cx.translate(Math.round(h.x),Math.round(h.y)); cx.scale(h.f,1); cx.drawImage(img,a[0]+n*16,a[1],16,16,-8,-14,16,16); cx.restore(); }]));
    TREE_X.forEach((x,i)=>drawTree(L,x,i));
    if(hasMail()) L.push([8*T+20,()=>label('信',8*T+8,6.6*T+Math.sin(clock*4),'#34325a',7,'#ffc83c')]);
  } else if(S.map=='town'){
    drawVillageTree(L); drawBshop(L);
    if(fest()) L.push([HOST.y,()=>{ shadow(HOST.x,HOST.y+2,5); person(12,HOST.x,HOST.y,3,0,0,'n'); label('料理大賽',HOST.x,HOST.y-37+Math.sin(clock*3),'#34325a',7,'#ffc83c'); }]);
    L.push([m.fount.y+44,()=>{ const a=ATLAS.fountain; cx.drawImage(img,a[0]+Math.floor(clock*8)%8*32,a[1],32,48,m.fount.x,m.fount.y,32,48); }]);
    if(S.shop<2) S.shelf.forEach((k,i)=>{ if(k&&S.inv[k]>0&&i<SHOP[S.shop].slots) L.push([13*T-1,()=>{ const x=(S.shop?16*T+4:17*T+6)+i*(S.shop?23:27); if(lvOf(k)>1) itSpr(k,x+12,13*T-8); else { spr(cx,'i_'+k,x,13*T-26); spr(cx,'i_'+k,x+8,13*T-24); } }]); });
    for(const p of PROJECTS){ const l=LOTS[p.id];
      if(S.proj[p.id]) L.push([8*T-6,()=>spr(cx,p.sprite,l.x,8*T-58)]);
      else L.push([7*T,()=>{ cx.fillStyle='rgba(120,70,30,.3)'; cx.beginPath(); cx.roundRect(l.x+2,5*T,l.w-4,2.4*T,5); cx.fill(); spr(cx,'bigrock',l.x+4,4.6*T); spr(cx,'log',l.x+l.w-22,5.4*T); spr(cx,'sign',l.x+l.w/2-8,6.5*T); }]);
    }
  } else if(S.map=='derby'){ drawDerbyObjs(L);
  } else if(S.map=='beach'){ drawSea(); drawBeachObjs(L);
  } else if(S.map=='land'){ drawPlots(); for(const i of soilIds().concat(hgIds())){ const p=S.plots[i], [x,y]=plotXY(i); if(p.c) L.push([y+4,()=>drawCrop(p,i,x-8,y-8)]); } drawRubs(L);
  } else if(S.map=='lane'){
  } else if(m.room){
    if(S.map=='gh'){ drawPlots(); drawGhTank(L); for(let i=GHF.b;i<GHF.b+GHF.rows*8;i++){ const p=S.plots[i], [x,y]=plotXY(i); if(p.c) L.push([y+4,()=>drawCrop(p,i,x-8,y-8)]); } }
    if(m.keeper){ const k=m.keeper; L.push([k.y,()=>person(k.c,k.x,k.y,3,0,0,'n')]); }
    if(m.guests) for(const g of m.guests) L.push([g.y,()=>person(g.c,g.x,g.y,g.d,0,0,'n')]);
    if(m.cat) L.push([m.cat.y,()=>{ const a=ATLAS.cat; cx.drawImage(img,a[0]+Math.floor(clock*5)%8*48,a[1],48,16,m.cat.x-24,m.cat.y-10,48,16); }]);
    if(m.show){ const l=wares(); m.show.forEach(([x,y],i)=>L.push([y,()=>drawDeco({k:l[i],x:x/T-FURN[l[i]].w/2,y:y/T-FURN[l[i]].h,l:'o'})])); }
    if(m.slots) m.slots.forEach((s,i)=>{ const k=S.shelf[i], n=k?S.inv[k]||0:0; if(k&&n) L.push([s.y-14,()=>{ if(lvOf(k)>1) itSpr(k,s.x,s.y-15); else for(let j=0;j<Math.min(3,n);j++) spr(cx,'i_'+k,s.x-15+j*8,s.y-32); }]); else L.push([s.y-14,()=>label('＋',s.x,s.y-26,'#fff3a8',8)]); });
  } else {
    if(m.mount) drawMountObjs(L);
    if(m.sky) drawSkyObjs(L); if(m.mine||m.mount||m.sky) for(const b of shots) L.push([b.y+10,()=>{ shadow(b.x,b.y+10,4); spr(cx,b.k,b.x-8,b.y-8); }]);
    if(m.arena) drawArena(L,m); else if(m.mine){ L.push([m.start.y-14,()=>S.lift?spr(cx,'lift',m.start.x-16,m.start.y-52):spr(cx,'ladder',m.start.x-8,m.start.y-38)]); if(m.spots.some(s=>s.id=='down')) spr(cx,'hole',m.exit.x-10,m.exit.y-9); if(m.chest) L.push([m.chest.y,()=>spr(cx,'f_chest',m.chest.x-10,m.chest.y-14)]); }
    for(const n of m.nodes) if(vis(n.x,n.y)) L.push([n.y+4,()=>{ const s=n.sh>0?rand(-1.5,1.5):0; const q=ATLAS[n.k]?n.k:'i_'+NODES[n.k].item, A=ATLAS[q]; spr(cx,q, n.x-(A[2]>>1)+s, n.y+7-A[3]); }]);
    for(const e of enemies) if(vis(e.x,e.y)) L.push([e.y,()=>drawEnemy(e)]); drawBossBits(L,m);
  }
  for(const c of customers) if(c.map==S.map&&!drawFly('c'+c.nid,c.c,c.x,c.y,L)) L.push([c.y,()=>{ shadow(c.x,c.y+2,5); person(c.c,c.x,c.y,c.d,c.w,c.mv,'n'); if(c.vip&&!c.say) label('！',c.x,c.y-40,'#34325a',9,'#ffc83c'); if(c.buy) itSpr(c.buy.k,c.x,c.y-26); if(c.inLine&&queue()[0]==c&&!c.say) label('結帳！',c.x,c.y-50+Math.sin(clock*5),'#34325a',7,'#ffc83c'); }]);
  if(net.on) drawPeers(L);
  L.push([S.y,drawPlayer]);
  L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
  for(const p of parts){ cx.fillStyle=p.col; cx.fillRect(p.x,p.y,2,2); }
  drawMagic(); drawWorldFx();
  // 光線
  if(S.map=='forest'){ const g=cx.createLinearGradient(15*T,0,48*T,0); g.addColorStop(0,'rgba(38,40,96,0)'); g.addColorStop(1,'rgba(38,40,96,.38)'); cx.fillStyle=g; cx.fillRect(cam.x-9,cam.y-9,W+18,H+18); }
  if(m.nests) S.hens.forEach((h,i)=>{ const n=m.nests[i]; for(let j=0;j<(S.eggs[i]||0);j++) spr(cx,'i_egg',n.x-10+j*5,n.y-13); });
  if(P.fish) drawFish();
  if(m.fire){ const g=cx.createRadialGradient(m.fire[0],m.fire[1],4,m.fire[0],m.fire[1],90); g.addColorStop(0,`rgba(255,160,60,${.34+Math.sin(clock*9)*.05})`); g.addColorStop(1,'rgba(255,160,60,0)'); cx.fillStyle=g; cx.fillRect(0,0,mw,mh); }
  if(m.mine) drawMine(m,W,H); if(m.mount) mtOverlay(W,H); if(m.sky) skyOverlay(W,H);
  if(S.map=='town'&&fest()) drawFest();
  if(outside()) drawWeather(W,H);
  const f=m.room||m.mine?.5:S.t/DAY_SECONDS;
  if(f<.1){ cx.fillStyle=`rgba(255,190,120,${.22*(1-f/.1)})`; cx.fillRect(cam.x-9,cam.y-9,W+18,H+18); }
  if(f>.7){ const k=(f-.7)/.3; cx.fillStyle=k<.5?`rgba(255,140,60,${k*.36})`:`rgba(${Math.round(255-230*(k-.5)*2)},${Math.round(140-100*(k-.5)*2)},${Math.round(60+40*(k-.5)*2)},${.18+(k-.5)*.5})`; cx.fillRect(cam.x-9,cam.y-9,W+18,H+18); }
  drawAmbient(W,H); drawDecoLight(m,f); if(S.map=='den') label(S.den+'的房間',mw/2,-14,'#fff',9);
  const tag=(n,x,y)=>label(n,x,y,'#fff',7,'#34325acc'); if(S.map=='store'&&!panel&&maps.store.pb){ const m=maps.store; tag('價目表',m.pb.x-2,m.pb.y); tag('整理台',m.till.x+4,m.till.y-52); if(m.kit) tag('廚房',m.kit.x,m.kit.y); }
  if(S.map=='land') landTags(tag);
  if(tillable()){
    const i=target(); if(i>=0&&playing()&&!P.act&&!P.sit&&!P.trac){ const k=plotAction(i).k, a=k=='till'||k=='water'||k=='harvest'?areaOf(k,i):[i]; cx.strokeStyle='#fff'; cx.lineWidth=1; for(const j of a.length?a:[i]) cx.strokeRect(plotXY(j)[0]-7.5,plotXY(j)[1]-7.5,15,15); }
    if(S.map=='farm'&&!panel&&!build){ tag('我的家',DOORS.home.x,8*T-68); tag(S.coop?'雞舍':'空地',21*T+8,S.coop?8*T-68:4.6*T); tag('小鎮 ▶',28*T,6.6*T); tag('◀ 鄰居小路',2.9*T,10.7*T); }
  } else if(S.map=='derby'){ if(!panel) derbyTags(tag);
  } else if(S.map=='beach'){ if(!panel){ tag('賽馬場 ▶',35*T,6.6*T); tag('碼頭',8.5*T,13.4*T); }
  } else if(S.map=='lane'){ if(!panel&&!build) laneTags(tag);
  } else if(S.map=='town'){
    if(f>.72){ cx.globalCompositeOperation='lighter'; for(const [x,y] of LAMPS){ const g=cx.createRadialGradient(x+6,y-48,2,x+6,y-40,52); g.addColorStop(0,'rgba(255,170,90,.26)'); g.addColorStop(1,'rgba(255,150,80,0)'); cx.fillStyle=g; cx.fillRect(x-50,y-96,112,112); } cx.globalCompositeOperation='source-over'; }
    if(!panel){ tag('開拓區 ▼',24*T,21.4*T); tag('家具店',DOORS.wares.x,14*T-68); tag('腳踏車行',BSHOP.x+36,BSHOP.y-74); tag('種子店',DOORS.shop.x,8*T-68); tag('工坊',DOORS.work.x,8*T-68); tag('合力樹',VT.x,VT.y+12); tag('公布欄',BOARD.x+16,BOARD.y-45); for(const p of PROJECTS) S.proj[p.id]?tag(p.name,DOORS[p.id].x,8*T-68):tag('待重建',LOTS[p.id].x+LOTS[p.id].w/2,4.2*T); tag('◀ 農場',2.2*T,6.6*T); tag('森林 ▶',34*T,6.6*T); }
  } else if(S.map=='forest') { label('◀ 小鎮',4.6*T,12.6*T,'#fff',7,'#34325acc'); label('雲頂山 ▲',TRAIL.x,TRAIL.y-46,'#fff',7,'#34325acc'); }
  for(const c of customers) if(c.say&&c.map==S.map) label(c.say,c.x,c.y-36,'#34325a',7,'#fff');
  drawGuide(); drawBuild(W,H);
  for(const q of floats) if(q.map==S.map) { const s=q.t<.12?.6+q.t/.12*.6:q.t<.22?1.2-(q.t-.12)*2:1; cx.globalAlpha=q.t>.85?Math.max(0,(1.1-q.t)/.25):1; label(q.text,q.x,q.y-q.t*18,q.col,(q.size||8)*s); cx.globalAlpha=1; }
  cx.setTransform(1,0,0,1,0,0);
  drawScreenFx(); if(fade) drawFade();
}
function drawFish(){ const f=P.fish, up=biting(), y=f.y+(up?3+Math.sin(clock*30):Math.sin(clock*3)*.8), v=DV[P.dir], tx=S.x+v[0]*20+(P.dir==1||P.dir==3?8:0), ty=S.y-26+(P.dir==3?14:0), k=clamp(f.t/.35,0,1), bx=tx+(f.x-tx)*k, by=ty+(y-ty)*k-Math.sin(k*Math.PI)*22;
  cx.strokeStyle='#a8693a'; cx.lineWidth=1.6; cx.beginPath(); cx.moveTo(S.x+v[0]*5+(P.dir%2?4:0),S.y-9); cx.lineTo(tx,ty); cx.stroke();
  cx.strokeStyle='rgba(255,255,255,.85)'; cx.lineWidth=.6; cx.beginPath(); cx.moveTo(tx,ty); cx.quadraticCurveTo((tx+bx)/2,(ty+by)/2+8,bx,by); cx.stroke();
  if(k>=1){ cx.strokeStyle='rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(f.x,f.y+3,4+(clock*5)%5,2+(clock*2.5)%2.5,0,0,7); cx.stroke(); }
  spr(cx,'bob',Math.round(bx-3),Math.round(by-3)); if(up) label('！',S.x,S.y-40,'#fff',12,'#d9372f'); }
function drawPlayer(){
  if(P.trac) return drawTrac(S.x,S.y,P.dir,P.moving,tracMode,me().c,hopNext());
  if(P.bike) return drawBike(P.bike,me().c,S.x,S.y,P.dir,P.moving);
  if(P.ride) return drawRider(myHorse().c,me().c,S.x,S.y,P.dir,P.moving);
  shadow(S.x,S.y+2,6);
  if(P.roll){ const a=ATLAS['a'+me().c]; P.roll.trail.slice(-6).forEach(([x,y],i)=>{ cx.globalAlpha=.1+i*.07; cx.drawImage(img,a[0]+P.dir*96,a[1],16,32,Math.round(x-8),Math.round(y-26),16,32); }); cx.globalAlpha=1; return actFrame(1); }
  if(P.inv>0&&Math.floor(P.inv*14)%2) return;
  if(drawOdd()) return; if(P.odd?.k=='wingy'){ cx.save(); cx.translate(0,-5-Math.sin(clock*5)*2); drawPlayerBody(); cx.restore(); } else drawPlayerBody();
}
function drawPlayerBody(){
  const sw=()=>{ const v=DV[P.dir], base=Math.atan2(v[1],v[0]), k=1-P.swing/(P.swingD||.28), a=P.spin?base+k*Math.PI*2:base-1.3+k*2.6; cx.save(); cx.translate(S.x,S.y-9); cx.rotate(a); const tl=P.spin?2.6:.9; cx.fillStyle=P.spin?'rgba(255,228,138,.5)':'rgba(255,255,255,.35)'; cx.beginPath(); cx.arc(0,0,P.spin?33:26,-tl,0); cx.arc(0,0,17,0,-tl,true); cx.fill(); cx.rotate(Math.PI/4); spr(cx,P.pick?'pick'+(S.up.pick||0):'sword'+S.up.sword,2,-26); cx.restore(); };
  if(P.cast>0){ const v=DV[P.dir], w=()=>{ cx.save(); cx.translate(S.x+v[0]*9+(P.dir%2?5:0),S.y-14+v[1]*4); cx.rotate((P.dir==2?-1:1)*(.2-P.cast*2)); spr(cx,'wand'+Math.max(1,S.up.wand),-4,-14); cx.restore(); }; if(P.dir==1) w(); actFrame(4); if(P.dir!=1) w(); return; }
  if(P.sit) return seated(me().c,S.x,S.y); if(P.act) return drawWork(P.act); if(P.fish) return actFrame(4);
  if(P.swing>0&&P.dir==1) sw(); if(P.swing>0) actFrame(3+Math.min(2,Math.floor((1-P.swing/(P.swingD||.28))*3))); else person(me().c,S.x,S.y,P.dir,P.walk,P.moving); if(P.swing>0&&P.dir!=1) sw();
}
// 動作格：0-1 蹲下、2 舉高、3-5 揮動
function actFrame(n,d=P.dir){ const a=ATLAS['a'+me().c]; cx.drawImage(img,a[0]+(d*6+n)*16,a[1],16,32,Math.round(S.x-8),Math.round(S.y-28),16,32); }
function drawWork(A){
  const p=clamp(A.t/A.d,0,1), d=P.dir, side=d==0?1:d==2?-1:0;
  if(A.k=='harvest'||A.k=='lift'){
    if(A.k=='lift') A={...A,t:A.t+.26};
    if(A.t<.12) return actFrame(0); if(A.t<.3) return actFrame(1);
    const up=clamp((A.t-.3)/.12,0,1), b=Math.sin(clamp((A.t-.3)/.3,0,1)*Math.PI)*4, k=P.hold;
    cx.save(); cx.translate(S.x,S.y-38-b); cx.globalAlpha=up*.75; cx.fillStyle='#fff3a8'; cx.rotate(clock*1.5); for(let n=0;n<8;n++){ cx.rotate(Math.PI/4); cx.beginPath(); cx.moveTo(-1.5,-10); cx.lineTo(0,-19); cx.lineTo(1.5,-10); cx.fill(); } cx.restore();
    actFrame(2,3); if(k) spr(cx,k.startsWith('ring:')?'r_'+k.slice(5):'i_'+k,Math.round(S.x-(k.startsWith('ring:')?14:8)),Math.round(S.y-28-18*up-b-(k.startsWith('ring:')?8:0))); return;
  }
  if(A.k=='plant'||A.k=='clear') return actFrame(A.k=='plant'?(p<.3?3:p<.8?4:5):p<.25?0:p<.75?1:0);
  const s=A.k=='till'?'hoe'+S.up.hoe:'can'+S.up.can, a=ATLAS[s];
  const tool=()=>{ cx.save();
    if(A.k=='till'){ const q=A.t<.16?0:clamp((A.t-.16)/.08,0,1), rot=-1+q*2.7; // 舉起再揮下
      if(side){ cx.translate(S.x+side*4,S.y-11); cx.scale(side,1); cx.rotate(rot); cx.drawImage(img,a[0],a[1],a[2],a[3],-8,-24,a[2],a[3]); }
      else if(d==3){ cx.translate(S.x+1,S.y-12); cx.scale(1,1-q*2); cx.drawImage(img,a[0],a[1],a[2],a[3],-8,-26,a[2],a[3]); }
      else { cx.translate(S.x+1,S.y-14); cx.scale(1,1-q*.55); cx.drawImage(img,a[0],a[1],a[2],a[3],-8,-27,a[2],a[3]); } }
    else { const q=Math.sin(clamp(p*1.25,0,1)*Math.PI); cx.translate(S.x+(side||(d==3?.2:.2))*9,S.y-11+(d==3?6:d==1?-5:0)); cx.scale(side||1,1); cx.rotate(q*.75); cx.drawImage(img,a[0],a[1],a[2],a[3],-8,-8,a[2],a[3]); }
    cx.restore(); };
  if(d==1) tool(); actFrame(A.k=='till'?(A.t<.16?2:A.t<.24?3:4):4); if(d!=1) tool();
}
function enemySprite(e){
  const a=ATLAS[e.k], E0=ENEMIES[e.k];
  if(e.k=='ghost'){ cx.globalAlpha=.88; cx.drawImage(img,a[0]+(e.d*8+Math.floor(clock*7)%8)*16,a[1],16,48,Math.round(e.x-8),Math.round(e.y-38),16,48); cx.globalAlpha=1; }
  else if(e.k=='mole'){ const j=e.st=='wind'?rand(-1.2,1.2):0, h=e.st=='dash'?0:Math.abs(Math.sin(e.a))*2.5, sq=e.st=='wind'?.85:1; cx.drawImage(img,a[0],a[1],a[2],a[3],e.x-15+j,e.y+3-32*sq-h,30,32*sq); }
  else if(E0.sc){ const s=E0.sc, j=e.st=='wind'||e.st=='cast'?rand(-1.4,1.4):0, h=e.st=='dash'?0:Math.abs(Math.sin(e.a))*2, w=a[2]*s, hh=a[3]*s; cx.drawImage(img,a[0],a[1],a[2],a[3],e.x-w/2+j,e.y+4-hh-h,w,hh); }
  else { const h=8+Math.sin(e.a*2)*3; shadow(e.x,e.y+3,7); cx.drawImage(img,...a,e.x-21,e.y-24-h,42,28); }
}
function drawEnemy(e){
  const E=ENEMIES[e.k], sq=e.sq>0?Math.sin(e.sq/.16*Math.PI)*.2:0; if(sq){ cx.save(); cx.translate(e.x,e.y); cx.scale(1+sq,1-sq); cx.translate(-e.x,-e.y); } enemySprite(e); if(e.hit>0){ cx.globalCompositeOperation='lighter'; enemySprite(e); cx.globalCompositeOperation='source-over'; } if(e.fz>0||e.burn>0) drawStatus(e); if(sq) cx.restore();
  if(E.ai=='boss') return; const mx=e.max||E.hp, w=22, y=e.y-(e.k=='ghost'?42:E.sc?ATLAS[e.k][3]*E.sc+4:36); cx.fillStyle='#34325a'; cx.fillRect(e.x-w/2-1,y-1,w+2,4); cx.fillStyle='#f0413a'; cx.fillRect(e.x-w/2,y,w*Math.max(0,e.hp)/mx,2);
  if(dist(e,S)<90) label(`${Math.max(0,e.hp)}/${mx}`,e.x,y-6,'#fff',6.5);
}
