// 醒狮踏鼓. The rendering clock, cues and scoring share the game's 120 Hz ticks.
import { FIXED_DT, MAX_FRAME_DT } from "./perf.js";
import { sound } from "./audio.js";
import { LionStage } from "./lionArt.js";

// One symbol = one subdivision. Silent subdivisions are intentional rests.
// Contact windows never overlap, including the two quick strikes on a roll.
const charts = [
  {name:"迎春", beat:46, perfect:13, good:22,
   phrases:["F-J-F-J-", "F-F-J-J-", "J-F-J-FF", "J-J-F-F-", "F-JJ-F-J", "F-F-J-J-", "F-J-F-J-"]},
  {name:"登高", beat:35, perfect:9, good:16,
   phrases:["F-J-F-J-", "FF-JJ-F-", "J-F-J-JF", "FJJ-F-J-", "F-JJ-FJ-", "J-FFJ-J-", "F-JJ-F--", "J-F-J-F-", "FJ-F-JF-", "FF-JJ-FJ"]},
];
const startTicks=300;
export const LION_CHARTS=charts.map(chart=>{
  const notes=[];
  const pattern=chart.phrases.join("");
  for(let i=0;i<pattern.length;i++){
    const c=pattern[i];
    if(c!=="-") notes.push({at:startTicks+i*chart.beat, side:c==="F"?0:1});
  }
  return {...chart,notes,end:notes.at(-1).at+96};
});

export class DrumRound {
  constructor(level=0) {
    this.chart=LION_CHARTS[level===1?1:0];
    this.level=level===1?1:0;
    this.index=this.t=this.chain=this.combo=this.perfect=this.good=this.miss=this.stray=0;
    this.done=false;
  }

  get score() {
    return Math.max(0, Math.round(10000*(this.perfect + this.good*.8 - this.stray*.36)/this.chart.notes.length));
  }

  get rank() {
    return this.score>=9000?"S":this.score>=7500?"A":this.score>=6000?"B":"C";
  }

  get won() {return this.score>=6000;}
  get next() { return this.chart.notes[this.index]; }

  step() {
    if(this.done) return;
    this.t++;
    if(this.t>=this.chart.end) this.done=true;
    if(this.next && this.t>this.next.at+this.chart.good) {
      this.index++;
      this.chain=0;
      this.miss++;
      return "漏拍";
    }
  }

  strike(side) {
    if(this.done || (side!==0 && side!==1) || !this.next) return;
    const note=this.next, delta=this.t-note.at;
    // The opening beats allow a sound check without affecting the score.
    if(this.index===0 && delta < -this.chart.good) return;
    if(delta < -this.chart.good || note.side!==side) {
      this.stray++;
      this.chain=0;
      return delta < -this.chart.good?"稍早":"换鼓";
    }
    this.index++;
    this.combo=Math.max(this.combo,++this.chain);
    if (Math.abs(delta)<=this.chart.perfect) {
      this.perfect++;
      return "绝妙";
    }
    this.good++;
    return "合拍";
  }

  report() {
    if(!this.done) return null;
    return {score:this.score, combo:this.combo, rank:this.rank, won:this.won};
  }
}

// Drum membrane and rim transients feed the existing limited SFX path.
function strikeSound(side,accent) {
  const pitch=side?208:134, intensity=accent?1:.66;
  sound(pitch*1.7,.082,.091*intensity,.37,0,"triangle");
  sound(pitch,.43,.134*intensity,.57);
  sound(pitch*4.3,.074,.024*intensity,.48,0,"triangle");
}
const drum=(key,i)=>`<button class="lg-pad" data-drum="${i}" aria-label="${i?"青鼓 J":"朱鼓 F"}"><kbd>${key}</kbd></button>`;
const button=(label,cmd,cl="")=>`<button class="lg-btn ${cl}" data-lg="${cmd}">${label}</button>`;
const exit=button("‹　回年集 <kbd>Esc</kbd>","exit","lg-corner");
const pads=`<div class="lg-drums">${drum("F",0)}${drum("J",1)}</div>`;
const main=label=>button(label+" <kbd>Enter</kbd>","start","lg-gold");
const intro=level=>`${exit}
  <div class="lg-menu">
    <div class="lg-kicker">金鼓贺岁　·　南狮献瑞</div>
    <h1>醒狮踏鼓</h1>
    <div class="lg-choices">${LION_CHARTS.map(({name,notes,end},i)=>`
      <button class="lg-choice" data-lg="${i}" aria-pressed="${i===level}">
        <strong>${name}</strong>${i?"进阶":"入门"}　·　${notes.length} 拍　/　${Math.ceil(end*FIXED_DT)} 秒
      </button>`).join("")}</div>
    <p>鼓点从右向左移动，落进金圈时敲鼓。<br>按 <b class="lg-red">F</b> 敲朱鼓，按 <b class="lg-jade">J</b> 敲青鼓，也能直接点鼓面。</p>
    <p class="lg-note">达到 6,000 分即可过关。错鼓和抢拍会扣分。</p>
    ${main("开　演")}
  </div>
  <div class="lg-practice">试敲两下，唤醒小狮子</div>${pads}`;

