// ===== 遊戲狀態、經營系統與介面 =====
const SAVE_KEY='heli-village-1';
const DISC={100:1,90:.8,80:.65,70:.5};   // 折扣越多，客人來得越快
let S, talk=null, slotAt=0, panel=null, started=false, muted=false, ended=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newDay=()=>({sales:{}, buy:0, invest:0, start:0, kills:0, harvest:0, gather:0, orders:0, miss:0, k:{}, tips:0});
const DEBRIS=['weed','weed','twig','weed','rock','weed',null,'twig'];
function freshState(){
  const o={v:5,day:1,t:0,coins:START_COINS,inv:{},seeds:{carrot:6},cost:{seed_carrot:4},price:{},disc:100,shop:0,shelf:[],love:{},met:{},
    plots:Array.from({length:PLOT_MAX},(_,i)=>i>=40?blankPlot():({deb:i%8>1&&i%8<6&&i<8?DEBRIS[i%4]:Math.random()<.6?pick(DEBRIS):null,till:0,c:null,g:0,p:0,w:0})),up:{hoe:0,can:0,sword:0,bag:0,field:0,water:0,wand:0,rod:0,sickle:0,pot:0,tractor:0,pick:0,xbow:0,flint:0,rev:0,rifle:0,coil:0,laser:0,radar:0},trn:{},rst:{},hyb:{},dyc:{},bln:0,whl:0,whd:{},gk:{},smt:{},lift:0,wp:'',proj:{},bag:{},hp:100,sel:'carrot',
    map:'farm',x:8*T,y:10*T,coop:0,rain:0,rings:[],ring:null,chests:{},deep:0,seen:{},gift:{},trees:[null,null,null,null],sap:{},decor:[],contest:0,hens:[],eggs:[],mail:0,hot:'carrot',econ:0,offers:null,orders:null,bounty:null,deco:{},furn:{},dens:{},den:'',mt:0,camp:0,mchest:{},flags:{},giant:0,alc:{},psh:{},pbk:{},pcb:{},pvu:{},pmp:{},pch:{},snow:{},slp:{},npx:{},bots:{},hg:{},trk2:{},cmpa:{},cmk:0,sno:0,horses:{},rd:{},bets:{},filt:{},hop:{},bikes:{},trk:null,mach:{},gh:{},tech:{},rub:{},fx:{},buf:{},rec:{},mp:60,el:'fire',nb:{},nbs:{},nbDay:0,nbIn:'',fset:0,glow:0,poured:0,goals:[],ach:{},grown:0,starDay:0,tgift:0,best:0,today:newDay(),players:{},cur:null,stat:{},quest:0,won:0,sm:0,flv:{},big:{},ob:{},sp:{},fl:{},tr:{},bs:{},rl:{},bg:{}};
  o.today.start=o.coins; for(const k in ITEMS) o.price[k]=ITEMS[k].base; return o;
}
const me=()=>S.players[S.cur]||{c:0,kills:0,crops:0,sold:0,days:0};
const playing=()=>started&&!panel&&!build;
function save(){ if(net.on) return pushState(); try{ localStorage.setItem(SAVE_KEY,JSON.stringify(S)); }catch(e){} }
function load(){ try{ const o=JSON.parse(localStorage.getItem(SAVE_KEY)); if(!o) return null; const f=freshState(), n=Object.assign({},f,o,{econ:o.econ||0,up:{...f.up,...o.up},today:{...newDay(),...o.today}});
  while(n.plots.length<PLOT_MAX) n.plots.push(blankPlot());
  n.v=5; if(n.map=='gh'||n.map=='resto'||n.map=='sky') n.map='land',n.x=20*T,n.y=48; if(n.map=='derby'||n.map=='beach') n.map='home',n.x=140,n.y=72; if(n.map=='mount'){ n.map='forest'; n.x=TRAIL.x-6; n.y=TRAIL.y+8; } if(n.map=='nbh') n.map='home',n.x=140,n.y=72; if(n.map=='den'&&!n.dens?.[n.den]) n.map='home',n.x=140,n.y=72; if(n.map=='mine'){ if(n.mf=='land') n.map='land',n.x=20*T,n.y=48; else n.map='forest',n.x=CAVE.x+32,n.y=CAVE.y+14; } for(const k in n.inv) if(n.inv[k]>0) n.seen[k]=1;
  if(o.v<3){ n.map='farm'; n.x=8*T; n.y=10*T; n.bag={}; for(const k in o.bag) n.inv[k]=(n.inv[k]||0)+o.bag[k]; }
  if(o.v==1){ n.orders=n.offers=null; n.stat={...n.stat,clear:3,sleep:1}; n.shelf=Object.keys(ITEMS).filter(k=>o.inv[k]>0&&ITEMS[k].kind!='mat'&&k!='sugar').slice(0,2); } // 舊版存檔轉換
  if(o.v<5){ for(const k in ITEMS) n.price[k]??=ITEMS[k].base; n.offers=null; n.quest=0; while(QUESTS[n.quest]&&(n.stat[QUESTS[n.quest].k]||0)>=QUESTS[n.quest].n) n.quest++; } // 做過的目標直接跳過
  return n; }catch(e){} return null; }
function addItem(k,n,cost){ const h=S.inv[k]||0; S.cost[k]=((S.cost[k]||0)*h+cost*n)/(h+n||1); S.inv[k]=h+n; see(k); }
function bump(k,n=1){ S.stat[k]=(S.stat[k]||0)+n; if(k=='kill')S.today.kills+=n; if(k=='harvest')S.today.harvest+=n; if(k=='gather')S.today.gather+=n; if(k=='order')S.today.orders+=n; checkQuest(); }
function checkQuest(){ if(net.on&&!net.leader) return hud(); let q; while((q=QUESTS[S.quest])&&(S.stat[q.k]||0)>=q.n){ S.quest++; S.coins+=15; if(started){ glowUp(1); cheer({tag:'目標完成',icon:gl(3),title:q.t,sub:'微光 +1，15 元'}); } } checkJoy(); hud(); }
function log(k,n,rev){ const s=S.today.sales[k]||(S.today.sales[k]={n:0,rev:0,cost:0}); s.n+=n; s.rev+=rev; s.cost+=(S.cost[k]||0)*n; }

const tierOpen=k=>{ const C=CROPS[k]; return !C.rare&&(!C.tier||C.tier==1&&(S.stat.harvest||0)>=6||S.shop>=1); }, cropOpen=k=>CROPS[k].season!=season()?S.map=='gh'&&S.seeds[k]>0:S.seeds[k]>0||tierOpen(k), seedP=(k,q)=>disc(inSeason(k)?q:q*2);
const openCrops=()=>CROP_KEYS.filter(cropOpen).concat(HERBS.filter(k=>S.seeds[k]>0&&(k=='iceflower'||S.map=='land')),HYB.filter(k=>S.seeds[k]>0)), recipeOpen=r=>S.rec?.[r.out]?true:r.find?false:r.folk?(S.love[r.folk]||0)>=9||S.stat['learn_'+r.folk]>0:r.lv<=S.shop;
const bigPacks=()=>{ if(S.up.tractor&&S.offers) for(const k of CROP_KEYS) if(S.offers[k]&&!S.offers[k].some(o=>o[0]==20)) S.offers[k].push([20,Math.round(20*CROPS[k].seed*.85)]); }; // 有耕耘機後，種子店賣 20 包的大包裝
function rollDay(){
  const sell=Object.keys(ITEMS).filter(k=>ITEMS[k].kind=='crop'?cropOpen(k)&&inSeason(k):ITEMS[k].kind=='food'?!ITEMS[k].q&&known(k):ITEMS[k].kind=='wild');
  S.hot=pick(sell);
  S.rain=S.day>2&&S.day%5&&season()!=3&&Math.random()<.24?1:0;
  S.offers={}; for(const k of CROP_KEYS){ const u=CROPS[k].seed; S.offers[k]=[[1,u],[5,5*u]]; if(S.shop>=3) S.offers[k].push([8,Math.round(8*u*rand(.76,.95))]); } bigPacks();
  S.orders=(S.stat.sold||0)>=3?Array.from({length:[1,2,3,3][S.shop]},()=>mkOrder()):[];
  const k=S.day<4?'mole':pick(['mole','bat','ghost']), n=k=='ghost'?3:5; S.bounty={k,n,pay:n*(ENEMIES[k].hp>40?30:16),done:0}; S.soup=0;
}
function choose(c){
  const list=S.shelf.slice(0,SHOP[S.shop].slots).filter(k=>k&&S.inv[k]>0), say=t=>{c.say=t;c.sayT=1.7;};
  if(c.vip&&(S.stat.sold||0)>=3&&newOrder(c)) return null;
  if(!list.length){ say('今天沒賣東西嗎？'); return null; }
  let p; const k=(H=>H.length&&Math.random()<.5?pick(H):pick(list))(list.filter(k=>rootOf(k)==S.hot)), _=p=sellPrice(k), many=Math.max(0,(S.today.sales[k]?.n||0)-6), r=p/(ITEMS[k].base*(rootOf(k)==S.hot?1.4:1)*(fest()?1.25:1))+many*.05; // 同一種一天賣超過 6 個，客人會慢慢買膩
  if(Math.random()<(S.shop?1/(1+Math.exp((r-1.28)*6)):.96)){
    const n=Math.min(S.inv[k],1+(r<.92&&Math.random()<.7?1:0)+(r<.75&&Math.random()<.6?1:0));
    S.inv[k]-=n; S.cost[k]=S.cost[k]||0; p=boost(p); say(r<.85?'好便宜！':pick(['看起來好好吃！','就買這個！','我喜歡這個'])); return {k,n,p};
  }
  S.today.miss++; say(many>3?`${ITEMS[k].name}買過了，有別的嗎？`:`${ITEMS[k].name}有點貴…`); return null;
}
function finish(c,b,tip){ tip+=b.gift||0; const rev=b.p*b.n; if(bless('tip')) tip+=Math.max(1,Math.round(rev*.15)); log(b.k,b.n,rev); S.coins+=rev+tip; S.today.tips+=tip; me().sold+=rev+tip; bump('sold',b.n);
  float(c.map,c.x,c.y-46,`+${rev}`+(tip?`　小費 +${tip}`:''),'#ffe48a'); const cn=chain('coin',6); if(S.map==c.map){ coinFx(c.x,c.y-30,rev+tip); praise('coin',cn,c.x,c.y-62); } for(let i=0;i<6&&S.map==c.map;i++) parts.push({x:c.x,y:c.y-30,vx:rand(-40,40),vy:rand(-80,-30),t:.5,col:'#ffc83c'}); if(tip){ c.say='謝謝老闆！'; c.sayT=1.5; } sfx('coin',pitch(cn)); hud(); }
const sellPrice=k=>Math.max(1,Math.round(S.price[k]*S.disc/100));
const has=need=>Object.entries(need).every(([k,n])=>(S.inv[k]||0)>=n);
const spend=need=>{ for(const k in need) S.inv[k]-=need[k]; };

