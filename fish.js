// ===== 釣魚：五個釣點、機率表、湖中女神和美人魚 =====
// 每個釣點的權重（加起來是 100）。好釣竿和釣魚幸運會提高稀有和傳說的權重。
const SPOTS={farm:['農場池塘','安靜的小池塘，適合新手',{fishS:42,fishM:22,shrimp:18,can:7,boot:6,fishG:4,goddess:1}],
 forest:['森林溪谷','水很清，溪蝦特別多',{shrimp:42,fishS:22,fishM:14,boot:7,can:4,diaper:3,fishG:6,goddess:2}],
 mount:['風谷瀑布','雲頂山上的水潭，聽說住著女神',{fishM:40,fishS:14,shrimp:14,can:4,boot:5,fishG:17,goddess:6}],
 shore:['海邊沙灘','招潮蟹的家，也常撿到垃圾',{crab:38,shrimp:11,puffer:14,can:8,boot:7,diaper:8,lobster:4,chip:7,mermaid:3}],
 pier:['海邊碼頭','水很深，有大傢伙',{puffer:29,crab:12,fishM:12,lobster:16,can:5,boot:4,diaper:3,chip:12,mermaid:7}]};
const RARE={shrimp:0,fishS:0,crab:0,fishM:1,puffer:1,chip:1,lobster:2,fishG:2,goddess:3,mermaid:3,can:-1,boot:-1,diaper:-1}, RNAME={'-1':'雜物',0:'常見',1:'少見',2:'稀有',3:'傳說'}, JUNK=['can','boot','diaper'], MYTH={goddess:'湖中女神',mermaid:'美人魚'};
Object.assign(NOTES,{chip:'從海裡撈起來居然還會亮。過濾裝置少不了它。',water:'一點雜質都沒有。拿來煮湯，味道會特別清楚。',shrimp:'跳得比你快，抓得住算你厲害。',crab:'一直揮手，好像在跟你打招呼。',puffer:'生氣就會變成一顆球。有毒，千萬不能自己煮來吃！',lobster:'兩支大鉗子，誰都不怕。',can:'以前裝過鳳梨。',boot:'只有左腳，右腳還在水裡。',diaper:'……誰丟的？',pearl:'貝殼花了好多年才做好的禮物。',friedshrimp:'咔滋一聲，整條下肚。',crabsoup:'湯裡有海的味道。',lobsterfeast:'端上桌的時候，大家都安靜了。'});
const drawTank=(c,x,y,d,t)=>{ spr(c,'f_tank',x-1,y-15); for(const [k,sp,o,h] of [['i_puffer',.7,0,-12],['i_shrimp',1.1,2,-5]]){ const q=Math.sin(t*sp+o), f=Math.cos(t*sp+o)>0; c.save(); c.translate(x+16+q*8,y+h+Math.sin(t*2+o)); c.scale(f?-.6:.6,.6); c.drawImage(img,...ATLAS[k],-8,-8,16,16); c.restore(); } };
Object.assign(FURN,{tank:{name:'水族箱',fx:'河豚和溪蝦在裡面游泳',w:2,h:1,d:drawTank,coin:120,need:{puffer:1,shrimp:2,crystal:1},at:'both'},mstat:{name:'美人魚雕像',fx:'手上捧著真的珍珠',w:1,h:1,s:'f_mstat',coin:150,need:{pearl:2,orei:6},at:'both'}});
const spotNow=()=>S.map=='beach'?(S.y>15.4*T?'pier':'shore'):S.map;
function fishTable(k=spotNow()){ const w=SPOTS[k][2], o={}, b=(S.up.rod>1?1.4:1)*(fxOn('fish')?1.6:1); let s=0; for(const i in w) s+=o[i]=w[i]*(RARE[i]>=2?b:1)*(i=='mermaid'&&fxOn('p_siren')?2:1); for(const i in o) o[i]/=s; return o; }
function rollFish(k){ const t=fishTable(k); let r=Math.random(); for(const i in t) if((r-=t[i])<0){ if(MYTH[i]&&S.stat['day_'+i+'_'+S.cur]==S.day) return k=='shore'||k=='pier'?'crab':'fishM'; return i; } return Object.keys(t)[0]; }
const STREAM={x:28,y:20,w:10,h:4}, LAKE={x:12,y:58,w:6,h:3}, waterOf=()=>({farm:POND,forest:STREAM,mount:LAKE})[S.map];
function drawPond(c,R){ const a=ATLAS.pond; for(let y=0;y<R.h;y++) for(let x=0;x<R.w;x++){ const u=x==0?0:x==R.w-1?2:1, v=y==0?0:y==R.h-1?2:1; c.drawImage(img,a[0]+u*T,a[1]+v*T,T,T,(R.x+x)*T,(R.y+y)*T,T,T); } }
function pondSpots(m,R,top=true){ const q=[[R.x*T-8,(R.y+R.h/2)*T+4],[(R.x+R.w)*T+8,(R.y+R.h/2)*T+4],[(R.x+R.w*.3)*T,(R.y+R.h)*T+8],[(R.x+R.w*.7)*T,(R.y+R.h)*T+8]]; if(top) q.push([(R.x+R.w*.3)*T,R.y*T-3],[(R.x+R.w*.7)*T,R.y*T-3]); q.forEach(([x,y])=>m.spots.push({id:'fish',t:'釣魚',x,y,r:26})); }
const fSign=(m,x,y)=>{ m.objs.push({s:'fsign',x:x-10,y:y-26,f:y-1}); m.boxes.push([x-5,y-6,10,6]); m.spots.push({id:'finfo',t:'看釣點介紹',x,y:y+5,r:15}); };

