import {seaState,coasts,objects219,target219,accessible,sub,tide,ebb,waitEbb,schedule,unlockTide,
 rotateCurrent,shellMusic,dig,letter,trade,hoard,forage,cultivate,aquarium,castLine,fishNames,aiming,compass,voices} from "./sea219.js";
import {weatherAt} from "./weather.js";
import {wait21,hour21,day21} from "./calendar21.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {LumiRig} from "./rig.js";
import {resetTravel,stepTravel} from "./motion.js";
import {visitSpirit} from "./spiritAI217.js";
import {advanceTravel} from "./spirits217.js";
import {bondRide221,mount219,cycle219,rideSpeed219,rideName219,stepRide219} from "./ride219.js";
import {paintSea219} from "./seaArt219.js";

const {max,min,hypot,sin,cos,abs,exp}=Math;
const button=(id,label,cl="",disabled=false)=>'<button type="button" class="'+cl+'" data-action="road:sea:'+id+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const skin='<canvas id="seaView" aria-label="月下潮声 · 海域探索"></canvas><div class="seaUi">'+
 '<div class="seaTitle"><i></i><div><small>沧 海 遗 梦</small><strong></strong><span></span></div><em><b></b></em></div>'+
 '<div class="seaNav">'+button("chart","海域图　<kbd>M</kbd>")+button("ride","骑乘","saddle")+button("exit","返回原野","depart")+'</div>'+
 '<div class="seaFoot">'+button("seek","目标","seaGoal")+button("use","互动","seaUse")+'<div class="seaHelp"></div></div>'+
 '<div class="seaNote" hidden></div></div><div class="seaWindow" hidden></div>';
