import {grantEgg} from "./nursery221.js";
import {flightState,flightDeck,drifts,canVisit,discoverDrift,toggleGlide,findDrift,heightTarget,skyTrail,currentName} from "./flight221.js";
import {runVault,claimVault,passages} from "./cloudVault220.js";
import {islands,skyNames,rites,relics,badges,marks,stories,shop,events,discover,seen,advance,windRing,scoreNote,treasure,search,progress,toggleMark,puzzle,relicStep,buySky,dailySky,finishEvent,weatherAnimal,captureSky} from "./isles220.js";
import {airFrame,cloudFoe,nearest220,combat220,command220,burst220} from "./skyFight220.js";
import {bondRide221,mount219,rideSpeed219,stepRide219} from "./ride219.js";
import {weatherAt} from "./weather.js";
import {day21,hour21} from "./calendar21.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {LumiRig} from "./rig.js";
import {resetTravel,stepTravel} from "./motion.js";
import {advanceTravel} from "./spirits217.js";
import {paintIsles,prepareAir} from "./isleArt220.js";
const {max,min,sin,cos,exp,abs,hypot,PI}=Math,clamp=(x,l,h)=>max(l,min(x,h));
const b=(a,title,cl="",off=false)=>'<button type="button" data-action="road:air:'+a+'" class="'+cl+'"'+(off?' disabled':'')+'>'+title+'</button>';
const skin='<canvas aria-label="天空之约"></canvas><div class="floatUI">'+
 '<header><i></i><div><small>浮 空 群 岛</small><strong></strong><span></span></div></header>'+
 '<nav>'+b("map","航图　<kbd>M</kbd>")+b("saddle","骑乘","steed")+b("secrets","秘境 <kbd>U</kbd>","extra")+b("snow","雪域 <kbd>Y</kbd>","extra")+b("home","浮空家园 <kbd>H</kbd>","extra")+b("hunt","天龙猎场 <kbd>T</kbd>","extra")+b("out","回原野")+'</nav>'+
 '<div class="flight"><i></i><b></b></div><div class="airAlt" hidden><strong></strong><i></i><span></span></div><footer>'+b("guide","","isleQuest")+b("use","","skyUse")+'<div class="lessons"></div></footer>'+
 '<div class="note" hidden></div><div class="banner"></div></div><div class="globe" hidden></div>';
const tracks=["起风之前","风商的罗盘","花与风车","穿越雷暴","鲸背小调","日落的次序","最后一封信"];
const calls=["低音","中音","高音"],wilds=["雨绒狐","雾尾狐","闪电狐"];
const pos=[[1210,637],[242,527],[1278,488],[280,637],[1252,580],[267,462],[1207,428]];
const far=[[265,367],[1280,414],[304,688],[1225,405],[346,697],[1290,664],[291,588]];

