import {familyPage220,homeAction220} from "./homeLife220.js";
import {dishes218} from "./homeNest218.js";
import {FOUR} from "./spirits217.js";
import {lifeIcon} from "./lifeArt.js";
import { OUTFITS, SUITS, prepareOutfit, toggleFrostLook } from "./wardrobe.js";
import { trySuit, wearing } from "./spring.js";
import { renderWild } from "./wild.js";
import { terracePage, terraceAction, tickTerrace, terraceDeadline } from "./terrace.js";
import { Room, itemIcon, spots, eggStages } from "./room.js";
import { CROPS, MARKET_GOODS as PRODUCTS, ALL_RECIPES, FURNITURE, ANCHORS, canInvite, hasTrophy, cottageAction,
  dragonStatus } from "./cottage.js";
import { prepareHarvest, prepareVariants, cropIcon } from "./harvest.js";
import { paintFarm } from "./estateArt.js";
import { prepareLife } from "./lifeArt.js";
import { renderEchoes, ECHOES, trophyIcon } from "./encounters.js";
import { weatherAt,timeSkip } from "./weather.js";
import { sound } from "./audio.js";

// An estate interaction selects one facility for the lifetime of this close-up.
// Going back restores the scene rather than exposing other facilities here.
const titles = {
  room:"起居室", decor:"布置小屋", dragon:"雾铃的窝", kitchen:"小厨房", market:"丰收集市",
  closet:"衣橱", tank:"观赏鱼缸", mail:"来信", wild:"星野手记", echoes:"风物志",
};
const actions = {
  room:["rest","invite","trophy","book"],
  decor:["pick","buy","place","store","cancel"],
  dragon:["warm","hatch","feed"],
  kitchen:["cook","feast"],
  market:["sell","sellall"],
  closet:["wear","suit","turn","frost"],
};
const roomGestures = ["poke","pet","visit","use"];
const scenic = new Set(["tank","closet","market"]);
const phases = [["dawn","黎明"],["day","白昼"],["dusk","黄昏"],["night","夜晚"]];
const poseNames = { warm:"hold",hatch:"playStarlight",
  cook:"mix",feast:"mix",feed:"lookPet",invite:"lookPet",place:"fixHair",buy:"playStarlight" };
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
export const hearthHtml=`<section class="hearth" role="dialog" aria-labelledby="home-title">
  <header class="hearth-head">
    ${stamp("M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7M17 7V4h2v5")}<h2 id="home-title"></h2>
    <span class="purse"><i data-i="0"></i><b id="home-coins"></b></span>
    <button type="button" class="hearth-camera" data-action="photo" aria-label="拍照">${stamp("M3 7h4l2-3h6l2 3h4v13H3zM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0")}<span>拍照</span></button>
    <button type="button" aria-label="返回场景" data-action="home:back">‹</button>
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
function living(s) {
  const c=s.cottage, sky=weatherAt(s), guest=c.guest;
  return `<h3>篱下小憩<small>现在 · ${sky.phaseName}${sky.weatherName}</small></h3>
    <div class="rests">${phases.map(([id,label])=>button('rest:'+id,label,id===sky.phase?'current':'',id===sky.phase)).join("")}</div>
    <p>休息至所选时段。作物和龙蛋按真实时间生长。</p>
    <h4>邀请伙伴<small>${guest===-1?"小屋里还有空位":(guest?"青羽":"小满")+"正在作客"}</small></h4>
    <div class="visitors">${["小满","青羽"].map((name,i)=>button("invite:"+(guest===i?-1:i),
      `<i class="home-friend friend-${i}"></i><span>${name}<small>${guest===i?"送客":canInvite(s,i)?"请来作客":i?"重奏星门后":"唤醒小满后"}</small></span>`,guest===i?"current":"",!canInvite(s,i))).join("")}</div>
    ${familyPage220(s)}
    <h4>旅途珍藏<small>${s.echoes.won.filter(Boolean).length+Number(hasTrophy(s))} / 5</small></h4>
    <div class="curios">${ECHOES.map((e,z)=>button("trophy:"+z,trophyIcon(z)+e.trophy,s.echoes.won[z]?"":"locked")).join("")}
    ${button("trophy",'<img alt="" src="art/mat_soulcore.webp">龙魂芯',hasTrophy(s)?"":"locked")}</div>`;
}
function studio(s,selected) {
  const c=s.cottage;
  const chosen=FURNITURE.find(f=>f.id===selected);
  return `<h3>${chosen ? "放置 · "+chosen.name : "铃兰木作坊"}<small>已收集 ${c.owned.length} / ${FURNITURE.length}</small></h3>
    <p>${chosen?"点小屋里的金色位置摆放，已有家具可交换。":"选家具，再点屋里想摆放的位置。点屋里的家具，还能和它互动。"}</p>
    ${chosen?`<div class="place-actions">${button("cancel","取消摆放")}${c.layout.includes(selected)?button("store:"+selected,"收进仓库"):""}</div>`:""}
    <div class="deco-grid">${FURNITURE.map(f=>{
      const owned=c.owned.includes(f.id);
      const state=c.layout.includes(f.id)?"已摆放":owned?"可摆放":"购买 · "+f.price+" 金";
      return button((owned?"pick:":"buy:")+f.id, itemIcon(f.id)+`<span>${f.name}</span><small>${state}</small>`,
        (owned?"owned ":"")+(selected===f.id?"current":""), !owned && s.coins<f.price);
    }).join("")}</div><p>田里收获的作物可以在集市换金币。家具买下后能反复挪动。</p>`;
}

function kitchen(s) {
  const c=s.cottage;
  const catches=dishes218.map((dish,i)=>{
    const crop=PRODUCTS.find(p=>p.id===dish.crop),n=c.pantry[crop.id]||0;
    const enough=n>0&&s.meals>=dish.fish&&c.refuge.dishes[i]<99;
    return `<div class="fishRecipe218"><div>${lifeIcon("fish"+i)}${cropIcon(crop.id)}</div><div>
    <h4>${dish.name}　<small>× ${c.refuge.dishes[i]}</small></h4>
    <p>鱼肉 ×${dish.fish}　${crop.name} ${n} / 1</p>
    <small>${FOUR[i].nick}喜爱 · 灵契 +${dish.bonus+6}</small></div>
    ${button("feast:"+i,c.refuge.dishes[i]===99?"已满":enough?"烹饪":"缺材料","honey",!enough)}</div>`;
  }).join("");
  const pantry=PRODUCTS.filter(o=>Object.hasOwn(c.pantry,o.id));
  const recipes=ALL_RECIPES.filter(r=>Object.keys(r.needs).some(id=>Object.hasOwn(c.pantry,id)&&!CROPS.some(a=>a.id===id))||Object.keys(r.needs).every(id=>CROPS.some(a=>a.id===id)));
  const stock=pantry.map(a=>`<span>${cropIcon(a.id)}${a.name} <b>${c.pantry[a.id]}</b></span>`).join("");
  const dishes=recipes.map(r=>{
    const needs=Object.keys(r.needs).map(id=>PRODUCTS.find(a=>a.id===id));
    const enough=needs.every(a=>c.pantry[a.id]>=r.needs[a.id]);
    const icon=["jam","bread","tea"].includes(r.id)?itemIcon(r.id):cropIcon(needs[0].id);
    return `<div>${icon}<div><h4>${r.name}</h4>
    <p>${needs.map(a=>a.name+" ×"+r.needs[a.id]).join(" · ")}</p>
    <small>${r.effect}</small></div>${button("cook:"+r.id,enough?"制作":"缺材料","honey",!enough)}</div>`;
  }).join("");
  return `<details class="chefs218" ${s.meals||c.refuge.recipes?"open":""}>
    <summary>灵兽食谱 <b>鱼肉餐食　× ${s.meals}</b></summary>
    <p>钓鱼获得的餐食用作鱼肉，图鉴和鱼缸会保留。到小屋西侧的灵兽乐园分享。</p>
    <div class="recipes">${catches}</div>
    </details><h3>食材篮<small>家常食谱 · ${recipes.length} / ${ALL_RECIPES.length} 道</small></h3>
    <div class="larder">${stock}</div>
    <div class="recipes">${dishes}</div>
    <p>采收新作物会解锁新食谱。药水会放进行囊，花蜜糕和星茶可在「伙伴」里赠送。</p>`;
}

function market(c) {
  const pantry=PRODUCTS.filter(o=>Object.hasOwn(c.pantry,o.id));
  const total=pantry.reduce((sum,a)=>sum+c.pantry[a.id]*a.price,0);
  return `<h3>今日收购<small>库存共值 ${total} 金</small></h3>
    <p>「全卖」只卖出这一种作物。记得给厨房和雾铃留几份。</p>
    <div class="recipes market-list">${pantry.map(a=>{
      const n=c.pantry[a.id];
      return `<div>${cropIcon(a.id)}<div><h4>${a.name} ×${n}</h4>
        <small>每份 ${a.price} 金 · 共 ${n*a.price} 金</small></div>
        ${button("sell:"+a.id,"售一份","honey",!n)}${button("sellall:"+a.id,"全卖","",!n)}</div>`;
    }).join("")}</div>`;
}

// Render the actual fields on the left while trading. One redraw per
// second is enough for the six growth stages when the preview is still.
function marketCover(room) {
  const im=prepareLife("farm"), cv=room.canvas;
  if (!im?.naturalWidth || !prepareHarvest()?.naturalWidth || !cv.clientWidth) return;
  const width=Math.min(im.naturalWidth, Math.ceil(cv.clientWidth*Math.min(devicePixelRatio||1,room.low?1.4:2.5)));
  const now=Date.now();
  if (!room.dirty && cv.width===width && now-room.lastMarket<1000) return;
  if(cv.width!==width || cv.height!==Math.round(width*2/3)) {
    cv.width=width;
    cv.height=Math.round(width*2/3);
  }
  room.ctx.setTransform(cv.width/900,0,0,cv.height/600,0,0);
  paintFarm(room.ctx,room.s,0,true,now);
  room.lastMarket=now;
  room.dirty=false;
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
    <p>第一次温蛋后约两分钟孵化。每隔 20 秒可以温蛋一次，缩短 12 秒。离开游戏也会继续孵化。</p>`:
    d.level<3?`<h4>喂食<small>每份作物增加 1 点成长</small></h4>
      <div class="seed-grid">${CROPS.map(a=>button("feed:"+a.id,cropIcon(a.id)+a.name+" ×"+c.pantry[a.id],"",!c.pantry[a.id])).join("")}</div>
      <p>作物吃完了，就去农场采收一些吧。</p>`:
      button("pet","摸摸雾铃","honey nest-main"));
}


