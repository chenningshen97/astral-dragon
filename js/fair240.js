import {fairNames,fairReward} from "./fairState240.js";
import {zones} from "./book240.js";
import {background,sprite,skyDust,bakeGlows} from "./railPaint240.js";
import {gleam,oval,clamp} from "./pdActors240.js";

const {PI,sin,cos,abs,floor,min,max,hypot}=Math,tau=2*PI;
const pages=[
 ["今晚，给末班车留一盏怎样的灯？","按上方灯谱从左到右选纸灯，串成一条灯街。","一串花灯",["挂在桥头","放进河里"],["过桥的孩子数到最后一盏，第一次没怕黑。","灯顺水漂向旧站。桥洞里亮起了另一座小城。"],["那盏桥头灯，一直有人替它添油。","昨晚河上又有一串小灯逆流而来。"]],
 ["树冠在寄信。听，这是叶子敲的暗号。","看风铃依次亮起，再按相同顺序敲响。R 重听。","一曲林间回音",["回信给树顶","送给幼鹿"],["云里飞来一封叶笺，信上画着一座新桥。","小鹿一路摇着风铃，领回三只走散的伙伴。"],["那座桥终于搭好。站在上面，就能摸到云。","鹿群来过了，脚印在树下绕成一个圈。"]],
 ["别急着落锤。只有龙鳞透出金色，火候才对。","金梭进入亮区时敲击。趁热连锻三次。","一片会唱歌的龙鳞",["铸成小铃","修好车轴"],["幼龙醒了。铃声像它听过的第一声心跳。","老车轴又能转了，锻火偷偷往袖口擦了擦脸。"],["今天小龙也在等铃响，听见了吗？","车轮滚过桥头，再也听不见吱呀声了。"]],
 ["镜湖里有一尾鱼，背上背着一整夜的星星。","等浮标亮起，按住收线，松开卸力。别让线崩断。","一尾星纹鲤",["放归镜湖","送到上游"],["涟漪中多了一轮小月亮。它认识你了。","原来它想回家。上游那群小鱼等了好久。"],["那条鲤鱼总在岸边朝我吐泡泡。","上游传来消息，小星鲤学会跳过瀑布啦。"]],
 ["井底有三片古瓷。看细沙的纹路，别敲碎它们。","翻开沙格。数字提示周围八格还剩几片古瓷。","一只雨季的陶碗",["留在井边","带回博物馆"],["第一滴雨落进陶碗，旅人又用这口井喝到了水。","拼起的裂纹像极了老城的街道。我们给它重新命名。"],["井旁多了一个摊子。好久没喝到冰甜的泉水了。","馆里多了一排小脚印，孩子们都来找那条老街。"]],
 ["往天幕上添一笔吧。天上的星星也会想家。","连上发光的星点。记得看清星星上的数字。","一幅归途星图",["标出返乡路","描出新航线"],["第一列归来的车，车窗里全是笑着的人。","星轨又向远处延伸了一截。旅途还有下一站。"],["他们这次回来，带来了许多新的名字。","昨天从新航线捎来了第一封明信片。"]]
];
const gold="#ffdea0",white="#fff6e8",muted="#c5d8ef",dark="#10203af0",ink="#24223e",teal="#92ead2",pink="#ffb9bf";
const dyes=[pink,teal,gold,"#c9baff"],notes=["bellPet","bellCall","bellStep","bellBloom"];
const faces=["樱","叶","月","星"],bells=["风","溪","雨","云"];
const keys=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6"];
const pattern=[[0,2,3,1,2],[3,1,0,2,0],[1,3,2,3,0],[2,0,1,3,1]];
const charts=[
 [743,383,877,286,961,444,1107,407,1183,284,1283,319],
 [744,430,874,316,1010,393,1105,462,1223,388,1191,274],
 [750,368,926,430,994,297,1130,292,1262,399,1042,473]
];
const x0=1003;
function box(c,x,y,w,h,r,bg,border="#ba9967",width=1.4){
 c.beginPath();c.roundRect(x,y,w,h,r);if(bg){c.fillStyle=bg;c.fill();}
 if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}
}
function text(c,label,x,y,size,color=white,w=620,font=false,align="center"){
 c.font=font?"bold "+size+"px 'Noto Serif CJK SC',SimSun,serif":"600 "+size+"px system-ui,sans-serif";
 c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(label,x,y,w);
}
function line(c,x,y,X,Y,color=gold,width=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function button(c,x,y,w,label,active=false){
 box(c,x-w*.5,y-27,w,54,13,active?gold:"#284462",active?"#fff0d5":"#809cbc");
 text(c,label,x,y,20,active?ink:white,w-22);
}
function seedOrder(n,seed){
 const order=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){
  seed=(seed*1664525+1013904223)>>>0;
  const j=(seed>>>8)%(i+1),v=order[i];order[i]=order[j];order[j]=v;
 }
 return order;
}
export class Fair240{
 constructor(i,api){
  this.i=i;this.api=api;this.local=api.d.fair.locals[i];this.color=zones[i][9];
  this.t=this.round=0;this.glow=globalThis.document?bakeGlows():null;
  this.hour=api.hour??18;this.rain=!!api.rain;this.night=this.hour>=18||this.hour<6;this.actor={rain:this.rain};
  this.reset();
 }
 reset(){
  const seed=(this.hour+this.round*31+this.local.bond+(this.api.d.days||0)+this.rain*2);
  this.state="play";this.clock=this.progress=this.misses=this.tension=this.reel=this.glint=this.fx=0;
  this.orderStars=seedOrder(6,seed+18);this.order=pattern[seed%4];this.chart=charts[seed%3];
  this.sites=seedOrder(12,seed+45).slice(0,3);this.dug=0;this.focus=0;
  this.lastNote=this.pulse=-1;this.delay=1.5+(seed%5)*.25;this.hold=false;
  this.status="";this.step(0);
 }
 blur(){this.hold=false;}
 cue(s,k,hit=-1){
  this.status=s;this.fx=.74;this.pulse=hit;this.api.sound(k);
 }
 miss(line){
  this.misses++;this.cue(line,"bellStep");
 }
 win(){
  this.state="choose";this.hold=false;
  this.score=this.misses<1?3:this.misses<3?2:1;
  this.api.sound("bellBloom");this.glint=1;
 }
 choose(n){
  if(this.state!=="choose")return;
  this.reward=fairReward(this.api.d,this.i,n,this.score);
  this.state="after";this.glint=1;this.api.save();this.api.sound("evolve");
 }
 found(n){return this.sites.includes(n);}
 count(n){
  let count=0;
  for(const j of this.sites)if(!(this.dug&1<<j)&&abs(n%4-j%4)<=1&&abs(floor(n/4)-floor(j/4))<=1)count++;
  return count;
 }
 act(n){
  if(this.state!=="play")return;
  const i=this.i;
  if(i<=1){
   if(n<0||n>3||i===1&&this.demonstrate)return;
   if(n!==this.order[this.progress]){this.miss(i?"看清下一枚亮起的铃。":"这盏灯的花色不对。");return;}
   this.cue(i?"回声回应了你。":"灯影落进河里。",notes[n],n);
   if(++this.progress===5)this.win();
  }else if(i===2){
   if(this.fx>.5)return;
   if(abs(this.hot-this.shuttle)>.114){this.miss("火候未到，再试一锤。");return;}
   this.cue("锤下溅起金色火星。","bellBloom",this.progress);
   if(++this.progress===3)this.win();
  }else if(i===3){
   if(!this.hold&&this.clock<this.delay)this.miss("还没咬钩，再等一等。");
   this.hold=true;
  }else if(i===4){
   if(n<0||n>=12||this.dug&1<<n)return;
   this.focus=n;this.dug|=1<<n;
   if(!this.found(n)){
    this.misses++;
    this.cue("看看这片沙土旁边。","bellStep");return;
   }
   this.cue("找到了蓝釉碎片。","bellPet",n);
   if(++this.progress===3){
    this.misses=max(0,this.misses-4);this.win();
   }
  }else{
   if(n!==this.orderStars[this.progress]){this.miss("看下一颗闪光的星。");return;}
   this.cue("星点连成了线。",notes[n%4],n);
   if(++this.progress===6)this.win();
  }
 }
 step(h){
  this.t+=h;this.glint=max(0,this.glint-h);this.fx=max(0,this.fx-h);
  if(this.state!=="play")return;
  this.clock+=h;
  if(this.i===1){
   this.demonstrate=this.clock<3.22;
   const j=floor((this.clock-.24)/.56);
   if(this.demonstrate&&j>=0&&j<5&&j!==this.lastNote){
    this.lastNote=j;this.cue("",notes[this.order[j]],this.order[j]);
   }
  }
  if(this.i===2){
   this.shuttle=.5+.48*sin(this.clock*(this.api.lite?1.62:2.24));
   this.hot=this.progress===1?.26:this.progress===2?.56:.79;
  }
  if(this.i===3&&this.clock>=this.delay){
   if(this.clock-h<this.delay)this.cue("咬钩了！","bellPet");
   this.tension=clamp(this.tension+h*(this.hold?.53+.14*sin(this.clock*4):-.77));
   if(this.tension>=1){
    this.hold=false;this.reel=this.tension=0;this.delay=this.clock+1.6;
    this.miss("线断了，鱼还在附近。");return;
   }
   this.reel=clamp(this.reel+h*(this.hold?.38:-.083));
   if(this.reel>=1)this.win();
  }
 }
 key(code,down){
  if(!down){if(code==="Space"||code==="Enter")this.hold=false;return;}
  if(code==="Escape"){this.blur();return this.api.finish();}
  const n=keys.indexOf(code),go=code==="Enter"||code==="Space";
  if(this.state==="after"){
   if(go){this.round++;this.reset();}
   return;
  }
  if(this.state==="choose"){
   if(n===0||n===1)this.choose(n);
   return;
  }
  if(this.i===4){
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[code];
   if(step)this.focus=(this.focus+12+step)%12;
   if(go)this.act(this.focus);
  }else if(this.i===1&&code==="KeyR"){
   this.clock=0;this.lastNote=this.pulse=-1;this.progress=0;this.step(0);
  }else if(this.i===2||this.i===3){
   if(go)this.act(0);
  }else if(n>=0)this.act(n);
 }
 pointer(x,y,down){
  if(!down){this.blur();return;}
  if(x>1254&&x<1410&&y>=23&&y<=84)return this.key("Escape",true);
  if(x<630||x>1380)return;
  if(this.state==="after"){
   if(x>=851&&x<=1155&&y>520&&y<584)this.key("Enter",true);
  }else if(this.state==="choose"){
   if(x>=731&&x<=1275&&y>417&&y<479)this.choose(0);
   else if(x>=731&&x<=1275&&y>497&&y<560)this.choose(1);
  }else if(this.i<2){
   if(this.i===1&&y>526&&y<580)return this.key("KeyR",true);
   if(y>302&&y<492&&x>701&&x<1305)this.act(floor((x-701)/151));
  }else if(this.i===4){
   if(x>=748&&x<1256&&y>=230&&y<518)this.act(floor((x-748)/127)+4*floor((y-230)/96));
  }else if(this.i===5){
   for(let j=0;j<6;j++)if(hypot(x-this.chart[j*2],y-this.chart[2*j+1])<43)return this.act(this.orderStars[j]);
  }else if(y>=190&&y<613)this.act(0);
 }
 draw(c){drawFair(c,this);}
}


