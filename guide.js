// ===== 開拓指南：入口的木牌一步一步帶大家蓋研究所，地上直接畫出要蓋在哪裡 =====
const GLAB=RUINS.findIndex(q=>q[0]=='lab'), GLP=RUINS[GLAB].slice(1), GSIGN={x:22*T+9,y:6*T+12};
const GSRC={wood:'拆廢墟、砍森林的樹',orei:'敲開拓區的石頭、礦坑',silver:'礦坑第 2 層以下',sand:'挖砂車會挖沙',glass:'玻璃窯用沙 3＋木材 1 燒成',gear:'機械工坊用礦石 4＋銀礦 1 做成'};
const facOf=k=>facAll().find(d=>d.k==k), labOn=()=>!!facOf('lab')||(S.furn.lab||0)>0, techAny=()=>Object.keys(S.tech||{}).length>0;
// 六個步驟：k 是要蓋的設施；why 說明為什麼需要
const GSTEP=[
  {t:'清掉荒廢的研究所',pic:'lab',why:'以前這裡就有一間研究所，現在只剩廢墟。把它拆掉，等一下在同一個地方重建。',ok:()=>!!S.rub?.[GLAB]},
  {t:'蓋挖砂車',k:'dredge',why:'挖出沙子。旁邊要有河流或沙地。'},
  {t:'蓋玻璃窯',k:'kiln',why:'把沙子放進去，燒成玻璃。'},
  {t:'蓋機械工坊',k:'gears',why:'用礦石和銀礦，做出機械零件。'},
  {t:'蓋研究所',k:'lab',why:'玻璃和機械零件都湊齊，就能在原地重建。'},
  {t:'完成第一項研究',pic:'lab',why:'走進研究所，選一項想要的科技。',ok:techAny}];
const gDone=i=>{ const G=GSTEP[i]; if(i<5&&(labOn()&&facOf('lab')||techAny())) return true; return G.ok?G.ok():!!facOf(G.k); };
const guideStep=()=>{ if(!S||techAny()) return -1; for(let i=0;i<6;i++) if(!gDone(i)) return i; return -1; };
// 找一塊放得下的地：離入口近、四周留一格走道。研究所優先放在舊址
let gsC={}; function gSite(k){ const key=[k,decoVer,maps.land.rub?.length].join(); if(gsC[k]?.key==key) return gsC[k].v; let v=null; const F=FURN[k], M=maps.land, m0=S.map; if(m0!='land') return null;
  const px0=S.x, py0=S.y; S.x=LGX; S.y=3*T; try{
    if(k=='lab'&&!whyNot(k,...GLP)) v=GLP; else { const c=[]; for(let y=7;y<LH-3;y++) for(let x=2;x<LW-F.w-2;x++) if(x>21||x+F.w<20) c.push([Math.hypot(x+F.w/2-20.5,(y-7)*1.2),x,y]); c.sort((a,b)=>a[0]-b[0]);
      const inLab=(x,y)=>k!='lab'&&x+F.w>GLP[0]-1&&x<GLP[0]+7&&y+F.h>GLP[1]-1&&y<GLP[1]+4, gap=(x,y)=>{ for(let b=y-1;b<=y+F.h;b++) for(let a=x-1;a<=x+F.w;a++) if(M.fo[M.i(a,b)]||M.bt[M.i(a,b)]) return false; return true; };
      let tr=0; const run=need=>{ for(const [,x,y] of c){ if(inLab(x,y)||!gap(x,y)||need&&!canDig({k,x,y})||k=='dredge'&&!need&&[0,1,2].some(i=>whyNot('sand',x+i,y+3))) continue; if(++tr>240) return null; if(!whyNot(k,x,y)) return [x,y]; } return null; }; v=k=='dredge'?run(1)||run(0):run(0); }
  }finally{ S.x=px0; S.y=py0; } gsC[k]={key,v}; return v; }