// ---- 拋竿和拉竿
function cast(){ if(P.noFish>clock) return toast('釣竿還在晾乾，等一下再釣'); const k=spotNow(), R=waterOf(), v0=R?[(R.x+R.w/2)*T-S.x,(R.y+R.h/2)*T-S.y]:[0,40], [dx,dy]=v0; P.dir=R?(S.y>(R.y+R.h)*T-2?1:S.y<R.y*T+4?3:dx>0?0:2):3; const v=DV[P.dir];
  P.fish={t:0,k:rollFish(k),sp:k,bite:rand(1.5,3.6)*[1,.7,.55][S.up.rod||0]*(S.rain?.6:1)*(fxOn('fish')?.5:1),x:R?clamp(S.x+v[0]*44,(R.x+.8)*T,(R.x+R.w-.8)*T):S.x,y:R?clamp(S.y+v[1]*40,(R.y+1.1)*T,(R.y+R.h-.8)*T):Math.max(S.y+38,17.3*T)}; sfx('swing'); }
function reel(){ const f=P.fish; if(f.t<.4) return; P.fish=null; if(f.t<=f.bite) return toast('太早拉了，等浮標沉下去再拉'); burst(f.x,f.y,'#bfe8ff',14); bump('fish'); if(f.sp=='shore'||f.sp=='pier') bump('sea'); if(MYTH[f.k]) return mythRise(f.k,f);
  liftUp(f.k); const r=RARE[f.k]; if(r==2){ toast(f.k=='fishG'?'哇！是傳說中的黃金鯉魚！':'哇！好大一隻龍蝦！'); ringFx(S.x,S.y-40,'#ffe48a',40); later(.2,()=>burst(S.x,S.y-44,'#ffe48a',18)); sfx('find'); } else if(f.k=='chip'){ bump('chip'); ringFx(S.x,S.y-40,'#7fe0ff',34); sfx('find'); float(S.map,S.x,S.y-62,'是電子零件！','#7fe0ff'); } else if(r==-1){ bump('junk'); sfx('odd'); float(S.map,S.x,S.y-62,pick({can:['鏘啷！','空的……'],boot:['一隻鞋子？','不是我的尺寸'],diaper:['咦——！','快拿去回收！']}[f.k]),'#fff'); } }

