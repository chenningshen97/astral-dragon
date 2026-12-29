import {prepareLife,drawLife} from "./lifeArt.js";
import {drawProp} from "./estateAtlas.js";
import {drawCrop,prepareHarvest} from "./harvest.js";
import {SEASONS21,day21,hour21,season21,stamp21} from "./calendar21.js";
import {skyTime} from "./weather.js";
import {motes} from "./edenArt221.js";
import {showCub} from "./denArt222.js";
import {natures,nature,cubActor,stepCub} from "./den222.js";
import {nickname} from "./nursery221.js";
import {anniversary,remember} from "./wildState230.js";
import {birthdayText,birthdays,pulse,petOf,canInvite,growLabel,rank,special,price,cropStage,
 fieldNames,rareNames,herdNames,guests,renovations,recipes,goods,
 cultivate,herdAction,rebuild,cook,picnic,sell,ship,provisions,pantryNames} from "./hamletState230.js";
const {min,max,abs,sin,cos,exp,hypot,PI}=Math;
const button=(id,name,state="",disabled=false)=>'<button data-action="road:extra:farm:'+id+'" class="'+state+'"'+(disabled?' disabled':'')+'>'+name+'</button>';
const icon=(id,sheet="pasture230")=>'<i class="wheatIcon" style="background-image:url(./art/'+sheet+'.webp);background-position:'+((id%4)*100/3)+'% '+(Math.floor(id/4)*100/3)+'%"></i>';
const fruit=[0,4,8,15];
const snap=i=>i<4?icon(fruit[i],"crops21"):i<7?icon((i-4)*4+3):i<11?icon(fruit[i-7],"crops21"):icon(15);
const row=(i,label,text,action="")=>'<div class="wheatLine">'+i+'<div><b>'+label+'</b><small>'+text+'</small></div>'+action+'</div>';
const date=s=>stamp21(s)+" · "+hour21(s)+" 时";
const clock=s=>date(s)+"　"+s.coins+" 金币";
const notes=[
 ["你把小勺子放在右边了……我只好用尾巴扶着碗啦。","厨房窗外那串小小的脚印，是我昨天来替你试路的。","云海涨起来的时候，我就趴在这儿，等你家的灯一盏盏亮。"],
 ["我带了山尖上第一缕晨光，正好借它化开杯里的冰。","我偷偷数过篱笆上的蝴蝶。每次扇动翅膀，都像你说的那个和声。","从前总忙着叫醒所有人。明天，我也想在这里睡个懒觉。"],
 ["原来在天上喝汤，勺子里也能看见海。","上次带走的种子发芽了。你看，根须像不像一只小水母？","海底那条通往宫殿的小路，如今开满了你送我的花。"]
];
const wishes=["我许了一个很大很大的愿，得用两只耳朵才能装下。","今天的蜡烛让我自己吹吧。我已经学会把风放轻了。","第一次在水面上吹蜡烛。火灭了，星星还在。"];
const buildings=["动物小屋","花畔茶桌","云麦小铺","回云栖庭院"];
const work=[[229,419,60],[1141,661,73],[1376,480,93],[781,370,40]];
const soilX=i=>132+162*i,soilY=712;
const early=["berry","melon","pumpkin","carrot"];
const heights=[104,117,90], hues=["hue-rotate(320deg) saturate(.76) brightness(1.24)","hue-rotate(84deg) brightness(1.12)","hue-rotate(168deg) brightness(1.21)","hue-rotate(119deg) brightness(1.18)"];
const petTales=["偷偷把尾巴搭在你脚边。","把空碟子推过来，讨第二份。","只肯尝一小口，却把碟子舔得发亮。","趁你没看见，拿果酱画了一朵花。","从桌布底下探出脑袋，终于坐到了你身边。"];
const mat=[[251,273],[264,201],[267,177],[243,225],[277,276],[282,227],[282,189],[180,266],[230,264],[255,219],[233,195],[282,249],[287,235],[289,294],[301,296],[292,299]];
const rects=[[39,25],[340,71],[648,87],[975,61],[22,327],[328,363],[638,381],[1007,333],[50,634],[341,637],[657,669],[957,643],[17,978],[319,930],[633,925],[945,926]];
function sprite(c,img,n,x,y,width,turn=1,tilt=0,stretch=1){
 const o=rects[n],d=mat[n],h=width*d[1]/d[0]*stretch;
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(turn,1);
 c.drawImage(img,o[0],o[1],d[0],d[1],-width*.5,-h,width,h);c.restore();
}
function cell(c,img,n,cols,x,y,w,r=0){
 const z=img.width/cols;
 c.save();c.translate(x,y);c.rotate(r);c.drawImage(img,n%cols*z,Math.floor(n/cols)*z,z,z,-w*.5,-w,w,w);c.restore();
}
export class Hamlet{
 constructor(w){
  this.w=w;this.s=w.s;this.a=w.s.hamlet230;
  this.gateX=796;this.gateY=433;
  this.animals=herdNames.map((_,i)=>({x:480+i*245,y:494+i*9,face:1,pace:0,speed:0,until:0}));
  this.props=work.map(([x,y],id)=>({x,y,id}));
  this.plots=fieldNames.map((_,i)=>({x:soilX(i),y:soilY,id:4+i}));
 }
 gate(c,sign,shadow){
  const w=this.w,x=this.gateX,y=this.gateY;
  if(!w.assets.pasture230)return;
  shadow(c,x,y,147);
  if(abs(w.p.x-x)<72&&w.p.y<y)c.globalAlpha=.42;
  sprite(c,w.assets.pasture230,13,x,y,132);c.globalAlpha=1;
  if(!w.clean)sign(c,x,y-153,"云麦牧场",w.near?.type==="farmGate");
 }
 enter(){
  const w=this.w,p=petOf(this.s);
  this.sheet="";this.scene=null;this.sale=-20;this.dish=0;this.pet=0;
  this.calendar=day21(this.s);
  prepareLife("estate");prepareHarvest();
  this.rare??=hues.map((tone,i)=>{
   const cv=document.createElement("canvas");cv.width=cv.height=170;const c=cv.getContext("2d");
   c.filter=tone;cell(c,w.assets.crops21,fruit[i],4,85,169,168);return cv;
  });
  w.p.x=777;w.p.y=600;w.look.scale=1.12;w.cubs=p?[cubActor(p,w.a.picked,871,642)]:[];
  w.near=null;
 }
 leave(){
  const w=this.w;w.p.x=this.gateX;w.p.y=this.gateY+82;w.screen("island");
 }
 key(k){
  if(this.scene){
   if(["Escape","KeyF","Space","Enter","KeyE"].includes(k))this.next(k==="Escape");
   return;
  }
  if(k==="Escape")return this.sheet?this.click("close"):this.leave();
  if(this.sheet)return;
  if(k==="KeyP")return this.leave();
  if(k==="KeyB")return this.click("book");
  if(/^Digit[1-4]$/.test(k))return this.click("seed:"+(Number(k.slice(-1))-1));
  if(k==="KeyQ")return this.click("seed:"+((this.a.seed+1)%4));
  if(k==="KeyE"||k==="KeyF"||k==="Enter")return this.w.click("use");
  this.w.world.keys[k]=true;
 }
 find(x,y,mouse){
  let pick=null,d=mouse?99:109;
  const test=(o,id,dy)=>{
   const top=mouse&&id<4?work[id][1]-[280,467,249,284][id]:0;
   const lift=mouse?(top?max(0,min(top,o.y-y)):dy):0;
   const r=hypot(x-o.x,y-o.y+lift);
   if(r<d){pick={x:o.x,y:o.y,id,type:"farm",o};d=r;}
  };
  for(const o of this.props)test(o,o.id,work[o.id][2]);
  for(const o of this.plots)test(o,o.id,37);
  for(let i=0;i<3;i++)if(this.a.flock[i].home)test(this.animals[i],i+8,42);
  if(pick)pick.name=pick.id<4?buildings[pick.id]:pick.id<8?growLabel(this.s,pick.id-4):"照顾"+herdNames[pick.id-8];
  return pick;
 }
 point(x,y){
  const w=this.w;
  if(this.scene)return this.next();
  if(this.sheet)return;
  const target=this.find(x,y,true);
  if(target&&hypot(w.p.x-target.x,w.p.y-target.y)<121)return w.use(target);
  w.target=target||{x:max(60,min(x,1475)),y:max(371,min(800,y))};
 }
 use(id){
  const w=this.w;
  if(this.scene||this.sheet)return;
  if(id===3)return this.leave();
  if(id>=4&&id<=7){
   const i=id-4,before=this.a.crops[i],msg=cultivate(this.s,i);
   w.say(msg);motes(w,soilX(i),soilY-42,before?1:0,11);
   w.sound(before&&!this.a.crops[i]?"bellBloom":"bellStep");w.save();return;
  }
  if(id===1)this.dish=max(0,recipes.findIndex((_,i)=>this.a.stock[i+11]));
  if(id>=8)this.pet=id-8;
  this.sheet=id===1?"kitchen":id===2?"shop":"pet";
  this.panel();
 }
 next(skip=false){
  const w=this.w,v=this.scene;
  if(!v)return;
  if(skip||++v.page>=v.lines.length){w.zoom=w.lens=1;this.scene=null;w.say(v.message);}
  else w.sound("bellStep");
  this.panel();
 }
 click(action){
  const [cmd,val]=action.split(":"),i=+val,s=this.s,w=this.w,a=this.a;
  if(cmd==="next")return this.next();
  if(this.scene)return;
  if(cmd==="return")return this.leave();
  if(cmd==="use")return w.click("use");
  let message="";
  if(cmd==="close")this.sheet="";
  if(cmd==="seed"&&fieldNames[i])a.seed=i;
  if((cmd==="freight"&&this.sheet==="book")||cmd==="book"||cmd==="pet"||cmd==="kitchen"||cmd==="shop"||cmd==="build"){
   w.blur();this.sheet=cmd;
  }
  if(this.sheet==="freight"&&(cmd==="takeIn"||cmd==="sendOut"))message=ship(s,i,cmd==="takeIn");
  if(this.sheet==="pet"){
   if(cmd==="pick"&&a.flock[i])this.pet=i;
   if(["feed","take","adopt","petting"].includes(cmd)){
    message=herdAction(s,this.pet,cmd==="petting"?"pet":cmd);
    if(message){
     const o=this.animals[this.pet];o.until=w.t+2.4;
     motes(w,o.x,o.y-73,cmd==="petting"?3:0,17);
     if(cmd!=="adopt")this.sheet="";
    }
   }
  }
  if(this.sheet==="build"&&cmd==="raise"){
   message=rebuild(s,i);
   if(message){this.sheet="";motes(w,200,358,0,28);}
  }
  if(this.sheet==="kitchen"){
   if(cmd==="plate"&&recipes[i])this.dish=i;
   if(cmd==="cook"){message=cook(s,i);if(message)this.dish=i;}
   if(cmd==="invite"){
    message=picnic(s,i,this.dish);
    if(message){
     const p=petOf(s),lines=[notes[i][min(2,Math.floor(a.friends[i].love/25))]];
     if(pulse(s,i))lines.push(wishes[i]);
     if(p)lines.push(nickname(p)+petTales[nature(p)]);
     lines.push(message);
     this.scene={id:i,lines,page:0,message,start:w.t,cake:pulse(s,i)||p?.party===day21(s)};this.sheet="";
     w.lens=w.lite?1:1.52;w.note.hidden=true;w.until=0;
     w.p.x=1024;w.p.y=587;w.p.face=w.look.face=1;
     if(w.cubs.length)w.cubs[0].joy=3;
     motes(w,1141,537,0,25);message="";w.sound("bellBloom");
    }
   }
  }
  if(this.sheet==="shop"&&cmd==="sell"){
   message=sell(s,i);
   if(message){this.sale=w.t;motes(w,1320,418,0,19);}
  }
  if(message){w.say(message);w.sound(cmd==="petting"?"bellPet":"bellBloom");}
  this.panel();w.save();
 }
 panel(){
  const w=this.w,a=this.a,b=w.board,s=this.s,open=this.sheet;
  this.calendar=day21(s);
  if(this.scene){
   const v=this.scene;
   b.innerHTML='<div class="story"><h2>花畔茶会　·　'+guests[v.id]+'</h2><p>'+v.lines[v.page]+'</p>'+button("next",v.page===v.lines.length-1?"散席　F":"继续　F","go")+'</div>';
   return;
  }
  if(!open){
   b.innerHTML='<div class="badge"><h2>云麦牧场</h2><small class="farmClock">'+clock(s)+'</small></div><div class="strip">'+
    button("book","牧场手记　B")+button("return","回庭院　Esc")+'</div><div class="tips">WASD 移动　·　F 互动　·　点击前往</div>'+
    '<div class="seeds230">'+fieldNames.map((name,i)=>button("seed:"+i,icon(fruit[i],"crops21")+(i+1)+" "+name+(i===season21(s)?" ✦":""),a.seed===i?"on":"")).join("")+'</div>'+
    button("use","互动　F","use go");
   this.sync();return;
  }
  const keep=this.lastSheet===open?b.querySelector(".wheatBody")?.scrollTop:0;
  this.lastSheet=open;
  const title={freight:"云间货篮",book:"牧场手记",build:"改建家园",pet:"动物小屋",shop:"云麦小铺",kitchen:"花畔茶桌"};
  let u="";
  if(open==="freight"){
   u+='<p>谷地食材罐与云麦牧场之间可免费调运食材，每次一份。</p>';
   u+=provisions.map((key,i)=>{
    const n=s.cottage.pantry[key]||0;
    return row(snap(i),goods[i]+" ×"+a.stock[i],"谷地 · "+pantryNames[i]+" ×"+n,
      button("sendOut:"+i,"送往谷地","",!a.stock[i]||n>=999)+button("takeIn:"+i,"收来","",!n||a.stock[i]>=999));
   }).join("")+button("book","返回手记","wide");
  }
  if(open==="book"){
   const p=petOf(s);
   u+='<h3>云上的第一天</h3><p>点击田垄播种，再浇一次水。数字 1 – 4 换种，带 ✦ 的应季作物浇透后额外长出珍品。下雨时不用浇水。</p><p>给绵绵喂草，用羊毛翻新家园。在茶桌用赠送的草莓和西瓜做第一罐果酱，邀请柚灯来吃，或去小铺卖给客人。</p>';
   u+=button("freight","云间货篮　·　与谷地互送食材　›","wide");
   if(p)u+=row(icon(15),nickname(p)+" · "+natures[nature(p)],anniversary(s,remember(s,p))?"今天是纪念日，带它一起参加茶会吧。":"每次参加茶会都会增加亲密和饱腹。");
   u+='<h3>四季收藏　·　'+rareNames.filter((_,i)=>a.album&1<<i).length+' / 4</h3>';
   u+=rareNames.map((v,i)=>row(snap(i+7),SEASONS21[i]+"　"+v,"种下"+fieldNames[i]+"并浇水",a.album&1<<i?"✦ 珍藏":"待发现")).join("");
   u+='<h3>生日簿</h3>'+guests.map((v,i)=>row(icon(15),v+"　"+birthdayText(birthdays[i]),"喜欢"+goods[i+11]+" · 一起吹过 "+a.friends[i].cakes+" 次蜡烛",pulse(s,i)?"今日生日":"♡ "+a.friends[i].love)).join("");
   u+='<h3>储物篮</h3>'+this.stock(false);
  }
  if(open==="pet"||open==="build"){
   u+='<div class="wheatTabs">'+button("pet","照顾动物",open==="pet"?"on":"")+button("build","翻新牧场",open==="build"?"on":"")+'</div>';
   if(open==="pet"){
    const i=this.pet,o=a.flock[i];
    u+='<div class="wheatTabs">'+herdNames.map((v,j)=>button("pick:"+j,icon(4*j)+v,i===j?"on":"")).join("")+'</div>';
    u+=row(icon(i*4+3),herdNames[i]+"　♡ "+o.love,["爱听风铃，雨天喜欢躲在屋檐下。","走路总慢半拍，最爱蹭蹭。","活泼的小菜农，一跳就跳得老高。"][i]);
    u+='<p>喂草后带来'+goods[4+i]+" · 好感满 40 时双份。干草免费，每天可以摸摸一次。</p>";
    u+=!o.home?button("adopt","领养　·　60 金币","go wide",s.coins<60):
     button("petting",o.pet===this.calendar?"今天摸过啦":"摸摸　♡ +12","wide",o.pet===this.calendar)+
     button(!o.due?"feed":"take",!o.due?"喂干草":"收取"+goods[i+4],"go wide batch230",o.due>skyTime(s));
   }else{
    u+='<p>每次改建需要 85 金币和 1 份柔毛，现有 '+a.stock[4]+' 份柔毛。</p>';
    u+=renovations.map((v,i)=>row(icon([13,5,10][i],i?"crops21":"pasture230"),v,["动物产出缩至 18 秒","作物生长用时减少 28%","所有商品售价 +4"][i],a.built&1<<i?"已落成":button("raise:"+i,"动工","go",s.coins<85||!a.stock[4]))).join("");
   }
  }
  if(open==="kitchen"){
   u+='<p>用收成烹制茶点，选好一道后就可以发邀请啦。每人每天赴约一次，生日当天有特别回礼。</p>';
   u+=recipes.map((r,i)=>row(snap(i+11),goods[11+i]+" ×"+a.stock[i+11],r.map(j=>goods[j]+" "+a.stock[j]+"/1").join(" · "),button("cook:"+i,"烹制","",r.some(j=>!a.stock[j])))).join("");
   u+='<h3>选一道招待伙伴</h3><div class="wheatTabs">'+recipes.map((_,i)=>button("plate:"+i,goods[11+i],this.dish===i?"on":"",!a.stock[i+11])).join("")+'</div>';
   u+=guests.map((v,i)=>{
    const f=a.friends[i],lock=!canInvite(s,i),met=f.date===this.calendar;
    return row(icon(15),v+"　♡ "+f.love,(pulse(s,i)?"今日生日　":"")+"喜欢"+goods[i+11],button("invite:"+i,lock?"待结识":met?"已赴约":"邀请","go",lock||met||!a.stock[this.dish+11]));
   }).join("");
  }
  if(open==="shop"){
   u+='<h3>小铺 '+("✦".repeat(rank(a)))+'　·　售出 '+a.sales+' 件</h3><p>每升一星，商品单价 +2。'+(rank(a)===4?"满星小铺":("累计卖出 "+[0,3,8,18][rank(a)]+" 件升星"))+'</p>';
   u+=row(icon(14),"今日订单 · "+goods[special(s)],a.bonus===this.calendar?"客人已经拿到茶点了。":"今日首件额外 +30 金币，已计入标价。");
   u+=this.stock(true);
  }
  b.innerHTML='<div class="shade"><section class="wheatBox"><header>'+title[open]+button("close","返回　Esc")+'</header><small class="farmClock">'+clock(s)+'</small><div class="wheatBody">'+u+'</div></section></div>';
  if(keep)b.querySelector(".wheatBody").scrollTop=keep;
  this.sync();
 }
 stock(trade){
  return this.a.stock.map((n,i)=>n?row(snap(i),goods[i]+" ×"+n,i<4?"菜园":i<7?"牧场":i<11?"四季珍品":"料理",trade?button("sell:"+i,"卖出　+"+price(this.s,i),"go"):""):"").join("")||"<p>篮子空空，去收些蔬果吧。</p>";
 }
 sync(){
  const w=this.w,s=this.s,b=w.board;
  if(this.scene)return;
  if(this.calendar!==day21(s))return this.panel();
  const time=b.querySelector(".farmClock");
  if(time&&time.textContent!==clock(s))time.textContent=clock(s);
  if(this.sheet){
   const el=b.querySelector(".batch230"),o=this.a.flock[this.pet];
   if(el&&o.due){
    const left=Math.ceil(o.due-skyTime(s));
    el.disabled=left>0;el.textContent=left>0?"正在准备 · "+left+" 秒":"收取"+goods[this.pet+4];
   }
   return;
  }
  const at=w.near=this.find(w.p.x,w.p.y,false),el=b.querySelector(".use");
  if(el){const label=at?at.name+"　F":"";el.hidden=!at;if(el.textContent!==label)el.textContent=label;}
 }

