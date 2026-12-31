// ===== 回饋感、合力樹、每日小目標、印章、流星 =====
// 設計原則：獎勵條件都看得見、不抽獎；沒做完的小目標會留著；每個遊戲日結束就是可以休息的地方。
let calm=false; try{ calm=localStorage.getItem('heli-calm')=='1'||(localStorage.getItem('heli-calm')===null&&matchMedia('(prefers-reduced-motion:reduce)').matches); }catch(e){}

// ---- 微光圖示（程式繪製）
const GLOW=document.createElement('canvas'); function paintGlow(){ const c=GLOW; c.width=c.height=12; const x=c.getContext('2d'), R=['....oo....','...oyyo...','...oyyo...','.oooywooo.','oyyywwwyyo','oyywwwwyyo','.oooywooo.','...oyyo...','...oyyo...','....oo....'];
  R.forEach((r,j)=>[...r].forEach((k,i)=>{ if(k=='.') return; x.fillStyle={o:'#b8742a',y:'#ffd45a',w:'#fffbe0'}[k]; x.fillRect(i+1,j+1,1,1); })); document.documentElement.style.setProperty('--glow',`url(${c.toDataURL()})`); } paintGlow();
const gl=(s=2)=>`<i class="gl" style="width:${12*s}px;height:${12*s}px"></i>`;

// ---- 連續動作：越做越高的音階
const SCALE=[0,2,4,7,9,12,14,16,19,21,24], chainS={};
const CHAIN_WORD={harvest:'連續收成',water:'連續澆水',till:'連續翻土',plant:'連續播種',clear:'連續清理',fert:'連續施肥',coin:'連續賣出',kill:'連續打倒'};
function chain(k,win=2.6){ const c=chainS[k]||(chainS[k]={n:0,t:-9}); c.n=clock-c.t<win?c.n+1:1; c.t=clock; return c.n; }
const pitch=n=>SCALE[Math.min(SCALE.length-1,Math.max(0,n-1))];
function praise(k,n,x,y){ if(n>=5&&n%5==0&&playing()){ float(S.map,x,y,`${CHAIN_WORD[k]} ×${n}！`,'#ffe48a',10); ringFx(x,y+14,'#ffe48a',26); } }

