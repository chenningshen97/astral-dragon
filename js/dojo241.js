// Practice lives on the arena clone. Only manual challenge records are
// eligible for persistence. Replay and assistance are quarantined until reset.
import {Coach244,preview244,timing244,drawLog244,completed244,styles244,guides244} from "./academy244.js";
import {skills241, routes241, tones241} from "./flowData241.js";
import {WEAPONS} from "./arsenal.js";
import {FIXED_DT} from "./perf.js";
import {label} from "./cloud2.js";
import {displayKey} from "./sky2.js";
import {Trial250,panel250,sync250} from "./trial250.js";
import {postTypes,setupPost242,stepPost242,timing242,range242,wind242} from "./post242.js";

const modes = ["dummy","normal","elite","boss"];
const modeLabels = ["木桩","普通","精英","星龙"];
const modeHints = ["无限生命，可挑空与破韧","普通怪，清场后补充","晶甲守卫与变异精英","噬音星龙，四阶段演练"];
const variants=Object.keys(postTypes);
const trainingLabels=["重甲","浮空","拆招"];
const keys = "UIOLJ";
const danceGuide = ["UJIJ","穿身起舞","可提前按","换边回旋","接回鬼步"];
const danceDemo = danceGuide[0].repeat(2)+"L";
const techniques244=[
 ["UJJL","突刺命中","追剑三次","再追三次","剑阵收尾"],
 danceGuide,
 ["LOJJ","落雷挑空","空中连刺","雷击四次","累计八雷"],
 ["UIOJ","火符起手","续冰符","编织星爆","追击超载"],
 ["IIIL","转金反击","再挡一刀","第三次反击","居合收刀"],
 ["LLLL","蓄满松手","二次重斩","三次重斩","陨落终击"]
];
function stage244(f,w){
 const e=f.extreme,b=e.stats[w];
 if(w===2)return e.thunder>0?(e.bolts>=8?4:e.bolts>=4?3:e.air>0?2:1):b.peak>=8?4:0;
 if(w===3)return e.runes.length||(e.over>0?3:b.finish?4:0);
 const n=w===0?e.swords?(e.chases>=6?3:e.chases>=3?2:1):0:w===4?e.parries:e.heavy;
 return n||(b.finish?4:0);
}
const primary = 24, finisher = 25, execution = 26, support = 27, lightning = 28, weaving = 29, ascended = 30;
const labels = [...skills241.map(s=>s.name),"普攻追击","K · 必杀","星穹斩","协同与余伤","破阵天雷","符文法术","专武进阶"];
export const drills241 = [
 ["UOIL","穿过目标","聚拢敌人","近身布阵","剑雨收尾"],
 ["OUJL","唤出双影","绕到背后","普攻追打","引爆刀痕"],
 ["IJOL","枪尖上挑","普攻追空","接连续刺击","跃起砸落"],
 ["IOUL","冰封目标","落雷降防","追加火印","引爆三印"],
 ["IUOL","迎击来招","月步穿身","回身九斩","居合收刀"],
 ["IUOL","架剑防御","破开护甲","贴身旋斩","长按蓄力"]
];
const available = a => a && !a.finished && !a.lesson;
const free = a => available(a) && modes.includes(a.mode);

function bucket(source,info,weapon) {
 if(info?.ascend250)return ascended;
 if(info?.extra244)return info.form===2?lightning:weaving;
 const slot = info?.slot241;
 if(Number.isInteger(slot) && slot>=0 && slot<4) {
  const w=info.form;
  return 4*(Number.isInteger(w) && WEAPONS[w]?w:weapon)+slot;
 }
 switch(source) {
  case "sword":case "aircut":case "plunge":case "swordwave":case "return":case "charge":return primary;
  case "spell":case "nova":case "pierce":return finisher;
  case "execute":return execution;
  default:return support;
 }
}

// Match the same streak as Game.damage / markHit. Secondary damage stays
// in the total and source chart, but does not extend the player's chain.
const counts=(source)=>source!=="pet"&&source!=="burn"&&source!=="return"&&source!=="wall";
const newRecord=()=>({id:0,start:0,span:0,hits:0,damage:0,crits:0,best:0,links:0,sequence:new Uint8Array(10),moves:0,last:-1});
const historySize=8;
function wipeCooldowns(g) {
 g.flow241?.cd?.fill(0);
 g.p.ars.skillCd=g.p.skill=g.kLock241=0;
 g.p.energy=100;
}

