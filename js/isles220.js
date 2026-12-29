// The seven landings are independent of the story zone number. Flight, targets,
// live opponents and lightning forecasts are intentionally transient.
import {addGearToBag,rollGear} from "./gear.js";
export const islands=[
 ["云海之门","gate",300,1100,"一封没有收件人的信"],
 ["天空集市","market",980,1290,"风商与遗失的罗盘"],
 ["风车花岛","flower",1490,820,"穿过花丛中的三道风环"],
 ["雷鸣禁域","storm",2280,1180,"救下被困的送信人"],
 ["星鲸之背","whale",2610,520,"让第一声鲸歌再次响起"],
 ["失落神殿","ruins",1660,310,"找出石碑上刻的星序"],
 ["天穹王座","throne",650,405,"赴一场迟到百年的约"]
];
export const skyNames=["青龙","白虎","朱雀","玄武"];
export const rites=["青玉裂空","霜刃三连","百羽燎原","溟海守护"];
export const relics=["日","月","星"];
export const badges=["晨星","晴空","花信","雷心","鲸歌","长夜","曦光"];
export const marks=["花海东南的石阶","星鲸左鳍的缆绳","神殿北面的断柱"];
export const stories=[
 ["邮差 · 岚音","你能替我送一封信吗？落款是个叫曦羽的姑娘。信纸很轻，可我的飞船带着它，怎么也飞不起来。","露弥","这上面……是我的名字。等等，寄出日期怎么是一百年前？","岚音","去集市问问那只会修罗盘的猫。穿过风门，叫上你的神兽。别松手呀。"],
 ["风商 · 金盏","我见过这个印记。在星鲸撞碎王座之前，曦羽总在集市买一大袋风铃。","露弥","她把铃铛挂在哪儿了？","金盏","给鲸鱼当项链。它很怕打雷。瞧，罗盘还在转，沿花岛的风环追上去吧。"],
 ["老舵手 · 洛","小家伙，你听到的并非雷声。那是它找不到回家的方向，用头一下下撞着云壁。","露弥","信的背面有一支曲子。把开头唱给它听，会有用吗？","洛","三枚音叉还在甲板上。它爱听的第一句是「低、高、中、低」。"],
 ["曦羽的留声","我曾以为，太阳永远不落下，迷途的鲸就能找到家。","露弥","可你的光挡住了星星。它们认路，靠的是星星呀。","曦羽的留声","如果你读到了这封信……请替我，熄一次太阳。"]
];
const nat=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<=n?v:0;
export function islandState(x={}){
 x=x||{};
 const open=nat(x.open,6),room=Math.min(open,nat(x.room,6));
 return {open,room,inside:x.inside===true,oldRide:x.oldRide===-1?-1:nat(x.oldRide,3),
  visited:nat(x.visited,127)&((2<<open)-1),seals:nat(x.seals,127),loot:nat(x.loot,127),
  wing:nat(x.wing,7),rings:open>2?3:open===2?nat(x.rings,2):0,birds:open>3?3:open===3?nat(x.birds,2):0,
  song:nat(x.song,3),heard:x.heard===true,chapter:nat(x.chapter,4),tokens:nat(x.tokens,99999),
  ruins:nat(x.ruins,999999),record:nat(x.record,999999),seed:nat(x.seed,2147483647),
  day:nat(x.day,1000000),event:nat(x.event,4),finished:x.finished===true,rare:nat(x.rare,7),total:nat(x.total,1000000),
  compass:nat(x.compass,7),dives:nat(x.dives,1000000),delivered:x.delivered===true,stock:nat(x.stock,7),sale:nat(x.sale,1e9)};
}
export const seen=(a,i)=>Number.isInteger(i)&&i>=0&&i<=a.open&&!!(a.visited&1<<i);
export function award(s,amount){
 const a=s.isles;a.tokens=Math.min(99999,a.tokens+amount);
}
export function discover(s,i){
 const a=s.isles;
 if(!Number.isInteger(i)||i<0||i>a.open)return false;
 a.room=i;a.inside=true;
 if(!seen(a,i)){a.visited|=1<<i;award(s,3);}
 return true;
}
export function advance(s,room){
 const a=s.isles;
 if(a.open!==room||a.room!==room||room>=6||!seen(a,room))return false;
 if(room===2&&a.rings<3||room===3&&a.birds<3||room===4&&a.song<4)return false;
 a.open++;a.song=0;award(s,5);s.coins+=90;return true;
}
export function windRing(s,i){
 const a=s.isles;
 if(a.room!==2||a.open!==2||i!==a.rings)return false;
 ++a.rings;advance(s,2);return true;
}
export function scoreNote(s,i){
 const a=s.isles;
 if(a.room!==4||a.open!==4||!a.heard||![0,1,2].includes(i))return false;
 const melody=[0,2,1,0];
 if(i!==melody[a.song]){a.song=i===0?1:0;return false;}
 if(++a.song===4)advance(s,4);
 return true;
}
export function treasure(s){
 const a=s.isles;
 if(a.room!==[1,2,4,5][a.chapter])return "";
 if(++a.chapter===4){
  award(s,18);s.ore+=30;return "取回星鲸的第一颗乳牙。云羽 +18　星矿 +30";
 }
 return "旧藏宝图 · 下一处在"+marks[a.chapter-1];
}
export function search(s,key){
 const a=s.isles,b=1<<a.room;
 if(!(a.visited&b)||!["loot","seals"].includes(key)||a[key]&b)return "";
 a[key]|=b;award(s,2);
 if(key==="seals")return "发现「"+badges[a.room]+"」航印　·　云羽 +2";
 s.ore+=5;return "开启云匣　·　星矿 +5　云羽 +2";
}
export function progress(a,i){
 const bit=1<<i;
 return ((a.visited&bit?1:0)+(a.loot&bit?1:0)+(a.seals&bit?1:0)+(i<a.open||i===6&&a.delivered?1:0))*25;
}
export function toggleMark(a,id){
 if(!Number.isInteger(id)||id<0||id>6||progress(a,id)!==100)return false;
 a.wing=a.wing===id+1?0:id+1;return true;
}
export function puzzle(a){
 // Each attempt has a deterministic clue readable at the entrance, including after reload.
 const a0=a.seed%3,step=a.seed%2+1,seq=[a0,(a0+step)%3,(a0+step*2)%3];
 let v=a.seed;
 for(let i=0;i<Math.min(4,a.ruins);i++){v=(Math.imul(v,1664525)+1013904223)>>>0;seq.push(v%3);}
 return seq;
}
export function relicStep(s,run,i){
 const a=s.isles;
 if(a.room!==5||a.open<5||run.done||!Number.isInteger(i)||i<0||i>2)return "";
 if(i!==run.seq[run.at]){run.at=0;return "石碑熄灭了。回到第一枚。";}
 if(++run.at<run.seq.length)return "刻印共鸣　"+run.at+" / "+run.seq.length;
 run.done=true;const first=advance(s,5);
 const elapsed=Math.max(1,Math.round(run.time*10));
 if(a.record===0||elapsed<a.record)a.record=elapsed;
 ++a.ruins;a.seed=(Math.imul(a.seed,1664525)+1013904223)&0x7fffffff;
 award(s,6);s.ore+=4+a.seed%10;
 return (first?"王座之路开启":"神殿回响")+"　·　"+elapsed/10+" 秒　云羽 +6　星矿 +"+(4+a.seed%10);
}
export const shop=[["风匠的秘匣","传说装备一件",16],["天外陨铁","星矿三十枚",6],["星鲸的钱袋","星币五百",5]];
export function buySky(s,i,day){
 const a=s.isles;
 if(a.room!==1||!Number.isInteger(i)||!shop[i])return "";
 if(day!==a.sale){a.sale=day;a.stock=0;}
 const price=shop[i][2],bit=1<<i;
 if(a.stock&bit)return "今天已经售罄";
 if(a.tokens<price)return "云羽不够。试试巡游、收集航印或挑战遗迹。";
 let msg=shop[i][1];
 if(i===0){
  const gear=rollGear(s,{rarity:4,forceSet:true});
  const result=addGearToBag(s,gear);
  msg="「"+gear.name+"」已送入"+(result.status==="mailbox"?"溢出信箱":"行囊");
 }else if(i===1)s.ore+=30;else s.coins+=500;
 a.stock|=bit;a.tokens-=price;return msg;
}
export const events=["风商来访","陨石坠落","雷鸦入侵","风灵求救","云隙秘境"];
export function dailySky(a,day,seed){
 if(a.day===day&&a.seed)return;
 if(!a.seed)a.seed=1+Math.floor(seed*2147483645);
 a.day=day;a.event=(a.seed+day)%events.length;a.finished=false;
}
export function finishEvent(s,n){
 const a=s.isles;
 if(a.event!==n||a.finished)return "";
 if(n===0){if(s.coins<100)return "还缺一些星币";s.coins-=100;}
 a.finished=true;a.total++;award(s,5);s.ore+=n===1?15:4;
 return events[n]+" · 完成　云羽 +5　星矿 +"+(n===1?15:4);
}
export function weatherAnimal(weather){
 return weather==="storm"?2:weather==="mist"||weather==="snow"?1:weather==="rain"?0:-1;
}
export function captureSky(s,id){
 if(![0,1,2].includes(id)||s.isles.rare&1<<id)return "";
 s.isles.rare|=1<<id;award(s,8);return "羽兽图鉴已点亮　云羽 +8";
}