// ---- 畫面特效：擴散光圈、飛向主角的物品、飛向錢包的金幣、彩帶
const ringsFx=[], drops=[], flies=[], conf=[];
function ringFx(x,y,col,r=20){ if(ringsFx.length<16) ringsFx.push({map:S.map,x,y,col,r,t:0}); }
function dropFx(k,x,y,n=1,to){ for(let i=0;i<Math.min(6,n)&&drops.length<40;i++) drops.push({k,map:S.map,x,y,a:rand(-14,14),h:rand(16,30),t:-i*.07,to}); }
function coinFx(x,y,n){ if(calm||x<cam.x-20||y<cam.y-20||x>cam.x+cv.width/Z+20||y>cam.y+cv.height/Z+20) return; for(let i=0;i<Math.min(8,Math.max(2,Math.round(n/14)))&&flies.length<40;i++) flies.push({x:(x-cam.x)*Z,y:(y-cam.y)*Z,a:rand(-60,60)*Z/3,t:-i*.06}); }
function confetti(n=46){ if(calm) return; for(let i=0;i<n&&conf.length<120;i++) conf.push({x:cv.width*(.5+rand(-.12,.12)),y:cv.height*.2,vx:rand(-1,1)*cv.width*.32,vy:rand(-.7,.1)*cv.height*.7,r:rand(0,6),t:rand(1.1,1.9),c:pick(['#ffc83c','#ff8aa0','#7fd0ff','#9be07a','#fff3dc'])}); }
function joyStep(dt){
  for(const r of [...ringsFx]) if((r.t+=dt)>.42) ringsFx.splice(ringsFx.indexOf(r),1);
  for(const d of [...drops]) if((d.t+=dt)>.46){ drops.splice(drops.indexOf(d),1); if(d.to) burst(d.to.x+rand(-14,14),d.to.y+rand(-8,8),'#ffe48a',4); }
  for(const f of [...flies]) if((f.t+=dt)>.55) flies.splice(flies.indexOf(f),1);
  for(const c of [...conf]){ c.x+=c.vx*dt; c.y+=c.vy*dt; c.vy+=cv.height*.9*dt; c.vx*=1-1.4*dt; c.r+=dt*7; if((c.t-=dt)<0||c.y>cv.height) conf.splice(conf.indexOf(c),1); }
  cheerStep(dt); if(started&&!ended) starStep(dt);
}
function drawWorldFx(){
  for(const r of ringsFx) if(r.map==S.map){ const k=r.t/.42; cx.globalAlpha=1-k; cx.strokeStyle=r.col; cx.lineWidth=3*(1-k)+.4; cx.beginPath(); cx.ellipse(r.x,r.y,r.r*k**.5,r.r*.7*k**.5,0,0,7); cx.stroke(); cx.globalAlpha=1; }
  for(const d of drops) if(d.map==S.map&&d.t>=0){ const k=clamp(d.t/.46,0,1), e=k*k*(3-2*k), T0=d.to||{x:S.x,y:S.y-14}, x=d.x+(T0.x-d.x)*e+d.a*Math.sin(k*Math.PI), y=d.y+(T0.y-d.y)*e-Math.sin(k*Math.PI)*d.h; d.k=='glow'?cx.drawImage(GLOW,x-6,y-6):cx.drawImage(img,...ATLAS['i_'+d.k],x-6,y-6,12,12); }
  if(star&&star.map==S.map){ const k=clamp(star.t/1.1,0,1), x=star.x+(1-k)*150, y=star.y-(1-k)*190; if(k<1){ const g=cx.createLinearGradient(x,y,x+46,y-58); g.addColorStop(0,'#fff8c8'); g.addColorStop(1,'rgba(255,248,200,0)'); cx.strokeStyle=g; cx.lineWidth=3; cx.beginPath(); cx.moveTo(x,y); cx.lineTo(x+46,y-58); cx.stroke(); }
    else { const g=cx.createRadialGradient(x,y-4,1,x,y-4,26); g.addColorStop(0,`rgba(255,240,150,${.6+Math.sin(clock*4)*.15})`); g.addColorStop(1,'rgba(255,240,150,0)'); cx.fillStyle=g; cx.fillRect(x-26,y-30,52,52); }
    const s=k<1?1:1.25+Math.sin(clock*4)*.12; cx.drawImage(GLOW,x-6*s,y-4-6*s,12*s,12*s); }
}
function drawScreenFx(){
  if(flies.length){ const r=$('coins').getBoundingClientRect(), d=cv.width/innerWidth, tx=(r.left-14)*d, ty=(r.top+r.height/2)*d, a=ATLAS.i_coin; for(const f of flies){ if(f.t<0) continue; const k=f.t/.55, e=k*k, s=12*Z*(1-k*.35); cx.drawImage(img,...a,f.x+(tx-f.x)*e+f.a*Math.sin(k*Math.PI)-s/2,f.y+(ty-f.y)*e-s/2,s,s); } }
  for(const c of conf){ cx.fillStyle=c.c; cx.globalAlpha=Math.min(1,c.t*2); cx.save(); cx.translate(c.x,c.y); cx.rotate(c.r); const s=Z*2.2; cx.fillRect(-s,-s*.5*Math.abs(Math.cos(c.r*1.7)),s*2,s*Math.abs(Math.cos(c.r*1.7))+1); cx.restore(); } cx.globalAlpha=1;
}

// ---- 慶祝橫幅：一次一張，排隊出現
const cheers=[]; let cheerT=0;
function cheer(o){ if(!started||ended) return; if(cheers.length>4) cheers.splice(cheers.findIndex(c=>!c.big)>0?cheers.findIndex(c=>!c.big):1,1); cheers.push(o); }
function cheerStep(dt){ const e=$('cheer'); if(cheerT>0){ cheerT-=dt; if(cheerT<=0) e.classList.remove('on'); return; } if(cheerT>-.18){ cheerT-=dt; return; }
  if(!cheers.length||fade||['title','end','who','wait','cooking','cooked','race','goals','star','obs','ship','vtree','book','talk'].includes(panel)) return; const c=cheers.shift(); cheerT=c.big?2.6:1.7;
  e.className=c.big?'gala':''; e.innerHTML=`${c.icon||''}<div><small>${c.tag||''}</small><b>${c.title}</b>${c.sub?`<span>${c.sub}</span>`:''}</div>`; paintTrees(e); void e.offsetWidth; e.classList.add('on'); if(c.big) confetti(); sfx(c.big?'grand':'find'); }

// ---- 錢包數字滾動
let shown=null, popT=0;
function coinTick(dt){ if(shown===null||!started) shown=S.coins; const d=S.coins-shown; if(d){ const s=Math.sign(d)*Math.max(1,Math.ceil(Math.abs(d)*Math.min(1,dt*7))); shown=Math.abs(s)>=Math.abs(d)?S.coins:shown+s; if(d>0) popT=.16; $('coins').textContent=shown; } if(popT>0) popT-=dt; $('coins').parentNode.classList.toggle('pop',popT>0); }

