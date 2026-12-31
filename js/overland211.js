import {Rail240} from "./rail240.js";
import {Veil232} from "./veil232.js";
import {Hidden232} from "./hidden232.js";
import {legends,need232} from "./covenant232.js";
import {prepareRegion} from "./regions230.js";
import {Wild230} from "./wild230.js";
import {SnowWalk} from "./snow222.js";
import {FrostHunt} from "./frost222.js";
import {Eden} from "./eden221.js";
import {WyrmHunt} from "./wyrm221.js";
import {hiddenGate} from "./cloudVault220.js";
import {bondRide221,mount219,stepRide219,rideSpeed219,routeRide219,moveRide219,cycle219,rideName219,leap219,advanceLeap219,clearTrial219} from "./ride219.js";
import {IsleWalk} from "./isleWalk220.js";
import {SeaWalk} from "./seaWalk219.js";
import {AncientWalk} from "./ancientPlay218.js";
import {roadAlly} from "./tideAlly219.js";
import {onRoad} from "./spiritAI217.js";
import {STOPS,ports,nearestStop,dist211,ground211,snap211,remaining211,follow211,recorded,lock211} from "./roads211.js";
import {WanderPanel217} from "./wanderPanel217.js";
import {findInterest217} from "./wander217.js";
import {chart211,paint211} from "./trailArt211.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {weatherAt} from "./weather.js";
import {minutes21,stamp21} from "./calendar21.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";