 after(h){
  const w=this.w,t=w.t,p=w.p;
  if(w.cubs.length){
   const cub=w.cubs[0];
   stepCub(w,cub,0,h,false);
   if(this.scene){
    const x=1007+sin(t*2)*9,y=655+sin(t)*8;
    cub.x+=(x-cub.x)*(1-exp(-h*6));cub.y+=(y-cub.y)*(1-exp(-h*6));
    cub.act=nature(cub.p)===1?"snack":"greet";cub.face=1;cub.run=cub.sleep=false;
   }
  }
  for(let i=0;i<3;i++){
   const o=this.animals[i],a=this.a.flock[i];
   if(!a.home)continue;
   const near=hypot(p.x-o.x,p.y-o.y)<120,rest=w.watch.night&&t>o.until&&!near,
    storm=w.watch.weather==="storm",eat=a.due>skyTime(this.s)+(this.a.built&1?13:25);
   const goal=t*.45+i*2.61,dormant=rest||storm,stop=near||t<o.until||w.target?.o===o;
   const x=dormant?363+142*i:460+217*i+114*cos(goal),y=dormant?464+24*(i%2):473+49*sin(goal*1.49)+14*i;
   const dx=x-o.x,dy=y-o.y,r=hypot(dx,dy);
   const pause=(sin(goal*2+i)>-.23)&&!dormant;
   const pace=stop||eat||r<2||pause?0:min(67+26*i,r*2.6);
   o.speed+=(pace-o.speed)*(1-exp(-h*13));
   if(abs(dx)>12&&!stop)o.face=Math.sign(dx);
   if(near&&abs(p.x-o.x)>16)o.face=Math.sign(p.x-o.x);
   const stride=min(h*o.speed,r);
   o.x+=stride*dx/max(r,1);o.y+=stride*dy/max(r,1);o.pace+=stride*.092;
   o.pose=rest&&o.speed<3?2:eat||!near&&i<2&&cos(goal*2)>.66?1:0;
  }
 }
 weather(c,gleam){
  const w=this.w,t=w.t,rain=w.watch.weather==="rain"||w.watch.weather==="storm",snow=w.watch.weather==="snow";
  c.save();
  if(rain){
   c.strokeStyle="#e5fbff7f";c.lineWidth=1.25;c.beginPath();
   for(let i=0;i<88;i++){
    const y=(i*791+t*(445+37*(i%3)))%915-15,x=((i*574)%1645)-y*.12;
    c.moveTo(x,y);c.lineTo(x-2,y+15);
   }
   c.stroke();
  }else{
   const season=snow?3:season21(this.s);
   c.fillStyle=season===3?"#f4fdfff5":season===2?"#e8962fcc":season===1?"#fff99fd4":"#ffd1decc";
   for(let j=0;j<26;j++){
    const x=(611*j+28*t+54*sin(t+j))%1600-23,y=(177*j+34*t+j*2)%870;
    if(season===1)gleam(c,x,y,3+sin(j+2*t));
    else{c.beginPath();c.ellipse(x,y,season===3?2.5:5,2.5,sin(t*1.5+j)*2,0,2*PI);c.fill();}
   }
  }
  c.restore();
 }
 draw(c,b,still,gl,shadow,sign,night,gleam){
  const w=this.w,t=w.t,p=w.p,a=this.a,art=w.assets,img=art.pasture230,
   now=skyTime(this.s),phase=w.watch.phase,fx=!w.lite,hot=w.near?.id;
  c.drawImage(art.hamlet230,0,0,1536,864);
  night(c,w,phase);
  if(phase==="night"){
   gl(c,260,266,172);gl(c,1396,248,165);gl(c,1140,546,118);
  }
  // Decorative beds are fixed to the soil. The player passes in front of the
  // shed, but behind mature flowers, livestock and furniture when further up.
  for(let j=0;j<10;j++){
   const x=465+j*72;
   still(c,b.decor[10],x,374+8*sin(j),41+8*sin(j*31),.027*sin(t*1.8+j));
  }
  if(a.built&4){
   for(let i=0;i<2;i++)still(c,b.decor[9],486+i*541,394,185,.021*sin(t+i));
  }
  if(a.built&1)for(let i=0;i<2;i++)sprite(c,img,13,642+i*274,374,119);
  if(a.built&2){shadow(c,1379,738,248);still(c,b.decor[5],1379,748,120);}
  sprite(c,img,12,199,437,140);
  drawProp(c,"bush",87,475,114);
  drawProp(c,"scarecrow",71,629,89);
  drawProp(c,"basket",683,779,81);
  if(!a.flock[1].home)drawProp(c,"can",287,452,80);
  for(let i=0;i<4;i++){
   shadow(c,soilX(i),soilY+8,167);
   drawProp(c,"bed",soilX(i),soilY+37,161);
  }
  const scene=this.scene;
  if(scene){
   const x=1241,delta=min(1,(t-scene.start)*1.8),rise=sin(delta*PI),y=591-19*rise;
   shadow(c,x,y,115);
   if(!scene.id)drawLife(c,"fox",x,y,102+sin(t*3)*2,true);
   else still(c,b.pals[scene.id],x,y,151+sin(t*3)*2,.02*sin(t*3),-1);
  }
  const buyer=t-this.sale;
  if(buyer<6){
   const x=1240-48*max(0,buyer-2),y=431+max(0,buyer-1)*13;
   c.globalAlpha=min(1,6-buyer);shadow(c,x,y,84);
   cell(c,art.friends21,3,3,x,y-5*abs(sin(buyer*7)),99,.04*sin(buyer*7));
   c.globalAlpha=1;
  }
  for(let pass=0;pass<2;pass++){
   const front=pass===1;
   if(front===(480>p.y)){
    const x=1376;
    shadow(c,x,480,235);
    c.globalAlpha=front&&abs(p.x-x)<110?.45:1;sprite(c,img,14,x,480,208);
    for(let j=0;j<rank(a);j++){c.fillStyle="#fff5b3";gleam(c,x-12*(rank(a)-1)+j*24,317,8);}
    c.globalAlpha=1;
   }
   if(front===(soilY>p.y))for(let i=0;i<4;i++){
    const o=a.crops[i],x=soilX(i),y=soilY;
    if(!o){
     c.fillStyle=hot===i+4?"#fff9c4":"#ffdfac";gleam(c,x,y-9,10+2*sin(t*3+i));
     continue;
    }
    const stage=cropStage(a,o,now),rare=o.water&&o.id===o.season;
    c.globalAlpha=front&&abs(p.x-x)<78&&y-p.y<115?.42:1;
    if(stage<3)drawCrop(c,early[o.id],stage,x,y-3,105,t,w.lite);
    else if(rare){
     gl(c,x,y-58,84,2);still(c,this.rare[o.id],x,y,130,.016*sin(t*2+i));
     c.fillStyle="#fff6ca";
     for(let j=0;j<6;j++)gleam(c,x+54*sin(j*4),y-58-53*cos(j*4),4+3*sin(t*3+j));
    }else cell(c,art.crops21,fruit[o.id],4,x,y,112,.017*sin(t*2+i));
    if(o.water&&stage<3){
     gl(c,x,y-10,34,2);
     c.fillStyle="#c0fcff";gleam(c,x+27,y-9,6);
    }
    c.globalAlpha=1;
   }
   for(let i=0;i<3;i++){
    const o=this.animals[i],beast=a.flock[i];if(!beast.home||front!==(o.y>p.y))continue;
    const bounce=fx?abs(sin(o.pace))*min(1,o.speed/34):0,
     hop=(i===2?24:6)*bounce,pet=fx&&t<o.until?sin((o.until-t)*PI/2.4):0,
     pose=o.pose===2?2:o.pose||i===2&&bounce>.4?1:0;
    shadow(c,o.x,o.y,heights[i]*(1.13-.15*bounce));
    const q=i*4+pose;
    const width=heights[i]*(pose?1.24:1);
    const breath=fx?1+.023*sin(t*(pose?4:2)+i)+.035*pet:1;
    sprite(c,img,q,o.x,o.y-hop-11*pet,width,o.face,(fx?.042*sin(o.pace)*bounce+.023*sin(t*2+i):0)*o.face,breath);
    if(beast.due&&beast.due<=now)sprite(c,img,i*4+3,o.x,o.y-heights[i]-15+sin(t*3)*3,34);
    else if(pet){c.fillStyle="#fc7d89";c.font="bold 29px system-ui";c.textAlign="center";c.fillText("♥",o.x,o.y-heights[i]-13-36*pet);}
   }
   if(front===(661>p.y)){
    shadow(c,1141,655,157);
    c.globalAlpha=!scene&&front&&abs(p.x-1141)<110&&661-p.y<188?.46:1;
    sprite(c,img,15,1141,661,169);
    if(scene?.cake){
     const age=t-scene.start;
     for(let j=-1;j<=1;j++){
      const cx=1181+j*9,cy=533+abs(j)*3;
      c.fillStyle=j?"#79a0ea":"#e8847a";c.fillRect(cx-1.8,cy,3.6,14);
      if(scene.page<2){
       const k=2.7+.5*sin(12*age+j);gl(c,cx,cy,20);
       c.fillStyle="#fff9c5";c.beginPath();c.ellipse(cx,cy-4,k,5.2,.22*sin(j+age*8),0,PI*2);c.fill();
      }
     }
    }
    c.globalAlpha=1;
   }
   const cub=w.cubs[0];
   if(cub&&front===(cub.y>p.y))showCub(c,w,cub);
   if(!front)w.rig.draw(c,p.x,p.y,w.look);
  }
  if(fx&&!scene)this.weather(c,gleam);
  if(w.clean||scene)return;
  sign(c,222,280,"动物小屋",hot===0);
  sign(c,782,284,"云栖庭院",hot===3);
  sign(c,1375,249,"云麦小铺",hot===2);
  sign(c,1141,467,"花畔茶桌",hot===1);
  if(!a.crops.some(Boolean))sign(c,371,590,"点击播种　·　四季菜圃",false);
  for(let i=0;i<4;i++){
   const o=a.crops[i];
   if(!o)continue;
   const old=cropStage(a,o,now);
   if(hot!==4+i&&(old===3||!o.water))sign(c,soilX(i),soilY-142,old===3?"可收获":"浇水",old===3);
  }
  if(w.target){
   c.strokeStyle="#fff9ad";c.lineWidth=2;c.beginPath();c.ellipse(w.target.x,w.target.y,23+3*sin(t*5),9,0,0,2*PI);c.stroke();
  }
 }
}
