// ===== 魔法杖、料理鍋、料理效果 =====
// ---- 料理效果：個人的存在 S.buf，全村共用的（賣價、折扣）存在 S.fx，記的是結束時間
const FXN={speed:['走路加快',90],harvest:['採收幸運',90],fish:['釣魚幸運',90],guard:['受傷減半',75],magic:['魔力湧出',75],hide:['怪物看不見你',25],sell:['賣價多兩成',90,1],buy:['購物打 8 折',90,1]};
const nowT=()=>S.day*DAY_SECONDS+S.t, fxEnd=k=>(FXN[k][2]?S.fx:S.buf)?.[k]||0, fxOn=k=>fxEnd(k)>nowT(), disc=p=>fxOn('buy')?Math.max(1,Math.round(p*.8)):p, boost=p=>fxOn('sell')?Math.max(p+1,Math.round(p*1.2)):p;
function addFx(k,s=FXN[k][1]){ const o=FXN[k][2]?S.fx:S.buf; o[k]=Math.max(nowT()+s,Math.min(nowT()+s*2,(o[k]||0)>nowT()?o[k]+s*.5:0)); }
const fxSec=(I,f)=>Math.round(FXN[f][1]*(I.q?1.5:1)), fxText=k=>{ const I=ITEMS[k], l=[]; if(I.heal) l.push(`體力 +${I.heal}`); if(I.buff) l.push(`攻擊力 +8（${I.buff} 秒）`); for(const f of I.fx||[]) l.push(`${FXN[f][0]}（${fxSec(I,f)} 秒${FXN[f][2]?'，全村有效':''}）`); if(I.odd) l.push(I.odd); return l.join('、'); };
function applyFood(k,part){ const I=ITEMS[k]; S.hp=Math.min(maxHp(),S.hp+Math.round((I.heal||0)*(part?.5:1))); if(I.buff) P.buff=Math.max(P.buff,part?20:I.buff); for(const f of I.fx||[]) addFx(f,fxSec(I,f)*(part?.35:1));
  if(k=='goo') P.odd={k,t:12}; if(k=='twig'){ P.odd={k,t:20}; addFx('hide',20); } if(k=='rocky'){ P.odd={k,t:40}; addFx('guard',40); } if(k=='wingy'){ P.odd={k,t:40}; addFx('speed',40); }
  float(S.map,S.x,S.y-26,I.kind=='odd'?pick(['唔……','這是什麼味道！','嗝！']):`吃了${I.name}`,'#b8ffb0'); ringFx(S.x,S.y-10,I.kind=='odd'?'#b08acb':'#b8ffb0',26); sfx(I.kind=='odd'?'odd':'get'); }
function eatOne(k){ if(!(S.inv[k]>0)) return; S.inv[k]--; applyFood(k); bump('eat'); save(); hud(); }
const edibles=()=>Object.keys(ITEMS).filter(k=>S.inv[k]>0&&(ITEMS[k].kind=='food'||ITEMS[k].kind=='odd'));
const fxNow=()=>[...Object.keys(FXN).filter(fxOn).map(k=>[FXN[k][0],fxEnd(k)-nowT()]),...(P.buff>0?[['攻擊提升',P.buff]]:[])];
function fxHud(){ const e=$('fxc'), l=fxNow(), h=l.map(([n,t])=>`<span>${n} ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}</span>`).join(''); if(e.dataset.h!=h){ e.dataset.h=h; e.innerHTML=h; e.hidden=!h; } }
const mealPanel=()=>{ const l=edibles(); return wrap('餐盒',(fxNow().length?`<p class="sub">現在的效果：${fxNow().map(x=>x[0]).join('、')}</p>`:'')+(l.map(k=>row(ic('i_'+k,3),`${ITEMS[k].name} ×${S.inv[k]}`,fxText(k),`<button data-eatk="${k}"><b>吃</b></button>`)).join('')||'<p class="empty">還沒有料理。回家用鍋子煮看看吧。</p>')); };

// ---- 料理鍋
const MATS=new Set(['wood','orei','wing','dust','silver','crystal','can','boot','diaper','chip']), STONE=['orei','silver','crystal'], SWEET=['berry','strawberry','sugar','apple','peach','orange'];
let pot=[], cook=null, hush=false, cookQ=false;
const potKinds=()=>Object.keys(ITEMS).filter(k=>(S.inv[k]||0)>0&&!['food','odd'].includes(ITEMS[k].kind)&&k!='puffer'&&k!='pearl'&&!['flour','glass','gear','sand','fiber','cloth','wheat','shirt','fert','honey'].includes(k)&&ITEMS[k].kind!='pack'&&!EXPL_NEW.includes(k));
const tally=l=>l.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{});
function cookResult(l){ const w=l.filter(k=>k=='water').length; if(w){ const o=l.filter(k=>k!='water'); if(!o.length) return {k:'goo',n:1}; const r=cookResult(o); return w==1&&r.r?{k:r.k+'Q',n:1,r:r.r}:{...r,n:1}; } const c=tally(l), ks=Object.keys(c), r=RECIPES.find(r=>Object.keys(r.need).length==ks.length&&ks.every(k=>r.need[k]==c[k])); if(r) return {k:r.out,n:1,r};
  const all=f=>l.every(f), some=f=>l.some(f), n=l.length>=4?2:1; if(all(k=>MATS.has(k))) return {k:all(k=>k=='wood')?'twig':all(k=>k=='wing'||k=='dust')?'wingy':all(k=>STONE.includes(k))?'rocky':'goo',n:1};
  if(some(k=>MATS.has(k))||all(k=>k=='sugar')) return {k:'goo',n:1}; if(some(k=>ITEMS[k].kind=='fish')) return {k:'fishstew',n}; if(all(k=>SWEET.includes(k))) return {k:'sweets',n}; return {k:'stir',n}; }
