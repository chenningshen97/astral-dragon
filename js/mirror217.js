// The seventh sound is the voice of Lumi's reflection. Only its ending,
// best run and clothing choice persist. No timers, casts or actor references.
import {WEAPONS} from "./arsenal.js";
import {SOUND_IDS} from "./soundscape.js";
import {walk} from "./world.js";

const {PI,atan2,hypot,cos,sin,min,max,round}=Math;
export const mirrorReady=s=>SOUND_IDS.every(id=>s.soundscape?.unlocked?.[id]===true);
export const mirrorZone=g=>g.duel?.kind==="mirror";
export const MOONSTRIKE=77;
const skillNames={airRaid:"陨星斩",return:"回身一闪",frost:"霜环斩",pierce:"龙影突袭",breath:"龙息",charge:"蓄力斩",nova:"断夜",guard:"星辉反震",parry:"星辉反震",plunge:"陨星斩"};
const copyable=new Set([...Object.keys(skillNames),"spell","sword","aircut"]);
export function mirrorLink(s){
 const m=s.soundscape?.mirror;
 if(!mirrorReady(s))return '<div class="seventh-hint">☾　集齐六声，钟楼下的倒影会开口。</div>';
 const best=m?.wins?"最佳 "+(m.best/100).toFixed(2)+" 秒 · "+m.wins+" 次解镜":"小年兽在窗下呜咽。那道影子比你先眨了眼。";
 return '<div class="seventh-link"><div><b>第七声回响 · 镜中铃谷</b><small>'+best+'</small></div><button data-action="mirror:enter">'+(m?.wins?"重温与换装":"走近窗边")+'</button></div>';
}
const scenes=[
 ["铃兰小镇 · 深夜","窗外的脚步","小年兽衔着一只拖鞋，把你从梦里拽醒。钟楼敲了六下。第七下，竟从卧室的窗户里传来。","露弥","「咦？我抬的是右手，她怎么也抬了右手？」"],
 ["水镜彼岸 · 月升","晚了一拍的我","窗棂融成了水。倒悬的小镇里，灯火一盏接一盏熄灭，只有另一个你还醒着。","镜影露弥","「你把风和鸟的声音带了回来。可每次钟响，你怕得不敢说出口的那句话，谁来听呢？」"],
 ["镜中铃谷 · 对决","一人一半的勇气","露弥伸出手。镜中的少女握住剑柄，摆出了和她一模一样的架势。","露弥","「我当然也害怕。那就试试看，这次我们能不能一起回家。」"],
 ["铃兰小镇 · 破晓","一扇窗里的两个人","裂纹中没有怪物。另一个你说了声「我想回家」，然后化作裙摆上一片会呼吸的月色。窗台下，小年兽把另一只拖鞋也叼来了。","露弥","「明天，换你带着我去冒险吧。」"]
];
export function mirrorPanel(s,page=0){
 const m=s.soundscape.mirror;
 if(!mirrorReady(s))return '<section class="dialog"><header><h2>未响的第七声</h2><button aria-label="关闭" data-action="close">×</button></header><p>先让铃谷的六种声音重新响起，再来敲一敲窗。</p><button data-action="htab:echoes">寻找余下的声音</button></section>';
 const i=Number.isInteger(page)&&page>=0&&page<=3&&(page!==3||m.wins)?page:0;
 const [where,title,body,speaker,msg]=scenes[i];
 const win=m.wins>0;
 const choice=(key,name,primary=false)=>'<button data-action="mirror:'+key+'" class="'+(primary?'seventh-gold':'')+'">'+name+'</button>';
 return '<section class="dialog seventh-story"><header><span>第七声回响　 /　'+where+'</span><button aria-label="关闭" data-action="close">×</button></header>'+
   '<div class="seventh-illust scene'+i+'"><div class="seventh-window"></div><h2>'+title+'</h2></div>'+
   '<div class="seventh-text"><p>'+body+'</p><blockquote><strong>'+speaker+'</strong>'+msg+'</blockquote>'+
   (i===2?'<p class="seventh-tips">她会模仿兵器，再复现最近三次招式。末幕留心两侧分身，纵斩落下的瞬间向侧方完美闪避，即可反击碎镜。</p>':'')+
   (i===3?'<p class="seventh-tips">已获得镜夜星纱、镜面龙翼。去装备的六兵器工坊选择「镜夜」武器幻化。<br>最佳用时 '+(m.best/100).toFixed(2)+' 秒　·　破镜 '+m.wins+' 次　·　反击 '+m.counters+' 次</p>':'')+
   '<footer>'+choice("book","回响图鉴")+(i===0&&win?choice("2","直接挑战"):"")+
   (i===3?choice("0","重温故事")+choice("wear",m.worn?"换回原装":"穿上星纱与龙翼",true):
     choice(i===2?"start":i+1,i===0?"推开窗":i===1?"回应她":"迎战镜影",true))+'</footer></div></section>';
}
export function enterGlass(g,clear,spawn){
 const p=g.p,s=g.s;
 if(!mirrorReady(s)||g.duel||g.journeyBlocked()||g.ko||s.hp<=0||g.nian||g.room2||g.parade||p.flying||p.mounted||p.attack||p.cast||p.art||p.dash||g.inCombat()){
   g.note("集齐六声后，在冒险区落地、下骑并脱离战斗再入镜");return false;
 }
 // Keep the underlying field (even its respawn queue) intact. Arena geometry
 // follows its walkable outline. A reload always resumes in that same field.
 const r={kind:"mirror",name:"镜影露弥",x:p.x,y:p.y,elapsed:0,age:0,diff:s.sky?.battle?.rank||0,depth:0,
   kills:0,counters:0,mobs:g.mobs,queue:g.queue,darkNight:g.darkNight,enteredAt:g.time};
 g.duel=r;g.mobs=[];g.queue=[];
 clear(g);
 p.x=767;p.y=681;p.inv=1.15;
 if(!walk(s.zone,p.x,p.y)){p.x=480;p.y=594;}
 g.pet.x=p.x-44;g.pet.y=p.y;
 const m=spawn(g,6),d=m.duel;
 if(s.zone===3){m.x=539;m.y=333;}
 m.parts=null;m.displayName=r.name;m.size=153;m.matter2="ward";
 m.max=m.hp=round(m.max*1.22);
 Object.assign(d,{mirror:true,weapon:p.ars.weapon,bank:[],take:[],next:0,line:"照影",lastAt:-1,lastKey:"",
   tempo:0,riposte:0,timer:1,windName:"",arc:0,clones:[{x:0,y:0},{x:0,y:0}],
   proxy:{ars:{weapon:p.ars.weapon,skill:{life:0}},drawn:1,attack:0,starAngle:0}});
 g.emit("fx","bellCall",p);g.note("镜中铃谷 · 她正握着你的"+WEAPONS[d.weapon].name);
 return true;
}
export function exitGlass(g,clear,win){
 const r=g.duel,ledger=g.s.soundscape.mirror;
 if(!mirrorZone(g))return false;
 clear(g);g.duel=null;
 g.mobs=r.mobs;g.queue=r.queue;g.darkNight=r.darkNight;
 for(const q of g.queue)q.at+=g.time-r.enteredAt;
 g.p.x=r.x;g.p.y=r.y;g.p.inv=1.4;g.p.absorbShield=0;
 g.pet.x=r.x-38;g.pet.y=r.y;
 if(win){
   const time=max(1,round(100*r.elapsed));
   ledger.wins=min(9999999,ledger.wins+1);
   ledger.best=min(time,ledger.best||time);
   ledger.counters=min(9999999,ledger.counters+r.counters);
   g.emit("fx","soundRestore",g.p);
 }
 g.refresh();g.save();
 if(win)g.emit("mirror217","victory");
 return true;
}
// Copy only direct weapon contacts and deliberate skills. Multi-hit damage
// from a single sweep, DoTs and companion follow-ups do not erase the tape.
export function recordMirror(g,m,src,meta){
 const a=m.duel;
 if(!a?.mirror||!copyable.has(src)||m.phase===3)return;
 const w=meta?.form??g.p.ars.weapon;
 if(!WEAPONS[w])return;
 const action=src==="sword"||src==="aircut"?"cut":src;
 const key=w+":"+action;
 if(key===a.lastKey&&g.time-a.lastAt<.33)return;
 a.lastKey=key;a.lastAt=g.time;
 if(a.bank.length>=3)a.bank.shift();
 a.bank.push({w,action});
}
export function glassPhase(g,m){
 const d=m.duel;
 d.riposte=d.tempo=0;d.timer=.66;
 if(m.phase===2){
   d.take=d.bank.slice();d.next=0;d.line="回刻";
   g.note("第二声 · 记住你刚才用的招式");
 }else{
   d.line="碎月";g.note("终幕 · 双影归一时，侧闪星穹斩");
 }
}
export function glassStep(g,m,dt){
 const d=m.duel,p=g.p;
 d.riposte=max(0,d.riposte-dt);d.tempo=max(0,d.tempo-dt);
 if(m.phase===1&&!d.cast&&!d.tempo)d.weapon=p.ars.weapon;
 if(m.phase===3)for(let j=0;j<2;j++){
   const o=d.clones[j],u=j?1:-1;
   o.x=m.x+u*(138+13*sin(g.time*2.1));o.y=m.y+36*sin(u*g.time*1.55);
 }
 d.proxy.ars.weapon=d.weapon;d.proxy.starAngle=g.time*2.4;
}
export function glassCast(g,m,ring,line){
 const d=m.duel,p=g.p,angle=atan2(p.y-m.y,p.x-m.x);
 const current=d.step++;
 let w=p.ars.weapon,act="cut";
 if(m.phase===2){
   if(d.next>=d.take.length){d.take=d.bank.slice();d.next=0;}
   const f=d.take[d.next++];
   if(f){w=f.w;act=f.action;}
   else act="spell";
 }
 const shade=m.phase===3;
 const ultimate=shade&&current%3===0;
 if(ultimate){w=5;act="seventh";}
 d.weapon=w;d.proxy.ars.weapon=w;
 const wind=ultimate?1.38:(w===5||act==="charge"?1.08:.85)-.04*g.duel.diff;
 d.cast=d.span=wind;d.timer=(shade?.82:1.06)-.06*g.duel.diff;
 d.fx=cos(angle);d.fy=sin(angle);m.face=d.fx>0?-1:1;
 d.arc=angle;d.markX=p.x;d.markY=p.y;
 const style=WEAPONS[w];
 d.windName=ultimate?"星穹斩 · 侧闪":(m.phase===2?"回刻 · ":"")+(act==="cut"?style.name:skillNames[act]||style.skill);
 function beam(a,length,width,delay=0,fx=0){
   line(g,m,p.x,p.y,a,length,width,wind,delay,fx);
 }
 function pool(radius,delay=0,inner=0){
   ring(g,m,p.x,p.y,radius,wind,delay,inner);
 }
 if(ultimate){
   // The flash, telegraph and dodge all refer to this same locked strike.
   beam(PI/2,520,75,0,MOONSTRIKE);
   g.emit("fx","bellCall",m);
   return;
 }
 if(act==="frost"||act==="guard"||act==="parry"){
   pool(178,0,53);pool(49,.36);
 }else if(act==="breath"||act==="pierce"||act==="plunge"||act==="airRaid"||act==="return"){
   beam(angle,368,37);beam(angle+.37,261,19,.23);beam(angle-.37,261,19,.23);
 }else if(act==="charge"||act==="nova"){
   pool(134);pool(206,.29,103);
 }else switch(w){
   case 0: pool(94);break;
   case 1: beam(angle+.66,181,32);beam(angle-.66,181,32,.24);break;
   case 2: beam(angle,374,30);break;
   case 3: for(let j=-1;j<=1;j++)ring(g,m,p.x-j*112,p.y+j*29,72,wind,absTime(j));break;
   case 4: beam(angle,261,39,0,4);break;
   case 5: pool(148);break;
 }
 if(act==="spell")pool(208,.39,121);
 if(shade)for(const o of d.clones){
   const a=atan2(p.y-o.y,p.x-o.x);
   line(g,m,(p.x+o.x)*.5,(p.y+o.y)*.5,a,hypot(p.x-o.x,p.y-o.y)*.5+56,23,wind+.44);
 }
}
function absTime(j){return Math.abs(j)*.18;}
export function shatter(g,m){
 const d=m.duel,p=g.p;
 if(!d.mirror||m.hp<=0||m.phase!==3)return;
 d.riposte=.83;d.tempo=0;d.timer=1.7;
 p.inv=max(p.inv,.66);p.energy=min(100,p.energy+20);
 m.stun=max(m.stun,1.5);m.broken=max(m.broken,1.5);
 g.duel.counters++;g.emit("fx","parry",p);g.emit("fx","rupture",m);
 g.note("碎镜反击 · 她露出了破绽！");
 g.damage(m,max(1,round(m.max*.09)),true,"mirrorCounter");
}