export class Drill241 {
 constructor(g){
  this.coach=new Coach244();
  this.trial250=new Trial250();
  this.slow=false;
  this.loop=false;
  this.bossRound=1;
  this.unlimited=false;
  this.page="guide";
  this.expanded=true;
  this.ledger=new Float64Array(labels.length);
  this.history=Array.from({length:historySize},newRecord);
  this.reset(g);
 }
 reset(g,newRound=false){
  this.trial250.cancel();
  if(this.demo&&g.flow241.cast?.holding)g.flow241.cancel(true);
  const blocked=this.coach.blocked&&!newRound;
  this.coach.reset(g);
  this.coach.blocked=blocked||this.unlimited;
  this.stats=g.arena.stats;
  this.round=(this.round||0)+1;
  this.player=g.p;
  this.previousLinks=g.flow241.rhythm.total;
  const watch=g.mobs[0]?.watch242;
  if(watch)watch.attempts=watch.perfect=watch.message=0;
  this.active=null;
  this.hits=this.crits=this.serial=this.bestDamage=this.lastHit=0;
  this.lastCrit=false;
  this.ledger.fill(0);
  this.total=0;
  const keepDance=this.dance&&g.p.ars.weapon===1;
  this.setWeapon(g.p.ars.weapon);
  this.dance=!!keepDance;
 }
 setWeapon(w){
  this.form=w;
  this.coach.n=0;this.coach.show=false;this.coach.track=false;
  this.stage=0;
  this.count=0;
  this.demo=false;
  this.dance=false;
  this.lastBlade=this.danceStep=0;
  this.closedDance=false;
  this.wait=0;
  this.ttl=0;
  this.release=0;
 }
 cast(slot){
  if(this.dance){
   if(slot===0||slot===1){
    this.lastBlade=slot;
    this.closedDance=false;
   }
   return;
  }
  const k=keys[slot];
  if(!k)return;
  const line=drills241[this.form][0];
  if(k===line[this.stage]){
   this.stage++;
   if(this.stage===line.length)this.count++;
  }else if(this.stage===line.length || k===line[0]){
   this.stage=+(k===line[0]);
  }
  // A teaching cue advances only on accepted casts. Failed key presses and
  // queued inputs never fake successful steps.
  if(this.demo){
   this.ttl=0;
   this.wait=(slot===4 ? .53 : skills241[this.form*4+slot].duration)+.11;
   if(this.form===5&&slot===3){
    this.release=1.23;
    this.wait+=this.release;
   }
  }
 }
 hit(d,source,info,crit=false){
  if(!(d>0) || !Number.isFinite(d))return;
  const i=bucket(source,info,this.form);
  this.ledger[i]+=d;
  if(i===ascended)this.trial250.advanced=true;
  this.total+=d;
  this.lastHit=d;
  this.lastCrit=!!crit;
  if(counts(source)){
   this.hits++;
   if(crit)this.crits++;
   const sec=this.stats.combatTime;
   if(!this.active||!(this.player.streak>0)){
    const combo=this.active=this.history[this.serial%historySize];
    combo.id=++this.serial;
    combo.start=sec;
    combo.hits=combo.crits=combo.damage=combo.best=combo.links=0;
    combo.moves=0;
    combo.last=-1;
   }
   const combo=this.active;
   combo.hits++;
   combo.damage+=d;
   combo.span=sec-combo.start;
   combo.best=Math.max(d,combo.best);
   if((!info?.extra244||!combo.moves)&&combo.last!==i){
    if(combo.moves<combo.sequence.length)combo.sequence[combo.moves]=i;
    combo.last=i;
    combo.moves++;
   }
   if(crit)combo.crits++;
   if(combo.damage>this.bestDamage)this.bestDamage=combo.damage;
  }
  if(i===primary && (source==="sword" || source==="aircut" || source==="plunge") &&
    drills241[this.form][0][this.stage]==="J")this.cast(4);
 }
 get critRate(){return this.hits?100*this.crits/this.hits:0;}
 record(n){
  if(n<0||n>=Math.min(this.serial,historySize))return null;
  return this.history[(this.serial-1-n)%historySize];
 }
 summary(){
  const entries=[];
  for(let i=0;i<this.ledger.length;i++){
   const n=this.ledger[i];
   if(n>0)entries.push({id:i,name:labels[i],amount:n,percent:100*n/this.total});
  }
  return entries.sort((a,b)=>b.amount-a.amount);
 }
 beginDemo(g,dance=false,advanced=false){
  if(!free(g.arena))return;
  // Run on a dummy, at half speed, via the very same commands as the player.
  // This starts a new parse and cannot change wave or challenge records.
  if(!g.setArenaMode("dummy"))return;
  this.reset(g,true);
  this.dance=dance;
  this.demo=true;this.coach.blocked=true;
  this.wait=.38;
  // A defender needs a genuine incoming attack; an idle target only shows
  // the neutral swing. Start I shortly before the first telegraphed impact.
  const m=g.mobs[0];
  if(this.form===2)setupPost242(m,"aerial");
  if(this.form===5&&advanced)setupPost242(m,"armor");
  else if(this.form===4||this.form===5){
   setupPost242(m,"sentry");
   this.wait=m.watch242.rest+wind242-.22;
  }
  this.page="guide";
  this.expanded=true;
 }
 // Wait for a fresh contact before each key. A slow frame, a queued key or
 // a missed slash must never advance the demonstration on a timer alone.
 showDance(g,f){
  const w=f.weave,i=this.danceStep;
  if((this.ttl+=FIXED_DT)>1.8){
   this.demo=false;
   g.note("连舞中断 · 按 8 重置或再看一次");
   return;
  }
  if(!i){
   if((this.wait-=FIXED_DT)>0)return;
  }else if(i===danceDemo.length){
   if(w.end>0&&w.last>=7)this.closedDance=true;
   if(this.closedDance&&!f.cast){
    this.demo=false;
    g.note("绯影终舞 · 按 8 重置，试试自己连");
   }
   return;
  }else if(!w.open||w.count!==i-1||w.elapsed<w.gate*w.duration+.075)return;
  const k=danceDemo[i],slot=k==="J"?-1:keys.indexOf(k);
  if(i&&slot!==3&&w.next!==slot)return;
  this.danceStep++;
  this.ttl=0;
  g.command(slot===-1?"attack":"flow"+slot);
 }
 tick(g){
  if(this.stats!==g.arena.stats)this.reset(g);
  if(this.loop&&g.arena.mode!=="boss")this.loop=false;
  if(this.form!==g.p.ars.weapon)this.setWeapon(g.p.ars.weapon);
  if(this.unlimited)wipeCooldowns(g);
  this.coach.observe(g,this);
  this.trial250.step(g,this);
  if(g.arena.finished)return;
  // An opt-in rematch uses the original respawn timer. A regular trial
  // still ends on victory. Let the last enhanced strike resolve first.
  if(this.loop&&g.arena.mode==="boss"&&!g.mobs.length&&g.arena.interval>0&&
     g.arena.interval<=FIXED_DT&&!(g.p.enhanced&&g.p.pulse>0)){
   if(g.setArenaMode("boss")){
    this.reset(g,true);
    g.note("星龙 · 第 "+(++this.bossRound)+" 轮");
   }
   return;
  }
  const f=g.flow241;
  if(this.active&&f.rhythm.total>this.previousLinks)this.active.links+=f.rhythm.total-this.previousLinks;
  this.previousLinks=f.rhythm.total;
  if(this.active&&!(g.p.streak>0))this.active=null;
  if(g.arena.mode==="dummy"&&g.mobs[0]?.post242)stepPost242(g,g.mobs[0]);
  if(!this.demo)return;
  if(this.dance)return this.showDance(g,f);
  if(this.coach.show)return this.coach.advance(g,this,FIXED_DT);
  if(this.release>0){
   this.release-=FIXED_DT;
   if(this.release<=0)g.command("flowRelease");
  }
  this.wait-=FIXED_DT;
  // Teach the same golden follow-through that live input uses. Never cut
  // off the last hit, interrupt the final recovery, or skip the J pursuit.
  const c=f.cast;
  const link=this.stage>0&&this.stage<4&&c?.u>=.83&&c.hits===c.beats.length&&
   f.rhythm.window(c,g.p.attack,g.p.total,f.clock);
  if(this.wait>0&&!link)return;
  if(this.stage===4){
   this.demo=false;
   g.note("示范结束 · 试试自己连一遍");
   return;
  }
  if((this.ttl+=.1)>4){
   this.demo=false;
   g.note("演示已暂停，按 8 重置再练");
   return;
  }
  this.wait=.1;
  const target=g.mobs.find(m=>m.isDummy);
  if(!target){this.demo=false;return;}
  const key=drills241[this.form][0][this.stage];
  if(key==="J"){
   // Approach naturally if a knockback sent the dummy outside melee range.
   const dist=Math.hypot(target.x-g.p.x,target.y-g.p.y);
   if(dist>110&&!g.p.dash&&!g.p.follow&&!g.p.attack&&g.p.cool<=0){
    g.command("dash",{x:target.x-g.p.x,y:target.y-g.p.y});
    this.wait=.18;
   }else if(!g.p.attack&&!g.p.follow){
    g.command("attack");
    this.wait=.34;
   }
  }else g.command("flow"+keys.indexOf(key));
 }
}

