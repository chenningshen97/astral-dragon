// Challenge state belongs to the disposable sparring arena. The only shared
// data is a validated local preference, never a score, unlock or save field.
import {WEAPONS} from "./arsenal.js";
import {label} from "./cloud2.js";
import {FIXED_DT} from "./perf.js";
import {setupPost242} from "./post242.js";

export const tiers250=[
 {name:"初鸣",hp:.76,dmg:.60,pace:1.12},
 {name:"追风",hp:1,dmg:.84,pace:1},
 {name:"极夜",hp:1.34,dmg:1.04,pace:.91},
 {name:"天穹",hp:1.78,dmg:1.23,pace:.83}
];
const quests=[
 ["追剑","UJJJJJJ",[1,3,4,6]],
 ["连舞","UJIJ",[2,4,8,12]],
 ["雷击","LOJJ",[2,4,6,8]],
 ["不同法术","UIO",[1,2,3,3]],
 ["镜返","III",[1,1,2,3]],
 ["连续重斩","LLL",[1,2,2,3]]
];
const trialModes=["arts","squad","rush"];
const area=["dummy","elite","boss"];
const names=["专武试炼","围猎战","首领连战"];
const hunt=["镜渊星影","噬音星龙","星龙与护卫"];
const storage="bellvale.dojo.250";
function preference(){
 try{
  const a=JSON.parse(globalThis.localStorage?.getItem(storage)||"null");
  if(a&&trialModes.includes(a.mode)&&Number.isInteger(a.tier)&&tiers250[a.tier]&&
    Number.isInteger(a.weapon)&&WEAPONS[a.weapon])return a;
 }catch{}
 return null;
}
function scale(m,tier,k=1){
 const a=tiers250[tier];
 m.drill250=true;
 m.dragon250=m.type===3;
 m.pack250=m.type<7&&!m.dragon250;
 m.hp=m.max=Math.max(1,Math.round(m.max*a.hp*k));
 m.dmg=Math.max(1,Math.round(m.dmg*a.dmg));
 m.cadence=Math.max(.6,(m.cadence||1)*a.pace);
 m.speed/=Math.sqrt(a.pace);
 m.cool=1.35;
}
function spawnSquad(g,tier){
 const p=g.p;
 // Fix the affix so the same challenge never draws a different group. The elite wolf remains
 // launchable even on the highest tier, with room to practice a long weave.
 g.mobs.pop();
 g.spawn(4,p.x+150,p.y-35,{mode:"arena",affixes:["frenzy"]});
 g.spawn(6,p.x-216,p.y-129,{mode:"arena",noMutate:true});
 g.spawn(1,p.x+176,p.y+72,{mode:"arena",noMutate:true});
 for(const m of g.mobs){
  scale(m,tier,m.type===4?3.2:1);
  if(m.type===1)m.blinkCool=.72;
 }
}
function spawnRound(g,t){
 const a=g.arena,p=g.p;
 a.interval=0;
 if(t.index){
  // Preserve arena damage totals, best combo, and elapsed time while
  // clearing old hitboxes, targeting and casts at every round boundary.
  g.resetArenaPosition();g.s.hp=t.life;g.p.energy=100;
 }
 g.mobs.length=0;
 const b=g.spawn(t.index?3:8,p.x,p.y-175,{mode:"arena",noMutate:true});
 scale(b,t.level,.82+t.index*.1);
 if(t.index===2){
  b.challenge=true;
  const guard=g.spawn(5,p.x+145,p.y-62,{mode:"arena",noMutate:true});
  scale(guard,t.level);
 }
 g.note("首领连战　"+(t.index+1)+" / 3　·　"+hunt[t.index]);
}
export class Trial250 {
 constructor(){
  this.saved=preference();
  this.tier=this.saved?.tier??0;
  this.cancel();
 }
 cancel(){this.mode="";this.index=this.progress=this.goal=this.settle=0;this.advanced=false;}
 retry(g,d){
  return this.begin(g,d,this.mode,this.weapon);
 }
 begin(g,d,mode,weapon=d.form){
  const i=trialModes.indexOf(mode);
  if(i<0||!g.setArenaMode(area[i]))return false;
  d.loop=d.unlimited=d.slow=false;
  if(g.p.ars.weapon!==weapon)g.command("weapon"+weapon);
  d.reset(g,true);
  if(g.p.ars.weapon!==weapon){g.note("收招后再切换试炼武器");return true;}
  d.expanded=true;d.page="trial";
  this.mode=mode;this.weapon=weapon;this.level=this.tier;
  this.life=g.s.hp;
  this.goal=i===0?quests[weapon][2][this.level]:i===1?4:3;
  this.needArt=i===0&&this.level===3&&weapon!==1;
  if(i===0){
   const m=g.mobs[0];
   if(weapon===2)setupPost242(m,"aerial");
   if(weapon===4){setupPost242(m,"sentry");m.watch242.flurry=true;}
   d.dance=weapon===1;
   g.note(WEAPONS[weapon].name+" · "+quests[weapon][0]+" × "+this.goal);
  }else if(i===1)spawnSquad(g,this.level);
  else spawnRound(g,this);
  this.saved={mode,weapon,tier:this.tier};
  try{globalThis.localStorage?.setItem(storage,JSON.stringify(this.saved));}catch{}
  return true;
 }
 action(g,d,op){
  if(op==="last250"){
   return this.saved?this.begin(g,d,this.saved.mode,this.saved.weapon):false;
  }
  if(/^tier[0-3]$/.test(op)){this.tier=+op[4];return true;}
  if(trialModes.includes(op))return this.begin(g,d,op);
  return false;
 }
 step(g,d){
  if(!this.mode)return;
  const a=g.arena;
  if(d.unlimited||d.demo||a.mode!==area[trialModes.indexOf(this.mode)]||
    this.mode==="arts"&&g.p.ars.weapon!==this.weapon){
   this.cancel();
   g.note("试炼中止 · 已转为自由练习");
   return;
  }
  if(this.mode==="arts"){
   this.progress=g.flow241.extreme.stats[this.weapon].peak;
   // Mastery is measured by the actual mechanic, never keyboard count.
   if(this.progress>=this.goal&&d.hits>0&&(!this.needArt||this.advanced)){
    // Let the finishing strike and its follow-up land before showing results.
    this.settle+=FIXED_DT;
    if(this.settle>=1.1)g.finishArena(true);
   }
   return;
  }
  if(this.mode==="squad")this.progress=a.count;
  if(g.mobs.length||!a.interval||a.interval>FIXED_DT||g.p.enhanced&&g.p.pulse>0)return;
  if(this.mode==="rush"){
   this.progress=++this.index;
   if(this.index<3){spawnRound(g,this);return;}
  }
  g.finishArena(true);
 }
 title(won){
  if(!this.mode)return "";
  const what=this.mode==="arts"?WEAPONS[this.weapon].name+" · "+quests[this.weapon][0]:names[trialModes.indexOf(this.mode)];
  return tiers250[this.level].name+" · "+what+"　"+(won?"通过":this.progress+" / "+this.goal);
 }
}