const known=k=>{ if(ITEMS[k].q) k=ITEMS[k].root; const r=RECIPES.find(r=>r.out==k); return r?recipeOpen(r):!!S.rec?.[k]; };
const qRec=r=>cookQ?{...r,out:r.out+'Q',need:{...r.need,water:1}}:r;
const cookPanel=()=>{ pot=pot.filter((k,i)=>pot.slice(0,i+1).filter(x=>x==k).length<=(S.inv[k]||0)); const res=pot.length>1?cookResult(pot):null, left=tally(pot);
  return wrap('廚房',`<div class="pot">${[0,1,2,3,4].map(i=>pot[i]?`<button class="slot" data-unpot="${i}" aria-label="拿出${ITEMS[pot[i]].name}">${ic('i_'+pot[i],2.5)}</button>`:'<div class="slot none"></div>').join('')}<button class="big" data-boil ${res?'':'disabled'}>${res?known(res.k)?`煮${ITEMS[res.k].name}`:'煮煮看！':'放 2 到 5 樣'}</button></div>
  <h3>放進鍋子</h3><div class="slots small">${potKinds().map(k=>{ const n=(S.inv[k]||0)-(left[k]||0); return `<button class="slot" data-pot="${k}" ${n<1||pot.length>4?'disabled':''}>${ic('i_'+k,2.5)}<b>${ITEMS[k].name} ${n}</b></button>`; }).join('')||'<p class="empty">倉庫裡沒有材料。</p>'}</div>
  <h3>會做的料理</h3>${S.inv.water>0||S.seen.water||cookQ?`<button class="big alt qbtn ${cookQ?'on':''}" data-ckq aria-pressed="${cookQ}">${ic('i_water',1.5)} ${cookQ?'正在煮特級料理（每份加 1 瓶純水）':`改煮特級料理（有 ${S.inv.water||0} 瓶純水）`}</button>`:''}${RECIPES.map((r0,i)=>[qRec(r0),i]).map(([r,i])=>recipeOpen(RECIPES[i])?`<div class="row">${ic('i_'+r.out,cookQ?2.4:3)}<div class="g"><b>${ITEMS[r.out].name}</b><small>${fxText(r.out)}。${cookQ?`行情 ${ITEMS[r.out].base} 元（一般 ${ITEMS[RECIPES[i].out].base} 元）。`:''}已有 ${S.inv[r.out]||0} 份</small><div>${needs(r.need)}</div></div><div class="btns">${(S.up.pot?[1,4,8]:S.shop?[1,4]:[1]).map(n=>`<button data-cook="${i},${n}" ${has(Object.fromEntries(Object.entries(r.need).map(([k,v])=>[k,v*n])))?'':'disabled'}><b>煮 ${n} 份</b></button>`).join('')}</div></div>`:'').join('')}
  <h3>還沒發現的食譜</h3>${RECIPES.filter(r=>!recipeOpen(r)).map(r=>`<div class="row"><span class="unk">${ic('i_'+r.out,2)}</span><div class="g"><small>${r.hint||(r.folk?`${FOLK[r.folk].name}會做這道菜，變成好朋友就會教你。`:'把店面做大一點，就會學到。')}</small></div></div>`).join('')||'<p class="sub">全部都發現了，你是大廚師！</p>'}`); };
function startCook(list,out,n,need){ if(cook||!has(need)) return; const r=RECIPES.find(r=>r.out==out), cost=Object.entries(need).reduce((a,[k,v])=>a+(S.cost[k]||0)*v,0)/n; const fresh=!known(out); spend(need); pot=[]; cook={list,out,n,cost,fresh,r,t:0,hits:0,rd:0,res:[],...cookRound(0),wait:.55,fin:0,song:8,need}; panel='cooking'; draw(); $('modal').classList.add('on'); $('modal').classList.remove('low'); cookSong('loop'); hud(); }
// 沒看完動畫就離開，料理也會確實做好
function serve(){ const c=cook; if(!c||c.done) return; c.done=1; hush=true; addItem(c.out,c.n,c.cost); hush=false; bump('cook',c.n); S.rec=S.rec||{}; S.rec[ITEMS[c.out].q?ITEMS[c.out].root:c.out]=1; if(ITEMS[c.out].q) bump('premium',c.n); if(c.fresh) glowUp(1,S.x,S.y-40); c.perfect=c.hits>=CK.length; if(c.perfect) applyFood(c.out,true); save(); hud(); }
function endCook(show){ if(!cook) return; const full=cook.fin>=BEAT*2; serve(); if(!full) stopSong(); // 演奏到最後才讓完成和弦響完
  if(show){ panel='cooked'; draw(); if(cook.perfect||cook.fresh) confetti(50); } else cook=null; }
