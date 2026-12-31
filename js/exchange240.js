import {specialties,clinicTales,innTales,canTrade,openAt,fare,purchase,order,lot,serve,onDuty,tale,restorative,offer} from "./exchangeState240.js";
import {box,label,colors} from "./manorArt240.js";
import {zones} from "./book240.js";
const {PI,sin,cos,abs,min,max}=Math;
const {ink,gold,mist,silk}=colors;
const titles={shop:"樱灯铺",inn:"灯下旅馆",vet:"灵兽医院",festival:"星辰灯会"};
const tabs={shop:["买特产","送货单","月台帮工"],inn:["夜宿来客"],vet:["诊所记事","神兽调养"],festival:["彩灯工坊"]};
const guides={
 shop:["从货架选一件带走吧，足迹越远，运费越低。","把两样特产装进同一趟列车，送往下一站。","记住车厢上的图案，再按次序装货。没有计时限制。"],
 inn:["他们带来的故事，值得留一盏灯听完。"],
 vet:["这些小家伙需要一点陪伴。你愿意帮忙吗？","用翡翠巨森的萤露叶调制一盏温茶。"],
 festival:["将一件特产折成灯，挂在古城车站的屋檐下。"]
};
const names=["听澜","照雪","绯翎","沉砚","拾光"];
const palette=["#ff98a4","#97e590","#ff9349","#75e3eb","#ffd76f","#a999ff"];
const knots=["描金","合灯","点芯"];
const accepted=new Set(["KeyF","KeyE","Space","Enter"]);
const point=(c,x,y,r,fill)=>{
 c.fillStyle=fill;c.beginPath();c.moveTo(x-r,y);
 c.quadraticCurveTo(x,y,x,y-r);c.quadraticCurveTo(x,y,x+r,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.fill();
};
function sprite(c,a,key,i,n,m,x,y,h){
 const s=a.img(key);if(!s?.width)return;
 const dx=s.width/n,dy=s.height/m,w=h*dx/dy;
 c.drawImage(s,(i%n)*dx+1,Math.floor(i/n)*dy+1,dx-2,dy-2,x-w/2,y-h,w,h);
}
function emblem(c,a,i,x,y,h){
 sprite(c,a,"denGifts222",specialties[i][2],4,4,x,y+h*.5,h);
}
function lantern(c,api,i,x,y,k,t){
 c.save();c.translate(x,y);c.scale(k,k);
 c.rotate(api.lite?0:.056*sin(t*1.8+i*11));
 c.fillStyle="#a26c3b";c.fillRect(-1,-2,2,84);
 c.strokeStyle=gold;c.lineWidth=1.6;c.beginPath();
 c.moveTo(0,69);c.lineTo(5,76);c.lineTo(0,82);c.lineTo(-5,76);c.closePath();c.stroke();
 c.beginPath();c.ellipse(0,76,2.2,3,0,0,PI*2);c.fillStyle=palette[i];c.fill();
 for(let j=-2;j<=2;j++){
  c.strokeStyle=j%2===0?palette[i]:"#ffdd91";
  const x=api.lite?0:3*sin(t*1.7+i*3);
  c.beginPath();c.moveTo(j,81);c.quadraticCurveTo(j*1.6+x,86,j*1.9+x,94-abs(j));c.stroke();
 }
 if(api.glow&&!api.lite){
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=.65;
  c.drawImage(api.glow,-66,-24,132,132);c.restore();
 }
 const radius=i%2?26:32;
 c.lineWidth=2.2;c.fillStyle=palette[i];c.strokeStyle=gold;
 c.beginPath();c.ellipse(0,39,radius,30,0,0,PI*2);c.fill();c.stroke();
 for(let j=-1;j<=1;j+=2){
  c.beginPath();c.moveTo(j*4,12);c.bezierCurveTo(j*radius,13,j*radius,65,j*4,66);
  c.lineWidth=1.3;c.strokeStyle="#fff2bd";c.stroke();
  c.beginPath();c.moveTo(j*14,13);c.bezierCurveTo(j*radius*1.15,19,j*radius*1.15,60,j*14,65);
  c.lineWidth=1.1;c.strokeStyle="#bc6a3e";c.stroke();
 }
 box(c,-15,7,30,7,3,"#8e502c",gold);box(c,-15,64,30,7,3,"#8e502c",gold);
 point(c,0,39,26,"#fff9d9");
 if(api.img("denGifts222"))emblem(c,api,i,0,39,32);
 else label(c,0,40,specialties[i][3][0],18,ink,"center","serif");
 c.restore();
}
// The same saved festival lights are strung across the rebuilt station.
export function paintLanterns240(c,api,x,y,width){
 const e=api.d?.exchange;if(!e?.lights||!width)return;
 const depth=min(43,width*.08),k=min(1.08,width/514);
 c.save();
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+width/2,y+2*depth,x+width,y);
 c.strokeStyle="#895034";c.lineWidth=2.6;c.stroke();c.strokeStyle="#ffda86";c.lineWidth=.98;c.stroke();
 for(let i=0;i<6;i++){
  const v=(i+.5)/6,ix=x+v*width,iy=y+v*(1-v)*4*depth;
  if(e.lights&1<<i)lantern(c,api,i,ix,iy,k,api.t||0);
  else point(c,ix,iy,5,gold);
 }
 c.restore();
}
function painting(c,w){
 const {api,d,t,place}=w;
 const shop=place==="shop",fete=place==="festival",vet=place==="vet";
 const img=api.img(fete?"camp240":shop?"sakura240":vet?"manor240":"loft");
 if(!img){c.fillStyle=ink;c.fillRect(0,0,1440,810);}
 else if(place==="inn")c.drawImage(img,img.width*.5,0,img.width*.5,img.height*.5,0,0,1440,810);
 else c.drawImage(img,0,0,1440,810);
 c.fillStyle=fete?"#0a103059":"#16113442";c.fillRect(0,0,1440,810);
 const active=w.mode==="case"?w.item:w.cursor;
 let host=shop?1:place==="inn"?innTales[active]?.[2]??7:vet?4:0;
 if(shop)sprite(c,api,"post240",3,3,3,321,508,424);
 else if(fete){
  sprite(c,api,"post240",8,3,3,309,525,339);
  if(w.e.lights)paintLanterns240(c,api,56,102,515);
 }else if(vet){
  sprite(c,api,"decor240",5,5,5,238,406,211);
  sprite(c,api,"decor240",10,5,5,433,432,157);
 }else{
  sprite(c,api,"decor240",1,5,5,330,502,261);
  sprite(c,api,"decor240",13,5,5,111,437,181);
 }
 for(let j=0;j<(api.lite?8:37);j++){
  const x=41+(j*1739)%530+12*sin(j+t*.5),y=639-(t*18+j*239)%531;
  point(c,x,y,3.6+1.7*sin(j+t*2),j%2?"#ffdfb4":"#fff8d5bc");
 }
 c.fillStyle="#2f1d335b";c.beginPath();c.ellipse(201,574,78,16,0,0,PI*2);c.fill();
 sprite(c,api,"folk240",host,4,2,201,585,200+sin(t*2.8)*2);
 if(vet)api.pet(c,min(4,active),428,590,169,-1,"idle",0);
 else api.hero(c,430,585,191,-1,"idle",0,w.pose);
 if(w.spark>0){
  const age=(2.7-w.spark)/2.7;
  c.save();c.globalAlpha*=min(1,w.spark*2);
  for(let i=0;i<(api.lite?1:9);i++){
   const u=(i+1)*143.32;
   lantern(c,api,(i+w.item)%6,325+235*sin(u)+19*cos(u+t),548-615*age+38*cos(u),i?.45+.18*sin(u):1,t);
  }
  c.restore();
 }
 box(c,39,633,539,137,22,"#12243df5","#f5cf91b2");
 label(c,68,673,w.name,21,gold,"left","serif",476);
 label(c,68,714,w.toast||guides[place][w.tab],18,silk,"left","sans-serif",480);
 label(c,68,746,w.toast&&w.toastLife>0?"✦   "+guides[place][w.tab]:"方向键选择　·　F 确认　·　数字键直达",15,mist,"left","sans-serif",477);
}
export class Exchange240{
 constructor(place,api){
  this.place=place;this.name=titles[place];this.api=api;this.d=api.d;this.e=this.d.exchange;
  this.t=0;this.spark=0;this.pose={};this.item=0;this.mode="";this.tab=0;this.cursor=0;
  this.hit=[];this.pool=[];this.done=false;this.toast="";this.toastLife=0;this.keys=new Set();
  this.shift=-1;this.tray=[];this.preview=false;this.meter=0;this.score=0;this.cool=0;
  this.invoice=this.e.orders;
 }
 get count(){
  if(!this.ready)return 0;
  if(this.mode==="case")return this.e.tales[this.taleId]?1:2;
  if(this.mode==="light")return 1;
  if(this.mode==="duty")return this.preview?1:6;
  if(this.place==="shop")return this.tab===0?6:1;
  if(this.place==="vet"&&this.tab)return this.d.hatched?5:4;
  return this.place==="festival"?6:4;
 }
 get ready(){return canTrade(this.d,this.place);}
 get taleId(){return this.item+(this.place==="vet"?4:0);}
 get taleData(){return this.place==="vet"?clinicTales[this.item]:innTales[this.item];}
 get pos(){return .5-.5*cos(this.meter*(this.api.lite?1.44:2.12));}
 get goal(){return [.5,.73,.29][this.score];}
 get span(){return this.api.lite?.22:.16;}
 get grid(){return this.count===6;}
 blur(){this.keys.clear();}
 note(text,save=false){
  this.toast=text;this.toastLife=4.2;
  if(save){this.api.save();this.api.sound("bellBloom");}
 }
 clear(){
  this.mode="";this.cursor=0;this.tray.length=0;this.preview=false;this.hit.length=0;
  this.invoice=this.e.orders;
 }
 back(){
  if(this.mode){this.clear();return;}
  if(this.done)return;
  this.done=true;this.api.finish();
 }
 switchTab(i){
  if(!this.ready||!tabs[this.place][i])return;
  this.tab=i;this.clear();this.toast="";
 }
 select(id){
  if(this.done||!Number.isInteger(id)||id<0||id>=this.count)return;
  const {e,d,place,api,mode}=this;
  if(mode==="case"){
   const j=this.taleId;
   if(e.tales[j])return this.clear();
   if(tale(api.s,d,j,id)){this.cursor=0;this.note(j<4?"客人留下了谢礼 · 金币 +36":"诊疗完成 · 信赖与心情提升，金币 +36",true);}
   else this.note("货架已经满了，先腾一个位置吧。");
   return;
  }
  if(mode==="duty"){
   if(this.preview){this.preview=false;this.cursor=0;return;}
   if(this.want[this.tray.length]!==id){
    this.preview=true;this.cursor=0;this.tray.length=0;
    this.note("件号不符，请再看一次站台货单。");return;
   }
   this.tray.push(id);this.api.sound("bellStep");
   if(this.tray.length===this.want.length){
    const pay=4*this.tray.length;
    if(onDuty(d,this.shift,this.tray))this.note("车厢装载完毕 · 车票 +"+pay,true);
    this.clear();
   }
   return;
  }
  if(mode==="light"){
   if(this.cool>0)return;
   this.cool=.23;
   if(abs(this.pos-this.goal)>this.span)return this.note("等流星钻进金圈再试，材料不会损失。");
   this.score++;
   if(this.score===3){
    if(offer(d,this.item)){
     this.spark=2.7;this.note(e.lights===63?"六城同辉 · 全套彩灯已点亮，车票 +30":"车站新挂上了一盏"+specialties[this.item][3]+"灯，车票 +3",true);
    }
    this.clear();
   }else this.api.sound("bellStep");
   return;
  }
  this.cursor=id;
  if(place==="shop"){
   if(this.tab===0){
    const cost=fare(d,id);
    if(purchase(d,id))this.note(specialties[id][0]+" +1　·　车票 −"+cost,true);
    else this.note(e.stock[id]>=99?"货架已满。":"车票不足。可以到月台帮工挣取车票。");
   }else if(this.tab===1){
    if(serve(api.s,d,this.invoice)){
     this.invoice=e.orders;this.note("送货成功　·　金币 +125　·　复兴材料 +1",true);
    }else this.note("还缺货呢，回到「买特产」备货吧。");
   }else{
    this.shift=e.shifts;this.want=lot(d);this.tray.length=0;this.mode="duty";this.preview=true;this.toast="";
   }
   return;
  }
  if(place==="festival"){
   if(e.lights&1<<id){this.item=id;this.spark=2.7;this.note("重温"+specialties[id][3]+"灯　·　"+specialties[id][4]);return;}
   if(!e.stock[id])return this.note("需要 "+specialties[id][0]+" ×1，去樱灯铺看看吧。");
   this.item=id;this.mode="light";this.cursor=0;this.score=0;this.meter=0;this.cool=0;this.toast="";
   return;
  }
  if(place==="vet"&&this.tab===1){
   if(restorative(d,id))this.note(names[id]+"喝完了茶　·　心情回满，信赖 +4",true);
   else this.note(!e.stock[1]?"需要商行的萤露叶 ×1。":"它的心情和信赖已经满了。");
   return;
  }
  this.mode="case";this.item=id;this.cursor=0;this.toast="";
 }
 step(h){
  if(this.done)return;
  this.t+=h;this.spark=max(0,this.spark-h);this.cool=max(0,this.cool-h);
  if(this.mode==="light")this.meter+=h;
  if(this.toast){this.toastLife-=h;if(this.toastLife<=0)this.toast="";}
 }
 key(code,down){
  if(!down){this.keys.delete(code);return;}
  if(this.done||this.keys.has(code))return;
  this.keys.add(code);
  if(code==="Escape")return this.back();
  if(!this.ready)return;
  if(code==="Tab")return this.switchTab((this.tab+1)%tabs[this.place].length);
  let delta=0;
  if(code==="ArrowLeft"||code==="KeyA")delta=-1;
  if(code==="ArrowRight"||code==="KeyD")delta=1;
  if(code==="ArrowDown"||code==="KeyS")delta=this.grid?3:1;
  if(code==="ArrowUp"||code==="KeyW")delta=this.grid?-3:-1;
  if(delta)this.cursor=(this.cursor+delta+this.count)%this.count;
  if(accepted.has(code))return this.select(this.cursor);
  if(/^Digit[1-6]$/.test(code))this.select(Number(code[5])-1);
 }
 pointer(x,y,down){
  if(!down||this.done)return;
  for(const q of this.hit){
   if(q.mode!==this.mode||q.tab!==this.tab||q.preview!==this.preview||x<q.x||x>q.x+q.w||y<q.y||y>q.y+q.h)continue;
   if(q.op==="back")this.back();else if(q.op==="tab")this.switchTab(q.id);else this.select(q.id);return;
  }
 }
 rect(x,y,w,h,id,op="act"){
  const i=this.hit.length;let q=this.pool[i];if(!q)this.pool[i]=q={};
  q.mode=this.mode;q.tab=this.tab;q.preview=this.preview;q.x=x;q.y=y;q.w=w;q.h=h;q.id=id;q.op=op;this.hit.push(q);
 }
 button(c,x,y,w,h,caption,id,op="act"){
  const chosen=op==="act"&&this.cursor===id||op==="tab"&&this.tab===id;
  box(c,x,y,w,h,14,chosen?gold:"#243756",chosen?"#fff5d8":"#7f94b5a1");
  label(c,x+w*.5,y+h*.5,caption,19,chosen?ink:silk,"center","sans-serif",w-22);
  this.rect(x,y,w,h,id,op);
 }

