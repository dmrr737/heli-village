// ===== 家具店、家具功能、鄰居 =====
// ---- 家具店：每天展示 5 樣，照順序輪流，每一樣約 8 天就會再出現
const wareKeys=()=>Object.keys(FURN).filter(k=>!FURN[k].house&&!FURN[k].gift&&!FURN[k].land);
const wareOrder=(()=>{ const l=wareKeys(), r=rng(31); for(let i=l.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; })();
const wares=()=>[0,1,2,3,4].map(i=>wareOrder[((S.day-1)*5+i)%wareOrder.length]);
const warePrice=k=>{ const F=FURN[k]; return disc(Math.max(5,Math.round((F.coin+Object.entries(F.need||{}).reduce((a,[m,n])=>a+ITEMS[m].base*n*1.6,0))*1.25/5)*5)); };
const wareRow=k=>{ const F=FURN[k], p=warePrice(k); return `<div class="row"><span class="fpw">${furnPic(k)}</span><div class="g"><b>${F.name}${F.n>1?` ×${F.n}`:''}</b>${F.fx?`<small>${F.fx}</small>`:''}<small>自己做：${F.coin} 元${F.need?'，加上 '+Object.entries(F.need).map(([m,n])=>ITEMS[m].name+' '+n).join('、'):''}</small></div><div class="btns"><button data-ware="${k}" ${S.coins<p?'disabled':''}><b>購買</b>${p} 元</button></div></div>`; };
const warePanel=()=>wrap('家具店', hello('wares','今天擺出來的都可以買。想省錢就自己做，材料森林裡都有。')+wares().map(wareRow).join('')+'<p class="sub">每天早上換一批，錯過的之後還會再擺出來。</p>', wallet());
function buyWare(k){ const F=FURN[k], p=warePrice(k); if(!F||F.house||S.coins<p) return; S.coins-=p; S.today.invest+=p; S.furn[k]=(S.furn[k]||0)+(F.n||1); bump('ware'); sfx('coin'); toast(`${F.name}送到倉庫了，按「布置」就能擺`); }
// ---- 家具功能
function useDeco(c){ const d=decoList(maps[S.map]).find(d=>d.c==c); if(!d) return; const u=FURN[d.k].use;
  if(u=='mach') return machUse(c); if(u=='gh') return enterGh(); if(u=='lab') return openPanel('lab'); if(u=='alch') return openAlch(); if(u=='robo') return openPanel('bot'); if(u=='sweet') return sweetUse(c); if(u=='bottle') return bottleUse(c); if(u=='compost') return cmpUse(c); if(u=='assay') return openAssay(); if(u=='smelt') return smeltUse(c); if(NUSE[u]) return NUSE[u](c); if(u=='herbg') return openPanel('hgt'); if(u=='bed') return interact('bed'); if(u=='book'||u=='goals'||u=='who') return openPanel(u);
  if(u=='grill'){ if(!(S.inv.fishS>0&&S.inv.wood>0)) return toast('烤魚需要 1 條小溪魚和 1 個木材'); const c0=(S.cost.fishS||0)+(S.cost.wood||0); S.inv.fishS--; S.inv.wood--; P.act={k:'lift',i:-1,t:0,d:.85,hit:9,list:[]}; P.hold='grill'; addItem('grill',1,c0); bump('cook'); sfx('lift'); float(S.map,S.x,S.y-48,'烤魚 +1','#fff3a8'); save(); hud(); } }
const RANGE=3, inRange=(d,i)=>{ const x=FIELD.x+i%8, y=FIELD.y+(i>>3); return Math.abs(d.x-x)<=RANGE&&Math.abs(d.y-y)<=RANGE; };
const farmHas=(k,i)=>Object.entries(S.deco.farm||{}).some(([c,v])=>{ if(v!=k) return false; const q=c.slice(1).split('_'); return inRange({x:+q[0],y:+q[1]},i); });
function morningHelp(){ let n=0; S.plots.forEach((p,i)=>{ if(i<80&&p.c&&p.g<3&&!p.w&&farmHas('barrel',i)) p.w=1; }); for(const id of residents()){ const p=S.plots.find((p,i)=>i<80&&p.c&&p.g<3&&!p.w); if(p){ p.w=1; n++; } } return n; }

// ---- 鄰居：依順序來訪，沒邀請也不會離開；住下來後不會生氣或搬走
const NB={
  ning:{name:'山甲',c:'ning',s:'house1',w:3,at:['town',13.7*T,11.3*T],need:{berry:3},like:['berry','jam','cake'],fav:['bench','lamp'],style:'lib',room:[['books',0,2],['desk',5,2],['stool',5,4],['rug',2,4],['pot',8,2]],hi:'啊……你、你好。我在找一個安靜、可以看書的地方。可以……給我 3 顆野莓當點心嗎？',thx:'好、好甜……這裡的人好親切。我想……住下來。',say:['今天讀到一個會飛的蘿蔔的故事。','下雨天最適合看書了。','小聲一點喔……開玩笑的，來聊天吧。','我把好看的句子都抄在小本子上。']},
  bo:{name:'花鹿',c:'bo',s:'houseB',w:5,at:['farm',20*T,11.4*T],get need(){ return {[CROP_KEYS.find(k=>inSeason(k)&&!CROPS[k].tier&&!CROPS[k].rare)]:3}; },like:['radish','carrot','salad','pumpkin'],fav:['planter','tree','fl0','fl1','fl2','fl3','hedge'],style:'inn',room:[['fb',0,2],['planter',4,2],['pot',7,2],['pot',8,4],['tableR',3,5],['stool',5,5]],hi:'哇，這塊土好鬆軟！我是研究植物的，給我 3 個當季作物做研究好不好？',thx:'這根的紋路太美了！我要搬來這裡做研究。',say:['植物喝水的時候，會發出很小很小的聲音。','我的頭髮？是最近試種的新品種。','花開之前，土裡其實忙得很。','我幫每一棵草都取了名字。']},
  qiu:{name:'實琥',c:'qiu',s:'houseC',w:3,at:['forest',5.6*T,15.4*T],need:{mushroom:3},like:['mushroom','soup','dust'],fav:['menhir','scare','barrel'],style:'smith',room:[['jars',0,2],['globe',3,2],['desk',5,2],['crate',8,2],['sofa',1,5]],hi:'噓……我是偵探，正在追查「消失的蘑菇」。能帶 3 朵蘑菇來當證物嗎？',thx:'破案了！是我自己吃掉的。這裡謎題真多，我決定住下來。',say:['昨天的腳印是貓的，錯不了。','你口袋裡有種子，對吧？','真相只有……咦，我的眼鏡呢？','森林裡的石頭，昨天好像換過位置。']},
  lan:{name:'阿獺',c:'lan',s:'house2',w:4,at:['farm',20*T,11.4*T],need:{fishS:2},like:['fishS','fishM','grill','bento'],fav:['fire','picnic','hay'],style:'shop',room:[['bed',0,2],['barrel',3,2],['crate',4,2],['stool',6,4],['plank',5,5],['plank',6,5]],hi:'這個池塘看起來大魚不少！我的釣竿斷了，可以分我 2 條小溪魚嗎？',thx:'新鮮！有這種池塘，我哪都不去了。',say:['釣魚的秘訣是，不要一直想著魚。','下雨天魚兒比較餓，快去試試。','我爸說，跑掉的那條一定最大。','聽到水聲，我就會想睡覺。']},
  he:{name:'雄讚',c:'he',s:'houseA',w:5,at:['town',13.7*T,11.3*T],need:{grill:1},like:['soup','pie','omelet','applepie','egg'],fav:['picnic','fire','fb'],style:'home',room:[['jars',0,2],['jars',2,2],['tableR',3,4],['stool',2,4],['stool',5,4],['pot',8,2]],hi:'我是旅行廚師，走了一整天，好想吃一條熱熱的烤魚啊。',thx:'就是這個味道！我要在這裡開發新料理。',say:['鹽要最後放，這是師傅教我的。','今天的菜單是……還沒想到。','看人把飯吃光，最開心了。','你煮的東西，有一種認真的味道。']},
  xing:{name:'菲叔',c:'xing',s:'house3',w:5,at:['forest',5.6*T,15.4*T],need:{wing:3},like:['wing','crystal','silver','peach'],fav:['wheel','lamp','music'],style:'work',room:[['globe',1,2],['books',3,2],['rugP',2,4],['music',7,2],['bed2',7,4]],hi:'我在做一架小滑翔機，想飛去看星星。還差 3 片蝙蝠翅膀，你有嗎？',thx:'完成了！飛之前……我想先在這裡住一陣子。',say:['傍晚記得抬頭，流星常常掉在附近。','越黑的晚上，星星越亮。','我算過了，到月亮要走一萬年。','昨晚我看到一顆像南瓜的星星。']},
};
const NB_IDS=Object.keys(NB);
for(const id of NB_IDS){ const b=NB[id]; FOLK[id]={name:b.name,c:b.c,nb:1,map:'',x:0,y:0,d:3,like:b.like,say:b.say}; FURN['nb_'+id]={name:b.name+'的家',w:b.w,h:3,s:b.s,house:id,at:'lane',coin:0}; }
function homeOf(id){ for(const c in S.deco?.lane||{}) if(S.deco.lane[c]=='nb_'+id){ const q=c.slice(1).split('_'), w=NB[id].w; return {x:(+q[0]+w/2)*T,y:(+q[1]+3)*T,tx:+q[0],ty:+q[1]}; } return null; }
const residents=()=>NB_IDS.filter(id=>S.nb?.[id]&&homeOf(id));
const visitor=()=>S.day>=3&&S.day>(S.nbDay||0)?NB_IDS.find(id=>!S.nb[id]&&id!='xue'):null;
const nbHash=n=>{ const v=Math.sin(n*127.1)*43758.5; return v-Math.floor(v); };
function placeNb(){ const v=visitor(), f=S.t/DAY_SECONDS;
  NB_IDS.forEach((id,i)=>{ const o=FOLK[id], b=NB[id]; o.mv=false; o.emo='';
    if(!S.nb[id]){ if(id==v){ [o.map,o.x,o.y]=b.at; o.d=3; } else o.map=''; return; }
    const h=homeOf(id); if(!h){ o.map='lane'; o.x=(27-i*1.1)*T; o.y=10.7*T; o.d=3; return; } // 等房子蓋好
    const e=f+i*.012, out=e>.08&&e<.33||e>.6&&e<.88, town=e>=.37&&e<=.57; if(!out&&!town){ o.map=S.nbIn==id?'nbh':''; o.x=4.5*T; o.y=3.9*T; o.d=3; return; }
    const cx0=out?h.x:(14.5+i*1.7)*T, cy0=out?h.y+7:15.7*T, rx=out?NB[id].w*8+14:20, k=Math.floor(S.t/6+i*.37), q=(S.t/6+i*.37)%1*6, p=n=>[cx0+(nbHash(n*7+i)-.5)*2*rx,cy0+(nbHash(n*13+i)-.5)*(out?10:14)], a=p(k-1), z=p(k), m=clamp(q/2.4,0,1), s=m*m*(3-2*m);
    o.map=out?'lane':'town'; o.x=a[0]+(z[0]-a[0])*s; o.y=a[1]+(z[1]-a[1])*s; o.mv=q<2.4&&Math.hypot(z[0]-a[0],z[1]-a[1])>4; o.w=S.t*8; o.d=o.mv?(Math.abs(z[0]-a[0])>Math.abs(z[1]-a[1])?(z[0]>a[0]?0:2):(z[1]>a[1]?3:1)):3; if(!o.mv&&q>3&&q<5.2){ const r=nbHash(k*3+i); o.emo=r<.3?'♪':r<.5&&out?'澆花中':r<.6?'～':''; } }); }
const nearHome=id=>{ const h=homeOf(id); return h?[...new Set(Object.entries(S.deco.lane).filter(([c,k])=>!FURN[k]?.house&&(([x,y])=>Math.abs(+x-h.tx-2)<=6&&Math.abs(+y-h.ty-2)<=5)(c.slice(1).split('_'))).map(([,k])=>k))]:[]; };
function talkNb(id){ const b=NB[id], f=FOLK[id]; f.d=Math.abs(S.x-f.x)>Math.abs(S.y-f.y)?(S.x>f.x?0:2):(S.y>f.y?3:1); slotAt=id;
  if(!S.nb[id]) return say('旅人'+b.name,b.c,b.hi+`<br>${needs(b.need)}`,has(b.need)?[['交給他','nbgive'],['再等一下','close']]:[]);
  if(!homeOf(id)) return say(b.name,b.c,'我的房子要蓋在哪裡好呢？在這條路上按「布置」，就能選地方。');
  let t=pick(b.say), extra=''; const near=nearHome(id), got=near.filter(k=>b.fav.includes(k));
  if(Math.random()<.5) t=got.length?`我好喜歡家門口的${FURN[pick(got)].name}！`:near.length&&Math.random()<.5?`附近多了${FURN[pick(near)].name}，看起來真不錯。`:`如果我家附近有${FURN[pick(b.fav)].name}就好了。`;
  if(S.met[id]!=S.day){ S.met[id]=S.day; S.love[id]=(S.love[id]||0)+1+(got.length?1:0); bump('nbtalk'); sfx('get'); if((S.stat['nbg_'+id]||0)<Math.floor(S.love[id]/4)&&S.love[id]>=4){ S.stat['nbg_'+id]=Math.floor(S.love[id]/4); const k=pick(b.like); addItem(k,2,0); dropFx(k,f.x,f.y-20,2); extra=`<br>這 2 個${ITEMS[k].name}送你！`; } save(); }
  const h=Math.min(10,Math.floor((S.love[id]||0)/3)); say(b.name,b.c,(madAt(id)?pick(MADSAY):t)+extra+`<br><span class="hearts">${'♥'.repeat(h)}<i>${'♥'.repeat(10-h)}</i></span>`,[...(S.gift[id]==S.day?[]:[['送禮物','give']]),['再見','close']]); hud(); }
function giveNb(){ const id=slotAt, b=NB[id]; if(!b||S.nb[id]||!has(b.need)) return; spend(b.need); S.nb[id]=1; S.nbDay=S.day; S.love[id]=3; S.furn['nb_'+id]=1; bump('invite'); cheer({big:1,tag:'新鄰居！',icon:face(b.c,2,'n'),title:b.name+'想住下來',sub:'到農場左邊的鄰居小路，選個地方蓋房子'}); say(b.name,b.c,b.thx+'<br>'+cpAdd(id,'房子的材料我自己帶了，幫我選個地方吧！')); save(); hud(); }
function housePlaced(id){ if(S.nb[id]==2) return; S.nb[id]=2; bump('nbhome'); cheer({big:1,tag:'搬進來了！',icon:face(NB[id].c,2,'n'),title:NB[id].name+'的家',sub:'有空去新家坐坐，每天都能聊天'}); }
function enterNb(id){ const h=homeOf(id); if(!h) return; S.nbIn=id; buildRoom('nbh'); refreshDeco(); enter('nbh'); }
// 鄰居的信：第 7 天以後，每 3 天一封
let nbLetter=()=>{ const r=residents(); if(S.day<=LETTERS.length||S.day%3||!r.length) return null; const id=r[(S.day/3)%r.length], b=NB[id], i=Math.floor(S.day/3)%3; return {from:b.name,text:['謝謝你讓我住下來。這裡的早晨聞起來有泥土和麵包的味道。','昨天散步經過你的田，長得真好。我偷偷幫你澆了一株。','多了一點，分你一些。改天來我家坐坐吧！'][i],gift:['item',b.like[i%b.like.length],2]}; };
const todayLetter=()=>S.day<=LETTERS.length?LETTERS[S.day-1]:nbLetter();
// ---- 鄰居小路
function buildLane(){ const m=maps.lane=makeMap(32,26), r=rng(19); m.rect(0,8,32,2,m.dirt); m.rect(15,10,2,13,m.dirt); m.rect(8,21,16,2,m.dirt);
  const k=border(m,r,1,1); [[4,22],[26,22]].forEach(p=>m.tree(p[0],p[1],k())); for(const [s,x,y] of [['bush',13,10],['bush',18,10],['flower0',14,23],['flower3',17,23],['arrow',30,7]]) m.objs.push({s,x:x*T,y:y*T,f:y*T+13});
  paint(m,9); }
const laneTags=tag=>{ for(const id of residents()){ const h=homeOf(id); tag(NB[id].name+'的家',h.x,h.y-68); } tag('農場 ▶',29.6*T,6.6*T); tag('◀ 賽馬場',2.8*T,6.6*T); };
