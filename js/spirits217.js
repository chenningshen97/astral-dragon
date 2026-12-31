import {TRINKETS} from "./pact218.js";
// Only bond, travel, choices and remaining cooldowns enter a save. Targets,
// skill impacts and navigation belong to one scene, never a different slot.
export const FOUR = [
  {name:"青龙",nick:"听澜",place:"东陆 · 云涧",color:"#70efd5",class:"雷法",move:"青霄引雷",cd:9,
   art:["引雷追击一名敌人","雷光跃向第二个目标","雷链传至第三人，命中减速"],line:"要是你听见空中有水声，那是我踩到了云朵。"},
  {name:"白虎",nick:"照雪",place:"西山 · 霜崖",color:"#a9d7ff",class:"破势",move:"裂风爪",cd:8,
   art:["扑击近敌，削韧 12","裂爪削韧提升至 20","破势一击削韧 30，追击残血敌人"],line:"脚印跟着我走，下一步就该扑啦！"},
  {name:"朱雀",nick:"绯翎",place:"南庭 · 丹霞",color:"#ffaf80",class:"群攻",move:"流火千羽",cd:11,
   art:["扑落火羽，灼击周围 90 步","火圈扩至 124 步","火圈扩至 158 步，留下第二轮余焰"],line:"我捡回来一颗小太阳，给你暖暖手。"},
  {name:"玄武",nick:"沉砚",place:"北海 · 星屿",color:"#c3adff",class:"守护",move:"玄甲归潮",cd:15,
   art:["为露弥抵挡 8% 生命上限的伤害","护盾增至 12%，回复 3% 生命","护盾增至 16%，回复 5% 生命"],line:"慢一点。你歇脚的时候，换我来守夜。"}
];
export const PATHS = [
  ["赤焰狮王","攻破","合击首爪额外削韧 24。","击败 6 只梦魇"],
  ["瑞雪灵兽","庇佑","受击后低于半血，回复 8% 生命，间隔 28 秒。","亲密达到 30"],
  ["寻宝金兽","寻珍","带路找矿，同行每 1800 步拾回 1 枚星矿。","同行 1800 步"]
];
const integer=(n,cap,def=0)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,cap):def;
const real=(n,cap)=>Number.isFinite(n)?Math.max(0,Math.min(n,cap)):0;
export function spiritState(o){
  const gear=TRINKETS.map((_,i)=>!i||o?.gear?.[i]===true);
  const mask=gear.reduce((m,on,i)=>on?m|1<<i:m,0);
  const pack=FOUR.map((_,i)=>{
    const v=o?.pack?.[i];
    return {mood:integer(v?.mood,3,[2,0,3,1][i]),gear:v?.owned===true?integer(v.gear,15)&mask:0,owned:v?.owned===true,xp:v?.owned===true?integer(v?.xp,300):0,skin:integer(v?.skin,2,-1),
      pet:real(v?.pet,35),food:real(v?.food,15),travel:real(v?.travel,270)};
  });
  const active=integer(o?.active,4,-1);
  return {pack,gear,resonance:integer(o?.resonance,100),short:o?.short===true,ward:real(o?.ward,40),active:pack[active]?.owned?active:-1,auto:o?.auto!==false,cd:real(o?.cd,15),
    path:o?.path<3?integer(o.path,2,-1):-1,baby:!!o?.baby,walk:real(o?.walk,1800),found:real(o?.found,1800),
    prey:integer(o?.prey,6),nurse:real(o?.nurse,28)};
}
export const tierOf=v=>v.xp>=180?2:v.xp>=55?1:0;
export const stageArt=v=>v.skin>=0?Math.min(tierOf(v),v.skin):tierOf(v);
export function countSpirits(s){
  let score=0,owned=0,m=s.wander217?.album&255;
  for(const v of s.spirits.pack)if(v.owned){score+=v.xp;owned++;}
  for(;m;m&=m-1)score+=25;
  return {score,owned,need:owned*95};
}
export function pathsOpen(s,i){
  return !!s.spirits && !!s.nian?.wins && (i===0?s.spirits.prey>=6:i===1?s.nian.bond>=30:i===2&&s.spirits.walk>=1800);
}
export const cubClass=s=>pathsOpen(s,s.spirits?.path)?s.spirits.path:-1;
export const cubSkin=s=>s.spirits?.baby?-2:cubClass(s);
export function earn(s,id,xp,g){
  const v=s.spirits.pack[id];
  if(!v?.owned)return;
  const old=tierOf(v);
  v.xp=Math.min(300,v.xp+xp);
  if(old!==tierOf(v)){
    v.skin=-1;
    const line=FOUR[id].nick+" · "+(tierOf(v)===2?"觉醒":"长大了")+"！";
    if(g){g.emit("fx","evolve",g.spirit||g.p,line);g.note(line);g.emit("save");}
    return line;
  }
}
export function spiritAction(s,id,act){
  const q=s.spirits,v=q.pack[id],a=FOUR[id];
  if(act==="baby"&&s.nian.wins){q.baby=!q.baby;return q.baby?"保留幼年模样，能力不变":"已恢复成长外观";}
  if(act==="default"){q.path=-1;q.baby=false;return "恢复年兽本相";}
  if(act==="path"&&pathsOpen(s,id)){q.path=id;q.baby=false;s.nian.follow=true;return PATHS[id][0]+" · 随行";}
  if(!v)return "";
  if(act==="pact"&&!v.owned){
    const {score,need}=countSpirits(s);
    if(score<need)return "";
    v.owned=true;v.gear=1;q.active=id;
    return a.nick+" 轻轻碰了碰你的手心。";
  }
  if(!v.owned)return "";
  if(act==="follow"){q.active=id===q.active?-1:id;return a.nick+(q.active<0?" 回巢歇息":" 加入旅途");}
  if(act==="auto"){q.auto=!q.auto;return q.auto?"遇敌自动出招":"灵技已停用，回到灵兽庭可开启自动施放";}
  if(act==="pet"&&v.pet<=0){v.pet=35;return earn(s,id,5)||a.nick+" 蹭了蹭你的掌心"+(v.xp<300?"　灵契 +5":"");}
  if(act==="feed"&&v.xp<300&&v.food<=0&&s.flowers>(s.stage<3?2:0)){
    s.flowers--;v.food=15;return earn(s,id,15)||a.nick+" 吃掉了一朵铃光花　灵契 +15";
  }
  if(act==="skin"){v.skin=stageArt(v)===0?-1:stageArt(v)-1;return "已切换外观，灵技保留";}
  return "";
}
export function spiritKill(g){
  if(g.arena||g.nian||g.ko||g.trial||g.evoTrial)return;
  const s=g.s,q=s.spirits;
  if(!q)return;
  if(q.active!==-1)earn(s,q.active,8,g);
  if(s.nian?.wins&&s.nian.follow&&q.prey<6&&++q.prey===6)g.note("赤焰狮王已解锁 · 在灵兽庭选择形态");
}
export function careTime(q,dt){
  for(const v of q.pack){
    v.pet=Math.max(0,v.pet-dt);v.food=Math.max(0,v.food-dt);
  }
}
export function advanceTravel(s,dt,d,g=null,mount=-1){
  const q=s.spirits;
  q.ward=Math.max(0,q.ward-dt);q.cd=Math.max(0,q.cd-dt);q.nurse=Math.max(0,q.nurse-dt);
  careTime(q,dt);
  if(!(d>0&&d<16))return; // Never credit a warp.
  if(s.nian?.wins&&s.nian.follow){
    q.walk=Math.min(1800,q.walk+d);
    if(cubClass(s)===2&&(q.found+=d)>=1800){
      q.found-=1800;s.ore++;g?.note("寻宝金兽叼来星矿 ×1");
    }
  }
  // The traveller in the saddle gets the walk credit. A borrowed ride
  // cannot earn a bond, nor can one journey be counted twice.
  const id=q.pack[mount]?.owned?mount:q.active;
  if(id<0)return;
  const v=q.pack[id];
  if((v.travel+=d)>=270){v.travel-=270;earn(s,id,1,g);}
}
export function soothe(g,max){
  const s=g.s,q=s.spirits;
  if(!q||g.nian||g.arena||g.trial||g.evoTrial||!s.nian.follow||q.nurse>0||cubClass(s)!==1||s.hp<=0||s.hp>=max*.5)return;
  const heal=Math.round(max*.08);q.nurse=28;s.hp+=heal;g.emit("fx","heal",g.p,heal);
}
