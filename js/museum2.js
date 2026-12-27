// Stable award ids. The save stores only claimed flags and the title index.
// Progress always comes from play, never from opening this panel or a clock.
import {SAGA,FATES,CITIES} from "./saga2Story.js";
import {TALES} from "./saga2Tales.js";
import {LORDS,ENEMIES,COLORS} from "./duel2Lords.js";
import {PETS,landmarks} from "./sky2.js";
import {fish} from "./fishing.js";
import {lifeIcon} from "./lifeArt.js";
import {ECHOES,trophyIcon} from "./encounters.js";
import {residents} from "./estateMap.js";
import {ALL_CROPS} from "./cottage.js";
import {propIcon} from "./estateAtlas.js";
import {itemIcon} from "./room.js";

const perSave=new WeakMap();
const categories=["星钟纪行","街巷见闻","伙伴与灵宠","六境巡游","八相武学","星塔试炼","家园生活"];
const chapters=["拾钟人","铃铛饲主","来云客","落樱书","观潮使","听冰者","旧名守护者","龙裔","借火","守城人","天外来信","第十三声"];
const forms=["樱色断梦","潮汐归客","千里雪落","翡翠余晖","惊蛰","折戟者","敲响沉默","改写星历"];
const bit=(mask,i)=>(mask>>i)&1;
const sum=a=>a.reduce((n,v)=>n+v,0);
const unique=a=>a.filter(Boolean).length;
export const achievements=[];
const make=(category,title,task,read,goal=1)=>achievements.push({
  id:achievements.length,category,title,task,read,goal,reward:category===4||category===5?80:35
});
const tiers=(category,label,terms,read)=>terms.forEach(([n,title])=>make(category,title,label,read,n));
// 0–14 · past endings remain valid while replaying the saga.
SAGA.forEach((ch,i)=>make(0,chapters[i],"完成「"+ch.title+"」",s=>+(s.sky.saga.chapter>i||s.sky.saga.album>0)));
FATES.forEach((ch,i)=>make(0,ch.name,"收录第 "+(i+1)+" 种结局",s=>bit(s.sky.saga.album,i)));
// 15–50 · the local souvenir, engraved with the title of its story.
TALES.forEach((t,i)=>make(1,t.souvenir,"替"+t.who+"完成「"+t.name+"」",s=>+(s.sky.saga.side[i]===3)));
// 51–74 · friends and familiars.
residents.forEach((name,i)=>{
  make(2,name+"的知音","与"+name+"的羁绊",s=>s.sky.saga.bond[i],20);
  make(2,name+"的室友","邀请"+name+"在小屋入住",s=>+s.sky.saga.house[i]);
  make(2,name+"的挚友","与"+name+"的羁绊",s=>s.sky.saga.bond[i],100);
});
PETS.forEach((name,i)=>{
  make(2,name+"初见","与"+name+"相识",s=>s.sky.tame[i]);
  make(2,name+"同行","与"+name+"结契",s=>s.sky.tame[i],3);
});
// 75–92 · every district has a route, weather secret and treasure.
CITIES.forEach((city,i)=>{
  make(3,city+"旅人","踏足"+city,s=>bit(s.sky.visited,i));
  make(3,city+"寻宝人","在"+city+"找到遗珍",s=>bit(s.sky.find[i],0));
  make(3,city+"解密者","在"+city+"解开密藏",s=>bit(s.sky.find[i],2));
});
// 93–108 · normal victories are preserved even after restarting a chapter.
LORDS.forEach(([name],i)=>{
  make(4,forms[i],"战胜"+name,s=>s.sky.battle.wins[i]);
  make(4,forms[i]+" · 无双","以神话难度战胜"+name,s=>bit(s.sky.battle.marks[i],3));
});
// 109–125 · five tower, four vault, four bestiary, four school achievements.
tiers(5,"突破星塔层数",[[1,"点星"],[10,"银阶"],[30,"月轨"],[60,"登云"],[100,"众星之巅"]],s=>s.sky.battle.floor);
tiers(5,"通关龙族秘境次数",[[1,"龙穴访客"],[3,"古龙秘钥"],[6,"翻山越海"],[12,"秘境司书"]],s=>s.sky.battle.vault);
tiers(5,"收录云境异兽种类",[[1,"野外手记"],[10,"踪迹猎人"],[20,"寻踪师"],[40,"异兽学者"]],s=>unique(s.sky.battle.bestiary));
tiers(5,"研习武学招式",[[1,"起手式"],[6,"初窥门径"],[12,"半卷真诀"],[24,"八脉贯通"]],s=>sum(s.sky.battle.ranks));
// 126–149 · the pantry's new seed discoveries persist even after sale.
tiers(6,"同时摆放家具件数",[[4,"小有风格"],[9,"入室生花"],[18,"满屋星光"],[33,"园林造梦师"]],s=>s.decor.placed.length+unique(s.cottage.layout));
tiers(6,"收集家具件数",[[5,"木工新手"],[15,"花房匠人"],[40,"收藏家"],[105,"筑梦大师"]],s=>s.cottage.owned.length);
tiers(6,"在九种老种子外收获新品种",[[1,"新芽"],[5,"田园来客"],[12,"四季耕耘"],[21,"百草丰登"]],s=>ALL_CROPS.slice(9).filter(a=>Object.hasOwn(s.cottage.pantry,a.id)).length);
tiers(6,"在家园的湖边钓台钓鱼",[[1,"一线涟漪"],[4,"等鱼儿来"],[10,"踏浪归来"],[25,"满载一船星"]],s=>s.cottage.ranch.catches);
tiers(6,"泡温泉次数",[[1,"暖泉访客"],[3,"雾里微光"],[7,"听泉"],[15,"山海闲人"]],s=>s.moments.baths);
make(6,"麦穗响了","在宠物乐园收获鸡蛋",s=>+Object.hasOwn(s.cottage.pantry,"egg"));
make(6,"花甜如蜜","在宠物乐园收获蜂蜜",s=>+Object.hasOwn(s.cottage.pantry,"honey"));
make(6,"果园主人","在玻璃花房种下三棵树",s=>["apple","peach","pear"].filter(id=>s.cottage.ranch.schedule[id]).length,3);
make(6,"钓鱼大师","集齐五种鱼",s=>unique(s.fish),5);