const hud=`<div class="lg-score"><em>得分</em><strong>0</strong><span> / 10,000</span></div>
  <div class="lg-goal">过关目标　6,000</div>
  <div class="lg-combo"><strong>0</strong> 连击</div>
  <div class="lg-track"><div></div></div>
  ${button("Ⅱ　暂停 <kbd>Esc</kbd>","pause","lg-corner") + pads}`;

const ranks='<div class="lg-ranks">B　6,000　　A　7,500　　S　9,000</div>';
const pause=`<div class="lg-overlay"><div class="lg-kicker">醒狮踏鼓</div>
  <h2>歇一歇</h2>
  ${ranks}
  <p>对准金圈，朱鼓按 F，青鼓按 J。</p>
  <div>${button("重新选场","menu")}${button("继续 <kbd>Enter</kbd>","resume","lg-gold")}</div>
</div>`;

const finish=r=>`<div class="lg-overlay">
  <div class="lg-kicker">${r.chart.name}　·　${r.won?"瑞狮献彩":"再擂一鼓"}</div>
  <h2><span>${r.rank}</span> ${r.score.toLocaleString("en-US")}<small> 分</small></h2>
  ${ranks}
  <div class="lg-stats">
    <div>绝妙<b>${r.perfect}</b></div><div>合拍<b>${r.good}</b></div>
    <div>漏拍<b>${r.miss}</b></div><div>错鼓 / 抢拍<b>${r.stray}</b></div>
    <div>最高连击<b>${r.combo}</b></div>
  </div>
  <p class="lg-reward"></p>
  <div>${button("回年集","exit")}${button("换难度","menu")}${main("再来一局")}</div>
</div>`;

export class LionGame {
  constructor(container,{reduced=false,low=false,onExit,onFinish}={}) {
    container.innerHTML=`<div class="lg-stage" role="dialog" aria-label="醒狮踏鼓">
      <div class="lg-board">
        <canvas width="1280" height="720" aria-label="鼓点由右向左移动，到金圈时按对应的 F 或 J"></canvas>
        <div class="lg-ui"></div>
      </div>
    </div>`;
    this.root=container.firstElementChild;
    this.display=this.root.querySelector(".lg-ui");
    if(reduced) this.root.classList.add("lg-still");
    this.onExit=onExit;
    this.onFinish=onFinish;
    this.difficulty=0;
    this.keys=new Set();
    this.stage=new LionStage(this.root.querySelector("canvas"), low, reduced);
    this.root.addEventListener("click",e=>{
      const cmd=e.target.closest("[data-lg]")?.dataset.lg;
      if(cmd!==undefined) this.act(cmd);
      if(!e.detail && e.target.closest("[data-drum]")) this.hit(+e.target.closest("[data-drum]").dataset.drum);
    });
    this.root.addEventListener("pointerdown",e=>{
      const pad=e.target.closest("[data-drum]");
      if(!pad || e.button!==0) return;
      e.preventDefault();
      this.hit(+pad.dataset.drum);
    });
    this.menu();
  }