// ---- 傳說登場
let myth=null; const fishIn=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].kind=='fish'&&S.inv[k]>0).sort((a,b)=>ITEMS[b].base-ITEMS[a].base), junkN=()=>JUNK.reduce((a,k)=>a+(S.inv[k]||0),0);
const takeJunk=n=>{ for(const k of JUNK) while(n>0&&S.inv[k]>0){ S.inv[k]--; n--; } };
const wpick=l=>{ let r=Math.random()*l.reduce((a,x)=>a+x[1],0); for(const [k,w] of l) if((r-=w)<0) return k; return l[0][0]; };
function mythRise(k,f){ S.stat['day_'+k+'_'+S.cur]=S.day; bump('myth_'+k); const first=S.stat['myth_'+k]==1; if(k=='goddess'&&first) glowUp(3); for(let i=0;i<5;i++) later(i*.12,()=>{ ringFx(f.x,f.y,k=='goddess'?'#dff6ff':'#8ff0d8',20+i*12); burst(f.x+rand(-14,14),f.y,'#bfe8ff',12); }); sfx('grand'); P.act={k:'lift',i:-1,t:0,d:.9,hit:9,list:[]}; P.hold=null;
  const ev=k=='goddess'?wpick([['axe',45],['bless',20],['angry',20],['wash',15]]):fxOn('p_siren')?wpick([['gift',60],['song',40]]):wpick([['song',35],['trade',35],['prank',15],['gift',15]]); later(.8,()=>openMyth(k,ev)); }
function openMyth(who,ev){ if(ended||panel) return; const it=pick([['金釣竿','木釣竿'],['金水壺','舊水壺'],['金鍋子','鐵鍋子']]); myth={who,ev,it}; const M={
  axe:[`「你剛剛掉的是這支${it[0]}，還是這支${it[1]}？」<br>（你其實什麼都沒掉。）`,[[it[0],'gold'],[it[1],'wood'],['我沒有掉東西','true']].sort(()=>Math.random()-.5)],
  bless:['「很久沒有人來看我了，謝謝你。」<br>女神舉起手，水面開始發光。',[['謝謝女神','bless']]],
  angry:['「是誰一直往水裡丟垃圾？」<br>女神看起來很生氣。',[[junkN()>=3?'交出 3 個雜物，一起清理':'拿 20 元請人來清理','clean'],['不關我的事','deny']]],
  wash:['「哈……哈……哈啾！」<br>女神打了一個好大的噴嚏！',[['哇啊啊！','wash']]],
  song:['「要聽我唱一首歌嗎？」<br>聽說她的歌很好聽，也聽說有人聽到睡著。',[['坐下來聽','listen'],['摀住耳朵','cover']]],
  trade:['「我好想吃溪蝦喔。用 2 隻溪蝦，換我的珍珠好不好？」',S.inv.shrimp>=2?[['好，換吧','trade'],['不要','bye']]:[['我現在沒有溪蝦','later']]],
  prank:['「嘿嘿，看招！」<br>美人魚甩起尾巴，海水潑了過來！',[['哇！','prank']]],
  gift:['「你每天都這麼努力，這個送你！」',[['謝謝你！','gift']]] };
  myth.text=M[ev][0]; myth.btns=M[ev][1]; openPanel('myth'); }
