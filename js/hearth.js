import { Room, itemIcon, spots, eggStages } from "./room.js";
import { CROPS, RECIPES, FURNITURE, ANCHORS, canInvite, hasTrophy, cottageAction,
  plotStatus, dragonStatus } from "./cottage.js";
import { renderEchoes, ECHOES, trophyIcon } from "./encounters.js";
import { weatherAt,timeSkip } from "./weather.js";
import { sound } from "./audio.js";

// Pausing the world for a visit leaves the slot, the hero and the route intact.
const tabs = [
  ["room","起居","M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7M17 7V4h2v5"],
  ["decor","布置","M5 12V7Q5 4 8 4h8q3 0 3 3v5M6 15h12v-3a2 2 0 0 1 4 0v5l-2 2H4l-2-2v-5a2 2 0 0 1 4 0zM6 19v2m12-2v2"],
  ["farm","田园","M12 21v-7Q4 14 3 6q7 0 9 6Q13 3 22 3q0 9-10 11M5 21q7-5 14 0"],
  ["dragon","育龙","M12 2C18 3 24 18 16 21Q12 23 8 21C0 18 6 3 12 2zM8 14l3-1 1-4 1 4 3 1-3 1-1 3-1-3z"],
  ["echoes","奇遇","M12 5Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15M15 9h4m-4 4h3"],
];
const phases = [["dawn","黎明"],["day","白昼"],["dusk","黄昏"],["night","夜晚"]];
const poseNames = { warm:"hold",hatch:"playStarlight",water:"water",plant:"water",harvest:"flapWings",
  cook:"mix",feed:"lookPet",invite:"lookPet",place:"fixHair",buy:"playStarlight" };
const button=(id,label,cls="",disabled=false)=>`<button type="button" data-action="home:${id}" class="${cls}"${disabled?" disabled":""}>${label}</button>`;
const stamp=path=>`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" fill="none" aria-hidden="true"><path d="${path}"/></svg>`;
const weatherIcon={
  clear:"M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  night:"M18 16A10 10 0 0 1 8 3 10 10 0 1 0 21 15zM17 4v5m-2.5-2.5h5",
  rain:"M5 14a4 4 0 0 1 0-8 7 7 0 0 1 13 2 4 4 0 0 1 0 8M10 14l-3 6m8-5-3 6",
  storm:"M5 14a4 4 0 0 1 0-8 7 7 0 0 1 13 2 4 4 0 0 1 0 8M13 10l-4 6h5l-4 6",
  mist:"M6 8q1-5 6-5t6 5M2 12h16M6 16h16M3 20h13",
  snow:"M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3",
};
export const hearthHtml=`<section class="hearth" role="dialog" aria-label="龙娘的小屋">
  <header class="hearth-head">
    ${stamp(tabs[0][2])}<h2>龙娘的小屋</h2>
    <span class="purse"><i data-i="0"></i><b id="home-coins"></b></span>
    <button aria-label="关闭" data-action="close">×</button>
  </header>
  <div class="parlour">
    <div class="house-window">
      <canvas id="home-stage" aria-label="小屋内景"></canvas>
      <div id="home-items"></div>
      <span id="home-sky"></span>
      <div id="home-rail"></div>
      <div id="home-tip" role="status" hidden></div>
    </div>
    <div class="hearth-notes"></div>
  </div>
  <div class="hearth-book">
    <div role="group" class="hearth-tabs" aria-label="小屋活动">
      ${tabs.map(([id,name,path])=>button("tab:"+id,stamp(path)+name,'hearth-tab')).join("")}
    </div>
    <div id="home-page"></div>
  </div>
</section>`;

