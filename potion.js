// ===== 煉金工坊（遊戲這一邊）：每日客人、藥水袋、喝藥水、雪仁、雪山農田、女神和美人魚的新畫面 =====
// 藥水存成一串文字：S.psh 藥水架、S.pbk 配方書、S.pch 每個人的藥水袋。兩台電腦共用
const PUNIT=60, PBAG=6; // 一顆星有效幾秒、藥水袋最多幾瓶
Object.assign(FXN,{p_glow:['身邊發亮',60],p_float:['強風吹不動',60],p_strong:['力氣變大',60],p_fast:['腳步變快',60],p_small:['變小了',60],p_rain:['留下彩虹',60],p_cat:['聽得懂貓說話',60],p_god:['神速',60],p_rcat:['彩虹貓',60],p_siren:['人魚喜歡你',60],p_rest:['睡得很飽，體力 +30',60]});
const PDO={ // 喝下去的效果：[說明, 記在 S.buf 的名稱]
  glow:['晚上和礦坑裡，身邊變得很亮','p_glow'],float:['雲頂山的強風吹不動你','p_float'],warm:['在雪山不會冷','warm'],sleep:['明天早上體力多 30','sleep'],strong:['攻擊力 +10，拆廢墟更快','p_strong'],fast:['走路變快','p_fast'],voice:['全村賣價多兩成','sell'],hide:['怪物看不見你','hide'],
  small:['變成小小的，比較容易躲過攻擊','p_small'],rainbow:['走過的地方會留下彩虹','p_rain'],cat:['聽得懂貓說話，去找貓聊聊吧','p_cat'],melt:['暖得發燙，留給山頂的朋友吧','']};
const PSP={'sleep+warm':['全村一起睡到明天早上','hyp'],'fast+strong':['跑得飛快，攻擊力 +15','p_god'],'float+rainbow':['變成彩虹貓，飛快又不怕風','p_rcat'],'hide+voice':['美人魚出現的機會加倍，而且一定會給你好東西','p_siren']};
const pks=r=>POTN.ks(r), pKey=r=>POTN.key(pks(r)), pOpen=s=>{ try{ return JSON.parse(s); }catch(e){ return null; } }, pid=()=>Math.random().toString(36).slice(2,9);
const pBag=(n=S.cur)=>Object.entries(S.pch||{}).filter(([,o])=>o?.n===n).map(([id,o])=>({id,...pOpen(o.p)})).filter(r=>r.k), pText=r=>PSP[pKey(r)]?.[0]||pks(r).map(k=>PDO[k][0]).join('；');
const pFlags=()=>(fxOn('p_rcat')?'c':'')+(fxOn('p_small')?'s':'')+(fxOn('p_rain')?'r':'')+(fxOn('p_glow')?'g':'')+(fxOn('p_god')?'x':'');
const potAtk=()=>fxOn('p_god')?15:fxOn('p_strong')?10:0, potSpeed=()=>fxOn('p_god')?1.75:fxOn('p_rcat')?1.45:fxOn('p_fast')?1.35:1;

