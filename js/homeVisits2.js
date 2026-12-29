import {catchTogether220} from "./homeCompany220.js";
import {setStand} from "./forge217.js";
import {standControls217,paintSample217} from "./forgePanel217.js";
import {MARKET_GOODS as PRODUCTS,cottageAction,jobStatus} from "./cottage.js";
import {fish,motion} from "./fishing.js";
import {reelFish} from "./story.js";
import {Onsen} from "./onsen.js";
import {ECHOES,trophyIcon} from "./encounters.js";
import {cropIcon} from "./harvest.js";
import {lifeIcon} from "./lifeArt.js";
import {RARITIES} from "./gear.js";
import {sound} from "./audio.js";

const talks=[
  ["昨晚写了首新曲。把书页翻慢一点，和雨滴的节拍刚好合得上。","这页有你画的小龙，明天我把它绣到乐谱封面上。"],
  ["你走近的时候，星星总会亮一点。要不要一起找找今晚的北斗？","天台有风，披件衣裳。再过一会儿就能看见银河了。"],
  ["枕头下放了两片薄荷叶。我小时候，每个好梦都是这个味道。","我去值夜。你再睡一会儿，天亮了我叫你。"],
  ["来尝这个，蜂蜜只搅半圈，让一口甜、一口酸。","听见锅盖在唱歌了吗？再过一会儿就能吃啦。"]
];
export function visitTask(e,type,key,now){
  const c=e.s.cottage;
  if(type==="ranch")return jobStatus(c,key,now);
  if(type==="wheel")return [c.ranch.irrigation?"关上水闸":"开启灌溉",null,"灌溉所有田地，播种后自动浇水"];
  if(type==="helper")return [c.ranch.helper?"暂停帮工":"拜托小年兽",null,"同行时帮忙浇水，与水车二选一"];
  if(type==="rod")return e.line?["提竿！",null,"指针落在青色时提竿，金色必得龙鱼"]:["甩竿",null,"在青色区按 E 或空格提竿"];
}
export function visitExtra(e,o,type,key){
  if(type==="gate"){
    e.leave(key);
  }else if(type==="guest"){
    const verses=e.verses??=new Uint8Array(4);
    const n=verses[key]++;
    e.room.rig.triggerGesture("lookPet");
    e.say(o.name+"　「"+talks[key][n%2]+"」");
  }else if(type==="rod"){
    if(e.line?.o===o)land(e);
    else {
      e.line={start:e.t,spot:+key,o};
      e.room.rig.triggerGesture("playStarlight");
    }
    e.updateInfo();
  }else if(type==="buddy"){
    e.playAt=e.t;
    e.room.rig.triggerGesture("lookPet");
    e.say("它追着花球打了个滚，把球又推到了你的脚边。");
  }else if(type==="ranch"||type==="wheel"||type==="helper"){
    const result=cottageAction(e.s,o.id);
    e.say(result.msg);
    if(result.ok){
      e.room.rig.triggerGesture("playStarlight");
      e.commit();
      e.updateInfo();
    }
  }else return false;
  return true;
}
export function land(e){
  const line=e.line;
  if(!line)return;
  e.line=null;
  const s=e.s, r=reelFish(s,line.spot,motion(line.spot,e.t-line.start));
  if(!r)return e.say("只钓上了一片柳叶。再试试吧！");
  const a=s.cottage.ranch;
  a.catches=Math.min(999999,a.catches+1);
  s.coins=Math.min(1e14,s.coins+r.gold);
  e.commit();
  e.find(".estate-gold b").textContent=s.coins;
  e.say((r.first?"初次钓到 · ":"")+fish[r.i]+"　餐食 +1　金币 +"+r.gold+(r.i===4?"　矿石 +1":""));
  sound(917,.18,.016,1.65);
  e.room.rig.triggerGesture("playStarlight");
  catchTogether220(e);
  e.lastCatch={t:e.t,i:r.i,x:line.o.x,y:line.o.y};
}
export function current(c,e){
  const line=e.line;
  const x=line.o.x,y=line.o.y-39,w=186;
  c.save();
  c.fillStyle="#172746ef";c.strokeStyle="#ffe4a4";c.lineWidth=2;
  c.beginPath();c.roundRect(x-w/2-6,y-11,w+12,22,11);c.fill();c.stroke();
  c.fillStyle="#5ce4da";c.fillRect(x-.18*w,y-6,.36*w,12);
  c.fillStyle="#ffb638";c.fillRect(x-.04*w,y-6,.08*w,12);
  const pos=(motion(line.spot,e.t-line.start)-50)*w*.01;
  c.translate(x+pos,y);
  c.fillStyle="#fffefa";c.strokeStyle="#53335d";
  c.beginPath();c.moveTo(0,-17);c.lineTo(5,0);c.lineTo(0,17);c.lineTo(-5,0);c.closePath();c.fill();c.stroke();
  c.restore();
}
const safe=name=>name.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const headings={stock:"丰收图鉴",fish:"水族图鉴",relics:"旅途珍藏"};
export function exhibit(s,index,id){
  if(!Number.isInteger(index)||index<0||index>2)return false;
  if(id!==""&&!s.gear.bag.some(it=>it.slot==="weapon"&&it.id===id))return false;
  s.decor.arms=s.decor.arms.map((v,i)=>i===index?id:v===id?"":v);
  return true;
}