const words = [
  "「这段故事，我想念给雾铃听。」","「再看一页……就一页。」","壁炉里的火，正好够做一个暖梦。",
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
  return props+guest+'<button aria-label="和露弥互动" class="touch-lumi" data-action="home:poke"></button><button aria-label="轻抚龙窝" class="touch-egg" data-action="home:pet"></button>';
}
const homeScenes={
  shelf:["read","「上次读到……小星龙第一次飞过山顶。」"],
  chair:["yawn","「这把椅子有个咒语，坐下就会打哈欠。」"],
  bed:["sleep","「等铃兰醒了，记得叫醒我……」"],
  desk:["read","「食谱的页脚画着一只偷吃果酱的小龙。」"],
  planter:["water","水珠落进叶心，铃兰轻轻点了点头。"],
  globe:["lookAround","银轨转过一圈，指针又停在了家的方向。"],
  harp:["playStarlight","竖琴轻轻一响，屋里的星光也跟着颤了一下。"],
  pond:["lookAround","水面映出第二个月亮。你眨了眨眼，它也眨了眨眼。"],
};


const parts={hair:"发型",dress:"裙装",wings:"羽翼",weapon:"剑装"};
const notes={
  room:"轻触露弥、家具或伙伴，看看有什么变化。",
  decor:"每件家具都能在九个位置之间移动。",
  kitchen:"每做一道料理，龙蛋的孵化时间就会缩短 8 秒。",
  market:"风铃一响，今天的第一篮果子就送到了。",
  dragon:"从一枚蛋开始，等一声小小的龙吟。",
  echoes:"留一盏灯，等远方的故事回家。",
  tank:"轻触水面，给游过来的小鱼喂食。",
  mail:"每封信都藏着旅途中一个被记住的瞬间。",
  wild:"跟着地上的爪印，结识新朋友。",
  closet:"轻点露弥切换正面、行走与背面。",
};
// The same hue as the item in the preview, but each button has a readable
// silhouette as well. Prefix paint IDs because the SVGs share a document.
function costumeIcon(slot,i) {
  const key="look-"+slot+i, color=OUTFITS[slot][i].color;
  const shade=i===4?"#16516a":i===3?"#8b122a":i===2?"#22519c":i===1?"#ab2451":"#77568c";
  const tint=i===4?"#baffa9":i===3?"#ffc25d":i===2?"#bafff3":i===1?"#ffc591":"#fff5f9";
  const wing=i===1?"M20 16C0 -10 0 18 9 18C-2 24 11 39 20 21Z":
    i===2?"M20 17L2 2L5 14L10 15L6 22L15 30L20 21Z":
    i===0?"M20 18Q17 2 2 6Q8 10 4 19Q11 16 13 24L20 23Z":
    "M20 16Q10 16 2 3Q2 12 7 16L4 15Q5 23 12 24L10 25Q18 29 20 21Z";
  let ink;
  if(slot==="wings") {
    const half=`<path d="${wing}"/><path d="M19 19Q9 18 6 11M18 21L12 21" stroke="#ffe38a" fill="none"/>`;
    ink=`${half}<g transform="translate(40) scale(-1,1)">${half}</g>
      <path d="M20 13L25 19L20 26L15 19Z" stroke="#fff2b9"/>`;
  } else if(slot==="dress") {
    ink=`<path d="M16 3L20 9L24 3L29 5L37 17L31 20L26 13L25 17L34 30Q20 35 6 30L15 17L14 13L9 20L3 17L11 5Z"/>
      <path d="M13 4L21 13M26 4L16 16M14 16H26M8 28Q20 32 32 28" fill="none" stroke="#ffe299" stroke-width="2"/>
      <path d="M19 18L16 27M22 18L25 27" stroke="#fff" opacity=".73"/>
      <path d="M17 16L20 13L23 16L20 19Z" fill="#fffce3" stroke="#bd7526"/>`;
  } else if(slot==="hair") {
    ink=`<path d="M13 14Q4 18 6 31L10 25L12 29Q11 22 16 19Q17 27 23 31L22 23L26 26L22 14Z"/>
      <path d="M13 18L33 3L35 6L15 19Z" fill="#ffcf68" stroke="#9f6333"/>
      <path d="M23 12Q30 14 29 23M24 11Q34 10 34 28" stroke="#be7734" fill="none"/>
      <circle cx="29" cy="23" r="2.4"/><circle cx="34" cy="28" r="2.2"/>
      <path d="M13 8C10 1 20 0 21 8C29 6 30 14 23 16C26 24 17 26 15 19C8 25 3 18 9 14C2 10 7 5 13 8Z"/>
      <circle cx="16" cy="13" r="4" fill="#fff5ba" stroke="#dc9026"/>`;
  } else {
    ink=`<path d="M5 31L15 21L19 23L8 34Z" fill="#ffca6c"/>
      <path d="M12 21L26 6L36 2L32 12L19 27Z"/>
      <path d="M15 23L33 5" stroke="#fff9e0" stroke-width="1.9"/>
      <path d="M6 14L15 19L15 16L20 22L19 24L25 31L16 29L11 21Z" stroke="#956024" fill="#ffcb62"/>
      <path d="M10 22L15 18L20 23L15 27Z"/>`;
  }
  return `<svg class="look-icon" viewBox="0 0 40 36" aria-hidden="true"><defs>
    <linearGradient id="${key}" x1="0%" y1="0%" x2="70%" y2="100%"><stop stop-color="${tint}"/>
    <stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
    <g fill="url(#${key})" stroke="${shade}" stroke-linejoin="round" stroke-width="1.4">${ink}</g></svg>`;
}

