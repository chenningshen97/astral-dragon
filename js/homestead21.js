// Per-slot estate data. Plant and livestock timers use absolute milliseconds
// like the 2.0 wheel. Festival entries use the in-world clock instead.
import {season21, day21} from "./calendar21.js";

export const seasonNames = ["春","夏","秋","冬"];
export const calendarSeeds = [
  "berry","tulip","sakura","bamboo",
  "melon","sunflower","grape","lotus",
  "pumpkin","maple","apple","yam",
  "snowlotus","ume","frost","turnip"
];
export const newSeeds = [
  ["tulip","郁金香",51,3],["sakura","樱花树",147,9],["bamboo","玉节竹笋",63,4],
  ["lotus","初晴荷花",84,5],["maple","红枫树",159,10],["yam","蜜心红薯",75,5],
  ["snowlotus","雪莲",153,10],["ume","冬梅",93,6],["frost","冰晶果",171,11],
].map(([id,name,seconds,price])=>({id,name,seconds,price}));
export const stock21 = [
  ["milk","牛奶",12,"奶牛","松露","oat",45,110],
  ["wool","羊毛",17,"绵羊","云团","wheat",32,95],
  ["fluff","兔绒",9,"兔子","糯糯","carrot",0,65],
  ["duckegg","鸭蛋",11,"小鸭","花糕","rice",22,72],
  ["chickegg","珍珠蛋",9,"小鸡","团子","corn",0,63],
].map(([id,name,price,kind,nick,feed,cost,seconds])=>({id,name,price,kind,nick,feed,cost,seconds}));

export const gardenTools=["石板路","荷花池","小拱桥","听雨亭","星泉","花坛","木栅栏"];
export const gardenCells=13*8;
export const cellX=i=>90+60*(i%13),cellY=i=>223+42*Math.floor(i/13);
const pos=(value,n,def=0)=>Number.isSafeInteger(value)&&value>=0&&value<n?value:def;
const nn=v=>pos(v,1e14);
const idOK=v=>typeof v==="string"&&/^[a-z]{1,14}$/.test(v);
const nameOK=v=>typeof v==="string"&&/^[\p{L}\p{M}\p{N}·]{1,8}$/u.test(v);
const blueprint=[[2,1],[10,3],[16,5],[22,5],[26,6],[38,6],[55,4],[61,2],[75,5],[78,6],[90,6],
  [6,0],[19,0],[32,0],[45,0],[58,0],[71,0],[84,0],[97,0],[56,0],[57,0],[59,0],[60,0]];
export function acreState(src){
  const herd=stock21.map((d,i)=>{
    const a=src?.herd?.[i], owned=!d.cost||a?.owned===true;
    return {
      name:nameOK(a?.name)?a.name:d.nick, owned,
      due:owned?nn(a?.due):0, nap:owned?nn(a?.nap):0, love:owned?pos(a?.love,101):0,
      meal:owned?pos(a?.meal,3):0, rub:owned?nn(a?.rub):0
    };
  });
  const tiles=Array.isArray(src?.tiles)?[]:blueprint.map(([index,type])=>({index,type,turn:0}));
  if(Array.isArray(src?.tiles))for(const v of src.tiles.slice(0,gardenCells)){
    if(!v||pos(v.index,gardenCells,-1)<0||pos(v.type,7,-1)<0||tiles.some(a=>a.index===v.index))continue;
    tiles.push({index:v.index,type:v.type,turn:pos(v.turn,4)});
  }
  const fair=src?.fair;
  const entries=Array.from({length:9},(_,i)=>{
    const a=fair?.entries?.[i];
    return a&&idOK(a.id)&&pos(a.score,101)>0?{id:a.id,score:a.score}:null;
  });
  const lead=pos(src?.lead,5,-1);
  return {
    herd,lead:herd[lead]?.owned?lead:-1,tiles,roof:pos(src?.roof,3),door:pos(src?.door,3),
    harvests:nn(src?.harvests),rare:nn(src?.rare),giants:nn(src?.giants),prizes:nn(src?.prizes),
    fair:{session:nn(fair?.session),entries,claimed:fair?.claimed===true},best:pos(src?.best,301),
    ribbons:pos(src?.ribbons,16),lightsOff:src?.lightsOff===true
  };
}