const layers=["铃谷原野","云海六境"];
const point=p=>({x:p.x,y:p.y,layer:p.layer});
const tag=p=>({...point(p),id:"mark",name:"我的路标",lx:p.x,ly:p.y-35,tag:"自定",about:"路标已贴近最近的道路。可以沿金线前行，或在地图上另选一处。"});
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const btn=(k,label,css="")=>`<button type="button" class="${css}" data-action="road:${k}">${label}</button>`;
const pad=n=>String(n).padStart(2,"0");
const markIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M17 6l-3 8-7 4 3-8Z"/></svg>';
const cross='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5l14 14M5 19L19 5"/></svg>';
const roadNames=new Map([
  ["0:698:626","南门石桥"],["0:452:689","西岸岔路"],["0:549:892","橡树小径"],
  ["0:731:315","雪岭山口"],["0:1032:619","东溪木桥"],["0:952:681","玫瑰溪畔"],
  ["0:1141:828","长街渡口"],["1:455:662","落樱浮桥"],["1:1208:616","月影汀步"],
  ...STOPS.map(o=>[o.layer+":"+o.x+":"+o.y,o.name])
]);
function showLegs(el,p,plan,to,near){
 el.hidden=near;
 if(near)return;
 const origin=nearestStop(p,34)?.name||"当前位置",legs=[origin];
 let via="";
 for(let i=1;i<plan.length-1;i++){
  const q=plan[i],name=roadNames.get(q.layer+":"+q.x+":"+q.y);
  if(q.layer!==plan[i-1].layer){via="换乘云舟";break;}
  if(!via&&name&&name!==origin&&name!==to.name)via=name;
 }
 if(via)legs.push(via);
 legs.push(to.name);
 el.replaceChildren(...legs.map((name,i)=>{
  const li=document.createElement("li");
  li.textContent=name;li.dataset.label=!i?"起点":i===legs.length-1?"终点":"途经";
  return li;
 }));
}
const help="滚轮缩放　·　拖动查看　·　右键立路标";
function template(){
 return `<div id="road211" role="dialog" aria-label="铃谷行旅图">
 <header><div class="mapHeading"><b>铃谷行旅图</b><small id="rCount"></small></div>
 <nav>${btn("layer0","铃谷原野")}${btn("layer1","云海六境")}${btn("skyChart","浮空群岛")}${btn("rail","星落大陆　T","railLink")}</nav>
 <div class="rTools">${btn("walk","漫步　空格")}${btn("local","区域详图")}${btn("exit",cross,"endR")}</div></header>
 <div id="land211"><canvas id="terrain211"></canvas><div id="names211"></div></div>
 <div id="card211"><canvas id="portrait211" width="540" height="260"></canvas>
 <div class="cardInn"><small id="rType"></small><h2 id="rTitle"></h2><p id="rText"></p><ol id="rLegs" aria-label="途经地点"></ol><div id="rDist"></div>
 <div id="rActs"></div></div></div>
 <footer><span>${help}</span>${btn("veil:book","山海拾遗　H","folioBtn")}${btn("tale:book","奇遇　G","wBook")}<div>${btn("less","−")}${btn("fit","全景")}${btn("more","＋")}${btn("locate",markIcon+"定位")}${btn("pin","路标")}</div></footer>
 <div id="walk211"><div id="trip211"><small id="rTime"></small><strong id="rName"></strong><span id="rNav"></span></div>
 <div class="north211">${btn("veil:book","山海拾遗　H","folioBtn")}<button data-action="sp:open">灵兽庭　F8</button>${btn("tale:book","奇遇　G","wBook")}${btn("map",markIcon+" 世界地图　M")}${btn("back","返回原区")}</div>
 <button id="mini211" data-action="road:map" aria-label="世界地图"><canvas width="240" height="160"></canvas></button>
 ${btn("ride","召唤神兽　B","rRide")}<div id="legend211"></div>${btn("use","", "rUse")}</div>
 <div id="msg211" role="status" hidden></div>
 <div id="veil232" role="dialog" aria-modal="true" aria-label="山海拾遗" hidden></div>
 <div id="w217" role="dialog" aria-label="路途奇遇" hidden></div></div>`;
}
export class Overland211{
 constructor(env,start,mode="map",dest){
  this.env=env;this.s=env.g.s;this.assets=env.assets;this.lite=env.lite;
  this.t=this.acc=this.nextMini=0;
  this.scratch={};this.traceIndex=0;
  this.traces=Array.from({length:10},()=>({t:-2}));
  this.keys={};this.fieldZoom=1;this.scale=1;
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.p={...point(start),face:1,drawn:0,style:env.g.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  resetTravel(this.p);
  this.mount=mount219();
  this.cub={x:start.x-32,y:start.y+7,run:false};
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:.49,lite:this.lite,drawShadow:true,face:1};
  this.origin=mode==="peek";
  this.sky=weatherAt(this.s);
  this.layer=start.layer;this.sel=nearestStop(this.p);
  this.lastWrite=0;
  env.show("roads211",template());
  this.root=document.getElementById("road211");
  const el=id=>this.root.querySelector("#"+id);
  this.el=el;this.land=el("land211");
  this.c=el("terrain211").getContext("2d",{alpha:false});this.mc=el("mini211").firstElementChild.getContext("2d");
  this.names=el("names211");
  this.buttons=STOPS.map(o=>{
   const b=document.createElement("button");
   b.type="button";b.dataset.action="road:pick:"+o.id;b.className="pin211";
   b.innerHTML="<i></i><span>"+o.name+"</span>";b.title=o.about;
   this.names.appendChild(b);return b;
  });
  this.root.querySelector(".endR").setAttribute("aria-label","关闭地图");
  this.use=this.root.querySelector(".rUse");
  this.wander=new WanderPanel217(this);
  this.veil=new Veil232(this);
  this.interest217=findInterest217(this.wander.all,this.p);
  this.wire();
  const sea=mode==="sea"||mode==="altar"||mode==="bay219"||mode==="walk"&&this.s.sea?.inside&&start.layer===0&&dist211(start,ports.coast)<1;
  const gate=mode==="ancient"||mode==="abyss"||mode==="walk"&&this.s.ancient?.inside&&start.layer===0&&dist211(start,ports.ancient)<1;
  const heaven=mode==="isles"||mode==="throne"||mode==="walk"&&this.s.isles.inside&&start.layer===0&&dist211(start,ports.heaven)<1;
  if(!sea&&!heaven)clearTrial219(this.s);
  stepRide219(this.mount,this.p,0,this.s.sea?.ride??-1);bondRide221(this.mount,this.s);
  this.view(!gate&&!sea&&!heaven&&mode!=="walk");
  if(heaven)this.enterSky(mode);
  if(sea)this.enterSea(mode);
  if(gate)this.enterAncient(mode==="abyss");
  if(dest)this.navigate(dest);
  if(mode==="rail")this.rail();
  this.tick(0);
 }
 paintWander217(c,mini){this.wander.paint(c,mini);this.veil.paint(c,mini);}
 blur(){this.keys={};this.drag=null;this.ancient?.blur();this.sea?.blur();this.heaven?.blur();this.extra?.blur();}
 toast(v){
  const el=this.el("msg211");el.textContent=v;el.hidden=false;this.until=this.t+2.45;
 }
 save(){
  // A saved landing is always valid even if that ride was on loan.
  if(!this.origin)this.s.trail.position=point(ground211(this.p.layer,this.p.x,this.p.y,this.scratch));
  this.env.save();this.lastWrite=this.t;
 }
 view(map){
  this.blur();this.map=map;
  this.root.dataset.mode=map?"map":"walk";
  if(map){
   if(!this.origin)this.save();
   this.scale=1;this.layer=this.sel.layer;this.pick(this.sel);
  }else{
   this.layer=this.p.layer;this.origin=false;this.placed=false;this.sync=true;this.hudKey="";this.stamp="";
   this.save();
  }
  this.W=0;this.resize();this.camera(0);
 }
 resize(){
  const W=this.land.clientWidth,H=this.land.clientHeight;
  if(!W||!H||W===this.W&&H===this.H)return;
  this.ratio=Math.min(devicePixelRatio||1,this.lite?1:1.6,2440/W);
  this.W=W;this.H=H;
  this.c.canvas.width=Math.round(W*this.ratio);this.c.canvas.height=Math.round(H*this.ratio);
  this.sync=true;this.placed=false;
  if(this.map)this.fit();
 }
 fit(){
  this.scale=1;this.zoom=Math.min(this.W/1536,this.H/1024);
  this.cx=(1536-this.W/this.zoom)/2;this.cy=(1024-this.H/this.zoom)/2;
  this.placed=false;
 }
 constrain(){
  const dx=1536-this.W/this.zoom,dy=1024-this.H/this.zoom;
  this.cx=dx<0?dx/2:clamp(this.cx,0,dx);this.cy=dy<0?dy/2:clamp(this.cy,0,dy);
  this.placed=false;
 }
 zoomBy(f,x=this.W/2,y=this.H/2){
  if(!this.map){this.fieldZoom=clamp(this.fieldZoom*f,.8,1.38);return;}
  const old=this.zoom;
  this.scale=clamp(this.scale*f,1,3.6);
  this.zoom=Math.min(this.W/1536,this.H/1024)*this.scale;
  this.cx+=x/old-x/this.zoom;this.cy+=y/old-y/this.zoom;this.constrain();
 }
 wire(){
  const c=this.c.canvas;
  const local=e=>{
   const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)/this.zoom+this.cx,y:(e.clientY-r.top)/this.zoom+this.cy};
  };
  c.oncontextmenu=e=>e.preventDefault();
  c.onwheel=e=>{e.preventDefault();this.zoomBy(e.deltaY>0?.85:1/.85,e.offsetX,e.offsetY);};
  c.onpointerdown=e=>{
   if(this.veil.busy)return;
   if(e.button===2){
    if(this.map)this.mark(local(e));else this.stop();
    return;
   }
   if(e.button||this.drag)return;
   c.setPointerCapture(e.pointerId);
   this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:this.cx,cy:this.cy,moved:false};
  };
  c.onpointermove=e=>{
   const d=this.drag;
   if(!d&&!this.map){
    const q=local(e);this.rig.lookAt(q.x-this.p.x,q.y-this.p.y+32);
   }
   if(!this.map||d?.id!==e.pointerId)return;
   const x=e.clientX-d.x,y=e.clientY-d.y;
   if(Math.hypot(x,y)>4)d.moved=true;
   if(d.moved){this.cx=d.cx-x/this.zoom;this.cy=d.cy-y/this.zoom;this.constrain();}
  };
  c.onpointercancel=c.onlostpointercapture=()=>{this.drag=null;};
  c.onpointerup=e=>{
   const d=this.drag;if(d?.id!==e.pointerId)return;
   this.drag=null;if(d.moved)return;
   const q=local(e);
   if(this.veil.hit(q)||this.wander.hit(q))return;
   let choice=null,best=1;
   for(const o of STOPS){
    if(o.layer!==this.layer)continue;
    const u=Math.hypot((q.x-(o.x+o.lx)*.5)/54,(q.y-(o.y+o.ly)*.5)/Math.max(48,Math.abs(o.y-o.ly)*.68));
    if(u<best){best=u;choice=o;}
   }
   if(choice)this.click("pick:"+choice.id);
   else if(this.map)this.mark(q);
   else this.navigate(tag(snap211(this.layer,q.x,q.y)));
  };
 }
 mark(q){
  const m=snap211(this.layer,q.x,q.y);
  this.s.trail.mark=point(m);this.save();this.pick(tag(m));
 }
 pick(o){
  this.sel=o;
  if(this.layer!==o.layer){this.layer=o.layer;this.fit();}
  this.plan=routeRide219(this.mount.id,this.p,o);
  this.placed=false;
  const el=this.el,lock=lock211(this.s,o),heard=recorded(this.s,o);
  const near=this.p.layer===o.layer&&dist211(this.p,o)<34;
  const n=STOPS.filter(k=>recorded(this.s,k)).length;
  el("rCount").textContent=`足迹　${n} / ${STOPS.length}`;
  el("rType").textContent=layers[o.layer]+"　 /　"+o.tag+(lock?"　·　尚未开放":o.id==="mark"||o.id==="odd"||o.id==="veil"||o.id==="omen"?"":heard?"　·　已到访":"　·　未到访");
  el("rTitle").textContent=o.name;el("rText").textContent=lock||o.about;
  showLegs(el("rLegs"),this.p,this.plan,o,near);
  el("rDist").textContent=near?"已在附近":(o.layer!==this.p.layer?"途经云舟　·　":"沿途　")+remaining211(this.plan)+" 步　·　约 "+Math.max(1,Math.round(remaining211(this.plan)/(130*rideSpeed219(this.mount.id,this.mount))))+" 秒";
  for(let j=0;j<2;j++)this.root.querySelector('[data-action="road:layer'+j+'"]').classList.toggle("on",o.layer===j);
  const a=el("rActs");
  a.innerHTML=near&&!lock&&o.id!=="mark"&&o.id!=="veil"&&o.id!=="omen"?btn("use",o.id==="odd"?"调查奇遇　F":o.id==="dock"||o.id==="ship"?"搭乘云舟　F":"进入此地　F","go"):
   btn("go",near?"前往此处　Q":"开始导航　Q","go");
  if(!near&&!lock&&heard&&o.id!=="mark")a.innerHTML+=btn("jump","快速抵达");
  if(o.id==="mark")a.innerHTML+=btn("clear","移除路标");
  const ctx=el("portrait211").getContext("2d");
  const y=clamp((o.y+o.ly)*.5-60,0,894);
  ctx.drawImage(chart211(this.assets,o.layer).img,clamp(o.x-135,0,1266),y,270,130,0,0,540,260);
 }
 navigate(o){
  if(o.id==="odd")this.s.wander217.lead=o.odd+1;
  this.sel=o;
  const path=routeRide219(this.mount.id,this.p,o);
  this.trip={path,step:1,target:o,wait:0};this.placed=false;
  if(this.map)this.view(false);
  this.hudKey="";this.nextMini=0;
 }
 stop(){
  this.trip=null;this.placed=false;this.hudKey="";this.nextMini=0;
 }
 enterHidden232(i){
  const a=legends[i];
  if(!a||this.extra||this.p.layer||dist211(this.p,a)>=31||!(this.s.veil232.seals&1<<i))return;
  this.blur();this.stop();this.veil.i=i;
  this.root.dataset.mode="hidden232";
  this.extra=new Hidden232(this,a.room);
  this.extra.tick(0);this.save();
 }
 leaveHidden232(id){
  if(!(this.extra instanceof Hidden232)||this.extra.id!==id)return;
  this.extra.root.remove();this.extra=null;
  this.view(false);this.camera(0);this.save();
  const i=this.veil.i;
  if(!need232(this.s,i))this.veil.show("pledge");
  else this.toast("返回"+legends[i].name+"　·　"+need232(this.s,i));
 }
 enterSky(mode){
  this.blur();this.stop();this.origin=false;this.map=false;
  const o=ports.heaven;
  this.p.x=o.x;this.p.y=o.y;this.layer=this.p.layer=o.layer;
  this.s.trail.visited|=1<<o.index;
  this.heaven=new IsleWalk(this,mode);
  if(mode==="walk"&&this.s.wild230.inside)this.skyExtra("wild");
  else if(mode==="walk"&&this.s.snow222.inside)this.skyExtra("snow");
  else if(mode==="walk"&&this.s.garden221.inside)this.skyExtra("home");
  else this.s.wild230.inside=this.s.hamlet230.inside=this.s.snow222.inside=this.s.garden221.inside=this.s.den222.inside=false;
  this.save();
 }
 enterVault(i){
  this.blur();this.stop();this.oldMount=this.s.sea.ride;
  this.heaven=new IsleWalk(this,"vault"+i);this.save();
 }
 skyExtra(id){
  if(!this.heaven||this.heaven.vault||this.extra||!["home","hunt","snow","den","frost","wild","hamlet"].includes(id))return;
  this.blur();
  const task=prepareRegion(this.assets,id);
  if(task){
   const source=this.heaven, serial=this.pendingGate={};
   source.say("正在载入目的地…");
   task.then(()=>{
    if(this.pendingGate===serial&&source===this.heaven&&this.root.isConnected)this.skyExtra(id);
   },()=>source.say("目的地载入失败，请联网重试"));
   return;
  }
  this.pendingGate=null;
  if(id==="hamlet"){this.s.hamlet230.inside=true;id="home";}
  if(id==="den"){this.s.den222.inside=true;id="home";}
  this.root.dataset.mode=id==="frost"?"snow":id;
  this.extra=id==="wild"?new Wild230(this):id==="home"?new Eden(this):id==="hunt"?new WyrmHunt(this):new SnowWalk(this);
  if(id==="frost")return this.frostGate(true);
  this.save();this.extra.tick(0);
 }
 frostGate(practice=false){
  if(!(this.extra instanceof SnowWalk))return;
  this.blur();this.winter=this.extra;this.root.dataset.mode="frost";
  this.extra=new FrostHunt(this,practice);
  this.save();this.extra.tick(0);
 }
 leaveExtra(){
  if(!this.extra)return;
  this.blur();this.extra.root.remove();this.extra=null;
  if(this.winter){
   this.extra=this.winter;this.winter=null;this.root.dataset.mode="snow";
   this.extra.returnHunt();this.extra.tick(0);this.save();return;
  }
  this.s.wild230.inside=this.s.hamlet230.inside=this.s.snow222.inside=this.s.garden221.inside=this.s.den222.inside=false;this.root.dataset.mode="air";
  const w=this.heaven;w.mount.id=-2;
  stepRide219(w.mount,w.p,0,this.s.sea.ride);w.bond();w.lastHUD="";w.hud();
  this.save();this.env.sound("bellStep");
 }
 leaveSky(){
  this.s.wild230.inside=this.s.hamlet230.inside=this.s.snow222.inside=this.s.garden221.inside=this.s.den222.inside=false;
  if(this.heaven?.vault){
   this.blur();this.heaven.root.remove();this.heaven=null;this.s.sea.ride=this.oldMount;
   if(this.sea){this.root.dataset.mode="sea";this.sea.hud();}
   else this.view(false);
   this.save();this.env.sound("bellStep");return;
  }
  this.blur();this.heaven.root.remove();this.heaven=null;
  this.sel=ports.heaven;this.s.isles.inside=false;
  this.s.sea.ride=this.s.isles.oldRide;clearTrial219(this.s);
  stepRide219(this.mount,this.p,0,this.s.sea.ride);bondRide221(this.mount,this.s);
  this.view(false);this.camera(0);this.save();this.env.sound("bellStep");
 }
 enterSea(mode){
  this.blur();this.stop();this.origin=false;this.map=false;
  const o=ports.coast;
  this.p.x=o.x;this.p.y=o.y;this.layer=this.p.layer=o.layer;
  this.s.trail.visited|=1<<o.index;
  this.sea=new SeaWalk(this,mode);this.save();
 }
 leaveSea(){
  const bay=this.s.sea.bay;
  this.blur();this.sea?.root.remove();this.sea=null;
  clearTrial219(this.s);
  stepRide219(this.mount,this.p,0,this.s.sea.ride);bondRide221(this.mount,this.s);
  this.sel=ports.coast;this.s.sea.inside=this.s.sea.bay=false;
  this.env.sound("bellStep");
  if(bay)return this.env.back(false);
  this.view(false);this.camera(0);
 }
 enterAncient(boss=false){
  this.blur();this.stop();this.origin=false;this.map=false;
  const o=ports.ancient;
  this.p.x=o.x;this.p.y=o.y;this.layer=this.p.layer=o.layer;
  this.s.trail.visited|=1<<o.index;
  this.ancient=new AncientWalk(this,boss);
  this.save();
 }
 leaveAncient(){
  this.ancient?.root.remove();this.ancient=null;
  this.sel=ports.ancient;this.s.ancient.inside=this.s.ancient.hollow=false;
  this.view(false);this.camera(0);this.env.sound("bellStep");
 }
 enter(o){
  if(!Number.isInteger(o?.index)||o.layer!==this.p.layer||dist211(this.p,o)>=34)return;
  const lock=lock211(this.s,o);if(lock)return this.toast(lock);
  this.stop();this.mount.flight=this.mount.jump=0;this.p.x=o.x;this.p.y=o.y;
  this.s.trail.visited|=1<<o.index;
  if(o.id==="dock"||o.id==="ship"){
   this.navigate(o.id==="dock"?ports.ship:ports.dock);return;
  }
  if(o.id==="heaven")return this.enterSky("gate");
  if(o.id==="coast")return this.enterSea("coast");
  if(o.id==="ancient")return this.enterAncient();
  this.env.enter(o);
 }
 rail(){
  if(this.extra||this.ancient||this.sea||this.heaven||this.veil.busy||this.wander.mode)return;
  this.blur();this.stop();this.root.dataset.mode="rail";
  this.extra=new Rail240(this);
 }
 click(key){
  if(key==="rail")return this.rail();
  if(this.extra)return key.startsWith("extra:")&&this.extra.click(key.slice(6));
  if(this.heaven)return key.startsWith("air:")&&this.heaven.click(key.slice(4));
  if(key==="skyChart")return this.s.isles.visited?this.enterSky("chart"):this.navigate(ports.heaven);
  if(this.sea)return key.startsWith("sea:")&&this.sea.click(key.slice(4));
  if(this.ancient)return key.startsWith("ant:")&&this.ancient.click(key.slice(4));
  const [cmd,id]=key.split(":");
  if(cmd==="veil"&&!this.wander.mode)return this.veil.click(key.slice(5));
  if(this.veil.busy)return;
  if(cmd==="tale")return this.wander.click(id);
  if(this.wander.mode)return;
  switch(cmd){
   case "ride":{
    if(!this.s.sea)return;
    if(this.map)this.view(false);
    const m=this.mount;
    this.toast(cycle219(this.s));this.env.sound("bellStep");
    stepRide219(m,this.p,0,this.s.sea.ride);bondRide221(m,this.s);
    if(m.id!==0&&m.id!==2)leap219(m,this.p,0,0,this.scratch,true);
    if(this.trip)this.navigate(this.trip.target);
    this.hudKey="";this.placed=false;this.save();return;
   }
   case "walk":return this.view(false);
   case "map":this.sel=this.trip?.target||nearestStop(this.p);return this.view(true);
   case "exit":return this.origin?this.env.back():this.view(false);
   case "back":case "local":return this.env.back(cmd==="local");
   case "layer0":case "layer1":{
    const n=+cmd.at(-1);
    this.pick(n===this.p.layer?nearestStop(this.p):ports[n?"zone7":"zone0"]);this.fit();return;
   }
   case "locate":this.pick(nearestStop(this.p));this.fit();return;
   case "fit":return this.fit();
   case "more":return this.zoomBy(1.36);
   case "less":return this.zoomBy(1/1.36);
   case "clear":this.s.trail.mark=null;this.save();this.pick(nearestStop(this.p));return;
   case "pin":if(this.s.trail.mark){this.pick(tag(this.s.trail.mark));this.fit();}else this.toast("右键点击地图，在道路上立一个路标");return;
   case "pick":{
    const o=ports[id];if(!o)return;
    if(this.map)return this.pick(o);
    if(o.layer===this.p.layer&&dist211(o,this.p)<34)return this.enter(o);
    return this.navigate(o);
   }
   case "use":{
    const spirit=!this.map&&this.veil.near();
    if(spirit&&!this.trip)return this.veil.use(spirit);
    const gate=!this.map&&hiddenGate(this.p);
    if(gate)return this.enterVault(gate.i);
    const event=this.map?this.wander.all[this.sel?.odd]:this.wander.near();
    if(event)return this.wander.visit(event);
    return this.enter(this.map?this.sel:nearestStop(this.p,34));
   }
   case "jump":{
    const o=this.sel;
    if(o.id==="mark"||lock211(this.s,o)||!recorded(this.s,o))return;
    this.stop();this.mount.flight=this.mount.jump=0;this.p.x=o.x;this.p.y=o.y;this.p.layer=o.layer;
    this.view(false);this.env.sound("bellStep");return;
   }
   case "go":return this.navigate(this.sel);
   case "cancel":this.stop();return;
  }
 }
 key(k,repeat){
  if(this.extra)return this.extra.key(k,repeat);
  if(this.heaven)return this.heaven.key(k,repeat);
  if(this.sea)return this.sea.key(k,repeat);
  if(this.ancient)return this.ancient.key(k,repeat);
  if(this.wander.mode){if(!repeat)this.wander.key(k);return;}
  if(this.veil.busy){if(!repeat)this.veil.key(k);return;}
  if(k==="KeyT"){if(!repeat)this.rail();return;}
  if(k==="KeyH"){if(!repeat)this.veil.show();return;}
  if(k==="KeyG"){if(!repeat)this.wander.book();return;}
  this.keys[k]=true;
  if(repeat)return;
  if(k==="KeyB")return this.click("ride");
  if(k==="Space"&&!this.map&&this.mount.id===1){
   const v=this.keys;
   const dx=+(!!(v.KeyD||v.ArrowRight))-(!!(v.KeyA||v.ArrowLeft));
   const dy=+(!!(v.KeyS||v.ArrowDown))-(!!(v.KeyW||v.ArrowUp));
   if(leap219(this.mount,this.p,dx,dy,this.scratch)){this.stop();this.env.sound("bellStep");}
   return;
  }
  if(k==="KeyM")return this.click(this.map?"exit":"map");
  if(k==="Escape"){
   if(this.map)return this.click("exit");
   if(this.trip)return this.stop();
   return this.env.back();
  }
  if(k==="KeyP")return this.navigate(ports.room);
  if(this.map){
   if(k==="KeyQ"||k==="Enter")return this.navigate(this.sel);
   if(k==="KeyF"||k==="KeyE")return this.click("use");
   if(k==="Tab")return this.click("layer"+(1-this.layer));
   if(k==="Equal"||k==="Minus")return this.zoomBy(k==="Equal"?1.35:1/1.35);
   if(k==="Space")return this.view(false);
  }else{
   if(k==="KeyF"||k==="KeyE"||k==="Enter")return this.click("use");
   if(k==="KeyQ")return this.trip?this.stop():this.navigate(this.sel);
  }
 }
 camera(dt){
  const p=this.p;
  if(!this.map){
   const cast=this.veil.cast;
   const focus=cast&&!this.lite?Math.sin(Math.PI*cast.age/cast.duration)**2:0;
   const last=this.zoom;
   this.zoom=Math.max(this.W/740,this.H/490)*this.fieldZoom*(1+.47*focus);
   if(this.zoom!==last&&last>0){
    this.cx+=(1/last-1/this.zoom)*this.W*.5;
    this.cy+=(1/last-1/this.zoom)*this.H*.55;
   }
   const a=this.sync?1:1-Math.exp(-dt*11);
   const oldX=this.cx,oldY=this.cy,oldZ=this.lastZ;
   this.cx=(this.cx||0)*(1-a)+(p.x-this.W/this.zoom*.5)*a;
   this.cy=(this.cy||0)*(1-a)+(p.y-this.H/this.zoom*.55)*a;
   if(this.sync){
    this.cub.x=p.x-p.face*30;this.cub.y=p.y+7;this.sync=false;
   }
   const stable=this.placed&&!this.sync&&this.zoom===oldZ;
   this.constrain();this.lastZ=this.zoom;
   this.placed=stable&&Math.abs(this.cx-oldX)<.0001&&Math.abs(this.cy-oldY)<.0001;
  }
  if(!this.placed){
   const mark=this.map?this.sel:this.trip?.target;
   for(const o of STOPS){
    const b=this.buttons[o.index];
    const x=(o.lx-this.cx)*this.zoom,y=(o.ly-this.cy)*this.zoom;
    const inside=x>48&&x<this.W-48&&y>16&&y<this.H-16;
    const behindHud=!this.map&&(!!this.veil.cast||(y<178&&x<Math.min(288,.27*this.W)+76)||
     (y<86&&x>this.W-665)||(y>this.H-86&&x<390)||(y>this.H-136&&x<225)||
     (this.mount.id>=0&&Math.abs(o.lx-p.x)<91&&o.ly>p.y-158&&o.ly<p.y+10)||
     (y>this.H-48-Math.min(175,Math.max(100,this.W*.1))&&x>this.W-Math.min(254,Math.max(150,this.W*.15))-75)||
     (Math.abs(x-this.W/2)<160&&y>this.H*.88-70));
    const visible=o.layer===this.layer&&inside&&!behindHud;
    if(!visible){if(!b.hidden)b.hidden=true;continue;}
    if(b.hidden)b.hidden=false;
    const cls="pin211"+(o===mark?" sel":"")+(lock211(this.s,o)?" locked":recorded(this.s,o)?" seen":"");
    if(b.className!==cls)b.className=cls;
    const pos="translate("+Math.round(x)+"px,"+Math.round(y)+"px) translate(-50%,-50%)";
    if(b.style.transform!==pos)b.style.transform=pos;
   }
   this.placed=true;
  }
  if(this.map)return;
  const trip=this.trip,spirit=this.veil.near(),event=spirit||hiddenGate(p)||this.wander.near(),near=nearestStop(p,34),target=trip?.target;
  const distance=trip?Math.max(0,remaining211(trip.path,trip.step,p)-Math.floor(trip.wait)):0;
  const clock=minutes21(this.s);
  if(this.stamp!==clock){
   this.stamp=clock;
   this.el("rTime").textContent=stamp21(this.s)+"　"+pad(Math.floor(clock/60))+":"+pad(clock%60);
  }
  const code=(spirit?70+(spirit.beast??5):event?30+event.index:near?.index??-1)+this.layer*100+(trip?1000:0);
  if(code!==this.hudKey){
   this.hudKey=code;
   this.el("rName").textContent=target?target.name:event?.name||near?.name||layers[this.layer];
   const ride=this.s.sea?.ride??-1;
   this.root.querySelector(".rRide").textContent=rideName219(this.s)+"　B";
   this.el("legend211").textContent=ride===1&&!trip?"WASD 疾驰　·　Shift 加速　·　空格飞跃":ride>=0&&!trip?"WASD 骑行　·　Shift 加速　·　B 更换 / 下骑":trip?"Q 停止导航　·　方向键接手　·　Shift 加速":"WASD 行走　·　Shift 跑步　·　点击地面前往";
   this.use.hidden=(!near&&!event)||!!trip||!!this.veil.cast;
   if(spirit&&!trip)this.use.textContent="F　"+this.veil.useLabel(spirit);
   else if(event&&!trip)this.use.textContent="F　调查 · "+event.name;
   else if(near&&!trip){
    const lock=lock211(this.s,near);
    this.use.textContent=lock||("F　"+(near.id==="ship"||near.id==="dock"?"搭乘云舟":"进入"+near.name));
    if(!lock&&!recorded(this.s,near)&&near.index>=13){
     this.s.trail.visited|=1<<near.index;this.placed=false;this.save();
    }
   }
   this.lastDistance=-1;
  }
  if(this.lastDistance!==distance){
   this.lastDistance=distance;
   this.el("rNav").textContent=trip?(target.layer!==p.layer?"经云舟　":"沿金线　")+"还剩 "+distance+" 步":
    event?event.hint:near?near.about:layers[this.layer]+"　·　按 P 导航回家";
  }
 }
 step(h){
  this.veil.step(h);
  const k=this.keys,p=this.p,cub=this.cub;
  const x=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
  const y=+(!!(k.KeyS||k.ArrowDown))-(!!(k.KeyW||k.ArrowUp));
  const run=k.ShiftLeft||k.ShiftRight,ox=p.x,oy=p.y,layer=p.layer;
  const m=this.mount,id=this.s.sea?.ride??-1,speed=rideSpeed219(id,m);
  if(m.id!==id){stepRide219(m,p,0,id);bondRide221(m,this.s);}
  if(m.flight>0){
   advanceLeap219(m,p,h);
  }else if(x||y){
   if(this.trip)this.stop();
   const a=h*speed*(run?172:98)/Math.hypot(x,y);
   const q=moveRide219(m,p,p.x+x*a,p.y+y*a,id,this.scratch);
   p.x=q.x;p.y=q.y;
  }else if(this.trip){
   const trip=this.trip;
   const flag=follow211(p,trip,h*speed*(run?190:130));
   if(p.layer!==layer){
    this.layer=p.layer;this.sync=true;this.nextMini=0;
    this.s.trail.visited|=(1<<ports.ship.index)|(1<<ports.dock.index);
   }
   if(flag==="done"){
    this.stop();
    this.env.sound("bellStep");
    this.toast(lock211(this.s,trip.target)||"已抵达 · "+trip.target.name);
    this.save();
   }
  }
  if(layer!==p.layer){
   resetTravel(p);this.rig.reset();
   cub.x=p.x-37*p.face;cub.y=p.y+7;
  }
  if(stepTravel(p,layer===p.layer?p.x-ox:0,layer===p.layer?p.y-oy:0,h,130,this.look.scale,2.2)){
   const f=this.traces[this.traceIndex++%10];f.t=this.t;f.x=p.x;f.y=p.y;f.layer=p.layer;
  }
  const cx=p.x-37*p.face-cub.x,cy=p.y+(Math.abs(cub.x-p.x)<28?-23:7)-cub.y;
  cub.run=cx*cx+cy*cy>12;
  const u=1-Math.exp(-h*6.6);cub.x+=cx*u;cub.y+=cy*u;
  cub.phase=((cub.phase||0)+Math.hypot(cx,cy)*u/33)%1;
  stepRide219(m,p,h,id,run);
  this.rig.update(p,h,this.look.appearance,true,cub.x<p.x?-1:1,false,this.sky);
  this.interest217=findInterest217(this.wander.all,p);
  roadAlly(this,h);
  onRoad(this,h,layer===p.layer?Math.hypot(p.x-ox,p.y-oy):0);
  this.s.cottage.offset+=h;
 }
 tick(dt){
  if(this.extra)return this.extra.tick(dt);
  if(this.heaven)return this.heaven.tick(dt);
  if(this.sea)return this.sea.tick(dt);
  if(this.ancient)return this.ancient.tick(dt);
  this.t+=dt;this.sky=weatherAt(this.s);
  if(this.veil.mode){this.veil.paintPage();return;}
  if(!this.map&&!this.wander.mode){
   this.acc+=Math.min(MAX_FRAME_DT,dt);
   while(this.acc>=FIXED_DT){this.step(FIXED_DT);this.acc-=FIXED_DT;}
   if(this.t-this.lastWrite>4)this.save();
  }
  this.wander.update();
  this.resize();
  this.camera(dt);
  if(this.until&&this.t>=this.until){this.el("msg211").hidden=true;this.until=0;}
  paint211(this);
 }
}
