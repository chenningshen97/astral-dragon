// The four tide seals are real, targetable objects. No phase progress or loot
// is recorded until all four have actually been destroyed.
import {move,walk} from "./world.js";
import {stats} from "./story.js";
import {seaGift} from "./depth219.js";
const {max,min,hypot,atan2,sin,cos,PI,round}=Math;
export const tideZone=g=>g.duel?.kind==="tide";
export function tideState(raw){
 const nat=n=>Number.isSafeInteger(n)&&n>0?min(n,9999999):0;
 const wins=nat(raw?.wins);
 const choice=wins&&(raw.choice===1||raw.choice===2)?raw.choice:0;
 const recruited=choice===1||!!wins&&raw.recruited===true;
 return {wins,best:wins?nat(raw.best):0,choice,recruited,
   worn:!!wins&&raw.worn===true,follow:recruited&&raw.follow===true};
}
export function tideAction(s,op){
 const b=s.sky.battle.tide;
 if(!b.wins)return false;
 if(op==="wear"){
   b.worn=!b.worn;
   if(b.worn){
     s.sky.battle.eclipse.worn=false;
     s.soundscape.mirror.worn=false;
   }
 }else if(op==="follow"&&b.recruited)b.follow=!b.follow;
 else if(!b.choice&&(op==="rescue"||op==="rest")){
   b.choice=op==="rescue"?1:2;
   b.follow=b.choice===1;
   if(b.follow)b.recruited=true;
 }else return false;
 return true;
}
export function enterTide(g,clear,spawn){
 const s=g.s,p=g.p,b=s.sky.battle;
 if(!(s.sea?.open>=4)||g.homeBlocked()||g.ko||s.hp<=0||g.speaking2||b.tide.wins&&!b.tide.choice)return false;
 const r={kind:"tide",name:"沧海龙姬",elapsed:0,age:0,depth:0,kills:0,diff:b.rank,entered:g.time,
   x:p.x,y:p.y,mobs:g.mobs,queue:g.queue,dark:g.darkNight};
 g.duel=r;g.mobs=[];g.queue=[];clear(g);
 const cliff=s.zone===3;
 p.x=cliff?431:583;p.y=cliff?558:629;
 g.pet.x=p.x-40;g.pet.y=p.y;
 p.victory=p.absorbShield=p.hitTimer=p.knockbackTimer=0;p.inv=1.08;p.bossDive=false;
 s.hp=stats(s).max;
 const m=spawn(g,7),d=m.duel;
 m.x=cliff?539:899;m.y=cliff?333:470;
 m.size=193;m.parts=null;m.displayName=r.name;m.face=1;m.matter2="ice";
 m.max=m.hp=round(m.max*1.97);
 m.poise=m.poiseMax=round(m.poiseMax*1.28);
 m.dmg=max(m.dmg,round(s.hp*(.135+.018*r.diff)));
 Object.assign(d,{tide:true,timer:.65,fx:-1,fy:0,move:"",threat:"",beat:0,water:0,
   dashTime:0,links:0,shift:0,pass:0,shadows:[]});
 g.emit("fx","lordGather",m);g.note("「别让海把你的名字也夺走。」　·　侧闪避开水刃");
 return true;
}
export function exitTide(g,clear,outcome){
 if(!tideZone(g))return false;
 const s=g.s,p=g.p,b=s.sky.battle.tide,r=g.duel,m=r.lord;
 const victory=outcome==="win";
 if(victory&&(m.phase!==4||m.duel.links||m.hp>0))return false;
 const seconds=max(1,round(100*r.elapsed));
 clear(g);g.duel=null;g.ko=false;
 g.mobs=r.mobs;g.queue=r.queue;g.darkNight=r.dark;
 for(const q of g.queue)q.at+=g.time-r.entered;
 p.x=r.x;p.y=r.y;p.inv=1.5;
 p.absorbShield=p.hitTimer=p.knockbackTimer=p.flash=p.slow=0;p.bossDive=false;
 g.pet.x=p.x-49;g.pet.y=p.y;
 s.hp=stats(s).max;g.refresh();
 const report={outcome,seconds};
 if(victory){
   b.wins=min(9999999,b.wins+1);b.best=b.best?min(b.best,seconds):seconds;
   b.choice=0;
   report.loot=seaGift(s,Math.random,g);
   g.reward(420,880);p.victory=1.65;g.emit("fx","soundRestore",p);
 }
 g.save();
 if(outcome!=="quit")g.emit("tide219",report);
 return true;
}
const posts=[560,396,976,396,1016,599,520,599];
const reef=[405,385,621,334,593,632,390,656];
export function pierceSeal(g){
 const m=g.duel?.lord,d=m?.duel;
 if(!d?.tide||!d.links)return;
 --d.links;
 g.emit("fx","coreDestroy",m);
 if(!d.links){m.hp=0;g.emit("fx","coreBreak",m);}
 else g.note("断开潮锁　·　还剩 "+d.links+" 座封印柱");
}
export function tideHurt(g,m,source,cancel){
 const d=m.duel,ratio=m.hp/m.max;
 if(m.phase===4)return;
 if(m.broken||source==="parry")cancel(g,m);
 else m.stun=0;
 if(ratio>(m.phase===1?.65:m.phase===2?.3:.12))return;
 cancel(g,m);
 d.step=d.pass=d.strike=0;d.timer=.36;d.shift=.93;
 d.shiftX=m.x;d.shiftY=m.y;
 m.phase++;m.phaseInv=.88;m.finisherWindow=0;
 for(const o of g.mobs)if(o.duel?.beast219){cancel(g,o);o.hp=0;}
 if(m.phase===2){
   g.note("第二幕 · 越过海啸，避开冰牢与潮兽");m.size=211;
 }else if(m.phase===3){
   g.note("第三幕 · 潮水上涨，贴近海龙躲避巨浪");m.size=296;m.matter2="scale";
 }else{
   // Untargetable queen, with four independently destructible anchors.
   const cliff=g.s.zone===3,points=cliff?reef:posts;
   m.x=cliff?470:768;m.y=cliff?510:500;
   m.size=170;m.phaseInv=999999;m.broken=m.stun=0;m.poise=0;
   d.links=4;d.timer=.6;
   for(let i=0;i<4;i++){
     const o=g.spawn(7,points[2*i],points[2*i+1],{noMutate:true});
     o.duel={shade:true,seal219:true,awake:true,id:1};
     o.size=98;o.displayName="封印柱";o.matter2="ice";
     o.hp=o.max=max(15,round(m.max*.04));
   }
   g.note("终幕 · 不要再攻击她！击碎四座封印柱");
 }
 g.emit("fx",m.phase===2?"bossPhase2":m.phase===3?"bossPhase3":"shieldBreak",m);
}
export function stopTide(d){
 d.move=d.threat="";d.shadows.length=0;d.dashTime=0;
}
function launch(g,m,ring,line,kin){
 const d=m.duel,p=g.p,a=atan2(p.y-m.y,p.x-m.x);
 const speed=1-.07*g.duel.diff;
 const kind=d.step++%3;
 d.pass=0;d.timer=.7*speed;
 if(m.phase===1){
   if(kind===0){
     d.move="blade";d.threat="三重水刃 · 侧闪";d.span=.72*speed;
     for(let i=0;i<3;i++){
       const tilt=a+(i-1)*.31;
       line(g,m,m.x+cos(tilt)*315,m.y+sin(tilt)*315,tilt,348,39,d.span,i*.23,91);
     }
     d.pass=.46;
   }else if(kind===1){
     d.move="mirror";d.threat="水镜 · 远离交点";d.span=1.15*speed;
     for(let i=0;i<3;i++){
       const b=a+i*PI*2/3,x=p.x-249*cos(b),y=p.y-249*sin(b);
       d.shadows.push({x,y,face:cos(b)>0?1:-1});
       line(g,m,p.x,p.y,b,261,34,d.span,0,92);
     }
   }else{
     d.move="dart";d.threat="瞬移 · 横向躲避";d.span=.77*speed;
     // Teleport before the tell. Both the lunge and the hit share the locked
     // end point, so the player can always escape perpendicular to the blade.
     let b=a+PI,x=p.x-cos(b)*223,y=p.y-sin(b)*223;
     if(walk(g.s.zone,x,y)){g.emit("fx","pop",m);m.x=x;m.y=y;}
     b=atan2(p.y-m.y,p.x-m.x);m.face=cos(b)>0?-1:1;
     const r=hypot(p.y-m.y,p.x-m.x)+(walk(g.s.zone,p.x+cos(b)*96,p.y+sin(b)*96)?96:0);
     d.fromX=m.x;d.fromY=m.y;d.deltaX=cos(b)*r;d.deltaY=sin(b)*r;
     line(g,m,m.x+d.deltaX*.5,m.y+d.deltaY*.5,b,r*.5+18,45,d.span,0,93);
   }
 }else if(m.phase===2){
   if(kind===0){
     d.move="tsunami";d.threat="海啸 · 沿浪后移动";d.span=1.07*speed;
     for(let i=-2;i<=2;i++)line(g,m,p.x,p.y+i*103,0,870,54,d.span,.25*(i+2),94);
     d.pass=1;
   }else if(kind===1){
     d.move="ice";d.threat="冰牢 · 先出圈再站定";d.span=.87*speed;
     ring(g,m,p.x,p.y,108,d.span,0,0,95);
     ring(g,m,p.x,p.y,255,d.span,.53,143,95);
     d.pass=.53;
   }else{
     d.move="beasts";d.threat="海兽来袭 · 迅速清理";d.span=.85*speed;
     let count=0;for(const o of g.mobs)if(o.duel?.beast219&&o.hp>0)count++;
     for(let i=count;i<2;i++){
       const x=m.x+(i?164:-164);
       const o=kin(g,7,walk(g.s.zone,x,m.y)?x:m.x,m.y,false,true);
       o.duel.beast219=true;o.displayName="沧澜幼蛟";o.size=102;
       o.max=o.hp=max(15,round(m.max*.035));g.emit("fx","orb",m,o);
     }
     ring(g,m,p.x,p.y,104,d.span,0,0,96);
   }
 }else if(m.phase===3){
   if(kind===1){
     d.move="breath";d.threat="龙息 · 远离潮痕";d.span=.99*speed;
     line(g,m,m.x+cos(a)*360,m.y+sin(a)*360,a,438,86,d.span,0,97);
     ring(g,m,p.x,p.y,146,d.span,.37,0,95);d.pass=.37;
   }else{
     d.move="flood";d.threat="海眼 · 贴近龙身";d.span=1.38*speed;
     ring(g,m,m.x,m.y,1770,d.span,0,198-d.water*62,98);
   }
 }else{
   d.move="chains";d.threat="封潮 · 边移动边击柱";d.span=1.31*speed;
   ring(g,m,p.x,p.y,111,d.span,0,0,99);
   d.timer=1.2;
 }
 d.cast=d.span+d.pass;g.emit("fx","lordGather",m);
}
export function tideStep(g,m,dt,ring,line,kin){
 const d=m.duel,p=g.p;
 d.beat+=dt;d.strike=max(0,d.strike-dt);d.shift=max(0,d.shift-dt);
 if(m.phase===3)d.water=min(1,d.water+dt/12);
 if(m.phase===4)d.water=max(0,d.water-dt*.17);
 if(m.stun||m.broken||m.phaseInv>0&&m.phase<4)return true;
 if(d.cast>0){
   d.cast=max(0,d.cast-dt);
   if(d.move==="dart"&&d.cast<.18){
     const f=1-d.cast/.18;
     d.dashTime=sin(PI*f);
     m.x=d.fromX+d.deltaX*f*f;m.y=d.fromY+d.deltaY*f*f;
   }
   if(!d.cast){d.shadows.length=0;d.dashTime=0;}
   return true;
 }
 if((d.timer-=dt)<=0){launch(g,m,ring,line,kin);return true;}
 if(m.phase===4)return true;
 const dx=p.x-m.x,dy=p.y-m.y,n=hypot(dx,dy)||1;
 d.fx=dx/n;d.fy=dy/n;m.face=dx<0?1:-1;
 if(n>136)move(g.s.zone,m,d.fx*m.speed*dt,d.fy*m.speed*dt);
 return true;
}
export const tideLabel=m=> m.phase===4?"封印柱　"+m.duel.links+" / 4　·　持续移动":
 m.duel.cast?m.duel.threat:["","沧海龙姬　·　水镜","沧海龙姬　·　唤潮","沧海真身　·　海眼"][m.phase];