const cookedPanel=()=>{ const c=cook, I=ITEMS[c.out], again=has(c.need); return `<div class="done"><span class="ray"></span>${ic('i_'+c.out,7)}<small>${I.kind=='odd'?'煮出了……奇怪的東西':c.fresh?'發現新料理！微光 +1':I.q?'特級料理完成！':'完成！'}</small><b>${I.name}${c.n>1?` ×${c.n}`:''}</b><p>${NOTES[c.out]||(I.q?'用純水煮的，味道特別清楚。':'')}</p><p class="fxl">${fxText(c.out)}</p>${c.perfect?'<p class="fxl hot">火候完美！香味讓你先嚐了一口，效果提前發動</p>':''}</div><div class="foot"><button class="big" data-close>收下</button><button class="big alt" data-eatc>現在就吃</button>${again?'<button class="big alt" data-again>再煮一次</button>':''}</div>`; };
const cookingPanel=()=>`<div class="ck"><canvas id="ckc" width="600" height="472"></canvas><p class="sub">指針走到綠色區間時，按空白鍵或點畫面。沒停準也沒關係，料理一樣會完成</p><div class="foot"><button class="big alt" data-skipck>略過</button></div></div>`;
// 三回合：w 綠色區間寬度、v 指針速度（每秒走幾條橫桿），越後面越窄越快。要調難度改這裡
const BEAT=.36, CK=[{t:'切菜',w:.3,v:.7},{t:'翻炒',w:.24,v:.9},{t:'起鍋',w:.18,v:1.1}], CKTRIP=2;
const cookRound=i=>({x:0,dir:1,trip:0,z:.34+Math.random()*(.94-.34-CK[i].w/2)});
const cookIn=c=>Math.abs(c.x-c.z)<=CK[c.rd].w/2;
function cookNext(c,r){ c.res.push(r); c.wait=r?.55:.75; c.nx=1; }
function cookTap(){ const c=cook; if(!c||c.done||c.fin||c.wait>0) return; const d=c.x-c.z, best=Math.abs(d)<=CK[c.rd].w*.17;
  if(cookIn(c)){ c.hits++; c.pop=1; c.msg=best?'完美！':'剛剛好！'; sfx(best?'win':'spark',[0,5,9][c.hits-1]||9); cookNext(c,best?2:1); } else { c.miss=.3; c.msg=d*c.dir<0?'早了一點':'晚了一點'; sfx('tick',-12); cookNext(c,0); } }
function cookStep(dt){ const c=cook; if(!c||c.done||panel!='cooking') return; c.t+=dt; if(c.pop>0) c.pop-=dt*3; if(c.miss>0) c.miss-=dt;
  if(c.fin){ c.fin+=dt; drawCook(c); if(c.fin>=BEAT*2+.12) endCook(true); return; }
  if(c.t/BEAT>c.song-.6){ cookSong('loop',c.song*BEAT-c.t); c.song+=8; } // 還沒煮完就接著演奏
  if(c.wait>0){ c.wait-=dt; if(c.wait<=0&&c.nx){ c.nx=0; c.msg=''; if(c.rd+1>=CK.length){ c.fin=.001; stopSong(); cookSong(ITEMS[c.out].kind=='odd'?'odd':'end'); } else { c.rd++; Object.assign(c,cookRound(c.rd)); c.wait=.3; } } }
  else { c.x+=c.dir*CK[c.rd].v*dt; if(c.x>=1){ c.x=2-c.x; c.dir=-1; } else if(c.x<=0){ c.x=-c.x; c.dir=1; if(++c.trip>=CKTRIP){ c.x=0; c.msg='下次按按看'; cookNext(c,0); } } }
  drawCook(c); }
// ---- 烹飪畫面：圖在 cook.png（cookart.py 產生），食材用手繪圖，火焰和蒸氣即時畫
const ckImg={}; { const v=document.querySelector('script[src*="magic.js"]')?.getAttribute('src').split('?')[1]||''; for(const n of ['cook','goods','items']){ ckImg[n]=new Image(); ckImg[n].src=n+'.png?'+v; } }
const ckReady=i=>i.complete&&i.naturalWidth>0;
function ckArt(x,n,X,Y,r=0,sx=1,sy=1){ const a=CKA[n], i=ckImg.cook; if(!ckReady(i)) return; x.save(); x.translate(X,Y); if(r) x.rotate(r); x.scale(sx,sy); x.drawImage(i,a[0],a[1],a[2],a[3],-a[4],-a[5],a[2]/2,a[3]/2); x.restore(); }
// cut：0 完整，大於 0 是切成 4 片後分開的程度
function ckFood(x,k,X,Y,s,r=0,cut=0,sy=1){ const g=GD_ORDER.indexOf(k), q=IT_IX['i_'+k], im=g>=0?ckImg.goods:ckImg.items; if(!ckReady(im)||g<0&&q===undefined) return; const C=g>=0?144:96, z=g>=0?1.36:1, w=C/z, o=(C-w)/2, sx0=(g>=0?g*C:q%12*C)+o, sy0=(g>=0?0:(q/12|0)*C)+o;
  x.save(); x.translate(X,Y); x.rotate(r); x.scale(1,sy); if(!cut) x.drawImage(im,sx0,sy0,w,w,-s/2,-s/2,s,s); else for(let i=0;i<4;i++){ x.save(); x.translate((i-1.5)*cut*5,Math.abs(i-1.5)*cut*1.5); x.rotate((i-1.5)*cut*.16); x.drawImage(im,sx0+w*i/4,sy0,w/4,w,-s/2+s*i/4,-s/2,s/4,s); x.restore(); } x.restore(); }
