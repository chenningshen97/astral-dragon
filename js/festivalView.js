import { fxAudio, sound } from "./audio.js";
import { FIXED_DT, MAX_FRAME_DT } from "./perf.js";
import { Flight, FLIGHT_ROUTES } from "./flight.js";
import { NightSky } from "./nightSky.js";
import { cropIcon } from "./harvest.js";
import { chapters, provisions, wishes, canFly, launch, land, makeWish } from "./festival.js";

const button=(id,text,cl="",attr="")=>`<button data-action="festival:${id}" class="${cl}" ${attr}>${text}</button>`;
const enter='<kbd>Enter</kbd>';
const back=button("back","‹　返回 <kbd>Esc</kbd>","nf-back");
const emblem='<img src="./art/foxLight.webp" alt="">';
const command=`<span><kbd>WASD</kbd> / 方向键掌舵</span><span><kbd>空格</kbd> 冲刺破棘</span><span><kbd>Esc</kbd> 暂停</span>`;
const sceneArt=i=>new URL(`../art/starlit${i+1}.webp`,import.meta.url).href;
const titles=["灯火与初遇","风起，万家灯明","一千盏灯的归途"];
const numbers=["Ⅰ","Ⅱ","Ⅲ"];
const left=["KeyA","ArrowLeft"],right=["KeyD","ArrowRight"];
const launchMenu=`<div class="nf-fireflies" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="left:${i*41%100}%;top:${i*57%94}%;animation-delay:-${i*.74}s"></i>`).join("")}</div>`;
export const festivalHtml=`<section id="night-flight" role="dialog" aria-label="星灯夜航">
  <div class="nf-flight" hidden>
    <canvas width="1280" height="720" aria-label="夜航赛道"></canvas>
    <div class="nf-instruments">
      <div class="nf-left"><b id="nf-course"></b><div id="nf-hearts"></div></div>
      <div class="nf-center"><span id="nf-time"></span><div class="nf-meter"><div id="nf-progress"></div></div></div>
      <div class="nf-right"><b id="nf-stars"></b><span id="nf-points"></span>${button("pause","Ⅱ","nf-pause",'title="暂停 · Esc" aria-label="暂停"')}</div>
    </div>
    <div class="nf-foot"><span><kbd>WASD</kbd> 掌舵</span><span id="nf-dash"></span><span>上路双星　·　下路补灯心</span></div>
    <div id="nf-flash" role="status"></div>
    <div id="nf-seq"></div>
  </div>
  <div class="nf-ui"></div>
