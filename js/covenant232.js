import {earn} from "./spirits217.js";

// These are roadside encounters rather than destination indices. The 27-bit
// travel journal and all pre-2.3.2 visited flags stay the same.
import {secretNames as chambers,heirlooms as relics} from "./hiddenState232.js";
export const legends=[
 {x:231,y:316,name:"竹溪悬瀑",power:"行雨分瀑",room:0,title:"逆鳞之誓",gift:"潮生玉璧",boon:"青霄引雷首击回复生命上限的 4%",
   hint:"听澜能唤来云雨，牵开封住洞口的水帘。",voice:"山那边的溪流干了。我想让这条瀑布倒流，可龙只有一片逆鳞。",
   seek:"水帘背后，有一滴雨从昨夜一直悬到现在。等它落进月泉，溪流就会记得来路。",
   turn:"泉珠里果然裹着一片龙鳞。听澜垂下角，让露弥把它取走。「它只够许一次愿。」",
   paths:["把鳞还给溪流","把鳞缝进云里"],outcomes:["一尾尾小鱼从青石间游了出来。听澜说，下回见到它们，要记得喊自己的名字。","雨点敲过每一片竹叶。听澜伏在你肩头，听整座山替它作答。"]},
 {x:1314,y:563,name:"白石林口",power:"逐迹裂岩",room:1,title:"雪山的呼唤",gift:"霜爪铃",boon:"裂风爪追击原目标，追加 55% 威力",
   hint:"照雪嗅到了罕见的金尾灵狐。追着足印找出藏着宝物的裂岩。",voice:"雪线退了，留下的足印却越来越清楚。有人在用我小时候的叫声喊我。",
   seek:"石下的铃铛少了一片舌。金尾狐说，树顶有片叶子，风吹过它时，像极了山里的雪。",
   turn:"心叶落进铜铃，响起幼虎第一次学会的长啸。照雪回头望你，耳尖微微颤动。",
   paths:["陪它回应一声","把铃系在树上"],outcomes:["山巅传来一长两短的回音。那是山里的老规矩，告诉远行的孩子，家里一切都好。","小狐从枝头跃下。照雪往你手心按了一枚爪印，说以后去哪儿都认得归路。"]},
 {x:925,y:262,name:"雾隐星门",power:"引焰破雾",room:2,title:"不灭之羽",gift:"丹羽长明灯",boon:"流火千羽在落点增添 42% 威力的余火",
   hint:"绯翎带火穿过冷雾，点亮祭灯，让星门重现。",voice:"那两盏灯灭了好久。以前守灯人怕我冷，每次都留一捧炭给我。现在该轮到我了。",
   seek:"有人拿羽毛在石阶上画了一片星空。拂开星尘吧，最后一笔还没落下。",
   turn:"绯翎认出了守灯人的字迹。石阶上写着「给迷路的孩子留一束光」。它把暮星羽递给你。",
   paths:["点亮回家的灯","照亮前路的星"],outcomes:["黑暗褪去，台阶下多出两串小脚印。绯翎展开翅膀，轻轻拢住了你。","最后一笔化成天边的晨星。绯翎第一次飞出了神殿的影子。"]},
 {x:389,y:623,name:"回澜急渡",power:"镇流冰桥",room:0,title:"沉睡的千年",gift:"玄冰沙漏",boon:"玄甲归潮多抵挡 6% 生命上限，持续 6 秒",
   hint:"沉砚定住激流，沿冰桥从下游进入水帘洞。",voice:"我醒来的时候，河岸已经挪到了天边。可背上的小草，怎么还和睡前一样绿？",
   seek:"流水的心跳藏在泉底。听完它的每一拍，再去取那颗留住光阴的珠子。",
   turn:"月泉珠映出一千次春回。原来每年都会有只小鸟飞回来，把新种子埋进沉砚背上的土里。",
   paths:["等今年的小鸟","把种子种到岸上"],outcomes:["一声清啼落在甲背。沉砚没有动，只让冰面悄悄绽开了一圈花。","岸边新添了一条绿线。沉砚慢慢伸出头，给每棵嫩芽都浇了水。"]}
];
for(let i=0;i<4;i++){
 const v=legends[i];
 Object.assign(v,{id:"veil",beast:i,layer:0,tag:"四灵寻迹",about:v.hint,lx:v.x,ly:v.y-40});
}
export const tracks=[
 {x:1190,y:564,name:"金尾狐的足印"},{x:1260,y:575,name:"林间的金尾狐"}
].map(v=>({...v,lx:v.x,ly:v.y-30,beast:1,id:"veil",layer:0,tag:"追踪",about:legends[1].hint,hint:"循着照雪的爪痕，追上金尾狐。"}));
const bits=(n,m)=>Number.isSafeInteger(n)&&n>0?n&m:0;
export function covenantState(raw){
 const seals=bits(raw?.seals,15),opened=bits(raw?.opened,7)|seals&7|(seals&8?1:0);
 return {seals,opened,cleared:bits(raw?.cleared,7),relics:bits(raw?.relics,7),
    trail:seals&2?2:[1,2].includes(raw?.trail)?raw.trail:0,
    evolved:bits(raw?.evolved,15),choices:bits(raw?.choices,15),heard:bits(raw?.heard,15)};
}
export function site232(s,i){
 return i===1?tracks[s.veil232.trail]||legends[i]:legends[i];
}
export function invoke232(s,i){
 const v=s.veil232,a=legends[i],bit=1<<i;
 if(!a||v.seals&bit)return "";
 v.heard|=bit;
 if(i===1&&v.trail<2){
   v.trail++;return v.trail===1?"远处有一抹金色，去追金尾狐。":"灵狐停在白石前。让照雪击碎岩封。";
 }
 v.seals|=bit;v.opened|=1<<a.room;
 earn(s,i,12);
 if(i===1)s.ore+=12;
 return ["水帘分开，月泉露出了入口。","白石碎裂，找到星矿 ×12。","双灯已燃，星门重现。","激流凝成了冰桥。"][i];
}
export function need232(s,i){
 const a=legends[i],v=s.veil232,bit=1<<i,b=1<<a.room;
 if(v.evolved&bit)return "星契已成";
 if(!(v.seals&bit))return i===1?"追踪灵狐　"+v.trail+" / 2　·　裂岩":"施展"+a.power;
 if(!(v.cleared&b))return "完成"+chambers[a.room]+"的试炼";
 if(!(v.relics&b))return "回到"+chambers[a.room]+"寻找"+relics[a.room];
 if(!s.spirits.pack[i]?.owned)return "在灵兽庭 F8 与它结缘";
 return "";
}
export function awaken232(s,i,choice){
 if(!Number.isInteger(i)||!legends[i]||![0,1].includes(choice)||need232(s,i))return false;
 const v=s.veil232,bit=1<<i;
 v.evolved|=bit;
 v.choices=(v.choices&~bit)|(choice<<i);
 earn(s,i,38);
 return true;
}
