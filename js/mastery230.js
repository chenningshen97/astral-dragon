import {WEAPONS} from "./arsenal.js";
// Mastery uses the workshop's existing hit counter. Each rank has
// its own choice, independent of skins, equipped gear or the active form.
const rankAt=[6,18,36];
const nat=(n,cap)=>Number.isSafeInteger(n)&&n>=0&&n<=cap?n:0;
export function masteryState(raw){
 return {paths:WEAPONS.map((_,i)=>rankAt.map((_,j)=>nat(raw?.paths?.[i]?.[j],2))),
  trials:nat(raw?.trials,999999),best:[0,1,2].map((_,i)=>nat(raw?.best?.[i],999999))};
}
export const ranks230=rankAt;
export const kin230=["青龙","白虎","朱雀","玄武"];
const pathNames=[
 ["弦月","星灯","落星","回锋","风舞","冰绡"],
 ["吻蝶","霞衣","千红","燕返","虎啸","燎羽"],
 ["潮头","听泉","穿云","惊雷","逐浪","破阵"],
 ["夜航","引魂","织梦","星芒","焚夜","归潮"],
 ["霁月","雪见","梅影","心斩","踏风","无明"],
 ["地鸣","守山","天倾","镇岳","熔岩","磐石"]
];
const pairs=[[0,3],[1,2],[0,1],[2,3],[0,2],[1,3]];
const snowStyle=[
 "霜环扇面 · K 冻结周围的狼群",
 "双刃缠身 · K 将敌人聚拢至身边",
 "穿云破阵 · 枪尖增伤，K 贯穿前方战线",
 "冰莲陨落 · K 在锁定处展开霜域，长时冻结",
 "迎雪居合 · K 挡下攻击，接 J 反击",
 "断岳震地 · 重斩推开敌人，K 强力震击"
];
const stances=["敌人生命高于 60%","近身命中","远端命中","远程命中","会心或精准反击","敌人生命低于 45%"];
const effects=["远程伤害 +18%","近身伤害 +16%","技法伤害 +19%","半血以下伤害 +20%"];
const roman=["壹","贰","叁"],tiers=["起式","流派","共鸣"];
const count=(s,i)=>nat(s?.forge217?.hits?.[i],999999);
const pick=(s,i,j)=>count(s,i)>=rankAt[j]?nat(s?.mastery230?.paths?.[i]?.[j],2):0;
const valid=i=>Number.isInteger(i)&&i>=0&&i<6;
const kin=(i,c)=>c?pairs[i][c-1]:-1;
export function masterySpirit(s,ride){
 if(Number.isInteger(ride)&&ride>=0&&ride<4)return ride;
 const i=s?.spirits?.active;
 return Number.isInteger(i)&&s?.spirits?.pack?.[i]?.owned?i:-1;
}
export function masteryAffinity(s,i,ride){
 const c=pick(s,i,2);
 return c&&kin(i,c)===masterySpirit(s,ride)?kin(i,c):-1;
}
export function masteryGain(s,i){return pick(s,i,0)===2?1.25:1;}
// One damage pass. Do not spawn a second hit or bypass immunity, defence or
// boss phase caps. Form comes from the originating swing, even for missiles.
function resonating(k,far,art,low){
 return k===0&&far||k===1&&!far||k===2&&art||k===3&&low;
}
const uplift=[.18,.16,.19,.20];
export function masteryFactor(s,i,ratio,far,crit,art,ride,low){
 if(!valid(i)||count(s,i)<rankAt[0])return 1;
 const pose=i===0?ratio>.6:i===1?!far:i===2||i===3?far:i===4?crit:ratio<.45;
 const first=pick(s,i,0)===1&&pose?.14:0;
 const second=pick(s,i,1);
 const skill=second===1&&art?.15:second===2&&!art?.09:0;
 const k=masteryAffinity(s,i,ride);
 const bonus=resonating(k,far,art,low)?uplift[k]:0;
 return 1+first+skill+bonus;
}
export function groundStrike230(g,m,d,source,meta,crit,stats){
 m.resonance230=-1;
 if(!(d>0)||g.arena?.lesson||m.tutor||m.coreShield||m.phaseInv||m.nightSeal)return d;
 const cut=source==="sword"||source==="aircut"||source==="plunge"||source==="charge";
 if(!cut&&source!=="spell"&&source!=="pierce"&&source!=="parry"&&source!=="nova"&&source!=="shatter")return d;
 const p=g.p,i=meta?.form??p.ars.weapon;
 if(!count(g.s,i))return d;
 const dx=p.x-m.x,dy=p.y-m.y;
 const far=dx*dx+dy*dy>128*128,k=masteryAffinity(g.s,i,-1),low=k===3&&g.s.hp<stats(g.s).max*.5;
 if(resonating(k,far,!cut,low))m.resonance230=k;
 const mult=masteryFactor(g.s,i,m.hp/m.max,far,crit||meta?.counter||meta?.precise,!cut,-1,low);
 return Math.round(d*mult);
}
export function masteryCredit(s,id){
 const a=s?.forge217?.hits;
 if(!a||!valid(id)||a[id]>=999999)return false;
 return rankAt.includes(++a[id]);
}
export function masteryAction(s,command){
 const i=s.arsenal?.weapon||0;
 const m=/^pick-([0-5])-([0-2])-([12])$/.exec(command);
 if(!m)return /^form-[0-5]$/.test(command)?Number(command[5]):i;
 const w=+m[1],rank=+m[2];
 if(count(s,w)>=rankAt[rank]){
  const paths=(s.mastery230??=masteryState()).paths;
  paths[w][rank]=+m[3];
 }
 return w;
}
export function masteryPanel(s,form=s.arsenal?.weapon,prefix="mst:"){
 const i=valid(form)?form:0,w=WEAPONS[i],n=count(s,i);
 const snow=prefix.startsWith("road:"),current=masterySpirit(s,snow?s.sea.ride:-1);
 const btn=(cmd,text,on,off=false)=>'<button data-action="'+prefix+cmd+'" aria-pressed="'+!!on+'"'+(off?" disabled":"")+'>'+text+'</button>';
 const tabs=WEAPONS.map((v,j)=>btn("form-"+j,'<canvas width="224" height="108" data-mst="'+j+'"></canvas><span>'+v.name+(rankAt.some((r,k)=>count(s,j)>=r&&!pick(s,j,k))?" ✧":"")+'</span>',j===i)).join("");
 const ranks=rankAt.map((r,j)=>{
  const open=n>=r,c=pick(s,i,j);
  const choices=[1,2].map(x=>{
   const k=kin(i,x),label=pathNames[i][j*2+x-1];
   const note=j===0?(x===1?stances[i]+"时伤害 +14%":"普攻积攒能量 +25%"):
       j===1?(x===1?"技法伤害 +15%":"普攻与蓄力伤害 +9%"):effects[k];
   const status=c===x?"✦ ":"";
   return btn("pick-"+i+"-"+j+"-"+x,"<b>"+status+(j===2?kin230[k]+" · ":"")+label+"</b><small>"+note+(j===2&&k===current?" · 同行":"")+"</small>",x===c,!open);
  }).join("");
  return '<div class="mt-row"><div><b>'+roman[j]+'　'+tiers[j]+'</b><small>'+(open?(c?"已领悟":"可选一式"):"尚缺 "+(r-n)+" 击")+'</small></div>'+choices+'</div>';
 }).join("");
 return '<div class="mst230" style="--mt:'+w.color+'"><div class="mt-tabs">'+tabs+'</div><div class="mt-header"><div><b>'+w.name+' · '+w.skill+'</b><small>'+(snow?snowStyle[i]:w.desc)+'</small></div><span>实战 '+n+' 击</span></div><div class="mt-track"><i style="width:'+Math.min(100,n/36*100)+'%"></i></div>'+ranks+
  '<div class="mt-foot"><span>实战命中 6 / 18 / 36 次依次解锁，每层二选一，可随时改选。<br>共鸣需对应神兽出战。野外命中可额外积攒灵契，雪境优先使用坐骑。</span>'+
  (snow?btn("equip-"+i,s.arsenal.weapon===i?"正在使用 · "+w.name:"换用"+w.name,s.arsenal.weapon===i):"<span>出战神兽　"+(kin230[current]||"暂未出战")+"</span>")+'</div></div>';
}