export class Archive {
  constructor(e,tab){
    this.e=e;this.room=e.room;this.tab=tab;
    const [group,key]=tab.split(":");
    this.keyName=key;
    if(group==="bath")this.bath=new Onsen(e.host,e.s,e.assets,e.low||e.reduced,e.commit,()=>e.back());
    else this.refresh();
  }
  key(k){this.bath?.key(k);}
  tick(dt){this.bath?.tick(dt);}
  destroy(){this.bath?.destroy();}
  say(text){const el=this.e.host.querySelector(".ha-tip");if(el)el.textContent=text;}
  act(cmd){
    if(this.arms&&/^stand217:[0-5]:[0-5]$/.test(cmd)){
      const [,form,skin]=cmd.split(":");
      if(setStand(this.e.s,+this.keyName,+form,+skin)){
        this.e.commit();
        this.refresh();
      }
      return;
    }
    if(!this.arms||!/^hang:(\d+|clear)$/.test(cmd))return;
    const i=cmd.slice(5),id=i==="clear"?"":this.arms[i]?.id;
    if(exhibit(this.e.s,+this.keyName,id)){
      this.e.commit();this.e.back();
      this.e.say(id?"已在展台点亮武器投影":"已清空展台");
    }
  }
  refresh(){
    if(this.bath)return;
    const {s,host}=this.e,key=this.keyName;
    let title=headings[key],details="",rows="",controls="";
    const card=(icon,name,hint,dim)=>`<article class="${dim?"empty":""}">${icon}<b>${name}</b><small>${hint}</small></article>`;
    if(key==="stock"){
      const stock=s.cottage.pantry;
      details="当前食材篮 · 种子可在农场按 Q 选择，畜产品与蜂蜜产自绒草牧场";
      rows=PRODUCTS.map(a=>card(cropIcon(a.id),a.name,(stock[a.id]||0)+" 份 · "+a.price+" 金 / 份",!stock[a.id])).join("");
    }else if(key==="fish"){
      details="在小屋的湖边钓台共钓到 "+s.cottage.ranch.catches+" 尾 · 可在起居室鱼缸放养";
      rows=fish.map((a,i)=>card(lifeIcon("fish"+i),a,s.fish[i]+" 尾",!s.fish[i])).join("");
    }else if(key==="relics"){
      details="完成起居室的四境奇遇，把记忆装进收藏柜。";
      rows=ECHOES.map((a,i)=>card(trophyIcon(i),s.echoes.won[i]?a.trophy:"未收藏",a.place,!s.echoes.won[i])).join("");
    }else{
      title=["左侧","中央","右侧"][+key]+"展台";
      details="先选形态与工坊幻化，再选武器投影。真品仍可装备，分解后投影消失。";
      controls=standControls217(s,+key);
      this.arms=s.gear.bag.filter(a=>a.slot==="weapon");
      rows=this.arms.map((a,i)=>{
        const rank=RARITIES[a.rarity]||RARITIES[0],idx=s.decor.arms.indexOf(a.id);
        return `<button data-action="home:hang:${i}" aria-pressed="${idx===+key}">
          <canvas width="230" height="124" data-mount="${i}"></canvas><b>${safe(a.name)} +${a.enhance||0}</b>
          <small style="color:${rank.color}">${rank.name}${idx===-1?"":" · 展台 "+(idx+1)}</small></button>`;
      }).join("")+`<button data-action="home:hang:clear">${lifeIcon("crystal")}<b>清空展台</b>
      <small>${this.arms.length?"保留武器":"获得武器后可来陈列"}</small></button>`;
    }
    host.innerHTML=`<section class="ha-archive"><header><div><h3>${title}</h3><div class="ha-tip">${details}</div></div>
      <button data-action="home:back">返回　Esc</button></header>${controls}<div class="ha-grid">${rows}</div></section>`;
    if(this.arms){
      const rack=s.forge217.stands[+key];
      for(const el of host.querySelectorAll("[data-mount]"))
        paintSample217(el,this.arms[el.dataset.mount],rack.form,rack.skin,s.life?.outfit?.weapon);
    }
  }
}
