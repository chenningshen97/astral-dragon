import {ancientState,inRoom,hollow,relics,west,east,gate,tablet,pledges,chant,chambers,windRing,inWind,
 frontier,hint,progress,journal,nextRelic,unlocked,changeRoom,touchRelic} from "./ancient218.js";
import {bakeDepths,drawAncient} from "./ancientArt218.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {visitSpirit} from "./spiritAI217.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";

const {min,max,hypot,abs}=Math;
const rgb=["#98f1ce","#abddff","#ffd089","#ffae99","#dac6ff"];
const button=(step,label,cls="")=>'<button type="button" class="'+cls+'" data-action="road:ant:'+step+'">'+label+'</button>';
const key=k=>"<kbd>"+k+"</kbd>";
const numerals=["壹","贰","叁","肆","终"];
const template=()=>'<canvas id="ancientView" aria-label="龙眠古境 · 徒步探索"></canvas>'+
 '<div class="antHud"><div class="antTitle"><small></small><strong></strong><span></span></div>'+
 '<div class="antTools">'+button("map","古境地图 "+key("M"))+
 '<button type="button" data-action="sp:open">灵兽庭 '+key("F8")+'</button>'+button("back","回到原野")+'</div>'+
 '<div class="antNote" hidden role="status"></div><div class="antGoal"></div>'+
 '<div class="antHelp">'+key("WASD")+" 移动　"+key("Shift")+" 跑步　"+key("F")+' 互动</div>'+
 button("use","", "antUse") +button("seek","", "antSeek")+'</div>'+
 '<section id="atlas218" hidden role="dialog" aria-label="古境探索手记"></section>';
const clamp=(v,a,b)=>max(a,min(v,b));
const cacheNames=["铃光花","星纹护甲","星矿","流光灵珠"];
const names=["点亮萤灯","转动棱镜","敲响风铃","唤醒"];
const shrineName=(o)=>o.r===3?names[3]+pledges[o.i]:names[o.r];
const intact=(a,o)=>o!==east&&o!==west&&o!==tablet&&o!==gate&&o!==hollow&&(
 o.k==="cache"?a.caches&1<<a.room:a.room===0?a.lit&1<<o.i:a.room===3?a.verse>chant.indexOf(o.i):o.i<progress(a));
