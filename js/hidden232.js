import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {weatherAt} from "./weather.js";
import {FOUR,stageArt} from "./spirits217.js";
import {secretNames,heirlooms,guides,embers,lamps,targets,clamp232,distance,
 bridge,stairs,stairX,walk232,challenge232,pulse232,strike232,cast232,newVisit232,
 turnVane,greetWisp,lightLamp,reward232} from "./hiddenState232.js";
import {paintHidden232,spill232} from "./hiddenArt232.js";

const {min,max,abs,hypot,exp}=Math;
const button=(id,label)=>'<button type="button" data-action="road:extra:'+id+'">'+label+'</button>';
const shell='<canvas aria-label="隐境探索，点选地面移动，点选物件自动靠近互动"></canvas>'+
 '<div class="h-title"><div><small></small><h2></h2><span></span></div><i></i>'+
 button("out","离开　Esc")+'</div>'+
 '<div class="h-event" role="status" hidden></div>'+
 '<div class="h-duel" hidden><strong></strong><div><i></i></div><span></span></div>'+
 '<div class="h-tips"><div></div><nav>'+button("skill","")+button("dash","空格　冲刺")+button("use","")+'</nav></div>';
const node=(type,x,y,name,i=-1)=>({type,x,y,name,i});
const flowLines=["泉眼向上","泉眼向右","泉眼向下","泉眼向左"];
const fairy=["拂晓","午后","薄暮"];
const glints=[
 "「花开前，我先叫醒叶子上的露水。」",
 "「别把吊桥摇得太响，蜜蜂在午睡呢。」",
 "「从树顶看下去，铃谷的灯都是小小的星星。」"
];
const goalText=[
 "转动水轮，让指针指向金星",
 "召唤白虎，跟随足迹寻找叶精灵",
 "循日、星、月之序点亮三盏灯"
];
function fixtures(id){
 if(!id)return [
  node("exit",130,530,"回到原野"),node("chest",1365,482,"拾取月泉珠"),
  node("wheel",354,629,"转动水轮",0),node("wheel",554,466,"转动水轮",1),
  node("wheel",735,625,"转动水轮",2),node("span",975,553,"凝结冰桥")
 ];
 if(id===1)return [
  node("exit",135,603,"回到原野"),node("chest",972,350,"拾取神木心叶"),
  ...[[426,549],[1178,636],[860,409]].map(([x,y],i)=>node("leaf",x,y,"轻唤"+fairy[i],i))
 ];
 return [
  node("exit",138,541,"回到原野"),node("chest",1310,565,"拾取暮星羽"),
  ...[432,769,1110].map((x,i)=>node("lamp",x,i===1?452:643,"点燃"+lamps[i]+"灯",i)),
  node("lord",772,530,"挑战守夜星使")
 ];
}
export class Hidden232{
 constructor(world,id){
  this.world=world;this.id=id;this.s=world.s;this.assets=world.assets;this.lite=world.lite;
  this.sound=world.env.sound;this.v=this.s.veil232;this.bit=1<<id;
  this.q=newVisit232(id,this.v);this.nodes=fixtures(id);this.vanes=[...this.q.flow];
  this.p={x:307,y:id===1?642:494,face:1,drawn:0,style:world.p.style,
   ars:{weapon:0},buff:0,attack:0,cast:0,dash:0,hitTimer:0,combo:0};
  resetTravel(this.p);
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,
   scale:1.04,lite:this.lite,drawShadow:true,face:1};
  const kin=!id&&!this.cleared?0:guides[id],member=this.s.spirits?.pack?.[kin];
  this.pet={id:kin,x:203,y:this.p.y+33,face:1,run:0,phase:0,turn:0,
   tier:member?.owned?stageArt(member):2,gear:member?.owned?member.gear:0,age:0,mode:""};
  this.pool=Array.from({length:96},()=>({age:0}));
  this.acc=this.t=this.check=this.cool=this.until=this.hint=this.warp=this.vanish=this.trail=0;
  this.target=this.fight=this.aim=null;this.closed=false;
  this.root=document.createElement("section");this.root.id="hidden232";this.root.dataset.scene=id;this.root.innerHTML=shell;
  world.root.appendChild(this.root);
  const get=sel=>this.root.querySelector(sel);
  this.view=get("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.view.onpointerdown=e=>this.point(e);
  if(!id&&!this.lite){
   const mirror=document.createElement("canvas");mirror.width=660;mirror.height=360;
   this.mirror=mirror.getContext("2d");this.mirror.scale(1.5,1.5);
  }
  this.weather=weatherAt(this.s);
  get(".h-title small").textContent="隐境　"+["壹","贰","叁"][id]+"　/　"+FOUR[kin].name+(member?.owned?"同行":"灵影");
  get(".h-title h2").textContent=secretNames[id];
  this.goal=get(".h-title span");this.gem=get(".h-title i");
  this.event=get(".h-event");this.tips=get(".h-tips>div");
  this.fightBar=get(".h-duel");this.lordHp=get(".h-duel i");this.lordName=get(".h-duel strong");this.hearts=get(".h-duel span");
  this.useBtn=get(".h-tips button:last-child");this.skillBtn=get(".h-tips button:first-child");
  this.sync();
 }
 get cleared(){return !!(this.v.cleared&this.bit);}
 get claimed(){return !!(this.v.relics&this.bit);}
 blur(){this.world.keys={};this.target=null;}
 leave(){
  if(this.closed)return;
  this.closed=true;this.blur();this.world.leaveHidden232(this.id);
 }
 say(msg){this.event.hidden=false;this.event.textContent=msg;this.until=this.t+3;}
 visible(n){
  const {q}=this,i=n.i;
  switch(n.type){
   case "leaf":return !!(q.seen&1<<i);
   case "span":return !q.ready;
   case "lamp":return q.count<3;
   case "lord":return q.count===3&&!this.vanish;
   case "chest":return !this.claimed&&(this.id!==1||this.cleared);
   default:return true;
  }
 }
 active(n){
  if(!this.visible(n))return false;
  switch(n.type){
   case "chest":return this.cleared;
   case "wheel":return this.q.flow[n.i]!==targets[n.i];
   case "leaf":return this.q.count===n.i;
   case "lamp":return !(this.q.lit&1<<n.i);
   case "span":return this.q.count===3;
   default:return true;
  }
 }
 nearest(){
  let found=null,d=109;
  for(const n of this.nodes)if(this.active(n)){
   const z=distance(this.p,n);
   if(z<d){found=n;d=z;}
  }
  return found;
 }
 next(){
  if(this.cleared)return this.nodes[this.claimed?0:1];
  const {id,q,nodes}=this;
  if(id===0){
   for(let i=2;i<5;i++)if(this.active(nodes[i]))return nodes[i];
   return nodes[q.ready?1:5];
  }
  if(id===1)return nodes[2+q.count];
  return nodes[q.count===3?5:2+embers[q.count]];
 }
 point(e){
  if(e.button!==0||this.closed||!this.scale)return;
  const r=this.view.getBoundingClientRect(),x=((e.clientX-r.left)*this.view.width/r.width-this.ox)/this.scale;
  const y=((e.clientY-r.top)*this.view.height/r.height-this.oy)/this.scale;
  if(this.fight&&hypot(x-this.fight.x,y-this.fight.y+99)<133){
   if(distance(this.p,this.fight)<241)this.attack();
   else this.target=this.nodes[5];
   return;
  }
  if(!this.fight)for(const n of this.nodes){
   if(!this.active(n))continue;
   const high=n.type==="lord"?103:48;
   if(hypot(x-n.x,(y-n.y+high)*.82)<(n.type==="lord"?104:72)){
    if(distance(n,this.p)<108)this.use(n);else this.go(n);
    return;
   }
  }
  if(this.id===1&&y<stairs.base){
   if(abs(stairX(y)-x)<136)this.go({x:stairX(y),y:max(stairs.top,y)});
   else this.go({x:clamp232(x,87,1444),y:stairs.base});
  }else if(!this.id&&x>bridge.west&&x<bridge.east)this.go({x,y:bridge.y});
  else this.go({x:clamp232(x,87,1444),y:clamp232(y,429,733)});
 }
 go(n){
  if(!this.id&&n.x>bridge.west&&this.q.bridge<1){
   this.say(this.q.ready?"冰桥正在凝结……":"先对齐三座水轮，再让玄武凝冰。");return;
  }
  this.target=n;
 }
 click(key){
  if(key==="out")this.leave();
  else if(key==="skill")this.key("KeyK");
  else if(key==="dash")this.key("Space");
  else if(key==="use")this.key("KeyF");
 }
 key(k,repeat=false){
  if(repeat||this.closed)return;
  if(k==="Escape")return this.leave();
  const {p}=this;
  this.world.keys[k]=true;
  if(k==="Space"&&!this.cool){
   p.dash=.21;this.cool=.78;this.target=null;
   this.sound("bellStep");return;
  }
  const accept=k==="KeyF"||k==="KeyE"||k==="Enter";
  if(this.fight){
   if(k==="KeyJ"||accept||k==="KeyK")this.attack(k==="KeyK");
   return;
  }
  if(k==="KeyK")return this.call();
  if(accept){
   const n=this.nearest();
   if(n)this.use(n);
   else if(this.id===1&&!this.cleared&&!this.visible(this.next()))this.call();
   else this.go(this.next());
  }
 }
 call(){
  if(this.warp>0)return;
  const {q,id}=this,n=this.next();
  if(this.cleared){this.go(n);return;}
  if(!id&&!q.ready||id===2&&q.count<3){
   if(distance(this.p,n)<108)this.use(n);else this.go(n);
   return;
  }
  if(id===1)q.seen|=1<<n.i;
  this.aim=n;this.hint=5;this.warp=.65;this.p.cast=.36;
  this.sound("bellPet");spill232(this,this.pet.x,this.pet.y-31,12);
 }
 complete(){
  const msg=reward232(this.s,this.id);
  this.say(msg||"试炼完成　·　星使向你俯首致意");
  this.sound("level");this.q.ready=true;this.aim=null;this.hint=0;
  this.gem.hidden=false;this.world.save();this.sync();
 }
 use(n){
  this.target=null;
  if(this.closed||!n||!this.active(n))return;
  const {id,q,p}=this,i=n.i;
  if(n.type==="exit")return this.leave();
  if(n.type==="chest"){
   if(!this.cleared)return this.say("宝箱还在沉睡，先完成这里的试炼。");
   const gift=reward232(this.s,id,true);
   if(!gift)return;
   this.say(gift);this.sound("bellBloom");spill232(this,n.x,n.y-52,32);
   this.world.save();this.sync();return;
  }
  this.aim=null;this.hint=0;p.face=n.x<p.x?-1:1;p.cast=.36;this.warp=.44;
  this.sound("bellPet");spill232(this,n.x,n.y-54,14);
  switch(n.type){
   case "wheel":
    turnVane(q,i);if(this.lite)this.vanes[i]=q.flow[i];
    if(q.count===3){
     // Relay at the last sluice. Only the projection changes, never the
     // equipped companion, ride or the skinned form in another save slot.
     const g=this.pet,v=this.s.spirits?.pack?.[3];
     g.id=3;g.gear=v?.owned?v.gear:0;g.tier=v?.owned?stageArt(v):2;
     this.root.querySelector(".h-title small").textContent="隐境　壹　/　玄武"+(v?.owned?"同行":"灵影");
     this.say("青龙引来三泉！前往水边按 K，借玄武的力量凝冰。");
     spill232(this,g.x,g.y-33,24);
    }
    else this.say(q.flow[i]===targets[i]?"泉水已汇入月潭。":flowLines[q.flow[i]]+"　·　再转一次试试。");
    break;
   case "span":
    q.ready=true;this.sound("ring219");this.say("踏上冰桥，到对岸去。");break;
   case "leaf":
    if(greetWisp(q,i)){
     if(q.count===3)this.complete();else this.say(glints[i]);
    }
    break;
   case "lamp":
    if(lightLamp(q,i))this.say(q.count===3?"三盏灯亮起。守夜星使在殿心等你。":lamps[i]+"灯已亮　·　下一盏为"+lamps[embers[q.count]]+"灯");
    else this.say("风扑灭了火光。试试按日、星、月的顺序。");
    break;
   case "lord":
    this.blur();this.event.hidden=true;this.fight=challenge232();
    p.cast=p.attack=p.dash=this.cool=0;p.drawn=1;
    this.sound("unsheathe");break;
  }
  this.sync();
 }
 attack(skill=false){
  const f=this.fight,{p}=this;
  const dmg=strike232(f,p,skill);
  if(!dmg)return;
  p.face=p.x<f.x?1:-1;
  if(skill){p.cast=.39;this.warp=.76;this.sound("bellBloom");}
  else{p.total=p.attack=.31;p.combo=(p.combo+1)%5;this.sound("unsheathe");}
  if(dmg<0)return;
  spill232(this,f.x,f.y-94,skill?19:7);
  if(!f.hp){
   this.blur();this.vanish=1.15;this.fight=null;p.drawn=0;
   spill232(this,f.x,f.y-116,36);this.complete();
  }
 }
 battle(h){
  const f=this.fight;
  if(this.world.keys.KeyJ&&!f.cut)this.attack();
  if(!this.fight)return;
  const result=pulse232(f,this.p,h);
  if(result==="wind")this.sound("ring219");
  if(result==="hit"||result==="down"){
   this.p.hitTimer=.17;this.sound("bellStep");spill232(this,this.p.x,this.p.y-56,10);
   if(result==="down"){
    this.fight=null;this.blur();this.p.drawn=0;
    this.say("朱雀接住了你。再次挑战即可恢复试炼之心。");this.sync();
   }
  }
 }
 follow(h){
  const {pet:g,p,aim:a}=this;
  const leading=a&&this.hint>0;
  let x=leading?a.x-61:clamp232(p.x-p.face*98,63,1470),y=leading?a.y+30:p.y+28;
  if(this.id===1){
   if(y<stairs.base&&g.y>=stairs.base&&abs(g.x-stairs.start)>24){x=stairs.start;y=stairs.base;}
   else if(y<stairs.base)x=stairX(y)-18;
   else if(g.y<stairs.base-3){x=stairs.start;y=stairs.base;}
  }
  if(!this.id&&x>bridge.west&&x<bridge.east){
   if(this.q.bridge<1)x=bridge.west-19;else y=bridge.y+3;
  }
  if(g.id===2)y-=39;
  const dx=x-g.x,dy=y-g.y,d=hypot(dx,dy),v=min(1-exp(-7*h),h*(leading?360:470)/max(1,d));
  g.x+=dx*v;g.y+=dy*v;g.phase+=d*v*.013;
  const dir=abs(dx)>14?Math.sign(dx):p.face;
  if(dir!==g.face)g.turn=1;
  g.face=dir;g.turn=max(0,g.turn-h*5);
  g.run+=(min(1,d*v/(h*242))-g.run)*(1-exp(-17*h));
  const mode=leading?(g.id===1&&g.run>.5?"chase":"find"):this.warp>0?"alert":g.run<.05&&this.t%9>7?"stretch":"";
  if(mode!==g.mode){g.mode=mode;g.age=0;}else g.age+=h;
 }
 step(h){
  this.t+=h;
  const {p,q,world}=this,k=world.keys;
  p.attack=max(0,p.attack-h);p.dash=max(0,p.dash-h);p.cast=max(0,p.cast-h);p.hitTimer=max(0,p.hitTimer-h);
  this.cool=max(0,this.cool-h);this.warp=max(0,this.warp-h);this.hint=max(0,this.hint-h);this.vanish=max(0,this.vanish-h);
  if(!this.id){
   if(q.ready&&q.bridge<1)q.bridge=min(1,q.bridge+h*.89);
   for(let i=0;i<3;i++){
    const gap=(q.flow[i]-this.vanes[i]+4)%4;
    this.vanes[i]=gap<.004?q.flow[i]:(this.vanes[i]+gap*(1-exp(-18*h)))%4;
   }
  }
  if(this.s.cottage)this.s.cottage.offset+=h;
  const ox=p.x,oy=p.y;
  let x=+(!!(k.KeyD||k.ArrowRight))-+(!!(k.KeyA||k.ArrowLeft));
  let y=+(!!(k.KeyS||k.ArrowDown))-+(!!(k.KeyW||k.ArrowUp));
  if(x||y)this.target=null;
  else if(this.target){
   const n=this.target;x=n.x-p.x;y=n.y-p.y;
   if(hypot(x,y)<(n.type==="lord"&&this.fight?180:n.type?90:5)){
    this.target=null;x=y=0;
    if(n.type){
     if(this.fight)this.attack();else this.use(n);
     if(this.closed)return;
    }
   }else if(this.id===1&&(n.y<stairs.base||p.y<stairs.base)){
    // Take the foot of the stair first. Ascending W follows its diagonal.
    if(p.y>=stairs.base&&abs(p.x-stairs.start)>25){
     x=stairs.start-p.x;y=max(0,stairs.base-p.y);
    }else if(p.y<stairs.base&&n.y>=stairs.base){
     x=stairX(p.y)-p.x;y=stairs.base-p.y;
    }else x=stairX(p.y)-p.x+(abs(y)<6?n.x-stairX(n.y):0);
   }else if(!this.id&&q.bridge===1){
    const b=bridge;
    if(n.x>b.west&&p.x<=b.west||n.x<b.east&&p.x>=b.east){
     x=(p.x<=b.west?b.west:b.east)-p.x;y=b.y-p.y;
     if(abs(x)<6&&abs(y)<6)x=p.x<=b.west?120:-120;
    }else if(p.x>b.west&&p.x<b.east)y=b.y-p.y;
   }
  }
  if(p.dash&&!x&&!y)x=p.face;
  const d=hypot(x,y);
  if(d){
   const speed=p.dash?840:k.ShiftLeft||k.ShiftRight?415:274;
   const v=min(speed*h/d,this.target?1:Infinity);
   walk232(q,p,p.x+x*v,p.y+y*v);
  }
  const dx=p.x-ox,dy=p.y-oy;
  if(stepTravel(p,dx,dy,h,274,this.look.scale)&&!this.lite)spill232(this,p.x,p.y-4,3,true);
  this.look.face=p.face;
  this.look.scale=this.id===1?1.04-.28*clamp232((stairs.base-p.y)/145,0,1):1.04;
  this.rig.update(p,h,this.look.appearance,true,-1,false,this.weather);
  if(!this.id&&!this.cleared&&p.x>=bridge.east)this.complete();
  if(this.fight)this.battle(h);
  this.follow(h);
  for(const a of this.pool)if(a.age>0){a.age-=h;a.x+=a.vx*h;a.y+=a.vy*h;a.vy+=h*95;}
 }
 sync(){
  const {id,q,fight:f}=this;
  this.fightBar.hidden=!f;
  const n=this.nearest();
  const text=(el,t)=>{if(el.textContent!==t)el.textContent=t;};
  text(this.gem,(this.claimed?"◆ ":"◇ ")+heirlooms[id]);
  if(f){
   text(this.lordName,"守夜星使　·　"+["初弦","残月","永夜"][f.phase-1]);
   this.lordHp.style.transform="scaleX("+f.hp/f.max+")";
   text(this.hearts,"♥ ".repeat(f.hearts)+"♡ ".repeat(5-f.hearts)+"　试炼之心");
   text(this.goal,f.cast?cast232[f.kind]+"　·　"+["离开红圈","上下闪避","进入内圈"][f.kind]:"靠近挥剑，观察地面的预警");
   text(this.tips,"WASD 移动　·　按住 J 连斩　·　试炼不损失生命");
   text(this.useBtn,"J　挥剑");text(this.skillBtn,f.skill?"朱雀　"+f.skill.toFixed(1)+" s":"K　流火千羽");return;
  }
  let goal=goalText[id]+"　"+q.count+" / 3";
  if(this.cleared)goal=this.claimed?"已通关　·　宝物已收藏":"试炼完成　·　前往宝箱";
  else if(q.count===3)goal=id===2?"走向殿心，挑战守夜星使":q.ready?"沿冰桥前往对岸":"前往水边，借玄武之力凝冰";
  text(this.goal,goal);
  text(this.tips,"WASD 移动　·　Shift 奔跑　·　点击地面或物件前往");
  text(this.skillBtn,"K　"+(this.cleared?"引路":id===1?"白虎寻踪":id===2?"朱雀引火":q.count===3?"玄武凝冰":"青龙引泉"));
  text(this.useBtn,"F　"+(n?n.name:this.id===1&&!this.visible(this.next())?"呼唤白虎":"前往目标"));
 }
 tick(dt){
  this.acc+=min(MAX_FRAME_DT,dt);
  while(this.acc>=FIXED_DT&&!this.closed){this.acc-=FIXED_DT;this.step(FIXED_DT);}
  if(this.closed)return;
  if(this.t>=this.check){
   this.check=this.t+.075;this.sync();this.weather=weatherAt(this.s);
   if(this.t>=this.until)this.event.hidden=true;
  }
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!W||!H)return;
  const ratio=min(this.lite?1:1.5,devicePixelRatio||1,2400/W);
  if(v.width!==Math.round(W*ratio)||v.height!==Math.round(H*ratio)){v.width=Math.round(W*ratio);v.height=Math.round(H*ratio);}
  const k=this.scale=max(v.width/1536,v.height/864);
  this.ox=clamp232(v.width*.5-k*this.p.x,v.width-k*1536,0);
  this.oy=clamp232(v.height*.54-k*(this.p.y-112),v.height-k*864,0);
  paintHidden232(this);
 }
}
