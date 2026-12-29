import {syncCompany220,paintCompany220,paintMoment220,stepCompany220,talk220,mateHint220} from "./homeCompany220.js";
import {refreshPark,tickPark,toss218,syncVisitor} from "./homePark218.js";
import {welcomeGuest} from "./homeNest218.js";
import {PetLodge} from "./homeCare218.js";
import {gripKeys,wireGrip,previewGrip,cancelGrip} from "./homeGrip218.js";
import {drawSpirit} from "./spiritArt217.js";
import {visitSpirit} from "./spiritAI217.js";
import {LandscapeEditor} from "./homeYard21.js";
import {MeadowBook,animals,herdTick} from "./homeRanch21.js";
import {stageNames,growth,yield21,cropSeason,names21} from "./homestead21.js";
import {prepareVariants} from "./harvest.js";
import {sleep21,season21,hour21,stamp21} from "./calendar21.js";
import { DecorStudio, Loft } from "./decorStudio.js";
import { chamber, furnishedRoom } from "./decor.js";
import { stageProps, loftSheet } from "./decorArt.js";
import { houseRooms, locations, makeSites, walkable, proximity, nearby, atPoint, route } from "./estateMap.js";
import { Fireside, EstateCub } from "./estateLife.js";
import { bakeHearth, paintRest, paintFriend, fitRestLook } from "./estateLifeArt.js";
import { landscape } from "./estateArt.js";
import { Fieldwork, drawOrders } from "./fieldwork.js";
import { propIcon } from "./estateAtlas.js";
import { prepareHarvest, cropIcon } from "./harvest.js";
import { prepareBotany } from "./homeBotany2.js";
import { Archive, current, visitTask, visitExtra } from "./homeVisits2.js";
import { FIELD_CROPS as CROPS, cottageAction } from "./cottage.js";
import { flowers, terraceAction, terraceMailReady, terracePage, terraceDeadline, tickTerrace } from "./terrace.js";
import { lifeIcon, prepareLife } from "./lifeArt.js";
import { resetTravel, stepTravel, behindLumi } from "./motion.js";
import {visitors,guestTick,busy} from "./homeGuests21.js";
import { Room, roomReady } from "./room.js";
import { Hearth, hearthHtml } from "./hearth.js";
import { FIXED_DT, MAX_FRAME_DT } from "./perf.js";
import { weatherAt } from "./weather.js";
import { sound } from "./audio.js";
import { drawFestivalLamp } from "./lantern.js";

const movements=new Set(["KeyA","KeyD","KeyW","KeyS","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","ShiftLeft","ShiftRight"]);
const indoor=a=>a==="park"||a==="yard"||furnishedRoom(a);
const texts={
  "use:harp":"琴弦在风里轻轻颤了一下。",
  "use:pond":"水面映出了两个月亮。",
  "use:shelf":"上次读到……小星龙第一次飞过山顶。",
  "pet:fox":"柚灯用蓬松的大尾巴扫过了你的手心。",
  "pet:cat":"泡芙贴着露弥的小腿蹭了蹭。",
  visit:"「明天一起去海湾看日出吧！」",
};
export const estateHtml=`<section id="estate" aria-label="家园探索">
  <canvas id="estate-view" aria-label="用方向键移动，靠近按 E 互动，或点击目的地"></canvas>
  <div class="estate-signs"></div>
  <div class="estate-caption"><span></span><div><strong></strong><small></small></div></div>
  <aside class="estate-utils">
    <span class="estate-gold"><i data-i="0"></i><b></b></span>
    <button data-action="home:lights" title="切换室内灯光">熄灯</button>
    <button data-action="home:dawn" hidden>睡到明早</button>
    <button data-action="home:decorate">${propIcon("desk")}布置</button>
    <button data-action="photo" title="拍照 · Z">${lifeIcon("camera")}拍照</button>
    <button data-action="home:map" title="查看世界地图 · M">世界地图 <kbd>M</kbd></button>
    <button data-action="home:leave" title="返回铃谷原野">‹　离开</button>
  </aside>
  <div class="seed-case" hidden></div>
  <div class="seed-picker" hidden></div>
  <div class="estate-help"><kbd>WASD</kbd> 移动　<kbd>Shift</kbd> 跑步　<kbd>E</kbd> 互动
    <div class="field-hint" hidden></div></div>
  <button class="estate-use" data-action="home:use" hidden></button>
  <div class="estate-note" hidden role="status"></div>
  <div id="estate-sheet" hidden></div>
</section>`;
function source(key) {
  return key==="mail" || key==="wild" ? "flowers" : key==="market" ? "farm" : "room";
}

