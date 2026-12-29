// Six pivoted pieces on the princess and four on the sea dragon. Every matte,
// caustic and highlight is baked once; the fight shares the main render clock.
import {W,H,groundOutline} from "./world.js";
const {sin,cos,PI,min,max}=Math,TAU=2*PI;
const pearl="#fff4c4",aqua="#77fffa";
let rig,zone,floor;
const clamp=x=>min(1,max(0,x));
function surface(w,h){const el=document.createElement("canvas");el.width=w;el.height=h;return el;}
function ray(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x+.12*r,y-.12*r,x+r*.63,y);
 c.quadraticCurveTo(x+.12*r,y+.12*r,x,y+r);
 c.quadraticCurveTo(x-.12*r,y+.12*r,x-r*.63,y);
 c.quadraticCurveTo(x-.12*r,y-.12*r,x,y-r);c.fill();
}
function ring(c,x,y,r,col,w=0){
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 else{c.fillStyle=col;c.fill();}
}
function veil(hue){
 const img=surface(192,192),c=img.getContext("2d"),a=c.createRadialGradient(96,96,0,96,96,96);
 a.addColorStop(0,"#f1fffe");a.addColorStop(.17,hue+"da");a.addColorStop(.43,hue+"78");a.addColorStop(1,hue+"00");
 c.fillStyle=a;c.fillRect(0,0,192,192);return img;
}
function glow(c,x,y,r,gold=false){
 c.save();c.globalCompositeOperation="lighter";c.drawImage(gold?rig.warm:rig.cool,x-r,y-r,r*2,r*2);c.restore();
}
function makeRig(src){
 // All paths use 1254 atlas coordinates. Keep a circular underlap to cover
 // the attachment while the joint pivots, without doubling painted outlines.
 function cel(x,y,w,h,bounds){
   const img=surface(w,h),base=img.getContext("2d");
   base.translate(-x,-y);base.clip(new Path2D(bounds));
   base.drawImage(src,0,0,1254,1254);
   return {img,base,x,y};
 }
 function joint(o,x,y,w,h,ax,ay,under,path){
   const img=surface(w,h),c=img.getContext("2d"),mask=new Path2D(path),b=o.base;
   c.translate(-x,-y);c.clip(mask);c.drawImage(o.img,o.x,o.y);
   b.save();b.clip(mask);b.clearRect(x,y,w,h);
   b.beginPath();b.arc(ax,ay,under,0,TAU);b.clip();b.drawImage(src,0,0,1254,1254);b.restore();
   return {img,x:x-ax,y:y-ay,ax,ay};
 }
 const idle=cel(0,0,589,578,"M0 0H503L510 133L505 161L542 184H589V578H0Z");
 const hand=joint(idle,0,135,182,386,149,194,37,"M0 147L87 158L114 179L134 183L149 178L167 194L163 239L142 291L128 332L103 370L86 406L80 449L54 518H0Z");
 const silk=joint(idle,395,302,187,193,434,365,57,"M398 335L439 334L476 310L577 309L577 489L480 490L454 420L430 417L434 400L411 378Z");
 const locks=joint(idle,350,88,205,241,426,203,81,"M378 95H506V174L558 197V328H411L394 255L394 232L402 213L393 180L356 161Z");
 const dash=cel(512,0,742,579,"M512 0H1254V579H596V225L549 177L512 139Z");
 const sword=joint(dash,510,72,292,168,786,209,22,"M512 72H727L788 174L778 231L692 232L511 188Z");
 const train=joint(dash,1032,337,222,214,1095,415,63,"M1032 419L1095 352L1254 332V555H1090L1051 510Z");
 const veilArm=joint(dash,1020,193,234,167,1084,234,56,"M1062 214L1158 198L1159 247L1254 265V360L1184 357L1161 339L1123 306L1097 323L1064 315L1022 275Z");
 const dragon=cel(0,579,631,675,"M0 579H630L631 930L618 1030V1254H0Z");
 const jaw=joint(dragon,0,579,362,319,204,735,72,"M0 579H359L285 685L238 732L206 791L153 836L44 898H0Z");
 const fin=joint(dragon,116,1027,500,227,438,1085,86,"M123 1116L302 1062L384 1102L496 1030L617 1047V1254H116Z");
 const claw=joint(dragon,152,929,150,160,268,982,43,"M155 995L262 993L279 933L300 995L252 1087H152Z");
 const other=joint(dragon,0,930,139,130,98,989,35,"M0 936L84 947L121 980L102 1057H0Z");
 const jewel=surface(136,174),j=jewel.getContext("2d");
 j.translate(68,87);
 // Scalloped, faceted pearl lantern at the centre of each seal.
 const edge=j.createLinearGradient(-18,-56,25,56);
 edge.addColorStop(0,pearl);edge.addColorStop(.28,"#66e7e9");edge.addColorStop(.6,"#2a77ad");edge.addColorStop(1,"#141c58");
 for(let k=0;k<2;k++){
   j.scale(1,-1);j.fillStyle="#1a336a";j.lineWidth=3;j.strokeStyle="#ebbe7e";
   const path=new Path2D("M-42 -53Q-28 -39 -20 -62L0 -83L20 -62Q31 -40 42 -53Q25 -15 0 -28Q-25 -15 -42 -53Z");
   j.fill(path);j.stroke(path);
   j.strokeStyle="#fff1b3";j.lineWidth=1.5;
   j.beginPath();j.ellipse(0,-45,48,12,0,0,TAU);j.stroke();
   ray(j,0,-60,12,aqua);
 }
 const crystal=new Path2D("M0 -49L29 -13L23 14L0 51L-23 14L-29 -13Z");
 j.fillStyle=edge;j.fill(crystal);j.strokeStyle=pearl;j.lineWidth=2.6;j.stroke(crystal);
 j.fillStyle="#63dff3";j.fill(new Path2D("M0 -48L-11 1L0 49L26 -13L4 -3Z"));
 j.fillStyle="#e1fcff";j.fill(new Path2D("M0 -48L-11 1L-27 -12Z"));
 ray(j,1,0,22,pearl);
 const crest=surface(224,155),r=crest.getContext("2d"),fill=r.createLinearGradient(0,17,0,142);
 fill.addColorStop(0,"#edfffff7");fill.addColorStop(.29,"#4ce8eeeb");fill.addColorStop(.61,"#008fd3c6");fill.addColorStop(1,"#136acc00");
 r.fillStyle=fill;
 const breaker=new Path2D("M0 151Q45 122 67 65Q101 -13 148 29Q161 47 139 64Q153 35 128 39Q84 51 135 98L220 148Z");
 r.fill(breaker);
 r.strokeStyle="#d4ffffc9";r.lineWidth=3;
 for(let i=0;i<5;i++){
   r.beginPath();r.moveTo(8+i*8,142);r.bezierCurveTo(90+i*2,109,58+i*5,4,141,26+i);r.stroke();
 }
 for(let i=0;i<17;i++)ring(r,119+cos(i*3.7)*46,31+25*sin(i*3.7),1+i%4,"#ecffff");
 return {idle,hand,locks,silk,dash,sword,train,veilArm,dragon,jaw,claw,other,fin,jewel,crest,cool:veil("#1fd6ea"),warm:veil("#ffb054")};
}
export function bakeTide(assets,z){
 if(typeof document==="undefined")return;
 if(!rig&&assets.tideBoss219?.width)rig=makeRig(assets.tideBoss219);
 if(z===undefined||zone===z&&floor)return;
 zone=z;floor=surface(W,H);const c=floor.getContext("2d");
 c.drawImage(assets.altar219||assets.realm5,0,0,W,H);
 const a=c.createRadialGradient(768,521,142,768,521,819);
 a.addColorStop(0,"#05376c19");a.addColorStop(.68,"#05425c47");a.addColorStop(1,"#130e3dac");
 c.fillStyle=a;c.fillRect(0,0,W,H);
 groundOutline(z,c);c.rect(0,0,W,H);c.fillStyle="#050a3426";c.fill("evenodd");
 groundOutline(z,c);c.lineJoin="round";c.lineCap="round";c.setLineDash([1,8,4,8]);
 c.strokeStyle=z===3?"#a3f6ef9d":"#c8fff267";c.lineWidth=2;c.stroke();
}
function drawJoint(c,p,twist){
 c.save();c.translate(p.ax,p.ay);c.rotate(twist);c.drawImage(p.img,p.x,p.y);c.restore();
}
export function drawPrincess(c,assets,x,y,size,face,t,pose="idle",lite=false,wind=0){
 if(!rig)bakeTide(assets);
 if(!rig)return;
 const flap=lite?0:sin(t*2.37),lag=lite?0:sin(t*2.37-.98),breathe=lite?0:sin(t*3.09);
 const drake=pose==="dragon",attacking=pose==="attack",k=size/(drake?626:attacking?699:559);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality="medium";
 c.translate(x,y-6+k*(flap*13-11));
 c.scale(-face*k,k);c.rotate(.019*breathe+(attacking?.048*wind:-.017*wind));
 if(drake){
   c.translate(-254,-1180);
   drawJoint(c,rig.fin,-.113*lag-.08*wind);
   drawJoint(c,rig.other,.085*flap);
   c.drawImage(rig.dragon.img,0,579);
   drawJoint(c,rig.claw,.076*lag+.13*wind);
   drawJoint(c,rig.jaw,.055*breathe-.117*wind);
   glow(c,101,741,18+wind*14);
 }else if(attacking){
   c.translate(-942,-549);
   drawJoint(c,rig.train,-.095*lag);
   c.drawImage(rig.dash.img,512,0);
   drawJoint(c,rig.veilArm,.093*flap+.083*wind);
   drawJoint(c,rig.sword,.042*lag+.2*wind);
   glow(c,760,203,24+wind*18);
 }else{
   c.translate(-228,-563);
   drawJoint(c,rig.locks,.057*lag);
   drawJoint(c,rig.silk,-.112*lag);
   c.drawImage(rig.idle.img,0,0);
   drawJoint(c,rig.hand,.055*breathe+.125*wind);
   if(!lite){ray(c,241,215,8+wind*7,pearl);ray(c,270,61,7+flap*6,pearl);}
 }
 c.restore();
}
function aureole(c,x,y,r,t,power,lite){
 c.save();c.translate(x,y);c.rotate(lite?0:t*.18);
 ring(c,0,0,r,"#92fffda3",2);ring(c,0,0,r+6,"#ffe6a58a",1.5);
 for(let i=0;i<12;i++){
   c.rotate(PI/6);
   const l=(i%3?1:1.5)*(9+power*8);
   c.fillStyle="#3dbce669";c.strokeStyle="#fff0b7cd";c.lineWidth=1.45;
   c.beginPath();c.moveTo(-6,r);c.lineTo(0,r+l);c.lineTo(6,r);c.lineTo(0,r-l);c.closePath();c.fill();c.stroke();
   if(!lite)ray(c,0,r,5+sin(t*2+i)*3,pearl);
 }
 c.restore();
}
export function paintTideLord(v,m,x,y,t,assets,lite){
 if(!rig)bakeTide(assets);
 if(!rig)return false;
 const c=v.c,d=m.duel;
 if(d.beast219){
   drawPrincess(c,assets,x,y,105,-m.face,t,"dragon",lite);
   v.text("沧澜幼蛟",x,y-123,13,aqua);return true;
 }
 const charge=d.cast>0?1-max(0,d.cast-d.pass)/d.span:0,wind=sin(charge*PI*.91);
 const strike=max(d.strike*5,d.dashTime);
 const drake=m.phase===3,held=m.phase===4;
 const attacking=!drake&&!held&&(strike>0||d.cast>0&&(d.move==="dart"||d.move==="blade"));
 const size=(drake?332:attacking?243:held?167:192)*(1+.023*wind);
 const u=d.beat;
 // The drake plunges into the pearl, then the princess rises out of the foam.
 // Draw both forms from their own skeletons on opposite sides of the swell.
 const f=max(0,1-d.shift/.93),unveil=lite||!d.shift?1:clamp((f-.27)/.45);
 if(d.shift>0&&held&&!lite){
   const slide=f*f*(3-2*f);
   x=d.shiftX+(x-d.shiftX)*slide;
   y=d.shiftY+(y-d.shiftY)*slide;
 }
 if(d.shift>0&&!lite&&(drake||held)){
   const a=max(0,1-f*2.23);
   if(a>0){
     c.save();c.globalAlpha=a;
     drawPrincess(c,assets,x,y+19*(1-a),held?332:192,-m.face,u,held?"dragon":"idle",false,.6*a);
     c.restore();
   }
 }
 c.save();c.translate(x,y);c.scale(1,.24);
 ring(c,0,0,size*.42,"#0d204672");ring(c,0,0,size*.44,"#87fff9ad",2);
 c.restore();
 if(!lite||held)aureole(c,x,y-m.size*.59,held?98:size*.49,u,wind,lite);
 if(d.shift>.02&&!lite){
   c.save();c.globalAlpha=sin(PI*f)*.76;
   c.save();c.translate(x,y-84);c.rotate(f*3);
   for(let i=0;i<5;i++){
     c.rotate(TAU/5);c.drawImage(rig.crest,-102,-84-f*86,204,117);
   }
   c.restore();
   glow(c,x,y-96,258);aureole(c,x,y-94,71+f*144,-u*3,1,lite);
   for(let i=0;i<26;i++)ray(c,x+sin(i*2.4)*f*203,y-96+cos(i*2.4)*f*203,7+i%7,i%2?pearl:aqua);
   c.restore();
 }
 if(d.shadows.length){
   c.save();c.globalAlpha=.6;
   for(const e of d.shadows){
     drawPrincess(c,assets,e.x,e.y,163,e.face,u,"attack",lite,wind);
     glow(c,e.x,e.y-63,43);
   }
   c.restore();
 }
 if(strike>.15&&!lite&&!held){
   c.save();c.globalAlpha=.23*strike;
   drawPrincess(c,assets,x+m.face*47,y,size,-m.face,u-.07,drake?"dragon":"attack",lite,strike);
   c.restore();
 }
 c.save();c.globalAlpha*=unveil;
 drawPrincess(c,assets,x-m.face*strike*13,y+(drake?13:0)+31*(1-unveil),size,-m.face,u,drake?"dragon":attacking?"attack":"idle",lite,wind+strike*.46);
 c.restore();
 if(held){ring(c,x,y-103,99,"#4488e847");ray(c,x,y-101,19,pearl);}
 return true;
}
export function paintPillar(v,o,x,y,t,g){
 const c=v.c,m=g.duel.lord,k=sin(t*3+x)*5;
 c.save();c.lineWidth=3;c.strokeStyle="#ffb570aa";
 c.beginPath();c.moveTo(x,y-55);c.quadraticCurveTo((m.x+x)*.5,(m.y+y)*.5-22+k,m.x,m.y-101);c.stroke();
 c.strokeStyle=pearl;c.lineWidth=1;c.stroke();
 if(Math.abs(g.p.x-x)<66&&Math.abs(g.p.y-y)<112)c.globalAlpha*=.46;
 c.translate(x,y-62+k);
 c.drawImage(rig.jewel,-49,-63,98,126);
 glow(c,0,0,o.flash?42:16,true);
 c.fillStyle="#08183d";c.fillRect(-36,-75,72,8);
 c.fillStyle="#93fff5";c.fillRect(-35,-74,70*o.hp/o.max,6);c.restore();
}
export function paintTideFloor(v,g,t,assets){
 if(!rig||!floor)bakeTide(assets,g.s.zone);
 const c=v.c,d=g.duel.lord.duel,lite=v.vfx.lite||v.preset.id==="low";
 c.drawImage(floor,0,0,W,H);c.save();
 if(d.water>0){
   const y=H-(H-106)*d.water;
   c.beginPath();c.moveTo(0,H);
   for(let i=0;i<=W+24;i+=24)c.lineTo(i,y+8*sin(t*2+i*.017)+4*cos(t*3+i*.041));
   c.lineTo(W,H);c.closePath();c.fillStyle="#12499791";c.fill();c.strokeStyle="#a4fcffc7";c.lineWidth=3;c.stroke();
   if(!lite)for(let i=0;i<27;i++){
     const x=(i*61+t*16)%W;
     c.strokeStyle="#99ffff75";c.lineWidth=2;
     c.beginPath();c.ellipse(x,y+12+((i*191+t*29)%H),29+19*sin(i+t),5,0,0,PI);c.stroke();
   }
 }
 if(!lite)for(let j=0;j<52;j++){
   const f=(t*.102+j*.61803)%1,x=(j*199)%W+24*cos(j+t*.9),y=H-f*H;
   c.globalAlpha=.71*sin(PI*f);
   if(j%3)ray(c,x,y,2+j%6,j%7?pearl:aqua);
   else {ring(c,x,y,3+j%7,"#a4fffac2",1.4);ring(c,x-1,y-2,1.78,"#e4ffff");}
 }
 c.restore();
}
export function paintTideCast(c,q,t,lite){
 const fire=q.done,r=q.radius,f=fire?1:max(0,min(1,1-q.life/q.span));
 c.save();c.translate(q.x,q.y);
 if(fire)c.globalAlpha=min(1,q.flash*5);
 c.lineWidth=2.2;c.strokeStyle=fire?"#ddffff":"#ffe0a3";c.fillStyle=fire?"#2dcdeba1":r>1100?"#b8488443":"#e032485c";
 if(q.shape==="line"){
   c.rotate(q.angle);const h=q.half;
   c.fillRect(-r,-h,r*2,h*2);c.strokeRect(-r,-h,r*2,h*2);
   c.fillStyle=fire?"#cbffff":"#ff9344c9";
   c.fillRect(-r,-1.5,2*r*f,3);
   if(q.fx===94){
     c.globalAlpha*=fire?.9:.19+.44*f;
     const surge=lite?0:sin(t*2)*14;
     for(let i=-r;i<r;i+=170)c.drawImage(rig.crest,i+surge,-80+sin(i+t*2.7)*6,210,138);
   }else if(fire){
     c.globalCompositeOperation="lighter";c.lineWidth=3;
     for(let j=0;j<(lite?1:3);j++){
       c.beginPath();
       for(let i=-r;i<=r;i+=11)c.lineTo(i,h*.48*sin(t*29+.044*i+j*2));
       c.stroke();
     }
   }
   if(!lite)for(let i=0;i<9;i++)ray(c,r*((t+i*.23)%2-1),h*(i%2?.76:-.76),5,fire?aqua:pearl);
 }else{
   c.beginPath();c.arc(0,0,r,0,TAU);
   if(q.inner){c.moveTo(q.inner,0);c.arc(0,0,q.inner,0,TAU,true);}
   c.fill("evenodd");c.stroke();
   if(q.inner){ring(c,0,0,q.inner-3,"#50ffee45");ring(c,0,0,q.inner-3,aqua,3.5);}
   const k=r>1100?q.inner+15:r-4;
   c.beginPath();c.arc(0,0,k,-PI/2,TAU*f-PI/2);c.strokeStyle="#ffbe65";c.lineWidth=5;c.stroke();
   if(fire&&q.fx===98){
     for(let i=0;i<8;i++){c.rotate(PI/4);c.drawImage(rig.crest,-80,k-3,160,118);}
   }else if(q.fx===95||q.fx===99){
     c.rotate(lite?0:t*.48);
     for(let i=0;i<12;i++){
       c.rotate(PI/6);const l=fire?46:7+f*11;
       c.fillStyle=fire?"#93ffff":"#a5ebfeab";c.strokeStyle="#f8ffff";c.lineWidth=1;
       c.beginPath();c.moveTo(-7,k);c.lineTo(0,k+l*.37);c.lineTo(7,k);c.lineTo(0,k-l);c.closePath();c.fill();c.stroke();
     }
   }
 }
 c.restore();
}