const clamp=(n,lo,hi)=>max(lo,min(hi,n));
export function shoreOffset(view,world,focus,scale){
 const extra=view-world*scale;
 return extra>=0?extra*.5:clamp(view*.5-focus*scale,extra,0);
}
const titles=["潮息螺","花开有时","致十六年后","月下摇篮曲","沧海遗梦","海边日记","蓝色的星河"];
const tasks=["找到拾贝少女汐铃","转动三块潮石","寻找雾帆船长","拜访人鱼祭司","与沧海龙姬对话","安置你的观赏鱼","寻找夜明珠"];
const music=["bellStep","bellPet","bellBloom"];
function objective(w){
 const a=w.a,r=a.room,b=w.s.sky.battle.tide;
 if(r<4&&r<a.open)return "前往"+coasts[r+1][0];
 if(r===0&&a.told)return ebb(w.s)||a.ride===3?"拾起海边的潮息螺":"骑玄武或在螺旁等退潮";
 if(r===1)return w.target.title+" · 引水向"+compass[aiming[w.target.i]];
 if(r===2)return a.chart===1?"在船尾的海星下挖掘":a.chart===2?"把信带给雾帆船长":tasks[r];
 if(r===3&&a.rescued)return "月 · 潮 · 星 · 月　"+a.song+" / 4";
 if(r===4&&b?.wins)return b.recruited?"龙姬已获救 · 可重温":"回望深海 · 可重温";
 if(r===6&&a.stash&8)return "夜明珠已寻回";
 return tasks[r];
}
function chart(w){
 const a=w.a,s=w.s;
 let html='<div class="seaGrid">';
 coasts.forEach(([title,pic,help],i)=>{
  const open=accessible(a,i),here=a.room===i;
  html+=button("go"+i,'<div style="background-image:url(./art/'+pic+'.webp)"><small>'+
   (here?"所在海域":open?"前往　›":i===6?"珊瑚礁东北":"尚未抵达")+'</small></div><strong>'+title+'</strong><span>'+help+'</span>',here?"here":"",!open||here);
 });
 return html+'<article>贝壳　'+a.shells+'<br>寄居蟹　'+a.crabs+'<br>珍珠　'+a.pearls+'<br>秘宝　'+a.stash.toString(2).replace(/0/g,"").length+' / 4</article></div>'+
 '<p>'+(a.notes&1?"藏宝图 · 珊瑚迷宫东北的蓝色石洞，藏着一颗夜明珠。":"点选已达海域可直接前往。藏在礁石后的洞窟，需要先找到入口。")+'</p>'+
 (s.sky.battle.tide?.recruited?button("ally",s.sky.battle.tide.follow?"让龙姬休息":"邀请龙姬同行"):"");
}
export class SeaWalk{
 constructor(world,mode){
  this.world=world;this.s=world.s;this.a=this.s.sea??=seaState();
  this.assets=world.assets;this.lite=world.lite;this.sky=weatherAt(this.s);
  this.t=this.acc=this.lastSave=this.next=this.drift=this.swim=this.stroke=this.jumping=0;
  this.zoom=this.lens=1;this.ally={x:0,y:0};this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.p={x:0,y:0,face:1,drawn:0,style:world.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:.91,lite:this.lite,drawShadow:true,face:1};
  this.mount=mount219();
  this.wake=new Float32Array(72);this.cursor=0;this.lastWake=-1;
  this.root=document.createElement("section");this.root.id="tide219";this.root.innerHTML=skin;
  world.root.dataset.mode="sea";world.root.appendChild(this.root);
  const el=k=>this.root.querySelector(k);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.panel=el(".seaWindow");this.note=el(".seaNote");this.goal=el(".seaGoal");
  this.use=el(".seaUse");this.label=el(".seaTitle strong");this.time=el(".seaTitle span");
  this.meter=el(".seaTitle b");this.saddle=el(".saddle");this.help=el(".seaHelp");
  const a=this.a,start=mode==="altar"&&a.open===4?4:a.inside?a.room:0;
  if(mode==="bay219"||mode==="coast"||!a.inside)a.bay=mode==="bay219";
  if(a.bay)el(".depart").textContent="返回海湾";
  a.inside=true;
  this.enter(start,1);this.install();
 }
 install(){
  const c=this.view;
  c.oncontextmenu=e=>e.preventDefault();
  c.onwheel=e=>{
   if(this.mode||e.ctrlKey)return;
   e.preventDefault();
   this.lens=clamp(this.lens*Math.exp(-Math.sign(e.deltaY)*.14),1,1.96);
  };
  c.ondblclick=()=>{this.lens=1;this.blur();};
  c.onpointerdown=e=>{
   if(e.button===2)return this.blur();
   if(e.button||this.mode)return;
   const x=(e.offsetX*c.width/this.W-this.offsetX)/this.scale,y=(e.offsetY*c.height/this.H-this.offsetY)/this.scale;
   if(x<0||x>1536||y<0||y>864)return;
   for(const o of this.all){
    if(o.hidden||abs(x-o.x)>65||y<o.y-(o.h||80)-46||y>o.y+21)continue;
    if(hypot(this.p.x-o.x,this.p.y-o.y)<108)return this.interact(o);
    this.auto=o;return;
   }
   this.auto={x:clamp(x,80,1456),y:clamp(y,277,724),key:"ground"};
  };
 }
 blur(){this.auto=null;this.world.keys={};}
 save(){this.world.save();this.lastSave=this.t;}
 sound(k="bellStep"){this.world.env.sound(k);}
 tell(s){
  if(!s)return;
  this.note.textContent=s;this.note.hidden=false;this.until=this.t+3;this.next=0;
 }
 enter(r,dir=1){
  const a=this.a,p=this.p;
  if(!accessible(a,r))return this.tell(coasts[a.room][2]);
  this.dismiss();a.room=r;this.wet=sub(r);this.all=objects219(r);
  this.target=target219(a,this.all);
  if(a.bay&&r===0)this.all[0].title="返回海湾";
  this.note.hidden=true;this.near=null;
  p.x=r===5?620:r===4?587:dir<0?1307:dir===0?731:r===0?519:265;
  p.y=r===5?618:r===4?563:r===0?617:496;
  if(dir===0){p.x=r===0?329:1160;p.y=r===0?359:392;}p.face=dir<0?-1:1;
  this.cx=p.x;this.cy=p.y-82;this.ally.x=p.x-116;this.ally.y=p.y;
  this.wake.fill(0);this.jumping=this.drift=this.swim=0;
  this.mount.x=NaN;stepRide219(this.mount,p,0,r===5?-1:a.ride);bondRide221(this.mount,this.s);
  this.spirit=null;this.rig.reset();resetTravel(p);
  this.label.textContent=coasts[r][0];this.arrival=this.t;this.stamp=null;
  this.saddle.hidden=r===5;
  this.updateObjects(0);this.hud();this.save();
 }
 dismiss(){
  this.mode="";this.panel.hidden=true;this.panel.innerHTML="";this.blur();this.next=0;
 }
 open(mode,name,html){
  this.blur();this.mode=mode;this.note.hidden=true;
  this.panel.innerHTML='<section class="window219 '+mode+'"><header><div><small>月 下 潮 声　 /　 '+coasts[this.a.room][0]+'</small><h2>'+name+'</h2></div>'+button("close","返回　<kbd>Esc</kbd>")+'</header>'+html+'</section>';
  this.panel.hidden=false;
 }
 say(name,lines){
  this.lines=lines;this.speaker=name;this.line=0;this.speak();
 }
 speak(){
  this.open("speak",this.speaker,'<p>'+this.lines[this.line]+'</p>'+button("more",this.line+1===this.lines.length?"记下了　F":"继续　F","sun"));
 }
 leave(){
  this.a.room=0;this.world.leaveSea();
 }
 key(k,repeat){
  if(repeat)return;
  if(k==="Escape")return this.mode?this.dismiss():this.a.room?this.enter(this.a.room===6?1:this.a.room===5?0:this.a.room-1,this.a.room>=5?0:-1):this.leave();
  if(k==="KeyM"&&(!this.mode||this.mode==="chart"))return this.click("chart");
  if(k==="KeyF"||k==="KeyE"||k==="Enter"||k==="Space"&&this.mode){
   if(this.mode==="speak")return this.click("more");
   if(this.mode==="fishing")return this.click("catch");
   if(this.mode==="wait")return this.click("wait");
   if(!this.mode)return this.click("use");
  }
  if(this.mode)return;
  if(k==="KeyB")return this.click("ride");
  if(k==="KeyQ")return this.click("seek");
  if(k==="Space"&&this.a.ride===1&&this.a.room!==5&&!this.jumping){this.jumping=.48;this.sound();return;}
  this.world.keys[k]=true;
 }
 click(id){
  const a=this.a,s=this.s;
  if(id==="close")return this.dismiss();
  if(id==="chart"&&(!this.mode||this.mode==="chart"))return this.mode?this.dismiss():this.open("chart","海域图",chart(this));
  if(this.mode){
   const i=Number(id.slice(-1));
   if(this.mode==="chart"){
    if(/^go[0-6]$/.test(id)&&accessible(a,i)){this.sound();return this.enter(i);}
    if(id==="ally"&&s.sky.battle.tide?.recruited){const b=s.sky.battle.tide;b.follow=!b.follow;this.save();this.dismiss();this.tell(b.follow?"沧海龙姬加入同行。":"龙姬回到了祭坛。");}
   }else if(this.mode==="speak"&&id==="more"){
    if(++this.line<this.lines.length)return this.speak();
    this.dismiss();
   }else if(this.mode==="wait"&&id==="wait"){
    waitEbb(s);this.dismiss();this.sound();if(this.waitAt==="conch")this.tell(unlockTide(s));else this.tell("海风吹过裙角，潮水退去了。");
   }else if(this.mode==="sleep"&&id==="sleep"){
    wait21(s,7);this.dismiss();this.tell("海风捎来了清晨的第一封信。");
   }else if(this.mode==="shop"&&/^buy[0-4]$/.test(id)){
    const msg=trade(s,i);this.shop(msg||"库存不足，或今天已经买过了。");
   }else if(this.mode==="tank"&&/^put[0-3]$/.test(id)){
    if(aquarium(s,i)){this.sound("bellPet");this.tank();}
   }else if(this.mode==="fishing"&&id==="catch"){
    const msg=castLine(s,this.t-this.cast);this.dismiss();this.tell(msg);this.sound("bellPet");
   }
   this.save();return;
  }
  if(id==="ride"&&a.room!==5){
   this.tell(cycle219(s,this.wet));this.sound("bellPet");
   this.jumping=0;stepRide219(this.mount,this.p,0,a.ride);bondRide221(this.mount,this.s);this.save();return;
  }
  if(id==="exit")return this.leave();
  if(id==="seek"){this.auto=this.target=target219(a,this.all);return;}
  if(id==="use"){
   this.find();
   if(this.near)return this.interact(this.near);
   this.tell("靠近光标后按 F 互动，或按 Q 跟随下一条线索。");
  }
 }
 shop(msg=""){
  const a=this.a;
  this.open("shop","海獭行商 · 拾潮",'<p>星币 '+this.s.coins+'　贝壳 '+a.shells+'　寄居蟹 '+a.crabs+'　珍珠 '+a.pearls+'</p>'+
   button("buy0","12 星币　换贝壳 ×2")+button("buy1","寄居蟹　换 45 星币")+button("buy2","珍珠　换 12 星矿")+
   button("buy3",a.lights?"星海灯已点亮":"两枚珍珠　换星海灯","",a.lights)+button("buy4","18 星币　换藏宝图","",a.bought===day21(this.s))+'<p>'+msg+'</p>');
 }
 tank(){
  let body='<p>把喜欢的鱼放进水族箱。点亮四种图鉴，就能看见一整群流动的星光。</p>';
  fishNames.forEach((n,i)=>{body+=button("put"+i,'<i style="background-position:'+i*100/3+'% 0"></i>'+n+'　'+(this.a.tank&1<<i?"收回":this.a.found&1<<i?"放入":coasts[[0,1,2,6][i]][0]),"",!(this.a.found&1<<i));});
  this.open("tank","潮汐水族箱",body);
 }
 interact(o){
  if(this.mode||o.hidden||hypot(this.p.x-o.x,this.p.y-o.y)>109)return;
  this.blur();const a=this.a,s=this.s,r=a.room,i=o.i;
  this.sound();this.next=0;
  switch(o.key){
   case "next":return this.enter(r+1);
   case "back":return this.key("Escape");
   case "house":return this.enter(5);
   case "guide":
    if(!a.told)this.say("拾贝人 · 汐铃",["你也有一对小角？昨夜，一只海螺把你的名字喊了一百遍。","往东走。退潮时捡起发亮的螺，水底也能呼吸。潮水太高就骑玄武，它认得那条老路。"]);
    else this.say("汐铃",[s.sky.battle.tide?.recruited?"她终于肯上岸看一眼了。小屋的茶，正好够三个人喝。":"妈妈说，十六年前有条龙，整夜整夜在这片海上唱歌。"]);
    a.told=true;break;
   case "conch":
    if(a.open)return this.enter(1);
    if(!a.told||ebb(s)||a.ride===3){this.tell(unlockTide(s));break;}
    // fall through to an explicit, reversible choice before advancing the clock
   case "seat":
    this.waitAt=o.key;this.open("wait","潮起潮落","<p>浪沫漫过脚尖。可以坐一会儿，等到下一次低潮，或返回后按 B 骑上玄武。</p>"+button("wait","等到低潮　F","sun"));break;
   case "crab":case "gather":this.tell(forage(s,o.key==="crab"));break;
   case "flow":this.tell(rotateCurrent(s,i)||"三股洋流已汇入沉船墓地。");break;
   case "cave":a.cave=true;return this.enter(6);
   case "vault":return this.world.enterVault(2);
   case "captain":{
    const line=letter(s);
    this.say("雾帆船长",a.chart===3?["「露弥，月升时，替妈妈去王城唱一首歌。那位守海的朋友，已经孤单太久了。」",line||"船长的帽檐轻轻动了一下。顺风，小水手。"]:["出海那天，有位母亲托我带封信给未来的女儿。我等了十六年，信却沉到海底。",line||"顺着海图往东找，船尾的海星记得。"]);break;
   }
   case "dig":this.tell(dig(s,i)||(a.chart?"这里已经找过了。":"先问问船长。"));break;
   case "seer":a.rescued=true;this.say("人鱼祭司",["当年，为了送你平安上岸，龙姬把自己的心跳锁进了四根潮柱。","想见她，就把你母亲的摇篮曲唱完。月、潮、星、月。"]);break;
   case "song":this.sound(music[i]);this.tell(a.rescued?shellMusic(s,i)||"祭坛的大门已经开启。":"向祭司请教这首曲子吧。");break;
   case "citizen":this.say("采珠人",[hour21(s)>17?"月色亮起来，海螺会替我们守夜。":"每年这一天，我们都会为岸上的孩子留一颗珍珠。"]);break;
   case "memory":a.notes|=2;this.say("母亲的回声",["「她教你游泳，我教你走路。你呀，最先学会的是朝她伸手。」","「看准潮柱亮起的时候，打碎它。别让她一个人困在这里。」"]);break;
   case "altar":this.save();return this.world.env.seaBoss();
   case "hoard":this.tell(hoard(s,i));break;
   case "fish":
    this.cast=this.t;this.open("fishing","听潮垂钓",'<p>浮标进入金色区时按空格收线。</p><div class="bite"><i></i></div>'+button("catch","收线　Space","sun"));
    this.float=this.panel.querySelector(".bite i");break;
   case "vendor":this.shop();break;
   case "tank":this.tank();break;
   case "sleep":this.open("sleep","窗边小憩","<p>时间将前进至翌日清晨，潮池会重新出现贝壳和寄居蟹。</p>"+button("sleep","睡到明早","sun"));break;
   case "farm":this.tell(cultivate(s));break;
   case "guest":this.say("汐铃",["你听，鱼缸在唱歌。白天我在海边拾贝，到了晚上，就来替你添盏灯。"]);break;
  }
  this.target=target219(a,this.all);this.save();
 }
 updateObjects(h){
  const {a,s,p,t}=this,cal=schedule(s),rate=h?1-exp(-1.1*h):1;
  this.sky=weatherAt(s);this.target=target219(a,this.all);
  for(const o of this.all){
   const k=o.key;
   o.hidden=k==="hoard"&&!!(a.stash&1<<o.i)||k==="dig"&&!!(a.dig&1<<o.i)||
    (k==="crab"||k==="gather")&&a.dawn===day21(s)&&!!(a.pick&(k==="crab"?4:a.room===6?2:1))||
    k==="guest"&&cal!==3||k==="guide"&&cal===3&&a.told||k==="vendor"&&a.room===0&&cal===3;
   if(o.hidden)continue;
   if(k==="crab"){
    const away=hypot(o.x-p.x,o.y-p.y)<145;
    o.x=o.baseX+sin(t*1.6)*58+sin(t*3)*6+(away?11:0);
    o.y=o.baseY+cos(t*1.6)*24;o.face=cos(t*1.6)>0?1:-1;
   }
   if(k==="citizen"||k==="guide"||k==="guest"||k==="vendor"){
    const nr=k==="guide"&&!a.told||k==="vendor"?0:cal===1?72:cal===2?-58:0;
    const tx=o.baseX+nr+sin(t*.76+o.i)*9;
    o.face=tx>o.x?1:-1;o.x+=(tx-o.x)*rate;o.y+=(o.baseY+sin(t*.53)*7-o.y)*rate;
   }
  }
 }
 find(){
  let dist=108;this.near=null;
  for(const o of this.all){
   if(o.hidden)continue;
   const d=hypot(this.p.x-o.x,this.p.y-o.y);
   if(d<dist){dist=d;this.near=o;}
  }
 }
 hud(){
  const {a,s,sky}=this;
  this.find();this.target=target219(a,this.all);
  const n=this.near,hr=hour21(s),low=ebb(s);
  const stamp=[a.room,a.open,a.ride,hr,low,this.target.title,n?.title,n?.i,a.song,a.chart,a.told,a.rescued,a.stash].join();
  this.meter.style.transform="scaleX("+tide(s).toFixed(2)+")";
  if(stamp===this.stamp)return;
  this.stamp=stamp;
  this.time.textContent=(hr<10?"0":"")+hr+" 时　·　"+(low?"低潮":"涨潮")+"　·　"+(this.wet?"潜游":a.room===5?"室内":sky.weatherName);
  this.saddle.innerHTML=rideName219(s)+"　<kbd>B</kbd>";
  this.goal.innerHTML="<small>✦　"+titles[a.room]+"</small><strong>"+objective(this)+"</strong><kbd>Q</kbd>";
  this.use.hidden=!n;
  if(n)this.use.innerHTML="<kbd>F</kbd>　"+(n.key==="flow"?n.title+"　"+compass[a.compass[n.i]]+" → "+compass[aiming[n.i]]:n.key==="conch"&&a.open?"潜入珊瑚迷宫":n.title);
  this.help.innerHTML="<kbd>WASD</kbd> 移动　滚轮缩放　<kbd>Shift</kbd> 加速　"+(a.ride===1&&a.room!==5?"<kbd>空格</kbd> 跳跃":"<kbd>F</kbd> 互动");
 }
 step(h){
  const {a,p,t,world,ally}=this,k=world.keys,ox=p.x,oy=p.y;
  const id=a.room===5?-1:a.ride,fast=k.ShiftLeft||k.ShiftRight;
  const v=(fast?336:216)*rideSpeed219(id,this.mount)*(id===3&&this.wet?1.45:1);
  let dx=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
  let dy=+(!!(k.KeyS||k.ArrowDown))-(!!(k.KeyW||k.ArrowUp));
  if(dx||dy)this.auto=null;
  if(this.auto){
   const o=this.auto;
   dx=o.x-p.x;dy=o.y-p.y;
   if(o.hidden||hypot(dx,dy)<(o.key==="ground"?4:65)){this.auto=null;dx=dy=0;}
  }
  const d=hypot(dx,dy)||1;
  this.jumping=max(0,this.jumping-h);
  const speed=v*(this.jumping?1.55:this.auto&&!fast?1.2:1);
  if(this.jumping&&!dx&&!dy)dx=p.face;
  let x=dx*speed/d,y=dy*speed/d;
  if(a.room===1&&id!==3){
   for(const o of this.all){
    if(o.key!=="flow"||a.compass[o.i]===aiming[o.i])continue;
    const dist=hypot(ox-o.x,oy-o.y);
    if(dist>76&&dist<186){
     const f=sin((dist-76)*Math.PI/110)*93,dir=a.compass[o.i]*Math.PI*.5;
     x+=cos(dir)*f;y+=sin(dir)*f;
    }
   }
  }
  const smooth=this.wet?1-exp(-h*17):1;
  p.x=clamp(ox+(p.vx+(x-p.vx)*smooth)*h,74,1462);
  p.y=clamp(oy+(p.vy+(y-p.vy)*smooth)*h,278,725);
  const sp=hypot(p.x-ox,p.y-oy)/h;
  this.swim+=(min(1,sp/216)-this.swim)*(1-exp(-h*10));
  this.stroke+=min(sp,330)*h*.036;
  this.drift+=(clamp((p.y-oy)/h/560,-.35,.35)-this.drift)*(1-exp(-h*8));
  const scale=this.look.scale=.93+(p.y-510)*.00044;
  const boot=stepTravel(p,p.x-ox,p.y-oy,h,264,scale);
  if((this.wet||id>=0?sp>16&&t-this.lastWake>.066:boot)){
   this.lastWake=t;const j=(this.cursor++%24)*3;
   this.wake[j]=p.x+(this.wet?-40*p.face:this.cursor%2?8:-8);
   this.wake[j+1]=p.y-(this.wet?44:0);this.wake[j+2]=t+1;
  }
  stepRide219(this.mount,p,h,id,!!fast);
  if(this.jumping&&id===1)this.mount.jump=sin(Math.PI*this.jumping/.48);
  else this.mount.jump=0;
  if(!this.wet&&id===-1)this.rig.update(p,h,this.look.appearance,true,false,false,this.sky);
  if(id===-1)visitSpirit(this,h,1,a.room===5);
  else advanceTravel(this.s,h,sp*h,null,id);
  ally.x+=(p.x-p.face*122-ally.x)*(1-exp(-h*4));
  ally.y+=(p.y-15-ally.y)*(1-exp(-h*4));
  this.s.cottage.offset+=h;
 }
 tick(dt){
  const h=min(MAX_FRAME_DT,dt);
  this.t+=h;
  if(!this.mode){
   this.updateObjects(h);this.acc+=h;
   while(this.acc>=FIXED_DT){this.step(FIXED_DT);this.acc-=FIXED_DT;}
   if(this.t-this.lastSave>5)this.save();
   if(this.t>=this.next){this.hud();this.next=this.t+.065;}
   if(this.until&&this.t>this.until){this.note.hidden=true;this.until=0;}
  }else if(this.mode==="fishing")this.float.style.left=(50+50*sin((this.t-this.cast)*3.4+.88))+"%";
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!W||!H)return;
  if(W!==this.W||H!==this.H){
   this.W=W;this.H=H;const res=min(devicePixelRatio||1,this.lite?1:1.5,2450/W);
   v.width=Math.round(W*res);v.height=Math.round(H*res);this.fit=min(v.width/1536,v.height/800);
  }
  // Follow with a short ease-out. Clamp to the
  // painted bounds and share the inverse transform with click navigation.
  const k=1-exp(-h*11);
  this.zoom+=(this.lens-this.zoom)*k;
  if(abs(this.zoom-this.lens)<.0005)this.zoom=this.lens;
  this.cx+=(this.p.x-this.cx)*k;this.cy+=(this.p.y-82-this.cy)*k;
  this.scale=this.fit*this.zoom;
  this.offsetX=shoreOffset(v.width,1536,this.cx,this.scale);
  this.offsetY=shoreOffset(v.height,864,this.cy,this.scale);
  paintSea219(this);
 }
}