export function homeReady(c,now=Date.now()) {
  if (!c) return false;
  if (c.dragon.startedAt!==null && !c.dragon.level && now>=c.dragon.readyAt) return true;
  for (let i=0;i<c.plots.length;i++) if (c.plots[i] && now>=c.plots[i].readyAt) return true;
  return false;
}
function meter(fraction,id) {
  return `<div class="care-meter"><i id="${id}" style="transform:scaleX(${fraction})"></i></div>`;
}
function pantry(c){
  return `<div class="larder">${CROPS.map(a=>`<span>${itemIcon(a.id)}${a.name} <b>${c.pantry[a.id]}</b></span>`).join("")}</div>`;
}
function living(s,now) {
  const c=s.cottage,d=dragonStatus(c,now), sky=weatherAt(s);
  const title=d.level?"雾铃的晚餐":d.ready?"听，蛋壳在响":d.started?"孵化中的龙蛋":"壁炉边的龙蛋";
  const line=d.level===3?"小家伙在窗台上练习起飞。":d.level?"喂它吃些果实，陪它长大。":
    d.ready?"小家伙在里面等你呢。":d.started?"收菜或料理能加快孵化。":"给它一点温暖，唤醒小龙雾铃。";
  const guest=c.guest;
  return `<div class="hearth-feature">${itemIcon(eggStages[d.level])}
    <div><h3>${title}</h3><p>${line}</p></div>
    ${button(d.level||d.started&&!d.ready?"tab:dragon":d.ready?"hatch":"warm",d.level?"照料":d.ready?"破壳":d.started?"查看":"温蛋","honey")}
    </div>
    <h4>篱下小憩<small>现在 · ${sky.phaseName}${sky.weatherName}</small></h4>
    <div class="rests">${phases.map(([id,label])=>button('rest:'+id,label,id===sky.phase?'current':'',id===sky.phase)).join("")}</div>
    <p>休息至所选时段。作物和龙蛋按真实时间生长。</p>
    <h4>邀请伙伴<small>${guest===-1?"小屋里还有空位":(guest?"青羽":"小满")+"正在作客"}</small></h4>
    <div class="visitors">${["小满","青羽"].map((name,i)=>button("invite:"+(guest===i?-1:i),
      `<i class="home-friend friend-${i}"></i><span>${name}<small>${guest===i?"送客":canInvite(s,i)?"请来作客":i?"重奏星门后":"唤醒小满后"}</small></span>`,guest===i?"current":"",!canInvite(s,i))).join("")}</div>
    <h4>旅途珍藏<small>${s.echoes.won.filter(Boolean).length+Number(hasTrophy(s))} / 5</small></h4>
    <div class="curios">${ECHOES.map((e,z)=>button("tab:echoes",trophyIcon(z)+e.trophy,s.echoes.won[z]?"":"locked")).join("")}
    ${button("trophy",'<img alt="" src="art/mat_soulcore.webp">龙魂芯',hasTrophy(s)?"":"locked")}</div>`;
}
function studio(s,selected) {
  const c=s.cottage;
  const chosen=FURNITURE.find(f=>f.id===selected);
  return `<h3>${chosen ? "放置 · "+chosen.name : "铃兰木作坊"}<small>已收集 ${c.owned.length} / 9</small></h3>
    <p>${chosen?"点小屋里的金色位置摆放，已有家具可交换。":"选家具，再点屋里想摆放的位置。点屋里的家具，还能和它互动。"}</p>
    ${chosen?`<div class="place-actions">${button("cancel","取消摆放")}${c.layout.includes(selected)?button("store:"+selected,"收进仓库"):""}</div>`:""}
    <div class="deco-grid">${FURNITURE.map(f=>{
      const owned=c.owned.includes(f.id);
      const state=c.layout.includes(f.id)?"已摆放":owned?"可摆放":"购买 · "+f.price+" 金";
      return button((owned?"pick:":"buy:")+f.id, itemIcon(f.id)+`<span>${f.name}</span><small>${state}</small>`,
        (owned?"owned ":"")+(selected===f.id?"current":""), !owned && s.coins<f.price);
    }).join("")}</div><p>田园每次采收可获得 3 金币。家具可以重复挪动，不用再次购买。</p>`;
}