// ---- 新發現的小卡片
const NOTES={radish:'圓滾滾，拔起來會「啵」一聲。',carrot:'兔子不在家，正好多種一點。',corn:'一排一排，數到一半就忘記數到哪了。',pumpkin:'比你的頭還大，抱起來很有成就感。',strawberry:'紅得剛剛好，忍住先不要吃。',tomato:'是水果還是蔬菜？反正很好吃。',yam:'挖一條，出來兩條！',cabbage:'冬天的菜，越冷越甜。',
berry:'森林請客，不用錢。',mushroom:'撐著小傘，在等雨停。',soup:'喝一口，手就暖了。',jam:'莓果住進玻璃罐了。',pie:'整個村子都聞得到。',apple:'搖一搖就掉下來，小心頭。',peach:'毛茸茸的，會害羞。',orange:'剝開來，剛好一人一半。',applepie:'等它放涼，是最難的一步。',egg:'還溫溫的，輕輕拿。',
fishS:'小小的，精神很好。',fishM:'剛剛差點被牠拉下水。',fishG:'閃到眼睛睜不開！',grill:'外酥內嫩，香味飄過池塘。',omelet:'蛋皮要一次翻過去，深呼吸。',salad:'三種顏色，吃起來喀滋喀滋。',cake:'最上面那顆草莓要留給誰？',bento:'打開蓋子，勇氣就來了。',wood:'蓋房子、烤魚都靠它。',orei:'看起來像石頭，其實很厲害。',wing:'輕飄飄的，沒風也想飛。',dust:'撒一點，影子好像在笑。',silver:'擦一擦就會發亮。',crystal:'對著它看，世界變成八個。',sugar:'甜味的好幫手。',
friedmush:'表面焦焦的，咬下去會噴汁。',cornsoup:'濃到湯匙可以站起來。',roastyam:'剝開的那一刻，全世界都暖了。',tomatofish:'魚說：這個澡泡得真舒服。',cabbageroll:'一口一個，停不下來。',fruitplate:'誰都不想先拿最漂亮的那一顆。',orangetea:'喝完指尖麻麻的，好像能放電。',crystaljelly:'對著光看，裡面有一顆小小的心。',ghostmochi:'咬一口，自己的影子就變淡了。',skewer:'握在手上，就覺得充滿力氣。',goldsoup:'整鍋都在發光，捨不得喝。',feast:'鍋蓋打開的瞬間，全村都來了。',stir:'冰箱裡有什麼就炒什麼。',fishstew:'大海的味道，雖然是池塘的魚。',sweets:'三球剛剛好，掉一球會哭。',goo:'它剛剛是不是動了一下？',rocky:'牙齒說：不要。（只有遊戲裡能吃喔）',twig:'有森林的味道……因為就是森林。',wingy:'吃完感覺肩膀癢癢的。',
mole:'衝過來之前，會先抖一下。',bat:'咬一口就跑，膽子其實很小。',ghost:'穿過樹，也穿過你的背包。',knight:'盔甲很亮，但轉彎很慢。',candy:'丟出來的糖果不能吃。',blade:'蓄力很短，看準了再翻滾。',demon:'全身都是水晶，打起來叮叮響。',boss1:'齒輪裡卡了好多糖果。',boss2:'地底下的王，頭盔從不拿下來。',boss4:'站了三百年，最怕有人在他身上刻字。',boss5:'打雷是因為沒有人陪他聊天。'};
const mobPic=(k,w=44)=>{ const a=ATLAS[k], g=k=='ghost', s=Math.min(w/(g?16:a[2]),w/a[3]); return `<i class="ic" style="width:${(g?16:a[2])*s}px;height:${a[3]*s}px;background-position:-${(a[0]+(g?384:0))*s}px -${a[1]*s}px;background-size:${raw.naturalWidth*s}px ${raw.naturalHeight*s}px"></i>`; };
function found(k){ const m=k.startsWith('m_'), id=m?k.slice(2):k; cheer({tag:m?'第一次打倒':'新發現！',icon:m?mobPic(id):ic('i_'+id,3),title:(m?ENEMIES:ITEMS)[id].name,sub:NOTES[id]||''}); }

