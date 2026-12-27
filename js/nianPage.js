import {BellLesson, CUB_NAMES, CUB_STAGES, FOOD, MAX_BOND, stageOf, petCub, feedCub} from "./nian.js";
import {paintCub,collarBloom} from "./nianArt.js";
import {cropIcon} from "./harvest.js";
import {fxAudio, sound} from "./audio.js";
import {FIXED_DT, MAX_FRAME_DT} from "./perf.js";

const btn=(id,label,cls="sp-glass",locked=false)=>`<button type="button" class="sp-btn ${cls}" data-ny="${id}" ${locked?"disabled":""}>${label}</button>`;
const time=cs=>cs?(cs/100).toFixed(2)+" 秒":"尚未挑战";
const back=(id,label)=>btn(id,"‹　"+label,"sp-glass sp-back");
const title=(over,name,stamp="新春")=>`<div class="sp-small">${over}</div><div class="sp-brand"><h1>${name}</h1><span>${stamp.split("").join("<br>")}</span></div>`;
const flashes=Array.from({length:18},(_,i)=>`<i style="left:${(i*39+17)%100}%;--lag:-${i*.71}s;--rise:${5+i%6}s"></i>`).join("");
const bellHz=[496,665,886];
function ring(i){sound(bellHz[i],.42,.052,.998);sound(bellHz[i]*2.05,.18,.013,.99);}