// ---- 聲音（程式合成，不需音檔）
let ac; const TONES={hoof:[[95,.05]],neigh:[[880,.09],[1040,.1],[760,.1],[620,.16]],gun:[[523,.1],[784,.22]],fire:[[180,.05],[320,.06],[520,.1]],boom:[[140,.08],[90,.16]],ice:[[1568,.05],[2093,.06],[1760,.05],[2637,.14]],zap:[[1200,.03],[300,.03],[1500,.03],[200,.1]],odd:[[330,.1],[311,.1],[247,.2]],music:[[659,.16],[784,.16],[988,.2],[880,.16],[784,.16],[659,.2],[587,.16],[659,.36]],spark:[[784,.06],[1175,.12]],tick:[[1047,.03]],find:[[659,.07],[988,.07],[1319,.16]],grand:[[523,.1],[523,.05],[659,.1],[784,.1],[1047,.14],[1319,.3]],star:[[1568,.09],[1319,.09],[1047,.09],[784,.2]],down:[[330,.05],[494,.05],[659,.1]],get:[[660,.07],[880,.1]],coin:[[988,.06],[1319,.14]],dig:[[150,.07]],plant:[[330,.06],[440,.06]],water:[[520,.05],[420,.05],[600,.05]],swing:[[240,.05]],hit:[[180,.06],[110,.07]],ouch:[[200,.1],[130,.15]],win:[[523,.09],[659,.09],[784,.2]],no:[[200,.12]],spin:[[300,.05],[420,.05],[560,.07]],roll:[[260,.05],[190,.06]],pull:[[120,.06],[260,.08]],lift:[[523,.07],[659,.07],[784,.07],[1047,.22]],ripe:[[880,.06],[1175,.1]],door:[[330,.05],[220,.08]],hen:[[880,.05],[740,.05],[988,.09]],meow:[[700,.08],[900,.1],[640,.16]],bell:[[1319,.08],[1047,.16]],night:[[523,.18],[440,.18],[392,.18],[330,.4]]};
// 背景音樂：村莊輕快、森林低沉
const TUNE={v:[[76,79,81,79,76,74,72,0,74,76,79,76,74,72,69,0,72,74,76,79,81,79,84,0,81,79,76,74,72,74,72,0],[48,55,43,50,45,52,41,48]],f:[[69,0,72,71,0,69,64,0,65,0,69,67,0,64,62,0,69,0,72,74,0,72,76,0,74,72,71,69,0,68,69,0],[45,45,41,41,38,38,40,40]]};
let music=true, beat=0, nextT=0;
setInterval(()=>{ if(!ac||muted||cook||!music||!started||document.hidden||ac.state!='running') return; if(nextT<ac.currentTime) nextT=ac.currentTime+.05;
  while(nextT<ac.currentTime+.35){ const f=wild(), st=f?.3:.25, [m,b]=TUNE[f?'f':'v'], n=m[beat%32], play=(k,ty,v,d)=>{ const o=ac.createOscillator(),g=ac.createGain(); o.type=ty; o.frequency.value=440*2**((k-69)/12); g.gain.setValueAtTime(0,nextT); g.gain.linearRampToValueAtTime(v,nextT+.02); g.gain.exponentialRampToValueAtTime(.0005,nextT+d); o.connect(g).connect(ac.destination); o.start(nextT); o.stop(nextT+d+.02); };
    if(n) play(n,'triangle',.028,st*1.7); if(beat%4==0) play(b[Math.floor(beat/4)%8],'sine',.04,st*3.4); beat++; nextT+=st; } },120);
function sfx(n,semi=0){ if(muted||!started) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); let t=ac.currentTime; for(const [f,d] of TONES[n]){ const o=ac.createOscillator(),g=ac.createGain(); o.type=n=='hit'||n=='ouch'||n=='dig'?'triangle':'square'; o.frequency.value=f*2**(semi/12); g.gain.setValueAtTime(.035,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+d); t+=d*.8; } }catch(e){} }

// ---- 介面
// 介面裡的物品一律用手繪圖：作物在 goods.png，其他在 items.png；地圖上仍是像素圖。特級料理加一顆金星
document.documentElement.style.setProperty('--items',`url(${new URL('items.png?'+(document.querySelector('script[src*="merge.js"]')?.getAttribute('src').split('?')[1]||''),location.href).href})`);
const IT_IX=Object.fromEntries(IT_N.map((k,i)=>[k,i]));
const ic=(n,s=2)=>{ if((n=='i_magnet'||n=='i_hema')&&!S?.gk?.[n.slice(2)]) n+='0'; const a=ATLAS[n]||[0,0,16,16]; { const q=/^i_.+Q$/.test(n), b=q?n.slice(0,-1):n, i=IT_IX[b], w=Math.round(Math.max(q?16:a[2],q?16:a[3])*s), k=n.slice(2), g=n.startsWith('i_')&&ITEMS[k]?GD_ORDER.indexOf(rootOf(k)):-1;
  if(i!==undefined) return `<i class="ic itm${q?' tq':''}" style="width:${w}px;height:${w}px;background-size:${w*12}px ${w*IT_ROWS}px;background-position:-${i%12*w}px -${(i/12|0)*w}px"></i>`;
  if(g>=0){ const l=lvOf(k), z=l>1?1.1:1.36, W=w*z, o=(W-w)/2; return `<i class="ic itm gdi" style="width:${w}px;height:${w}px;background-size:${W*16}px ${W*4}px;background-position:-${g*W+o}px -${(l-1)*W+o}px"></i>`; } } return `<i class="ic" style="width:${a[2]*s}px;height:${a[3]*s}px;background-position:-${a[0]*s}px -${a[1]*s}px;background-size:${raw.naturalWidth*s}px ${raw.naturalHeight*s}px"></i>`; };