function useLabel(a,o){
 if(o===hollow)return "钻入树洞";
 if(o===west)return a.hollow?"返回神木林":a.room?"返回"+chambers[a.room-1].title:"铃谷原野";
 if(o===east)return a.room===frontier(a)?"前路封印中":"前往"+chambers[a.room+1].title;
 if(o===gate)return "挑战蚀月古龙";
 if(o===tablet)return "读守钟人遗书";
 if(o.k==="cache")return "开启秘藏宝匣";
 return shrineName(o);
}
function visible(a,o){
 return o.k!=="cache"||!(a.caches&1<<a.room);
}
// A whole scene can be revisited immediately from an attuned waypoint.
// No room ahead of the furthest cleared seal is ever accessible.
function atlas(s){
 const a=s.ancient,j=journal(s);
 let body='<div class="antBook"><div class="antHeader"><div><small>旅 人 手 记　 /　 龙 眠 古 境</small>'+
 '<h2>拾光寻迹　<span>'+j.percent+'%</span></h2></div>'+button('map','继续探索 '+key("Esc"))+'</div>'+
 '<div class="antMeter"><i style="width:'+j.percent+'%"></i></div>'+
 '<div class="antCounts"><b>足迹　'+j.visits+' / 5</b><b>解印　'+j.seals+' / 4</b><b>秘藏　'+j.chests+' / 4</b><b>蚀月古龙　'+(j.win?"已征服":"未征服")+'</b></div>'+
 '<div class="antRooms">';
 chambers.forEach((v,i)=>{
  const here=i===a.room,seen=unlocked(a,i),win=i===4?j.win:j.seals>i,chest=!!(a.caches&1<<i);
  const status=!seen?j.seals===i?"可步行前往":"封印未解":here?"当前位置":win?"捷径已开启":"可返回";
  const detail=!seen?(i?("先穿过"+chambers[i-1].title):""):i===4?(win?"古龙已沉睡，仍可再次挑战。":"四印已解，循钟声前往深渊。"):chest?cacheNames[i]+"　·　已收集":win?v.cache:v.line;
  body+='<article data-s="'+i+'" class="'+(here?"now":seen?"open":"closed")+'" style="--color:'+rgb[i]+'">'+
   '<div class="antPicture" style="background-image:url(./art/'+v.asset+'.webp)"><span>'+numerals[i]+'</span></div>'+
   '<div class="antRoomText"><small>'+status+'</small><h3>'+v.title+'</h3><p>'+detail+'</p></div>'+
   (here?button("map","继续探索"):seen?button("warp"+i,"沿捷径抵达"):i===a.room+1&&j.seals===i?button("next","引路至出口"):'<em>未至</em>')+'</article>';
 });
 return body+'</div><div class="antFoot"><span>走进过的区域可直接返回。每处封印解开后，附近会出现秘藏宝匣的线索。</span>'+
 button("back","回到铃谷原野")+'</div></div>';
}
export const bridgeY=x=>x<395?522+(x-128)*4/267:x<765?526-(x-395)*87/370:x<1139?439+(x-765)*93/374:532-(x-1139)*10/261;
export function groundAncient(a,p,x,y){
 p.x=clamp(x,79,a.room===2&&a.bridge<3?relics[2][a.bridge].x+78:1455);
 if(a.room!==2){p.y=clamp(y,350,747);return;}
 const b=bridgeY(p.x),w=a.bridge===3&&abs(p.x-1215)<140?154:67;
 p.y=clamp(y,b-w,min(578,b+65));
}
export class AncientWalk{
 constructor(world,boss){
  this.world=world;this.s=world.s;
  this.a=this.s.ancient??=ancientState();
  const a=this.a;
  this.assets=world.assets;this.lite=world.lite;bakeDepths(this.assets);
  this.t=0;this.acc=0;this.lastSave=0;this.auto=null;this.glint=0;this.life=0;
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.p={x:0,y:0,face:1,style:world.p.style,drawn:0,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  this.cub={x:0,y:0,run:false,phase:0};
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:.87,lite:this.lite,drawShadow:true,face:1};
  this.sky={night:false,weather:"clear",phase:"day"};
  this.steps=Array.from({length:12},()=>({life:0,x:0,y:0}));this.slot=0;
  this.root=document.createElement("section");
  this.root.id="ancient218";this.root.innerHTML=template();
  world.root.dataset.mode="ancient";world.root.appendChild(this.root);
  const el=k=>this.root.querySelector(k);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.map=el("#atlas218");this.note=el(".antNote");this.goal=el(".antGoal");
  this.use=el(".antUse");this.seek=el(".antSeek");this.title=el(".antTitle");
  const start=boss&&frontier(a)===4?4:a.inside?a.room:0;
  if(boss&&start===4)a.seen|=16;
  a.inside=true;
  this.install();this.enter(start,1);
 }
 install(){
  const c=this.view;
  c.oncontextmenu=e=>e.preventDefault();
  c.onpointermove=e=>this.rig.lookAt((e.offsetX-this.sx)/this.z-this.p.x,(e.offsetY-this.sy)/this.z-this.p.y+54);
  c.onpointerdown=e=>{
   if(e.button===2)return this.stop();
   if(e.button||!this.map.hidden)return;
   const x=(e.offsetX-this.sx)/this.z,y=(e.offsetY-this.sy)/this.z;
   const a=this.a;
   for(const o of inRoom(a)){
    if(!visible(a,o)||intact(a,o))continue;
    if(abs(x-o.x)>63||y<o.y-(o===gate?224:116)||y>o.y+24)continue;
    if(hypot(this.p.x-o.x,this.p.y-o.y)<92)return this.interact(o);
    return this.navigate(o);
   }
   this.navigate({x,y,k:"ground"});
  };
 }
 blur(){this.auto=null;}
 stop(){this.auto=null;this.uiTag="";}
 navigate(o){
  if(this.a.room===2&&this.a.bridge<3&&o.x>relics[2][this.a.bridge].x+78){
   o=relics[2][this.a.bridge];this.say("先让风铃共鸣，才能过桥。",2);
  }
  this.auto=o;this.uiTag="";
 }
 say(line,time=3.6){this.note.textContent=line;this.note.hidden=false;this.noteUntil=this.t+time;}
 enter(r,dir){
  const a=this.a;
  if(!(r===a.room||changeRoom(a,r)))return;
  this.world.blur();
  const p=this.p;
  p.face=dir;p.x=dir===1?232:1292;p.y=522;
  this.cub.x=p.x-dir*68;this.cub.y=p.y+6;this.spirit=null;
  this.sky.night=r===4;
  this.glint=0;this.life=.47;
  this.uiTag="";this.root.style.setProperty("--ant",chambers[r].hue);
  this.auto=null;this.ready=false;
  for(const f of this.steps)f.life=0;
  this.title.querySelector("small").textContent="龙眠古境　　/　　"+numerals[r];
  this.title.querySelector("strong").textContent=a.hollow?"萤火树洞":chambers[r].title;
  resetTravel(p);this.rig.reset();
  this.say(a.hollow?"树心里藏着一条通往月夜的小路。":frontier(a)>r?chambers[r].cache:chambers[r].line,5);
  this.refresh();this.world.save();
 }
 refresh(){
  const a=this.a,j=journal(this.s);
  this.title.querySelector("span").textContent="探索　"+j.percent+"%　 ·　 秘藏　"+j.chests+" / 4";
  this.goal.textContent=hint(a);
  this.target=nextRelic(a);this.uiTag="";
 }
 mapOpen(open){
  this.world.map=open;this.world.blur();this.map.hidden=!open;
  if(open)this.map.innerHTML=atlas(this.s);
  this.uiTag="";
 }
 click(id){
  if(id==="back")return this.world.leaveAncient();
  if(id==="map")return this.mapOpen(this.map.hidden);
  if(!this.map.hidden){
   if(id==="next"){this.mapOpen(false);return this.navigate(east);}
   if(!/^warp[0-4]$/.test(id))return;
   const i=+id.at(-1);
   if(unlocked(this.a,i)){this.mapOpen(false);this.enter(i,this.a.room>i?-1:1);this.world.env.sound("bellStep");}
   return;
  }
  if(id==="use")return this.interact(this.near);
  if(id==="seek")return this.auto?this.stop():this.navigate(this.target);
 }
 key(k,repeat){
  if(!this.map.hidden){
   if(!repeat&&(k==="KeyM"||k==="Escape"))this.mapOpen(false);
   return;
  }
  this.world.keys[k]=true;
  if(repeat)return;
  if(k==="KeyM")return this.mapOpen(true);
  if(k==="Escape")return this.auto?this.stop():this.world.leaveAncient();
  if(k==="KeyF"||k==="KeyE"||k==="Enter"||k==="Space")return this.interact(this.near);
  if(k==="KeyQ")return this.click("seek");
 }
 interact(o){
  const a=this.a;
  if(!o||!inRoom(a).includes(o)||hypot(this.p.x-o.x,this.p.y-o.y)>98)return this.say("靠近后按 F 互动，按 Q 可引路。",1.5);
  this.stop();
  if(o===hollow||o===west&&a.hollow){
   a.hollow=o===hollow;this.enter(0,1);
   if(!a.hollow){this.p.x=370;this.p.y=443;this.cub.x=307;this.cub.y=449;}
   this.world.env.sound("bellStep");return;
  }
  if(o===gate){
   if(frontier(a)!==4)return;
   this.world.save();return this.world.env.eclipse();
  }
  if(o===west||o===east){
   const sign=o===east?1:-1;
   if(o===west&&!a.room)return this.world.leaveAncient();
   if(o===east&&a.room===frontier(a))return this.say(hint(a));
   this.world.env.sound("bellStep");
   return this.enter(a.room+sign,sign);
  }
  const res=touchRelic(this.s,o,this.t,this.lite);
  if(res.ok){
   this.world.env.sound(res.sound);this.glint=.97;this.fxX=o.x;this.fxY=o.y;
   this.refresh();this.world.save();
  }
  this.say(res.message,res.ok?3.4:1.5);
 }
 hud(){
  const a=this.a,p=this.p;
  let best=92,near=null;
  for(const o of inRoom(a)){
   if(!visible(a,o)||intact(a,o))continue;
   const d=hypot(p.x-o.x,p.y-o.y);
   if(d<best){near=o;best=d;}
  }
  this.near=near;
  const wind=a.room===2&&near&&near===this.target&&near.k==="shrine"&&inWind(windRing(this.t,near.i),this.lite);
  if(this.uiNear===near&&this.uiTag&&(!!this.auto===this.wasAuto)&&wind===this.wind)return;
  this.uiTag="ok";this.wind=wind;this.uiNear=near;this.wasAuto=!!this.auto;
  this.use.hidden=!near||this.wasAuto;
  this.use.classList.toggle("perfect",wind);
  if(near)this.use.innerHTML=key("F")+" "+(wind?"此刻 · 敲铃":useLabel(a,near));
  this.seek.innerHTML=key("Q")+(this.auto?" 停止引路":" 跟随引路");
 }
 step(h){
  const k=this.world.keys,p=this.p,cub=this.cub;
  const dx=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
  const dy=+(!!(k.KeyS||k.ArrowDown))-(!!(k.KeyW||k.ArrowUp));
  const run=k.ShiftLeft||k.ShiftRight,ox=p.x,oy=p.y;
  const v=(run?342:226)*h;
  if(dx||dy){
   if(this.auto)this.stop();
   const factor=v/hypot(dx,dy);
   groundAncient(this.a,p,p.x+dx*factor,p.y+dy*factor);
  }else if(this.auto){
   const o=this.auto,ex=o.x-ox,ey=o.y-oy,len=hypot(ex,ey);
   const stop=o.k==="ground"?0:o===gate?70:55;
   if(len<=stop+1)this.stop();
   else{
    const factor=min(v*(run?1:1.25),len-stop)/len;
    groundAncient(this.a,p,ox+ex*factor,oy+ey*factor);
    if(hypot(p.x-ox,p.y-oy)<.01)this.stop();
   }
  }
  const scale=.84+(p.y-410)*.00033;
  this.look.scale=scale;
  if(stepTravel(p,p.x-ox,p.y-oy,h,264,scale)){
   const f=this.steps[this.slot++%this.steps.length];
   f.x=p.x+(this.slot%2?8:-8);f.y=p.y;f.life=.69;
  }
  for(const f of this.steps)if(f.life>0)f.life-=h;
  const cx=p.x-71*p.face-cub.x,cy=p.y+(abs(cub.x-p.x)<46?-33:7)-cub.y,u=1-Math.exp(-h*6.4);
  cub.run=cx*cx+cy*cy>15;cub.x+=cx*u;cub.y+=cy*u;cub.phase=(cub.phase+hypot(cx,cy)*u/60)%1;
  this.rig.update(p,h,this.look.appearance,true,cub.x<p.x?-1:1,false,this.sky);
  const room=this.a.room,treasure=relics[room]?.at(-1);
  this.treasure218=treasure&&!(this.a.caches&1<<room)&&(room||this.a.hollow)&&
    hypot(p.x-treasure.x,p.y-treasure.y)<338?treasure:null;
  visitSpirit(this,h,.98);
  this.s.cottage.offset+=h;
 }
 tick(dt){
  const h=min(MAX_FRAME_DT,dt);
  if(this.map.hidden){
   this.t+=h;this.acc+=h;
   while(this.acc>=FIXED_DT){this.step(FIXED_DT);this.acc-=FIXED_DT;}
   if(this.noteUntil&&this.t>=this.noteUntil){this.note.hidden=true;this.noteUntil=0;}
   this.life=max(0,this.life-h);this.glint=max(0,this.glint-h);
   if(this.t-this.lastSave>=5){this.world.save();this.lastSave=this.t;}
   this.hud();
  }

  const c=this.view,W=c.clientWidth,H=c.clientHeight;
  if(!(W&&H))return;
  if(this.W!==W||this.H!==H){
   this.W=W;this.H=H;
   this.ratio=min(devicePixelRatio||1,this.lite?1:1.5,2450/W);
   c.width=Math.round(W*this.ratio);c.height=Math.round(H*this.ratio);
   this.z=max(W/1536,H/864);this.ready=false;
  }else if(!this.map.hidden)return;
  const z=this.z,u=this.ready?1-Math.exp(-h*12):1;
  const x=clamp(W*.5-this.p.x*z,W-1536*z,0),y=clamp(H*.64-this.p.y*z,H-864*z,0);
  this.sx=this.ready?this.sx+(x-this.sx)*u:x;this.sy=this.ready?this.sy+(y-this.sy)*u:y;
  this.ready=true;
  drawAncient(this);
 }
}
