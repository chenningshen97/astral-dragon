import {LumiRig} from "./rig.js";
import {stepTravel,resetTravel} from "./motion.js";
import {remember} from "./wildState230.js";
import {FIXED_DT} from "./perf.js";

export function completeIntro(s,choice){
 const j=s.journey230;
 if(j.intro>=5)return false;
 j.intro=5;j.choice=choice===2?2:1;
 const n=s.nursery221;
 if(n.pack.length>=32)return false;
 const p={id:1,quality:1,mood:0,trait:choice===2?3:0,frost:false,talent:1,shiny:false,xp:0,stage:0,
  love:12,serial:n.next++,hunger:75,clean:95,last:-1,care:0};
 n.picked=n.pack.length;n.pack.push(p);remember(s,p,true);
 return true;
}
import {cut230} from "./winterArt230.js";
import {bakeEdge222} from "./meleeArt222.js";
import {spiritGlow} from "./spiritArt217.js";

const {cos,sin,PI,min,max,hypot,abs}=Math;
const choice=(k,v)=>'<button data-chapter="'+k+'">'+v+'</button>';
const trace=[
 ["露弥","昨夜我数到第十二声，钟楼就熄了灯。今早，连风铃都哑了。可我怎么还听得见……有人在哭？"],
 ["月林 · 微弱的铃音","跟着萤光，靠近白虎幼崽。"],
 ["露弥","小家伙，你的爪子受伤了。咦……你咬着的这枚铃铛，和我的星剑刚好能拼上！"],
 ["露弥","冰狼来了！躲在我身后。"],
 ["露弥","第十三声……是从天上的裂缝里传来的！你耳朵上的雪花印，是不是也和它有关？以后就叫你奶糕吧。"]
];
export class Prologue {
 constructor(s,assets,lite,sound,save,finish,style){
  this.s=s;this.a=s.journey230;this.assets=assets;
  this.lite=lite;this.sound=sound;this.save=save;this.finish=finish;
  this.t=this.age=this.acc=this.flash=this.cool=this.hits=this.cut=this.extra=0;
  this.keys={};this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.p={x:this.a.intro===0?630:this.a.intro===1?380:730,y:572,face:1,drawn:0,style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  this.look={player:this.p,atlas:assets,outfit:s.life.outfit,scale:1.6,face:1,appearance:1,drawShadow:true,lite};
  this.sky={weather:"clear"};
  resetTravel(this.p);bakeEdge222();
  const root=this.root=document.createElement("section");
  root.id="prelude230";
  root.innerHTML='<canvas width="1536" height="864"></canvas><header><small>铃谷纪行　 /　 序章</small>消失的第十三声</header>'+choice("skip","跳过序章　Esc")+'<div role="status"></div>';
  this.c=root.querySelector("canvas").getContext("2d",{alpha:false});
  document.body.append(root);
  this.box=root.querySelector("div");
  root.onclick=e=>{
   const id=e.target.closest("button")?.dataset.chapter;
   if(id==="skip")this.key("Escape");
   else if(id==="keep"){this.skip=false;this.render();}
   else if(id==="end")this.exit(1);
   else if(id==="choice2")this.exit(2);
   else if(id==="step"||id==="strike")this.key(id==="strike"?"KeyJ":"KeyF");
   else if(!this.skip&&e.target.tagName==="CANVAS"&&this.a.intro===1){
    const r=e.target.getBoundingClientRect();
    this.target={x:1536*(e.clientX-r.left)/r.width,y:864*(e.clientY-r.top)/r.height};
   }
  };
  this.render();this.draw();
 }
 render(){
  const i=this.a.intro,[name,text]=trace[i];
  this.box.className=this.skip?"":i===1||i===3?"exercise":"";
  if(this.skip){
   this.box.innerHTML='<b>跳过序章？</b><p>将直接回到铃兰小镇。奶糕会在浮空家园等你，主线从米菈开始。</p>'+choice("keep","继续序章　Esc")+choice("end","跳过并结缘　F");return;
  }
  const action=i===1?choice("step","WASD 移动　·　F 跟随萤光"):i===3?choice("strike","J 星剑连斩　"+this.hits+" / 3"):i===4?choice("step","轻轻抱起　F")+choice("choice2","并肩出发　2"):choice("step",i===2?"举起星剑　F":"去月林看看　F");
  this.box.innerHTML="<b>"+name+"</b><p>"+text+"</p>"+action;
 }
 next(){
  this.a.intro++;this.age=0;this.target=null;
  if(this.a.intro===1){this.p.x=380;this.p.y=572;}
  this.sound(this.a.intro===4?"level":"bellStep");
  this.save();this.render();
 }
 exit(choice){
  completeIntro(this.s,choice);
  this.root.remove();this.sound("bellBloom");this.finish();
 }
 key(k,repeat=false){
  if(repeat)return;
  if(k==="Escape"){this.skip=!this.skip;this.keys={};this.render();return;}
  const accept=k==="KeyF"||k==="Space"||k==="Enter"||k==="KeyE";
  if(this.skip){if(accept)this.exit(1);return;}
  this.keys[k]=1;
  const n=this.a.intro;
  if(n===3&&(k==="KeyJ"||accept)){this.extra=.32;return;}
  if(n===4&&(k==="Digit2"||k==="KeyK"))return this.exit(2);
  if(!accept)return;
  if(n===4)this.exit(1);
  else if(n===1)this.target={x:798,y:570};
  else this.next();
 }
 tick(dt){
  if(!this.skip){
   this.acc+=min(.05,dt);
   while(this.acc>=FIXED_DT){this.acc-=FIXED_DT;this.step(FIXED_DT);}
  }
  this.draw();
 }
 step(h){
  this.t+=h;this.age+=h;
  const p=this.p,n=this.a.intro,k=this.keys,x=p.x,y=p.y;
  this.cool=max(0,this.cool-h);this.flash=max(0,this.flash-h);this.cut=max(0,this.cut-h);
  p.attack=max(0,p.attack-h);
  if(n===1){
   let dx=(k.KeyD||k.ArrowRight||0)-(k.KeyA||k.ArrowLeft||0);
   let dy=(k.KeyS||k.ArrowDown||0)-(k.KeyW||k.ArrowUp||0);
   if(dx||dy)this.target=null;
   if(this.target){dx=this.target.x-x;dy=this.target.y-y;if(hypot(dx,dy)<6)this.target=null;}
   const d=hypot(dx,dy)||1;
   p.x=max(205,min(1130,x+dx*285*h/d));p.y=max(430,min(645,y+dy*285*h/d));
   if(hypot(p.x-880,p.y-570)<151)this.next();
  }else if(n===2||n===4){
   const goal=719;
   p.x+=(goal-p.x)*min(1,5*h);p.y+=(570-p.y)*min(1,5*h);
   if(abs(goal-p.x)<1)p.face=1;
   p.drawn=0;
  }else if(n===3){
   p.face=p.drawn=1;
   if(this.hits===3){if(!this.cool){p.drawn=0;this.next();}}
   else if(!this.cool&&(this.extra>0||k.KeyJ)){
    this.cool=this.hits===2?.66:.32;p.combo=this.hits++;p.attack=p.total=.32;
    this.cut=.3;this.flash=.2;this.extra=0;
    this.sound(this.hits===3?"bellBloom":"bellStep");this.render();
   }
   this.extra=max(0,this.extra-h);
   p.x+=(940-p.x)*min(1,7*h);p.y+=(570-p.y)*min(1,7*h);
  }
  stepTravel(p,p.x-x,p.y-y,h,285,1.6);this.look.face=p.face;
  p.starAngle=this.t*1.5;
  this.rig.update(p,h,1,true,-1,false,this.sky);
 }
 draw(){
  const {p,t,c,assets,lite,age}=this,n=this.a.intro;
  c.save();
  const zoom=n===1?1:n===4?1.04:1.12;
  c.translate(768+(lite?0:sin(t*90)*this.flash*17),432);c.scale(zoom,zoom);c.translate(-768,-432);
  const bg=n===0?assets.village:assets.grove;
  c.drawImage(bg,0,0,1536,864);
  c.fillStyle=n===0?"#1a234e9a":"#0e194760";c.fillRect(0,0,1536,864);
  if(!lite)for(let i=0;i<39;i++){
   const x=(i*157+29*t)%1536,y=90+(i*97)%615+21*sin(t+i);
   spiritGlow(c,i%4,x,y,5+5*sin(t*2+i));
  }
  if(n===4){
   const open=min(1,age*1.48);
   c.save();c.translate(815,209);c.scale(open,1);
   spiritGlow(c,1,0,0,232);spiritGlow(c,0,0,0,123);
   c.fillStyle="#2d2068";c.strokeStyle="#fff9df";c.lineWidth=4;
   if(!lite){
    c.save();c.rotate(t*.36);c.scale(1,.58);
    for(let i=0;i<16;i++){
     c.rotate(PI/8);c.strokeStyle=i%2?"#92ecff":"#ffdc92";c.lineWidth=i%2?2:3;
     c.beginPath();c.arc(0,0,156,0,.32);c.stroke();
     c.fillStyle="#fffad7";c.fillRect(140,-1,9+i%2*9,3);spiritGlow(c,2,156,0,9);
    }
    c.restore();
   }
   c.beginPath();c.moveTo(-138,-36);c.lineTo(-28,-46);c.lineTo(44,-133);c.lineTo(25,-30);
   c.lineTo(140,-24);c.lineTo(26,8);c.lineTo(-40,109);c.lineTo(-22,0);
   c.closePath();c.fill();c.stroke();
   for(let i=0;i<7;i++)spiritGlow(c,1,cos(i+t)*27,sin(i+t)*22,13);
   c.restore();
  }
  if(n===0){spiritGlow(c,2,935,419,62);}
  if(n>0){
   if(n===1){
    for(let i=1;i<12;i++){
     const f=(i+t*2)%12/12;
     spiritGlow(c,2,p.x+(880-p.x)*f,p.y+(570-p.y)*f-15*sin(f*PI),10);
    }
   }
   const awake=n===4||n===3&&this.hits===3;
   const retreat=n===3?min(1,age*4):n===4?max(0,1-age*2):0;
   c.save();c.translate(880-retreat*163,578+retreat*18);c.fillStyle="#13113d50";c.beginPath();c.ellipse(0,-3,70,14,0,0,PI*2);c.fill();
   c.scale(retreat>.5?1:-1,1);const h=(awake?151:119)+3*sin(t*3);
   spiritGlow(c,2,0,-48,148+sin(t*3)*21);
   if(awake)c.drawImage(assets.brood221,270,312,306,293,-h*.52,-h,h*1.04,h);
   else c.drawImage(assets.brood221,575,349,293,252,-h*.58,-h,h*1.16,h);
   c.restore();
  }
  if(n===3){
   const a=this.hits===3?max(0,(this.cool-.28)/.38):1;
   c.save();c.translate(1112+230*max(0,1-age*3)+this.flash*150,572-7*abs(sin(t*6)));c.scale(-1,1);
   c.globalAlpha=a;c.drawImage(assets.snowkit222,607,326,325,295,-100,-182,200,182);
   c.fillStyle="#331331";c.fillRect(-71,-214,142,11);c.fillStyle="#ff756a";c.fillRect(-68,-211,136*(1-this.hits/3),5);
   c.restore();
  }
  this.rig.draw(c,p.x,p.y,this.look);
  if(this.cut>0)cut230(c,0,this.hits%2?1:-1,p.x,p.y-92,1115,472,1-this.cut/.3,this.hits===3,lite);
  if(age<.24&&!lite){c.globalAlpha=.24-age;c.fillStyle="#d5efff";c.fillRect(0,0,1536,864);}
  c.restore();
 }
}