// ---- 合力樹：兩種玩法都能拿到微光，一起把樹養大
// 八階（第 38 版）。每一階要累積的微光，加上全村一起送的東西（TREE_NEED）。S.tr={v,g:{'階_物品':n},b:{0:祝福},bd:哪一天選的,st:{星星}}
const TREE_AT=[0,5,20,50,100,170,260,370,500], TREE_OLD=[0,5,18,40,72,115], VT={x:5*T+8,y:14*T+10}, TREE_MAX=8, TREE_FLY=5;
const TREE_NEED=[null,{wood:8},{crop:20},{cloth:10},{bread:20,bjuice:10},{bronze:12,glass:12},{potion:10,honey:10},{steel:15,cloudf:15},{stard:15,dgem:3,hcake:8}];
const TREE_WHY=['','樹還好小。用木材幫它立支架','把作物做成堆肥，埋在樹下','織一條大披肩，幫它擋冬天的風','大家在樹下野餐，讓它聽聽說話的聲音','做五盞燈籠，掛在樹枝上','用藥水和蜂蜜，讓果實亮起來','用鋼撐住樹枝，再鋪上雲朵棉，讓雲可以停下來','送上星砂、鑽石和蛋糕，請星星住下來'];
const TREE_GAIN=['','樹下每天早上有 3 包種子','作物長得更快','體力上限多 20','客人來得更快','樹的光照得到太空，太空船可以起飛。每天的種子變成 6 包，可以同時選 2 個祝福','多一種祝福','可以同時選 3 個祝福','每天早上，樹下多一樣珍貴的禮物'];
const TREE_NAME=['小樹苗','長出新葉','長成小樹','枝葉茂盛','高過屋頂','金色的合力樹','結滿光的果實','七彩的合力樹','星星住的樹'];
const treeOld=()=>{ const p=S?.poured||0; let l=0; while(l<5&&p>=TREE_OLD[l+1]) l++; return l; };
const treeLeft=(l,k)=>Math.max(0,TREE_NEED[l][k]-(S.tr?.g?.[l+'_'+k]||0)), treeFed=l=>Object.keys(TREE_NEED[l]).every(k=>!treeLeft(l,k));
const treeLv=()=>{ if(!S) return 0; if(!S.tr?.v) return treeOld(); const p=S.poured||0; let l=0; while(l<TREE_MAX&&p>=TREE_AT[l+1]&&treeFed(l+1)) l++; return l; };
const treeArts={};
function treeArt(lv,s){ const key=lv+'-'+s; if(treeArts[key]) return treeArts[key];
  const W=[22,36,50,66,80,88,92,96,100][lv], H=[26,42,58,76,92,100,102,104,106][lv], c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), r=rng(40+lv), O='#2b3a4a';
  const P0=lv>4?[['#a86a1e','#d99a2c','#ffc94a','#ffe98a'],['#a86a1e','#dd9f30','#ffcf55','#ffee9c'],['#b0722c','#e6aa3e','#ffd766','#fff3b4'],['#bb8238','#eebb58','#ffe284','#fffbe0']][lv-5]:[['#c4688f','#e58bb0','#f9b4cc','#ffdce8'],['#2f7a45','#45a052','#74c45a','#b2e37c'],['#a8482c','#d2703a','#ee9a48','#ffc870'],['#8fa8c4','#b8cce0','#dfeaf5','#ffffff']][s];
  const px=(a,b,w,h,f)=>{ x.fillStyle=f; x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h)); };
  const disc=(X,Y,R,f)=>{ x.fillStyle=f; for(let j=-R;j<=R;j++){ const w=Math.floor(Math.sqrt(R*R-j*j)); x.fillRect(Math.round(X)-w,Math.round(Y)+j,w*2+1,1); } };
  const tw=[3,5,8,11,14,15,16,17,18][lv], mx=W/2, th=H*.45; // 樹幹和樹根
  px(mx-tw/2-1,H-th,tw+2,th-1,O); px(mx-tw/2,H-th,tw,th-1,'#8a5a34'); px(mx-tw/2,H-th,Math.max(1,tw*.35),th-1,'#b47c48'); px(mx+tw/2-Math.max(1,tw*.2),H-th,Math.max(1,tw*.2),th-1,'#67402a');
  if(lv>1) for(const q of [-1,1]) for(let i=0;i<tw*.6;i++) px(mx+q*(tw/2+i)-(q<0?1:0),H-5+Math.floor(i/2),1,4-Math.floor(i/2),i%2?'#8a5a34':'#67402a');
  const R0=Math.floor(W*.25), cy=H*.36, B=[[0,-.1,1.05],[-.95,.2,.82],[.95,.2,.82],[-.5,-.55,.8],[.5,-.55,.8],[0,.42,.95]].map(b=>[mx+b[0]*R0,cy+b[1]*R0+1,Math.max(3,Math.floor(b[2]*R0))]);
  for(const b of B) disc(b[0],b[1],b[2]+1,O); for(const b of B) disc(b[0],b[1],b[2],P0[0]); for(const b of B) disc(b[0]-b[2]*.1,b[1]-b[2]*.14,Math.max(2,Math.floor(b[2]*.84)),P0[1]); for(const b of B) disc(b[0]-b[2]*.22,b[1]-b[2]*.3,Math.max(1,Math.floor(b[2]*.56)),P0[2]);
  for(let i=0;i<W*1.5;i++){ const b=B[Math.floor(r()*6)], a=r()*6.28, d=Math.sqrt(r())*b[2]*.85, X=b[0]+Math.cos(a)*d, Y=b[1]+Math.sin(a)*d, up=Y<cy; px(X,Y,2,1,up?(r()<.5?P0[3]:P0[2]):(r()<.6?P0[0]:P0[1])); if(r()<.4) px(X,Y+1,1,1,up?P0[2]:P0[0]); }
  if(lv>=2&&s!=3||lv>4) for(let i=0;i<Math.min(lv,5)*4;i++){ const b=B[Math.floor(r()*6)], a=r()*6.28, X=b[0]+Math.cos(a)*b[2]*.6, Y=b[1]+Math.sin(a)*b[2]*.6, f=lv>6?['#ffb8d0','#a8e0ff','#c8f0a8','#d8c0ff','#fffbe0'][i%5]:lv>4?'#fffbe0':'#fff3dc'; px(X-1,Y,3,1,f); px(X,Y-1,1,3,f); px(X,Y,1,1,lv>4?'#ff9a3c':'#ffc83c'); }
  if(lv>5) for(let i=0;i<9;i++){ const b=B[i%6], a=i*2.4, X=Math.round(b[0]+Math.cos(a)*b[2]*.62), Y=Math.round(b[1]+Math.sin(a)*b[2]*.5+3); disc(X,Y,3,'#8a4a1e'); disc(X,Y,2,'#ffe27a'); px(X-1,Y-2,2,2,'#fffbe0'); } // 發光的果實
  return treeArts[key]=c; }
