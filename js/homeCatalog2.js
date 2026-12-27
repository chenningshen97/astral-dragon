// The old nine seeds keep their keyboard positions and pantry layout.
// New produce is sparse in that same pantry; a zero means discovered, not unknown.
export const nursery=[
  ["radish","朝霞萝卜",48,2,"root","#ec3263","#91214c"],
  ["beet","红心甜菜",63,3,"root","#c52668","#5e123e"],
  ["turnip","雪玉芜菁",60,3,"root","#fff3ce","#ba80c3"],
  ["potato","云山薯",69,3,"spud","#ffc475","#ac571e"],
  ["lettuce","翡翠生菜",51,2,"head","#c2f251","#46863b"],
  ["cabbage","紫叶甘蓝",87,4,"head","#d98afa","#70337e"],
  ["chili","朱雀椒",93,4,"pepper","#ff5533","#b22e33"],
  ["cucumber","碧玉瓜",84,4,"pod","#84cc51","#18623d"],
  ["peas","珍珠豌豆",72,3,"pea","#daf867","#539041"],
  ["rice","银穗香稻",117,5,"grain","#ffeec7","#af712a"],
  ["oat","云麓燕麦",102,5,"grain","#ffc762","#9a5329"],
  ["grape","月影葡萄",132,6,"bunch","#b995ff","#612b96"],
  ["blueberry","蓝星果",81,4,"berry","#69aaff","#33318a"],
  ["rose","露华玫瑰",114,5,"rose","#ff729b","#b51552"],
  ["sunflower","日轮葵",120,6,"sun","#ffe13a","#d87814"],
  ["lemon","晨星柠檬",135,6,"lemon","#ffff6b","#e79616"],
  ["apple","绯云苹果",144,7,"apple","#ff5b49","#ab123c"],
  ["peach","蜜白桃",159,8,"peach","#ffe7cd","#f47478"],
  ["orange","金灯橘",153,7,"orange","#ffbc27","#de6212"],
  ["pear","秋月梨",147,7,"pear","#fbe688","#c78f2e"],
  ["plum","晚霞李",165,8,"plum","#ec88c7","#762d76"],
].map(([id,name,seconds,price,kind,bright,dark])=>({id,name,seconds,price,kind,bright,dark}));
export const farmProducts=[
  {id:"honey",name:"花园蜜",price:11,kind:"honey",bright:"#ffc143",dark:"#a34a1e"},
  {id:"egg",name:"金黄鸡蛋",price:7,kind:"egg",bright:"#fff6d6",dark:"#c1773a"}
];
export const pantryArt=Object.fromEntries(nursery.concat(farmProducts).map(v=>[v.id,v]));
export const specialties=[
  ["roses","玫瑰露酿",{rose:1,honey:1},"dew_tea"],
  ["souffle","云朵蛋糕",{egg:1,wheat:1},"honey_cake"],
  ["salad","春日沙拉",{lettuce:1,cucumber:1,radish:1}],
  ["roots","茸茸根菜汤",{beet:1,turnip:1,potato:1}],
  ["soupRice","青豆烩饭",{peas:1,rice:1,egg:1}],
  ["chiliMix","朱雀炒甘蓝",{chili:1,cabbage:1}],
  ["muesli","月色燕麦杯",{oat:1,grape:1,blueberry:1},"honey_cake"],
  ["sunPie","日轮柠檬挞",{sunflower:1,lemon:1},"honey_cake"],
  ["orchardTea","春溪桃橘茶",{peach:1,orange:1,apple:1},"dew_tea"],
  ["nectar","晚霞梨露",{pear:1,plum:1},"dew_tea"]
].map(([id,name,needs,output="potions"])=>({id,name,needs,output,effect:({honey_cake:"铃兰花蜜糕",dew_tea:"晨露星茶",potions:"绯红药水"})[output]+" ×1"}));

export const jobs={
  hive:{need:"mint",cost:1,item:"honey",amount:2,seconds:80,verb:"以月薄荷引蜂",collect:"割蜜"},
  coop:{need:"wheat",cost:1,item:"egg",amount:3,seconds:65,verb:"撒麦喂鸡",collect:"捡鸡蛋"},
  apple:{item:"apple",amount:3,seconds:144,verb:"种下苹果树",collect:"摘苹果",tree:true},
  peach:{item:"peach",amount:3,seconds:159,verb:"种下桃树",collect:"摘桃子",tree:true},
  pear:{item:"pear",amount:3,seconds:147,verb:"种下梨树",collect:"摘梨子",tree:true},
};
export function ranchState(r){
  const schedule={};
  for(const id in jobs){
    const t=r?.schedule?.[id];
    if(Number.isSafeInteger(t)&&t>0&&t<1e14)schedule[id]=t;
  }
  return {
    schedule, irrigation:r?.irrigation===true, helper:r?.irrigation!==true&&r?.helper===true,
    catches:Number.isSafeInteger(r?.catches)&&r.catches>0?Math.min(r.catches,999999):0
  };
}

// The set dressing uses hand-placed compositions of the painted prop atlases.
// Each pair has a separate persisted identity, bounding box and recipe.
export const collections=[
  ["橱窗","closet",98],["水景","tank",101],["炉台","kitchen",116],
  ["信匣","mail",79],["拱廊","arch",129],["软榻","bed",128],
  ["花篮","basket",79],["花丛","bush",91],["路标","sign",85],
  ["写字台","desk",105],["小窝","nest",88],["天文镜","scope",98],
  ["花池",8,104],["书阁",1,123],["琴台",6,113],["茶座",2,103]
];
export const themes=[
  ["藤萝",4],["花信","letter"],["桃心","flower0"],["星屑","crystal"],["月兔","rabbit"],["庆典","bow"]
];
export const editions=collections.flatMap(([name,base,ink],i)=>themes.map(([prefix,accent],j)=>({
  id:"suite"+i+"_"+j,name:prefix+name,base,ink,accent,theme:j,price:27+3*i+j*4,
  recipe:[["berry","wheat","mint","carrot","pumpkin","tomato","corn","eggplant","melon"][(i+j)%9],3+((i*3+j)%7)]
})));
export const newPieces=new Set(editions.map(v=>v.id));