// ---- 煉金工坊和遊戲之間的窗口
const WHERE={iceflower:'雲頂山雪線以上，或雪山農田',herb:'雲頂山山腳到處都有',mushroom:'到森林採集',dust:'打敗幽靈就會掉',wing:'打敗蝙蝠就會掉',berry:'到森林採集',orei:'到森林或礦坑敲石頭',sugar:'種子店有賣'};
let alcIds={s:new Set(),b:new Set()}, alcTurn=0;
const alcDay=()=>{ const ORD=ALG.dbg()?.ORD; if(!ORD||S.alc?.d==S.day) return; const r=rng(S.day*131+7), ok=o=>[].concat(o.w).every(k=>!AL.eff[k].rare||S.stat['brew_'+k]>0), n=S.stat.potsell||0, pool=ORD.map((o,i)=>i).filter(i=>ok(ORD[i])&&(!Array.isArray(ORD[i].w)||n>=4)), q=[]; while(q.length<(n<3?3:4)&&pool.length) q.push(pool.splice(Math.floor(r()*pool.length),1)[0]); S.alc={d:S.day,q:q.join(','),r:0}; alcTurn=0; };
const alcQ=()=>String(S.alc?.q??'').split(',').filter(x=>x!=='').map(Number);
const ALHOST={ muted:()=>muted, today:()=>S.alc?.r||0, stock:k=>Math.max(0,S.inv[k]||0), where:k=>WHERE[k],
  spend(l){ const c={}; l.forEach(k=>c[k]=(c[k]||0)+1); const no=Object.keys(c).find(k=>(S.inv[k]||0)<c[k]); if(no) return `${ITEMS[no].name}不夠`; for(const k in c) S.inv[k]-=c[k]; save(); return ''; }, back(k){ S.inv[k]=(S.inv[k]||0)+1; },
  honey:()=>Math.max(0,S.inv.honey||0), useHoney(){ if(!(S.inv.honey>0)) return false; S.inv.honey--; bump('honeypot'); save(); return true; },
  order(){ alcDay(); const q=alcQ(); return q.length?q[alcTurn%q.length]:-1; }, skip(){ alcTurn++; },
  sell(p){ const q=alcQ(); q.splice(alcTurn%Math.max(1,q.length),1); S.alc.q=q.join(','); S.alc.r=(S.alc.r||0)+p; S.coins+=p; S.today.tips+=p; me().sold+=p; bump('potsell'); save(); },
  brew(l){ bump('brew'); l.forEach(e=>bump('brew_'+e.k)); },
  take(r){ if(pBag().length>=PBAG) return '藥水袋滿了'; const {id,...o}=r; (S.pch??={})[pid()]={n:S.cur,p:JSON.stringify(o)}; save(); return ''; },
  get(){ const L=(K,set)=>Object.entries(S[K]||{}).map(([id,s])=>{ const o=pOpen(s); if(o) set.add(id); return o&&{...o,id}; }).filter(Boolean).sort((a,b)=>(a.at||0)-(b.at||0)); alcIds={s:new Set(),b:new Set()}; let look={}; try{ look=JSON.parse(localStorage.getItem('heli-look')||'{}'); }catch(e){}
    return {shelf:L('psh',alcIds.s),book:L('pbk',alcIds.b),look,combo:{...S.pcb},vuse:Object.fromEntries(Object.keys(S.pvu||{}).map(k=>[k.slice(1),1])),kn:{},seen:[[0,0,4.6],...Object.keys(S.pmp||{}).map(k=>{ const [a,b]=k.slice(1).split('_').map(Number); return [a*2,b*2,3.1]; })]}; },
  put(o){ const D=(K,l,set)=>{ const T=S[K]??={}, now=new Set(); for(const r of l){ r.id??=pid(); now.add(r.id); const {id,...q}=r; q.at??=nowT(); r.at=q.at; const s=JSON.stringify(q); if(!set.has(id)||T[id]!==undefined&&T[id]!==s) T[id]=s; } for(const id of set) if(!now.has(id)) delete T[id]; return now; };
    alcIds.s=D('psh',o.shelf,alcIds.s); alcIds.b=D('pbk',o.book,alcIds.b); S.pcb={...S.pcb,...o.combo}; S.pvu??={}; for(const k in o.vuse) S.pvu['v'+k]=1; S.pmp??={}; for(const [a,b] of o.seen) S.pmp['c'+Math.round(a/2)+'_'+Math.round(b/2)]=1; try{ localStorage.setItem('heli-look',JSON.stringify(o.look)); }catch(e){} save(); },
  close(){ closeAlch(); } };
function openAlch(){ if(ended||fade) return; sfx('door'); keys.act=false; joy.x=joy.y=0; panel='alch'; $('toast').classList.remove('on'); ALG.open(ALHOST); }
function closeAlch(){ if(!ALG.on()) return; ALG.close(); if(panel=='alch') panel=null; sfx('door'); save(); hud(); }

// ---- 喝藥水、送給夥伴
function drinkPot(id){ const o=S.pch?.[id], r=o&&pOpen(o.p); if(!r||o.n!==S.cur) return; const k=pKey(r), l=POTN.effs(r), sp=PSP[k];
  if(!sp&&l.some(e=>e.k=='melt')&&!S.nb.xue) return say('融雪藥水','mob:boss3','瓶子暖得發燙，還沒喝就開始冒煙了。這瓶好像該留給山頂的朋友。');
  delete S.pch[id]; for(const q of String(S.buf.pk||'').split(',')) if(q) delete S.buf[q]; const now=nowT(), used=[], put=(q,s)=>{ if(q=='sell'){ S.fx.sell=Math.max(S.fx.sell||0,now+s); return; } if(q=='sleep'){ (S.slp??={})[S.cur]=S.day; return; } S.buf[q]=Math.max(S.buf[q]||0,now+s); used.push(q); };
  bump('drink'); closePanel(); P.act={k:'lift',i:-1,t:0,d:.9,hit:9,list:[]}; P.hold=null; sfx('lift'); ringFx(S.x,S.y-12,'#fff6c4',40); for(let i=0;i<3;i++) later(i*.12,()=>burst(S.x+rand(-8,8),S.y-18,AL.eff[l[i%l.length].k].c,12)); const nm=r.d?.n||POTN.nameOf(pks(r));
  if(sp){ const st=Math.max(1,Math.round(l.reduce((a,e)=>a+e.star,0)/l.length)); if(sp[1]=='hyp'){ save(); if(net.on) for(const p of others()) sendOp(p.id,{a:'hyp',n:S.cur}); return hypGo(S.cur); } put(sp[1],st*PUNIT); if(sp[1]=='p_rcat') put('p_rain',st*PUNIT); }
  else for(const e of l) if(e.k=='melt'){ put('warm',e.star*PUNIT); for(let i=0;i<14;i++) parts.push({x:S.x+rand(-6,6),y:S.y-30,vx:rand(-14,14),vy:rand(-50,-20),t:1,col:'#ffffff',g:0}); } else put(PDO[e.k][1],e.star*PUNIT);
  S.buf.pk=used.join(','); cheer({tag:'喝下'+esc(nm),icon:'<span data-pot="'+encodeURIComponent(JSON.stringify(r))+'" data-w=".6"></span>',title:sp?POTN.nameOf(pks(r)):POTN.nameOf(pks(r)),sub:pText(r)}); save(); hud(); }
