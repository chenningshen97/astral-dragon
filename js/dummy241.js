// Wind-up training post. Paint the metal, timber and inlays once at 3×.
// Its vanes pivot on the two bolts, pendants lag behind and the clock turns.
const ink="#41263f",gold="#ffe7a1",shade="#ac572e",paper="#fff9dc",teal="#285773";
let frame,arm,pendant,ring,core,ice,broken;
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
 c.drawImage(frame,-36,-89,72,96);
 for(let side=-1;side<=1;side+=2){
  c.save();
  c.scale(side,1);c.translate(18,-48);c.rotate(open);
  c.drawImage(arm,-7,-29,48,50);
  c.translate(16,9);c.rotate(swing*side-open*.7);
  c.drawImage(pendant,-8,-2,16,34);
  c.restore();
 }
 c.translate(0,-49);
 c.save();c.rotate(lite||o.frozen>0?0:t*.31+recoil*.18);
 c.drawImage(ring,-31,-31,62,62);
 c.restore();
 const r=19.5+u*.55-recoil*1.7;
 c.drawImage(o.broken>0?broken:o.frozen>0?ice:core,-r,-r,r*2,r*2);
}
