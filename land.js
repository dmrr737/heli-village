// ===== 開拓區：自己挖河、鋪路、蓋設施，用輸送帶連成自動產業鏈 =====
const LW=44, LH=32, LGX=20*T; // 地圖大小、北邊入口的中心
function buildLand(){ const m=maps.land=makeMap(LW,LH), r=rng(57); m.rect(19,0,2,6,m.dirt); m.rect(17,5,6,2,m.dirt); border(m,r); m.objs=m.objs.filter(o=>!(o.f==T+15&&(o.x==18*T||o.x==20*T))); m.rect(18,1,4,1,m.solid,0); m.baseSolid=m.solid.slice(); paint(m,29); }
// ---- 地形：免費、不限量
const terAt=(x,y)=>{ const m=maps[S.map]; return m.tk&&x>=0&&y>=0&&x<m.w&&y<m.h?m.tk[m.i(x,y)]:''; };
// 每格切成 4 個 8×8 小角，依上下左右是不是同一種地形，選素材包裡的角、邊或中間
const NATIVE=['d_tl','d_t','d_tr','d_l','dirt','d_r','d_bl','d_b','d_br']; let sandV='', sandC=null;
function sandSheet(){ const v=curSeason+''; if(sandC&&sandV==v) return sandC; sandV=v; sandC=document.createElement('canvas'); sandC.width=48; sandC.height=48; const x=sandC.getContext('2d',{willReadFrequently:true}), o=document.createElement('canvas'); o.width=o.height=48; const y=o.getContext('2d',{willReadFrequently:true}); NATIVE.forEach((n,i)=>{ x.drawImage(img,...ATLAS[n],i%3*16,(i/3|0)*16,16,16); y.drawImage(raw,...ATLAS[n],i%3*16,(i/3|0)*16,16,16); });
  const A=x.getImageData(0,0,48,48), p=A.data, q=y.getImageData(0,0,48,48).data; for(let i=0;i<p.length;i+=4) if(q[i]>q[i+1]+14){ const l=(q[i]*.3+q[i+1]*.6+q[i+2]*.1-90)/90; p[i]=clamp(196+l*52,0,255); p[i+1]=clamp(152+l*66,0,255); p[i+2]=clamp(86+l*66,0,255); } x.putImageData(A,0,0); return sandC; }
// 泥土和沙地的草邊只留 2 像素，一格寬的小路才不會變成細線
let edgeM=null; function edgeIn(){ if(edgeM) return edgeM; const o=document.createElement('canvas'); o.width=o.height=16; const y=o.getContext('2d',{willReadFrequently:true}), f=(n,ix)=>{ y.clearRect(0,0,16,16); y.drawImage(raw,...ATLAS[n],0,0,16,16); const p=y.getImageData(0,0,16,16).data; for(let i=0;i<16;i++){ let c=0; for(let j=0;j<16;j++){ const q=ix(i,j)*4; if(p[q]>p[q+1]+14) c++; } if(c>7) return i; } return 0; }; const at=(x,y)=>y*16+x;
  return edgeM={t:f('d_t',(i,j)=>at(j,i)),b:f('d_b',(i,j)=>at(j,15-i)),l:f('d_l',(i,j)=>at(i,j)),r:f('d_r',(i,j)=>at(15-i,j))}; }
function terr(c,x,y,d,k){ const n=d?(u,v)=>terAt(d.x+u,d.y+v)==k:()=>false, U=n(0,-1), D=n(0,1), L=n(-1,0), R=n(1,0);
  if(k!='water'){ const E=edgeIn(), sh=k=='sand'?sandSheet():null, put=(i,sx,sy,w,h,X,Y)=>{ if(sh) c.drawImage(sh,i%3*16+sx,(i/3|0)*16+sy,w,h,X,Y,w,h); else { const a=ATLAS[NATIVE[i]]; c.drawImage(img,a[0]+sx,a[1]+sy,w,h,X,Y,w,h); } };
    put(4,0,0,16,16,x,y); const g=v=>Math.max(0,v-2), et=E.t+2-g(E.t), eb=E.b+2-g(E.b), el=E.l+2-g(E.l), er=E.r+2-g(E.r);
    if(!U) put(1,0,g(E.t),16,et,x,y); if(!D) put(7,0,16-g(E.b)-eb,16,eb,x,y+16-eb); if(!L) put(3,g(E.l),U?0:4,el,16-(U?0:4)-(D?0:4),x,y+(U?0:4)); if(!R) put(5,16-g(E.r)-er,U?0:4,er,16-(U?0:4)-(D?0:4),x+16-er,y+(U?0:4));
    for(const [p,q,i,X,Y] of [[U,L,0,0,0],[U,R,2,12,0],[D,L,6,0,12],[D,R,8,12,12]]) if(!p&&!q) put(i,0==X?g(E.l):16-g(E.r)-4,0==Y?g(E.t):16-g(E.b)-4,4,4,x+X,y+Y); return; }
  const a=ATLAS.pond; for(const [u,v,H,V] of [[0,0,L,U],[1,0,R,U],[0,1,L,D],[1,1,R,D]]){ const tx=H?1:u*2, ty=V?1:v*2, X=x+u*8, Y=y+v*8; c.drawImage(img,a[0]+tx*16+u*8,a[1]+ty*16+v*8,8,8,X,Y,8,8);
    if(H&&V&&d&&!n(u?1:-1,v?1:-1)){ const w=3, ox=u?5:0; c.drawImage(img,a[0]+16+u*8+ox,a[1]+v*2*16+v*8,w,8,X+ox,Y,w,8); c.fillStyle='#7fe9f7'; c.fillRect(u?X+4:X+3,v?Y+4:Y,1,v?4:7); } } }
function drawBridge(c,x,y,d){ const wt=(u,v)=>d&&terAt(d.x+u,d.y+v)=='water'&&decoAt(d.x+u,d.y+v,'o')?.k!='bridge', up=d&&(wt(-1,0)+wt(1,0)>wt(0,-1)+wt(0,1)), O='#4a3040', W='#b87b46', L='#e0ac70';
  if(up){ px(c,x+1,y,14,16,O); for(let i=0;i<4;i++){ px(c,x+2,y+i*4,12,3,W); px(c,x+2,y+i*4,12,1,L); } px(c,x,y-2,2,18,O); px(c,x+14,y-2,2,18,O); px(c,x,y-2,1,17,L); px(c,x+14,y-2,1,17,L); }
  else { px(c,x,y+1,16,14,O); for(let i=0;i<4;i++){ px(c,x+i*4,y+2,3,12,W); px(c,x+i*4,y+2,1,12,L); } px(c,x,y-2,16,2,O); px(c,x,y-2,16,1,L); px(c,x,y+13,16,3,O); px(c,x,y+13,16,1,L); } }
