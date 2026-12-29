// The Eclipse hunt borrows the field's walkable polygon, never its residents,
// respawns or triggers. All targeting, movement and windows use the duel clock.
import {walk,move} from "./world.js";
import {stats} from "./story.js";
import {FOUR,tierOf} from "./spirits217.js";
const {min,max,hypot,sin,cos,round,PI,atan2}=Math;
const partNames=["月角","双翼","蚀核"];
const broken=["月角折断 · 角击与龙息减弱","双翼破损 · 俯冲取消，吐息不再分裂","蚀核破碎 · 月蚀退去，全身易伤"];
export const huntZone=g=>g.duel?.kind==="eclipse";
export function huntState(x){
 const safe=n=>Number.isSafeInteger(n)&&n>=0?min(n,9999999):0;
 const wins=safe(x?.wins);
 return {wins,best:wins?safe(x.best):0,scales:wins?safe(x.scales):0,worn:!!wins&&x.worn===true};
}
export function enterHunt(g,clear,spawn){
 if(g.homeBlocked()||g.ko||g.s.hp<=0||g.speaking2)return false;
 const s=g.s,p=g.p,b=s.sky.battle;
 const r={kind:"eclipse",name:"蚀月古龙",elapsed:0,age:0,depth:0,kills:0,diff:b.rank,counters:0,entered:g.time,
   x:p.x,y:p.y,mobs:g.mobs,queue:g.queue,dark:g.darkNight};
 g.duel=r;g.mobs=[];g.queue=[];clear(g);
 p.x=s.zone===3?431:583;p.y=s.zone===3?558:629;
 if(!walk(s.zone,p.x,p.y)){p.x=r.x;p.y=r.y;}
 g.pet.x=p.x-40;g.pet.y=p.y;
 p.victory=0;p.inv=1.08;p.absorbShield=0;p.bossDive=false;p.hitTimer=p.knockbackTimer=0;
 s.hp=stats(s).max;
 const m=spawn(g,7),d=m.duel;
 if(walk(s.zone,899,470)){m.x=899;m.y=470;}
 else if(s.zone===3){m.x=539;m.y=333;}
 m.size=215;m.parts=null;m.displayName=r.name;m.face=1;m.matter2="scale";
 m.max=m.hp=round(m.max*1.76);
 m.poise=m.poiseMax=round(m.poiseMax*1.3);
 m.dmg=max(m.dmg,round(s.hp*(.14+.018*r.diff)));
 Object.assign(d,{eclipse:true,timer:.78,fx:-1,fy:0,aim:0,name:"初醒",threat:"",height:0,retaliate:0,
   move:"",ride:0,beat:0,aftershock:0,glint:0,wounds:[1,1,1],expose:0,fracture:0,brokenPart:-1,moon:0});
 g.emit("fx","lordGather",m);
 g.note("攻击金印标记的部位　·　点击血条下方可切换目标");
 return true;
}
export function exitHunt(g,clear,outcome){
 if(!huntZone(g))return false;
 const s=g.s,p=g.p,b=s.sky.battle.eclipse,r=g.duel,m=r.lord;
 const victory=outcome==="win";
 if(victory && m.hp>0)return false;
 const n=m.duel.wounds.filter(h=>h<=0).length;
 const seconds=max(1,round(100*r.elapsed)),scales=1+n;
 clear(g);g.duel=null;g.ko=false;
 g.mobs=r.mobs;g.queue=r.queue;g.darkNight=r.dark;
 for(const q of g.queue)q.at+=g.time-r.entered;
 p.x=r.x;p.y=r.y;p.inv=1.5;p.absorbShield=0;
 p.hitTimer=p.knockbackTimer=p.flash=0;p.bossDive=false;
 g.pet.x=p.x-49;g.pet.y=p.y;
 s.hp=stats(s).max;
 g.refresh();
 const report={outcome,n,counters:r.counters,seconds,scales:0};
 if(victory){
   b.wins=min(9999999,b.wins+1);b.best=b.best?min(b.best,seconds):seconds;
   b.scales=min(9999999,b.scales+scales);
   const item=g.grantGear({slot:"soul",name:"蚀月龙心",rarity:5,set:"moonwing"});
   report.mail=s.gear.mailbox.some(x=>x.id===item.id);
   report.scales=scales;
   g.reward(320,680);p.victory=1.65;
   g.emit("fx","soundRestore",p);
 }
 g.save();
 if(outcome!=="quit")g.emit("eclipse218",report);
 return true;
}
export function scaleTreat(s){
 const q=s.spirits,b=s.sky.battle.eclipse,v=q?.pack[q.active];
 if(!b.scales||!v?.owned||v.xp>=300)return false;
 const before=tierOf(v);
 v.xp=min(300,v.xp+20);b.scales--;
 if(before!==tierOf(v))v.skin=-1;
 return true;
}
const canMark=(m,i)=>m.duel.wounds[i]>0&&(i!==2||m.phase===3);
export function aimHunt(m,part=-1){
 const d=m?.duel;
 if(!d?.eclipse||m.hp<=0)return false;
 if(part>=0&&canMark(m,part)){d.aim=part;return true;}
 if(part>=0)return false;
 for(let j=1;j<=3;j++){
   const next=(max(0,d.aim)+j)%3;
   if(canMark(m,next)){d.aim=next;return true;}
 }
 d.aim=-1;return false;
}
export function huntPhase(g,m){
 const d=m.duel;
 d.timer=.3;d.aftershock=d.height=d.ride=d.strike=0;d.move="";d.threat="";
 if(m.phase===2){
   d.name="展翼";
   if(d.wounds[1])d.aim=1;
   g.note(d.wounds[1]?"第二幕 · 击破双翼，阻止俯冲":"第二幕 · 折翼古龙被迫落地");
 }else{
   d.name="吞月";d.aim=2;
   g.note("终幕 · 进入月环中心，破坏蚀核让月光重现");
 }
}
export function huntDodge(g,m){
 if(m.hp<=0)return;
 m.duel.retaliate=1.65;
 g.note("回月反击　·　立即普攻击碎锁定部位！");
}
const indirect=new Set(["afterimage","burn","echo","enchant","pet","return","wall"]);
export function huntHit(g,m,power,source,meta){
 const d=m.duel;
 if(!d.eclipse||power<=0||m.phaseInv>0)return power;
 const counter=d.retaliate>0&&(source==="sword"||source==="aircut"||meta?.counter);
 const impact=source==="charge"||source==="parry"||source==="execute"||meta?.finisher;
 const direct=!indirect.has(source);
 if(counter){
   d.retaliate=0;d.glint=.54;g.duel.counters++;
   g.emit("fx","parry",g.p);g.emit("fx","rupture",m);
   g.p.inv=max(.45,g.p.inv);
   power+=m.max*.055;
 }
 if(d.aim>=0 && (direct||source==="pet")){
   const part=d.aim;
   // Wing joints harden while folded. Even a strong first-phase build
   // has to target them intentionally or parry before the first takeoff.
   const brace=part===1&&m.phase===1?.56:1;
   d.wounds[part]=max(0,d.wounds[part]-(counter?1:power/m.max*(impact?11:direct?6.5:3)*brace));
   if(!d.wounds[part]){
     d.brokenPart=part;d.fracture=.71;d.expose=1.65;
     m.stun=max(.9,m.stun);d.timer=1;
     g.emit("fx","shieldBreak",m);g.note(broken[part]);
     aimHunt(m);
   }
 }
 if(!d.wounds[2]||d.expose>0)return round(power*1.38);
 if(counter||impact)return round(power);
 return max(1,round(power*(d.height>.45&&source==="sword"&&!g.p.flying?.55:.92)));
}
function land(g,m,q){
 const d=m.duel;
 if(!walk(g.s.zone,q.x,q.y))return;
 d.startX=m.x;d.startY=m.y;d.endX=q.x;d.endY=q.y;
 d.ride=d.span;
}
const moves=[
 ["bite","tail","lunge","bite","tail"],
 ["breath","dive","breath","tail","bite"],
 ["umbra","breath","rain","dive","tail","umbra","bite"]
];
function prepare(g,m,ring,line){
 const p=g.p,d=m.duel,r=g.duel,phase=m.phase;
 const plan=moves[phase-1],kind=plan[d.step++%plan.length];
 const a=atan2(p.y-m.y,p.x-m.x),dx=cos(a),dy=sin(a),dist=hypot(p.x-m.x,p.y-m.y);
 d.fx=dx;d.fy=dy;m.face=dx<0?1:-1;
 const wings=!!d.wounds[1],horn=!!d.wounds[0],core=!!d.wounds[2];
 const swift=.048*r.diff;
 d.move=kind==="dive"&&!wings?"lunge":kind==="umbra"&&!core?"tail":kind;
 const wind=d.move==="umbra"?1.8:d.move==="breath"?1.48:d.move==="dive"?1.34:d.move==="bite"?.81:1.08;
 const t=wind-swift;
 d.markX=p.x;d.markY=p.y;
 d.span=d.cast=t;d.timer=(phase===1?1.33:1.08)-swift;
 switch(d.move){
  case "bite":{
    d.name="碎星咬";d.threat="侧闪";
    const reach=horn?194:139;
    line(g,m,m.x+dx*reach*.47,m.y+dy*reach*.47,a,reach*.56,horn?62:46,t,0,81);
    break;
  }
  case "tail":
    d.name="裂地扫尾";d.threat="贴近或远离";
    ring(g,m,m.x,m.y,260,t,0,73,82);
    break;
  case "lunge":
  case "dive":{
    const air=d.move==="dive";d.name=air?"折月俯冲":"踏星扑袭";d.threat="离开落点";
    land(g,m,p);
    ring(g,m,p.x,p.y,air?149:110,t,0,0,83);
    if(air)line(g,m,(p.x+m.x)/2,(p.y+m.y)/2,a,dist*.5,46,t,0,83);
    break;
  }
  case "breath":{
    d.name="夜焰龙息";d.threat=wings?"穿过火线":"侧闪";
    const reach=max(349,dist*.5+100);
    for(let j=wings?-1:0;j<=(wings?1:0);j++){
      const theta=a+j*.54;
      line(g,m,m.x+cos(theta)*reach,m.y+sin(theta)*reach,theta,reach,horn?56:35,t,.17*Math.abs(j),84);
    }
    break;
  }
  case "umbra":
    d.name="天蚀";d.threat="冲向青色月眼";
    ring(g,m,p.x,p.y,1820,t,0,101,85);
    ring(g,m,p.x,p.y,101,.88,t,0,86);
    d.timer+=.76;
    break;
  case "rain":
    d.name="星陨";d.threat="连续走位";
    for(let j=-2;j<=2;j++){
      const off=114*j;
      ring(g,m,p.x-dy*off,p.y+dx*off,86,t,.155*(j+2),0,86);
    }
    d.timer+=.52;
 }
 g.emit("fx","lordGather",m);
}
export function huntStep(g,m,dt,ring,line){
 const d=m.duel,p=g.p;
 if(d.move==="umbra"&&d.cast>0&&d.cast<=dt){d.name="陨月";d.threat="远离月眼";d.aftershock=.88;}
 d.aftershock=max(0,d.aftershock-dt);
 d.retaliate=max(0,d.retaliate-dt);d.expose=max(0,d.expose-dt);
 d.glint=max(0,d.glint-dt);d.fracture=max(0,d.fracture-dt);
 d.strike=max(0,d.strike-dt);d.beat+=dt;
 d.moon=min(1,max(0,d.moon+dt*(m.phase===3&&d.wounds[2]?1.12:-1.15)));
 if(m.broken||m.phaseInv>0||m.stun&&d.expose>0){d.height=max(0,d.height-dt*4);return true;}
 if(d.cast>0){
   d.cast=max(0,d.cast-dt);
   const k=1-d.cast/d.span;
   if(d.ride){
     const a=min(1,max(0,(k-.47)/.53)),u=a*a*(3-2*a);
     const x=d.startX+(d.endX-d.startX)*u,y=d.startY+(d.endY-d.startY)*u;
     if(walk(g.s.zone,x,y)){m.x=x;m.y=y;}
     d.height=sin(k*PI)*(d.move==="dive"?1:.41);
     if(!d.cast)d.ride=0;
   }else if(d.move==="breath"&&d.wounds[1])d.height=min(1,k*3)*.93;
   return true;
 }
 d.height=max(0,d.height-dt*1.64);
 if((d.timer-=dt)<=0){prepare(g,m,ring,line);return true;}
 const dx=p.x-m.x,dy=p.y-m.y,n=hypot(dx,dy)||1;
 d.fx=dx/n;d.fy=dy/n;if(Math.abs(dx)>16)m.face=dx<0?1:-1;
 const step=m.speed*(m.slow>0?.65:1.12)*dt;
 const lead=moves[m.phase-1][d.step%moves[m.phase-1].length];
 const target=lead==="breath"||lead==="dive"?206:lead==="tail"?144:99;
 const f=n>target+10?1:n<target-12?-.52:0;
 move(g.s.zone,m,step*f*d.fx,step*f*d.fy);
 return true;
}
export const huntLabel=m=>m.duel.retaliate>0?"回月反击 · 普攻":(m.duel.cast||m.duel.aftershock)?m.duel.name+" · "+m.duel.threat:
 "蚀月古龙　·　"+["","逐星","夜焰","吞月"][m.phase];
