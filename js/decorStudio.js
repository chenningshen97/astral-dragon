import {backdropReady} from "./homeArt2.js";
import { ROOMS, pieces, byPiece, finishes, nestOptions, craft, putAway, setFinish, setFrame } from "./decor.js";
import { CROPS } from "./cottage.js";
import { itemIcon, roomReady } from "./room.js";
import { propIcon } from "./estateAtlas.js";
import { landscape } from "./estateArt.js";
import { loftSheet, drawFurniture } from "./decorArt.js";
import { locations, makeSites, relocate, freeSpot } from "./estateMap.js";
import { sound } from "./audio.js";
import { paintCub } from "./nianArt.js";
import { stageOf } from "./nian.js";

const button=(id,text,extra="")=>`<button data-action="home:${id}" ${extra}>${text}</button>`;
const pressed=on=>`aria-pressed="${!!on}"`;
const names={floor:"地板",wall:"墙纸",curtain:"窗帘",light:"灯光",mat:"软垫",shade:"帷幔",charm:"挂饰"};
import {lifeIcon} from "./lifeArt.js";
import {themes} from "./homeCatalog2.js";
const baseIcons={8:"pond",1:"shelf",6:"harp",2:"chair"};
function catalogIcon(o){
  if(!o.base)return itemIcon(o.id);
  const a=typeof o.base==="number"?itemIcon(baseIcons[o.base]):propIcon(o.base);
  const b=typeof o.accent==="number"?itemIcon("planter"):lifeIcon(o.accent);
  return `<span class="dc-motif">${a}${b}</span>`;
}
const attic=ROOMS.concat("yard");
const course=["一层起居室","烹饪 · 卖菜 · 烤火","睡眠 · 更衣","风物志 · 邀约","远眺 · 收信 · 去花园","标本 · 珍藏 · 图鉴","沐足 · 泡澡 · 煮茶","养蜂 · 动物 · 散步","栽果树 · 摘鲜果","浅滩 · 长堤 · 深湾","挑选藏品 · 布展","铺路 · 造景 · 改建"];
const category=["家具","软装","小窝","相框"];
const move={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]};

export class Loft {
  constructor(e) {
    Object.assign(this,{tab:"stairs",room:e.room,e});
    this.refresh();
  }
  refresh(){
    const card=(a,i)=>button("door:"+a,`<div><strong>${locations[a].title}</strong><small>${course[i]}</small></div>`,
      `class="lf-card lf-${a}" ${a===this.e.area?"disabled":""}`);
    this.e.host.innerHTML=`<section class="lf-board">
      <header class="dc-head"><span>${propIcon("closet")} 风铃阁楼</span><small>沿着木梯，听见每间屋子的声音。</small>
      ${button("back","返回")}</header>
      <div class="lf-map">${attic.map(card).join("")}</div>
    </section>`;
  }
  act(id){
    const [cmd,a]=id.split(":");
    if(cmd!=="door"||!attic.includes(a)||a===this.e.area)return;
    const from=this.e.area;
    this.e.back();
    this.e.enter(a,from);
    sound(761,.16,.018,1.46);
  }
  say(msg){this.e.host.querySelector(".dc-head small").textContent=msg;}
  tick(){}
}
const ink={
  "布置":"选择一件家具，在左边点选落位。也可以直接拖动。",
  "旋转":"转向已保存。按 R 转向，或按方向键微调。",
  "拒绝":"给脚步留些空间，试试离门和其他物件远一点。",
};

