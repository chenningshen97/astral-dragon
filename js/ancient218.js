// The four trials form a chain. Only stable progress is saved: never the
// phase of a moving target, the camera, a pressed key, or a pending reward.
export const chambers=[
 {title:"千年神木林",asset:"grove218",hue:"#8ef7ca",seal:"木",line:"树心已经睡了千年。替我找回三盏住进树根里的萤灯，好吗？",cache:"去西北方向的树洞，沿萤火寻找秘宝。"},
 {title:"水晶地下城",asset:"crystal218",hue:"#93e5ff",seal:"澜",line:"把泉眼里的月光交给下一颗晶石。光线接通时，晶簇会发出清响。",cache:"沿紫晶簇的影子，往北找。"},
 {title:"悬空古道",asset:"skyway218",hue:"#ffcc8c",seal:"风",line:"桥被云海冲散了。在风环与金羽重合时按 F，共鸣的风会替你铺路。",cache:"第三座风台旁，还有一块孤悬的落脚石。"},
 {title:"四象神殿",asset:"sanctum218",hue:"#f5c48c",seal:"星",line:"先读殿前的遗书。四位守灵会随你走进古龙的梦。",cache:"从遗书往西南走，看看殿柱下的影子。"},
 {title:"龙眠深渊",asset:"sanctum218",hue:"#e6acf7",seal:"月",line:"月影里藏着一声心跳。到蚀月之门前，敲响最后一声钟。"}
];
export const pledges=["青龙","白虎","朱雀","玄武"];
export const chant=[0,2,1,3];
export const beams=[1,3,2];
export const prismEnd={x:1280,y:465};
export const positions=[
 [[435,529],[706,646],[1094,475],[1177,650]],
 [[417,508],[756,673],[1049,525],[691,424]],
 [[395,526],[765,439],[1139,532],[1228,415]],
 [[768,447],[531,518],[1003,518],[768,627],[349,725]],
 []
];
export const west={x:128,y:522,k:"west"};
export const east={x:1400,y:522,k:"east"};
export const tablet={x:315,y:451,k:"tablet"};
export const gate={x:764,y:558,k:"boss"};
export const hollow={x:376,y:363,k:"hollow"};
const int=(n,top)=>Number.isSafeInteger(n)&&n>=0&&n<=top?n:0;
export function ancientState(raw){
 const a={room:0,inside:raw?.inside===true,lit:int(raw?.lit,7),
   lens:[0,1,2].map(i=>int(raw?.lens?.[i],3)),bridge:int(raw?.bridge,3),
   read:raw?.read===true,verse:int(raw?.verse,4),caches:int(raw?.caches,15),seen:1};
 if(a.lit!==7)a.lens.fill(0);
 if(lensCount(a)<3)a.bridge=0;
 if(a.bridge<3)a.read=false;
 if(!a.read)a.verse=0;
 const cap=frontier(a);
 a.seen=((int(raw?.seen,31)|1|(1<<cap)-1)&((1<<(cap+1))-1));
 a.room=Math.min(int(raw?.room,4),cap);
 if(!(a.seen&1<<a.room))a.room=0;
 a.hollow=raw?.hollow===true&&a.room===0&&a.lit===7;
 a.caches&=(1<<cap)-1;
 return a;
}
export function lensCount(a){
 for(let i=0;i<3;i++)if(a.lens[i]!==beams[i])return i;
 return 3;
}
export function frontier(a){
 return a.lit!==7?0:lensCount(a)!==3?1:a.bridge<3?2:a.verse<4?3:4;
}
export const ancientReady=s=>!!s?.ancient&&frontier(s.ancient)===4;
const bits=a=>{let n=0;while(a){n++;a&=a-1;}return n;};
export function journal(s){
 const a=s.ancient,win=s.sky?.battle?.eclipse?.wins>0;
 const visits=bits(a.seen),seals=frontier(a),chests=bits(a.caches);
 return {visits,seals,chests,win,percent:Math.floor((visits+seals+chests+(win?1:0))*100/14)};
}
export function progress(a,i=a.room){
 return i===0?bits(a.lit):i===1?lensCount(a):i===2?a.bridge:i===3?a.verse:0;
}
export function nextRelic(a){
 if(a.hollow)return a.caches&1?west:relics[0][3];
 if(a.room===4)return gate;
 if(a.room<frontier(a))return east;
 if(a.room===3&&!a.read)return tablet;
 const idx=a.room===0?[0,1,2].find(i=>!(a.lit&1<<i)):a.room===3?chant[a.verse]:progress(a);
 return relics[a.room][idx];
}
export const relics=positions.map((row,r)=>row.map(([x,y],i)=>({x,y,i,k:i===row.length-1?"cache":"shrine",r})));
export const objects=chambers.map((_,r)=>r===4?[west,gate]:[west,...relics[r],...(r===3?[tablet]:[]),east]);
const beneath=[west,relics[0][3]],garden=[west,...relics[0].slice(0,3),east],bloom=[west,hollow,east];
export const inRoom=a=>a.hollow?beneath:a.room===0?a.lit===7?bloom:garden:objects[a.room];
export const unlocked=(a,i)=>Number.isInteger(i)&&i>=0&&i<=frontier(a)&&!!(a.seen&1<<i);
export function changeRoom(a,r){
 if(!Number.isInteger(r)||r<0||r>frontier(a))return false;
 if(Math.abs(a.room-r)>1&&!unlocked(a,r))return false;
 a.seen|=1<<r;a.room=r;a.hollow=false;return true;
}
export function hint(a){
 const r=a.room,n=progress(a);
 if(a.hollow)return a.caches&1?"从西侧树洞回到神木林。":"萤火汇成一条小径，跟过去看看。";
 if(r===4)return "靠近蚀月之门，按 F 挑战古龙。";
 if(frontier(a)>r)return "封印已解　·　向东前往"+chambers[r+1].title;
 if(r===0)return "触碰散落在树根下的三盏萤灯　"+n+" / 3";
 if(r===1)return "旋转棱镜，让月光从左向右传递　"+n+" / 3";
 if(r===2)return "风环缩至金圈时按 F　·　风台 "+(n+1)+" / 3";
 if(!a.read)return "去神殿西侧读守钟人的遗书。";
 return "循遗书唤醒四灵　"+n+" / 4　·　"+["苍龙听潮","朱雀焚云","白虎踏雪","玄武归海"][n];
}
const cap=(n,a)=>Math.min(999999999,(n||0)+a);
const no=message=>({ok:false,message});
const yes=(message,sound="bellBloom")=>({ok:true,message,sound});
function cache(s){
 const a=s.ancient,r=a.room;
 if(r>3||frontier(a)<=r)return no("完成这里的试炼，宝匣的锁才会开启。");
 if(a.caches&1<<r)return no("宝匣已经打开。");
 a.caches|=1<<r;
 let reward="";
 if(r===0){s.flowers=cap(s.flowers,5);reward="铃光花 ×5";}
 else if(r===2){s.ore=cap(s.ore,14);reward="星矿 ×14";}
 else {
  const i=r===1?2:3;
  if(s.spirits?.gear&&!s.spirits.gear[i]){
    s.spirits.gear[i]=true;
    reward="灵兽装备 · "+(i===2?"星纹护甲":"流光灵珠");
  }else{s.ore=cap(s.ore,20);reward="星矿 ×20";}
 }
 s.coins=cap(s.coins,120);
 return yes("秘藏宝匣　"+reward+"　·　金币 +120","evolve");
}
// The ring's displayed radius and the success check use the very same phase.
export const windRing=(t,i)=>((t*.52+i*.31)%1+1)%1;
export const inWind=(f,lite)=>lite||f>=.52&&f<=.85;
export function touchRelic(s,o,t,lite=false){
 const a=s.ancient,r=a.room;
 if(!inRoom(a).includes(o)||r===4)return no("这里很安静。");
 if(o.k==="cache")return cache(s);
 if(frontier(a)>r)return no("此处的封印已解开，按 M 查看古境地图。");
 if(o===tablet){
  a.read=true;
  return yes("苍龙听潮，朱雀焚云。白虎踏雪，玄武归海。","bellCall");
 }
 const i=o.i;
 if(o.k!=="shrine")return no("先完成当前试炼。");
 let line;
 if(r===0){
  if(a.lit&1<<i)return no("这盏萤灯已经醒了。");
  a.lit|=1<<i;
  line=["一阵暖风吹过枝头。","露水里，有星钟的倒影。","树根底下，传来细细的歌声。"][i];
 }else if(r===1){
  if(i<lensCount(a))return no("月光已经穿过这块晶石。");
  a.lens[i]=(a.lens[i]+1)%4;
  line=i<lensCount(a)?"晶簇被点亮了。":i>lensCount(a)?"镜面转过一角，试着引来左侧的月光。":"镜面转过一角，继续调整光束。";
 }else if(r===2){
  if(i!==a.bridge)return no("到下一座风台继续前进。");
  if(!inWind(windRing(t,i),lite))return no("再试一次，等白圈与金圈重合。");
  a.bridge++;line="风托住了前方的碎石。";
 }else{
  if(!a.read)return no("守灵在沉睡，先看看西侧的遗书。");
  if(i!==chant[a.verse]){
   a.verse=i===chant[0]?1:0;
   return yes(a.verse?"青龙听见了，下一位是朱雀。":"钟声散去了，从青龙重新开始吧。","bellStep");
  }
  a.verse++;line=pledges[i]+"回应了你的呼唤。";
 }
 if(frontier(a)>r){
  s.coins=cap(s.coins,80);
  return yes("解开「"+chambers[r].seal+"」之印　·　金币 +80　·　捷径与宝匣已开启","evolve");
 }
 return yes(line);
}