const HWD=[[1,0],[0,-1],[-1,0],[0,1]]; // 右、上、左、下
// 帶子由中心往相連的方向伸出去：先畫影子、外框、木邊，最後畫帶面，接起來就是連續的
function beltArms(d){ if(!d||S.map!='land'||!maps.land.fo) return [3,0,3,0]; const m=maps.land, r=HWD.map(([a,b])=>{ const X=d.x+a, Y=d.y+b; if(X<0||Y<0||X>=m.w||Y>=m.h) return 0; return m.bt[m.i(X,Y)]?1:m.fo[m.i(X,Y)]?2:0; }); return r.some(Boolean)?r:[3,0,3,0]; }
function drawBelt(c,x,y,d,t){ const A=d?.A||beltArms(d), v=d?.A?d.V:d?beltDir(d):0, lay=(p,col)=>{ c.fillStyle=col; c.fillRect(x+p,y+p,16-p*2,16-p*2); A.forEach((k,i)=>{ if(!k) return; const e=k==2?6:0; if(i==0) c.fillRect(x+8,y+p,8+e,16-p*2); else if(i==2) c.fillRect(x-e,y+p,8+e,16-p*2); else if(i==1) c.fillRect(x+p,y-e,16-p*2,8+e); else c.fillRect(x+p,y+8,16-p*2,8+e); }); };
  lay(1,'#4a3f55'); lay(2,'#c98d4f'); lay(3,'#8a5a34'); lay(4,'#8d8a9c'); c.fillStyle='#a5a2b3'; const s=v>=0?(t*8)%4:0;
  A.forEach((k,i)=>{ if(!k) return; const [a,b]=HWD[i], e=(k==2?6:0)+8, out=i==v||v<0; for(let u=0;u<e;u+=4){ const w=Math.round(out?u+s:e-1-u-s); if(w<0||w>=e) continue; a?c.fillRect(x+8+a*w-(a<0?1:0),y+5,1,6):c.fillRect(x+5,y+8+b*w-(b<0?1:0),6,1); } }); }
Object.assign(FURN,{
  dirt:{name:'泥土地',w:1,h:1,lay:'f',free:1,land:1,at:'land',d:(c,x,y,d)=>terr(c,x,y,d,'dirt')}, water:{name:'河流',w:1,h:1,lay:'f',free:1,land:1,at:'land',d:(c,x,y,d)=>terr(c,x,y,d,'water')}, sand:{name:'沙地',w:1,h:1,lay:'f',free:1,land:1,at:'land',d:(c,x,y,d)=>terr(c,x,y,d,'sand')},
  bridge:{name:'木橋',fx:'蓋在河流上，就能走過去',w:1,h:1,d:drawBridge,walk:1,land:1,n:3,coin:30,need:{wood:3},at:'land'},
  belt:{name:'輸送帶',fx:'碰到兩座設施，就會自動送貨。也能跨過河流',w:1,h:1,d:drawBelt,walk:1,flat:1,land:1,fac:1,n:8,coin:80,need:{orei:2,wood:1},at:'land'},
  // 設施：R 是配方 [材料, 成品, 數量, 秒數]
  field:{name:'小麥田',s:'wh2',w:3,h:2,coin:800,need:{wood:10},R:[[{},'wheat',1,20]],river:1,fx:'自己會長小麥，四季都能長。靠近河流長得更快'},
  dredge:{name:'挖砂車',s:'b_sand',w:3,h:3,coin:1500,need:{wood:15,orei:15},R:[[{},'sand',1,18]],river:2,fx:'要緊鄰河流或沙地才能挖沙子'},
  mill:{name:'磨坊',s:'b_mill',w:3,h:2,coin:3000,need:{wood:30,orei:20},R:[[{wheat:2},'flour',1,16]],fx:'大風車轉啊轉，把小麥磨成麵粉'},
  kiln:{name:'玻璃窯',s:'b_kiln',w:3,h:2,coin:3000,need:{orei:40},R:[[{sand:3,wood:1},'glass',1,24]],light:[10,-4,34],fx:'用大火把沙子燒成玻璃'},
  fiber:{name:'纖維廠',s:'b_fiber',w:3,h:2,coin:5000,need:{wood:30,orei:20,glass:4},R:[[{wheat:2,water:1},'fiber',2,20]],river:1,fx:'用純水泡軟小麥的莖，抽出纖維。靠近河流做得更快'},
  loom:{name:'織布廠',s:'b_loom',w:3,h:2,coin:7000,need:{wood:40,orei:20,glass:4},R:[[{fiber:3},'cloth',1,24]],fx:'把纖維織成布料'},
  bake:{name:'烘焙坊',s:'b_bake',w:3,h:2,coin:6000,need:{wood:20,orei:40,glass:4},R:[[{flour:2,egg:1,water:1},'bread',2,28]],light:[0,-12,34],fx:'烤出香噴噴的麵包，可以吃也可以賣'},
  juicer:{name:'果汁廠',s:'b_juice',w:3,h:2,coin:8000,need:{wood:20,orei:30,glass:8},R:['berry','apple','peach','orange','strawberry','pineapple','watermelon','tomato','grape','blueberry'].map(k=>[{[k]:3,water:1,glass:1},'bjuice',3,26]),any:'任何水果 3 個、純水 1、玻璃 1',fx:'把水果榨成汁，裝進玻璃瓶'},
  gears:{name:'機械工坊',s:'b_gear',w:3,h:2,coin:9000,need:{wood:30,orei:50,glass:4},R:[[{orei:4,silver:1},'gear',1,30]],fx:'打造機械零件，高級設施都要用'},
  lumber:{name:'林場',s:'b_lumber',w:4,h:2,coin:3500,need:{orei:15,wood:10},R:[[{},'wood',1,22]],fx:'種樹、砍樹再補種，一直都有木材'},
  hennery:{name:'養雞場',s:'b_hen',w:3,h:2,coin:4500,need:{wood:40,orei:10},R:[[{wheat:2},'egg',1,24]],fx:'餵小麥，母雞就會下蛋'},
  purif:{name:'淨水廠',s:'b_purif',w:4,h:2,coin:10000,need:{glass:8,gear:3,sand:20,wood:20},R:[[{sand:2,wood:1},'water',1,26]],river:3,fx:'抽河水，用沙子和木炭過濾成純水。要緊鄰河流'},
  tailor:{name:'服飾工坊',s:'b_tailor',w:3,h:2,coin:12000,need:{wood:30,gear:2,glass:6},R:[[{cloth:2},'shirt',1,32]],fx:'把布料裁縫成衣服，能賣很好的價錢'},
  lab:{name:'研究所',s:'b_lab',w:6,h:2,coin:15000,need:{glass:12,gear:2,wood:40,orei:40},max:1,use:'lab',ut:'進行研究',fx:'拿產品來研究新科技，讓整個開拓區更有效率'},
  out:{name:'出貨站',s:'b_out',w:2,h:1,coin:1200,need:{wood:15,orei:5},max:12,fx:'選一種倉庫裡的東西，從輸送帶送出去'},
  into:{name:'收貨站',s:'b_in',w:3,h:2,coin:1200,need:{wood:15,orei:5},max:12,fx:'輸送帶送來的東西，會自動收進倉庫'},
  wind:{name:'風力發電機',s:'b_wind',w:1,h:1,coin:12000,need:{gear:4,cloth:2,wood:20},fx:'發電 10，給機器人和少數用電的設施。也讓周圍 6 格內的設施變快'},
  alch:{name:'煉金工坊',s:'b_alch',w:5,h:2,coin:25000,need:{glass:10,gear:4,cloth:4,orei:30},max:1,req:'alch',use:'alch',ut:'走進煉金工坊',light:[-6,8,30],fx:'自己磨材料、煉藥水。每天有客人帶著困擾上門'},
  glass:{name:'溫室',s:'b_gh',w:7,h:4,coin:40000,need:{glass:20,gear:6,cloth:6,water:20},max:1,use:'gh',ut:'走進溫室',fx:'裡面四季都能種任何作物，用純水澆灌'},
});
const FACS=['out','into','field','lumber','dredge','mill','hennery','kiln','purif','fiber','loom','tailor','bake','juicer','gears','lab','alch','wind','glass'];
for(const k of FACS) Object.assign(FURN[k],{fac:1,land:1,at:'land',n:1},FURN[k].use||k=='wind'?{}:{use:'mach',ut:FURN[k].name});
const tabOf=k=>{ const F=FURN[k]; return F.fac?'fac':F.lay=='f'||k=='bridge'?'geo':'deco'; }, TABS=[['geo','地形'],['fac','設施'],['deco','擺設']];
const decoMax=()=>S.map=='land'?1300:DECO_MAX, facAll=()=>maps.land?.fac||[], facN=k=>k=='soil'?soilN():facAll().filter(d=>d.k==k).length+(S.furn[k]||0), ghAt=()=>facAll().find(d=>d.k=='glass');
// 開拓區專用的規則；回傳不能放的原因
function landNot(k,a,b){ const F=FURN[k], m=maps.land, f=m.tk[m.i(a,b)], ru=m.rg?.[m.i(a,b)]; if(ru) return `先把${RKIND[RUINS[ru-1][0]][4]}清掉`; if(f=='soil'){ if(F.lay!='f') return '這裡是農地'; if(k!='soil'&&soilBusy(a,b)) return '作物還沒收成'; } if(k=='soil'&&decoAt(a,b,'o')) return '先把上面的東西收起來'; if(a>=18&&a<=21&&b<=5&&(k=='water'||F.lay!='f'&&!F.walk)) return '這裡是入口，要留給大家走';
  if(F.lay!='f'){ if(k=='bridge'&&f!='water') return '木橋要蓋在河流上'; if(f=='water'&&k!='bridge'&&k!='belt') return '河流上只能蓋木橋和輸送帶'; }
  else if(f&&f!=k&&(f=='water'||k=='water')&&decoAt(a,b,'o')) return '先把上面的東西收起來'; return ''; }