const face=(c,s=2,t='c')=>{ if(typeof c=='string'){ const a=ATLAS['a_'+c]; return `<i class="ic" style="width:${24*s}px;height:${29*s}px;margin:0 -${4*s}px;background-position:-${(a[0]+144)*s}px -${(a[1]+33)*s}px;background-size:${raw.naturalWidth*s}px ${raw.naturalHeight*s}px"></i>`; } const a=ATLAS[t+c]; return `<i class="ic" style="width:${16*s}px;height:${27*s}px;background-position:-${(a[0]+288)*s}px -${(a[1]+5)*s}px;background-size:${raw.naturalWidth*s}px ${raw.naturalHeight*s}px"></i>`; };
const needs=need=>Object.entries(need).map(([k,n])=>{ const h=S.inv[k]||0; return `<span class="need ${h>=n?'ok':''}" data-src="${k}" role="button" tabindex="0">${ic('i_'+k,1.5)}${ITEMS[k].name} ${h}/${n}</span>`; }).join('');
let uiFix=()=>{}; let toastT; function toast(t){ const e=$('toast'); e.textContent=t; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),2600); }
function hud(){
  if(!started) return; trayHud();
  { const G=S.goals||[], n=G.filter(g=>g.done).length, e=$('goals'), g0=Math.max(0,S.glow||0); $('glowc').hidden=!(g0||S.poured); $('glown').textContent=g0; e.hidden=!G.length||wild()&&innerWidth<600; const now=G.map(gNow), ch=hud.g?.length==now.length?now.findIndex((v,i)=>v>hud.g[i]&&!G[i].done):-1; if(ch>=0){ hud.m=ch; hud.mt=clock+2; } hud.g=now; const live=hud.mt>clock&&G[hud.m]&&gDef(G[hud.m]); e.classList.toggle('go',!!live); e.innerHTML=live?`${gDef(G[hud.m]).t} ${now[hud.m]}/${G[hud.m].n}`:`小目標 ${G.map(g=>`<i class="d ${g.done?'on':''}"></i>`).join('')}`; }
  $('day').textContent=`第 ${S.day} 天・${SEASONS[season()]}${fest()?'・市集日':raceDay()?'・賽馬日':S.rain?'・雨':''}`; const mx=maxHp(); $('hpbar').style.width=clamp(S.hp/mx,0,1)*100+'%'; $('hpn').textContent=`${Math.max(0,S.hp)}/${mx}`; $('lv').textContent=level();
  const n=bagCount(); $('bagn').textContent=`${n}/${bagMax()}`; $('bag').classList.toggle('full',n>=bagMax()); $('atk').textContent=atk();
  const q=QUESTS[S.quest]; $('quest').innerHTML=q?`<b>目標</b> ${q.t}${q.n>1&&q.k!='shoplv'?`（${Math.min(S.stat[q.k]||0,q.n)}/${q.n}）${pbar(S.stat[q.k]||0,q.n)}`:''}`:S.sp?.end?'<b>故事完成了！</b> 繼續過你們的日子吧':'<b>目標</b> 打開村莊手帳，看看流星的秘密';
  const food=FOODS.reduce((a,k)=>a+(S.inv[k]||0),0);
  const inWild=wild(); if(!cropOpen(S.sel)||HERBS.includes(S.sel)&&!(S.seeds[S.sel]>0)) S.sel=openCrops()[0]||'carrot'; $('hpc').hidden=!inWild; $('bag').hidden=!inWild; $('mpc').hidden=$('magicb').hidden=!inWild||!S.up.wand; mpHud(); $('rollb').hidden=!inWild; $('gunb').hidden=!inWild||!curGun(); $('quest').hidden=inWild&&innerWidth<600; $('hot').hidden=!!maps[S.map].room&&S.map!='gh';
  const bar=!inWild? openCrops().map((k,i)=>`<button data-seed="${k}" class="${S.sel==k?'on':''}" aria-label="${ITEMS[k].name}種子">${gd(k,42)}<b>${S.seeds[k]||0}</b><kbd>${i+1}</kbd></button>`).join('')+`<button data-meal aria-label="餐盒">${ic('i_soup')}<b>${edibles().length?'吃':''}</b><kbd>F</kbd></button>`
    : elBtns()+gunBtns()+`<button data-eat aria-label="吃料理">${ic('i_soup')}<b>${food}</b><kbd>F</kbd></button><button data-meal aria-label="餐盒"><b style="position:static">餐盒</b><kbd>G</kbd></button>`;
  if($('hot').dataset.h!=bar){ $('hot').innerHTML=bar; $('hot').dataset.h=bar; }
}
function tick(){ // 每幀更新的小文字
  fxHud(); if(hud.mt&&clock>hud.mt){ hud.mt=0; hud(); }
  const f=S.t/DAY_SECONDS, mi=6*60+f*14*60, h=Math.floor(mi/60), m=Math.floor(mi%60/10)*10; $('clock').textContent=`${h}:${String(m).padStart(2,'0')}${S.map=='mount'?`　海拔 ${alt(S.y)} 公尺`:''}`; $('daybar').style.width=f*100+'%';
  let t=''; if(build) t=buildHint(); else if(P.sit) t='站起來'; else if(P.trac) t=tracMode=='sow'?'換成收割':'換成播種'; else if(P.fish) t=biting()?'就是現在！快拉！':'等浮標沉下去…'; else if(tracNear(17)) t='使用耕耘機'; else if(!wild()){ const i=tillable()?target():-1, s=nearSpot(), ru=i<0?nearRub():-1; t=P.act?'':i>=0?plotAction(i).t:ru>=0?rubText(ru):s?(s.id=='till'&&queue().length?'幫客人結帳':s.t):''; } else { const n=maps[S.map].nodes.find(n=>dist(n,S)<24), s=nearSpot(); t=s?s.t:n?'採集'+ITEMS[NODES[n.k].item].name:''; }
  const e=$('prompt'); if(e.dataset.t!=t){ e.dataset.t=t; e.innerHTML=t?`<kbd>空白鍵</kbd>${t}`:''; e.classList.toggle('on',!!t); }
}
// ---- 走近後按動作鍵
const say=(name,face,text,btns)=>{ talk={name,face,text,btns:btns||[]}; openPanel('talk'); };
function interact(id){
  const [a,b]=id.split('-');
  if(a=='nbf') return nbFind(b); if(a=='folk'&&!FOLK[b].nb&&nbDeliver(b)) return;
  if(a=='folk'&&!FOLK[b].nb){ const f=FOLK[b]; f.d=Math.abs(S.x-f.x)>Math.abs(S.y-f.y)?(S.x>f.x?0:2):(S.y>f.y?3:1); let gift='';
    if(S.met[b]!=S.day){ S.met[b]=S.day; S.love[b]=(S.love[b]||0)+1; if(S.love[b]%3==0){ const k=giftSeed(); S.seeds[k]=(S.seeds[k]||0)+3; gift=`　這 3 包${ITEMS[k].name}種子送你！`; } sfx('get'); }
    const r=RECIPES.find(r=>r.folk==b), h=Math.min(10,Math.floor((S.love[b]||0)/3)); let extra=''; if(r&&recipeOpen(r)&&!S.stat['learn_'+b]){ S.stat['learn_'+b]=1; extra=`<br>我們是好朋友了，教你做「${ITEMS[r.out].name}」！家裡或大店的廚房都能煮。`; sfx('win'); }
    slotAt=b; return say(f.name,f.c,(madAt(b)?pick(MADSAY):pick(f.say)).replace('{hot}',ITEMS[S.hot].name)+gift+extra+`<br><span class="hearts">${'♥'.repeat(h)}<i>${'♥'.repeat(10-h)}</i></span>`,[...(S.gift[b]==S.day?[]:[['送禮物','give']]),...potBtn(b),['再見','close']]); }
  if(a=='slot'){ slotAt=+b; return openPanel('slot'); }
  if(id=='till'){ const c=queue()[0]; if(c){ if(Math.abs(c.x-maps.store.till.x)<4){ if(net.on&&!net.owner){ if(c.asked) return; c.asked=1; sendOp(net.ownerId,{a:'serve',i:c.nid}); sfx('coin'); } else checkout(c,1); bump('serve'); } return; } return openMerge(); }
  if(id=='price') return openPanel('counter');
  if(a=='filt') return filtUse(+b);
  if(id=='trac') return openPanel('trac');
  if(id=='bike') return openPanel('bike');
  if(id=='bed') return say(S.cur,'me','要上床睡覺，結束今天嗎？',[['睡覺','sleep'],['再等一下','close']]);
  if(id=='cat'){ float('home',93,78,'♥','#ff8aa0'); sfx('meow'); for(let i=0;i<6;i++) parts.push({x:93,y:82,vx:rand(-30,30),vy:rand(-50,-20),t:.6,col:'#ff8aa0',g:0}); return; }
  if(id=='fish') return cast();
  if(a=='use') return useDeco(id.slice(4));
  if(a=='ware'){ wareAt=wares()[+b]; return openPanel('ware'); }
  if(a=='folk'&&FOLK[b].nb) return talkNb(b);
  if(a=='sit') return sitOn(id.slice(4));
  if(a=='play') return playMusic(id.slice(5));
  if(id=='den') return Object.keys(S.dens).some(n=>n!=S.cur)?openPanel('dens'):visitDen(S.cur);
  if(id=='vtree') return visitTree();
  if(id=='cave'){ S.mf='forest'; return openPanel('mine'); }
  if(id=='booth') return openBooth();
  if(id=='finfo') return openPanel('fish');
  if(id=='trail') return openPanel('mt');
  if(id=='gate') return openPanel('gate');
  if(a=='rest') return restAt(+b);
  if(a=='mchest') return openMChest(+b);
  if(id=='peak') return plantFlag();
  if(id=='giant') return talkGiant();
  if(a=='tree') return useTree(+b);
  if(id=='contest') return S.contest==S.day?say('主持人',12,'今天的比賽結束了，下次市集日再來挑戰！'):openPanel('contest');
  if(id=='shopcat'){ const m=maps.store.cat; float('store',m.x,m.y-14,'♥','#ff8aa0'); return sfx('meow'); }
  if(id=='up') return toSurface();
  if(id=='down') return toFloor(maps.mine.floor+1);
  if(id=='chest') return openChest();
  if(id=='mail'){ if(!hasMail()) return say('信箱','mail','今天沒有新的信。'); const l=todayLetter(); S.mail=S.day; bump('mail'); sfx('get'); let t=esc(l.text); if(l.gift){ const [a,k,n]=l.gift; if(a=='seed') S.seeds[k]=(S.seeds[k]||0)+n; else addItem(k,n,0); t+=`<br>信裡附上了${ITEMS[k].name}${a=='seed'?'種子':''} ×${n}！`; hud(); } return say(l.from+'寄來的信','mail',t); }
  if(a=='hen'){ const h=S.hens[+b], p=HENS[+b]; for(let i=0;i<6;i++) parts.push({x:p.x,y:p.y-14,vx:rand(-26,26),vy:rand(-45,-20),t:.6,col:'#ff8aa0',g:0}); float('farm',p.x,p.y-20,h.pet==S.day?'咕咕！':'♥ 明天會多下一顆蛋','#ffd0da'); h.pet=S.day; p.vx=p.vy=0; p.tm=1.5; return sfx('hen'); }
  if(a=='nest'){ const n=S.eggs[+b]||0; if(!n) return toast(S.hens[+b]?'還沒下蛋，明天早上再來':'這個窩還是空的'); S.eggs[+b]=0; bump('egg',n); return liftUp('egg',n); }
  if(id=='wish'){ if(S.wish==S.day) return say('噴水池','coin','今天已經許過願了。'); return say('噴水池','coin','要丟 1 元許願嗎？聽說偶爾會有好事發生。',[['丟 1 元','wish'],['不用了','close']]); }
  if(id=='board'&&(S.stat.sold||0)<3) return say('公布欄','fu','目前還沒有點單。先擺攤賣出 3 件商品，客人就會來訂貨了。');
  if(id=='inn') return S.soup?say('老闆娘',9,'今天的熱湯已經給你囉，明天再來！'):(S.soup=1,addItem('soup',1,0),sfx('get'),say('老闆娘',9,'辛苦了！這碗蘿蔔湯請你喝，冒險時按 F 就能吃。'));
  if(id=='guest0') return say('旅人',6,'我從很遠的地方來，聽說這裡有間很棒的店。');
  if(id=='guest1') return say('旅人',11,pick(['幽靈會穿過樹木，不要躲在樹後面。','吃了南瓜派，連幽靈都不怕！','金色的石頭裡有礦石，要多敲幾下。']));
  openPanel(id=='smith'?'guild':id);
}
function openPanel(id){ if(id!='merge') mg=null; if(cook) endCook(false); panel=id; keys.act=false; joy.x=joy.y=0; $('modal').classList.add('on'); $('modal').classList.toggle('low',id=='talk'); draw(); sc().scrollTop=0; if(id=='end'){ $('box').classList.add('fresh'); countUp(); } if(id!='stall') $('toast').classList.remove('on'); }
function closePanel(){ if(panel=='alch') return closeAlch(); if(panel=='myth'&&myth&&!myth.end) return; if(cook) endCook(false); if(race) endRace(2); if(panel=='raced'&&clock-raceEnd<1.2) return; if(panel=='vs'&&inviteFrom){ sendOp(inviteFrom.f,{a:'vsno',n:S.cur}); inviteFrom=null; } if((['title','end','wait'].includes(panel)||(panel=='who'&&needWho))) return; panel=null; document.activeElement?.blur(); $('modal').classList.remove('on'); save(); hud(); }
const V={}; // 每個面板的內容
// 視窗：標題緞帶、錢袋、關閉鈕在外面，內容放在可以捲動的 .ubd
const sc=()=>document.querySelector('#box .ubd')||$('box');
const wrap=(title,body,sub='')=>{ const m=sub&&sub==wallet(); return `<header><h2>${title}</h2>${m?`<span class="money"><i></i><span>${S.coins} 元</span></span>`:''}${panel=='title'||panel=='end'||(panel=='who'&&needWho)?'':`<button class="x${m?'':' xr'}" data-close aria-label="關閉">✕</button>`}</header><div class="ubd">${sub&&!m?`<p class="sub">${sub}</p>`:''}${body}</div>`; };
const wallet=()=>`<span class="wal">${ic('i_coin',1.5)}${S.coins} 元</span>`;

const hello=(id,t)=>`<div class="hello">${face(KEEPERS[id].c,3,'n')}<p><b>${KEEPERS[id].name}</b><br>${t}</p></div>`;
const row=(icon,title,sub,btns,cls='')=>`<div class="row ${cls}">${icon}<div class="g"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</div><div class="btns">${btns}</div></div>`;
V.shop=()=>wrap('種子店', hello('shop',S.shop>=3?'老闆好！大包裝今天有特價，算算看吧。':'歡迎光臨！今天想種什麼呢？')
  +CROP_KEYS.filter(k=>inSeason(k)&&!CROPS[k].rare&&cropOpen(k)).map(k=>row(ic('i_'+k),ITEMS[k].name+'種子',`已有 ${S.seeds[k]||0} 包，${SEASONS[CROPS[k].season]}天作物`,S.offers[k].map(([n,q],i)=>[n,disc(q),i]).map(([n,p,i])=>`<button data-buy="${k},${i}" ${S.coins<p?'disabled':''}><b>${n} 包</b>${p} 元</button>`).join(''))).join('')
  +(ghAt()?`<details open><summary>溫室種子（不是這一季的，價錢比較高）</summary>${CROP_KEYS.filter(k=>!inSeason(k)&&!CROPS[k].rare&&tierOpen(k)).map(k=>row(ic('i_'+k),ITEMS[k].name+'種子',`已有 ${S.seeds[k]||0} 包，只能種在溫室`,S.offers[k].slice(0,2).map(([n,q],i)=>`<button data-buy="${k},${i}" ${S.coins<seedP(k,q)?'disabled':''}><b>${n} 包</b>${seedP(k,q)} 元</button>`).join(''))).join('')}</details>`:'')
  +(S.shop>=1?row(ic('i_sugar'),'糖',`做果醬用，已有 ${S.inv.sugar||0} 個`,[1,4].map(n=>`<button data-mat="sugar,${n},${disc(n*4)}" ${S.coins<disc(n*4)?'disabled':''}><b>${n} 個</b>${disc(n*4)} 元</button>`).join('')):'')
  +(S.shop>=1?'<h3>果樹苗</h3>'+Object.keys(ORCHARD).map(k=>row(ic('i_'+k),ITEMS[k].name+'樹苗',`種下 3 天後，每天結 2 顆${S.sap[k]?`。手上有 ${S.sap[k]} 株`:''}`,`<button data-sap="${k}" ${S.coins<disc(ORCHARD[k])?'disabled':''}><b>1 株</b>${disc(ORCHARD[k])} 元</button>`)).join(''):'')
  +(S.shop>=1?`<details><summary>冒險素材（比較貴，自己去森林拿不用錢）</summary>${['wood','orei','wing','dust','silver'].map(k=>{const p=disc(Math.round(ITEMS[k].base*2.5)); return row(ic('i_'+k),ITEMS[k].name,`已有 ${S.inv[k]||0} 個`,`<button data-mat="${k},1,${p}" ${S.coins<p?'disabled':''}><b>1 個</b>${p} 元</button>`)}).join('')}</details>`:'')
  +(S.shop>0?'':'<p class="sub">開了大攤位，小綠就會進第三種種子。</p>')+(r=>r?`<div class="row off">${ic('i_'+r,2)}<div class="g"><b>${ITEMS[r].name}種子</b><small>店裡沒有賣。打怪、採集、開寶箱時有機會找到</small></div></div>`:'')(rareNow()), wallet());

