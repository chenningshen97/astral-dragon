import {WEAPONS} from "./arsenal.js";
import {findGear,weaponStyle,weaponTier,compareItem,AFFIX_KEYS,AFFIX_META} from "./gear.js";
import {LumiRig} from "./rig.js";
import {SteelTrace} from "./swordMotion.js";
import {strikes} from "./combat.js";
import {FINISH_AT,FINISH217,INLAYS,canInlay,forgeStage} from "./forge217.js";
import {bladePose,drawHeldBlade} from "./heldBlade.js";

// Use the actual illustrated cells and inlays in every preview. Swap one
// lightweight stand-in between draws, without attaching it to the fighter.
const holder={ars:{weapon:0,skill:{}},forge217:{skins:[0,0,0,0,0,0]},rating:{rank:0}};
const scales=[1.96,1.33,1.03,1.1,.96,.93],centers=[26,37,71,66,74,74];
const mount=bladePose("lumi",8);

function grip(c,hue,w){
  // The grip is normally part of Lumi's hand sprite. Give the unmounted
  // weapons a short silk wrap and faceted pommel here.
  c.fillStyle="#251734";c.strokeStyle="#fff1b7";c.lineWidth=1;
  c.fillRect(-30,-4,30,8);c.strokeRect(-30,-4,30,8);
  c.fillStyle="#55405e";c.fillRect(-30,-3,31,2);
  c.fillStyle="#efc37b";
  for(let i=-26;i<0;i+=6){
    c.beginPath();c.moveTo(i,0);c.lineTo(i+2,-2.8);c.lineTo(i+4,0);c.lineTo(i+2,2.8);c.fill();
  }
  c.fillRect(-30,-5,3,10);c.fillRect(-4,-5,3,10);
  c.fillStyle="#fff2d0";c.fillRect(-29,-4,1,7);c.fillRect(-4,-3,1,5);
  c.fillStyle=hue;
  c.beginPath();c.moveTo(-37,0);c.lineTo(-30,-5);c.lineTo(-27,0);c.lineTo(-30,5);c.closePath();c.fill();c.stroke();
  c.fillStyle="#443159";c.beginPath();c.moveTo(-35,0);c.lineTo(-30,-3);c.lineTo(-29,0);c.lineTo(-30,3);c.fill();
  c.fillStyle="#fffce7";c.fillRect(-32,-1,2,1);
  if(w===0)for(let i=0;i<2;i++){
    c.save();if(i)c.scale(1,-1);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-10,13,-20);
    c.lineTo(8,-11);c.lineTo(15,-12);c.lineTo(6,-1);c.closePath();
    c.fillStyle="#d08a45";c.fill();c.stroke();
    c.beginPath();c.moveTo(2,-4);c.lineTo(5,-10);c.lineTo(7,-6);c.fillStyle=hue;c.fill();
    c.restore();
  }
}
export function drawMuseumWeapon(c,item,w,id,t,lite=false,outfit=0) {
  holder.ars.weapon=w;holder.forge217.skins[w]=id;
  holder.rating.rank=item?.rarity||0;
  holder.relic219=item?.name==="沧海遗梦";holder.wake219=!!item?.wake;
  holder.starAngle=t*1.4;
  holder.tempering=forgeStage(item?.enhance);
  const style=item?.vfxStyle||weaponStyle(item).id;
  for(let i=w===1?1:0;i>=0;i--){
    c.save();
    c.scale(scales[w],w===0?1.46:scales[w]);
    if(w===1){
      c.rotate(i?.17:-.17);
      if(i)c.scale(1,-1);
    }
    c.translate(-centers[w],w===4?13:0);
    if(w<=3&&(w||!holder.relic219))grip(c,INLAYS[id].hue,w);
    c.rotate(-mount.angle);c.translate(-mount.x,-mount.y);
    drawHeldBlade(c,"lumi",8,style,holder,lite,outfit);
    c.restore();
  }
}
export function paintSample217(el,item,w,id,outfit=0){
  const c=el.getContext("2d");
  c.save();c.translate(el.width/2,el.height/2);
  c.scale(el.width/270,el.width/270);c.rotate(-.34);
  drawMuseumWeapon(c,item,w,id,0,true,outfit);
  c.restore();
}
const flavor=["踏星挑剑，借势回旋","双刃低掠，交错回身","压低重心，一枪穿云","悬杖引星，吟咏落印","引刃出鞘，落梅收势","高举过顶，俯身撼地"];
export function forgePanel217(s,w,id,lite=false){
  const state=s.forge217,actual=state.skins[w],n=state.hits[w];
  id??=actual;
  const swatch=INLAYS[id],item=findGear(s,s.gear.equipped.weapon),lv=item?.enhance||0;
  const unlocked=canInlay(s,id);
  const tabs=WEAPONS.map((m,i)=>`<button data-action="fg217:${i}" aria-pressed="${i===w}"><canvas width="156" height="85" data-b217="${i}"></canvas>${m.name}</button>`).join("");
  const looks=INLAYS.map((skin,i)=>`<button data-action="fg217:${w}:${i}" aria-pressed="${i===id}" style="--ink:${skin.hue}">
    <i></i><span>${skin.name}<small>${i===actual?"使用中":canInlay(s,i)?"已收藏":skin.hint}</small></span></button>`).join("");
  const stages=["+3 铭纹","+8 晶簇","+15 流光"].map((v,i)=>`<span class="${forgeStage(lv)>i?"done":""}">${v}</span>`).join("");
  return `<div class="studio217${lite?" still":""}" style="--ink:${swatch.hue}">
    <nav>${tabs}</nav>
    <div class="work217">
      <div class="dais217">
        <div class="orbit217"></div>
        <canvas width="900" height="528" data-weapon217="${w}" data-skin217="${id}"></canvas>
        <div class="caption217"><b>${!w&&item?.name==="沧海遗梦"?"沧海遗梦":swatch.name} · ${WEAPONS[w].name}</b>
          <div>${item?"装备强化 +"+lv:"装备武器后可强化"}<span class="steps217">${stages}</span></div></div>
      </div>
      <div class="aside217">
        <b>兵器幻化</b><small>仅改变${WEAPONS[w].name}外观，保留武器属性与招式。</small>
        <div class="dyes217">${looks}</div>
        <button class="apply217" data-action="fit217:${w}:${id}" ${!unlocked||id===actual?"disabled":""}>${!unlocked?"预览 · "+swatch.hint:id===actual?"已使用 · "+swatch.name:"应用 · "+swatch.name}</button>
      </div>
    </div>
    <div class="lesson217">
      <div><b>${FINISH217[w]}</b>　${flavor[w]}<small>${n>=FINISH_AT?"已领悟 · 地面五连斩的第五击自动施展":"实战普攻或蓄力命中 24 次，领悟专属第五击动作。试剑、年兽挑战不计。"}</small></div>
      <button data-action="demo217">演练第五击</button>
      <div>熟练度　${n>=FINISH_AT?n:n+" / "+FINISH_AT}<em><i style="width:${Math.min(100,n*100/FINISH_AT)}%"></i></em></div>
    </div>
    <footer><span>龙娘的小屋 → 楼梯 → 武器陈列室，可为三座展台独立幻化。</span><button data-action="gear">返回装备</button></footer>
  </div>`;
}

