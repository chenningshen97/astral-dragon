// Snow chalet. Only the furniture, keepsakes and completed visits are persistent.
// Poses, paths, proposed moves, warm food and pet targets never own inventory.
import {day21,sleep21} from "./calendar21.js";
import {cookDish} from "./homeNest218.js";
import {relicNames} from "./winter222.js";
import {terraceAction} from "./terrace.js";
const {abs,max,min,exp,hypot,sin,cos,round,PI}=Math;
const clamp=(n,l,h)=>min(h,max(l,n));
const nat=(n,m,d=0)=>Number.isSafeInteger(n)&&n>=0&&n<=m?n:d;
export const rooms=["暖炉客厅","月眠卧室","蜂蜜厨房","绒绒乐园","星辉藏室"];
export const furniture=[
 // label, width, interaction, short name on tray
 ["星夜绒床",252,"sleep","绒床"],["松石沙发",255,"sit","沙发"],["旅人书桌",177,"read","书桌"],
 ["常青壁炉",243,"fire","壁炉"],["炖汤灶台",215,"cook","灶台"],["绒球小窝",128,"bond","软窝"],
 ["胡桃书柜",184,"read","书柜"],["珍藏展台",176,"relic","展台"],["星图地毯",430,"","地毯"],
 ["丝绒椅",112,"sit","软椅"],["茶点圆桌",183,"tea","圆桌"],["长明灯",104,"lamp","落地灯"],
 ["初雪玉兰",136,"","玉兰"],["紫藤花瓶",140,"","花瓶"],["玩偶小铺",192,"bond","玩偶架"],
 ["极光音乐盒",149,"music","音乐盒"],["星海观赏缸",279,"fish","鱼缸"]
];
export const limit=30;
export const initial=[
 [[6,145,443],[13,236,514],[3,423,452],[11,606,442],[16,1083,456],[12,1370,456],[1,1254,624],[8,758,713],[10,364,664],[9,190,685],[5,1039,720]],
 [[2,309,449],[0,1014,554],[11,808,452],[6,1318,466],[13,1204,565],[5,1152,723],[8,673,718],[9,482,537],[12,162,613]],
 [[12,164,482],[4,405,469],[13,1294,468],[6,1121,445],[10,751,631],[9,572,605],[9,931,614],[5,309,684],[11,1371,715]],
 [[14,201,454],[11,421,442],[1,1132,468],[12,1354,479],[8,749,690],[5,392,633],[5,631,551],[5,863,551],[5,1114,648]],
 [[7,344,456],[7,1144,460],[7,755,492],[11,947,462],[11,537,460],[6,1353,531],[12,172,541],[16,386,710],[8,818,735],[13,1191,710]]
];
export const standNames=[...relicNames,"月下星鳞","远洋回忆","辉日之羽","归航星核","霜龙之晶"];
const acts=["sit","read","sleep","cook"];
export const keepsakes=s=>(s.snow222?.relics||0)|(s.isles?.delivered?256:0)|(s.sky?.battle?.tide?.wins?512:0)|
 (s.sky?.battle?.sun?.wins?1024:0)|(s.wyrm221?.wins?2048:0)|(s.frost222?.wins?4096:0);