export function panel250(control){
 return '<div class="dj-trial" hidden><div class="dj-tiers">'+tiers250.map((a,i)=>
  control("tier"+i,a.name,"敌方生命 × "+a.hp+"　伤害 × "+a.dmg)).join("")+'</div>'+
  '<div class="dj-quest"><b></b><meter min="0" max="1" value="0"></meter><span></span></div>'+
  '<div class="dj-start">'+trialModes.map((m,i)=>control(m,names[i],[
   "当前武器的专属考核，切换武器将退出考核","治疗法师、晶甲守卫、幽灵与精英狼协作迎敌","镜渊星影、噬音星龙、星龙与护卫，场间回满生命"
  ][i])).join("")+'</div>'+control("last250","再练上次","自动记住在这台设备上启动的试炼、武器和档位")+'</div>';
}
const put=(el,v)=>{if(el.textContent!==v)el.textContent=v;};
export function sync250(ui,g,d,active){
 const t=d.trial250,b=ui.buttons,a=t.mode;
 for(let i=0;i<4;i++)active(b["tier"+i],t.tier===i);
 for(const id of trialModes)active(b[id],a===id);
 const slot=t.saved;
 if(ui.trialRef===t&&ui.trialSettled===!!t.settle&&ui.trialMode===a&&ui.trialTier===t.tier&&ui.trialLevel===t.level&&
   ui.trialProgress===t.progress&&ui.trialAdvanced===t.advanced&&ui.trialForm===d.form&&
   ui.trialSlot===slot&&ui.trialMap===g.s.sky.keymap)return;
 ui.trialRef=t;ui.trialSettled=!!t.settle;ui.trialMode=a;ui.trialTier=t.tier;ui.trialLevel=t.level;
 ui.trialProgress=t.progress;ui.trialAdvanced=t.advanced;ui.trialForm=d.form;
 ui.trialSlot=slot;ui.trialMap=g.s.sky.keymap;
 const box=ui.trial.children[1].children;
 const n=a?t.level:t.tier,w=a==="arts"?t.weapon:d.form;
 const [skill,line,steps]=quests[w];
 let goal=t.goal||steps[n],info;
 if(a==="rush")info="第 "+(t.index+1)+" 战 · "+hunt[t.index]+"　战间回复";
 else if(a==="squad")info="先打断治疗，再绕到守卫背后";
 else {
  let keys="";
  const seq=n===3?["UJJJJJJL","UJIJ","LOJJ","UIOJ","IIIJ","LLL"][w]:line;
  for(let i=0;i<seq.length;i++)keys+=label(g.s,"Key"+seq[i]);
  info=WEAPONS[w].name+" · "+keys+(w===1?" 循环":w===3?" 换序编织":w===4?" 金光时按":w===5?" 蓄满松开":"");
 }
 if(a==="arts"&&t.needArt&&!t.advanced&&t.progress>=goal)
  info="再命中进阶技 · "+["万剑归宗","","天雷神罚","元素禁咒","无念追斩","霸王破阵"][w];
 if(a==="arts"&&t.settle>0)info="✦　试炼达成　✦";
 const heading=a==="rush"?"首领连战":a==="squad"?"围猎战":skill;
 put(box[0],tiers250[n].name+" · "+heading+"　"+Math.min(goal,t.progress)+" / "+goal);
 const value=Math.min(goal,t.progress)/goal;
 if(box[1].value!==value)box[1].value=value;
 put(box[2],a&&t.level!==t.tier?"重开将使用「"+tiers250[t.tier].name+"」":info);
 b.last250.hidden=!slot;
 if(slot)put(b.last250,"上次 · "+tiers250[slot.tier].name+" "+WEAPONS[slot.weapon].name+" "+names[trialModes.indexOf(slot.mode)]+" ›");
}
