// Positions use the same 1536 × 1024 world space as the other four regions.
export const REGIONS=[
  {title:"青篁溪",seal:"风",order:[1,2,0],animal:"碧团子",boss:"翠岚龙君",cross:"泅水",weather:"竹海流萤",hint:"笛声由浅入深。循着溪水，先去东边的泉眼。",tone:"#83f8c7"},
  {title:"白鹿雪岭",seal:"雪",order:[2,0,1],animal:"雪角貂",boss:"霜角龙君",cross:"攀岩",weather:"雪夜极光",hint:"风把雪从高处吹落。先叩最北的云铃。",tone:"#adf0ff"},
  {title:"沉星地宫",seal:"星",order:[0,2,1],animal:"星鳍灵",boss:"蚀星龙君",cross:"滑翔",weather:"星潮逆流",hint:"被遗忘的天仪还在走。第一声从西边传来。",tone:"#e5baff"}
];
export const TONES=["石","泉","云"];
export const bitFor=z=>1<<(z-4);
export const placePin=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=1536&&y<=1024;
const integer=(n,hi=7,fallback=0)=>Number.isSafeInteger(n)&&n>=0&&n<=hi?n:fallback;
export function odysseyState(v={}){
  const pins=Array.from({length:7},(_,i)=>{
    const p=v?.pins?.[i];
    return p&&placePin(p.x,p.y)?{x:Math.round(p.x),y:Math.round(p.y)}:null;
  });
  const visited=integer(v?.visited),bells=integer(v?.bells)&visited;
  return {visited,bells,pins,track:integer(v?.track,7),finds:integer(v?.finds)&visited,
    animals:integer(v?.animals)&visited,flags:integer(v?.flags)&visited,
    bosses:integer(v?.bosses)&visited,events:integer(v?.events,63)&(visited|(visited<<3)),
    memories:integer(v?.memories,255),shop:integer(v?.shop,1e10),
    cleared:integer(v?.cleared,1e6),best:integer(v?.best,1e9),
    rung:Array.from({length:3},(_,i)=>bells&(1<<i)?3:integer(v?.rung?.[i],2))};
}
export function regionStatus(s,z=s.zone){
  const o=s.odyssey;
  if(z<4||z>=7)return "";
  const region=REGIONS[z-4],bit=bitFor(z);
  if(!(o.bells&bit))return region.seal+"铃  "+o.rung[z-4]+"/3　"+region.order.map(i=>TONES[i]).join(" → ");
  if(!(o.finds&bit))return "北面藏着秘窟，进去寻找遗珍";
  if(!(o.flags&bit))return "在东南方升旗，守住阵地";
  if(!(o.bosses&bit))return "前往东南方旗阵挑战"+region.boss;
  if(!(o.animals&bit))return "去西岸找找"+region.animal;
  return z===6?"从北面星门进入百变星窟":"前往东边，沿山道继续探索";
}
export function countRegion(s,z){
  let n=0;
  for(const key of ["bells","flags","bosses","animals","finds"])if(s.odyssey[key]&bitFor(z))n++;
  return n;
}
// First access is on foot. Unlocked waypoints remain available to the atlas.
export function canWarp(s,z){
  if(!Number.isInteger(z)||z<0||z>12)return false;
  if(z>=7)return !!(s.sky?.visited & (1<<(z-7)));
  return z<4?s.stage>=[0,4,8,0][z]:!!(s.odyssey.visited&bitFor(z));
}
export function roadSites(s,list){
  const z=s.zone,o=s.odyssey;
  function add(key,x,y,label,tile,size=74,to=-1){
    list.push({id:"road-"+key,road:key,x,y,label,tile,size,to,sprite:-12});
  }
  if(z===0){add("east",1140,587,"山海古道",5,67,4);return;}
  if(z===1){add("bath",1140,357,"月隐温泉",5,72);return;}
  if(z<4)return;
  const r=REGIONS[z-4],bit=bitFor(z);
  add("home",760,852,"回铃谷",5,64,0);
  if(z>4)add("west",167,516,REGIONS[z-5].title,5,68,z-1);
  if(z<6)add("east",1350,505,REGIONS[z-3].title,5,68,z+1);
  add("cross",433,623,r.cross+" · 秘径",5,61);
  if(z===4)add("bath",1002,337,"月隐温泉",5,77);
  const solved=o.bells&bit;
  if(!solved){
    const points=[[497,460],[1068,512],[679,284]];
    for(let j=0;j<3;j++){
      const n=r.order.indexOf(j);
      add("ring"+j,...points[j],TONES[j]+"铃"+(n<o.rung[z-4]?" · 已鸣":""),6,74);
    }
  }
  if(solved||z===6)add("cave",803,268,o.finds&bit?"百变星窟":solved?"隐窟 · 寻宝":"沉睡的星门",8,128);
  add("flag",1060,706,o.flags&bit?r.boss:"守卫领地",7,102);
  // One visitor per watch. Rebuilding pickups never re-rolls a trade.
  const visit=visitor(s);
  add(visit===0?"shop":"bard",697,653,visit===0?"狸掌柜":"旅人 · 竹音",visit===0?3:4,111);
  if(o.animals&bit)add("animal",365,348,r.animal,[1,0,2][z-4],87);
}
export const visitor=s=>((Math.floor(s.clock/60)*17+s.zone*29+(s.odyssey.visited+3)*7)%13)<7?0:1;
export function chime(s,key){
  const i=s.zone-4,r=REGIONS[i],o=s.odyssey;
  if(!r||o.rung[i]>=3||!Number.isInteger(key)||key<0||key>2)return "";
  const n=o.rung[i];
  if(r.order[n]===key)o.rung[i]++;
  else{o.rung[i]=key===r.order[0]?1:0;return "余音散去了　·　"+r.order.map(j=>TONES[j]).join(" → ");}
  if(o.rung[i]===3){o.bells|=bitFor(s.zone);return "三铃共鸣　·　北面的隐窟显现了";}
  return TONES[key]+"铃应声　·　下一声是"+TONES[r.order[o.rung[i]]]+"铃";
}
export const MEMORIES=[
 ["门外的小火苗","在守岁之战中结缘","它第一次肯把前爪放进我的手心。那团火，原来一点也不烫。","nianHug",-1],
 ["风经过耳边","第一次骑上小年兽","以往走到山顶，我总会先往下看。今天，我忍不住抬头看云。","memoirs",0],
 ["同一颗流星","在晴夜许愿","我问它许了什么愿。它把头靠了过来。","memoirs",1],
 ["一起迎战","带小年兽战胜一位龙君或星龙","我身后有个小家伙，吼得比龙还响。","memoirs",2],
 ["小小屋檐","和它一起躲雨","从前我只想飞得高一点。今天才知道，翅膀还能变成一间屋子。","memoirs",3],
 ["温泉的月亮","在月隐温泉泡脚","月亮碎成了好多片。一片贴在我的脚背上，一片贴在它的小爪子上。","onsen",-1],
 ["归途有灯","在三地守住旗阵","回望来路，三面旗帜依次亮起，把回家的路照成了一条星河。","frostVale",-1],
 ["钟声的另一端","通过百变星窟","地底的钟终于响了。回信不止一封，门那边还有别人的脚步。","vault",-1]
];
export function remember(s,bit=0){
  const a=s.odyssey;
  if(!a)return;
  const w=s.life?.wild;
  a.memories|=bit|(s.nian?.wins?1:0)|(w&&(w.wishes>0||w.wish>=0)?4:0)|(s.moments?.baths>0||s.moments?.warmth>0?32:0)|(a.flags===7?64:0)|(a.cleared?128:0);
}