// Only the featured weapon moves, sharing the game frame callback. Every
// thumbnail is painted once when switching tabs.
let stage;
export function paintStudio217(host,s,lite,assets) {
  const item=findGear(s,s.gear.equipped.weapon),outfit=s.life?.outfit?.weapon||0;
  for(const el of host.querySelectorAll("[data-b217]")){
    const w=+el.dataset.b217;
    paintSample217(el,item,w,s.forge217.skins[w],outfit);
  }
  const el=host.querySelector("[data-weapon217]");
  stage={c:el.getContext("2d"),w:+el.dataset.weapon217,id:+el.dataset.skin217,outfit,item,lite,assets,s};
  animateStudio217(0);
}
export function animateStudio217(now) {
  if(!stage||stage.lite&&now&&!stage.demo)return;
  const {c,w,id,item,lite,outfit}=stage;
  const t=now*.001;
  c.clearRect(0,0,900,528);
  c.save();
  if(stage.demo&&drawDemo(stage,now)){c.restore();return;}
  c.translate(450,252+Math.sin(t*1.75)*10);
  c.scale(3.03,3.03);
  c.rotate((w===4?-.35:w===1?-.08:-.45)+.028*Math.sin(t*1.4));
  drawMuseumWeapon(c,item,w,id,t,lite,outfit);
  c.restore();
}
export function leaveForge217(){stage=null;}