let hypT=0, hypWho=''; function hypGo(n){ if(ended||hypT>0) return; hypT=4; hypWho=n; if(ALG.on()) closeAlch(); cheer({big:1,tag:`${esc(n)}喝了催眠藥劑`,icon:ic('i_dust',4),title:'大家都好想睡……',sub:'全村一起睡到明天早上'}); sfx('star'); }
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-pz]'); if(!b||b.disabled) return; e.stopPropagation(); const [a,id]=b.dataset.pz.split(':'); b.blur();
  if(a=='drink') return drinkPot(id); if(a=='melt') return xueDrink(0); if(a=='mn') return xueDrink(+id); const o=S.pch?.[id]; if(!o) return draw();
  if(a=='back'){ (S.psh??={})[id]=o.p; delete S.pch[id]; sfx('tick'); } if(a=='give'){ const p=others()[0]; if(!p?.n) return toast('夥伴不在線上'); if(pBag(p.n).length>=PBAG) return toast('夥伴的藥水袋滿了'); o.n=p.n; sendOp(p.id,{a:'pot',n:S.cur,t:pOpen(o.p)?.d?.n||'藥水'}); toast(`送給${p.n}了`); sfx('get'); bump('potgift'); } save(); draw(); },true);
const potRows=()=>{ const l=pBag(), p=net.on&&others()[0]; return l.length?`<h3>藥水袋 ${l.length}/${PBAG}</h3><p class="sub">一次只有一瓶藥水的效果，喝新的會換掉舊的。可以和料理一起用。</p>${l.map(r=>`<div class="row"><span class="potp" data-pot="${encodeURIComponent(JSON.stringify(r))}" data-w=".62"></span><div class="g"><b>${esc(r.d?.n||POTN.nameOf(pks(r)))}</b><small>${pText(r)}</small><small>${POTN.effs(r).map(e=>`${POTN.short(e.k)} ${'★'.repeat(e.star)}`).join('　')}</small></div><div class="btns"><button data-pz="drink:${r.id}"><b>喝</b></button>${p?.n?`<button data-pz="give:${r.id}">送給${esc(p.n)}</button>`:''}</div></div>`).join('')}`:tech('alch')?'<p class="sub">藥水袋是空的。到煉金工坊的藥水架，按「帶著走」就能帶出門。</p>':''; };
V.meal=()=>{ const h=mealPanel(), i=h.indexOf('<div class="ubd">')+17; return h.slice(0,i)+potRows()+(pBag().length?'<h3>料理</h3>':'')+h.slice(i); };
const paintPots=b=>{ b.querySelectorAll('[data-pot]').forEach(e=>{ if(e.firstChild) return; const r=pOpen(decodeURIComponent(e.dataset.pot)); if(r?.d) e.append(POTN.pic(r.d,pks(r),+e.dataset.w||.6)); }); b.querySelectorAll('[data-myth]').forEach(e=>{ if(e.firstChild) return; const c=document.createElement('canvas'); c.width=c.height=96; c.style.cssText='width:36px;height:36px;border-radius:50%;display:block'; e.append(c); mythFace(c,e.dataset.myth); }); };
POTN.ready=()=>document.querySelectorAll('[data-pot]').forEach(e=>{ e.textContent=''; paintPots(document); });
{ const p0=paintTrees; paintTrees=b=>{ p0(b); paintPots(b); }; }

// ---- 效果的畫面：變小、彩虹貓、彩虹腳印、發光
const RC=['#ff8f9c','#ffc46a','#fff08a','#8fe0a0','#8ac8f4','#c0a0f0'], trailP=[];
function drawRcat(x,y,dir,mv){ const a=ATLAS.rcat, f=Math.floor(clock*(mv?8:3))%2, h=9+Math.sin(clock*5)*3, L=dir==2; shadow(x,y+2,8); cx.save(); cx.translate(Math.round(x),Math.round(y-h)); if(L) cx.scale(-1,1); if(mv&&!calm) cx.rotate(Math.sin(clock*9)*.07); cx.drawImage(img,a[0]+f*40,a[1],40,30,-22,-28,40,30); cx.restore(); }
{ const d0=drawPlayer; drawPlayer=function(){ const z=pFlags(); if(z.includes('c')&&!P.act&&!P.fish&&!P.sit&&!P.trac&&!P.bike&&!P.ride&&!(P.swing>0)) return P.inv>0&&Math.floor(P.inv*14)%2?0:drawRcat(S.x,S.y,P.dir,P.moving); if(z.includes('x')&&P.moving){ cx.globalAlpha=.25; cx.save(); cx.translate(-DV[P.dir][0]*7,-DV[P.dir][1]*7); d0(); cx.restore(); cx.globalAlpha=1; } if(!z.includes('s')) return d0(); cx.save(); cx.translate(S.x,S.y); cx.scale(.55,.55); cx.translate(-S.x,-S.y); d0(); cx.restore(); };
  const h0=hurtMe; hurtMe=function(n){ if(!(P.inv>0)&&fxOn('p_small')&&Math.random()<.45){ P.inv=.5; return float(S.map,S.x,S.y-22,'躲過了！','#d8f7a0'); } h0(n); };
  const w0=wake; wake=function(){ const r=S.slp?.[S.cur]===S.day-1; w0(); if(r){ S.buf.p_rest=(S.day+1)*DAY_SECONDS; S.hp=maxHp(); } }; }
