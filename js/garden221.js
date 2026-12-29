// World-space anchors are on the grass, never on the sky. Decor is free to
// rearrange so players can experiment without accidentally spending currency.
export const props=[
 ["云栖小屋",268],["星蛋孵化室",225],["蔷薇花房",196],["星轨观测台",214],
 ["流云瀑布",194],["锦鲤池",182],["白木吊桥",208],["风铃磨坊",196],
 ["绯樱",193],["蜜苹果树",166],["金盏花",87],["星灯",99],["踏青石",74],["穿云门",148],["篝火",96]
];
export const starter=[
 [8,119,531],[0,276,495],[1,566,452],[11,432,489],[10,155,579],
 [10,392,545],[12,297,551],[12,354,599],[12,436,640],[12,508,680],
 [3,1238,440],[7,1434,517],[11,1335,485],[10,1420,573],[9,1053,434],
 [14,973,615],[13,1366,732],[4,120,753],[5,275,786],[6,329,733],
 [10,109,796],[11,435,796],[10,1126,763],[8,1466,799],[10,1324,797]
];
export const gardenLimit=72;
const special=[0,1,2,3,13,14];
const integer=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n?x:0;
export function allowed(a,id,x,y,except=-1){
 if(!Number.isInteger(id)||!props[id])return "选择一件设施";
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<58||x>1478||y<380||y>800)return "请放在草地上";
 if(except<0&&a.length>=gardenLimit)return "已达建设上限，可先收起物件";
 for(let j=0;j<a.length;j++){
  if(j===except)continue;
  const [k,l,b]=a[j];
  if(id===k&&special.includes(k))return "岛上已有这座设施，可选中它移动";
  if(Math.abs(y-b)<(id===12||k===12?20:42)&&Math.abs(x-l)<.32*(props[id][1]+props[k][1]))return "这里有些挤，稍微挪开一点";
 }
 return "";
}
export function gardenState(raw){
 const items=[];
 if(Array.isArray(raw?.items))for(const e of raw.items.slice(0,gardenLimit)){
  if(Array.isArray(e)&&!allowed(items,e[0],e[1],e[2]))items.push([e[0],Math.round(e[1]),Math.round(e[2]),e[3]===1?1:0]);
 }
 return {items:[0,1,13].every(k=>items.some(o=>o[0]===k))?items:starter.map(([i,x,y])=>[i,x,Math.min(y,800),0]),visits:integer(raw?.visits,255),
   night:integer(raw?.night,1e8),found:integer(raw?.found,7),treasure:integer(raw?.treasure,1e8),
   interlude:integer(raw?.interlude,1e8),letter:integer(raw?.letter,1e8),sun:integer(raw?.sun,1e8),
   fruit:integer(raw?.fruit,1e8),herbs:integer(raw?.herbs,1e8),inside:raw?.inside===true};
}
export const owned=s=>!!(s.isles?.delivered||s.sky?.battle?.sun?.wins);
export function arrange(s,id,x,y,idx=-1,flip=false){
 if(!owned(s))return "完成天穹王座的曦羽之约，领取浮岛地契";
 const a=s.garden221.items;
 if(idx!==-1&&!a[idx])return "重新选择设施";
 if(id===-1){
  if(!a[idx])return "先选中一座设施";
  if([0,1,13].includes(a[idx][0]))return "小屋、孵化室与传送门可以移动，请为它们保留位置";
  a.splice(idx,1);
  return "";
 }
 const x0=Math.round(x),y0=Math.round(y),err=allowed(a,id,x0,y0,idx);
 if(err)return err;
 a[idx<0?a.length:idx]=[id,x0,y0,flip?1:0];
 return "";
}
export function visitor(s,id){
 const q=s.sky?.battle;
 return id===0?!!q?.sun?.recruited:!!q?.tide?.recruited;
}
export function visitReward(s,day,what){
 const h=s.garden221;
 if(!["treasure","sun","night","fruit","herbs","interlude"].includes(what)||h[what]===day)return "";
 if(what==="treasure"&&(!visitor(s,1)||h.found!==7)||what==="sun"&&!visitor(s,0))return "";
 h[what]=day;
 if(what==="fruit"){s.flowers+=3;return "铃光花 +3";}
 if(what==="herbs"){s.ore+=8;return "星矿 +8";}
 const n=what==="treasure"?5:2;s.isles.tokens=Math.min(99999,s.isles.tokens+n);
 return "云羽 +"+n;
}