// 現在要做的事：文字、要去的地方、要蓋的東西
const gLack=k=>{ const F=FURN[k], o=[]; for(const i in F.need||{}) if((S.inv[i]||0)<F.need[i]) o.push([i,F.need[i]-(S.inv[i]||0)]); return o; }, gBuy=k=>S.furn[k]>0||S.coins>=FURN[k].coin&&!gLack(k).length;
const facMid=d=>[(d.x+FURN[d.k].w/2)*T,(d.y+FURN[d.k].h)*T-ATLAS[FURN[d.k].s][3]-4];
function gNowDo(){ const i=guideStep(); if(i<0) return null; const G=GSTEP[i], o={i,t:G.t,k:G.k};
  if(i==0){ const K=RKIND.lab; return {...o,s:'走過去，按空白鍵揮工具拆掉它',at:[(GLP[0]+3)*T,GLP[1]*T-34]}; }
  if(i==5){ const d=facOf('lab'); return {...o,s:'走進研究所，選一項科技',at:d&&facMid(d)}; }
  const p=S.map=='land'?gSite(G.k):null;
  if(G.k=='dredge'&&gBuy('dredge')&&p&&!canDig({k:'dredge',x:p[0],y:p[1]})) return {...o,k:'sand',s:'先在黃色格子鋪沙地，挖砂車才挖得到沙',site:[p[0],p[1]+3],w:3,h:1};
  if(gBuy(G.k)) return {...o,s:'材料齊了，蓋在發亮的格子上',site:p,w:FURN[G.k].w,h:FURN[G.k].h};
  const l=gLack(G.k), a=l[0], src={glass:'kiln',sand:'dredge',gear:'gears'}, chain=q=>{ const d=src[q]&&facOf(src[q]); if(!d) return null; const st=S.mach?.[d.c]; if(Object.values(st?.o||{}).some(n=>n>0)||st?.a) return d; const sub=Object.keys(WANT[d.k]).find(n=>(S.inv[n]||0)<WANT[d.k][n]&&!(st?.i?.[n]>=WANT[d.k][n])); return sub&&chain(sub)||d; }, q=l.find(([n])=>src[n]), d=q&&chain(q[0]);
  return {...o,s:a?'還缺'+l.map(([n,c])=>`${ITEMS[n].name} ${c}`).join('、'):`還差 ${geoYuan(FURN[G.k].coin-S.coins)}`,site:p,w:FURN[G.k].w,h:FURN[G.k].h,at:d&&facMid(d),wait:1}; }
let gnC=null, gnT=-9; const gNow1=()=>{ if(clock-gnT>.4||clock<gnT){ gnT=clock; gnC=gNowDo(); } return gnC; };
// 目標列：在開拓區，或目標就是研究所時，換成現在這一步
const gShow=()=>guideStep()>=0&&(S.map=='land'&&(QUESTS[S.quest]?.at!='land'||QUESTS[S.quest]?.k=='tech')||QUESTS[S.quest]?.k=='tech');
{ const h0=hud; hud=function(){ h0(); if(!started||!gShow()) return; const g=gNowDo(); if(!g) return; const e=$('quest'); e.innerHTML=`<b>研究所 ${g.i+1}/6</b> <span>${g.t}<small class="gqs">${S.map=='land'?g.s:'到小鎮廣場往南走，去開拓區'}</small></span>`; }; }
document.addEventListener('click',e=>{ if(e.target.closest?.('#quest')&&started&&!panel&&!build&&guideStep()>=0&&(S.map=='land'||gShow())) openPanel('lguide'); });
// 其他開拓區目標，也標出適合的位置
const GQ={fac:'field',flour:'mill'};
function gTarget(){ if(gShow()) return gNow1(); const q=QUESTS[S.quest]; if(q?.at!='land') return null; if(q.k=='rub'&&guideStep()==0) return gNow1(); const k=GQ[q.k]; if(!k) return null; const d=facOf(k); if(d) return q.k=='flour'?{at:facMid(d)}:null; const p=gSite(k); return p&&{k,site:p,w:FURN[k].w,h:FURN[k].h}; }
function gGhost(g){ if(!g?.site) return; const [x,y]=g.site, X=x*T, Y=y*T, W=g.w*T, H=g.h*T, u=.5+Math.sin(clock*3)*.5;
  cx.fillStyle=`rgba(255,226,120,${.22+u*.16})`; cx.fillRect(X,Y,W,H); cx.fillStyle='#fff3c0'; const s=Math.floor(clock*6)%6; for(let i=-s;i<W;i+=6){ const a=Math.max(0,i), b=Math.min(W,i+3); if(b>a){ cx.fillRect(X+a,Y,b-a,1); cx.fillRect(X+W-b,Y+H-1,b-a,1); } } for(let i=-s;i<H;i+=6){ const a=Math.max(0,i), b=Math.min(H,i+3); if(b>a){ cx.fillRect(X+W-1,Y+a,1,b-a); cx.fillRect(X,Y+H-b,1,b-a); } }
  if(g.k!='sand'&&!build){ cx.globalAlpha=.38; drawDeco({k:g.k,x,y,l:'o',c:'gg'}); cx.globalAlpha=1; } }
