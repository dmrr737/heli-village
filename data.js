// ===== 遊戲數值：想調整難度或價格，改這個檔案就好 =====
const DAY_SECONDS = 270;          // 一個遊戲日的秒數（4 分半）
const START_COINS = 100;

// base = 市場行情；kind 用來分類
const ITEMS = {
  asparagus:{name:'蘆筍', base:17, kind:'crop'}, carrot:{name:'胡蘿蔔', base:9, kind:'crop'}, onion:{name:'洋蔥', base:12, kind:'crop'}, strawberry:{name:'草莓', base:36, kind:'crop'},
  corn:{name:'玉米', base:9, kind:'crop'}, pineapple:{name:'鳳梨', base:13, kind:'crop'}, watermelon:{name:'西瓜', base:19, kind:'crop'}, tomato:{name:'番茄', base:38, kind:'crop'},
  potato:{name:'馬鈴薯', base:9, kind:'crop'}, yam:{name:'地瓜', base:12, kind:'crop'}, pumpkin:{name:'南瓜', base:20, kind:'crop'}, grape:{name:'葡萄', base:40, kind:'crop'},
  radish:{name:'櫻桃蘿蔔', base:9, kind:'crop'}, cauli:{name:'花椰菜', base:14, kind:'crop'}, cabbage:{name:'高麗菜', base:18, kind:'crop'}, blueberry:{name:'藍莓', base:42, kind:'crop'},
  berry:   {name:'野莓',     base:5,  kind:'wild'},
  mushroom:{name:'蘑菇',     base:6, kind:'wild'},
  herb:    {name:'山藥草',   base:9, kind:'wild'}, iceflower:{name:'冰晶花', base:30, kind:'wild'},
  soup:    {name:'蘿蔔湯',   base:58, kind:'food', heal:40},
  jam:     {name:'莓果醬',   base:52, kind:'food', heal:25},
  pie:     {name:'南瓜派',   base:150,kind:'food', heal:100, buff:60},
  apple:   {name:'蘋果',     base:22, kind:'fruit'},
  peach:   {name:'水蜜桃',   base:28, kind:'fruit'},
  orange:  {name:'橘子',     base:20, kind:'fruit'},
  applepie:{name:'蘋果派',   base:150,kind:'food', heal:75, fx:['buy']},
  egg:     {name:'雞蛋',     base:16, kind:'egg'},
  fishS:   {name:'小溪魚',   base:10, kind:'fish'},
  fishM:   {name:'大鱸魚',   base:22, kind:'fish'},
  fishG:   {name:'黃金鯉魚', base:90,kind:'fish'},
  shrimp:  {name:'溪蝦', base:7, kind:'fish'}, crab:{name:'招潮蟹', base:14, kind:'fish'}, puffer:{name:'河豚', base:26, kind:'fish'}, lobster:{name:'大龍蝦', base:60, kind:'fish'},
  can:     {name:'破鐵罐', base:2, kind:'mat'}, boot:{name:'破鞋子', base:2, kind:'mat'}, diaper:{name:'尿布', base:1, kind:'mat'}, pearl:{name:'珍珠', base:120, kind:'mat'},
  grill:   {name:'烤魚',     base:36, kind:'food', heal:30, fx:['fish']},
  omelet:  {name:'蛋包飯',   base:110,kind:'food', heal:60, fx:['harvest']},
  salad:   {name:'田園沙拉', base:96, kind:'food', heal:45, fx:['speed']},
  cake:    {name:'草莓蛋糕', base:98, kind:'food', heal:50, fx:['sell']},
  bento:   {name:'勇氣便當', base:92, kind:'food', heal:50, buff:90},
  // fx = 特殊效果，說明在 magic.js 的 FXN
  friedmush:{name:'香煎蘑菇', base:42, kind:'food', heal:30, fx:['speed']}, cornsoup:{name:'玉米濃湯', base:135, kind:'food', heal:55, fx:['harvest']}, roastyam:{name:'烤地瓜', base:78, kind:'food', heal:35, fx:['speed']},
  tomatofish:{name:'番茄燉魚', base:135, kind:'food', heal:60, fx:['fish']}, cabbageroll:{name:'高麗菜捲', base:155, kind:'food', heal:65, fx:['guard']}, fruitplate:{name:'水果拼盤', base:150, kind:'food', heal:50, fx:['buy']},
  orangetea:{name:'蜜橘熱茶', base:88, kind:'food', heal:20, fx:['magic']}, crystaljelly:{name:'水晶果凍', base:115, kind:'food', heal:30, fx:['magic','guard']}, ghostmochi:{name:'幽靈麻糬', base:86, kind:'food', heal:15, fx:['hide']},
  skewer:{name:'元氣烤串', base:66, kind:'food', heal:35, buff:60}, goldsoup:{name:'黃金鯉魚湯', base:250, kind:'food', heal:100, fx:['sell','fish']}, feast:{name:'豐收大鍋', base:275, kind:'food', heal:120, fx:['harvest','sell']},
  stir:{name:'家常炒菜', base:34, kind:'food', heal:28}, fishstew:{name:'鮮魚湯', base:38, kind:'food', heal:35}, sweets:{name:'水果冰杯', base:24, kind:'food', heal:18},
  hotpot:{name:'暖暖火鍋', base:98, kind:'food', heal:70, fx:['guard']}, sundae:{name:'冰花聖代', base:102, kind:'food', heal:35, fx:['speed','magic']},
  friedshrimp:{name:'炸溪蝦', base:64, kind:'food', heal:35, fx:['fish']}, crabsoup:{name:'螃蟹濃湯', base:142, kind:'food', heal:60, fx:['guard','warm']}, lobsterfeast:{name:'龍蝦大餐', base:230, kind:'food', heal:100, fx:['sell','harvest']},
  onionsoup:{name:'洋蔥湯', base:60, kind:'food', heal:40, fx:['warm']}, juice:{name:'西瓜汁', base:60, kind:'food', heal:35, fx:['speed']}, bakepotato:{name:'奶油烤馬鈴薯', base:60, kind:'food', heal:40}, caulisoup:{name:'花椰菜濃湯', base:60, kind:'food', heal:45, fx:['warm']},
  goo:{name:'黏糊糊料理', base:6, kind:'odd', heal:5, odd:'身體會冒泡泡'}, rocky:{name:'硬邦邦拼盤', base:12, kind:'odd', heal:5, odd:'肚子像石頭一樣硬，受傷減半'}, twig:{name:'木頭清湯', base:6, kind:'odd', heal:5, odd:'會變成一棵樹，怪物認不出你'}, wingy:{name:'酥炸翅膀', base:16, kind:'odd', heal:5, odd:'身體輕飄飄，走路加快'},
  wood:    {name:'木材',     base:6,  kind:'mat'},
  orei:    {name:'礦石',     base:10, kind:'mat'},
  wing:    {name:'蝙蝠翅膀', base:12, kind:'mat'},
  dust:    {name:'幽靈粉',   base:18, kind:'mat'},
  silver:  {name:'銀礦',     base:24, kind:'mat'},
  crystal: {name:'水晶',     base:40, kind:'mat'},
  sugar:   {name:'糖',       base:4,  kind:'buy'},
  chip:    {name:'電子零件', base:30, kind:'mat'}, water:{name:'純水', base:36, kind:'water'},
  wheat:{name:'小麥', base:6, kind:'mat'}, sand:{name:'沙子', base:4, kind:'mat'}, flour:{name:'麵粉', base:16, kind:'mat'}, glass:{name:'玻璃', base:28, kind:'mat'}, fiber:{name:'纖維', base:24, kind:'mat'}, cloth:{name:'布料', base:90, kind:'mat'}, gear:{name:'機械零件', base:95, kind:'mat'}, shirt:{name:'手工衣服', base:240, kind:'mat'},
  fert:{name:'肥料', base:20, kind:'mat'}, honey:{name:'蜂蜜', base:48, kind:'mat'}, hcake:{name:'蜂蜜蛋糕', base:190, kind:'food', heal:90, fx:['magic','speed']},
  pizza:{name:'起司披薩', base:0, kind:'food', heal:80, fx:['speed','sell']}, pudding:{name:'鮮奶布丁', base:0, kind:'food', heal:55, fx:['buy']}, gratin:{name:'焗烤番茄薯', base:0, kind:'food', heal:90, fx:['guard','harvest']},
  milk:{name:'牛奶', base:40, kind:'mat'}, cheese:{name:'起司', base:165, kind:'mat'}, cshirt:{name:'訂製染色服', base:400, kind:'mat'}, mshirt:{name:'當季流行服', base:600, kind:'mat'}, cloudf:{name:'雲朵棉', base:55, kind:'mat'}, stard:{name:'星砂', base:90, kind:'mat'},
  roma:{name:'寶塔花菜', base:64, kind:'hyb'}, pomato:{name:'番茄薯', base:72, kind:'hyb'}, smelon:{name:'金紋瓜', base:76, kind:'hyb'}, rabbi:{name:'蘿蔔甘藍', base:58, kind:'hyb'}, rcorn:{name:'彩虹玉米', base:52, kind:'hyb'}, pcarrot:{name:'紫胡蘿蔔', base:50, kind:'hyb'},
  slug:{name:'子彈', base:14, kind:'mat'}, rbul:{name:'步槍彈', base:30, kind:'mat'}, sball:{name:'鋼芯', base:44, kind:'mat'}, cell:{name:'電池', base:22, kind:'mat'},
  potion:{name:'小瓶藥水', base:62, kind:'food', heal:30, fx:['magic']},
  fcake:{name:'水果蛋糕', base:150, kind:'food', heal:80, fx:['harvest','fish']},
  bread:{name:'手工麵包', base:70, kind:'food', heal:45, fx:['speed']}, bjuice:{name:'瓶裝果汁', base:75, kind:'food', heal:40, fx:['magic']},
};
// seed = 一包種子的行情；sec = 每個生長階段的秒數（共三階段，每階段都要澆水）
// season：0 春 1 夏 2 秋 3 冬；tier：0 一開始就有、1 收成 6 個後、2 大攤位以後；rare：種子只能從冒險取得
const CROPS = {
  carrot:{seed:4, sec:26, season:0, tier:0}, onion:{seed:5, sec:36, season:0, tier:1}, asparagus:{seed:7, sec:50, season:0, tier:2}, strawberry:{seed:15, sec:60, season:0, rare:1},
  corn:{seed:4, sec:28, season:1, tier:0}, pineapple:{seed:6, sec:40, season:1, tier:1}, watermelon:{seed:8, sec:54, season:1, tier:2}, tomato:{seed:15, sec:60, season:1, rare:1},
  potato:{seed:4, sec:28, season:2, tier:0}, yam:{seed:5, sec:38, season:2, tier:1}, pumpkin:{seed:8, sec:56, season:2, tier:2}, grape:{seed:15, sec:60, season:2, rare:1},
  radish:{seed:4, sec:28, season:3, tier:0}, cauli:{seed:6, sec:42, season:3, tier:1}, cabbage:{seed:8, sec:54, season:3, tier:2}, blueberry:{seed:15, sec:60, season:3, rare:1},
};
const CROP_KEYS = Object.keys(CROPS);
// 二合一升級：袋裝（2 個）、籃（4 個）、禮盒（8 個）。PACK 是價格倍數，都比單賣高
const PACK = [0,1,2.4,5.8,14];
for(const k of CROP_KEYS) for(const l of [2,3,4]) ITEMS[k+l]={name:l==2?'袋裝'+ITEMS[k].name:ITEMS[k].name+(l==3?'籃':'禮盒'), base:Math.round(ITEMS[k].base*PACK[l]), kind:'pack', lv:l, root:k};
const RECIPES = [
  {out:'soup', need:{carrot:2, mushroom:1}, note:'暖呼呼，回復 40 點體力', lv:0},
  {out:'grill',need:{fishS:1, wood:1},      note:'香噴噴，回復 30 點體力', lv:0},
  {out:'jam',  need:{berry:3, sugar:2},     note:'酸酸甜甜，回復 25 點體力', lv:1},
  {out:'omelet',need:{egg:2, carrot:1},     note:'營養滿分，回復 60 點體力', lv:1},
  // folk = 和這位鎮民變成好朋友（3 顆心）後學會
  {out:'salad', need:{carrot:1, onion:1, egg:1}, note:'阿福伯的家傳菜，回復 45 點體力', folk:'fu'},
  {out:'cake',  need:{berry:3, egg:1, sugar:1},  note:'小麥最愛的點心，回復 50 點體力', folk:'mai'},
  {out:'bento', need:{fishM:1, herb:1},        note:'米亞的冒險秘方，回復 50 點，還會變強 90 秒', folk:'mia'},
  {out:'applepie', need:{apple:2, egg:1, sugar:1}, note:'剛出爐，回復 75 點體力', lv:2},
  {out:'pie',  need:{pumpkin:1, berry:2},   note:'體力全滿，還會變強 60 秒', lv:2},
  {out:'onionsoup', need:{onion:2, mushroom:1}, note:'甜甜的，身體會暖起來', lv:0},
  {out:'juice', need:{watermelon:1, berry:1}, note:'夏天就是要喝這個，走路變快', lv:0},
  {out:'bakepotato', need:{potato:2, wood:1}, note:'外皮脆脆的，回復 40 點體力', lv:0},
  {out:'caulisoup', need:{cauli:2, mushroom:1}, note:'冬天的暖身湯，回復 45 點體力', lv:0},
  {out:'pudding', need:{milk:1, egg:1, sugar:1}, note:'要有牛奶才做得出來，回復 55 點體力', lv:2},
  {out:'pizza', need:{flour:1, cheese:1, mushroom:1}, note:'起司會牽絲，回復 80 點體力', lv:2},
  {out:'gratin', need:{pomato:1, cheese:1, wood:1}, note:'上面的番茄和下面的馬鈴薯一起烤，回復 90 點體力', lv:2},
];
// find = 自己試煮才會發現，hint 是食譜頁上的提示
RECIPES.push(
  {out:'friedmush', need:{mushroom:3}, find:1, hint:'三朵小傘排排站，下鍋滋滋響。'}, {out:'roastyam', need:{yam:2,wood:1}, find:1, hint:'秋天挖到兩條，再找一根柴火。'},
  {out:'cornsoup', need:{corn:2,egg:1}, find:1, hint:'兩根黃澄澄的，加一顆溫溫的蛋。'}, {out:'tomatofish', need:{tomato:2,fishM:1}, find:1, hint:'大魚想泡在紅紅的湯裡，要兩顆才夠紅。'},
  {out:'cabbageroll', need:{cabbage:1,carrot:1,egg:1}, find:1, hint:'冬天的葉子當被子，包住橘色的和圓圓的。'}, {out:'fruitplate', need:{apple:1,peach:1,orange:1}, find:1, hint:'三種樹上的朋友，各來一顆。'},
  {out:'orangetea', need:{orange:2,sugar:1}, find:1, hint:'兩顆橘子，一匙甜。喝了手指會發光。'}, {out:'crystaljelly', need:{crystal:1,berry:2,sugar:1}, find:1, hint:'亮晶晶的石頭，其實可以做甜點？加兩顆莓果和糖。'},
  {out:'ghostmochi', need:{dust:2,sugar:2}, find:1, hint:'白白的粉和甜甜的粉，一樣多。'}, {out:'skewer', need:{mushroom:1,carrot:1,wood:1}, find:1, hint:'胡蘿蔔和小傘，串在一根樹枝上。'},
  {out:'hotpot', need:{herb:2,mushroom:1,fishS:1}, find:1, hint:'山上的綠葉兩把，加上小傘和池塘的朋友，圍爐囉。'}, {out:'sundae', need:{iceflower:1,berry:2,sugar:1}, find:1, hint:'雪地裡的花，配兩顆莓果和一匙甜。'},
  {out:'friedshrimp', need:{shrimp:3}, find:1, hint:'溪裡跳來跳去的，三隻一起下鍋。'}, {out:'crabsoup', need:{crab:2,corn:1}, find:1, hint:'兩隻愛揮手的，加一根黃澄澄的。'}, {out:'lobsterfeast', need:{lobster:1,tomato:1,herb:1}, find:1, hint:'海裡的大鉗子，配紅番茄和山上的綠葉。'},
  {out:'goldsoup', need:{fishG:1,herb:1,mushroom:1}, find:1, hint:'傳說中的魚，只要配最平凡的兩樣東西。'}, {out:'feast', need:{carrot:1,corn:1,pumpkin:1,radish:1}, find:1, hint:'春天、夏天、秋天、冬天，各派一個代表！'});