function ckTongue(x,X,Y,w,h,sw){ x.beginPath(); x.moveTo(X-w/2,Y); x.bezierCurveTo(X-w*.72,Y-h*.36,X-w*.1+sw*.4,Y-h*.52,X+sw,Y-h); x.bezierCurveTo(X+w*.2+sw*.5,Y-h*.6,X+w*.74,Y-h*.34,X+w/2,Y); x.quadraticCurveTo(X,Y+w*.3,X-w/2,Y); x.closePath(); }
function ckFire(x,X,Y,W,t,pw,front){ const n=front?5:7, T=[]; for(let i=0;i<n;i++){ const u=(i/(n-1)-.5)*2, a=t*9+i*1.9; T.push([X+u*W/2,W/n*1.55,(front?15:29)*pw*(1-.22*Math.abs(u))*(1+.2*Math.sin(a)+.13*Math.sin(a*2.3+i)),Math.sin(t*6.5+i*2.4)*3.4+u*2.5]); }
  if(!front){ const g=x.createRadialGradient(X,Y-10,4,X,Y-10,W*.85); g.addColorStop(0,'rgba(255,196,90,.55)'); g.addColorStop(1,'rgba(255,170,80,0)'); x.fillStyle=g; x.fillRect(X-W,Y-W*.85,W*2,W*1.3); }
  const lay=(k,kh,cols,st)=>{ for(const [tx,w,h,s] of T){ ckTongue(x,tx,Y,w*k,h*kh,s*k); if(st){ x.strokeStyle=st; x.lineWidth=3; x.lineJoin='round'; x.stroke(); } } const H=(front?16:34)*pw*kh, g=x.createLinearGradient(0,Y,0,Y-H); cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c)); x.fillStyle=g; for(const [tx,w,h,s] of T){ ckTongue(x,tx,Y,w*k,h*kh,s*k); x.fill(); } };
  lay(1,1,['#ff9a3c','#ff7a34','#e8452c'],'#b83a28'); lay(.66,.72,['#ffd45a','#ffbf40','#ff9a3c']); lay(.34,.44,['#fffbe0','#fff0a0','#ffe06a']);
  x.fillStyle='rgba(96,178,255,.75)'; for(const [tx,w] of T){ x.beginPath(); x.ellipse(tx,Y+1,w*.36,2.6,0,0,7); x.fill(); } }