// ---- 攤位和店面
const canUp=()=>{ const n=SHOP[S.shop+1]; return n&&S.coins>=n.coin&&has(n.need); };
const upCard=()=>{ const n=SHOP[S.shop+1]; return n?`<div class="up"><b>下一步：${n.name}</b><ul>${n.gain.map(t=>`<li>${t}</li>`).join('')}</ul><div>${needs(n.need)}<span class="need ${S.coins>=n.coin?'ok':''}">${ic('i_coin',1.5)}${S.coins}/${n.coin} 元</span></div><button class="big" data-shopup ${canUp()?'':'disabled'}>升級成${n.name}</button></div>`:'<p class="sub">這裡已經是鎮上最大的店了！</p>'; };
const slotBtn=i=>{ const n=S.shelf[i]?S.inv[S.shelf[i]]||0:0, k=n>0?S.shelf[i]:null; return `<button data-slot="${i}" class="slot ${k&&n?'':'none'}">${k?gd(k,54):'<span class="plus">＋</span>'}<b>${k?`剩 ${n} 個`:'擺商品'}</b></button>`; };
const priceRow=k=>{ const r=S.price[k]/ITEMS[k].base; return `<div class="row sale">${gd(k,40)}<div class="g"><b>${ITEMS[k].name}</b>${S.hot==k?'<em>今日熱門</em>':''}<small>${S.shop>=2?`行情 ${ITEMS[k].base} 元，每個成本 ${Math.round((S.cost[k]||0)*10)/10} 元`:`賣 ${S.price[k]} 元`}</small></div>`
  +(S.shop>=2?`<div class="pr"><button data-p="${k},-1" aria-label="降價">−</button><input id="p-${k}" data-price="${k}" type="number" inputmode="numeric" min="1" max="999" value="${S.price[k]}" aria-label="${ITEMS[k].name}定價"><button data-p="${k},1" aria-label="漲價">＋</button></div>`
  :`<div class="btns seg">${[['便宜',.8],['剛好',1],['貴一點',1.25]].map(([t,f])=>`<button data-lv="${k},${f}" class="${Math.abs(r-f)<.06?'on':''}">${t}</button>`).join('')}</div>`)+'</div>'; };
const listed=()=>[...new Set(S.shelf.slice(0,SHOP[S.shop].slots).filter(k=>k&&S.inv[k]>0))];
V.stall=()=>wrap(SHOP[S.shop].name, `<button class="big" data-mg>整理台和點單${(n=>n?`（${n} 張）`:'')((S.orders||[]).filter(o=>!o.done).length)}</button><p class="sub">點一格，選要賣的東西。${S.shop?'':'客人會自己來買。'}</p><div class="slots">${Array.from({length:SHOP[S.shop].slots},(_,i)=>slotBtn(i)).join('')}</div>${S.shop&&listed().length?'<button class="big alt" data-go="counter">調整售價</button>':''}${(S.stat.sold||0)>=3||S.shop?upCard():''}`);
V.slot=()=>{ const ks=Object.keys(ITEMS).filter(k=>S.inv[k]>0&&k!='sugar'); return wrap('要擺什麼？', ks.length?`<div class="slots">${ks.map(k=>`<button data-put="${k}" class="slot ${S.shelf[slotAt]==k?'on':''}">${gd(k,54)}<b>${ITEMS[k].name}<br>${S.inv[k]} 個</b></button>`).join('')}${S.shelf[slotAt]?'<button data-put="" class="slot none"><span class="plus">✕</span><b>收起來</b></button>':''}</div>`:'<p class="empty">倉庫裡還沒有商品。先去收成作物，或到森林採集。</p>'); };
V.counter=()=>wrap('價目表', `<h3>要賣多少？</h3><p class="sub">今日熱門：${ITEMS[S.hot].name}。同一種商品賣太多，客人會買膩，多擺幾種比較好賣。</p>${listed().map(priceRow).join('')||'<p class="empty">架上還沒有商品，走到展示架旁擺上去吧。</p>'}${S.shop>=2?`<h3>促銷</h3><div class="disc">${[100,90,80,70].map(d=>`<button data-disc="${d}" class="${S.disc==d?'on':''}">${d==100?'不打折':d/10+' 折'}</button>`).join('')}<small>打折時客人來得更快，但每件收得比較少</small></div><h3>店面</h3><button class="big alt" data-go="decor">店面裝潢（${S.decor.length}/${DECOR.length}）</button>${upCard()}`:'<div class="foot"><button class="big" data-go="stall">回到攤位</button></div>'}`);

V.box=()=>wrap('倉庫', `<div class="slots">${Object.keys(ITEMS).filter(k=>S.inv[k]>0).map(k=>`<div class="slot">${gd(k,54)}<b>${ITEMS[k].name}<br>${S.inv[k]} 個</b></div>`).join('')||'<p class="empty">倉庫是空的。</p>'}</div>`);
V.work=()=>wrap('工坊', hello('work',canTool()?'材料齊了！要我現在動手嗎？':'帶礦石和翅膀來，我幫你打造更好的工具。')+UPGRADES.filter(u=>u.at<=S.shop).map(u=>{ const l=S.up[u.id], mx=u.name.length, s=u.id=='sword'?1.4:2; if(l>=mx) return row(ic(u.icon[mx-1],s),u.name[mx-1],'已經是最好的了','','off');
  return `<div class="row">${ic(u.icon[l],s)}<div class="g"><b>${u.name[l]}</b><small>${u.note[l]}</small><div>${needs(u.need[l])}</div></div><div class="btns"><button data-up="${u.id}" ${S.coins>=u.coin[l]&&has(u.need[l])?'':'disabled'}><b>打造</b>${u.coin[l]} 元</button></div></div>`; }).join(''), wallet());