const swapOK=(F,k,o)=>F.lay=='f'&&F.w==1&&F.h==1&&o.k!=k&&FURN[o.k].w==1&&FURN[o.k].h==1; // 地面可以直接換材質
function landRefresh(m){ m.tk=new Array(m.w*m.h).fill(''); m.fo=new Uint8Array(m.w*m.h); m.bt=new Uint8Array(m.w*m.h); m.solid.set(m.baseSolid); m.fac=[]; for(const d of m.deco){ if(d.l=='f') m.tk[m.i(d.x,d.y)]=d.k; if(d.k=='water') m.solid[m.i(d.x,d.y)]=1; if(d.k=='belt') m.bt[m.i(d.x,d.y)]=1; else if(FURN[d.k].fac){ m.fac.push(d); if(d.k!='wind'&&d.k!='glass') for(let y=0;y<FURN[d.k].h;y++) for(let x=0;x<FURN[d.k].w;x++) m.fo[m.i(d.x+x,d.y+y)]=1; } } for(const d of m.deco) if(d.k=='bridge') m.solid[m.i(d.x,d.y)]=0;
  rubRefresh(m); soilFix(m); m.floorV=-1; const g=m.fac.find(d=>d.k=='glass'); DOORS.gh={map:'land',x:g?(g.x+3.5)*T:LGX,y:g?(g.y+4)*T:3*T}; }
// 設施四周只要有一格走得到就能使用；溫室要從正門進去
const facFront=d=>{ const F=FURN[d.k], o=[]; if(d.k=='glass') return [[d.x+3,d.y+4]]; for(let x=d.x;x<d.x+F.w;x++) o.push([x,d.y-1],[x,d.y+F.h]); for(let y=d.y;y<d.y+F.h;y++) o.push([d.x-1,y],[d.x+F.w,y]); return o; };
function landReach(m,box,put){ const flood=()=>{ const s=new Uint8Array(m.w*m.h), q=[[19,3]]; s[m.i(19,3)]=1; while(q.length){ const [x,y]=q.pop(); for(const [a,b] of DV){ const X=x+a,Y=y+b; if(X<0||Y<0||X>=m.w||Y>=m.h||s[m.i(X,Y)]||blocked(m,X*T+8,Y*T+8)) continue; s[m.i(X,Y)]=1; q.push([X,Y]); } } return s; };
  if(m.rv!=decoVer){ m.rv=decoVer; m.rs=flood(); } const old=m.boxes; m.boxes=old.concat([box]); const now=flood(); m.boxes=old; const ok=(l,s)=>l.some(([x,y])=>x>=0&&y>=0&&x<m.w&&y<m.h&&s[m.i(x,y)]); return m.fac.filter(d=>d.k!='wind').map(facFront).concat([[[Math.floor(S.x/T),Math.floor(S.y/T)]]]).filter(l=>ok(l,m.rs)).every(l=>ok(l,now))&&(!put||ok(facFront(put),now)); }
const facSpot=d=>{ const F=FURN[d.k], ks=Object.entries(S.mach?.[d.c]?.o||{}).filter(([,n])=>n>0); return {id:'use-'+d.c,t:ks.length?'收'+ks.map(([k,n])=>` ${n} 個${ITEMS[k].name}`).join('、'):F.use=='alch'?F.ut:'使用'+F.name,x:clamp(S.x,d.x*T,(d.x+F.w)*T),y:clamp(S.y,d.y*T,(d.y+F.h)*T+2),r:12}; };