function drawVillageTree(L){ const lv=treeLv(), a=treeArt(lv,season()), b=treeB>0?Math.sin(treeB*18)*treeB*.12:0; if(treeB>0) treeB-=.016;
  L.push([VT.y,()=>{ shadow(VT.x,VT.y,a.width*.36); cx.save(); cx.translate(VT.x,VT.y+2); cx.transform(1+b,0,-Math.sin(clock*1.1)*.012,1-b,0,0); cx.drawImage(a,-a.width/2,-a.height);
    treeTrim(cx,a.width,a.height,clock); cx.restore();
    if((S.glow||0)>0){ const y=VT.y-a.height-10+Math.sin(clock*3)*2; cx.drawImage(GLOW,VT.x-6,y-6); } }]); }
let treeB=0;
function drawAmbient(W,H){ // 樹長大後出現的蝴蝶和螢火蟲
  const lv=treeLv(), f=S.t/DAY_SECONDS; if(S.map!='town'&&S.map!='farm'&&S.map!='lane'&&S.map!='derby'&&S.map!='beach'&&S.map!='land') return;
  if(lv>=2&&f<.72&&!S.rain&&season()!=3) for(let i=0;i<6;i++){ const x=(i*131+Math.sin(clock*.5+i*2)*46+clock*(i%2?5:-5))%(maps[S.map].w*T), X=(x+maps[S.map].w*T)%(maps[S.map].w*T), y=(6+i*2.4)*T+Math.sin(clock*1.7+i)*14, w=Math.abs(Math.sin(clock*11+i))*2.6+.6; cx.fillStyle=['#ffd45a','#ff9ac4','#9fd8ff'][i%3]; cx.fillRect(X-w,y-1.5,w,3); cx.fillRect(X+.8,y-1.5,w,3); cx.fillStyle='#34325a'; cx.fillRect(X,y-1.5,.8,3.4); }
  if(lv>=3&&f>.7){ cx.globalCompositeOperation='lighter'; for(let i=0;i<16;i++){ const x=(i*97.3%(maps[S.map].w*T-60))+30+Math.sin(clock*.6+i*1.7)*24, y=(5*T+i*61.7%(maps[S.map].h*T-9*T))+Math.cos(clock*.5+i)*18, a=Math.max(0,Math.sin(clock*1.6+i*1.3)); cx.fillStyle=`rgba(210,255,120,${a*.22})`; cx.beginPath(); cx.arc(x,y,5,0,7); cx.fill(); cx.fillStyle=`rgba(240,255,170,${a})`; cx.fillRect(x-1,y-1,2,2); } cx.globalCompositeOperation='source-over'; } }