function ckPuff(x,X,Y,r,a,col='255,255,255'){ const g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(.6,`rgba(${col},${a*.55})`); g.addColorStop(1,`rgba(${col},0)`); x.fillStyle=g; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); }
const ckSteam=(x,X,Y,t,n,w,a=.8)=>{ for(let i=0;i<n;i++){ const q=(t*.42+i/n)%1; ckPuff(x,X+(i/(n-1||1)-.5)*w+Math.sin(q*5+i*2)*7,Y-q*62,7+q*13,a*Math.sin(q*Math.PI)); } };
function ckStar(x,X,Y,r,col){ x.fillStyle=col; x.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, q=i%2?r*.32:r; x.lineTo(X+Math.sin(a)*q,Y-Math.cos(a)*q); } x.fill(); }
function drawCook(c){ const e=$('ckc'); if(!e) return; const x=e.getContext('2d'), t=c.t, b=t/BEAT, f=b%1, hop=Math.abs(Math.sin(b*Math.PI)), M=150, O='#5c352b'; x.imageSmoothingEnabled=true; x.setTransform(2,0,0,2,0,0); x.clearRect(0,0,300,236); x.fillStyle='#eaf5e4'; x.fillRect(0,0,300,236); ckArt(x,'bg',0,0); { const g=x.createRadialGradient(150,86,20,150,86,120); g.addColorStop(0,'rgba(248,250,236,.78)'); g.addColorStop(.6,'rgba(248,250,236,.45)'); g.addColorStop(1,'rgba(248,250,236,0)'); x.fillStyle=g; x.fillRect(30,34,240,112); }
  const sc=c.fin?2:c.rd; if(c.sc!==sc){ c.sc=sc; c.st=t; } const age=t-c.st, k1=Math.min(1,age/.28), sl=sc?(1-k1)**3*170:0, bump_=1+Math.sin(k1*Math.PI)*.04, good=c.nx&&c.res.at(-1)>0, bad=c.nx&&c.res.at(-1)===0, best=c.nx&&c.res.at(-1)==2, pop=Math.max(0,c.pop||0), pw=1+pop*.75+(c.fin?.15:0), L=c.list.slice(0,5), n=L.length;
  x.save(); x.beginPath(); x.rect(0,0,300,236); x.clip(); x.translate(sl,0);
  if(sc==0){ // 切菜
    const cy=150, gap=Math.min(38,150/n), done=c.res[0]>0, cur=Math.floor(b)%n; x.save(); x.translate(M,cy); x.scale(bump_,bump_); x.translate(-M,-cy); ckArt(x,'board',M,cy);
    const down=good?(pop>.72?1:Math.max(0,pop/.72)**2):bad?0:f<.35?0:f<.5?(f-.35)/.15:f<.66?1:1-(f-.66)/.34, kx=good||bad?M:M+(cur-(n-1)/2)*gap;
    L.forEach((k,i)=>{ const X=M+(i-(n-1)/2)*gap, sq=!done&&i==cur&&down>.8?.93:1; x.fillStyle='rgba(122,74,44,.25)'; x.beginPath(); x.ellipse(X,cy+4,15,4,0,0,7); x.fill(); ckFood(x,k,X,cy-14-(good?pop*16*(i%2?1:.7):0),38,bad?Math.sin(t*40+i)*.12:0,done?.55+(1-pop)*.45:0,sq); });
    ckArt(x,'knife',kx+12,cy-1-(1-down)*34-(good?0:0),(1-down)*-.16+(bad?Math.sin(t*50)*.08:0)); if(down>.9&&!bad){ x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=2.4; x.lineCap='round'; for(const s of [-1,1]){ x.beginPath(); x.moveTo(kx+s*44,cy-6); x.lineTo(kx+s*54,cy-12); x.moveTo(kx+s*46,cy+1); x.lineTo(kx+s*57,cy); x.stroke(); } }
    if(good) for(let i=0;i<10;i++){ const a=-Math.PI*(i+.5)/10, q=1-pop; x.fillStyle=['#8fd884','#ffc83c','#ff9a7c'][i%3]; x.beginPath(); x.ellipse(M+Math.cos(a)*q*78,cy-12+Math.sin(a)*q*52+q*q*34,3.4*pop+.6,2.4*pop+.5,a,0,7); x.fill(); } x.restore(); }
  else { const wok=sc==1, sy0=177, py=wok?112:101; ckArt(x,'stove',M,sy0); ckFire(x,M,sy0,wok?92:96,t,pw,false);
    for(let i=0;i<5;i++){ const q=(t*.7+i*.23)%1; x.fillStyle=`rgba(255,${190-i*14},80,${(1-q)*.9})`; x.beginPath(); x.arc(M+(i-2)*30+Math.sin(q*7+i)*7,sy0-12-q*70*pw,1.7*(1-q)+.4,0,7); x.fill(); }
    if(wok){ // 翻炒
      const rot=Math.sin(b*Math.PI)*.045-pop*.1, dx=Math.sin(b*Math.PI)*3; x.save(); x.translate(M+dx,py+46); x.rotate(rot); x.scale(bump_,bump_); x.translate(-M,-(py+46)); ckArt(x,'wokB',M,py);
      L.concat(n<4?L:[]).slice(0,6).forEach((k,i,A)=>{ const m=A.length, ph=(b*.5+i/m)%1, h=Math.sin(ph*Math.PI), hi=(good?40+pop*34:36), X=M+(i-(m-1)/2)*(104/m)+Math.cos(ph*Math.PI)*-9; ckFood(x,k,X,py-2-h*hi+(1-h)*8,30,ph*6.28*(i%2?1:-1)*.5+i,.35); });
      ckArt(x,'spat',M-26+Math.sin(b*Math.PI*.5)*20,py+4,-.34+Math.sin(b*Math.PI*.5)*.16); ckArt(x,'wokF',M,py); x.restore(); ckSteam(x,M-6,py-16,t,4,90,.6); }
    else { // 起鍋
      const lidOn=!!c.fin, j=lidOn?Math.min(1,c.fin/.2):0, rat=lidOn&&j>=1?Math.sin(t*62)*1.5:0, sq=1+(1-f)**3*.022; x.save(); x.translate(M,py+66); x.scale(sq*bump_,(2-sq)*bump_); x.translate(-M,-(py+66)); ckArt(x,'potB',M,py);
      const g=x.createLinearGradient(M-56,0,M+56,0); g.addColorStop(0,'#ffc56a'); g.addColorStop(.45,'#ffb04e'); g.addColorStop(1,'#ee8a3a'); x.fillStyle=g; x.beginPath(); x.ellipse(M,py+4,57,12,0,0,7); x.fill(); x.strokeStyle='rgba(255,236,180,.9)'; x.lineWidth=2; x.beginPath(); x.ellipse(M+Math.sin(t*2)*3,py+4,38+Math.sin(t*3)*3,7,0,.3,2.6); x.stroke();
      if(j<1){ ckArt(x,'ladle',M+30+Math.cos(t*3.2)*13,py+2+Math.sin(t*3.2)*3,.1+Math.cos(t*3.2)*.1); L.forEach((k,i)=>{ const X=M+(i-(n-1)/2)*Math.min(26,96/n)-6, u=Math.sin(t*4.4+i*1.7); ckFood(x,k,X,py-3+u*2.6-(good?pop*30*(i%2?1:.75):0),30,Math.sin(t*2.6+i*2)*.22+(good?pop*(i%2?1:-1):0),.2); }); }
      for(let i=0;i<7;i++){ const q=(t*1.3+i*.37)%1, X=M-46+((i*37)%92); x.strokeStyle=`rgba(255,248,214,${1-q})`; x.fillStyle=`rgba(255,226,150,${.7*(1-q)})`; x.lineWidth=1.4; x.beginPath(); x.arc(X,py+8-q*3,1.4+q*4,0,7); x.fill(); x.stroke(); }
      ckArt(x,'potF',M,py); if(lidOn) ckArt(x,'lid',M+rat,py-1-(1-j)**2*70+(j>=1?Math.abs(rat)*.7:0),rat*.012+(1-j)*.3); x.restore();
      if(lidOn&&j>=1) for(const s of [-1,1]) for(let i=0;i<3;i++){ const q=(t*2.1+i/3)%1; ckPuff(x,M+s*(66+q*44),py-4-q*20,6+q*12,.95*(1-q)); } else ckSteam(x,M,py-14,t,5,96,.75); }
    ckFire(x,M,sy0+3,wok?62:70,t+3.1,pw,true); }
  if(bad) for(let i=0;i<5;i++){ const q=1-Math.max(0,c.wait)/.75; ckPuff(x,M+(i-2)*20,108-q*36-(i%2)*8,10+q*14,.6*(1-q),'120,112,118'); }
  if(good){ const q=1-pop; for(let i=0;i<(best?12:7);i++){ const a=i/(best?12:7)*6.283+.3, r=26+q*(best?84:58); ckStar(x,M+Math.cos(a)*r,112+Math.sin(a)*r*.62,(best?8:6)*pop+.5,best?(i%2?'#ffd45a':'#fff6c4'):'#ffffff'); } }
  x.restore();
  // 橫桿、綠色區間、中間的金色、左右移動的指針
  const X0=26, BW=248, Y=203, K=CK[c.rd], R=(x0,y0,w,h,q,col)=>{ x.fillStyle=col; x.beginPath(); x.roundRect(x0,y0,w,h,q); x.fill(); };
  if(!c.fin){ const sh=c.miss>0?Math.sin(c.t*70)*2.5:0; x.save(); x.translate(sh,0); R(X0-5,Y-5,BW+10,26,13,'#5f4a42'); R(X0-2,Y-2,BW+4,20,10,'#fff6e2');
    const zx=X0+(c.z-K.w/2)*BW, zw=K.w*BW; R(zx,Y-2,zw,20,7,'#8fd884'); R(X0+(c.z-K.w*.17)*BW,Y-2,K.w*.34*BW,20,4,'#ffd45a');
    if(c.pop>0){ x.globalAlpha=Math.max(0,c.pop); x.strokeStyle='#fff'; x.lineWidth=4; x.beginPath(); x.roundRect(zx-4-(1-c.pop)*8,Y-6-(1-c.pop)*8,zw+8+(1-c.pop)*16,28+(1-c.pop)*16,12); x.stroke(); x.globalAlpha=1; }
    const px=X0+c.x*BW; R(px-5,Y-11,10,38,5,'#5f4a42'); R(px-3,Y-9,6,34,3,c.wait>0&&c.nx?(c.res.at(-1)?'#fff':'#c9bda8'):'#f28b76'); x.restore(); }
  x.font='700 15px "Huninn","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.textAlign='center'; x.textBaseline='middle';
  CK.forEach((k,i)=>{ const cx0=66+i*84, v=c.res[i], on=i==c.rd&&!c.fin; R(cx0-36,8,72,24,12,v>0?'#7fcfb8':v===0?'#d9cfb8':on?'#fffdf4':'#fff6e2'); if(on){ x.strokeStyle='#f28b76'; x.lineWidth=2.5; x.beginPath(); x.roundRect(cx0-36,8,72,24,12); x.stroke(); } x.fillStyle=v>0?'#fff':'#6f5a4c'; x.fillText((v==2?'★ ':'')+k.t,cx0,21); });
  if(c.msg){ x.font='700 20px "Huninn","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.lineWidth=5; x.lineJoin='round'; x.strokeStyle='#fffdf4'; x.strokeText(c.msg,150,52); x.fillStyle=c.res.at(-1)?'#d9603f':'#8d7a66'; x.fillText(c.msg,150,52); } }
// 原創料理曲：木琴旋律、撥弦低音、廚房打擊聲（砧板、鍋鏟、沙鈴），程式即時合成
let songGain=null, noiseBuf=null;
function stopSong(){ if(songGain){ try{ songGain.gain.setTargetAtTime(0,ac.currentTime,.03); }catch(e){} songGain=null; } }
function cookSong(part,at=.03){ const odd=part=='odd'; if(muted||!started) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const t0=ac.currentTime+Math.max(.02,at)-(part=='loop'?0:8*BEAT), out=songGain&&part=='loop'&&at>.03?songGain:ac.createGain(); if(out!=songGain){ songGain=out; out.gain.value=1; out.connect(ac.destination); }
  if(!noiseBuf){ noiseBuf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  const note=(b,m,v,d,ty='triangle')=>{ const t=t0+b*BEAT, o=ac.createOscillator(), g=ac.createGain(); o.type=ty; o.frequency.value=440*2**((m-69)/12); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0005,t+d); o.connect(g).connect(out); o.start(t); o.stop(t+d+.02); };
  const hit=(b,f,v,d,q=1)=>{ const t=t0+b*BEAT, s=ac.createBufferSource(), l=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=noiseBuf; l.type='bandpass'; l.frequency.value=f; l.Q.value=q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0005,t+d); s.connect(l).connect(g).connect(out); s.start(t); s.stop(t+d+.02); };
  if(part=='loop'){ const mel=[[0,67],[.5,71],[1,74],[1.75,71],[2,76],[2.5,74],[3.25,69],[3.5,72],[4,74],[4.5,78],[5,81],[5.75,78],[6,79],[6.5,74],[7,71],[7.25,72],[7.5,74],[7.75,76]]; for(const [b,m] of mel){ note(b,m,.07,.22); note(b,m+12,.02,.1,'sine'); }
  [43,50,45,52,47,54,43,50].forEach((m,b)=>{ note(b,m,.1,.2); note(b+.5,m+7,.05,.12); }); for(let b=0;b<8;b+=.5) hit(b,7000,b%1?.05:.028,.05); for(const b of [.75,1.5,2.75,3.5,4.75,5.5,6.5,6.75,7.5]) hit(b,1400,.22,.045,6); for(const b of [1,3,5,7]) hit(b,3200,.13,.12,9); for(const b of [0,2,4,6]) note(b,31,.16,.12,'sine'); return; }
  for(let b=8;b<9.75;b+=.125) hit(b,500+b*160,.12+(b-8)*.16,.06,2); // 滾奏
  if(odd){ note(10,55,.1,.24,'sawtooth'); note(10.7,54,.1,.24,'sawtooth'); note(11.4,53,.1,.7,'sawtooth'); hit(10,300,.25,.2); } else { for(const [b,m] of [[10,67],[10.34,71],[10.68,74],[11.02,79],[11.02,83],[11.02,86]]) note(b,m,.08,b>11?.9:.2); hit(11.02,6000,.13,.6,.6); note(11.02,43,.14,.5); }
  }catch(e){} }

