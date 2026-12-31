// Windbell homestead. The same fixed-step world loop handles walking, doors,
// partners and furniture. Persistent crops keep their deadlines outside this map.
import {manorState,rooms,decors,plants,products,tastes,visitors,animals,artisan,stageName,growth,price,fav,category,
 place,tend,petAnimal,trade,cook,enlist} from "./manorState240.js";
import {MANOR_ART,bakeManor,backdrop,paint,spotlight,marker,icon,box,label,colors} from "./manorArt240.js";
export {manorState,MANOR_ART};
const {sin,abs,exp,max,min,floor,hypot}=Math;
const {gold,ink,mist,silk}=colors;
const clamp=(x,l,h)=>max(l,min(h,x));
const node=(type,title,x,y,item,h=126,i=0,l=h+10)=>({type,title,x,y,item,h,i,l});
const back=(x=1315,y=690)=>node("back","返回",x,y,83,113);
const via=(z,x,y,item,h=150)=>node("via",rooms[z],x,y,item,h,z);
const seat=(x,y)=>node("rest","歇一会儿",x,y,2,128);
const plot=(x,y,i)=>node("bed","空地",x,y,undefined,97,i,155);
const built=[0,0,1,1,2,2,1,0,0,0];
const texts=["田畦与鱼池","一层  ·  会客厅","二层  ·  星窗卧室","一层  ·  炉火厨房","二层  ·  藏书阁",
 "二层  ·  琉璃浴房","一层  ·  绒爪小窝","全年生长  ·  六畦","动物  ·  苜蓿牧场","庭园  ·  露天温泉"];
const actionKeys=new Set(["KeyE","KeyF","Enter","Space"]);
const strips=["浆果","花卉","蔬菜","果树"];
const names=["青龙 行雨","白虎 驱害","朱雀 护温","玄武 松土"];
const jobs=["浇灌未浇水的土地","驱虫，提高变异率","仅温室加速 35%","全园地力增加 1"];
const headlines={seed:"选种",beast:"请伙伴帮忙",market:"星轨小铺",cook:"炉边工坊",invite:"写一封邀请函",gift:"一起喝茶",catalog:"家具图册",stock:"储藏篮"};
const extras={seed:"育苗不限季节，成熟后按 F 收获。果树采摘后将再次开花。",beast:"每一种照料对每茬作物生效一次，离开庄园后作物仍会成长。",
 invite:"客人会在一楼客厅等你。可以赠送收成，也能请下一位朋友到访。",gift:"把自己做的点心或新鲜果实送给朋友。金色标签表示对方偏爱这件礼物。",
 stock:"在风车旁磨制有机肥，去炉火厨房加工，或在庭院小铺将商品交给客人。",
 catalog:"选中后按方向键移动，R 旋转，F 放下，X 收纳。金框为已摆放，每件仅存一份。",cook:"在庄园里采收的食材可以加工后出售。金色标记表示食材充足。"};
