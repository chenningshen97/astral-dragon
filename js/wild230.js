import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {mount219,stepRide219,rideAction220} from "./ride219.js";
import {weatherAt} from "./weather.js";
import {day21,hour21} from "./calendar21.js";
import {growth,goals,nickname,cubName} from "./nursery221.js";
import {natures} from "./den222.js";
import {animal,prepareEden} from "./edenArt221.js";
import {paintWild,burst} from "./wildArt230.js";
import {lands230,rooms230,requirements,backs230,skills230,kind230,wildState,remember,anniversary,memoryLine,moon,moonCamp,pass230,travel230,train230,event230,treasure230,finish230,duel230,command230,pulse230} from "./wildState230.js";

const {min,max,hypot,sin,cos,abs,exp}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const btn=(id,label,css="")=>'<button type="button" data-action="road:extra:'+id+'" class="'+css+'">'+label+'</button>';
const shell='<canvas aria-label="灵踪秘境"></canvas><section class="w-head"><div></div><nav>'+btn("book","同行志　N")+btn("map","秘境图　M")+btn("out","回到群岛")+'</nav></section><span class="w-notice" role="status" hidden></span><div class="w-hint"></div><aside hidden></aside>';
const story=[
 ["曦羽","小灯匠的请托","萤火虫都在往桥边飞。小灯匠说，那盏不肯熄灭的灯里，睡着最后一只妖精。","把光还给妖精","剪断灯影的束缚","它停在你指尖，给每家窗前留了一点光。","灯影碎成漫天的萤火。妖精偷偷把灯芯放进你的口袋。"],
 ["沧海龙姬","没有潮声的海","小海螺学会收藏潮声后，舍不得还给大海。换潮的时辰快到了，你能劝劝它吗？","替海螺记住潮声","击碎壳上的枷锁","潮水重新拍上沙滩。小海螺终于听见了自己的声音。","硬壳剥落，一头透明的小鲸从你们之间游过。"],
 ["曦羽","雷中旧信","守城的星鸟一直在等一封回信。可最后一位邮差早已变成了风。","把风声译成信","斩开囚鸟的雷云","它啄了啄你摊开的手掌，振翅飞向第一缕晨光。","雷鸣戛然而止。它丢下三根金羽，朝风的方向追去。"],
 ["沧海龙姬","冬眠的尽头","冰里藏着古龙的梦。再往前一步，梦里的春天就会消失了。","轻轻唤它醒来","迎战梦魇","古龙没有醒来，但一朵白花从冰川底下开了出来。","碎冰里躺着一颗种子。明年春天，陪我回来看看它吧。"]
];
const hints=["跟着金色引路萤点亮三盏灯","等潮纹收拢时按 F，让玄武架桥","骑青龙，按空格穿过发光的风眼","读冰面上的月相，由缺到圆按 F 凝冰"];
const entryHelp=["首访可在营地等到满月。","妖精村通关赠玄武蛋，也可在孵化室用云羽兑换。","龙宫通关赠青龙蛋，照料至 68 成长后即可骑乘。","挑战永冬雪域的月冰龙，孵蛋后照料至 24 成长。"];
const traces=[
 ["灯芯里压着一片小翅膀。","它在等一只忘记回家的妖精。"],
 ["螺壳里，海浪正一声声变轻。","最后一次涨潮前，请把声音还给大海。"],
 ["失落的信封上写着「给守城的星鸟」。","邮差的脚印到这里就变成了风。"],
 ["冰层下有一缕春风。","原来沉睡的古龙，梦里一直是春天。"]
];
const dots=["引路萤","潮汐裂隙","风眼","冰晶"];
const tasks=["行商 · 65 金币换 10 星矿","救出受困幼崽","篝火边的旅人"];
const chants=["月","潮","羽"];
export const tunes230=[[0,1,2],[1,2,0],[2,0,1],[2,1,0]];
const anchors=[
 [[463,546],[776,687],[1117,503]],
 [[408,634],[757,472],[1072,673]],
 [[448,640],[800,488],[1090,632]],
 [[790,687],[385,498],[1130,496]]
];
const doors=[[1263,390],[1287,426],[1291,401],[923,428]];
const mark=(id,x,y,title,h)=>({id,x,y,title,h});
const dist=(p,v)=>hypot(p.x-v.x,p.y-v.y);
const result=(a,i)=>story[i][a.spared&1<<i?5:6];
const rank=i=>["壹","贰","叁","肆"][i];

