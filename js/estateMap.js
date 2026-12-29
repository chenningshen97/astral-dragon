// Art-space coordinates. Each prop has a painted footprint and a separate
// approach point. Keyboard movement and click paths share the same collision map.
import { FURNITURE } from "./cottage.js";
import { WINGS, byPiece, chamber, furnishedRoom, putAway } from "./decor.js";
import {gardenTools,cellX,cellY} from "./homestead21.js";
import { spots } from "./room.js";

// ROOMS in decor.js also contains freestanding buildings for old saves.
// Only these rooms are reachable without going through the valley.
export const houseRooms=WINGS.concat("vault","gallery");
export const residents=["璃音","洛笙","霜翎","阿绒"];
export const lodgings=["study","orchard","bedroom","pantry"];
const wing=title=>({title,bounds:[48,239,852,563],spawn:[458,465]});
export const locations = {
  park:{title:"灵兽乐园",bounds:[62,152,838,555],spawn:[450,458]},
  yard:{title:"星照庭院",bounds:[48,194,852,566],spawn:[450,466]},
  vault:wing("地下收藏室"),
  springhouse:wing("露天温泉"),
  pasture:wing("绒草牧场"),
  glass:wing("玻璃花房"),
  pier:wing("湖边钓台"),
  gallery:wing("武器陈列室"),
  pantry:{title:"暖麦厨房",bounds:[48,239,852,563],spawn:[458,465]},
  bedroom:{title:"枕月卧室",bounds:[48,239,852,563],spawn:[458,465]},
  study:{title:"观星书房",bounds:[48,239,852,563],spawn:[458,465]},
  orchard:{title:"星空观景台",bounds:[48,239,852,563],spawn:[458,465]},
  room:{title:"龙娘的小屋",bounds:[42,254,860,567],spawn:[454,465]},
  flowers:{title:"铃兰花园",bounds:[46,300,858,558],spawn:[472,360]},
  farm:{title:"风铃农场",bounds:[122,133,775,535],spawn:[450,478]}
};
const site=(id,name,x,y,w,h,ax,ay,tag=false,solid=0)=>({id,name,x,y,w,h,ax,ay,tag,solid});
const farm=[
  site("fair","丰收节",84,487,91,88,126,480,true),
  site("gate:glass","玻璃花房",817,243,87,88,775,249,true),
  site("wheel","灌溉水车",826,136,86,88,775,144,true),
  site("helper","小年兽帮手",823,401,84,81,775,397,true),
  site("market","收购摊",65,368,122,137,126,357,true),
  site("to:field","铃谷原野",450,555,100,36,450,530,true),
];
for (let i=0;i<9;i++) {
  const x=[251,450,651][i%3]-(i>=3?3:0),y=[202,306,416][Math.floor(i/3)];
  farm.push(site("plot:"+i,"田地 "+(i+1),x,y+37,165,75,x,y+39,false,1));
}
const flowers=[
  site("to:field","铃谷原野",838,355,112,127,814,372,true),
  site("mail","信箱",230,322,76,95,230,345,true,.65),
  site("festival","星灯夜航",376,319,80,100,425,342,true),
  site("wild","星野手记",683,323,91,107,685,349,true,.65),
];
for(let i=0;i<3;i++) {
  const x=204+i*246,y=i===1?460:440;
  flowers.push(site("bed:"+i,"花圃 "+(i+1),x,y+41,195,95,x,y+61,false,1));
}
export const spotsAtNest=site("rest:nest","年兽小窝",508,345,83,65,508,386,true);
const indoor=[
  site("refuge","灵兽乐园",68,462,77,75,89,465,true),
  site("stairs","楼梯",856,432,58,65,852,437,true),
  site("to:field","铃谷原野",450,588,126,36,450,553,true),
  site("closet","衣橱",226,239,80,112,226,271,true),
  site("tank","鱼缸",528,239,98,86,532,269,true),
  site("rest:fire","烤火",750,291,74,40,739,311,true),
  site("kitchen","厨房",815,245,113,117,797,271,true),
  site("echoes","四境奇遇",314,242,65,62,314,265,true),
  site("dragon","雾铃",609,435,106,117,609,462,true,.62),
  site("room","休息与邀约",299,515,86,78,299,541,true,.6),
];
const suite={
  vault:[
    site("ledger:relics","旅途珍藏",168,311,124,135,168,343,true,.76),
    site("ledger:stock","丰收图鉴",450,287,104,102,450,317,true,.66),
    site("ledger:fish","水族图鉴",728,313,130,112,728,345,true,.68)
  ],
  springhouse:[
    site("rest:tub","花瓣汤浴",653,373,145,101,653,409,true),
    site("bath","临水沐足",425,283,200,55,425,318,true,.7),
    site("rest:fire","围炉煮茶",177,373,88,45,177,400,true)
  ],
  pasture:[
    site("barn","牧场手帐",649,494,76,80,647,515,true),
    site("ranch:coop","养鸡",164,301,121,103,164,329,true,.7),
    site("buddy","陪它玩",452,340,100,102,452,370,true),
    site("ranch:hive","养蜂",733,294,104,109,733,324,true,.68)
  ],
  glass:[
    site("ranch:apple","苹果树",165,316,139,142,165,347,true,.73),
    site("ranch:peach","蜜桃树",450,307,144,141,450,338,true,.75),
    site("ranch:pear","秋梨树",727,316,139,142,727,347,true,.73),
    site("gate:farm","风铃农场",71,478,91,107,91,497,true)
  ],
  pier:[
    site("rod:0","浅滩",148,304,116,69,148,333,true),
    site("rod:1","长堤",450,280,110,68,450,307,true),
    site("rod:2","深湾",729,300,115,69,729,333,true)
  ],
  gallery:[
    site("arm:0","左侧展台",177,302,102,112,177,332,true,.73),
    site("arm:1","中央展台",450,291,108,112,450,321,true,.73),
    site("arm:2","右侧展台",718,302,102,112,718,332,true,.73)
  ],
  pantry:[
    site("kitchen","烹饪台",734,293,128,124,734,323,true,.68),
    site("market","作物收购",146,288,99,86,146,315,true,.62),
    site("rest:fire","烤火",600,282,75,46,600,313,true),
  ],
  bedroom:[
    site("rest:canopy","铺床休息",244,343,194,156,244,383,true,.8),
    site("closet","衣橱",737,300,101,114,737,329,true,.7),
  ],
  study:[
    site("echoes","四境风物志",158,313,135,139,158,344,true,.72),
    site("room","休息与邀约",697,333,132,115,697,368,true,.67),
  ],
  orchard:[
    site("telescope","观云望星",155,295,120,138,155,325,true,.65),
    site("mail","云上信箱",728,297,106,112,728,326,true,.7)
  ]
};
function placedSites(list,area,s){
  for(const p of s.decor?.placed||[]){
    if(p.area!==area||!s.cottage.owned.includes(p.id)||s.cottage.layout.includes(p.id))continue;
    const def=byPiece[p.id];
    const o=site("use:"+p.id,def.name,p.x,p.y,def.ink,def.ink,p.x,p.y>500?p.y-45:p.y+36,p.id==="chair"||p.id==="bed",.74);
    o.placed=p;
    list.push(o);
  }
  return list;
}
export function makeSites(area,s) {
  if(area==="park") return [
    site("pavilion","灵兽小筑",493,159,158,70,493,175,true),
    site("returnPark","返回小屋",450,562,98,78,450,538,true)
  ];
  if(area==="yard"){
    const list=[
      site("refuge","灵兽乐园",190,174,89,83,190,194,true),
      site("gate:room","龙娘的小屋",450,184,174,149,450,214,true),
      site("to:field","铃谷原野",449,586,112,54,450,554,true)
    ];
    for(const tile of s.cottage.acre.tiles){
      if(!tile.type)continue;
      const x=cellX(tile.index),y=cellY(tile.index);
      const w=[0,105,105,110,86,67,65][tile.type],pass=tile.type===2;
      list.push(site("yard:"+tile.index,gardenTools[tile.type],x,y,w,w*.8,x,y+32,false,pass?0:.75));
    }
    return list;
  }
  if (area==="farm") return farm;
  if (area==="flowers") return flowers;
  if(chamber(area)){
    const guest=lodgings.indexOf(area);
    const visitors=guest>=0&&s.sky?.saga?.house?.[guest]?
        [site("guest:"+guest,residents[guest],299,442,85,100,299,468,true)]:[];
    const doors=houseRooms.includes(area)?[
      site("to:room","小屋",450,568,112,56,450,535,true),
      site("stairs","楼梯",823,473,92,115,806,495,true)
    ]:[site("to:field","铃谷原野",450,568,112,56,450,535,true)];
    return placedSites([...doors,...suite[area],...visitors],area,s);
  }
  const list=indoor.slice();
  // A guest futon fills one empty space until the owner puts up a canopy
  // bed. No free purchases, no mutations to the player's chosen layout.
  if(!s.cottage.layout.includes("bed")&&!s.decor?.placed?.some(a=>a.id==="bed"&&a.area==="room"&&s.cottage.owned.includes("bed"))){
    const i=[8,5,4,6,7,3,0,2,1].find(i=>!s.cottage.layout[i]&&!s.decor?.placed?.some(p=>p.area==="room"&&Math.abs(p.x-spots[i][0])<107&&Math.abs(p.y-spots[i][1])<57));
    if(i!==undefined){
      const [x,y]=spots[i];
      list.push(site("rest:mat","春眠软榻",x,y,116,66,x,y>500?y-45:y+36,true,.79));
    }
  }
  if(s.nian?.wins)list.push(spotsAtNest);
  for(let i=0;i<spots.length;i++) {
    const id=s.cottage.layout[i];
    if(!id) continue;
    const [x,y]=spots[i];
    list.push(site("use:"+id,FURNITURE.find(f=>f.id===id).name,x,y,88,101,x,y>500?y-45:y+36,id==="chair"||id==="bed",.74));
  }
  if(s.cottage.guest!==-1) list.push(site("visit",s.cottage.guest?"青羽":"小满",285,408,70,85,342,411));
  if(s.life.wild.cat.adopted) list.push(site("pet:cat","泡芙",369,553,64,62,379,501));
  if(s.life.wild.fox.adopted) list.push(site("pet:fox","柚灯",561,544,63,65,560,500));
  return placedSites(list,area,s);
}
export function walkable(area,list,x,y) {
  const b=locations[area].bounds;
  if(x<b[0]||x>b[2]||y<b[1]||y>b[3]) return false;
  for (let i=0;i<list.length;i++) {
    const o=list[i];
    if (!o.solid) continue;
    const bed=o.solid===1;
    if (Math.abs(x-o.x)<(bed?o.w*.455:o.w*o.solid*.5) &&
        Math.abs(y-o.y+(bed?o.h*.5:10))<(bed?o.h*.38:18)) return false;
  }
  return true;
}
export function proximity(o,x,y) {
  const bed=o.solid===1;
  return Math.hypot(Math.max(0,Math.abs(x-o.x)-(bed?o.w*.46:o.w*.21)),
    Math.max(0,Math.abs(y-o.y+(bed?o.h*.5:0))-(bed?o.h*.39:2)));
}
export function nearby(list,p,previous) {
  let best=null,score=Infinity;
  for(const o of list) {
    const d=proximity(o,p.x,p.y);
    if(d>(o.solid===1?42:62)) continue;
    const n=d-(previous===o?4:0)+Math.abs(p.x-o.x)*.042;
    if(n<score) {best=o;score=n;}
  }
  return best;
}
export function atPoint(list,x,y) {
  let best=null,score=Infinity;
  for (const o of list) {
    if(Math.abs(x-o.x)>o.w/2 || y<o.y-o.h || y>o.y+6) continue;
    const d=Math.hypot(x-o.x,y-o.y+o.h/2);
    if(d<score) {best=o;score=d;}
  }
  return best;
}