function farm(c,seed,kitchen,now) {
  let html=`<div class="home-toggles">${button("garden","种植床",!kitchen?"current":"")}${button("kitchen","小厨房",kitchen?"current":"")}</div>${pantry(c)}`;
  if (kitchen) return html+`<div class="recipes">${RECIPES.map(r=>{
    const needs=CROPS.filter(a=>r.needs[a.id]);
    const enough=needs.every(a=>c.pantry[a.id]>=r.needs[a.id]);
    return `<div>${itemIcon(r.id)}<div><h4>${r.name}</h4>
    <p>${needs.map(a=>a.name+" ×"+r.needs[a.id]).join(" · ")}</p>
    <small>${r.effect}</small></div>${button("cook:"+r.id,enough?"制作":"缺材料","honey",!enough)}</div>`;
  }).join("")}</div><p>果酱会放进行囊的药水栏，花蜜糕和星茶可在「伙伴」里赠送。每做一份，孵化缩短 8 秒。</p>`;
  return html+`<h4>选种<small>种子免费 · 浇水缩短三分之一</small></h4>
    <div class="seed-grid">${CROPS.map(a=>button("seed:"+a.id,itemIcon(a.id)+`<b>${a.name}</b><small>${a.seconds} 秒</small>`,seed===a.id?"current":"")).join("")}</div>
    <div class="beds">${c.plots.map((plot,i)=>{
      const v=plotStatus(plot,now), label=CROPS.find(a=>a.id===plot?.crop)?.name;
      return `<div><b>0${i+1}</b><div>${plot?`<span>${label} <small id="bed-${i}">${v.ready?"可采收":v.remaining+" 秒"}</small></span>${meter(v.progress,"growth-"+i)}`:"空地"}</div>${!plot?
        button("plant:"+i+":"+seed,"播种","honey"):v.ready?button("harvest:"+i,"采收","honey"):button("water:"+i,plot.watered?"已浇水":"浇水","",plot.watered)}</div>`;
    }).join("")}</div><p>每块田收获 2 份作物与 3 金币，另使孵化缩短 5 秒。</p>`;
}

function dragon(c,now) {
  const d=dragonStatus(c,now);
  const stage=["雾铃的龙蛋","雾铃 · 初破壳","雾铃 · 新生翼","雾铃 · 星冠龙"][d.level];
  const status=d.level===3?"长大啦":d.level?"成长 "+d.feeds+" / "+d.needed:d.ready?"等待破壳":d.started?"还有 "+d.remaining+" 秒":"等待第一次温蛋";
  const intro=["刚才，蛋壳里传来了和你一样的心跳。","它记得破壳时，第一个看见的人是你。","它扑腾着小翅膀，刚好能飞到你肩上。","星冠下的雾铃，最喜欢的还是你手心的温度。"][d.level];
  return `<div class="dragon-book">${itemIcon(eggStages[d.level])}
    <h3>${stage}</h3><p>${intro}</p>
    ${meter(d.progress,"egg-meter")}<b id="egg-time">${status}</b></div>`+
    (!d.level?`${button(d.ready?"hatch":"warm",d.ready?"轻叩蛋壳":d.warmIn?"等待 "+d.warmIn+" 秒":"温暖龙蛋","honey nest-main",!!d.warmIn)}
    <p>第一次温蛋后约两分钟孵化。每隔 20 秒可以温蛋一次，缩短 12 秒。离开游戏也会继续孵化。</p>${button("tab:farm","去种植和料理 ›","text-link")}`:
    d.level<3?`<h4>喂食<small>每份作物增加 1 点成长</small></h4>
      <div class="seed-grid">${CROPS.map(a=>button("feed:"+a.id,itemIcon(a.id)+a.name+" ×"+c.pantry[a.id],"",!c.pantry[a.id])).join("")}</div>
      ${button("tab:farm","去种植更多作物 ›","text-link")}`:
      button("pet","摸摸雾铃","honey nest-main"));
}


const words = [
  "「这段故事，我想念给雾铃听。」","「再看一页……就一页。」","壁炉里的火，正好够做一个暖梦。",
  "「铃兰和小龙，谁会先长高呢？」","「给你留了一块最大的小蛋糕。」",
];
// The same nine anchors drive painting, tap targets and keyboard focus.
export function roomButtons(c, selected) {
  if (selected) return spots.map(([x,y],i)=>
    `<button class="socket" style="left:${x/9}%;top:${(y-48)/6}%" aria-label="${ANCHORS[i]}" data-action="home:place:${selected}:${i}">${i+1}</button>`).join("");
  const props=c.layout.map((id,i)=>{
    if (!id) return "";
    const [x,y]=spots[i];
    const label=FURNITURE.find(f=>f.id===id).name;
    return `<button class="touch-prop" style="left:${x/9}%;top:${(y-74)/6}%" aria-label="${label}" title="${label}" data-action="home:use:${id}"></button>`;
  }).join("");
  const guest=c.guest===-1?"":`<button class="touch-guest" aria-label="和${c.guest?"青羽":"小满"}打招呼" data-action="home:visit"></button>`;
  return props+guest+'<button aria-label="和露弥互动" class="touch-lumi" data-action="home:poke"></button><button aria-label="照顾雾铃" class="touch-egg" data-action="home:tab:dragon"></button>';
}
const homeScenes={
  shelf:["read","「上次读到……小星龙第一次飞过山顶。」"],
  chair:["yawn","「这把椅子有个咒语，坐下就会打哈欠。」"],
  bed:["sleep","「等铃兰醒了，记得叫醒我……」"],
  harp:["playStarlight","竖琴轻轻一响，屋里的星光也跟着颤了一下。"],
  pond:["lookAround","水面映出第二个月亮。你眨了眨眼，它也眨了眨眼。"],
};


