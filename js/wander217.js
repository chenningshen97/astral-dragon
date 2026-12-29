// A day's wanderings are rolled once per save. Unfinished leads keep both their
// original trail and puzzle seed at dawn, including across reloads.
import {day21} from "./calendar21.js";
import {addGearToBag, rollGear, GEAR_SLOTS} from "./gear.js";
import {grantMaterial} from "./dragon.js";
import {newSeeds} from "./homestead21.js";
import {editions} from "./homeCatalog2.js";
import {cottageAction} from "./cottage.js";
import {stats} from "./story.js";
import {dist211} from "./roads211.js";

// Covers the actor as well as the road marker. The closest door is 78.9
// units away and has a radius of 34, so F never has two competing targets.
export const reach217=43;
export const tracks217=[
 ["南门石桥",698,626,590,652,452,689],
 ["竹溪坡道",361,510,315,448,236,396],
 ["雪岭山口",709,318,795,320,925,346],
 ["王庭长阶",1122,427,1202,356,1255,331],
 ["东溪木桥",916,661,1032,619,1170,532],
 ["长街渡口",1179,825,1107,869,1030,910],
 ["落樱浮桥",614,667,455,662,350,620],
 ["月影汀步",905,663,1050,663,1208,616],
];
export const tales217=[
 ["fox","引路白狐","它等你跟上来，才肯往前走。",3,"#a3eeeb"],
 ["meteor","坠星的尾迹","从灼热的石片追到星矿落点。",2,"#bfc5ff"],
 ["merchant","云游货郎","今天只停一站，三件货物任选一件。",1,"#ffda95"],
 ["dragon","掠影苍龙","跟上龙影，截断三次俯冲。",2,"#ff977d"],
 ["rainbow","阵雨尽头","沿着虹光找回藏在雨后的宝匣。",2,"#ffc5ea"],
 ["camp","松香营地","拾柴、生火，和伙伴分享一顿热饭。",1,"#ffc282"],
 ["ruin","风眠遗迹","循着石上小诗，按顺序点亮古印。",1,"#a1deff"],
 ["rescue","芦苇里的啼声","解开脚上的线，带小鸭去牧场。",1,"#ffe699"],
].map(([kind,name,hint,steps,color],index)=>({kind,name,hint,steps,color,index}));
const advances=(part,message)=>({ok:true,part,message});
const denied=message=>({ok:false,message});
const safe=(v,hi=1e13)=>Number.isSafeInteger(v)&&v>=0&&v<=hi?v:0;
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export function wanderState217(raw,day,seed){
 const data={day,lead:safe(raw?.lead,8),seed:safe(raw?.seed,2147483647)||safe(seed,2147483647)||1+Math.floor(Math.random()*2147483646),album:safe(raw?.album,255),cards:[]};
 const next=random((data.seed^Math.imul(day,196613))>>>0);
 const used=new Set();
 for(const tale of tales217){
  const q=raw?.cards?.[tale.index],born=safe(q?.born,day),step=safe(q?.step,tale.steps);
  const current=safe(raw?.day,day)===day;
  const following=data.lead===tale.index+1&&step<tale.steps&&day-born<=1;
  const retain=born&&(current||following||step>0&&step<tale.steps)&&Number.isInteger(q?.route)&&q.route>=0&&q.route<8&&!used.has(q.route);
  if(retain)used.add(q.route);
  data.cards.push(retain?{route:q.route,born,step}:{route:null,born:day,step:0});
 }
 const pool=tracks217.map((_,i)=>i).filter(i=>!used.has(i));
 for(const q of data.cards)if(q.route===null)q.route=pool.splice(Math.floor(next()*pool.length),1)[0];
 return data;
}
export function drawLots217(s){
 const data=s.wander217=wanderState217(s.wander217,day21(s));
 return tales217.map(tale=>{
  const q=data.cards[tale.index],route=tracks217[q.route],step=Math.min(q.step,tale.steps-1);
  const nonce=random(data.seed^Math.imul(q.born,3257)^Math.imul(q.route,156235))();
  return {...tale,id:"odd"+tale.index,where:route[0],x:route[1+2*step],y:route[2+2*step],
   step:q.step,layer:q.route<6?0:1,born:q.born,route:q.route,nonce:Math.floor(nonce*99991),
   done:q.step>=tale.steps,danger:tale.kind==="dragon",treasure:["meteor","ruin","rainbow","fox"].includes(tale.kind)};
 });
}
export function findInterest217(events,p,r=180){
 let best=null;
 for(const e of events)if(!e.done&&e.layer===p.layer){
  const d=dist211(p,e);
  if(d<=r){r=d;best=e;}
 }
 return best;
}
export const seals217=["月","风","花"];
const poems=[
 ["风起花落，最后水中月。",1,2,0],
 ["月升见花开，风过一枝低。",0,2,1],
 ["花开月满，风铃响彻山巅。",2,0,1],
];
export const verse217=e=>poems[e.nonce%poems.length];
export function wares217(e){
 const slot=GEAR_SLOTS[e.nonce%GEAR_SLOTS.length],piece=editions[Math.floor(e.nonce/11)%editions.length];
 const seed=newSeeds[Math.floor(e.nonce/13)%newSeeds.length];
 return [
  {id:"gear",name:"稀有 · "+slot.label,item:slot,price:50},
  {id:"piece",name:piece.name,item:piece,price:Math.ceil(piece.price*.64)},
  {id:"seed",name:seed.name+"巨种 · 代播",item:seed,price:10}
 ];
}
const cap=(value,delta)=>Math.min(1e14,value+delta);
export function parry217(elapsed,hits=0){
 const gap=1.66-hits*.13,f=(elapsed/gap)%1;
 return {value:f,ready:f>=.56&&f<=.82};
}
// Only the current point can be resolved; stale actions cannot take another
// reward. UI closes and inventory mutations are deliberately separate.
export function resolve217(s,e,actor,action,now=Date.now()){
 const data=s.wander217,q=data?.cards?.[e?.index];
 if(!q||q.step!==e.step||q.route!==e.route||q.born!==e.born||q.step>=e.steps||
   actor.layer!==e.layer||!(dist211(actor,e)<=reach217))return denied("靠近路旁的奇遇，再按 F 调查。");
 if(q.step+1<e.steps){
  if(action!=="trace")return denied("这条线索还没到尽头。");
  q.step++;
  return advances("trace",e.kind==="fox"?"雪白的尾巴又在前方一闪。":"前面还有一处痕迹。");
 }
 let message="";
 switch(e.kind){
  case "fox":
   if(action==="bless"){grantMaterial(s,"starlight",2);message="白狐用鼻尖推来一捧星沙。星辉结晶 ×2";}
   else if(action==="gift"){s.coins=cap(s.coins,46);message="白狐领你找到沉在潭底的旧钱袋。金币 +46";}
   break;
  case "meteor":
   if(action==="split"){s.ore=cap(s.ore,7);message="沿碎纹轻敲，剥出七枚亮晶晶的星矿。星矿 +7";}
   else if(action==="extract"){grantMaterial(s,"starlight",1);message="趁余温抽出一束星光。星辉结晶 ×1";}
   break;
  case "merchant":{
   const sale=wares217(e).find(row=>row.id===action);
   if(!sale)break;
   if(s.coins<sale.price)return denied("差 "+(sale.price-s.coins)+" 金币。货郎今天还在这里。");
   const item=sale.item;
   if(action==="gear"){
    const rolled=rollGear(s,{slot:item.id,rarity:2,forceSet:true});
    const result=addGearToBag(s,rolled);
    message=rolled.name+"已送入"+(result.status==="mailbox"?"溢出信箱":"行囊")+"。";
   }else if(action==="piece"){
    if(s.cottage.owned.includes(item.id))return denied("小屋里已经有这件家具了。");
    s.cottage.owned.push(item.id);message=item.name+"已收入小屋的家具箱。";
   }else{
    const j=s.cottage.plots.indexOf(null);
    if(j<0)return denied("请先在风铃农场留出一块空地。");
    if(!cottageAction(s,"plant:"+j+":"+item.id,now).ok)return denied("没有合适的空地。");
    const p=s.cottage.plots[j];
    if(!p.watered)cottageAction(s,"water:"+j,now);
    p.grade=2;message="已在农场第 "+(j+1)+" 块地种下巨型"+item.name+"，并浇过水。";
   }
   s.coins-=sale.price;message+=" 金币 −"+sale.price;break;
  }
  case "dragon":
   if(action!=="parried")break;
   grantMaterial(s,"moonscale",1);s.ore=cap(s.ore,3);
   message="龙俯下身子，留下一枚鳞片，钻进了云层。月华龙鳞 ×1、星矿 +3";break;
  case "rainbow":
   if(action==="open"){
    const rolled=rollGear(s,{rarity:e.nonce%9===0?3:2});
    const result=addGearToBag(s,rolled);
    message="水滴从匣盖滚下，映出"+(rolled.rarity===3?"史诗":"稀有")+"装备「"+rolled.name+"」。已送入"+(result.status==="mailbox"?"溢出信箱":"行囊")+"。";
   }
   break;
  case "camp":{
   if(action!=="meal"&&action!=="tea")break;
   if(action==="meal"){
    const cooked=cottageAction(s,"cook:jam",now);
    if(!cooked.ok)return denied("熬果酱还需要两份绯星莓。也可以一起喝杯松针茶。");
    message="果酱咕嘟冒泡。小满鼻尖沾了一粒莓籽。绯红药水 +1";
   }else message="小满把暖杯塞回你手里。「明年还来这里看萤火吧。」";
   if(s.hp>0){s.hp=stats(s).max;message+=" · 生命恢复全满";}
   break;
  }
  case "ruin":
   if(action!==verse217(e).slice(1).join(""))return denied("古印又暗了下去。按诗里出现的先后顺序再试一次。");
   s.coins=cap(s.coins,35);grantMaterial(s,"starlight",1);
   message="石壁向两侧打开。你取走了风眠者的秘藏。金币 +35、星辉结晶 ×1";break;
  case "rescue":{
   if(action!=="save"&&action!=="water")break;
   if(action==="water"){s.coins=cap(s.coins,28);message="小鸭追着野鸭群游远了。岸边藏着一枚旧钱袋。金币 +28";break;}
   const duck=s.cottage.acre.herd[3];
   if(!duck.owned){duck.owned=true;message="一双小脚一路跟回了绒草牧场。去看看「"+duck.name+"」吧！";}
   else{duck.love=Math.min(100,duck.love+10);message="你带它去绒草牧场认了新朋友，天亮时，它跟着野鸭群飞走了。"+duck.name+"的好感 +10";}
   break;
  }
 }
 if(!message)return denied("请重新选择。");
 q.step=e.steps;data.album|=1<<e.index;
 if(data.lead===e.index+1)data.lead=0;
 return advances("done",message);
}

export function album217(s){
 let bits=safe(s?.wander217?.album,255),count=0;
 while(bits){count+=bits&1;bits>>>=1;}
 return count;
}
