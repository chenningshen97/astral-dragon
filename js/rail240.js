import {relicDrop250} from "./relic250.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {chapters,zones,speakers,errands,reads} from "./book240.js";
import {limit,accept,nextGate,jobWhere,prize,build,chapterReady,narrate,decide,handIn,solve,puzzles,remap,hidden,goal} from "./railState240.js";
import {PACK_ART,makeActors,Pack240,Caravan240} from "./pd240.js";
import {Manor240,MANOR_ART} from "./manor240.js";
import {Hunt240} from "./hunt240.js";
import {Path240} from "./path240.js";
import {Fair240} from "./fair240.js";
import {fairNames} from "./fairState240.js";
import {Exchange240} from "./exchange240.js";
import {bakeGlows,background,stage,express,memory} from "./railPaint240.js";
import {frame240,refresh240,hud240} from "./railUi240.js";
const {hypot,exp,sin,cos,abs,min,max,floor}=Math;
const coords=[
 [708,516,1140,737,1600,513,1562,890,1349,963],
 [534,701,1076,490,1480,772,1173,947,348,960],
 [481,550,955,901,1616,668,1232,535,542,934],
 [413,852,816,547,1443,550,1350,955,1673,802],
 [478,739,996,490,1540,766,1265,961,794,933],
 [461,641,963,804,1472,519,1506,912,979,489]
];
// Keep small pick-ups clear of station platforms, quest NPCs and the guardian hit boxes.
const parcels=[
 [485,657,1055,909,1436,650], [685,812,1018,909,1280,875],
 [707,757,1003,666,1473,918], [590,555,1003,819,1565,943],
 [640,638,1030,887,1352,526], [656,813,1018,619,1379,718]
];
const required=[...new Set([...PACK_ART,"arts241","folk240","post240","express240","story240","coach240","blade240","boss240","decor240","denGifts222"])];
export function stations(d){
 const i=d.area,r=zones[i],a=coords[i],b=1<<i,out=[];
 const add=(kind,title,x,y,size,art,npc)=>{out.push({kind,title,x,y,size,art,npc});};
 add("west",zones[(i+5)%6][0],100,700,42);
 add("east",zones[(i+1)%6][0],1820,695,42);
 add("host",r[2]+(d.fair.locals[i].bond>=24?" ✧":""),a[0],a[1],147,-1,i+1);
 add("seal",r[5]+(d.signs&b?" · 已解":"机关"),a[2],a[3],112,8);
 add("boss",r[3],a[4],a[5],d.clears&b?134:185);
 if(d.clears&b)add("chest",r[6]+" · "+(d.chests&b?"重游":"秘藏"),a[6],a[7],84,7);
 add("fair",fairNames[i],a[8],a[9],121,6);
 if(!i){
  add("driver","列车长 · 岚舟",663,767,146,-1,0);
  add("works","车站修复",966,533,137,-1,7);
  add("home","星窗庄园",278,881,174,4);
  if(d.city>=3)add("shop","樱灯铺",384,533,150,3);
  if(d.city>=4){
   add("inn","旅馆",1241,502,169,4);add("vet","灵兽医院",905,946,152,5);
  }
  if(d.city>=5)add("festival","星辰灯会",507,986,90,1);
 }
 add("platform",d.city<2?"旧车站":"星轨列车",i?232:301,i?504:532,162,d.city<2?0:2);
 if(!i&&d.city>=3)out.find(o=>o.kind==="platform").x=181;
 if(d.job>=0&&jobWhere(d.job)===i){
  const v=d.job%5;
  if(!v){
   for(let k=0;k<3;k++)if(!(d.parcel&1<<k))
    add("cargo"+k,"遗失物 "+(k+1),parcels[i][2*k],parcels[i][2*k+1],56);
  }
  if(v===1)add("listen","声音的源头",i?530+(231*i+425)%889:830,i?608+((83*i)%310):719,54);
  if(v===2)add("nest","护送终点",i===1?1280:i===5?1308:1435,i===1?875:845,70);
  if(v===3)add("pose","取景处",i?1134:1320,642,58);
 }
 return out.sort((p,q)=>p.y-q.y);
}
const waiting=new WeakMap();
function imageLoad(assets,k){
 if(assets[k])return;
 let cache=waiting.get(assets);if(!cache){cache=new Map();waiting.set(assets,cache);}
 if(cache.has(k))return cache.get(k);
 const a=new Image();a.src="./art/"+k+".webp";
 const promise=a.decode().then(()=>{assets[k]=a;}).finally(()=>cache.delete(k));
 cache.set(k,promise);return promise;
}
export class Rail240{
 constructor(w){
  this.w=w;this.s=w.s;this.d=w.s.rail240;this.assets=w.assets;this.lite=w.lite;
  this.keys={};this.face=1;this.ax=875;this.ay=830;this.aFace=1;
  this.mode="field";this.t=this.acc=this.speed=this.stride=this.fade=this.jump=this.stepSound=this.fxi=this.hudTimer=this.auto=this.fxAge=0;
  this.pose={pace:0,dx:1,dy:0,jump:0,turn:0,mount:-1,pose:0};
  this.route=this.target=this.sub=this.near=this.holdKey=null;
  this.mount=-1;this.photo=false;this.zoom=1;this.hudKey="";this.page=0;this.pin=false;this.caption=false;
  this.sitting={pose:2};this.fx=Array.from({length:88},()=>({life:0,time:-1}));
  this.glow=bakeGlows();this.root=document.createElement("section");this.root.id="rail240";
  this.root.innerHTML=frame240;w.root.appendChild(this.root);
  this.q=sel=>this.root.querySelector(sel);
  this.view=this.q("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.menu=this.q(".sheetR");this.bar=this.q(".railHud");this.toast=this.q(".sayR");
  this.api={glow:this.glow,s:this.s,d:this.d,t:0,lite:this.lite,img:n=>this.img(n),difficulty:w.env.difficulty,
   save:()=>this.save(),sound:(k,...v)=>this.sound(k,...v),finish:win=>this.finish(win)};
  this.root.addEventListener("click",e=>{const a=e.target.closest("[data-rail]");if(a){e.stopPropagation();this.click(a.dataset.rail);}});
  this.view.onpointerdown=e=>{if(e.button===0){this.view.setPointerCapture?.(e.pointerId);this.point(e,true);}};
  this.view.onpointerup=e=>this.point(e,false);
  this.view.onpointermove=e=>{
   if(this.mode==="play"&&this.scene==="hunt"){
    const r=this.view.getBoundingClientRect();
    this.sub?.hover?.((e.clientX-r.left)*1440/r.width,(e.clientY-r.top)*810/r.height);
   }
  };
  this.view.onpointerleave=()=>this.sub?.hover?.(-1,-1);
  this.view.onpointercancel=()=>this.blur();
  this.view.onwheel=e=>{if(this.photo){e.preventDefault();this.zoom=limit(this.zoom-e.deltaY*.001,1,1.68);}};
  this.need([...required,zones[this.d.area][1]],()=>{
   Object.assign(this.api,makeActors(this.api));this.party=new Caravan240(this.api);
   this.d.inside=true;this.ready=true;this.locate();this.save();
   this.open(this.d.chapter===0?"intro":"field");
  });
 }
 sound(k,...v){this.w.env.sound(k,...v);}
 img(k){return this.assets[k];}
 save(){if(!this.closed)this.w.save();this.auto=0;}
 need(names,go){
  const list=names.filter(k=>!this.assets[k]);
  if(!list.length)return go();
  this.loading=true;this.open("load");
  Promise.all(list.map(k=>imageLoad(this.assets,k))).then(()=>{
   if(this.closed)return;this.loading=false;go();
  }).catch(e=>{if(this.closed)return;this.loading=false;this.retry=()=>this.need(names,go);this.open("error");console.warn(e);});
 }
 leave(){
  this.blur();this.d.inside=false;this.save();this.closed=true;this.root.remove();this.w.extra=null;
  this.w.view(this.w.map);this.w.camera(0);
 }
 blur(){
  this.keys={};this.sub?.blur?.();this.route=null;this.pose.pace=this.speed=0;
 }
 say(line,life=2.7){
  this.toast.textContent=line;this.toast.hidden=false;this.until=this.t+life;
 }
 open(name="field"){
  this.blur();if(name!=="load"&&name!=="train"){this.itinerary=null;this.autopath=false;}this.holdKey=null;this.mode=name;this.photo=name==="photo";this.pose.pose=0;this.root.classList.remove("lens");
  this.toast.hidden=true;this.capture="";
  this.bar.hidden=name!=="field";this.menu.hidden=name==="field"||name==="play";
  this.hudKey="";this.hudTimer=0;this.root.dataset.page=name;this.root.style.setProperty("--rose",zones[this.d.area][9]);
  if(!this.menu.hidden)refresh240(this);else this.menu.replaceChildren();
 }
 locate(){
  this.cx=limit(this.d.x-720,0,480);this.cy=limit(this.d.y-532,0,270);
  this.nodes=stations(this.d);
  this.climate();this.retarget();
  this.party?.step(FIXED_DT,this.d.x,this.d.y,this.face,false,this.rain,this.mount);
  this.hudKey="";this.hudTimer=0;
 }
 climate(){
  const d=this.d,k=d.days;
  this.clock=floor(7+k/22)%24;this.rain=(floor(k/47)+d.area*2)%5===1&&[0,1,3].includes(d.area);
  this.api.hour=this.clock;this.api.rain=this.rain;
  this.pose.rain=this.rain;this.pose.cold=d.area===5&&this.clock<8;
 }
 node(k){return this.nodes.find(n=>n.kind===k);}
 destination(){
  const d=this.d,ch=chapters[d.chapter];let area=ch?.[0]??5,kind=ch?.[1]||"host";
  if(this.pin&&d.job>=0){
   area=jobWhere(d.job);kind=["cargo","listen","nest","pose","host"][d.job%5];
   if(kind==="cargo")kind+=!(d.parcel&1)?0:!(d.parcel&2)?1:2;
  }else if(d.chapter===15){
   if(d.city<5){area=0;kind="works";}
   else if(d.chests!==63){area=zones.findIndex((_,i)=>!(d.chests&1<<i));kind="chest";}
  }
  if(kind==="boss"&&!(d.signs&1<<area))kind="seal";
  return {area,kind};
 }
 retarget(){
  const {area,kind}=this.destination();
  this.target=this.node(area===this.d.area?kind:nextGate(this.d.area,area)>0?"east":"west");
  if(this.target?.kind==="listen"&&!this.target.revealed)this.target=null;
  this.nearest();
 }
 nearest(){
  const d=this.d;let nearest=null,best=101;
  for(const n of this.nodes){
   const l=hypot(d.x-n.x,(d.y-n.y)*1.18);
   if(n.kind==="listen"&&!n.revealed){if(l>=83)continue;n.revealed=true;}
   if(l<best){nearest=n;best=l;}
  }
  this.near=nearest;
 }
 navigate(n=this.target,auto=false){
  if(!n){this.say("循着左上角的远近提示，靠近藏在草丛里的声音");return;}
  if(n.kind==="listen"&&!n.revealed)return;
  this.route=n;this.routeUse=auto;
  // Stand beside the actor instead of walking through its centre. If there
  // is a second interactable nearby, approach from the unobstructed side.
  this.stopX=n.x;this.stopY=n.y;this.arrivalRadius=n.point?5:11;
  if(n.size>=84){
   const side=this.d.x<n.x?-1:1;
   for(const dir of [side,-side]){
    const x=n.x+dir*83,y=min(n.y+19,990);
    if(x<80||x>1840||this.nodes.some(o=>o!==n&&hypot(o.x-x,(o.y-y)*1.18)<100))continue;
    this.stopX=x;this.stopY=y;this.arrivalRadius=5;break;
   }
  }else if(n.kind==="west"||n.kind==="east")this.arrivalRadius=53;
 }
 arrive(i,fromTrain=false){
  const d=this.d,was=d.area,route=this.autopath,dest=this.itinerary;
  this.need([zones[i][1]],()=>{
   d.area=i;d.visited|=1<<i;this.mount=this.pose.mount=fromTrain?-1:this.mount;
   d.x=fromTrain?430:(was+1)%6===i?220:1700;d.y=fromTrain?637:704;
   this.face=d.x>980?-1:1;this.ax=944;this.ay=785;
   this.fade=.37;this.since=this.t;this.fx.forEach(f=>f.life=0);
   this.open();this.locate();this.save();this.sound("bellStep");
   this.say(zones[i][0]+"　·　"+zones[i][8]);
   this.itinerary=dest;
   if(route){const {area}=this.destination();this.navigate(this.target,area!==i);this.autopath=area!==i;}else if(!fromTrain)this.continueRoad();
  });
 }
 burst(x,y,dust=false){
  for(let i=0,n=dust?3:this.lite?12:37;i<n;i++){
   const p=this.fx[this.fxi++%this.fx.length],v=i*2.4;
   p.time=this.t;p.life=dust?.38:1+sin(i)*.26;p.x=x;p.y=y;p.dust=dust;
   p.r=5+i%5;p.dx=cos(v)*(dust?22:69+19*sin(i));p.dy=dust?-8:-90+80*sin(v);p.gravity=dust?1:84;
   p.tint=dust?(this.rain?"#b6e9ff":"#fff1c1"):i%2?"#fff5c7":zones[this.d.area][9];
  }
 }
 field(h){
  const d=this.d,k=this.keys,p=this.pose;
  this.auto+=h;this.clockTime=(this.clockTime||0)+h;
  if(this.clockTime>=1){this.clockTime-=1;d.days++;this.climate();}
  if(this.auto>=8)this.save();
  let dx=+(!!(k.KeyD||k.ArrowRight))-+(!!(k.KeyA||k.ArrowLeft)),dy=+(!!(k.KeyS||k.ArrowDown))-+(!!(k.KeyW||k.ArrowUp));
  if(dx||dy){this.itinerary=null;this.route=null;this.autopath=false;}
  if(this.route){
   dx=this.stopX-d.x;dy=this.stopY-d.y;
   if(hypot(dx,dy)<this.arrivalRadius){
    const a=this.route;this.route=null;
    if(abs(a.x-d.x)>40){this.face=Math.sign(a.x-d.x);this.pose.dx=this.face;this.pose.dy=0;}
    this.nearest();
    if(this.routeUse&&!a.point){this.use(a);return;}
    dx=dy=0;
   }
  }
  const l=hypot(dx,dy);
  if(l){dx/=l;dy/=l;if(abs(dx)>.1&&this.face*dx<0){p.turn=1;this.face*=-1;}p.dx=dx;p.dy=dy;}
  p.turn=max(0,p.turn-h*7);
  const travel=this.mount>=0?458:k.ShiftLeft||k.ShiftRight||this.route?354:243;
  const dd=travel*h;
  const ox=d.x,oy=d.y;
  if(l){d.x=limit(d.x+dd*dx,80,1840);d.y=limit(d.y+dd*dy,468,995);}
  const dist=hypot(ox-d.x,oy-d.y);
  this.speed=p.pace=min(1,dist/(363*h));this.stride=(this.stride+dist/(this.mount>=0?175:107))%1;
  this.jump=max(0,this.jump-h);p.jump=this.jump?1-this.jump/.53:0;
  if(dist>0&&(this.stepSound+=dist)>57&&!p.jump){
   this.stepSound=0;this.burst(d.x,d.y-1,true);if(d.ambience)this.sound("railStep",d.area,this.rain);
  }
  if(d.ambience&&this.t>=(this.wind||0)){this.wind=this.t+4.6;this.sound("railWind",d.area,this.rain);}
  this.cx+=(limit(d.x-720,0,480)-this.cx)*(1-exp(-h*12));this.cy+=(limit(d.y-531,0,270)-this.cy)*(1-exp(-h*12));
  const escort=d.job===d.area*5+2;
  let ax=escort?d.x-64*this.face:866+sin(this.t*.54)*118,ay=escort?d.y+30:816+sin(this.t*.91)*29;
  const q=hypot(ax-this.ax,ay-this.ay);
  if(q>2){
   const a=min(1,(escort?171:63)*h/q);
   if(abs(ax-this.ax)>3)this.aFace=Math.sign(ax-this.ax);
   this.ax+=a*(ax-this.ax);this.ay+=a*(ay-this.ay);
  }
  this.party.step(h,d.x,d.y,this.face,this.speed>.1,this.rain,this.mount);
  this.nearest();this.hudTimer-=h;
 }
 point(e,down){
  if(!this.ready||this.loading)return;
  const rect=this.view.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1440,y=(e.clientY-rect.top)/rect.height*810;
  if(this.sub){if(this.mode==="play")this.sub.pointer?.(x,y,down);return;}
  if(this.photo){if(down)this.pose.pose=(this.pose.pose+1)%6;return;}
  if(!down||this.mode!=="field")return;
  this.itinerary=null;this.route=null;
  const xx=x+this.cx,yy=y+this.cy;
  for(let i=this.nodes.length-1;i>=0;i--){
   const n=this.nodes[i];if(abs(xx-n.x)<max(61,n.size*.43)&&yy>n.y-n.size-39&&yy<n.y+24){
    if(n.kind==="listen"&&!n.revealed)continue;
    this.autopath=false;return this.navigate(n,true);
   }
  }
  this.autopath=false;this.navigate({x:limit(xx,80,1840),y:limit(yy,468,995),point:true});
 }
 start(kind){
  const enter=()=>{
   this.open("play");this.scene=kind;
   this.sub=kind==="hunt"?new Hunt240(this.d.area,this.api):kind==="path"?new Path240(this.d.area,this.api):
    kind==="home"?new Manor240(this.api):kind==="fair"?new Fair240(this.d.area,this.api):
    kind==="pack"||kind==="care"?new Pack240(this.api):new Exchange240(kind,this.api);
   if(kind==="care")this.sub.select(4);
  };
  if(["home","shop","vet","festival","inn"].includes(kind))this.need(MANOR_ART,enter);
  else enter();
 }
 finish(won){
  const id=this.scene;this.sub=null;this.scene=null;
  this.open();this.locate();
  if(id==="hunt"){
   if(won){
    this.award("clears");
    this.say(relicDrop250(this.s,this.d.blade,true));this.save();
    return this.checkChapter("boss");
   }
   this.say("暂时撤回　·　空格闪避，倒地后按 Y 处决。");
  }
  if(id==="path"&&won)this.award("chests");
  this.save();
 }
 award(k){
  if(prize(this.s,k)){
   this.locate();this.burst(this.d.x,this.d.y-54);this.sound("bellBloom");this.save();
   this.say(({clears:"镇守者归位　·　获得 4 份建材",signs:"机关已解　·　获得 2 份建材",chests:"星印入藏　·　获得 2 份建材"})[k]);
  }
 }
 checkChapter(kind){
  const d=this.d,c=chapters[d.chapter];
  if(c?.[1]===kind&&chapterReady(d)){this.story(d.chapter);return true;}
  return false;
 }
 story(n,replay=false){
  this.n=n;this.replay=replay;this.line=0;this.open("story");
 }
 nextLine(){
  const d=this.d,c=chapters[this.n];
  if(++this.line<c.length-4)return refresh240(this);
  if(this.replay)return this.open("journal");
  if(this.n===14)return this.open("ending");
  if(!narrate(this.s,this.n))return this.open();
  this.sound("bellPet");this.open();this.locate();this.save();
  this.say(this.n===0?"星尘蛋已交给你　·　按 "+d.bind.care.slice(3)+" 照料它":"章节完成　·　"+goal(d),4);
 }
 complete(n){
  this.jobId=this.d.job;if(!handIn(this.s,this.d.job,n))return;
  this.pin=false;this.save();this.locate();this.sound("bellBloom");this.open("thanks");
 }
 use(o){
  if(!o)return this.say("靠近标记按 F，或直接点击人物与物件");
  const d=this.d,k=o.kind,i=d.area;this.route=null;
  if(k==="east"||k==="west")return this.arrive((i+(k==="east"?1:5))%6);
  if(k==="host"&&d.job%5===4&&jobWhere(d.job)===i)return this.complete(4);
  if(this.checkChapter(k))return;
  if(k==="host"&&i===5&&d.chapter===15)return this.open("jobs");
  if(k==="driver"||k==="platform")return this.open(d.city>=2?"train":"ruins");
  if(k==="works"){this.open("works");return;}
  if(k==="home"||k==="fair"||k==="shop"||k==="inn"||k==="vet"||k==="festival")return this.start(k);
  if(k==="host")return this.open("jobs");
  if(k==="seal"){
   this.beat=0;this.fails=0;this.open("puzzle");return;
  }
  if(k==="boss"){
   if(!(d.signs&1<<i)){this.navigate(this.node("seal"),true);return this.say("先借助"+zones[i][5]+"开启挑战");}
   return this.open("fight");
  }
  if(k==="chest")return this.start("path");
  this.jobId=d.job;
  if(k.startsWith("cargo")){
   d.parcel|=1<<Number(k.at(-1));this.sound("bellPet");this.save();
   if(d.parcel===7)return this.complete(0);
   this.locate();return this.say("已收集一件　·　继续寻找金色光点");
  }
  if(k==="listen"&&o.revealed)return this.complete(1);
  if(k==="nest"){
   if(hypot(this.ax-o.x,this.ay-o.y)>160)return this.say("小家伙还没有跟上，稍等它靠近再按 F");
   return this.complete(2);
  }
  if(k==="pose")return this.open("photo");
 }

 click(cmd){
  const d=this.d,i=d.area,[op,n]=cmd.split(":"),v=Number(n);
  switch(op){
   case "go":
    if(!(this.pin&&d.job>=0)&&d.chapter===15&&d.chests===63&&d.city===5&&d.hatched<3)return this.start("care");
    this.itinerary=null;this.open();this.locate();this.autopath=this.destination().area!==i;return this.navigate(this.target,this.autopath);
   case "use":return this.use(this.near);
   case "link":this.open();this.autopath=false;return this.navigate(this.node(n),true);
   case "ride":{
    const list=[-1,...d.pair];if(d.hatched>=2)list.push(4);
    this.pose.mount=this.mount=list[(list.indexOf(this.mount)+1)%list.length];this.sound("bellStep");this.hudKey="";return;
   }
   case "gear":case "journal":case "map":case "works":case "settings":case "jobs":case "train":case "ending":return this.open(op);
   case "read":return this.story(v,true);
   case "pack":case "care":case "hunt":return this.start(op);
   case "retry":return this.retry();
   case "leave":return this.leave();
   case "return":if(this.mode==="error")return this.leave();
    return this.open(this.mode==="retreat"?"play":"field");
   case "unpause":this.open("play");return;
   case "retreat":this.sub=null;this.scene=null;this.open();this.locate();return;
   case "photo":this.zoom=1;return this.open("photo");
   case "pose":this.pose.pose=(this.pose.pose+1)%6;return;
   case "snap":{
    const link=document.createElement("a");
    link.download="铃谷纪行-"+zones[i][0]+"-"+Date.now()+".png";link.href=this.view.toDataURL("image/png");link.click();
    d.photos|=1<<i;this.sound("bellPet");this.save();
    if(d.job===i*5+3&&this.near?.kind==="pose")return this.complete(3);
    this.say("照片已导出到浏览器下载目录");return;
   }
   case "toggle":d[n]=!d[n];this.save();return refresh240(this);
   case "bind":this.capture=n;return refresh240(this);
   case "next":return this.nextLine();
   case "pin":this.pin=!!v&&d.job>=0;this.retarget();return this.click("go");
   case "job":
    if(accept(d,5*i+v)){this.pin=true;this.save();this.locate();this.click("go");this.say(errands[d.job][1],4);}
    return;
   case "drop":d.job=-1;d.parcel=0;this.pin=false;this.locate();this.save();return this.open("jobs");
   case "build":
    if(!build(d))return this.say("建材不足，前往各地解开机关或帮居民完成委托");
    this.save();this.sound("bellBloom");this.locate();this.burst(330,490);
    if(!this.checkChapter("works")){this.open();this.say("古城复兴至第 "+d.city+" 阶　·　再找老晷可继续升级");}
    return;
   case "pick":{
    this.beat=solve(i,this.beat,v);
    if(!this.beat){this.fails++;this.say("回到第一格，再看看提示");}
    this.sound(this.beat?"bellPet":"bellStep");
    if(this.beat===puzzles[i][3].length){
     this.open();this.award("signs");this.checkChapter("seal");return;
    }
    return refresh240(this);
   }
   case "station":{
    if(i===v)return this.open();
    this.autopath=false;
    this.open();this.itinerary=v;if(d.city>=2)return this.navigate(this.node("platform"),true);
    return this.continueRoad();
   }
   case "board":
    if(d.city<2||v===i||!zones[v])return;
    this.need([zones[v][1]],()=>{
     this.dest=v;this.tripTime=0;this.itinerary=null;this.chat=0;this.open("coach");this.sound("railTrain");
    });return;
   case "talk":this.chat=(this.chat+1)%4;return refresh240(this);
   case "alight":return this.arrive(this.dest,true);
   case "decision":
    if(!(d.chapter===14?narrate(this.s,14,v):decide(d,v)))return;
    this.pin=false;this.save();this.locate();this.open("finale");this.sound("evolve");return;
   case "weapon":d.blade=v;this.sound("bellPet");this.save();return refresh240(this);
  }
 }
 continueRoad(){
  if(this.itinerary==null||this.itinerary===this.d.area){this.itinerary=null;return;}
  this.navigate(this.node(nextGate(this.d.area,this.itinerary)>0?"east":"west"),true);
 }
 key(k,repeat){
  if(repeat||this.closed)return;
  if(this.mode==="load"||this.mode==="error"){
   if(k==="Escape")this.leave();else if(this.mode==="error"&&k==="Enter")this.retry();
   return;
  }
  if(this.mode==="play"){
   if(k==="Escape"&&(this.scene==="hunt"||this.scene==="path"))return this.open("retreat");
   return this.sub.key(k,true);
  }
  if(this.mode!=="field"){
   if(k==="Escape"){
    if(this.capture){this.capture="";return refresh240(this);}
    if(this.mode==="retreat")return this.click("unpause");
    return this.open();
   }
   if(this.capture){
    if(remap(this.d,this.capture,k)){this.capture="";this.save();return refresh240(this);}
    return this.say("请选取面板下方列出的按键");
   }
   if(this.photo){
    if(k==="KeyR"||k==="Space")return this.click("pose");
    if(k==="Enter"||k==="KeyF")return this.click("snap");
    if(k==="KeyW"||k==="ArrowUp")this.zoom=min(1.68,this.zoom+.1);
    if(k==="KeyS"||k==="ArrowDown")this.zoom=max(1,this.zoom-.1);
    if(k==="KeyH")this.root.classList.toggle("lens");
    return;
   }
   if(k===this.d.bind[this.mode])return this.open();
   const match=/^Digit([1-9])$/.exec(k);
   if(match)return this.menu.querySelector('[data-n="'+match[1]+'"]')?.click();
   if(k==="Enter"||k==="KeyF"||k==="Space")return this.menu.querySelector("[data-ok]")?.click();
   return;
  }
  if(k==="Escape"){
   if(this.route){this.route=null;this.itinerary=null;this.autopath=false;return;}
   return this.open("exit");
  }
  const bind=this.d.bind;
  for(const op in bind)if(bind[op]===k){
   if(op==="guide"){if(this.route){this.route=null;this.itinerary=null;this.autopath=false;return;}return this.click("go");}
   return this.click(op);
  }
  if(k==="KeyF"||k==="Enter")return this.use(this.near);
  if(k==="Space"&&!this.jump){this.jump=.53;this.sound("railStep",1);return;}
  this.keys[k]=true;
 }
 up240(k){delete this.keys[k];if(this.mode==="play")this.sub?.key(k,false);}
 tick(dt){
  if(this.closed)return;
  const c=this.c;
  this.acc+=min(MAX_FRAME_DT,dt);
  while(this.acc>=FIXED_DT){
   this.acc-=FIXED_DT;this.api.t=this.t+=FIXED_DT;this.fade=max(0,this.fade-FIXED_DT);
   if(this.mode==="field"&&this.ready)this.field(FIXED_DT);
   else if(this.mode==="play")this.sub.step(FIXED_DT);
   else if(this.mode==="coach")this.tripTime+=FIXED_DT;
   if(this.closed)return;
  }
  if(this.until<this.t)this.toast.hidden=true;
  if(!this.ready)return;
  c.save();
  if(this.sub){
   if(this.scene==="hunt")background(this,c,this.d.area,0,0,1440,810);
   this.sub.draw(c);
  }
  else if(this.mode==="coach")express(this,c);
  else if(this.mode==="story"||this.mode==="finale"||this.mode==="intro")
   memory(this,c,this.mode==="intro"?0:this.mode==="finale"?15:this.n);
  else stage(this,c);
  c.restore();
  if(this.mode==="field"&&this.hudTimer<=0){this.hudTimer=.1;hud240(this);}
 }
}