const byDepth=(a,b)=>a.y-b.y;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const timeLeft=(t,now)=>Math.ceil(max(0,t-now)*.001);
const floorKeys=["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"];
const ages=[0,1,2,3];
const order=(n,from=0)=>Array.from({length:n},(_,i)=>i+from);
function landmarks(z,w){
 switch(z){
 case 0:return [via(1,409,286,undefined,115),via(7,632,289,undefined,106),via(8,1002,352,undefined,155),
   node("market","星轨小铺",1263,394,undefined,187),node("mill","磨制有机肥",777,278,undefined,61),
   plot(410,661,0),plot(625,661,1),plot(840,661,2),plot(1055,661,3),
   via(9,180,584,69,153),node("back","回车站",1324,687,83,118)];
 case 1:return [via(3,167,395,76),via(2,1279,371,undefined,94),via(6,709,379,4),
   node("invite","邀请好友",224,670,77),back()];
 case 2:return [via(4,201,689,5),via(5,1127,689,30),node("rest","听星入眠",757,408,43,133),back(1311,437)];
 case 3:return [node("cook","料理台",437,500,39,170),node("stock","储藏篮",750,669,81),back()];
 case 4:return [node("diary","庄园纪事",399,659,94),seat(752,434),back()];
 case 5:return [node("bath","泡个热水澡",701,365,undefined,117),back()];
 case 6:return [node("nap","陪它们小睡",649,672,82),back()];
 case 7:return [plot(349,476,4),plot(698,476,5),plot(1047,476,6),
   plot(349,694,7),plot(698,694,8),plot(1047,694,9),back()];
 case 8:return [node("animal","兔子",280,467,undefined,126,0),node("animal","绵羊",604,661,undefined,126,1),
  node("animal","小鸡",860,425,undefined,96,2),node("animal","奶牛",1110,634,undefined,135,3),back(1308,440)];
 case 9:return [node("pond","钓鱼",309,626,undefined,184),node("spa","露天温泉",1058,574,undefined,238),back()];
 default:return [];
 }
}
export class Manor240{
 constructor(api){
  this.api=api;this.a=api.d.manor;this.held=Object.create(null);
  this.t=0;this.now=Date.now();this.phase=0;this.pace=0;this.face=1;this.p={x:700,y:525,type:"me",i:0};
  this.pose={dx:0,dy:1,pace:0,elapsed:0};this.mode="";this.toast="";this.life=0;this.age=0;
  this.select=0;this.cursor=0;this.page=0;this.closed=false;this.sleep=0;
  this.dust=Array.from({length:42},()=>({life:0}));
  this.guide={type:"follower",i:api.d.pair[0],x:470,y:548,face:1};
  this.hit=[];this.sort=[];this.slots=[];this.entries=[];this.pressed=false;
  bakeManor();this.enter(0);
 }
 enter(z,from=-1){
  this.zone=z;this.mode="";this.target=null;this.sleep=0;
  const nodes=this.nodes=landmarks(z,this);
  this.p.x=z===1?843:z===7?870:711;this.p.y=z===6?606:z===7?570:504;
  this.visitor=null;
  if(z===1&&this.a.guest>=0){
   const i=this.a.guest,v=node("person",visitors[i][0],860,642,undefined,133,i);
   v.sprite=visitors[i][1];this.visitor=v;nodes.push(v);
  }
  for(const n of nodes)if(n.type==="animal"){n.ox=n.x;n.oy=n.y;}
  for(const a of nodes)if(a.type==="via"&&a.i===from){
   this.p.x=a.x;this.p.y=a.y>553?a.y-110:a.y+90;break;
  }
  this.guide.x=this.p.x-145;this.guide.y=this.p.y+16;
  this.rebuild();this.refresh();
 }
 rebuild(){
  const sort=this.sort;sort.length=0;sort.push(...this.nodes);
  const items=this.a.items;
  for(let i=0;i<items.length;i++){
   const f=items[i];if(f?.zone!==this.zone)continue;
   const obj=node("decor","",f.x,f.y,undefined,i===20||i===33?213:154,i);
   if(i===20||i===33)obj.y=170;
   sort.push(obj);
  }
  sort.push(this.p);
  if(this.zone===6){
   for(let i=0;i<(this.api.d.hatched?5:4);i++){
    const p=node("beast","",254+i*219,465+70*(i%2),undefined,108,i);p.face=i<2?1:-1;sort.push(p);
   }
  }else sort.push(this.guide);
 }
 refresh(){
  this.now=Date.now();
  for(const n of this.nodes){
   if(n.type==="bed"){
    const b=this.a.beds[n.i],q=growth(b,this.now);
    n.title=q<0?"播种":q===5?"收获 "+plants[b.id]:plants[b.id]+" · "+stageName[q];
   }else if(n.type==="animal"){
    const f=this.a.herd[n.i];
    n.title=animals[n.i]+" · "+(!f.due?"喂草":f.due>this.now?timeLeft(f.due,this.now)+" 秒":"领取");
   }
  }
 }
 note(s,save=false,flash=false){
  if(!s)return;
  this.toast=s;this.life=3.2;
  if(flash){
   for(let k=0;k<this.dust.length;k++){
    const o=this.dust[k];
    o.x=this.p.x+sin(k*221)*40;o.y=this.p.y-35;o.life=.4+abs(sin(k*3))*.8;
    o.vx=sin(k*13)*76;o.vy=46+abs(sin(k*91))*172;
   }
  }
  if(save){this.api.save();this.refresh();this.api.sound(flash?"bellBloom":"bellStep");}
 }
 leave(){
  if(this.zone){const z=this.zone;this.enter(built[z],z);this.api.sound("bellStep");}
  else if(!this.closed){this.closed=true;this.api.save();this.api.finish();}
 }
 near(){
  let n=null,d=119;
  for(const q of this.nodes){const r=dist(q,this.p);if(r<d){n=q;d=r;}}
  return n;
 }
 hint(n){
  if(!n)return this.zone===0?"沿小路靠近门牌，或点击场景中的物件":"点击标记即可走近并互动";
  if(n.type==="bed"){
   const p=this.a.beds[n.i],left=timeLeft(p.end,this.now);
   if(p.id<0)return "播种 "+plants[this.a.seed]+"　·　Q 换种";
   if(!left)return "收获 "+plants[p.id]+(p.id>=18?"　·　X 移除果树":"");
   return stageName[growth(p,this.now)]+" "+left+"秒 · "+(p.wet?"已浇水":"F 浇水")+" · V 施肥 "+this.a.soil+" · 地力 "+p.level+"/4";
  }
  if(n.type==="animal")return n.title+"　·　好感 "+this.a.herd[n.i].love;
  if(n.type==="back")return this.zone?"回到"+rooms[built[this.zone]]:"离开庄园";
  return n.title;
 }
 use(n){
  this.refresh();
  if(!n){this.note("点击物件即可走近，也可以按 B 布置庄园。");return;}
  const a=this.a,now=this.now;
  if(n.type==="via"){this.enter(n.i);this.api.sound("bellStep");return;}
  if(n.type==="back")return this.leave();
  if(n.type==="bed"){
   const crop=a.beds[n.i];
   return this.note(tend(a,n.i,now)||"水分充足，等它成熟吧。",true,crop.id>=0);
  }
  if(n.type==="animal"){
   const msg=petAnimal(a,n.i,now);
   return this.note(msg||animals[n.i]+"把头靠在了你的手上。",!!msg,!!msg);
  }
  if(n.type==="market"||n.type==="cook"||n.type==="invite"||n.type==="stock")return this.open(n.type);
  if(n.type==="person"){
   this.note(visitors[n.i][3]);this.open("gift");return;
  }
  if(n.type==="mill")return this.open("mill");
  if(n.type==="diary")return this.open("diary");
  if(n.type==="pond"){
   if(a.fish>now)return this.note("鱼儿还在躲猫猫，"+timeLeft(a.fish,now)+" 秒后再试。");
   this.mode="fishing";this.bite=0;return;
  }
  if(n.type==="rest"||n.type==="nap"){
   this.sleep=7;this.note(n.type==="nap"?"阳光落在绒毛上，小家伙们轻轻打起了呼噜。":"露弥枕着风声，眯了一会儿。");return;
  }
  if(n.type==="spa"||n.type==="bath"){
   this.sleep=4;
   const friend=this.api.d.pack?.animals?.[this.api.d.pair[0]];
   if(friend&&now>=a.tea){a.tea=now+18000;friend.mood=min(100,friend.mood+5);return this.note("泡一会儿汤泉　·　同行神兽心情 +5",true,true);}
   this.note("暖雾消散，发梢挂着沁凉的水珠。");
  }
 }
 open(mode){
  this.mode=mode;this.target=null;this.sleep=0;this.hit.length=0;
  let ids=[],cols=4,rows=2;
  switch(mode){
  case "seed":ids=order(24);cols=6;rows=4;break;
  case "beast":ids=ages;cols=2;break;
  case "invite":ids=order(5);cols=5;rows=1;break;
  case "cook":ids=order(8);break;
  case "catalog":ids=order(100);cols=5;rows=5;break;
  case "mill":case "market":case "gift":case "stock":
   ids=order(products.length).filter(i=>this.a.bins[i]&&(mode!=="mill"||i<24));
   if(mode==="market")ids.sort((a,b)=>Number(fav(this.a,b))-Number(fav(this.a,a)));
   cols=4;rows=3;break;
  }
  this.entries=ids;this.cols=cols;this.capacity=cols*rows;
  this.cursor=mode==="seed"?this.a.seed:mode==="catalog"?this.select:0;
  this.page=floor(this.cursor/this.capacity);
 }
 choose(id){
  const a=this.a,mode=this.mode;
  if(!this.entries.includes(id))return;
  const index=this.entries.indexOf(id);
  if(mode==="catalog"){
   this.select=id;this.mode="decorate";
   const f=a.items[id],loc=f?.zone===this.zone?f:this.p;
   this.edit={id,x:loc.x,y:loc.y,r:f?.r||0};this.hit.length=0;return;
  }
  if(mode==="seed"){a.seed=id;this.mode="";return this.note("下一株　·　"+plants[id],true);}
  if(mode==="invite"){
   a.guest=id;this.enter(1);return this.note(visitors[id][0]+"来访　·　"+visitors[id][3],true,true);
  }
  if(mode==="beast"){
   const n=enlist(a,id,Date.now());
   if(!n)return this.note("暂无需要照料的田地。"+(id===2?"朱雀只照料温室。":""));
   this.mode="";this.summon=id;this.pose.pose=5;this.spark=1.55;
   return this.note(names[id]+"　·　已照料 "+n+" 处",true,true);
  }
  if(mode==="cook"){
   if(!cook(a,id))return this.note("食材不足，请查看配方。");
   return this.note("做好了 "+artisan[id][0],true,true);
  }
  if(mode==="stock")return this.note("前往庭院的星轨小铺出售，或前往厨房加工。");
  if(!a.bins[id])return;
  if(mode==="market"){
   const value=trade(this.api.s,a,id);
   if(value)this.note("售出 "+products[id]+"　·　金币 +"+value,true,true);
  }else if(mode==="gift"){
   const g=a.guest;if(g===-1)return;
   if(a.goodwill[g]>=100)return this.note("今天的心意已满。");
   const gain=category(id)===visitors[g][2]?8:id>=28?6:2;
   a.bins[id]--;a.goodwill[g]=min(100,a.goodwill[g]+gain);
   this.mode="";return this.note(visitors[g][0]+"收下了"+products[id]+"　·　好感 +"+gain,true,true);
  }else if(mode==="mill"&&id<24){
   if(a.soil>9997)return this.note("肥料仓已满。");
   a.soil+=2;a.bins[id]--;this.note("磨碎并发酵　·　有机肥 +2",true,true);
  }
  this.open(mode);this.cursor=max(0,min(index,this.entries.length-1));this.page=floor(this.cursor/this.capacity);
 }
 cancel(){
  this.hit.length=0;
  if(this.mode==="decorate"){this.edit=null;this.open("catalog");}
  else if(this.mode){this.mode="";this.pressed=false;}
  else this.leave();
 }
 decorate(kind){
  const f=this.edit;if(!f)return;
  if(kind==="rotate"){f.r=(f.r+1)%4;return;}
  if(kind==="store")this.a.items[f.id]=null;
  else place(this.a,f.id,this.zone,f.x,f.y,f.r);
  this.note(decors[f.id].name+(kind==="store"?"已收纳":"已摆放"),true);
  this.mode="";this.edit=null;this.pressed=false;this.rebuild();this.hit.length=0;
 }
 navigate(dir){
  const n=this.entries.length;
  if(!n)return;
  this.cursor=(this.cursor+dir+n)%n;this.page=floor(this.cursor/this.capacity);
 }
 flip(dir){
  const n=Math.ceil(this.entries.length/this.capacity);if(!n)return;
  this.page=(this.page+dir+n)%n;this.cursor=this.page*this.capacity;
 }
 fishNow(){
  if(abs(this.catchX())<.245){
   this.mode="";this.a.fish=Date.now()+12000;
   this.a.bins[37]=min(99999,this.a.bins[37]+1);this.note("锦鳍鱼上钩了！",true,true);
  }else this.note("等浮标落在金色水纹里再收线。");
 }
 catchX(){return Math.cos(this.bite*2);}
 blur(){this.held=Object.create(null);this.pressed=false;this.target=null;}
 key(code,down){
  if(this.closed)return;
  if(!down){this.held[code]=false;return;}
  if(this.held[code])return;
  this.held[code]=true;
  if(code==="Escape")return this.cancel();
  const act=actionKeys.has(code);
  if(this.mode==="fishing"){if(act)this.fishNow();return;}
  if(this.mode==="decorate"){
   if(code==="KeyR")this.decorate("rotate");
   if(code==="KeyX")this.decorate("store");
   if(act)this.decorate("place");
   return;
  }
  if(this.mode){
   if(code==="KeyB"||code==="KeyQ"||code==="KeyC"||code==="KeyI"||this.mode==="diary")return this.cancel();
   if(code==="PageDown"||code==="BracketRight")return this.flip(1);
   if(code==="PageUp"||code==="BracketLeft")return this.flip(-1);
   if(code==="ArrowRight"||code==="KeyD")return this.navigate(1);
   if(code==="ArrowLeft"||code==="KeyA")return this.navigate(-1);
   if(code==="ArrowUp"||code==="KeyW")return this.navigate(-this.cols);
   if(code==="ArrowDown"||code==="KeyS")return this.navigate(this.cols);
   if(/^Digit[1-9]$/.test(code))return this.choose(this.entries[this.page*this.capacity+Number(code[5])-1]);
   if(act)return this.choose(this.entries[this.cursor]);return;
  }
  if(code==="KeyB")return this.open("catalog");
  if(code==="KeyQ")return this.open("seed");
  if(code==="KeyC")return this.open("beast");
  if(code==="KeyI")return this.open("stock");
  const n=this.near();
  if(act)return this.use(n);
  if(code==="KeyV"&&n?.type==="bed"){
   const msg=tend(this.a,n.i,Date.now(),"fertilize");
   this.note(msg||"生长期每茬可施肥一次，风车可制肥。",!!msg,!!msg);
  }
  if(code==="KeyX"&&n?.type==="bed"&&this.a.beds[n.i].id>=18){
   if(this.remove===n&&this.life>0){
    this.a.beds[n.i].id=-1;this.remove=null;this.note("已移除果树，土地可以重新播种。",true);
   }else{this.remove=n;this.note("再次按 X 确认移除这棵果树。");}
  }
  if(floorKeys.includes(code)){this.target=null;this.sleep=0;}
 }
 pointer(x,y,down){
  if(this.closed)return;
  if(!down){
   if(this.pressed&&this.edit){this.edit.x=clamp(x,108,1332);this.edit.y=clamp(y,378,718);}
   this.pressed=false;return;
  }
  for(const h of this.hit)if(h.mode===this.mode&&x>=h.x&&y>=h.y&&x<=h.x+h.w&&y<=h.y+h.h){
   if(h.action==="back")this.cancel();
   else if(h.action==="close")this.cancel();
   else if(h.action==="use")this.use(this.near());
   else if(h.action==="fish")this.fishNow();
   else if(h.action==="prev"||h.action==="next")this.flip(h.action==="prev"?-1:1);
   else if(h.action==="choose")this.choose(h.id);
   else if(this.mode==="decorate")this.decorate(h.action);
   else this.open(h.action);
   return;
  }
  if(this.mode==="fishing"){this.fishNow();return;}
  if(this.mode==="decorate"){
   this.pressed=true;this.edit.x=clamp(x,108,1332);this.edit.y=clamp(y,378,718);return;
  }
  if(this.mode)return;
  let target=null,best=Infinity;
  for(const q of this.nodes){
   const dx=abs(x-q.x);
   if(dx<min(113,max(83,q.h*.6))&&y>=q.y-q.l-22&&y<=q.y+20){
    const r=hypot(dx,y-q.y+q.h/2);
    if(r<best){best=r;target=q;}
   }
  }
  this.sleep=0;this.target=target||{x:clamp(x,80,1360),y:clamp(y,this.zone?351:277,716)};
 }
 step(dt){
  if(this.closed)return;
  this.t+=dt;this.age+=dt;
  if(this.age>.21){this.age=0;this.refresh();}
  this.life=max(0,this.life-dt);this.sleep=max(0,this.sleep-dt);
  if(!this.life)this.remove=null;
  if(this.spark>0){this.spark-=dt;if(this.spark<=0)this.pose.pose=0;}
  if(this.mode==="fishing")this.bite+=dt;
  for(const d of this.dust)if(d.life>0){d.life-=dt;d.x+=d.vx*dt;d.y-=d.vy*dt;d.vy-=154*dt;}
  if(this.zone===8)for(const n of this.nodes){
   if(n.type!=="animal")continue;
   const r=this.t*.47+n.i*2.03,f=this.a.herd[n.i];
   n.x=n.ox+sin(r)*41;n.y=n.oy+sin(r*2)*16;
   n.face=Math.cos(r)>0?1:-1;
   n.fed=f.due>this.now;
  }
  const k=this.held;
  let x=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
  let y=+(!!(k.KeyS||k.ArrowDown))-(!!(k.KeyW||k.ArrowUp));
  const p=this.p,edit=this.edit;
  if(this.mode){
   if(edit){
    edit.x=clamp(edit.x+x*dt*302,108,1332);edit.y=clamp(edit.y+y*dt*257,378,718);
   }
   this.pace=0;this.pose.pace=0;return;
  }
  const q=this.target;
  if(q){
   x=q.x-p.x;y=q.y-p.y;
   if(hypot(x,y)<(q.type?89:4)){
    this.target=null;
    if(q.type)this.use(q);return;
   }
  }
  const length=hypot(x,y),speed=k.ShiftLeft||k.ShiftRight?405:q?332:247;
  const dx=length?x/length:0,dy=length?y/length:0;
  let nx=clamp(p.x+dx*dt*speed,80,1360),ny=clamp(p.y+dy*dt*speed,this.zone?351:277,716);
  // Feet collide with the base, not tall decorations or rugs. Clicking an
  // action always has priority so a guest or misplaced item can't trap anyone.
  if(!q&&length)for(const ob of this.sort){
   if(ob.type!=="decor"||ob.y<200||ob.i===60||ob.i===79)continue;
   const d0=hypot((p.x-ob.x)/57,(p.y-ob.y+16)/22),d1=hypot((nx-ob.x)/57,(ny-ob.y+16)/22);
   if(d1<1&&d1<d0){
    if(abs(nx-ob.x)<abs(p.x-ob.x))nx=p.x;
    if(abs(ny-ob.y+16)<abs(p.y-ob.y+16))ny=p.y;
   }
  }
  const travel=hypot(nx-p.x,ny-p.y);
  p.x=nx;p.y=ny;
  if(dx)this.face=dx<0?-1:1;
  this.pace+=((dt>0?travel/(405*dt):0)-this.pace)*(1-exp(-25*dt));
  this.phase=(this.phase+travel/124)%1;
  const pose=this.pose;pose.pace=this.pace;pose.elapsed=this.t;
  if(travel>0){pose.dx=dx;pose.dy=dy;this.sleep=0;}
  const f=this.guide;
  if(this.zone!==6){
   const dest=clamp(p.x-145*this.face,88,1352),d=dest-f.x;
   f.x+=d*(1-exp(-5*dt));f.y+=(p.y+11-f.y)*(1-exp(-5*dt));
   f.face=abs(d)<10?this.face:d<0?-1:1;
  }
 }

