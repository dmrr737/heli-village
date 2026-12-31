// ===== 合力樹（第 38 版）：全村一起送東西、樹的祝福、五盞章節燈、樹上的星星 =====
const treeNm=k=>k=='crop'?'任何作物':ITEMS[k].name;
// 祝福：每天早上可以換一次，沒換就沿用昨天的。[需要的階數, 名字, 說明, 圖示]
const BLS={harv:[1,'豐收','每次採收多 1 個','i_corn'],fac:[2,'工坊','工廠的製作時間少三成','i_gear'],ore:[3,'礦脈','礦坑每一層多 3 處礦脈','i_copper'],tip:[4,'好客','客人多給一成五的小費','i_cake'],walk:[6,'微風','全村走路快兩成','i_wing']};
const blMax=()=>treeLv()>=7?3:treeLv()>=5?2:1, blOn=()=>Object.values(S.tr?.b||{}).filter(k=>BLS[k]);
function bless(k){ return !!S?.tr?.b&&(S.tr.b[0]==k||S.tr.b[1]==k||S.tr.b[2]==k); }
const blessDay=()=>{ const l=blOn(); return treeLv()<1?'':l.length?`　樹的祝福：${l.map(k=>BLS[k][1]).join('、')}`:'　樹的祝福還沒選'; };
let blSel=null; const blCan=()=>S.tr?.bd!=S.day;
function blPick(k){ if(!blCan()||treeLv()<BLS[k][0]) return; blSel??=blOn(); const i=blSel.indexOf(k); if(i>=0) blSel.splice(i,1); else { if(blSel.length>=blMax()) blSel.shift(); blSel.push(k); } sfx('tick'); redraw(); }
function blSet(){ if(!blSel?.length||!blCan()) return; const b={}; blSel.forEach((k,i)=>b[i]=k); (S.tr??={}).b=b; S.tr.bd=S.day; blSel=null; sfx('grand'); treeB=.6; toast(`今天的祝福：${blOn().map(k=>BLS[k][1]).join('、')}`); save(); hud(); redraw(); }

// ---- 送東西
function treeUp(){ const lv=treeLv(); ((S.tr??={}).st??={})['L'+lv]={d:S.day,t:`合力樹長到第 ${lv} 階`,n:S.cur||''}; S.tr.bd=0; blSel=null; treeGrew(); slabSync(); save(); }
function treeGive(k,src){ const was=treeLv(), l=was+1; if(l>TREE_MAX||!TREE_NEED[l][k]) return; const it=src||k, n=Math.min(treeLeft(l,k),S.inv[it]||0); if(n<1) return sfx('no'); S.inv[it]-=n; const g=(S.tr??={}).g??={}; g[l+'_'+k]=(g[l+'_'+k]||0)+n; sfx('plant'); treeB=.4; if(treeLv()>was){ closePanel(); later(.2,treeUp); } save(); hud(); if(panel) redraw(); }

// ---- 星星：樹長到最大以後，多的微光可以點亮星星，記下當天一起完成的事
const STAR_G=20, STAR_N=99, starL=()=>Object.values(S.tr?.st||{}).filter(q=>q?.t).sort((a,b)=>a.d-b.d);
function starTxt(){ const t=S.today, L=[]; const sold=Object.values(t.sales||{}).reduce((a,v)=>a+(v.n||0),0); if(t.harvest) L.push(`一起收成了 ${t.harvest} 個作物`); if(sold) L.push(`店裡賣出 ${sold} 樣東西`); if(t.orders) L.push(`完成了 ${t.orders} 張點單`); if(t.kills) L.push(`冒險打敗 ${t.kills} 隻怪物`); if(t.gather) L.push(`撿回 ${t.gather} 份材料`); const r=residents().length, f=facAll().length; if(r) L.push(`村裡有 ${r} 位鄰居`); if(f) L.push(`開拓區有 ${f} 座設施`); L.push(S.rain?'下著雨，大家還是來了':`${SEASONS[season()]}天，大家都在`); return L.slice(0,6); }
function starAdd(i){ const t=starTxt()[i]; if(!t||treeLv()<TREE_MAX||(S.glow||0)<STAR_G||starL().length>=STAR_N) return; S.glow-=STAR_G; (S.tr.st??={})[S.day+'_'+Math.random().toString(36).slice(2,7)]={d:S.day,t,n:S.cur||''}; sfx('bell2',12); confetti(30); treeB=.6; save(); hud(); redraw(); }
// 每天一份固定輪流的禮物，不靠運氣
const TGIFT=[['crystal',2],['stard',2],['pearl',1],['fgem',1]]; function treeGift(){ if(treeLv()<TREE_MAX) return; const [k,n]=TGIFT[S.day%4]; addItem(k,n,0); later(.5,()=>{ dropFx(k,VT.x+10,VT.y-36,n); toast(`樹下還有${ITEMS[k].name} ${n} 個`); }); }

