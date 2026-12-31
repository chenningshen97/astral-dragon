// Show the next physical key, even while earlier inputs wait for contact.
// Only the gold countdown runs against the player's time to respond.
import {gem,glint,glow,stroke,oval,ring,sat,TAU} from "./flowInk241.js";
import {tuning242} from "./tempo242.js";
const {sin,cos,min,max,PI}=Math;
const pink="#ff92ac",rose="#fe467a",wine="#531d40",gold="#ffdc84",pearl="#fff7db",ink="#15132afa";
const defaults=["J","U","I","O","L"],keys=defaults.slice();
let mapping=null;
export function weaveKeys243(s,label){
 const m=s.sky?.keymap;
 if(m!==mapping){
  mapping=m;
  for(let i=0;i<keys.length;i++)keys[i]=label(s,"Key"+defaults[i]);
 }
}
export function ready243(f,slot){
 const a=f.weave,key=a?.prompt??a?.next;
 if(f.weapon!==1||!a)return false;
 if(slot===3)return (a.canEnd??(key>=-1&&a.count>=4))&&f.cd[7]<=0;
 return key>=-1&&key===slot;
}
// Two swept ribbons, each with a silk underside and a sharp edge. They sit
// behind the sprite, leaving her hands, blades and the enemies readable.
function silk(c,reach,fall,w,edge){
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(reach*.42,w*2,reach*.78,-fall*.12,reach,-fall);
 c.bezierCurveTo(reach*.74,-fall*.10-w,reach*.43,-w,0,0);
 c.fillStyle=wine;c.fill();
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(reach*.48,w,reach*.78,-fall*.12,reach,-fall);
 c.bezierCurveTo(reach*.74,-fall*.10-w,reach*.43,-w,0,0);
 c.fillStyle=rose;c.fill();stroke(c,edge,1.15);
}
export function weaveSilk243(c,f,x,y,lite=false){
 const a=f?.weave;
 if(f?.weapon!==1||!a||!(a.end>0||a.flash>0||a.count>=4))return;
 const end=a.end>0,burst=sat(a.flash/.19),u=end?1-sat(a.end/.6):1-burst;
 const reach=min(8,a.count)*3+77,edge=a.count>=4||end?gold:pink;
 const t=f.clock;
 c.save();c.translate(x,y-17);
 c.globalAlpha*=min(1,tuning242.fx*tuning242.blade)*(end?sin(PI*Math.sqrt(u)):.35*sat(a.count/4)+.62*burst);
 if(lite)c.globalAlpha*=.69;
 if(end){
  const r=1-(1-u)**3;
  ring(c,0,10,39+r*139,12+r*35,gold,2.6*(1-u)+.2);
  if(!lite){
   glow(c,1,0,-29,159,.51,.77);
   for(let j=0;j<12;j++){
    const b=j*TAU/12+u*.5;
    glint(c,cos(b)*r*163,sin(b)*r*82-44-u*40,j%2?5:10,j%2?pink:pearl);
   }
  }
 }
 for(let side=-1;side<=1;side+=2){
  c.save();c.scale(side,1);
  const flap=sin(t*7+side*.55)*7;
  if(end){
   const v=1-(1-u)**4;
   c.rotate(-.21+u*.33);
   silk(c,67+91*v,32+84*v,21,gold);
   c.rotate(.39);
   silk(c,47+74*v,18+44*v,13,pink);
   if(!lite){c.rotate(.29);silk(c,40+59*v,17+22*v,7,pearl);}
  }else{
   const r=reach+27*u,h=46+flap+34*burst;
   silk(c,r,h,5+burst*5,edge);
   if(!lite){
    c.rotate(.14);
    silk(c,r*.88,h*.86,2+burst*3,pink);
    glint(c,r*.88,h*-.86,3+5*burst,pearl);
   }
  }
  c.restore();
 }
 c.restore();
}
function wing(c,color){
 c.beginPath();c.moveTo(0,-12);c.lineTo(50,-12);c.lineTo(63,0);
 c.lineTo(50,12);c.lineTo(0,12);c.closePath();
 c.fillStyle=ink;c.fill();stroke(c,color,1.15);
}
const metric="bold 12px system-ui",keyFace="bold 20px system-ui",word="bold 14px system-ui";
export function weaveCue243(c,f,x,y,ground=false,scale=1){
 const a=f?.weave;
 if(f?.weapon!==1||!a)return;
 const key=a.prompt??a.next,show=key>=-1,queued=!show&&a.buffered>0;
 const ending=a.end>0,broken=!show&&!queued&&a.fade>0&&a.last>0&&a.reason;
 if(!show&&!queued&&!ending&&!broken&&!a.count)return;
 const map=ground?keys:defaults,window=show&&a.open&&!a.buffered;
 const ready=ready243(f,3);
 const edge=window||ending?gold:pink;
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
 if(!show){
  if(!ending&&broken)c.globalAlpha*=sat(a.fade*4);
  for(let i=0;i<2;i++){wing(c,edge);c.scale(-1,1);}
  c.font=word;c.fillStyle=ending?gold:broken?pink:pearl;
  c.fillText(ending?"绯影终舞 ×"+a.last:queued?(ready?map[4]+" 可收尾":"已预输入"):broken?a.reason+" · "+a.last+" 连":"连舞 ×"+a.count,0,0,106);
 }else{
  const k=map[key+1];
  const beat=window?1-sat((a.phase-a.gate)/max(.001,1-a.gate)):1;
  for(let i=0;i<2;i++){
   wing(c,edge);
   const d=22+29*beat;
   c.fillStyle=window?gold:rose;c.fillRect(18,10,d-18,2.5);
   gem(c,d,11,3.8,pearl,1);
   c.scale(-1,1);
  }
  c.font=metric;c.fillStyle=pearl;
  c.fillText(a.count?"×"+a.count:"起手",-37,0,29);
  c.fillStyle=ready?gold:window?pearl:pink;
  c.fillText(ready?map[4]+" 终":window?"接":"可按",37,0,30);
  oval(c,0,0,20,20,ink);
  ring(c,0,0,18,18,edge,1.25);
  gem(c,0,0,20,window?gold:wine,1);
  gem(c,0,0,16,window?pearl:"#271a3b",1);
  c.font=k.length>1?word:keyFace;c.fillStyle=window?wine:pearl;
  c.fillText(k,0,.5,24);
  if(window){glint(c,0,-19,6,pearl);glint(c,0,19,5,pearl);}
 }
 c.restore();
}