export class Wild230{
 constructor(world){
  this.world=world;this.s=world.s;this.lite=world.lite;this.assets=world.assets;this.sound=world.env.sound;
  const a=this.a=this.s.wild230??=wildState();a.inside=true;
  this.pack=this.s.nursery221.pack;
  this.pet=this.pack.find(p=>p.serial===a.serial)||this.pack[this.s.nursery221.picked]||this.pack[0];
  this.kit=prepareEden(this.assets);
  this.p={x:230,y:585,face:1,drawn:0,style:world.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:1.13,lite:this.lite,drawShadow:true,face:1};
  this.acc=this.t=this.check=this.saved=this.until=this.flash=this.motion=this.cool=this.foot=this.next=0;
  this.watch=weatherAt(this.s);
  this.pool=Array.from({length:128},()=>({age:0}));
  this.root=document.createElement("section");this.root.id="wild230";this.root.innerHTML=shell;world.root.appendChild(this.root);
  const el=q=>this.root.querySelector(q);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.head=el(".w-head");this.note=el(".w-notice");this.page=el("aside");this.top=el(".w-head div");this.hud=el(".w-hint");
  this.view.onpointerdown=e=>this.point(e);
  this.focus=a.site>=0?a.site:0;this.mode="";this.nodes=[];
  if(a.site<0||!this.enter(a.site,true))this.chart();
 }
 blur(){this.target=null;this.world.keys={};}
 save(){this.world.save();this.saved=this.t;}
 say(msg){if(!msg)return;this.note.textContent=msg;this.note.hidden=false;this.until=this.t+3.1;}
 dialog(mode,html){
  this.blur();this.mode=mode;this.head.hidden=this.hud.hidden=true;this.page.hidden=false;this.portrait=null;this.page.className="w-"+mode;
  this.page.innerHTML='<section>'+html+'</section>';
 }
 close(){this.mode="";this.head.hidden=this.hud.hidden=false;this.page.hidden=true;this.page.innerHTML="";this.blur();this.sync();}
 chart(){
  this.fight=null;this.a.site=-1;this.note.hidden=true;
  const a=this.a,i=this.focus,p=this.pet;
  const card=lands230.map((name,j)=>btn("focus:"+j,
   '<img src="./art/'+backs230[j]+'.webp" alt=""><span>'+rank(j)+'　'+(a.solved&1<<j?"已结缘":a.seen&1<<j?"已探访":pass230(this.s,j,p)?"可出发":"待探寻")+'</span><strong>'+name+'</strong><small>'+requirements[j]+'</small>',j===i?"selected":"")).join("");
  const can=pass230(this.s,i,p),ready=this.pack.find(q=>pass230(this.s,i,q));
  const depart=can?btn("go","启程　›","gold"):i===0?btn("camp","扎营至满月　›","gold"):ready?btn("guide","邀请"+nickname(ready)+"同行","gold"):btn(i===3?"snow":"nest",i===3?"前往永冬雪域":"去孵化室","gold");
  this.dialog("chart",'<header><div><small>第 '+day21(this.s)+' 天　'+hour21(this.s)+' 时　·　'+(moon(this.s)?"满月":"旅途")+'</small><h2>灵踪秘境</h2></div><nav>'+btn("nest","孵化室")+btn("book","同行志　N")+btn("out","回到群岛")+'</nav></header><div class="w-cards">'+card+'</div><div class="w-details"><div>'+btn("prev","‹")+
   (p?'<canvas class="w-face" width="192" height="166"></canvas>':'')+'<div><strong>'+(p?nickname(p)+" · "+cubName(p):"独自出发")+'</strong><small>'+(p?growth[p.stage]+"　"+p.xp+"/"+(goals[p.stage+1]||142)+"　♡ "+p.love:"孵化室里有初始白虎蛋")+'</small></div>'+btn("next","›")+'</div><div><strong>'+story[i][1]+'　·　'+a.marks[i]+'/3</strong><small>'+(can?(a.solved&1<<i?result(a,i):hints[i]):entryHelp[i])+'</small></div>'+depart+'</div>');
  const icon=this.page.querySelector(".w-face");
  this.portrait=icon?.getContext("2d");
  this.paintPortrait();
  this.save();
 }
 paintPortrait(){
  if(!this.portrait)return;
  this.portrait.clearRect(0,0,192,166);
  const h=this.pet.stage>=1?105:129;
  animal(this.portrait,this.pet,96,141,h,this.t,1,false,false,0,this.lite);
 }
 book(){
  const p=this.pet,m=remember(this.s,p),a=this.a;
  const rows=lands230.map((name,j)=>'<li><strong>'+name+'　♡ '+a.hearts[j]+'</strong><p>'+(a.solved&1<<j?result(a,j):requirements[j])+'</p><small>'+(m?.places&1<<j?(m.bonds&1<<j?m.wins&1<<j?"并肩破阵":"一同解铃":"一起到访"):"还没有共同足迹")+(a.chest&1<<j?"　·　已寻获秘匣":"")+'</small></li>').join("");
  this.dialog("book",'<header><h2>同行志</h2>'+btn("back","返回　Esc")+'</header>'+(p?'<h3>'+nickname(p)+'　'+natures[p.trait]+'　·　'+skills230[kind230(p)]+'</h3><p>'+memoryLine(this.s,p)+'　·　一起救助 '+m.help+' 次</p>':"<p>去天空家园的孵化室，和第一只幼崽见面。</p>")+'<ul>'+rows+'</ul>');
 }
 enter(i,resume=false){
  if(!travel230(this.s,i,this.pet))return false;
  this.focus=i;this.a.serial=this.pet?.serial||0;
  this.build(false);this.close();this.save();
  if(!resume)this.say(this.a.marks[i]<3?hints[i]:"沿着金色门扉进入"+rooms230[i]);
  return true;
 }
 build(room){
  const {p,a,pet}=this,i=a.site,g=doors[i],k=kind230(pet);
  this.room=room;this.call=false;this.fight=null;this.target=null;this.motion=this.flash=p.dash=this.cool=0;
  p.x=room?327:209;p.y=room?650:585;p.face=1;resetTravel(p);
  this.friend={x:p.x-78,y:p.y+23,face:1,run:false,pose:0};
  this.mount=mount219();stepRide219(this.mount,p,0,!room&&i===2?0:-1);
  this.mount.variant=pet?.shiny?1:0;this.mount.bright=pet?.stage===3?1:0;
  this.guide={x:p.x+10,y:p.y-60};
  for(const o of this.pool)o.age=0;
  this.nodes=room?[mark("door",181,708,"回到"+lands230[i],100),mark("pal",989,562,story[i][0],181)]:
   [mark("door",g[0],g[1],rooms230[i],134),mark("event",229,413,tasks[a.events[i]],98),
    mark("cache",1325,685,k===1?"白虎 · 攀岩寻宝":k===2?"朱雀 · 熔冰照明":"微光石壁",86)];
  if(!room)anchors[i].forEach(([x,y],j)=>this.nodes.push(mark(j,x,y,i===3?["弦月","半月","满月"][j]:dots[i],78)));
  this.fx=0;this.fy=0;this.note.hidden=true;this.step(0);this.sync();
 }
 active(o){
  const i=this.a.site;
  if(o.id==="cache")return !(this.a.chest&1<<i);
  if(o.id==="event")return this.a.done[i]!==this.a.days[i];
  if(typeof o.id==="number")return o.id>=this.a.marks[i];
  return true;
 }
 nearest(){
  let best=148,found=null;
  for(const o of this.nodes)if(this.active(o)&&dist(this.p,o)<best){best=dist(this.p,o);found=o;}
  return found;
 }
 point(e){
  if(this.mode||e.button!==0)return;
  const r=this.view.getBoundingClientRect(),x=((e.clientX-r.left)*this.view.width/r.width-this.ox)/this.scale,y=((e.clientY-r.top)*this.view.height/r.height-this.oy)/this.scale;
  if(this.fight&&hypot(x-986,y-500)<115)return this.attack();
  if(!this.fight)for(const o of this.nodes)if(this.active(o)&&abs(o.x-x)<87&&y>o.y-o.h-53&&y<o.y+25){
   this.target=o;return;
  }
  this.target={x:clamp(x,75,1461),y:clamp(y,382,764)};
 }
 use(o){
  const {a,s,pet}=this,i=a.site;
  if(!o||!this.active(o))return this.say("靠近灯光，按 F 互动。也可以点击地面或目标。");
  if(o.id==="door"){
   if(a.marks[i]<3)return this.say(hints[i]);
   this.build(!this.room);this.sound("bellStep");return;
  }
  if(o.id==="event"){
   this.say(event230(s,i,pet));burst(this,o.x,o.y-50,1,23);this.save();return;
  }
  if(o.id==="cache"){
   const k=kind230(pet);
   if(k===1||k===2)return this.cache();
   return this.riddle("cache");
  }
  if(o.id==="pal"){
   if(a.solved&1<<i)return this.epilogue("");
   const t=story[i];
   this.dialog("talk",'<small>'+t[0]+'　·　'+rooms230[i]+'</small><h2>'+t[1]+'</h2><p>'+t[2]+'</p><nav>'+btn("peace",t[3],"gold")+btn("fight",t[4])+btn("back","再想想")+'</nav>');return;
  }
  if(o.id!==a.marks[i])return this.say(hints[i]);
  if(i===0&&hypot(this.guide.x-o.x,this.guide.y-o.y+63)>36){
   this.call=true;
   return this.say("引路萤飞来了，等它停稳再按 F。");
  }
  this.call=false;
  if(i===1&&this.tide()>.63)return this.say("等潮圈变细发亮，再按 F。");
  if(i===2&&!this.p.dash)return this.say("按空格穿越风眼");
  a.marks[i]++;burst(this,o.x,o.y-52,1+i,24);this.sound("bellPet");
  if(i===3)this.flash=.8;
  this.say(a.marks[i]===3?"结界已开，进入"+rooms230[i]:traces[i][a.marks[i]-1]+"　"+a.marks[i]+" / 3");
  this.save();
 }
 tide(){return .5+.5*sin(this.t*3.2);}
 cache(){
  this.close();this.say(treasure230(this.s,this.a.site,this.pet));burst(this,1325,620,1,36);this.sound("level");this.save();
 }
 riddle(type){
  this.puzzle=type;this.seq=tunes230[(this.a.site+(type==="cache"?1:0))%4];this.beat=0;
  this.dialog("puzzle",'<small>'+(type==="cache"?"秘匣 · 倒着读石壁上的印记":"解铃 · 依次按下封印上的印记")+'</small><h2>'+this.seq.map(j=>chants[j]).join("　·　")+'</h2><p>◇　◇　◇</p><nav>'+chants.map((n,j)=>btn("tap:"+j,n)).join("")+btn("back","离开")+'</nav>');
 }
 tap(j){
  const ok=this.seq[this.puzzle==="cache"?2-this.beat:this.beat]===j;
  if(!ok){this.beat=0;this.say("铃声散了，重新来。");}
  else{this.sound("bellPet");if(++this.beat===3)return this.puzzle==="cache"?this.cache():this.finish(true);}
  this.page.querySelector("p").textContent="◆　".repeat(this.beat)+"◇　".repeat(3-this.beat);
 }
 finish(spare){
  this.fight=null;
  if(this.a.solved&1<<this.a.site){
   // Trial replays let a newly hatched companion join without rewriting
   // the original story choice or duplicating its egg.
   if(this.pet){
    const m=remember(this.s,this.pet);
    if(!(m.wins&1<<this.a.site)){m.wins|=1<<this.a.site;m.bonds|=1<<this.a.site;train230(this.s,this.pet,6,2);this.say("新的共同回忆 · "+nickname(this.pet)+" 与你并肩作战");}
   }
   this.sound("bellBloom");this.save();return this.epilogue("试炼完成 · 故事结局已保留");
  }
  const msg=finish230(this.s,this.a.site,this.pet,spare);
  this.sound("level");this.save();this.epilogue(msg);
 }
 epilogue(msg){
  const {a}=this,i=a.site;
  this.dialog("talk",'<small>'+story[i][0]+'　♡ '+a.hearts[i]+'</small><h2>'+story[i][1]+'</h2><p>'+result(a,i)+'</p><p>'+msg+'</p><nav>'+btn("back","再逛逛")+btn("fight","灵影切磋")+btn("map","收进手记","gold")+'</nav>');
 }

