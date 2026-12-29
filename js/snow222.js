import {WEAPONS} from "./arsenal.js";
import {masteryPanel,masteryAction,masteryCredit,masteryGain,masteryAffinity} from "./mastery230.js";
import {paintMastery} from "./masteryDraw230.js";
import {winterKit,winterDamage,reach230,pace230,wardHit,pacts230,selectSnowWeapon} from "./winterCombat230.js";
import {eyePath,trackPoints,lands,backdrops,stories,goals,styles,visitLand,unlocked,stepStory,memory,currentEvent,roll,nextSeason,finishEvent,count,claim,treasures,noteStep,hasIce,destination,epilogues,relicNames,eventNames,hints,sites} from "./winter222.js";
import {mount219,bondRide221,cycle219,stepRide219,rideAction220,rideSpeed219} from "./ride219.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {weatherAt} from "./weather.js";
import {eveActor,approach} from "./iceAlly222.js";
import {paintSnow,prepareSnow,scatter,stepSnow} from "./snowArt222.js";

const {sin,cos,hypot,min,max,abs,exp,sign}=Math;
const bound=(n,l,h)=>min(h,max(l,n));
const b=(id,text,cl="",disabled=false)=>'<button class="'+cl+'" data-action="road:extra:'+id+'"'+(disabled?" disabled":"")+'>'+text+'</button>';
const snowKeys={Digit0:0,Digit5:1,Digit6:2,Digit7:3,BracketLeft:4,BracketRight:5};
const skillRadius=[340,246,426,515,303,294],skillPower=[37,46,50,39,40,57];
const techniques230=["星落","蝶旋","穿云","织星","居合","裂岳"];
const keys=b("mastery","武技　G")+b("map","雪域地图　M")+b("journal","雪境手记　N")+b("ride","换骑　B")+b("out","返回群岛");
const shell='<canvas class="winter" aria-label="永冬雪域"></canvas><div class="flurry"><div class="place"></div><nav>'+keys+'</nav><div class="status"></div><div class="near"></div><div class="path"></div></div><div class="page"></div><div class="notice" role="status" hidden></div>';
const metres=["灯火初明","林间朝雾","风雪月脊","千年蓝冰","长夜将至","春铃沉眠"];
const trinkets=["月影鳟","琉璃鱼","雪绒鲤"];
const animals=["雪尾狐","望月鹿","霜牙狼","极北鸮"];
const days=["温泉边的热可可","围巾分你一半","极光的尽头"];
const nights=[
 ["要不要尝一口？温泉眼煮的热可可，连杯底的小星星都是甜的。","你鼻尖沾上了奶泡。先别动……好啦。下一杯换你来煮。"],
 ["露弥，帮我扶住它的头。你堆的雪人，笑起来有点像我。","我们把围巾给它吧。你冷的话……靠我再近一点就好了。"],
 ["奶奶说，极光是一条正在拆开的围巾。你看，线头在往南走。","等春天回来，我想去你住的地方看看。那里也会有人给晚归的人留一盏灯吗？"]
];
const quests={peak:1,cloud:0,wall:2,mirror:3};
const mountWords=["腾云 · 连穿风眼","攀岩 · 踏雪无痕","焚羽 · 熔冰破壁","踏浪 · 凝冰成桥"];
const nextEye=["ArrowUp","ArrowRight","ArrowDown","ArrowUp"];
const winterNames=["雪中来客","指尖一点火","春铃的信使","岩隙与青松","鹿影","水面没有风","归途","狼王的礼物"];
const mapTitle=["雪狐村的邮差","林间白羽","高处的风","水晶回声","三颗星的歌","冰封王座"];
const plain=(arr,mask)=>arr.map((s,i)=>'<span class="'+(mask&1<<i?'lit':'')+'">'+(mask&1<<i?"✧　":"◇　")+s+'</span>').join("");
const prose=i=>(["从温泉里冒出来的热气，悄悄把屋檐上的冰融成了水。","白羽落在雪地上，尾端泛着一丝蓝光。","风很大。站在这里，连月亮也近了一些。","冰底的废墟里，有人把手印按在了蓝色的墙上。","有些星星只有闭上眼才能找到。","古老的守卫在这里睡了十三个冬天。"])[i];
export class SnowWalk{
 constructor(world){
  this.world=world;this.s=world.s;this.a=this.s.snow222;this.lite=world.lite;this.assets=world.assets;this.sound=world.env.sound;
  this.a.inside=true;this.s.garden221.inside=this.s.den222.inside=false;
  this.p={x:620,y:610,face:1,drawn:0,style:world.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  winterKit(this.s,this.p,180);
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;this.mount=mount219();
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:1.3,lite:this.lite,drawShadow:true,face:1};
  this.watch={...weatherAt(this.s),weather:"snow"};
  this.t=this.acc=this.check=this.saved=this.flash=this.shake=this.dodge=this.ice=this.foot=0;
  this.zoom=this.lens=1.045;this.cx=768;this.cy=432;this.eve=eveActor(861,550);
  this.root=document.createElement("section");this.root.id="snow222";this.root.innerHTML=shell;world.root.appendChild(this.root);
  const el=q=>this.root.querySelector(q);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.page=el(".page");this.hud=el(".flurry");this.path=el(".path");this.near=el(".near");this.place=el(".place");this.status=el(".status");this.note=el(".notice");
  this.view.onpointerdown=e=>{if(e.button!==0||this.mode!=="walk"||this.fight||this.trial)return;
   const r=this.view.getBoundingClientRect(),x=((e.clientX-r.left)*this.view.width/r.width-this.ox)/this.scale,y=((e.clientY-r.top)*this.view.height/r.height-this.oy)/this.scale;
   let best=96,hit=null;
   for(const v of this.list){
    const d=hypot(v.x-x,v.y-y-min(v.h*.44,70));
    if(d<best){best=d;hit=v;}
   }
   this.target=hit||{x:bound(x,69,1467),y:bound(y,343,770)};
  };
  this.view.onwheel=e=>{if(this.mode==="walk"){e.preventDefault();this.lens=bound(this.lens-e.deltaY*.001,1,1.52);}};
  prepareSnow(this);this.enter(this.a.room,true);
 }
 blur(){this.target=null;this.world.keys={};}
 save(){this.world.save();this.saved=this.t;}
 say(txt){if(txt){this.note.hidden=false;this.note.textContent=txt;this.until=this.t+3.1;}}
 enter(room,resume=false){
  if(!visitLand(this.a,room))return;
  this.blur();this.mode="walk";this.cue=this.ice=this.shake=0;this.escort=null;this.huntStage=0;this.focus=-1;
  this.cut=null;this.trial=null;this.fight=null;this.note.hidden=true;
  const a=this.a,p=this.p;
  if(!resume||currentEvent(a)<0)roll(a,room);
  p.attack=p.cast=p.drawn=p.dash=0;this.flash=.68;p.x=room===0?645:476;p.y=618;resetTravel(p);
  this.eve.x=room===0?870:p.x+160;this.eve.y=room===0?554:570;
  this.eve.cast=this.eve.hit=0;this.eve.face=-1;
  stepRide219(this.mount,p,0,this.s.sea.ride);bondRide221(this.mount,this.s);
  for(const f of this.steps)f.age=0;
  for(const f of this.dust)f.age=0;
  this.build();this.close();this.save();
 }
 returnHunt(){
  const a=this.a;
  if(this.springVictory){
   bondRide221(this.mount,this.s);this.eve.cast=0;this.build();
   this.say(this.springVictory);this.springVictory=null;this.story(epilogues[8],5);
  }else this.enter(a.room,true);
 }
 build(){
  const a=this.a,r=a.room,z=this.list=[],goal=destination(a);
  const add=(id,label,x,y,pic,h=122)=>z.push({id,label,x,y,pic,h,main:r===goal?.[0]&&id===goal[1]});
  if(r>0)add("prev",lands[r-1],134,589,12,97);
  if(r<5&&r<unlocked(a.step))add("next",lands[r+1],1410,556,12,97);
  if(!r){
   add("eve","伊芙琳",870,554,-1,177);add("bath","暖泉",292,503,15,154);
   add("man","堆雪人",1179,685,4,130);add("child",a.stamp&64?"小葵 · 平安归来":"小葵",1114,447,1,112);
  }else if(r===1){
   if(a.step===1)add("fox","雪下的呼救",902,574,2,98);
   if(a.step===2)add("pack","冰狼群",1030,551,6,131);
   add("owl","林间白羽",485,424,7,105);
  }else if(r===2){
   if(a.step<4)add("peak","月脊雪壁",395,715,14,134);
   else add("cloud","穿越风眼",1034,472,11,188);
  }else if(r===3){
   if(a.step<=5)add("wall","封冻的摇篮",1134,497,14,225);
   else add("cradle","霜龙的摇篮",1125,476,11,165);
  }else if(r===4){
   add("dusk",a.night?"极光观景台":"等候入夜",373,463,12,96);
   add("pool","冰钓",500,683,-2,84);
   if(!hasIce(a))add("mirror","星光断桥",823,595,11,139);
   else add("stars","湖底隐门",1098,390,8,136);
  }else add("door","极寒霜龙",911,475,11,184);
  add("scene",a.found&1<<r?"重温风景":"记录风景",r===4?1252:675,r===4?643:409,-3,66);
  const i=currentEvent(a);
  if(i>=0){
   const pos=[[790,647,10],[480,663,0],[648,705,2],[395,630,12],[690,639,5],[964,690,10],[1103,676,1],[419,579,6]][i];
   if(i===3){
    const j=this.huntStage;add("event",["木牌","雪松","旧铃","藏匣"][j],[395,594,827,1010][j],[630,519,685,647][j],[12,13,8,9][j],119);
   }else if(i===6&&this.huntStage)add("event","避风灯",486,469,8,119);
   else if(i===4&&this.huntStage){
    const j=this.huntStage;add("event","跟紧白鹿",[0,983,1183,875][j],[0,528,705,423][j],5,145);
   }else add("event",eventNames[i],pos[0],pos[1],pos[2],i===1||i===4?148:111);
  }
  this.target=null;this.last="";
 }
 closest(){
  let near=null,best=136;
  for(const v of this.list){
   const d=hypot(v.x-this.p.x,v.y-this.p.y);
   if(d<best){near=v;best=d;}
  }return near;
 }
 close(){
  this.blur();this.mode="walk";this.hud.hidden=false;this.page.hidden=true;this.page.innerHTML="";this.cut=null;
  this.last="";this.sync();
 }
 panel(mode,title,body){
  this.blur();this.mode=mode;this.note.hidden=true;this.hud.hidden=true;this.page.hidden=false;
  this.page.innerHTML='<section class="folio"><div class="head"><div><small>永 冬 雪 域　　 /　　 旅 人 行 记</small><h2>'+title+'</h2></div>'+b("close","×","exit")+'</div>'+body+'</section>';
 }
 map(){
  const a=this.a;
  this.panel("map","春铃之路",'<div class="places">'+lands.map((l,i)=>b("land"+i,
    '<img src="./art/'+backdrops[i]+'.webp" alt=""><span><small>0'+(i+1)+'　　 '+(a.room===i?"所在位置":goals[a.step][0]===i?"主线目标":a.opened&1<<i?"已踏足":i<=unlocked(a.step)?"启程":"尚未抵达")+'</small><strong>'+l+'</strong></span>',a.room===i?"active":"",i>unlocked(a.step))).join("")+'</div><p>✦　'+goals[a.step][2]+'　　 '+b("guide","追踪主线　Q","hot")+'</p>');
 }
 journal(tab="events"){
  const a=this.a;
  let html='<div class="leaves">'+b("events","雪中奇遇　"+count(a.stamp)+"/8",tab==="events"?"on":"")+b("atlas","图鉴与收藏",tab==="atlas"?"on":"")+b("friends","伊芙琳　♡ "+a.bond,tab==="friends"?"on":"")+'</div>';
  if(tab==="events"){
   html+='<div class="events">'+eventNames.map((n,i)=>b("track"+i,
    '<strong>'+n+'　·　'+lands[sites[i]]+'</strong><small>'+hints[i]+'</small><em>'+(a.stamp&1<<i?"已寻回　"+relicNames[i]:sites[i]>unlocked(a.step)?"随主线开放":"前往追踪　›")+'</em>',"",!!(a.stamp&1<<i)||sites[i]>unlocked(a.step))).join("")+'</div>';
   html+=a.stamp===255?b("season","开启新一轮奇遇","hot"):'<p>第 '+(a.round+1)+' 轮　·　云羽 '+this.s.isles.tokens+' 枚　·　遗珍可带回云栖小屋陈列。</p>';
  }else if(tab==="atlas"){
   for(const [n,l,v] of [["足迹",lands,a.opened],["风景",mapTitle,a.found],["动物",animals,a.animals],["冰钓",trinkets,a.fish],["遗珍",relicNames,a.relics],["神兽",styles,this.s.spirits.pack.reduce((m,p,i)=>m|(p.owned?1<<i:0),0)],["春铃",stories,(1<<a.step)-1]]){
    html+='<div class="row"><b>'+n+'</b><div>'+plain(l,v)+'</div></div>';
   }
   html+='<div class="leaves">'+treasures.map((n,i)=>b("claim"+i,n+' · '+(a.prize&1<<i?"已领取":"领奖"),"",!!(a.prize&1<<i))).join("")+'</div><p>依次完成六地踏足、八件遗珍、三次相约、全部风景与动物及冰钓图鉴。每项奖励 300 星币、16 星矿与 6 云羽。</p>';
  }else{
   html+='<div class="mate"><i></i><div><h2>伊芙琳　·　雪境圣女</h2><p>在雪狐村与她初遇。同行时，她会在野外施放霜域减速敌人。好感达到 45 后，出招时有机会与她合击。</p>'+b("join",a.companion?"让她留在村里":"邀请伊芙琳同行","hot",!a.step)+'<p>在暖泉、雪人和极光观景台相约，留下旅途中的回忆。</p>'+days.map((d,i)=>b("memory"+i,d,"",!(a.visits&1<<i))).join("")+'</div></div>';
  }
  this.panel(tab,"雪境手记",html);
 }
 story(lines,index=-1,choice=false){
  this.blur();this.mode="talk";this.hud.hidden=true;this.page.hidden=false;
  this.cut={lines,index,choice,at:0,age:0};this.line();
 }
 line(){
  const d=this.cut,end=d.at===d.lines.length-1;
  this.page.innerHTML='<div class="speak"><div><small>雪 境 圣 女　 /　 伊芙琳</small><p>'+d.lines[d.at]+'</p></div><div>'+(end&&d.choice?
   b("spring1","1　一起敲响春铃","hot")+b("spring2","2　叫醒小龙吧"):b("more",end?"收起回忆　F":"继续　F","hot"))+'</div></div>';
 }
 more(){
  if(this.cut.at===this.cut.lines.length-1){if(!this.cut.choice)this.close();else this.say("按 1 或 2 选择回答");return;}
  this.cut.at++;this.line();this.sound("bellStep");
 }
 advance(id){
  const step=this.a.step,res=stepStory(this.s,id);
  if(!res)return;
  this.eve.cast=0;this.build();this.save();this.sound("level");this.say(res);
  this.story(epilogues[step],[3,-1,4,-1,-1,3,2,4,5,3][step],step===0);
 }
 guide(){
  if(this.fight||this.trial)return;
  const g=destination(this.a);
  if(!g)return this.journal();
  if(this.mode!=="walk")this.close();
  if(g[0]!==this.a.room)this.enter(g[0]);
  this.target=this.list.find(o=>o.id===g[1]);this.sound("bellStep");
 }
 summon(id){
  if(id===undefined)cycle219(this.s);else this.s.sea.ride=id;
  const m=this.mount;
  stepRide219(m,this.p,0,this.s.sea.ride);bondRide221(m,this.s);
  scatter(this,this.p.x,this.p.y,22,m.id);
  this.say(m.id<0?"下鞍 · 徒步":mountWords[m.id]);this.sound("bellPet");this.last="";
 }
 interact(o){
  if(!o||this.fight||this.mode!=="walk")return;
  this.target=null;
  const a=this.a,id=o.id;
  if(id==="prev"||id==="next")return this.enter(a.room+(id==="next"?1:-1));
  if(id==="door"){
   return this.world.frostGate();
  }
  if(id==="eve"){
   if(a.step===0||a.step===9)return this.advance(id);
   return this.story([a.step===10?(a.choice===2?"小龙学会了叩门，每天早晨都比闹钟还准时。":"今年第一朵铃兰开了。你看，花瓣上还留着雪。"):"接下来要去"+lands[goals[a.step][0]]+"。记得带上我送你的围巾。"],a.step===10?5:-1);
  }
  if(id==="child")return this.story(a.stamp&64?["『谢谢你在暴风雪里找到我！』","小葵把她的雪兔手套挂在了门口。下次出门，一人一只。"]:["小葵把一张小小的便签塞到你手里。","『去极光湖，先敲高音，再敲低音，再往上爬两格。别告诉姐姐是我说的！』"],-1);
  if(id==="owl"){a.animals|=8;this.save();return this.say("极北鸮　·　白色羽毛指向了雪山。");}
  if(id==="cradle")return this.story(["摇篮里多了一片暖暖的鳞片。好像有人已经来过了。"],3);
  if(id==="scene"){
   a.found|=1<<a.room;this.save();this.mode="vista";this.blur();this.hud.hidden=true;this.page.hidden=false;
   this.page.innerHTML='<div class="speak"><div><small>'+lands[a.room]+'　 ·　 '+mapTitle[a.room]+'</small><p>'+prose(a.room)+'</p></div>'+b("close","收录　F","hot")+'</div>';return;
  }
  if(id==="event")return this.event();
  if(id==="fox"){this.eve.x=951;this.eve.y=583;this.eve.face=1;return this.advance(id);}
  if(id==="pack")return this.wolves(false);
  if(id==="mirror"&&!a.night||id==="dusk"&&!a.night){
   a.night=true;this.flash=1.1;this.build();this.sound("level");this.save();
   return this.say("极光升起。靠近断桥，召唤玄武。");
  }
  if(id==="dusk"||id==="bath"||id==="man"){
   if(!a.step)return this.say("先与伊芙琳打个招呼吧。");
   const i=id==="bath"?0:id==="man"?1:2;
   this.say(memory(this.s,i));this.save();return this.story(nights[i],i);
  }
  if(id==="pool"){this.blur();this.mode="fish";this.fishStart=this.t;this.splash=-1;return this.sync();}
  if(id==="stars"){
   if(a.step!==7)return this.enter(5);
   this.tone=0;return this.notes();
  }
  if(Object.hasOwn(quests,id)){
   if(id==="cloud"&&a.step>4)return this.enter(3);
   const m=quests[id];
   if(this.mount.id!==m)this.summon(m);
   this.note.hidden=true;
   this.blur();this.trial={id,m,i:0,lock:.18,fromX:this.p.x,fromY:this.p.y,time:0};this.last="";return;
  }
 }
 notes(){
  this.panel("song","湖底隐门",'<div class="chime"><p>高　·　低　·　中　·　高</p>'+[0,1,2,3].map(i=>i<this.tone?"◆":"◇").join("　　 ")+'<div>'+["低","中","高"].map((v,j)=>b("note"+j,v+"　"+(j+1))).join("")+'</div><p>按 1、2、3 敲响星铃</p></div>');
 }
 event(){
  const a=this.a,i=currentEvent(a);
  if(i===1)return this.panel("trade","风雪货郎",'<div class="mate"><i class="merchant"></i><div><h2>「买一匹雪，缝一盏灯。」</h2><p>银狐挂毯可以放进星辉藏室，货郎也会为小屋带来新的家具。</p><p>持有云羽 '+this.s.isles.tokens+' 枚</p>'+b("deal",a.shop?"收下货郎的礼物":"交换挂毯　·　3 云羽","hot")+'</div></div>');
  if(i===5&&!a.night)return this.say("先在观景台等到极光亮起。");
  if(i===7)return this.wolves(true);
  if(i===6&&!this.huntStage){
   this.escort=eveActor(this.p.x-76,this.p.y);this.huntStage=1;this.build();return this.say("找到小葵了！护送他到西北方的避风灯。");
  }
  if((i===3||i===4)&&this.huntStage<3){
   const old=this.list.find(v=>v.id==="event");this.huntStage++;this.build();
   const q=this.list.find(v=>v.id==="event");
   if(i===4){q.startX=old.x;q.startY=old.y;q.birth=this.t;}
   this.say(i===4?"跟随白鹿，走近后按 F。":["","雪松下有什么在发光。","再找找发出铃声的地方。","匣子就在冰壁前！"][this.huntStage]);return;
  }
  this.complete(i);
 }
 complete(i){
  const msg=finishEvent(this.s,i);
  if(!msg)return this.say("云羽不足，先完成雪境主线或寻找其他奇遇。");
  scatter(this,this.p.x,this.p.y-61,45,2);this.sound("level");
  this.escort=null;this.huntStage=0;roll(this.a,this.a.room);this.build();this.close();this.save();this.say(winterNames[i]+"　·　"+msg);
 }
 fish(){
  const ok=abs(sin((this.t-this.fishStart)*2.7))<.35;
  this.close();
  if(!ok)return this.say("冰面晃了一下。等浮标进入金色区间再提竿。");
  const a=this.a;
  let i=Math.floor(Math.random()*3);
  for(let k=0;k<3&&a.fish!==7&&a.fish&1<<i;k++)i=(i+1)%3;
  a.fish|=1<<i;this.s.fish[i]++;this.save();this.sound("bellBloom");this.say("钓到 "+trinkets[i]+"　·　同类鱼获 +1");
 }
 mastery(i=this.p.ars.weapon){
  this.panel("mastery","六兵精通",masteryPanel(this.s,i,"road:extra:mst:"));
  paintMastery(this.page,this.s);
 }
 equip(i){
  if(this.p.attack>0||!selectSnowWeapon(this.world,this.p,i))return;
  this.save();this.sound("unsheathe");this.last="";
  if(this.mode==="mastery")return this.mastery(i);
  this.say(WEAPONS[i].name+"　·　K "+techniques230[i]);
 }
 click(id){
  const a=this.a,i=Number(id.slice(-1));
  if(id==="close")return this.close();
  if(id==="mastery"&&this.mode==="walk"&&!this.fight&&!this.trial)return this.mastery();
  if(this.mode==="mastery"&&id.startsWith("mst:")){
   if(/^mst:equip-[0-5]$/.test(id))return this.equip(i);
   const form=masteryAction(this.s,id.slice(4));this.save();return this.mastery(form);
  }
  if(id==="more"&&this.cut)return this.more();
  if(id.startsWith("spring")&&this.cut?.choice){
   a.choice=i;this.cut.choice=false;this.cut.lines=[i===1?"好。等钟响的那一刻，我会把另一头的绳子交给你。":"那就说好啦，听见蛋壳里的声音，要先和它说早安。"];
   this.cut.at=0;this.cut.index=5;this.line();this.save();return;
  }
  if(id==="deal"&&this.mode==="trade")return this.complete(1);
  if(id==="guide")return this.guide();
  if(id==="join"&&a.step){a.companion=!a.companion;this.save();return this.journal("friends");}
  if(id.startsWith("memory")&&a.visits&1<<i)return this.story(nights[i],i);
  if(id.startsWith("claim")){
   const msg=claim(this.s,i);if(msg){this.save();this.journal("atlas");}return this.say(msg||"这一页还缺少几枚印记。");
  }
  if(id.startsWith("track")&&sites[i]<=unlocked(a.step)){
   a.track=i;this.enter(sites[i]);this.target=this.list.find(v=>v.id==="event");return this.say(hints[i]);
  }
  if(id==="season"&&nextSeason(a)){this.enter(a.room);return this.journal();}
  if(id.startsWith("land"))return this.enter(i);
  if(id.startsWith("note")&&this.mode==="song"){
   this.tone=noteStep(this.tone,i);this.sound(["bellStep","bellPet","bellBloom"][i]);
   if(this.tone===4)return this.advance("stars");
   if(!this.tone)this.say("湖面归于平静，再从高音开始。");
   return this.notes();
  }
  if(id==="fish")return this.fish();
  if(id==="retry")return this.wolves(this.fight.elite);
  if(id==="flee"){this.enter(a.room,true);return;}
  if(id==="use")return this.key("KeyF",false);
  if(this.fight||this.trial||this.mode==="fish")return;
  if(id==="map")return this.map();
  if(["events","friends","atlas","journal"].includes(id))return this.journal(id==="journal"?"events":id);
  if(id==="ride")return this.summon();
  if(id==="out")return this.world.leaveExtra();
 }
 key(k,repeat){
  if(repeat)return;
  const f=k==="KeyF"||k==="Enter"||k==="KeyE",digit=k.startsWith("Digit")?Number(k.slice(-1)):0;
  if(k==="Escape"){
   if(this.trial){this.trial=null;this.last="";return;}
   if(this.fight)return this.click("flee");
   if(this.mode==="walk")return this.world.leaveExtra();
   return this.close();
  }
  if(this.mode==="talk") {
   if(digit===1||digit===2){if(this.cut.choice&&this.cut.at===this.cut.lines.length-1)this.click("spring"+digit);}
   else if(f||k==="Space")this.more();
   return;
  }
  if(this.mode==="fish"){if(f||k==="Space")this.fish();return;}
  if(this.mode==="song"){if(digit>=1&&digit<=3)this.click("note"+(digit-1));return;}
  if(this.mode!=="walk"){
   if(f&&this.mode==="down")return this.click("retry");
   if(f&&this.mode==="trade")return this.click("deal");
   if(this.mode==="map"&&k==="KeyQ")return this.guide();
   if(k==="KeyM"||k==="KeyN"||k==="KeyG"||f)this.close();return;
  }
  if(this.trial){if(f||k==="Space"||k.startsWith("Arrow"))this.pulse(k);return;}
  this.world.keys[k]=true;
  if(k==="Space"&&!this.dodge){
   const fight=this.fight;
   if(fight){
    for(const m of fight.army)if(m.hp>0&&m.fire>0&&m.fire<.185){
     const x=this.p.x-m.x,y=this.p.y-m.y;
     if(x*m.dx+y*m.dy>=-45&&Math.abs(x*m.dy-y*m.dx)<89&&hypot(x,y)<278){
      fight.counter=1.4;fight.imm=.49;this.say("完美闪避　·　J 追击");this.sound("ring219");break;
     }
    }
   }
   this.dodge=.78*(fight?fight.kit.dash:1);rideAction220(this.mount,"dash");this.p.dash=.18;return;
  }
  if(k==="KeyB"||digit>=1&&digit<=4)return this.summon(digit?digit-1:undefined);
  if(Object.hasOwn(snowKeys,k))return this.equip(snowKeys[k]);
  if(this.fight)return;
  if(k==="KeyG")return this.mastery();
  if(k==="KeyM")return this.map();
  if(k==="KeyN")return this.journal();
  if(k==="KeyQ")return this.guide();
  if(f)return this.interact(this.closest());
 }
 pulse(k){
  const z=this.trial;
  if(z.lock>0||z.i>=4)return;
  if(z.m===0&&k!==nextEye[z.i])return this.say("跟着箭头按方向键　↑ → ↓ ↑");
  if(z.m!==0&&abs(sin(z.time*(z.m===2?3.3:2.6)))>.62)return this.say("等光点回到金色区间，再按 F。");
  this.note.hidden=true;const p=this.p;z.fromX=p.x;z.fromY=p.y;z.lock=.44;z.i++;
  const eye=eyePath[z.i-1];
  rideAction220(this.mount,z.m===1?"dive":"skill",z.m===0?eye[0]-p.x:147,z.m===0?eye[1]-p.y:-54);scatter(this,p.x,p.y-42,23,z.m);this.sound("bellBloom");
 }
 challenge(h){
  const z=this.trial,p=this.p;
  z.time+=h;z.lock=max(0,z.lock-h);
  if(!z.i)return;
  const target=z.m===0?eyePath[z.i-1]:trackPoints[z.i-1],a=1-z.lock/.44,t=a*a*(3-2*a);
  const tx=z.m<=1?target[0]: z.m===2?931+z.i*47:787+z.i*78;
  const ty=z.m<=1?target[1]:z.m===2?498:600-z.i*52;
  p.x=z.fromX+(tx-z.fromX)*t;p.y=z.fromY+(ty-z.fromY)*t-sin(a*3.14)*(z.m===1?65:22);
  if(z.i===4&&!z.lock){
   scatter(this,p.x,p.y-46,55,z.m);this.trial=null;this.advance(z.id);
  }
 }
 wolves(elite){
  this.close();this.blur();const p=this.p;
  p.x=570;p.y=588;this.eve.x=426;this.eve.y=505;
  const kit=winterKit(this.s,p,180),size=Math.round((elite?224:142)*kit.hardness);
  const army=Array.from({length:elite?4:3},(_,j)=>({x:890+j*93,y:438+j*85,hp:size,max:size,fire:.62+j*.45,rush:0,stiff:0,glint:0,dx:0,dy:0}));
  this.fight={elite,army,hp:kit.hp,kit,counter:0,energy:34,cd:0,ward:0,dive:0,imm:0,cut:0,call:0,step:0,hit:0};
  this.sound("bellStep");
 }
 melee(h){
  const f=this.fight,k=this.world.keys,p=this.p,o=this.eve;
  f.counter=max(0,f.counter-h);f.cd=max(0,f.cd-h);f.ward=max(0,f.ward-h);f.dive=max(0,f.dive-h);f.imm=max(0,f.imm-h);f.cut=max(0,f.cut-h);f.call=max(0,f.call-h);f.hit=max(0,f.hit-h);
  let n=null,best=1e4;
  for(const m of f.army)if(m.hp>0){
   const d=hypot(m.x-p.x,m.y-p.y);
   if(d<best){best=d;n=m;}
  }
  if(!n){
   this.fight=null;this.a.animals|=4;p.drawn=p.attack=0;o.cast=0;
   if(f.elite)this.complete(7);else this.advance("pack");return;
  }
  const joint=k.KeyR&&f.energy>=100,field=!joint&&k.KeyK&&!f.ward,dive=!joint&&!field&&k.KeyL&&!f.dive;
  if(!f.cd&&(k.KeyJ||joint||field||dive)){
   const form=p.ars.weapon,ride=this.mount.id,kit=f.kit,art=joint||field||dive;
   const boost=!art&&!!f.counter;
   f.step=art?4:(f.step+1)%5;
   f.cd=joint?.79:field?.49:dive?.39:pace230[form];f.cut=f.span=min(f.cd,.36);
   f.form=form;f.ride=ride;f.large=!!art||boost;
   p.drawn=1;p.attack=p.total=f.cd;p.combo=f.step;p.face=sign(n.x-p.x)||1;
   if(dive){
    f.dive=2.6*kit.cool;p.x=n.x-37*p.face;p.y=n.y;p.dash=.15;
    rideAction220(this.mount,"dive",n.x-p.x,n.y-p.y);
   }else rideAction220(this.mount,field||joint?"skill":"attack",n.x-p.x,n.y-p.y);
   if(field||joint){
    if(field){
     f.ward=4*kit.cool;
     if(form===4){f.counter=1.1;f.imm=.55;}
    }
    if(joint){
     f.call=1.2;f.energy=0;f.imm=ride===3?2.55:1.15;
     if(ride===0)f.ward=0;
     if(ride===2)f.hp=min(kit.max,f.hp+Math.round(.12*kit.max));
    }
    o.cast=1;o.joint=joint;o.aimX=p.x;o.aimY=p.y;
   }
   this.sound(joint?"level":field?"bellBloom":"bellStep");
   const r=joint?1550:field?skillRadius[form]:dive?185:reach230[form];
   const nx=(n.x-p.x)/(best||1),ny=(n.y-p.y)/(best||1);
   f.fx=p.x;f.fy=p.y;f.tx=p.x+nx*min(best,r);f.ty=p.y+ny*min(best,r);
   let struck=false;
   for(const m of f.army)if(m.hp>0){
    const dx=m.x-p.x,dy=m.y-p.y,d=hypot(dx,dy);
    if(d>=r)continue;
    if(!joint&&!dive){
     if(form===2&&(dx*nx+dy*ny< -26||abs(dx*ny-dy*nx)>(field?129:84)))continue;
     if(form===3&&hypot(m.x-n.x,m.y-n.y)>(field?210:66))continue;
    }
    const base=joint?(ride===1?154:108):field?skillPower[form]:dive?38:19+4*f.step;
    m.num=winterDamage(this.s,kit,form,ride,base*(1+this.mount.strength),m,d,art,boost,f.hp);
    m.hp=max(0,m.hp-m.num);m.glint=.19;m.numTime=.46;
    m.stiff=field?(form===3?1.85:1.18):joint?1.1:boost?.65:.13;
    if(field||joint||boost)m.rush=0;
    if(!struck&&!art&&masteryCredit(this.s,form))this.say(WEAPONS[form].name+" · 新武技可选，战后按 G");
    struck=true;
    if(!joint)f.energy=min(100,f.energy+Math.round(10*kit.energy*(art?1:masteryGain(this.s,form))));
    scatter(this,m.x,m.y-53,10,joint?2:3);
    m.x=bound(m.x+sign(dx)*(field&&form===1?-31:form===5?26:11),80,1460);
    this.shake=this.lite?0:f.large?.104:.045;
   }
   if(struck){
    if(boost)f.counter=0;
    if(!art)this.sound(boost||form===5?"steel219":"ring219");
   }
  }
  for(const m of f.army)if(m.hp>0){
   m.numTime=max(0,(m.numTime||0)-h);m.glint=max(0,m.glint-h);m.stiff=max(0,m.stiff-h);
   // Preserve a readable flank and space out the wind-up indicators.
   for(const q of f.army){
    if(q===m||q.hp<=0)continue;
    const x=m.x-q.x,y=(m.y-q.y)*1.26,r=hypot(x,y)||1;
    if(r<115){
     m.x=bound(m.x+x/r*(115-r)*h*4.2,80,1460);
     m.y=bound(m.y+y/r*(115-r)*h*4.2,356,762);
    }
   }
   if(m.stiff)continue;
   if(m.rush>0){
    m.rush-=h;
    m.x=bound(m.x+m.dx*h*655,88,1440);m.y=bound(m.y+m.dy*h*655,347,769);
    if(!f.imm&&!p.dash&&hypot(m.x-p.x,m.y-p.y)<91){
     f.hp=max(0,f.hp-wardHit(f.kit,f.elite?26:22));f.imm=.72;f.hit=.26;o.hit=.32;scatter(this,p.x,p.y-45,12,2);this.sound("bellPet");
     if(!f.hp){
      this.panel("down","风雪暂歇","<p>伊芙琳护住了你。可以重新挑战，也能先回去休整。旅途生命和物品不会损失。</p>"+b("retry","重整旗鼓　F","hot")+b("flee","返回"));return;
     }
    }
   }else if((m.fire-=h)<.5){
    if(m.fire<=0){m.fire=1.56;m.rush=.31;}
   }else{
    const dx=p.x-m.x,dy=p.y-m.y,d=hypot(dx,dy)||1;m.dx=dx/d;m.dy=dy/d;
    if(d>99){m.x+=m.dx*h*144;m.y+=m.dy*h*144;}
   }
  }
 }
 sync(){
  const a=this.a,n=this.closest(),z=this.trial,m=this.mount,f=this.fight,fish=this.mode==="fish";
  const id=this.mode+this.p.ars.weapon+(n?.id||"")+":"+a.step+":"+m.id+":"+a.night+":"+(z?z.i+z.id:"")+(f?f.hp+"-"+f.energy+"-"+Math.ceil(f.ward):"");
  if(id===this.last)return;
  this.last=id;this.hud.classList.toggle("busy",!!(z||f||fish));
  const g=goals[a.step];
  this.place.innerHTML='<small>永 冬 雪 域　　/　　0'+(a.room+1)+'</small><strong>'+lands[a.room]+'</strong><span>'+(a.night&&a.room===4?"极光初现":metres[a.room])+'　·　'+(styles[m.id]||"徒步")+'</span>';
  this.status.innerHTML=f?'<strong>'+WEAPONS[this.p.ars.weapon].name+(masteryAffinity(this.s,this.p.ars.weapon,m.id)>=0?" ✧":"")+'　·　生命 '+f.hp+' / '+f.kit.max+'　·　'+(pacts230[m.id]||"合击")+' '+f.energy+'%</strong><small>J 连击　K '+techniques230[this.p.ars.weapon]+' '+(Math.ceil(f.ward)||"就绪")+'　L 飞扑　空格 闪避　R 合击</small>':"";
  this.status.hidden=!f;this.near.innerHTML="";
  this.path.innerHTML=f?'<strong>击退'+(f.elite?"雪原狼王":"林中冰狼")+'</strong><small>避开红线　·　Esc 撤退</small><small>0 / 5–7 / [ ] 换武器</small>':
   z||fish?'<strong>'+(fish?"冰钓":styles[z.m]+" · "+mountWords[z.m].split(" · ")[0])+'</strong><small>'+(fish?"光点进入金色区间时按 F 收竿":z.m===0?"按箭头方向穿过风眼":"光点进入金色区间时按 F")+'　·　Esc 取消</small>':
   b("guide","<small>✧　"+(a.step<10?stories[a.step]:"自由探索")+"　　Q</small><strong>"+g[2]+"</strong>","quest");
  if(z&&z.m===0)this.near.innerHTML='<strong>'+["↑","→","↓","↑","✦"][z.i]+'　'+z.i+' / 4</strong>';
  else if(z||fish)this.near.innerHTML=b(fish?"fish":"use",fish?"F　提竿":"F　"+mountWords[z.m].slice(0,2)+"　"+z.i+"/4","hot");
  else if(n&&!f)this.near.innerHTML=b("use","F　"+n.label+"　›","hot");
  else if(!f)this.near.innerHTML='<span>WASD 移动　·　F 互动　·　1–4 召唤神兽　·　G 武技</span>';
 }
 step(h){
  this.t+=h;this.flash=max(0,this.flash-h);this.shake=max(0,this.shake-h);
  stepSnow(this,h);
  const p=this.p,k=this.world.keys,a=this.a,o=this.eve,m=this.mount;
  if(this.cut)this.cut.age+=h;
  if(this.mode!=="walk")return;
  this.s.cottage.offset+=h;
  this.dodge=max(0,this.dodge-h);p.dash=max(0,p.dash-h);p.attack=max(0,p.attack-h);o.cast=max(0,o.cast-h);o.hit=max(0,o.hit-h);
  const oldX=p.x,oldY=p.y,fast=k.ShiftLeft||k.ShiftRight;
  if(this.trial)this.challenge(h);
  else{
   let x=!!(k.KeyD||k.ArrowRight)-!!(k.KeyA||k.ArrowLeft),y=!!(k.KeyS||k.ArrowDown)-!!(k.KeyW||k.ArrowUp);
   if(x||y)this.target=null;
   if(this.target){
    const v=this.target;x=v.x-p.x;y=v.y-p.y;
    if(hypot(x,y)<(v.id?108:6)){
     this.target=null;if(v.id){this.interact(v);return;}x=y=0;
    }
   }
   if(p.dash&&!(x||y))x=p.face;
   const r=a.room,d=hypot(x,y);
   const heavy=m.id<0&&(r===2||r===1&&p.y>660);
   const speed=(p.dash?710:fast?362:242)*(this.fight?.kit.speed||1)*rideSpeed219(m.id,m)*(heavy?.69:1);
   if(d){p.x=bound(p.x+x*h*speed/d,64,1472);p.y=bound(p.y+y*h*speed/d,341,770);}
   if(r===3&&abs(p.x-810)<100&&abs(p.y-530)<77&&m.id!==3&&m.id!==0){
    this.ice+=h;
    if(this.ice>1.25){
     this.ice=0;p.x=570;p.y=602;this.target=null;this.say("薄冰破裂！绕开冰纹或骑乘玄武、青龙通过。");scatter(this,p.x,p.y,28,3);
    }
   }else this.ice=0;
   if(this.fight)this.melee(h);
  }
  const dx=p.x-oldX,dy=p.y-oldY;
  stepTravel(p,dx,dy,h,242,this.look.scale);
  stepRide219(m,p,h,this.s.sea.ride,!!fast);this.look.face=p.face;
  p.starAngle=this.t*1.44;
  this.rig.update(p,h,this.look.appearance,true,-1,false,this.watch);
  if(!this.trial&&m.id!==0&&m.id!==2&&(this.foot+=hypot(dx,dy))>36){
   this.foot=0;const q=this.steps[this.nextStep++%this.steps.length];
   const angle=Math.atan2(dy,dx),offset=(this.nextStep%2?1:-1)*(m.id===1?26:9);
   q.x=p.x-16*cos(angle)-offset*sin(angle);q.y=p.y-16*sin(angle)+offset*cos(angle)*.6;q.age=2.8;q.r=angle;q.paw=m.id>=0;
   scatter(this,q.x,q.y,3,1);
  }
  const home=a.room===0&&!this.fight;
  approach(o,home?870:bound(p.x+(p.x<247?170:p.x>1290?-170:-168*(p.face||1)),82,1455),home?554:p.y-47,h,520);
  if(home&&abs(p.x-o.x)>15)o.face=sign(p.x-o.x);
  if(this.escort)approach(this.escort,p.x-89,p.y+27,h);
 }
 tick(dt){
  this.acc+=min(dt,MAX_FRAME_DT);
  while(this.acc>=FIXED_DT){this.acc-=FIXED_DT;this.step(FIXED_DT);}
  if(this.t>=this.check){
   this.check=this.t+.1;this.sync();if(this.t>=this.until)this.note.hidden=true;
   if(this.t-this.saved>5)this.save();
  }
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!(W&&H))return;
  const ratio=min(this.lite?1:1.5,devicePixelRatio||1,2320/W);
  if(v.width!==Math.round(W*ratio)||v.height!==Math.round(H*ratio)){v.width=Math.round(W*ratio);v.height=Math.round(H*ratio);}
  this.zoom+=((this.mode==="vista"?1:this.lens)-this.zoom)*(1-exp(-dt*8));
  const sw=v.width/1536,sh=v.height/864,sc=this.scale=max(sw,sh)*this.zoom;
  this.cx+=(this.p.x-this.cx)*(1-exp(-dt*9));this.cy+=(this.p.y-119-this.cy)*(1-exp(-dt*9));
  this.ox=bound(v.width*.5-sc*this.cx,v.width-sc*1536,0);
  this.oy=bound(v.height*.5-sc*this.cy,v.height-sc*864,0);
  paintSnow(this);
 }
}
