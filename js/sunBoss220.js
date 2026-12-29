// The goddess and her heart share a single target. The chase is a physical
// rendezvous with three moving waypoints, not a cutscene or an HP timer.
import {move,walk} from "./world.js";
import {stats} from "./story.js";
import {mount219,stepRide219,rideAction220} from "./ride219.js";
const {min,max,sin,cos,hypot,atan2,round,PI}=Math;
export const sunZone=g=>g.duel?.kind==="sun";
export function sunState(raw){
 const nat=n=>Number.isSafeInteger(n)&&n>0?min(n,9999999):0;
 const wins=nat(raw?.wins),choice=wins&&(raw.choice===1||raw.choice===2)?raw.choice:0;
 const recruited=choice===1||!!wins&&raw.recruited===true;
 return {wins,best:wins?nat(raw.best):0,choice,recruited,follow:recruited&&raw.follow===true,
   truce:recruited&&raw.truce===true};
}
export function sunAction(s,op){
 const a=s.sky.battle.sun,b=s.sky.battle.tide;
 if(!a.wins)return false;
 if(op==="follow"&&a.recruited)a.follow=!a.follow;
 else if(op==="truce"&&a.choice&&a.recruited&&b.recruited&&!a.truce){
   a.truce=true;a.follow=b.follow=true;
 }else if(op==="pair"&&a.truce&&b.recruited){
   a.follow=b.follow=!(a.follow&&b.follow);
 }else if(!a.choice&&(op==="stay"||op==="sky")){
   a.choice=op==="stay"?1:2;
   a.follow=a.choice===1;
   if(a.follow)a.recruited=true;
 }else return false;
 return true;
}
export function enterSun(g,clear,spawn){
 const s=g.s,p=g.p,b=s.sky.battle.sun,cliff=s.zone===3;
 if(!(s.isles?.open>=6)||g.homeBlocked()||g.ko||s.hp<=0||g.speaking2||b.wins&&!b.choice)return false;
 const r={kind:"sun",name:"天穹神女 · 曦羽",elapsed:0,age:0,depth:0,kills:0,diff:s.sky.battle.rank,entered:g.time,
   x:p.x,y:p.y,mobs:g.mobs,queue:g.queue,dark:g.darkNight};
 g.duel=r;g.mobs=[];g.queue=[];clear(g);
 p.x=cliff?431:583;p.y=cliff?558:629;
 g.pet.x=p.x-40;g.pet.y=p.y;
 p.victory=p.absorbShield=p.hitTimer=p.knockbackTimer=0;p.inv=1.08;p.bossDive=false;
 s.hp=stats(s).max;
 const m=spawn(g,7),d=m.duel;
 m.x=cliff?539:899;m.y=cliff?333:470;
 m.size=186;m.parts=null;m.displayName=r.name;m.face=1;m.matter2="ward";
 m.max=m.hp=round(m.max*2.14);
 m.poise=m.poiseMax=round(m.poiseMax*1.22);
 m.dmg=max(m.dmg,round(s.hp*(.145+.017*r.diff)));
 Object.assign(d,{sun:true,timer:.82,fx:-1,fy:0,move:"",threat:"",beat:0,pass:0,
   dashTime:0,gates:0,travel:0,flare:0,mount:mount219(),mountId:s.sea?.ride>=0?s.sea.ride:2});
 g.emit("fx","lordGather",m);g.note("曦羽　「那封寄给百年后的信……你读过了吗？」");
 return true;
}
export function exitSun(g,clear,outcome){
 if(!sunZone(g))return false;
 const s=g.s,p=g.p,b=s.sky.battle.sun,r=g.duel,m=r.lord,win=outcome==="win";
 if(win&&(m.phase!==4||m.duel.gates<3||m.hp>0))return false;
 const seconds=max(1,round(100*r.elapsed));
 clear(g);g.duel=null;g.ko=false;
 g.mobs=r.mobs;g.queue=r.queue;g.darkNight=r.dark;
 for(const q of g.queue)q.at+=g.time-r.entered;
 p.x=r.x;p.y=r.y;p.inv=1.5;
 p.absorbShield=p.hitTimer=p.knockbackTimer=p.flash=p.slow=0;p.bossDive=false;
 g.pet.x=p.x-49;g.pet.y=p.y;
 s.hp=stats(s).max;g.refresh();
 const report={outcome,seconds};
 if(win){
   report.first=!b.wins;
   if(report.first){s.isles.delivered=true;s.isles.tokens=min(99999,s.isles.tokens+12);}
   b.wins=min(9999999,b.wins+1);b.best=b.best?min(b.best,seconds):seconds;
   b.choice=0;
   s.sky.battle.ink=min(9999999,s.sky.battle.ink+5);
   g.reward(560,1080);p.victory=1.65;g.emit("fx","soundRestore",p);
 }
 g.save();
 if(outcome!=="quit")g.emit("sun220",report);
 return true;
}
export function stopSun(d){
 d.move=d.threat="";d.dashTime=0;
}
const routes=[[976,396,520,599,560,396,1016,599],[621,334,390,656,405,385,593,632]];
function advance(g,m,initial=false){
 const d=m.duel,p=g.p,row=routes[g.s.zone===3?1:0];
 if(initial)d.index=hypot(p.x-row[0],p.y-row[1])>hypot(p.x-row[2],p.y-row[3])?0:2;
 else d.index=(d.index+2)%8;
 d.fromX=m.x;d.fromY=m.y;d.toX=row[d.index];d.toY=row[d.index+1];
 d.travel=d.duration=initial?1.46:1.26;m.face=d.toX>d.fromX?-1:1;
}
export function sunHurt(g,m,source,cancel){
 const d=m.duel;
 if(m.phase===3)return;
 if(m.broken||source==="parry")cancel(g,m);
 else m.stun=0;
 if(m.phase===4||m.hp/m.max>(m.phase===1?.65:.3))return;
 cancel(g,m);
 d.step=d.pass=d.strike=0;d.timer=.48;d.shift=1;
 m.phase++;m.phaseInv=.9;m.finisherWindow=m.stun=m.broken=0;
 m.poise=m.poiseMax;
 if(m.phase===2){
   m.size=204;
   g.note("第二幕　·　六翼齐展，沿羽雨之间的空隙穿过");
 }else{
   m.phaseInv=99999;m.size=151;
   d.timer=1.22;advance(g,m,true);
   stepRide219(d.mount,g.p,0,d.mountId,true);
   g.note("第三幕　·　骑上神兽，用方向键追上她，穿过三道金环");
 }
 g.emit("fx",m.phase===2?"bossPhase2":"bossPhase3",m);
}
function chase(g,m,dt,ring){
 const d=m.duel,p=g.p;
 stepRide219(d.mount,p,dt,d.mountId,true);
 if(d.travel>0){
   d.travel=max(0,d.travel-dt);
   const u=1-d.travel/d.duration,k=u*u*(3-2*u);
   m.x=d.fromX+(d.toX-d.fromX)*k;m.y=d.fromY+(d.toY-d.fromY)*k;
 }else if(hypot(p.x-m.x,p.y-m.y)<=80){
   d.gates++;d.flare=.44;
   p.energy=min(100,p.energy+14);p.inv=max(p.inv,.62);
   g.emit("fx","parry",p);
   if(d.gates===3){
     for(const q of g.echo2.casts)if(q.owner===m){q.life=0;q.owner=null;}
     d.timer=.5;d.shift=1;d.step=0;d.move=d.threat="";
     m.phase=4;m.phaseInv=1.02;m.size=120;m.matter2="ice";m.finalPhase=true;
     m.displayName="日蚀神核";m.face=1;
     m.x=g.s.zone===3?470:768;m.y=g.s.zone===3?510:500;
     g.note("终幕　·　向日蚀的中心靠拢，击破神核！");
     g.emit("fx","shieldBreak",m);
     return true;
   }
   advance(g,m);
   rideAction220(d.mount,"dash",d.toX-p.x,d.toY-p.y);
 }
 if((d.timer-=dt)<=0){
   d.move="pursuit";d.timer=1.31-.08*g.duel.diff;
   ring(g,m,p.x,p.y,98,.96,0,0,106);g.emit("fx","lordGather",m);
 }
 return true;
}
function launch(g,m,ring,line){
 const d=m.duel,p=g.p,a=atan2(p.y-m.y,p.x-m.x),pace=1-.065*g.duel.diff;
 const n=d.step++%3;
 d.pass=0;d.timer=.78*pace;
 if(m.phase===1){
   if(!n){
     d.move="lance";d.threat="贯日枪 · 横向闪避";d.span=.84*pace;
     // Both the tip and the collision volume stop at the locked telegraph.
     const dist=hypot(p.y-m.y,p.x-m.x),r=dist+(walk(g.s.zone,p.x+cos(a)*88,p.y+sin(a)*88)?88:0);
     d.fromX=m.x;d.fromY=m.y;d.dx=cos(a)*r;d.dy=sin(a)*r;
     m.face=cos(a)>0?-1:1;
     line(g,m,m.x+d.dx*.5,m.y+d.dy*.5,a,r*.5+38,46,d.span,0,101);
   }else if(n===1){
     d.move="pin";d.threat="逐光羽 · 变换方向";d.span=.85*pace;
     // The two follow-up plumes acquire a fresh point at 350 ms intervals.
     d.pass=.7;d.next=.35;d.mark=1;
     ring(g,m,p.x,p.y,84,d.span,0,0,102);
   }else{
     d.move="sweep";d.threat="流火横扫 · 先出后进";d.span=.85*pace;
     ring(g,m,m.x,m.y,155,d.span,0,0,103);
     ring(g,m,m.x,m.y,342,d.span,.56,128,103);d.pass=.56;
   }
 }else if(m.phase===2){
   if(!n){
     d.move="storm";d.threat="千羽 · 走进光束间隙";d.span=1.12*pace;
     for(let j=-3;j<=3;j++)line(g,m,p.x+131*j,p.y,PI/2-.22,650,36,d.span,.14*(j+3),104);
     d.pass=.84;
   }else if(n===1){
     d.move="cage";d.threat="光狱 · 跟随收缩的光圈";d.span=1.08*pace;
     for(let j=0;j<3;j++)ring(g,m,p.x,p.y,314-j*113,d.span,.41*j,max(0,232-j*128),105);
     d.pass=.82;
   }else{
     d.move="fan";d.threat="六芒阵 · 离开交点";d.span=1.11*pace;
     for(let i=0;i<3;i++)line(g,m,p.x,p.y,a+i*PI/3,442,31,d.span,0,104);
   }
 }else{
   if(!n){
     d.move="eclipse";d.threat="日蚀 · 进入神核的阴影";d.span=1.45*pace;
     ring(g,m,m.x,m.y,1820,d.span,0,169,107);
   }else if(n===1){
     d.move="flare";d.threat="日珥 · 沿光轮旋转";d.span=.95*pace;
     for(let i=0;i<4;i++)line(g,m,m.x,m.y,a+i*PI*.25,1400,38,d.span,.35*i,108);
     d.pass=1.05;
   }else{
     d.move="corona";d.threat="焰冠 · 离开核心";d.span=1.1*pace;
     ring(g,m,m.x,m.y,195,d.span,0,0,103);
   }
 }
 d.cast=d.span+d.pass;g.emit("fx","lordGather",m);
}
export function sunStep(g,m,dt,ring,line){
 const d=m.duel,p=g.p;
 d.beat+=dt;d.strike=max(0,d.strike-dt);d.shift=max(0,d.shift-dt);d.flare=max(0,d.flare-dt);
 if(m.phase===3)return chase(g,m,dt,ring);
 if(m.stun||m.broken||m.phaseInv>0)return true;
 if(d.cast>0){
   d.cast=max(0,d.cast-dt);
   if(d.move==="lance"&&d.cast<=.18){
     const f=1-d.cast/.18;
     d.dashTime=sin(PI*f);m.x=d.fromX+d.dx*f*f;m.y=d.fromY+d.dy*f*f;
   }
   if(d.move==="pin"&&d.mark<3&&(d.next-=dt)<=0){
     d.next+=.35;d.mark++;
     ring(g,m,p.x,p.y,84,d.span,0,0,102);
   }
   return true;
 }
 if((d.timer-=dt)<=0){launch(g,m,ring,line);return true;}
 if(m.phase===4)return true;
 const dx=p.x-m.x,dy=p.y-m.y,n=hypot(dx,dy)||1;
 d.fx=dx/n;d.fy=dy/n;m.face=dx<0?1:-1;
 if(n>132)move(g.s.zone,m,d.fx*m.speed*dt,d.fy*m.speed*dt);
 return true;
}
export const sunLabel=m=>m.phase===3?"追上曦羽 · 穿越金环　"+m.duel.gates+" / 3":
 m.duel.cast?m.duel.threat:["","曦羽　·　破晓","曦羽　·　六翼","","日蚀　·　击破神核"][m.phase];