const canTool=()=>UPGRADES.some(u=>{const l=S.up[u.id]; return u.at<=S.shop&&(!u.req||tech(u.req))&&l<u.name.length&&S.coins>=u.coin[l]&&has(u.need[l]);});
V.board=()=>wrap('公布欄', S.orders.map((o,i)=>`<div class="row ${o.done?'off':''}"><div class="g"><b>${o.who}想要</b><div>${needs(o.need)}</div></div><div class="btns"><button data-order="${i}" ${!o.done&&has(o.need)?'':'disabled'}><b>${o.done?'已交貨':'交貨'}</b>${o.pay} 元</button></div></div>`).join(''), '點單只有今天有效，酬勞比擺攤高。用整理台（M）把作物升級再交貨。');
V.guild=()=>{ const b=S.bounty, n=Math.min(S.today.k[b.k]||0,b.n); return wrap('冒險公會', hello('smith',b.done?'幹得好！明天再來看新的懸賞。':`今天的懸賞：打敗 ${b.n} 隻${ENEMIES[b.k].name}。`)+`<div class="row"><div class="g"><b>進度 ${n}/${b.n}</b><small>今天之內完成</small></div><div class="btns"><button data-bounty ${n>=b.n&&!b.done?'':'disabled'}><b>${b.done?'已領取':'領取獎金'}</b>${b.pay} 元</button></div></div>`); };
V.lib=()=>wrap('圖書館圖鑑', hello('lib','想多了解作物和怪物嗎？慢慢看。')+`<h3>作物</h3><table><tr><th>作物</th><th>種子</th><th>行情</th><th>長大</th></tr>${CROP_KEYS.map(k=>`<tr><td>${ITEMS[k].name}（${SEASONS[CROPS[k].season]}${CROPS[k].rare?'，稀有':''}）</td><td>${CROPS[k].rare?'冒險取得':CROPS[k].seed+' 元'}</td><td>${ITEMS[k].base} 元</td><td>約 ${Math.round(CROPS[k].sec*3/1.2)} 秒</td></tr>`).join('')}</table><h3>怪物</h3><table><tr><th>怪物</th><th>體力</th><th>攻擊</th><th>掉落</th><th>怕什麼</th></tr>${Object.values(ENEMIES).map(e=>`<tr><td>${e.name}</td><td>${e.hp}</td><td>${e.dmg}</td><td>${ITEMS[e.drop].name}</td><td>${SPELL[e.weak].n}</td></tr>`).join('')}</table><p class="sub">你現在的攻擊力是 ${atk()}。</p>`);
V.coop=()=>wrap('蓋一間雞舍', `<div class="row">${ic('coop',2)}<div class="g"><b>養雞，每天早上撿新鮮雞蛋</b><small>蓋好後送你第一隻雞</small><div>${needs(COOP.need)}<span class="need ${S.coins>=COOP.coin?'ok':''}">${ic('i_coin',1.5)}${S.coins}/${COOP.coin} 元</span></div></div></div><button class="big" data-coop ${S.coins>=COOP.coin&&has(COOP.need)?'':'disabled'}>開始蓋雞舍</button>`);
const henPic=i=>{ const a=ATLAS['hen'+i%2]; return `<i class="ic" style="width:48px;height:48px;background-position:-${a[0]*3}px -${a[1]*3}px;background-size:${raw.naturalWidth*3}px ${raw.naturalHeight*3}px"></i>`; };
V.hens=()=>wrap('雞群', `<p class="sub">白天牠們會在院子裡散步。每天摸摸牠，隔天就會多下一顆蛋。</p><div class="slots">${S.hens.map((h,i)=>`<div class="slot">${henPic(i)}<b>${h.name}<br>${h.pet==S.day?'很開心':'想被摸摸'}</b></div>`).join('')}</div>${S.hens.length<COOP.max?`<button class="big" data-hen ${S.coins>=COOP.hen?'':'disabled'}>再養一隻（${COOP.hen} 元）</button>`:'<p class="sub">雞舍住滿了，好熱鬧！</p>'}`);
V.contest=()=>{ const ks=FOODS.filter(k=>S.inv[k]>0); return wrap('市集日料理大賽', `<p class="sub">交出一道料理給評審。越費工的料理，分數通常越高。第 1 名有 300 元！</p>`+(ks.length?`<div class="slots">${ks.map(k=>`<button class="slot" data-contest="${k}">${ic('i_'+k,3)}<b>${ITEMS[k].name}</b></button>`).join('')}</div>`:'<p class="empty">你還沒有料理。回家煮一道再來，比賽到今天結束前都可以參加。</p>')); };
V.decor=()=>wrap('店面裝潢', `<p class="sub">店裡越漂亮，客人來得越快。</p>`+DECOR.map(d=>row(d.icon=='cat'?`<i class="ic" style="width:96px;height:32px;background-position:-${ATLAS.cat[0]*2}px -${ATLAS.cat[1]*2}px;background-size:${raw.naturalWidth*2}px ${raw.naturalHeight*2}px"></i>`:ic(d.icon,d.id=='rug'||d.id=='flower'?1:2),d.name,'',`<button data-decor="${d.id}" ${S.decor.includes(d.id)||S.coins<d.coin?'disabled':''}><b>${S.decor.includes(d.id)?'已布置':'購買'}</b>${d.coin} 元</button>`)).join(''), wallet());
V.code=()=>wrap('搬到另一台電腦', `<p class="sub">在這台按「複製存檔碼」，傳到另一台電腦，貼在下面再按「讀取」。</p><button class="big" data-copy>複製存檔碼</button><h3>讀取存檔碼</h3><textarea id="code" rows="4" placeholder="把存檔碼貼在這裡"></textarea><p class="sub" id="codemsg">讀取後會取代這台電腦目前的村莊。</p><button class="big alt" data-paste>讀取</button>`);
V.mine=()=>{ const max=S.deep||0, st=[1]; for(let f=6;f<=max+1;f+=5) if(max>=f-1&&(S.chests['b'+(f-1)]||max>=f)) st.push(f); return wrap('礦坑', `<p class="sub">${max?`最深到過第 ${max} 層。`:'裡面有銀礦、水晶和寶箱。'}每 5 層有一位守衛，打敗後就能從那裡繼續。建議帶料理再進去。</p><div class="slots">${st.map(f=>`<button class="slot" data-floor="${f}">${ic('hole',2)}<b>第 ${f} 層</b></button>`).join('')}</div><p class="sub">冒險等級 ${level()}，攻擊力 ${atk()}，體力 ${S.hp}/${maxHp()}</p>`); };
V.gift=()=>{ const f=FOLK[slotAt], ks=Object.keys(ITEMS).filter(k=>S.inv[k]>0); return wrap('送禮物給'+f.name, ks.length?`<p class="sub">每天可以送一次。送對喜歡的東西，感情會進步很多；送爛東西，他會不高興。</p><div class="slots">${ks.map(k=>`<button class="slot" data-gift="${k}">${gd(k,54)}<b>${ITEMS[k].name}<br>${S.inv[k]} 個</b></button>`).join('')}</div>`:'<p class="empty">倉庫裡還沒有東西可以送。</p>'); };
let bookNote='', wareAt='';
V.book=()=>{ const ks=Object.keys(ITEMS).filter(k=>!(ITEMS[k].lv>1)&&!ITEMS[k].q), ms=Object.keys(ENEMIES), n=ks.filter(k=>S.seen[k]).length+ms.filter(k=>S.seen['m_'+k]).length; return wrap('收藏圖鑑', `<p class="sub">收集了 ${n}/${ks.length+ms.length} 種，每 8 種有獎金。點一下看介紹。</p><p class="bnote" id="bnote">${bookNote}</p><div class="slots small">${ks.map(k=>`<button data-note="${k}" class="slot ${S.seen[k]?'':'unk'}">${ic('i_'+k,2.6)}<b>${S.seen[k]?ITEMS[k].name:'？？？'}</b></button>`).join('')}${ms.map(k=>{ const a=ATLAS[k], s=Math.min(1,40/(k=='ghost'?48:a[3])); return `<button data-note="${k}" class="slot ${S.seen['m_'+k]?'':'unk'}"><i class="ic" style="width:${(k=='ghost'?16:a[2])*s}px;height:${a[3]*s}px;background-position:-${(a[0]+(k=='ghost'?384:0))*s}px -${a[1]*s}px;background-size:${raw.naturalWidth*s}px ${raw.naturalHeight*s}px"></i><b>${S.seen['m_'+k]?ENEMIES[k].name:'？？？'}</b></button>`; }).join('')}</div>`); };
V.old=()=>'<h2>遊戲更新了</h2><p>請重新整理頁面，再輸入房號連線。進度都還在。</p><div class="foot"><button class="big" onclick="location.reload()">重新整理</button></div>'; V.fish=fishPanel; V.filt=filtPanel; V.trac=tracPanel; V.bike=bikePanel; V.myth=mythPanel; V.merge=mergePanel; V.stable=stablePanel; V.derby=derbyPanel; V.race=racePanel; V.raced=racedPanel; V.vs=vsPanel; V.mt=mtPanel; V.gate=gatePanel; V.cook=cookPanel; V.cooking=cookingPanel; V.cooked=cookedPanel; V.meal=mealPanel; V.wares=warePanel; V.ware=()=>wrap(FURN[wareAt].name,wareRow(wareAt),wallet()); V.furn=furnPanel; V.fac=facPanel; V.mach=machPanel; V.tank=tankPanel; V.lab=labPanel; V.chain=chainPanel; V.dens=densPanel; V.goals=noteBook; V.vtree=treePanel;
V.rings=()=>wrap('飾品', S.rings.length?`<p class="sub">一次戴一個，隨時可以換。</p>${S.rings.map(k=>`<div class="row">${ic('r_'+k,1.5)}<div class="g"><b>${RINGS[k].name}</b><small>${RINGS[k].note}</small></div><div class="btns"><button data-ring="${k}"><b>${S.ring==k?'戴著':'戴上'}</b></button></div></div>`).join('')}`:'<p class="empty">還沒有飾品。聽說礦坑的寶箱裡有。</p>');
V.talk=()=>`<div class="hello">${talk.face=='me'?face(me().c,3):talk.face=='fu'||talk.face=='board'?ic('board',2):talk.face=='mail'?ic('mail',4):talk.face=='flag'?ic('flag',3):String(talk.face).startsWith('mob:')?mobPic(talk.face.slice(4),80):talk.face=='coin'?ic('i_coin',4):talk.face=='sap'?ic('i_sapling',4):face(talk.face,3,'n')}<p><b>${esc(talk.name)}</b><br>${talk.text}</p></div><div class="foot">${talk.btns.length?talk.btns.map(([t,f],i)=>`<button class="big ${i?'alt':''}" data-${f}>${t}</button>`).join(''):'<button class="big alt" data-close>好</button>'}</div>`;

const projPanel=id=>{ const p=PROJECTS.find(p=>p.id==id); return wrap('重建'+p.name, `<div class="row">${ic(p.sprite,2)}<div class="g"><b>完成後可以進去參觀</b><small>${p.perk}</small><div>${needs(p.need)}<span class="need ${S.coins>=p.coin?'ok':''}">${ic('i_coin',1.5)}${S.coins}/${p.coin} 元</span></div></div></div><button class="big" data-build="${id}" ${S.coins>=p.coin&&has(p.need)?'':'disabled'}>開始重建</button>`); };

