// Rail homestead. Deadlines are real time, just like the plots in the old cottage.
// Only an explicit harvest, trade or gift changes inventory.
const {max,min,floor}=Math;
const int=(n,hi=1e9,d=0)=>Number.isSafeInteger(n)&&n>=0&&n<=hi?n:d;
const tab=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const stamp=n=>int(n,9e14);
export const plants=[
 "朝露树莓","琥珀灯笼果","白雪醋栗","雾紫桑葚","星斑蔓越莓","青玉刺梨",
 "月光薰衣草","蓝雪绣球","金露洋甘菊","晚钟百合","香雪栀子","锦葵花",
 "紫苏","甜茴香","青芦笋","樱桃甜椒","红玉秋葵","紫穗藜麦",
 "红玉樱桃","金丝枇杷","蜜香无花果","星砂石榴","月牙腰果","翡翠青梅"
];
export const animals=["垂耳兔","雪团羊","金冠鸡","花斑牛"];
export const artisan=[
 ["晨露果酱",0,1],["云朵奶茶",6,27],["樱桃蛋糕",18,26],["蓝雪花蜜",7,8],
 ["山野烘蛋",14,26],["星砂果茶",21,13],["绒雪围巾",24,25],["香草鱼排",12,37]
];
export const products=[...plants,"兔绒","羊毛","鸡蛋","鲜奶",...artisan.map(r=>r[0]),"星纹异果","锦鳍鱼"];
export const visitors=[
 ["小满",0,0,"站前的花灯里，藏着你送我的那一瓣花。"],
 ["竹翁",1,2,"这土种什么都好，先给蚯蚓留一寸地方。"],
 ["绫音",4,1,"我把今晚的云霞绣在衣袖上，等你回来。"],
 ["阿焰",3,3,"小家伙们围上来，差点把我的篮子叼走了！"],
 ["溪舟",7,4,"树叶沙沙响，和最后一班列车的声音真像。"]
];
export const tastes=["浆果","花卉","蔬菜","树果","牧产","手作"];
export const category=id=>id>=28?5:floor(id/6);
export const fav=(a,id)=>id===36||category(id)===visitors[a.buyer][2]||id===28+a.buyer;
export const price=(a,id)=>[15,18,20,24,21,70][category(id)]+min(18,floor(a.sales/4)*3)+(fav(a,id)?12:0);
export const rooms=["星窗庄园","琥珀客厅","星窗卧室","炉火厨房","藏书阁","琉璃浴房","绒爪小窝","星光温室","绵云牧场","听雨汤泉"];
export const decors=[];
function assortment(sheet,cols,rows,names,first=0){
 names.split(" ").forEach((name,j)=>decors.push({name,sheet,cols,rows,id:j+first}));
}
assortment("decor240",5,5,"晨星雕花床 软绒沙发 云靠椅 小脚凳 月牙软窝 藏星书柜 草木书桌 矮圆茶几 胡桃衣橱 香柏宝匣 盆栽山樱 青瓷花瓶 四季屏风 落地灯 摆钟 音乐钢琴 风铃竖琴 珐琅烤炉 木浴桶 梳妆镜 星星地毯 寻星望远镜 幻海鱼缸 茶点推车 庭院喷泉");
assortment("denItems222",4,4,"雪松床 晴海沙发 羽笔书桌 红砖壁炉 玻璃暖柜 晨曦浴池 拱顶书架 金角大箱 星图圆毯 蓝绒高椅 桃花茶席 蕾丝台灯 雏菊盆 藤萝盆 黄昏餐架 月影水泉");
assortment("cottage_items",4,4,"星月夜灯 藤蔓书橱 紫绒王座 旅人写字台 铃兰花盆 星轨仪 金色竖琴 蝴蝶结床 小石涧 野莓盆 丰收花束 香草盆");
assortment("villas221",4,4,"云顶别墅模型 孵化室模型 暖房模型 观星塔模型 翠叶瀑布 睡莲池 吊桥模型 风车屋 垂樱树 迷你苹果树 野花丛 路边夜灯");
assortment("yard21",3,3,"溪木屋摆件 朱门摆件 紫藤拱架 绣球小池 朱红小桥 赏月亭 白瓷水泉 牡丹花台 白栅栏");
assortment("estate",4,4,"双开雕花门 珊瑚水箱 铁皮灶台 旅行信箱 花园拱门 景观花坛 铜水壶 花篮 紫阳花盆 猫头鹰路牌 木工台 绒花睡篮");
assortment("stalls21",4,3,"金鱼屋台 水灯 祈愿架 萤火小车 幸运箱 暖心灯笼 花纸伞");
assortment("denGifts222",4,4,"金灯 摇篮挂毯 绯铃 许愿星盘 枝冠 夜空晶簇 秘密信封");
const defaults=[[1,1,369,501],[1,7,559,553],[1,15,1091,554],[1,3,686,568],[1,33,503,625],[1,11,950,428],[1,12,1089,445],[2,0,377,493],[2,13,234,443],[2,19,1100,501],[2,20,689,626],[3,17,844,513],[3,23,1038,480],[4,5,373,445],[4,6,860,544],[5,18,456,530],[6,85,420,485],[6,10,1247,451]];
export function place(a,id,zone,x,y,r){
 if(!decors[id]||!Number.isInteger(zone)||zone<0||zone>9||!Number.isFinite(x)||!Number.isFinite(y))return false;
 a.items[id]={zone,x:max(108,min(1332,Math.round(x))),y:max(378,min(718,Math.round(y))),r:int(r,3)};
 return true;
}
export function manorState(raw){
 const a={
  seed:int(raw?.seed,23),sales:int(raw?.sales),buyer:int(raw?.buyer,4),
  soil:int(raw?.soil,9999,6),harvests:int(raw?.harvests),odd:int(raw?.odd),
  fish:stamp(raw?.fish),tea:stamp(raw?.tea),guest:int(raw?.guest,4,-1),
  goodwill:tab(5,i=>int(raw?.goodwill?.[i],100)),
  bins:tab(products.length,i=>int(raw?.bins?.[i],99999,!raw?.bins&&[0,1,6,27].includes(i)?1:0)),
  items:tab(decors.length,()=>null),
  beds:tab(10,i=>{
   const d=raw?.beds?.[i],id=int(d?.id,23,-1);
   return {id,level:int(d?.level,4,2),wet:id>=0&&!!d?.wet,blessing:id>=0?int(d?.blessing,15):0,
    start:stamp(d?.start),end:stamp(d?.end),luck:int(d?.luck,99,95),fed:id>=0&&!!d?.fed};
  }),
  herd:tab(4,i=>({love:int(raw?.herd?.[i]?.love,100),due:stamp(raw?.herd?.[i]?.due)}))
 };
 if(Array.isArray(raw?.items)){
  for(let id=0;id<decors.length;id++){
   const f=raw.items[id];if(f)place(a,id,f.zone,f.x,f.y,f.r);
  }
 }else for(const [z,id,x,y] of defaults)place(a,id,z,x,y,id===1?1:0);
 return a;
}
const add=(a,i,n)=>{a.bins[i]=min(99999,a.bins[i]+n);};
const fertile=(p,now)=>p.id>=0&&now>=p.end;
export const growth=(p,now)=>p.id<0?-1:fertile(p,now)?5:max(0,min(4,floor(5*(now-p.start)/max(1,p.end-p.start))));
export const stageName=["播下","萌芽","展叶","花期","初果","成熟"];
export const ripeOdd=p=>p.luck<3+p.level*5+(p.wet?9:0)+(p.blessing&2?19:0);
function haste(p,now,k){
 // Keep visual progress monotone, including a late watering.
 const left=max(0,p.end-now),spent=max(0,now-p.start);
 p.start=now-Math.floor(spent*k);
 p.end=now+Math.ceil(left*k);
}
export function tend(a,i,now,op="act",luck=Math.random()){
 const p=a.beds[i];if(!p)return "";
 if(op==="fertilize"){
  if(!a.soil||p.id<0||p.level>=4||p.fed||fertile(p,now))return "";
  p.fed=true;a.soil--;p.level=min(4,p.level+2);haste(p,now,.84);
  return "松土施肥　·　地力 "+p.level+"/4";
 }
 if(p.id<0){
  const id=a.seed,delay=(28+floor(id/6)*13+id%6*2)*(i<4?1000:735);
  Object.assign(p,{id,start:now,end:now+delay,luck:int(floor(luck*100),99,99),fed:false,wet:false,blessing:0});
  return "种下了"+plants[id]+"　·　再按 F 浇水";
 }
 if(fertile(p,now)){
  const id=p.id,n=(p.level>=3?2:1)+Number(p.wet),odd=ripeOdd(p);
  add(a,id,n);a.harvests++;
  if(odd){a.odd++;add(a,36,1);}
  p.level=max(0,p.level-1);
  // Trees flower again; uprooting is a separate explicit action.
  Object.assign(p,{id:id<18?-1:id,start:now-27000,end:now+(i<4?39000:27000),wet:false,blessing:0,
   fed:false,luck:int(floor(luck*100),99,99)});
  return plants[id]+" ×"+n+(odd?"　✦ 星纹异果 +1":"")+(id>=18?"　·　果树保留":"");
 }
 if(p.wet)return "";
 p.wet=true;haste(p,now,.69);return "浇透了　·　收成增加";
}
export function enlist(a,index,now){
 if(!Number.isInteger(index)||index<0||index>3)return 0;
 let count=0;
 for(let i=0;i<a.beds.length;i++){
  const p=a.beds[i];
  if(p.id<0||fertile(p,now)||(p.blessing&1<<index))continue;
  if(!index){if(p.wet)continue;p.wet=true;haste(p,now,.69);}
  if(index===2){if(i<4)continue;haste(p,now,.65);}
  if(index===3){if(p.level===4)continue;p.level++;}
  p.blessing|=1<<index; count++;
 }
 return count;
}
export function petAnimal(a,id,now){
 const animal=a.herd[id];
 if(!animal||animal.due>now)return "";
 if(!animal.due){animal.due=now+17000;animal.love=min(100,animal.love+2);return animals[id]+"正吃着苜蓿草";}
 const n=animal.love>=12?2:1;
 add(a,id+24,n);a.soil=min(9999,a.soil+1);animal.due=0;
 return products[id+24]+" ×"+n+"　·　有机肥 +1";
}
export function cook(a,i){
 const item=artisan[i];if(!item||!a.bins[item[1]]||!a.bins[item[2]]||a.bins[i+28]>=99999)return false;
 a.bins[item[1]]--;a.bins[item[2]]--;add(a,i+28,1);return true;
}
export function trade(s,a,id){
 if(!Number.isInteger(id)||!a.bins[id]||!products[id])return 0;
 const value=price(a,id);
 a.bins[id]--;s.coins+=value;a.sales++;a.buyer=(a.buyer+1)%5;return value;
}
