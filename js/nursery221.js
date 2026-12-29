// A slot owns its eggs, offspring and bonds. The expedition roster in
// spirits217 is deliberately independent. A trial ride never consumes an egg.
const {min,max,floor}=Math;
const int=(n,top,def=0)=>Number.isSafeInteger(n)&&n>=0&&n<=top?n:def;
export const species=["青龙","白虎","朱雀","玄武"];
export const temper=["爱撒娇","小馋猫","爱干净","探险家"];
export const talents=["逐风","灵巧","坚韧","共鸣"];
export const grades=["初星","银月","流光","天佑"];
export const growth=["幼年","成长","成年","觉醒"],goals=[0,24,68,142];
export const cares=["抱抱","喂食","洗澡","训练","抚摸"];
export const rare=["白金青龙","月影白虎","暗焰朱雀","冰晶玄武"];
const calls=[
 ["团雨","芽芽","青黛","听风"],["奶糕","小满","雪团","星砂"],
 ["圆圆","灯盏","红豆","朝朝"],["水泡","乌米","沉香","小川"]
];
export const stage=x=>x>=142?3:x>=68?2:x>=24?1:0;
export const breedCost=4;
export const maxCubs=32;
export function nurseryState(raw){
 const eggs=Array.from({length:16},(_,i)=>int(raw?.eggs?.[i],9999999));
 if(!Array.isArray(raw?.eggs))eggs[5]=1;
 const pack=[];
 if(Array.isArray(raw?.pack))for(const p of raw.pack){
  if(!p||int(p.id,3,-1)<0||pack.length>=maxCubs)continue;
  const xp=int(p.xp,142),id=p.id;
  pack.push({id,quality:int(p.quality,3),mood:int(p.mood,3),trait:int(p.trait,4,int(p.mood,3)),frost:id===0&&p.frost===true,talent:int(p.talent,3),shiny:p.shiny===true,
   xp,stage:stage(xp),love:int(p.love,100),serial:int(p.serial,1e9,pack.length+1),
   party:int(p.party,1e8),keeps:int(p.keeps,63),
   hunger:int(p.hunger,100,55),clean:int(p.clean,100,75),last:int(p.last,4,-1),care:int(p.care,9999)});
 }
 const able=k=>pack[k]?.stage>=2?k:-1;
 const incubating=int(raw?.incubating,16,-1);
 return {pack,eggs,incubating,heat:incubating<0?0:int(raw?.heat,100),warm:int(raw?.warm,180),
  next:int(raw?.next,1e9,pack.length+1)||1,rest:int(raw?.rest,7200),picked:int(raw?.picked,pack.length-1,pack.length?0:-1),
  ride:able(int(raw?.ride,pack.length-1,-1)),battle:able(int(raw?.battle,pack.length-1,-1)),
  lineage:incubating<0?-1:int(raw?.lineage,3,-1),
  timer:int(raw?.timer,239),loveDay:int(raw?.loveDay,1e8),raised:int(raw?.raised,1e9),births:int(raw?.births,1e9)};
}
export const nickname=p=>(p.fox?"雪团":p.frost?"霜糖":calls[p.id][p.mood])+(!p.fox&&p.serial>4?" · "+p.serial:"");
export const cubName=p=>p.frost?"月冰龙":p.shiny?rare[p.id]:species[p.id];
export function grantEgg(s,id,quality=0){
 if(int(id,3,-1)<0||int(quality,3,-1)<0)return "";
 const a=s.nursery221??=nurseryState();
 a.eggs[id*4+quality]=min(9999999,a.eggs[id*4+quality]+1);
 return grades[quality]+" · "+species[id]+"蛋 ×1";
}
export function activeBeast(s,id){
 const a=s?.nursery221,p=a?.pack?.[a.ride];
 return p&&p.id===id&&p.stage>=2?p:null;
}
export function battleCub(s){
 const a=s?.nursery221,p=a?.pack?.[a.battle];
 return p&&p.stage>=2?p:null;
}
export function assign(s,index,slot){
 const a=s.nursery221,p=a.pack[index];
 if(!p||p.stage<2||slot!=="ride"&&slot!=="battle")return "";
 const on=a[slot]!==index;
 a[slot]=on?index:-1;
 if(slot==="ride"&&on&&s.sea)s.sea.ride=p.id;
 return nickname(p)+(on?(slot==="ride"?"已备鞍 · 回到群岛即可骑乘":"加入地面战斗援护"):"回到了草地");
}
export function incubate(s,i){
 const a=s.nursery221;
 if(a.incubating!==-1||!Number.isInteger(i)||(i===16?!(s.frost222?.eggs>0):!a.eggs[i])||a.pack.length>=maxCubs)return false;
 a.incubating=i;if(i===16)s.frost222.eggs--;else a.eggs[i]--;a.heat=a.timer=a.warm=0;a.lineage=-1;return true;
}
export function warmEgg(a){
 if(a.incubating<0||a.heat===100||a.warm)return false;
 a.heat=min(100,a.heat+17);a.warm=168;return true;
}
export function nurseryStep(a){
 if(a.warm)a.warm--;
 if(a.rest)a.rest--;
 if(a.incubating<0||a.heat>=100)return;
 if(++a.timer>=36){a.heat++;a.timer=0;}
}
export function hatch(a,rng=Math.random){
 if(a.incubating<0||a.heat<100||a.pack.length>=maxCubs)return null;
 const i=a.incubating,frost=i===16,id=frost?0:i>>2,quality=frost?3:i%4;
 const p={id,quality,mood:floor(rng()*4),talent:a.lineage>=0?a.lineage:floor(rng()*4),
  keeps:0,party:0,
  shiny:frost||rng()<(1+quality*2)/400,frost,trait:floor(rng()*5),serial:a.next++,xp:0,stage:0,love:0,hunger:52,clean:78,last:-1,care:0};
 a.picked=a.pack.length;a.pack.push(p);a.births++;a.incubating=-1;a.lineage=-1;a.heat=a.warm=a.timer=0;
 return p;
}
// Pair two grown spirits. The chick gets one parent's species and the
// other parent's talent, leaving both parents in the household.
export function pair(s,i,j,rng=Math.random){
 const a=s.nursery221,m=a.pack[i],n=a.pack[j];
 if(!m||!n||m===n||m.stage<2||n.stage<2||a.rest||a.incubating>=0||a.pack.length>=maxCubs||s.isles.tokens<breedCost)return false;
 const first=rng()<.5;
 a.incubating=(first?m:n).id*4+min(3,floor((m.quality+n.quality+1)/2)+(rng()<.24?1:0));
 a.lineage=(first?n:m).talent;
 s.isles.tokens-=breedCost;a.heat=a.warm=a.timer=0;a.rest=7200;
 return true;
}
export function tend(s,i,k){
 const a=s.nursery221,p=a.pack[i];
 if(!p||int(k,4,-1)<0)return "";
 if(p.last===k)return "换个玩法吧，试试"+cares[(k+1)%5];
 if(k===3&&p.hunger<16)return "肚子咕咕叫，先喂点东西吧";
 if(k===3&&p.clean<12)return "爪子沾满了泥，先洗个澡吧";
 const fav=k===p.mood,prev=p.stage;
 if(k===0||k===2)p.keeps|=k===0?1:32;
 p.hunger=k===1?100:max(0,p.hunger-(k===3?24:5));
 p.clean=k===2?100:max(0,p.clean-(k===3?27:4));
 p.love=min(100,p.love+(fav?9:5));p.last=k;p.care=min(9999,p.care+1);
 const xp=min(142-p.xp,(fav?10:k===3?9:6)+(p.hunger>=45&&p.clean>=45?2:0));
 p.xp+=xp;p.stage=stage(p.xp);
 if(p.stage!==prev){
  if(p.stage===2)a.raised++;
  return nickname(p)+" · "+growth[p.stage]+"！"+(p.stage===2?" 现在可以备鞍和出战":"");
 }
 return (fav?"最喜欢的":"")+cares[k]+(xp?"　成长 +"+xp:"　♥ "+p.love);
}
export function sanctuary(a,i){
 if(!a.pack[i]||a.ride===i||a.battle===i)return false;
 a.pack.splice(i,1);
 for(const k of ["picked","ride","battle"])if(a[k]>i)a[k]--;
 if(a.picked>=a.pack.length)a.picked=a.pack.length-1;
 return true;
}
