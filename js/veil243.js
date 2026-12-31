// Show the next physical key, even while earlier inputs wait for contact.
// Only the gold countdown runs against the player's time to respond.
import {gem,glint,stroke,oval,ring,sat} from "./flowInk241.js";
import {bonus245} from "./weave243.js";
const boostLabels=Array.from({length:51},(_,i)=>"增伤 +"+bonus245(i)+"%");
const {min,max}=Math;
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
export {silk245 as weaveSilk243} from "./silk245.js";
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
 // A small pennant records confirmed damage. The four diamonds only reflect
 // queued inputs and cannot raise this number on their own.
 const n=ending?a.last:a.count;
 if(n>0&&!broken){
  const cap=n>=50,line=cap?gold:n>=20?"#ffb990":pink;
  c.translate(0,30);
  c.beginPath();c.moveTo(-52,0);c.lineTo(-41,-9);c.lineTo(41,-9);c.lineTo(52,0);
  c.lineTo(41,9);c.lineTo(-41,9);c.closePath();
  c.fillStyle=ink;c.fill();stroke(c,line,.9);
  c.font=metric;c.fillStyle=cap?gold:pearl;
  c.fillText(boostLabels[min(n,50)],0,0,72);
  for(let i=0;i<4;i++){
   const x=(i<2?-1:1)*(i===1||i===2?41:52);
   gem(c,x,0,i<a.buffered?4:2.5,i<a.buffered?gold:line,.75);
  }
 }
 c.restore();
}