const gName=g=>g.k=='sand'?'這裡鋪沙地':FURN[g.k].name+'蓋這裡';
{ const d0=drawGuide; drawGuide=function(){ if(S.map!='land'||panel||build) return d0(); const g=gTarget(); if(!g) return gShow()?0:d0(); if(g.site) gGhost(g); const p=g.at||g.site&&[(g.site[0]+g.w/2)*T,g.site[1]*T-(g.k=='sand'?4:ATLAS[FURN[g.k].s]?ATLAS[FURN[g.k].s][3]-g.h*T+6:6)]; if(p) mark(p[0],p[1]); gEdge(p); }; }
// 目標在畫面外：畫面邊緣放一個小箭頭指方向
function gEdge(p){ if(!p) return; const W=cv.width/Z, H=cv.height/Z, x=p[0]-cam.x, y=p[1]-cam.y; if(x>14&&x<W-14&&y>30&&y<H-20) return; const X=clamp(x,16,W-16), Y=clamp(y,W<260?120:70,H-(W<260?70:40)), a=Math.round(Math.atan2(y-Y,x-X)/(Math.PI/4))*Math.PI/4, b=Math.round(Math.abs(Math.sin(clock*4))*3);
  cx.save(); cx.translate(Math.round(cam.x+X+Math.cos(a)*b),Math.round(cam.y+Y+Math.sin(a)*b)); cx.rotate(a); for(const [c,o] of [['#34325a',1],['#ffc83c',0]]){ cx.fillStyle=c; for(let i=-6-o;i<=6+o;i++){ const w=7+o-Math.abs(i); cx.fillRect(-4-o,i,w+o*2+2,1); } } cx.restore(); }
{ const b0=drawBuild; drawBuild=function(W,H){ if(build&&S.map=='land'){ const g=gTarget(); if(g?.site&&build.sel==g.k) gGhost(g); } b0(W,H); }; }
// ---- 木牌
{ const b0=buildLand; buildLand=function(){ b0(); gSign(); }; }
function gSign(){ const m=maps.land; if(!m||m.gsg) return; m.gsg=1; m.objs.push({s:'board',x:GSIGN.x-18,y:GSIGN.y-34,f:GSIGN.y}); const b=[GSIGN.x-14,GSIGN.y-7,28,7]; m.boxes.push(b); m.baseBoxes?.push(b); m.spots.push({id:'lguide',t:'看開拓指南',x:GSIGN.x,y:GSIGN.y+8,r:24}); }
{ const n0=landNot; landNot=function(k,a,b){ if(FURN[k].lay!='f'&&(a==21||a==22||a==23)&&(b==5||b==6||b==7)) return '這裡要留給開拓指南'; return n0(k,a,b); }; }
{ const i0=interact; interact=function(id){ if(id=='lguide') return openPanel('lguide'); return i0(id); }; }
// ---- 面板
const gMat=(k,n)=>{ const h=S.inv[k]||0, ok=h>=n; return `<div class="gmt ${ok?'ok':''}" data-src="${k}" role="button" tabindex="0">${ic('i_'+k,1.8)}<b>${ITEMS[k].name}<i>${h}/${n}</i></b>${ok?'':`<small>${GSRC[k]||''}</small>`}</div>`; };
V.lguide=()=>{ const n=guideStep(), g=n<0?null:gNowDo();
  if(!g) return wrap('開拓指南',`<div class="hello"><span class="gpic">${furnPic('lab',76)}</span><p><b>研究所完成了！</b><br>接下來要發展什麼，由你們決定。</p></div><button class="big" data-go="fac">看能蓋哪些設施</button><button class="big alt" data-go="chain">看產業鏈圖</button>`);
  const G=GSTEP[n], F=G.k&&FURN[G.k], have=F&&S.furn[G.k]>0, L=S.map=='land', btn=!L?'':g.wait?'<p class="sub">湊齊以後，回來這裡按一下就能蓋。</p>':`<button class="big" data-bot="gd:go">${n==0?'帶我去看廢墟在哪':n==5?'知道了，去研究所':g.k=='sand'?'先鋪沙地':have?`把${F.name}放下去`:`花 ${geoYuan(F.coin)}，蓋${F.name}`}</button>`;
  return wrap('開拓指南',`<p class="sub">這片荒地可以挖河、蓋工廠。第一個大目標：蓋一間研究所，之後的科技都從那裡來。</p>
  <div class="gnw"><span class="gpic">${furnPic(G.k||G.pic,84)}</span><div class="g"><em>現在做這個</em><h3>${G.t}</h3><p>${G.why}</p>${g.k=='sand'?'<p>先鋪 3 格沙地，不用錢。</p>':''}</div>${F&&!have?`<div class="gms">${Object.entries(F.need).map(([k,c])=>gMat(k,c)).join('')}<div class="gmt ${S.coins>=F.coin?'ok':''}">${ic('i_coin',1.8)}<b><i class="gco">${Math.min(S.coins,F.coin).toLocaleString('en-US')}/${F.coin.toLocaleString('en-US')}</i> 元</b></div></div>`:''}${btn}</div>
  <ol class="gls">${GSTEP.map((q,i)=>`<li class="${gDone(i)?'on':i==n?'now':''}"><i>${gDone(i)?'✓':i+1}</i>${q.t}</li>`).join('')}</ol>`); };
{ const x0=extraAct; extraAct=function(s){ if(s!='gd:go') return x0(s); const g=gNowDo(); if(!g||S.map!='land') return true; const G=GSTEP[g.i]; closePanel(); if(g.site&&g.k!='sand') gAside(g); if(g.i==0||g.i==5||g.wait||!g.site) { if(g.i&&g.i<5&&!g.site) toast('找不到空地，先拆掉一些廢墟吧'); return true; }
  if(g.k!='sand'&&!(S.furn[g.k]>0)){ craft(g.k); save(); } openBuild(); if(!build) return true; build.tab=g.k=='sand'?'geo':'fac'; build.sel=g.k; build.x=g.site[0]; build.y=g.site[1]; build.fx=(g.site[0]+g.w/2)*T; build.fy=(g.site[1]+g.h/2)*T; build.mx=null; hud(); toast(g.k=='sand'?'在發亮的格子上按住，往旁邊拉 3 格':'位置選好了，按空白鍵或再點一下就蓋好'); return true; }; }