 leave(next){
  this.a.inside=false;this.a.site=-1;this.world.leaveExtra();
  if(next)this.world.skyExtra(next);
  if(next==="home")this.world.extra?.screen("nest");
 }
 choose(p){
  if(!p)return;
  this.pet=p;this.a.serial=p.serial;this.chart();
 }
 cuddle(){
  if(!this.pet||this.motion||this.fight||this.mount.id>=0)return;
  this.motion=4;this.blur();this.p.dash=0;this.pet.keeps=(this.pet.keeps||0)|1;
  const m=remember(this.s,this.pet),d=day21(this.s);
  if(anniversary(this.s,m)&&d!==m.birthday){
   train230(this.s,this.pet,18,12);m.birthday=d;
   this.say("相伴又一年，给"+nickname(this.pet)+"一个大大的拥抱");
  }else this.say(nickname(this.pet)+"靠得更近了。");
  this.sound("bellPet");this.save();
 }
 click(action){
  const [op,arg]=action.split(":"),j=Number(arg),i=this.a.site;
  if(op==="out")return this.leave();
  if(op==="map")return this.chart();
  if(op==="book")return this.book();
  if(op==="back")return i<0?this.chart():this.close();
  if(this.mode==="chart"){
   if(op==="camp"){moonCamp(this.s);return this.chart();}
   if(op==="go")return this.enter(this.focus);
   if(op==="nest"||op==="snow")return this.leave(op==="nest"?"home":"snow");
   if(op==="guide")return this.choose(this.pack.find(p=>pass230(this.s,this.focus,p)));
   if(op==="focus"&&lands230[j]){this.focus=j;return this.chart();}
   if(op==="prev"||op==="next"){
    const n=this.pack.length;
    return this.choose(this.pack[(this.pack.indexOf(this.pet)+(op==="next"?1:-1)+n)%n]);
   }
  }
  if(this.mode==="talk"){
   if(op==="peace"&&!(this.a.solved&1<<i))return this.riddle("peace");
   if(op==="fight"){
    this.fight=duel230(i);this.p.x=660;this.p.y=635;this.p.face=1;this.friend.x=553;this.friend.y=684;this.motion=0;this.close();this.say("按 J 指挥伙伴。闪开地上的预警圈，或抓准时机反击！");
    this.sound("unsheathe");return;
   }
  }
  if(this.mode==="puzzle"&&op==="tap")return this.tap(j);
  if(!this.mode&&op==="use")return this.key("KeyF",false);
 }
 key(k,repeat){
  if(repeat)return;
  if(k==="Escape"){
   if(this.mode==="chart")return this.leave();
   if(this.mode)return this.click("back");
   if(this.fight){this.fight=null;this.blur();return this.sync();}
   if(this.room)return this.build(false);
   return this.chart();
  }
  if(k==="KeyM")return this.chart();
  if(k==="KeyN")return this.mode==="book"?this.click("back"):this.book();
  const accept=k==="KeyF"||k==="KeyE"||k==="Enter";
  if(this.mode==="chart"){
   if(k==="ArrowRight"||k==="ArrowLeft")return this.click("focus:"+((this.focus+(k==="ArrowLeft"?3:1))%4));
   if(accept)this.page.querySelector(".gold")?.click();
   return;
  }
  if(this.mode==="puzzle"&&/^Digit[123]$/.test(k))return this.tap(+k.slice(-1)-1);
  if(this.mode)return;
  if(this.motion){if(k==="KeyH"||accept||k==="Space")this.motion=0;return;}
  this.world.keys[k]=true;
  if(k==="Space"&&!this.cool){
   this.p.dash=.21;this.cool=.74;this.target=null;
   this.sound("bellStep");rideAction220(this.mount,"dash",this.p.face);
  }
  if(this.fight){if(k==="KeyJ"||accept)this.attack();return;}
  if(accept)this.use(this.nearest());
  if(k==="KeyH")this.cuddle();
 }
 attack(){
  const f=this.fight,id=kind230(this.pet),msg=command230(f,id,hypot(this.p.x-986,this.p.y-539));
  if(!msg)return;
  if(msg==="再靠近些"){this.say(msg);return;}
  this.p.face=this.p.x<986?1:-1;
  this.fx=this.friend.x;this.fy=this.friend.y-50;
  this.say(msg);this.sound(id===3?"ring219":"bellBloom");burst(this,986,460,(id??0)+1,23);
 }
 duel(h){
  const f=this.fight,p=this.p;
  if(!f.enemy){if((f.hit-=h)<=0)this.finish(false);return;}
  f.cd=max(0,f.cd-h);f.guard=max(0,f.guard-h);
  f.crack=max(0,f.crack-h);f.air=max(0,f.air-h);
  f.hit=max(0,f.hit-h);f.blink=max(0,f.blink-h);
  if(f.freeze>0){f.freeze-=h;return;}
  if(f.clock>.82){f.x=p.x;f.y=p.y;}
  f.clock-=h;
  if(f.clock>0)return;
  const msg=pulse230(f,kind230(this.pet),p.dash?180:hypot(p.x-f.x,p.y-f.y));
  if(msg)this.say(msg);
  burst(this,f.x,f.y-21,2,24);f.clock=1.56;
  if(!f.hp){this.fight=null;this.blur();this.sound("bellStep");}
 }
 follow(h){
  const o=this.friend,f=this.fight,pet=this.pet;
  if(!pet||this.mount.id>=0)return;
  const p=this.p,shy=pet.trait===4,bold=pet.trait===3;
  let x=p.x-((pet.trait===0?76:98)+pet.stage*20)*p.face,y=p.y+24;
  if(p.x<251&&x<100||p.x>1280&&x>1431)x=p.x+(p.x<400?1:-1)*(105+pet.stage*18);
  if(f){
   if(shy){x=p.x+(p.x>986?96:-96);y=p.y-24;}
   if(bold){x=878+32*cos(this.t*6);y=570;}
   if(f.hit>.04&&pet.id===1){x=945;y=536;}
  }else if(this.room&&pet.trait===1){x=674;y=496;}
  else if(!this.room&&this.a.site===2){x=211;y=427;}
  else if(!this.room&&pet.id===1&&!(this.a.chest&1<<this.a.site)&&p.x>1040){x=1264;y=685;}
  const dx=clamp(x,55,1481)-o.x,dy=clamp(y,373,799)-o.y,d=hypot(dx,dy);
  const k=min(1-exp(-h*9),h*(f?.hit>0?1480:486)/max(d,.1));
  o.run=d>35;o.x+=dx*k;o.y+=dy*k;
  o.face=o.run&&abs(dx)>6?Math.sign(dx):(p.x>o.x?1:-1);
  o.pose=pet.trait===0&&!o.run?-.12*max(0,sin(this.t*3)):0;
 }
 step(h){
  if(this.mode)return;
  const {p,a,t}=this,i=a.site,k=this.world.keys;
  this.s.cottage.offset+=h;this.watch=weatherAt(this.s);
  if(!this.room&&i===0&&a.marks[i]<3){
   const spot=anchors[i][a.marks[i]],g=this.guide,x=spot[0]-g.x,y=spot[1]-63-g.y,d=hypot(x,y);
   const v=min(h*245/max(1,d),1-exp(-h*10));
   if(this.call||hypot(p.x-g.x,p.y-g.y-63)<236){g.x+=x*v;g.y+=y*v;}
  }
  if(this.room){
   const o=this.nodes[1],rest=this.watch.night;
   const u=1-exp(-h*2.1);
   o.x+=((rest?950:1040+78*sin(t*.57))-o.x)*u;
   o.y+=((rest?554:532+26*cos(t*.57))-o.y)*u;
  }
  this.motion=max(0,this.motion-h);this.cool=max(0,this.cool-h);this.flash=max(0,this.flash-h);p.dash=max(0,p.dash-h);
  const ox=p.x,oy=p.y;
  let x=+(!!(k.KeyD||k.ArrowRight))-+(!!(k.KeyA||k.ArrowLeft)),y=+(!!(k.KeyS||k.ArrowDown))-+(!!(k.KeyW||k.ArrowUp));
  if(x||y){this.target=null;this.motion=0;}
  else if(this.target){
   const v=this.target;x=v.x-p.x;y=v.y-p.y;
   if(hypot(x,y)<(v.id!=null?80:5)){
    this.target=null;if(v.id!=null)return this.use(v);
    x=y=0;
   }
  }
  if(p.dash&&!x&&!y)x=p.face;
  const d=hypot(x,y),fast=k.ShiftLeft||k.ShiftRight;
  if(d){
   const z=(p.dash?846:fast?388:256)*(this.mount.id>=0?1.23:1)*h/d;
   p.x=clamp(p.x+x*z,75,1461);p.y=clamp(p.y+y*z,382,766);
  }
  const dx=p.x-ox,dy=p.y-oy;
  stepTravel(p,dx,dy,h,256,this.look.scale);this.look.face=p.face;
  stepRide219(this.mount,p,h,this.mount.id,!!fast);
  this.rig.update(p,h,this.look.appearance,true,-1,false,this.watch);
  if(!this.room&&i===2&&p.dash&&a.marks[2]<3&&dist(p,this.nodes[3+a.marks[2]])<88)this.use(this.nodes[3+a.marks[2]]);
  if((this.foot+=hypot(dx,dy))>41){
   this.foot=0;burst(this,p.x,p.y-2,i===1?4:i===3?0:1,3,true);
  }
  if(this.fight)this.duel(h);
  this.follow(h);
  for(const v of this.pool)if(v.age>0){v.age-=h;v.x+=h*v.vx;v.y+=h*v.vy;v.vy+=h*87;}
 }
 sync(){
  const {a,s,pet,fight:f}=this,i=a.site;
  if(i<0||this.mode)return;
  const top=(this.room?rooms230[i]:lands230[i])+'<small>第 '+day21(s)+' 天　'+hour21(s)+' 时　·　'+this.watch.phaseName+'</small>';
  if(this.top.innerHTML!==top)this.top.innerHTML=top;
  const o=this.nearest();
  const tip=this.room?"向"+story[i][0]+"询问这里的故事":a.marks[i]<3?hints[i]+"　"+a.marks[i]+"/3":"进入"+rooms230[i];
  let msg=o?(i===2&&typeof o.id==="number"?"空格":"F")+"　"+o.title:tip;
  let line="WASD 移动　Shift 奔跑　空格 冲刺"+(pet&&this.mount.id<0?"　H 拥抱":"");
  if(f){
   msg="灵影　"+f.enemy+" / "+f.max+"　 ·　 "+"♥".repeat(f.hp)+"♡".repeat(3-f.hp);
   line="J "+(skills230[kind230(pet)]||"铃光")+"　"+(f.cd?f.cd.toFixed(1)+" s":"就绪")+"　空格 闪避　Esc 退让";
  }else if(this.motion){msg=nickname(pet)+"　·　"+cubName(pet);line="H 结束拥抱";}
  const desc=btn("use",msg)+'<small>'+line+'</small>';
  if(desc!==this.stamp){this.stamp=desc;this.hud.innerHTML=desc;}
 }
 tick(dt){
  const d=min(dt,MAX_FRAME_DT);this.t+=d;this.acc+=d;
  while(this.acc>=FIXED_DT){this.acc-=FIXED_DT;this.step(FIXED_DT);}
  if(this.t>=this.check){
   this.check=this.t+.1;this.sync();if(this.portrait&&!this.lite)this.paintPortrait();
   if(this.t>=this.until)this.note.hidden=true;
   if(!this.mode&&this.t-this.saved>5)this.save();
  }
  if(this.a.site<0)return;
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!W||!H)return;
  const ratio=min(this.lite?1:1.5,devicePixelRatio||1,2320/W);
  if(v.width!==Math.round(W*ratio)||v.height!==Math.round(H*ratio)){v.width=Math.round(W*ratio);v.height=Math.round(H*ratio);}
  const k=this.scale=max(v.width/1536,v.height/864);
  this.ox=clamp(v.width*.5-k*this.p.x,v.width-k*1536,0);
  this.oy=clamp(v.height*.5-k*(this.p.y-113),v.height-k*864,0);
  paintWild(this);
 }
}