const mythPanel=()=>{ const m=myth; if(!m) return ''; const a=ATLAS[m.who]; return `<div class="done my">${m.end?'':'<span class="ray"></span>'}${ic(m.who,2.6)}<b>${MYTH[m.who]}</b><p>${m.text}</p>${m.end?`<p class="${m.good?'rec':'bad'}">${m.end}</p>`:''}</div><div class="foot">${m.end?'<button class="big" data-close>好</button>':m.btns.map(([t,k],i)=>`<button class="big ${i?'alt':''}" data-fz="${k}">${t}</button>`).join('')}</div>`; };
function mythDo(k){ const m=myth; if(!m||m.end) return; let good=1,text='',end=''; const lose=(p,mx)=>{ const n=Math.min(mx,Math.floor(S.coins*p)); S.coins-=n; return n; };
  if(k=='true'){ text='「真是誠實的孩子。那麼，這些都送給你吧。」'; S.coins+=100; addItem('fishG',1,0); end='得到黃金鯉魚 1 條、100 元'; }
  else if(k=='gold'||k=='wood'){ const n=lose(k=='gold'?.1:.05,k=='gold'?60:20); good=0; text=k=='gold'?'「說謊！這明明是我的東西。」女神把水潑到你身上。':'「嗯……這支也是我的喔。」女神搖搖頭。'; end=n?`少了 ${n} 元`:'全身濕答答'; }
  else if(k=='bless'){ const l=S.plots.map((p,i)=>[p,i]).filter(([p])=>p.c&&p.g<3); if(l.length){ l.forEach(([p,i])=>grow(p,i)); text='「願你的田地長得又高又壯。」'; end=`${l.length} 株作物長大了一階`; } else { glowUp(4); text='「願你的村莊充滿光芒。」'; end='微光 +4'; } }
  else if(k=='clean'){ if(junkN()>=3){ takeJunk(3); glowUp(4); text='「謝謝你，水又變乾淨了。」'; end='微光 +4'; } else { const n=lose(1,20); glowUp(2); text='「願意負責，很好。」'; end=`付出 ${n} 元，微光 +2`; } }
  else if(k=='deny'){ good=0; P.noFish=clock+40; text='「那就先別釣了！」釣竿被水沖得濕透。'; end='40 秒內不能釣魚'; }
  else if(k=='wash'){ good=0; text='一陣大浪把你一路沖回農場，不過田也順便澆好水了。'; S.plots.forEach(p=>{ if(p.c&&p.g<3) p.w=1; }); end='被沖回農場，作物都澆了水'; m.wash=1; }
  else if(k=='listen'){ if(fxOn('p_siren')||Math.random()<.6){ S.hp=maxHp(); S.mp=maxMp(); addFx('speed'); addFx('fish'); text='歌聲像海浪一樣，全身都輕了起來。'; end='體力和魔力全滿，走路加快、釣魚幸運'; } else { good=0; const f=pick(fishIn()); if(f){ S.inv[f]--; text='歌聲太溫柔，你睡著了……醒來時，美人魚已經不見了。'; end=`${ITEMS[f].name}少了 1 個`; } else { P.noFish=clock+30; text='歌聲太溫柔，你睡著了……醒來時，釣竿泡在水裡。'; end='30 秒內不能釣魚'; } } }
  else if(k=='cover'){ text='「哼，不聽就算了！」她丟來一枚貝殼，裡面夾著零錢。'; S.coins+=20; end='得到 20 元'; }
  else if(k=='trade'){ if((S.inv.shrimp||0)<2) return; S.inv.shrimp-=2; addItem('pearl',1,0); text='「好好吃！說好的，給你。」'; end='得到珍珠 1 顆'; }
  else if(k=='bye'||k=='later'){ good=0; text=k=='later'?'「那下次帶 2 隻來找我喔。森林溪谷有很多。」':'「好吧，那下次再說。」'; end='美人魚游走了'; }
  else if(k=='prank'){ good=0; const n=lose(.08,40); text='「哈哈哈，你變成落湯雞了！」'; end=n?`口袋裡的 ${n} 元被沖走了`:'全身濕答答'; }
  else if(k=='gift'){ addItem('pearl',1,0); addItem('lobster',1,0); text='「下次再來玩！」'; end='得到珍珠 1 顆、大龍蝦 1 隻'; }
  m.text=text; m.end=end; m.good=good; sfx(good?'win':'ouch'); if(good) confetti(40); save(); hud(); draw(); }
function mythClose(){ const m=myth; if(!m) return; myth=null; if(m.wash) go('farm',21*T,12*T,3,()=>{ enemies=forestE; shots=[]; for(let i=0;i<14;i++) burst(S.x+rand(-14,14),S.y-rand(0,20),'#7fd0ff',4); toast('嘩啦——被沖回農場了'); }); }

