import {arc242,range242,timing242,wind242} from "./post242.js";
// Wind-up training post. Paint the metal, timber and inlays once at 3×.
// Its vanes pivot on the two bolts, pendants lag behind and the clock turns.
const ink="#41263f",gold="#ffe7a1",shade="#ac572e",paper="#fff9dc",teal="#285773";
let frame,arm,pendant,ring,core,ice,broken,armor,feather,sword,agate,opal,jade;
function plate(w,h,ox,oy,paint){
 const cv=document.createElement("canvas");
 cv.width=w*3;cv.height=h*3;
 const c=cv.getContext("2d");
 c.setTransform(3,0,0,3,ox*3,oy*3);
 c.lineJoin=c.lineCap="round";
 function ramp(a,b,...tones){
  const g=c.createLinearGradient(a,0,b,0);
  tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));
  return g;
 }
 function path(d,fill,edge=ink,weight=1.5){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p);}
 }
 function circle(x,y,r,fill,edge,width=1.5){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
 }
 paint(c,path,circle,ramp);
 return cv;
}
function gem(light,mid,dark){
 return plate(40,40,20,20,(c,path,dot)=>{
  dot(0,0,16,dark,gold,1);
  path("M0 -15L12 0 0 15 -12 0Z",mid,ink,1.4);
  path("M0 -14L0 1 -11 0Z",light,null);
  path("M0 1L11 0 0 14Z",dark,null);
  path("M0 12L-9 2 0 6Z",light,null);
  path("M0 -10Q.8 -1.5 8 0Q.8 .6 0 10Q-1 1 -8 0Q-1 -1.5 0 -10",paper,null);
  dot(-5,-6,1.5,"white");
 });
}
export function bakeDummy241(){
 if(frame||typeof Path2D==="undefined"||typeof document==="undefined")return;
 frame=plate(72,96,36,89,(c,path,dot,ramp)=>{
  const brass=ramp(-28,28,"#854526","#ef9941","#fff5c0","#df9240","#ae542e","#ffc964");
  const wood=ramp(-19,19,"#5d2b3b","#a34e36","#ef9756","#cb7347","#6d3540","#ac5152");
  path("M-27 -12Q-12 -20 12 -17L27 -11 30 -5Q0 7 -30 -5Z","#483451",ink,2.2);
  path("M-27 -12Q0 -6 27 -12L30 -7Q0 3 -30 -7Z",brass);
  path("M-18 -75Q0 -83 18 -75L15 -18Q5 -12 -15 -18Z",wood,ink,2);
  for(let x=-13;x<16;x+=6)path(`M${x} -67l${-x*.08} 49`,null,"#713543",1);
  path("M-22 -23Q0 -17 22 -23L24 -12Q0 -4 -24 -12Z",teal);
  path("M-21 -23Q0 -18 21 -23L22 -19Q0 -14 -22 -19Z",brass,ink,1);
  path("M-23 -14Q0 -8 23 -14L23 -10Q0 -4 -23 -10Z",brass,ink,1);
  path("M-19 -74L-25 -81Q-7 -76 0 -87Q7 -76 25 -81L19 -74Q0 -70 -19 -74Z",brass,ink,1.8);
  path("M-19 -78Q-6 -73 0 -84Q6 -73 19 -78",null,paper,1.3);
  path("M0 -86L5 -80 0 -73 -5 -80Z","#92f5fa",shade,1.1);
  path("M-17 -68Q0 -65 17 -68M-15 -31L-9 -28M13 -31L8 -28",null,gold,1.3);
  for(let x=-14;x<=14;x+=28)dot(x,-14,1.8,gold,shade,.7);
  path("M0 -22L6 -15 0 -7 -6 -15Z",gold,ink,1);
  path("M0 -20L3 -15 0 -11 -3 -15Z","#6baed1",null);
 });
 arm=plate(48,50,7,29,(c,path,dot,ramp)=>{
  const brass=ramp(1,38,"#a64a2a","#fca94b","#fff1ab","#eb9144");
  path("M-3 -8Q22 -9 38 -26Q36 -10 26 -4L32 -5Q27 6 18 7L22 8Q16 16 0 14Z",brass,ink,2);
  path("M2 -5Q19 -6 34 -20Q30 -10 19 -2L26 -3Q20 6 6 6Z",teal,shade,1.3);
  path("M4 -4Q18 -5 31 -17Q19 -3 4 -1Z","#a1f3fb",null);
  path("M4 4L21 -1Q15 5 4 4",gold,null);
  path("M3 11L15 9Q9 14 3 11",paper,null);
  dot(2,1,6.3,brass,ink);dot(2,1,3.5,ink,gold,.8);dot(1,0,1.7,"#bdfdff");
  dot(16,9,2.5,brass,ink,.8);
 });
 pendant=plate(16,34,8,2,(c,path,dot)=>{
  path("M0 0V18",null,ink,2.3);
  path("M0 0V18",null,gold,1);
  path("M0 8L5 15 0 26 -5 15Z","#c3702a",ink,1.3);
  path("M0 10L3 15 0 23 -3 15Z","#60deff",gold,1);
  dot(0,4,2.1,"#e96662",ink,.8);
  dot(0,27,1.9,gold,ink,.7);
 });
 ring=plate(62,62,31,31,(c,path,dot,ramp)=>{
  const brass=ramp(-24,24,"#faa64d","#fff4ab","#c46634","#ffde85","#ea7c3b");
  dot(0,0,25.5,brass,ink,2.1);
  dot(0,0,22.6,"#2b2e59",shade,1);
  dot(0,0,18.4,brass,gold,.7);
  for(let i=0;i<24;i++){
   c.rotate(Math.PI/12);
   if(i%6===0)path("M0 -29L4 -22 0 -15 -4 -22Z",brass,shade,1);
   else path("M0 -22V-20",null,i%2?"#ffe7a1":"#edac79",1.35);
  }
 });
 armor=plate(50,82,5,36,(c,path,dot,ramp)=>{
  const bronze=ramp(-2,39,"#ae5f38","#ffecae","#d68141","#fff2ba","#ab5331");
  const enamel=ramp(4,31,"#311e41","#6e345a","#943854","#362348");
  path("M0 -16L17 -32 21 -19 37 -28 33 -12 43 -5 36 27 21 42 4 34Z",bronze,ink,1.9);
  path("M5 -14L16 -26 19 -11 34 -13 40 -3 34 24 21 37 6 31Z",enamel,shade,1.1);
  for(let i=0;i<3;i++){
   c.save();c.translate(0,i*10);
   path("M6 5L22 12 38 -1 36 6 22 19 6 12Z",bronze,ink,1.1);
   path("M8 7L22 14 34 4",null,gold,1.2);
   c.restore();
  }
  path("M2 -12L17 -21 29 -15 41 -18 37 -3 22 9 6 3Z",bronze,ink,2);
  path("M6 -11L17 -17 27 -11 37 -14 33 -4 22 5 9 1Z",enamel,shade,1);
  path("M22 -15L30 -7 22 4 14 -7Z",bronze,ink,1);
  path("M22 -12L27 -7 22 0 17 -7Z","#d94158",shade,.8);
  path("M22 -11L26 -7 22 -7 18 -6Z","#fff7d7",null);
  dot(10,-6,1.6,gold,ink,.7);dot(33,-8,1.6,gold,ink,.7);
 });
 feather=plate(53,63,6,45,(c,path,dot,ramp)=>{
  const silver=ramp(0,42,"#69599d","#f8ebff","#aaeadf","#fffced","#64caba");
  const jade=ramp(-4,44,"#2d5d91","#3493ad","#8cfbec","#fffce7");
  for(let i=0;i<3;i++){
   c.save();c.translate(0,i*7);c.scale(1-i*.15,1-i*.23);
   path("M0 -4Q30 -17 45 -42Q44 -4 8 4L0 5Z",silver,ink,1.8);
   path("M5 -2Q30 -14 42 -33Q29 -6 7 1Z",jade,"#348491",.7);
   path("M11 -6Q32 -17 38 -27",null,"#f3ffed",1.2);
   c.restore();
  }
  dot(4,5,6.4,gold,shade,1);
  dot(4,5,4.4,"#1b707a",ink,1);
  dot(3,4,2,"#bffff2");
 });
 sword=plate(88,36,13,18,(c,path,dot,ramp)=>{
  const blade=ramp(6,70,"#652c49","#dc5251","#ff9765","#fffde8");
  path("M-10 -2L6 -3 6 3 -10 2Z",gold,ink);
  path("M2 -4Q36 -3 68 -15Q58 0 38 3L11 5 3 4Z",blade,ink,1.9);
  path("M13 2Q45 1 64 -12Q56 -2 39 2L14 4Z",paper,null);
  path("M14 -2Q42 -3 61 -11",null,gold,1.1);
  path("M8 -12L13 -4 12 7 7 12 4 3Z",gold,ink,1.3);
  dot(0,0,7,gold,ink,1.7);dot(0,0,4,"#a43754",shade,1);
  dot(-.8,-1.2,1.8,paper);
 });
 agate=gem("#ffe593","#ff685a","#8a2443");
 jade=gem("#d4fff8","#6bffe3","#186485");
 opal=gem("#f9ead0","#c472c5","#572e85");
 core=gem("#d8faff","#54c3f4","#504297");
 ice=gem("#ceffff","#62ffff","#1368bb");
 broken=gem("#fffac2","#ffbd56","#a93335");
}
export function drawDummy241(c,o,t,lite=false){
 if(!frame)return;
 const u=lite?0:Math.sin(t*2.8);
 const recoil=Math.min(1,(o.recoil||0)*6);
 const lift=Math.min(1,(o.lift||0)*.02);
 const open=(o.broken>0?.36:o.frozen>0?.07:.04+u*.038)-recoil*.38-lift*.14;
 const swing=lite?0:Math.sin(t*3.2-.6)*.08-(o.pushX||0)*recoil*.65;
 const type=o.post242,guard=o.watch242;
 const wind=guard?.wind||0,slash=guard?.slash||0;
 const brace=wind?1-wind/wind242:0,flash=slash/.26;
 const gap=o.broken>0?Math.min(1,o.broken*3,(1.8-o.broken)*14):0;
 c.drawImage(frame,-36,-89,72,96);
 for(let side=-1;side<=1;side+=2){
  c.save();
  c.scale(side,1);c.translate(18,-48);c.rotate(open);
  if(type==="armor"){
   c.translate(3+gap*12,-1+gap*5);
   c.rotate(gap*.34);
   c.drawImage(armor,-5,-36,50,82);
   c.restore();
   continue;
  }
  if(type==="aerial"){
   c.translate(0,-5);
   c.rotate(.26*u-.12*lift);
   c.drawImage(feather,-6,-45,53,63);
  }else c.drawImage(arm,-7,-29,48,50);
  if(guard){
   c.translate(13,-2);
   // Tension, whip and settling are continuous on either side of impact.
   const slashArc=flash?(.38*Math.sin(Math.PI*flash)-1.64*flash**5):-1.64*brace*brace;
   c.rotate(.94+slashArc*(Math.cos(guard.angle)*side>=0?1:.65));
   c.scale(.74,.85);
   c.drawImage(sword,-13,-18,88,36);
   c.restore();
   continue;
  }
  c.translate(16,9);c.rotate(swing*side-open*.7);
  c.drawImage(pendant,-8,-2,16,34);
  c.restore();
 }
 c.translate(0,-49);
 c.save();c.rotate(lite||o.frozen>0?0:t*.31+recoil*.18);
 c.drawImage(ring,-31,-31,62,62);
 c.restore();
 const r=19.5+u*.55-recoil*1.7;
 const center=type==="aerial"?jade:type==="armor"?opal:guard?agate:core;
 c.drawImage(o.broken>0||wind>0&&wind<=timing242?broken:o.frozen>0?ice:center,-r,-r,r*2,r*2);
}

