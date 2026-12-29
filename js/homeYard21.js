import {shine} from "./estateLifeArt.js";
import {cellX,cellY,gardenCells,gardenTools} from "./homestead21.js";
import {season21} from "./calendar21.js";
import {makeSites,walkable,route,locations} from "./estateMap.js";
import {prepareLife,drawLife} from "./lifeArt.js";
import {glint} from "./actors.js";
import {drawProp,propIcon} from "./estateAtlas.js";
import {homeIcon,tile21,seasonWash} from "./homeAtlas21.js";
import {paintBackdropLight} from "./weather.js";

const shades=["#b4a09c","#a79ca4","#bd9f91","#c6b197"];
const houses=["溪畔木屋","朱檐青瓦","藤萝小楼"];
const trim=["原木门窗","金铃红绸","星夜风灯"];
const size=[0,141,137,154,118,83,77];
const fixtures=new Set([6,97]);
export function editTile(s,index,type,turn){
  if(!Number.isInteger(index)||index<0||index>=gardenCells||!Number.isInteger(type)||type< -1||type>6||
    !Number.isInteger(turn)||turn<0||turn>3)return false;
  const v=s.cottage.acre,old=v.tiles.find(a=>a.index===index);
  if(old?.type===type&&old.turn===turn||!old&&type===-1)return false;
  if(type>0){
    if(fixtures.has(index)||index===84&&type!==2)return false;
    const x=cellX(index),y=cellY(index);
    for(const a of v.tiles){
      if(!a.type||a.index===index)continue;
      if(Math.abs(cellX(a.index)-x)<(size[type]+size[a.type])*.37&&
        Math.abs(cellY(a.index)-y)<(size[type]+size[a.type])*.26)return false;
    }
  }
  const next=v.tiles.filter(a=>a.index!==index);
  if(type!==-1)next.push({index,type,turn});
  const saved=v.tiles;
  v.tiles=next;
  if(type>0&&type!==2){
    const list=makeSites("yard",s);
    const [x,y]=locations.yard.spawn;
    // Keep the path to both the cottage and the valley clear after fencing.
    if(!walkable("yard",list,x,y)||list.some(o=>{
      if(!o.id.startsWith("gate:")&&!o.id.startsWith("to:"))return false;
      if(!walkable("yard",list,o.ax,o.ay))return true;
      const p=route("yard",list,{x,y},o.ax,o.ay)[0];
      return !p||Math.hypot(p.x-o.ax,p.y-o.ay)>12;
    })){
      v.tiles=saved;
      return false;
    }
  }
  return true;
}
function paving(c,x,y,i,turn){
  c.save();c.translate(x,y-4);
  if(turn===1||turn===3){c.scale(1.42,.71);c.rotate(Math.PI/2);}
  c.fillStyle="#52372556";c.beginPath();c.roundRect(-30,-16,60,41,8);c.fill();
  c.fillStyle=shades[i%4];c.beginPath();c.roundRect(-29,-18,58,39,8);c.fill();
  c.fillStyle="#f7e9cc";c.beginPath();c.roundRect(-29,-19,58,36,8);c.fill();
  c.fillStyle="#d6c7b4";c.beginPath();c.roundRect(-28,-16,56,33,8);c.fill();
  c.strokeStyle="#b4a192";c.lineWidth=1.4;
  c.beginPath();c.moveTo(8,-17);c.lineTo(5,-8);c.lineTo(7,-4);c.lineTo(6,17);c.stroke();
  c.strokeStyle="#e9e0ce";c.beginPath();c.moveTo(14,-6);c.lineTo(24,-7);c.stroke();
  c.restore();
}
function prop21(c,a,t){
  const x=cellX(a.index),y=cellY(a.index),u=a.type,w=size[u];
  c.save();c.translate(x,y);
  const slant=a.turn%2?.18:0;
  c.transform(a.turn>=2?-1:1,slant,slant*.5,1,0,0);
  c.fillStyle="#3b363444";c.beginPath();c.ellipse(0,-w*.07,w*.42,w*.09,0,0,Math.PI*2);c.fill();
  tile21(c,"yard21",u+2,0,3,w);
  if(u===1||u===4){
    for(let j=0;j<6;j++){
      const f=t*.92+j*.52;
      glint(c,Math.cos(f)*w*.25,-w*(u===1?.23:.4)-Math.sin(f*2)*14,4+Math.sin(f*4)*3,t,.73);
    }
  }else if(u===5)drawLife(c,"butterfly",20*Math.sin(t*.75+x),-w*.8+Math.cos(t*3.3)*7,18);
  c.restore();
}
function cottage(c,v,t){
  paving(c,450,183,1,0);
  tile21(c,"yard21",v.roof,450,213,217);
  if(!v.door)return;
  const rouge=v.door===1;
  for(let a=-1;a<=1;a+=2){
    const x=450+a*45,y=v.roof===0?112:109;
    c.save();c.translate(x,y);c.rotate(.09*Math.sin(a+t*1.8));
    c.strokeStyle="#6f392c";c.lineWidth=1.7;
    c.beginPath();c.moveTo(0,0);c.lineTo(0,35);c.stroke();
    c.fillStyle=rouge?"#da2d3c":"#573f82";
    c.beginPath();c.roundRect(-9,8,18,19,rouge?7:2);c.fill();c.stroke();
    c.strokeStyle="#ffe879";c.beginPath();c.moveTo(-7,8);c.lineTo(7,8);c.moveTo(-7,26);c.lineTo(7,26);c.stroke();
    c.globalCompositeOperation="lighter";glint(c,0,17,8,.04,.85);
    c.restore();
  }
  const x=v.roof===0?430:450;
  c.fillStyle=rouge?"#b52b32":"#393356";c.strokeStyle="#f9cb66";c.lineWidth=1.5;
  c.beginPath();c.roundRect(x-16,123,32,13,3);c.fill();c.stroke();
  c.fillStyle="#fff7c0";c.font="bold 9px serif";c.textAlign="center";c.fillText(rouge?"铃 府":"星 居",x,133);
}
export function yard(c,s,t,lite,actor,sky){
  const grass=prepareLife("lawn21"),v=s.cottage.acre;
  if(grass?.naturalWidth)c.drawImage(grass,0,0,900,600);
  else{c.fillStyle="#87ad52";c.fillRect(0,0,900,600);}
  paintBackdropLight(c,sky);
  c.save();
  for(const a of v.tiles)if(!a.type)paving(c,cellX(a.index),cellY(a.index),a.index,a.turn);
  cottage(c,v,t);
  drawProp(c,"arch",190,174,92);
  if(sky?.night||sky?.phase==="dusk"){
    const candle=lite?.67:.69+.05*Math.sin(t*4.4);
    shine(c,403,145,80,80,candle);
    shine(c,490,150,84,86,candle);
    shine(c,450,191,163,53,.49);
  }
  drawProp(c,"rest",450,590,102);
  const rows=actor?.scenery??v.tiles.filter(a=>a.type).sort((a,b)=>a.index-b.index);
  let player=actor;
  for(const a of rows){
    if(player&&player.p.y<cellY(a.index)){player.drawLumi(c);player=null;}
    prop21(c,a,t);
  }
  player?.drawLumi(c);
  seasonWash(c,season21(s),t,lite);
  if(sky?.night||sky?.phase==="dusk"){
    c.globalCompositeOperation="lighter";
    for(let i=0;i<13;i++)glint(c,72+i*65+9*Math.sin(t),198+(i*71)%312+9*Math.cos(t+i),4+3*Math.sin(i+t*3),t,.85);
  }
  c.restore();
}

