import {ranks230} from './mastery230.js';
import {WEAPONS} from './arsenal.js';
// The workshop owns cosmetic state only. IDs of displayed items continue to
// live in decor.arms so the gallery never duplicates real equipment.
export const FINISH217 = ["摘星式","蝶返式","贯日式","星祷式","落梅式","破岳式"];
export const FINISH_AT = 24;
export const INLAYS = [
  {name:"本色",mark:"",hue:"#ecdebb",hint:"沿用衣橱与装备"},
  {name:"雨青",mark:"celadon",hue:"#7fffea",hint:"开炉赠礼",inks:["#103650","#008372","#47fcd1","#f5fffa","#acdefb"]},
  {name:"朱砂",mark:"sunrise",hue:"#ff9870",hint:"任一兵器 10 次",inks:["#4d122f","#b11432","#fe6b3b","#ffefbf","#ff9db0"]},
  {name:"桃夭",mark:"petal",hue:"#ffb8ee",hint:"任一兵器 24 次",inks:["#53245f","#b03783","#ff91d1","#fffcdf","#d7b8ff"]},
  {name:"星潮",mark:"seaglass",hue:"#80ceff",hint:"任一兵器 60 次",inks:["#1e1757","#304ecc","#55a1ff","#f0ffff","#6dffe0"]},
  {name:"镜夜",mark:"mirror",hue:"#e4c6ff",hint:"战胜镜影露弥",inks:["#1c103e","#5327ab","#c6a2ff","#f2feff","#75edfe"]}
];
const goals=[0,0,10,24,60];
const valid=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
const index=n=>valid(n,6)?n:0;
export function canInlay(s,id) {
  return valid(id,6)&&(id===5?s.soundscape?.mirror?.wins>0:
    id<2||s.forge217?.hits?.some(n=>n>=goals[id]));
}
export function forgeState(raw,s) {
  const hits=FINISH217.map((_,i)=>{
    const n=raw?.hits?.[i];
    return Number.isSafeInteger(n)?Math.max(0,Math.min(999999,n)):0;
  });
  const state={forge217:{hits},soundscape:s?.soundscape};
  const skin=x=>canInlay(state,x)?x:0;
  return {
    hits, skins:FINISH217.map((_,i)=>skin(raw?.skins?.[i])),
    stands:[0,1,2].map(i=>({form:index(raw?.stands?.[i]?.form),skin:skin(raw?.stands?.[i]?.skin)}))
  };
}
export function setInlay(s,form,id) {
  if(!valid(form,6)||!canInlay(s,id))return false;
  s.forge217.skins[form]=id;
  return true;
}
export function setStand(s,i,form,skin) {
  if(!valid(i,3)||!valid(form,6)||!canInlay(s,skin))return false;
  s.forge217.stands[i]={form,skin};
  return true;
}
export const forgeStage=n=>n>=15?3:n>=8?2:n>=3?1:0;
export function bindForge(g){
  const f=g.s.forge217??=forgeState();
  g.p.forge217=f;
  g.p.tempering=forgeStage(g.activeWeapon()?.enhance);
  // Hit identity is transient. A bolt may land after a newer swing, so use
  // a ring of the last 16 serials rather than just the last hit or the target.
  g.p.counted217=new Float64Array(16).fill(-1);
}
export function creditStrike(g,dmg,src,meta){
  if(!(dmg>0)||g.arena||g.nian||!meta||!Number.isSafeInteger(meta.swingSerial)
      ||(src!=="sword"&&src!=="aircut"&&src!=="plunge"&&src!=="charge"&&meta?.slot241===undefined))return;
  const p=g.p,n=meta.swingSerial,w=meta.form??p.ars.weapon;
  if(!valid(w,6)||n<=0||p.counted217[n&15]===n)return;
  p.counted217[n&15]=n;
  const hits=p.forge217.hits;
  if(hits[w]>=999999)return;
  const count=++hits[w];
  if(count===8||count===41||count===98||count===181||count===421){
    const rank=1+Math.floor(Math.sqrt(count*2));
    g.note(WEAPONS[w].name+" · 熟练度 Lv."+rank+"　"+(rank===30?"解锁专属称号":rank===10?"四式威力提升":"武学谱可研习新分支"));
    g.save();
  }
  if(ranks230.includes(count)){
    g.note(WEAPONS[w].name+' · 解锁精通第 '+(ranks230.indexOf(count)+1)+' 层，去装备页选武技');
    g.save();
  }
  if(count===FINISH_AT||count===10||count===60){
    const skin=count===10?2:count===24?3:4;
    g.note((count===FINISH_AT?"领悟「"+FINISH217[w]+"」 · ":"")+"六兵器工坊 · "+INLAYS[skin].name);
    g.save();
  }
}
// Five authored beats, synchronized to the actual collision window, not elapsed
// render frames. Recovery and windup use distinct poses for each discipline.
export const FINISH_CELS=[
  [4,6,8,10,3],    // star blade, rise and cut
  [13,9,1,5,4],   // twin blades, low crossover
  [0,4,2,1,3],    // spear, coiled thrust
  [5,14,14,6,5],  // staff, levitating prayer
  [4,0,1,2,11],   // quickdraw into low guard
  [6,8,10,11,4]   // greatsword, long impact
];
export const FINISH_LIFT=[15,6,2,13,3,12];
export const FINISH_LEAN=[.14,.23,.19,-.05,.24,.31];