export class DecorStudio {
  constructor(e) {
    this.e=e;
    this.s=e.s;
    this.area=e.area;
    this.tab="decor";
    this.room=e.room;
    this.part=0;
    this.t=0;
    this.id="chair";
    this.collection=-1;
    this.drag=null;
    this.turn=0;
    this.loaded=false;
    const host=e.host;
    host.innerHTML=`<section class="dc-frame">
      <header class="dc-head"><span>${propIcon("desk")} 星木工坊</span><small>${locations[e.area].title}</small>
      <b class="dc-money"></b>${button("back","完成布置")}</header>
      <div class="dc-piece">
        <div class="dc-stage"><canvas width="1350" height="900" aria-label="拖动家具到房间中，R 转向，方向键微调"></canvas></div>
        <div class="dc-tips"><span role="status"></span></div>
      </div>
      <div class="dc-shelf">
        <nav>${category.map((txt,i)=>button("part:"+i,txt)).join("")}</nav>
        <div class="dc-scroll"></div><div class="dc-detail"></div>
      </div>
    </section>`;
    this.stage=host.querySelector(".dc-stage canvas");
    this.ctx=this.stage.getContext("2d");
    this.tip=host.querySelector(".dc-tips span");
    this.buttons=host.querySelector(".dc-shelf nav");
    this.scroller=host.querySelector(".dc-scroll");
    this.detail=host.querySelector(".dc-detail");
    this.coins=host.querySelector(".dc-money");
    this.bind();
    this.refresh();
    this.say(ink["布置"]);
  }
  say(msg){ this.tip.textContent=msg; }
  refresh(){
    this.rows=makeSites(this.area,this.s);
    this.locate();
    this.menu();
    this.paint();
  }
  locate(){
    const slot=this.rows.find(o=>o.id==="use:"+this.id);
    this.current=slot||null;
    this.turn=slot?.placed?.turn||0;
  }
  menu(){
    const c=this.s.cottage, d=this.s.decor;
    this.coins.textContent="金币　"+this.s.coins;
    const children=this.buttons.children;
    if(children)for(let j=0;j<children.length;j++)children[j].setAttribute("aria-pressed",this.part===j);
    const top=this.scroller.scrollTop;
    this.detail.innerHTML="";
    if(!this.part){
      const selected=byPiece[this.id];
      const filters=["经典",...themes.map(a=>a[0]),"已拥有"];
      const choices=pieces.filter(o=>this.collection===6?c.owned.includes(o.id):(o.theme??-1)===this.collection);
      this.scroller.innerHTML=`<div class="dc-set">${filters.map((name,i)=>button("series:"+(i-1),name,pressed(this.collection===i-1))).join("")}</div><div class="dc-list">${choices.map(o=>{
        const pl=d.placed.find(q=>q.id===o.id);
        const place=pl?locations[pl.area].title:c.layout.includes(o.id)?"龙娘的小屋":c.owned.includes(o.id)?"仓库":"可制作";
        return button("pick:"+o.id,`${catalogIcon(o)}<span>${o.name}</span><small>${place}</small>`,pressed(this.id===o.id));
      }).join("")}</div>`;
      if(c.owned.includes(this.id)){
        this.detail.innerHTML=`<p>${selected.name}　·　${this.current?"已摆放":"点击左侧移动到这里"}</p>
          <div>${button("turn","转向 R")}${button("pack","收回仓库",this.current?"":"disabled")}</div>`;
      }else{
        const [item,n]=selected.recipe, a=CROPS.find(c=>c.id===item);
        this.detail.innerHTML=`<p>${a.name}　${c.pantry[item]} / ${n}　·　或直接购买</p>
        <div>${button("make","制作",c.pantry[item]<n?"disabled":"")}${button("purchase","购买 · "+selected.price+" 金",this.s.coins<selected.price?"disabled":"")}</div>`;
      }
    } else if(this.part===1||this.part===2){
      const nest=this.part===2, options=nest?nestOptions:finishes, target=nest?d.nest:d.rooms[this.area];
      this.scroller.innerHTML=Object.entries(options).map(([key,n])=>
        `<div class="dc-swatches"><b>${names[key]}</b><div>${n.map((v,i)=>button("tint:"+key+":"+i,v,pressed(target[key]===i))).join("")}</div></div>`).join("");
      this.detail.innerHTML=nest?(this.s.nian?.wins?"<p>在一层靠近小窝，按 E 可以摸摸它。</p>":"<p>小窝在一层地毯上，守岁首胜后入住。</p>"):"<p>软装仅改变这间房，选择原有样式可以复原。</p>";
    } else {
      const wall=d.rooms[this.area].frame;
      this.scroller.innerHTML=`<div class="dc-print">${wall?'<img alt="已装裱的照片" src="'+wall+'">':propIcon("book")}<p>${wall?"墙上珍藏着这张照片。":"这里留给最珍贵的画面。"}</p><small>拍摄后选择「装裱到墙上」。每间房可保留一张，重新装裱会替换旧照。</small></div>`;
      this.detail.innerHTML=`<div>${button("unframe","取下",wall?"":"disabled")}<button data-action="photo">前往留影</button></div>`;
    }
    this.scroller.scrollTop=top;
  }
  act(cmd){
    if(this.drag)return;
    const [key,arg,num]=cmd.split(":");
    if(key==="part"&&category[+arg]){
      this.part=+arg;
      this.scroller.scrollTop=0;
      this.say([ink["布置"],"每个房间都有独立的墙面、地板和灯光。","装点软垫、帷幔和挂饰。","Z 打开星光留影。"][this.part]);
      this.menu();this.paint();return;
    }
    if(key==="tint"&&setFinish(this.s,this.area,arg,+num))return this.commit("已换上新"+names[arg]);
    if(key==="unframe"&&setFrame(this.s,this.area,""))return this.commit("照片已取下");
    if(this.part)return;
    if(key==="series" && +arg===6&&!this.s.cottage.owned.length)return this.say("还未收藏家具");
    if(key==="series" && Number.isInteger(+arg) && +arg>=-1 && +arg<=6){
      this.collection=+arg;
      this.id=this.collection===6?this.s.cottage.owned[0]:pieces.find(o=>(o.theme??-1)===this.collection).id;
      this.scroller.scrollTop=0;this.locate();this.menu();this.paint();
      this.say("已收藏 "+this.s.cottage.owned.length+" / "+pieces.length+" 件家具");
      return;
    }
    if(key==="pick"&&Object.hasOwn(byPiece,arg)){
      this.id=arg;this.locate();this.menu();this.paint();
      this.say(this.s.cottage.owned.includes(arg)?ink["布置"]:"可以用农场的收成制作，也可以花金币购买。");
    }
    if(key==="make"||key==="purchase"){
      const error=craft(this.s,this.id,key==="purchase");
      if(error)return this.say(error);
      return this.commit(byPiece[this.id].name+"已入库，点击左边的空地摆放。");
    }
    if(key==="pack"&&this.current){
      putAway(this.s,this.id);
      return this.commit("家具已收好");
    }
    if(key==="turn"&&this.s.cottage.owned.includes(this.id)){
      this.turn=(this.turn+1)%4;
      if(this.current)return this.drop(this.current.x,Math.max(248,this.current.y),ink["旋转"]);
      this.say("已切换朝向，选一块空地摆放。");
    }
  }
  key(k){
    if(this.part||this.drag)return;
    if(k==="KeyR")this.act("turn");
    if(k==="Delete")this.act("pack");
    if(Object.hasOwn(move,k)&&this.current){
      const [dx,dy]=move[k];
      this.drop(this.current.x+dx,Math.max(248,this.current.y+dy),"位置已微调");
    }
  }
  commit(txt){
    this.e.commit();
    this.refresh();
    this.say(txt);
    sound(727,.12,.016,1.26);
  }
  drop(x,y,msg="已安放 · 拖动移动，R 转向，方向键微调"){
    if(relocate(this.s,{x,y,area:this.area,id:this.id,turn:this.turn}))return this.commit(msg);
    this.say(ink["拒绝"]);
    this.locate();
    this.paint();
  }
  hit(x,y){
    let next=null,score=Infinity;
    for(const q of this.rows){
      if(!q.id.startsWith("use:"))continue;
      const d=Math.hypot(q.x-x,q.y-y-q.h*.46);
      if(Math.abs(q.x-x)<q.w*.55&&q.y-y<q.h&&q.y-y>-8&&d<score){next=q;score=d;}
    }
    return next;
  }
  bind(){
    const cv=this.stage;
    const point=ev=>{
      const rect=cv.getBoundingClientRect();
      return [Math.round((ev.clientX-rect.left)*900/rect.width),Math.round((ev.clientY-rect.top)*600/rect.height)];
    };
    cv.onpointerdown=ev=>{
      if(this.part||this.drag||ev.button!==0)return;
      const [x,y]=point(ev);
      const obj=this.hit(x,y);
      if(obj){this.id=obj.id.split(":")[1];this.collection=byPiece[this.id].theme??-1;this.locate();this.menu();}
      if(!this.s.cottage.owned.includes(this.id))return this.say("先购买或制作这件家具吧。");
      cv.setPointerCapture(ev.pointerId);
      const state={...this.s,cottage:{...this.s.cottage,layout:this.s.cottage.layout.slice()},decor:{...this.s.decor}};
      putAway(state,this.id);
      this.drag={pointerId:ev.pointerId,x,y,dx:obj?obj.x-x:0,dy:obj?obj.y-y:0,
        obj,originX:x,originY:y,state};
      this.drag.x+=this.drag.dx;this.drag.y+=this.drag.dy;
      this.paint();
    };
    cv.onpointermove=ev=>{
      const [x,y]=point(ev),a=this.drag;
      if(!a){cv.style.cursor=this.part?"default":this.hit(x,y)?"grab":"crosshair";return;}
      if(ev.pointerId!==a.pointerId)return;
      a.x=x+a.dx; a.y=y+a.dy;
      cv.style.cursor="grabbing";
      this.paint();
    };
    cv.onpointerup=ev=>{
      const a=this.drag;
      if(ev.pointerId!==a?.pointerId)return;
      this.drag=null;
      cv.releasePointerCapture(ev.pointerId);
      const [x,y]=point(ev);
      if(a.obj&&Math.abs(x-a.originX)+Math.abs(y-a.originY)<3)return this.paint();
      this.drop(x+a.dx,y+a.dy);
    };
    cv.onpointercancel=cv.onlostpointercapture=ev=>{
      if(this.drag&&ev.pointerId===this.drag.pointerId){this.drag=null;this.paint();}
    };
  }
  paint(){
    const c=this.ctx, drag=this.drag;
    this.loaded=!!(loftSheet()?.naturalWidth&&roomReady()&&backdropReady(this.area,this.s));
    c.setTransform(1.5,0,0,1.5,0,0);
    c.clearRect(0,0,900,600);
    const zone=this.part===2?"room":this.area;
    let state=drag?.state||this.s;
    if(this.part===2){
      if(!state.nian?.wins)state={...state,nian:{wins:1}};
      c.save();c.translate(450,300);c.scale(3.6,3.6);c.translate(-508,-289);
    }
    landscape(c,zone,state,0,true,Date.now(),this.e.sky);
    if(this.part===2){
      if(this.e.assets&&this.s.nian?.wins)paintCub(c,this.e.assets,stageOf(this.s.nian),2,508,323,66,-1,0,true);
      c.restore();
    }
    if(!this.part&&(drag||this.current)){
      const at=drag||this.current;
      const p={x:at.x,y:at.y,id:this.id,turn:this.turn};
      c.save();
      const ok=!drag||freeSpot(this.area,this.rows,p);
      c.beginPath();c.ellipse(p.x,p.y-3,byPiece[p.id].ink*.56,17,0,0,2*Math.PI);
      c.fillStyle=ok?"#ffe97c55":"#d91e5344";c.fill();
      c.strokeStyle=ok?"#fff5ac":"#ff6e6e";c.lineWidth=2.2;c.stroke();
      if(drag)drawFurniture(c,p,0,true);
      c.restore();
    }
  }
  tick(dt){
    this.t+=dt;
    if(!this.loaded||this.part===3&&this.t<.8)this.paint();
  }
}