export class Estate {
  constructor(root,s,assets,low,reduced,commit,entry,leave) {
    this.el=root.querySelector("#estate");
    this.find=sel=>this.el.querySelector(sel);
    this.canvas=this.find("canvas");
    this.signs=this.find(".estate-signs");
    this.tip=this.find(".estate-note");
    this.prompt=this.find(".estate-use");
    this.seedInfo=this.find(".seed-case");
    this.picker=this.find(".seed-picker");
    this.host=this.find("#estate-sheet");
    this.leave=leave;
    this.assets=assets;
    this.s=s;
    this.low=low;
    this.reduced=reduced;
    this.commit=commit;
    this.room=new Room(this.canvas,s,assets,low,reduced);
    this.c=this.room.ctx;
    this.p=this.room.player;
    this.acc=this.t=0;
    this.seed=entry?.seed??0;
    this.dim=entry?.dim??s.cottage.acre.lightsOff;
    this.fx=new Fieldwork(low,reduced);
    this.lounge=new Fireside();
    this.careRewards={};
    bakeHearth();
    this.orders=[];
    this.workHint=this.find(".field-hint");
    this.keys={};
    this.path=[];
    this.canvas.onclick=e=>this.pick(e);
    this.canvas.onpointermove=e=>{
      if(this.sheet || !this.picker.hidden) return;
      const o=this.hit(e.offsetX/this.scale+this.camX,e.offsetY/this.scale+this.camY);
      this.hover=this.area==="room"||o?.solid===1?o:null;
      this.canvas.style.cursor=o?"pointer":"";
    };
    this.canvas.onpointerleave=()=>{this.hover=null;this.canvas.style.cursor="";};
    this.canvas.onwheel=e=>{
      if(this.sheet||indoor(this.area)||!e.deltaY) return;
      e.preventDefault();
      const n=this.seeds.length;
      this.choose((this.choice+Math.sign(e.deltaY)+n)%n);
    };
    wireGrip(this);
    prepareHarvest();
    prepareBotany();
    const area=entry?.area || (Object.hasOwn(locations,entry)?entry:source(entry));
    this.enter(area,entry);
    const sheet=entry?.sheet || (typeof entry==="string" && entry!==area?entry:null);
    if(sheet) this.open(sheet);
  }
  get choice(){return this.area==="farm"?this.seed:this.s.life.terrace.chosenFlower;}
  ticket() {
    return {area:this.area,parkFrom:this.parkFrom,careId:this.careId,x:this.p.x,y:this.p.y,face:this.p.face,seed:this.seed,dim:this.dim,sheet:this.sheet?.tab};
  }
  stop() {
    this.clearOrders();
    this.halt();
  }
  clearOrders() {
    if(this.orders.length) {
      this.orders.length=0;
      this.hint();
    }
    this.rest=0;
    this.intent=null;
  }
  halt() {
    this.keys={};
    this.path.length=0;
    this.target=null;
    this.p.vx=this.p.vy=0;
  }
  enter(area,from) {
    this.stop();
    this.stand();
    this.lounge.retreat=0;
    this.line=this.lastCatch=null;
    this.playAt=-10;
    this.area=area;
    cancelGrip(this);
    this.pack218=this.nests218=this.sorted218=this.visiting218=this.ball218=null;
    if(area==="park"){
      this.parkFrom=from?.parkFrom==="yard"||from==="yard"?"yard":"room";
      this.careId=from?.careId??(this.s.spirits.active<0?0:this.s.spirits.active);
    }
    this.herd=null;
    this.greeting=null;
    this.animal=null;
    this.scenery=null;
    for(const id of ["ranch21","yard21","lawn21","crops21"])prepareLife(id);
    this.el.dataset.area=area;
    this.picker.hidden=true;
    this.near=null;
    this.tip.hidden=true;
    this.until=0;
    this.hover=null;
    this.canvas.style.cursor="";
    this.fx.clear();
    this.hint();
    this.list=makeSites(area,this.s);
    const loc=locations[area];
    const door=this.list.find(o=>o.id==="to:"+from||o.id==="gate:"+from||from==="park"&&o.id==="refuge");
    this.p.x=from?.x??door?.ax??loc.spawn[0];
    this.p.y=from?.y??door?.ay??loc.spawn[1];
    this.p.face=from?.face || (this.p.x>500?-1:1);
    resetTravel(this.p);
    this.room.opts.face=this.p.face;
    this.lampOffset=this.p.face*52;
    this.room.opts.scale=area==="farm"?.79:.89;
    this.room.rig.reset();
    this.room.rig.update(this.p,FIXED_DT,this.room.opts.appearance);
    this.find('[data-action="home:leave"]').title=area==="park"?"返回"+locations[this.parkFrom].title:"返回铃谷原野";
    this.find(".estate-caption strong").textContent=loc.title;
    this.find(".estate-caption span").innerHTML=propIcon(area==="park"?"nest":area==="farm"?"basket":area==="flowers"?"bush":"closet");
    const builder=this.find('[data-action="home:decorate"]');
    builder.hidden=!indoor(area)||area==="park";
    builder.innerHTML=propIcon(area==="yard"?"bush":"desk")+(area==="yard"?"造景":"布置");
    this.find('[data-action="home:lights"]').hidden=!furnishedRoom(area);
    if(furnishedRoom(area))loftSheet();
    this.seeds=area==="farm"?CROPS:flowers;
    this.seedInfo.hidden=indoor(area);
    this.elapsed=1;
    this.refresh();
    this.spirit=null;
    this.cub=this.s.nian?.wins&&(area==="room"||this.s.nian.follow)?new EstateCub(this):null;
    this.resize(true);
    this.updateInfo();
    if(!this.reduced) this.canvas.animate([{opacity:.28},{opacity:1}],{duration:300,easing:"ease-out"});
  }
  refresh() {
    this.sky=weatherAt(this.s);
    this.letter=terraceMailReady(this.s);
    this.find(".estate-gold b").textContent=this.s.coins;
    this.dayLabel();
    this.find('[data-action="home:lights"]').textContent=this.dim?"亮灯":"熄灯";
    if(this.area==="farm")prepareVariants(this.s.cottage.plots);
    if(this.area==="yard")this.scenery=this.s.cottage.acre.tiles.filter(a=>a.type).sort((a,b)=>a.index-b.index);
    if(this.area==="pasture"){
      const next=animals(this);
      this.herd=next.map(a=>this.herd?.find(b=>b.i===a.i)||a);
      for(const a of this.herd)a.name=a.pet.name;
    }
    this.list=makeSites(this.area,this.s);
    this.futon=this.list.find(o=>o.id==="rest:mat");
    this.props=furnishedRoom(this.area)?stageProps(this.s,this.area):null;
    this.visitor218=null;
    if(this.area==="park"){
      refreshPark(this);
      this.list.find(o=>o.id==="returnPark").name="返回"+locations[this.parkFrom].title;
      if(this.visiting218)this.list.push(this.visiting218);
    }
    this.labels=[];
    this.signs.innerHTML="";
    syncCompany220(this,true);
    visitors(this);
    if(furnishedRoom(this.area))this.poseArt=fitRestLook(this.assets?.hearthPose,this.s.life.outfit);
    for(const o of this.list) if(o.tag) {
      const b=document.createElement("button");
      b.dataset.action="home:walk:"+o.id;
      b.textContent=o.name;
      b.dataset.kind=o.id==="stairs"?"loft":o.id.startsWith("to:")||o.id.startsWith("gate:")||o.id==="refuge"||o.id==="returnPark"?"door":"place";
      if(o.id==="mail" && this.letter) b.classList.add("new");
      this.signs.append(b);
      this.labels.push({o,b});
    }
    syncVisitor(this);
    if(!indoor(this.area)) this.seedBar();
    this.sheet?.refresh();
    this.near=null;
    this.positionSigns();
  }
  dayLabel(){
    this.sky=weatherAt(this.s);
    this.hour=hour21(this.s);
    const season=season21(this.s);
    if(this.season!==season&&this.area==="farm"&&!this.picker.hidden)this.seedBar();
    this.season=season;
    this.find(".estate-caption small").textContent=stamp21(this.s)+" · "+this.hour+" 时 · "+this.sky.weatherName;
  }
  lights(){
    this.dim=this.s.cottage.acre.lightsOff=!this.dim;
    this.find('[data-action="home:lights"]').textContent=this.dim?"亮灯":"熄灯";
    this.commit();
  }
  open(tab) {
    this.stand();
    this.stop();
    this.tip.hidden=this.picker.hidden=true;
    this.host.hidden=false;
    this.host.innerHTML=hearthHtml;
    this.el.classList.add("in-facility");
    cancelGrip(this);
    if(tab==="parkCare"){
      this.room.dim=this.dim;
      this.sheet=new PetLodge(this);
      return;
    }
    if(tab==="barn"||tab==="fair"||tab==="grounds"){
      this.room.dim=this.dim;
      this.sheet=tab==="grounds"?new LandscapeEditor(this):new MeadowBook(this,tab);
      return;
    }
    if(tab==="bath"||/^arm:[0-2]$|^ledger:(stock|fish|relics)$/.test(tab)){
      this.room.dim=this.dim;
      this.sheet=new Archive(this,tab);
      return;
    }
    if(tab==="decor"||tab==="stairs"){
      this.room.dim=this.dim;
      this.sheet=tab==="decor"?new DecorStudio(this):new Loft(this);
      return;
    }
    this.sheet=new Hearth(this.host,this.s,this.assets,this.low,this.reduced,this.commit,tab);
    this.sheet.room.dim=this.dim;
  }
  back() {
    if(this.line){this.line=null;return this.say("收起了鱼竿");}
    if(this.orders.length) {
      this.stop();
      return this.say("已取消剩余农活");
    }
    if (!this.picker.hidden) return this.toggleSeeds();
    if(this.lounge.prop) return this.stand();
    if(!this.sheet && this.area!=="room"&&houseRooms.includes(this.area))return this.enter("room",this.area);
    if(!this.sheet&&this.area==="park")return this.enter(this.parkFrom,"park");
    if(!this.sheet) return this.leave();
    this.dim=this.sheet.room.dim;
    this.sheet.destroy?.();
    this.sheet=null;
    this.host.hidden=true;
    this.host.innerHTML="";
    this.el.classList.remove("in-facility");
    this.refresh();
    if(!walkable(this.area,this.list,this.p.x,this.p.y)) {
      [this.p.x,this.p.y]=locations[this.area].spawn;
    }
    this.near=null;
    this.updateInfo();
  }
  say(message) {
    if(this.sheet) return this.sheet.say(message);
    this.tip.textContent=message;
    this.tip.hidden=false;
    this.until=this.t+2.45;
  }
  terrace(cmd) {this.sheet?.terrace?.(cmd);}
  act(id) {
    if(id==="back") return this.back();
    if(this.sheet) return this.sheet.act(id);
    if(id==="leave"&&this.area==="park")return this.back();
    if(id==="leave"||id==="map"){
      this.stop();
      this.line=null;
      return id==="map"?this.leave("map"):this.leave();
    }
    if(id==="lights"&&furnishedRoom(this.area))return this.lights();
    if(id==="dawn"&&this.lounge.pose==="sleep"){
      sleep21(this.s);this.stand();this.dayLabel();syncVisitor(this);syncCompany220(this);this.commit();
      this.say("清晨七点 · 窗外的小鸟把你叫醒了。");
      return;
    }
    if(id==="decorate"&&this.area==="yard")return this.open("grounds");
    if(id==="decorate" && furnishedRoom(this.area)) return this.open("decor");
    if(id.startsWith("walk:")) return this.go(this.list.find(o=>o.id===id.slice(5)));
    if(id==="use" && !this.picker.hidden) return this.toggleSeeds();
    if(id==="use") return this.interact();
    if(id==="seeds") return this.toggleSeeds();
    if(id.startsWith("choose:")) this.choose(Number(id.slice(7)));
  }
  key(k) {
    if(!this.sheet&&gripKeys(this,k))return;
    if(k==="KeyQ"&&!this.sheet&&this.area==="park")return toss218(this,this.aim218?.x,this.aim218?.y);
    this.hover=null;
    if(this.sheet?.bath) return this.sheet.key(k);
    if(k==="Escape") return this.back();
    if(this.sheet) return this.sheet.key?.(k);
    if(k==="KeyM") return this.act("map");
    if(k==="KeyT" && this.lounge.prop) return this.lounge.drink();
    if(k==="KeyQ" && !indoor(this.area)) return this.toggleSeeds();
    if(/^Digit[1-9]$/.test(k)) return this.choose(Number(k.at(-1))-1);
    if(!this.picker.hidden) {this.toggleSeeds();if(!movements.has(k))return;}
    if(movements.has(k)) {
      this.line=null;
      if(!k.startsWith("Shift"))this.stand();
      this.keys[k]=true;
      if(!k.startsWith("Shift")) {this.clearOrders();this.target=null;this.path.length=0;}
    }
    if(["KeyE","KeyF","Space","Enter"].includes(k)) this.interact();
  }
  stand() {
    if(!this.lounge.prop)return;
    this.lounge.leave();
    this.el.dataset.posture="";
    this.signs.hidden=false;
    this.tip.hidden=true;
    this.until=0;
    this.pan(true);
    this.updateInfo();
  }
  interact() {
    if(this.lounge.prop){
      if(this.lounge.pose==="sleep"||this.lounge.tea)return this.stand();
      this.lounge.drink();
      this.updateInfo();
      return;
    }
    if(this.orders.length) this.stop();
    this.use(this.closest());
  }
  hit(x,y){return this.pack218&&(atPoint(this.pack218,x,y)||atPoint(this.nests218,x,y))||this.herd&&atPoint(this.herd,x,y)||atPoint(this.list,x,y);}
  closest(){
    const one=nearby(this.list,this.p,this.near);
    const b=this.pack218?(nearby(this.pack218,this.p,this.near)||nearby(this.nests218,this.p,this.near)):this.herd&&nearby(this.herd,this.p,this.near);
    if(!b)return one;
    return !one||proximity(b,this.p.x,this.p.y)<proximity(one,this.p.x,this.p.y)?b:one;
  }
  icon(i) {return this.area==="farm"?cropIcon(CROPS[i].id):lifeIcon("flower"+i);}
  seedBar() {
    const i=this.choice, a=this.seeds[i], farm=this.area==="farm";
    if (!farm) this.flowerTime=terraceDeadline(this.s);
    this.seedInfo.innerHTML=`<button data-action="home:seeds" aria-expanded="${!this.picker.hidden}">
      ${this.icon(i)}<span><small>${farm?"农场":"花园"}种子</small><b>${a.name}</b></span><kbd>Q</kbd></button>
      <small>${farm?CROPS.length+" 种 · 滚轮换种":"1 – 3 或滚轮换种"}</small>`;
    this.picker.innerHTML=`<header><b>${farm?"选择种子　✦ 应季作物免蜜授粉":"花种与花签"}</b><button data-action="home:seeds" aria-label="收起">×</button></header>
      <div>${this.seeds.map((a,k)=>`<button data-action="home:choose:${k}" class="${farm&&cropSeason(a.id)===season21(this.s)?"in-season":""}" aria-pressed="${k===i}">
        ${k<9?"<kbd>"+(k+1)+"</kbd>":""}${this.icon(k)}<strong>${farm&&cropSeason(a.id)===season21(this.s)?"✦ ":""}${a.name}</strong>
        <small>${a.seconds} 秒 · ${farm?a.price+" 金":a.visitor}</small>
        <small>${farm?"库存 "+(this.s.cottage.pantry[a.id]||0):this.s.life.terrace.album[k]?"✦ 已制花签":"尚未收录"}</small>
        </button>`).join("")}</div>
      ${farm?"":terracePage(this.s,"flowers")}
      <p>${farm?"种子免费。去左下丰收节可授粉、参加比赛。浇水缩短三分之一生长时间。按住 Shift 逐块点击田地，可依次照料。右侧有自动灌溉水车，还可请同行小年兽浇水。":"浇水后生长时间减半。盛开后可以制作花签，三种花齐放会引来狐狸。"}</p>`;
  }
  toggleSeeds() {
    if(indoor(this.area)) return;
    this.stop();
    this.hover=null;
    if(this.picker.hidden) {
      this.seedBar();
      this.guideTime=0;
    }
    this.picker.hidden=!this.picker.hidden;
    this.seedInfo.firstElementChild.setAttribute("aria-expanded",!this.picker.hidden);
  }
  choose(i) {
    if(indoor(this.area) || !this.seeds[i]) return;
    if(this.area==="farm") this.seed=i;
    else {
      terraceAction(this.s,"seed:"+i);
      this.commit();
    }
    this.picker.hidden=true;
    this.seedBar();
    this.updateInfo();
  }
  pick(e) {
    if(this.sheet) return;
    if(!this.picker.hidden) return this.toggleSeeds();
    const x=e.offsetX/this.scale+this.camX,y=e.offsetY/this.scale+this.camY;
    const o=this.hit(x,y);
    if(this.lounge.prop&&this.lounge.prop===o)return this.interact();
    if(e.shiftKey && this.area==="farm") {
      // A double-click is one order. Missing a narrow plot while extending
      // a route must not discard the rest of the queue or walk out of town.
      if(o?.solid===1) return e.detail>1?undefined:this.enqueue(o);
      if(this.orders.length) return;
    }
    this.go(o,x,y);
  }
  hint() {
    const park=this.area==="park";
    if(park||furnishedRoom(this.area)){
      this.workHint.hidden=false;
      this.workHint.innerHTML=(park?"<kbd>Q</kbd> 朝鼠标抛花球　拖动小窝":"拖动家具布置")+"　<kbd>R</kbd> 转向";
      return;
    }
    this.workHint.hidden=this.area!=="farm";
    if(this.workHint.hidden) return;
    const n=this.orders.length;
    this.workHint.innerHTML=n
      ? "待照料 "+n+" 块　<kbd>Esc</kbd> 取消剩余"
      : "<kbd>Shift</kbd> + 左键　逐块安排农活";
  }
  // Snapshot only an intention. Farm state, rewards and effects are still
  // changed exclusively by use(), after physical arrival at the selected bed.
  plan(o) {
    const index=Number(o.id.split(":")[1]), plot=this.s.cottage.plots[index];
    const [,cmd]=this.task(o,Date.now());
    return {o,index,plot,choice:this.seed,cmd,kind:cmd?.split(":")[0],crop:plot?.crop??CROPS[this.seed].id};
  }
  enqueue(o) {
    if(this.orders.some(job=>job.o===o) || this.intent?.o===o) return;
    const job=this.plan(o);
    if(!job.cmd) return this.say("这块田已经浇过水了");
    if(!this.orders.length) {
      // A plain click followed by shift-clicks keeps the initial destination.
      if(this.intent?.cmd) this.orders.push(this.intent);
      else this.stop();
    }
    this.orders.push(job);
    this.hint();
    this.nextOrder();
  }
  nextOrder() {
    if(this.target || this.rest>0 || !this.orders.length) return;
    this.intent=this.orders[0];
    this.walk(this.intent.o);
  }
  go(o,x,y) {
    if(o!==this.line?.o)this.line=null;
    if(this.sheet) return;
    this.stand();
    this.stop();
    if(!this.picker.hidden) this.toggleSeeds();
    if(this.area==="farm" && o?.solid===1) this.intent=this.plan(o);
    this.walk(o,x,y);
  }
  walk(o,x,y) {
    this.target=o;
    if(o && nearby(this.list,this.p,this.near)===o && proximity(o,this.p.x,this.p.y)<=43) return this.arrive();
    if(o) {
      x=o.ax;y=o.ay;
      // Approach a housemate shoulder-to-shoulder. Keep both faces visible.
      if(o.id.startsWith("mate:")){
        const side=this.p.x<x?-64:64;
        if(walkable(this.area,this.list,x+side,y))x+=side;
        else if(walkable(this.area,this.list,x-side,y))x-=side;
      }
      // Work from one side of the soil, keeping the centre and the can's
      // pouring arc visible. E still works anywhere beside the intended plot.
      if(o.solid===1) x+=(this.p.x<o.x?-1:1)*(this.area==="farm"?55:64);
    }
    if(!Number.isFinite(x)||!Number.isFinite(y)) return;
    this.path=route(this.area,this.list,this.p,x,y);
    if(!this.path.length) this.arrive();
  }
  arrive() {
    const o=this.target, job=this.intent;
    this.intent=null;
    this.target=null;
    if(job && job===this.orders[0]) {
      this.orders.shift();
      this.hint();
      this.rest=.49;
    }
    if(o && proximity(o,this.p.x,this.p.y)<=60) this.use(o,job);
    else if(job) this.say("这块田暂时走不到，已跳过");
  }
  task(o,now,choice=this.choice) {
    const [type,key]=o.id.split(":");
    if(type==="mate")return mateHint220(this,o);
    if(type==="caller")return ["与"+o.name+"说话",null,busy(o)||"来家里做客的朋友"];
    if(type==="refuge"||type==="returnPark")return [o.name];
    if(type==="pavilion")return ["进入灵兽小筑",null,"结缘 · 喂食 · 升级小窝"];
    if(o.wild)return ["在竹亭结缘",null,"第一份灵契免费"];
    if(type==="kin"||type==="den")return ["照料"+o.name,null,"在厨房烹饪它喜欢的鲜鱼料理"];
    if(type==="animal")return ["照料"+o.name,null,o.pet.due&&o.pet.due<=now?"有新礼物可以收取":"喂食、起名或一起散步"];
    if(type==="yard")return ["看看"+o.name];
    if(type==="fair")return ["参加丰收节",null,"相邻两块田授粉 · 参赛领奖"];
    if(type==="barn")return ["翻开牧场手帐",null,"领养、照料与收获"];
    const action=visitTask(this,type,key,now);
    if(action)return action;
    if(type==="gate")return ["前往"+o.name,null,"出门后跟随原野路标"];
    if(type==="to") return ["前往"+o.name];
    if(o.id==="rest:nest") return ["摸摸"+this.cub.name];
    if(o.id==="use:chair"||o.id.startsWith("use:suite15_")) return ["坐上"+o.name,null,"坐下后可以喝茶"];
    if(o.id==="rest:fire") return ["围炉烤火",null,"坐下后可以喝茶"];
    if(o.id==="use:bed"||o.id.startsWith("use:suite5_")||o.id==="rest:mat")return ["躺下休息",null,"躺下后可以睡到明早"];
    if(type==="stairs")return ["选择房间",null,"卧室 · 书房 · 收藏室等"];
    if(type==="festival") return [o.name,null,"放飞星灯，沿途收集星光"];
    if(type!=="plot" && type!=="bed") return [o.name];
    const farm=type==="plot";
    const crop=farm?this.s.cottage.plots[key]:this.s.life.terrace.flowers[key];
    const chosen=this.seeds[choice];
    if(!crop) return ["播种 · "+chosen.name,"plant:"+key+":"+(farm?chosen.id:this.choice)];
    const a=farm?CROPS.find(x=>x.id===crop.crop):flowers[crop.type];
    if(now<crop.readyAt) {
      const phase=farm?stageNames[growth(crop,now)]:"成长期";
      const detail=a.name+" · "+phase+" · "+Math.ceil((crop.readyAt-now)/1000)+" 秒";
      return [crop.watered?"已浇水":"浇水",crop.watered?null:"water:"+key,detail];
    }
    if(farm) return ["采收 · "+(names21[crop.grade]||"")+a.name,"harvest:"+key,"已成熟　× "+yield21(crop)];
    if(!this.s.life.terrace.album[crop.type]) return ["制作花签 · "+a.name,"press:"+key];
    if(crop.type!==this.choice) return ["改种 · "+chosen.name,"replace:"+key+":"+this.choice];
    return [a.name+" · 已收录",null,"按 Q 换花种"];
  }
  use(o,job=null) {
    if(!o || this.sheet || proximity(o,this.p.x,this.p.y)>65) return;
    if(job) this.halt();
    else this.stop();
    this.near=o;
    const [type,key]=o.id.split(":");
    if(o.solid!==1) sound(642,.11,.016,1.25);
    if(type==="mate")return talk220(this,o);
    if(type==="caller"){
      const line=welcomeGuest(this.s,o.face);
      if(line){
        o.wait=3;o.tagButton?.classList.remove("new");
        this.room.rig.triggerGesture("lookPet");
        this.say(line);this.commit();
      }
      return;
    }
    if(type==="refuge")return this.enter("park",this.area);
    if(type==="returnPark")return this.back();
    if(type==="pavilion"||type==="kin"||type==="den"){
      if(o.i!==undefined)this.careId=o.i;
      return this.open("parkCare");
    }
    if(type==="animal"){
      this.animal=o.i;
      if(this.greeting===o){
        this.greeting=false;
        o.exclaim=2;this.room.rig.triggerGesture("lookPet");this.say(o.name+"向你靠近了一点。");return;
      }
      return this.open("barn");
    }
    if(type==="yard"){
      this.room.rig.triggerGesture("lookPet");
      const a=this.s.cottage.acre.tiles.find(a=>a.index===Number(key));
      return this.say(["","莲叶下躲着一尾锦鲤。","木桥在脚下吱呀作响。","风里飘来一缕茶香。","细细的水珠落在睫毛上。","一只蝴蝶在等晚开的花。","栅栏上还带着新木的香气。"][a?.type]||"");
    }
    if(o.id==="rest:nest")return this.cub?.rouse(this);
    if(type==="rest" || o.id==="use:chair" || o.id==="use:bed" || o.id.startsWith("use:suite15_") || o.id.startsWith("use:suite5_")){
      this.lounge.start(this,o);
      this.signs.hidden=true;
      this.el.dataset.posture=this.lounge.pose;
      this.updateInfo();
      return;
    }
    if(type==="telescope"){
      this.room.rig.triggerGesture("lookPet");
      return this.say(this.sky.night?"云端升起一弯新月。远处的山峰也亮起了灯。":"从这里望去，整座铃谷都睡在云朵里。");
    }
    if(o.resting&&type==="guest")return this.say(busy(o));
    if(visitExtra(this,o,type,key))return;
    if(type==="festival") return this.festival?.();
    if(type==="to") {
      if(key==="field") return this.leave();
      return this.enter(key,this.area);
    }
    if(type==="plot" || type==="bed") {
      const now=Date.now(), [,cmd]=this.task(o,now,job?.choice);
      const farm=type==="plot", plot=farm?this.s.cottage.plots[key]:null;
      // Never turn a request to water into harvesting on the way there.
      if(job && (job.o!==o || job.cmd!==cmd || job.plot!==plot)) {
        return this.say("田地状态已改变，跳过本次照料");
      }
      if(!cmd) return;
      const r=farm?cottageAction(this.s,cmd,now):terraceAction(this.s,cmd,now);
      this.say(r.msg);
      if(!r.ok) return;
      const kind=cmd.split(":")[0];
      this.room.rig.triggerGesture(kind==="water"?"playStarlight":"lookPet");
      this.p.face=this.room.opts.face=o.x<this.p.x?-1:1;
      this.fx.work(this,o,kind,Number(key),plot?.crop);
      if(kind==="harvest")this.cub?.forage(this,o);
      this.commit();
      if(!farm || kind==="harvest") this.seedBar();
      this.find(".estate-gold b").textContent=this.s.coins;
      this.updateInfo();
      return;
    }
    if(type==="use" || type==="pet" || type==="visit") {
      if(key==="lamp") this.lights();
      this.room.rig.triggerGesture("lookPet");
      this.say(busy(o)||texts[o.id] || (key==="lamp"?(this.dim?"调暗了月盏灯":"灯光亮起来了"):"好好照料过的"+o.name+"，还带着阳光的味道。"));
      return;
    }
    this.open(o.id);
  }
  step() {
    if(this.orders.length && !this.target) {
      this.rest-=FIXED_DT;
      this.nextOrder();
    }
    const p=this.p,k=this.keys,h=FIXED_DT,oldX=p.x,oldY=p.y;
    let dx=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft));
    let dy=Number(!!(k.KeyS||k.ArrowDown))-Number(!!(k.KeyW||k.ArrowUp));
    const dest=this.path.at(-1);
    const pace=dest?192:k.ShiftLeft||k.ShiftRight?233:118;
    if(dest) {dx=dest.x-p.x;dy=dest.y-p.y;}
    const d=Math.hypot(dx,dy);
    if(d>0) {
      const speed=(dest?Math.min(d,pace*h):pace*h)/d;
      const x=p.x+dx*speed, y=p.y+dy*speed;
      if(walkable(this.area,this.list,x,p.y)) p.x=x;
      if(walkable(this.area,this.list,p.x,y)) p.y=y;
    }
    dx=p.x-oldX;dy=p.y-oldY;
    const contact=stepTravel(p,dx,dy,h,228,this.room.opts.scale);
    const norm=Math.hypot(dx,dy);
    if(norm>.003) {
      this.room.opts.face=p.face;
      this.room.rig.manualGestureTimer=0;
    }
    this.lampOffset+=((p.face*52+p.vx*.033)-this.lampOffset)*.065;
    if(this.herd)herdTick(this,h,Date.now());
    if(this.guests?.length)guestTick(this,h);
    stepCompany220(this,h);
    this.lounge.tick(this,h);
    this.cub?.tick(this,h);
    if(this.pack218)tickPark(this,h,norm);
    else visitSpirit(this,h,.88,indoor(this.area));
    if(contact) this.fx.foot(this);
    this.room.rig.update(p,h,this.room.opts.appearance);
    if(dest && (d<=pace*h+.01 || norm<.001)) {
      if(norm<.001 && d>.01) this.path.length=0;
      else this.path.pop();
      if(!this.path.length) this.arrive();
    }
  }
  drawLumi(c) {
    const p=this.p;
    if(this.lounge.prop)return;
    paintCompany220(c,this,false);
    const cub=this.cub;
    const behind=cub&&behindLumi(cub,p,this.room.opts.scale);
    if(!this.pack218)drawSpirit(c,this.spirit,this.s,p,this.t,this.low||this.reduced,.81);
    if(behind)paintFriend(c,this,this.low||this.reduced);
    if(this.s.festival?.equipped) {
      drawFestivalLamp(c,p.x-this.lampOffset,p.y-36,this.reduced?0:this.t,36,this.s.festival.wish);
    }
    this.fx.draw(c,this,false);
    const lean=this.fx.lean(this);
    if(lean) {
      c.save();
      c.translate(p.x,p.y);
      c.rotate(p.face*.064*lean);
      c.scale(1+.018*lean,1-.072*lean);
      c.translate(-p.x,-p.y);
    }
    this.room.rig.draw(c,p.x,p.y,this.room.opts);
    if(lean) c.restore();
    if(cub&&!behind)paintFriend(c,this,this.low||this.reduced);
    paintCompany220(c,this,true);
  }
  drawRest(c){
    if(!this.lounge.prop)return;
    drawSpirit(c,this.spirit,this.s,this.p,this.t,this.low||this.reduced,.81);
    paintCompany220(c,this,false);
    paintRest(c,this,this.low||this.reduced);
    paintCompany220(c,this,true);
    if(this.cub)paintFriend(c,this,this.low||this.reduced);
  }
  resize(force=false) {
    const cv=this.canvas, w=cv.clientWidth, h=cv.clientHeight;
    if(!w || !h || (!force && w===this.width && h===this.height)) return;
    const ratio=Math.min(devicePixelRatio || 1,this.low?1:1.65);
    this.width=w;this.height=h;
    cv.width=Math.round(w*ratio);
    cv.height=Math.round(h*ratio);
    this.scale=this.baseScale=Math.max(w/900,h/600);
    this.ratio=ratio;
    this.k=this.scale*ratio;
    this.pan(true);
  }
  pan(force=false) {
    const q=this.lounge;
    const u=this.reduced||!q?0:Math.min(1,(q.prop?q.age:q.retreat)/.65);
    const focus=u*u*(3-2*u);
    const targetScale=(this.baseScale??this.scale)*(1+.48*focus);
    const scaleChanged=this.scale!==targetScale;
    this.scale=targetScale;
    this.k=this.scale*(this.ratio??1);
    const w=this.width/this.scale,h=this.height/this.scale;
    // Keep the player's feet on screen even on an ultrawide monitor.
    const fx=u?this.p.x+(q.x-this.p.x)*focus:this.p.x;
    const x=Math.max(0,Math.min(900-w,fx-w/2));
    // At a desk aspect ratio, the normal southern bias cropped the verses
    // and most of the fireworks. Follow the player south when they approach
    // the exits, but show the full spring window from the middle of the room.
    const base=this.area==="farm" ? (600-h)*.31 :
      this.s.spring?.decor!==false ? Math.min(18,(600-h)*.77) : (600-h)*.77;
    const ordinary=Math.max(this.p.y-h+50,Math.min(base,this.p.y-128));
    const fy=u?ordinary+(q.y-46-h/2-ordinary)*focus:ordinary;
    const y=Math.max(0,Math.min(600-h,fy));
    if(force || scaleChanged || this.camX!==x || this.camY!==y) {
      this.camX=x;this.camY=y;
      if(!q?.prop)this.positionSigns();
    }
  }
  positionSigns() {
    if(!this.width) return;
    for(const {o,b} of this.labels) {
      // The south door shares the player's arrival point and the bottom-centre E prompt.
      const exit=(o.id==="returnPark" || o.id==="to:field" || o.id==="to:room") && this.area!=="flowers";
      const x=(o.x-this.camX)*this.scale+(exit?Math.min(158,this.width*.15):0);
      let y=(o.y-o.h-this.camY)*this.scale;
      // Keep a door hint readable when the camera crops a roof on wide monitors.
      if(o.id==="refuge"||o.id==="gate:room" || o.id==="closet") y=Math.max(130,y);
      if(o.id==="pavilion")y=Math.max(78,y-34*this.scale);
      if(o.id==="caller")y-=6*this.scale;
      if(o.wild)y-=33*this.scale;
      if(o.id==="to:field"&&this.area==="flowers")y=Math.max(116,y);
      if(o.id==="stairs"&&this.area==="room")y-=16;
      if(chamber(this.area))y=Math.max(124,y);
      if(o.id.startsWith("guest:")||o.id.startsWith("arm:"))y-=38*this.scale;
      if(o.id==="buddy")y-=20*this.scale;
      if(this.area==="farm"&&o.x>800)y=Math.max(o.id==="wheel"?113:o.id==="helper"?226:169,y);
      if(o.id==="kitchen" || o.id==="tank") y=Math.max(112,y);
      b.hidden=x<0 || x>this.width || (y>this.height+85 && !exit) || y< -120;
      const margin=b.dataset?.kind==="door"?65:48;
      b.style.left=Math.min(this.width-margin,Math.max(margin,x))+"px";
      b.style.top=Math.max(49,Math.min(this.height-14,y+2))+"px";
    }
  }
  updateInfo() {
    if(this.guests?.length||this.home220?.length)this.positionSigns();
    const active=this.lounge.prop;
    this.find('[data-action="home:dawn"]').hidden=this.lounge.pose!=="sleep";
    const o=active||this.closest();
    this.near=o;
    this.prompt.hidden=!o;
    const south=(this.p.y-this.camY)*this.scale>this.height-88;
    this.prompt.classList.toggle("beside",south && Math.abs(this.p.x-450)<102);
    if(o) {
      const [action,cmd,detail]=active?[this.lounge.label,null,"移动或按 Esc 起身"]:this.task(o,Date.now());
      const str=`<kbd>E</kbd><span>${action}${detail?"<small>"+detail+"</small>":""}</span>`;
      if(this.last!==str) {
        this.last=str;this.prompt.innerHTML=str;
        this.prompt.disabled=o.solid===1&&!cmd;
      }
    }
    // Resolve the full prop silhouette as well as the small star above it.
    const highlight=this.area==="room"&&this.hover||o;
    for(const label of this.labels) label.b.classList.toggle("near",label.o===highlight);
    if(this.area==="flowers" && !this.picker.hidden && this.t>=this.guideTime) {
      this.guideTime=this.t+.25;
      const now=Date.now();
      if(now>=this.flowerTime) this.seedBar();
      tickTerrace(this.picker,now);
    }
    this.tip.hidden=this.t>=this.until||!this.until;
  }
  draw() {
    const c=this.c,k=this.k,t=this.reduced?1.2:this.t;
    c.setTransform(k,0,0,k,-this.camX*k,-this.camY*k);
    if(!this.loaded) {
      this.loaded=!!(roomReady()&&prepareLife()?.naturalWidth&&prepareLife("meadow")?.naturalWidth&&
        prepareLife("estate")?.naturalWidth&&prepareLife("farm")?.naturalWidth&&prepareHarvest()?.naturalWidth);
    }
    landscape(c,this.area,this.s,t,this.reduced||this.low,Date.now(),this.sky,this);
    this.drawRest(c);
    if(this.path.length) {
      const pt=this.path[0];
      c.fillStyle="#fff4b77a";c.strokeStyle="#ffefa6";c.lineWidth=2;
      c.beginPath();c.ellipse(pt.x,pt.y,12+Math.sin(t*7)*2,5,0,0,Math.PI*2);c.fill();c.stroke();
    }
    this.fx.draw(c,this,true);
    paintMoment220(c,this);
    if(this.line)current(c,this);
    if(this.orders.length) drawOrders(c,this.orders,t);
    if(this.grip218?.active)previewGrip(this,c,t);
  }
  tick(dt) {
    if(this.sheet) return this.sheet.tick(dt);
    this.resize();
    this.s.cottage.offset+=dt;
    if(this.hour!==hour21(this.s)){this.dayLabel();syncVisitor(this);syncCompany220(this);}
    this.t+=dt;
    this.acc+=Math.min(dt,MAX_FRAME_DT);
    while(this.acc>=FIXED_DT) {
      this.acc-=FIXED_DT;
      this.step();
      if(this.sheet) return;
    }
    this.pan();
    this.elapsed+=dt;
    if(this.elapsed>.064) {
      this.updateInfo();
      this.elapsed=0;
    }
    this.draw();
  }
}