// ---- 自動生產。S.mach[格子]={i:{材料},o:{成品},a:開始時間,s:秒數,q:配方,f:出貨品項,k:保留數量}；由領頭的電腦每秒推進一次
// 科技：研究所用產品換，研究好就永久有效，兩台電腦共用
const TECH={
  speed:{n:'精密齒輪',i:'i_gear',t:'所有設施都快 15%',coin:8000,need:{gear:4,bread:8}},
  store:{n:'大型儲物槽',i:'i_glass',t:'每座設施能存放的成品，從 20 個變成 50 個',coin:5000,need:{glass:10,wood:40}},
  wheat:{n:'優良麥種',i:'i_wheat',t:'小麥田每次收成 2 個小麥',coin:9000,need:{flour:15,water:10}},
  pack:{n:'省料包裝',i:'i_bjuice',t:'麵包和瓶裝果汁，每次多做 1 個',coin:12000,need:{bjuice:12,bread:12}},
  blade:{n:'加長葉片',i:'i_cloth',t:'風力發電機的範圍，從 6 格變成 9 格',coin:14000,need:{cloth:8,gear:4}},
  alch:{n:'煉金術',i:'i_dust',t:'可以蓋煉金工坊：磨材料、看古地圖、煉藥水，賣給客人或自己喝',coin:15000,need:{glass:12,herb:6,dust:10}},
  drip:{n:'節水滴灌',i:'i_water',t:'溫室裡 1 瓶純水能澆的次數，從 4 次變成 8 次',coin:16000,need:{shirt:3,glass:10,gear:3}} };
const tech=k=>!!S.tech?.[k], outMax=()=>tech('store')?50:20, windR=()=>tech('blade')?9.5:6.5, tankPer=()=>tech('drip')?8:4, extra=R=>R[1]=='wheat'&&tech('wheat')||(R[1]=='bread'||R[1]=='bjuice')&&tech('pack')?1:0;
const M0=c=>{ S.mach??={}; const st=S.mach[c]??={}; st.i??={}; st.o??={}; st.a??=0; return st; }, sumOf=o=>Object.values(o||{}).reduce((a,n)=>a+Math.max(0,n),0);
const near4=(d,fn)=>{ const F=FURN[d.k]; for(let x=d.x;x<d.x+F.w;x++) if(fn(x,d.y-1)||fn(x,d.y+F.h)) return true; for(let y=d.y;y<d.y+F.h;y++) if(fn(d.x-1,y)||fn(d.x+F.w,y)) return true; return false; };
const landTk=(x,y)=>x>=0&&y>=0&&x<LW&&y<LH?maps.land.tk[y*LW+x]:'', byRiver=d=>near4(d,(x,y)=>landTk(x,y)=='water'), canDig=d=>byRiver(d)||near4(d,(x,y)=>landTk(x,y)=='sand');
const mid=d=>[d.x+FURN[d.k].w/2,d.y+FURN[d.k].h/2], windy=d=>facAll().some(w=>{ if(w.k!='wind') return false; const [a,b]=mid(w),[x,y]=mid(d); return Math.hypot(a-x,b-y)<=windR(); });
const facSpeed=d=>(tech('speed')?.85:1)*(bless('fac')?.7:1)*(FLS[flOf(d.k)]||1)*(windy(d)?.6:1)*(FURN[d.k].river==1&&byRiver(d)?.65:1)*(d.k=='sweet'?1/pwRate():1)*(d.k=='field'&&beeHit(d)?.8:1)*(d.k=='bee'?beeSec(d)/BEE_S:1), wantOf=k=>{ const w={}; for(const [need] of FURN[k].R||[]) for(const i in need) w[i]=Math.max(w[i]||0,need[i]); return w; }, WANT={}; for(const k of FACS) WANT[k]=wantOf(k);
// 一座設施會做很多種東西時（FURN.sel），只收「現在選的那一種」的材料。S.mach[c].rc = 要做的成品
const SELW={}, wantD=d=>FURN[d.k].sel?SELW[S.mach?.[d.c]?.rc]||{}:WANT[d.k];
const canRun=d=>{ const r=FURN[d.k].river; return r==2?canDig(d):r==3?byRiver(d):true; };
function machStep(d,t){ const F=FURN[d.k]; if(d.k=='bottle') return bottleStep(d,t); if(!F.R) return; const st=M0(d.c); let from=t;
  if(st.a){ if(t-st.a<st.s) return; const R=F.R[st.q||0]; const got=R[2]+extra(R); st.o[R[1]]=(st.o[R[1]]||0)+got; from=Math.max(t-3,st.a+st.s); st.a=0; bump('made',got); if(R[1]=='flour'||R[1]=='shirt') bump(R[1]); }
  if(sumOf(st.o)>=outMax()||!canRun(d)) return; const q=F.R.findIndex(([need,o])=>(!F.sel||o==st.rc)&&Object.entries(need).every(([k,n])=>(st.i[k]||0)>=n)); if(q<0) return; for(const k in F.R[q][0]) st.i[k]-=F.R[q][0][k]; st.q=q; st.a=Math.round(from*10)/10; st.s=Math.round(F.R[q][3]*facSpeed(d)*10)/10; }
// 輸送帶網路：相連的輸送帶算同一條線，碰到的設施都接在上面
let netV=-1, NETS=[]; function nets(){ if(netV==decoVer) return NETS; netV=decoVer; NETS=[]; const m=maps.land, id={}, belts=(m.deco||[]).filter(d=>d.k=='belt'); const has=new Set(belts.map(d=>d.x+'_'+d.y));
  for(const b of belts){ const k0=b.x+'_'+b.y; if(id[k0]!==undefined) continue; const N={cells:new Set([k0]),fac:[]}, q=[[b.x,b.y]]; id[k0]=NETS.length; while(q.length){ const [x,y]=q.pop(); for(const [a,c] of HWD){ const k=(x+a)+'_'+(y+c); if(has.has(k)&&id[k]===undefined){ id[k]=NETS.length; N.cells.add(k); q.push([x+a,y+c]); } } } NETS.push(N); }
  for(const N of NETS) N.fac=facAll().filter(d=>d.k!='wind'&&d.k!='glass'&&near4(d,(x,y)=>N.cells.has(x+'_'+y))); return NETS; }