function pin(kind,title,x,y,index=0,skin=8,h=100){
 return {kind,title,x,y,baseX:x,baseY:y,index,skin,h,hidden:false};
}
function places(w){
 if(w.vault)return w.vault.deck.map(([x,y],i)=>pin("crystal","风铃 "+(i+1),x,y,i,3,128));
 const {a,s,air}=w,r=a.room,all=[];
 if(air){
  for(let i=0;i<7;i++){
   const [name,,x,y]=islands[i];all.push(pin("land",name,x,y,i,15,180));
  }
  all.push(...w.d.drifts);
  for(let i=0;i<4;i++)cloudFoe(w.f,610+551*i,i%2?995:682,i);
  return all;
 }
 const place=(...args)=>all.push(pin(...args));
 if(r===0)place("post","邮差 · 岚音",579,497,0,0,169);
 if(r===1){place("vendor","风商 · 金盏",928,482,0,1,164);place("chart","旧藏宝图",415,618,0,7,123);}
 if(r===2){
  place("ring","春风",388,462,0,3,167);place("ring","花信",831,635,1,3,167);place("ring","归帆",1175,396,2,3,167);
  place("chart","花海石阶",1282,688,1,7,74);
 }
 if(r===3){
  for(let i=a.birds;i<3;i++)cloudFoe(w.f,425+i*340,i===1?430:550,i,"thunder");
  place("storm","避雷塔",755,340,0,7,126);
 }
 if(r===4){
  place("pilot","老舵手 · 洛",454,465,0,2,168);
  for(let i=0;i<3;i++)place("note",calls[i],700+i*202,i===1?600:456,i,4,111);
  place("chart","左鳍缆绳",196,563,2,7,82);
 }
 if(r===5){
  const seq=puzzle(a);w.run={done:false,at:0,seq,time:0,clue:seq.map(i=>relics[i]).join(" · ")};
  const offset=a.seed%3;
  for(let i=0;i<3;i++){
   const j=(i+offset)%3;
   place("stone",relics[i]+"之碑",487+j*300,j===1?590:450,i,7,158);
  }
  place("chart","北面断柱",933,334,3,7,74);
 }
 if(r===6)place("dawn","天穹神女 · 曦羽",768,440,0,20,298);
 place("launch","起飞",1375,562,0,3,130);
 place("loot","云匣",...pos[r],0,5,88);
 place("seals","航印",...far[r],0,8,74);
 const wild=weatherAnimal(w.sky.weather);
 if(wild>=0)place("wild",wilds[wild],617,700,wild,6,85);
 if(r===1&&!a.finished)place("event",events[a.event]+(a.event===0?" · 100 星币":""),674,394,a.event,[2,4,4,6,3][a.event],126);
 return all;
}
function next(w){
 if(w.vault){
  const u=w.vault;
  w.target=u.elapsed>u.limit?null:w.all[u.index];
  w.hint=u.won?"六铃齐鸣　·　Esc 返回":u.elapsed>u.limit?"风息了　·　按 F 重试":
   "依次触碰风铃　"+u.index+"/6　"+Math.ceil(u.limit-u.elapsed)+" 秒";
  return;
 }
 const a=w.a,r=a.room;
 let key="launch",i=0,title="飞往"+islands[a.open][0];
 if(w.air&&w.d.guide>=0){
  const j=w.d.guide;w.target=w.d.drifts[j];
  w.hint=w.closeTo(w.target)?canVisit(w.d,j)?"按 F 调查"+drifts[j].name:drifts[j].clue:"靠近"+drifts[j].name;
  return;
 }
 if(w.air&&w.dest<0){
  // Free flight is unpinned. Q is still a way home, even when every
  // discovery is complete and the player is above a locked island.
  w.target=null;w.hint="自由航行　·　领航至最近浮岛";return;
 }
 if(w.air){key="land";i=w.dest;title="靠近"+islands[i][0]+"降落";}
 else if(r===a.open){
  switch(r){
   case 0:key="post";title="接过岚音的信";break;
   case 1:key="vendor";title="寻找会修罗盘的猫";break;
   case 2:key="ring";i=a.rings;title="骑乘穿过风环　"+i+" / 3";break;
   case 3:w.target=nearest220(w,2000);w.hint="近身破盾　·　雷鸦 "+a.birds+" / 3";return;
   case 4:
    if(!a.heard){key="pilot";title="询问老舵手";}
    else{key="note";i=[0,2,1,0][a.song];title="低 高 中 低　"+a.song+" / 4";}break;
   case 5:key="stone";i=w.run.seq[w.run.at];title=w.run.clue;break;
   case 6:key="dawn";title=a.delivered?"再会曦羽":"拜访天穹神女";break;
  }
 }else if(r===5&&!w.run.done){key="stone";i=w.run.seq[w.run.at];title=w.run.clue;}
 w.target=w.all.find(o=>o.kind===key&&o.index===i);w.hint=title;
}
function chart(w){
 const {s,a}=w;
 let html='<div class="ports">';
 for(let i=0;i<7;i++){
  const [name,pic,,,hint]=islands[i],p=progress(a,i),here=!w.air&&i===a.room;
  html+='<article><div style="background-image:url(./art/'+pic+'220.webp)">'+
    '<small>'+(here?'所在岛屿':seen(a,i)?'已抵达':a.open===i?'新航路':'未解锁')+'</small></div>'+
    '<strong>'+name+'<em>'+p+'%</em></strong><p>'+hint+'</p><div>'+
    b("fly"+i,"领航","",a.open<i)+b("go"+i,"传送","",here||!seen(a,i))+
    (p===100?b("tie"+i,(a.wing===i+1?"卸下":"佩戴")+badges[i],"seal"):"")+'</div></article>';
 }
 return html+'<article class="navDiary"><strong>天空手记</strong><p>云羽　'+a.tokens+'　·　遗迹　'+a.ruins+' 次<br>奇遇　'+a.total+' 次　·　羽兽　'+a.rare.toString(2).replace(/0/g,"").length+' / 3<br>藏宝图　'+(a.chapter===4?"已寻回":marks[a.chapter-1]||"集市西侧")+'</p>'+b("free","自由飞行","amber")+'</article></div>'+
 '<p>抵达、完成故事、开启云匣、收集航印各占 25%。集齐可佩戴流光，方向键可打断领航。</p>'+
 '<div class="drifts"><strong>云上寻蛋<small>选择一处追踪</small></strong>'+
 drifts.map((q,i)=>b("drift"+i,(s.flight221.found&1<<i?"✓ ":"✧ ")+q.name+"<small>"+(i===1?"G 离鞍滑翔":q.lo+" – "+q.hi+" 米")+"</small>","",!!(s.flight221.found&1<<i))).join("")+'</div>';
}
export class IsleWalk{
 constructor(world,mode){
  this.world=world;this.assets=world.assets;this.s=world.s;this.a=this.s.isles;this.lite=world.lite;
  this.t=this.acc=this.next=this.lastSave=this.ax=this.ay=this.jump=0;
  this.sound=world.env.sound;this.p={x:0,y:0,face:1,drawn:0,style:world.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:.88,lite:this.lite,drawShadow:true,face:1};
  this.mount=mount219();this.root=document.createElement("section");this.root.id="sky220";this.root.innerHTML=skin;
  world.root.dataset.mode="air";world.root.appendChild(this.root);
  const el=k=>this.root.querySelector(k);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.panel=el(".globe");this.note=el(".note");this.title=el("header strong");this.streak=el(".banner");
  this.subtitle=el("header span");this.steed=el(".steed");this.quest=el(".isleQuest");
  this.use=el(".skyUse");this.help=el(".lessons");this.gauge=el(".flight");this.hp=el(".flight i");this.status=el(".flight b");
  this.zoom=this.lens=1;
  this.s.flight221??=flightState();this.alt=el(".airAlt");this.meter=el(".airAlt i");
  this.airText=el(".airAlt strong");this.airBand=el(".airAlt span");
  prepareAir(this.assets);
  const a=this.a;
  if(mode.startsWith("vault")){
   this.vault=runVault(this.s,Number(mode.slice(-1)));
   for(const q of this.root.querySelectorAll(".extra"))q.hidden=true;
   el("nav button").hidden=true;el("nav button:last-child").textContent="原路返回";
   el("header small").textContent="风 藏 回 廊";
   this.enter(a.room);this.install();return;
  }
  if(!a.inside)a.oldRide=this.s.sea.ride;
  this.enter(mode==="throne"&&a.open===6?6:a.inside?a.room:0);
  this.install();if(mode==="chart")this.openMap();
 }
 blur(){this.auto=null;this.world.keys={};this.ax=this.ay=0;}
 save(){this.world.save();this.lastSave=this.t;}
 say(text){if(!text)return;this.note.hidden=false;this.note.textContent=text;this.until=this.t+2.6;}
 enter(r,air=false,dest){
  const {a,s,p}=this;
  if(!this.vault&&!discover(s,r))return;
  this.blur();this.air=air;this.dest=dest??a.open;this.sky=weatherAt(s);this.lastHeight=-1;
  if(!this.vault)dailySky(a,day21(s),Math.random());
  if(!this.vault&&(air||r===2||r===3)&&s.sea.ride<0)s.sea.ride=0;
  this.d=air?flightDeck():null;p.flying=false;this.look.drawShadow=!air;this.alt.hidden=!air;
  this.f=airFrame();if(!this.vault&&!air&&r===3&&a.birds<3)this.f.danger=2.7;this.jump=0;this.run=null;this.rift=0;this.fade=.58;
  this.all=places(this);
  p.x=air?islands[r][2]+120:720;p.y=air?islands[r][3]+96:674;
  if(r===2&&!air)p.x=535;
  this.cx=p.x;this.cy=p.y-80;this.wide=air?3040:1536;this.high=air?1640:864;
  resetTravel(p);this.mount.id=-2;
  stepRide219(this.mount,p,0,s.sea.ride);this.bond();
  this.streak.textContent=this.vault?"风藏回廊":air?"穿 云　·　自由航行":islands[r][0];
  this.streak.hidden=this.lite;
  this.streak.style.animation="none";void this.streak.offsetWidth;this.streak.style.animation="";
  this.lastHUD="";this.hud();this.save();
 }
 install(){
  const c=this.view;
  c.oncontextmenu=e=>e.preventDefault();
  c.onwheel=e=>{
   if(this.mode||e.ctrlKey)return;
   e.preventDefault();this.lens=clamp(this.lens*exp(-Math.sign(e.deltaY)*.14),1,1.9);
  };
  c.ondblclick=()=>{this.lens=1;};
  c.onpointerdown=e=>{
   if(e.button===2)return this.blur();
   if(e.button||this.mode)return;
   const x=(e.offsetX*c.width/this.W-this.ox)/this.scale,y=(e.offsetY*c.height/this.H-this.oy)/this.scale;
   for(const o of this.all)if(!o.hidden&&abs(x-o.x)<(this.air?130:62)&&y<=o.y+20&&y>=o.y-o.h-48){
    if(this.closeTo(o))this.interact(o);else this.auto=o;return;
   }
   for(const o of this.f.foes)if(o.hp>0&&hypot(x-o.x,y-o.y+65)<80){this.attack("slash");return;}
   this.auto={x:clamp(x,80,this.wide-80),y:clamp(y,this.air?160:338,this.high-124)};
  };
 }
 modal(mode,title,html){
  this.blur();this.mode=mode;this.panel.hidden=false;
  this.panel.innerHTML='<section class="'+mode+'"><header><strong>'+title+'</strong>'+b("close","×")+'</header>'+html+'</section>';
  this.panel.scrollTop=0;
 }
 hide(){this.mode="";this.panel.hidden=true;this.blur();this.hud();}
 openMap(){if(this.vault)return;this.modal("chart","浮空航图　·　七座岛屿",chart(this));}
 talk(index){
  this.story=index;this.line=0;this.read();
 }
 read(){
  const d=stories[this.story],a=this.a;
  if(this.line>=d.length){
   if(this.story<2)advance(this.s,this.story);
   if(this.story===2)a.heard=true;
   this.hide();this.save();return;
  }
  this.modal("story",d[this.line],'<p>'+d[this.line+1]+'</p>'+b("next",this.line+2>=d.length?"收好信件　F":"继续　F","amber"));
  this.line+=2;
 }
 market(){
  this.modal("shop","金盏的铺子　·　云羽 "+this.a.tokens,shop.map(([title,desc,cost],i)=>b("buy"+i,title+"　"+desc+"　"+cost+" 枚","",!!(this.a.stock&1<<i)&&this.a.sale===day21(this.s))).join("")+"<p>每日补货。集市北边会遇见不同的旅人。</p>");
 }

