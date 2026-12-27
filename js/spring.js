import {normalizeOutfit} from "./wardrobe.js";

// All progress belongs to the current story slot. No daily timers or online checks.
export const riddles=[
  ["一口咬掉牛尾巴","打一字",["告","午","吞"],0,"牛字少了出头的一截，下面正好添个「口」。"],
  ["大红衣裳肚里空，节日门前两盏红","打一物",["爆竹","灯笼","红包"],1,"点亮灯笼，走夜路的人就能看见家。"],
  ["千条线，万条线，落到水里看不见","猜自然现象",["烟","雪","雨"],2,"细雨入水，千丝万缕都融进了河里。"],
  ["半边绿，半边红，半边喜雨，半边喜风","打一字",["秋","林","明"],0,"禾苗喜雨，火借风势。「禾」和「火」合在一起就是秋。"],
  ["有面没有口，有脚没有手，越敲越开口","猜一件乐器",["箫","鼓","笛"],1,"鼓面一响，沉睡的狮子就醒啦。"],
  ["白白一只船，包着一肚馅，滚水游三圈，醋里打个转","猜年节美食",["年糕","春卷","饺子"],2,"饺子两头翘，也像一只小元宝。"],
  ["三人同日去看花","打一字",["春","晶","从"],0,"把「三」「人」「日」从上到下叠好，春天就来了。"],
  ["圆时像白玉盘，弯时像小银船","猜一天体",["太阳","月亮","北极星"],1,"正月十五看花灯，抬头还能看到一轮圆月。"],
  ["有鱼不会游，有水不湿手，白墙上面贴，红纸镂成画","猜一门手艺",["刺绣","泥塑","剪纸"],2,"红纸剪出鱼，年年有余。"],
  ["一人靠在木头旁","打一字",["休","林","体"],0,"人靠着树歇一歇。你也歇歇脚，吃块年糕吧。"],
  ["小时层层裹，大时满天花，开在夜空里，落下不生芽","打一物",["梅花","烟花","棉花"],1,"最后一朵花开的时候，记得许个愿。"],
  ["红纸两长条，门外左右贴，字数排成对，好话说不尽","猜一件年货",["福袋","窗花","春联"],2,"上联下联遥相呼应，横批点出一年的心意。"]
];
export const dishes=[
  ["小满","我想吃一只甜甜的饺子，像春天第一颗红果。","berry","绯星莓","绯莓如意饺","藏一只给明早的我，起床就有甜头！"],
  ["青羽","夜巡回来，想吃点清凉的，最好有叶子的香味。","mint","月薄荷","月白翡翠饺","啊，连山风都被你包进去了。"],
  ["米菈","今年我想讨个好彩头。选个金黄饱满的大瓜吧。","pumpkin","南瓜","金玉元宝饺","锅里还有一只，是给忙了一晚的你留的。"]
];
function natural(v,limit=1e9){return Number.isSafeInteger(v)&&v>0&&v<=limit?v:0;}
export function springState(raw) {
  const a=raw||{};
  const s={decor:a.decor!==false, dressed:a.dressed===true,
    prior:a.prior && typeof a.prior==="object"?normalizeOutfit(a.prior):null,
    puzzles:natural(a.puzzles,riddles.length), dinners:natural(a.dinners,3),
    fu:a.fu===true, shows:natural(a.shows), best:natural(a.best,10000),
    combo:natural(a.combo,48), claimed:false};
  s.claimed=a.claimed===true && seals(s)===5;
  return s;
}
export function seals(a){
  return +a.dressed+Number(a.puzzles>=3)+Number(a.dinners===3)+Number(a.shows>0)+Number(a.fu);
}
export function wearing(o){
  return (o.dress===3||o.dress===4)&&o.hair===o.dress&&o.wings===o.dress&&o.weapon===o.dress?o.dress:0;
}
export function trySuit(s,id){
  const a=s.spring, o=s.life.outfit;
  if(id===0 && a.prior){
    Object.assign(o,a.prior);
    a.prior=null;
    return true;
  }
  if(id!==3&&id!==4)return false;
  if(!a.prior || !wearing(o))a.prior=normalizeOutfit(o);
  for(const key of ["dress","hair","weapon","wings"])o[key]=id;
  a.dressed=true;
  return true;
}
const grant=(s,coins,ore=0)=>{
  s.coins=Math.min(1e14,s.coins+coins);
  s.ore=Math.min(1e14,s.ore+ore);
};
export function solve(s,index,answer){
  const a=s.spring;
  if(!Number.isInteger(index)||!riddles[index]||index!==a.puzzles||riddles[index][3]!==answer)return false;
  ++a.puzzles;
  grant(s,12,a.puzzles%3===0?1:0);
  return true;
}
// Ingredients are provided at the banquet. Only the explicit farm variant spends a crop.
export function serve(s,index,ingredient,farm=false){
  const a=s.spring, pantry=s.cottage.pantry;
  if(!Number.isInteger(index)||index!==a.dinners||!dishes[index]||dishes[index][2]!==ingredient)return false;
  if(farm){
    if(!natural(pantry[ingredient],1e14)) return false;
    pantry[ingredient]--;
  }
  ++a.dinners;
  grant(s,18,farm?2:0);
  return true;
}
export function dance(s,{score,combo}){
  if(!Number.isInteger(score)||score<0||score>10000||!Number.isInteger(combo)||combo<0||combo>48)return "";
  const a=s.spring, first=!a.shows, pro=score>=6000 && a.best<6000;
  const pb=score>a.best;
  a.best=Math.max(a.best,score);
  a.combo=Math.max(a.combo,combo);
  a.shows=Math.min(1e9,a.shows+1);
  const coins=first?36:score>=6000?8:0;
  grant(s,coins,pro?3:0);
  return [first?"醒狮印入册":pb?"新纪录":"最佳 "+a.best+" 分",coins?"金币 +"+coins:"",pro?"首胜星矿 +3":""].filter(Boolean).join("　");
}
export function claimSpring(s){
  const a=s.spring;
  if(a.claimed||seals(a)!==5)return false;
  a.claimed=true;
  grant(s,188,8);
  return true;
}