  show(mode,html) {
    this.acc=0;
    this.mode=mode;
    this.root.dataset.mode=mode;
    this.display.innerHTML=html;
    this.pads=this.display.querySelectorAll("[data-drum]");
  }
  menu() {
    this.round=null;
    this.stage.reset();
    this.show("menu",intro(this.difficulty));
    this.stage.draw(null);
  }
  play(resume=false) {
    if(!resume) {
      this.round=new DrumRound(this.difficulty);
      this.stage.reset();
    }
    this.show("play",hud);
    this.score=this.display.querySelector(".lg-score strong");
    this.goal=this.display.querySelector(".lg-goal");
    this.chain=this.display.querySelector(".lg-combo strong");
    this.progress=this.display.querySelector(".lg-track div");
    this.update();
    this.progress.style.transform="scaleX("+this.round.t/this.round.chart.end+")";
    this.stage.draw(this.round);
  }
  update() {
    this.score.textContent=this.round.score.toLocaleString("en-US");
    this.chain.textContent=this.round.chain;
    this.goal.textContent=this.round.won?"◆　已达标　"+this.round.rank+" 级":"过关目标　6,000";
  }
  complete() {
    if(this.mode!=="play"||!this.round?.done) return;
    const result=this.round.report();
    this.show("result",finish(this.round));
    this.stage.reset();
    this.stage.draw(null,result.rank);
    const note=this.display.querySelector(".lg-reward");
    let message=this.onFinish?.(result);
    if(!message) message=result.won?"锣鼓齐鸣，满堂喝彩！":"6,000 分过关，等鼓点进入金圈再敲哦。";
    note.textContent=message;
    if(result.won) strikeSound(0,true);
  }
  act(cmd) {
    const m=this.mode;
    if(m==="closed") return;
    if(cmd==="exit" && (m==="menu" || m==="result")) {
      this.mode="closed";
      this.onExit?.();
      return;
    }
    if(cmd==="pause" && m==="play") return this.show("pause",pause);
    if(cmd==="resume" && m==="pause") return this.play(true);
    if(cmd==="menu" && (m==="pause" || m==="result")) return this.menu();
    if(cmd==="start" && (m==="menu" || m==="result")) return this.play();
    if((cmd==="0"||cmd==="1") && m==="menu") {
      this.difficulty=Number(cmd);
      this.menu();
    }
  }
  key(code) {
    if(this.keys.has(code) || this.mode==="closed") return;
    this.keys.add(code);
    const m=this.mode;
    if(code==="Escape") return this.act(m==="play"?"pause":m==="pause"?"resume":"exit");
    if(code==="Enter" || code==="NumpadEnter") return this.act(m==="pause"?"resume":"start");
    if(code==="KeyF" || code==="KeyJ") return this.hit(code==="KeyF"?0:1);
    if(m==="menu" && (code==="ArrowLeft" || code==="ArrowRight")) this.act(code==="ArrowLeft"?"0":"1");
  }
  release(code) {this.keys.delete(code);}
  blur() {
    this.keys.clear();
    if(this.mode==="play") this.act("pause");
  }
  hit(side) {
    if(this.mode!=="play" && this.mode!=="menu") return;
    const verdict=this.round?.strike(side);
    const win=!verdict || verdict==="合拍" || verdict==="绝妙";
    strikeSound(side,win);
    this.stage.cue(side,verdict,this.round?.chain);
    const pad=this.pads[side];
    pad.classList.add("struck");
    if(this.round) this.update();
  }
  tick(dt) {
    if(this.mode!=="play" && this.mode!=="menu" && this.mode!=="result") return;
    this.acc+=Math.max(0,Math.min(MAX_FRAME_DT,dt));
    const r=this.mode==="play"?this.round:null;
    while(this.acc>=FIXED_DT) {
      this.acc-=FIXED_DT;
      if(r) {
        const missed=r.step();
        if(r.t<startTicks && r.t%75===0) {
          sound(416,.094,.037,.63,0,"triangle");
          sound(820,.043,.021,.48);
        }
        if(missed) {this.stage.cue(0,missed);this.update();}
        if(r.done) return this.complete();
      }
      this.stage.step();
      for(let i=0;i<this.pads.length;i++) if(this.stage.tick===this.stage.last[i]+14) this.pads[i].classList.remove("struck");
    }
    if(r) this.progress.style.transform="scaleX("+r.t/r.chart.end+")";
    this.stage.draw(r,this.mode==="result"?this.round.rank:undefined);
  }
  destroy() {
    this.mode="closed";
    this.keys.clear();
    this.root.remove();
    this.stage=null;
    this.round=null;
  }
}
