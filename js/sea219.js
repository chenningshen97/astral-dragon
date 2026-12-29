// The coast uses the shared calendar. Save discoveries, never a held key,
// an unfinished catch, a cursor, a temporary prompt, or a dialogue reward.
import {skyTime} from "./weather.js";
import {day21,hour21} from "./calendar21.js";
export const coasts=[
 ["月光浅滩","shoal219","沿贝壳留下的路，去听沉睡的海。"],
 ["珊瑚迷宫","reef219","把三股逆流引进开花的珊瑚。"],
 ["沉船墓地","wreck219","替雾帆船长找回最后一封信。"],
 ["深海王城","city219","用三枚海螺奏响旧日的歌谣。"],
 ["海神祭坛","altar219","找回母亲与沧海龙姬的约定。"],
 ["听潮小屋","cabin219","把海里的星光带回家。"],
 ["蓝泪洞窟","grotto219","满月照不到的地方，也有星辰。"]
];
export const fishNames=["小丑鱼","蓝鳍神仙","绫罗尾","金羽锦鲤"];
export const tune=[1,0,2,1],voices=["潮","月","星"],compass=["东","南","西","北"];
export const aiming=[3,0,1];
const int=(x,cap,d=0)=>Number.isSafeInteger(x)&&x>=0&&x<=cap?x:d;
export function seaState(o){
 const a={open:int(o?.open,4),room:int(o?.room,6),bay:o?.bay===true,inside:o?.inside===true,ride:int(o?.ride,3,-1),
  told:!!o?.told,song:int(o?.song,4),chart:int(o?.chart,3),dig:int(o?.dig,7),cave:!!o?.cave,
  shells:int(o?.shells,999),crabs:int(o?.crabs,999),pearls:int(o?.pearls,999),stash:int(o?.stash,15),
  nursery:Number.isFinite(o?.nursery)&&o.nursery>0?Math.min(o.nursery,1e10):0,found:int(o?.found,15),
  fish:fishNames.map((_,i)=>int(o?.fish?.[i],99)),tank:int(o?.tank,15),bought:int(o?.bought,1e9),
  compass:aiming.map((_,i)=>int(o?.compass?.[i],3,2)),rescued:!!o?.rescued,dawn:int(o?.dawn,1e9),pick:int(o?.pick,7),
  notes:int(o?.notes,7),lights:!!o?.lights};
 if(a.room===6&&!a.cave||a.room<5&&a.room>a.open)a.room=0;
 if(a.open>=1)a.told=true;
 if(a.open>=2)a.compass=aiming.slice();
 if(a.open>=3)a.chart=3;
 if(a.open===4)a.song=4;
 if(a.open<3)a.song=0;
 if(a.open<2)a.chart=0;
 if(a.open===1&&a.compass.every((v,i)=>v===aiming[i]))a.open=2;
 if(a.open===2){
  if(a.chart===3)a.chart=2;
  if(!a.chart)a.dig=0;
  if(a.chart===1&&a.dig&4)a.chart=2;
 }
 if(a.open===3&&a.song===4)a.song=0;
 a.tank&=a.found;
 return a;
}
export const tide=s=>.5+.5*Math.cos(skyTime(s)*Math.PI/60);
export const ebb=s=>tide(s)<=.4;
export const waitEbb=s=>{s.cottage.offset+=(180-skyTime(s)%120)%120;};
export const sub=r=>r>0&&r<5||r===6;
export const accessible=(a,i)=>Number.isInteger(i)&&i>=0&&(i<=a.open||i===5||i===6&&a.cave);
export function schedule(s){
 const h=hour21(s);
 return h<7||h>=21?3:h<11?0:h<17?1:2;
}
export function rotateCurrent(s,i){
 const a=s.sea;
 if(a.room!==1||a.open!==1||i<0||i>2||!Number.isInteger(i))return "";
 a.compass[i]=(a.compass[i]+1)%4;
 if(a.compass.every((d,k)=>d===aiming[k])){
  a.open=2;s.ore+=5;return "逆流交汇成一条银线，沉船的灯亮了。　星矿 +5";
 }
 return a.compass[i]===aiming[i]?"水流已接通，花开了。":"水流朝"+compass[a.compass[i]]+"，需要朝"+compass[aiming[i]]+"。";
}
export function shellMusic(s,i){
 const a=s.sea;
 if(a.room!==3||a.open!==3||!Number.isInteger(i)||i<0||i>2)return "";
 if(tune[a.song]!==i){a.song=i===tune[0]?1:0;return "歌声断了。再听一遍，月、潮、星、月。";}
 if(++a.song===4){a.open=4;s.coins+=180;return "露弥，原来你还记得这首摇篮曲。　星币 +180";}
 return voices[i]+"　·　"+a.song+" / 4";
}
export function unlockTide(s){
 const a=s.sea;
 if(a.open)return "";
 if(!a.told)return "去听听拾贝少女的歌。";
 if(a.ride!==3&&!ebb(s))return "潮水太高。去岸边等退潮，或骑玄武渡水。";
 a.open=1;a.shells=Math.min(999,a.shells+3);
 return "获得潮息螺 · 现在可以潜水了。　贝壳 +3";
}
export function dig(s,i){
 const a=s.sea;
 if(a.room!==2||a.chart!==1||!Number.isInteger(i)||i<0||i>2||a.dig&1<<i)return "";
 a.dig|=1<<i;
 if(i===2){a.chart=2;return "一瓶蜡封的信。收件人写着「长出双角的女孩」。";}
 a.pearls=Math.min(999,a.pearls+1);return "只有一枚沉珠，再看看船尾的海星。　珍珠 +1";
}
export function letter(s){
 const a=s.sea;
 if(a.room!==2||a.open!==2)return "";
 if(!a.chart){a.chart=1;return "得到雾帆海图。三枚海星中，最靠东的那颗指向船尾。";}
 if(a.chart===2){a.chart=3;a.open=3;s.coins+=120;return "船长向你敬了个礼，随浪远去。　星币 +120";}
 return "";
}
export function cultivate(s){
 const a=s.sea,now=skyTime(s);
 if(!a.nursery){
   if(!a.shells)return "先在浅滩拾贝，或向行商换一枚。";
   a.shells--;a.nursery=now+55;return "贝苗入水，55 秒后可以取珠。";
 }
 if(a.nursery>now)return "再等 "+Math.ceil(a.nursery-now)+" 秒，珠光就会亮起。";
 if(a.pearls>=999)return "珠匣已满，先找行商换点东西吧。";
 a.nursery=0;a.pearls++;return "收获月光珍珠 ×1";
}
export function catchFish(s,i){
 const a=s.sea;
 if(!Number.isInteger(i)||!fishNames[i]||a.fish[i]>=99)return "";
 a.fish[i]++;a.found|=1<<i;s.meals=Math.min(9999,s.meals+1);
 return "钓到了"+fishNames[i]+"！去听潮小屋的鱼缸看看吧。";
}
export function aquarium(s,i){
 const a=s.sea,mask=1<<i;
 if(!Number.isInteger(i)||!fishNames[i]||!(a.found&mask))return false;
 a.tank^=mask;return true;
}
export function trade(s,i){
 const a=s.sea;
 if(i===0&&s.coins>=12&&a.shells<=997){s.coins-=12;a.shells+=2;return "贝壳 +2";}
 if(i===1&&a.crabs){a.crabs--;s.coins+=45;return "星币 +45";}
 if(i===2&&a.pearls){a.pearls--;s.ore+=12;return "星矿 +12";}
 if(i===3&&a.pearls>=2&&!a.lights){a.pearls-=2;a.lights=true;return "已点亮听潮小屋的星海灯！";}
 if(i===4&&s.coins>=18&&a.bought!==day21(s)){s.coins-=18;a.bought=day21(s);a.notes|=1;return "摊开藏宝图 · 珊瑚迷宫东北，蓝色的石洞里有一颗夜明珠。";}
 return "";
}
export function hoard(s,i){
 const a=s.sea;
 if(!Number.isInteger(i)||i<0||i>3||a.stash&1<<i)return "";
 a.stash|=1<<i;
 const n=i===3?3:1;
 a.pearls=Math.min(999,n+a.pearls);s.coins+=90*n;s.ore+=4*n;
 return "秘宝 · 珍珠 ×"+n+"　星币 +"+90*n+"　星矿 +"+4*n;
}
export const harbours=["浅滩","珊瑚","沉船","王城","祭坛","小屋","洞窟"];
const point=(key,x,y,title,art=-1,i=0)=>({key,x,y,title,art,i,baseX:x,baseY:y});
export function objects219(r){
 const gate=point("next",1416,495,r===4?"月之约":harbours[r+1]||""),
  back=point("back",118,510,r===0?"返回原野":r===5?"回到浅滩":r===6?"返回珊瑚":harbours[r-1]);
 const list=[back];
 if(r<4)list.push(gate);
 const add=(...a)=>list.push(point(...a));
 if(!r){
   add("guide",486,479,"汐铃",26);add("conch",1080,530,"潮息螺",5);
   add("house",246,293,"听潮小屋");add("seat",782,633,"岸边小憩");
   add("gather",627,555,"拾贝",6);add("crab",907,383,"寄居蟹",4);
   add("fish",1213,680,"月下垂钓");add("vendor",346,650,"潮汐行商",25);
   add("hoard",1273,326,"漂来的箱子",8,0);
 }else if(r===1){
   add("flow",469,582,"西礁",11,0);add("flow",730,348,"北礁",11,1);add("flow",1023,576,"东礁",11,2);
   add("cave",1237,308,"蓝泪洞窟",14);add("fish",619,704,"珊瑚钓场");
 }else if(r===2){
   add("vault",920,579,"沉船暗流",14,2);
   add("captain",496,467,"雾帆船长",23);
   add("dig",380,668,"海星",7,0);add("dig",764,412,"海星",7,1);add("dig",1146,598,"海星",7,2);
   add("hoard",944,353,"失物舱",8,1);add("fish",827,703,"沉船钓场");
 }else if(r===3){
   add("seer",657,415,"人鱼祭司",24);
   for(let i=0;i<3;i++)add("song",430+i*307,620,voices[i]+"之螺",5,i);
   add("hoard",1190,341,"珍珠宝匣",8,2);add("citizen",936,360,"采珠人",22);
 }else if(r===4){
   add("altar",785,458,"沧海龙姬",22);
   add("memory",430,621,"母亲的回声",11);
 }else if(r===5){
   add("tank",1110,506,"潮汐水族箱",15);add("farm",361,488,"育珠台",5);
   add("sleep",730,592,"窗边躺椅");add("guest",560,413,"汐铃",26);
 }else{
   add("hoard",1060,377,"夜明珠",8,3);add("fish",589,621,"深海秘钓");
   add("gather",828,499,"拾贝",6);add("vendor",430,355,"潮汐行商",25);
 }
 return list;
}
export function target219(a,list){
 let k="next",i=0;
 if(a.room===0&&!a.open)k=!a.told?"guide":"conch";
 else if(a.room===1&&a.open===1){k="flow";i=a.compass.findIndex((v,j)=>v!==aiming[j]);}
 else if(a.room===2&&a.open===2){k=a.chart===1?"dig":"captain";i=a.chart===1?2:0;}
 else if(a.room===3&&a.open===3){k=a.rescued?"song":"seer";if(a.rescued)i=tune[a.song];}
 else if(a.room===4)k="altar";
 else if(a.room===5)k="tank";
 else if(a.room===6){k=a.stash&8?"back":"hoard";i=a.stash&8?0:3;}
 for(const o of list)if(o.key===k&&o.i===i)return o;
 return list[0];
}

// Tide pools replenish on a new calendar day. The cave, crab and shore
// have independent flags so returning through a door cannot refresh them.
export function forage(s,crab){
 const a=s.sea,day=day21(s),bit=crab?4:a.room===6?2:1;
 if(a.dawn!==day){a.dawn=day;a.pick=0;}
 if(a.pick&bit)return "明早再来看看吧。";
 const key=crab?"crabs":"shells";
 if(a[key]>=999)return "行囊满了。";
 a.pick|=bit;a[key]++;
 return crab?"捉到了寄居蟹！可以交给行商。":"贝壳 +1　·　听潮小屋可以养珠。";
}
export function castLine(s,time){
 const a=s.sea;
 if(!Number.isFinite(time)||time<.14||Math.abs(Math.sin(time*3.4+.88))>.32)return "鱼游走了。等浮标移到金色区，再按空格。";
 const peak=Math.abs(Math.sin(time*3.4+.88))<.11;
 const i=a.room===6?3:a.room===2?2:a.room===1?1:0;
 return catchFish(s,peak&&i<3&&a.found&1<<i?i+1:i)||"鱼篓已满。";
}