export const title2=s=>s.sky.awards[s.sky.title]?achievements[s.sky.title]?.title||"":"";
const tabs=["成就","称号","水族馆","矿物标本","古董馆","异兽馆"];
const current=s=>perSave.get(s)||{tab:0,group:0};
export function museumAction(s,id){
  const a=s.sky;
  const nav=/^sky:museum:([0-5])(?::([0-6]))?$/.exec(id);
  if(nav){
    perSave.set(s,{tab:+nav[1],group:+(nav[2]||0)});
    return "";
  }
  if(id==="sky:title:off"){a.title=-1;return "已隐藏称号";}
  const m=/^sky:(award|title):(0|[1-9]\d{0,2})$/.exec(id);
  const x=m?achievements[+m[2]]:null;
  if(!x)return "未找到这枚徽章";
  if(m[1]==="title"){
    if(!a.awards[x.id])return "先领取这枚徽章";
    a.title=x.id;
    return "已佩戴「"+x.title+"」";
  }
  if(a.awards[x.id])return "已经领取过了";
  if(x.read(s)<x.goal)return "还没完成这项挑战";
  if(s.coins>1e14-x.reward)return "星币已满，暂未领取";
  a.awards[x.id]=1;
  s.coins+=x.reward;
  return "获得称号「"+x.title+"」 · 星币 +"+x.reward;
}

