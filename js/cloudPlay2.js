import {cloudProc} from "./cloudCompanion217.js";
import {watch,secretReady,landmarks,worldEvent,eventStamp,PETS,shops,SKY_NAMES} from "./sky2.js";
import {stats} from "./story.js";
import {startDuel} from "./duel2.js";
import {weatherAt} from "./weather.js";

export const errands=["驱散三只异兽","护送小药师","寻回古物"];
export const actions=["并肩歇脚","递上糖糕","抱抱","打个滚","摸摸头","抛高高","打盹","梳理鬃毛","举爪相庆"];
export const gifts=["桂花酿","紫苏露","星铁锭","听一段旧事"];
export const prices=[28,36,90,0];
export const patrons=["温一壶酒吧。每一盏灯熄灭前，都会有人回来。","她托我捎句话，雾深时，记得靠着月亮那边走。","剑烧红时别急着淬水。再等一声，听它唱。","我祖母说，钟响十二下以后，就换小孩子替大人守岁。"];
export function unlocked(s,i){
 const a=s.sky,j=[1,3,5,6].indexOf(i);
 return a.saga.album>0||j>=0&&a.saga.bond[j]>=80||a.saga.chapter>=i;
}
export function inside(g,i){
 if(g.room2||g.duel||g.inCombat()||i<0||i>3||g.s.zone<7)return false;
 const o=(sky,label,x,y)=>({id:"indoors"+sky,sky,label,x,y,sub:i,sprite:-13,size:79});
 g.room2={i,x:g.p.x,y:g.p.y,mobs:g.mobs,objects:[o("counter",shops[i],805,354),o("leave","回到街上",771,829)]};
 g.s.sky.visits[i]++;
 g.mobs=[];g.shots=[];g.visit2=null;
 g.stop();Object.assign(g.p,{x:769,y:588,vx:0,vy:0});g.refresh();g.save();
 return true;
}
export function outside(g){
 const r=g.room2;if(!r)return;
 g.room2=null;g.mobs=r.mobs;g.shots=[];g.visit2=null;g.stop();
 Object.assign(g.p,{x:r.x,y:r.y,vx:0,vy:0});g.refresh();
}
export function buy(g,i){
 const s=g.s;
 if(i!==g.room2?.i)return;
 if(s.coins<prices[i])return "星币不足";
 if(i===3)return ["小的时候，露弥的铃铛总是先响，脚步声才跟上。","每逢落雪，旧钟楼的瓦檐下会藏起一只白狐狸。","钟声也有影子。回到来路上，再按一次回响试试。"][s.sky.visits[i]%3];
 s.coins-=prices[i];s.sky.cash+=prices[i];
 if(!i)s.hp=stats(s).max;
 if(i===1)s.potions+=2;
 if(i===2)s.ore+=6;
 g.save();return ["恢复了全部生命","药水 +2","星矿 +6"][i];
}
export function contract(s,k){
 const a=s.sky;
 if(k===-1){a.contract=-1;return;}
 if(a.contract!==-1||!Number.isInteger(k)||k<0||k>2)return;
 a.contract=k;
 a.kills=a.battle.kills;
 a.destination=((Math.max(7,s.zone)-7)+1+a.jobs[k]%5)%6;
}
export function jobHint(s){
 const a=s.sky,i=a.contract;
 return i===-1?"挑选一份公会委托":errands[i]+" · "+(!i?"击败 "+Math.min(3,a.battle.kills-a.kills)+" / 3":SKY_NAMES[a.destination]+(i===1?"东南出口":"的遗珍或密藏"));
}
export function finishJob(g,tag){
 const s=g.s,a=s.sky,i=a.contract;
 if(i<0||(!i&&a.battle.kills-a.kills<3)||(i>0&&a.destination!==s.zone-7))return false;
 if(i===1&&tag!=="escort"||i===2&&!["chest","secret","gather"].includes(tag))return false;
 a.contract=-1;a.jobs[i]++;a.battle.ink+=2;g.reward(80,160);g.refresh();
 g.note("委托交付 · 经验 80　星币 160　星墨 2");return true;
}
export function collect(g,key){
 const s=g.s,a=s.sky,i=s.zone-7;
 if(i<0||i>5||g.room2||g.duel)return;
 let message;
 if(key==="chest"||key==="secret"){
  const hidden=key==="secret",bit=hidden?4:1;
  if(a.find[i]&bit)return;
  if(hidden&&!secretReady(s))return "天时未到，在小屋里歇息可以改变天色";
  a.find[i]|=bit;a.goods[i]++;a.journal++;
  g.reward(hidden?130:50,hidden?160:65);
  if(hidden)g.grantGear({minRarity:3,forceSet:true});
  message="收藏 · "+landmarks[i]+(hidden?"　与秘藏装备":"");
 }else if(key==="gather"){
  if(a.harvest[i]===watch(s))return;
  a.harvest[i]=watch(s);a.find[i]|=2;
  const n=a.pet===4?2:1;a.goods[i]+=n;s.ore+=n*2;
  if(n===2)cloudProc(g);
  message=landmarks[i]+" × "+n;
 }else if(key==="event"){
  if(a.eventAt[i]===eventStamp(s))return;
  const e=worldEvent(s);
  if(e===1&&!startDuel(g,"hunt",i))return;
  if(e===2&&s.coins<40)return "商队售卖星墨 3 份，需 40 星币";
  a.ev[e]++;a.eventAt[i]=eventStamp(s);
  if(!e){s.ore+=12;a.battle.ink+=2;}
  if(e===2){s.coins-=40;a.battle.ink+=3;}
  message=["陨星坠地 · 星矿 12　星墨 2","兽潮来袭","宝藏商队 · 购入星墨 3"][e];
 }else if(key==="tame"){
  if(a.tame[i]>=3){a.pet=i;message=PETS[i]+"加入队伍";}
  else{
   if(a.met[i]===watch(s))return "它还在消化食物，下一刻钟再来吧";
   if(s.coins<10)return "准备一份点心需要 10 星币";
   a.met[i]=watch(s);a.tame[i]++;s.coins-=10;
   message=PETS[i]+" · 亲近 "+a.tame[i]+" / 3";
   if(a.tame[i]===3){a.pet=i;a.find[i]|=16;message=PETS[i]+"愿意跟你回家了";}
  }
 }else if(key!=="escort")return;
 const done=finishJob(g,key);
 g.refresh();g.save();g.emit("fx","bellCall",g.p);
 return done?null:message;
}
export function companionPose(g,i){
 const s=g.s,a=s.sky;
 if(!s.nian.wins||g.inCombat()||g.p.flying||g.p.mounted||g.duel||!Number.isInteger(i)||i<0||i>9)return false;
 g.stop();g.visit2??={x:g.p.x,y:g.p.y,u:g.p.x,v:g.p.y,time:0,petTime:0,quiet:0};
 const v=g.visit2;v.pose=4;v.motion=i;v.snow=i===9||weatherAt(s).weather==="snow";
 if(a.cared!==1+Math.floor(s.clock/15)){
  a.cared=1+Math.floor(s.clock/15);a.care++;s.nian.bond=Math.min(90,s.nian.bond+3);
  g.note("一起长大 · 亲密 +3");g.save();
 }
 return true;
}
