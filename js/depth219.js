// 2.1.9 · 潮痕. Only gear.depth and actual equipment are saved.
// Temporary windows, reaction marks, tethers and rendering events use game.time.
import {depthState, ensureGear, addGearToBag, rollGear, findGear, SLOT_IDS, SPECIALS} from "./gear.js";
import {giant} from "./impact.js";
import {walk} from "./world.js";
import {castSpirit} from "./spiritAI217.js";

const {floor,hypot,min,max,round,atan2}=Math;
export const TEMPER=["冰","火","风","雷","水","岩"];
export const TINT=["#a5eaff","#ff9b7a","#71efd5","#c9b2ff","#57caff","#ffd279"];
const ECHO=[
  ["","融霜","霜旋","霆裂","凝冻","碎冰"],
  ["融霜","","焰卷","轰燃","蒸腾","熔岩"],
  ["霜旋","焰卷","","雷旋","涌潮","尘暴"],
  ["霆裂","轰燃","雷旋","","激电","磁爆"],
  ["凝冻","蒸腾","涌潮","激电","","涌泉"],
  ["碎冰","熔岩","尘暴","磁爆","涌泉",""]
];
const SHELLS=[
  {slot:"head",name:"潮歌珊瑚冠"}, {slot:"neck",name:"月白鲛珠"},
  {slot:"body",name:"深蓝留声裙"}, {slot:"ring",name:"沉船尾戒"},
  {slot:"boots",name:"浮沫舞鞋"}
];
const STORY={
  weapon:"海退了三次。第三次，一头星鲸越过钟楼，带走了渔村所有不肯入睡的梦。",
  head:"珊瑚是龙姬梳下的第一缕青丝。每逢涨潮，便有小鱼来替她编发。",
  neck:"月亮失足落海的夜晚，蚌壳替她保管了一滴泪。",
  body:"旧日歌谣织成的长裙，裙摆还记得深海舞会的最后一拍。",
  ring:"船已解体，戒指里却还刻着船长回家的航线。",
  boots:"谁曾穿着这双鞋在浪尖上跳舞？看，鞋底还粘着一小片天空。"
};
const relic={slot:"weapon",name:"沧海遗梦",rarity:6,vfxStyle:"frost",set:"foam",wake:true};
function depth(s){
  const gear=ensureGear(s);
  return gear.depth??=depthState();
}
export function awaken219(s,id){
  const item=findGear(s,id),d=depth(s);
  if(item?.slot!=="weapon"||item.wake||d.scales<3)return false;
  d.scales-=3;item.wake=true;item.locked=true;
  return true;
}
// A shared, persistent dry streak across real dragon clears only.
// Training, failed runs and individual breakable parts never roll an item.
export const chance219=miss=>miss>=11?1:min(.56,.015+.012*miss+.003*miss*miss);
function dragonDrop(s,first,rng){
  const d=depth(s);
  const got=first||d.dry>=11||rng()<chance219(d.dry);
  d.dry=got?0:d.dry+1;
  if(got)return relic;
  if(first===false&&rng()>=.38)return null;
  return {...SHELLS[floor(rng()*SHELLS.length)],set:"foam",rarity:rng()<.2?6:5};
}
export function seaGift(s,rng=Math.random,g=null){
  const d=depth(s);
  d.scales+=3;
  const prize=dragonDrop(s,d.wins++===0,rng);
  if(!prize)return "潮纹鳞 ×3 · 鲸梦 "+d.dry+"/12";
  const item=rollGear(s,{...prize,rng});
  const result=addGearToBag(s,item);
  if(g)g.emit("fx","drop",g.p,item.rarity,item.name);
  return "潮纹鳞 ×3 · "+(item.rarity===6?"太古":"神话")+"「"+item.name+"」"+(result.status==="mailbox"?" · 已寄存":"");
}
export function dragonLoot219(g,m,rng=Math.random){
  if(g.arena||g.run199||g.evoTrial||g.nian||m.tutor||m.harvest219)return null;
  m.harvest219=true;
  const d=depth(g.s),horn=m.parts?.horn===0,mail=m.parts?.mail===0;
  d.horns+=+horn;d.shells+=+mail;
  const amount=1+ +horn+ +mail;
  d.scales+=amount;
  const prize=dragonDrop(g.s,false,rng);
  if(prize)g.grantGear(prize,m);
  return (horn?"断角 · ":"")+(mail?"裂甲 · ":"")+"潮纹鳞 ×"+amount+
    (prize?" · "+prize.name+(prize===relic?"":" · 鲸梦 "+d.dry+"/12"):" · 鲸梦 "+d.dry+"/12");
}
export function eliteLoot219(g,m,rng=Math.random){
  if(!m.isElite||m.isSplitChild||m.isMirrorClone||m.harvest219||m.tutor||g.arena||g.evoTrial||g.run199||g.nian||g.duel)return;
  m.harvest219=true;
  const d=depth(g.s),bonus=m.world219?2:1;
  d.scales+=bonus;
  if(m.world219){
    const item=SHELLS[d.elites++%SHELLS.length];
    g.grantGear({...item,set:"foam",rarity:rng()<.06?6:4+(rng()<.3?1:0)},m);
  }
  g.note((m.world219?"潮痕游猎":"精英击破")+" · 潮纹鳞 ×"+bonus);
}
export function guide219(s){
  const d=depth(s);
  return `<details style="border:1px solid #78d4de59;border-radius:10px;padding:8px 12px;margin:8px 0;background:linear-gradient(110deg,#12425b88,#20284880);line-height:1.65">
  <summary style="cursor:pointer;color:#9cece8"><b>潮痕图鉴</b>　潮纹鳞 ×${d.scales}　·　鲸梦 ${d.dry} / 12　·　战技与掉落 ▾</summary>
  <small style="display:block;color:#e0e3fa"><b>Shift + J</b> 挑飞，按 J 追击，连点再补两刀，长按 J 下劈。空中切换 ] 巨剑可重砸。出战白虎会跃起接力。完美格挡 U 后 0.88 秒内按 Y 镜返。<br>
  ${TEMPER.map((t,i)=>'<b style="color:'+TINT[i]+'">'+["4 星剑","5 双刀","6 长枪","7 法杖","[ 太刀","] 巨剑"][i]+' · '+t+'</b>').join('　')}<br>
  3.2 秒内切换属性命中触发反应，每段增伤 10%，最多三段。觉醒延长至 4.2 秒，同名特性不叠加。<br>
  月林、王庭与海湾游猎新精英可寻得隐秘套装。击败精英、星龙可得潮纹鳞，破坏部件另加。首胜沧海龙姬必得太古「沧海遗梦」，星龙、镜渊与龙姬再战共用保底，下次概率 ${(100*chance219(d.dry)).toFixed(1)}%，至多再战 ${12-d.dry} 次。<br>
  游猎 ${d.elites} 次　·　断角 ${d.horns} 次　·　裂甲 ${d.shells} 次</small></details>`;
}
export function detail219(s,item){
  const d=depth(s);
  const render=(color,text)=>'<small style="display:block;color:'+color+';margin:4px 0">'+text+'</small>';
  let html=item.special?render("#b4f2eb",SPECIALS[item.special]):"";
  if(item.set==="foam"&&STORY[item.slot])html+=render("#f4d5a1","「"+STORY[item.slot]+"」");
  if(item.slot==="weapon"){
    if(item.wake)html+=render("#77f7ec",item.name===relic.name?"潮醒 · 鲸随剑起，游鱼穿浪":"潮醒 · 星鳞流光，元素印记延长一秒");
    else html+='<button class="sm" data-action="wake219" '+(d.scales<3?'disabled':'')+'>觉醒并锁定 · 潮纹鳞 '+d.scales+'/3</button>';
  }
  return html;
}
export function setupDepth(g){
  // Shared circular event buffer. No per-frame particle, gradient or timer allocation.
  g.depth219={events:Array.from({length:32},()=>({end:0})),ptr:0,tip:{x:0,y:0,size:80},
    next:g.time+32+Math.random()*22,heart:0,pulse:0,steel:0,whale:0,relay:0};
  syncDepth(g);
}
export function syncDepth(g){
  const p=g.p,s=g.s;
  if(!p)return;
  let foam=0;
  const tags=p.tags219=Object.create(null);
  if(s.gear)for(const slot of SLOT_IDS){
    const it=findGear(s,s.gear.equipped[slot]);
    if(!it)continue;
    if(it.special)tags[it.special]=true;
    if(it.set==="foam")foam++;
  }
  tags.foam=foam>=4;
}
function event(g,kind,m,id,duration,label="",power=1){
  const rig=g.depth219;if(!rig)return;
  const e=rig.events[rig.ptr++&31],p=g.p;
  e.kind=kind;e.x=m.x;e.y=m.y-(m.lift||0)-m.size*.39;
  e.id=id;e.label=label;e.power=power;e.end=g.time+duration;e.span=duration;
  e.angle=atan2(m.y-p.y,m.x-p.x);e.dir=m.x>=p.x?1:-1;
}
export function tickDepth(g,dt,st){
  const r=g.depth219,p=g.p,t=g.time;
  if(!r)return;
  const danger=g.s.hp>0&&g.s.hp<st.max*.30&&!g.ko&&!g.arena?.finished;
  p.danger219=danger;
  if(p.mirror219&&(p.reflection219<=t||p.mirror219.hp<=0))p.mirror219=null;
  if(danger&&t>=r.heart){
    r.pulse=t;r.heart=t+.58+.86*g.s.hp/st.max;
    if(g.inCombat())g.emit("depth219","heart219");
  }
  if(r.next<=t){
    r.next=t+44+Math.random()*35;
    if(g.s.zone>=1&&g.s.zone<=3&&g.s.stage>=5&&!g.arena&&!g.trial&&!g.evoTrial&&!g.duel&&!g.nian&&!g.run199&&!g.parade&&!g.crossing&&!g.ko&&!g.traverse2)
      spawnHunter219(g);
  }
}
export function spawnHunter219(g,rng=Math.random){
  let point=null,n=0;
  for(const m of g.mobs){
    if(m.world219||m.duel||giant(m))return;
    if(!m.home||m.isSplitChild||m.type===7||m.isDummy||m.nightEcho||m.tutor)continue;
    const d=hypot(m.home.x-g.p.x,m.home.y-g.p.y);
    if(d>=236&&rng()<1/++n){
      const x=m.home.x+(m.home.x<764?72:-72),y=m.home.y;
      if(walk(g.s.zone,x,y)&&hypot(x-g.p.x,y-g.p.y)>220)point={x,y};
    }
  }
  if(!point&&g.s.zone>=1&&g.s.zone<=3){
    // The bay and post-story court can be completely unpopulated.
    for(let j=0;j<12&&!point;j++){
      const x=339+rng()*846,y=338+rng()*289;
      if(hypot(x-g.p.x,y-g.p.y)>270&&walk(g.s.zone,x,y))point={x,y};
    }
  }
  if(!point)return;
  const hunter=g.spawn(rng()<.5?4:6,point.x,point.y,{forceElite:true});
  hunter.world219=true;hunter.isElite=true;
  hunter.hp=hunter.max=round(hunter.max*1.32);
  hunter.cool=max(hunter.cool||0,1.2);
  g.note("潮痕游猎 · "+(hunter.x<g.p.x?"西":"东")+(hunter.y<g.p.y?"北":"南")+"方出现持宝精英");
  return hunter;
}
export function liftRelay(g,m){
  const r=g.depth219,o=g.spirit;
  if(!r||!o||o.id!==1||o.cast||r.relay>g.time||g.ko||g.arena||g.nian||g.trial||g.evoTrial||g.parade||g.s.spirits?.active!==1)return;
  // A relay spends its own cooldown. Preserve any longer manual skill cooldown.
  const q=g.s.spirits,cd=q.cd;
  q.cd=0;
  if(castSpirit(g)){
    const a=o.cast;
    a.x=m.x;a.y=m.y;a.chain[0]=m;a.dir=Math.sign(m.x-a.ox)||o.face;
    r.relay=g.time+6;
    event(g,"tag",m,5,.68,"白虎 · 追风");
  }
  q.cd=cd;
}
export function mirrorReady(g,m){
  const p=g.p;
  if(m?.owner&&g.mobs.includes(m.owner))m=m.owner;
  if(!m||!g.mobs.includes(m)||m.type===7||m.tutor)return;
  p.mirror219=m;p.reflection219=g.time+.88;
}
export function dreamWake219(g,hit,finisher=false){
  const p=g.p,r=g.depth219;
  if(!p.relic219||r.whale>g.time)return;
  if(!hit){
    // A missed swing keeps its direction. It never fabricates a hit or procs an affix.
    hit=r.tip;hit.x=p.x+p.aim.x*112;hit.y=p.y+p.aim.y*112;
  }
  event(g,"whale",hit,4,.78,"",finisher?1.4:1);
  g.emit("depth219","surf219");r.whale=g.time+.78;
}
export function depthHit(g,m,d,source,meta,blocked){
  const p=g.p,r=g.depth219,t=g.time;
  if(!r||d<=0||m.tutor||m.coreShield||m.phaseInv>0||m.nightSeal||m.type===7||blocked)return d;
  const melee=source==="sword"||source==="charge"||source==="aircut"||source==="plunge"||source==="execute";
  if(!melee&&source!=="parry"&&source!=="spell"&&source!=="frost"&&source!=="pierce")return d;
  const id=meta?.form??p.ars.weapon,tags=p.tags219||p;
  let bonus=0;
  if(tags.crest&&!m.isDummy&&m.hp>.8*m.max)bonus+=.10;
  if(tags.star&&(source==="aircut"||source==="plunge"))bonus+=.14;
  if(tags.mirror&&(source==="execute"||source==="parry"))bonus+=.16;
  if(tags.heart&&p.danger219)bonus+=.16;
  if(m.isElite&&!giant(m)&&!m.isDummy&&!m.isSplitChild) {
    const n=m.plates219??3;
    if(n>0){
      m.plates219=max(0,n-(meta?.finisher||source==="parry"?2:1));
      event(g,"chip",m,5,.33,m.plates219?"":"裂甲");
    }else bonus+=.08;
  }
  if(melee&&m.elementEnd219>t&&m.element219!==id&&id>=0&&id<6){
    const chain=m.chain219=min(3,(m.chain219||0)+1),a=m.element219;
    bonus+=chain*.10+(tags.tide?.12:0)+(tags.foam?.22:0);
    if(!giant(m)&&!m.duel&&m.hp>0){
      if((a===0&&id===4)||(a===4&&id===0))m.slow=max(m.slow||0,1.6);
      if(id===3||a===3)m.stun=max(m.stun||0,.18);
    }
    event(g,"tag",m,id,.57,ECHO[a][id]+" ×"+chain,chain);
    g.emit("depth219","ring219");
  }else if(!(m.elementEnd219>t))m.chain219=0;
  if(melee&&id>=0&&id<6){
    m.element219=id;m.elementSpan219=p.wake219?4.2:3.2;m.elementEnd219=t+m.elementSpan219;
  }
  const mirror=source==="execute"&&p.riposte219;
  const hammer=source==="plunge"&&p.ars.hammer219>t&&id===5;
  if(hammer||mirror){
    event(g,"cross",m,id,.56,mirror?"镜返":"落岳");
    g.emit("depth219","break219");
    if(hammer)bonus+=.40;
  }
  if(melee){
    if(t>=r.steel&&(m.isElite||giant(m)||m.type===5)){
      r.steel=t+.106;g.emit("depth219","steel219");
    }
    if(!id)dreamWake219(g,m,meta?.finisher||source==="execute");
    if(p.wake219||mirror||hammer||p.riseSerial219===g.swingSerial)
      event(g,"stroke",m,id,.245,"",meta?.finisher||mirror?1.26:1);
  }
  return bonus?round(d*(1+bonus)):d;
}