const puff=(x,y,z)=>{ if(trailP.length>260) trailP.shift(); trailP.push({x,y,z:z.includes('c')?1:0,t:0,m:S.map,a:rand(0,6),c:Math.floor(rand(0,6))}); }; let puffT=0;
function potStep(dt){ if(hypT>0&&(hypT-=dt)<=0){ hypT=0; if(!ended){ if(!net.on) endDay(); else if(net.leader) endNight(); } }
  if(ALG.on()&&(panel!='alch'||ended||S.night==S.day&&net.on)){ if(panel=='alch') panel=null; ALG.close(); }
  for(const q of [...trailP]) if((q.t+=dt)>2.6||q.m!=S.map) trailP.splice(trailP.indexOf(q),1);
  if((puffT-=dt)<0&&!panel){ puffT=.07; const z=pFlags(); if(P.moving&&/[rc]/.test(z)) puff(S.x,S.y,z); for(const o of others()) if(o.m==S.map&&o.mv&&/[rc]/.test(o.pz||'')) puff(net.peers[o.id].rx,net.peers[o.id].ry,o.pz); }
  snowStep(dt); if(panel=='myth') mythDraw(dt); }
{ const n0=drawNbFinds; drawNbFinds=function(L){ n0(L); if(trailP.length) L.push([-3,()=>{ for(const q of trailP){ const a=Math.min(1,(2.6-q.t)/1.2); cx.globalAlpha=a*.75; if(q.z){ const r=3.4+q.t*1.6; cx.fillStyle=RC[q.c]; cx.beginPath(); cx.arc(q.x+Math.cos(q.a)*3,q.y-8+Math.sin(q.a)*3-q.t*3,r,0,7); cx.fill(); cx.fillStyle='#fff'; cx.fillRect(q.x-1,q.y-10-q.t*3,2,2); } else RC.forEach((c,i)=>{ cx.fillStyle=c; cx.fillRect(q.x-7,q.y-5+i*1.5,14,1.6); }); } cx.globalAlpha=1; }]); catDraw(L); if(S.map=='mount') snowDraw(L); };
  const a0=drawAmbient; drawAmbient=function(W,H){ a0(W,H); const f=S.t/DAY_SECONDS, dark=maps[S.map].mine||!maps[S.map].room&&f>.62||S.map=='forest'; if(!dark) return; const g=(x,y)=>{ cx.globalCompositeOperation='lighter'; const r=92+Math.sin(clock*3)*3, q=cx.createRadialGradient(x,y-10,4,x,y-10,r); q.addColorStop(0,'rgba(255,226,140,.42)'); q.addColorStop(1,'rgba(255,200,100,0)'); cx.fillStyle=q; cx.fillRect(x-r,y-r-10,r*2,r*2); cx.globalCompositeOperation='source-over'; }; if(fxOn('p_glow')) g(S.x,S.y); for(const id in S.npx||{}) if(npE(id).includes('g')&&FOLK[id].map==S.map) g(FOLK[id].x,FOLK[id].y); for(const o of others()) if(o.m==S.map&&o.m!='mine'&&(o.pz||'').includes('g')) g(net.peers[o.id].rx,net.peers[o.id].ry); }; }