// ---- 魔法
const SPELL={fire:{n:'火焰',cost:10,lv:1,col:'#ff9a3c'},ice:{n:'冰霜',cost:14,lv:2,col:'#bfe8ff'},thunder:{n:'閃電',cost:18,lv:3,col:'#ffe48a'}}, ELS=Object.keys(SPELL);
const maxMp=()=>50+S.up.wand*10+level()*3, magicPow=()=>Math.round((9+S.up.wand*9+level()*1.5+(S.proj.smith?4:0))*(fxOn('magic')?1.3:1));
let spells=[], bolts=[];
const foes=r=>enemies.filter(e=>e.hp>0&&dist(e,S)<r+ENEMIES[e.k].r).sort((a,b)=>dist(a,S)-dist(b,S));
function hitMagic(e,mul,el){ if(e.hp<=0) return; const w=ENEMIES[e.k].weak==el; hurtEnemy(e,1,{dmg:magicPow()*mul*(w?1.5:1),col:SPELL[el].col,tag:w?'弱點！':'',kb:el=='fire'?60:20}); }
function pickEl(el){ if(!SPELL[el]||S.up.wand<SPELL[el].lv) return; S.el=el; sfx('tick',ELS.indexOf(el)*4); hud(); }
function castSpell(){ if(!wild()||!S.up.wand||P.castCd>0||P.roll||fade||P.act||P.swing>0) return; let el=SPELL[S.el]&&S.up.wand>=SPELL[S.el].lv?S.el:'fire'; const M=SPELL[el], l=foes(el=='thunder'?112:el=='ice'?54:150);
  if(S.mp<M.cost){ float(S.map,S.x,S.y-34,'魔力不夠','#bfe8ff'); return sfx('no'); } if(el=='thunder'&&!l.length){ float(S.map,S.x,S.y-34,'附近沒有怪物','#fff3dc'); return sfx('no'); }
  S.mp-=M.cost; P.castCd=.42; P.cast=.28; bump('magic'); let [vx,vy]=DV[P.dir]; if(l.length&&el!='ice'){ const dx=l[0].x-S.x, dy=l[0].y-8-S.y+10, d=Math.max(1,Math.hypot(dx,dy)); vx=dx/d; vy=dy/d; P.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1); }
  if(el=='fire'){ spells.push({x:S.x+vx*10,y:S.y-10+vy*8,vx:vx*170,vy:vy*170,t:1}); sfx('fire'); }
  else if(el=='ice'){ sfx('ice'); ringFx(S.x,S.y-6,'#dff4ff',60); ringFx(S.x,S.y-6,'#7fd0ff',44); for(let i=0;i<22;i++){ const a=i/22*6.28; parts.push({x:S.x,y:S.y-8,vx:Math.cos(a)*130,vy:Math.sin(a)*100,t:.4,col:pick(['#dff4ff','#7fd0ff']),g:0}); } for(const b of [...shots]) if(Math.hypot(b.x-S.x,b.y-S.y)<62){ shots.splice(shots.indexOf(b),1); burst(b.x,b.y,'#bfe8ff',5); } for(const e of l){ hitMagic(e,S.rl?.icewand?1.25:.8,'ice'); if(e.hp>0) e.fz=(ENEMIES[e.k].ai=='boss'?1.4:2.4)*(S.rl?.icewand?1.6:1); } }
  else { sfx('zap'); l.slice(0,3).forEach((e,i)=>later(i*.09,()=>{ if(e.hp<=0||!enemies.includes(e)) return; bolts.push({x:e.x,y:e.y,t:.24,s:Math.random()*99}); ringFx(e.x,e.y,'#ffe48a',24); hitMagic(e,1.45,'thunder'); })); } hud(); }
