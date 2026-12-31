// A lesson runs in the existing arena clone. Nothing here reads or writes a
// story slot. The arena owns its counters; a fresh arena or a wave ends them.
import {skills241, routes241, tones241} from "./flowData241.js";
import {WEAPONS} from "./arsenal.js";
import {FIXED_DT} from "./perf.js";
import {label} from "./cloud2.js";
import {displayKey} from "./sky2.js";

const modes = ["dummy","normal","elite","boss"];
const modeLabels = ["木桩","普通","精英","星龙"];
const modeHints = ["无限生命，可挑空与破韧","普通怪，清场后补充","晶甲守卫与变异精英","噬音星龙，四阶段演练"];
const keys = "UIOLJ";
const primary = 24, finisher = 25, execution = 26, support = 27;
const labels = [...skills241.map(s=>s.name),"普攻追击","K · 必杀","星穹斩","协同与余伤"];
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

function wipeCooldowns(g) {
 g.flow241?.cd?.fill(0);
 g.p.ars.skillCd=g.p.skill=g.kLock241=0;
 g.p.energy=100;
}

export class Drill241 {
 constructor(g){
  this.slow=false;
  this.unlimited=false;
  this.page="guide";
  this.expanded=true;
  this.ledger=new Float64Array(labels.length);
  this.reset(g);
 }
 reset(g){
  this.stats=g.arena.stats;
  this.ledger.fill(0);
  this.total=0;
  this.setWeapon(g.p.ars.weapon);
 }
 setWeapon(w){
  this.form=w;
  this.stage=0;
  this.count=0;
  this.demo=false;
  this.wait=0;
  this.ttl=0;
  this.release=0;
 }
 cast(slot){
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
 hit(d,source,info){
  if(!(d>0) || !Number.isFinite(d))return;
  const i=bucket(source,info,this.form);
  this.ledger[i]+=d;
  this.total+=d;
  if(i===primary && (source==="sword" || source==="aircut" || source==="plunge") &&
    drills241[this.form][0][this.stage]==="J")this.cast(4);
 }
 summary(){
  const entries=[];
  for(let i=0;i<this.ledger.length;i++){
   const n=this.ledger[i];
   if(n>0)entries.push({id:i,name:labels[i],amount:n,percent:100*n/this.total});
  }
  return entries.sort((a,b)=>b.amount-a.amount);
 }
 beginDemo(g){
  if(!free(g.arena))return;
  // Run on a dummy, at half speed, via the very same commands as the player.
  // This starts a new parse and cannot change wave or challenge records.
  if(!g.setArenaMode("dummy"))return;
  this.reset(g);
  this.demo=true;
  this.wait=.38;
  this.page="guide";
  this.expanded=true;
 }
 tick(g){
  if(this.stats!==g.arena.stats)this.reset(g);
  if(this.form!==g.p.ars.weapon)this.setWeapon(g.p.ars.weapon);
  if(this.unlimited)wipeCooldowns(g);
  if(!this.demo)return;
  if(this.release>0){
   this.release-=FIXED_DT;
   if(this.release<=0)g.command("flowRelease");
  }
  this.wait-=FIXED_DT;
  if(this.wait>0)return;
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
 if(a?.dojo241)delete a.dojo241;
}
const commands=["weapon0","weapon1","weapon2","weapon3","weapon4","weapon5"];
const hotkeys={
 KeyT:"fold",Digit0:"free",Digit9:"slow",Digit8:"reset",
 Digit4:commands[0],Digit5:commands[1],Digit6:commands[2],Digit7:commands[3],BracketLeft:commands[4],BracketRight:commands[5]
};

function change(g,op){
 if(!available(g?.arena))return false;
 if(!free(g.arena)){
  if(op!=="fold"||g.arena.mode!=="waves")return false;
  if(g.setArenaMode("dummy"))getDrill(g);
  return true;
 }
 const d=getDrill(g);
 if(op==="fold")d.expanded=!d.expanded;
 else if(op==="guide"||op==="damage"){d.page=op;d.expanded=true;}
 else if(op==="free"){
  d.unlimited=!d.unlimited;
  if(d.unlimited)wipeCooldowns(g);
 }else if(op==="slow")d.slow=!d.slow;
 else if(op==="reset"||modes.includes(op)||op==="waves"){
  const to=op==="reset"?g.arena.mode:op;
  if(g.setArenaMode(to)){
   if(to==="waves")retire(g.arena);
   else d.reset(g);
  }
 }else if(op==="clear"){
  g.resetArenaStats();
  d.reset(g);
 }else if(op==="demo"){
  if(d.demo){g.setArenaMode("dummy");d.reset(g);}
  else d.beginDemo(g);
 }else if(commands.includes(op)){
  if(d.demo){g.setArenaMode("dummy");d.reset(g);}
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
      ${control("clear","归零","只清空伤害及连击统计")}
     </div>
     <div class="dj-body">
      <div class="dj-target">${modes.map((m,i)=>control(m,modeLabels[i],modeHints[i])).join("")}</div>
      <div class="dj-blades">${WEAPONS.map((w,i)=>control(commands[i],
       `<i style="background-position:${i%3*50}% ${i<3?0:100}%"></i>${w.name}<kbd></kbd>`,
       w.name+" · "+routes241[i])).join("")}</div>
      <div class="dj-tools">
        ${buttonKey("free","无冷却","0","解除四个专属技能与必杀的冷却，星力补满")}
        ${buttonKey("slow","半速","9","以半速练习，秒伤按游戏内时间统计")}
        ${buttonKey("reset","重置","8","目标复位，生命、星力、冷却与统计重置")}
      </div>
      <div class="dj-tabs">${control("guide","连招拆解")}${control("damage","伤害构成")}</div>
      <div class="dj-guide">
       <ol>${'<li><kbd></kbd><b></b><span></span></li>'.repeat(4)}</ol>
       <div><span></span>${control("demo","","从木桩起点半速演示一次连招，重置目标与统计")}</div>
      </div>
      <div class="dj-chart" hidden></div>
      <div class="dj-tail">自由练习 · 无奖励 ${control("waves","返回三波 ›","重开经典三波试剑，关闭辅助")}</div>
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
  steps:root.querySelectorAll(".dj-guide li"),message:q(".dj-guide div span"),
  body:q(".dj-body"),guide:q(".dj-guide"),chart:q(".dj-chart"),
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
 const w=d.form,lesson=drills241[w];
 for(let i=0;i<4;i++){
  const k=lesson[0][i], li=ui.steps[i];
  const move=skills241[w*4+keys.indexOf(k)];
  keyLabel(ui,li.children[0],"Key"+k);
  text(li.children[1],k==="J"?"普攻追击":move.name);
  text(li.children[2],lesson[i+1]);
  li.title=k==="J"?"普攻命中后进入下一步":move.desc;
 }
 text(ui.head,WEAPONS[w].name+" · "+routes241[w]);
 ui.root.style.setProperty("--tone",tones241[w]);
 ui.weapon=w;
}
function chart(ui,d){
 if(d===ui.lastDrill&&d.total===ui.lastTotal)return;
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
  col[3].style.backgroundColor=tones241[r.id>>2]||"#ffe49b";
 }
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
 if(ui.maxHit!==stats.maxHit){
  ui.numbers[1].title="单次最高伤害 "+stats.maxHit;
  ui.maxHit=stats.maxHit;
 }
 if(ui.weapon!==d.form)fillGuide(ui,d);
 if(ui.body.hidden===d.expanded){
  ui.body.hidden=!d.expanded;
  b.fold.firstChild.nodeValue=d.expanded?"收起 ":"展开 ";
 }
 if(!d.expanded)return;
 for(const k of modes)active(b[k],k===g.arena.mode);
 for(let i=0;i<commands.length;i++)active(b[commands[i]],i===d.form);
 active(b.free,d.unlimited);
 active(b.slow,d.slow);
 active(b.guide,d.page==="guide");
 active(b.damage,d.page==="damage");
 hidden(ui.chart,d.page!=="damage");
 hidden(ui.guide,!ui.chart.hidden);
 if(!ui.chart.hidden)return chart(ui,d);
 if(ui.stage!==d.stage){
  ui.stage=d.stage;
  for(let i=0;i<4;i++)ui.steps[i].className=i<d.stage?"done":i===d.stage?"next":"";
 }
 active(b.demo,d.demo);
 text(b.demo,d.demo?"停止示范":"观看示范");
 text(ui.message,d.demo?"半速演示中":d.stage===4?"连招完成 × "+d.count:"跟练 "+d.stage+" / 4");
}

export const dojo241={
 action:change,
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