// 料理行情 = 材料行情的 1.7 倍多一點，讓煮飯划算，但不會太誇張
for(const r of RECIPES) ITEMS[r.out].base=Math.round(Object.entries(r.need).reduce((a,[k,n])=>a+ITEMS[k].base*n,0)*1.7+8);
ITEMS.feast.base=168; // 要跨四個季節才湊得齊
// 特級料理：任何食譜多加 1 瓶純水。賣價更高、恢復更多、效果久 1.5 倍（q:1）
for(const r of RECIPES){ const I=ITEMS[r.out]; ITEMS[r.out+'Q']={...I,name:'特級'+I.name,base:Math.round(I.base*1.35+50),heal:Math.round(I.heal*1.5),...(I.buff?{buff:Math.round(I.buff*1.5)}:{}),q:1,root:r.out}; }
const FOODS = Object.keys(ITEMS).filter(k=>ITEMS[k].kind=='food').sort((a,b)=>ITEMS[a].heal-ITEMS[b].heal);  // 回復力由小到大
// 雞舍
const COOP = {coin:1800, need:{wood:10}, get hen(){ return [900,1500,2400][Math.max(0,S.hens.length-1)]||2400; }, max:4, names:['小白','咕咕','花花','蛋蛋']};
// 果樹：種下後 3 天長大，之後每天結 2 顆
const ORCHARD = {apple:1200, peach:1500, orange:1000}, TREE_DAYS = 3;
// 店面裝潢：每一樣都讓客人來得更快
const DECOR = [
  {id:'rug', name:'大地毯', coin:1000, icon:'f_rug'}, {id:'lantern', name:'紅燈籠', coin:1600, icon:'lantern'}, {id:'flower', name:'花台', coin:2400, icon:'t_fb'},
  {id:'star', name:'金色招牌', coin:4500, icon:'i_star'}, {id:'cat', name:'店貓', coin:7000, icon:'cat'},
];
// 從路邊小攤一步步變成大店
const SHOP = [
  {name:'路邊小攤',   slots:2},
  {name:'大攤位',     slots:4,  coin:400,  need:{wood:6},                  gain:['可以擺 4 樣商品','能決定賣便宜或賣貴一點','解鎖玉米種子和莓果醬']},
  {name:'自己的小店', slots:6,  coin:3000, need:{wood:15, orei:6},         gain:['擁有自己的店面，客人會走進來逛','可以站櫃台幫客人結帳','解鎖南瓜種子和南瓜派']},
  {name:'鎮上大店',   slots:10, coin:8000, need:{wood:20, wing:10, dust:8}, gain:['更大的店面和 10 個展示架','店裡有廚房，不用回家就能煮料理','種子店提供大包裝特價','客人更多']},
];
const SWORDS = [{name:'石劍', atk:12},{name:'銅劍', atk:20},{name:'冰晶劍', atk:32},{name:'王者之劍', atk:50}];
const BAGS = [12, 20, 30, 45];
// at = 店面到第幾級才出現在工坊
const UPGRADES = [
  {id:'hoe',   at:0, name:['銅鋤頭','水晶鋤頭'],   note:['一次翻 3 格土','一次翻 9 格土'],       coin:[200,1800],  need:[{orei:2},{orei:6,wing:4}], icon:['hoe1','hoe2']},
  {id:'can',   at:0, name:['銅澆水壺','水晶澆水壺'], note:['一次澆 3 格','一次澆 9 格'],         coin:[200,1800],  need:[{orei:2},{orei:6,wing:4}], icon:['can1','can2']},
  {id:'sword', at:0, name:['銅劍','冰晶劍','王者之劍'], note:['攻擊力 12 變 20','攻擊力 20 變 32','攻擊力 32 變 50'], coin:[300,2200,9000], need:[{orei:4},{orei:8,dust:6},{silver:12,crystal:8}], icon:['sword1','sword2','sword3']},
  {id:'rod',   at:0, name:['玻璃釣竿','星光釣竿'], note:['魚更快上鉤，也有更多時間拉竿','更容易釣到大魚和黃金鯉魚'], coin:[400,3500], need:[{wood:6,wing:3},{silver:5,dust:4}], icon:['i_rod1','i_rod2']},
  {id:'sickle',at:1, name:['銅鐮刀','水晶鐮刀'], note:['一次收成 3 格','一次收成 9 格'], coin:[900,4500], need:[{orei:6,wood:4},{silver:6,crystal:2}], icon:['i_sickle1','i_sickle2']},
  {id:'pot',   at:1, name:['大鍋子'], note:['一次可以煮 8 份'], coin:[1500], need:[{orei:8,silver:2}], icon:['i_pot']},
  {id:'pick',  at:1, req:'geo', name:['青銅鎬','鋼鎬'], note:['可以敲第 11 層以下的硬岩層','可以敲第 16 層以下最硬的岩層'], coin:[4000,12000], need:[{bronze:4,wood:10},{steel:6,wood:10}], icon:['i_pick1','i_pick2']},
  {id:'xbow',  at:1, req:'xbow', name:['十字弓'], note:['冒險時按 V 或射擊鈕射箭，箭可以撿回來'], coin:[9000], need:[{bronze:5,wood:20,fiber:6}], icon:['i_xbow']},
  {id:'flint', at:1, req:'flint', name:['燧發槍'], note:['冒險時按 V 或射擊鈕。威力很大，裝填要一點時間'], coin:[18000], need:[{steel:8,bronze:3,wood:20}], icon:['i_flint']},
  {id:'rev', at:1, req:'rev', name:['轉輪槍'], note:['一次裝 6 發，可以連續打。打完要轉一圈重新裝'], coin:[24000], need:[{steel:10,gear:4,wood:10}], icon:['i_rev']},
  {id:'rifle', at:1, req:'rifle', name:['步槍'], note:['打得最遠也最準，一發一發慢慢來'], coin:[30000], need:[{steel:14,gear:4,wood:30}], icon:['i_rifle']},
  {id:'coil', at:1, req:'coil', name:['磁力砲'], note:['用電磁鐵把鋼芯推出去，能打穿一整排怪物'], coin:[38000], need:[{steel:12,copper:20,magnet:12,chip:3}], icon:['i_coil']},
  {id:'laser', at:1, req:'laser', name:['雷射槍'], note:['光碰到牆壁會反射，躲在轉角的怪物也打得到'], coin:[48000], need:[{dgem:2,fgem:4,copper:12,glass:12,chip:4}], icon:['i_laser']},
  {id:'radar', at:1, req:'radar', name:['探勘雷達'], note:['在礦坑裡顯示寶箱、樓梯和礦物的方向'], coin:[8000], need:[{copper:6,glass:4,chip:2}], icon:['i_radar']},
  {id:'wand',  at:1, name:['見習魔杖','水晶魔杖','星光魔杖'], note:['學會火焰魔法，按 Z 施放','學會冰霜魔法，能凍住怪物','學會閃電魔法，一次打三隻'], coin:[900,3000,8000], need:[{wood:5,dust:3},{dust:6,silver:4},{silver:8,crystal:6}], icon:['wand1','wand2','wand3']},
  {id:'bag',   at:0, name:['大背包','登山背包','探險家背包'],   note:['可以裝 20 件','可以裝 30 件','可以裝 45 件'],         coin:[250,1500,6000], need:[{wing:4},{wing:8},{silver:8,crystal:4}], icon:['i_bag','i_bag','i_bag']},
  {id:'field', at:1, name:['擴建農田','大農田','豐收大農場'], note:['24 格變 40 格','40 格變 56 格','56 格變 80 格'], coin:[900,3500,9000], need:[{wood:10},{wood:25,orei:15},{wood:50,orei:30,silver:6}], icon:['i_hoe','i_hoe','i_hoe']},
  {id:'tractor', at:2, name:['耕耘機'], note:['裝 80 包種子，開過去就播種，也能大量收割'], coin:[10000], need:[{orei:40,silver:10,chip:4}], icon:['i_trac']},
  {id:'water', at:2, name:['灑水系統'],            note:['作物自動澆水'],                        coin:[6000],    need:[{orei:8,dust:6}], icon:['i_spr']},
];
// 村莊重建：需要農場的金幣，也需要冒險的素材
const PROJECTS = [
  {id:'inn',   name:'旅館',     sprite:'house1', coin:2000, need:{wood:15},         perk:'客人變多，每天有一碗免費熱湯'},
  {id:'smith', name:'冒險公會', sprite:'house2', coin:4500, need:{orei:12, wing:8}, perk:'攻擊力 +5，每天有懸賞任務'},
  {id:'lib',   name:'圖書館',   sprite:'house3', coin:8000, need:{wood:20, dust:10}, perk:'作物長得更快，可以查圖鑑'},
];
const ENEMIES = {
  // ai：dash 衝撞、fly 飛行、chase 慢慢追、shoot 丟糖果、boss 頭目
  mole: {weak:'ice', name:'鼴鼠兵',   hp:30, dmg:8,  drop:'orei', r:11, xp:4, ai:'dash', sp:125},
  bat:  {weak:'thunder', name:'小惡魔蝠', hp:22, dmg:6,  drop:'wing', r:10, xp:4, ai:'fly'},
  ghost:{weak:'fire', name:'幽靈',     hp:60, dmg:14, drop:'dust', r:9, xp:9, ai:'chase'},
  knight:{weak:'thunder', name:'黃銅騎士', hp:80, dmg:13, drop:'silver', r:10, xp:12, ai:'dash', sp:135, sc:1},
  candy:{weak:'fire', name:'糖果小鬼', hp:55, dmg:10, drop:'sugar', r:10, xp:10, ai:'shoot', sc:1},
  blade:{weak:'ice', name:'紅刃武士', hp:120, dmg:17, drop:'silver', r:11, xp:18, ai:'dash', sp:170, sc:1},
  demon:{weak:'thunder', name:'水晶獸',   hp:150, dmg:18, drop:'crystal', r:12, xp:24, ai:'dash', sp:150, sc:1},
  golem:{weak:'ice', name:'石頭人', hp:130, dmg:15, drop:'orei', r:11, xp:14, ai:'dash', sp:105, sc:1},
  breeze:{weak:'thunder', name:'風精靈', hp:70, dmg:9, drop:'wing', r:10, xp:12, ai:'fly', sc:1},
  snow:{weak:'fire', name:'雪球怪', hp:110, dmg:14, drop:'iceflower', r:10, xp:16, ai:'dash', sp:165, sc:1},
  zapc:{weak:'thunder', name:'雷雲怪', hp:170, dmg:15, drop:'stard', r:13, xp:20, ai:'shoot', sc:1, shot:'i_spark'},
  kitef:{weak:'fire', name:'風箏魚', hp:120, dmg:12, drop:'wing', r:12, xp:16, ai:'fly', sc:1},
  ram:{weak:'ice', name:'雲綿羊', hp:230, dmg:17, drop:'cloudf', r:13, xp:24, ai:'dash', sp:150, sc:1},
  boss3:{weak:'fire', name:'雪山巨人', hp:2800, dmg:24, drop:'crystal', r:26, xp:220, ai:'boss', sc:1},
  boss1:{weak:'thunder', name:'糖果機械王', hp:900, dmg:18, drop:'crystal', r:22, xp:80, ai:'boss', sc:1},
  boss4:{weak:'fire', name:'老樹守衛', hp:480, dmg:12, drop:'wood', r:26, xp:50, ai:'boss', sc:1},
  boss5:{weak:'ice', name:'雷雲之王', hp:5200, dmg:26, drop:'stard', r:28, xp:400, ai:'boss', sc:1},
  boss2:{weak:'ice', name:'地鼠大王',  hp:1900, dmg:24, drop:'crystal', r:24, xp:160, ai:'boss', sc:1},
};
const NODES = {
  mushroom:{hits:1, item:'mushroom', n:1}, berrybush:{hits:1, item:'berry', n:2},
  log:{hits:2, item:'wood', n:2}, ore:{hits:3, item:'orei', n:1},
  herb:{hits:1, item:'herb', n:2}, iceflower:{hits:1, item:'iceflower', n:1},
  s_cloud:{hits:1, item:'cloudf', n:1}, s_star:{hits:2, item:'stard', n:1},
  n_rock:{hits:2, item:'orei', n:1, odds:.35}, n_silver:{hits:3, item:'silver', n:1}, n_crystal:{hits:4, item:'crystal', n:1},
};
const VILLAGERS = ['阿福伯','小麥','米亞','鐵匠大熊','郵差小藍','麵包師傅'];
// 村民：c = 外觀編號；村莊裡走動的人每天可以聊天
const FOLK = {
  fu:  {name:'阿福伯', c:13, map:'farm', x:222, y:262, d:2, route:[[0,222,262],[.3,222,182],[.55,250,158],[.8,222,262]], like:['carrot','yam','cabbage','egg','soup'], say:['作物頭上有水滴，就是口渴了。','按住空白鍵邊走邊澆，比較省力喔。','睡一覺起來，澆過水的作物會長大一截。','蘿蔔拔起來的那一刻，最開心了！']},
  mai: {name:'小麥', c:5, map:'town', x:412, y:236, d:3, route:[[0,412,236],[.3,330,246],[.55,226,250],[.85,412,236]], like:['strawberry','berry','jam','pie','tomato'], say:['我最喜歡逛你的攤位了。','今天大家好像特別想買{hot}呢。','等你開了店，我要當第一個客人！','聽說有人從路邊攤做到鎮上最大的店。']},
  mia: {name:'米亞', c:0, map:'town', x:424, y:172, d:0, route:[[0,424,172],[.35,330,156],[.65,110,166],[.88,424,172]], like:['fishM','fishS','grill','silver','crystal'], say:['森林入口的鼴鼠會先抖一下，再衝過來。','紫色的蝙蝠撞到人就會飛走。','森林越深處，寶物越稀有。','背包滿了就先回來吧，別逞強。']},
};
const KEEPERS = { shop:{name:'小綠',c:4}, work:{name:'鐵匠大熊',c:3}, inn:{name:'老闆娘',c:9}, smith:{name:'隊長',c:8}, wares:{name:'木匠阿樹',c:2}, lib:{name:'館長',c:14} };
// at = 目標地點，畫面上會有箭頭帶路
const QUESTS = [
  {t:'清理農田裡的雜草和石頭', k:'clear', n:3, at:'field'},
  {t:'用鋤頭翻土', k:'till', n:3, at:'field'},
  {t:'撒下胡蘿蔔種子', k:'plant', n:3, at:'field'},
  {t:'幫種子澆水', k:'water', n:3, at:'field'},
  {t:'作物口渴就澆水，長大後拔起來', k:'harvest', n:3, at:'field'},
  {t:'把胡蘿蔔擺上攤位', k:'shelf', n:1, at:'stall'},
  {t:'等客人來買東西', k:'sold', n:3, at:'stall'},
  {t:'按 M 打開整理台，把兩根胡蘿蔔疊成袋裝', k:'merge', n:1, at:'stall'},
  {t:'回家上床睡覺，結束這一天', k:'sleep', n:1, at:'home'},
  {t:'看看家門口的信箱', k:'mail', n:1, at:'mail'},
  {t:'把微光送給小鎮的合力樹', k:'pour', n:1, at:'vtree'},
  {t:'到農場的池塘釣一條魚', k:'fish', n:1, at:'fish'},
  {t:'到森林撿木材、採果子', k:'gather', n:4, at:'forest'},
  {t:'在森林打敗怪物', k:'kill', n:3, at:'forest'},
  {t:'在農場按「布置」，擺一樣東西', k:'place', n:1, at:'deco'},
  {t:'升級成大攤位', k:'shoplv', n:1, at:'stall'},
  {t:'回家用爐子煮一道料理', k:'cook', n:1, at:'home'},
  {t:'到工坊升級一樣工具', k:'tool', n:1, at:'work'},
  {t:'送禮物給小鎮的小麥', k:'gift', n:1, at:'mai'},
  {t:'走進森林裡的礦坑', k:'mine', n:1, at:'mine'},
  {t:'認識來訪的旅人，請他住下來', k:'invite', n:1, at:'visitor'},
  {t:'到鄰居小路按「布置」，蓋好他的房子', k:'nbhome', n:1, at:'lane'},
  {t:'在整理台完成一張客人點單', k:'order', n:1, at:'stall'},
  {t:'在農場蓋一間雞舍', k:'coop', n:1, at:'coop'},
  {t:'撿起雞舍裡的雞蛋', k:'egg', n:2, at:'coop'},
  {t:'開一間自己的小店', k:'shoplv', n:2, at:'stall'},
  {t:'整理出一個禮盒', k:'giftbox', n:1, at:'stall'},
  {t:'站櫃台幫客人結帳', k:'serve', n:3, at:'stall'},
  {t:'從賽馬場再往西走，到海邊釣一次魚', k:'sea', n:1, at:'beach'},
  {t:'到工坊打造一把魔杖', k:'wand', n:1, at:'work'},
  {t:'冒險時找到一包稀有種子', k:'rare', n:1, at:'forest'},
  {t:'打敗礦坑第 5 層的守衛', k:'boss', n:1, at:'mine'},
  {t:'在農場種一棵果樹', k:'tree', n:1, at:'tree'},
  {t:'幫店裡添一樣裝潢', k:'decor', n:1, at:'stall'},
  {t:'走到森林最東邊，開始爬雲頂山', k:'mount', n:1, at:'mount'},
  {t:'從鄰居小路往西走，到賽馬場養一匹馬', k:'horse', n:1, at:'derby'},
  {t:'到賽馬場跑完一場比賽或練習', k:'race', n:1, at:'derby'},
  {t:'重建第一棟建築', k:'build', n:1, at:'inn'},
  {t:'重建全部三棟建築', k:'build', n:3, at:'smith'},
  {t:'成為鎮上大店', k:'shoplv', n:3, at:'stall'},
  {t:'登上雲頂山的山頂，插上旗子', k:'summit', n:1, at:'mount'},
  {t:'挑戰礦坑第 10 層的地鼠大王', k:'king', n:1, at:'mine'},
  {t:'在海邊釣到電子零件', k:'chip', n:1, at:'beach'},
  {t:'在海邊蓋一台海水過濾裝置', k:'filt', n:1, at:'beach'},
  {t:'加純水煮一道特級料理', k:'premium', n:1, at:'home'},
  {t:'從小鎮廣場往南走，看看開拓區', k:'land', n:1, at:'land'},
  {t:'在開拓區對著廢墟或礦石按空白鍵，揮劍拆除', k:'rub', n:3, at:'land'},
  {t:'在開拓區按「布置」，挖一條河', k:'dig', n:6, at:'land'},
  {t:'在開拓區蓋第一座設施（從小麥田開始）', k:'fac', n:1, at:'land'},
  {t:'用磨坊磨出麵粉', k:'flour', n:3, at:'land'},
  {t:'用輸送帶連起兩座設施，讓它自動送貨', k:'link', n:1, at:'land'},
  {t:'蓋一間研究所，完成第一項研究', k:'tech', n:1, at:'land'},
  {t:'蓋出一座溫室', k:'ghouse', n:1, at:'land'},
  {t:'在溫室裡收成', k:'ghcrop', n:1, at:'land'},
  {t:'讓產業鏈做出手工衣服', k:'shirt', n:3, at:'land'},
  {t:'在研究所完成「煉金術」', k:'alchtech', n:1, at:'land'},
  {t:'蓋煉金工坊，煉出第一瓶藥水', k:'brew', n:1, at:'land'},
  {t:'喝下一瓶自己煉的藥水（按 G）', k:'drink', n:1, at:'land'},
  {t:'煉出融雪藥水，帶去山頂找雪山巨人', k:'xue', n:1, at:'mount'},
];
// 信箱：第幾天收到什麼信
const LETTERS = [
  {from:'爺爺', text:'這塊田就交給你了。雜草多了點，慢慢來，土地不會虧待認真的人。'},
  {from:'小麥', text:'歡迎搬來！沿著農場右邊的路走，就會到小鎮。我常在攤位附近，來找我聊天吧。', gift:['seed','carrot',3]},
  {from:'米亞', text:'小鎮再往東走就是森林。第一次去別走太深，記得帶點吃的。', gift:['item','soup',1]},
  {from:'小綠', text:'聽說你的胡蘿蔔很受歡迎！攤位做大一點，我就多進幾種種子給你。', gift:['seed','onion',3]},
  {from:'鐵匠大熊', text:'鋤頭鈍了吧？帶幾塊礦石來工坊，我幫你換把好的。', gift:['item','orei',2]},
  {from:'爺爺', text:'池塘裡有一條金色的鯉魚，我釣了三十年只見過兩次。你運氣好的話，說不定會遇到。'},
  {from:'全體鎮民', text:'自從你來了，小鎮越來越熱鬧。謝謝你！', gift:['item','jam',1]},
];