// ---- 貓語藥水：貓會說話，每天有一次告訴你寶物在哪裡（金色亮點只有你看得到）
const CATS=['「你終於聽懂了。我說了三年，把椅子還我。」','「人類，你的腳步聲太大了，魚都嚇跑了。」','「那個紅色罐子，是我推下去的。不後悔。」','「我不是在睡覺，我是在監督你們。」','「摸頭可以，肚子不行。……好吧，一下下。」','「昨天半夜跑來跑去？那是在巡邏。」'], TRE=[['town',7.5,17],['town',30.5,17.5],['town',12,18.5],['farm',12.5,11.6],['farm',28.5,17.5],['farm',3.5,11.5]];
const catSpot=()=>{ const n=P.tre; return n&&n[0]==S.map&&P.treD==S.day?[{id:'ptre',t:'挖挖看發亮的地方',x:n[1]*T,y:n[2]*T,r:22}]:[]; };
function catDraw(L){ const s=catSpot()[0]; if(s) L.push([s.y,()=>{ for(let i=0;i<5;i++){ const a=clock*1.6+i*1.257, r=6+Math.sin(clock*3+i)*2; cx.fillStyle=i%2?'#fff':'#ffd45a'; cx.fillRect(s.x+Math.cos(a)*r-1,s.y-4+Math.sin(a)*r*.5-1,2,2); } label('？',s.x,s.y-16+Math.sin(clock*4)*2,'#34325a',9,'#ffe48a'); }]); }
{ const i0=interact; interact=function(id){ if((id=='cat'||id=='shopcat')&&fxOn('p_cat')){ sfx('meow'); if((S.stat['tre_'+S.cur]||0)!=S.day){ S.stat['tre_'+S.cur]=S.day; P.tre=pick(TRE); P.treD=S.day; save(); return say('貓','cat',`「看在你聽得懂的份上，告訴你一個祕密。${P.tre[0]=='town'?'小鎮':'農場'}有個地方會發亮，下面埋著東西。」`); } return say('貓','cat',pick(CATS)); }
    if(id=='ptre'){ P.tre=null; const k=pick(['pearl','silver','crystal','iceflower','lobster']), c=pick([60,90,120]); S.coins+=c; liftUp(k,k=='pearl'||k=='lobster'?1:2); coinFx(S.x,S.y-20,c); ringFx(S.x,S.y,'#ffe48a',40); toast(`挖到${ITEMS[k].name}和 ${c} 元！貓說得沒錯`); bump('cattre'); return save(); }
    if(id.startsWith('snow-')) return snowUse(id.slice(5)); return i0(id); }; }

// ---- 雪仁：喝下融雪藥水的雪山巨人，搬到鄰居小路，白天回山頂顧農田
NB.xue={name:'雪仁',c:'xue',s:'houseS',w:3,at:['mount',19*T,12*T],need:{},like:['iceflower','sundae','orangetea','cornsoup'],fav:['fire','lamp','fb','fl3'],style:'lib',room:[['fire',2,3],['sofa',4,3],['rug',3,5],['pot',7,2]],hi:'',thx:'',say:['雪也有很多種聲音。']};
NB_IDS.push('xue'); { const b=NB.xue; FOLK.xue={name:b.name,c:b.c,nb:1,map:'',x:0,y:0,d:3,like:b.like,say:b.say}; FURN.nb_xue={name:'雪仁的家',w:3,h:3,s:b.s,house:'xue',at:'lane',coin:0}; FURN.pho_xue={name:'雪仁的照片',w:1,h:1,s:'p_xue',gift:1,coin:0,at:'both',fx:'好朋友才有的紀念'}; }
CP.xue='窸窣'; NSPOT.snow=['mount',11.5*T,16.6*T,34,5]; PLAN.xue=r=>[[8.6,'home','喝冰茶'],[16.3,'snow','顧農田'],[18.4,r?'lane':'meet'],[24,'lane','看燈光']];
NT.xue={ // 雪仁：個子變小、還在習慣溫暖的前雪山巨人。慢吞吞、溫柔、對平地的一切都很新奇
  base:['我以前一伸手就摸得到雲。現在一伸手，摸得到門把。','原來湯是熱的。我以前碰到的湯，都會結冰。','平地的草是軟的，山上的草都不太說話。','我以前有點大。大家看到我，都跑得很快。','下雪的聲音，要很安靜才聽得到。','我把冰冠留著，想家的時候可以看一看。','你走路的時候，地板不會震動。真有禮貌。','晚上從山頂看下來，你們的燈像一小把星星。原來每一顆下面都有人。','我第一次進別人的家。那個，椅子可以坐嗎？','打噴嚏的時候，我還是會先蹲下來。習慣了。'],
  rain:['雨是還沒長大的雪。','雨打在頭上，涼涼的，好舒服。','我在山上沒看過雨，都看過雪。'],
  sea:[['融雪的時候，山會流眼淚。不過是開心的那種。','花開了。我數到一百，還沒數完這條路。'],['好熱。我可以站在井旁邊嗎？','夏天的影子，是我最好的朋友。'],['葉子掉下來也沒有聲音，跟雪一樣。','風開始像家裡的味道了。'],['冬天到了。這個我很會，有問題可以問我。','今天的雪，是山上寄來的。']],
  time:[['早安。我等一下要去山上看冰晶花。','早上的空氣涼涼的，我最有精神。'],['中午太陽好大，我走慢一點，你先走。','冰晶花今天又多開了兩朵。'],['大家都在門口聊天。我以前只能從山頂看。','天黑了。你們的燈，近看更溫暖。']],
  lv:[['你就是那位帶藥水來的人。謝謝你。','我還不太會跟人說話。我都跟石頭說話。'],['{me}，你的手好溫暖。不會融掉吧？','{me}來了，我把椅子搬到涼一點的地方。','今天有人跟我說早安。我想了一整天，要怎麼回。'],['{me}，我以前以為，山頂是離大家最近的地方。','那天你爬了那麼久，只為了拿一瓶藥水給我。我每天都會想起來。','{me}，你冷的時候可以來找我。我知道怎麼不冷。']],
  about:{he:'雄讚問我能不能幫他冰西瓜。我說可以，他就哭了。',lan:'阿獺在我旁邊睡著了，他說我像會動的冷氣。',xing:'菲叔想從我以前的肩膀上起飛。可惜晚了一步。',ning:'山甲借我一本故事，裡面的巨人最後交到了朋友。',qiu:'實琥一直在找「失蹤的雪山巨人」。我還沒告訴他。'},
  mem:{fish:'{who}釣到{x}了？魚在冰下面，也會說話喔。',junk:'{x}？山上的風，也常常送我奇怪的東西。',race:'馬跑得好快。我以前走三步就到了。',fac:'開拓區有{x}了。從山頂看，亮亮的那個就是。',boss:'{who}打贏了礦坑的守衛？他有沒有事？……喔，你也有沒有事？',cook:'聞起來好香。是{who}煮的{x}嗎？',gift:'上次的{x}，我放在窗邊，每天看。',tech:'研究所的燈亮了一整晚，我在路上都看到了。',shop:'{who}的店好大。不過我以前更大，沒關係。'},
  home:['請坐。這邊有火爐，那邊有冰。','我的家好小。我好喜歡小。'],sleep:['（睡著了，旁邊飄著小雪花）'],
  like:['是{x}……聞起來，像家裡。','{x}！我可以收在帽子裡嗎？'],ok:['給我的嗎？謝謝你，我會好好收著。'],bad:['這個……連雪都不想蓋住它。'],mad:'我去外面站一下。站到比較涼。',
  nick:['小暖','送藥的人','不怕高的'],nickAsk:'我想叫你「{n}」。這樣可以嗎？',
  secret:['其實我不是故意擋在山頂的。每次有人爬上來，我都好高興，一高興就吼出來了。','大家聽到就跑走了。只有你們，沒有跑。'],
  photo:'這是我第一次被裝進小小的框框裡。送給你。',letter:['早安。這是我第一次寫信，墨水沒有結冰，我好高興。','山頂的冰晶花說，最近的風很溫柔。你要不要上來看看？','今天有人跟我一起走路，走得很慢。我很喜歡很慢。']};
