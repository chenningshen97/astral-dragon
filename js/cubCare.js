// These counters belong to a save slot. Time passes during travel, never
// while a tab is suspended, in a menu or when a computer is switched off.
export const TRAITS=[
  ["亲昵","喜欢贴贴，摸头和拥抱更开心"],
  ["贪玩","喜欢听铃和扑蝶，玩耍后更开心"],
  ["馋嘴","喜欢尝鲜，每一餐都更管饱"]
];
const cap=v=>Math.min(100,Math.max(0,v));
const read=(v,d,hi=100)=>Number.isFinite(v)&&v>=0&&v<=hi?v:d;
export function careState(a){
  return {
    fullness:read(a.fullness,76),mood:read(a.mood,72),
    trait:Number.isInteger(a.trait)?read(a.trait,0,2):0,
    harvestStep:Number.isInteger(a.harvestStep)?read(a.harvestStep,2,2):2,
    pairCd:read(a.pairCd,0,24),touchCd:read(a.touchCd,0,35)
  };
}
export function feeling(a){
  if(a.fullness<22)return "肚子咕咕叫";
  return a.mood<36?"想要抱抱":a.mood<65?"很自在":a.mood<88?"开心":"心花怒放";
}
export function care(a,kind){
  if(!a?.wins)return;
  const prior=a.mood;
  switch(kind){
    case "pet":case "hug":
      if(a.touchCd>0)return;
      a.touchCd=35;
      a.mood+=a.trait===0?24:14;break;
    case "sleep":a.mood+=5;break;
    case "tea":a.mood+=6;break;
    case "find":a.mood+=a.trait===2?14:7;break;
    case "play":a.mood+=a.trait===1?18:10;break;
    case "meal":case "treat":
      a.fullness=cap(a.fullness+(kind==="treat"?46:30)+(a.trait===2?16:0));
      a.mood+=kind==="treat"?16:9;break;
    case "shelter":a.mood+=6;break;
    case "strike":a.fullness=cap(a.fullness-3);a.mood+=2;break;
    default:return;
  }
  a.mood=cap(a.mood);
  return a.mood-prior;
}
export function travelCare(a,dt,moving,mounted){
  if(!a?.wins||!(dt>0))return;
  a.pairCd=Math.max(0,a.pairCd-dt);
  a.touchCd=Math.max(0,a.touchCd-dt);
  if(!a.follow)return;
  a.fullness=cap(a.fullness-dt*(mounted?.145:moving?.10:.045));
  if(moving&&a.fullness>=22&&a.mood<=80)a.mood=Math.min(80,a.mood+dt*.025);
  else a.mood=cap(a.mood-dt*(a.fullness<22?.11:.018));
}
export const readyMeal=a=>a.bond<90||a.fullness<90;
export const pairMult=a=>1+(a.mood>=85?.12:0)+(a.fullness>=70?.08:0);