const supply=d=>{ const st=S.mach?.[d.c]; if(!st) return []; if(d.k=='out') return st.f&&(S.inv[st.f]||0)>(st.k||0)?[st.f]:[]; return Object.keys(st.o||{}).filter(k=>st.o[k]>0); };
let turnN=0; const TURN={}; // 材料不夠分時，輪流送給每一座，誰最久沒收到就先給誰
function shipTo(N,src,item){ let b=null, bn=1e9; for(const d of N.fac){ if(d==src||!wantD(d)?.[item]) continue; const have=S.mach?.[d.c]?.i?.[item]||0, cap=wantD(d)[item]*3; const w=TURN[d.c+item]||0; if(have<cap&&w<bn){ b=d; bn=w; } } if(b||src.k=='out') return b; if(N.fac.some(d=>d!=src&&wantD(d)?.[item])&&N.fac.every(d=>d.k!='into')) return null; return N.fac.find(d=>d.k=='into')||null; }
function moveGoods(){ for(const N of nets()) for(const src of N.fac) for(const item of supply(src)) for(let n=0;n<2;n++){ const st=S.mach[src.c]; if(src.k=='out'?!((S.inv[item]||0)>(st.k||0)):!(st.o[item]>0)) break; const d=shipTo(N,src,item); if(!d) break; if(src.k=='out') S.inv[item]--; else st.o[item]--; if(d.k=='into'){ addItem(item,1,0); const w=M0(d.c); w.n=(w.n||0)+1; } else { const w=M0(d.c); w.i[item]=(w.i[item]||0)+1; TURN[d.c+item]=++turnN; } if(!S.stat.link) bump('link'); } }
let indT=0; function indTick(t){ for(const d of facAll()) machStep(d,t); moveGoods(); }
function indStep(dt){ if((indT+=dt)<1) return; indT=0; if(net.on&&!net.leader||!facAll().length) return; indTick(nowT()); }
function indSkip(){ if(!facAll().length) return; for(let t=nowT(), e=(S.day+1)*DAY_SECONDS;t<e;t+=1) indTick(t); } // 睡覺跳過的時間，工廠照常運轉
function facBack(d){ const st=S.mach?.[d.c]; if(!st) return; let n=0; const give=o=>{ for(const k in o||{}) if(o[k]>0){ addItem(k,o[k],0); n+=o[k]; } }; give(st.i); give(st.o); if(st.a) give(FURN[d.k].R?.[st.q||0]?.[0]); delete S.mach[d.c]; if(n) toast(`裡面的 ${n} 樣東西已放回倉庫`); }

// ---- 送貨動畫：每一條「來源到目的地」的路線，由各自的電腦推算，不用連線傳輸
let flowK='', FLOW=[], BDIR={};
function flows(){ const k=decoVer+'|'+facAll().filter(d=>d.k=='out'||FURN[d.k].sel).map(d=>S.mach?.[d.c]?.f||S.mach?.[d.c]?.rc||'').join(); if(k==flowK) return FLOW; flowK=k; FLOW=[]; BDIR={};
  for(const N of nets()) for(const s of N.fac){ const items=s.k=='out'?[S.mach?.[s.c]?.f].filter(Boolean):FURN[s.k].sel?[S.mach?.[s.c]?.rc].filter(Boolean):[...new Set((FURN[s.k].R||[]).map(r=>r[1]))]; for(const it of items){ let to=N.fac.filter(d=>d!=s&&wantD(d)?.[it]); if(!to.length&&s.k!='out') to=N.fac.filter(d=>d.k=='into').slice(0,1); for(const d of to){ const p=beltPath(N,s,d); if(!p) continue; FLOW.push({s,d,it,p}); p.forEach(([x,y],i)=>{ const n=p[i+1]||edgeOf(d,x,y); BDIR[x+'_'+y]??=HWD.findIndex(([a,b])=>a==Math.sign(n[0]-x)&&b==Math.sign(n[1]-y)); }); } } } return FLOW; }
const edgeOf=(d,x,y)=>{ const F=FURN[d.k]; return [clamp(x,d.x,d.x+F.w-1),clamp(y,d.y,d.y+F.h-1)]; };
const touch4=(d,x,y)=>{ const [a,b]=edgeOf(d,x,y); return Math.abs(a-x)+Math.abs(b-y)==1; };
function beltPath(N,s,d){ const q=[], from={}; for(const k of N.cells){ const [x,y]=k.split('_').map(Number); if(touch4(s,x,y)){ from[k]=null; q.push([x,y]); } } for(let i=0;i<q.length;i++){ const [x,y]=q[i]; if(touch4(d,x,y)){ const out=[]; let k=x+'_'+y; while(k){ out.unshift(k.split('_').map(Number)); k=from[k]; } return out; } for(const [a,b] of HWD){ const k=(x+a)+'_'+(y+b); if(N.cells.has(k)&&!(k in from)){ from[k]=x+'_'+y; q.push([x+a,y+b]); } } } return null; }
const beltDir=d=>{ if(S.map!='land') return 0; flows(); return BDIR[d.x+'_'+d.y]??-1; };
const flowOn=f=>{ const st=S.mach?.[f.s.c]; if(!st) return false; if(f.d.k!='into'){ const w=S.mach?.[f.d.c]; if((w?.i?.[f.it]||0)>=(wantD(f.d)[f.it]||0)*3&&!w?.a) return false; } return f.s.k=='out'?(S.inv[f.it]||0)>(st.k||0):st.a>0||st.o?.[f.it]>0; };
function drawFlow(){ for(const f of flows()){ if(!flowOn(f)) continue; const e=edgeOf(f.d,...f.p[f.p.length-1]), P2=[edgeOf(f.s,...f.p[0]),...f.p,e], len=P2.length-1, gap=3.2, off=(clock*1.7)%gap; for(let u=off;u<len;u+=gap){ const i=Math.floor(u), k=u-i, [x,y]=P2[i], [a,b]=P2[i+1], X=(x+(a-x)*k)*T+8, Y=(y+(b-y)*k)*T+8; if(u<.5||u>len-.5||X<cam.x-10||X>cam.x+cv.width/Z+10||Y<cam.y-10||Y>cam.y+cv.height/Z+10) continue; cx.fillStyle='rgba(30,28,60,.35)'; cx.fillRect(X-4,Y+3,8,2); cx.drawImage(img,...ATLAS['i_'+f.it],X-6,Y-8+Math.sin(clock*14+u)*.4,12,12); } } }
// ---- 畫面
const inView=d=>{ const F=FURN[d.k]; return (d.x+F.w)*T>cam.x-20&&d.x*T<cam.x+cv.width/Z+20&&(d.y+F.h)*T>cam.y-10&&d.y*T<cam.y+cv.height/Z+130; };
function landFloor(m){ if(m.floorV!=decoVer){ m.floorV=decoVer; const c=m.floorC??=document.createElement('canvas'); c.width=m.w*T; c.height=m.h*T; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; for(const d of m.deco) if(d.l=='f') drawDeco(d,x); m.wat=m.deco.filter(d=>d.k=='water'); }
  cx.drawImage(m.floorC,0,0); cx.fillStyle='rgba(235,250,255,.75)'; for(const d of m.wat){ const h=(d.x*7+d.y*13)%9; if(h>2||!inView(d)) continue; const u=(clock*.5+h*.33+d.x*.21)%1; cx.fillRect(d.x*T+3+h*2+u*4,d.y*T+7+h*2,Math.sin(u*Math.PI)*6,1); } for(const d of m.deco) if(d.k=='belt'&&inView(d)) drawDeco(d); drawFlow(); }