const btn=(a,l)=>'<button class="btn" data-action="sunboss:'+a+'">'+l+'</button>';
export function sunPanel(s,report){
 const a=s.sky.battle.sun,b=s.sky.battle.tide;
 const pending=a.wins&&!a.choice,won=report?.outcome==="win",lost=report&&!won;
 const duet=a.recruited&&b.recruited&&!pending;
 const title=pending?"云海之下的名字":lost?"迎风再起":duet?"一半晨曦，一半潮汐":a.choice===1?"第一班晨船":a.choice===2?"守望长明":"写给百年后的你";
 const line=pending?"你看，星星出来了。星鲸找到了回家的路。我在信上写下你的名字时，也曾想过这一天。露弥，人间的清晨……闻起来是什么味道？":
 lost?"先看影子，再看枪尖。看到羽毛落下，就换一个方向。下一次，我会在云上等你。":
 duet?a.truce?"她在海边准备了一张桌子，我把清晨留给了她。明早一起吃饭吧，露弥。":"我守住了黎明，可她说这十六年，海底从没有天亮。":
 a.choice===1?"我想把金盔留在这儿，坐一次最慢的船。是的，露弥，就坐那艘会迟到的。":
 a.choice===2?"等你从海上回头，就会看见我点亮的第一盏灯。":"我用这颗心，换来百年不落的太阳。鲸群却因此迷航，十六年前连海底的歌声也消失了。露弥，替我实现信里最后一个愿望。";
 return '<section class="dialog sunPage" role="dialog" aria-label="天穹神女"><header><div><small>天穹王座　 /　 天光篇</small><h2>'+title+'</h2><strong>天穹神女 · 曦羽</strong><p>'+line+'</p></div></header><article>'+
 (won?'<p class="sunGrant">'+(report.first?"百年信件已送达　·　云羽 +12　·　":"")+'星墨 +5　·　经验 +560　·　金币 +1080</p>':"")+
 (duet&&!lost?'<div class="sunReply"><b>沧海龙姬</b>　'+(a.truce?"「风干的贝壳塞进你的长枪里了。听，光落在海上的声音。」<br>两人一同出战时，在野外联手施放「海天一线」。":"「十六年月光都沉不到海底。我敲碎了那么多海螺，你听见过哪怕一声吗？」<br>把两枚海螺递给她们，解开心结，解锁野外合击「海天一线」。")+'</div>':"")+
 '<p>'+(pending?"邀请她下凡可以在野外同行，留守天穹则迎来另一段故事。重战可重新选择。":
 lost?"追击时靠近金环便能穿越。最后看到日蚀，靠近中心，打碎神核。":
 a.follow?"曦羽正在同行。她会在野外用曙光枪追击敌人，进入挑战时退至场外。":
 "侧闪避开枪锋，走出羽雨，骑上神兽追逐三道金环。日蚀时进入中央的阴影，击碎神核。")+'</p>'+
 (a.wins?'<small>破晓 '+a.wins+' 次　·　最佳 '+(a.best/100).toFixed(2)+' 秒'+(won?'　·　本次 '+(report.seconds/100).toFixed(2)+' 秒':"")+'</small>':'<small>守住晨光或与曦羽同行　·　Esc 撤退</small>')+
 '<footer>'+btn("back","返回王座")+(pending?btn("sky","守望天穹")+btn("stay","邀请她下凡"):
 (a.recruited?btn("follow",a.follow?"让曦羽休息":"与曦羽同行"):"")+
 (duet?a.truce?btn("pair",a.follow&&b.follow?"两人一起休息":"海天同行"):btn("truce","递出两枚海螺"):"")+
 btn("start",a.wins?"再战曦羽":"挑战曦羽"))+'</footer></article></section>';
}