function flowerTown(c,m){ if(treeLv()<1||curSeason==3) return; const r=rng(77); for(let i=0;i<52+treeLv()*14;i++){ const x=2+Math.floor(r()*(m.w-4)), y=4+Math.floor(r()*(m.h-6)), n=Math.floor(r()*5); if(!m.dirt[m.i(x,y)]&&!m.solid[m.i(x,y)]) spr(c,'flower'+n,x*T,y*T); } }
function treeGrew(){ const lv=treeLv(); curSeason=-1; paintSeason(); treeB=1; cheer({big:1,tag:'合力樹長大了！',icon:`<canvas width="${treeArt(lv,season()).width}" height="${treeArt(lv,season()).height}" data-tree></canvas>`,title:`第 ${lv} 階　${TREE_NAME[lv]}`,sub:TREE_GAIN[lv]+(treeTech(lv).length?`。可以研究：${treeTech(lv).map(k=>TECH[k].n).join('、')}`:'')}); later(.05,()=>{ if(S.map=='town'){ ringFx(VT.x,VT.y-30,'#ffe48a',70); burst(VT.x,VT.y-40,'#ffe48a',30); burst(VT.x,VT.y-30,'#ff9ac4',16); } }); }
function pour(){ const n=Math.min(Math.max(0,S.glow||0),Math.max(0,TREE_AT[TREE_MAX]-(S.poured||0))); if(!n) return; const was=treeLv(); S.glow-=n; S.poured=(S.poured||0)+n; closePanel(); const h=treeArt(was,season()).height; for(let i=0;i<Math.min(12,n);i++) drops.push({k:'glow',map:'town',x:S.x,y:S.y-14,a:rand(-30,30),h:rand(18,44),t:-i*.09,to:{x:VT.x,y:VT.y-h*.6}}); for(let i=0;i<Math.min(8,n);i++) later(.4+i*.09,()=>{ treeB=.5; sfx('spark',pitch(i+1)); });
  later(.55+Math.min(8,n)*.09,()=>{ if(treeLv()>was) treeUp(); else float('town',VT.x,VT.y-h-8,(S.poured||0)<TREE_AT[was+1]?`再 ${TREE_AT[was+1]-S.poured} 點微光`:'微光夠了，還要送東西','#ffe48a'); }); bump('pour',n); save(); hud(); }
const glowUp=(n,x=S.x,y=S.y-30)=>{ S.glow=(S.glow||0)+n; if(started) float(S.map,x,y,`微光 +${n}`,'#ffe48a'); };

// ---- 每日小目標：農場、商店、冒險各一個。沒做完會留到明天，做完的隔天早上換新
const GOALS=[
  {k:'harvest',w:'f',t:'收成作物',n:[4,6,8],ok:()=>1},{k:'fish',w:'f',t:'釣到魚',n:[1,2],ok:()=>1},{k:'plant',w:'f',t:'播種',n:[5,8],ok:()=>1},{k:'egg',w:'f',t:'撿雞蛋',n:[2],ok:()=>S.hens.length>0},
  {k:'sold',w:'s',t:'賣出商品',n:[4,6,9],ok:()=>1},{k:'cook',w:'s',t:'煮料理',n:[1,2],ok:()=>S.stat.gather>0},{k:'order',w:'s',t:'完成點單',n:[1,2,3],ok:()=>S.stat.order>0},{k:'merge',w:'s',t:'整理升級作物',n:[5,8,12],ok:()=>S.stat.merge>0},{k:'serve',w:'s',t:'幫客人結帳',n:[4,6],ok:()=>S.shop>=2},{k:'gift',w:'s',t:'送禮物給鎮民',n:[1],ok:()=>S.stat.gift>0},
  {k:'gather',w:'a',t:'採集素材',n:[5,8],ok:()=>1},{k:'kill',w:'a',t:'打敗怪物',n:[3,5,7],ok:()=>1},{k:'mine',w:'a',t:'探索礦坑樓層',n:[2,3],ok:()=>S.deep>0}];