export class Hearth {
  constructor(root,s,assets,low,reduced,commit,tab) {
    this.s=s;
    this.commit=commit;
    this.root=root;
    this.page=root.querySelector("#home-page");
    this.tip=root.querySelector("#home-tip");
    this.lastTime=0;
    this.tipTime=0;
    this.room=new Room(root.querySelector("#home-stage"),s,assets,low,reduced);
    this.tab=tab==="echoes"?"echoes":"room";
    this.selected="";
    this.seed="berry";
    this.kitchen=false;
    this.poke=0;
    this.refresh();
  }
  say(msg) {
    this.tip.hidden=false;
    this.tip.textContent=msg;
    this.tipTime=performance.now()+2700;
  }
  act(id) {
    const [verb,key]=id.split(":");
    this.tip.hidden=true;
    sound(642,.11,.016,1.25);
    const c=this.s.cottage;
    if (id==="visit" && c.guest!==-1) {
      this.room.animate("lookPet");
      const late=weatherAt(this.s).night;
      return this.say(c.guest ? (late?"青羽睡着了，一只脚还抓着星光。":"青羽衔来一朵铃兰，插进你的发间。") :
        (late?"小满蜷起两条尾巴，给你留了半张毯子。":"小满闻了闻你的衣袖，似乎在找花蜜糕。"));
    }
    if (verb==="use") {
      if (this.selected || !c.layout.includes(key)) return;
      if (key==="desk" || key==="planter" || key==="globe") {
        this.tab=key==="globe"?"echoes":"farm";
        this.kitchen=key==="desk";
        this.room.animate(key==="planter"?"water":"read");
        return this.refresh(true);
      }
      if (key==="lamp") {
        this.room.dim=!this.room.dim;
        this.room.dirty=true;
        return this.say(this.room.dim?"熄了灯，听听壁炉里的噼啪声。":"月盏灯亮起来了。");
      }
      const [pose,line]=homeScenes[key];
      if (key==="harp") sound(880,.85,.032,1.002);
      this.room.animate(pose,3.6);
      return this.say(line);
    }
    if (verb==="tab" && tabs.some(a=>a[0]===key)) {
      this.tab=key;
      this.selected="";
      this.kitchen=false;
      this.refresh(true);
      return;
    }
    if (id==="trophy") return this.say(hasTrophy(this.s)?"龙魂芯 · 第一次击败星龙的见证":"击败噬音星龙后带回这枚纪念章。");
    if (id==="poke" || id==="pet") {
      const i=this.poke++%3;
      this.room.animate(id==="pet"?"lookPet":["read","yawn","sleep"][i],3.6);
      return this.say(id==="pet"?"雾铃用小角轻轻蹭了蹭露弥。":words[i]);
    }
    if (verb==="rest" && phases.some(a=>a[0]===key)) {
      const dt=timeSkip(this.s,key);
      if (!Number.isFinite(dt) || !dt) return;
      c.offset=(c.offset+dt)%1200;
      this.room.animate("sleep",2.6);
      const sky=weatherAt(this.s);
      this.say("推开窗，已是"+sky.phaseName+" · "+sky.weatherName);
      this.commit();
    } else if (id==="cancel") this.selected="";
    else if (verb==="pick" && c.owned.includes(key)) this.selected=this.selected===key?"":key;
    else if (verb==="seed" && CROPS.some(a=>a.id===key)) this.seed=key;
    else if (id==="garden" || id==="kitchen") this.kitchen=id==="kitchen";
    else {
      const result=cottageAction(this.s,id);
      this.say(result.msg);
      if(!result.ok) return;
      if (verb==="buy") this.selected=key;
      if (verb==="place" || verb==="store") this.selected="";
      if (verb==="hatch" || verb==="warm") this.tab="dragon";
      this.room.animate(poseNames[verb],verb==="warm"?2.9:2.2);
      if(verb==="hatch" || verb==="harvest" || verb==="cook") sound(1120,.4,.035,1.48,.055);
      this.commit();
    }
    this.refresh();
  }
  refresh(reset=false) {
    const c=this.s.cottage, sky=weatherAt(this.s), now=Date.now();
    const top=reset?0:this.page.scrollTop;
    const focus=this.page.contains(document.activeElement) && document.activeElement.dataset.action;
    this.root.querySelector("#home-coins").textContent=this.s.coins;
    this.root.querySelector("#home-sky").innerHTML=stamp(weatherIcon[sky.night&&sky.weather==="clear"?"night":sky.weather])+sky.phaseName+" · "+sky.weatherName;
    this.root.querySelector("#home-rail").innerHTML=ECHOES.map((e,z)=>this.s.echoes.won[z]?trophyIcon(z):"").join("")+
      (hasTrophy(this.s)?'<img src="art/mat_soulcore.webp" alt="龙魂芯">':"");
    this.room.dirty=true;
    this.room.editing=!!this.selected;
    this.root.querySelector("#home-items").innerHTML=roomButtons(c,this.selected);
    const d=dragonStatus(c,now);
    this.nextRefresh=Math.min(
      ...c.plots.map(p=>p && p.readyAt>now?p.readyAt:Infinity),
      d.started&&!d.ready?c.dragon.readyAt:Infinity,
      d.warmIn?c.dragon.warmedAt+20000:Infinity
    );
    this.root.querySelectorAll(".hearth-tab").forEach((b,i)=>{
      const id=tabs[i][0];
      b.setAttribute("aria-pressed",String(this.tab===id));
      b.classList.toggle("waiting",id==="dragon"?d.ready:id==="farm"&&c.plots.some(p=>p&&p.readyAt<=now));
    });
    let content;
    if (this.tab==="room") content=living(this.s,now);
    if (this.tab==="decor") content=studio(this.s,this.selected);
    if (this.tab==="farm") content=farm(c,this.seed,this.kitchen,now);
    if (this.tab==="dragon") content=dragon(c,now);
    if (this.tab==="echoes") content=`<h3>四境风物志<small>已寻回 ${this.s.echoes.won.filter(Boolean).length} / 4</small></h3><p>循着天气与时辰，寻找四个遗落的故事。</p>`+renderEchoes(this.s);
    this.page.innerHTML=content;
    this.page.scrollTop=top;
    if(focus) for (const el of this.page.querySelectorAll("button")) if(el.dataset.action===focus) el.focus({preventScroll:true});
    this.root.querySelector(".hearth-notes").textContent=this.selected?"选一个金色位置摆放家具。":
      ["轻触露弥、家具或伙伴，看看有什么变化。","每件家具都能在九个位置之间移动。","收菜与料理的温度会传到龙蛋里。","从一枚蛋开始，等一声小小的龙吟。","留一盏灯，等远方的故事回家。"][tabs.findIndex(a=>a[0]===this.tab)];
  }
  tick(dt) {
    this.room.tick(dt);
    const t=performance.now();
    if (t<this.lastTime+200) return;
    this.lastTime=t;
    if (!this.tip.hidden && t>=this.tipTime) this.tip.hidden=true;
    const now=Date.now(), c=this.s.cottage;
    if (now>=this.nextRefresh) return this.refresh();
    if (this.tab==="farm"&&!this.kitchen) {
      for (let i=0;i<3;i++) {
        const plot=c.plots[i];
        if(!plot || plot.readyAt<=now) continue;
        const v=plotStatus(plot,now);
        this.page.querySelector("#bed-"+i).textContent=v.remaining+" 秒";
        this.page.querySelector("#growth-"+i).style.transform="scaleX("+v.progress+")";
      }
    }
    if (this.tab==="dragon" && c.dragon.startedAt!==null && c.dragon.readyAt>now) {
      const v=dragonStatus(c,now);
      this.page.querySelector("#egg-time").textContent="还有 "+v.remaining+" 秒";
      this.page.querySelector("#egg-meter").style.transform="scaleX("+v.progress+")";
      if (v.warmIn) this.page.querySelector(".nest-main").textContent="等待 "+v.warmIn+" 秒";
    }
  }
}