const btn=(a,l)=>'<button class="btn" data-action="tideboss:'+a+'">'+l+'</button>';
export function tidePanel(s,report){
 const b=s.sky.battle.tide,pending=b.wins&&!b.choice,won=report?.outcome==="win";
 const line=pending?"那年，你母亲将半枚海螺系在你的腕上，另一半，托我留在了海底。露弥，别学我把一生都锁在这里。":
   report&&!won?"把耳朵贴近螺壳。你听见了吗？浪头落下前，会有一瞬间的安静。":
   b.choice===1?"两枚螺壳终于合在一起。我答应过你母亲，要陪你去看铃谷的第一场雪。":
   b.choice===2?"潮声里传来绵长的呼吸。她终于可以在自己的故乡安睡了。":
   "你也带着那半枚海螺……退后，露弥。我把心跳留在这里，换你上岸。十六年来，它已经忘了怎样停下。";
 const title=pending?"最后一重潮锁":report&&!won?"梦醒前的浪声":b.choice===1?"海螺里的约定":b.choice===2?"归于海底":"王城守望者";
 return '<section class="dialog tidePage" role="dialog" aria-label="沧海龙姬"><div class="tideHero"><div class="tideWords"><small>海底王城　 /　 祭坛</small><h2>'+title+'</h2><strong>沧海龙姬</strong><p>'+line+'</p></div></div>'+
 '<div class="tideBody">'+(won?'<p class="tideLoot">'+report.loot+'　·　海神礼装　·　经验 +420　·　金币 +880</p>':"")+
 (pending?'<p>最后一根锁链碎裂，公主从潮水中坠下。救下她便可结伴同行。也可以让她在故乡休息，重战后再做选择。</p>':
 b.recruited&&b.follow?'<p>同行中　·　野外每隔 5.6 秒发出回潮剑，生命不超过 45% 时可献出鲛珠，回复 8% 生命。挑战时她会在场外等你。</p>':
 '<p>闪开水刃，躲过海啸。巨龙唤起潮水时向它靠拢，最后击碎四座封印柱。</p>')+
 (b.wins?'<small>破阵 '+b.wins+' 次　·　最佳 '+(b.best/100).toFixed(2)+' 秒'+(won?'　·　本次 '+(report.seconds/100).toFixed(2)+' 秒':"")+'</small>':'<small>首胜可得沧海遗梦与海神礼装　·　Esc 撤退</small>')+
 '<footer>'+btn("back","返回祭坛")+(pending?btn("rest","让她安睡")+btn("rescue","伸手救下她"):
 (b.wins?btn("wear",b.worn?"收起海神礼装":"穿上海神礼装"):"")+
 (b.recruited?btn("follow",b.follow?"让龙姬休息":"与龙姬同行"):"")+
 btn("start",b.wins?"重温潮声":"挑战龙姬"))+'</footer></div></section>';
}
