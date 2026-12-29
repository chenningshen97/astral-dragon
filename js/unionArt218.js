// Two cameras: the stage is independent of the scrolling playfield, the
// final strike projects back onto the locked enemy's world coordinates.
import {bakeBrushes, caption, fireFeather, slash, unionPose, wave as crest} from "./unionPolish231.js";
import {UNIONS} from "./pact218.js";
const {sin,cos,min,max,sqrt,PI,abs}=Math, TAU=PI*2;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const step=(x,a,b)=>ease((x-a)/(b-a));
const background=[],halo=[],bodies=[],arm=[];
function layer(w,h){const b=document.createElement("canvas");b.width=w;b.height=h;return b;}
function stroke(c,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
function lozenge(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.63,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.63,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function glow(c,id,x,y,size,a=1){
 if(!halo[id]||a<=0)return;
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=min(1,a);
 c.drawImage(halo[id],x-size,y-size,2*size,2*size);c.restore();
}
function chart(c,id,x,y,w,h,a,time,ns=10){
 const f=UNIONS[id];
 c.save();c.translate(x,y);c.scale(1,h/w);c.rotate(time);c.globalAlpha*=min(1,max(0,a));
 c.fillStyle="#ffe3a3";
 for(let k=0;k<3;k++){
  c.beginPath();c.arc(0,0,w*(1-k*.072),0,TAU);stroke(c,k===1?f.ink:"#ffe9b9",k===1?2.1:1.3);
 }
 for(let i=0;i<ns;i++){
  c.rotate(TAU/ns);c.beginPath();c.moveTo(0,-w*.87);c.lineTo(-w*.079,-w*.934);
  c.lineTo(0,-w*1.05);c.lineTo(w*.079,-w*.934);c.closePath();stroke(c,f.ink,1.7);
  lozenge(c,0,-w*.953,w*.056);
  c.beginPath();c.moveTo(w*.1,-w*.925);c.lineTo(w*.18,-w*.847);c.lineTo(w*.28,-w*.849);stroke(c,"#ffefc3",1.4);
 }
 c.restore();
}
function poly(c,x,y,r,n,a){
 c.beginPath();for(let k=0;k<n;k++)c.lineTo(x+r*cos(a+k*TAU/n),y+r*sin(a+k*TAU/n));c.closePath();
}
// Keep the outer contours past the canvas edges. The 55px underlap
// belongs at the joint, never on a moving claw or the tip of a feather.
const parts=[
 [434,366,"M357 360Q418 389 506 392L663 431V633H367L307 525L307 434Z"],
 [324,386,"M203 358Q302 383 368 357L465 412L598 499V664H317L312 542L193 455Z"],
 [254,226,"M-44 -44H270L254 75L300 212Q238 270 175 262L0 183H-44Z"],
 [288,157,"M167 150Q166 -36 286 -36H532V122L433 122L300 105L247 146L296 172Z"]
];
export function bakeUnions(assets){
 bakeBrushes();
 for(let i=0;i<4;i++){
  const f=UNIONS[i],b=background[i]=layer(1440,810),h=halo[i]=layer(160,160);
  let c=h.getContext("2d"),g=c.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,"#fffbe6");g.addColorStop(.22,f.ink+"b4");g.addColorStop(.59,f.ink+"39");g.addColorStop(1,f.ink+"00");
  c.fillStyle=g;c.fillRect(0,0,160,160);
  c=b.getContext("2d");c.fillStyle=f.night;c.fillRect(0,0,1440,810);c.globalAlpha=.29;
  c.drawImage([assets.crystal218,assets.skyway218,assets.grove218,assets.sanctum218][i],0,0,1440,810);c.globalAlpha=1;
  g=c.createRadialGradient(697,383,34,697,383,841);g.addColorStop(0,f.ink+"55");g.addColorStop(.66,f.night+"a7");g.addColorStop(1,"#070818");
  c.fillStyle=g;c.fillRect(0,0,1440,810);c.fillStyle="#fffde4";
  for(let j=0;j<125;j++){c.globalAlpha=.28+.65*abs(sin(j));lozenge(c,(j*191.37)%1440,(j*37.63)%810,1+(j%9===0?5:2)*abs(sin(j*19)));}
  const src=assets.ascend218,bod=bodies[i]=layer(627,627),fore=arm[i]=layer(627,627);
  c=bod.getContext("2d");c.drawImage(src,i%2*627,(i>>1)*627,627,627,0,0,627,627);
  const mask=new Path2D(parts[i][2]),p=fore.getContext("2d");
  p.clip(mask);p.drawImage(bod,0,0);
  c.save();c.clip(mask);c.clearRect(0,0,627,627);
  c.lineWidth=55;c.stroke(mask);c.globalCompositeOperation="source-in";c.drawImage(fore,0,0);c.restore();
 }
}
function summon(c,id,x,y,h,t,beat,lite){
 const joint=parts[id],pull=lite?0:sin(t*TAU*1.4);
 c.save();c.translate(x,y);c.scale(h/627,h/627);c.translate(-313,-313);
 c.drawImage(bodies[id],0,0);
 c.translate(joint[0],joint[1]);c.rotate((id===2?.095:id===3?.049:.032)*pull);
 if(id===1)c.translate(beat*10,beat*8);
 if(id===2)c.scale(1,1-.085*beat);
 c.drawImage(arm[id],-joint[0],-joint[1]);c.restore();
}
function lightning(c,id,x,y,tx,ty,seed,scale){
 c.save();c.lineJoin="round";c.lineCap="round";c.beginPath();c.moveTo(x,y);
 const k=seed*.53,dist=max(1,Math.hypot(tx-x,ty-y));
 const spread=min(scale,dist*.064),nx=(ty-y)/dist,ny=(x-tx)/dist;
 for(let j=1;j<22;j++){
  const u=j/22,w=sin(PI*u)*spread;
  const bend=(sin(k+j*7.09)*1.17+sin(4.21*j+k*.46))*w;
  const bx=x+(tx-x)*u+nx*bend;
  const by=y+(ty-y)*u+ny*bend;
  c.lineTo(bx,by);
  if(spread>8&&(j===7||j===14)){
    const sign=j===7?-1:1;
    // Fork the trail twice before the lower strike.
    const dx=sign*w*1.72;
    c.lineTo(bx+dx*.74,by+29);c.lineTo(bx+dx*.43,by+27);c.lineTo(bx+dx*1.6,by+65);
    c.moveTo(bx,by);
  }
 }
 c.lineTo(tx,ty);stroke(c,"#1661fa36",21);stroke(c,"#46e3ff64",11);
 stroke(c,UNIONS[id].ink,4.8);stroke(c,"#faffff",1.8);
 glow(c,id,tx,ty,75,.65);c.restore();
}
function blade(c,id,x,y,turn,r,f,lite=false){
 if(f<=0||f>=1)return;
 c.save();c.globalAlpha*=sin(PI*f);
 const a=turn+(lite?.14:.56)*(f-.5),shift=(f-.5)*r*.46;
 c.translate(x+shift*cos(a),y+shift*sin(a));
 slash(c,id,0,0,a,r,lite);
 c.rotate(a);glow(c,id,r*.78,-r*.22,r*.19,.52);
 c.restore();
}
function surge(c,id,x,y,r,t,lite){
 if(t<=0||t>=1)return;
 const f=UNIONS[id],wave=sin(t*PI);
 c.save();c.translate(x,y);c.globalAlpha*=1-t;
 c.lineJoin="round";glow(c,id,0,0,r*.55,wave*.54);
 c.fillStyle=f.ink;
 for(let k=0;k<(lite?9:26);k++){
  const a=k*2.4,s=r*(.46+.5*abs(cos(k*5)))*sqrt(t);
  c.save();c.translate(s*cos(a),s*sin(a)*.54-r*.18*wave);c.rotate(a+PI/2);
  lozenge(c,0,0,(.026+k%4*.014)*r*wave);c.restore();
 }
 for(let k=0;k<2;k++){
  c.beginPath();c.ellipse(0,0,r*sqrt(t)*(1-.22*k),r*.27*sqrt(t)*(1-.21*k),0,0,TAU);stroke(c,k?f.ink:"#fff5db",k?7:2);
 }
 c.restore();
}
function inferno(c,x,y,size,b,lite){
 for(let k=0;k<(lite?6:16);k++){
  const f=(b*1.8+k*.618)%1;
  c.save();c.globalAlpha*=sin(PI*f);c.translate(x+size*.98*sin(k*93+f),y+size*.28*cos(k*56)-size*1.61*f);
  c.rotate(.31+.85*cos(k*2.4+f*4));c.scale(size/300,size/300);
  if(!lite)glow(c,2,0,0,55,.51);
  fireFeather(c,25+5*(k%5));c.restore();
 }
}
// Feather fans bloom from the target. Keep the centre open to show the hit.
function rebirth(c,x,y,t,lite){
 if(t<=0||t>=1)return;
 const lift=sin(PI*t),n=lite?3:6;
 for(let d=-1;d<=1;d+=2){
  c.save();c.translate(x,y);c.scale(d,1);
  c.globalAlpha*=lift*(lite?.54:.87);
  for(let j=n-1;j>=0;j--){
   const k=j/(n-1),r=102+84*lift-62*k;
   c.save();c.rotate(.24+.86*k-.43*t);
   c.translate(.36*r+29*t,-.74*r-46*t);glow(c,2,0,0,r*.53,.3);
   fireFeather(c,r*.86);c.restore();
  }
  c.restore();
 }
}
function tide(c,x,y,r,t,lite){
 if(t<=0||t>=1)return;
 const h=sin(PI*t);
 for(let k=0;k<(lite?1:2);k++){
   c.save();c.translate(x,y);c.globalAlpha*=h*(1-k*.48);c.scale(r/595,r/595);
   for(let d=-1;d<=1;d+=2){
    c.save();c.scale(d,1);c.translate(64*k+t*62-46,k*33);
    c.scale(1,.4+h*.6);crest(c);
    if(!lite){
     c.fillStyle="#cceaff";const alpha=c.globalAlpha;
     for(let i=0;i<16;i++){
      const f=(t*1.8+i*.618)%1;
      c.globalAlpha=alpha*sin(f*PI);
      c.beginPath();c.arc(265+260*sin(i*39.2)+f*92,-35-(i%6+1)*44*f,2+i%4,0,TAU);c.fill();
     }
    }
    c.restore();
  }c.restore();
 }
}
// Impact remains on the real battlefield after the illustrated camera lifts.
export function fusionWorld(c,g,lite){
 const a=g.fusion218,p=g.p;
 if(g.guard218>0&&g.shield218>0){
   chart(c,3,p.x,p.y-5,69,22,.82,g.time*.33,6);
   c.save();c.globalAlpha*=min(lite?.41:.72,g.guard218);
   c.translate(p.x,p.y-53);
   const r=lite?75:76+2*sin(g.time*3.5);
   poly(c,0,0,r,6,PI/2);c.fillStyle="#5943de19";c.fill();
   stroke(c,"#50399677",5);stroke(c,"#e0e9ff",2);
   if(!lite){
    poly(c,0,0,r+5,6,PI/2);stroke(c,"#ffdda9",1);
    c.fillStyle="#fff0ba";
    for(let j=0;j<6;j++){
     c.rotate(PI/3);glow(c,3,0,-r,19,.65);lozenge(c,0,-r,8);
    }
   }
   c.restore();
 }
 if(!a)return;
 const f=a.t/a.duration,id=a.id,move=UNIONS[id],x=a.x,y=a.y;
 chart(c,id,x,y,move.radius*.85,move.radius*.34,sin(f*PI),f*1.4,8);
 if(f<.38)return;
 for(const cue of move.hits)if(f>=cue)surge(c,id,x,y,move.radius,step(f,cue,cue+.28),lite);
 c.save();c.globalAlpha*=1-step(f,.85,1);
 if(id===0){
  for(let j=0;j<3;j++){
   const u=step(f,move.hits[j]-.077,move.hits[j]+.275);
   if(u<=0||u>=1)continue;
   c.save();c.globalAlpha*=sin(u*PI);
   lightning(c,0,x+(j-1)*173,y-520,x,y-28,29*f+7*j,lite?5:18);c.restore();
  }
 }
 if(id===1){
  blade(c,1,x,y-62,1.01,241,step(f,.41,.76),lite);
  blade(c,1,x,y-62,-.64,254,step(f,.56,.89),lite);
  blade(c,1,x,y-62,.16,270,step(f,.635,.99),lite);
 }
 if(id===2){
  rebirth(c,x,y,step(f,.51,.984),lite);
  inferno(c,x,y,228,f,lite);
 }
 if(id===3)tide(c,x,y,305,step(f,.42,1),lite);
 c.restore();
}
// Each path uses its own take-off, silhouette and follow-through.
const frames=[
 [14,5,6,7,8,10,11,4,0],
 [0,1,2,13,9,2,3,4,0],
 [4,5,6,15,12,10,11,4,0],
 [0,14,14,14,15,15,14,14,0]
];
function bladeHero(c,assets,id,x,y,r,t,lite){
 const index=t<.16?0:t<.245?1:t<.345?2:t<.441?3:t<.505?4:t<.56?5:t<.685?6:t<.83?7:8;
 const cel=frames[id][index],a=assets.combat,sz=a.width/4;
 const angle=id===3?0:id===2?.16*sin(7*t)+.19*sin(PI*step(t,.422,.61)):.14*sin(t*PI*2);
 c.save();c.translate(x,y);c.rotate(lite?0:angle);c.scale(r/sz,r/sz);
 c.drawImage(a,(cel%4)*sz,(cel>>2)*sz,sz,sz,-sz/2,-sz/2,sz,sz);c.restore();
}
const pose={},trail={};
export function showUnion(c,assets,a,width,height,preview=false,lite=false){
 if(!a||!background[a.id])return;
 const t=min(1,a.t/a.duration),id=a.id,m=UNIONS[id],quick=lite||a.quick;
 const fade=step(t,0,.075)*(1-step(t,preview?.87:quick?.53:.615,preview?.998:quick?.72:.81));
 if(!fade)return;
 const fore=sin(PI*step(t,.23,.72)),pulse=sin(PI*step(t,.391,.52));
 const size=min(width/1280,height/650);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=fade;c.textAlign="left";c.textBaseline="alphabetic";c.globalCompositeOperation="source-over";
 c.fillStyle="#070917";c.fillRect(0,0,width,height);
 c.translate(width/2,height/2);c.scale(size,size);c.translate(-640,-325);
 c.beginPath();c.rect(0,0,1280,650);c.clip();
 const direction=a.dir||1;
 c.save();if(direction<0){c.translate(1280,0);c.scale(-1,1);}
 const pan=quick?0:sin(t*PI),haze=quick?0:sin(t*PI*3);
 c.drawImage(background[id],-50-pan*90,-70+haze*14);
 chart(c,id,448,312,298,298,.31,t*.88,12);
 if(!quick){
  c.fillStyle=m.ink;
  for(let k=0;k<35;k++){
   const f=(k*.618+t*.93)%1,x=(k*31.21+100*f)%1280,y=705-734*f;
   lozenge(c,x,y,(2+k%9)*sin(f*PI));
  }
 }
 // Different spatial trajectories: a coil out of the heavens, cross-dash,
 // takeoff & dive, and a shell surfacing through the moon pool.
 const {x,y,r,hx,hy,hero}=unionPose(id,t,quick,pose);
 glow(c,id,x+77,y+45,396,.32);
 if(id===2)inferno(c,636,605,519,t,quick);
 if(id===3)tide(c,640,595,640,step(t,.095,.927),quick);
 const aim=1083;
 if(id===1){
  blade(c,1,944,341,-.55,480,step(t,.297,.587),quick);
  blade(c,1,820,300,1,463,step(t,.405,.738),quick);
 }
 c.save();c.globalAlpha*=1-.31*step(t,.596,.9);
 summon(c,id,x,y,r,t,fore,quick);c.restore();
 if(id===0)for(let k=0;k<3;k++){
  const f=step(t,m.hits[k]-.149,m.hits[k]+.101);if(f<=0||f>=1)continue;
  c.save();c.globalAlpha*=sin(f*PI);
  const ox=x+r*.399,oy=y+r*.304;
  glow(c,id,ox,oy,45,.74);
  lightning(c,id,ox,oy,aim-142+k*67,540,36*t+7*k,quick?6:19);c.restore();
 }
 // The impact is behind both faces. Let only low sparks cross the silhouette.
 for(const cue of m.hits)if(t>=cue)surge(c,id,aim,538,401,step(t,cue,cue+.22),quick);
 if(!quick)glow(c,id,aim,473,205,pulse*.38);
 if(!quick&&id===1&&t>.387&&t<.556){
   c.save();
   for(let j=3;j>0;j--){
     const u=t-j*.015;
     unionPose(id,u,false,trail);c.globalAlpha=fade*(4-j)*.065;
     bladeHero(c,assets,id,trail.hx,trail.hy,hero,u,false);
   }
   c.restore();
 }
 glow(c,id,hx,hy,189,.24);
 if(id===3)chart(c,3,hx,hy,190,190,.61,t*.82,6);
 bladeHero(c,assets,id,hx,hy,hero,t,quick);
 if(id===0||id===2)blade(c,id,hx+67,hy+138,id===0?-.13:-.22,280,step(t,.419,.686),quick);
 if(id===1)blade(c,1,863,hy+154,.12,355,step(t,.552,.808),quick);
 if(id===3&&!quick){
   const radius=178*step(t,.11,.47),a=step(t,.15,.39);
   c.save();c.globalAlpha*=a;
   for(let j=0;j<6;j++){
    const k=j*PI/3+t*1.6,px=hx+radius*cos(k),py=hy+radius*sin(k);
    poly(c,px,py,24,6,k);c.fillStyle="#533baa69";c.fill();stroke(c,"#c4daff",2.5);
    glow(c,3,px,py,58,.58);c.fillStyle="#fff9cd";lozenge(c,px,py,14);
   }
   c.restore();
 }
 c.restore();
 caption(c,id,t);
 c.restore();
}
