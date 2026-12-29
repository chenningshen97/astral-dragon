import {remember,memoryLine} from "./wildState230.js";
import {Hamlet} from "./hamlet230.js";
import {hamletState,souvenirs} from "./hamletState230.js";
import {DenVisit} from "./denVisit222.js";
import {denState,populateDen,stepCub,familiar,gesture,nature,natures,embrace} from "./den222.js";
import {LumiRig} from "./rig.js";
import {resetTravel,stepTravel} from "./motion.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {weatherAt,timeSkip} from "./weather.js";
import {day21,hour21} from "./calendar21.js";
import {growth,goals,grades,talents,species,cares,nickname,cubName,assign,grantEgg,
 incubate,hatch,nurseryStep,warmEgg,pair,breedCost,maxCubs,sanctuary,tend} from "./nursery221.js";
import {props,arrange,owned,visitor,visitReward} from "./garden221.js";
import {prepareEden,paintEden,motes,preview,pearls} from "./edenArt221.js";
const {min,max,hypot,abs,exp,sin,cos}=Math;
const bound=(a,b,c)=>max(b,min(c,a));
const btn=(id,label,cl="",off=false)=>'<button class="'+cl+'" data-action="road:extra:'+id+'"'+(off?' disabled':'')+'>'+label+'</button>';
const icon=(id,k="build")=>'<canvas width="112" height="100" data-kind="'+k+'" data-id="'+id+'"></canvas>';
const nav=btn("interior","小屋　J")+btn("hamlet","牧场　P")+btn("nest","孵化室　N")+btn("build","布置　V")+btn("meet","相约　C")+btn("out","回群岛");
const shell='<canvas class="lawn" aria-label="露弥的空中花园"></canvas><div class="homeBoard"></div><div class="homeNote" hidden></div>';
const names=["曦羽","沧海龙姬"],weather={clear:"风把花香送上了云层。",mist:"雾挡住归途，我给你掌灯。",rain:"雨敲着屋顶，像谁在叩门。",storm:"等雷声过去再走吧。",snow:"雪落在你的角上了。"};
const words=[
 ["我把太阳藏在云里了。要一起去看看它第一次探头吗？","以前我怕夜太长，才不肯让太阳落下。","今天你陪我等到了天亮。原来等待也很好。"],
 ["沉船里还有三颗遗珠。跟紧我的手，别被海流卷走。","咦，你把最亮的一颗留给了我？","等找齐它们，我给你讲一讲海底的星空。"],
 ["龙姬把贝壳递给曦羽。『你听，这声音像什么？』","『像星鲸小时候打呼噜。』露弥笑得差点把饼烤糊了。","谁也没有再说话。两颗星一前一后从海的方向落下。"],
 ["你有没有想过，鲸群为什么每年都回来？","这里的灯，每盏都记得它们的名字。","把饼掰一半给我吧。明年我们也要坐在这里。"],
 ["我收到了你放进漂流瓶里的种子。","它在深海也开花了。你想知道它是什么颜色吗？","金色的，像我们刚刚找回来的珠子。来，尝尝这块贝壳酥。"]
];
const pad=(n)=>String(n).padStart(2,"0");
export class Eden {
 constructor(world){
  this.world=world;this.assets=world.assets;this.s=world.s;this.lite=world.lite;this.sound=world.env.sound;
  this.a=this.s.nursery221;this.home=this.s.garden221;this.home.inside=true;this.items=this.home.items;
  this.p={x:731,y:603,face:1,drawn:0,style:world.p.style,ars:{weapon:0},buff:0,attack:0,cast:0,dash:0};
  resetTravel(this.p);this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:this.assets,player:this.p,appearance:this.s.dragon?.appearance||1,scale:1.06,lite:this.lite,drawShadow:true,face:1};
  this.watch=weatherAt(this.s);this.seer={x:812,y:560};this.t=this.acc=this.saveTime=this.motion=this.ix=this.check=this.perform=0;
  this.resting=false;this.mode="island";this.history=[];this.moving=-1;
  this.pool=Array.from({length:110},()=>({age:0}));this.tab="eggs";
  this.selectedEgg=Math.max(0,this.a.eggs.findIndex(n=>n));
  this.root=document.createElement("section");this.root.id="eden221";this.root.innerHTML=shell;world.root.appendChild(this.root);
  this.board=this.root.querySelector(".homeBoard");this.note=this.root.querySelector(".homeNote");
  const v=this.view=this.root.querySelector(".lawn");this.c=v.getContext("2d",{alpha:false});
  prepareEden(this.assets);
  this.zoom=this.lens=1;this.cx=768;this.cy=432;this.friends=[];this.cubs=[];
  this.s.den222??=denState();this.den=new DenVisit(this);this.order();
  const w=this.s.wild230;
  this.homecoming=!!(w&&w.home&&day21(this.s)-w.home>=2);
  if(w)w.home=day21(this.s);
  this.s.hamlet230??=hamletState();this.farm=new Hamlet(this);
  this.screen(this.s.hamlet230.inside?"hamlet":this.s.den222.inside?"interior":"island");
  if(this.homecoming&&this.a.pack.length)this.say("好久不见！听见你的脚步声，小家伙们全都跑了过来。");
  v.onpointermove=e=>{if(this.mode==="interior")return this.den.move(e);if(this.mode==="build"&&this.ghost)this.placeAt(e)};
  v.oncontextmenu=e=>e.preventDefault();
  v.onpointerdown=e=>this.point(e);
  v.onwheel=e=>{if(this.mode==="island"&&!e.ctrlKey){
   e.preventDefault();this.lens=bound(this.lens*Math.exp(-Math.sign(e.deltaY)*.15),1,1.9);
  }};
  v.ondblclick=()=>{if(this.mode==="island")this.lens=1;};
 }
 blur(){this.target=null;this.world.keys={};}
 save(){this.saveTime=this.t;this.world.save();}
 say(msg){if(!msg)return;this.note.hidden=false;this.note.textContent=msg;this.until=this.t+2.5;}
 populate(){
  this.friends=[];this.cubs=[];
  for(let i=0;i<2;i++)if(visitor(this.s,i))this.friends.push({id:i,x:885+i*183,y:538+i*86,stride:0,face:1});
  populateDen(this);
 }
 order(){this.items.sort((u,v)=>u[2]-v[2]);}
 screen(m){
  this.s.hamlet230.inside=m==="hamlet";
  this.denBack=m==="nest"&&this.mode==="interior";
  this.blur();this.mode=m;this.root.dataset.screen=m;this.lens=this.zoom=1;this.until=0;this.note.hidden=true;
  this.motion=0;this.stamp="";
  if(m==="island"){this.s.den222.inside=false;this.look.scale=1.06;this.populate();this.order();}
  if(m==="hamlet"){this.s.den222.inside=false;this.farm.enter();}
  if(m==="interior")this.den.enter(this.s.den222.room);
  if(m==="nest"){
   this.offering=-1;this.tab=this.a.incubating<0&&this.a.pack.length&&!this.s.frost222?.eggs?"care":"eggs";this.resting=false;this.firstParent=-1;
   if(!this.a.pack[this.a.picked]&&this.a.pack.length)this.a.picked=0;
   this.selectedEgg=this.a.incubating<0?this.s.frost222?.eggs?16:max(0,this.a.eggs.findIndex(n=>n)):this.a.incubating;
  }
  if(m==="build"){this.ghost=null;this.moving=-1;this.history=[];}
  this.drawPanel();this.save();
 }
 key(k,repeat){
  if(repeat)return;
  const m=this.mode;
  if(m==="hamlet")return this.farm.key(k);
  if(m==="interior")return this.den.key(k);
  if(k==="Escape")return this.click(m==="island"?"out":m==="build"&&this.ghost?"cancel":"back");
  if(m==="moment"&&(k==="Space"||k==="Enter"||k==="KeyF"))return this.click("next");
  if(m==="build"){
   if(k==="KeyR")return this.click("flip");
   if(k==="Delete")return this.click("remove");
   if(k==="KeyZ")return this.click("undo");
   if(k==="KeyV"||k==="Enter")return this.click("back");
   return;
  }
  if(m==="nest"){
   if(k==="KeyN")return this.click("back");
   if(k.startsWith("Digit")&&this.tab==="care")return this.click("care:"+Number(k.slice(-1)-1));
   if(k==="KeyF"||k==="Enter")return this.click(this.tab==="eggs"?this.a.incubating<0?"start":this.a.heat===100?"hatch":"warm":"care:4");
   return;
  }
  if(m==="island"){
   if(k==="KeyP")return this.click("hamlet");
   if(k==="KeyJ")return this.click("interior");
   if(k==="KeyC")return this.click("meet");
   if(k==="KeyN")return this.click("nest");
   if(k==="KeyV")return this.click("build");
  }
  if(m==="island"||m==="sea"){
   if(k==="KeyE"||k==="KeyF"||k==="Enter")return this.click("use");
   this.world.keys[k]=true;
  }
 }
 placeAt(e){
  if(!this.ghost)return;
  this.ghost[1]=Math.round((e.offsetX*this.ratio-this.ox)/this.scale);
  this.ghost[2]=Math.round((e.offsetY*this.ratio-this.oy)/this.scale);
 }
 point(e){
  if(this.mode==="interior")return this.den.point(e,(e.offsetX*this.ratio-this.ox)/this.scale,(e.offsetY*this.ratio-this.oy)/this.scale);
  if(e.button===2){this.blur();if(this.mode==="build")this.click("cancel");return;}
  const x=(e.offsetX*this.ratio-this.ox)/this.scale,y=(e.offsetY*this.ratio-this.oy)/this.scale;
  if(this.mode==="nest"){
   if(this.tab==="eggs"&&this.a.incubating>=0)this.click(this.a.heat===100?"hatch":"warm");
   else if(this.tab==="care")this.click("care:4");
   return;
  }
  if(this.mode==="build"){
   if(this.ghost){this.placeAt(e);return this.edit(false);}
   for(let i=this.items.length-1;i>=0;i--){
    const [k,u,v]=this.items[i],w=props[k][1];
    if(abs(x-u)<w*.46&&y>=v-w*(k===6?.62:1)&&y<v+12){
     this.moving=i;this.ghost=[...this.items[i]];this.drawPanel();return;
    }
   }
   return;
  }
  if(this.mode==="hamlet")return this.farm.point(x,y);
  if(this.mode!=="island"&&this.mode!=="sea")return;
  const at=this.find(x,y,true);
  if(at&&hypot(this.p.x-at.x,this.p.y-at.y)<121)return this.use(at);
  this.target=at||{x:bound(x,67,1468),y:bound(y,this.mode==="sea"?305:370,801)};
 }
 edit(remove){
  if(!this.ghost||remove&&this.moving<0)return;
  const [id,x,y,f]=this.ghost,old=this.items.slice();
  const err=arrange(this.s,remove?-1:id,x,y,this.moving,!!f);
  if(err)return this.say(err);
  this.history.push(old);if(this.history.length>30)this.history.shift();
  this.order();motes(this,x,y-24,0);this.sound("bellStep");this.save();
  const repeat=!remove&&this.moving<0&&[10,11,12].includes(id);
  this.moving=-1;this.ghost=repeat?[id,-400,-400,f]:null;this.drawPanel();
 }
 find(x,y,mouse){
  if(this.mode==="hamlet")return this.farm.find(x,y,mouse);
  let best=null,d=mouse?120:105;
  const check=(id,name,u,v,type,o,up=50)=>{
   const dd=hypot(x-u,y-v+(mouse?up:0));
   if(dd<d){best={id,name,x:u,y:v,type,o};d=dd;}
  };
  if(this.mode==="sea"){
   for(let j=0;j<3;j++)if(!(this.home.found&1<<j))check(j,"拾取遗珠",pearls[j][0],pearls[j][1],"pearl",null,20);
   return best;
  }
  if(this.mode==="island")check(-5,"云麦牧场",this.farm.gateX,this.farm.gateY,"farmGate",null,71);
  for(const o of this.items)if([0,1,2,3,5,7,9,13,14].includes(o[0]))check(o[0],props[o[0]][0],o[1],o[2],"prop",o,props[o[0]][1]*.4);
  for(const f of this.friends)check(f.id,names[f.id],f.x,f.y,"pal",f,54);
  for(const o of this.cubs)check(o.idx,nickname(o.p),o.x,o.y,"cub",o,31);
  return best;
 }
 use(o){
  this.blur();
  if(o.type==="farmGate")return this.screen("hamlet");
  if(o.type==="farm")return this.farm.use(o.id);
  const i=o.id,h=this.home,day=day21(this.s);
  if(o.type==="pearl"){
   h.found|=1<<i;motes(this,o.x,o.y,2,28);this.sound("bellBloom");
   if(h.found===7){
    const reward=visitReward(this.s,day,"treasure");this.play(1,4);this.say(reward);
   }else this.say("拾到星潮遗珠 · 还有"+(3-h.found.toString(2).replace(/0/g,"").length)+" 颗");
   this.save();return;
  }
  if(o.type==="den")return this.den.use(i);
  if(o.type==="cub"&&i===-1){
   o.o.joy=3;if(this.mode==="interior")this.den.fox();this.say(familiar(this.s,i));this.sound("bellPet");motes(this,o.x,o.y-50,2);this.save();return;
  }
  if(o.type==="cub"){this.a.picked=i;this.screen("nest");this.tab="care";this.drawPanel();return;}
  if(o.type==="pal")return this.screen("meet");
  if(i===13)return this.click("out");
  if(i===0)return this.screen("interior");
  if(i===1)return this.screen("nest");
  if(i===2||i===9){this.say(visitReward(this.s,day,i===2?"herbs":"fruit")||"等明天再来收获吧。");this.save();return;}
  if(i===5){motes(this,o.x,o.y-40,2);this.say("锦鲤甩了甩尾巴，溅了你一身水。");return;}
  if(i===7)return this.say("风从西面来，带着一点苹果的甜味。");
  if(i===14)return this.camp();
  this.screen(i===3?"clock":"house");
 }
 play(i,index){
  this.sceneStart=this.t;this.duo={i,index,line:0,sea:index===1||index===4,both:index===2,fire:index===3};
  this.screen("moment");this.sound("bellPet");
 }
 camp(){
  this.s.cottage.offset+=timeSkip(this.s,"night");this.watch=weatherAt(this.s);
  const a=visitor(this.s,0),b=visitor(this.s,1);
  if(a||b)return this.play(a?0:1,a&&b&&!(this.home.visits&4)?2:3);
  this.screen("house");this.say("柴火噼啪作响，小家伙们也睡着了。");
 }
 next(){
  const u=this.duo,h=this.home;
  if(++u.line<3){this.sound("bellStep");this.drawPanel();return;}
  h.visits|=1<<u.index;
  if(u.index===1){
   this.s.cottage.offset+=timeSkip(this.s,"day");
   if(h.treasure!==day21(this.s)&&h.found===7)h.found=0;
   if(h.found!==7){this.p.x=662;this.p.y=516;return this.screen("sea");}
  }
  const reward=u.index===4?"遗珠归海　·　今日宝藏已领取":u.index===1?"今天的遗珠都找到了。":visitReward(this.s,day21(this.s),u.both?"interlude":u.fire?"night":"sun");
  this.screen("island");this.say(reward||"把今天的故事收进手记。");
 }
 click(id){
  const [cmd,arg]=id.split(":"),n=Number(arg),a=this.a,s=this.s,p=a.pack[a.picked];
  if(cmd==="den"&&this.mode==="interior")return this.den.click(id.slice(4));
  if(cmd==="farm"&&this.mode==="hamlet")return this.farm.click(id.slice(5));
  if(cmd==="hamlet")return this.screen("hamlet");
  if(cmd==="interior")return this.screen("interior");
  if(cmd==="back"&&this.denBack)return this.screen("interior");
  if(cmd==="out")return this.world.leaveExtra();
  if(cmd==="back"){this.offering=-1;this.p.y=max(this.p.y,370);return this.screen("island");}
  if(cmd==="next"&&this.mode==="moment")return this.next();
  if(cmd==="use"){
   const o=this.find(this.p.x,this.p.y,false);
   return o?this.use(o):this.say("走近一点再按 F，或直接点击想拜访的地方。");
  }
  if(cmd==="nest"||cmd==="meet")return this.screen(cmd);
  if(cmd==="build"){
   if(!owned(s))return this.screen("permit");
   return this.screen("build");
  }
  if(cmd==="sunrise"&&visitor(s,0)){s.cottage.offset+=timeSkip(s,"dawn");this.watch=weatherAt(s);return this.play(0,0);}
  if(cmd==="tide"&&visitor(s,1))return this.play(1,1);
  if(cmd==="camp")return this.camp();
  if(cmd==="duo"&&visitor(s,0)&&visitor(s,1)){
   s.cottage.offset+=timeSkip(s,"night");this.watch=weatherAt(s);this.play(0,2);return;
  }
  if(cmd==="time"&&n>=0&&n<4){
   s.cottage.offset+=timeSkip(s,["dawn","day","dusk","night"][n]);
   this.watch=weatherAt(s);this.screen("island");return;
  }
  if(this.mode==="build"){
   if(cmd==="pick"&&props[n]){this.moving=-1;this.ghost=[n,-400,-400,0];}
   if(cmd==="flip"&&this.ghost)this.ghost[3]^=1;
   if(cmd==="cancel"){this.ghost=null;this.moving=-1;}
   if(cmd==="remove")return this.edit(true);
   if(cmd==="undo"&&this.history.length){
    this.items=this.home.items=this.history.pop();this.ghost=null;this.moving=-1;this.save();
   }
   return this.drawPanel();
  }
  if(this.mode!=="nest")return;
  if(cmd==="tab"){
   this.tab=arg;this.resting=false;this.motion=0;this.firstParent=-1;this.offering=-1;
   if(arg==="eggs")this.selectedEgg=a.incubating>=0?a.incubating:s.frost222?.eggs?16:max(0,a.eggs.findIndex(n=>n));
  }
  if(cmd==="select"&&(n===16?s.frost222?.eggs:a.eggs[n])&&a.incubating<0)this.selectedEgg=n;
  if(cmd==="start"&&incubate(s,this.selectedEgg)){
   this.sound("bellStep");this.say("轻抚蛋壳，就能让小家伙早一点醒来。");
  }
  if(cmd==="warm"&&warmEgg(a)){motes(this,577,510,0);this.sound("bellPet");}
  if(cmd==="hatch"){
   const born=hatch(a);
   if(!born)return;
   remember(s,born,true);
   this.tab="care";this.resting=false;this.perform=5;this.motion=1.85;
   this.sound("level");motes(this,624,544,1+born.id,39);this.say("初次见面！"+nickname(born)+"　·　"+cubName(born));
  }
  if(cmd==="buy"&&n>=0&&n<=3&&Number.isInteger(n)&&a.incubating<0){
   if(s.isles.tokens<6)return this.say("云羽不够，试试在航图里追踪奇遇。");
   s.isles.tokens-=6;this.say(grantEgg(s,n,0));this.selectedEgg=n*4;
  }
  if(cmd==="cub"&&a.pack[n]){a.picked=n;this.offering=-1;this.firstParent=-1;this.resting=false;this.motion=0;this.tab="care";}
  if(cmd==="bond"&&embrace(s,a.picked)){
   this.resting=false;this.perform=7;this.motion=4;this.sound("bellPet");motes(this,515,529,p.id+1,33);this.say(gesture(p)+" · "+nickname(p));
  }
  if(cmd==="sleep"){this.resting=!this.resting;this.motion=0;this.sound("bellPet");}
  if(cmd==="care"&&p&&cares[n]&&this.motion<.9){
   this.resting=false;
   const count=p.care,level=p.stage,msg=tend(s,a.picked,n);
   if(p.care!==count){this.perform=level!==p.stage?6:n;this.motion=1.85;
    motes(this,665,520,1+p.id,level!==p.stage?35:11);this.sound(level!==p.stage?"level":"bellPet");}
   this.say(msg);
  }
  if(cmd==="ride"||cmd==="battle"){
   this.say(assign(s,a.picked,cmd));
   if(cmd==="ride"&&a.ride>=0&&this.world.heaven.d?.glide)this.world.heaven.glide();
  }
  if(cmd==="letgo")this.offering=a.picked;
  if(cmd==="keep")this.offering=-1;
  if(cmd==="send"&&this.offering===a.picked){
   if(sanctuary(a,a.picked)){this.offering=-1;this.tab="list";this.say("已送往星鲸保护区。");}
   else this.say("请先取消备鞍与出战。");
  }
  if(cmd==="parent"&&a.pack[n]?.stage>=2){
   if(this.firstParent<0)this.firstParent=n;
   else if(n===this.firstParent)this.firstParent=-1;
   else if(pair(s,this.firstParent,n)){
    this.firstParent=-1;this.selectedEgg=a.incubating;this.tab="eggs";this.say("新生命降临，继承了亲代的天赋。");
   }else this.say("需要空闲孵化室、4 枚云羽与两只成年神兽。");
  }
  this.drawPanel();this.save();
 }

 nestPanel(){
  const a=this.a,p=a.pack[a.picked],t=this.tab,s=this.s;
  const row=(list,style="")=>'<div class="tray '+style+'">'+list.join("")+'</div>';
  const meter=(name,n,goal=100)=>'<div class="metric"><span>'+name+'</span><progress value="'+n+'" max="'+goal+'"></progress><small>'+n+'/'+goal+'</small></div>';
  let u='<div class="tabs">'+["eggs","care","list","breed"].map((v,i)=>btn("tab:"+v,["孵化","照顾","伙伴","繁育"][i],v===t?"on":"",v==="care"&&!p)).join("")+'</div><div class="pane">';
  if(t==="eggs"){
   const busy=a.incubating>=0,i=busy?a.incubating:this.selectedEgg,full=a.pack.length>=maxCubs;
   if(busy||a.eggs[i]||i===16&&s.frost222?.eggs){
    u+='<h2>'+(i===16?'月冰龙':species[i>>2])+'蛋　<em>'+(i===16?'霜龙赐福':grades[i%4])+(a.lineage>=0?" · 继承"+talents[a.lineage]:"")+'</em></h2>';
    if(busy)u+='<p>在家园里等待 30 秒，或轻轻抚摸蛋壳加速。</p><div class="metric"><span>温度</span><progress value="'+a.heat+'" max="100"></progress><small class="heat">'+a.heat+'%</small></div>'+
      btn(a.heat===100?"hatch":"warm",a.heat===100?"破壳相见　F":"轻抚蛋壳　F","go wide warm",full||a.warm>0&&a.heat<100);
    else u+=row([...a.eggs,s.frost222?.eggs].map((n,k)=>n?btn("select:"+k,icon(k>>2,"egg")+(k===16?"月冰龙":grades[k%4]+" · "+species[k>>2])+" ×"+n,i===k?"on":""):""))+btn("start","放入暖巢　F","go wide",full);
   }else u+='<h2>下一段相遇</h2><p>飞往群岛，打开航图寻找四处星蛋。击退噬星天龙可得到天佑青龙蛋。</p>';
   if(full)u+='<p>家园已满，先在伙伴页选择一只送往保护区。</p>';
   u+='<h3>云羽交换　·　每枚 6 羽</h3>'+row(species.map((v,k)=>btn("buy:"+k,icon(k,"egg")+v,"",s.isles.tokens<6||busy)),"market")+'<p>云羽 '+s.isles.tokens+'　·　航图奇遇与家园相约可获得</p>';
  }else if(t==="care"&&p){
   const n=a.picked,adult=p.stage>=2;
   const skill=["传雷追击","霜牙减速","火羽溅射","甘霖回血"][p.id],gift=["援护冷却缩短","追击伤害提升","短暂无敌","回复龙息"][p.talent];
   u+='<h2>'+nickname(p)+'　<em>'+cubName(p)+' · '+growth[p.stage]+'</em></h2><p>'+grades[p.quality]+'　'+talents[p.talent]+'　'+natures[nature(p)]+'　♡ '+cares[p.mood]+'</p>'+
    '<p>'+memoryLine(s,p)+'</p>'+meter("成长",p.xp,goals[p.stage+1]||142)+meter("亲密",p.love)+meter("饱腹",p.hunger)+meter("清洁",p.clean)+
    '<div class="care">'+cares.map((v,i)=>btn("care:"+i,(i+1)+" "+v,p.last===i?"past":"",p.last===i)).join("")+btn("sleep",this.resting?"叫醒":"安睡")+'</div>';
   u+=btn("bond",gesture(p)+(p.love>=45?"　·　相伴":"　·　亲密 45 解锁"),"go wide",p.love<45);
   u+='<p>生活回忆 · '+(souvenirs.filter((v,i)=>p.keeps&1<<i).join(" ／ ")||"还没有回忆。试着抱抱它吧。")+'</p>'+btn("hamlet","带"+nickname(p)+"去牧场　›","wide");
   if(adult)u+='<p>'+skill+'　·　'+gift+'</p><div class="pair">'+btn("ride",n===a.ride?"取消备鞍":"备鞍骑乘",n===a.ride?"on":"go")+btn("battle",n===a.battle?"取消援护":"地面援护",n===a.battle?"on":"go")+'</div>';
   else u+='<p>交替照顾，成长到 68 可骑乘和援护。</p>';
   if(this.offering===n)u+='<p>送往星鲸保护区后无法找回。</p><div class="pair">'+btn("keep","留在身边","on")+btn("send","确认送走")+'</div>';
   else u+=btn("letgo","送往星鲸保护区","minor",n===a.ride||n===a.battle);
  }else{
   const pair=t==="breed";
   u+=pair?'<h2>星缘暖巢</h2><p>选择两只不同的成年伙伴，后代继承一方的种族与另一方的天赋。消耗 '+breedCost+' 云羽，双方都会留下。</p><p class="rest"></p>':'<h2>伙伴　'+a.pack.length+' / '+maxCubs+'</h2><p>点击头像切换照顾对象，备鞍与援护可以分别指定。</p>';
   if(!a.pack.length)u+=btn("tab:eggs","去孵化第一枚蛋","go wide");
   u+=row(a.pack.map((o,i)=>btn((pair?"parent:":"cub:")+i,icon(o.frost?8:o.id,"pet")+nickname(o)+'<small>'+growth[o.stage]+' · '+talents[o.talent]+'</small><small>'+cubName(o)+(a.ride===i?" 鞍":"")+(a.battle===i?" 战":"")+'</small>',i===(pair?this.firstParent:a.picked)?"on":"",pair&&o.stage<2)));
  }
  return u+'</div>';
 }
 drawPanel(){
  const m=this.mode,b=this.board,a=this.a,s=this.s,h=this.home;
  const old=this.stamp===m+this.tab?b.querySelector(".pane")?.scrollTop:0;
  this.stamp=m+this.tab;
  const title=(name,tag)=>'<div class="badge"><h2>'+name+'</h2><small>'+tag+'</small></div>';
  const strip=(x)=>'<div class="strip">'+x+'</div>';
  if(m==="hamlet")return this.farm.panel();
  if(m==="interior")return this.den.panel();
  const back=btn("back",this.denBack?"返回小屋　Esc":"返回庭院　Esc");
  let u="";
  if(m==="island"||m==="sea"){
   const sea=m==="sea";
   u=title(sea?"星潮遗珠":owned(s)?"云栖庭院":"云栖庭院 · 访客",sea?"和龙姬一起寻找 3 颗遗珠":'<span class="clock"></span>')+
    strip(sea?back:nav)+'<div class="tips">WASD 移动　Shift 加速　'+(sea?"F 拾取":"滚轮 缩放　F 互动")+'</div>'+
    btn("use","靠近后互动　F","use go");
   if(!sea&&s.frost222?.eggs)u+=btn("nest","月冰龙蛋等你孵化　›","gift");
   else if(!sea&&!a.pack.length)u+=btn("nest",a.incubating<0&&a.eggs[5]?"有颗白虎蛋在等你　›":"去看看暖巢　›","gift");
  }else if(m==="nest"){
   u=title("星蛋孵化室","云栖庭院　 /　相伴第 "+day21(s)+" 日")+'<div class="nestBox"><header><b>四灵手记</b>'+back+'</header>'+this.nestPanel()+'</div>';
  }else if(m==="build"){
   u=title("布置家园　"+this.items.length+" / 72",this.ghost?"点击放下　R 镜像　右键取消":"选取下方物件，或点岛上的设施移动")+
    strip((this.ghost?btn("flip","镜像 R")+(this.moving>=0?btn("remove","收起 Del"):"")+btn("cancel","取消"):"")+btn("undo","撤销 Z","",!this.history.length)+btn("back","完成 V","go"));
   if(!this.ghost)u+='<div class="dock">'+props.map(([v],i)=>btn("pick:"+i,icon(i)+v)).join("")+'</div>';
  }else if(m==="moment"){
   const q=this.duo;
   u='<div class="story"><h2>'+["曦羽 · 日出的约定","沧海龙姬 · 潜入沉船","海风与篝火","篝火夜话","沧海龙姬 · 花与珍珠"][q.index]+'</h2><p>'+words[q.index][q.line]+'</p>'+btn("next",q.line===2?q.index===1?"去寻宝":"回家":"继续　F","go")+'</div>';
  }else{
   const f=visitor(s,0),g=visitor(s,1);
   u='<div class="shade"><section class="visit">';
   if(m==="permit")u+='<h2>风寄来的地契</h2><p>访客可以自由走动、孵蛋和养育幼崽。到天穹王座赢下曦羽之战，送达百年信件，即可布置庭院。</p>'+btn("out","飞往群岛","go");
   if(m==="clock")u+='<h2>星轨观测台</h2><p>想看哪一刻的云海？</p>'+["日出","午后","黄昏","星夜"].map((v,i)=>btn("time:"+i,v)).join("");
   if(m==="house")u+='<h2>云栖小屋</h2><p>'+weather[this.watch.weather]+'</p>'+btn("meet","邀请伙伴")+btn("nest","看看幼崽")+btn("camp","点燃篝火");
   if(m==="meet")u+='<h2>寄往海天的信</h2><p>'+weather[this.watch.weather]+'</p>'+
    btn("sunrise",f?"与曦羽看日出　"+(h.sun===day21(s)?"已赴约":"›"):"天穹王座 · 先结识曦羽","wide",!f)+
    btn("tide",g?"和龙姬潜海寻珠　"+(h.treasure===day21(s)?"已寻回":"›"):"海底王城 · 先结识沧海龙姬","wide",!g)+
    btn("camp","篝火夜话","wide",!f&&!g)+(f&&g?btn("duo","三人相约 · 星鲸的梦","wide"):"");
   u+='<footer>'+back+'</footer></section></div>';
  }
  b.innerHTML=u;const pane=b.querySelector(".pane");if(pane&&old)pane.scrollTop=old;
  for(const el of b.querySelectorAll("canvas[data-kind]"))preview(el.getContext("2d"),el.dataset.kind,+el.dataset.id);
  this.sync();
 }
 sync(){
  const a=this.a,b=this.board,m=this.mode;
  if(m==="hamlet")return this.farm.sync();
  if(m==="interior")return this.den.sync();
  if(m==="nest"){
   const heat=b.querySelector(".heat");
   if(heat){
    const btn=b.querySelector(".warm");
    if(a.heat===100&&btn.dataset.action.endsWith(":warm"))return this.drawPanel();
    if(a.heat<100){heat.previousElementSibling.value=a.heat;heat.textContent=a.heat+"%";btn.disabled=a.warm>0;btn.textContent=a.warm?"轻抚冷却　"+(a.warm/120).toFixed(1)+"s":"轻抚蛋壳　F";}
   }
   const rest=b.querySelector(".rest");
   if(rest)rest.textContent=a.rest?"暖巢休息中　"+Math.ceil(a.rest/120)+" 秒":a.incubating>=0?"先完成暖巢中星蛋的孵化":"云羽 "+this.s.isles.tokens+"　·　"+(this.firstParent<0?"选择第一只":"选择第二只");
  }
  if(m==="sea"||m==="island"){
   const clock=b.querySelector(".clock");
   if(clock){
    const str="第 "+day21(this.s)+" 日　"+pad(hour21(this.s))+" 时　"+this.watch.weatherName;
    if(clock.textContent!==str)clock.textContent=str;
   }
   const el=b.querySelector(".use"),o=this.near=this.find(this.p.x,this.p.y,false);
   const label=o?o.name+"　F":"";
   if(el.textContent!==label)el.textContent=label;
   el.hidden=!o;
  }
 }
 step(h){
  this.t+=h;this.s.cottage.offset+=h;this.watch=weatherAt(this.s);
  nurseryStep(this.a);this.motion=max(0,this.motion-h);
  for(const o of this.pool)if(o.age>0){o.age-=h;o.x+=o.vx*h;o.y+=o.vy*h;o.vy+=128*h;}
  const p=this.p,k=this.world.keys,sea=this.mode==="sea",t=this.t;
  let u=0,v=0;
  const inside=this.mode==="interior";
  if(sea||this.mode==="island"||this.mode==="hamlet"&&!this.farm.sheet&&!this.farm.scene||inside&&!this.den.editing&&!this.den.pose&&!this.den.sheet){
   u=!!(k.KeyD||k.ArrowRight)-!!(k.KeyA||k.ArrowLeft);
   v=!!(k.KeyS||k.ArrowDown)-!!(k.KeyW||k.ArrowUp);
   if(u||v)this.target=null;
   const a=this.target;
   if(a){
    const x=a.o?.x??a.x,y=max(inside?438+max(0,200-min(x,1536-x))*.76:0,a.o?.y??a.y);
    u=x-p.x;v=y-p.y;
    if(hypot(u,v)<(a.type?72:5)){
     this.target=null;u=v=0;
     if(a.type){this.use(a);return;}
    }
   }
  }
  const d=hypot(u,v),r=d?h*(k.ShiftLeft||k.ShiftRight?362:235)/d:0,x=p.x,y=p.y;
  p.x=bound(p.x+u*r,58,1478);p.y=bound(p.y+v*r,sea?305:inside?438+max(0,200-min(p.x,1536-p.x))*.76:370,801);
  stepTravel(p,p.x-x,p.y-y,h,245,this.look.scale);this.look.face=p.face;
  this.rig.update(p,h,this.look.appearance,true,-1,false,this.watch);
  if(this.mode==="hamlet")return this.farm.after(h);
  if(inside)return this.den.after(h);
  if(sea){
   this.seer.x+=(p.x-p.face*115-this.seer.x)*(1-exp(-h*3));
   this.seer.y+=(p.y-5+sin(2*t)*11-this.seer.y)*(1-exp(-h*4));
   return;
  }
  if(this.mode!=="island")return;
  for(const f of this.friends){
   const dx=881+f.id*201+118*sin(t*.29+f.id)-f.x,dy=548+f.id*88+43*sin(t*.61+f.id*2)-f.y;
   const near=hypot(p.x-f.x,p.y-f.y)<117,j=near?0:min(h*2,62*h/max(1,hypot(dx,dy)));
   if(near)f.face=p.x>f.x?1:-1;
   else if(abs(dx)>4)f.face=dx>0?1:-1;
   f.x+=dx*j;f.y+=dy*j;f.stride=near?0:f.stride+hypot(dx,dy)*j*.101;
  }
  for(let i=0;i<this.cubs.length;i++)stepCub(this,this.cubs[i],i,h,false);
 }
 tick(dt){
  this.acc+=min(dt,MAX_FRAME_DT);
  while(this.acc>=FIXED_DT){this.acc-=FIXED_DT;this.step(FIXED_DT);}
  if(this.t>=this.check){
   this.check=this.t+.12;this.sync();
   if(this.t>=this.until)this.note.hidden=true;
   if(this.t-this.saveTime>4)this.save();
  }
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!(W&&H))return;
  const ratio=this.ratio=min(1.5,devicePixelRatio||1,2400/W);
  if(v.width!==Math.round(W*ratio)||v.height!==Math.round(H*ratio)){
   v.width=Math.round(W*ratio);v.height=Math.round(H*ratio);
  }
  this.zoom+=(this.lens-this.zoom)*(1-exp(-dt*11));
  const sw=v.width/1536,sh=v.height/864,sc=this.scale=min(sw,sh)*this.zoom;
  this.cx+=(this.p.x-this.cx)*(1-exp(-dt*8));this.cy+=(this.p.y-92-this.cy)*(1-exp(-dt*8));
  this.ox=sc<=sw?(v.width-sc*1536)*.5:bound(v.width*.5-sc*this.cx,v.width-sc*1536,0);
  this.oy=sc<=sh?(v.height-sc*864)*.5:bound(v.height*.5-sc*this.cy,v.height-sc*864,0);
  paintEden(this);
 }
}