 goods(c){
  const a=this.api,e=this.e,d=this.d,fete=this.place==="festival",duty=this.mode==="duty";
  const banner=duty?"下一件 · 第 "+(this.tray.length+1)+" / "+this.want.length+" 节":fete?"选一件特产制灯 · 已挂起 "+e.lights.toString(2).replaceAll("0","").length+" / 6 盏":"亲自到过的站点进货可省 2 张车票";
  label(c,695,237,banner,18,mist);
  for(let i=0;i<6;i++){
   const k=specialties[i],x=695+i%3*213,y=272+Math.floor(i/3)*186;
   const selected=i===this.cursor,owned=fete&&e.lights&1<<i;
   box(c,x,y,201,174,15,selected?"#395375":"#213756",selected?gold:owned?"#ffd4879e":"#a2bde13a");
   label(c,x+17,y+22,String(i+1),16,mist);
   label(c,x+185,y+22,duty?"":owned?"已挂起":"×"+e.stock[i],16,owned?gold:mist,"right");
   if(fete)lantern(c,a,i,x+100,y+4,.9,this.t);
   else emblem(c,a,i,x+100,y+51,79);
   label(c,x+101,y+109,fete?k[3]+"灯":k[0],21,silk,"center","serif");
   const detail=duty?zones[i][0]:fete?owned?"重温灯影":k[0]+" ×1":zones[i][0]+"  ·  "+fare(d,i)+" 票";
   label(c,x+101,y+143,detail,16,selected?gold:mist,"center");
   this.rect(x,y,201,174,i);
  }
  label(c,695,670,duty?"货单顺序　"+this.tray.map(i=>specialties[i][0]).join("  ·  "):specialties[this.cursor][4],18,gold,"left","sans-serif",628);
 }
 delivery(c){
  const [i,k]=order(this.d);
  const e=this.e;
  label(c,1010,261,"第 "+(e.orders+1)+" 单　·　"+zones[(k+1)%6][0],25,silk,"center","serif");
  label(c,1010,421,"＋",28,gold,"center");
  for(let j=0;j<2;j++){
   const s=j?k:i,x=842+j*336;
   box(c,x-127,313,254,195,18,"#253b5a");
   emblem(c,this.api,s,x,375,106);
   label(c,x,449,specialties[s][0],21,silk,"center");
   label(c,x,482,"持有 "+e.stock[s]+" / 1",18,e.stock[s]?mist:"#ffbf94","center");
  }
  label(c,1010,555,"报酬　·　125 金币，复兴材料 ×1",19,gold,"center");
  this.button(c,838,598,344,57,"装箱交付   F",0);
 }
 station(c){
  const items=this.preview?this.want:lot(this.d);
  label(c,1010,263,this.preview?"记住货物的先后次序":"临时装卸员",27,gold,"center","serif");
  label(c,1010,306,this.preview?"准备好后开始。货单将收起，选错可以重看。":"依次装好 "+items.length+" 件，不需要自备货物。",18,silk,"center");
  const n=items.length;
  for(let j=0;j<n;j++){
   const x=1010+(j-(n-1)*.5)*123;
   box(c,x-55,362,110,129,17,"#293c5a");
   if(this.preview){
    emblem(c,this.api,items[j],x,407,67);
    label(c,x,461,specialties[items[j]][0],17,silk,"center");
   }else{
    sprite(c,this.api,"stalls21",4,4,3,x,449,83);
    label(c,x,470,"第 "+(j+1)+" 件",15,mist,"center");
   }
  }
  label(c,1010,546,"成功装车 "+this.e.shifts+" 次　·　本趟报酬 "+items.length*4+" 票",19,gold,"center");
  this.button(c,818,593,388,60,this.preview?"收起货单　·　开工   F":"领取货单   F",0);
 }
 people(c){
  const vet=this.place==="vet",list=vet?clinicTales:innTales;
  label(c,695,236,vet?"替四位伙伴解开心事，想起旅途中的小事。":"有些人等的是车，也有人在等一句晚安。",18,mist);
  for(let i=0;i<4;i++){
   const q=list[i],y=268+102*i,read=this.e.tales[i+(vet?4:0)];
   box(c,695,y,630,92,14,i===this.cursor?"#354d6c":"#233853",i===this.cursor?gold:"#7285a86e");
   if(vet)this.api.pet(c,i,757,y+81,64,1,"idle",0);
   else sprite(c,this.api,"folk240",q[2],4,2,752,y+86,81);
   label(c,817,y+28,(i+1)+"　"+q[0],20,gold);
   label(c,817,y+63,q[1],16,silk,"left","sans-serif",468);
   label(c,1297,y+28,read?"重温":"倾听 ›",16,mist,"right");
   this.rect(695,y,630,92,i);
  }
 }
 decision(c){
  const q=this.taleData,choice=this.e.tales[this.taleId],vet=this.place==="vet";
  label(c,1010,264,q[0],29,gold,"center","serif");
  label(c,1010,329,q[1],21,silk,"center","sans-serif",615);
  if(choice){
   point(c,1010,397,12,gold);
   label(c,1010,455,"「"+q[4+choice]+"」",22,silk,"center","serif",613);
   label(c,1010,522,"回忆里的选择　·　"+q[2+choice],18,mist,"center");
   this.button(c,861,601,298,56,"合上手记   F",0);
  }else{
   label(c,1010,409,"露弥会怎么做？",18,mist,"center");
   for(let j=0;j<2;j++){
    this.button(c,733,456+94*j,553,64,(j+1)+"　"+q[3+j],j);
   }
   label(c,1010,658,vet?"两种陪伴都能增加心情和信赖。":"客人会根据你的选择留下不同谢礼。",16,mist,"center");
  }
 }
 tonic(c){
  label(c,695,238,"萤露叶 ×"+this.e.stock[1]+"　·　每次消耗 1 份，心情回满，信赖 +4",18,mist);
  for(let i=0;i<this.count;i++){
   const y=269+i*83,f=this.d.pack.animals[i];
   box(c,696,y,629,75,14,i===this.cursor?"#354d6c":"#233853",i===this.cursor?gold:"#7285a86e");
   this.api.pet(c,i,761,y+67,56,1,"idle",0);
   label(c,836,y+38,(i+1)+"　"+names[i],20,silk);
   label(c,980,y+38,"心情 "+f.mood+"　·　信赖 "+f.bond,17,mist);
   label(c,1297,y+38,"饮茶 ›",17,gold,"right");this.rect(696,y,629,75,i);
  }
 }
 light(c){
  label(c,1010,248,specialties[this.item][3]+"灯　·　"+knots[this.score],27,silk,"center","serif");
  lantern(c,this.api,this.item,1010,298,1.58,this.t);
  const x=752+516*this.pos,at=752+516*this.goal,width=516*this.span;
  box(c,748,502,524,13,6,"#6076a8","");
  box(c,at-width,495,width*2,27,9,"#ffca7299",gold);
  point(c,x,509,24,silk);
  label(c,1010,569,"在金圈内按下 F　·　"+this.score+" / 3",19,mist,"center");
  this.button(c,822,601,374,56,knots[this.score]+"   F",0);
 }
 draw(c){
  this.hit.length=0;c.save();painting(c,this);
  box(c,634,51,752,709,27,"#101f38f7","#efca81");
  box(c,642,59,736,693,21,"#1a284257","#ffe69443");
  label(c,694,109,this.name,30,gold,"left","serif");
  label(c,1149,110,this.d.tickets+" 车票　·　"+this.api.s.coins+" 金币",18,silk,"right");
  this.button(c,1192,85,136,46,this.mode?"返回  Esc":"离开  Esc",0,"back");
  const names=tabs[this.place];
  for(let i=0;i<names.length;i++){
   const w=640/names.length;
   this.button(c,695+i*w,155,w-11,46,names[i],i,"tab");
  }
  if(!this.ready)label(c,1010,411,"古城复兴至 "+openAt[this.place]+" 阶后开放。",20,silk,"center");
  else if(this.mode==="case")this.decision(c);
  else if(this.mode==="light")this.light(c);
  else if(this.mode==="duty")this.preview?this.station(c):this.goods(c);
  else if(this.place==="shop")this.tab===0?this.goods(c):this.tab===1?this.delivery(c):this.station(c);
  else if(this.place==="festival")this.goods(c);
  else if(this.place==="vet"&&this.tab)this.tonic(c);
  else this.people(c);
  label(c,695,717,names.length>1?"Tab 切换栏目　·　Esc 返回":"Esc 返回",16,mist);
  c.restore();
 }
}