const gDef=g=>GOALS.find(d=>d.k==g.k), gNow=g=>g.done?g.n:clamp((S.stat[g.k]||0)-g.b,0,g.n);
const W_NAME={f:'農場',s:'商店',a:'冒險'};
function rollGoals(){ if(!S.stat.sleep&&S.day<2) return; const old=S.goals||[]; S.goals=['f','s','a'].map(w=>{ const o=old.find(g=>gDef(g)?.w==w); if(o&&!o.done) return o; const l=GOALS.filter(d=>d.w==w&&d.ok()&&d.k!=o?.k), d=pick(l.length?l:GOALS.filter(d=>d.w==w)); return {k:d.k,n:d.n[Math.min(d.n.length-1,Math.floor(S.day/6))],b:S.stat[d.k]||0,done:0}; }); }
// 印章：一輩子的紀錄，一階一階往上
const ACH=[['harvest','收成','i_radish',[10,50,150,400]],['sold','賣出','i_coin',[10,60,200,600]],['kill','打怪','sword1',[10,40,120,300]],['gather','採集','i_wood',[10,50,150,400]],['fish','釣魚','i_fishS',[1,10,30,80]],['cook','料理','i_soup',[1,10,40,100]],['furn','布置','i_wood',[1,10,30,80]],['order','點單','board',[1,8,25,60]],['merge','整理','i_carrot3',[5,60,250,800]],['mine','探險','ladder',[1,10,30,80]],['gift','送禮','i_berry',[1,8,25,60]]];
const TIER=['','銅','銀','金','彩虹'];
function checkJoy(){ // 只有負責時間的那台會發獎勵
  if(!started) return;
  if(!S.fset){ S.fset=1; for(const k in STARTER) S.furn[k]=(S.furn[k]||0)+STARTER[k]; } // 新手布置組
  let all=S.goals?.length&&S.goals.every(g=>g.done);
  for(const g of S.goals||[]) if(!g.done&&gDef(g)&&gNow(g)>=g.n){ g.done=1; S.coins+=10; glowUp(1); goalCheer(g); }
  if(!all&&S.goals?.length&&S.goals.every(g=>g.done)){ glowUp(2); cheer({big:1,tag:'今天的小目標全部完成！',icon:gl(4),title:'微光 +2',sub:'明天早上會有新的小目標'}); }
  let n=0,last; S.ach=S.ach||{}; for(const [k,name,icon,t] of ACH){ const v=S.stat[k]||0; let l=S.ach[k]||0; while(l<4&&v>=t[l]){ l++; n++; last=[name,l,icon,k]; } if(l!=(S.ach[k]||0)) S.ach[k]=l; }
  if(n){ glowUp(n*2); achCheer(n,last); } }
const goalCheer=g=>cheer({tag:W_NAME[gDef(g).w]+'小目標完成',icon:gl(3),title:gDef(g).t,sub:'微光 +1，10 元'});
const achCheer=(n,[name,l,icon])=>cheer(n>1?{tag:'印章',icon:gl(3),title:`得到 ${n} 枚印章`,sub:`微光 +${n*2}，打開手帳看看`}:{tag:'得到印章',icon:ic(icon,icon=='board'?1.4:2),title:`${TIER[l]}${name}印章`,sub:'微光 +2'});
function netJoy(old){ // 夥伴那台完成的事，這台也一起慶祝
  if(!started) return; if(treeLv()>old.tree) treeGrew(); if(net.leader) return;
  (S.goals||[]).forEach((g,i)=>{ const o=old.goals?.[i]; if(o&&g.done&&!o.done&&o.k==g.k&&gDef(g)) goalCheer(g); });
  let n=0,last; for(const [k,name,icon] of ACH) if((S.ach?.[k]||0)>(old.ach?.[k]||0)){ n+=S.ach[k]-(old.ach[k]||0); last=[name,S.ach[k],icon]; } if(n) achCheer(n,last); }

// ---- 流星：每個遊戲日的傍晚都會掉一顆在附近，走過去就能撿，天黑前不會消失
let star=null;
function starStep(dt){ if(star&&star.day!=S.day) star=null;
  if(!star){ if(S.starDay==S.day||S.day<2||S.t<DAY_SECONDS*.64||(S.map!='farm'&&S.map!='town')||fade) return; const m=maps[S.map];
    for(let i=0;i<40;i++){ const a=rand(0,6.28), d=rand(50,96), x=S.x+Math.cos(a)*d, y=S.y+Math.sin(a)*d; if(x<30||y<60||x>m.w*T-30||y>m.h*T-40) continue; let ok=true; for(let k=0;k<=1;k+=.08) if(blocked(m,S.x+(x-S.x)*k,S.y+(y-S.y)*k)){ ok=false; break; } if(!ok) continue; star={day:S.day,map:S.map,x,y,t:0}; S.starDay=S.day; sfx('star'); break; } return; }
  const w=star.t; star.t+=dt; if(w<1.1&&star.t>=1.1&&S.map==star.map){ ringFx(star.x,star.y,'#fff3a8',34); burst(star.x,star.y,'#ffe48a',18); P.shake=.1; toast(S.sp?.end?'有人寄種子回來了，走過去撿吧':'流星掉在附近了，走過去撿吧'); }
  if(star.t>1.1&&S.map==star.map&&playing()&&dist(star,S)<16){ glowUp(2); ringFx(S.x,S.y-10,'#fff3a8',40); burst(S.x,S.y-20,'#fff3a8',20); sfx('lift'); star=null; bump('star'); hud(); } }