// Breadth-first flood only on a new mouse request. Eight neighbours, no
// diagonal clipping. Compact the result into straight segments, not 120Hz paths.
const dx=[1,0,-1,0,1,-1,-1,1], dy=[0,1,0,-1,1,1,-1,-1];
export function route(area,list,p,x,y) {
  const width=91,size=width*61,prev=new Int16Array(size),q=new Int16Array(size);
  const startX=Math.round(p.x/10),startY=Math.round(p.y/10);
  const offX=p.x-startX*10,offY=p.y-startY*10;
  let head=0,tail=1,best=Infinity,end=startY*width+startX;
  q[0]=end; prev[end]=-1;
  while(head<tail) {
    const i=q[head++],px=(i%width)*10+offX,py=Math.floor(i/width)*10+offY;
    const d=(px-x)**2+(py-y)**2;
    if(d<best){best=d;end=i;}
    if(d<=50) break;
    for(let k=0;k<8;k++){
      const j=i+dx[k]+dy[k]*width;
      if(prev[j]) continue;
      const u=px+dx[k]*10,v=py+dy[k]*10;
      if(!walkable(area,list,u,v) || (k>=4 &&
        (!walkable(area,list,px,v)||!walkable(area,list,u,py)))) continue;
      prev[j]=i;q[tail++]=j;
    }
  }
  const path=[];
  for(let i=end,dir=0;prev[i]!==-1;i=prev[i]) {
    if(i-prev[i]!==dir) path.push({x:(i%width)*10+offX,y:Math.floor(i/width)*10+offY});
    dir=i-prev[i];
  }
  return path;
}