const button=(id,body,on=false)=>'<button data-action="home:'+id+'" aria-pressed="'+on+'">'+body+'</button>';
const toolList=gardenTools.concat(["收起"]);
const message="拖动铺设，右键擦除，按 R 旋转。小屋与出入口需保留通路。";
export class LandscapeEditor{
  constructor(e){
    Object.assign(this,{e,s:e.s,room:e.room,tab:"grounds",type:0,turn:0,backlog:[],pointer:null});
    e.host.innerHTML='<section class="dc-frame"><header class="dc-head"><span>'+propIcon("bush")+' 庭院工坊</span><small>自由造景 · 材料免费</small>'+button("back","完成布置")+'</header>'+
      '<div class="dc-piece"><div class="dc-stage"><canvas width="1350" height="900"></canvas></div><div class="dc-tips"><span role="status">'+message+'</span></div></div>'+
      '<section class="dc-shelf"><nav></nav><div class="dc-scroll"></div><div class="dc-detail"><div>'+button("rot","转向 R")+button("undo","撤销")+button("clear","收起全部")+'</div></div></section></section>';
    this.cv=e.host.querySelector("canvas");
    this.ctx=this.cv.getContext("2d");
    this.v=e.s.cottage.acre;
    this.bind();this.refresh();
  }
  say(msg){this.e.host.querySelector(".dc-tips span").textContent=msg;}
  refresh(){
    const v=this.v;
    this.e.host.querySelector("nav").innerHTML=button("material","景观",!this.skin)+button("house","小屋外观",!!this.skin);
    this.e.host.querySelector(".dc-scroll").innerHTML=this.skin?
      '<div class="dc-list">'+houses.map((a,i)=>button("roof:"+i,homeIcon("yard21",i)+"<span>"+a+"</span>",v.roof===i)).join("")+'</div><div class="dc-swatches"><b>门窗</b><div>'+
      trim.map((a,i)=>button("open:"+i,a,v.door===i)).join("")+"</div></div>":
      '<div class="dc-list">'+toolList.map((a,i)=>button("mat:"+i,(i===0?propIcon("rest"):i===7?propIcon("basket"):homeIcon("yard21",i+2))+"<span>"+a+"</span>",this.type===i)).join("")+"</div>";
    this.paint();
  }
  act(id){
    const [key,arg]=id.split(":");
    const i=Number(arg);
    if(key==="material"||key==="house")this.skin=key==="house";
    else if(key==="roof"&&houses[i]||key==="open"&&trim[i]){
      this.remember();this.v[key==="roof"?"roof":"door"]=i;this.e.commit();
    }else if(key==="mat"&&toolList[i])this.type=i;
    else if(key==="rot"){this.turn=(this.turn+1)%4;this.say("下一次摆放 · 朝向 "+(this.turn+1));}
    else if(key==="undo"){
      if(!this.backlog.length)return this.say("还没有新的摆放记录");
      Object.assign(this.v,this.backlog.pop());this.e.commit();this.say("已撤销上次布置");
    }else if(key==="clear"){
      this.remember();this.v.tiles=[];this.e.commit();this.say("已收起庭院摆件，按撤销可恢复。");
    }
    this.refresh();
  }
  key(k){if(k==="KeyR")this.act("rot");if(k==="KeyU")this.act("undo");}
  remember(){
    const {tiles,roof,door}=this.v;
    this.backlog.push({tiles,roof,door});
    if(this.backlog.length>32)this.backlog.shift();
  }
  bind(){
    const cv=this.cv;
    const move=e=>{
      if(this.skin)return;
      const rect=cv.getBoundingClientRect();
      const x=Math.round(((e.clientX-rect.left)*900/rect.width-90)/60);
      const y=Math.round(((e.clientY-rect.top)*600/rect.height-223)/42);
      this.hover=x>=0&&x<13&&y>=0&&y<8?x+y*13:-1;
      if(this.pointer===e.pointerId&&this.hover>=0&&this.last!==this.hover){
        this.last=this.hover;
        if(!this.changed)this.remember();
        if(editTile(this.s,this.hover,this.erase?-1:this.type,this.turn)){
          this.changed=true;
          this.say("已摆放 "+this.v.tiles.length+" 件 · 同一笔拖动可整笔撤销");
        }else{
          if(!this.changed)this.backlog.pop();
          this.say("这里已放好或空间不足，试试空地。");
        }
      }
      this.paint();
    };
    cv.oncontextmenu=e=>e.preventDefault();
    cv.onpointerdown=e=>{
      if(this.skin||this.pointer!==null)return;
      this.pointer=e.pointerId;this.changed=false;this.last=-1;
      this.erase=this.type===7||e.button===2;cv.setPointerCapture(e.pointerId);
      move(e);
    };
    cv.onpointermove=move;
    cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
      if(this.pointer!==e.pointerId)return;
      this.pointer=null;
      if(this.changed)this.e.commit();
    };
    cv.onpointerleave=()=>{this.hover=-1;this.paint();};
  }
  paint(){
    const c=this.ctx;
    c.setTransform(1.5,0,0,1.5,0,0);
    yard(c,this.s,0,true,null,null);
    if(this.skin)return;
    c.strokeStyle="#fffcea80";c.lineWidth=1;
    c.beginPath();
    for(let i=0;i<gardenCells;i++)c.roundRect(cellX(i)-29,cellY(i)-24,58,40,6);
    c.stroke();
    if(this.hover>=0){
      c.fillStyle="#fffed489";c.fillRect(cellX(this.hover)-29,cellY(this.hover)-24,58,40);
      if(this.type>0&&this.type<7&&this.pointer===null){
        c.globalAlpha=.67;prop21(c,{index:this.hover,type:this.type,turn:this.turn},0);c.globalAlpha=1;
      }
    }
  }
  tick(){}
  destroy(){if(this.changed&&this.pointer!==null)this.e.commit();}
}