function closetPage(outfit,ice) {
  const iceWings=ice?.wins&&ice.wings;
  const trophies=ice?.wins?'<div class="fit-row frost-look"><b>霜月</b>'+
    button("frost:wings","冰晶龙翼",iceWings?"current":"")+
    button("frost:saddle","霜龙鞍饰",ice.saddle?"current":"")+'</div>':"";
  const picks=SUITS.map((label,i)=>button("suit:"+i,label,
    !iceWings && Object.keys(parts).every(key=>outfit[key]===i)?"current":"")).join("");
  const rows=Object.entries(parts).map(([key,label])=>`<div class="fit-row"><b>${label}</b>${
    OUTFITS[key].map((item,i)=>button("wear:"+key+":"+i,costumeIcon(key,i)+item.name,
      !(key==="wings" && iceWings) && outfit[key]===i?"current":"")).join("")}</div>`).join("");
  return `<h3>星纱衣橱<small>外观搭配 · 不影响战力</small></h3>
    <div class="suits">${picks}</div>${rows}${trophies}
    <p>点选即穿戴并保存。收剑后会隐藏剑装。</p>
    <button type="button" class="honey nest-main" data-action="photo">穿这身去拍照</button>`;
}
export function styleChoice(outfit,id) {
  if (typeof id==="string" && /^suit:\d$/.test(id) && Number(id.at(-1))<SUITS.length) {
    for (const key of Object.keys(parts)) outfit[key]=Number(id.at(-1));
    return true;
  }
  if (typeof id!=="string" || !/^wear:(hair|dress|wings|weapon):\d$/.test(id)) return false;
  const [,key,n]=id.split(":");
  if(!OUTFITS[key][Number(n)]) return false;
  outfit[key]=Number(n);
  return true;
}
function stageButtons(tab,s,selected) {
  if (tab==="tank") return '<button class="touch-canvas" data-action="terrace:feed" aria-label="投喂观赏鱼"></button>';
  if (tab==="market") return "";
  if (tab==="closet") return '<button class="touch-canvas" aria-label="切换朝向" data-action="home:turn"></button>';
  let html=roomButtons(s.cottage,selected);
  if (!selected) for (const key of ["cat","fox"]) if(s.life.wild[key].adopted)
    html+=`<button class="touch-pet ${key}" aria-label="摸摸${key==="cat"?"泡芙":"柚灯"}" data-action="home:pet:${key}"></button>`;
  return html;
}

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
    this.tab=Object.hasOwn(titles,tab)?tab:"room";
    root.querySelector(".hearth").dataset.facility=this.tab;
    root.querySelector("#home-title").textContent=titles[this.tab];
    if (this.tab==="market") {prepareLife("farm");prepareHarvest();prepareVariants(this.s.cottage.plots);}
    this.selected="";
    this.poke=0;
    this.refresh();
  }
  say(msg) {
    this.tip.hidden=false;
    this.tip.textContent=msg;
    this.tipTime=performance.now()+2700;
  }
  terrace(cmd) {
    const verb=cmd.split(":")[0];
    if (this.tab==="tank") {
      if (!["feed","stock","take"].includes(verb)) return;
    } else if (this.tab!=="mail" || !["open","claim","back"].includes(verb)) return;
    const result=terraceAction(this.s,cmd);
    if (result.msg) this.say(result.msg);
    else this.tip.hidden=true;
    if (!result.ok) return;
    this.commit();
    sound(cmd.startsWith("claim:")?1175:786,.23,.019,1.25);
    this.refresh(cmd.startsWith("open:") || cmd==="back");
  }
  act(id) {
    const [verb,key]=id.split(":");
    const gesture=!scenic.has(this.tab) && roomGestures.includes(verb);
    if (!gesture && !actions[this.tab]?.includes(verb)) return;
    this.tip.hidden=true;
    sound(642,.11,.016,1.25);
    const c=this.s.cottage;
    if(this.tab==="room"&&verb==="book"){
      const line=homeAction220(this.s,id);
      if(!line)return;
      this.say(line);this.room.animate("lookPet");this.commit();this.refresh();return;
    }
    if (this.tab==="closet") {
      if (verb==="frost") {
        if(!toggleFrostLook(this.s,key))return;
        this.room.dirty=true;this.commit();this.refresh();return;
      }
      if (id==="turn") {
        this.room.turn();
        return;
      }
      // Fit the candidate first, so the festival can remember the previous
      // combination even if the last missing item was picked by hand.
      const next={...this.s.life.outfit};
      if (styleChoice(next,id)) {
        if(this.s.frost222 && (verb==="suit" || key==="wings"))this.s.frost222.wings=false;
        const suit=wearing(next);
        if (suit && this.s.spring) trySuit(this.s,suit);
        else Object.assign(this.s.life.outfit,next);
        if(this.s.sky)this.s.sky.suit=-1;
        prepareOutfit(this.room.opts.atlas,this.s.life.outfit,this.s.sky);
        this.room.dirty=true;
        this.commit();
        this.refresh();
        return;
      }
    }
    if (verb==="pet" && (key==="cat" || key==="fox") && this.s.life.wild[key].adopted) {
      this.room.animate("lookPet");
      return this.say(key==="cat"?"泡芙把小爪子搭在你手上，呼噜声越来越响。":"柚灯用尾巴轻轻扫过你的鼻尖。");
    }
    if (id==="visit" && c.guest!==-1) {
      this.room.animate("lookPet");
      const late=weatherAt(this.s).night;
      return this.say(c.guest ? (late?"青羽睡着了，一只脚还抓着星光。":"青羽衔来一朵铃兰，插进你的发间。") :
        (late?"小满蜷起两条尾巴，给你留了半张毯子。":"小满闻了闻你的衣袖，似乎在找花蜜糕。"));
    }
    if (verb==="use") {
      if (this.selected || !c.layout.includes(key)) return;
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
    if (verb==="trophy") {
      if (id==="trophy") return this.say(hasTrophy(this.s)?"龙魂芯 · 第一次击败星龙的见证":"击败噬音星龙后带回这枚纪念章。");
      if (!/^[0-3]$/.test(key)) return;
      const e=ECHOES[key];
      return this.say(this.s.echoes.won[key]?e.endings[this.s.echoes.choice[key]]:e.place+" · "+e.forecast);
    }
    if (id==="poke" || id==="pet") {
      const i=this.poke++%3;
      this.room.animate(id==="pet"?"lookPet":["read","yawn","sleep"][i],3.6);
      if (id==="pet") return this.say(c.dragon.level?"雾铃用小角轻轻蹭了蹭露弥。":"蛋壳贴着手心，传来一阵暖意。");
      return this.say(words[i]);
    }
    if (verb==="rest" && phases.some(a=>a[0]===key)) {
      const dt=timeSkip(this.s,key);
      if (!Number.isFinite(dt) || !dt) return;
      c.offset+=dt;
      this.room.animate("sleep",2.6);
      const sky=weatherAt(this.s);
      this.say("推开窗，已是"+sky.phaseName+" · "+sky.weatherName);
      this.commit();
    } else if (id==="cancel") this.selected="";
    else if (verb==="pick" && c.owned.includes(key)) this.selected=this.selected===key?"":key;
    else {
      const result=cottageAction(this.s,id);
      this.say(result.msg);
      if(!result.ok) return;
      if (verb==="buy") this.selected=key;
      if (verb==="place" || verb==="store") this.selected="";
      if (poseNames[verb]) this.room.animate(poseNames[verb],verb==="warm"?2.9:2.2);
      if(verb==="hatch" || verb==="cook" || verb==="feast" || this.tab==="market") sound(1120,.4,.035,1.48,.055);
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
    if (this.tab!=="market") this.room.dirty=true;
    this.room.editing=!!this.selected;
    this.room.setTab(this.tab);
    const hide=scenic.has(this.tab);
    this.root.querySelector("#home-rail").hidden=hide;
    this.root.querySelector("#home-sky").hidden=hide;
    this.root.querySelector("#home-stage").setAttribute("aria-label",titles[this.tab]+"特写");
    this.root.querySelector("#home-items").innerHTML=stageButtons(this.tab,this.s,this.selected);
    this.nextRefresh=Infinity;
    if (this.tab==="tank") this.nextRefresh=terraceDeadline(this.s,now);
    if (this.tab==="dragon") {
      const d=dragonStatus(c,now);
      this.nextRefresh=Math.min(
        d.started&&!d.ready?c.dragon.readyAt:Infinity,
        d.warmIn?c.dragon.warmedAt+20000:Infinity
      );
    }
    let content;
    if (this.tab==="wild") content=renderWild(this.s);
    if (this.tab==="closet") content=closetPage(this.s.life.outfit,this.s.frost222);
    if (this.tab==="tank" || this.tab==="mail") content=terracePage(this.s,this.tab,now);
    if (this.tab==="room") content=living(this.s);
    if (this.tab==="decor") content=studio(this.s,this.selected);
    if (this.tab==="kitchen") content=kitchen(this.s);
    if (this.tab==="market") content=market(c);
    if (this.tab==="dragon") content=dragon(c,now);
    if (this.tab==="echoes") content=`<h3>四境风物志<small>已寻回 ${this.s.echoes.won.filter(Boolean).length} / 4</small></h3><p>循着天气与时辰，寻找四个遗落的故事。</p>`+renderEchoes(this.s);
    this.page.innerHTML=content;
    this.page.scrollTop=top;
    if(focus) for (const el of this.page.querySelectorAll("button")) if(el.dataset.action===focus) el.focus({preventScroll:true});
    this.root.querySelector(".hearth-notes").textContent=this.selected?"选一个金色位置摆放家具。":
      notes[this.tab];
  }
  tick(dt) {
    if (this.tab==="market") marketCover(this.room);
    else this.room.tick(dt);
    const t=performance.now();
    if (t<this.lastTime+200) return;
    this.lastTime=t;
    if (!this.tip.hidden && t>=this.tipTime) this.tip.hidden=true;
    const now=Date.now(), c=this.s.cottage;
    if (now>=this.nextRefresh) return this.refresh();
    if (this.tab==="tank") tickTerrace(this.page,now);
    if (this.tab==="dragon" && c.dragon.startedAt!==null && c.dragon.readyAt>now) {
      const v=dragonStatus(c,now);
      this.page.querySelector("#egg-time").textContent="还有 "+v.remaining+" 秒";
      this.page.querySelector("#egg-meter").style.transform="scaleX("+v.progress+")";
      if (v.warmIn) this.page.querySelector(".nest-main").textContent="等待 "+v.warmIn+" 秒";
    }
  }
}