function boom(s){ sfx('boom'); ringFx(s.x,s.y,'#ff9a3c',34); burst(s.x,s.y,'#ffb45c',14); burst(s.x,s.y,'#e8502e',8); for(const e of [...enemies]) if(Math.hypot(e.x-s.x,e.y-8-s.y)<26+ENEMIES[e.k].r*.6){ hitMagic(e,1.25,'fire'); if(e.hp>0){ e.burn=3; e.bt=.6; e.fz=0; } } }
function updateMagic(dt){ if(!S.up.wand) return; const mx=maxMp(), w=Math.floor(S.mp); S.mp=Math.min(mx,(S.mp??mx)+dt*(fxOn('magic')?9:wild()?3.2:12)); if(Math.floor(S.mp)!=w&&wild()) mpHud(); for(const k of ['cast','castCd']) if(P[k]>0) P[k]-=dt; for(const b of [...bolts]) if((b.t-=dt)<0) bolts.splice(bolts.indexOf(b),1);
  if(!wild()){ spells.length=0; return; } const m=maps[S.map]; for(const s of [...spells]){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.t-=dt; if(Math.random()<.7) parts.push({x:s.x+rand(-2,2),y:s.y+rand(-2,2),vx:rand(-14,14),vy:rand(-24,4),t:.3,col:pick(['#ffe48a','#ff9a3c','#e8502e']),g:-20}); const tx=Math.floor(s.x/T), ty=Math.floor((s.y+8)/T); if(s.t<0||m.solid[ty*m.w+tx]||enemies.some(e=>Math.hypot(e.x-s.x,e.y-8-s.y)<ENEMIES[e.k].r+5)){ spells.splice(spells.indexOf(s),1); boom(s); } }
  for(const e of [...enemies]) if(e.burn>0&&(e.bt-=dt)<=0){ e.bt=.6; e.burn--; burst(e.x,e.y-12,'#ff9a3c',4); hurtEnemy(e,1,{dmg:Math.max(2,magicPow()*.18),col:'#ffb45c',kb:0,soft:1}); } }
