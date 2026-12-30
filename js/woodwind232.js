// All chart coordinates stay in the painted map's 1536 × 1024 space.
// Shadows, mist, light shafts and portable actor reflections are baked once.
const {min,max,abs,sin,cos,PI}=Math,T=PI*2;
const groves=[
 [315,351,1],[300,423,.83],[473,425,.85],[569,520,.78],[358,680,1.1],[483,699,.88],
 [605,725,1],[695,682,.9],[847,695,.92],[992,672,.86],[1203,578,1],[1304,657,.84],
 [1163,478,1],[226,753,.82],[725,900,.76],[1030,865,.74],[720,346,.91]
];
const panes=[[255,484],[331,494],[227,493],[405,357],[543,808],[574,804],[741,466],[839,471],[867,499],[920,493],[997,355],[342,792],[269,791],[1280,783],[1128,621],[1228,781],[989,854]];
const pools=[
 [[185,615,59,19,1],[229,583,47,12,1],[346,554,36,9],[705,650,62,16],[796,631,43,12],[843,652,23,7],[392,397,44,11],[402,627,54,14],[589,689,41,12],[702,848,30,10],[1203,582,46,12],[1342,523,35,11],[946,696,46,12],[1140,813,52,11],[239,337,60,14],[622,371,52,13],[1097,677,43,11,1]],
 [[1239,613,64,14,1],[1383,596,46,11,1],[758,679,61,12],[846,688,42,9],[538,667,42,10],[367,643,33,9],[704,230,49,13]]
];
// Roof peaks and tree crowns over routes. The foreground fades only where it
// would cover the player's face. It never obscures the route marker or a menu.
const silhouettes=[
 [537,449,37,47,1],[710,810,50,57,1],[1100,626,43,46,1],[915,684,36,25,0],
 [1163,514,39,28,0],[589,674,42,31,0],[437,731,39,30,0],[262,359,26,20,0],
 [345,463,25,19,0],[510,509,27,30,0],[679,681,34,27,0],[1160,434,36,33,0]
];
const blades=[[229,321],[606,653],[560,663],[448,684],[640,688],[715,704],[763,632],[323,450],[824,641],[1222,583],[1173,531],[1134,515],[1208,629],[740,310],[555,437],[1053,400],[397,652],[908,666],[999,671]];
let shafts,canopy,mist,mirror;
function canvas(x,y){
 const pic=document.createElement("canvas");pic.width=x;pic.height=y;
 return pic.getContext("2d");
}
function ring(c,x,y,w,h,color,width=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,T);
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
export function bakeWoodwind(){
 if(mirror||typeof document==="undefined")return;
 mirror=canvas(460,250);
 const a=canvas(360,450),b=canvas(200,108),m=canvas(220,86);
 const g=a.createLinearGradient(0,0,90,410);
 g.addColorStop(0,"#fffdd408");g.addColorStop(.5,"#ffef9c56");g.addColorStop(1,"#ffffed00");
 for(let j=0;j<9;j++){
  const x=150+sin(j*47)*74,r=6+3*(j%4);a.fillStyle=g;
  a.beginPath();a.moveTo(x,0);a.lineTo(x+r*.5,0);a.lineTo(x+134+r*2,450);a.lineTo(x+116,450);a.fill();
 }
 for(let j=0;j<150;j++){
  const f=j*2.399,r=Math.sqrt(j)*6.2;
  ring(b,100+r*cos(f),54+r*.48*sin(f),6+j%12,4+j%6,"#142b4278");
 }
 const h=m.createRadialGradient(110,43,0,110,43,42);
 h.addColorStop(0,"#e1eff9a3");h.addColorStop(1,"#d5faff00");
 m.translate(110,43);m.scale(2.58,1);m.translate(-110,-43);m.fillStyle=h;m.fillRect(0,0,220,86);
 shafts=a.canvas;canopy=b.canvas;mist=m.canvas;
}
const damp=w=>w.sky.weather==="rain"||w.sky.weather==="storm";
function close(w,x,y,r){
 return x+r>w.cx&&y+r>w.cy&&x-r<w.cx+w.W/w.zoom&&y-r<w.cy+w.H/w.zoom;
}
export function woodwind(c,w,t){
 if(!mirror||w.map||w.lite)return;
 const rain=damp(w),dark=w.sky.night;
 c.save();
 if(!w.layer){
  if(dark||w.sky.phase==="dusk"){
   c.globalCompositeOperation="lighter";
   for(const a of panes)if(close(w,a[0],a[1],22)){
    c.globalAlpha=.43+.066*sin(t*3.7+a[0]);c.drawImage(mist,a[0]-11,a[1]-7,22,14);
    c.fillStyle="#ffb52a";c.fillRect(a[0]-2,a[1]-2,4,5);
   }
   c.globalCompositeOperation="source-over";
  }
  for(let i=0;i<groves.length;i++){
   const a=groves[i],x=a[0],y=a[1],k=a[2];
   if(!close(w,x,y,130))continue;
   const drift=sin(t*1.39+i*2)*2+cos(t*.81+x)*1.5;
   c.globalAlpha=rain?.117:.21;c.drawImage(canopy,x-61+drift,y-11,112*k+drift,46*k);
   if(!rain&&!dark&&i%2===0){
    c.globalAlpha=.37+.093*cos(i*3+t*.6);c.drawImage(shafts,x-144+drift*2,y-240,226*k,302);
   }
   for(let j=0;j<3;j++){
    const f=(t*.19+.34*j+i*.61)%1;
    c.globalAlpha=sin(f*PI)*.7;c.fillStyle=i%4===0?"#ffdf87":"#bce874";
    c.beginPath();c.ellipse(x-31+f*62+6*sin(9*f+i),y-53+61*f,2.7,1.06,t*3+i+j,0,T);c.fill();
   }
  }
 }
 for(const a of pools[w.layer]){
  const x=a[0],y=a[1],r=a[2];
  if(!(a[4]||rain)||!close(w,x,y,r))continue;
  c.globalAlpha=1;
  ring(c,x,y,r,a[3],"#407c9b49");ring(c,x,y,r*.995,a[3],"#d1ffff66",.65);
  ring(c,x-r*.27,y+4,r*.54,a[3]*.51,"#c7e6fa50");
 }
 c.restore();
}
// A single small, reusable buffer per game. Sample strips starting at the
// heel; compress vertical distance and displace the far edge in the breeze.
export function wetActors(c,w,t,paint,chart){
 if(!mirror||w.map||w.lite||w.mount.id>=0)return;
 const p=w.p;
 for(const a of pools[w.layer]){
  const x=a[0],y=a[1],r=a[2],b=a[3];
  if(!(a[4]||damp(w))||abs(x-p.x)>r+69||p.y-y>b||p.y-y<-59)continue;
  c.save();c.beginPath();c.ellipse(x,y,r,b,0,0,T);c.clip();
  c.globalAlpha=.24;c.translate(x,y);c.scale(1,-.46);
  c.drawImage(chart,x-r,y-b*2.2,r*2,b*4.4,-r,-b*2.2,r*2,b*4.4);
  c.translate(p.x-x,(y-p.y)/.46);
  mirror.setTransform(2,0,0,2,230-2*p.x,190-2*p.y);
  mirror.clearRect(p.x-115,p.y-95,230,125);paint(mirror,w,t);
  for(let n=0;n<16;n++){
   const f=n/16;
   c.globalAlpha=.31+.22*f;
   c.drawImage(mirror.canvas,0,250*f,460,15.625,-115+sin(t*4+n*1.13)*(1.8-f),125*f-95,230,8.1);
  }
  c.restore();
 }
}
export function woodlandFront(c,w,t,chart){
 if(w.map||w.lite||!mirror)return;
 const p=w.p,rain=damp(w);
 c.save();
 if(!w.layer){
  if(w.mount.id!==0&&w.mount.id!==2){
   for(const a of silhouettes){
    const x=a[0],y=a[1],r=a[2],h=a[3];
    if(abs(x-p.x)>r+39||p.y>y+5||p.y<y-h-10)continue;
    c.save();c.beginPath();
    if(a[4]){c.moveTo(x-r,y);c.lineTo(x,y-h);c.lineTo(x+r,y);c.closePath();}
    else c.ellipse(x,y-h*.5,r,h*.6,0,0,T);
    c.clip();c.globalAlpha=min(.65,(5+y-p.y)*.06,.04*(h+10-y+p.y));
    c.drawImage(chart,x-r,y-h,r*2,h,-sin(t*2)*.64+x-r,y-h,r*2,h);c.restore();
   }
  }
  for(const a of blades){
   const x=a[0],y=a[1];if(!close(w,x,y,46))continue;
   const reach=max(0,1-abs(p.y-y)/16);
   for(let j=-6;j<=6;j++){
    const u=x+j*3.8,v=y+sin(j*71)*1.4;
    const n=reach*max(0,1-abs(p.x-u)/17);
    const push=sin(t*2+u*.137)*2.1+j*.64+Math.sign(u-p.x)*n*8;
    const h=(5+3.55*cos(j*3.86))*(1-.42*n);
    c.fillStyle=j%2?"#57913ec7":"#85aa35d6";
    c.beginPath();c.moveTo(u-2,v);c.quadraticCurveTo(u,v-h,u+push,v-h);c.lineTo(u+1,v);c.fill();
   }
  }
 }
 for(const f of w.traces){
  const age=t-f.t;
  if(f.layer!==w.layer||age>.42||age<0)continue;
  let wet=rain;
  if(!wet)for(const a of pools[w.layer])if(a[4]&&abs(a[0]-f.x)<a[2]&&abs(a[1]-f.y)<a[3]+9){wet=true;break;}
  if(wet){
   c.globalAlpha=.78-age*1.72;ring(c,f.x,f.y,3+age*32,1+age*10,"#dcffff",1.02);
   for(let j=-1;j<=1;j+=2)ring(c,f.x+j*age*30,f.y+age*(84*age-30),.83,1.39,"#efffff");
  }
 }
 if(rain||w.sky.weather==="mist"){
  for(let i=0;i<16;i++){
   const x=((i*231.3+t*14)%1836)-150,y=(i*375.7)%1024;
   if(close(w,x,y,235)){c.globalAlpha=.24;c.drawImage(mist,x-228,y-50,456,100);}
  }
 }
 if(rain){
  c.lineWidth=.67;c.strokeStyle="#efffff";c.beginPath();
  for(let i=0;i<160;i++){
   const x=w.cx+((i*379+1000-(t*92)%1000)%1000),y=w.cy+((i*97+t*432)%677);
   c.moveTo(x,y);c.lineTo(x-2.4,y+12);
  }
  c.globalAlpha=.46;c.stroke();
  for(const a of pools[w.layer])if(close(w,a[0],a[1],a[2])){
   for(let j=0;j<4;j++){
    const f=(t*1.52+j*.36+a[0]*.129)%1;
    c.globalAlpha=.87*(1-f);ring(c,a[0]+a[2]*.76*cos(j*11+a[0]),a[1]+a[3]*.44*sin(j*12.3),f*7.6,f*2.8,"#e6ffff",.82);
   }
  }
 }
 c.restore();
}