// ---- 掛在樹上的東西：完成一章亮一盞燈，每顆星星一個光點
function treeTrim(g,w,h,t){ const lv=treeLv(), ch=S.sm||lv>=4?chNow():0, still=calm;
  if(ch>0||lv>=4) for(let i=0;i<5;i++){ const x=-w*.36+i*w*.72/4, y=-h*.4+Math.sin(i/4*Math.PI)*h*.09+(still?0:Math.sin(t*2+i)*.6), on=i<ch; if(on){ g.globalCompositeOperation='lighter'; g.fillStyle='rgba(255,190,90,.22)'; g.beginPath(); g.arc(x,y+8,9,0,7); g.fill(); g.globalCompositeOperation='source-over'; g.drawImage(img,...ATLAS.lantern,Math.round(x-6),y,12,16); } else g.drawImage(dimLan(),Math.round(x-6),y,12,16); }
  const n=Math.min(45,starL().length); for(let i=0;i<n;i++){ const a=i*2.4, r=Math.sqrt((i+.6)/Math.max(n,14)), x=Math.round(Math.cos(a)*r*w*.36), y=Math.round(-h*.64+Math.sin(a)*r*h*.25), k=still?.8:.55+Math.sin(t*2.3+i*1.7)*.45; const G=lv>4?'#b06a24':'#2f6a44'; g.fillStyle=G; g.fillRect(x-2,y-1,5,3); g.fillRect(x-1,y-2,3,5); g.fillStyle=k>.45?'#ffffff':'#ffe9a0'; g.fillRect(x-1,y,3,1); g.fillRect(x,y-1,1,3); if(k>.85){ g.fillRect(x-2,y,5,1); g.fillRect(x,y-2,1,5); } } }
let dimL=null; function dimLan(){ if(dimL) return dimL; const a=ATLAS.lantern, c=document.createElement('canvas'); c.width=a[2]; c.height=a[3]; const g=c.getContext('2d'); g.drawImage(img,...a,0,0,a[2],a[3]); const d=g.getImageData(0,0,a[2],a[3]), p=d.data; for(let i=0;i<p.length;i+=4){ const v=(p[i]*.3+p[i+1]*.55+p[i+2]*.15)*.62; p[i]=v*.95; p[i+1]=v*.95; p[i+2]=v*1.15; } g.putImageData(d,0,0); return dimL=c; }
{ const r0=reart; reart=function(){ dimL=null; r0(); }; }
paintTrees=function(root){ root.querySelectorAll('canvas[data-tree]').forEach(c=>{ const g=c.getContext('2d'); g.clearRect(0,0,c.width,c.height); g.drawImage(treeArt(treeLv(),season()),0,0); g.save(); g.translate(c.width/2,c.height); treeTrim(g,c.width,c.height,1); g.restore(); }); };
// 傍晚以後，第四階以上的樹會照亮四周
{ const a0=drawDecoLight; drawDecoLight=function(m,f){ a0(m,f); if(S.map!='town'||treeLv()<4||f<.72) return; const lv=treeLv(), r=60+lv*9, y=VT.y-50, G=cx.createRadialGradient(VT.x,y,4,VT.x,y,r); G.addColorStop(0,`rgba(255,214,120,${.1+lv*.012})`); G.addColorStop(1,'rgba(255,214,120,0)'); cx.globalCompositeOperation='lighter'; cx.fillStyle=G; cx.fillRect(VT.x-r,y-r,r*2,r*2); cx.globalCompositeOperation='source-over'; }; }