// 第一次走進來，自動打開一次
{ const l0=landPanelStep; let w=0; landPanelStep=function(dt){ l0(dt); if(S.map!='land'||panel||build||fade||guideStep()<0||me().lg){ w=0; return; } if($('cheer')?.classList.contains('on')||cheers.length) return; if((w+=dt)<.7) return; w=0; if(S.players[S.cur]) me().lg=1; save(); openPanel('lguide'); }; }
{ const t0=landTags; landTags=function(tag){ t0(tag); if(panel) return; if(!build) tag('開拓指南',GSIGN.x,GSIGN.y-37); const g=build||gShow()||GQ[QUESTS[S.quest]?.k]?gTarget():null; if(g?.site&&(!build||build.sel==g.k)) tag(gName(g),(g.site[0]+g.w/2)*T,(g.site[1]+g.h)*T+11); }; }
if(maps.land) gSign();
// 人剛好站在要蓋的地方：先讓到旁邊
function gAside(g){ const [x,y]=g.site, m=maps.land; if(S.x<x*T-6||S.x>(x+g.w)*T+6||S.y<y*T-4||S.y>(y+g.h)*T+10) return; let b=null,bd=1e9; for(let j=y-2;j<=y+g.h+1;j++) for(let i=x-2;i<=x+g.w+1;i++){ if(i>=x-0&&i<x+g.w&&j>=y&&j<y+g.h||i<1||j<3) continue; const X=i*T+8, Y=j*T+10; if(blocked(m,X,Y)) continue; const d=Math.hypot(X-S.x,Y-S.y); if(d<bd){ bd=d; b=[X,Y]; } } if(b){ S.x=b[0]; S.y=b[1]; } }