// Scenic art is the same camera plate as the current region. The changes in
// the host's diorama persist when the player comes back to the same village.
const landmark=[3,6,0,6,5,8], relics=[10,23,16,11,4,18,22,24,8,5,21,6];
function scene(c,f){
 const {i,t,api,local:a}=f,q=sin(t*2.7),npc=api.img("folk240");
 background(api,c,i,-125,0,1580,888);
 c.fillStyle=f.night?"#10153c61":"#191a3521";c.fillRect(0,0,1440,810);
 sprite(c,api.img("post240"),landmark[i],3,3,265,541,468);
 if(a.choices)sprite(c,api.img("decor240"),relics[2*i+a.last],5,5,112,544,187);
 if(!api.lite&&f.glow)skyDust(f,c,i,t,55);
 oval(c,437,604,128,22,"#180e365e");
 c.save();c.translate(441,604);
 const rise=f.glint?sin(f.glint*PI):0;
 c.rotate(.012*sin(t*1.81));c.scale(1-.008*q,1+.013*q);
 sprite(c,npc,i+1,4,2,0,-rise*20,359);
 if(a.bond>=24){
  c.globalCompositeOperation="lighter";
  for(let n=0;n<7;n++){
   const x=117*cos(n*.44+.25),y=-313-79*sin(n*.44+.25)+q*5;
   gleam(c,x,y,6+3*cos(n+t),a.last?teal:gold);
  }
 }
 c.restore();
 oval(c,252,608,79,15,"#241a485a");
 const hop=abs(sin(2.2*t))*12;
 sprite(c,api.img("express240"),i,3,2,251,611-hop,151);
 if(api.hero)api.hero(c,136,631,154,1,"idle",0,f.actor);
 if(!api.lite&&f.glint){
  for(let n=0;n<20;n++){
   const u=1-f.glint,r=40+n%8*15+80*u;
   gleam(c,429+r*cos(n*1.7+u),440+r*sin(n*1.7+u),11*sin(PI*u),gold);
  }
 }
}
function lantern(c,x,y,k,t,ring,hot){
 c.save();c.translate(x,y);c.rotate(.062*sin(t+k*.9)+(hot?.12*sin(t*15):0));
 const color=dyes[k],base=hot?white:color;
 line(c,0,-67,0,-29,base,2);
 if(ring){
  c.beginPath();c.moveTo(-42,18);c.bezierCurveTo(-29,-5,-38,-38,0,-40);
  c.bezierCurveTo(38,-38,29,-5,42,18);c.closePath();
  c.fillStyle=base;c.fill();c.strokeStyle=gold;c.stroke();
  oval(c,0,18,41,10,ink);oval(c,0,18,37,7,"#61495c");
  line(c,0,18,0,35,gold,3);oval(c,0,35,5,5,base);
  box(c,-6,40,12,25,3,base,null);
 }else{
  oval(c,0,0,46,41,base);
  for(let j=-1;j<=1;j+=2){
   oval(c,j*36,-5,2,23,"#fffefa91",.14*j);
   const g=c.strokeStyle;c.strokeStyle="#4f213363";c.lineWidth=2;
   c.beginPath();c.ellipse(0,0,26+9*j,41,0,0,tau);c.stroke();c.strokeStyle=g;
  }
  box(c,-17,-45,34,8,2,ink,gold);box(c,-18,37,36,7,3,ink,gold);
  line(c,0,44,0,60,base,3);oval(c,0,52,5,5,gold);
  for(let z=-2;z<=2;z++)line(c,z,58,z*2,68,base,2);
 }
 text(c,(ring?bells:faces)[k],0,ring?-6:0,25,ink,65,true);c.restore();
}
function tune(c,f){
 const ring=f.i===1,t=f.t;
 for(let j=0;j<5;j++){
  const x=x0+83*(j-2),n=f.order[j];
  const on=j<f.progress,now=f.demonstrate&&f.lastNote===j;
  const seen=!ring||on||now||f.misses>=1&&j===f.progress;
  const col=seen?dyes[n]:"#536c88";
  if(j<4)line(c,x+26,255,x+56,255,on?gold:"#54718b");
  box(c,x-27,228,54,54,16,on?col:"#162c48",col,now?3:1.5);
  if(seen)text(c,(ring?bells:faces)[n],x,255,22,on?ink:col,41,true);
  else gleam(c,x,255,9,muted);
 }
 line(c,700,317,1306,317,"#cca66e",3);
 for(let i=0;i<4;i++){
  const x=777+151*i,hot=f.fx>.18&&f.pulse===i;
  if(hot&&f.glow)c.drawImage(f.glow,x-75,310,150,150);
  lantern(c,x,384,i,t,ring,hot);
  button(c,x,477,68,i+1,hot);
 }
 if(ring)button(c,x0,550,191,f.demonstrate?"听风铃……":"重听　  R");
 else text(c,"按数字 1 – 4 或点击纸灯",x0,550,18,muted);
}
function meter(c,y,value,fill){
 box(c,753,y,500,24,12,"#091323","#7f97ac");
 if(value>.003)box(c,756,y+3,max(4,494*value),18,9,fill,null);
}
function forge(c,f){
 const x=753+500*f.shuttle,burst=f.fx/.74;
 for(let i=0;i<3;i++){
  const a=848+156*i,b=296+6*sin(i+f.t*2);
  c.save();c.translate(a,b);
  if(f.glow)c.drawImage(f.glow,-82,-82,164,164);
  c.rotate(-.08+.07*sin(f.t*1.63+i));
  c.beginPath();c.moveTo(-51,-15);c.quadraticCurveTo(-9,-65,51,-15);
  c.quadraticCurveTo(46,24,0,61);c.quadraticCurveTo(-46,21,-51,-15);
  c.fillStyle=f.progress>i?"#ffe9ab":"#654466";c.fill();c.lineWidth=3;c.strokeStyle=gold;c.stroke();
  gleam(c,0,6,31,f.progress>i?"#d88542":"#feae64");
  c.restore();
 }
 meter(c,417,0,gold);
 box(c,753+500*f.hot-57,413,114,32,11,"#ec9256","#fff3b4",3);
 line(c,x,399,x,458,white,3);gleam(c,x,427,17,gold);
 if(burst&&f.progress&&f.pulse>=0&&!f.api.lite){
  for(let j=0;j<21;j++){
   const a=j*2.4,r=(1-burst)*(62+3*j),xx=848+156*(f.progress-1)+r*cos(a);
   gleam(c,xx,300+r*sin(a),8*burst,gold);
  }
 }
 button(c,x0,540,238,"落锤　  Space",true);
}
function angler(c,f){
 const x=x0+168*sin(f.t*1.46),bite=f.clock>=f.delay,y=325+5*sin(f.t*4);
 for(let n=0;n<20;n++){
  const z=736+(41*n)%526+8*sin(f.t+n),yy=247+(n*23)%102;
  oval(c,z,yy,12+7*sin(n+f.t*.79),1.2,"#9bdcf264");
 }
 c.save();c.translate(x,y);c.scale(cos(f.t*1.46)>0?1:-1,1);
 c.rotate(.068*sin(5*f.t));
 c.beginPath();c.moveTo(-44,0);c.lineTo(-77,-22);c.quadraticCurveTo(-62,0,-77,24);c.closePath();c.fillStyle=gold;c.fill();
 oval(c,0,0,54,25,"#f2ecd5");oval(c,-12,-8,26,12,"#ef8e68",.26);
 oval(c,26,-8,11,5,"#f2a563",-.26);oval(c,35,-3,4,5,ink);
 gleam(c,5,7,12,"#efc46b");c.restore();
 const offset=bite?sin(f.t*19)*5:sin(f.t*2.4)*3;
 line(c,817,226,x0,259+offset,"#d6fafd99",1.6);
 oval(c,x0,266+offset,13,21,bite?gold:"#e2998d");
 oval(c,x0,270+offset,12,5,white);line(c,x0,258+offset,x0,240+offset,white,3);
 if(bite)gleam(c,x0,232+offset,10,white);
 text(c,"进度",715,400,17,muted);meter(c,388,f.reel,teal);
 text(c,"拉力",715,448,17,muted);meter(c,436,f.tension,f.tension>.75?pink:gold);
 button(c,x0,542,324,bite?f.tension>.72?"松开卸力！":"按住 Space 收线":"等待浮标亮起……",bite);
}
function excavation(c,f){
 for(let j=0;j<12;j++){
  const x=811+127*(j%4),y=278+floor(j/4)*96;
  const turned=f.dug&1<<j,shard=turned&&f.found(j);
  box(c,x-57,y-42,114,84,14,shard?"#34778a":turned?"#293957":"#81553e",j===f.focus?white:turned?teal:"#d6aa6c",j===f.focus?3:1.2);
  if(shard){
   c.beginPath();c.moveTo(x-23,y-22);c.lineTo(x+24,y-18);
   c.lineTo(x+8,y+26);c.lineTo(x-17,y+19);c.closePath();
   c.fillStyle="#afe6fa";c.fill();gleam(c,x,y,18,"#2979bb");
  }else if(turned)text(c,f.count(j),x,y,29,teal);
  else{
   for(let k=0;k<4;k++)line(c,x-31-k*3,y+16-k*9,x+24+(k%3)*8,y+6-k*9,"#efbb8763",3);
   gleam(c,x+20,y-8,10,gold);
  }
 }
 text(c,"单击翻沙  ·  方向键选择  ·  Space 发掘",x0,552,18,muted);
}
function trace(c,f){
 const points=f.chart;
 for(let j=0;j<33;j++)gleam(c,681+(j*117)%665,215+(j*103)%290,3.8+1.9*sin(j+f.t),"#aec7fd82");
 for(let j=0;j<6;j++){
  const x=points[j*2],y=points[j*2+1],lit=j<f.progress;
  if(j>0&&lit)line(c,points[j*2-2],points[j*2-1],x,y,teal,3.6);
  if(f.glow&&lit)c.drawImage(f.glow,x-46,y-46,92,92);
  if(j===f.progress){
   c.beginPath();c.arc(x,y,43+3*sin(f.t*3),0,tau);c.strokeStyle=gold;c.lineWidth=2;c.stroke();
   for(let k=0;k<5;k++){
    const theta=tau*k/5+f.t*.61;
    gleam(c,x+44*cos(theta),y+44*sin(theta),9,gold);
   }
  }
  oval(c,x,y,31,31,lit?teal:"#364977");
  if(lit)gleam(c,x,y,25,white);
  text(c,1+f.orderStars[j],x,y,23,lit?ink:white);
 }
 text(c,"点击发光的星点，或按它对应的数字键",x0,552,18,muted);
}