 area(x,y,w,h,action,id=0){
  const i=this.hit.length;let a=this.slots[i];
  if(!a)this.slots[i]=a={};
  a.x=x;a.y=y;a.w=w;a.h=h;a.action=action;a.id=id;a.mode=this.mode;
  this.hit.push(a);
 }
 button(c,x,y,w,text,action,glow=false){
  box(c,x,y,w,44,13,glow?"#ffe4a4":"#10213dee",glow?"#fff6d8":"#e9c57a99");
  label(c,x+w/2,y+23,text,17,glow?ink:silk,"center","sans-serif",w-16);
  this.area(x,y,w,44,action);
 }
 top(c){
  const z=this.zone,a=this.a;
  box(c,25,22,277,72,22);
  icon(c,this,"decor",z===0?53:z===7?55:z===8?65:42,69,85,56);
  label(c,108,48,rooms[z],24,gold,"left","serif");
  label(c,108,76,z?texts[z]:"累计收获 "+a.harvests+"  ·  变异 "+a.odd,15,mist);
  if(this.mode==="decorate"){
   this.button(c,776,30,142,"返回图册  Esc","back");
   this.button(c,929,30,128,"旋转  R","rotate");
   this.button(c,1068,30,146,"收纳  X","store");
   this.button(c,1226,30,178,"确认摆放  F","place",true);
   box(c,431,739,578,45,18);
   label(c,720,761,"点击地面或用方向键移动　·　摆放后在图册中再次选取即可移动",16,silk,"center");
   return;
  }
  box(c,757,30,140,44,13);
  label(c,827,53,"◈  "+this.api.s.coins,19,gold,"center","sans-serif",122);
  this.button(c,908,30,109,"布置  B","catalog");
  this.button(c,1027,30,109,"货篮  I","stock");
  this.button(c,1146,30,115,"神兽  C","beast");
  this.button(c,1271,30,140,z?"返回  Esc":"离开  Esc","back");
  const n=this.near(),v=(z===0||z===7);
  box(c,26,747,318,42,14);
  label(c,185,768,"WASD 走动　 Shift 奔跑　 F 互动",16,silk,"center");
  const t=this.hint(n),width=Math.max(240,min(588,t.length*18+75));
  box(c,720-width/2,739,width,51,18,n?"#ffdfa0":"#10213de3",n?"#fff6da":"#f9db8f99");
  label(c,720,765,(n?"F   ":"")+t,17,n?ink:silk,"center","sans-serif",width-24);
  if(n)this.area(720-width/2,739,width,51,"use");
  if(v){
   box(c,1085,731,324,58,15);icon(c,this,"plant",a.seed,1128,784,59);
   label(c,1168,749,plants[a.seed],18,gold);
   label(c,1168,773,"Q 选种　·　V 施肥  "+a.soil,15,mist);
   this.area(1085,731,324,58,"seed");
  }
 }
 info(c){
  box(c,307,176,826,462,24);
  label(c,365,245,"庄园纪事",33,gold,"left","serif");
  const a=this.a;
  label(c,365,304,"收获 "+a.harvests+" 次　·　星纹变异 "+a.odd+" 次　·　营业 "+a.sales+" 单　·　摆放 "+a.items.filter(Boolean).length+" 件",19);
  label(c,365,361,"青龙负责浇水，白虎守住幼苗，朱雀为温室供暖，玄武松土。",19,mist);
  label(c,365,402,"照料牧场动物能获得有机肥，也可以在风车下把多余的作物制成肥料。",19,mist);
  label(c,365,443,"客厅的信箱可以邀约朋友。带礼物去见他们，看看谁最喜欢你的手艺。",19,mist);
  label(c,365,491,"暖房里的果树收获后会再开花，连续按两次 X 能清出一块空地。",19,mist);
  this.button(c,844,548,216,"合上书册  Esc","back",true);
 }
 caption(id){
  const a=this.a,m=this.mode;
  switch(m){
  case "catalog":return a.items[id]?rooms[a.items[id].zone]:"库存 1";
  case "seed":return strips[floor(id/6)]+"  ·  "+(28+floor(id/6)*13+id%6*2)+" 秒";
  case "beast":return jobs[id];
  case "cook":return products[artisan[id][1]]+" + "+products[artisan[id][2]];
  case "invite":return "好感 "+a.goodwill[id]+"  /  100";
  case "market":return (fav(a,id)?"偏爱  ":"")+"◈ "+price(a,id)+"　×"+a.bins[id];
  case "gift":return (category(id)===visitors[a.guest][2]?"偏爱  ":"")+"持有 "+a.bins[id];
  case "mill":return "有机肥 +2  ·  ×"+a.bins[id];
  default:return "持有 "+a.bins[id];
  }
 }
 sheet(c){
  const a=this.a,m=this.mode,isCat=m==="catalog",steps=this.capacity/this.cols;
  if(m==="diary")return this.info(c);
  const count=this.entries.length,last=max(1,Math.ceil(count/this.capacity)),start=this.page*this.capacity;
  const hh=steps===1?410:steps===2?514:steps===3?587:677;
  const yy=(810-hh)/2,desc=extras[m]||"把一份收成磨碎发酵，获得两份有机肥。";
  box(c,145,yy,1150,hh,26,"#122039fc","#edc780cc");
  box(c,153,yy+8,1134,hh-16,21,"#172841","#718ba34f");
  let note=desc;
  label(c,189,yy+49,headlines[m]||"风车磨坊",30,gold,"left","serif");
  if(m==="market"||m==="gift"){
   const who=m==="market"?a.buyer:a.guest,g=visitors[who];
   icon(c,this,"guest",g[1],397,yy+92,72);
   label(c,451,yy+52,g[0]+"  ·  喜欢"+tastes[g[2]]+(m==="gift"?"　　好感 "+a.goodwill[who]:"　　累计成交 "+a.sales+" 笔"),19,silk);
   if(m==="market")note="每次售出一份商品，下位客人就会进店。顾客偏爱的商品有额外收益。";
  }
  if(m==="market")label(c,1065,yy+50,"◈ "+this.api.s.coins,21,gold,"right");
  else if(last>1)label(c,1048,yy+50,"第 "+(this.page+1)+" / "+last+" 页",18,mist,"right");
  this.button(c,1117,yy+27,132,"关闭  Esc","close");
  label(c,189,yy+99,note,17,mist,"left","sans-serif",1066);
  if(!count)label(c,720,405,"篮子里还没有可用的收获。庭院里有四块田，去种下第一株吧。",20,silk,"center");
  const stepX=1074/this.cols,stepY=(hh-214)/steps;
  for(let j=start;j<min(count,start+this.capacity);j++){
   const id=this.entries[j],k=j-start,item=isCat?decors[id]:m==="cook"?artisan[id]:m==="invite"?visitors[id]:null;
   const x=187+k%this.cols*stepX,y=yy+130+floor(k/this.cols)*stepY;
   const w=stepX-9,h=stepY-9;
   const chosen=j===this.cursor;
   let active=(isCat&&a.items[id])||(m==="seed"&&a.seed===id)||(m==="cook"&&a.bins[item[1]]&&a.bins[item[2]])||
    (m==="market"&&fav(a,id))||(m==="gift"&&category(id)===visitors[a.guest][2])||(m==="invite"&&id===a.guest);
   box(c,x,y,w,h,12,chosen?"#355770":active?"#35334a":"#1c314e",chosen?"#f7d698":active?"#e1ba7d91":"#accad138");
   const name=isCat?item.name:m==="seed"?plants[id]:item?item[0]:m==="beast"?names[id]:products[id];
   const kind=isCat?"decor":m==="seed"?"plant":m==="beast"?"pet":m==="invite"?"guest":"stock";
   const size=m==="beast"?108:m==="invite"?105:isCat?70:m==="seed"?62:69;
   const cx=m==="invite"?x+w*.5:x+size*.5+9;
   const cy=m==="invite"?y+size+4:y+h*.5+size*.5;
   icon(c,this,kind,m==="cook"?28+id:m==="invite"?item[1]:id,cx,cy,size);
   const lx=m==="invite"?cx:x+size+(m==="beast"?60:11),ly=m==="invite"?y+h-42:y+h/2-11;
   const align=m==="invite"?"center":"left",limit=m==="invite"?w-20:w-size-(m==="beast"?66:16);
   label(c,lx,ly,name,m==="seed"?16:18,active?gold:silk,align,"sans-serif",limit);
   label(c,lx,ly+25,this.caption(id),isCat?14:15,active?gold:mist,align,"sans-serif",limit);
   this.area(x,y,w,h,"choose",id);
  }
  label(c,190,yy+hh-52,"方向键选择　·　F 确认　·　Esc 返回"+(last>1?"　·　[  ] 翻页":""),17,mist);
  if(last>1){
   this.button(c,952,yy+hh-75,139,"‹  上一页","prev");
   this.button(c,1106,yy+hh-75,139,"下一页  ›","next");
  }
 }
 draw(c){
  c.save();this.hit.length=0;
  backdrop(c,this);
  this.sort.sort(byDepth);
  for(const o of this.sort){
   if(this.edit&&o.type==="decor"&&o.i===this.edit.id)continue;
   const dim=(o.type==="decor"||o.type==="via"||o.type==="market")&&o.y>this.p.y&&o.y-this.p.y<156&&abs(o.x-this.p.x)<89;
   c.globalAlpha=dim?.53:1;
   paint(c,this,o);c.globalAlpha=1;
  }
  if(this.spark>0){
   c.save();c.globalAlpha=min(1,this.spark*2);
   this.api.pet(c,this.summon,this.p.x+112,this.p.y-28-26*sin(this.spark*2),138,-1,"cast",1-this.spark/1.55);
   c.restore();
  }
  if(!this.api.lite){
   c.save();
   for(const d of this.dust)if(d.life>0){
    c.globalAlpha=min(1,d.life*1.6);c.fillStyle=this.summon===0?"#a5fbff":gold;
    c.beginPath();c.ellipse(d.x,d.y,1.7,4.2,d.life*3,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  if(!this.mode){
   const curr=this.near();
   for(const node of this.nodes)marker(c,this,node,node===curr);
   this.top(c);
  }else if(this.edit){spotlight(c,this);this.top(c);}
  else{
   c.fillStyle="#08153280";c.fillRect(0,0,1440,810);
   if(this.mode==="fishing"){
    box(c,403,514,634,193,22);
    label(c,720,556,"锦鳍鱼　·　等浮标进入金色水纹",22,gold,"center","serif");
    box(c,492,593,456,11,5,"#487899","");
    box(c,666,591,108,15,5,"#f4d78b","");
    box(c,714+this.catchX()*220,581,12,35,5,"#f1fffb","#d5eaff");
    this.button(c,585,639,270,"收线　F","fish",true);
    this.button(c,865,639,125,"返回 Esc","back");
   }else this.sheet(c);
  }
  if(this.life>0){
   c.globalAlpha=clamp(this.life*3,0,1);
   const ww=min(834,max(298,this.toast.length*18+56)),ty=this.mode?770:121;
   box(c,720-ww/2,ty-21,ww,42,18,"#182840f0","#efdc94ac");
   label(c,720,ty+1,this.toast,17,gold,"center","sans-serif",ww-20);
  }
  c.restore();
 }
}