ASIDE.xue={'原來湯是熱的':'呼……呼……咦，吹太用力，結冰了……','平地的草是軟的':'啊，對不起，我是不是踩到你了……我在跟草說話。','我把冰冠留著':'……它剛剛是不是滴水了？','我第一次進別人的家':'門好小。啊，不對，是我變小了。','打噴嚏的時候':'哈……哈……沒事，跑掉了。你可以出來了。','雨是還沒長大的雪':'你是說我昨天也講過？那是昨天的雨。','好熱。我可以':'腳邊這個水……不是我喔。應該不是我。','中午太陽好大':'你先走……咦，你怎麼還在等我？','今天有人跟我說早安':'明天我要先說。早安、早安……有沒有太早？','阿獺在我旁邊':'他流口水了，結成一根小冰柱。要告訴他嗎……','實琥一直在找':'他剛剛從我面前走過去三次。'};
ASIDE_GIFT.xue={like:'眼睛怎麼濕濕的……是融雪，對，是融雪。',ok:'要放在最高的地方……啊，現在搆不到了。',bad:'我可以把它埋在雪裡嗎？很深的那種。'};
ASK.xue=[{k:'bring',need:{sugar:3},t:'我想做雪花糖給大家吃。可以幫我帶 3 個糖嗎？',d:'做好了。有一點點冰，也有一點點甜。'},{k:'to',to:['mia','he'],n:'一盒冰塊',t:'這盒冰塊，想送給{to}。我怕我一緊張，把整條路都結冰。',m:'哇，好漂亮的冰塊，每一塊裡面都有一朵花！',d:'{to}喜歡嗎？太好了，路也沒有結冰。'},{k:'bring',need:{wood:4},t:'我想在家裡生火，看看火是什麼樣子。需要 4 個木材。',d:'原來火會跳舞。我坐遠一點看。'}];
YES.xue='謝謝你。慢慢來，我等東西很厲害。';
const meltPot=()=>pBag().find(r=>pks(r).includes('melt'));
{ const t0=talkGiant; talkGiant=function(){ if(meltPot()) return say('雪山巨人','mob:boss3','咦……你手上那瓶，暖暖的。<br>聞起來，像春天。',[['把融雪藥水拿給他','pz="melt"'],['再等一下','close']]); if(S.met.giant==S.day&&Math.random()<.45) return say('雪山巨人','mob:boss3',pick(['我也想下山看看。可是我一靠近，大家的湯都結冰了。','你們的房子好小。我連門都進不去。','聽說有人會煉一種藥水，能把冬天變成春天。是真的嗎？'])); t0(); }; }
const XS=[['這是……給我的？<br>我從來沒有喝過熱的東西。',[['小心燙','pz="mn:1"']]],['咕嚕、咕嚕……<br>肚子裡，好像有一顆小太陽。',[['你還好嗎？','pz="mn:2"']]],['我在變小……雪在往下流……<br>啊。你的臉，原來在這麼近的地方。',[['你好呀','pz="mn:3"']]]];
function xueDrink(i){ if(S.nb.xue) return closePanel(); if(i==0){ const p=meltPot(); if(!p) return closePanel(); delete S.pch[p.id]; P.xs=1; save(); } else if(!P.xs) return closePanel(); sfx(['get','lift','star','grand'][i]); const gx=19*T, gy=12*T; if(i<3){ for(let q=0;q<10;q++) parts.push({x:gx+rand(-24,24),y:gy-rand(10,60),vx:rand(-16,16),vy:rand(-40,-10),t:1.2,col:pick(['#ffffff','#bfe8ff','#ffd8a8']),g:0}); return say('雪山巨人','mob:boss3',...XS[i]); }
  P.xs=0; S.nb.xue=1; S.nbDay=S.day; S.love.xue=10; S.furn.nb_xue=(S.furn.nb_xue||0)+1; S.seeds.iceflower=(S.seeds.iceflower||0)+6; S.sno=1; S.snow={s2:nowT()-SNOWSEC,s7:nowT()-SNOWSEC*.6}; bump('xue'); refreshMount(); glowUp(8); confetti(120); ringFx(gx,gy-20,'#ffe48a',110); burst(gx,gy-20,'#ffffff',40); cheer({big:1,tag:'新鄰居！',icon:face('xue',3,'n'),title:'他說，請叫我「雪仁」',sub:'到鄰居小路幫他選個地方蓋房子。山頂的雪山農田也開放了！'}); say('雪仁','xue',cpAdd('xue','謝謝你。這個給你，是冰晶花的種子。種在山頂，它們會很高興')+'<br><small class="ggood">得到冰晶花種子 6 包，解鎖雪山農田</small>'); save(); hud(); }

