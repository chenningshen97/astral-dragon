import {exchangeState} from "./exchangeState240.js";
import {fairState} from "./fairState240.js";
import {packState} from "./pdState240.js";
import {manorState} from "./manorState240.js";
import {zones,chapters} from "./book240.js";
export const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const safe=(n,cap,base=0)=>Number.isSafeInteger(n)&&n>=0&&n<=cap?n:base;
export function count(n){let k=0;for(;n;n&=n-1)k++;return k;}
export const shortcuts={guide:"KeyQ",pack:"KeyC",ride:"KeyB",journal:"KeyL",map:"KeyM",photo:"KeyP",gear:"KeyE",care:"KeyT"};
export const labels=["任务寻路","神兽相伴","骑乘切换","沿途手记","星轨地图","取景拍照","武器鉴赏","照料麒麟"];
export const codes=["KeyQ","KeyC","KeyB","KeyL","KeyM","KeyP","KeyE","KeyT","KeyN","KeyH","KeyO","KeyV","KeyY","KeyG","KeyI","KeyR","KeyU","KeyZ","KeyX","KeyJ","KeyK"];
export function remap(d,act,code){
 if(!codes.includes(code)||!Object.hasOwn(shortcuts,act))return false;
 const before=d.bind[act];
 for(const k of Object.keys(shortcuts))if(d.bind[k]===code)d.bind[k]=before;
 d.bind[act]=code;return true;
}
export function railState(a){
 const o=a&&typeof a==="object"?a:{},first=safe(o.pair?.[0],3),second=safe(o.pair?.[1],3,1);
 const d={inside:o.inside===true,chapter:safe(o.chapter,15),area:safe(o.area,5),
   x:Number.isFinite(o.x)?limit(o.x,80,1840):536,y:Number.isFinite(o.y)?limit(o.y,468,995):720,
   signs:safe(o.signs,63),visited:safe(o.visited,63)|1,clears:safe(o.clears,63),chests:safe(o.chests,63),
   city:safe(o.city,5),supply:safe(o.supply,9999),tickets:safe(o.tickets,99999),side:safe(o.side,1073741823),job:safe(o.job,29,-1),parcel:safe(o.parcel,7),
   endings:safe(o.endings,15),last:safe(o.last,3),days:safe(o.days,100000000),
   hatched:safe(o.hatched,3),pair:[first,second===first?(first+1)%4:second],blade:safe(o.blade,5),exchange:exchangeState(o.exchange),fair:fairState(o.fair),pack:packState(o.pack),manor:manorState(o.manor),
   bind:{...shortcuts},photos:safe(o.photos,63),hints:o.hints!==false,ambience:o.ambience!==false,visits:safe(o.visits,63),
   approach:safe(o.approach,63),gifts:safe(o.gifts,63)};
 for(const k in shortcuts)remap(d,k,o.bind?.[k]);
 if(d.job>=0&&d.side&1<<d.job)d.job=-1;
 if(d.job<0)d.parcel=0;
 return d;
}
export const costs=[2,3,5,7,10];
export function chapterReady(d){
 const c=chapters[d.chapter];
 if(!c||c[0]!==d.area)return false;
 switch(c[1]){
 case "seal":return !!(d.signs&1<<d.area);
 case "boss":return !!(d.clears&1<<d.area);
 case "works":return d.city>=2;
 default:return true;
 }
}
export function hidden(d){return d.hatched>=3&&d.city===5&&d.chests===63;}
function credit(d,materials,tickets){
 d.supply=Math.min(9999,d.supply+materials);
 d.tickets=Math.min(99999,d.tickets+tickets);
}
export function narrate(s,n,choice=-1){
 const d=s.rail240;
 if(n!==d.chapter||!chapterReady(d))return false;
 if(n===14&&!decide(d,choice))return false;
 d.chapter++;credit(d,2,15);s.coins+=35+n*5;return true;
}
export function decide(d,k){
 if(d.chapter<14||!Number.isInteger(k)||k<0||k>3||k===3&&!hidden(d))return false;
 d.endings|=1<<k;d.last=k;return true;
}
export function build(d){
 if(d.area!==0||d.city>=5||d.supply<costs[d.city])return false;
 d.supply-=costs[d.city++];return true;
}
export function prize(s,what){
 const d=s.rail240,b=1<<d.area;
 if(!["signs","clears","chests"].includes(what)||d[what]&b)return false;
 if(what==="clears"&&!(d.signs&b))return false;
 if(what==="chests"&&!(d.clears&b))return false;
 d[what]|=b;credit(d,what==="clears"?4:2,25);
 s.coins+=what==="clears"?175:65;s.ore+=what==="clears"?8:3;return true;
}
export function accept(d,n){
 if(d.job!==-1||!Number.isInteger(n)||n<0||n>=30||Math.floor(n/5)!==d.area||d.side&1<<n)return false;
 d.job=n;d.parcel=0;return true;
}
export function jobWhere(i){return (Math.floor(i/5)+(i%5===4?1:0))%6;}
export function handIn(s,n,kind){
 const d=s.rail240;
 if(n<0||d.job!==n||d.area!==jobWhere(n)||d.side&1<<n||kind!==n%5)return false;
 if(!kind&&d.parcel!==7)return false;
 d.side|=1<<n;d.job=-1;d.parcel=0;credit(d,2,30);
 s.coins+=125;s.ore+=4;return true;
}
export function nextGate(from,to){
 const a=(to-from+6)%6;return a&&a<=3?1:-1;
}
// A route stays available on foot even if the old clock has not been repaired.
export const paths=["西径","东径"];
export function landmark(d){
 const c=chapters[d.chapter];if(!c)return hidden(d)?"host":d.city<5?"works":d.clears!==63?"boss":"chest";
 return c[1];
}
export function goal(d){
 const c=chapters[d.chapter];if(!c)return d.endings&8?"往返票已签发 · 继续自由探索":"隐藏结局 · 复兴古城、六秘藏与太初麒麟";
 const act=c[1];
 return zones[c[0]][0]+"  /  "+(act==="boss"?"挑战"+zones[c[0]][3]:act==="seal"?"解开"+zones[c[0]][5]:act==="works"?"复兴车站至二阶":act==="driver"?"与列车长岚舟交谈":"在月台作出选择");
}
// Each grove uses a different logical mechanism on the same six brass keys.
export const puzzles=[
 ["樱灯","依次点亮飘落的樱花灯","樱 枝 风 雨 铃 月",[0,2,4,1]],
 ["藤结","顺藤连到树顶，跟着嫩芽选下一结","根 叶 芽 枝 花 果",[0,3,1,2,4,5]],
 ["地脉","按温度由低到高为炉火升温","炎 冰 熔 露 暖 沸",[1,3,4,5,0,2]],
 ["月镜","将水面的月相倒过来读","新月 盈凸 下弦 满月 残月 上弦",[4,2,3,1,5,0]],
 ["沙漏","把散落的列车日期按先后排好","九月 五月 正月 三月 十月 八月",[2,3,1,5,0,4]],
 ["天仪","重现六站的旅行次序","龙谷 樱城 沼泽 圣城 巨森 沙国",[1,4,0,2,5,3]]
];
export function solve(i,at,n){return puzzles[i][3][at]===n?at+1:0;}