function strokeRing(c,radius,start,end,color,width){
 c.lineWidth=width;
 c.strokeStyle=color;
 c.beginPath();
 c.arc(0,0,radius,start,end);
 c.stroke();
}
export function postField242(c,o,x,y,t,lite=false){
 const s=o.watch242;
 if(!s||(!s.wind&&!s.slash))return;
 c.save();
 c.translate(x,y);
 c.rotate(s.angle);
 const impact=s.wind<=0;
 const beat=s.wind<=timing242;
 const a=arc242,r=range242;
 const phase=impact?1:1-s.wind/wind242;
 const edge=beat?"#ffe899":"#fb6677";
 const highlight=beat?"#fff9e6":"#ffc0b8";
 c.lineJoin=c.lineCap="round";
 if(!impact){
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-a,a);c.closePath();
  c.fillStyle=beat?"#ffad332d":"#cd214132";c.fill();
  c.strokeStyle="#53122ac9";c.lineWidth=3.9;c.stroke();
  c.strokeStyle=edge;c.lineWidth=2;c.stroke();
  strokeRing(c,r-6,-a,a,highlight,1.2);
  strokeRing(c,18+(r-26)*phase,-a,a,edge,2.5);
  for(let i=-4;i<=4;i++){
   c.save();
   c.rotate(i*a/4);
   c.fillStyle=i===0?highlight:edge;
   c.beginPath();c.moveTo(r-1,0);
   c.lineTo(r-9,3);c.lineTo(r-(i===0?21:14),0);c.lineTo(r-9,-3);
   c.closePath();c.fill();c.restore();
  }
 }else{
  c.globalAlpha=Math.min(1,s.slash*6);
  const progress=1-s.slash/.26;
  const end=lite?a:a*(Math.min(1,progress*2)*2-1);
  if(s.side<0)c.scale(1,-1);
  strokeRing(c,r-5,-a,end,"#cc4150a6",11);
  strokeRing(c,r-1,-a,end,"#ffe5b1",3.2);
  strokeRing(c,r-12,-a,end,"#fff9e5",1.2);
  strokeRing(c,r-18,-a,end,"#ffd470",2.2);
  c.rotate(end);
  c.lineWidth=3;c.strokeStyle="#ffefd7";
  c.beginPath();c.moveTo(15,0);c.lineTo(r,0);c.stroke();
 }
 c.restore();
}
