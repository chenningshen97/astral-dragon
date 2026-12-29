// Cel rig for the eclipse hunt. The atlas is sampled only during entry.
// Body contours overlap at the shoulders; each wing projects from a separate
// root on the back. Gameplay clocks drive all anticipation and contact poses.
import {W,H,groundOutline} from "./world.js";
const {sin,cos,PI,max,min}=Math,TAU=PI*2;
let rig,floor,zone;
function canvas(w,h){const el=document.createElement("canvas");el.width=w;el.height=h;return el;}
function spark(c,x,y,s,hue){
 c.fillStyle=hue;c.beginPath();c.moveTo(x,y-s);
 c.quadraticCurveTo(x+.08*s,y-.1*s,x+s*.8,y);
 c.quadraticCurveTo(x+.08*s,y+.1*s,x,y+s);
 c.quadraticCurveTo(x-.08*s,y+.1*s,x-s*.8,y);
 c.quadraticCurveTo(x-.08*s,y-.1*s,x,y-s);c.fill();
}
function circle(c,x,y,r,color,width=0){
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
function heat(hue){
 const cv=canvas(160,160),c=cv.getContext("2d"),a=c.createRadialGradient(80,80,0,80,80,80);
 a.addColorStop(0,"#ffede2eb");a.addColorStop(.15,hue+"d6");a.addColorStop(.41,hue+"6a");a.addColorStop(1,hue+"00");
 c.fillStyle=a;c.fillRect(0,0,160,160);return cv;
}
function bloom(c,x,y,size,gold=false){
 c.save();c.globalCompositeOperation="lighter";
 c.drawImage(gold?rig.solar:rig.void,x-size,y-size,2*size,2*size);c.restore();
}
function glyph(c,x,y,size,t,hue){
 c.save();c.translate(x,y);c.rotate(t);c.strokeStyle="#250a43";c.lineWidth=5;
 c.beginPath();for(let j=0;j<4;j++)c.lineTo(cos(PI*j/2)*size,sin(PI*j/2)*size);
 c.closePath();c.stroke();c.lineWidth=2;c.strokeStyle=hue;c.stroke();
 for(let j=0;j<4;j++){c.rotate(PI/2);spark(c,0,-size,3.8,hue);}
 c.restore();
}
function makeRig(img){
 const torso=canvas(1254,580),base=torso.getContext("2d");
 base.drawImage(img,0,0);
 function joint(x,y,w,h,ax,ay,path,keep){
   const el=canvas(w,h),c=el.getContext("2d"),mask=new Path2D(path);
   c.translate(-x,-y);c.clip(mask);c.drawImage(img,0,0);
   base.save();base.clip(mask);base.clearRect(x,y,w,h);
   // Paint the shoulder back into the body with a shrinking underlap.
   base.beginPath();base.arc(ax,ay,keep,0,TAU);base.clip();
   base.drawImage(img,0,0);base.restore();
   return {el,x:x-ax,y:y-ay,ax,ay};
 }
 const tail=joint(726,0,528,482,825,316,"M729 0H1254V482H955L918 434L895 402L886 370L858 334L784 306L744 254Z",95);
 const head=joint(0,0,401,341,299,145,"M0 0H396L342 98L306 155L265 212L211 300L144 340H0Z",62);
 const splinter=canvas(401,341),cut=splinter.getContext("2d");
 cut.drawImage(head.el,0,0);cut.globalCompositeOperation="destination-out";
 cut.fill(new Path2D("M0 0H282L264 74L242 82L236 73L221 85L217 68L192 90L144 62L122 90L111 80L100 92L93 78L71 91H0Z"));
 const far=joint(0,299,317,277,264,385,"M0 301L238 322L306 357L305 421L262 459L229 578H0Z",57);
 const fore=joint(280,305,322,271,500,381,"M280 579L290 471L375 458L420 414L452 370L492 338L566 316L595 393L524 476L504 578Z",78);
 const hind=joint(763,310,234,270,851,410,"M769 575L805 446L829 420L830 364L842 330L868 328L921 393L965 471L994 575Z",49);
 const wing=canvas(1254,672),shade=canvas(1254,672),ragged=canvas(1254,672);
 wing.getContext("2d").drawImage(img,0,-582);
 const s=shade.getContext("2d");s.drawImage(wing,0,0);s.globalCompositeOperation="source-atop";s.fillStyle="#180e56a2";s.fillRect(0,0,1254,672);
 const r=ragged.getContext("2d");r.drawImage(wing,0,0);r.globalCompositeOperation="destination-out";
 r.fill(new Path2D("M245 612L337 401L341 505L399 458L396 622ZM544 520L571 342L583 421L597 370L627 511ZM792 452L776 379L804 392L817 318L890 449ZM957 0H1255V671H994L964 355L871 296L912 256L884 210L991 193L942 138L1000 89Z"));
 const moon=canvas(400,400),mc=moon.getContext("2d");
 const glow=mc.createRadialGradient(200,200,103,200,200,198);
 glow.addColorStop(0,"#fb70bf");glow.addColorStop(.12,"#fb5782ab");glow.addColorStop(1,"#ee588000");
 mc.fillStyle=glow;mc.fillRect(0,0,400,400);circle(mc,200,200,109,"#1a082c");
 circle(mc,200,200,109,"#ffd190",3);circle(mc,200,200,116,"#ee806a",1.5);
 for(let i=0;i<80;i++){
   const a=i*2.4,r=109+12*sin(i*6.8)**2;
   spark(mc,200+r*cos(a),200+r*sin(a),3+i%9,"#ffbd85bc");
 }
 return {torso,tail,head,far,fore,hind,splinter,wing,shade,ragged,moon,solar:heat("#fe8628"),void:heat("#bb4bff")};
}
export function bakeHunt(assets,z){
 if(typeof document==="undefined")return;
 if(!rig)rig=makeRig(assets.eclipse218);
 if(zone===z&&floor)return;
 zone=z;floor=canvas(W,H);const c=floor.getContext("2d");
 c.drawImage(assets.sanctum218||assets.realm5,0,0,W,H);
 const shade=c.createRadialGradient(768,508,130,768,508,790);
 shade.addColorStop(0,"#150c452d");shade.addColorStop(.7,"#2913476e");shade.addColorStop(1,"#1a123bd6");
 c.fillStyle=shade;c.fillRect(0,0,W,H);
 groundOutline(z,c);c.rect(0,0,W,H);c.fillStyle="#160e3a56";c.fill("evenodd");
 groundOutline(z,c);c.lineJoin="round";c.strokeStyle="#7244946e";c.lineWidth=7;c.stroke();
 c.strokeStyle="#ffc988b3";c.lineWidth=1.8;c.stroke();
}
export function paintHuntFloor(v,g,t,assets){
 const c=v.c,b=g.duel.lord.duel,m=b.moon,lite=v.vfx.lite||v.preset.id==="low";
 c.drawImage(floor||assets.sanctum218||assets.realm5,0,0,W,H);
 c.save();
 if(m>0){
   c.globalAlpha=m;c.fillStyle="#17032894";c.fillRect(0,0,W,H);
   // The eclipse remains in frame even if the camera pursues a player
   // fighting against the south edge. No high-frequency light flashes.
   c.drawImage(rig.moon,v.x+v.w*.733-170,v.y-37,340,340);
   c.save();c.translate(768,553);c.scale(1,.56);c.rotate(lite?0:t*.07);
   for(let i=0;i<26;i++){
     c.rotate(TAU/26);c.fillStyle="#ea3e583e";c.strokeStyle="#ffb06c9e";c.lineWidth=1.4;
     c.beginPath();c.moveTo(-23,325);c.lineTo(0,462);c.lineTo(23,325);c.lineTo(0,390);c.closePath();
     c.fill();c.stroke();
   }
   c.restore();
 }
 if(!lite){
   for(let j=0;j<42;j++){
     const f=(t*.137+j*.618)%1;
     c.globalAlpha=(j%3?.76:.5)*sin(f*PI);
     spark(c,(j*209)%W+36*cos(j+t*.78),H-f*H,2+j%5,m>.5?"#ffbe95":"#fae0ff");
   }
 }
 c.restore();
}
function part(c,q,angle,off=0,img=q.el){
 c.save();c.translate(q.ax,q.ay+off);c.rotate(angle);c.drawImage(img,q.x,q.y);c.restore();
}
function feather(c,d,far,sweep){
 const broken=!d.wounds[1],lift=d.height;
 c.save();
 c.translate(far?478:536,far?273:259);
 c.scale(far?-.62:.77,far?.61:.80);
 c.rotate((far?-.39:-.15)+sweep*(broken?.08:.21)+(broken?.31:0));
 c.scale(broken?.75:1,broken?.48:1-.27*sweep+.13*lift);
 c.drawImage(broken?rig.ragged:far?rig.shade:rig.wing,-56,-613);
 c.restore();
}
export function paintDragon218(v,m,x,y,t,a,lite){
 if(!rig)return false;
 const d=m.duel,c=v.c,wind=d.cast?1-d.cast/d.span:0,strike=max(0,d.strike/.2);
 const tension=lite?0:m.stun||m.broken?.86:sin(PI*wind);
 const phase=d.beat,wave=lite?0:sin(phase*(3.8+2.3*d.height)),breath=lite?0:sin(phase*3.13);
 const sweep=lite?0:.47+.48*wave,hop=d.height*(lite?40:83),f=m.face*.348;
 const lunging=d.move==="bite"?strike*44:0;
 const shoulder=(m.broken||m.stun?.085:0);
 c.save();
 c.translate(x,y-2);c.scale(1,.2);
 c.globalAlpha=.42;c.beginPath();c.ellipse(8,0,145-hop*.42,122-hop*.53,0,0,TAU);
 c.fillStyle="#1c113e";c.fill();c.restore();
 c.save();c.translate(x-lunging*m.face,y-hop+shoulder*173);
 c.scale(f,.348);c.rotate(-shoulder);c.translate(-537,-549);
 feather(c,d,true,sweep);feather(c,d,false,sweep);
 const tailHit=d.move==="tail"?(strike*1.07-.36*tension):0;
 part(c,rig.tail,.086*wave+tailHit);
 part(c,rig.far,.047*breath-.26*d.height,d.height*46);
 part(c,rig.hind,-.033*breath+.21*d.height);
 c.save();c.translate(0,5*breath);c.drawImage(rig.torso,0,0);c.restore();
 const jaw=-.035*breath-.14*tension+.15*strike;
 part(c,rig.head,jaw,breath*4,d.wounds[0]?rig.head.el:rig.splinter);
 part(c,rig.fore,-.051*breath+.25*d.height+.13*tension,d.height*24);
 if(d.wounds[2]){
   bloom(c,345,333,89+12*wave+70*wind,m.phase===3);
   spark(c,345,328,35+tension*18,"#ffebe2");
 }else{
   c.fillStyle="#231741e6";c.beginPath();c.moveTo(347,294);c.lineTo(374,327);c.lineTo(345,381);c.lineTo(319,329);c.fill();
   c.lineWidth=6;c.strokeStyle="#ffb688";c.beginPath();c.moveTo(341,294);c.lineTo(355,333);c.lineTo(331,339);c.lineTo(351,372);c.stroke();
 }
 if(!lite){
   bloom(c,102,211,44+wind*24);spark(c,105,210,19,"#fffde4");
   if(d.move==="breath"&&wind>0)bloom(c,64,259,168*wind,true);
 }
 const tx=d.aim===0?160:d.aim===1?782:347,ty=d.aim===0?80:d.aim===1?115:333;
 if(d.aim>=0)glyph(c,tx,ty,62+wave*6,lite?0:phase*.9,"#fff2b0");
 c.restore();
 if(d.fracture>0){
   const k=1-d.fracture/.71;
   c.save();c.globalAlpha=1-k;
   const ax=x+f*(d.brokenPart===0?-373:d.brokenPart===1?245:-190),ay=y-hop-(d.brokenPart===2?72:143);
   for(let i=0;i<(lite?5:22);i++){
     const q=i*2.4;
     c.save();c.translate(ax+cos(q)*126*k,ay+sin(q)*79*k+83*k*k);
     c.rotate(q+k*5);c.fillStyle=i%2?"#fbe4ad":"#c1a4ff";c.beginPath();c.moveTo(-3,0);c.lineTo(0,-20);c.lineTo(4,6);c.fill();c.restore();
   }
   c.restore();
 }
 if(d.retaliate>0)v.text("回月反击 · 普攻",x,y+34,18,"#ffdf78");
 return true;
}
function arc(c,x,y,r,start,end,width,hue){
 c.strokeStyle=hue;c.lineWidth=width;c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
export function paintCast218(c,q,t,lite){
 const r=q.radius,f=q.done?1:min(1,1-q.life/q.span),pulse=q.done?q.flash/.28:1;
 c.save();c.translate(q.x,q.y);c.globalAlpha=pulse;
 const hot=q.fx===84?"#ffd28a":"#ffb1b0";
 c.strokeStyle=hot;c.lineWidth=2.1;c.fillStyle=q.done?"#ffb16661":"#bd19455c";
 if(q.shape==="line"){
   c.rotate(q.angle);const w=q.half;
   c.fillRect(-r,-w,2*r,2*w);c.strokeRect(-r,-w,2*r,2*w);
   c.strokeStyle="#fff5c6";c.lineWidth=1.75;
   c.beginPath();c.moveTo(-r,-w*(1-f));c.lineTo(r,-w*(1-f));c.moveTo(-r,w*(1-f));c.lineTo(r,w*(1-f));c.stroke();
   if(q.done){
     c.save();c.globalCompositeOperation="lighter";
     for(let k=0;k<(lite?1:6);k++){
       c.strokeStyle=k?"#ff662c9e":"#ffeba8";c.lineWidth=k?3:14;c.beginPath();
       for(let i=0;i<=40;i++)c.lineTo(-r+r*.05*i,(w-5)*sin(t*36+k*1.8+i*.49)*sin(PI*i/40));
       c.stroke();
     }
     c.restore();
   }
 }else{
   const hole=q.inner;
   c.beginPath();c.arc(0,0,r,0,TAU);
   if(hole){c.moveTo(hole,0);c.arc(0,0,hole,0,TAU);}
   c.fill("evenodd");c.stroke();
   if(hole){circle(c,0,0,hole,"#6bffef",3);circle(c,0,0,hole,"#2ef0c735");}
   const end=q.fx===85?hole:r;
   arc(c,0,0,end+(q.fx===85?6:-5),-PI/2,-PI/2+f*TAU,4,"#fff4ba");
   if(!lite){
     for(let i=0;i<14;i++){
       const a=t+TAU*i/14;spark(c,end*cos(a),end*sin(a),6,"#fffacc");
     }
     if(q.done)arc(c,0,0,end-14,-PI*pulse,PI*(1.9-pulse),17,"#fff3be");
   }
 }
 c.restore();
}
export function paintHuntFinish(v,g,t){
 const c=v.c,m=g.duel.lord,d=m.duel,lite=v.vfx.lite||v.preset.id==="low";
 if(d.glint>0){
   const f=1-d.glint/.54;
   c.save();c.translate(m.x,m.y-81);c.rotate(-.68);
   c.globalAlpha=1-f;bloom(c,0,0,117,true);
   c.beginPath();c.fillStyle="#fffac9";c.moveTo(-183,7);c.lineTo(-1,-7);c.lineTo(221,-12);c.lineTo(18,8);c.fill();
   spark(c,0,0,62,"#ffface");c.restore();
 }
 if(!lite)for(const q of g.echo2.casts)if(q.owner===m&&q.life&&q.done&&q.flash>0){
   c.save();c.globalAlpha=q.flash/.28;
   if(q.fx===84){
     c.strokeStyle="#fff6b2";c.lineWidth=5;c.beginPath();c.moveTo(m.x-m.face*144,m.y-185);
     c.quadraticCurveTo(m.x,m.y-53,q.x-q.cos*(q.radius-114),q.y-q.sin*(q.radius-114));c.stroke();
   }else if(q.fx===86){
     bloom(c,q.x,q.y,130,true);spark(c,q.x,q.y,79,"#fffaca");
   }
   c.restore();
 }
}