// ---- 手帳
const pbar=(a,b)=>`<span class="pb"><i style="width:${clamp(a/b,0,1)*100}%"></i></span>`;
const treeRow=()=>{ const lv=treeLv(), p=S.poured||0, q=lv+1; if(lv>=TREE_MAX) return '<p>合力樹已經長到最大，謝謝大家！</p>'; const gl0=Math.max(0,TREE_AT[q]-p), it=Object.keys(TREE_NEED[q]).filter(k=>treeLeft(q,k)).map(k=>`${treeNm(k)} ${treeLeft(q,k)} 個`); return `<p>現在是第 ${lv} 階。下一階「${TREE_NAME[q]}」還要：${[gl0?`<b>微光 ${gl0} 點</b>`:'',...it].filter(Boolean).join('、')}</p>${pbar(Math.min(p,TREE_AT[q])-TREE_AT[lv],TREE_AT[q]-TREE_AT[lv])}`; };
function noteBook(){ return wrap('村莊手帳', `<h3>小目標</h3>${S.goals?.length?S.goals.map(g=>{ const d=gDef(g); return d?`<div class="row ${g.done?'off':''}"><span class="tagw w${d.w}">${W_NAME[d.w]}</span><div class="g"><b>${d.t} ${gNow(g)}/${g.n}</b>${pbar(gNow(g),g.n)}</div><div class="gain">${g.done?'完成！':`${gl(1.5)}1　10 元`}</div></div>`:''; }).join('')+'<p class="sub">三個都完成，再多 2 點微光。沒做完會留到明天，不用趕。</p>':'<p class="empty">睡過第一晚，就會出現小目標。</p>'}
  <h3>合力樹</h3>${treeRow()}<h3>印章</h3><div class="slots small">${ACH.map(([k,name,icon,t])=>{ const l=S.ach?.[k]||0, v=S.stat[k]||0; return `<div class="slot stamp t${l}">${ic(icon,icon=='board'?1.2:2)}<b>${l?TIER[l]:''}${name}</b><small>${l<4?`${v}/${t[l]}`:'最高階'}</small></div>`; }).join('')}</div>`, `<span class="wal">${gl(1.5)}微光 ${Math.max(0,S.glow||0)}</span>`); }
function treePanel(){ const lv=treeLv(), a=treeArt(lv,season()), n=Math.max(0,S.glow||0); return wrap('合力樹', `<div class="vt"><canvas data-tree width="${a.width}" height="${a.height}"></canvas><div><b>${TREE_NAME[lv]}</b>${treeRow()}<p class="sub">種田、開店、冒險都能拿到微光，兩種人一起才養得快。</p></div></div>
  <button class="big" data-pour ${n?'':'disabled'}>${n?`送出 ${n} 點微光`:'還沒有微光，完成目標就會得到'}</button><h3>長大後的變化</h3><ul class="vg">${TREE_GAIN.slice(1).map((t,i)=>`<li class="${i<lv?'ok':''}">${i<lv?'✓ ':''}${t}</li>`).join('')}</ul>`); }
function paintTrees(root){ root.querySelectorAll('canvas[data-tree]').forEach(c=>c.getContext('2d').drawImage(treeArt(treeLv(),season()),0,0)); }
function visitTree(){ if(treeLv()>=1&&S.tgift!=S.day){ S.tgift=S.day; const k=giftSeed(), n=treeLv()>=5?6:3; treeGift(); S.seeds[k]=(S.seeds[k]||0)+n; dropFx(k,VT.x,VT.y-40,n); sfx('get'); float('town',S.x,S.y-40,`樹下有 ${n} 包${ITEMS[k].name}種子`,'#fff3a8'); save(); return hud(); } openPanel('vtree'); }

// ---- 每日結算：數字慢慢數上去
function countUp(){ const e=document.querySelector('[data-count]'); if(!e) return; const n=+e.dataset.count, t0=performance.now(); let i=0; if(calm||n<2) return; const f=t=>{ if(!e.isConnected) return; const k=clamp((t-t0-350)/1100,0,1); e.textContent=Math.round(n*(1-(1-k)**2))+' 元'; if(Math.floor(k*9)>i){ i=Math.floor(k*9); sfx('tick',pitch(i)); } if(k<1) requestAnimationFrame(f); else { e.classList.add('done'); if(document.querySelector('.rec')){ sfx('win'); confetti(60); } } }; e.textContent='0 元'; requestAnimationFrame(f); }
function tomorrow(){ const ripe=S.plots.filter(p=>p.c&&(p.g>=3||p.g==2&&(p.w||S.up.water))).length, d=S.day+1, l=[]; if(ripe) l.push(`有 ${ripe} 株作物可以收成`); if(d%SEASON_DAYS==0) l.push('是市集日，客人特別多'); if(raceDay(d)) l.push('是賽馬大會，有三場比賽'); if((d-1)%SEASON_DAYS==0) l.push(`${SEASONS[Math.floor((d-1)/SEASON_DAYS)%4]}天要來了`); if(S.hens.length) l.push('雞舍有新鮮的蛋'); const n=(S.goals||[]).filter(g=>g.done).length; if(n) l.push(`${n} 個新的小目標`); return l; }