// Drag previews do the cheap footprint test. On release, build the entire
// prospective room before committing. Doors, walk targets, residents, and
// original slot contents must all remain reachable after a move.
export function freeSpot(area,list,p){
  const w=byPiece[p.id]?.ink;
  if(!w||!furnishedRoom(area)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||
    p.x<65||p.x>835||p.y<248||p.y>557)return false;
  for(const o of list){
    if(o.id==="use:"+p.id)continue;
    const horizontal=Math.abs(o.x-p.x),vertical=Math.abs(o.y-p.y);
    if(horizontal<(w+o.w)*.42 && vertical<55)return false;
    if(Math.abs(o.ax-p.x)<w*.4+6&&Math.abs(o.ay-p.y+10)<25)return false;
    if(o.solid&&horizontal<o.w*.4+4&&Math.abs(o.y-(p.y>500?p.y-45:p.y+36)-10)<22)return false;
  }
  const [x,y]=locations[area].spawn;
  return Math.abs(x-p.x)>w*.4+5||Math.abs(y-p.y+10)>27;
}

export function relocate(s,p){
  if(!s.cottage.owned.includes(p.id)||!furnishedRoom(p.area)||
    !Number.isInteger(p.turn)||p.turn<0||p.turn>3)return false;
  const next={...s,cottage:{...s.cottage,layout:s.cottage.layout.slice()},decor:{...s.decor}};
  putAway(next,p.id);
  next.decor.placed.push({...p});
  const list=makeSites(p.area,next);
  if(!freeSpot(p.area,list,p))return false;
  const [x,y]=locations[p.area].spawn;
  for(const o of list){
    if(!walkable(p.area,list,o.ax,o.ay))return false;
    const point=route(p.area,list,{x,y},o.ax,o.ay)[0]||{x,y};
    if(proximity(o,point.x,point.y)>60)return false;
  }
  s.cottage.layout=next.cottage.layout;
  s.decor.placed=next.decor.placed;
  return true;
}