export function standControls217(s,i){
  const r=s.forge217.stands[i];
  const row=(arr,slot)=>arr.map((v,j)=>`<button data-action="home:stand217:${slot?r.form:j}:${slot?j:r.skin}" aria-pressed="${(slot?r.skin:r.form)===j}" ${slot&&!canInlay(s,j)?"disabled":""}>${v.name}</button>`).join("");
  return `<div class="stand217">${row(WEAPONS,false)}${row(INLAYS,true)}</div>`;
}

// Safe rehearsal: neither the rig nor the sampler has a reference to Game.p.
// Use the same atlas, hit threshold and blade sockets, played at half speed.
export function demo217(){
  if(!stage?.assets?.combat)return;
  const {id,w,item,assets,lite,s}=stage;
  const rig=new LumiRig(),trail=new SteelTrace();
  rig.hasFollowAtlas=!!assets.follow;
  const p={combo:4,drawn:1,total:strikes[4].span,face:1,dir:{x:1,y:0},vx:0,vy:0,
    forge217:{skins:[0,0,0,0,0,0],hits:[24,24,24,24,24,24]},
    ars:{weapon:w,skill:{}},tempering:forgeStage(item?.enhance),rating:{rank:0}};
  p.forge217.skins[w]=id;
  p.relic219=item?.name==="沧海遗梦";p.wake219=!!item?.wake;
  const opts={player:p,atlas:assets,face:1,scale:1,appearance:1,weaponStyle:weaponStyle(item),outfit:s.life?.outfit,lite,drawShadow:true};
  stage.demo={rig,trail,p,opts,tier:weaponTier(item?.rarity),last:0,t:0};
}
function drawDemo(stage,now){
  const {rig,trail,p,opts,tier}=stage.demo;
  const d=stage.demo,c=stage.c;
  const dt=d.last?Math.min(.05,Math.max(0,(now-d.last)*.001)):0;
  d.t+=dt;d.last=now;
  if(d.t>1.5){stage.demo=null;return false;}
  const u=Math.max(.001,Math.min(.999,(d.t-.12)/1.12));
  p.attack=p.total*(1-u);p.hit=u*p.total<strikes[4].hit;p.starAngle=d.t*2;
  rig.update(p,dt);
  c.translate(436,435);c.scale(2.9,2.9);
  if(!stage.lite&&rig.hasFollowAtlas){
    trail.record(rig.sprite,p,dt);trail.draw(c,opts.weaponStyle,false,tier);
  }
  rig.draw(c,0,0,opts);
  return true;
}

export function compareTip217(s,item,escapeHtml){
  const {current,diff}=compareItem(s,item);
  if(current?.id===item.id)return "";
  const delta=(name,n,unit="")=>`<span class="${n>0?"gain":n<0?"loss":""}">${name} ${n>0?"+":""}${n}${unit}</span>`;
  const comparison=AFFIX_KEYS.filter(k=>diff[k]).map(k=>delta(k==="cdr"?"冷却缩减":AFFIX_META[k].label,diff[k],AFFIX_META[k].unit)).join("");
  const label=current?escapeHtml(current.name)+" +"+current.enhance:"空栏";
  return `<div class="tip217"><div>对比 · ${label}　${delta("评分",diff.score)}</div>
    <div>${comparison||"单件属性持平"}</div></div>`;
}
