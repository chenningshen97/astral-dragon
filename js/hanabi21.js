import {visitSpirit} from "./spiritAI217.js";
import {LumiRig} from "./rig.js";
import {resetTravel} from "./motion.js";
import {prepareOutfit} from "./wardrobe.js";
import {fit21} from "./couture21.js";
import {weatherAt} from "./weather.js";
import {FIXED_DT} from "./perf.js";
import {STORY,ENDINGS,CHAPTERS,ACTORS,PLACES,TALES,TRICKS,TEMPER,cuddle,temperament,mission,repeat21,finish21,nightMarket,resolveErrand} from "./tides21.js";
import {coords,clamp,step21,stepCompanion,cast21,routine,go21,near21,enter21,trial21,ignite21,trialTick21,siteLabel,shopsOpen,streetEvent} from "./riverWalk21.js";
import {minutes21,wait21,day21,stamp21} from "./calendar21.js";
import {chronicle,diaryPage,exportBook} from "./album21.js";
import {paintWalk21,paintTrial21,bakeLights21,fireworks} from "./riverArt21.js";

const btn=(key,label,on=false)=>`<button data-action="river:${key}" class="${on?"warm":""}">${label}</button>`;
const note=(str)=>`<p>${str}</p>`;
const pic=(name,i)=>`<span class="figure21 ${name}" style="background-position:${(i%3)*50}% ${Math.floor(i/3)*50}%"></span>`;
const shops=[
 ["我给你留了靠窗那间。要把钟拨到什么时候？","休息到清早"],
 ["花火浴衣的金鱼刺绣要在月下才看得清。穿好后我替你记住这身搭配。","试穿新衣"],
 ["小家伙自己挑了一条红绳。它今晚想和你一起逛到很晚。","陪它玩"],
 ["梅子糖要含着吃，第二颗才是甜的。","梅子糖 · 2 花笺换 2 瓶药水"],
 ["这儿的书都会长大。每走过一段路，摊开就多一页。","翻阅旅行日记"],
 ["左手边是街坊委托，右手边是武者们送来的补给。","接取街坊委托"],
 ["这瓣晚归花，放在胸口就不会忘了路。","5 花笺换星墨 × 3"],
 ["水族馆里的鱼会记住每一张来过的脸。","看鱼群与水母"]
];
const giftNames=["灯笼糖","小玉梳","红线结","落星瓶","旧书签","团扇","晚归花","琉璃鱼"];
const suitNames=["花间狐语","月夜神女","幽蝶梦境","龙皇降临","夏日花火","云朵睡衣","深海公主","暗夜女王"];
const poems=[
 ["什么有翅膀却总被一根线牵着？",["蝴蝶","风筝","纸鹤"],1],
 ["不点灯也会亮，落进水里捞不着。",["月亮","河灯","萤火虫"],0],
 ["树上结的花，开在夜空中，落地没有瓣。",["梅花","雪花","烟花"],2]
];
const chats=[
 ["我画灯笼的时候，小家伙总喜欢伸爪子蘸一点印泥。","明年，我要在灯笼底下给你们留两个位置。"],
 ["江面起风的时候，别跟着水声走。听岸上的脚铃。","妹妹记得我的名字了。现在，连一句『哥』也舍不得听漏。"],
 ["你说，花火落下去以后，会去谁的梦里？","今天不用再重复了。哥哥和我约好，明早去赶头班船。"]
];
const reactions=["它眯起眼睛，还往掌心里蹭了两下。","它翻过身，露出了软乎乎的肚皮。","金铃响了三声，尾巴也翘上了天。","一缕打结的红毛，变成了小小的云。","它偷偷把泡沫吹到了你鼻尖。","它把最大的一颗，留在你的手心。","它蹭蹭你的脸，很久都没松爪子。","呼吸渐渐慢了下来。","它接住了！再来一次？"];
const miniText={fish:"鱼进金圈时按空格收网",spark:"火星越过金圈时按空格，点亮三束焰火",lantern:"按 A、D 调整河灯，穿过至少两道亮起的缺口"};
const pad=n=>String(n).padStart(2,"0");