function getDrill(g){
 const a=g.arena;
 if(!free(a))return null;
 if(!a.dojo241)Object.defineProperty(a,"dojo241",{value:new Drill241(g),configurable:true});
 const drill=a.dojo241;
 if(drill.stats!==a.stats)drill.reset(g);
 if(drill.form!==g.p.ars.weapon)drill.setWeapon(g.p.ars.weapon);
 return drill;
}

// Clear any sandbox switches immediately on leaving a practice target. No
// teaching input or time dilation is allowed in the original scored trials.
function retire(a){
 if(a?.dojo241){
  const coach=a.dojo241.coach;
  if(coach.flow?.onInput===coach.input)coach.flow.onInput=null;
  delete a.dojo241;
 }
}
const commands=["weapon0","weapon1","weapon2","weapon3","weapon4","weapon5"];
const hotkeys={
 KeyT:"fold",Digit0:"free",Digit9:"slow",Digit8:"reset",
 Digit4:commands[0],Digit5:commands[1],Digit6:commands[2],Digit7:commands[3],BracketLeft:commands[4],BracketRight:commands[5]
};

function train244(g,w,op){
 if(!available(g?.arena)||!Number.isInteger(w)||!WEAPONS[w]||!(op==="advanced"||op==="practice"))return false;
 if(!g.setArenaMode("dummy"))return false;
 g.command(commands[w]);
 const d=getDrill(g);
 d.unlimited=false;d.slow=false;d.reset(g,true);
 if(op==="advanced"){
  d.beginDemo(g,w===1,true);
  d.coach.show=true;
  if(w===4)g.mobs[0].watch242.flurry=true;
 }else{
  if(w===2)setupPost242(g.mobs[0],"aerial");
  if(w===4){setupPost242(g.mobs[0],"sentry");g.mobs[0].watch242.flurry=true;}
  d.dance=w===1;
 }
 d.coach.track=true;d.page="guide";d.expanded=true;
 return true;
}