// 風車和風力發電機是動畫圖，切成一格一格
const cut=(k,from,n)=>{ const a=ATLAS[from]; ATLAS[k]=[a[0],a[1],a[2]/n,a[3]]; }; cut('b_mill','b_millA',4); cut('b_wind','b_windA',8);
function drawWheat(d,c,x,y,g){ for(let i=0;i<6;i++){ const X=x+i%3*16, Y=y+(i/3|0)*16; c.fillStyle='#8a5a2c'; c.beginPath(); c.roundRect(X+.5,Y+.5,15,15,3); c.fill(); c.fillStyle='#6f4522'; for(let k=0;k<3;k++) c.fillRect(X+2,Y+4+k*4,12,1); }
  const a=ATLAS['wh'+g]; for(let i=0;i<6;i++){ const X=x+i%3*16+8, Y=y+(i/3|0)*16+14, l=d.c&&!calm?Math.sin(clock*1.7+d.x+i%3*.7)*.07:0; c.save(); c.translate(X,Y); c.transform(1,0,-l,1,0,0); c.drawImage(img,...a,-a[2]/2,3-a[3],a[2],a[3]); c.restore(); } }
function drawFac(d,c,x,y){ const F=FURN[d.k], st=S.mach?.[d.c], live=S.map=='land'&&d.c, run=live&&st?.a>0; if(d.k=='field'){ const u=run?(nowT()-st.a)/st.s:0; return drawWheat(d,c,x,y,!live||st?.o?.wheat>0||u>.8?2:u>.35?1:0); }
  const a=ATLAS[F.s], fr=d.k=='wind'?(live?Math.floor(clock*9+d.x)%8:0):d.k=='mill'?(run?Math.floor(clock*8)%4:0):0, X=x+Math.round((F.w*T-a[2])/2)+(d.k=='out'?2:0), jig=run&&d.k=='dredge'&&!calm&&Math.sin(clock*18)>.2?-1:0, Y=y+F.h*T-a[3]+jig; c.drawImage(img,a[0]+fr*a[2],a[1],a[2],a[3],X,Y,a[2],a[3]);
  if(!run) return; const ch={bake:[31,4],kiln:[31,4],sweet:[45,4],spfac:[66,2]}[d.k]; if(ch) for(let i=0;i<4;i++){ const u=(clock*.4+i/4)%1; c.fillStyle=`rgba(250,246,240,${.65*(1-u)})`; c.beginPath(); c.arc(X+ch[0]+Math.sin(u*5+i)*3,Y+ch[1]-u*22,1.6+u*4,0,7); c.fill(); }
  if(d.k=='kiln'){ c.fillStyle=`rgba(255,214,90,${.25+Math.sin(clock*11)*.2})`; c.fillRect(X+16,Y+43,8,9); } if(d.k=='hennery'){ const a=ATLAS.hen0, u=Math.sin(clock*.8+d.x)*9, w=Math.abs(Math.cos(clock*.8+d.x))>.35?Math.floor(clock*7)%2:2, f=Math.cos(clock*.8+d.x)<0?-1:1; c.save(); c.translate(Math.round(X+20+u),Y+a[3]*0+F.h*T+18); c.scale(f,1); c.drawImage(img,a[0]+w*16,a[1],16,16,-8,-14,16,16); c.restore(); } if(d.k=='dredge') for(let i=0;i<3;i++){ const u=(clock*.9+i/3)%1; px(c,X+8+i*12,Y+88-Math.sin(u*Math.PI)*8,2,2,'#efd49a'); } }
for(const k of FACS) FURN[k].fd=drawFac;
function machTags(){ if(panel||build) return; for(const d of facAll()){ if(!inView(d)) continue; const F=FURN[d.k], st=S.mach?.[d.c], x=(d.x+(d.k=='ranch'?1.5:F.w/2))*T, near=Math.hypot(x-S.x,(d.y+F.h)*T-S.y)<46, h=d.k=='pad'?112:d.k=='ranch'?102:d.k=='train'?84:d.k=='field'?34:d.k=='wind'?66:ATLAS[F.s][3], y=(d.y+F.h)*T-h-6;
  if(d.k=='out'){ if(st?.f){ cx.drawImage(img,...ATLAS['i_'+st.f],x-8,(d.y+1)*T-26,12,12); } else if(near) label('還沒選要送什麼',x,y-2,'#34325a',7,'#ffc83c'); continue; } if(d.k=='into'||!F.R){ if(near) label(F.name,x,y-(d.k=='wind'?8:2),'#fff',7,'#34325acc'); continue; }
  if(st?.a>0){ const u=clamp((nowT()-st.a)/st.s,0,1); cx.fillStyle='#34325a'; cx.fillRect(x-12,y+3,24,4); cx.fillStyle=windy(d)?'#7fe0ff':'#8df07a'; cx.fillRect(x-11,y+4,22*u,2); }
  const o=Object.entries(st?.o||{}).find(([,n])=>n>0); if(o){ const by=y-9+Math.sin(clock*3+d.x)*1.2, full=sumOf(st.o)>=outMax(); cx.fillStyle='#34325a'; cx.beginPath(); cx.roundRect(x-17,by-8,34,17,6); cx.fill(); cx.fillStyle=full?'#ffe48a':'#fff'; cx.beginPath(); cx.roundRect(x-15.5,by-6.5,31,14,5); cx.fill(); cx.drawImage(img,...ATLAS['i_'+o[0]],x-13,by-6,13,13); label('×'+o[1],x+7,by+1,'#34325a',8,'#0000'); }
  else if(near&&!(st?.a>0)) label(lackTxt(d)||F.name,x,y-4,'#34325a',7,'#ffc83c'); } }
function lackTxt(d){ const F=FURN[d.k], st=S.mach?.[d.c]; if(!canRun(d)) return F.river==3?'要緊鄰河流':'要緊鄰河流或沙地'; if(d.k=='sweet'){ const l=[['flour','麵粉'],['egg','雞蛋']].filter(([k])=>!(st?.i?.[k]>=2)).map(q=>q[1]); if(!FRUIT.some(k=>st?.i?.[k]>=2)&&!(st?.i?.honey>=2)) l.push('水果或蜂蜜'); return l.length?'缺'+l.join('、'):''; } if(F.sel) return selLack(d); if(F.any) return Object.keys(st?.i||{}).some(k=>st.i[k]>0)?'材料還不夠':'等待水果、純水、玻璃'; const l=Object.entries(F.R[0][0]).filter(([k,n])=>(st?.i?.[k]||0)<n).map(([k])=>ITEMS[k].name); return l.length?'缺'+l.join('、'):''; }
let landTags=tag=>{ if(panel) return; tag('小鎮 ▲',LGX,3.2*T); if(!build) machTags(); };