export function allowedDen(items,id,x,y,ignore=-1){
 if(!Number.isInteger(id)||!furniture[id])return "请选择家具";
 const w=furniture[id][1];
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<34+w*.46||x>1502-w*.46||y<405||y>785||(id===8&&y<595))return "请安放在木地板上";
 if(abs(x-768)<88+w*.41&&y>735)return "给庭院门留一条路吧";
 if(ignore<0&&items.length>=limit)return "房间满了，先收起一件家具";
 for(let i=0;i<items.length;i++)if(i!==ignore){
  const o=items[i];
  if(o[0]===8||id===8){
   if(o[0]===id&&hypot(o[1]-x,o[2]-y)<192)return "地毯靠得太近了";
  }else if(abs(o[1]-x)<(w+furniture[o[0]][1])*.38&&abs(o[2]-y)<69)return "这里有家具，稍微挪开一点吧";
 }
 return "";
}
function roomItems(raw,i){
 if(!Array.isArray(raw))return initial[i].map(([k,x,y])=>[k,x,y,0,-1]);
 const a=[];
 for(const o of raw.slice(0,limit)){
  if(!Array.isArray(o)||!Number.isSafeInteger(o[1])||!Number.isSafeInteger(o[2])||allowedDen(a,o[0],o[1],o[2]))continue;
  a.push([o[0],o[1],o[2],nat(o[3],7),o[0]===7?nat(o[4],standNames.length-1,-1):-1]);
 }
 return a;
}
export function denState(raw){
 return {
  inside:raw?.inside===true,room:nat(raw?.room,4),rooms:rooms.map((_,i)=>roomItems(raw?.rooms?.[i],i)),
  bedtime:nat(raw?.bedtime,1e8),soup:nat(raw?.soup,1e8),chapters:nat(raw?.chapters,1e8),
  music:raw?.music===true,lamp:raw?.lamp!==false,foxLove:nat(raw?.foxLove,100),
  bond:nat(raw?.bond,31),cooked:nat(raw?.cooked,1e8)
 };
}
export function placeDen(s,ghost,i=-1,remove=false){
 const den=s.den222,a=den.rooms[den.room];
 if(!ghost||!Number.isInteger(i)||(i!==-1&&!a[i]))return "请先选中家具";
 if(remove){if(i<0)return "请先点选一件已有家具";a.splice(i,1);return "";}
 const [id,x,y,r]=ghost;
 if(id===15&&!s.snow222?.shop)return "先去雪原找旅行商人换取音乐盒";
 const err=allowedDen(a,id,round(x),round(y),i);
 if(err)return err;
 a[i<0?a.length:i]=[id,round(x),round(y),nat(r,7),i<0?-1:a[i][4]];
 return "";
}
export function exhibit(s,i,id){
 const d=s.den222,o=d.rooms[d.room][i];
 if(!o||o[0]!==7||!Number.isInteger(id)||id< -1||id>=standNames.length||(id>=0&&!(keepsakes(s)&1<<id)))return false;
 if(id>=0)for(const list of d.rooms)for(const other of list)if(other[0]===7&&other[4]===id)other[4]=-1;
 o[4]=id;return true;
}
export function meal(s,k){
 if(k===4){
  const d=s.den222,day=day21(s);
  if(d.soup===day)return {ok:false,msg:"今日份已经喝完啦，明天再来吧"};
  d.soup=day;d.cooked++;
  for(const p of s.nursery221.pack){p.hunger=min(100,p.hunger+24);p.love=min(100,p.love+3);}
  return {ok:true,msg:s.nursery221.pack.length?"暖雪奶汤 · 全家饱腹 +24　亲密 +3":"一碗暖雪奶汤，喝完指尖也暖了。"};
 }
 const result=cookDish(s,k);if(result.ok)s.den222.cooked++;return result;
}
export function fishAction(s,id,now=Date.now()){
 if(!Number.isInteger(id)||id<0||id>5)return {ok:false,msg:"请选择一种鱼"};
 const a=s.life.terrace.tank;
 return terraceAction(s,id===5?"feed":(a.includes(id)?"take:":"stock:")+id,now);
}
export function denPose(s,act){
 const d=s.den222;
 if(act==="wake"){
  if(d.bedtime!==day21(s)){
   sleep21(s);d.bedtime=day21(s);
   for(const p of s.nursery221.pack)p.clean=min(100,p.clean+10);
   return "天亮了，小家伙们也梳洗好了。";
  }
  return "你打了一个香甜的盹。";
 }
 if(act==="music"){d.music=!d.music;return d.music?"玻璃星星在盒子里打着转。":"合上音乐盒，听见窗外飘雪的声音。";}
 if(act==="lamp"){d.lamp=!d.lamp;return d.lamp?"暖光落在你身旁。":"夜灯熄灭了。";}
 if(act==="read"){
  const pages=["雾起的时候，握紧铃铛，就知道回家的路。","霜龙把最后一片雪，夹在小女孩的书里。","那首没有人记得的歌，被一窝小狐狸学会了。"];
  return "第 "+(d.chapters+1)+" 页　"+pages[d.chapters++%pages.length];
 }
 return acts.includes(act)?"按 F 或方向键起身":"";
}
export const natures=["黏人","贪吃","高冷","调皮","胆小"];
export const nature=p=>Number.isInteger(p.trait)?p.trait:p.mood;
export const gestures=["绕肩呢喃","膝上好梦","炉边温羽","星甲依偎"];
export const gesture=p=>p.frost?"霜糖相拥":gestures[p.id];
export function embrace(s,index){
 const a=s.nursery221,p=a.pack[index];if(!p||p.love<45)return false;
 a.picked=index;
 s.den222.bond|=1<<(p.frost?4:p.id);
 return true;
}
export function familiar(s,i){
 const d=s.den222;
 if(i===-1&&s.snow222?.rescued){
  d.foxLove=min(100,d.foxLove+4);
  return "雪团蹭了蹭你的掌心　♡ "+d.foxLove;
 }
 const p=s.nursery221.pack[i];if(!p)return "";
 s.nursery221.picked=i;
 if(p.love<45)return "先陪它玩一会儿吧。亲密 45 解锁专属动作。";
 return gesture(p);
}
// A cub owns its steering, chosen activity and lift on the sofa. No per-tick
// allocations or particles outside the existing emitter pool.
export function cubActor(p,idx,x,y){
 return {idx,p,x,y,run:false,face:1,act:"",sleep:false,height:0,jump:0,vx:0,vy:0,stride:0,age:0,joy:0,cycle:0,homeX:x,homeY:y,ballX:0,ballY:0};
}
export function populateDen(w){
 w.cubs=[];
 const a=w.a;
 for(let i=0;i<a.pack.length;i++){
  if(i>=7&&i!==a.picked)continue;
  const k=w.cubs.length;
  w.cubs.push(cubActor(a.pack[i],i,402+(k%4)*247,490+Math.floor(k/4)*178));
 }
 if(w.s.snow222?.rescued)w.cubs.push(cubActor({fox:true,serial:365,love:w.s.den222.foxLove,stage:0,mood:0},-1,1049,615));
}
function feature(list,id,start=0){
 const n=list.length;
 for(let j=0;j<n;j++){const o=list[(j+start)%n];if(o[0]===id)return o;}
 return null;
}
export function stepCub(w,o,k,h,inside){
 const p=w.p,t=w.t,n=w.cubs.length,m=nature(o.p),weather=w.watch.weather,wet=!inside&&(weather==="rain"||weather==="storm");
 const list=inside?w.s.den222.rooms[w.s.den222.room]:w.items;
 const key=n>1?(k^1)%n:k,side=(k&1)?1:-1;
 const buddy=w.cubs[key],j=o.p.serial;
 o.age+=h;o.joy=max(0,o.joy-h);
 const cycle=(o.age+j*5.1)%31,pairAge=(o.age+min(j,buddy?.p.serial??j)*5.1)%31;
 const early=o.age<3.1,loves=o.p.love>=45,bedtime=inside&&w.den?.pose?.kind==="sleep";
 let x=o.homeX,y=o.homeY,speed=133,act="wander",lift=0;
 if(w.target?.o===o){act="wait";x=o.x;y=o.y;}
 else if(wet){
  const shelter=feature(list,0);
  act="shelter";x=(shelter?.[1]??277)+side*(55+31*(k>>1));y=(shelter?.[2]??492)+21+35*(k%3);
 }else if(!bedtime&&(early&&(w.homecoming||loves||m===0||o.p.fox)||m===0&&cycle<9||o.joy>0)){
  act="greet";x=p.x+side*(78+31*(k>>1));y=p.y+24+32*(k%3);speed=289;
 }else if(inside&&!bedtime&&cycle>22&&feature(list,1)&&k%2===0){
  const sofa=feature(list,1);act="sofa";x=sofa[1]+side*42;y=sofa[2]-12;lift=57;
 }else if(cycle>26||w.watch.night&&!inside&&cycle>14||bedtime){
  const bed=inside&&feature(list,5,k*3);
  act="nap";x=bed?bed[1]+side*min(43,12*k):o.homeX;y=bed?bed[2]-11:o.homeY;lift=bed?3:0;
 }else if(m===4&&hypot(p.x-o.x,p.y-o.y)<154&&p.run){
  act="shy";x=o.x+(o.x>p.x?111:-111);y=o.y-56;speed=152;
 }else if(pairAge>11&&pairAge<=18&&n>1){
  const v=t*1.7+(k%2)*1.05+(k>>1)*PI*.59;
  act="chase";x=688+158*sin(v)+cos(t*.54)*71;y=600+73*cos(v)+22*(k>>1);speed=182+min(55,hypot(o.x-buddy.x,o.y-buddy.y)/2);
 }else if(inside&&m===1&&feature(list,4)){
  const stove=feature(list,4);act="snack";x=stove[1]+side*119;y=stove[2]+37+11*sin(2*t);
 }else if(inside&&cycle<8&&feature(list,5)){
  const bed=feature(list,5,k*3);act="nap";x=bed[1]+side*min(34,k*6);y=bed[2]-6;lift=6;
 }else if((m===3||cycle<7)&&!inside){
  if(weather==="snow"||w.watch.night){
   act="pounce";x=765+336*cos(t*1.48+j);y=605+109*sin(t*2+k);o.ballX=x;o.ballY=y;
  }else{
   act="chase";x=875+sin(t*.82+(k%4)*4.15)*493;y=568+cos(t*1.93+(k%4)*7)*92;
  }
  speed=211;
 }else{
  x=495+177*(k%4)+93*sin(.69*t+j);y=509+144*(k%2)+58*cos(.86*t+j);speed=m===2?59:m===4?73:109;
 }
 if(act!==o.act){o.act=act;o.cycle=0;}else o.cycle+=h;
 let dx=clamp(x,96,1438)-o.x,dy=clamp(y,405,781)-o.y;
 const l=hypot(dx,dy),near=l<22,amount=min(5.2,speed/max(l,.1)),ease=1-exp(-h*11);
 o.vx+=(dx*amount-o.vx)*ease;o.vy+=(dy*amount-o.vy)*ease;
 o.x+=o.vx*h;o.y+=o.vy*h;
 const mag=hypot(o.vx,o.vy);
 o.run=mag>13;o.stride+=mag*h*.06;
 if(abs(o.vx)>12)o.face=o.vx<0?-1:1;else if(near&&act==="greet")o.face=p.x>o.x?1:-1;
 o.sleep=near&&(act==="nap"||act==="sofa"&&o.cycle>2.8);
 if(lift>35&&l<62&&o.height<1&&o.jump<=0)o.jump=.44;
 o.height+=(lift*(l<62?1:0)-o.height)*(1-exp(-h*9));
 o.jump=max(0,o.jump-h);
}