export function huntHUD(el,m,key){
 let host=el.querySelector(".hunt218");
 if(!m?.duel?.eclipse){if(host)host.remove();return;}
 if(!host){
   host=document.createElement("div");host.className="hunt218";
   host.innerHTML=partNames.map((v,i)=>'<button data-action="eclipse:focus'+i+'">'+v+'</button>').join("")+'<kbd>'+key+' 切换</kbd>';
   el.append(host);
 }
 const d=m.duel;
 for(let i=0;i<3;i++){
   const b=host.children[i],val=Math.ceil(100*d.wounds[i]),locked=i===2&&m.phase<3;
   const text=partNames[i]+" "+(locked?"封印":val?val+"%":"已破");
   if(b.textContent!==text)b.textContent=text;
   if(b.disabled!==(locked||!val))b.disabled=locked||!val;
   b.classList.toggle("selected",i===d.aim);
 }
}
export function huntPanel(s,report){
 const b=s.sky.battle.eclipse,won=report?.outcome==="win",v=s.spirits?.pack[s.spirits.active];
 const btn=(a,l)=>'<button class="btn" data-action="eclipse:'+a+'">'+l+'</button>';
 return '<section class="dialog huntPage" role="dialog" aria-label="龙眠深渊"><header><h2>龙眠深渊　·　'+(won?"月色重现":report?"浴火再战":"蚀月古龙")+'</h2></header>'+
 '<div class="huntCard"><div><b>'+(won?"苍穹重新亮了起来":report?"你听见了同伴的呼唤":"四方星火，唤醒古老守望者")+'</b>'+
 '<p>'+(won?'倒影里的新月碎成细小的银鳞，落在你掌心。':'在血条下锁定月角或双翼。完美闪避后立刻普攻，可一击破坏目标。第三幕瞄准蚀核，夺回月光。')+'</p>'+
 '<p>'+(report?(report.seconds/100).toFixed(2)+' 秒　·　破坏 '+report.n+'/3　·　回月反击 '+report.counters+' 次':'每破一处，多获一枚月鳞。Esc 可撤退。')+'</p></div></div>'+
 (won?'<p>神话龙魂「蚀月龙心」已存入'+(report.mail?"待领取":"行囊")+'　·　月蚀龙翼　·　月鳞 × '+report.scales+'　·　金币 +680　·　经验 +320</p>':"")+
 (b.wins?'<p>讨伐 '+b.wins+' 次　·　最佳 '+(b.best/100).toFixed(2)+' 秒　·　月鳞 × '+b.scales+'（可换灵装或赠予灵兽）</p>':"")+
 '<footer>'+btn("back","返回深渊")+(b.wins?btn("wings",b.worn?"收起月蚀龙翼":"穿戴月蚀龙翼"):"")+
 (b.scales&&v?.owned&&v.xp<300?btn("treat","赠"+FOUR[s.spirits.active].nick+"月鳞 · 灵契 +"+min(20,300-v.xp)):"")+
 btn("start",report?"再次挑战":"开启讨伐")+'</footer></section>';
}
