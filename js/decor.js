import { editions } from "./homeCatalog2.js";
// A room has a decorative layer over its legacy floor plan. Old saves can
// retain all nine slot positions. A moved item leaves its original slot once.
import { FURNITURE, CROPS } from "./cottage.js";

export const WINGS=["room","pantry","bedroom","study","orchard"];
export const ROOMS=WINGS.concat(["vault","springhouse","pasture","glass","pier","gallery"]);
export const chamber=area=>ROOMS.indexOf(area)>0;
export const furnishedRoom=area=>ROOMS.includes(area);
export const pieces=FURNITURE.map((o,i)=>({
  ...o,index:i,ink:[71,110,98,104,76,92,104,138,94][i],
  recipe:[null,null,null,["wheat",5],["mint",3],["pumpkin",5],["corn",6],["berry",8],["melon",5]][i]
})).concat(editions.map((item,i)=>({...item,index:i+9})));
export const byPiece=Object.fromEntries(pieces.map(o=>[o.id,o]));
export const finishes={
  floor:["原有地面","蜜糖木板","月绒地毯","星轨红木","云母白砖"],
  wall:["原有墙面","晨光麦香","紫藤夜色","古籍星窗","远山花架"],
  curtain:["原有窗帘","桃花","青瓷","绛夜"],
  light:["自然光","暖橘","晴空","星夜"],
};
export const nestOptions={
  mat:["藤编软窝","金丝铃枕","落雪花篮"],
  shade:["无帷幔","桃花绸","薄荷纱","星夜帷"],
  charm:["无挂件","绯星莓","小风铃","月光花"]
};
const int=(v,n,d=0)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
const options=(raw,sets)=>Object.fromEntries(Object.keys(sets).map(k=>[k,int(raw?.[k],sets[k].length)]));
export const frameOK=v=>typeof v==="string"&&v.length<48000&&/^data:image\/(?:webp|jpeg);base64,[a-zA-Z0-9+/]{12,}={0,2}$/.test(v);
export function decorState(raw){
  const rooms={};
  for(const key of ROOMS){
    const src=raw?.rooms?.[key];
    rooms[key]={...options(src,finishes),frame:frameOK(src?.frame)?src.frame:""};
  }
  const placed=[];
  if(Array.isArray(raw?.placed))for(const it of raw.placed.slice(0,pieces.length)){
    if(!it||typeof it.id!=="string"||!Object.hasOwn(byPiece,it.id)||!furnishedRoom(it.area)||
      placed.some(p=>p.id===it.id)||!Number.isInteger(it.x)||it.x<65||it.x>835||
      !Number.isInteger(it.y)||it.y<248||it.y>557)continue;
    placed.push({id:it.id,area:it.area,x:it.x,y:it.y,turn:int(it.turn,4)});
  }
  return {arms:Array.from({length:3},(_,i)=>typeof raw?.arms?.[i]==="string"&&/^g_[0-9]{1,16}$/.test(raw.arms[i])?raw.arms[i]:""),rooms,nest:options(raw?.nest,nestOptions),placed};
}

export function craft(s,id,buy=false){
  const piece=pieces.find(o=>o.id===id);
  if(!piece?.recipe || s.cottage.owned.includes(id))return "已经有这件家具了";
  const item=CROPS.find(c=>c.id===piece.recipe[0]);
  const count=piece.recipe[1];
  if(buy){
    if(!(s.coins>=piece.price))return "金币不足";
    s.coins-=piece.price;
  }else{
    if(!(s.cottage.pantry[item.id]>=count))return "还需要"+item.name+" × "+count;
    s.cottage.pantry[item.id]-=count;
  }
  s.cottage.owned.push(id);
  return "";
}
export function putAway(s,id){
  s.decor.placed=s.decor.placed.filter(p=>p.id!==id);
  const index=s.cottage.layout.indexOf(id);
  if(index>=0)s.cottage.layout[index]=null;
}
export function setFinish(s,area,key,value){
  const group=Object.hasOwn(finishes,key)?finishes:Object.hasOwn(nestOptions,key)?nestOptions:null;
  if(!group||!furnishedRoom(area)||int(value,group[key].length,-1)<0)return false;
  const target=group===nestOptions?s.decor.nest:s.decor.rooms[area];
  target[key]=value;
  return true;
}
export function setFrame(s,area,url){
  if(!furnishedRoom(area)||url!==""&&!frameOK(url))return false;
  s.decor.rooms[area].frame=url;
  return true;
}
export function wallSnapshot(canvas){
  // Persist a small, scoped wall print. PNG export still uses the full shot.
  const cv=document.createElement("canvas");
  const k=238/Math.max(canvas.width,canvas.height);
  cv.width=Math.round(canvas.width*k);
  cv.height=Math.round(canvas.height*k);
  const c=cv.getContext("2d");
  c.imageSmoothingQuality="high";
  c.drawImage(canvas,0,0,cv.width,cv.height);
  const web=cv.toDataURL("image/webp",.79);
  return frameOK(web)?web:cv.toDataURL("image/jpeg",.68);
}
