// The four shops share one purse, six cargo lots, and six persistent lanterns.
// A mini-game in progress holds no currency. Its complete delivery is the only
// moment a trade, order or lamp consumes stock.
const nat=(v,n,def=0)=>Number.isSafeInteger(v)&&v>=0&&v<=n?v:def;
const {min,floor}=Math;
export const specialties=[
 ["檐下樱铃",4,2,"春信","檐铃里藏着风吹花落的声音。"],
 ["萤露叶",5,8,"林息","叶脉收拢了一整夜的星光。"],
 ["龙火羽",6,10,"赤焰","捧在手心里，连指尖都要长出火苗。"],
 ["镜月螺",5,9,"镜湖","倒过来听，能听见两个月亮在说话。"],
 ["时砂晶",6,5,"沙时","沙子向上流的时候，会想起哪一次告别？"],
 ["北辰天仪",7,11,"银河","转动天仪，找到远行前的那颗星。"]
];
export const innTales=[
 ["留灯的人","旅店只剩最后一间暖房。冻得发抖的信使和守夜工同时到了。",1,"把床让给信使","给守夜工熬汤","信使醒来后，替你把家书送到了山的另一面。","工人连夜修好了月台的路灯，留下了一枚樱铃。"],
 ["失物箱","岚舟捡到一只旧鞋，里面却有细微的鸟叫。",0,"在屋檐下筑巢","帮它找另一只鞋","隔天你在窗外听到了三声清脆的啼鸣。","原来另一只鞋里也有只雏鸟。它们合送一枚羽毛。"],
 ["雨停之前","弥夜说，窗玻璃上的雨滴里住着走丢的星星。",4,"把窗推开一线","借镜子照亮它们","雨水在她掌中化成银屑，星星飞回了夜空。","月光把房间映成了海，潮声送来一只小螺。"],
 ["最后一趟","列车早就收班了，老晷却还是一遍遍按着手表。",7,"陪他等到天亮","修好怀表","车门打开，从回忆中走来的孩子牵住了他的手。","表针转了一圈，表盖里落出一片香气清甜的萤露叶。"]
];
export const clinicTales=[
 ["卡在角上的铃","青龙甩着头，小铃却缠得更紧了。",0,"蘸水慢慢解开","剪断旧绳再编一条","它侧过脸，悄悄把一缕雨丝挂在你的发梢。","它低头试了试，铃铛的声音比昨晚更清。"],
 ["孤独的爪印","白虎总盯着雪地里的一串小脚印，不愿回窝。",1,"陪它走完这段小路","按下一串新的脚印","雪地的尽头是曾经救过它的小屋。它记住了路。","它把前爪覆在你的手印上，尾巴轻轻扫过积雪。"],
 ["打湿的羽毛","朱雀想烘干自己的翅膀，屋里却塞满了易燃的草药。",2,"带它去屋顶晒太阳","给它缝一块吸水巾","它张开双翼，倒影像一朵盛开的火莲。","它把暖乎乎的毛巾叠好，留给了怕冷的小家伙。"],
 ["甲上的花园","玄武的背上长出了一棵幼苗，根须让它痒得睡不着。",3,"移进小花盆","做个轻巧的背篓","第二天，床头多了一朵月光色的小花。","它慢吞吞地绕着诊所走了两圈，好像在带幼苗散步。"]
];
export const openAt={shop:3,inn:4,vet:4,festival:5};
export function exchangeState(old){
 const lights=nat(old?.lights,63);
 return {
  stock:Array.from({length:6},(_,i)=>nat(old?.stock?.[i],99)),
  tales:Array.from({length:8},(_,i)=>nat(old?.tales?.[i],2)),
  shifts:nat(old?.shifts,999999),orders:nat(old?.orders,999999),
  visits:nat(old?.visits,999999),lights
 };
}
export const canTrade=(d,place)=>!!d?.exchange&&d.area===0&&d.city>=openAt[place];
export function fare(d,i){
 if(!specialties[i])return 0;
 const e=d.exchange;
 return specialties[i][1] + (d.visited&1<<i?0:2) - ((e.shifts+e.orders)%6===i?1:0);
}
export function purchase(d,i){
 if(!canTrade(d,"shop")||!Number.isInteger(i)||!specialties[i])return false;
 const e=d.exchange,cost=fare(d,i);
 if(d.tickets<cost||e.stock[i]>=99)return false;
 e.stock[i]++;d.tickets-=cost;return true;
}
export function order(d){
 const n=d.exchange.orders;
 return [n%6,(n+1+floor(n/6)%5)%6];
}
export function lot(d){
 const e=d.exchange;
 return Array.from({length:3+min(2,floor(e.shifts/2))},(_,i)=>(e.shifts*5+2*i+i*i+floor(e.shifts/3))%6);
}
export function serve(s,d,invoice){
 if(!canTrade(d,"shop")||invoice!==d.exchange.orders)return false;
 const e=d.exchange,[a,b]=order(d);
 if(e.orders>=999999||!e.stock[a]||!e.stock[b])return false;
 e.stock[a]--;e.stock[b]--;e.orders++;
 s.coins+=125;d.supply=min(9999,d.supply+1);return true;
}
export function onDuty(d,id,entries){
 if(!canTrade(d,"shop")||d.exchange.shifts!==id||id>=999999)return false;
 const want=lot(d);
 if(entries.length!==want.length||!want.every((v,i)=>entries[i]===v))return false;
 d.exchange.shifts++;d.tickets=min(99999,d.tickets+want.length*4);return true;
}
export function tale(s,d,j,choice){
 const vet=j>=4;
 if(!Number.isInteger(j)||j<0||j>7||!canTrade(d,vet?"vet":"inn")||
  d.exchange.tales[j]||choice!==0&&choice!==1)return false;
 const e=d.exchange;
 if(vet){
  const f=d.pack.animals[j-4];f.mood=min(100,f.mood+(choice?6:12));f.bond=min(100,f.bond+(choice?5:2));
 }else if(choice){
  const k=[0,2,3,1][j];
  if(e.stock[k]>=99)return false;
  e.stock[k]++;
 }else d.tickets=min(99999,d.tickets+8);
 e.tales[j]=choice+1;s.coins+=36;return true;
}
export function restorative(d,i){
 if(!canTrade(d,"vet")||!Number.isInteger(i)||i<0||i>4||i===4&&!d.hatched)return false;
 const e=d.exchange,f=d.pack.animals[i];
 if(!e.stock[1]||f.mood>=100&&f.bond>=100)return false;
 e.stock[1]--;e.visits=min(999999,e.visits+1);
 f.mood=100;f.bond=min(100,f.bond+4);return true;
}
export function offer(d,i){
 if(!canTrade(d,"festival")||!Number.isInteger(i)||!specialties[i])return false;
 const e=d.exchange;
 if(!e.stock[i]||e.lights&1<<i)return false;
 e.stock[i]--;e.lights|=1<<i;
 d.tickets=min(99999,d.tickets+(e.lights===63?30:3));return true;
}