export class NianPage{
  constructor(root,s,assets,lite,save,action,page,result){
    Object.assign(this,{root,s,a:s.nian,assets,lite,save,action,page,result});
    this.t=this.idle=this.pending=this.jump=0;
    this.bloom=-2;
    this.root.onclick=e=>{
      const b=e.target.closest("[data-ny]");
      if(b&&!b.disabled)this.act(b.dataset.ny);
    };
    this.draw();
  }
  destroy(){this.root.onclick=null;this.ctx=null;this.lesson=null;}
  release(){}
  blur(){}
  key(code){
    if(code==="Escape"||code==="F3"){
      return this.act(this.page==="pause"?"resume":this.page==="hub"?"close":this.lesson?"leave":"hub");
    }
    if(this.lesson&&/^Digit[1-3]$/.test(code))return this.act("bell"+(code.at(-1)-1));
    if(code==="Enter")this.act(this.page==="pause"?"resume":this.page==="result"?"hub":this.page==="hub"?"fight":"pet");
  }
  draw(){
    const {root,page,result:r,lite,a}=this;
    this.ctx=null;
    root.dataset.page="ny-"+page;
    root.classList.toggle("sp-reduced",lite);
    root.dataset.art=page==="den"?"Den":page==="pause"?"Pause":r?.won&&page==="result"?"Hug":"Cover";
    const sparks=lite||page==="pause"?"":`<div aria-hidden="true" class="ny-sparks">${flashes}</div>`;
    if(page==="hub"){
      root.innerHTML=back("fair","返回年集")+`<div class="sp-side">${btn("close","回到旅途　<kbd>Esc</kbd>")}</div>
      <div class="ny-book">${title("铃谷纪行　·　岁末奇谭","春雷惊岁","番外")}
      <p>镇口的年兽撞了一夜的门。<br>每撞一次，门里就传来一声小小的铃响。</p>
      <div class="ny-tactic"><b>破势诀</b> 靠近金色爆竹，红线锁定后横闪。<br>年兽撞晕时，贴近按 <kbd>Y</kbd> 破势。</div>
      <div class="ny-levels">${btn("fight",`<b>守岁之战　›</b><small>${a.wins?"最快 · "+time(a.record):"首胜结缘小年兽"}</small>`,"ny-mode")}
      ${btn("hard",`<b>劫火之战　›</b><small>${a.hardWins?"最快 · "+time(a.hardRecord):a.wins?"高难 · 首胜 388 金币":"守岁首胜后解锁"}</small>`,"ny-mode ny-hard",!a.wins)}</div>
      <div class="ny-routes">${btn("parade",`<i></i><span>舞龙巡游<small>${a.parades?"最佳 "+a.best+" / 10":"随龙点灯 · 赏烟花"}</small></span>`,"ny-route")}
      ${btn("den",`<i></i><span>小年兽的窝<small>${a.wins?CUB_NAMES[a.name]+" · "+a.bond+" / 90":"守岁首胜后入住"}</small></span>`,"ny-route ny-nest",!a.wins)}</div></div>`+sparks;
    } else if(page==="pause"){
      root.innerHTML=`<div class="ny-stop">${title(r.hard?"劫火之战":"守岁之战","暂歇片刻","暂停")}
      <p>第 ${r.phase} 阶段　·　破势 ${r.breaks} 次　·　${r.elapsed.toFixed(1)} 秒</p>
      <p>${r.hint}</p>${btn("resume","继续挑战　Esc","sp-gold")} ${btn("retire","退出挑战")}</div>`;
    } else if(page==="result"){
      const w=r.award;
      root.innerHTML=back("hub","春雷惊岁")+`<div class="ny-book">${title(r.hard?"劫火之战":"守岁之战",w?"岁岁相守":"整装再战",w?"安岁":"再试")}
      <p>${w?w.first?"大年兽低下头，把藏在门后的小家伙推向了你。<br>「原来，你是来给它找个家呀。」":"大年兽抖落鬃毛上的彩纸，轻轻碰了碰你的剑。<br>门里，小家伙也骄傲地挺起了胸膛。":"这一次，巷口的灯先熄了。<br>别急，口袋里的物品都还在。"}</p>
      <div class="ny-tactic">${r.elapsed.toFixed(2)} 秒　·　破势 ${r.breaks} 次　${w?.record?"✦ 最快纪录":""}<br>
      ${w?"金币 +"+w.coins+"　星矿 +"+w.ore+(w.xp?"　亲密 +"+w.xp:""):"引它撞上金色爆竹，再趁破势近身按 Y。"}</div>
      <div class="ny-row">${w?btn("den",w.first?"去见小年兽":"回小年兽的窝","sp-gold"):""}${btn("again","再战一场",w?"sp-glass":"sp-gold")}${btn("hub","返回")}</div></div>`+sparks;
    } else this.den();
  }
  den(){
    const {a,s,root,lesson:l}=this, stage=stageOf(a);
    const full=a.bond>=MAX_BOND;
    const meals=FOOD.map(([key,name],i)=>{
      const n=s.cottage.pantry[key]||0;
      return btn("meal"+i,`${cropIcon(key)}<b>${name} × ${n}</b><small>${i===a.fed%3?"最爱 +12":"亲密 +7"}</small>`,"ny-meal",!n||full);
    }).join("");
    root.innerHTML=back(l?"leave":"hub",l?"回窝":"春雷惊岁")+`<div class="sp-side">${btn("close","回到旅途")}</div>
      <div class="ny-room">${btn("pet",'<canvas width="620" height="600"></canvas><span>摸摸它</span>',"ny-cub")}</div>
      <div class="ny-book ny-pet">${title("小年兽的窝　·　"+CUB_STAGES[stage],CUB_NAMES[a.name],"年兽")}
      <div class="ny-meter"><b style="width:${100*a.bond/MAX_BOND}%"></b></div>
      <div class="ny-row ny-detail"><b>亲密　${a.bond} / ${MAX_BOND}</b><span>${full?"已获守岁金甲":stage?"90 点披上守岁金甲":"30 点点亮星火"}</span></div>
      <p class="ny-msg" role="status">${this.msg||"摸摸脑袋，听听它的小铃铛。"}</p>
      ${l?`<div class="ny-instruct">记住亮起的铃，再按顺序回奏。</div>
      <div class="ny-food">${["铜铃","玉铃","银铃"].map((v,i)=>btn("bell"+i,`<b>${i+1}</b>${v}`,"ny-bell")).join("")}</div>
      <div class="ny-row">${btn("repeat","再听一次","sp-gold")}${btn("leave","结束练习")}</div>`:
      `<div class="ny-instruct">${full?"亲密已满，不再消耗作物":"喂食一份自家收成　·　听铃与散步也能增进感情"}</div>
      <div class="ny-food">${meals}</div>
      <div class="ny-row">${btn("train","听铃游戏","sp-gold")}${btn("follow",a.follow?"留在窝里":"跟我出发")}${btn("name","换个名字")}</div>`}</div>`;
    this.ctx=root.querySelector("canvas").getContext("2d");
    this.feedback=root.querySelector(".ny-msg");
    this.bells=root.querySelectorAll(".ny-bell");
    this.lastLit=-1;
    this.paint();
  }
  act(id){
    const {a,lesson:l}=this,prior=stageOf(a);
    if(id==="fight"||id==="hard"||id==="again"){
      const hard=id==="hard"||(id==="again"&&this.result.hard);
      if(!hard||a.wins)this.action("battle",hard);
      return;
    }
    if(id==="hub"||id==="den"){
      if(id==="den"&&!a.wins)return;
      this.lesson=null;this.msg="";this.idle=0;this.page=id;this.draw();return;
    }
    if(this.page!=="den"||["close","fair"].includes(id))return this.action(id);
    this.idle=0;
    if(id==="pet"){
      const xp=petCub(a);
      this.jump=.82;ring(1);
      if(l){if(xp)this.save();return;}
      this.msg=xp?"第一次摸头　·　亲密 +"+xp:"它把额头往你手心蹭了蹭。";
    } else if(id==="follow"){
      a.follow=!a.follow;
      this.msg=a.follow?"摇摇尾巴，准备和你一起出门。":"它乖乖地回到了软垫上。";
    } else if(id==="name"){
      a.name=(a.name+1)%CUB_NAMES.length;
      this.msg="「"+CUB_NAMES[a.name]+"！」它抬起头来。";
    } else if(id.startsWith("meal")){
      const xp=feedCub(this.s,+id.at(-1));
      if(!xp)return;
      this.msg="吃得一粒都没剩　·　亲密 +"+xp;
      this.jump=.86;ring(2);
    } else if(id==="train"||id==="repeat"){
      if(id==="train")this.lesson=new BellLesson(a);
      else l.replay();
      this.msg="仔细听，共 "+this.lesson.pattern.length+" 声铃。";
    } else if(id==="leave"){
      this.lesson=null;this.msg="";
    } else if(id.startsWith("bell")&&l){
      const i=+id.at(-1),r=l.press(a,i);
      if(r==="wait")return;
      if(r==="retry"){
        this.feedback.textContent="再来一次，听听这串铃声。";sound(266,.21,.03);return;
      }
      ring(i);this.jump=.42;
      if(r==="hit"){
        this.feedback.textContent="对了！　"+l.pos+" / "+l.pattern.length;return;
      }
      this.msg=l.xp?"合奏成功　·　亲密 +"+l.xp:"合奏成功，它开心得跳了起来！";
      this.lesson=null;this.jump=.88;fxAudio("evolve");
    } else return;
    if(stageOf(a)>prior){
      this.bloom=this.t;
      this.msg=stageOf(a)===2?"金铃一响，它披上了守岁金甲！":"从今往后，星火会陪它散步。";
      if(!l)fxAudio("evolve");
    }
    this.save();this.den();
  }
  tick(dt){
    if(!this.ctx)return;
    this.pending+=Math.min(dt,MAX_FRAME_DT);
    while(this.pending>=FIXED_DT){
      this.pending-=FIXED_DT;
      this.t+=FIXED_DT;this.idle+=FIXED_DT;
      this.jump=Math.max(0,this.jump-FIXED_DT);
      const l=this.lesson;
      if(!l||l.ready)continue;
      l.tick(FIXED_DT);
      if(l.lit!==this.lastLit){
        if(this.lastLit>=0)this.bells[this.lastLit].classList.remove("on");
        if(l.lit>=0){ring(l.lit);this.bells[l.lit].classList.add("on");this.jump=.36;}
        this.lastLit=l.lit;
      }
      if(l.ready)this.feedback.textContent="轮到你啦，按 1 / 2 / 3 或点击铃铛。";
    }
    this.paint();
  }
  paint(){
    const c=this.ctx,k=stageOf(this.a);
    const pose=this.jump>.44?5:this.jump>0?1:this.idle>12&&!this.lesson?2:0;
    c.clearRect(0,0,620,600);
    paintCub(c,this.assets,k,pose,310,504,400+k*27,-1,this.t,this.lite,
      pose===5&&!this.lite?Math.sin((this.jump-.44)/.44*Math.PI):0);
    if(!this.lite)collarBloom(c,this.t-this.bloom);
  }
}
