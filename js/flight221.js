// Air currents and vertical travel run on the same 120 Hz clock as horizontal flight.
// Only discoveries survive landing. There is no second position to restore on load.
const {max,min,sin,cos,exp,hypot}=Math;
const clamp=(v,lo,hi)=>max(lo,min(hi,v));
export function flightState(raw){
 const n=raw?.found;
 return {found:Number.isSafeInteger(n)&&n>=0&&n<=15?n:0};
}
export const drifts=[
 {name:"翡翠浮庭",x:296,y:445,lo:320,hi:420,id:0,quality:2,clue:"升至 320 米以上　·　Z 上升",story:"露弥拨开悬在云顶的露珠。藤蔓后面有一枚碧绿的蛋，随着她的呼吸，轻轻撞了一下掌心。",action:"把它裹进围巾"},
 {name:"雾帆号残骸",x:1918,y:757,lo:18,hi:420,id:1,quality:1,clue:"按 G 离鞍滑翔，靠近断帆",story:"桅杆响了两声。露弥借着侧风掠过裂口，抱住在吊床上滚来滚去的蛋。吊床上还绣着一只猫爪。",action:"解开吊床"},
 {name:"星纹遗迹",x:1490,y:1320,lo:18,hi:98,id:3,quality:2,clue:"降至 98 米以下　·　X 俯冲",story:"最后一道星纹亮了。水镜里，幼小的影子划动四肢，一路游向露弥的倒影。一枚蓝色的蛋浮出水面。",action:"捧起水镜中的蛋"},
 {name:"洄游星鲸",x:1015,y:680,lo:135,hi:270,id:2,quality:3,clue:"与幼鲸并行　·　135 至 270 米",story:"幼鲸在云海里翻了个身，背鳍托着一颗发热的蛋。原来鲸群偏离航道，是为了送这位小乘客回家。",action:"向鲸群道谢"}
];
export const winds=[
 {x:555,y:803,r:138,key:"rise",name:"上升气流"},
 {x:1910,y:425,r:160,key:"twist",name:"龙卷风"},
 {x:2410,y:830,r:173,key:"storm",name:"雷暴"},
 {x:790,y:1130,r:139,key:"rainbow",name:"极光带"}
];
export function flightDeck(){
 return {alt:180,lift:0,tilt:0,glide:false,shift:0,launch:1,drive:0,
  current:"",storm:0,struck:false,flash:0,veil:0,fx:0,fy:0,guide:-1,
  barrel:0,flame:0,spray:0,
  drifts:drifts.map((o,i)=>({kind:"drift",title:o.name,index:i,h:176,x:o.x,y:o.y,hidden:false}))};
}
export function canVisit(d,i){
 const o=drifts[i],meters=Math.round(d.alt);
 return !!o&&meters>=o.lo&&meters<=o.hi&&(i!==1||d.glide);
}
export function discoverDrift(s,d,i){
 if(!Number.isInteger(i)||!canVisit(d,i)||s.flight221.found&1<<i)return false;
 s.flight221.found|=1<<i;
 return true;
}
export function toggleGlide(d,face=1){
 d.glide=!d.glide;d.shift=.52;d.launch=face;
 d.flame=d.barrel=0;
 if(d.glide)d.lift=114;
 return d.glide;
}
export function findDrift(d,t){
 const m=d.drifts[3];
 m.x=drifts[3].x+179*sin(.32*t);m.y=drifts[3].y+93*sin(.51*t);
}
export function heightTarget(d,p,k,h,auto){
 const rise=!!k.KeyZ,drop=!!k.KeyX;
 d.fx=d.fy=0;d.current="";
 d.shift=max(0,d.shift-h);
 d.barrel=max(0,d.barrel-h);d.flame=max(0,d.flame-h);
 d.struck=false;d.flash=max(0,d.flash-h);
 let lift=rise&&!drop?159:drop&&!rise?-235:d.glide?-8:0;
 for(const q of winds){
  const dx=p.x-q.x,dy=p.y-q.y,dist=hypot(dx,dy);
  if(dist>q.r)continue;
  d.current=q.key;
  const k=1-dist/q.r;
  if(q.key==="rise"&&!drop)lift+=k*316;
  if(q.key==="twist"&&d.alt<315){
   const omega=(auto?.53:1)*3.2*k;
   d.fx=-(dy+.33*dx)*omega;d.fy=(dx-.33*dy)*omega;
   if(!drop)lift+=k*269;
  }
  break;
 }
 if(d.current==="storm"&&d.alt<305){
  d.storm+=h;
  if(d.storm>=1.12){d.storm=0;d.struck=true;d.flash=.36;}
 }else d.storm=0;
 d.lift+=(lift-d.lift)*(1-exp(-10*h));
 const prev=d.alt;
 d.alt=clamp(d.alt+d.lift*h,18,420);
 if(d.alt>=420||d.alt<=18)d.lift=0;
 d.drive+=((drop&&d.alt>18?1:0)-d.drive)*(1-exp(-5*h));
 d.veil+=((d.current==="rainbow"||d.alt>307?1:0)-d.veil)*(1-exp(-3*h));
 d.tilt+=(-d.lift*.0014-d.tilt)*(1-exp(-6*h));
 d.spray=(prev<114)!==(d.alt<114)?1:max(0,d.spray-2.4*h);
 return 1+.49*d.drive+.13*(d.current==="rainbow")-(d.glide?.19:0);
}
export function skyTrail(d,m,cast){
 if(cast==="boost"&&m.id===0&&!d.glide)d.barrel=.56;
 if(cast==="dive"&&m.id===2&&!d.glide)d.flame=.67;
}
export function currentName(d){
 if(d.current==="storm")return d.alt>=305?"雷暴上空":"雷暴　·　升至 305 米";
 if(d.current==="twist")return d.alt>=315?"风眼上空":"龙卷风　·　升至 315 米";
 if(d.current==="rise")return "乘风上升";
 if(d.current==="rainbow"||d.alt>307)return "极光带";
 return d.glide?"展翼滑翔":d.alt<102?"云下":"云海";
}