function result(c,f){
 const page=pages[f.i],a=f.local,n=a.last;
 const choose=f.state==="choose";
 text(c,choose?"收获了"+page[2]:"这段约定被记下了",x0,220,28,gold,558,true);
 sprite(c,f.api.img("express240"),f.i,3,2,x0,346+4*sin(f.t*2.1),111);
 for(let j=0;j<3;j++)gleam(c,x0+52*(j-1),377,j===1?21:16,j<f.score?gold:"#7183a2");
 if(choose){
  for(let k=0;k<2;k++)button(c,x0,448+80*k,528,(k+1)+"　"+page[3][k]+(a.choices&1<<k?"　·　重温":"　·　初见"),!k);
 }else{
  const v=f.reward;
  text(c,page[3][n]+"　·　"+(a.choices===3?"故事已集齐":"故事 1 / 2"),x0,427,22,f.color);
  text(c,"情谊 +"+v.gain+(v.first?"　星票 +"+v.tickets:"")+ "　·　"+(a.bond>=24?"解锁星冠":"情谊达到 24 解锁星冠"),x0,475,18,muted);
  button(c,x0,551,292,"再来一次　  Enter",true);
 }
}
const tasks=[tune,tune,forge,angler,excavation,trace];
function drawFair(c,f){
 const {i,local:a,color}=f,page=pages[i],zone=zones[i];
 c.save();scene(c,f);
 box(c,37,32,497,99,23,dark,"#eddaa0bf");
 gleam(c,80,83,20,color);text(c,fairNames[i],118,68,33,gold,254,true,"left");
 text(c,zone[0]+"　·　"+(f.rain?"阵雨":f.night?"星夜":zone[4])+"　·　"+f.hour+" 时",118,105,17,white,356,false,"left");
 button(c,1332,53,152,"返回  Esc");
 box(c,633,104,740,512,27,dark,gold);
 box(c,641,112,724,496,22,null,"#eac67e5a");
 text(c,zone[2]+"的邀请",x0,155,25,gold,610,true);
 line(c,711,156,847,156,"#edd28a90");line(c,1159,156,1295,156,"#edd28a90");
 if(f.state==="play"){
  text(c,page[1],x0,195,19,muted,649);tasks[i](c,f);
  if(f.fx&&f.status)text(c,f.status,x0,589,16,white);
 }else result(c,f);
 box(c,75,648,1290,126,20,dark,"#f1d5a9c7");
 text(c,zone[2],122,688,24,color,190,true,"left");
 text(c,"情谊　"+a.bond+" / 100",280,689,17,muted,245,false,"left");
 text(c,"最佳　"+a.best+" / 3　　　故事　"+((a.choices&1)+(a.choices>>1))+" / 2",1308,689,18,gold,390,false,"right");
 const speech=f.state==="after"?page[4][a.last]:f.state==="choose"?"这是我们的共同收获。露弥，你想把它送去哪里？":a.choices?page[5][a.last]:page[0];
 text(c,"「"+speech+"」",117,734,24,white,1190,true,"left");
 c.restore();
}
