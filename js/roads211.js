// Both charts use the same 1536×1024 painting coordinates as the walkable world.
// A stop's label sits above the art. Its landing is the end of a physical road.
const stops=[];
function stop(id,name,x,y,lx,ly,tag,about,layer=0){
 const o={id,name,x,y,lx,ly,tag,about,layer,index:stops.length};
 stops.push(o);
 return o;
}
stop("zone0","铃兰小镇",796,614,800,398,"城镇","钟楼下找米菈，接委托、练剑，或沿南门出城。");
stop("zone1","萤火月林",1360,489,1370,353,"冒险","月光穿过蓝树的枝叶。穿林寻访月之门。");
stop("zone2","沉星王庭",1342,221,1334,69,"冒险","登上长阶，寻找失声星钟与守夜的龙。");
stop("zone3","风铃海湾",277,537,219,466,"海岸","顺栈桥出海。涨潮前，去找三处钓点。");
stop("zone4","青篁溪",180,246,181,123,"山海","沿竹林石阶向上，在水声中听三枚铃。");
stop("zone5","白鹿雪岭",588,185,555,77,"山海","北境雪线上的村落，冰壁后藏着白鹿的足迹。");
stop("zone6","沉星地宫",985,163,965,62,"山海","穿过紫色山门，在古代地宫里寻找秘宝。");
stop("zone7","云上铃都",764,650,763,473,"云都","循第十三声钟响登岛。武殿与时之回响都从这里开始。",1);
stop("zone8","落樱神社",215,680,177,482,"云境","风过鸟居，花瓣沿着石桥流向天际。",1);
stop("zone9","镜月海岸",1401,584,1361,465,"云境","沿着珊瑚滩，在潮线下搜寻月色。",1);
stop("zone10","永冬雪原",290,238,257,98,"云境","桥上风雪漫天，窗纸里透出温暖的灯火。",1);
stop("zone11","翡翠圣林",775,213,763,67,"云境","沿穿云瀑布逆行，到古树根下听风。",1);
stop("zone12","无声帝国",1254,256,1310,100,"云境","夜色深处的尖塔，是云海最远的一站。",1);
stop("room","龙娘的小屋",567,834,537,739,"家园","大橡树旁的小屋。推门进去煮茶、布置房间或去阁楼。");
stop("farm","风铃农场",411,382,403,295,"田园","迎着风车的麦浪，播种、浇水、授粉和参加丰收节。");
stop("flowers","铃兰花园",944,860,946,756,"田园","钟楼南面的玫瑰园。在花圃种花，等野生小动物来访。");
stop("pasture","绒草牧场",311,824,244,736,"田园","临海的白栅栏牧场。喂动物、牵它们散步，照看蜂箱。");
stop("yard","星照庭院",711,844,725,755,"家园","藤花下的庭院。铺路、种树，给小屋换个新屋顶。");
stop("glass","玻璃花房",545,483,546,401,"田园","果树在暖房中慢慢长大。来收苹果、桃和梨。");
stop("springhouse","露天温泉",1100,659,1100,572,"休憩","石桥下游的温汤。泡一回花瓣浴，和伙伴围炉煮茶。");
stop("pier","湖边钓台",232,580,207,643,"休憩","从海湾西岸上栈桥，抛竿等一尾鱼。");
stop("hanabi","花火长街",1324,824,1320,703,"庆典","去河畔找灯师小满。放河灯、捞金鱼，等一场烟花。");
stop("dock","风帆驿站",1015,389,1006,290,"云舟","从东边码头乘云舟，前往云上六岛。");
stop("ship","云海渡口",764,811,759,910,"云舟","走下钟楼广场，搭乘航船回到铃谷。",1);
// Append new destinations only. Visited bits in old slots must retain their index.
stop("ancient","龙眠古境",781,182,776,65,"秘境","穿过神木林与水晶地城，踏上浮桥，寻找四象神殿失落的守印。");
stop("coast","月光浅滩",113,663,96,542,"海底","骑神兽追逐潮汐，沿海螺的歌声潜入深海王城。");
stop("heaven","云海之门",1112,320,1168,190,"天穹","循着白羽迎风起飞，穿过浮空岛群，去听星鲸的歌。");
export const STOPS=stops;
export const ports=Object.fromEntries(stops.map(o=>[o.id,o]));
export const LIMIT=(1<<stops.length)-1;
const nodes=[...stops],edges=[],adj=nodes.map(()=>[]);
const junctions={...ports};
function node(key,x,y,layer=0){
 const n={x,y,layer,index:nodes.length};
 adj.push([]);nodes.push(n);
 if(key)junctions[key]=n;
 return n;
}
export const dist211=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function edge(a,b,boat=false){
 const length=boat?130:dist211(a,b);
 if(!boat)edges.push({a,b,length,layer:a.layer});
 adj[a.index].push({v:b.index,length});
 adj[b.index].push({v:a.index,length});
}
function road(from,to,...coords){
 let prev=junctions[from];
 for(let j=0;j<coords.length;j+=2){
  const n=node(null,coords[j],coords[j+1],prev.layer);
  edge(prev,n);prev=n;
 }
 edge(prev,junctions[to]);
}
// Junctions are shared by all directions. Bends follow the roads and bridge crests.
node("mill",361,510);node("shoal",374,556);node("green",452,689);node("cliff",409,836);
node("lane",549,892);node("rose",952,681);node("fork",1070,678);node("east",1233,587);
node("quay",1141,828);node("watch",795,320);node("pine",315,448);
node("linden",590,652);node("orchard",534,468);node("north",731,315);
road("zone0","linden",766,626,733,635,698,626,672,631,650,645);
road("linden","green",550,662);
road("linden","yard",657,684,707,716,731,770);
road("zone0","rose",833,640,878,650,916,661,927,681);
// Keep the walls solid. The northern path forks at the mill and
// reaches the airship by way of the little bridge above town.
road("orchard","north",542,444,568,430,600,411,632,369,692,341,712,337);
road("north","watch",755,315);
road("watch","ancient",758,292,750,265,790,243,806,219);
road("dock","heaven",1075,371);
road("watch","dock",867,315,892,331,925,346,959,364,994,392);
road("north","zone5",709,318,680,294,597,266,581,250,594,233,648,216,654,197,625,180);
road("watch","zone6",874,315,895,303,892,285,925,262,947,235,1005,216,1013,191);
road("zone4","pine",158,270,163,287,231,316,262,352,236,396,245,413);
road("pine","mill",347,463,358,478);
road("pine","farm",347,404,372,384);
road("farm","orchard",476,384,549,410,529,450);
road("orchard","glass");
road("glass","mill",474,486,415,502);
road("mill","shoal",367,539);
road("shoal","zone3",341,551);
road("zone3","pier",304,560);
road("pier","coast",192,599,151,626);
road("shoal","green",353,591,360,604,389,623,403,648,441,666);
road("green","cliff",404,717,365,753,371,770,405,795);
road("cliff","pasture",360,853,347,826);
road("cliff","lane",464,847,501,882);
road("lane","room",589,870,592,856);
road("lane","yard",621,914,642,908,692,877);
node("fountain",930,904);
road("yard","fountain",746,827,803,839,872,873);
road("fountain","flowers");
road("rose","flowers",942,738,947,798);
road("fountain","quay",990,916,1030,910,1107,869);
road("quay","hanabi",1179,825,1258,844);
road("quay","fork",1128,797,1150,752,1137,730,1094,706);
road("rose","fork",1002,670);
road("fork","springhouse");
road("springhouse","east",1192,647,1229,627);
road("east","zone1",1260,575,1314,563,1353,542,1409,523,1412,514);
node("ramp",1010,503);
road("east","ramp",1190,564,1170,532,1125,512,1089,498,1054,503);
road("ramp","fork",1026,537,1043,581,1032,619,1047,658);
road("ramp","dock",982,456,1036,410);
road("dock","zone2",1051,415,1122,427,1190,396,1202,356,1255,331,1231,295,1249,277,1300,261,1353,237);
edge(ports.dock,ports.ship,true);
road("ship","zone7",764,724);
road("zone7","zone8",702,681,614,667,551,649,517,660,455,662,400,649,350,620,302,632,271,673,259,684);
road("zone7","zone9",809,681,905,663,986,644,1050,663,1108,656,1161,628,1208,616,1272,590);
road("zone8","zone10",245,602,242,578,210,547,168,531,152,478,144,430,138,398,217,358,230,320,319,275);
road("zone10","zone11",324,274,421,272,477,268,532,242,589,225,632,204,710,224);
road("zone11","zone12",832,224,911,224,982,241,1052,269,1116,275,1187,287);
road("zone12","zone9",1241,282,1225,309,1258,329,1320,352,1346,375,1401,399,1409,439,1376,473);
// From the trunk the spiral staircase splits at the golden orrery.
road("zone11","zone7",800,230,764,252,806,278,821,296,806,312,818,340,797,354,736,368,723,386,748,408,698,436,659,475,688,505,702,557,740,598);
export function nearestStop(p,r=Infinity){
 let best=null;
 for(const v of stops)if(v.layer===p.layer){
  const d=dist211(v,p);if(d<=r){r=d;best=v;}
 }
 return best;
}
// Project onto a road in painting coordinates. The caller owns the scratch
// record, so keyboard movement does not allocate paths at simulation rate.
export function snap211(layer,x,y,out={}){
 let d=Infinity;
 for(const e of edges){
  if(layer!==e.layer)continue;
  const u=e.b.x-e.a.x,v=e.b.y-e.a.y;
  const t=Math.max(0,Math.min(1,((x-e.a.x)*u+(y-e.a.y)*v)/(e.length*e.length)));
  const a=e.a.x+u*t,b=e.a.y+v*t,ds=(a-x)**2+(b-y)**2;
  if(ds<d){out.x=a;out.y=b;out.edge=e;d=ds;}
 }
 out.layer=layer;out.offset=Math.sqrt(d);return out;
}
export function ground211(layer,x,y,out){
 snap211(layer,x,y,out);
 const r=layer?15:24;
 if(out.offset<=r){out.x=x;out.y=y;}
 else{out.x+=(x-out.x)*r/out.offset;out.y+=(y-out.y)*r/out.offset;}
 return out;
}
export function path211(from,to){
 const p=snap211(from.layer,from.x,from.y),q=snap211(to.layer,to.x,to.y);
 const n=nodes.length,cost=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),seen=new Uint8Array(n);
 const line=[];
 if(p.edge!==q.edge){
  for(const a of [p.edge.a,p.edge.b])cost[a.index]=dist211(a,p);
  for(;;){
   let i=-1,low=Infinity;
   for(let k=0;k<n;k++)if(!seen[k]&&cost[k]<low){low=cost[k];i=k;}
   if(i<0)break;
   seen[i]=1;
   for(const {v,length} of adj[i]){
    if(cost[v]>low+length){cost[v]=low+length;prev[v]=i;}
   }
  }
  const {a,b}=q.edge;
  let idx=cost[a.index]+dist211(q,a)<cost[b.index]+dist211(q,b)?a.index:b.index;
  if(!Number.isFinite(cost[idx]))throw Error("Disconnected road");
  for(;idx!==-1;idx=prev[idx])line.push(nodes[idx]);
  line.reverse();
 }
 const route=[from,p,...line,q,to].filter((o,i,a)=>!i||a[i-1].layer!==o.layer||dist211(o,a[i-1])>.01);
 return route.map(({x,y,layer})=>({x,y,layer}));
}
export function remaining211(route,start=1,p=route[0]){
 let v=0;
 for(let i=start;i<route.length;i++){
  const b=route[i];v+=p.layer===b.layer?dist211(p,b):130;p=b;
 }
 return Math.ceil(v);
}
export function lock211(s,o){
 if(o.id==="zone1"&&s.stage<3)return "先到铃兰小镇和小满一起出发";
 if(o.id==="zone2"&&s.stage<7)return "完成月林的任务，唤醒月之门";
 if(o.id==="zone5"&&!(s.odyssey.visited&3))return "从青篁溪走上雪道后开放";
 if(o.id==="zone6"&&!(s.odyssey.visited&6))return "从白鹿雪岭进入地宫后开放";
 return "";
}
export function recorded(s,o){
 if(o.index<4)return o.index===0||o.index===1&&s.stage>=4||o.index===2&&s.stage>=8||o.index===3&&!!s.bay;
 if(o.index<7)return !!(s.odyssey.visited&(1<<(o.index-4)));
 if(o.index<13)return !!(s.sky.visited&(1<<(o.index-7)));
 return Number.isInteger(o.index)&&!!(s.trail.visited&(1<<o.index));
}
export function trailState(a,ride=-1){
 const state={visited:Number.isSafeInteger(a?.visited)&&a.visited>=0?a.visited&LIMIT:0,mark:null,position:null};
 for(const k of ["mark","position"]){
  const v=a?.[k];
  if(v&&(v.layer===0||v.layer===1)&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.x>=0&&v.y>=0&&v.x<=1536&&v.y<=1024){
   const p=snap211(v.layer,v.x,v.y);
   // An airborne rider can save over the valley. Project such a save
   // onto the nearest accessible path instead of dropping the whole trip.
   if(k==="position"&&ride>=0&&ride<=3&&p.offset>(v.layer?15.01:24.01)){
    state.position={x:p.x,y:p.y,layer:v.layer};continue;
   }
   if(p.offset<=(k==="mark"?.1:v.layer?15.01:24.01))state[k]={x:v.x,y:v.y,layer:v.layer};
  }
 }
 return state;
}
export function follow211(p,trip,amount){
 const a=trip.path;
 while(trip.step<a.length){
  const v=a[trip.step];
  if(v.layer!==p.layer){
   trip.wait=(trip.wait||0)+amount;
   if(trip.wait<130)return "sail";
   amount=trip.wait-130;trip.wait=0;
   p.x=v.x;p.y=v.y;p.layer=v.layer;trip.step++;continue;
  }
  const d=dist211(p,v);
  if(d>amount){p.x+=(v.x-p.x)*amount/d;p.y+=(v.y-p.y)*amount/d;return "walk";}
  amount-=d;p.x=v.x;p.y=v.y;trip.step++;
 }
 return "done";
}