export class River21{
 constructor(env,mode="walk"){
  this.env=env;this.assets=env.assets;this.s=env.g.s;this.a=this.s.summer;this.lite=env.lite;
  this.homeOnly=mode==="book";this.room=-1;this.scene="walk";this.goal=-1;this.near=-1;
  this.t=0;this.acc=0;this.x=this.y=0;this.cut=true;this.flash=.26;this.quiet=0;this.keys={};this.hud="";this.toastAt=0;
  this.scale=1;this.backX=900;this.backY=746;
  this.p={x:555,y:698,face:1,drawn:0,style:env.g.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  resetTravel(this.p);
  this.cub={x:480,y:715,dir:1,run:false,asleep:false,hop:0};this.allyX=410;this.allyY=715;
  this.locals=Array.from({length:10},(_,id)=>({id,x:300+id*126,y:483,ease:1}));
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:1.13,lite:this.lite,drawShadow:true,face:1};
  bakeLights21();
  env.show("river21",`<canvas id="strand21"></canvas><div id="street21">
   <header><div id="hour21"></div><div class="bar21">${btn("world","世界地图")}${btn("guide","花火录　M")}${btn("buddy","小年兽　B")}${btn("book","旅行日记　F7")}${btn("wait","时辰　T")}${btn("leave","离开")}</div></header>
   <button id="goal21" data-action="river:seek"></button><footer id="prompt21"></footer>
   </div><div id="sheet21" hidden></div><div id="tip21" hidden></div>`);
  this.canvas=document.querySelector("#strand21");this.c=this.canvas.getContext("2d",{alpha:false});
  this.layer=document.querySelector("#sheet21");this.base=document.querySelector("#street21");this.tip=document.querySelector("#tip21");
  this.canvas.onpointerdown=e=>{
   if(this.scene!=="walk"||e.button!==0)return;
   const r=this.canvas.getBoundingClientRect(),x=this.x+(e.clientX-r.left)*this.canvas.width/r.width/this.scale,y=this.y+(e.clientY-r.top)*this.canvas.height/r.height/this.scale;
   if(!this.p.run&&Math.hypot(x-this.p.x,y-this.p.y+69)<30){this.rig.triggerGesture("touchHorn");return;}
   if(this.room>=0&&Math.abs(x-900)<100&&y>221&&y<468){
    if(near21(this)===this.room)this.use();else go21(this,this.room);return;
   }
   if(this.room===-1){
    for(let i=0;i<20;i++){
     const [u,v]=coords[i];
     if(Math.abs(x-u)<(i<8?125:63)&&y>v-(i<8?188:125)&&y<v+23){
      if(this.near===i)this.use();else go21(this,i);return;
     }
    }
   }
   this.aim=[clamp(x,this.room<0?289:390,this.room<0?1511:1410),clamp(y,400,1020)];
  };
  this.canvas.onpointermove=e=>this.rig.lookAt(this.x+e.offsetX*this.canvas.width/this.canvas.clientWidth/this.scale-this.p.x,this.y+e.offsetY*this.canvas.height/this.canvas.clientHeight/this.scale-this.p.y+72);
  if(!this.homeOnly)this.a.visited=true;
  this.refresh();this.save();
  if(this.homeOnly)this.book();
 }
 refresh(){
  this.target=mission(this.a);this.goal=this.target?.site??-1;
  this.companion=this.a.companion;
  this.hud="";
 }
 save(){chronicle(this.s);this.env.save();}
 note(msg){this.tip.hidden=false;this.tip.textContent=msg;this.toastAt=this.t+2.7;}
 pane(title,html,kicker="花火长街",extra=""){
  this.keys={};resetTravel(this.p);this.tip.hidden=true;this.aim=null;this.scene="sheet";this.base.hidden=true;this.layer.hidden=false;this.layer.className=extra;
  this.layer.innerHTML=`<section class="box21"><div class="head21"><div><small>${kicker}</small><h2>${title}</h2></div>${btn("back","×")}</div>${html}</section>`;
 }
 walk(){
  this.keys={};this.pending=null;this.layer.hidden=true;this.layer.innerHTML="";this.base.hidden=false;
  this.scene="walk";this.refresh();
  if(this.homeOnly)this.leave();
 }
 leave(){this.save();this.env.close();}
 door(i){
  if(i>=0){
   if(!shopsOpen(this.s)){
    this.closed=i;return this.pane(PLACES[i],note("门口挂着小木牌，清晨六时开门，深夜十一时打烊。")+btn("openMorning","等到明早进店",true));
   }
   this.backX=this.p.x;this.backY=this.p.y;this.a.shops|=1<<i;
  }
  enter21(this,i);this.near=-1;this.cut=true;this.flash=.32;this.walk();this.save();
 }
 use(){
  if(this.scene!=="walk")return;
  const j=near21(this);this.near=j;
  if(j===-2)return this.door(-1);
  if(j<0)return this.note("点击地面或用 WASD 移动，按 Q 走向当前目标");
  if(j<8&&this.room<0)return this.door(j);
  this.aim=null;
  if(this.goal===j)return this.meet();
  if(j<8){
   return this.pane(PLACES[j],note(shops[j][0])+btn("buy:"+j,shops[j][1],true)+(j===5?btn("ink","5 花笺换 3 星墨"):"")+
    (this.a.made&(1<<j)?note("已收下纪念品 · "+giftNames[j]):btn("gift:"+j,"收藏"+giftNames[j]+" · 3 花笺"))+btn("outside","回到长街"),"柜台　 /　 "+this.a.tickets+" 花笺");
  }
  if(j<11){
   const k=j-8;
   return this.pane(PLACES[j],pic("faces21",k)+note(chats[k][+(this.a.step===24)])+btn("invite:"+k,this.a.companion===k?"先独自逛逛":"邀请同行",true));
  }
  if(j===15)return this.market();
  if(j===19)return this.task("riddle");
  if(j<15){
   const id=["fish","lantern","show","spark"][j-11];
   return this.pane(PLACES[j],note(miniText[id]||"今晚的烟花，为每一个回家的人而开。")+btn("play:"+id,"开始",true));
  }
  const won=resolveErrand(this.s,j-16);this.save();this.env.sound(j===18?"bellDance":"bellPet");
  return this.pane(PLACES[j],pic("faces21",j===16?5:j===17?6:7)+note(["你把小橘猫抱回了花摊。它的项圈上，写着『我认识路』。","绑带散开了。你替货郎扎好箱子，他匆匆追上了云舟。","你坐下来听完了整首长街小调。曲停后，江面上响起一声船哨。"][j-16])+note(won?"街坊谢礼 · 花笺 +2":"今天来过啦，明天再来。"));
 }
 meet(){
  const a=this.a,i=a.step,q=a.track;
  this.pending=q<0?"s"+i:"t"+q;
  const n=q<0?STORY[i]:TALES[q],who=q>=0?4:n[2];
  this.lines=[n[3],n[4]];
  if(q<0){
   if(i===3)this.lines[0]=a.choices[2]?"这张照片，是我和妹妹最后照的。":"你说那支发钗？是我给妹妹做的。";
   if(i===8)this.lines[0]=(a.choices[7]?"第二炉糖的味道飘过来了。":"那半块甜点的香气还留在花里。")+this.lines[0];
   if(i===13)this.lines[0]=["小满用糖浆在我的扇上画了一只小年兽。","江白把三串团子立在碟子里，说这叫一帆风顺。","绯砂说她把烟花的配色全藏在了团子里。"][a.choices[12]]+this.lines[0];
   if(i===16)this.lines[0]=(a.choices[11]?"我在梦里想起了自己的名字。":"江白都告诉我了。")+this.lines[0];
   if(i===21)this.lines[0]=(a.choices[17]?"『每一个名字。』":"『明年也一起。』")+this.lines[0];
   if(i===22&&a.choices[21])this.lines[0]="托灯的两双手慢慢重合。隔着十年的河面，哥哥接住了它。";
  }
  this.who=who;this.line=0;this.storyPane();
 }
 storyPane(){
  const who=this.who,idx=this.a.step,choices=this.a.track<0&&this.line?STORY[idx][6]:null;
  this.pane(ACTORS[who]||["露弥","长街见闻"][who-3],(who<3?pic("faces21",who):who===3?pic("bond21",0):"")+
    note(this.lines[this.line])+(choices?choices.map((v,i)=>btn("choose:"+i,v,i===0)).join(""):btn("line",this.line?(this.target.task?"动手试试":"记下这一刻"):"继续　↵",true)),this.target.title+"　 /　 "+(this.line+1)+" · 2","story21");
 }
 finish(answer=0){
  if(!this.pending)return this.walk();
  const last=this.a.step,pending=this.pending;this.pending=null;
  if(!finish21(this.s,pending,answer))return this.walk();
  if(pending==="s12")this.suit(4);
  this.env.sound("bellBloom");this.save();this.walk();
  if(pending[0]==="t")this.note("委托完成 · 80 星币与 4 花笺");
  else if(last===23){
   const [title,str]=ENDINGS[this.a.ending];
   this.pane(title,'<div class="sunrise21"></div>'+note(str)+btn("book","翻阅日记",true)+btn("back","再逛一会儿"),"尾声　 /　 "+(this.a.ending+1)+" · 3");
  }else if(last%3===2)this.note("章末 · "+CHAPTERS[Math.floor(last/3)]+(this.a.round?"":"　+120 星币　+6 花笺"));
  else this.note("下一站 · "+PLACES[this.goal]+"　 Q 寻路");
 }
 guide(){
  const a=this.a,done=a.side.filter(x=>x===2).length;
  this.pane("花火录",`<div class="row21">${btn("main",a.step===24?"重读故事":"追踪主线　"+a.step+" / 24",true)}${btn("atlas","街区导览")}${btn("book","旅行日记")}${btn("exitRoom","回到街上")}</div>`+
    note("主线每三节成一章。委托可从这里接取，追踪后按 Q 找人。完成全部委托，尾声会有另一封来信。")+
    '<div class="list21">'+TALES.map(([name,start,goal,ask,task],i)=>`<article><small>${PLACES[start]}　→　${PLACES[goal]}</small><h3>${name}</h3><p>${a.side[i]===2?TALES[i][5]:ask}</p>${a.side[i]===2?"已回信":btn("accept:"+i,a.track===i?"前往 · "+task:a.side[i]?"追踪":"接取委托",a.track===i)}</article>`).join("")+'</div>',"街坊委托　 "+done+" / 20　 ·　 结局 "+a.ends.toString(2).replaceAll("0","").length+"/3");
 }
 book(j=this.a.diary.length-1){
  const a=this.a;
  this.index=clamp(j,0,a.diary.length-1);
  this.pane("旅行日记",a.diary.length?diaryPage(a,this.index)+
    `<div class="row21">${btn("page:0","首页")}${btn("page:"+Math.max(0,this.index-1),"上一页")}${btn("page:"+Math.min(a.diary.length-1,this.index+1),"下一页")}${btn("export","导出整本日记",true)}</div>`:
    note("日记还没有墨迹。去花火长街走一走，或从家园收获第一篮作物吧。"),"露弥手记　"+(a.diary.length?this.index+1:0)+" / "+a.diary.length,"album21");
 }
 buddy(){
  const a=this.a;
  this.pane("今天一起做什么？",'<div class="tricks21">'+TRICKS.map((t,i)=>btn("pet:"+i,pic("bond21",i)+t+"　"+a.tricks[i])).join("")+"</div>",
   "小年兽　 /　 "+TEMPER[temperament(a)]+"　 ·　 陪伴会慢慢改变性格");
 }
 market(){
  const a=this.a;
  if(!nightMarket(this.s))return this.pane("夜市尚未开张",note("太阳落下以后，沿河就会有猜灯谜的摊子。")+btn("marketNight","等到 19 时",true));
  const special=minutes21(this.s)>=120&&minutes21(this.s)<300;
  this.pane(special?"无名的货郎":"河畔夜摊",note(special?"『离日出还有一会儿。挑个福袋吧，算我请你的。』":"听说凌晨两点，带着大箱子的货郎会经过。")+btn("play:riddle","猜灯谜",true)+
   (special?btn("raffle",a.lastRaffle===day21(this.s)?"今日已抽":"抽一只福袋"):btn("late","等到凌晨两点")));
 }
 suit(i){
  fit21(this.s,"suit",12+i,()=>true);
  prepareOutfit(this.assets,this.s.life.outfit,this.s.sky);
  this.rig.dressReveal();this.save();
 }
 task(k){
  if(!k)return this.finish();
  if(k==="pet")return this.buddy();
  if(k==="riddle"){
   const r=poems[(day21(this.s)+this.a.scores[4])%3];this.answer=r[2];
   return this.pane("猜灯谜",note(r[0])+r[1].map((v,i)=>btn("guess:"+i,v)).join(""));
  }
  this.keys={};resetTravel(this.p);this.tip.hidden=true;this.base.hidden=true;this.layer.hidden=false;this.layer.className="play21";
  this.age=0;this.aim=null;this.scene=k==="show"?"show":"trial";
  if(this.scene==="show"){
   this.lastShell=-1;this.layer.innerHTML=`<div class="letterbox"><p id="caption21"></p>${btn("skip","跳过演出")}</div>`;
  }else{
   this.trial=trial21(k);
   this.layer.innerHTML=`<div class="playhead21">${miniText[k]}<b id="score21"></b>${btn("back","返回")}</div>`;
  }
 }
 reward(k){
  const idx=["fish","lantern","spark","show","riddle"].indexOf(k);
  const a=this.a;
  if(idx>=0){
   if(++a.scores[idx]<=4)a.tickets+=2;
   if(idx===4&&resolveErrand(this.s,3))this.note("谜底正确！收到街坊谢礼");
   this.env.sound("bellBloom");this.save();
  }
  const had=this.pending;
  this.finish();
  if(!had)this.note(k==="show"?"花火合影已收藏":k==="riddle"?"谜底正确，金灯亮了！":"挑战成功 · 已记入花火录");
 }
 pet(i){
  cuddle(this.s,i);this.save();this.env.sound("bellPet");
  this.petIndex=i;this.scene=i===8?"disc":"pet";this.age=0;this.base.hidden=true;
  this.discX=this.p.x;this.discY=this.p.y;
  this.layer.className="play21";this.layer.hidden=false;this.keys={};
  const img=i===8?"":'<div class="pair21">'+pic("bond21",i)+'</div>';
  this.layer.innerHTML=img+'<div class="playfoot21">'+reactions[i]+btn("skip","轻触继续")+'</div>';
 }
 seek(){
  if(this.room>=0&&this.goal<0)return go21(this,this.room);
  if(this.goal<0)return this.guide();
  if(this.room>=0&&this.goal!==this.room)this.door(-1);
  go21(this,this.goal);
 }
 back(){
  if(this.scene==="walk"){
   if(this.room>=0)return this.door(-1);
   return this.leave();
  }
  this.walk();
 }
 click(id){
  const [key,raw]=id.split(":"),i=+raw,a=this.a,s=this.s;
  switch(key){
   case "world":this.save();return this.env.world();
   case "leave":return this.leave();
   case "outside":return this.door(-1);
   case "exitRoom":return this.room>=0?this.door(-1):this.walk();
   case "back":return this.back();
   case "guide":return this.guide();
   case "main":
    if(a.step===24)return this.pane("重读花火录",note("保留日记、收集、委托和结局记录，主线从收到第一封信开始，不重复发放章节奖励。")+btn("again","再次启程",true));
    a.track=-1;this.walk();this.save();return this.seek();
   case "again":repeat21(a);this.save();return this.walk();
   case "atlas":return this.pane("街区导览",note("店铺每天 06 时至 23 时开门。按 T 可以快进时辰。点击下方地点步行前往。")+
    '<div class="row21">'+PLACES.map((v,j)=>btn("goto:"+j,v,j===this.goal)).join("")+'</div>'+note("头上带金色菱形的是当前目标。在柜台前按 F 互动。四处街边小事每天都有谢礼。"));
   case "goto":if(this.room>=0)this.door(-1);this.walk();go21(this,i);return;
   case "accept":a.track=i;a.side[i]=1;this.walk();this.save();this.seek();return;
   case "buddy":return this.buddy();
   case "pet":return this.pet(i);
   case "book":return this.book();
   case "page":return this.book(i);
   case "export":exportBook(a,this.assets);return this.note("已生成可离线打开的图文日记");
   case "invite":a.companion=a.companion===i?-1:i;this.save();return this.walk();
   case "play":return this.task(raw);
   case "guess":if(this.answer!==i)return this.note("再想一想");return this.reward("riddle");
   case "line":
    if(!this.line){this.line=1;return this.storyPane();}
    return this.task(this.target.task);
   case "choose":return this.finish(i);
   case "skip":if(this.scene==="show")return this.reward("show");
    if(this.scene==="pet"||this.scene==="disc")return this.finish();return;
   case "seek":return this.seek();
   case "use":return this.use();
   case "gift":if(a.tickets<3)return this.note("需要 3 花笺");
    if(!(a.made&(1<<i))){a.made|=1<<i;a.tickets-=3;this.save();}return this.useShop(i);
   case "ink":return this.buy(6);
   case "buy":return this.buy(i);
   case "suit":this.suit(i);this.walk();return this.note("换上 · "+suitNames[i]);
   case "wait":return this.pane("听钟等候",note("时间会向前走，庭院里的季节也会随日历变化。每季七日。")+
    [6,9,12,17,19,23,2].map(h=>btn("advance:"+h,pad(h)+" 时",h===19)).join(""));
   case "advance":wait21(s,i);this.save();return this.walk();
   case "openMorning":wait21(s,6);return this.door(this.closed);
   case "marketNight":wait21(s,19);this.save();return this.market();
   case "late":wait21(s,2);this.save();return this.market();
   case "raffle":
    if(a.lastRaffle!==day21(s)&&minutes21(s)>=120&&minutes21(s)<300){
     a.lastRaffle=day21(s);s.coins+=88;a.tickets+=3;this.save();this.note("夜游福袋 · 星币 +88　花笺 +3");
    }
    return this.walk();
  }
 }
 useShop(i){this.walk();this.note("纪念品 · "+giftNames[i]);}
 buy(i){
  const a=this.a,s=this.s;
  if(i===1)return this.pane("千织试衣",note("挑选一套即可换上。离开长街后，可在云上手记的衣橱保存三种搭配。")+
   '<div class="suits21">'+suitNames.map((v,j)=>btn("suit:"+j,`<span style="background-position:${j%4*100/3}% ${j>=4?100:0}%"></span>${v}`,s.sky.suit===12+j)).join("")+'</div>');
  if(i===2)return this.buddy();
  if(i===4)return this.book();
  if(i===5)return this.guide();
  if(i===7){
   this.pane("澄海夜游",'<div class="tank21">'+Array.from({length:11},(_,j)=>`<i style="top:${10+j*7}%;animation-delay:-${j*1.8}s;animation-duration:${6+j*.51}s"></i>`).join("")+'</div>'+note("鱼群在灯影间游动。你在河畔捞到了 "+a.scores[0]+" 尾鱼。"));return;
  }
  if(i===0){wait21(s,7);this.note("天亮了，窗外有鸟鸣。");}
  if(i===3||i===6){
   const cost=i===3?2:5;
   if(a.tickets<cost)return this.note("花笺不足，试试鱼摊和街坊委托");
   a.tickets-=cost;
   if(i===3)s.potions+=2;else s.sky.battle.ink+=3;
   this.note(i===3?"药水 +2":"星墨 +3");
  }
  this.save();this.walk();
 }
 key(k,repeat){
  if(k==="Escape"){if(!repeat)this.back();return;}
  if(this.scene==="trial"){
   this.keys[k]=true;
   if(k==="Space"&&!repeat&&this.trial.type!=="lantern"){
    const ok=ignite21(this.trial);if(ok!=null)this.env.sound(ok?"bellStep":"nianFuse");
   }return;
  }
  if(repeat)return;
  if(this.scene==="sheet"){
   if(k==="Space"||k==="Enter"||k==="KeyF"){
    const next=this.layer.querySelector('button[data-action="river:line"]');
    if(next)this.click("line");
   }else if(k==="KeyQ"&&this.closed!=null&&this.layer.querySelector('[data-action="river:openMorning"]'))this.click("openMorning");
   return;
  }
  if(this.scene!=="walk"){if(k==="Space"||k==="Enter")this.click("skip");return;}
  this.keys[k]=true;
  if(k==="KeyF"||k==="KeyE"||k==="Enter")this.use();
  if(k==="KeyQ")this.seek();
  if(k==="KeyT")this.click("wait");
  if(k==="KeyB")this.buddy();
  if(k==="KeyM"||k==="Tab")this.guide();
  if(k==="F7")this.book();
  if(k==="F6")this.leave();
 }
 status(){
  const mm=minutes21(this.s),j=this.near,id=mm*1000+(j+2)*10+this.room;
  if(id===this.hud)return;this.hud=id;
  const stamp=pad(Math.floor(mm/60))+":"+pad(mm%60);
  document.querySelector("#hour21").textContent=stamp21(this.s)+"　"+stamp+"　·　"+(PLACES[this.room]||routine[cast21(this.s)])+"　✧ "+this.a.tickets+" 花笺";
  const v=this.target;
  document.querySelector("#goal21").innerHTML=v?`<small>${v.story?"第 "+(1+Math.floor(this.a.step/3))+" 章":"街坊委托"}　·　${v.title}</small>${v.hint}<span>Q　${PLACES[v.site]}</span>`:"看过花火，明年再见　·　M";
  const prompt=j!==-1?"F　"+siteLabel(j):this.room>=0?"走近柜台按 F　·　Esc 出门":"WASD 移动　·　Q 寻路　·　F 互动　·　街边小事「"+PLACES[streetEvent(this.s)]+"」";
  document.querySelector("#prompt21").innerHTML=btn(j===-1?"seek":"use",prompt,j!==-1);
 }
 tick(dt){
  const b=this.canvas;
  const scale=Math.min(devicePixelRatio||1,this.lite?1:1.65,2048/Math.max(1,innerWidth));
  const width=Math.round(innerWidth*scale),height=Math.round(innerHeight*scale);
  if(b.width!==width||b.height!==height){b.width=width;b.height=height;this.cut=true;}
  this.t+=dt;this.flash=Math.max(0,this.flash-dt);this.age=(this.age||0)+dt;
  if(this.toastAt<this.t)this.tip.hidden=true;
  this.acc+=Math.min(.1,dt);
  while(this.acc>=FIXED_DT){
   this.acc-=FIXED_DT;
   if(this.scene==="walk"){
    this.s.cottage.offset+=FIXED_DT;step21(this,FIXED_DT);visitSpirit(this,FIXED_DT,1.24,this.room>=0);
   }
   if(this.scene==="disc"){
    const dist=Math.sin(Math.min(1,this.age/2.55)*Math.PI),dir=this.p.x>900?-1:1;
    this.discX=this.p.x+dir*(305*dist+50);this.discY=this.p.y-88*dist;
   }
   if(this.scene==="walk"||this.scene==="disc")stepCompanion(this,FIXED_DT);
   if(this.scene==="trial")trialTick21(this.trial,FIXED_DT,this.keys);
  }
  if(this.scene==="show"){
   const c=this.c,img=this.assets.ending21;
   c.drawImage(img,0,img.height/2,img.width/2,img.height/2,0,0,width,height);
   c.fillStyle="#110c314a";c.fillRect(0,0,width,height);
   fireworks(c,this.age,width,height,this.lite,true);
   const index=Math.floor(this.age/.71);
   if(this.lastShell!==index){this.lastShell=index;if(index%2===0)this.env.sound("nianCrackle");}
   const caption=this.age<3?"一、二……":this.age<6?"别怕，我牵着你。":"你听，每一扇窗都在说，明年见。";
   const el=document.querySelector("#caption21");if(el.textContent!==caption)el.textContent=caption;
   if(this.age>10.3)this.reward("show");return;
  }
  if(this.scene==="trial"){
   const m=this.trial;
   paintTrial21(this);
   const score=m.type==="lantern"?"已通过 "+(m.n+m.life-3)+" 道":"命中 "+m.n+"　余 "+m.life+" 次";
   const el=document.querySelector("#score21");if(el.textContent!==score)el.textContent=score;
   if(m.won){this.reward(m.type);return;}
   if(!m.life)this.pane("差一点！",note(miniText[m.type])+btn("play:"+m.type,"再来一次",true));
   return;
  }
  this.sky=weatherAt(this.s);this.wet=this.room<0&&["rain","storm"].includes(this.sky.weather);
  this.near=near21(this);paintWalk21(this,dt);
  if(this.scene==="walk")this.status();
  if((this.scene==="disc"||this.scene==="pet")&&this.age>(this.scene==="disc"?2.75:3.15))this.finish();
 }
}