// ---- 雪山農田：S.snow={s格子:種下的時間}。冰晶花採收會再得到種子，空地偶爾也會自己長出來
const SNOWSEC=110, SNW=Array.from({length:10},(_,i)=>({k:'s'+i,x:9+i%5,y:14+(i/5|0)})); let snowT=30;
CROPS.iceflower={seed:60,sec:130,n:1,rare:1,get season(){ return season(); }}; NOTES.iceflower='只在雪地開花。帶到平地也種得活，只是長得慢，也不會結種子。';
const snowG=k=>{ const t=S.snow?.[k]; if(t===undefined||t===null) return -1; const p=(nowT()-t)/SNOWSEC; return p>=1?3:p>=.5?2:p>=.15?1:0; };
const snowSpots=()=>S.map=='mount'&&S.sno?SNW.filter(c=>{ const g=snowG(c.k); return g==3||g<0; }).map(c=>({id:'snow-'+c.k,t:snowG(c.k)==3?'採收冰晶花':S.seeds.iceflower>0?`種冰晶花（種子 ${S.seeds.iceflower} 包）`:'空的雪地',x:c.x*T+8,y:c.y*T+10,r:13})):[];
function snowUse(k){ const c=SNW.find(c=>c.k==k), g=snowG(k), x=c.x*T+8, y=c.y*T+10; if(g==3){ const n=Math.random()<.35?2:1, s=Math.random()<.35?2:1; delete S.snow[k]; S.seeds.iceflower=(S.seeds.iceflower||0)+s; liftUp('iceflower',n); float('mount',x,y-20,`種子 +${s}`,'#dff4ff'); burst(x,y,'#dff4ff',14); ringFx(x,y,'#bfe8ff',24); bump('snowh'); me().crops++; return save(); }
  if(g>=0) return; if(!(S.seeds.iceflower>0)) return toast('冰晶花種子用完了。等空地自己長出來，或採收別的'); S.seeds.iceflower--; (S.snow??={})[k]=Math.round(nowT()); P.act={k:'plant',i:-1,t:0,d:.4,hit:9,list:[]}; sfx('plant'); burst(x,y,'#ffffff',10); save(); hud(); }
function snowStep(dt){ if(!S.sno||(snowT-=dt)>0) return; snowT=50; if(net.on&&!net.leader) return; const e=SNW.filter(c=>snowG(c.k)<0); if(e.length&&Math.random()<.4){ (S.snow??={})[pick(e).k]=Math.round(nowT()-SNOWSEC*.4); save(); } }
function snowDraw(L){ if(!S.sno) return; L.push([-2,()=>{ for(const c of SNW) spr(cx,'snowsoil',c.x*T,c.y*T); }]); for(const c of SNW){ const g=snowG(c.k); if(g>=0) L.push([c.y*T+13,()=>{ const x=c.x*T,y=c.y*T; if(!g){ cx.fillStyle='#8fb0d0'; cx.fillRect(x+6,y+8,4,2); return; } cx.save(); cx.translate(x+8,y+13); cx.transform(1,0,-Math.sin(clock*1.6+c.x)*.06,1,0,0); { const a=ATLAS['ifl'+g]; spr(cx,'ifl'+g,-a[2]/2,-a[3]+(a[2]==22?2:0)); } cx.restore(); if(g==3&&(clock*.8+c.x*.4)%1.6<.3){ cx.fillStyle='#fff'; cx.fillRect(x+11,y-2,1,5); cx.fillRect(x+9,y,5,1); } }]); } if(!panel) label('雪山農田',11.5*T,13.5*T,'#fff',7,'#34325acc'); }