</section>`;

function rewardChoices(s) {
  const a=s.festival;
  if (!a.medals[0]) return "";
  return `<aside class="nf-charms">
    ${a.medals[2]?button("wish",a.wish?wishes[a.wish]:"向星钟许愿","nf-pill"):""}
    ${button("lamp",emblem+(a.equipped?"收起狐灯":"带上狐灯"),"nf-pill",`aria-pressed="${a.equipped}"`)}
  </aside>`;
}
function chart(s,i,boost) {
  const a=s.festival, ch=chapters[i], rt=FLIGHT_ROUTES[i], record=a.best[i];
  const tabs=chapters.map((o,j)=>{
    const ok=canFly(s,j);
    const icon=ok?a.medals[j]||numbers[j]:'<i class="nf-lock"></i>';
    return button("route"+j,`<span>${icon}</span>${o.title}`,"nf-route",
      `aria-pressed="${i===j}" ${ok?"":'disabled title="完成前一程解锁"'}`);
  }).join("");
  const packs=provisions.map((o,j)=>{
    const n=o.id?s.cottage.pantry[o.id]:1;
    const img=o.id?cropIcon(o.id):'<span class="nf-empty">◇</span>';
    return button("pack"+j,`${img}<span>${o.name}${j?` <small>×${n}</small>`:""}<em>${o.effect}</em></span>`,
      "nf-pack",`aria-pressed="${boost===j}" ${n>0?"":'disabled title="请先去农场收获"'}`);
  }).join("");
  return `${launchMenu}${back}${rewardChoices(s)}
    <div class="nf-page">
      <div class="nf-kicker">铃谷纪行　✧　星灯祭</div>
      <h1>星灯夜航</h1>
      <nav class="nf-routes" aria-label="选择航线">${tabs}</nav>
      <article class="nf-letter">${ch.story}</article>
      <div class="nf-detail"><span><b>${rt.duration}</b> 秒</span><span>收集 <b>${rt.goal}</b> 星并抵达终点</span>
        <span>${record?"最佳 "+record+" 分":"首通 · "+ch.reward}</span></div>
      <div class="nf-provisions">随行补给 <small>${boost?"起飞消耗 1 份 · 途中退出不返还":"可选 · 来自风铃农场"}</small></div>
      <div class="nf-packs">${packs}</div>
      <div class="nf-controls">${button("play","启　程 "+enter,"nf-main")}${button("help","飞行指南","nf-minor")}
        ${a.medals[i]?button("gallery","回看画卷","nf-minor"):""}</div>
    </div>`;
}

function playEffect(kind,combo) {
  switch (kind) {
    case "star": sound(860+Math.min(combo,24)*13,.19,.019,1.025); break;
    case "double": sound(1420,.27,.029,1.08); sound(2080,.15,.016,1.02,.06); break;
    case "heal": fxAudio("loot"); break;
    case "dash": fxAudio("flyTakeoff"); break;
    case "break": fxAudio("pop");break;
    case "hit": sound(225,.26,.075,.28,0,"triangle"); break;
    case "goal": fxAudio("featherCombo");break;
    case "win": fxAudio("evolve");break;
    case "lose": fxAudio("flyLand");break;
  }
}
function overlay(title,content,buttons,topic="星灯夜航") {
  return `<div class="nf-screen"><div class="nf-sheet"><div class="nf-kicker">${topic}</div>
    <h2>${title}</h2>${content}<div class="nf-controls">${buttons}</div></div></div>`;
}

export class FestivalView {
  constructor(root,s,atlas,low,reduced,save,exit) {
    this.root=root.querySelector("#night-flight");
    this.root.classList.toggle("nf-still",reduced);
    this.s=s;
    this.save=save;
    this.exit=exit;
    this.deck=this.root.querySelector(".nf-flight");
    this.ui=this.root.querySelector(".nf-ui");
    this.ctx=this.deck.querySelector("canvas").getContext("2d",{alpha:false});
    this.hud={};
    for(const e of this.deck.querySelectorAll("[id]")) this.hud[e.id.slice(3)]=e;
    this.sky=new NightSky(s,atlas,low,reduced);
    this.input={x:0,y:0,dash:false};
    this.keys=new Set();
    this.i=Math.min(2,s.festival.medals.filter(Boolean).length);
    this.boost=0;
    this.reset();
    this.menu();
  }
  reset() {
    this.keys.clear();
    this.queuedDash=false;
    this.acc=0;
  }
  menu() {
    this.reset();
    this.mode="menu";
    this.deck.hidden=true;
    this.f=null;
    this.sky.select(this.i);
    this.ui.innerHTML=chart(this.s,this.i,this.boost);
  }
  help() {
    this.mode="help";
    this.ui.innerHTML=overlay("沿着星河飞吧",`<p class="nf-legend">${command}</p>
      <p>星星够了还要飞到终点。碰到红荆棘会损失一格灯心，冲刺可以击碎荆棘。青色风带会把你往上或往下推。</p>
      <p>岔路上方有双星，下方有补充灯心的青灯。连续拾取星星可加分，间隔超过两秒或受伤会中断连击。</p>
      <p>冲击 S 级需要最高连击达到 24，且星数与破棘数的两倍相加至少达到 ${[105,126,147][this.i]}。</p>`,
      button("back","了解了 "+enter,"nf-main"));
  }
  wish(from) {
    this.beforeWish=from;
    this.mode="wish";
    const w=this.s.festival.wish;
    this.ui.innerHTML=overlay("把心愿寄给星钟",`<div class="nf-fox">${emblem}</div>
      <p>${w?"已经许下「"+wishes[w]+"」。":"狐灯轻轻晃了晃。"}选花瓣或星芒，随时都能换。</p>
      <div class="nf-choices">${button("wish1","✿　"+wishes[1],"nf-pill")}${button("wish2","✧　"+wishes[2],"nf-pill")}</div>`,
      button("back","返回 <kbd>Esc</kbd>","nf-minor"));
  }
  countdown() {
    this.reset();
    this.mode="count";
    this.elapsed=this.flashTime=this.arrival=this.prevCount=0;
    this.deck.classList.remove("arriving");
    this.seed=(Math.random()*0xffffffff)>>>0;
    this.f=new Flight(this.i,this.boost,this.seed);
    this.deck.hidden=false;
    this.hud.course.textContent=numbers[this.i]+"　"+chapters[this.i].title;
    this.hud.flash.textContent="";
    this.hud.seq.innerHTML=`<div><b>3</b><p>${chapters[this.i].hint}</p><small>${command}</small></div>`;
    this.counter=this.hud.seq.querySelector("b");
    this.ui.innerHTML="";
    this.update(true);
    this.draw();
    fxAudio("flyTakeoff");
  }
  takeOff() {
    const f=launch(this.s,this.i,this.boost,this.seed);
    if(!f) {this.boost=0;this.menu();return;}
    this.f=f;
    // Fetch the matching illustration during flight, never in a paint call.
    this.preload=new Image();
    this.preload.src=sceneArt(this.i);
    if (this.boost) this.save();
    this.boost=0;
    this.hud.seq.innerHTML="";
    this.mode="flying";
    f.onEvent=kind=>this.event(kind);
    this.flash("收集 "+f.goal+" 颗星，飞到终点",1.8);
  }
  flash(text,duration=1) {
    this.hud.flash.textContent=text;
    this.flashTime=duration;
  }
  event(kind) {
    playEffect(kind,this.f.combo);
    if(kind==="goal") this.flash("星光已集齐　·　飞到终点！",2.3);
    if((kind==="star"||kind==="double") && this.f.combo && this.f.combo%20===0 && this.flashTime<=0)
      this.flash("✦　"+this.f.combo+" 连　✦",1.1);
    if(kind==="break") this.flash("破棘！",.6);
    if(kind==="hit") this.flash("灯心 −1",.78);
    if(kind==="heal") this.flash("青灯护航",.8);
  }
  blur() {
    this.reset();
    if(this.mode==="flying" || this.mode==="count") this.pause();
  }
  pause() {
    this.reset();
    this.paused=this.mode;
    this.mode="pause";
    const spent=this.paused==="flying" && this.f.boost;
    this.ui.innerHTML=overlay("停在这片星空",`<p class="nf-legend">${command}</p>
      <p>${spent?"本次补给已使用，返回后可重新选取。":"返回航线将结束本次飞行。"}</p>`,
      button("menu","返回航线","nf-minor")+button("resume","继续飞行 "+enter,"nf-main"),chapters[this.i].title);
  }
  finish() {
    const f=this.f;
    this.receipt=land(this.s,f);
    if(this.receipt) this.save();
    this.reset();
    if (!this.receipt || this.sky.reduced) return this.result();
    this.mode="arrival";
    this.deck.classList.add("arriving");
    this.arrival=FIXED_DT;
    this.ui.innerHTML=`<div class="nf-caption">${["你也在等我吗？","听，风铃又响了。","你终于回家了。"][this.i]}</div>`+
      button("skip","跳过 <kbd>Enter</kbd>","nf-back");
  }
  result() {
    this.reset();
    const f=this.f, r=this.receipt, ch=chapters[this.i];
    const next=f.won && this.i<2;
    const hint=f.hearts?"还差 "+Math.max(0,f.goal-f.stars)+" 颗星。试试飞向岔路上方的双星。":"灯心熄灭了。下路的青灯能补充灯心，空格可以冲破荆棘。";
    this.mode="result";
    const score=`<div class="nf-record"><strong>${f.rank}</strong><span>${f.score} 分<small>${r?.record?"新纪录":"本次得分"}</small></span>
      <span>${f.stars} / ${f.goal}<small>收集星光</small></span><span>${f.bestCombo}<small>最高连击</small></span><span>${f.breaks}<small>击碎荆棘</small></span></div>`;
    const nav=button("menu","航线图","nf-minor");
    if(!r) {
      this.ui.innerHTML=overlay("再试一次吧",score+"<p>"+hint+"</p>",nav+
        button("play","轻装重试 "+enter,"nf-main"),numbers[this.i]+"　"+ch.title);
      return;
    }
    this.ui.innerHTML=`<div class="nf-memory" style="--scene:url('${sceneArt(this.i)}')">
      ${launchMenu}
      <div class="nf-page">
        <div class="nf-kicker">${r.first?"初次抵达":"平安抵达"}　✦　${ch.title}</div>
        <h2>${titles[this.i]}</h2>
        <article class="nf-letter">${ch.after}</article>
        ${score}
        <div class="nf-loot">金币 +${r.coins} ${r.first?"　星矿 +"+r.ore+"　解锁 · "+ch.reward:""}</div>
        <div class="nf-controls">
          ${next?button("next","下一程 "+enter,"nf-main"):button("wish","许下心愿 "+enter,"nf-main")}
          ${button("gallery","查看原画","nf-minor")}${nav}
        </div>
      </div>
    </div>`;
  }
  gallery(i=this.i) {
    if(!this.s.festival.medals[i]) return;
    if(this.mode!=="gallery") this.beforeGallery=this.mode;
    this.mode="gallery";
    this.slide=i;
    const pages=this.s.festival.medals.filter(Boolean).length;
    this.ui.innerHTML=`<section class="nf-gallery">
      <img src="${sceneArt(i)}" alt="${titles[i]}">
      <div class="nf-gallery-bar">
        ${button("back","‹ 返回 <kbd>Esc</kbd>","nf-pill")}
        <div>${button("prev","‹","nf-arrow",'aria-label="上一张"'+(pages<=1?" disabled":""))}
          ${i+1} / ${pages}　${titles[i]} ${button("forward","›","nf-arrow",'aria-label="下一张"'+(pages<=1?" disabled":""))}</div>
        <a class="nf-pill" href="${sceneArt(i)}" download="铃谷纪行 · ${titles[i]}.webp">下载壁纸 ↓</a>
      </div>
    </section>`;
  }
  act(id) {
    const m=this.mode;
    if(m==="arrival") return this.result();
    if((m==="menu"||m==="result") && id==="gallery") return this.gallery();
    if(m==="gallery") {
      if(id==="back") return this.beforeGallery==="result"?this.result():this.menu();
      const pages=this.s.festival.medals.filter(Boolean).length;
      if(id==="prev"||id==="forward") this.gallery((this.slide+(id==="prev"?pages-1:1))%pages);
      return;
    }
    if(id==="back") {
      if(m==="menu") return this.exit();
      if(m==="count") return this.menu();
      if(m==="flying") return this.pause();
      if(m==="pause") return this.act("resume");
      if(m==="wish" && this.beforeWish==="result") return this.result();
      return this.menu();
    }
    if(id==="pause" && (m==="count"||m==="flying")) return this.pause();
    if(id==="resume" && m==="pause"){
      this.reset();
      this.ui.innerHTML="";
      this.mode=this.paused;
      return;
    }
    if(id==="menu" && (m==="pause"||m==="result")) return this.menu();
    if(id==="play" && (m==="menu"||m==="result")) return this.countdown();
    if(id==="next" && m==="result" && canFly(this.s,this.i+1)){
      this.i++; return this.menu();
    }
    if(id==="wish" && this.s.festival.medals[2]) return this.wish(m);
    if(m==="wish" && id.startsWith("wish") && makeWish(this.s,+id.slice(4))){
      this.save();
      fxAudio("evolve");
      return this.menu();
    }
    if(m!=="menu") return;
    if(id==="help") return this.help();
    if(id==="lamp" && this.s.festival.medals[0]) {
      this.s.festival.equipped=!this.s.festival.equipped;
      this.save();
    } else if(id.startsWith("route") && canFly(this.s,+id.slice(5))) this.i=+id.slice(5);
    else if(id.startsWith("pack")){
      const b=+id.slice(4), item=provisions[b];
      if(!item || (b && !this.s.cottage.pantry[item.id])) return;
      this.boost=b;
    } else return;
    sound(690,.16,.019,1.3);
    this.menu();
  }
  key(k) {
    if(this.mode==="arrival" && (k==="Space"||k==="Enter")) return this.result();
    if(k==="Escape") return this.act("back");
    const m=this.mode;
    if(k==="Enter") {
      if(m==="result") return this.act(this.f.won?(this.i===2?"wish":"next"):"play");
      if(m==="pause") return this.act("resume");
      if(m==="help") return this.menu();
      if(m==="menu") return this.countdown();
    }
    if(m==="gallery"){
      if(left.includes(k)) this.act("prev");
      if(right.includes(k)) this.act("forward");
    }
    if(m==="menu"){
      if(left.includes(k)) this.act("route"+(this.i-1));
      if(right.includes(k)) this.act("route"+(this.i+1));
      if(/^Digit[1-3]$/.test(k)) this.act("pack"+(+k.slice(5)-1));
    }
    if(m==="count"||m==="flying"){
      this.keys.add(k);
      if(m==="flying" && k==="Space") this.queuedDash=true;
    }
  }
  release(k) {this.keys.delete(k);}
  update(force=false) {
    const f=this.f,h=this.hud;
    if(force||this.health!==f.hearts){
      this.health=f.hearts;
      h.hearts.innerHTML='<i></i>'.repeat(f.hearts)+'<i class="out"></i>'.repeat(f.maxHearts-f.hearts);
      h.hearts.setAttribute("aria-label","灯心 "+f.hearts);
    }
    const seconds=Math.ceil(f.duration-f.t);
    if(force||seconds!==this.seconds){
      this.seconds=seconds;
      h.time.textContent="距终点　"+seconds+" s";
    }
    if(force||this.score!==f.score ||this.combo!==f.combo){
      this.score=f.score;
      this.combo=f.combo;
      h.stars.textContent="✦ "+f.stars+" / "+f.goal;
      h.points.textContent=f.score+" 分　"+f.combo+" 连";
      h.stars.classList.toggle("lit",f.stars>=f.goal);
    }
    const dash=Math.ceil(f.dashCd*10);
    if(force||this.dash!==dash){
      this.dash=dash;
      h.dash.textContent=dash?"冲刺　"+(dash/10).toFixed(1)+" s":"空格　冲刺破棘";
      h.dash.classList.toggle("lit",!dash);
    }
    const progress=Math.floor(500*f.t/f.duration);
    if(force||this.progress!==progress){
      this.progress=progress;
      h.progress.style.transform="scaleX("+progress/500+")";
    }
    if(this.flashTime<=0 && h.flash.textContent) h.flash.textContent="";
  }
  step() {
    this.elapsed+=FIXED_DT;
    const f=this.f;
    if(this.mode==="arrival"){
      this.sky.step(null);
      this.arrival+=FIXED_DT;
      if(this.arrival>=2.5) this.result();
      return;
    }
    this.sky.step(f);
    if(this.mode==="count"){
      const d=3-Math.floor(this.elapsed/.8);
      if(d<=0) this.takeOff();
      else if(this.prevCount!==d){
        this.prevCount=d;
        this.counter.textContent=d;
        sound(580+(3-d)*110,.18,.025,1.2);
      }
      return;
    }
    this.flashTime-=FIXED_DT;
    const k=this.keys, input=this.input;
    input.x=Number(k.has("KeyD")||k.has("ArrowRight"))-Number(k.has("KeyA")||k.has("ArrowLeft"));
    input.y=Number(k.has("KeyS")||k.has("ArrowDown"))-Number(k.has("KeyW")||k.has("ArrowUp"));
    input.dash=this.queuedDash;
    this.queuedDash=false;
    f.step(input);
    if(f.done) this.finish();
  }
  draw() {
    this.sky.paint(this.ctx,this.f,this.elapsed,this.arrival);
    this.update();
  }
  tick(dt) {
    if(this.mode!=="count" && this.mode!=="flying" && this.mode!=="arrival") return;
    this.acc+=Math.min(MAX_FRAME_DT,dt);
    while(this.acc>=FIXED_DT) {
      this.acc-=FIXED_DT;
      this.step();
    }
    if(this.f) this.draw();
  }
}