 key(k,repeat){
  if(repeat)return;
  if(k==="Escape"){
   if(this.mode)return this.hide();
   if(this.auto)return this.blur();
   if(this.air)return this.enter(this.a.room);
   return this.world.leaveSky();
  }
  if(k==="KeyM")return this.mode?this.hide():this.openMap();
  if(k==="KeyF"||k==="KeyE"||k==="Enter"||this.mode&&k==="Space"){
   if(this.mode==="story")return this.read();
   if(this.mode==="drift")return this.click("keep");
   if(!this.mode)return this.click("use");
   return;
  }
  if(this.mode)return;
  this.world.keys[k]=true;
  if(k==="KeyU")return this.click("secrets");
  if(k==="KeyY")return this.click("snow");
  if(k==="KeyH"||k==="KeyT")return this.click(k==="KeyH"?"home":"hunt");
  if(k==="KeyG"&&this.air)return this.glide();
  if(k==="KeyB")this.click("saddle");
  if(k==="KeyQ")this.click("guide");
  if(k==="KeyJ")this.attack("slash");
  if(k==="KeyK")this.attack("skill");
  if(k==="KeyL")this.attack("dive");
  if(k==="Space")this.attack("boost");
 }
 bond(){
  bondRide221(this.mount,this.s);
 }
 glide(){
  if(!this.air||this.f.pending||this.f.run>0||this.d.shift>0)return;
  this.p.flying=toggleGlide(this.d,this.mount.face);
  this.f.immune=max(this.f.immune,.33);
  this.sound(this.p.flying?"bellBloom":"bellStep");
  burst220(this.f,this.p.x,this.p.y-80,5,12);this.hud();
 }
 drift(i){
  const {s,d}=this;
  if(!this.air||!drifts[i]||!this.closeTo(d.drifts[i]))return;
  if(s.flight221.found&1<<i)return this.say("这里的蛋已经送回家园了");
  d.guide=i;
  if(!canVisit(d,i))return this.say(drifts[i].clue);
  this.modal("drift",drifts[i].name,'<p>'+drifts[i].story+'</p>'+b("keep",drifts[i].action+'　 F',"amber"));
 }
 attack(kind){
  if(this.d?.glide){if(kind!=="slash")this.say("按 G 重新骑乘后可使用骑战技能");return;}
  if(this.s.sea.ride===-1){this.say("按 B 召唤神兽后即可骑战");return;}
  if(command220(this,kind)){
   if(this.air)skyTrail(this.d,this.mount,kind);
   if(kind==="boost"){this.auto=null;if(this.mount.id===1)this.jump=.47;}
  }
 }
 depart(i,auto=true){
  if(!this.air)this.enter(this.a.room,true,i);
  this.d.guide=-1;this.dest=auto?i:-1;next(this);this.auto=auto?this.target:null;
 }
 click(id){
  const {s,a}=this;
  if(this.mode){
   if(id==="close")return this.hide();
   if(id==="keep"&&this.mode==="drift"){
    const j=this.d.guide,q=drifts[j];
    if(discoverDrift(s,this.d,j)){
     this.d.guide=-1;this.hide();
     this.say(grantEgg(s,q.id,q.quality));this.sound("bellBloom");
     burst220(this.f,this.p.x,this.p.y-78,q.id,25);this.save();
    }
    return;
   }
   if(id==="next"&&this.mode==="story")return this.read();
   const i=Number(id.slice(-1));
   if(this.mode==="shop"&&id.startsWith("buy")){
    this.say(buySky(s,i,day21(s)));this.hide();this.save();return;
   }
   if(this.mode!=="chart")return;
   this.hide();
   if(id==="free")return this.depart(a.open,false);
   if(id.startsWith("drift")&&drifts[i]&&!(s.flight221.found&1<<i)){
    this.depart(a.open,false);this.d.guide=i;next(this);this.auto=this.target;this.hud();
    this.say(drifts[i].name+"　·　"+drifts[i].clue);return;
   }
   if(id.startsWith("go")&&seen(a,i))return this.enter(i);
   if(id.startsWith("fly")&&i<=a.open)return this.depart(i);
   if(id.startsWith("tie")&&toggleMark(a,i)){this.save();this.say(a.wing?"装备流光 · "+badges[i]:"已取下流光");}
   return;
  }
  switch(id){
   case "out":return this.world.leaveSky();
   case "secrets":if(!this.vault)return this.world.skyExtra("wild");break;
   case "snow":case "home":case "hunt":if(!this.vault)return this.world.skyExtra(id);break;
   case "map":return this.openMap();
   case "saddle":{
    if(this.f.pending||this.f.run||this.f.lock)return;
    if(this.d?.glide)return this.glide();
    const id=s.sea.ride=s.sea.ride===3?(this.air?0:-1):s.sea.ride+1;
    this.mount.id=-2;this.jump=0;stepRide219(this.mount,this.p,0,id);this.bond();
    this.say(id<0?"已下骑":skyNames[id]+"　·　"+rites[id]);
    this.sound("bellStep");this.hud();this.save();return;
   }
   case "guide":
    next(this);
    if(this.auto)return this.blur();
    if(!this.target&&this.air&&this.dest<0){
     let range=Infinity;
     for(const o of this.all)if(o.kind==="land"&&o.index<=a.open){
      const dist=hypot(o.x-this.p.x,o.y-this.p.y);
      if(dist<range){this.dest=o.index;range=dist;}
     }
     next(this);
    }
    if(!this.target)return;
    if(this.target.kind&&this.closeTo(this.target))return this.interact(this.target);
    this.auto=this.target;return;
   case "use":
    if(this.vault&&this.vault.elapsed>this.vault.limit){
     this.vault=runVault(this.s,this.vault.id);return this.enter(a.room);
    }
    this.find();
    if(this.near)return this.interact(this.near);
    if(this.air)return this.say("靠近浮岛，等降落提示亮起再按 F");
    return this.say("靠近目标互动，或按 Q 自动领航");
  }
 }
 closeTo(o){
  return hypot(o.x-this.p.x,o.y-this.p.y)<(o.kind==="land"?166:o.kind==="drift"?151:103);
 }
 interact(o){
  if(!o||o.hidden||!this.closeTo(o))return;
  this.auto=null;
  const {s,a,f}=this,i=o.index;
  switch(o.kind){
   case "drift":return this.drift(i);
   case "crystal":return this.touch(o);
   case "land":
    if(i>a.open)return this.say("风墙挡住了去路。先去"+islands[a.open][0]);
    return this.enter(i);
   case "post":return this.talk(0);
   case "launch":return this.depart(a.open,false);
   case "vendor":return a.open<2?this.talk(1):this.market();
   case "pilot":return this.talk(2);
   case "loot":case "seals":this.say(search(s,o.kind));break;
   case "chart":this.say(treasure(s));break;
   case "wild":this.say(captureSky(s,i));break;
   case "ring":return this.ring(o);
   case "note":
    if(!a.heard)return this.say("先向老舵手问问唱歌的诀窍");
    this.sound(["bellStep","bellPet","bellBloom"][i]);
    if(a.open>4)return this.say(calls[i]+"　·　鲸鸣回荡");
    this.say(scoreNote(s,i)?a.open>4?"星鲸开口了。神殿的石门缓缓抬起。":calls[i]:"鲸歌断了。从低音重新开始。");break;
   case "storm":f.shield=3;this.say("避雷塔展开了三秒的屏障");break;
   case "stone":{
    const u=this.run;
    if(u.done){
     u.done=false;u.at=0;u.seq=puzzle(a);u.clue=u.seq.map(k=>relics[k]).join(" · ");u.time=0;
     const loc=this.all.filter(q=>q.kind==="stone");
     for(const q of loc){const j=(q.index+a.seed%3)%3;q.x=487+j*300;q.y=j===1?590:450;}
     this.say("遗迹重排　·　"+u.clue);break;
    }
    const msg=relicStep(s,u,i);
    if(u.done){this.say(msg);if(a.ruins===1)this.talk(3);}
    else this.say(msg);
    break;
   }
   case "event":
    if(i===2){
     if(f.foes.length)return this.say("击退入侵的雷鸦。按 B 骑乘，J 攻击，K 施展灵技。");
     if(s.sea.ride<0)this.click("saddle");
     for(let k=0;k<3;k++)cloudFoe(f,385+k*324,505+k*32,k,"raid");
     this.say("雷鸦入侵　·　J 攻击，K 灵技，L 俯冲");return;
    }
    if(i===4||i===3){
     if(this.rift)return;
     this.rift=i===4?19:32;this.index=0;
     for(let j=0;j<3;j++)this.all.push(pin("rift",i===4?"裂隙 "+(j+1):"救助风灵 "+(j+1),[380,1148,810][j],[402,615,705][j],j,i===4?3:6,114));
     this.say("按顺序触碰三处标记　·　剩余 "+this.rift+" 秒");break;
    }
    this.say(finishEvent(s,i));break;
   case "rift":
    if(this.index!==i)return this.say("按数字顺序靠近");
    o.hidden=true;
    if(++this.index===3){this.rift=0;this.say(finishEvent(s,a.event));}
    break;
   case "dawn":this.save();return this.world.env.sunBoss();
  }
  this.sound("bellPet");burst220(f,o.x,o.y-60,2);this.hud();this.save();
 }
 touch(o){
  const u=this.vault;
  if(!u||u.won||u.elapsed>u.limit||o.hidden)return;
  if(o.index!==u.index)return this.say("先点亮风铃 "+(u.index+1));
  u.started=true;o.hidden=true;this.auto=null;u.index++;
  burst220(this.f,o.x,o.y-60,2);this.sound("bellStep");
  if(u.index===u.deck.length){this.say(claimVault(this.s,u));this.save();}
  this.hud();
 }
 ring(o){
  const a=this.a;
  if(this.s.sea.ride<0)return this.say("先按 B 骑上神兽");
  if(windRing(this.s,o.index)){
   this.f.run=.21;this.f.dx=1;this.f.dy=0;this.f.immune=.23;
   burst220(this.f,o.x,o.y-70,0,18);this.auto=null;this.sound("bellBloom");
   this.say(a.rings===3?"风带托起了神兽。雷鸣禁域解锁！":"顺风滑翔　·　"+a.rings+" / 3");
   this.hud();this.save();
  }else this.say("先穿越发光的风环");
 }
 find(){
  const {s,a}=this;
  let nearest=null,d=1e9;
  for(const o of this.all){
   const k=o.kind;
   if(k==="drift")o.hidden=!!(s.flight221.found&1<<o.index);
   if(k==="chart")o.hidden=o.index!==a.chapter;
   if(k==="loot"||k==="seals")o.hidden=!!(a[k]&1<<a.room);
   if(k==="ring")o.hidden=o.index<a.rings;
   if(k==="wild")o.hidden=!!(a.rare&1<<o.index);
   if(k==="event")o.hidden=a.finished||!!this.rift;
   if(o.hidden)continue;
   const dd=hypot(this.p.x-o.x,this.p.y-o.y);
   if(dd<d&&this.closeTo(o)){nearest=o;d=dd;}
  }
  this.near=nearest;
 }
 hud(){
  const {a,s,p,f}=this,id=s.sea.ride;
  this.find();next(this);
  const n=this.near,hr=hour21(s),count=Math.ceil(this.rift),skill=Math.ceil(f.skill);
  if(this.air){
   const d=this.d,v=Math.round(d.alt);
   if(v!==this.lastHeight){this.airText.textContent=v+" 米";this.meter.style.transform="scaleX("+(v/420)+")";this.lastHeight=v;}
   const band=currentName(d);if(this.airBand.textContent!==band)this.airBand.textContent=band;
  }
  const stamp=[this.d?.glide,this.d?.guide,a.room,a.open,id,this.hint,n?.title,f.hp,skill,hr,!!this.auto,a.tokens,count,this.run?.done,this.run?.at,!!this.air,this.sky.weather].join("|");
  if(stamp===this.lastHUD)return;
  this.lastHUD=stamp;
  this.title.textContent=this.vault?passages[this.vault.id].name:this.air?"鲸歌航道":islands[a.room][0];
  this.subtitle.textContent=hr+" 时　·　"+(this.vault?"风藏回廊":this.air?"凌空":a.room===3?"雷暴":this.sky.weatherName)+"　·　云羽 "+a.tokens;
  this.steed.innerHTML=(this.d?.glide?"召回坐骑":id<0?"召唤神兽":skyNames[id])+"　<kbd>B</kbd>";
  this.quest.innerHTML="<small>✧　"+(this.auto?"领航中　·　方向键取消":this.vault?"风藏回廊　·　第一响开始计时":this.air&&this.d.guide>=0?"云上寻蛋":tracks[a.open])+"</small><strong>"+(count?"奇遇　"+count+" 秒":this.hint)+"</strong><kbd>Q</kbd>";
  this.root.classList.toggle("sailing",!!this.auto&&!this.near);
  this.gauge.hidden=!this.air&&!f.foes.length;
  this.hp.style.width=f.hp+"%";this.status.textContent="御风　"+f.hp+" / 100";
  this.use.hidden=!n;
  if(n)this.use.innerHTML="<kbd>F</kbd>　"+(n.kind==="land"?(n.index>a.open?"未解锁":"降落 · ")+n.title:n.kind==="stone"&&this.run.done?"重排遗迹":n.title);
  this.help.innerHTML=id<0?"WASD 移动　·　滚轮缩放　·　B 骑乘":
    "<kbd>空格</kbd> 冲刺　<kbd>J</kbd> 攻击　<kbd>L</kbd> 俯冲斩<br><kbd>K</kbd> "+rites[id]+(skill?" "+skill+" 秒":"　·　已就绪");
  if(this.air){
   if(this.d.glide)this.help.innerHTML="展翼滑翔　<kbd>G</kbd> 回到鞍上";
   this.help.innerHTML+="<br><kbd>Z</kbd> 上升　<kbd>X</kbd> 降低"+(this.d.glide?"":"　<kbd>G</kbd> 滑翔");
  }
 }
 step(h){
  const {p,a,s,world,f,mount:m}=this,k=world.keys,id=s.sea.ride,ox=p.x,oy=p.y;
  if(m.id!==id){stepRide219(m,p,0,id);this.bond();}
  let x=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
  let y=+(!!(k.KeyS||k.ArrowDown))-(!!(k.KeyW||k.ArrowUp));
  if(x||y)this.auto=null;
  this.ax=x;this.ay=y;
  const fast=k.ShiftLeft||k.ShiftRight;
  const d=this.d;
  const rate=d?heightTarget(d,p,k,h,!!this.auto):1;
  if(d)findDrift(d,this.t);
  const speed=(this.air?232:157)*rideSpeed219(id,m)*(fast?1.44:1)*rate;
  if(this.auto){
   x=this.auto.x-p.x;y=this.auto.y-p.y;
   if(hypot(x,y)<(this.auto.kind==="land"?85:this.auto.hp?142:this.auto.kind==="ring"?25:this.auto.kind?49:5)||this.auto.hidden||this.auto.hp===0){this.auto=null;x=y=0;}
  }
  const n=hypot(x,y);
  if(n){x*=speed/n;y*=speed/n;}
  if(d){x+=d.fx;y+=d.fy;}
  if(f.run){x=f.dx*880;y=f.dy*880;}

  this.jump=max(0,this.jump-h);
  p.x=clamp(p.x+x*h,88,this.wide-88);
  p.y=clamp(p.y+y*h,this.air?170:322,this.high-122);
  this.look.scale=.88+(p.y-504)*(this.air?0:.00034);
  stepTravel(p,p.x-ox,p.y-oy,h,250,this.look.scale);this.look.face=p.face;
  stepRide219(m,p,h,id,fast);m.jump=sin(this.jump/.47*PI);
  if(id<0||d?.glide)this.rig.update(p,h,this.look.appearance,true,-1,false,this.sky);
  else advanceTravel(s,h,hypot(p.x-ox,p.y-oy),null,id);
  if(k.KeyJ&&id>=0&&!d?.glide)this.attack("slash");
  combat220(this,h);
  if(f!==this.f)return;
  if(this.vault){
   const u=this.vault;
   if(u.started&&!u.won&&u.elapsed<=u.limit)u.elapsed+=h;
   const o=this.all[u.index];
   if(o&&hypot(o.x-p.x,o.y-p.y)<65)this.touch(o);
  }
  if(this.run?.at&&!this.run.done)this.run.time+=h;
  if(this.rift&&(this.rift=max(0,this.rift-h))===0){
   this.all=this.all.filter(o=>o.kind!=="rift");this.say("风隙合拢了，还能再试。");
  }
  if(!this.air&&(a.room===2||this.rift)){
   for(const o of this.all)if(!o.hidden&&hypot(o.x-p.x,o.y-p.y)<63){
    if(o.kind==="ring"&&id>=0&&o.index===a.rings)this.ring(o);
    if(o.kind==="rift"&&this.index===o.index)this.interact(o);
   }
  }
  s.cottage.offset+=h;
 }
 tick(dt){
  const h=min(MAX_FRAME_DT,dt),c=this.view,W=c.clientWidth,H=c.clientHeight;
  if(!W||!H)return;
  if(!this.mode){
   this.fade=max(0,this.fade-h);this.acc+=h;
   while(this.acc>=FIXED_DT){this.t+=FIXED_DT;this.step(FIXED_DT);this.acc-=FIXED_DT;}
   if(this.t>this.next){
    this.next=this.t+.075;
    const sky=weatherAt(this.s);
    if(!this.vault&&!this.air&&this.a.room!==3&&sky!==this.sky){
     this.all=this.all.filter(o=>o.kind!=="wild");
     const id=weatherAnimal(sky.weather);
     if(id>=0)this.all.push(pin("wild",wilds[id],617,700,id,6,85));
    }
    this.sky=sky;this.hud();
   }
   if(this.t>this.until)this.note.hidden=true;
   if(this.t-this.lastSave>5)this.save();
  }
  if(this.W!==W||this.H!==H){
   this.W=W;this.H=H;
   const res=min(devicePixelRatio||1,this.lite?1:1.5,2432/W);
   c.width=Math.round(W*res);c.height=Math.round(H*res);
  }
  const rate=1-exp(-h*12),x=this.p.x,y=this.p.y-74;
  this.cx+=(x-this.cx)*rate;this.cy+=(y-this.cy)*rate;this.zoom+=(this.lens-this.zoom)*rate;
  const altZoom=this.air?1+(180-this.d.alt)*(this.lite?.00017:.00064):1;
  this.scale=altZoom*min(max(c.width/1536,c.height/864),min(c.width/1060,c.height/620))*this.zoom;
  this.ox=clamp(c.width/2-this.cx*this.scale,min(0,c.width-this.wide*this.scale),max(0,(c.width-this.wide*this.scale)/2));
  this.oy=clamp(c.height/2-this.cy*this.scale,min(0,c.height-this.high*this.scale),max(0,(c.height-this.high*this.scale)/2));
  paintIsles(this);
 }
}
