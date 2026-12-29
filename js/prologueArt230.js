// The bell is the focus of the thirteenth chime. All gradients, bevels,
// star fields and silhouettes are drawn once when the story scene opens.
import {spiritGlow} from "./spiritArt217.js";
const {min,max,cos,sin,PI}=Math,T=PI*2;
const smooth=q=>q*q*(3-2*q);
const unit=q=>min(1,max(0,q));
function tile(w,h,draw){
 const el=document.createElement("canvas");el.width=w;el.height=h;
 const c=el.getContext("2d");c.translate(w/2,h/2);draw(c);
 return el;
}
function paint(c,d,fill,stroke,line=1){
 const path=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(path);}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke(path);}
}
function bloom(c,x,y,r,color){
 const orb=c.createRadialGradient(x,y,0,x,y,r);
 orb.addColorStop(0,color);orb.addColorStop(1,color.slice(0,7)+"00");
 c.fillStyle=orb;c.fillRect(x-r,y-r,r*2,r*2);
}
function gold(c,r){
 const g=c.createLinearGradient(-r,0,r,0);
 for(const [f,v] of [[0,"#ab5d37"],[.12,"#ffdf87"],[.31,"#fff9cf"],[.46,"#f5b750"],[.7,"#b26939"],[.87,"#ffd880"],[1,"#fffbdb"]])g.addColorStop(f,v);
 return g;
}
function chime(c){
 c.scale(2,2);c.lineJoin="round";c.lineCap="round";
 const g=gold(c,29),ink="#763c37";
 paint(c,"M0 -55Q-5 -45 -17 -40Q-9 -36 0 -28Q9 -36 17 -40Q5 -45 0 -55Z",g,"#fff1bd",1.3);
 paint(c,"M0 -50L5 -41L0 -35L-5 -41Z","#4babbf","#fff8c0");
 paint(c,"M0 -48L1 -42L-3 -40Z","#e1fcff");
 for(const f of [-1,1]){
  c.save();c.scale(f,1);
  paint(c,"M0 -29 C16 -38 28 -20 43 -36 C37 -19 25 -15 16 -20 C22 -17 33 -15 38 -17 C29 -6 16 -9 8 -20Z","#73def2","#fff0b8",1.3);
  paint(c,"M8 -29 Q25 -21 38 -30 M14 -24 Q22 -15 33 -15",null,"#f7fff9",1.6);c.restore();
 }
 paint(c,"M-31 14 C-14 4 -30 -29 0 -29 C30 -29 14 4 31 14 Q0 29 -31 14Z",g,ink,3);
 paint(c,"M-26 9Q0 0 26 9L23 1 Q0 -7 -23 1Z","#594183","#ffda88");
 paint(c,"M-17 -4Q-16 -22 -3 -24Q-12 -16 -11 -5Z","#fffce2");
 paint(c,"M-31 14Q0 1 31 14Q0 27 -31 14Z","#60374b","#ffd98b",2);
 paint(c,"M0 -11L8 -2L0 8L-8 -2Z","#2f8ec6","#fff7c9",1.8);
 paint(c,"M0 -9L0 -2L-6 -2Z","#bdffee");
 paint(c,"M0 12L6 19L0 28L-6 19Z",g,"#fff3c0",1.3);
 paint(c,"M0 28 C-14 40 5 45 -9 58 C8 54 1 38 0 28Z","#83d6f7","#fff6cf");
}
function sky(c){
 // A pair of uneven, crescent-shaped edges with a view into deep space.
 c.scale(1.5,1.5);
 const slit="M48 -149 C36 -91 90 -79 99 -53 Q69 -57 79 -37 Q114 -15 175 -35 C130 -6 82 -5 67 21 Q63 42 84 54 C12 42 -4 99 -51 145 Q-46 100 -62 82 L-84 56 Q-58 34 -81 20 Q-112 4 -169 28 C-144 6 -74 -10 -80 -42 Q-86 -50 -111 -59 C-57 -35 15 -75 48 -149Z";
 const edge=new Path2D(slit);
 const g=c.createLinearGradient(-34,-110,22,118);
 g.addColorStop(0,"#6faefb");g.addColorStop(.19,"#292b7a");g.addColorStop(.5,"#121837");g.addColorStop(.78,"#30215e");g.addColorStop(1,"#cf72cb");
 for(const [n,hue] of [[39,"#6d9cec24"],[23,"#939df953"],[12,"#62ddfb64"],[6,"#70f2ff"]]){
  c.lineJoin="round";c.strokeStyle=hue;c.lineWidth=n;c.stroke(edge);
 }
 c.save();c.clip(edge);c.fillStyle=g;c.fillRect(-185,-160,370,320);
 bloom(c,-62,9,68,"#7653d6ce");bloom(c,47,-42,70,"#2e83f3ac");
 bloom(c,39,57,68,"#d185edbe");bloom(c,-26,-65,46,"#aaeaff9d");
 for(let j=0;j<375;j++){
  const x=(j*79.71)%250-125,y=sin(j*734)*97+sin(j*63)*27;
  c.fillStyle=j%7?"#c7deff":"#fff9bb";
  c.globalAlpha=.37+.61*sin(j*9)**2;
  c.beginPath();c.arc(x,y,j%13?.65:1.55,0,T);c.fill();
 }
 c.restore();c.strokeStyle="#f8fffa";c.lineWidth=2;c.stroke(edge);
 paint(c,"M-181 36L-101 -3L-105 -19L-61 -39M48 -154L35 -69L86 -43M-49 133L-22 82L-38 71L47 52L52 25L94 3L182 -39",null,"#ffdd98",1.6);
}
function dial(c){
 c.scale(1.5,1.5);
 for(const radius of [125,128,145]){
  c.beginPath();c.arc(0,0,radius,0,T);c.strokeStyle=radius===128?"#fae8acdb":"#c8eaff8f";
  c.lineWidth=radius===145?.8:1.3;c.stroke();
 }
 for(let i=0;i<13;i++){
  c.rotate(T/13);
  paint(c,"M0 -154L8 -141L0 -118L-8 -141Z","#304777","#fff0af",1.25);
  paint(c,"M0 -149L4 -141L0 -130L-4 -141Z",i===12?"#fff0a2":"#9df7ff");
  paint(c,"M0 -151L2 -140L-3 -141Z","#ffffff");
  paint(c,"M8 -139 Q34 -124 55 -125 M9 -135Q31 -123 39 -122",null,"#ffe79e");
  c.fillStyle="#fff1ad";
  for(let j=0;j<3;j++){c.rotate(T/52);c.fillRect(-.9,-145,1.8,j===1?8:4);}
  c.rotate(-T*3/52);
 }
}
export function preludeKit(){
 return {
  bell:tile(190,250,chime),sky:tile(600,516,sky),dial:tile(480,480,dial),
  veil:tile(512,288,c=>{c.scale(1,.64);const g=c.createRadialGradient(0,0,65,0,0,299);
   g.addColorStop(0,"#11142b00");g.addColorStop(.78,"#0a122951");g.addColorStop(1,"#090c2cbb");
   c.fillStyle=g;c.fillRect(-256,-231,512,462);}),
  shadow:tile(128,32,c=>{c.scale(1,.25);bloom(c,0,0,63,"#071024d9");}),
  hour:tile(64,64,c=>{bloom(c,0,0,32,"#6be7ff66");paint(c,"M0 -30Q1 -2 22 0Q1 2 0 30Q-2 1 -22 0Q-2 -1 0 -30Z","#fffdda");}),
  bar:tile(206,32,c=>{
   paint(c,"M-95 0L-83 -9H83L95 0L83 9H-83Z","#292038","#ffe9aa",1.6);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);paint(c,"M85 0L92 -6L100 0L92 6Z","#9e4c50","#ffdfa2",1.5);
    paint(c,"M89 0L92 -4L95 0Z","#ffebc1");c.restore();
   }
  })
 };
}
export function riftOpen(age){return smooth(unit(age/.83));}
export function drawRift(c,kit,t,age,lite){
 const open=riftOpen(age);if(!open)return;
 c.save();c.translate(803,207);
 c.scale(open,.64+open*.36);c.globalAlpha=open;
 spiritGlow(c,1,0,0,205);c.drawImage(kit.sky,-200,-172,400,344);
 c.save();c.rotate(lite?-.1:-.1+t*.074);c.drawImage(kit.dial,-160,-160,320,320);c.restore();
 if(!lite)for(let j=0;j<13;j++){
  const a=j*T/13-PI/2-.1+t*.074,x=141*cos(a),y=141*sin(a),r=7+14*unit(1-Math.abs(j-(age*5%13)));
  c.drawImage(kit.hour,x-r,y-r,r*2,r*2);
 }
 c.save();c.translate(0,lite?0:4*sin(t*2.8));c.rotate(lite?0:sin(t*2.4)*.17);
 c.drawImage(kit.bell,-47.5,-62.5,95,125);
 spiritGlow(c,1,0,-4,11+3*cos(t*3));c.restore();
 c.restore();
}
export function drawThread(c,kit,t,age,lite){
 if(lite||age<.6)return;
 const k=unit((age-.6)/1.32);
 c.save();c.globalCompositeOperation="lighter";
 for(let j=0;j<25;j++){
  const q=(t*.45+j*.04)%1;if(q>k)continue;
  const x=803+114*q+68*sin(T*q)*sin(q*PI),y=239+216*q,r=3+7*sin(q*PI);
  c.globalAlpha=.68*sin(q*PI);
  c.drawImage(kit.hour,x-r,y-r,r*2,r*2);
 }
 c.restore();
}