const roster=()=>{ const a=Object.entries(S.players).filter(([,p])=>p.days||p.sold||p.kills||p.crops); return a.length?`<table><tr><th>村民</th><th>收成</th><th>打怪</th><th>等級</th><th>賣出</th></tr>${a.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p.crops}</td><td>${p.kills}</td><td>${level(p)}</td><td>${p.sold} 元</td></tr>`).join('')}</table>`:''; };
V.end=()=>{ const s=Object.entries(S.today.sales), R=s.reduce((a,[,v])=>a+v.rev,0), C=s.reduce((a,[,v])=>a+v.cost,0), f=n=>Math.round(n*10)/10;
  const other=S.coins-S.today.start-R+S.today.buy+S.today.invest;
  const earn=R+S.today.tips, book=(s.length?`<table><tr><th>商品</th><th>賣出</th><th>收入</th><th>成本</th><th>利潤</th></tr>${s.map(([k,v])=>`<tr><td>${ITEMS[k].name}</td><td>${v.n}</td><td>${v.rev}</td><td>${f(v.cost)}</td><td>${f(v.rev-v.cost)}</td></tr>`).join('')}<tr class="sum"><td>合計</td><td>${s.reduce((a,[,v])=>a+v.n,0)}</td><td>${R}</td><td>${f(C)}</td><td>${f(R-C)}</td></tr></table>`:'')
  +`<div class="flow"><span>早上有<b>${S.today.start}</b></span><span>賣出收入<b>+${R}</b></span><span>獎勵小費<b>+${other}</b></span><span>進貨<b>−${S.today.buy}</b></span><span>升級重建<b>−${S.today.invest}</b></span><span class="now">現在有<b>${S.coins}</b></span></div>`;
  return wrap(`第 ${S.day} 天，辛苦了！`, `<div class="earn">${ic('i_coin',4)}<div>今天賣東西賺進<b data-count="${earn}">${earn} 元</b></div>${S.day>1&&earn>(S.best||0)?'<span class="rec">新紀錄！</span>':''}</div>
  <div class="slots">${s.map(([k,v])=>`<div class="slot">${ic('i_'+k,3)}<b>賣出 ${v.n}</b></div>`).join('')}</div>
  <p class="sub">收成 ${S.today.harvest} 個作物，打敗 ${S.today.kills} 隻怪物。${S.today.miss>2&&S.shop?`有 ${S.today.miss} 位客人覺得有點貴。`:''}</p>
  ${S.shop>=2?`<details open><summary>看帳本</summary>${book}</details>`:S.day>1?`<details><summary>看帳本</summary>${book}</details>`:''}
  <p class="tmr an">${tomorrow().length?`<b>明天</b>　${tomorrow().join('、')}<br>`:''}進度已經存好了，想休息或換人都可以。</p>
  <div class="foot"><button class="big" data-next="same">迎接第 ${S.day+1} 天 <kbd>空白鍵</kbd></button><button class="big alt" data-next="swap">換下一位玩家</button></div>`); };

let needWho=0;
let pickC=0, sure=false;
const chooser=()=>`<div class="faces">${[0,1,2,3,4,5].map(c=>`<button data-face="${c}" class="${pickC==c?'on':''}" aria-label="角色 ${c+1}">${face(c,3)}</button>`).join('')}</div><label class="nm">暱稱<input id="nick" maxlength="8" placeholder="不要用真名" autocomplete="off"></label>`;
V.wait=()=>`<div class="hello">${face(me().c,3)}<p><b>晚安</b><br><span id="waitm">${bedText()}</span></p></div><div class="foot"><button class="big alt" data-awake>先不睡</button></div>`;
V.say=()=>wrap('跟夥伴說', `<div class="slots">${SAYS.map((t,i)=>`<button class="slot" data-say="${i}"><b>${t}</b></button>`).join('')}</div>`);
V.room=()=>wrap('班級房間', `<p>房號：<b>${esc(net.code)}</b>，目前 ${Object.keys(net.peers).length} 人在線上。</p><h3>還原村莊（老師用）</h3><p class="sub">會讓整個村莊回到那天早上。請先重新輸入房號，再選日期。</p><label class="nm">房號<input id="again" autocomplete="off"></label><p class="sub" id="rmsg"></p><div class="slots">${(net.backups||[]).sort((a,b)=>b.day-a.day).map(b=>`<button class="slot" data-restore="${b.i}"><b>第 ${b.day|0} 天早上</b></button>`).join('')||'<p class="empty">還沒有備份。每天早上會自動存一份。</p>'}</div>`);
const roomBox=()=>{ if(!FIREBASE_URL) return ''; let c=''; try{ c=localStorage.getItem('heli-room')||''; }catch(e){}
  return net.create?`<div class="up"><b>「${esc(net.create)}」是新房間</b><p class="sub">要用什麼村莊開始？</p><div class="foot"><button class="big" data-make="new">全新的村莊</button>${load()?'<button class="big alt" data-make="copy">用這台電腦的進度</button>':''}<button class="big alt" data-make="back">取消</button></div><p class="sub" id="netmsg"></p></div>`
  :`<div class="up"><b>兩台電腦一起玩</b><label class="nm">房號<input id="room" maxlength="30" value="${esc(c)}" placeholder="至少 8 個字" autocomplete="off"></label><button class="big" data-connect>連線遊玩</button><p class="sub" id="netmsg">${esc(net.status)}</p></div>`; };
V.title=()=>{ const old=load(); return `<div class="title"><h1>合力村物語</h1><p>白天種田開店，走進森林冒險，一起把村莊蓋回來。</p></div>${chooser()}<div class="foot">${old?`<button class="big" data-start="load">繼續第 ${old.day} 天</button><button class="big alt" data-start="new">${sure?'會刪除舊進度，確定？':'開新村莊'}</button>`:'<button class="big" data-start="new">開始遊戲</button>'}</div>
  ${roomBox()}<p class="keys"><kbd>方向鍵</kbd>或<kbd>WASD</kbd>移動　<kbd>空白鍵</kbd>動作、攻擊　<kbd>數字鍵</kbd>選種子　<kbd>F</kbd>吃料理　<kbd>X</kbd>翻滾</p><p class="cred">像素素材：LimeZu（limezu.itch.io）等。作物與道具圖示為本遊戲繪製。</p>`; };
V.who=()=>wrap(needWho?'換下一位玩家':'換角色', chooser()+`<div class="foot"><button class="big" data-join>進入村莊</button></div>`+roster(), '村莊的金幣和建築大家共用。');
V.menu=()=>wrap('選單', `<div class="foot"><button class="big alt" data-go="goals">村莊手帳</button><button class="big alt" data-go="book">收藏圖鑑</button><button class="big alt" data-go="rings">飾品</button><button class="big alt" data-fz="open">釣魚手帳</button>${bikeBest()?'<button class="big alt" data-go="bike">腳踏車</button>':''}<button class="big alt" data-go="code">存檔碼</button>${net.on?'<button class="big alt" data-rooms>班級房間</button>':''}</div><div class="row"><div class="g"><b>操作</b><small>方向鍵或 WASD 移動，空白鍵動作或攻擊（連續第三下是迴旋斬），X 翻滾閃避，Z 放魔法（冒險時按 1、2、3 換魔法），G 餐盒，數字鍵選種子，F 吃料理，B 布置農場或房間，H 騎馬，R 騎腳踏車或開耕耘機，M 整理台，空白鍵或 Esc 關閉視窗</small></div></div><div class="row"><div class="g"><b>音效</b></div><div class="btns"><button data-mute><b>${muted?'開啟':'關閉'}</b></button></div></div><div class="row"><div class="g"><b>音樂</b></div><div class="btns"><button data-music><b>${music?'關閉':'開啟'}</b></button></div></div><div class="row"><div class="g"><b>畫面特效</b><small>柔和模式會關掉震動、停頓和彩帶</small></div><div class="btns"><button data-calm><b>${calm?'柔和':'一般'}</b></button></div></div>${net.on?'':`<div class="row"><div class="g"><b>重新開始</b><small>會刪除這台電腦上的村莊進度</small></div><div class="btns"><button data-reset><b>${sure?'確定刪除？':'刪除進度'}</b></button></div></div>`}<h3>倉庫</h3><p>${Object.keys(ITEMS).filter(k=>S.inv[k]>0).map(k=>`<span class="need ok">${ic('i_'+k,1.5)}${ITEMS[k].name} ${S.inv[k]}</span>`).join('')||'倉庫是空的。'}</p>${roster()}`);
V.win=()=>wrap('村莊重建完成！', `<p>第 ${S.day} 天，三棟建築都蓋好了。金幣和素材缺一不可，這是大家一起完成的。</p>${roster()}<div class="foot"><button class="big" data-close>繼續經營</button></div>`);
function deliverOrder(i){ const o=S.orders?.[i]; if(!o||o.done||!has(o.need)) return false; const tot=Object.entries(o.need).reduce((a,[k,n])=>a+ITEMS[k].base*n,0); let left=o.pay; const es=Object.entries(o.need); es.forEach(([k,n],i)=>{ const r=i==es.length-1?left:Math.round(o.pay*ITEMS[k].base*n/tot); left-=r; log(k,n,r); }); spend(o.need); S.coins+=o.pay; me().sold+=o.pay; o.done=1; if(mg) mgFill(); bump('order'); sfx('win'); confetti(24); return true; }
// ---- 送禮：喜歡 +4、用心的禮物 +2、普通 +1、爛東西會扣（最低 0）
const BAD={diaper:[-4,['這、這是……用過的嗎？！快拿走！','我要去洗手了！洗三次！','你對我有什麼不滿嗎……？']],boot:[-3,['只有一隻？而且還在滴水……','裡面好像有東西在動！','我又不是垃圾桶！']],can:[-2,['這是空的耶……','這個應該拿去回收吧？']],puffer:[-3,['河豚有毒耶！你想害我嗎？']],goo:[-2,['它、它剛剛是不是動了一下？','我不敢吃……']],rocky:[-2,['我的牙齒會斷掉！']],twig:[-2,['這是湯……還是樹？']],wingy:[-2,['翅膀還在拍耶！']]};
const heartsOf=id=>{ const h=Math.min(10,Math.floor((S.love[id]||0)/3)); return `<span class="hearts">${'♥'.repeat(h)}<i>${'♥'.repeat(10-h)}</i></span>`; }, madAt=id=>S.stat['mad_'+id]==S.day, MADSAY=['哼，我還在氣剛剛那個禮物。','我的手還有怪味道……','明天再說吧，我需要冷靜一下。'];
function giveGift(id,k){ const f=FOLK[id], I=ITEMS[k]; if(!f||!(S.inv[k]>0)||S.gift[id]==S.day) return; const like=f.like.includes(rootOf(k)), bad=!like&&BAD[k], nice=I.kind=='food'||I.lv>=3||['pearl','lobster','fishG','crystal'].includes(k), old=S.love[id]||0, d=bad?Math.max(-old,bad[0]):like?I.q||I.lv>=3?6:4:nice?2:1;
  S.inv[k]--; S.gift[id]=S.day; S.love[id]=old+d; if(bad){ S.stat['mad_'+id]=S.day; bump('badgift'); } else bump('gift'); sfx(bad?'ouch':like?'win':'get');
  for(let i=0;i<(like?12:bad?9:nice?7:4);i++) parts.push({x:f.x,y:f.y-26,vx:rand(-34,34),vy:rand(-50,-20),t:.8,col:bad?pick(['#6d6a80','#8f9a5a']):'#ff8aa0',g:0});
  const t=bad?pick(bad[1]):like?`哇！我最喜歡${I.name}了，謝謝你！`:nice?`${I.name}！這麼用心的禮物，我好開心。`:`謝謝你的${I.name}。`; giftNote(id,k); say(f.name,f.c,`${f.nb?giftSay(id,I,like,bad):t}<br><small class="${bad?'gbad':'ggood'}">${d<0?`好感度 −${-d}`:d?`好感度 +${d}`:'好感度已經是 0 了……'}</small>　${heartsOf(id)}`); save(); hud(); }
function draw(){ if(panel=='merge'&&mg) laySave(); if(panel=='merge'&&mg&&$('bench')){ $('bench').innerHTML=benchHtml(); laneSync(); return; } const b=$('box'), y=sc().scrollTop, nick=$('nick')?.value; b.className=panel=='title'?'tt':''; b.dataset.p=panel; { const h=(V[panel]||(()=>projPanel(panel.slice(5))))(); b.innerHTML=/class="(ubd|uan)"/.test(h)?h:`<div class="ubd">${h}</div>`; } uiFix(b); paintTrees(b); sc().scrollTop=y; if(nick&&$('nick')) $('nick').value=nick; if(panel=='merge') laneSync(); }

function begin(){ join(); econFix(); for(const k in ITEMS) S.price[k]??=ITEMS[k].base; if(!S.offers||!S.orders||!S.bounty) rollDay(); if(!S.goals?.length&&(!net.on||net.leader)) rollGoals(); shown=null; star=null; cheers.length=0; hud.g=null; curSeason=-1; paintSeason(); fillForest(); buildRooms(); needWho=0; enemies=forestE; started=true; $('coins').textContent=S.coins; document.body.classList.add('play'); panel=null; $('modal').classList.remove('on'); $('toast').classList.remove('on'); checkQuest(); if(S.t>=DAY_SECONDS) endDay(); if(net.on) listen(); save(); hud(); }
async function doConnect(code,make){ const r=await connect(code); if(!r) return; const n=$('nick')?.value||''; let seed=null; if(!r.val) seed=make=='copy'?load():freshState();
  enterRoom(r.val,seed); if($('nick')) $('nick').value=n; S.map='home'; S.x=140; S.y=72; S.hp=100; S.bag={}; if(seed&&!S.offers) rollDay(); begin(); }
function join(){ let n=cleanName($('nick').value||'')||`村民${pickC+1}號`; S.cur=n; S.players[n]=Object.assign({kills:0,crops:0,sold:0,days:0},S.players[n],{c:pickC}); }
let endAt=0;
function endDay(force){ if(ended) return; if(cook) endCook(false); if(race) endRace(2); inviteFrom=null; myth=null; dayBk=build&&{...build,map:S.map}; closeBuild(); if(fade){ if(!force) return; const f=fade; fade=null; if(f.t<.46) f.fn(); } if(net.on&&!force){ if(net.leader) endNight(); return; } ended=true; net.sleep=false; $('toast').classList.remove('on'); if(ALG.on()) closeAlch(); shots=[]; HZ=[]; keys.act=false; for(const k in keys) keys[k]=false; me().days++; P.act=P.fish=null; panel=null; $('modal').classList.remove('on'); sfx('night'); if(!net.on||net.owner) customers.forEach(c=>{ if(c.buy) finish(c,c.buy,0); }); customers.length=0;
  bump('sleep'); openPanel('end'); endAt=clock; save(); }
// 一天結束只跳結算，人留在原地；換人玩時才回家
let dayBk=null; const mapFoes=()=>S.map=='mount'?mountE:S.map=='sky'?skyE:S.map=='mine'?maps.mine.enemies:forestE;
function goHome(){ if(wild()) emptyBag(); P.ride=P.bike=0; tracOff(); P.sit=null; dayBk=null; enemies=forestE; shots=[]; S.map='home'; S.x=140; S.y=72; P.dir=3; save(); }
function nextDay(){ ended=false; indSkip(); S.best=Math.max(S.best||0,Object.values(S.today.sales).reduce((a,v)=>a+v.rev,0)+S.today.tips); S.day++; S.t=0; S.today=newDay(); S.today.start=S.coins; S.plots.forEach((p,i)=>{ if(p.c&&p.g<3&&p.w) grow(p,i); if(i<fieldN()&&!p.till&&!p.deb&&Math.random()<.12&&!farmHas('scare',i)) p.deb='weed'; }); const nh=morningHelp(); if(nh) setTimeout(()=>toast(`鄰居幫你澆了 ${nh} 株作物`),3200); S.hens.forEach((h,i)=>{ S.eggs[i]=Math.min(3,(S.eggs[i]||0)+(h.pet==S.day-1?2:1)); }); wake(); paintSeason(); rollDay(); rollGoals(); fillForest(); if(net.on) backup(); save(); morning(); }
function wake(){ closeBuild(); S.hp=maxHp(); P.buff=0; P.odd=null; S.buf={}; S.mp=999; P.act=P.fish=P.roll=null; shots=[]; enemies=mapFoes(); P.inv=Math.max(P.inv||0,2.5); if(S.map=='home'){ P.sit=null; S.x=140; S.y=72; P.dir=3; } }
// 換日會重新放怪物和採集點：打到一半的 Boss 保留，身邊不要突然冒出怪物
{ const f0=fillForest; fillForest=function(){ const g=started&&S.map=='mount'&&mountE.find(e=>e.k=='boss3'&&e.hp<e.max); f0(); if(!started) return; if(g){ const i=mountE.findIndex(e=>e.k=='boss3'); if(i>=0) mountE[i]=g; } if(S.map=='forest'||S.map=='mount'){ const l=mapFoes(); for(let i=l.length-1;i>=0;i--) if(l[i].k!='boss3'&&dist(l[i],S)<80) l.splice(i,1); const N=maps[S.map].nodes; for(let i=N.length-1;i>=0;i--) if(Math.hypot(N[i].x-S.x,N[i].y-S.y)<18) N.splice(i,1); } }; }
// 天亮後接著布置
function dayBack(){ const b=dayBk; if(!b||!playing()||fade) return; dayBk=null; if(b.map!=S.map) return; openBuild(); if(build) Object.assign(build,{tab:b.tab,x:b.x,y:b.y,fx:b.fx,fy:b.fy,mx:null}); if(build&&tray().includes(b.sel)) build.sel=b.sel; hud(); }
function morning(){ const d1=(S.day-1)%SEASON_DAYS==0; toast((d1?`${SEASONS[season()]}天到了！種子店有新種子`:fest()?'今天是市集日，客人特別多！':raceDay()?'今天是賽馬大會！賽馬場在鄰居小路的西邊':S.rain?'今天下雨，作物不用澆水':'早安！')+blessDay()); }

document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return; const d=b.dataset; b.blur();
  if('close' in d) return closePanel();
  if(b.id=='buildb') return openBuild();
  if('bdone' in d) return closeBuild();
  if('bsel' in d){ if(build){ build.mv=build.mvd=0; build.sel=d.bsel; hud(); } return; }
  if('wall' in d){ const w=S.dens[S.cur]; S.dens[S.cur]=WALLS[(WALLS.indexOf(w)+1)%WALLS.length]; buildRoom('den'); refreshDeco(); sfx('get'); return save(); }
  if(d.den) return visitDen(d.den);
  if(b.id=='goals'){ if(playing()) openPanel('goals'); return; }
  if('pour' in d) return pour();
  if(d.note){ const s=S.seen[d.note]||S.seen['m_'+d.note]; bookNote=s?`<b>${(ITEMS[d.note]||ENEMIES[d.note]).name}</b>　${NOTES[d.note]||''}`:'還沒遇到過，繼續探索吧。'; $('bnote').innerHTML=bookNote; return sfx('tick',4); }
  if('sleep' in d) return net.on?goBed():endDay();
  if('awake' in d){ net.sleep=false; sendPose(true); return closePanel(); }
  if('say' in d) return shout(SAYS[d.say]);
  if('connect' in d){ doConnect($('room').value); return; }
  if(d.make){ if(d.make=='back') net.create=''; else { doConnect(net.create,d.make); return; } return draw(); }
  if('restore' in d){ if($('again').value.trim()!=net.code){ $('rmsg').textContent='房號不對，沒有還原。'; return; } restore(d.restore); return; }
  if('rooms' in d){ openPanel('room'); net.root.child('backup').get().then(s=>{ net.backups=Object.entries(s.val()||{}).map(([i,b])=>({i,day:b.day})); if(panel=='room') draw(); }); return; }
  if(d.slot){ slotAt=+d.slot; openPanel('slot'); return; }
  if('put' in d){ S.shelf[slotAt]=d.put||null; if(d.put){ bump('shelf'); sfx('plant'); } if(maps[S.map].room) closePanel(); else openPanel('stall'); save(); return hud(); }
  if('shopup' in d){ if(!canUp()) return; const n=SHOP[S.shop+1]; spend(n.need); S.coins-=n.coin; S.today.invest+=n.coin; S.shop++; customers.forEach(c=>{ if(c.buy) finish(c,c.buy,0); }); customers.length=0; panel=null; $('modal').classList.remove('on'); const d=DOORS.store; go('town',19*T,14.6*T,1,()=>{ refreshVillage(); buildRoom('store'); rollDay(); burst(19*T,12*T,'#ffe48a',30); burst(19*T,11*T,'#ff8aa0',20); bump('shoplv'); cheer({big:1,tag:'開張大吉！',icon:ic('i_coin',4),title:n.name,sub:n.gain[0]}); ringFx(19*T,12*T,'#ffe48a',80); }); return hud(); }
  if('bounty' in d){ const b=S.bounty; if(b.done||(S.today.k[b.k]||0)<b.n) return; b.done=1; S.coins+=b.pay; sfx('coin'); draw(); save(); return hud(); }
  if(d.seed){ S.sel=d.seed; return hud(); }
  if('eat' in d) return eat();
  if('meal' in d){ if(playing()) openPanel('meal'); return; }
  if(d.eatk){ eatOne(d.eatk); return draw(); }
  if(d.el) return pickEl(d.el);
  if(d.pot){ if(pot.length<5) pot.push(d.pot); sfx('plant',pot.length*2); return draw(); }
  if('unpot' in d){ pot.splice(+d.unpot,1); sfx('tick'); return draw(); }
  if('boil' in d){ if(pot.length<2) return; const r=cookResult(pot); return startCook([...pot],r.k,r.n,tally(pot)); }
  if('skipck' in d) return endCook(true);
  if('eatc' in d){ const k=cook?.out; closePanel(); return eatOne(k); }
  if('again' in d){ const c=cook; if(!c||!has(c.need)) return closePanel(); cook=null; return startCook(c.list,c.out,c.n,c.need); }
  if(b.id=='menu'){ if(playing()){ sure=false; openPanel('menu'); } return; }
  if(d.face){ pickC=+d.face; return draw(); }
  if(d.start){ const old=load(); if(d.start=='new'&&old&&!sure){ sure=true; return draw(); } sure=false; net.on=false; const n=$('nick').value; S=d.start=='load'&&old?old:freshState(); $('nick').value=n||(d.start=='load'&&S.cur)||''; if(d.start=='load'&&!n&&S.players[S.cur]) pickC=S.players[S.cur].c; return begin(); }
  if('join' in d){ join(); needWho=0; panel=null; $('modal').classList.remove('on'); save(); return hud(); }
  if(d.next){ if(net.on) askNext(); else nextDay(); if(d.next=='swap'){ goHome(); needWho=1; pickC=(pickC+1)%6; panel='who'; draw(); $('nick').value=''; $('box').scrollTop=0; } else if(net.on&&!net.leader){ b.disabled=true; b.textContent='天快亮了…'; } else { panel=null; $('modal').classList.remove('on'); } return hud(); }
  if(d.buy){ const [k,i]=d.buy.split(','), [n,q]=S.offers[k][i], p=seedP(k,q); if(S.coins<p) return; const h=S.seeds[k]||0, c='seed_'+k; S.cost[c]=((S.cost[c]||0)*h+p)/(h+n); S.seeds[k]=h+n; S.coins-=p; S.today.buy+=p; S.sel=k; sfx('coin'); }
  else if(d.mat){ const [k,n,p]=d.mat.split(','); if(S.coins<+p) return; addItem(k,+n,p/n); S.coins-=+p; S.today.buy+=+p; sfx('coin'); }
  else if(d.disc){ S.disc=+d.disc; }
  else if(d.p){ const [k,v]=d.p.split(','); S.price[k]=clamp(S.price[k]+ +v,1,999); }
  else if(d.lv){ const [k,f]=d.lv.split(','); S.price[k]=Math.round(ITEMS[k].base*f); }
  else if('music' in d) music=!music;
  else if(d.go){ openPanel(d.go); return; }
  else if(d.contest) return enterContest(d.contest);
  else if(d.decor){ const D=DECOR.find(x=>x.id==d.decor); if(S.decor.includes(D.id)||S.coins<D.coin) return; S.coins-=D.coin; S.today.invest+=D.coin; S.decor.push(D.id); buildRoom('store'); if(blocked(maps.store,S.x,S.y)&&S.map=='store') unstick(); sfx('win'); bump('decor'); }
  else if(d.sap){ const p=disc(ORCHARD[d.sap]); if(S.coins<p) return; S.coins-=p; S.today.invest+=p; S.sap[d.sap]=(S.sap[d.sap]||0)+1; sfx('coin'); toast('到農場房子旁的樹穴種下它'); }
  else if('copy' in d){ save(); const c=saveCode(); (navigator.clipboard?.writeText(c)||Promise.reject()).then(()=>{ $('codemsg').textContent='已複製！到另一台電腦貼上。'; }).catch(()=>{ $('code').value=c; $('code').select(); $('codemsg').textContent='請按 Ctrl+C（Mac 是 ⌘C）複製上面的文字。'; }); return; }
  else if('paste' in d){ if(!loadCode($('code').value)){ $('codemsg').textContent='這串存檔碼讀不出來，請確認有完整複製。'; return sfx('no'); } started=false; document.body.classList.remove('play'); S=load(); panel='title'; $('box').scrollTop=0; sure=false; draw(); return; }
  else if(d.camp){ closePanel(); return goMount(+d.camp); }
  else if(d.gate) return openGate(d.gate);
  else if(d.floor){ closePanel(); return toFloor(+d.floor); }
  else if(d.ring){ S.ring=S.ring==d.ring?null:d.ring; S.hp=Math.min(S.hp,maxHp()); }
  else if('give' in d){ openPanel('gift'); return; }
  else if(d.gift){ giveGift(slotAt,d.gift); return; }
  else if('coop' in d){ if(S.coop||S.coins<COOP.coin||!has(COOP.need)) return; spend(COOP.need); S.coins-=COOP.coin; S.today.invest+=COOP.coin; S.coop=1; S.hens=[{name:COOP.names[0]}]; S.eggs=[1]; burst(21*T,6*T,'#ffe48a',30); bump('coop'); cheer({big:1,tag:'農場有新成員',icon:ic('i_egg',4),title:'雞舍蓋好了',sub:'進去看看，已經有一顆蛋'}); return closePanel(); }
  else if('hen' in d){ if(S.coins<COOP.hen||S.hens.length>=COOP.max) return; S.coins-=COOP.hen; S.today.invest+=COOP.hen; S.hens.push({name:COOP.names[S.hens.length]}); sfx('hen'); }
  else if('wish' in d){ if(S.coins<1) return; S.coins--; S.wish=S.day; closePanel(); sfx('coin'); burst(12*T,13*T,'#bfe8ff',14); later(.5,()=>{ if(Math.random()<.35){ const k=giftSeed(); S.seeds[k]=(S.seeds[k]||0)+2; sfx('win'); toast(`池底浮起 2 包${ITEMS[k].name}種子！`); hud(); } else toast('水面閃了一下，感覺今天會很順利'); }); return hud(); }
  else if(d.cook){ const [i,n]=d.cook.split(',').map(Number), r=qRec(RECIPES[i]), need=Object.fromEntries(Object.entries(r.need).map(([k,v])=>[k,v*n])); return startCook(Object.entries(r.need).flatMap(([k,v])=>Array(v).fill(k)),r.out,n,need); }
  else if(d.up){ const u=UPGRADES.find(u=>u.id==d.up), l=S.up[u.id]; if(S.coins<u.coin[l]||!has(u.need[l])) return; spend(u.need[l]); S.coins-=u.coin[l]; S.today.invest+=u.coin[l]; S.up[u.id]++; bump('tool'); if(u.id=='field') clearField(); if(u.id=='tractor') bigPacks(); if(u.id=='wand'){ bump('wand'); S.el=ELS[S.up.wand-1]; S.mp=maxMp(); } cheer({big:1,tag:'打造完成！',icon:ic(u.icon[l],ATLAS[u.icon[l]]?2:3.6),title:u.name[l],sub:u.note[l]}); }
  else if(d.order){ if(!deliverOrder(+d.order)) return; }
  else if(d.build){ const p=PROJECTS.find(p=>p.id==d.build); if(S.proj[p.id]||S.coins<p.coin||!has(p.need)) return; spend(p.need); S.coins-=p.coin; S.today.invest+=p.coin; S.proj[p.id]=1; burst(LOTS[p.id].x+30,6*T,'#ffe48a',30); bump('build'); cheer({big:1,tag:'重建完成！',icon:ic(p.sprite,1),title:p.name,sub:p.perk}); if(PROJECTS.every(p=>S.proj[p.id])&&!S.won){ S.won=1; panel='win'; draw(); } else closePanel(); return hud(); }
  else if(d.craft) craft(d.craft);
  else if(d.ware) buyWare(d.ware);
  else if('nbgive' in d) return giveNb();
  else if('mute' in d) muted=!muted;
  else if('calm' in d){ calm=!calm; try{ localStorage.setItem('heli-calm',calm?'1':'0'); }catch(e){} }
  else if('reset' in d){ if(!sure) sure=true; else { try{localStorage.removeItem(SAVE_KEY);}catch(e){} S=freshState(); refreshVillage(); rollDay(); started=false; document.body.classList.remove('play'); panel='title'; } }
  else return;
  hud(); if(panel) draw(); if(started) save();
});
document.addEventListener('input',e=>{ const k=e.target.dataset.price; if(k){ const v=Math.round(+e.target.value); if(v>=1) S.price[k]=Math.min(999,v); } });
document.addEventListener('change',e=>{ const k=e.target.dataset.price; if(k){ e.target.value=S.price[k]; save(); } });

// ---- 鍵盤與觸控
addEventListener('keydown',e=>{
  if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){ if(e.key=='Enter'){ e.target.blur(); if(e.target.tagName=='INPUT') document.querySelector('[data-start],[data-join]')?.click(); } if(e.key=='Escape') closePanel(); return; }
  if(panel=='alch') return; if(panel=='race') return raceKey(e); if(panel=='merge') return mergeKey(e);
  if(panel=='cooking'){ if(e.code=='Space'||e.code=='Enter'){ e.preventDefault(); if(!e.repeat) cookTap(); } else if(e.code=='Escape') endCook(true); return; }
  if(build&&!panel) return buildKeyDown(e);
  if(panel=='wait'&&e.code=='Escape') return document.querySelector('[data-awake]')?.click();
  if(e.code=='Escape') return panel?closePanel():started&&openPanel('menu');
  if(/^(Arrow|Space)/.test(e.code)&&!panel) e.preventDefault();
  if(/^(Arrow|Key[WASD])/.test(e.code)) keys[e.code]=true; // 視窗打開時也記住按著的方向
  if(panel=='end'&&(e.code=='Space'||e.code=='Enter')){ e.preventDefault(); if(!e.repeat&&clock-endAt>1.5) document.querySelector('[data-next=same]:not([disabled])')?.click(); return; }
  if(panel&&panel!='talk'&&!e.repeat&&e.code=='Space'){ e.preventDefault(); return closePanel(); }
  if(panel=='talk'&&!e.repeat&&(e.code=='Space'||e.code=='Enter')){ e.preventDefault(); const b=document.querySelector('#box .foot [data-close]')&&talk.btns.length&&talk.btns[0][1]=='give'?document.querySelector('#box .foot [data-close]'):document.querySelector('#box .foot button'); if(b) b.click(); return; }
  if(!playing()||e.repeat) return; keys[e.code]=true;
  if(e.code=='Space'||e.code=='KeyE'||e.code=='Enter'){ e.preventDefault(); keys.act=true; act(true); if(panel) keys.act=false; }
  if(e.code=='KeyC'&&net.on&&others().length) return openPanel('say'); if(e.code=='KeyF') wild()?eat():openPanel('meal'); if(e.code=='KeyG') openPanel('meal'); if(e.code=='KeyZ') castSpell(); if(wild()&&/^[123]$/.test(e.key)) return pickEl(ELS[e.key-1]); if(e.code=='KeyX') roll(); if(e.code=='KeyB') openBuild(); if(e.code=='KeyH') toggleRide(); if(e.code=='KeyR') toggleBike(); if(e.code=='KeyM') return openMerge();
  const n=+e.key; if(n>=1&&openCrops()[n-1]){ S.sel=openCrops()[n-1]; hud(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false; if(['Space','KeyE','Enter'].includes(e.code)) keys.act=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });
const stick=$('stick'), knob=$('knob');
const sm=e=>{ const r=stick.getBoundingClientRect(); let x=(e.clientX-r.left-r.width/2)/(r.width/2), y=(e.clientY-r.top-r.height/2)/(r.height/2); const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} joy.x=x; joy.y=y; knob.style.transform=`translate(${x*34}px,${y*34}px)`; };
stick.addEventListener('pointerdown',e=>{ stick.setPointerCapture(e.pointerId); sm(e); }); stick.addEventListener('pointermove',e=>{ if(stick.hasPointerCapture(e.pointerId)) sm(e); });
for(const t of ['pointerup','pointercancel']) stick.addEventListener(t,()=>{ joy.x=joy.y=0; knob.style.transform=''; });
$('mate').addEventListener('click',()=>{ if(playing()) openPanel('say'); });
$('rideb').addEventListener('click',()=>{ if(playing()) toggleRide(); });
$('actb').addEventListener('pointerdown',e=>{ e.preventDefault(); if(!playing()) return; act(true); if(!panel) keys.act=true; }); for(const t of ['pointerup','pointercancel','pointerleave']) $('actb').addEventListener(t,()=>keys.act=false);
$('magicb').addEventListener('pointerdown',e=>{ e.preventDefault(); if(playing()) castSpell(); });
document.addEventListener('pointerdown',e=>{ if(e.target.id=='ckc') cookTap(); });
$('rollb').addEventListener('pointerdown',e=>{ e.preventDefault(); if(playing()) roll(); });
addEventListener('resize',resize); addEventListener('contextmenu',e=>{ if(e.target.closest('#pad')) e.preventDefault(); });
document.addEventListener('visibilitychange',()=>{ if(started) save(); });

// ---- 主迴圈
function step(dt){
  clock+=dt;
  if(fade){ const w=fade.t; fade.t+=dt; if(w<.46&&fade.t>=.46){ fade.fn(); } if(fade.t>.96) fade=null; }
  netStep(dt); if(started){ if(dayBk&&!ended) dayBack(); joyStep(dt); coinTick(dt); buildStep(dt); cookStep(dt); raceStep(dt); rideStep(); tracStep(); potStep(dt); bikeStep(dt); bedStep(dt); beachStep(dt); invFix(dt); shelfClean(dt); mfxStep(dt); { const b=$('mergeb'), v=!canBench()||!!build||!(S.stat.sold>0); if(b.hidden!=v) b.hidden=v; } }
  if(net.on&&net.ready&&started&&!ended&&!fade&&S.night==S.day) endDay(true); // 上次在結算畫面離開：重新進房時補上結算，才能換日
  if(net.on&&started&&!ended){ // 連線時，打開視窗也不會讓世界停下來
    S.t=Math.min(DAY_SECONDS,S.t+dt); if(net.leader) updateField(dt); if(net.owner){ updateSpawns(dt); updateCustomers(dt); } indStep(dt); updateHens(dt); updateFolk(dt); if(net.leader&&S.t>=DAY_SECONDS) endNight(); }
  if(playing()&&P.stop>0) P.stop-=dt; // 打中的瞬間停頓一下
  else if(playing()){
    if(!fade&&!net.on) S.t+=dt; updatePlayer(dt); for(const q of [...timers]) if((q.t-=dt)<=0){ timers.splice(timers.indexOf(q),1); q.fn(); } landPanelStep(dt); if(!net.on){ updateField(dt); indStep(dt); updateHens(dt); updateFolk(dt); updateSpawns(dt); updateCustomers(dt); } else if(!net.owner) spawnWild(dt); updateEnemies(dt); updateMagic(dt); oddStep(dt); mtStep(dt); if(wild()) updateShots(dt);
    for(const n of maps[S.map].nodes) if(n.sh>0) n.sh-=dt;
    for(const f of [...floats]) if((f.t+=dt)>1.1) floats.splice(floats.indexOf(f),1);
    for(const p of [...parts]){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=(p.g??200)*dt; if((p.t-=dt)<0) parts.splice(parts.indexOf(p),1); }
    if(!net.on&&S.t>=DAY_SECONDS){ S.t=DAY_SECONDS; endDay(); }
  }
}
let last=0, saveT=0;
function loop(t){ const dt=Math.min(.05,(t-last)/1000||0); last=t; try{ step(dt); artCheck(); render(); }catch(err){ console.error(err); } if(started){ tick(); if((saveT+=dt)>5){ saveT=0; save(); } } requestAnimationFrame(loop); }
const ATLAS_URL='atlas.png?'+(document.querySelector('script[src*="atlas.js"]')?.src.split('?')[1]||''); // 圖片跟著 ?v= 更新，避免瀏覽器用到舊圖
function boot(){
  document.documentElement.style.setProperty('--atlas',`url(${ATLAS_URL})`); { const e=document.querySelector('.coin'), a=ATLAS.i_coin; e.style.cssText=`background-position:-${a[0]*1.5}px -${a[1]*1.5}px;background-size:${raw.naturalWidth*1.5}px ${raw.naturalHeight*1.5}px`; }
  S=freshState(); buildFarm(); buildLand(); buildLane(); buildDerby(); buildBeach(); buildTown(); buildForest(); buildMount(); refreshVillage(); buildRooms(); rollDay(); resize(); openPanel('title'); requestAnimationFrame(loop);
}
raw.onload=()=>{ (raw.decode?raw.decode():Promise.resolve()).catch(()=>{}).then(()=>document.readyState=='loading'&&new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}))).then(boot).catch(e=>{ console.error(e); $('box').textContent='遊戲沒有載入完整，請重新整理頁面。'; $('modal').classList.add('on'); }); }; raw.onerror=()=>{ $('box').textContent='圖片沒有載入成功，請重新整理頁面。'; $('modal').classList.add('on'); }; raw.src=ATLAS_URL;