// ---- 使用設施
let machAt=''; const machD=()=>facAll().find(d=>d.c==machAt);
function machUse(c){ machAt=c; const d=machD(); if(!d) return; const st=M0(c), ks=Object.keys(st.o).filter(k=>st.o[k]>0); if(ks.length) return machTake(d); openPanel('mach'); }
function machTake(d){ const st=M0(d.c), x=(d.x+FURN[d.k].w/2)*T, y=(d.y+1)*T; let all=0; for(const k of Object.keys(st.o)){ const n=st.o[k]; if(!(n>0)) continue; st.o[k]=0; all+=n; liftUp(k,n); for(let i=0;i<Math.min(n,8);i++) later(i*.05,()=>{ dropFx(k,x+rand(-10,10),y); sfx('get',i); }); } if(all){ burst(x,y,'#ffe48a',14); ringFx(x,y,'#fff3a8',28); bump('take',all); } save(); hud(); }
function machLoad(k,n){ const d=machD(); if(!d) return; const st=M0(d.c), room=wantD(d)[k]*6-(st.i[k]||0); n=Math.min(n,S.inv[k]||0,room); if(n<1) return sfx('no'); S.inv[k]-=n; st.i[k]=(st.i[k]||0)+n; sfx('plant'); if(!net.on||net.leader) machStep(d,nowT()); save(); hud(); if(!panel) return; const y=sc().scrollTop; draw(); sc().scrollTop=y; }
const recT=(F,small)=>F.R&&!F.sel?`<small class="rcp">${F.any?F.any:Object.entries(F.R[0][0]).map(([k,n])=>`<span class="srct" data-src="${k}">${ic('i_'+k,1.2)}${ITEMS[k].name} ${n}</span>`).join('＋')||'不用材料'}　→　${ic('i_'+F.R[0][1],1.2)}<b>${ITEMS[F.R[0][1]].name} ${F.R[0][2]}</b>（${F.R[0][3]} 秒）</small>`:'';
const machPanel=()=>{ const d=machD(); if(!d) return wrap('設施','<p class="empty">這座設施已經被收起來了。</p>'); const F=FURN[d.k], st=M0(d.c);
  if(d.k=='out'){ const ks=Object.keys(ITEMS).filter(k=>S.inv[k]>0||k==st.f), used=new Set(Object.values(WANT).flatMap(w=>Object.keys(w))), a=ks.filter(k=>used.has(k)); return wrap('出貨站',`<p class="sub">選一種東西，它會從倉庫沿著輸送帶送到需要的設施。</p><h3>要送什麼？</h3><div class="slots small">${a.map(k=>`<button class="slot ${st.f==k?'on':''}" data-mf="${k}">${ic('i_'+k,2.4)}<b>${ITEMS[k].name}<br>${S.inv[k]||0} 個</b></button>`).join('')||'<p class="empty">倉庫裡還沒有設施用得到的材料。</p>'}${st.f?'<button class="slot" data-mf=""><b>先不要送</b></button>':''}</div><h3>倉庫至少保留幾個？</h3><div class="btns seg">${[0,5,20,50].map(n=>`<button data-mk="${n}" class="${(st.k||0)==n?'on':''}">${n?n+' 個':'全部送'}</button>`).join('')}</div>`); }
  if(d.k=='into') return wrap('收貨站',`<div class="row">${ic('b_in',2)}<div class="g"><b>已經收進 ${st.n||0} 樣東西</b><small>輸送帶上沒有設施要用的成品，會送到這裡，再放進倉庫</small></div></div>`);
  const w=WANT[d.k], left=st.a?Math.max(1,Math.ceil(st.s-(nowT()-st.a))):0, tip=[windy(d)?'風力發電機供電中，速度變快':'',F.river==1&&byRiver(d)?'靠近河流，速度變快':''].filter(Boolean).join('。'), ks=Object.keys(w).filter(k=>!F.any||S.inv[k]>0||st.i[k]>0);
  return wrap(F.name,`<div class="row">${ic(F.s,1.4)}<div class="g"><b>${st.a?`製作中，再 ${left} 秒`:lackTxt(d)||'準備好了'}</b>${recT(F)}${tip?`<small class="ok">${tip}</small>`:''}</div></div>${Object.keys(w).length?`<h3>放入材料</h3>${ks.map(k=>{ const have=S.inv[k]||0, room=w[k]*6-(st.i[k]||0); return row(`<span data-src="${k}">${ic('i_'+k,2)}</span>`,`<span class="srct" data-src="${k}">${ITEMS[k].name}</span>`,`機器裡 ${st.i[k]||0} 個，倉庫 ${have} 個`,[w[k],w[k]*3].map(n=>`<button data-ml="${k},${n}" ${have<1||room<1?'disabled':''}><b>放 ${n} 個</b></button>`).join('')); }).join('')}`:''}<p class="sub">${Object.keys(w).length?'想要自動化，就用輸送帶把上一站和這裡連起來。':'不用照顧它，過一陣子再來收，或接上輸送帶自動送走。'}</p>`); };
// 研究所、產業鏈圖
let chainBack='fac'; let labPanel=()=>{ const n=Object.keys(TECH).filter(tech).length; return wrap('研究所',`<p class="sub">研究需要用掉產品。先研究哪一項，由你們決定。已完成 ${n}/${Object.keys(TECH).length} 項。</p>${Object.entries(TECH).map(([k,X])=>{ const on=tech(k), ok=S.coins>=X.coin&&has(X.need); return `<div class="row ${on?'off':''}">${ic(X.i,2.4)}<div class="g"><b>${X.n}</b><small>${X.t}</small>${on?'':`<div>${needs(X.need)}</div>`}</div><div class="btns"><button data-tech="${k}" ${ok&&!on?'':'disabled'}><b>${on?'完成了':'研究'}</b>${on?'':X.coin+' 元'}</button></div></div>`; }).join('')}`,wallet()); };
function doTech(k){ const X=TECH[k]; if(!X||tech(k)||S.coins<X.coin||!has(X.need)) return; spend(X.need); S.coins-=X.coin; S.today.invest+=X.coin; S.tech??={}; S.tech[k]=1; bump('tech'); if(k=='alch') bump('alchtech'); decoVer++; const d=facAll().find(d=>d.k=='lab'); closePanel(); if(d) for(let i=0;i<4;i++) later(i*.13,()=>{ const x=(d.x+5)*T,y=(d.y+1)*T-20; ringFx(x,y,['#fff','#8ff0d8','#ffe48a','#9ad0ff'][i],24+i*16); burst(x+rand(-16,16),y+rand(-12,12),'#bfe8ff',12); }); cheer({big:1,tag:'研究完成！',icon:ic(X.i,X.i=='i_quarry'?1.3:4),title:X.n,sub:X.t}); save(); hud(); }
const CHAIN=[['原料','field','lumber','dredge','bee'],['第一次加工','mill','hennery','kiln','purif','fiber','gears'],['第二次加工','loom','bake','juicer','sweet'],['第三次加工','tailor']];
const chainPanel=()=>wrap('產業鏈圖',`<p class="sub">亮起來的是已經蓋好的設施。上一欄的成品，可以當作下一欄的材料。</p><div class="chain">${CHAIN.map(([t,...ks])=>`<section><h3>${t}</h3>${ks.map(k=>{ const F=FURN[k], n=facAll().filter(d=>d.k==k).length, R=F.R[0]; return `<div class="cn ${n?'on':''}"><b>${F.name}${n>1?` ×${n}`:''}</b><span>${k=='sweet'?ic('i_flour',1.4)+ic('i_egg',1.4)+ic('i_apple',1.4)+'<small>各 2</small>':F.any?'<small>水果</small>'+ic('i_apple',1.4)+ic('i_water',1.4)+ic('i_glass',1.4):Object.entries(R[0]).map(([i,q])=>ic('i_'+i,1.4)+(q>1?`<small>${q}</small>`:'')).join('')||'<small>不用材料</small>'}</span><i class="ar">▼</i><span class="o">${ic('i_'+R[1],2)}<small>${ITEMS[R[1]].name}</small></span></div>`; }).join('')}</section>`).join('')}${tech('ship')?spChain():''}</div><div class="foot"><button class="big alt" data-go="fac">去建造設施</button></div>`);
const facPanel=()=>wrap('建造設施',`<p class="sub">點一下材料，就會告訴你怎麼拿到。做好的設施可以隨時收回，不會不見。</p><button class="big alt" data-go="chain">看產業鏈圖</button>${['belt',...FACS].filter(k=>!['obs','pad','spfac'].includes(k)||tech(FURN[k].req)).map(k=>{ const F=FURN[k], ok=S.coins>=F.coin&&has(F.need)&&!(F.req&&!tech(F.req)), mx=F.max&&facN(k)>=F.max; return `<div class="row"><span class="fpw">${furnPic(k,50)}</span><div class="g"><b>${F.name}</b><small>${F.fx}</small>${recT(F)}${S.furn[k]?`<small>倉庫有 ${S.furn[k]} 個</small>`:''}<div>${needs(F.need)}</div></div><div class="btns"><button data-craft="${k}" ${ok&&!mx?'':'disabled'}><b>${mx?'已經有了':F.req&&!tech(F.req)?F.req=='astro'?'先拼好星圖':F.req=='ship'?'先完成第二章':'先研究'+TECH[F.req].n:`做 ${F.n} 個`}</b>${F.coin} 元</button></div></div>`; }).join('')}`,wallet());
document.addEventListener('click',e=>{ const b=e.target.closest?.('button'); if(!b||b.disabled) return; const D=b.dataset; if('ml' in D){ const [k,n]=D.ml.split(','); machLoad(k,+n); }
  if('mf' in D||'mk' in D){ const st=M0(machAt); if('mf' in D) st.f=D.mf; else st.k=+D.mk; sfx('tick'); save(); draw(); }
  if('btab' in D&&build){ build.tab=D.btab; build.mv=0; build.sel=tray()[0]||''; sfx('tick'); hud(); } if('bmv' in D&&build) moveTool();
  if('tank' in D) tankFill(+D.tank); if('tech' in D) doTech(D.tech); });