function change(g,op){
 if(!available(g?.arena))return false;
 if(!free(g.arena)){
  if(op!=="fold"||g.arena.mode!=="waves")return false;
  if(g.setArenaMode("dummy"))getDrill(g);
  return true;
 }
 const d=getDrill(g);
 if(op==="fold")d.expanded=!d.expanded;
 else if(op==="reset"&&d.trial250.mode)return d.trial250.retry(g,d);
 else if(d.trial250.action(g,d,op))return true;
 else if(op==="guide"||op==="damage"||op==="history"||op==="log"||op==="trial"){d.page=op;d.expanded=true;}
 else if(op==="loop"){
  if(g.arena.mode!=="boss"||d.trial250.mode)return false;
  d.loop=!d.loop;
  d.bossRound=1;
 }
 else if(op==="academy")g.emit("panel","academy244",d.form);
 else if(op==="advanced"){
  if(d.demo&&d.coach.show)return train244(g,d.form,"practice");
  return train244(g,d.form,"advanced");
 }
 else if(op==="free"){
  if(d.trial250.mode){g.note("试炼中保留技能冷却，切回木桩可自由练习");return true;}
  d.unlimited=!d.unlimited;
  if(d.unlimited){d.coach.blocked=true;wipeCooldowns(g);}
  else g.note("按 8 复位，开始计入极境纪录");
 }else if(op==="slow")d.slow=!d.slow;
 else if(op==="reset"||modes.includes(op)||variants.includes(op)||op==="waves"){
  const to=op==="reset"?(g.mobs[0]?.post242||g.arena.mode):op;
  const variant=variants.includes(to);
  if(g.setArenaMode(variant?"dummy":to)){
   if(op!=="reset"){d.loop=false;d.bossRound=1;}
   if(variant)setupPost242(g.mobs[0],to);
   if(to==="sentry")g.mobs[0].watch242.flurry=true;
   if(to==="waves")retire(g.arena);
   else {
    const training=d.coach.track;
    d.reset(g,true);
    d.coach.track=training;
   }
  }
 }else if(op==="clear"){
  if(d.trial250.mode){g.note("试炼保留全程伤害，重置可重新挑战");return true;}
  g.flow241.weave.reset();
  g.resetArenaStats();
  d.reset(g);
 }else if(op==="demo"||op==="dance"){
  const dance=op==="dance";
  if(dance&&d.form!==1)return false;
  if(d.demo&&!d.coach.show&&d.dance===dance){g.setArenaMode("dummy");d.reset(g,true);}
  else d.beginDemo(g,dance);
 }else if(commands.includes(op)){
  if(d.demo){g.setArenaMode("dummy");d.reset(g,true);}
  g.command(op);
  if(d.form!==g.p.ars.weapon)d.setWeapon(g.p.ars.weapon);
 }else return false;
 return true;
}

