import {trySuit, wearing, seals, riddles, solve, dishes, serve, dance, claimSpring} from "./spring.js";
import {prepareOutfit} from "./wardrobe.js";
import {LumiRig} from "./rig.js";
import {weaponStyle} from "./gear.js";
import {cropIcon} from "./harvest.js";
import {LionGame} from "./lion.js";
import {River,styles,greetings} from "./river.js";
import {glyph,strokes,brushSheet,dumpling} from "./springArt.js";
import {fxAudio,sound} from "./audio.js";
import {FIXED_DT, MAX_FRAME_DT} from "./perf.js";

const btn=(id,title,cl="",props="")=>`<button class="sp-btn ${cl}" data-sp="${id}" ${props}>${title}</button>`;
const back=btn("back","‹　回年集　<kbd>Esc</kbd>","sp-glass sp-back");
const done=btn("back","回年集　›","sp-gold");
const sticker='<i class="sp-seal">福</i>';
const title=(tag,h)=>`<div class="sp-small">${tag}</div><h2>${h}</h2>`;
const full=n=>n===5;
const min=(x,cap)=>Math.min(cap,x);

export class SpringView{
  constructor(root,s,atlas,low,reduced,save,exit){
    this.root=root;
    this.s=s;
    this.a=s.spring;
    this.atlas=atlas;
    this.low=low;this.reduced=reduced;
    this.commit=save;this.exit=exit;
    this.look=s.life.outfit.dress===4?4:3;
    this.root.classList.toggle("sp-reduced",reduced);
    this.root.onclick=e=>{
      const b=e.target.closest("[data-sp]");
      if(b && !b.disabled)this.act(b.dataset.sp);
    };
    this.root.onpointerdown=e=>{
      if(e.button!==0)return;
      if(e.target.closest("#sp-ink"))this.writeAt(e);
      if(e.target.id==="sp-river"){
        if(this.river.frozen)return this.note("已定格，按 P 继续燃放。");
        const r=e.target.getBoundingClientRect();
        this.river.launch((e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height);
      }
    };
    this.root.onpointermove=e=>{
      if(e.buttons===1&&e.target.closest("#sp-ink"))this.writeAt(e);
    };
    this.home();
  }
  clear(){
    this.game?.destroy();
    this.game=this.river=this.meter=this.display=this.byline=this.plaque=null;
    this.acc=this.t=0;
  }
  destroy(){
    this.clear();
    this.root.onclick=this.root.onpointerdown=this.root.onpointermove=null;
  }
  show(mode,content,art="Street"){
    this.clear();
    this.root.classList.remove("sp-clean");
    this.mode=mode;
    this.root.dataset.page=mode;
    this.root.dataset.art=art;
    this.root.innerHTML=content;
  }
  note(text){
    const item=this.root.querySelector(".sp-notice");
    if(item)item.textContent=text;
  }
  home(message=""){
    const a=this.a,o=this.s.life.outfit,now=wearing(o),n=seals(a);
    const places=[
      ["lion","醒狮踏鼓",a.shows?"最高 "+a.best+" 分":"合拍敲鼓",a.shows],
      ["riddle","灯下猜谜",a.puzzles===12?"十二盏全亮":"点亮 "+min(3,a.puzzles)+" / 3",a.puzzles>=3],
      ["brush","挥毫写福",a.fu?"重温笔墨":"贴窗纳福",a.fu],
      ["meal","团圆家宴","送上 "+a.dinners+" / 3",a.dinners===3]
    ];
    const suit=(id,name)=>btn("wear"+id,`<i></i>${name}${now===id?"　✓":""}`,"sp-suit s"+id,`aria-pressed="${now===id}"`);
    this.show("home",`
      ${btn("back","‹　返回　<kbd>Esc</kbd>","sp-glass sp-back")}
      <div class="sp-side">${btn("decor","年饰　"+(a.decor?"开":"关"),"sp-glass",`aria-pressed="${a.decor}"`)}
      ${btn("art","赏原画","sp-glass")}</div>
      <main class="sp-book">
        <div class="sp-small">铃谷纪行　✦　新春年集</div>
        <div class="sp-brand"><h1>花灯映岁</h1><span>迎<br>春</span></div>
        <button data-sp="nian" class="sp-blurb ny-portal"><b>新 章</b> 年兽降临　·　幼兽缘　·　舞龙巡游　›</button>
        <div class="sp-flex">${suit(3,"锦鲤迎春")}${suit(4,"青瓷映雪")}
        ${a.prior?btn("restore","换回原装","sp-link"):"<small>点击穿戴</small>"}</div>
        <div class="sp-rule">年集四景</div>
        <nav class="sp-tickets">${places.map(([k,h,line,ok])=>btn(k,`${glyph(k)}<strong>${h}</strong><small>${line}</small>${ok?sticker:""}`,"sp-ticket")).join("")}</nav>
        <div class="sp-footer">${btn("gift",glyph("envelope")+`<span>${a.claimed?"新岁来信":full(n)?"拆压岁红包":"集五福　"+n+" / 5"}</span>　›`,"sp-gift"+(full(n)?" ready":""))}
        ${btn("sky",glyph("sky")+"看烟花　›","sp-gold sp-sky")}</div>
        <div class="sp-notice" aria-live="polite">${message||(a.claimed?"「福满天」烟花已解锁，可以去桥上放啦。":a.dressed?"新衣印已入册　·　小屋衣橱可自由混搭":"任选一套新衣，收下第一枚福印。")}</div>
      </main>
      ${now?`<button class="sp-figure" data-sp="turn" aria-label="转身查看新衣"><canvas width="500" height="390"></canvas><span>↻　转身</span></button>`:""}
      ${this.reduced?"":'<div class="sp-petals">'+Array.from({length:15},(_,i)=>`<i style="left:${(i*37%53)+46}%;animation-delay:-${i*1.1}s;animation-duration:${8+i%7}s"></i>`).join("")+'</div>'}
    `,this.look===4?"Jade":"Red");
    if(now){
      this.display=this.root.querySelector("canvas").getContext("2d");
      this.rig=new LumiRig();
      this.p={vx:0,vy:0,drawn:1,face:1,gait:{amplitude:0,speed:0,phase:0}};
      this.opts={atlas:this.atlas,outfit:o,player:this.p,preview:true,lite:this.low||this.reduced,
        weaponStyle:weaponStyle(this.s.gear.bag.find(g=>g.id===this.s.gear.equipped.weapon)),
        scale:this.s.dragon.appearance>=4?2:2.16,face:1,drawShadow:true,appearance:this.s.dragon.appearance};
      this.turn=0;
      this.rig.update(this.p,FIXED_DT,this.opts.appearance);
      if(message&&message.includes("换"))this.rig.dressReveal?.();
    }
  }
  face(){
    const d=this.turn=(this.turn+1)%4,p=this.p;
    p.face=this.opts.face=d===3?-1:1;
    p.vx=d===1?85:d===3?-85:0;
    p.vy=d===2?-85:0;
    p.gait.amplitude=p.gait.speed=d?.42:0;
    p.gait.phase=0;
  }
  paper(){
    const a=this.a;
    const list=[["换上任意一套新衣",a.dressed],["完整参加一次醒狮",a.shows],["答对三道灯谜",a.puzzles>=3],["写完一张福字",a.fu],["送出三盘饺子",a.dinners===3]];
    this.show("gift",`${back}<div class="sp-packet">
      ${title("小满　·　青羽　·　米菈",a.claimed?"见字如面":"五福盈门")}
      ${a.claimed?`<article>露弥，你来铃谷的第一天，问我为什么要把灯挂那么高。<br><br>那时我没敢说。我们都盼着，等你飞过很远很远的山，回头还能看见家的方向。<br><br>新年快乐。明年也一起吃饺子吧！</article>
        <p>已收下 188 金币、8 星矿和「福满天」烟花。</p>${btn("sky","去放福字烟花","sp-gold")}`
        :`<ul>${list.map(([label,ok])=>`<li><span>${label}</span>${ok?sticker:"○"}</li>`).join("")}</ul>
        <p>压岁钱 188 金币　·　星矿 × 8　·　福字烟花</p>${full(seals(a))?btn("open","开","sp-open"):done}`}</div>`);
  }
  riddle(index=this.a.puzzles%riddles.length){
    this.index=index;
    const [line,type,answers]=riddles[index];
    const repeat=this.a.puzzles===riddles.length;
    this.show("riddle",`${back}<div class="sp-scroll">
      ${title((repeat?"重温":"猜中三盏得福印")+"　·　第 "+(index+1)+" / 12 盏","灯下猜谜")}
      <div class="sp-lights">${riddles.map((_,i)=>`<i class="${i<this.a.puzzles?"sp-lit":""}">${glyph("riddle")}</i>`).join("")}</div>
      <p>${type}</p><h3>${line}</h3>
      <div class="sp-choices">${answers.map((v,i)=>btn("answer"+i,`<kbd>${i+1}</kbd>　${v}`)).join("")}</div>
      <div class="sp-explain" aria-live="polite">${repeat?"重温不重复领奖":"猜错也能继续试。每三盏灯另送一枚星矿。"}</div></div>`);
  }
  answer(i){
    const j=this.index, r=riddles[j];
    const choices=this.root.querySelectorAll(".sp-choices button");
    if(choices[i]?.disabled)return;
    const info=this.root.querySelector(".sp-explain");
    if(i!==r[3]){
      choices[i].disabled=true;
      info.textContent="灯还没亮，再猜猜看。";
      sound(240,.2,.02,.6);
      return;
    }
    const paid=solve(this.s,j,i);
    if(paid)this.commit();
    this.mode="solved";
    choices.forEach((b,k)=>{b.disabled=true;b.classList.toggle("right",k===i);});
    this.root.querySelectorAll(".sp-lights i")[j].classList.add("sp-lit");
    info.innerHTML=`<p>${r[4]}</p><b>${paid?"金币 +12"+(j%3===2?"　星矿 +1":"")+(j===2?"　灯谜印已入册":""):""}</b>
      <div class="sp-flex">${btn("back","回年集","sp-link")}${btn("next",j===11?"再猜一轮":"下一盏　›","sp-gold")}</div>`;
    fxAudio("loot");
  }
  brush(){
    this.strokeCount=0;
    this.show("brush",`${back}<div class="sp-brush">${title("笔墨工坊　·　十三笔","挥毫写福")}
    <div class="sp-sheet">${brushSheet(0)}</div>
    <p>依次点击发亮的笔画，或按空格落笔。</p>
    <div class="sp-actions">${btn("ink","落笔　0 / 13","sp-gold")}</div></div>`);
  }
  writeAt(e){
    if(this.strokeCount===13)return;
    const r=this.root.querySelector("#sp-ink").getBoundingClientRect();
    const x=(e.clientX-r.left)*200/r.width,y=(e.clientY-r.top)*200/r.height;
    if(e.target.matches(".lit")||strokes[this.strokeCount].some(([a,b])=>Math.hypot(x-a,y-b)<14))this.ink();
  }
  ink(){
    if(this.strokeCount>=13)return;
    const n=++this.strokeCount;
    this.root.querySelector(".sp-sheet").innerHTML=brushSheet(n);
    const a=this.root.querySelector(".sp-actions");
    sound(345+n*14,.14,.017,.6);
    if(n<13){a.firstElementChild.textContent="落笔　"+n+" / 13";return;}
    if(!this.a.fu){
      this.a.fu=true;
      this.commit();
    }
    this.root.querySelector(".sp-brush p").textContent=this.a.decor?"福字已贴到小屋圆窗、花园和农场。":"开启年饰，就能在家园看到福字。";
    a.innerHTML=btn("brush","再写一张","sp-link")+done;
    fxAudio("evolve");
  }
  meal(index=this.a.dinners%3){
    this.index=index;this.farm=false;
    const d=dishes[index],again=this.a.dinners===3;
    this.show("meal",`${back}<main class="sp-supper">
      ${title((again?"重温家宴":"年夜饭")+"　／　"+(index+1)+" · 3","团圆家宴")}
      <strong>${d[0]}</strong><blockquote>「${d[1]}」</blockquote>
      <section class="sp-stove">
        <p>选一种合心意的馅料</p>
        <div class="sp-choices">${[2,0,1].map(i=>btn("food"+i,cropIcon(dishes[i][2])+dishes[i][3])).join("")}</div>
        <p class="sp-notice" aria-live="polite">年集免费提供食材。${again?"重温不重复领奖。":"也可以带上自家种的蔬果。"}</p>
      </section></main>`,"Feast");
  }
  choose(i){
    const d=dishes[this.index],count=this.s.cottage.pantry[d[2]];
    if(i!==this.index)return this.note(d[0]+"笑着摇摇头。「再猜猜嘛！」");
    this.mode="picked";
    this.root.querySelector(".sp-stove").innerHTML=`<p>${d[4]}</p>
      <div class="sp-flex">${btn("free","用年集食材","sp-gold")}${this.a.dinners<3?btn("farm","用自家"+d[3]+" ×1","sp-glass",count?"":"disabled"):""}</div>
      <p class="sp-notice">${this.a.dinners<3?`家中有 ${count} 份${d[3]}。用自家食材可多得 2 星矿，端上桌时扣除。`:"一起再做一次吧。"}</p>`;
  }
  wrap(farm){
    this.mode="wrap";this.farm=farm;this.folds=this.t=0;
    this.root.querySelector(".sp-stove").innerHTML=`<div class="sp-fold">${dumpling(0)}</div>
      <div class="sp-gauge"><i></i></div>${btn("fold","捏花边　0 / 5","sp-gold")}
      <p class="sp-notice">按空格或点击捏褶。指针在金色区域内，一次能捏两褶。</p>`;
    this.meter=this.root.querySelector(".sp-gauge i");
    this.tick(0);
  }
  fold(){
    const double=Math.abs(this.mark-.5)<=.16;
    this.folds=min(5,this.folds+(double?2:1));
    sound(double?820:570,.2,.026,1.48);
    this.root.querySelector(".sp-fold").innerHTML=dumpling(this.folds);
    if(this.folds<5){
      this.root.querySelector('[data-sp="fold"]').textContent=(double?"一气呵成":"捏花边")+"　"+this.folds+" / 5";
      return;
    }
    this.meter=null;this.mode="serve";
    this.root.querySelector(".sp-gauge").remove();
    const b=this.root.querySelector('[data-sp="fold"]');
    b.dataset.sp="serve";b.textContent="端上桌　›";
    this.note(dishes[this.index][4]+"　·　热腾腾的饺子出锅啦！");
  }
  serve(){
    const j=this.index,d=dishes[j];
    let extra="";
    if(this.a.dinners<3){
      if(!serve(this.s,j,d[2],this.farm))return this.meal();
      extra="金币 +18"+(this.farm?"　星矿 +2":"")+(j===2?"　团圆印已入册":"");
      this.commit();
    }
    this.mode="fed";
    this.root.querySelector("blockquote").textContent="「"+d[5]+"」";
    this.root.querySelector(".sp-stove").innerHTML=`<p>${extra}</p>${j===2?done:btn("again","下一位　›","sp-gold")}`;
    fxAudio("loot");
  }
  sky(){
    this.show("sky",`<div class="sp-stage"><canvas id="sp-river" aria-label="点选夜空绽放烟花"></canvas>
      <canvas id="sp-plaque" width="320" height="900" hidden></canvas></div>
      ${back}<div class="sp-side">
        <input id="sp-by" placeholder="落款 · 最多八字" maxlength="16" aria-label="贺卡落款，最多八字" autocomplete="off" hidden>
        ${btn("sign","贺卡落款","sp-glass")}${btn("freeze","定格　P","sp-glass")}${btn("hide","隐去界面　H","sp-glass")}</div>
      <div class="sp-console">
        <p class="sp-notice" aria-live="polite">点击夜空放烟花，按 1 – ${this.a.claimed?4:3} 切换样式，空格燃放。</p>
        <div class="sp-tools">${styles.map((name,i)=>btn("type"+i,name,"",i===3&&!this.a.claimed?'disabled title="拆开压岁红包解锁"':"")).join("")}
        ${btn("auto","")}${btn("wish","")}${btn("save","保存贺卡","sp-gold")}</div>
      </div>`,"River");
    this.river=new River(this.root.querySelector("canvas"),this.low,this.reduced,this.a.claimed);
    this.byline=this.root.querySelector("#sp-by");
    this.plaque=this.root.querySelector("#sp-plaque");
    this.byline.oninput=()=>this.previewCard();
    this.syncRiver();
  }
  previewCard(){
    this.plaque.hidden=false;
    this.river.lettering(this.plaque.getContext("2d"),this.byline.value);
  }
  syncRiver(){
    const r=this.river;
    this.root.querySelector('[data-sp="freeze"]').textContent=r.frozen?"继续　P":"定格　P";
    this.root.querySelector('[data-sp="sign"]').textContent=this.byline.hidden?"贺卡落款":"收笔";
    this.root.querySelector('[data-sp="auto"]').textContent=r.auto?"暂停连发":"自动连发";
    this.root.querySelector('[data-sp="wish"]').textContent=greetings[r.wish]+"　↻";
    this.root.querySelectorAll('[data-sp^="type"]').forEach((b,i)=>b.setAttribute("aria-pressed",r.style===i));
  }
  lion(){
    this.show("lion","");
    this.game=new LionGame(this.root,{reduced:this.reduced,low:this.low,
      onFinish:result=>{const msg=dance(this.s,result);this.commit();return msg;},
      onExit:()=>this.home()});
  }
  art(){
    const jade=this.look===4;
    this.show("art",`<img class="sp-full" src="./art/spring${jade?"Jade":"Red"}.webp" alt="露弥的新春衣装">${back}
      <div class="sp-side">${btn("flip",jade?"锦鲤迎春":"青瓷映雪","sp-glass")}
      <a class="sp-btn sp-glass" href="./art/spring${jade?"Jade":"Red"}.webp" download="铃谷纪行 · ${jade?"青瓷映雪":"锦鲤迎春"}.webp">下载壁纸</a></div>`);
  }
  act(id){
    const m=this.mode;
    if(id==="back" && m==="art")this.look=wearing(this.s.life.outfit)||this.look;
    if(id==="back")return m==="home"?this.exit():this.home();
    if(m==="home"){
      if(id==="wear3"||id==="wear4"||id==="restore"){
        const choice=id==="restore"?0:+id.at(-1);
        if(!trySuit(this.s,choice))return;
        if(this.s.sky)Object.assign(this.s.sky,{suit:-1,ornament:0,cape:0});
        prepareOutfit(this.atlas,this.s.life.outfit,this.s.sky);
        this.commit();
        if(choice)this.look=choice;
        fxAudio("evolve");
        return this.home(choice?"已换好新衣，点击右下角的露弥可以转身。":"已换回原来的搭配。");
      }
      if(id==="nian")return this.chapter?.();
      if(id==="turn" && this.display)return this.face();
      if(id==="decor"){
        this.a.decor=!this.a.decor;
        this.commit();
        return this.home(this.a.decor?"年饰已挂上。":"年饰暂时收起了。小镇按 F3 随时回来。");
      }
      if(id==="gift")return this.paper();
      if(id==="brush")return this.brush();
      if(id==="lion")return this.lion();
      if(id==="riddle")return this.riddle();
      if(id==="meal")return this.meal();
      if(id==="art")return this.art();
    }
    if(id==="sky" && (m==="home"||m==="gift"))return this.sky();
    if(m==="gift"&&id==="open"&&claimSpring(this.s)){
      this.commit();fxAudio("evolve");this.paper();
    }
    if(m==="art"&&id==="flip"){this.look=7-this.look;this.art();}
    if(m==="riddle"&&/^answer[0-2]$/.test(id))this.answer(+id.at(-1));
    if(m==="solved"&&id==="next")this.riddle((this.index+1)%riddles.length);
    if(m==="brush" && id==="ink")this.ink();
    if(m==="brush" && id==="brush")this.brush();
    if(m==="meal"&&/^food[0-2]$/.test(id))this.choose(+id.at(-1));
    if(m==="picked"&&(id==="free"||id==="farm"))this.wrap(id==="farm");
    if(m==="wrap"&&id==="fold")this.fold();
    if(m==="serve"&&id==="serve")this.serve();
    if(m==="fed"&&id==="again")this.meal(this.index+1);
    if(m==="sky"){
      const r=this.river;
      if(id==="auto"){r.auto=!r.auto;r.next=r.elapsed+.3;}
      if(id==="wish"){
        r.wish=(r.wish+1)%greetings.length;
        this.previewCard();
      }
      if(id==="sign"){
        this.byline.hidden=!this.byline.hidden;
        if(!this.byline.hidden)this.byline.focus();
        this.previewCard();
      }
      if(id==="freeze"){
        r.frozen=!r.frozen;
        this.note(r.frozen?"烟花已定格。可以题字、保存贺卡，按 P 继续。":"点击夜空或按空格放烟花。");
      }
      if(id==="hide")this.root.classList.toggle("sp-clean");
      if(id==="save")this.note(r.postcard(this.byline.value)?"已生成「"+greetings[r.wish]+"」贺卡，看看浏览器的下载列表吧。":"画卷还在加载，请稍后再试。");
      if(/^type[0-3]$/.test(id) && (+id.at(-1)<3||this.a.claimed)){
        r.style=+id.at(-1);
        if(r.frozen)this.note("按 P 继续，点击夜空燃放新花样。");
        else r.launch(800,295);
      }
      this.syncRiver();
    }
  }
  key(k){
    const m=this.mode;
    if(m==="lion")return this.game.key(k);
    if(k==="Escape")return this.act("back");
    if(m==="brush"&&k==="Space")this.ink();
    if(m==="wrap"&&k==="Space")this.fold();
    if(m==="serve"&&k==="Enter")this.serve();
    if(m==="fed"&&k==="Enter")return this.index===2?this.home():this.meal(this.index+1);
    if(m==="solved"&&k==="Enter")return this.act("next");
    if(m==="riddle"&&/^Digit[123]$/.test(k))this.answer(+k.at(-1)-1);
    if(m==="art"&&k.startsWith("Arrow"))this.act("flip");
    if(m==="sky"){
      if(/^Digit[1234]$/.test(k))this.act("type"+(+k.at(-1)-1));
      if(k==="Space")this.river.launch(310+Math.random()*960,170+Math.random()*228);
      if(k==="KeyP")this.act("freeze");
      if(k==="KeyH")this.act("hide");
    }
  }
  release(k){this.game?.release(k);}
  blur(){this.game?.blur();}
  tick(dt){
    if(this.game)return this.game.tick(dt);
    if(this.river)return this.river.tick(dt);
    if(!this.meter&&!this.display)return;
    this.acc+=Math.min(MAX_FRAME_DT,dt);
    while(this.acc>=FIXED_DT){
      this.t+=FIXED_DT;
      this.acc-=FIXED_DT;
      if(this.display){
        if(this.turn)this.p.gait.phase+=3.4*FIXED_DT;
        this.rig.update(this.p,FIXED_DT,this.opts.appearance,false,-1);
      }
    }
    if(this.display){
      this.display.clearRect(0,0,500,390);
      this.rig.draw(this.display,250,332,this.opts);
    }
    if(this.meter){
      this.mark=this.reduced?.5:.5+.48*Math.sin(this.t*4.2-1.45);
      this.meter.style.left=(this.mark*100)+"%";
    }
  }
}