export const stageNames=["播种","发芽","幼苗","开花","结果","成熟"];
export function growth(plot,now){
  if(!plot)return -1;
  if(now>=plot.readyAt)return 5;
  const progress=(now-plot.plantedAt)/(plot.readyAt-plot.plantedAt);
  return progress<.07?0:progress<.23?1:progress<.46?2:progress<.73?3:4;
}
export const names21=["","月白异色","巨型"];
export const cropSeason=id=>Math.floor(calendarSeeds.indexOf(id)/4);
export function yield21(p){return p.grade===2?5:p.grade===1?3:2;}
export function canBreed(plots,i,j,now){
  if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||i>8||j<0||j>8)return false;
  if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))!==1)return false;
  const a=plots[i],b=plots[j];
  return !!(a&&b&&a.watered&&b.watered&&a.readyAt>now&&b.readyAt>now&&!a.grade&&!b.grade&&a.crop!==b.crop);
}
// A one-off cross. Both parent plots are marked. No fast replanting to
// reuse a previously pollinated donor or submit a single entry twice.
export function pollinate(s,i,j,now=Date.now()){
  const c=s.cottage;
  if(!canBreed(c.plots,i,j,now))return "请选相邻两块已浇水、未成熟、品种不同的普通作物";
  const a=c.plots[i],b=c.plots[j];
  const preferred=cropSeason(a.crop)===season21(s)||cropSeason(b.crop)===season21(s);
  if(!preferred&&!c.pantry.honey)return "反季授粉需要一份花园蜜，可以到牧场养蜂";
  if(!preferred)c.pantry.honey--;
  a.grade=1;b.grade=2;
  return "";
}
const fairSession=s=>day21(s)*4+season21(s);
export function thisFair(s){
  const now=fairSession(s),f=s.cottage.acre.fair;
  return f.session===now?f:{session:now,entries:Array(9).fill(null),claimed:false};
}
export function noteHarvest(s,bed,p){
  const a=s.cottage.acre;
  a.harvests++;
  if(p.grade===1)a.rare++;if(p.grade===2)a.giants++;
  const fair=a.fair=thisFair(s);
  if(fair.claimed)return;
  const score=32+(p.watered?12:0)+(cropSeason(p.crop)===season21(s)?26:0)+(p.grade===2?30:p.grade===1?26:0);
  if(score>(fair.entries[bed]?.score??0))fair.entries[bed]={id:p.crop,score};
}
export function result21(s){
  const fair=thisFair(s),chosen=fair.entries.filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,3);
  const score=chosen.reduce((sum,a)=>sum+a.score,0);
  const rank=chosen.length<3?0:score>=225?3:score>=155?2:1;
  return {chosen,score,rank,prize:[0,30,76,156][rank],claimed:fair.claimed};
}
export function compete(s){
  const a=s.cottage.acre,f=result21(s);
  if(f.claimed||!f.rank||s.coins>1e14-f.prize)return false;
  a.fair.claimed=true;
  a.prizes++;a.best=Math.max(a.best,f.score);
  if(f.rank===3)a.ribbons|=1<<season21(s);
  s.coins+=f.prize;
  return true;
}

export function animalAction(s,i,cmd,now=Date.now(),name=""){
  const c=s.cottage,d=stock21[i],r=c.acre,animal=r.herd[i];
  if(!Number.isInteger(i)||!animal||!Number.isSafeInteger(now)||now<0||now>=1e14-120000)return "找不到这只动物";
  if(cmd==="adopt"){
    if(animal.owned)return "已经是家人了";
    if(s.coins<d.cost)return "金币不足";
    s.coins-=d.cost;animal.owned=true;return "";
  }
  if(!animal.owned)return "先把它带回牧场吧";
  if(cmd==="name"){
    if(!nameOK(name))return "名字限 1 至 8 个汉字、字母或数字";
    animal.name=name;
    return "";
  }
  if(cmd==="sleep"){
    animal.nap=animal.nap>now?0:now+90000;
    if(r.lead===i)r.lead=-1;
    return "";
  }
  if(animal.nap>now)return "它还在睡觉，先轻轻叫醒它";
  if(cmd==="lead"){r.lead=r.lead===i?-1:i;return "";}
  if(cmd==="feed"||cmd==="grass"){
    if(animal.due)return "这餐已经喂过了";
    if(cmd==="feed"&&!(c.pantry[d.feed]>0))return "先去农场收一点喜欢的食物";
    if(cmd==="feed")c.pantry[d.feed]--;
    animal.meal=cmd==="feed"?2:1;
    animal.due=now+1000*d.seconds;
    animal.love=Math.min(100,animal.love+animal.meal);
    return "";
  }
  if(cmd==="rub"){
    if(now<animal.rub)return "等它缓一缓再来吧";
    animal.rub=now+15000;animal.love=Math.min(100,animal.love+2);
    return "";
  }
  if(cmd==="collect"){
    if(!animal.due||animal.due>now)return "还没准备好";
    const count=(c.pantry[d.id]||0)+Math.max(1,animal.meal)+(animal.love>=30?1:0);
    if(count>999)return "先到集市腾些空间吧";
    c.pantry[d.id]=count;
    animal.due=animal.meal=0;
    return "";
  }
  return "不认识这个动作";
}