function moveTool(){ if(!build) return; build.mv=1; build.sel=''; sfx('tick'); hud(); }
let machT=0; function landPanelStep(dt){ if(panel!='mach'&&panel!='tank') return; if((machT+=dt)<1) return; machT=0; const y=sc().scrollTop; draw(); sc().scrollTop=y; }

// ===== 溫室：四季都能種，水箱只收純水 =====
const TANK_MAX=60, ghU=()=>Math.max(0,S.gh?.u||0);
function buildGh(m){ const W=m.w*T, H=m.h*T, c=m.ground.getContext('2d'); for(let y=2;y<m.h;y++) for(let x=0;x<m.w;x++){ px(c,x*T,y*T,16,16,(x+y)%2?'#e6e2d4':'#dbd6c6'); px(c,x*T,y*T,16,1,'#f3f0e6'); }
  px(c,0,0,W,34,'#bfeef0'); for(let x=0;x<W;x+=24){ px(c,x,0,2,34,'#fff'); px(c,x+2,0,1,34,'#9db4c8'); c.fillStyle='rgba(255,255,255,.55)'; for(let i=0;i<9;i++) c.fillRect(x+14-i,6+i*2,2,2); } px(c,0,14,W,2,'#fff'); px(c,0,28,W,6,'#b87b46'); px(c,0,28,W,1,'#e0ac70'); c.fillStyle='rgba(40,36,80,.18)'; c.fillRect(0,34,W,3);
  spr(c,'f_mat',W/2-16,H-13); px(c,GHF.x*T-3,GHF.y*T-3,GHF.w*T+6,GHF.rows*T+6,'#7c4727'); px(c,GHF.x*T-3,GHF.y*T-3,GHF.w*T+6,1,'#e0ac70'); px(c,GHF.x*T,GHF.y*T,GHF.w*T,GHF.rows*T,'#b98452');
  m.tank={x:11.2*T,y:4*T+8}; m.boxes.push([m.tank.x,m.tank.y-10,24,11]); m.spots.push({id:'tank',t:'加純水',x:m.tank.x+12,y:m.tank.y+8,r:24}); for(const x of [8,W-22]) m.objs.push({s:'f_plant',x,y:H-44,f:H-20}); }
function drawGhTank(L){ const {x,y}=maps.gh.tank, u=ghU()/TANK_MAX; L.push([y,()=>{ px(cx,x-1,y-40,26,41,'#34325a'); px(cx,x,y-39,24,39,'#c7d0de'); px(cx,x+3,y-34,18,28,'#3b5a7c'); const h=Math.round(26*u); px(cx,x+4,y-7-h,16,h,'#6fc8f4'); if(h) px(cx,x+4,y-7-h,16,1,'#e8faff'); px(cx,x+5,y-32,2,22,'rgba(255,255,255,.5)'); px(cx,x+2,y-5,20,3,ghU()?'#7fe0b0':Math.sin(clock*6)>0?'#ff6a5a':'#8f3a3a'); px(cx,x-1,y-42,26,3,'#fff'); if(!panel) label(ghU()?'純水水箱':'水箱空了',x+12,y-48,ghU()?'#fff':'#34325a',7,ghU()?'#34325acc':'#ffc83c'); }]); }
const enterGh=()=>{ if(ghAt()) enter('gh'); };
const tankPanel=()=>{ const have=S.inv.water||0, u=ghU(), room=Math.floor((TANK_MAX-u)/tankPer()); return wrap('純水水箱',`<div class="row">${ic('i_water',3)}<div class="g"><b>還能澆 ${u} 次</b>${pbar(u,TANK_MAX)}<small>1 瓶純水可以澆 ${tankPer()} 次，作物每長大一段會喝 1 次</small></div></div><div class="foot">${[1,5].map(n=>`<button class="big ${n>1?'alt':''}" data-tank="${n}" ${have<1||room<1?'disabled':''}>加 ${n} 瓶</button>`).join('')}</div><p class="sub">倉庫有 ${have} 瓶純水。在溫室裡，任何季節的種子都能種；其他季節的種子到種子店買。</p>`); };
function tankFill(n){ n=Math.min(n,S.inv.water||0,Math.floor((TANK_MAX-ghU())/tankPer())); if(n<1) return; S.inv.water-=n; S.gh??={}; S.gh.u=ghU()+n*tankPer(); sfx('water'); bump('tank',n); save(); hud(); if(panel) draw(); }