// ---- 湖中女神、美人魚：大張手繪立繪，會眨眼、呼吸，表情跟著事件變
const MIM={}; const mim=()=>{ if(!MIM.a){ const v=document.querySelector('script[src*="potion.js"]')?.src.match(/\?.*/)?.[0]||''; for(const [k,f] of [['a','myth.webp'],['b','mythbg.jpg']]){ MIM[k]=new Image(); MIM[k].onload=()=>{ document.querySelectorAll('[data-myth] canvas').forEach(c=>mythFace(c,c.parentNode.dataset.myth)); }; MIM[k].src=f+v; } } return MIM; };
const mspr=(x,n,X,Y,s)=>{ const a=MYA[n], I=mim().a; if(I.naturalWidth) x.drawImage(I,a[0],a[1],a[2],a[3],X-a[4]*s,Y-a[5]*s,a[2]/MYK*s,a[3]/MYK*s); };
function mythFace(c,who){ const x=c.getContext('2d'); if(!mim().a.naturalWidth) return; x.fillStyle=who=='goddess'?'#cfe6f4':'#ffd8b0'; x.fillRect(0,0,96,96); const s=.86, X=who=='goddess'?48:60, Y=104; mspr(x,who,X,Y,s); mspr(x,(who=='goddess'?'g':'m')+'_n',X-(who=='goddess'?0:14*s),Y,s); }
const MFACE=m=>m.end?m.good?'joy':m.who=='goddess'?'mad':'sly':{angry:'mad',wash:'oh',prank:'sly',song:'sing',gift:'joy',trade:'n',bless:'joy'}[m.ev]||'n';
let mT=0, mBl=3, mIn=0; function mythDraw(dt){ const c=$('mythc'), m=myth; if(!c||!m) return; const x=c.getContext('2d'), W=320, H=214; mT+=dt; mIn=Math.min(1,mIn+dt*2.2); if((mBl-=dt)<-.13) mBl=rand(1.6,4.4); x.setTransform(c.width/W,0,0,c.width/W,0,0); const g=m.who=='goddess', I=mim(); if(!I.b.naturalWidth||!I.a.naturalWidth) return;
  x.drawImage(I.b,0,g?0:560,800,560,-4+(calm?0:Math.sin(mT*.4)*2),-6,328,230); for(let i=0;i<14;i++){ const a=(mT*(.08+i%3*.03)+i*.137)%1, X=(i*61)%320+Math.sin(mT+i)*5, Y=g?214-a*190:200-a*110; x.globalAlpha=Math.sin(a*Math.PI)*.8; x.fillStyle=g?'#ffffff':'#fff4c4'; x.beginPath(); x.arc(X,Y,g?1.8+i%3*.6:1.4,0,7); x.fill(); } x.globalAlpha=1;
  const e=1-(1-mIn)**3, bob=calm?0:Math.sin(mT*1.8)*2.2, X=g?160:150, Y=(g?116:112)+(1-e)*150+bob, br=1+Math.sin(mT*1.8)*.006, s=.96, f=MFACE(m), shy=f=='mad'&&!calm?Math.sin(mT*26)*.7:0; x.save(); x.translate(X+shy,Y); x.scale(s,s*br); mspr(x,m.who,0,0,1); const fx=g?0:-14, pre=g?'g_':'m_'; mspr(x,pre+((f=='n'||f=='mad')&&mBl<0?'b':f),fx,0,1); x.restore();
  const w=x.createLinearGradient(0,176,0,214); w.addColorStop(0,g?'rgba(90,176,220,0)':'rgba(50,120,170,0)'); w.addColorStop(1,g?'rgba(70,150,205,.92)':'rgba(40,100,160,.9)'); x.fillStyle=w; x.fillRect(0,176,320,40); x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=1.6; for(let i=0;i<3;i++){ const q=(mT*.35+i/3)%1; x.globalAlpha=(1-q)*.8; x.beginPath(); x.ellipse(X,200,50+q*80,7+q*9,0,0,7); x.stroke(); } x.globalAlpha=1; if(f=='sing') for(let i=0;i<3;i++){ const q=(mT*.4+i/3)%1; x.globalAlpha=1-q; x.fillStyle='#fff'; x.font='18px Huninn,sans-serif'; x.fillText('♪',205+i*22+Math.sin(q*6)*8,92-q*60); } x.globalAlpha=1; }
V.myth=()=>{ const m=myth; if(!m) return ''; if(!m.end) mIn=m.shown?1:0; m.shown=1; return `<div class="mythw"><canvas id="mythc" width="640" height="428"></canvas><b>${MYTH[m.who]}</b></div><div class="done my"><p>${m.text}</p>${m.end?`<p class="${m.good?'rec':'bad'}">${m.end}</p>`:''}</div><div class="foot">${m.end?'<button class="big" data-close>好</button>':m.btns.map(([t,k],i)=>`<button class="big ${i?'alt':''}" data-fz="${k}">${t}</button>`).join('')}</div>`; };