function card(image,name,text,owned){
  return `<article class="mu-card${owned?"":" unseen"}">${image}<div><b>${name}</b><small>${text}</small></div></article>`;
}
const finds=["十二刻晷盘","风铃御守","夜光螺杯","凝雪琉璃","树心木印","青铜钟页"];
const notes=["影子总是比钟声早一步。","穗梢还留着去年的花粉。","壳里传来的是鲸群换气声。","薄冰里冻着一片松针。","木纹挤成了一道指纹。","字迹只有逆光才看得见。"];
function collection(s,tab){
  const v=s.sky,b=v.battle;
  if(tab===2)return fish.map((name,i)=>card(lifeIcon("fish"+i),name,s.fish[i]?"已钓获 "+s.fish[i]+" 尾":i===4?"金色区精准提竿":"前往小屋 · 湖边钓台",s.fish[i])).join("");
  if(tab===3){
    const pieces=landmarks.map((name,i)=>{
      const n=v.goods[i],known=n||v.harvest[i];
      return card(lifeIcon("crystal"),name,CITIES[i]+(known?" · 持有 "+n:" · 等待采集"),known);
    }).join("");
    return card(itemIcon("globe"),"星矿","采集矿脉 · 持有 "+s.ore,s.ore)+pieces;
  }
  if(tab===4){
    const keeps=CITIES.map((city,i)=>{
      const known=bit(v.find[i],0);
      return card(propIcon(["scope","mail","tank","closet","desk","book"][i]),known?finds[i]:city+"遗珍",known?notes[i]:city+" · 寻找遗珍",known);
    }).join("");
    return keeps+ECHOES.map((d,i)=>card(trophyIcon(i),s.echoes.won[i]?d.trophy:d.place+"旧物",d.title,s.echoes.won[i])).join("");
  }
  return LORDS.map(([name,skill,hint],i)=>{
    const art=`<span class="mu-lord" style="background-position:${100*(i%4)/3}% ${i<4?0:100}%"></span>`;
    const family=ENEMIES.slice(i*5,i*5+5).map((a,j)=>{
      const n=b.bestiary[i*5+j];
      return `<small class="${n?"":"unseen"}">${a.elite?"◆ ":""}${a.name}　·　${n}</small>`;
    }).join("");
    return `<section class="mu-family" style="--mu:${COLORS[i]}">${card(art,name,skill+" · "+b.wins[i]+" 胜",b.wins[i])}<small>${hint}</small>${family}</section>`;
  }).join("");
}
function board(s,btn,group){
  const rows=achievements.filter(a=>a.category===group);
  const a=s.sky;
  return `<nav>${categories.map((name,i)=>btn("sky:museum:0:"+i,name,i===group)).join("")}</nav>
    <div class="mu-grid">${rows.map(x=>{
      const owned=a.awards[x.id],n=Math.min(x.read(s),x.goal),ready=n===x.goal;
      const toggle=owned?btn("sky:title:"+x.id,x.id===a.title?"佩戴中":"佩戴",false,x.id===a.title):
        btn("sky:award:"+x.id,ready?"领取 "+x.reward+" 星币":n+" / "+x.goal,ready,!ready);
      return `<article class="mu-award ${owned?"owned":ready?"earn":""}"><div><b>${owned?"✦ ":""}${x.title}</b><small>${x.task}</small></div>${toggle}
        <i style="width:${100*(owned?1:n/x.goal)}%"></i></article>`;
    }).join("")}</div>`;
}
export function museumPanel(s,btn){
  const {tab,group}=current(s),a=s.sky;
  const earned=achievements.filter(x=>a.awards[x.id]);
  const ready=achievements.filter(x=>!a.awards[x.id]&&x.read(s)>=x.goal);
  let body="";
  if(!tab)body=board(s,btn,group);
  else if(tab===1)body=`<nav>${btn("sky:title:off","隐藏称号",false,!title2(s))}${earned.map(x=>btn("sky:title:"+x.id,x.title,x.id===a.title)).join("")}</nav>`;
  else body=`<div class="mu-grid">${collection(s,tab)}</div>`;
  return `<section class="mu-hall"><div class="mu-banner"><div><h3>星钟博物馆</h3><small>称号　${title2(s)||"尚未佩戴"}　·　已领取 ${earned.length} / ${achievements.length}</small></div>
    ${ready.length?btn("sky:museum:0:"+ready[0].category,"查看可领取 "+ready.length,true):""}</div>
    <nav>${tabs.map((name,i)=>btn("sky:museum:"+i,name,i===tab)).join("")}</nav>${body}</section>`;
}