// A short dodge in front of Lumi and a returning hop. The feet ease in/out
// horizontally while the arc and ground contact remain on separate planes.
export function cubStep(n,age){
 const k=unit(age/(n===3?.44:.56));
 return n===3?smooth(k):n===4?1-smooth(k):0;
}
export function drawCub(c,kit,img,n,t,age,awake,lite){
 const retreat=cubStep(n,age),x=880-retreat*163,y=578+retreat*22;
 const bounce=lite?0:sin(retreat*PI),hop=bounce*(awake?37:19);
 c.save();c.translate(x,y);
 c.drawImage(kit.shadow,-97+hop*.34,-24,194-hop*.68,46);
 c.translate(0,-hop);c.rotate((lite?0:sin(t*3)*.011)+bounce*(awake?.084:-.085));
 const h=(awake?151:119)+(lite?0:sin(t*3)*2.6);
 spiritGlow(c,2,0,-48,91+sin(t*3)*6);
 c.scale((n===3?h:-h)/293,h/293);
 if(awake){
  c.drawImage(img,270,312,306,293,-153,-293,306,293);
  if(n===4){
   const m=riftOpen(age),r=m*(19+2*cos(t*2));
   c.save();c.translate(-61,-230);
   spiritGlow(c,1,0,0,r*1.7);
   c.strokeStyle="#f5fdff";c.lineWidth=2.9;c.lineCap="round";
   for(let i=0;i<6;i++){
    c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);
    c.moveTo(-.26*r,-.69*r);c.lineTo(0,-.49*r);c.lineTo(.26*r,-.69*r);c.stroke();
   }
   c.restore();
  }
 }else c.drawImage(img,575,349,293,252,-170,-293,340,293);
 c.restore();
}
export function drawWolfLife(c,kit,hits){
 c.drawImage(kit.bar,-103,-224);
 for(let i=0;i<3-hits;i++){
  const x=-79+i*53;
  c.fillStyle="#f46273";c.fillRect(x,-213,51,10);
  c.fillStyle="#ffb38d";c.fillRect(x,-213,51,3);
  c.fillStyle="#fff2bf";c.fillRect(x,-213,51,1);
 }
}