const physicalKeys=Object.entries(hotkeys);
function control(op,content,hint=""){
 return `<button type="button" data-dojo="${op}" title="${hint}">${content}</button>`;
}
const buttonKey=(op,name,k,hint)=>control(op,`${name} <kbd>${k}</kbd>`,hint);
function mount(g,hud){
 const root=document.createElement("section");
 root.id="dojo241";
 root.setAttribute("aria-label","星庭连招训练");
 root.innerHTML=`
   <div class="dj-invite">${buttonKey("fold","连招训练","T","进入无限生命木桩，开启独立演武记录")}</div>
   <div class="dj-frame">
     <div class="dj-head">
      <strong></strong>
      <small></small>${buttonKey("fold","收起","T","展开或收起，继续计时")}
     </div>
     <div class="dj-stats">
      <div>秒伤<b>0</b></div><div>总伤害<b>0</b></div><div>最高连击<b>0</b></div>
      <div>本次伤害<b>0</b></div><div>单次最高<b>0</b></div><div>暴击率<b>0%</b></div>
      ${control("clear","归零","清空所有统计记录，保留当前目标与技能冷却")}
     </div>
     <div class="dj-body">
      <div class="dj-target">
       ${control("dummy","木桩",modeHints[0])}
       ${variants.map((m,i)=>control(m,trainingLabels[i],postTypes[m].hint242)).join("")}
       ${modes.map((m,i)=>i?control(m,modeLabels[i],modeHints[i]):"").join("")}
      </div>
      <div class="dj-cue"><span></span>${control("loop","连续挑战","击败星龙后恢复生命、重置统计，自动开启下一轮。失败照常结算。")}<strong></strong></div>
      <div class="dj-blades">${WEAPONS.map((w,i)=>control(commands[i],
       `<i style="background-position:${i%3*50}% ${i<3?0:100}%"></i>${w.name}<kbd></kbd>`,
       w.name+" · "+routes241[i])).join("")}</div>
      <div class="dj-tools">
        ${buttonKey("free","无冷却","0","解除四个专属技能与必杀的冷却，星力补满")}
        ${buttonKey("slow","半速","9","以半速练习，秒伤按游戏内时间统计")}
        ${buttonKey("reset","重置","8","目标复位，生命、星力、冷却与统计重置")}
      </div>
      <div class="dj-tabs">${control("guide","连招拆解")}${control("damage","伤害构成")}${control("history","连击记录")}${control("log","按键")}${control("trial","试炼","专武考核、四人围猎与首领连战")}</div>
      ${panel250(control)}
      <div class="dj-log" hidden></div>
      <div class="dj-guide">
       <ol>${'<li><kbd></kbd><b></b><span></span></li>'.repeat(4)}</ol>
       <div><span></span>${control("demo","","从木桩起点半速演示一次连招，重置目标与统计")}
       ${control("dance","连舞示范","双刀专属 · 半速演示两轮绯影连舞，重置目标与统计")}</div>
      </div>
      <div class="dj-chart" hidden></div>
      <div class="dj-history" hidden>
       <div class="dj-lead">单套最高伤害 <strong>0</strong></div>
       <div class="dj-list">
        <span>连续命中后，可查看最近八套记录</span>
        ${'<div hidden><strong></strong><span></span><b></b><small></small><em></em></div>'.repeat(historySize)}
       </div>
      </div>
      <div class="dj-tracks">${control("academy","六武极境")}${control("advanced","进阶示范")}</div>
      <div class="dj-tail" title="手动训练会记录极境成绩，示范和无冷却模式不计。"><span>设置可调整顿帧、镜头与刀光</span> ${control("waves","返回三波 ›","重开经典三波试剑，关闭辅助")}</div>
     </div>
   </div>`;
 const q=s=>root.querySelector(s);
 const buttons={};
 for(const item of root.querySelectorAll("[data-dojo]")){
  const op=item.dataset.dojo;
  item.addEventListener("click",()=>{
   change(g,op);
   update(g);
  });
  buttons[op]=item;
 }
 hud.append(root);
 return {
  g,root,buttons,invite:q(".dj-invite"),frame:q(".dj-frame"),head:q(".dj-head strong"),
  elapsed:q(".dj-head small"),numbers:root.querySelectorAll(".dj-stats b"),
  tail:q(".dj-tail span"),
  steps:root.querySelectorAll(".dj-guide li"),message:q(".dj-guide div span"),
  body:q(".dj-body"),guide:q(".dj-guide"),chart:q(".dj-chart"),
  trial:q(".dj-trial"),log:q(".dj-log"),cue:q(".dj-cue"),history:q(".dj-history"),records:q(".dj-list").children,best:q(".dj-lead strong"),
  weapon:-1,stage:-1,lastTotal:-1,lastDrill:null
 };
}
function text(node,value){
 const string=String(value);
 if(node.textContent!==string)node.textContent=string;
}
function active(btn,on){
 if(btn.getAttribute("aria-pressed")!==String(on))btn.setAttribute("aria-pressed",on);
}
function hidden(node,value){
 if(node.hidden!==value)node.hidden=value;
}
function keyLabel(ui,kbd,code){
 kbd.dataset.bellKey=displayKey(code);
 text(kbd,label(ui.g.s,code));
}
function mapControls(ui){
 for(const [code,op] of physicalKeys){
  for(const kbd of ui.root.querySelectorAll('[data-dojo="'+op+'"] kbd'))keyLabel(ui,kbd,code);
 }
 ui.map=ui.g.s.sky.keymap;
 ui.weapon=-1;
}
function fillGuide(ui,d){
 const w=d.form,lesson=d.dance?danceGuide:d.coach.track?techniques244[w]:drills241[w];
 for(let i=0;i<4;i++){
  const k=lesson[0][i], li=ui.steps[i];
  const move=skills241[w*4+keys.indexOf(k)];
  keyLabel(ui,li.children[0],"Key"+k);
  text(li.children[1],k==="J"?(d.coach.track&&w===0?"幻剑追击":"普攻追击"):move.name);
  text(li.children[2],lesson[i+1]);
  li.title=k==="J"?"普攻命中后进入下一步":move.desc;
 }
 text(ui.head,WEAPONS[w].name+" · "+(d.dance?"绯影连舞":d.coach.track?styles244[w]:routes241[w]));
 hidden(ui.buttons.dance,w!==1);
 ui.guide.classList.toggle("dj-twin",w===1);
 ui.dance=d.dance;ui.track=d.coach.track;
 ui.stage=-1;
 ui.root.style.setProperty("--tone",tones241[w]);
 ui.weapon=w;
}
function chart(ui,d){
 if(d===ui.lastDrill&&d.round===ui.chartRound&&d.total===ui.lastTotal)return;
 ui.chartRound=d.round;
 ui.lastTotal=d.total;
 ui.lastDrill=d;
 const rows=d.summary();
 if(!rows.length){
  ui.chart.innerHTML="<span>命中目标后显示伤害占比</span>";
  return;
 }
 // Keep existing rows when damage changes, including scroll position.
 while(ui.chart.children.length>rows.length)ui.chart.lastChild.remove();
 for(let i=0;i<rows.length;i++){
  let row=ui.chart.children[i];
  if(!row||row.tagName!=="DIV"){
   if(row)row.remove();
   row=document.createElement("div");
   row.innerHTML="<span></span><b></b><em></em><i></i>";
   ui.chart.append(row);
  }
  const r=rows[i], col=row.children;
  text(col[0],r.name);
  text(col[1],Math.round(r.amount));
  text(col[2],r.percent.toFixed(1)+"%");
  col[3].style.width=r.percent+"%";
  col[3].style.backgroundColor=tones241[r.id===lightning?2:r.id===weaving?3:r.id>>2]||"#ffe49b";
 }
}
function history(ui,d){
 const same=d===ui.lastHistory&&ui.historyRound===d.round&&d.serial===ui.serial;
 if(same&&d.total===ui.historyTotal&&d.active===ui.chain&&ui.comboLinks===d.active?.links)return;
 ui.historyRound=d.round;
 ui.comboLinks=d.active?.links;
 ui.lastHistory=d;
 ui.serial=d.serial;
 ui.historyTotal=d.total;
 ui.chain=d.active;
 text(ui.best,d.bestDamage);
 const list=ui.records;
 hidden(list[0],d.serial>0);
 // Once archived, a row never changes until a new chain moves it down.
 for(let i=0;i<(same?1:historySize);i++){
  const row=list[i+1],record=d.record(i);
  hidden(row,!record);
  if(!record)continue;
  const cell=row.children;
  const live=record===d.active;
  row.classList.toggle("live",live);
  text(cell[0],live?"进行中":"#"+record.id);
  text(cell[1],record.hits+" 连击"+(record.links?"  ✦ "+record.links:""));
  text(cell[2],Math.round(record.damage));
  const n=Math.min(record.moves,record.sequence.length);
  let route=labels[record.sequence[0]];
  for(let j=1;j<n;j++)route+=" → "+labels[record.sequence[j]];
  if(record.moves>n)route+=" …";
  text(cell[3],route);
  text(cell[4],record.crits+" 暴击 · "+record.span.toFixed(1)+"s");
  row.title=route+"\n完美衔接 "+record.links+" 次 · 单次最高 "+Math.round(record.best)+" · 暴击率 "+(record.crits*100/record.hits).toFixed(1)+"%";
 }
}
function cue(ui,g,d,m){
 const node=ui.cue,watch=m?.watch242;
 let prompt=m?.guide242?.hint242||modeHints[modes.indexOf(g.arena.mode)],badge="",state="normal";
 if(g.arena.mode==="boss")prompt=d.page==="log"?"":d.loop?"胜利后自动重开":"星龙四阶段";
 if(d.trial250.mode==="rush")prompt=d.trial250.index===0?"镜影 · 优先击破分身":d.trial250.index===1?"星龙 · 击碎两处可击倒":"星龙 · 护卫与夜幕";
 if(d.trial250.mode==="squad")prompt="绕开盾兵，打断治疗";
 if(watch){
  badge="精准 "+watch.perfect+"/"+watch.attempts;
  if(watch.message>0&&watch.wind<=0)prompt=watch.result;
  else if(m.broken>0||m.frozen>0||m.stun>0)prompt="机偶已被打断";
  else if(watch.wind>0){
   if(watch.wind>timing242){
    prompt="红扇预警 · 等待金光";
    state="alert";
   }else{
    state="ready";
    prompt=d.form===4?"按 "+label(g.s,"KeyI")+" 精准反击":d.form===5?"按 "+label(g.s,"KeyI")+" 架剑防御":"闪避或换太刀反击";
   }
  }else if(Math.hypot(g.p.x-m.x,g.p.y-m.y)>range242)prompt="靠近机偶，练习拆招";
  else if(d.form!==4)prompt="换太刀，练精准反击";
  else prompt="扇面转金时按 "+label(g.s,"KeyI");
 }else if(m?.post242==="armor"){
  prompt=m.broken>0?"重甲已破 · 全力输出":"重甲减伤 45% · 不可挑空";
  badge=m.broken>0?"破绽":"韧 "+Math.ceil(m.poise);
 }else if(m?.post242==="aerial"){
  prompt=m.launch>0?"按 "+label(g.s,"KeyJ")+" 追空":"延长浮空 · 挑飞后追击";
  badge=m.lift>0?"高度 "+Math.round(m.lift):"";
 }else if(d.dance&&m?.isDummy){
  const w=g.flow241.weave,key=w.prompt??w.next;
  if(key>=-1){
   prompt=d.demo&&d.danceStep===danceDemo.length-1?"收尾 "+label(g.s,"KeyL"):
    (w.open?"接 ":"可提前按 ")+label(g.s,key===-1?"KeyJ":key===0?"KeyU":"KeyI");
   state="ready";
  }else if(w.buffered){
   prompt=w.canEnd&&g.flow241.cd[7]<=0?"可按 "+label(g.s,"KeyL")+" 收尾":"已预输入";
  }else if(finishDance(g,d))prompt="绯影终舞 · 按 "+label(g.s,"Digit8")+" 复位";
  else if(w.armed!==-2)prompt="等待命中";
  else if(w.fade>0){prompt=w.reason+" · 重新起手";state="alert";}
  else prompt="按 "+label(g.s,"KeyU")+" 或 "+label(g.s,"KeyI")+" 起手";
  badge=(finishDance(g,d)?w.last:w.count)+" 接";
 }
 if(d.page==="log"||watch?.wind>0)badge=timing244(g,d).replace("来招倒计时　","");
 if(d.coach.show&&d.demo&&!d.dance){
  const seq=guides244[d.form];
  prompt=styles244[d.form]+" · "+[seq[0],seq[2],seq[4]].map(keys=>[...keys].map(k=>label(g.s,"Key"+k)).join("")).join(" › ");
  badge="";state="ready";
 }
 if(node.dataset.state!==state)node.dataset.state=state;
 text(node.firstChild,prompt);
 text(node.lastChild,badge);
}
function finishDance(g,d){
 return g.flow241.cast?.bank243>0||g.flow241.weave.end>0||d.closedDance;
}
let ui=null;
function update(g){
 const d=getDrill(g);
 if(ui.map!==g.s.sky.keymap)mapControls(ui);
 hidden(ui.invite,!!d);
 hidden(ui.frame,!d);
 document.body.classList.toggle("dojo-open",!!d);
 if(!d)return;
 const b=ui.buttons;
 const stats=g.arenaDps();
 text(ui.elapsed,stats.combatTime.toFixed(1)+" s");
 text(ui.numbers[0],stats.dps);
 text(ui.numbers[1],stats.totalDamage);
 text(ui.numbers[2],stats.maxCombo);
 text(ui.numbers[3],Math.round(d.lastHit));
 ui.numbers[3].classList.toggle("crit",d.lastCrit);
 text(ui.numbers[4],stats.maxHit);
 if(ui.hits!==d.hits||ui.crits!==d.crits){
  ui.hits=d.hits;
  ui.crits=d.crits;
  text(ui.numbers[5],d.hits?d.critRate.toFixed(1)+"%":"—");
  ui.numbers[5].title=d.crits+" 暴击 / "+d.hits+" 次有效命中";
 }
 if(ui.weapon!==d.form||ui.dance!==d.dance||ui.track!==d.coach.track)fillGuide(ui,d);
 if(ui.body.hidden===d.expanded){
  ui.body.hidden=!d.expanded;
  b.fold.firstChild.nodeValue=d.expanded?"收起 ":"展开 ";
 }
 if(!d.expanded)return;
 const target=g.mobs[0],mode=target?.post242||g.arena.mode;
 for(const k of modes)active(b[k],k===mode);
 for(const k of variants)active(b[k],k===mode);
 hidden(b.loop,mode!=="boss"||d.page==="log"||!!d.trial250.mode);
 active(b.loop,d.loop);
 text(b.loop,d.loop?"连战 · 第 "+d.bossRound+" 轮":"连续挑战");
 cue(ui,g,d,target);
 const weave=g.flow241.weave;
 text(ui.tail,d.coach.blocked&&!d.demo&&!d.unlimited?"按 8 开始计入极境纪录":d.form===1?"连舞最高 "+weave.best+" 接 · 4 接按 "+label(g.s,"KeyL")+" 收尾":"设置可调整顿帧、镜头与刀光");
 for(let i=0;i<commands.length;i++)active(b[commands[i]],i===d.form);
 active(b.free,d.unlimited);
 active(b.slow,d.slow);
 active(b.guide,d.page==="guide");
 active(b.damage,d.page==="damage");
 hidden(ui.chart,d.page!=="damage");
 active(b.history,d.page==="history");
 active(b.log,d.page==="log");
 active(b.trial,d.page==="trial");
 hidden(ui.trial,d.page!=="trial");
 active(b.advanced,d.demo&&d.coach.show);
 text(b.advanced,d.demo&&d.coach.show?"停止示范":"进阶示范");
 text(b.academy,"六武极境　"+completed244(g.s.academy244?.medals?.[d.form]||0)+"/5");
 hidden(ui.log,d.page!=="log");
 hidden(ui.history,d.page!=="history");
 hidden(ui.guide,d.page!=="guide");
 if(!ui.trial.hidden)return sync250(ui,g,d,active);
 if(!ui.log.hidden)return drawLog244(ui,g,d);
 if(!ui.history.hidden)return history(ui,d);
 if(!ui.chart.hidden)return chart(ui,d);
 let stage=d.coach.track&&!d.dance?stage244(g.flow241,d.form):d.stage;
 if(d.dance){
  const key=weave.prompt??weave.next;
  // Each buffered U or I switches which J comes next in the four-key guide.
  const blade=(d.lastBlade+Math.ceil((weave.buffered||0)/2))%2;
  stage=key===-1?blade*2+1:key===1?2:key===0?0:finishDance(g,d)||weave.buffered?4:0;
 }
 if(ui.stage!==stage){
  ui.stage=stage;
  for(let i=0;i<4;i++)ui.steps[i].className=i<stage?"done":i===stage?"next":"";
 }
 active(b.demo,d.demo&&!d.dance&&!d.coach.show);
 active(b.dance,d.demo&&d.dance&&!d.coach.show);
 text(b.demo,d.demo&&!d.dance&&!d.coach.show?"停止示范":d.dance?"普通示范":"观看示范");
 text(b.dance,d.demo&&d.dance&&!d.coach.show?"停止连舞":"连舞示范");
 text(ui.message,d.demo?"半速演示中":d.dance?"按序点按":d.coach.track?stage===4?"极境达成":"进阶 "+stage+" / 4":d.stage===4?"连招完成 × "+d.count:"跟练 "+d.stage+" / 4");
}

export const dojo241={
 action:change,train244,preview244,
 result(g){return g.arena?.dojo241?.trial250.title(g.arena.won)||"";},
 key(g,k,repeat=false){
  if(!available(g?.arena))return false;
  const op=hotkeys[k];
  if(!op||!free(g.arena)&&op!=="fold")return false;
  return repeat||change(g,op);
 },
 step(g){
  const a=g?.arena;
  if(!free(a)){if(!a?.finished)retire(a);return;}
  getDrill(g).tick(g);
 },
 speed(g){
  const d=free(g?.arena)&&g.arena.dojo241;
  return d&&(d.slow||d.demo) ? .5 : 1;
 },
 sync(g,paused=false,cutin=false){
  if(typeof document==="undefined")return;
  if(!available(g?.arena)||ui&&ui.g!==g){
   if(ui){
    ui.root.remove();
    ui=null;
    document.body.classList.remove("dojo-open");
   }
   if(!available(g?.arena))return;
  }
  if(!ui){
   const hud=document.getElementById("hud");
   if(!hud)return;
   ui=mount(g,hud);
  }
  hidden(ui.root,!!(paused||cutin));
  if(!ui.root.hidden)update(g);
 }
};