function drawMagic(){ for(const s of spells){ const r=6+Math.sin(clock*30); cx.fillStyle='rgba(255,154,60,.35)'; cx.beginPath(); cx.arc(s.x,s.y,r+5,0,7); cx.fill(); cx.fillStyle='#e8502e'; cx.beginPath(); cx.arc(s.x,s.y,r,0,7); cx.fill(); cx.fillStyle='#ffe48a'; cx.beginPath(); cx.arc(s.x,s.y,r*.5,0,7); cx.fill(); }
  for(const b of bolts){ for(const [w,c] of [[5,'rgba(255,228,138,.55)'],[2,'#fffbe0']]){ cx.strokeStyle=c; cx.lineWidth=w*(b.t/.24+.3); cx.beginPath(); cx.moveTo(b.x+8,b.y-120); for(let i=1;i<7;i++) cx.lineTo(b.x+Math.sin(b.s+i*2.3+Math.floor(b.t*30))*9*(1-i/7),b.y-120+i*17); cx.lineTo(b.x,b.y-4); cx.stroke(); } } }
function drawStatus(e){ const h=e.k=='ghost'?36:ENEMIES[e.k].sc?ATLAS[e.k][3]*ENEMIES[e.k].sc:28, r=ENEMIES[e.k].r+3; if(e.fz>0){ cx.fillStyle='rgba(160,225,255,.55)'; cx.strokeStyle='#eafaff'; cx.lineWidth=1; cx.beginPath(); cx.roundRect(e.x-r,e.y-h+4,r*2,h,4); cx.fill(); cx.stroke(); cx.fillStyle='#fff'; cx.fillRect(e.x-r+3,e.y-h+8,2,h*.4); } if(e.burn>0) for(let i=0;i<3;i++){ const k=(clock*2+i*.33)%1; cx.fillStyle=k<.5?'#ffe48a':'#ff9a3c'; cx.fillRect(e.x-7+i*6,e.y-6-k*18,3,4*(1-k)+1); } }
function mpHud(){ const m=maxMp(); $('mpbar').style.width=clamp((S.mp??m)/m,0,1)*100+'%'; $('mpn').textContent=`${Math.floor(S.mp??m)}/${m}`; }
const elBtns=()=>S.up.wand?ELS.map((k,i)=>S.up.wand>=SPELL[k].lv?`<button data-el="${k}" class="${(SPELL[S.el]&&S.up.wand>=SPELL[S.el].lv?S.el:'fire')==k?'on':''}" aria-label="${SPELL[k].n}魔法"><i class="el ${k}"></i><b>${SPELL[k].n}</b><kbd>${i+1}</kbd></button>`:'').join(''):'';
function drawOdd(){ const o=P.odd; if(!o) return false; if(o.k=='twig'){ spr(cx,'tree4',Math.round(S.x-16+(P.moving?Math.sin(clock*16)*1.2:0)),Math.round(S.y-30-(P.moving?Math.abs(Math.sin(clock*9))*3:0))); return true; } return false; }
function oddStep(dt){ const o=P.odd; if(!o) return; if((o.t-=dt)<=0){ P.odd=null; return; } if(o.k=='goo'&&Math.random()<dt*7) parts.push({x:S.x+rand(-8,8),y:S.y-24,vx:rand(-6,6),vy:-22,t:.8,col:pick(['#b08acb','#b7e05a']),g:-10}); if(o.k=='rocky'&&P.moving&&Math.random()<dt*8) parts.push({x:S.x+rand(-5,5),y:S.y,vx:rand(-16,16),vy:-22,t:.35,col:'#8a879c'}); }