// ---- 畫面
treePanel=function(){ const lv=treeLv(), q=lv+1, a=treeArt(lv,season()), p=S.poured||0, gw=Math.max(0,S.glow||0), left=q<=TREE_MAX?Math.max(0,TREE_AT[q]-p):0, ch=chNow(), bs=blSel||blOn(), can=blCan(), mx=blMax(), same=blSel&&blSel.join()==blOn().join();
  const need=q<=TREE_MAX?Object.keys(TREE_NEED[q]).map(k=>{ const l=treeLeft(q,k), N=TREE_NEED[q][k]; if(k=='crop'){ const cs=CROP_KEYS.filter(c=>S.inv[c]>0); return `<div class="bgr">${ic('i_carrot',2.2)}<div class="g"><b>任何作物 ${N-l} / ${N}</b>${pbar(N-l,N)}</div>${l?'':'<button disabled>交齊了</button>'}</div>${l?`<div class="btns trc">${cs.map(c=>`<button data-bot="trg:crop:${c}">${ic('i_'+c,1.4)}${ITEMS[c].name} ${Math.min(l,S.inv[c])} 個</button>`).join('')||'<small>倉庫裡沒有單顆的作物</small>'}</div>`:''}`; } const h=S.inv[k]||0; return `<div class="bgr">${gd(k,40)}<div class="g"><b>${ITEMS[k].name} ${N-l} / ${N}</b>${pbar(N-l,N)}</div><button data-bot="trg:${k}" ${l&&h?'':'disabled'}>${l?h?`交 ${Math.min(l,h)} 個`:'倉庫沒有':'交齊了'}</button></div>`; }).join(''):'';
  const S1=starL(), full=lv>=TREE_MAX;
  return wrap('合力樹',`<div class="vt"><canvas data-tree width="${a.width}" height="${a.height}" style="height:${Math.round(Math.max(76,a.height)*1.7)}px;image-rendering:pixelated"></canvas><div><b>第 ${lv} 階　${TREE_NAME[lv]}</b><p>${full?'樹已經長到最大了。多的微光，可以在樹上點亮星星。':TREE_WHY[q]+'。'}</p><p class="sub">${ch?`故事完成 ${ch} 章，樹上亮了 ${ch} 盞燈。`:'故事每完成一章，樹上就會亮一盞燈。'}</p></div></div>
  ${full?'':`<h3>長到第 ${q} 階</h3><div class="bgo"><div class="bgr">${gl(2.4)}<div class="g"><b>微光 ${Math.min(p,TREE_AT[q])} / ${TREE_AT[q]}</b>${pbar(p-TREE_AT[lv],TREE_AT[q]-TREE_AT[lv])}</div><button data-pour ${gw&&p<TREE_AT[TREE_MAX]?'':'disabled'}>${gw?`送 ${Math.min(gw,TREE_AT[TREE_MAX]-p)} 點`:left?'還沒有微光':'夠了'}</button></div>${need}</div><p class="sub">沒有期限，可以分幾次送，兩台電腦都可以。種田、開店、冒險都會得到微光。</p>`}
  <h3>樹的祝福</h3>${lv<1?'<p class="sub">長到第 1 階，就可以選祝福。</p>':`<p class="sub">${can?`全村一起用，可以選 ${mx} 個。每天能換一次，沒有換就沿用。`:'今天已經選好了，明天早上可以再換。'}</p><div class="slots small trs">${Object.entries(BLS).map(([k,[l,n,t,i]])=>{ const op=lv>=l; return `<button class="slot trb ${bs.includes(k)?'on':''} ${op?'':'lock'}" data-bot="blp:${k}" ${op&&can?'':'disabled'}>${ic(i,2.2)}<b>${n}<br><small>${op?t:`第 ${l} 階才有`}</small></b></button>`; }).join('')}</div>${can&&blSel&&blSel.length&&!same?`<button class="big" data-bot="bls">今天就用：${blSel.map(k=>BLS[k][1]).join('、')}</button>`:''}`}
  <h3>樹上的星星　${S1.length} 顆</h3>${full?`<p class="sub">用 ${STAR_G} 點微光點亮一顆，選一件今天一起完成的事寫上去。現在有 ${gw} 點。</p><div class="btns trc">${starTxt().map((t,i)=>`<button data-bot="trs:${i}" ${gw>=STAR_G&&S1.length<STAR_N?'':'disabled'}>${t}</button>`).join('')}</div>`:'<p class="sub">每長一階會亮一顆。長到最大以後，可以自己點亮。</p>'}${S1.length?`<div class="trl">${S1.slice(-12).reverse().map(s=>`<span><b>第 ${s.d} 天</b>${esc(s.t)}${s.n?`<small>${esc(s.n)}</small>`:''}</span>`).join('')}</div>`:''}
  <h3>每一階的變化</h3><ul class="vg">${TREE_GAIN.slice(1).map((t,i)=>{ const l=i+1, bl=Object.values(BLS).find(b=>b[0]==l), tc=treeTech(l); return `<li class="${l<=lv?'ok':''}"><b>第 ${l} 階</b>　${l==6?'':t}${bl?`${l==6?'':'；'}祝福「${bl[1]}」`:''}${tc.length?`；可以研究${tc.map(k=>TECH[k].n).join('、')}`:''}</li>`; }).join('')}</ul>`,`<span class="wal">${gl(1.5)}微光 ${gw}</span>`); };
V.vtree=()=>treePanel();
{ const x0=extraAct; extraAct=function(s){ const [a,k,c]=s.split(':'); if(a=='trg'){ treeGive(k,c); return true; } if(a=='blp'){ blPick(k); return true; } if(a=='bls'){ blSet(); return true; } if(a=='trs'){ starAdd(+k); return true; } return x0(s); }; }
{ const o0=openPanel; openPanel=function(p,...r){ if(p=='vtree') blSel=null; return o0(p,...r); }; }

// ---- 舊存檔換算：已經長到的階段不會倒退。階段的進度也寫進目標
{ const s0=slabSync; slabSync=function(){ if(S&&(!net.on||net.leader)&&!S.tr?.v){ const l=treeOld(), g={}; for(let i=1;i<=l;i++) for(const k in TREE_NEED[i]) g[i+'_'+k]=TREE_NEED[i][k]; S.tr={v:1,g,b:{},bd:0,st:{}}; S.poured=Math.max(S.poured||0,TREE_AT[l]); save(); } s0(); if(!S||net.on&&!net.leader) return; const v=spLeg()>0?Math.max(treeLv(),TREE_FLY):treeLv(); if(v>(S.stat.treeup||0)){ S.stat.treeup=v; checkQuest(); save(); } }; }
