import { Flight, FLIGHT_ROUTES } from "./flight.js";

export const chapters = [
  {title:"灯河初渡", reward:"随行狐灯", coins:48, ore:1,
    story:"小满拾到一只落水的纸狐狸。灯底有行小字，写着「请把我送到能听见钟声的地方」。",
    after:"第一盏星灯亮起时，纸狐狸忽然抖了抖耳朵。它没有飞远，悄悄系在了露弥的发梢。",
    hint:"沿金星掌舵，红荆棘出现时按空格冲破。"},
  {title:"风铃长峡", reward:"小镇灯海", coins:72, ore:2,
    story:"峡口的风铃一声也不响。青羽指着折断的灯绳说，山那边的孩子们，已经等了三年。",
    after:"星火顺着灯绳一路往回跑。看呀，镇上的人把窗推开了。今后的每个夜晚，都会有灯升起。",
    hint:"青色风带会改变高度。上路有双星，下路可补灯心。"},
  {title:"月上钟塔", reward:"两色心愿", coins:108, ore:3,
    story:"钟塔上没有人，只有一排小小的爪印。露弥突然明白了。那只纸狐狸记得的，是回家的路。",
    after:"钟声响起，一只小狐狸从檐下探出头来。两只狐狸额头相抵，纸上的字慢慢变成了「轮到你许愿啦」。",
    hint:"留意浮动的荆棘。冲刺能短暂穿过逆风。"},
];
export const provisions = [
  {id:"",name:"轻装",effect:"不消耗"},
  {id:"berry",name:"绯星莓",effect:"灯心 +1"},
  {id:"mint",name:"月薄荷",effect:"扩大吸星范围"},
];
export const wishes=["未许愿","愿花开满归途","愿星光常在"];
const ranks=["","B","A","S"];
const count=(n,max=1e14)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;

export function festivalState(raw) {
  const best=[0,0,0], medals=["","",""];
  for(let i=0;i<3;i++) {
    const medal=raw?.medals?.[i];
    if(!Array.isArray(raw?.medals)||ranks.indexOf(medal)<1) break;
    medals[i]=medal;
    best[i]=count(raw?.best?.[i]);
  }
  return {medals,best,clears:Math.max(count(raw?.clears),medals.filter(Boolean).length),
    equipped:!!medals[0] && raw?.equipped!==false,
    wish:medals[2]?count(raw?.wish,2):0};
}
export function canFly(s,i) {
  return Number.isInteger(i) && i>=0 && i<FLIGHT_ROUTES.length && (i===0 || !!s.festival.medals[i-1]);
}

// Countdown previews cost nothing. A provision belongs to one actual launch
// in this slot, even if the player chooses to abandon it later.
const live=new WeakMap();
export function launch(s,course,boost=0,seed=1) {
  if (!canFly(s,course)||!Number.isInteger(boost)||!provisions[boost]) return null;
  const {id}=provisions[boost], pantry=s.cottage.pantry;
  if (id && !count(pantry[id])) return null;
  const flight=new Flight(course,boost,seed);
  if(id) pantry[id]--;
  live.set(flight,s);
  return flight;
}
export function land(s,f) {
  if (live.get(f)!==s || !f?.done) return null;
  live.delete(f);
  if (!f.won) return null;
  const {course:i,rank,score}=f, a=s.festival;
  const first=!a.medals[i], record=score>a.best[i];
  const ch=chapters[i], coins=Math.min(1e14-s.coins,first?ch.coins:6+i*3+(rank==="S"?6:0));
  const ore=first?Math.min(1e14-s.ore,ch.ore):0;
  s.coins+=coins;
  s.ore+=ore;
  a.clears=Math.min(1e14,a.clears+1);
  if (first && !i) a.equipped=true;
  if (record) a.best[i]=score;
  if (ranks.indexOf(a.medals[i])<ranks.indexOf(rank)) a.medals[i]=rank;
  return {first,record,coins,ore};
}
export function makeWish(s,id) {
  const a=s.festival;
  if(!a.medals[2] || (id!==1 && id!==2)) return false;
  a.wish=id;
  a.equipped=true;
  return true;
}