// ---- 釣魚手帳
const pc=x=>{ const v=x*100; return (v<10?v.toFixed(1):Math.round(v))+'%'; };
function fishPanel(){ const now=['farm','forest','mount','beach'].includes(S.map)?spotNow():'', n=junkN(), seenF=k=>MYTH[k]?S.stat['myth_'+k]>0:S.seen[k]; return wrap('釣魚手帳',`<p class="sub">每個釣點的東西和機率都不一樣。釣到過才會顯示名字和機率。${S.up.rod>1||fxOn('fish')?'你現在比較容易釣到稀有的東西。':''}</p>${Object.entries(SPOTS).sort((a,b)=>(b[0]==now)-(a[0]==now)).map(([k,[nm,t]])=>{ const tb=fishTable(k); return `<div class="up"><b>${nm}${k==now?'（現在在這裡）':''}</b><small>　${t}</small><div class="ft">${Object.keys(tb).sort((a,b)=>tb[b]-tb[a]).map(i=>`<span class="fi r${RARE[i]} ${seenF(i)?'':'unk'}">${MYTH[i]?`<span data-myth="${i}" class="mfi"></span>`:ic('i_'+i,1.8)}<b>${seenF(i)?MYTH[i]||ITEMS[i].name:'？？？'}</b><small>${RNAME[RARE[i]]}${seenF(i)?' '+pc(tb[i]):''}</small></span>`).join('')}</div></div>`; }).join('')}
  <h3>回收雜物</h3><div class="row">${ic('i_can',2)}<div class="g"><b>你有 ${n} 個雜物</b><small>交給鐵匠大熊回收，每 3 個換 15 元和 1 點微光</small></div><div class="btns"><button data-fz="recycle" ${n>=3?'':'disabled'}><b>回收 ${Math.floor(n/3)*3} 個</b></button></div></div>`); }
function recycle(){ const n=Math.floor(junkN()/3); if(!n) return; takeJunk(n*3); S.coins+=n*15; glowUp(n); bump('recycle',n*3); sfx('coin'); toast(`回收了 ${n*3} 個雜物，得到 ${n*15} 元和 ${n} 點微光`); save(); hud(); draw(); }
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-fz]'); if(!b||b.disabled) return; const k=b.dataset.fz; if(k=='recycle') recycle(); else if(k=='open') openPanel('fish'); else mythDo(k); });

// ---- 海邊地圖
const BW=38, BH=25, SEA=15, seaY=x=>SEA*T+7+Math.sin(x*.045)*5+Math.sin(x*.11)*2;
function buildBeach(){ const m=maps.beach=makeMap(BW,BH), r=rng(83); border(m,r,0,1); m.objs=m.objs.filter(o=>o.f<12*T||o.f>BH*T); m.solid.fill(0); m.rect(0,1,BW,1,m.solid); for(let y=3;y<13;y+=2) m.rect(0,y,2,1,m.solid); m.objs=m.objs.filter(o=>!(o.x>30*T&&o.f>4*T)); m.rect(0,SEA+1,BW,BH-SEA-1,m.solid); m.rect(7,SEA+1,3,5,m.solid,0); m.boxes.push([0,SEA*T,2,60]);
  m.rect(23,8,15,2,m.dirt); paint(m,9); const c=m.ground.getContext('2d');
  for(let x=0;x<BW*T;x+=2){ const q=clamp((x-22*T)/(5*T),0,1), t=(7*T+Math.sin(x*.05)*7)*(1-q*q*(3-2*q))+(10.4*T+Math.sin(x*.07)*4)*q*q*(3-2*q); c.fillStyle='#e0c07a'; c.fillRect(x,t-3,2,4); c.fillStyle='#f5dfa4'; c.fillRect(x,t,2,BH*T); }
  for(let i=0;i<520;i++){ const x=r()*BW*T, y=8*T+r()*8*T; if(x>21*T&&y<11.4*T) continue; c.fillStyle=r()<.5?'#e6cb88':'#fff0c4'; c.fillRect(Math.floor(x),Math.floor(y),2,1); }
  for(let x=0;x<BW*T;x+=2){ const y=seaY(x); c.fillStyle='#dcbf80'; c.fillRect(x,y-7,2,8); c.fillStyle='#8fe0ea'; c.fillRect(x,y,2,22); c.fillStyle='#5cc0e4'; c.fillRect(x,y+20,2,30); c.fillStyle='#4a9fdc'; c.fillRect(x,y+48,2,BH*T); }
  for(let y=0;y<6.6*T;y+=5){ const Y=(SEA-.8)*T+y; c.fillStyle=y%10?'#b87b46':'#c98d4f'; c.fillRect(7*T-2,Y,3*T+4,4); c.fillStyle='#7c4727'; c.fillRect(7*T-2,Y+4,3*T+4,1); } c.fillStyle='rgba(30,50,90,.35)'; c.fillRect(7*T-2,21*T-3,3*T+4,5); for(const [x,y] of [[7,16],[10,16],[7,18.4],[10,18.4],[7,20.6],[10,20.6]]){ c.fillStyle='#5a3420'; c.fillRect(x*T-3,y*T-5,5,11); c.fillStyle='#e9b777'; c.fillRect(x*T-3,y*T-6,5,2); }
  const o=(s,x,y,b)=>{ const a=ATLAS[s]; m.objs.push({s,x:x*T,y:y*T-a[3],f:y*T-2}); if(b) m.boxes.push([x*T+b[0],y*T-6,b[1],6]); }; o('palm',13,8.2,[15,9]); o('palm',21,7.4,[15,9]); o('palm',3,10.4,[15,9]); o('paras',16.5,12.2,[18,6]); o('boat',22.6,14.2,[2,42]); for(const [s,x,y] of [['shell',5,13.4],['star5',12,13.8],['shell',23,12.4],['star5',33,13],['shell',19,14.4],['shell',30,11.8]]){ const a=ATLAS[s]; m.objs.push({s,x:x*T,y:y*T-a[3],f:-9}); }
  for(let x=2;x<BW-1;x+=2.4) if(x<6||x>11) m.spots.push({id:'fish',t:'在沙灘釣魚',x:x*T,y:SEA*T+8,r:26}); m.spots.push({id:'fish',t:'在碼頭釣魚',x:8.5*T,y:20*T,r:34}); fSign(m,11.6*T,14*T); filtBeach(m); }
function drawSea(){ const X=cam.x,W=cv.width/Z; for(let k=0;k<3;k++){ cx.fillStyle=`rgba(255,255,255,${.75-k*.22})`; const s=Math.sin(clock*1.1+k*1.9)*4; for(let x=Math.max(0,Math.floor(X/3)*3);x<Math.min(BW*T,X+W);x+=3){ if(k&&x>7*T-4&&x<10*T+3||(!k&&x>7*T-4&&x<10*T+3)) continue; const y=seaY(x)+s+k*19; if(!k||Math.sin(x*.05+k*4+clock*.5)>.2) cx.fillRect(x,y,3,k?1:2); } }
  for(let i=0;i<6;i++){ const x=((i*113+clock*6)%(BW*T)), y=19*T+(i*37)%80; if(x>6.5*T&&x<10.5*T) continue; cx.fillStyle='rgba(255,255,255,.35)'; cx.fillRect(x,y,10,1); cx.fillRect(x+3,y+2,5,1); } }
const CRABS=[0,1,2].map(i=>({x:(13+i*8)*T,y:(12.6+i%2)*T,v:0,t:i}));
function beachStep(dt){ if(myth&&!panel) mythClose(); if(S.map!='beach') return; for(const c of CRABS){ const d=Math.hypot(c.x-S.x,c.y-S.y); if((c.t-=dt)<0||d<34&&!c.run){ c.t=rand(.8,2.4); c.run=d<34; c.v=d<34?Math.sign(c.x-S.x||1)*70:Math.random()<.5?rand(-26,26):0; } c.x=clamp(c.x+c.v*dt,11*T,35*T); } }
function drawBeachObjs(L){ filtDraw(L); for(const c of CRABS) L.push([c.y,()=>{ shadow(c.x,c.y,5); cx.drawImage(img,...ATLAS.i_crab,Math.round(c.x-7),Math.round(c.y-13+(c.v?Math.abs(Math.sin(clock*16))*-1.5:0)),14,14); }]); }
function drawFall(){ const x=14*T, y=55*T, k=clock*40; cx.fillStyle='#8fd6f4'; cx.fillRect(x,y+3,2*T,3*T+8); for(let i=0;i<12;i++){ cx.fillStyle=i%2?'#dff6ff':'#5cb4e4'; cx.fillRect(x+2+i*2.5%28,y+3+((k+i*17)%50),2,9); } cx.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<7;i++) cx.fillRect(x-3+i*5.4+Math.sin(clock*7+i)*2,y+3*T+7+Math.sin(clock*9+i*2)*2,4,3); }
