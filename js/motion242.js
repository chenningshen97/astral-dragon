// Attack timing lives in simulation time, never render time. Every channel
// below uses the same contact point as the strike in both directions.
import {strikes} from "./combat.js";
import {bladePose, drawHeldBlade} from "./heldBlade.js";
import {paintForging} from "./forgeArt217.js";
import {blade,ink,baseInk,ease,sat,windowed,ray,glow,glint,gem,ring,line,TAU} from "./flowInk241.js";
import {mantle251} from "./fault251.js";
import {tuning242} from "./tempo242.js";
const {PI,sin,cos,min,max,hypot,abs}=Math;

// Shoulder lead in world pixels, wind-up bank, recoil, wrist rotation,
// hem travel, forearm extension (314-unit hands), spring and overshoot.
const form=[
 [3,.07,.06,.32,11,177,1.4,.02], [5,.1,.035,.44,15,141,2.6,.02],
 [6,.086,.084,.15,13,265,1.8,.035], [-2,.065,.031,.22,10,202,1,.016],
 [4,.046,.042,.23,9,215,2.4,.024], [5,.134,.101,.29,18,220,.49,.054]
];
const turnBack=[1,-1,1,-1,1],strikeArc=[.91,1,.63,.83,1.27];
const fall=[0,0,0,0,0,0,0,0,0,0,-.50,-.17,0,0,0,0,
             0,0,-.22,0,0,0,0,0,0,0,-.29,-.19,0,0,-.3,-.46];
// Hair hinge and safe lower cut above boots and knees. One attachment at
// a curl root per painted profile. The face, grip and feet stay rigid.
const flutter=[
 null,[111,222],[95,221],[86,226],[64,222],[85,222],[81,254],[88,232],
 [89,229],[101,237],[73,188],[76,208],null,null,null,[82,230]
];
// The second illustrated wrist is not visible in every cel. Conceal the
// far dagger when the shoulders overlap, never put both in the same hand.
const offhand=[
 [162,158,.63],[171,181,2.64],[196,174,2.72],[182,194,2.66],[164,246,2.99],
 [184,176,2.55],null,null,null,null,[166,182,2.78],[163,243,2.84],
 [124,117,-2.65],[282,195,-.55],null,null,
 [158,168,.86],[126,177,2.77],[171,224,2.67],[182,116,2.54],
 [171,201,2.78],[178,148,2.63],null,[84,199,2.47],null,null,
 [154,220,2.73],[162,249,2.68],null,[145,177,.43],null,[94,201,2.65]
];
export function strikePhase242(u,hit){
 // Anticipation, snap, soft catch, return. The physical contact is fixed
 // at .4 even for the heavy sword and the shorter practice attacks.
 return u<hit?.4*sat(u/hit):.4+.6*sat((u-hit)/(1-hit));
}

export function motion242(sp,p,out){
 const k=p.ars?.weapon;
 if(!(k>=0&&k<6&&p.attack>0&&p.total>0&&sp.motion>=0&&sp.motion<=5)
    ||p.follow||p.cast||p.art||p.charging||p.dash)return false;
 const n=sp.motion===5?4:sp.motion,track=form[k];
 const hit=p.at242??strikes[n].hit/strikes[n].span;
 // A held J has already finished its wind-up. Charge damage lands on
 // release, so never replay another wind-up after the collision.
 const age=1-p.attack/p.total;
 const phase=sp.motion===5?.4+.6*sat(age):strikePhase242(age,hit);
 const face=p.face===-1?-1:1;
 const prep=windowed(phase,0,.22,.24,.4);
 const drive=windowed(phase,k===4?.312:.2,.4,k===5?.52:.444,.76);
 const recover=windowed(phase,.42,.65,.68,1);
 const parity=turnBack[n],f=n===4?1.13:1;
 const moving=sin(phase*PI),kick=sin(TAU*(phase-.39)*track[6])*windowed(phase,.39,.52,.54,.97);
 // The star sword pivots around the rear foot before revealing the blade
 // on the far side. Preserve the original pose on the instant of contact.
 if(k===0&&n===2&&sp.motion===2&&phase>.115&&phase<.333){
  sp.sheet="combat";sp.index=phase<.245?13:9;
  sp.ax=150;sp.ay=phase<.245?288:290;
 }
 sp.shift+=face*f*(track[0]*(drive-.64*prep)-track[2]*20*recover);
 sp.tilt+=face*f*(-track[1]*prep+track[2]*(drive-.6*recover)+.022*kick);
 sp.squashY=max(.81,sp.squashY-track[7]*(prep+(k===5?1:.31)*drive)+.015*kick);
 if(k===3)sp.lift+=4*moving;
 if(k===1&&n%2===1)sp.lift+=2*drive;
 const swing=track[3]*strikeArc[n]*parity*(1.07*drive-prep-.51*recover)+.08*kick;
 const index=sp.index+(sp.sheet==="follow"?16:0);
 const g=bladePose(sp.sheet,sp.index);
 if(!g)return false;
 const pitch=correctPitch242(index,k,g.angle,swing,face*sp.tilt);
 const length=track[5]*(1+.035*drive-.061*prep);
 const co=cos(sp.tilt)*128/314,si=sin(sp.tilt)*128/314;
 const x=(g.x-sp.ax)*face,y=(g.y-sp.ay)*sp.squashY;
 const tipX=x+cos(pitch)*face*length,tipY=y+sin(pitch)*length*sp.squashY;
 sp.hx=x*co-y*si;sp.hy=x*si+y*co;
 sp.tx=tipX*co-tipY*si;sp.ty=tipX*si+tipY*co;
 out.phase=phase;out.w=k;out.n=n;out.pitch=pitch;out.length=length;
 out.pull=track[4]*(-prep*.4+drive-.63*recover-.4*kick);
 out.trail=windowed(phase,.19,.39,.439,k===5?.78:.68);
 out.flip=parity;out.glint=sat((phase-.14)*2.1);
 return true;
}

export function correctPitch242(index,k,rest,swing,bank){
 // Limit the drape at low pose, particularly the 2-handers. Past the
 // shoulder, gravity is opposing the wrist instead of assisting it.
 const a=rest+swing;
 if(rest>1.74)return max(2.34,min(3.68,a));
 const base=a+(fall[index]||0)+(k===5?.033:0);
 const low=(index===4||index===11||index===26||index===27||index===31||index===18);
 return low?min(.087-bank,base):index===3||index===10?min(.307-bank,base):base;
}

export function paintBody242(c,texture,sp,pull,lite){
 const n=sp.index,g=bladePose(sp.sheet||"combat",n);
 const w=texture.width*.25,h=texture.height*.25,xx=n%4*w,yy=(n>>2)*h;
 const hinge=sp.sheet!=="follow"&&flutter[n];
 c.save();
 if(g){
  const l=hypot(g.tx-g.x,g.ty-g.y)/1.26;
  const crop=sp.sheet!=="follow"&&n===3?21:0;
  c.beginPath();c.rect(crop,0,314-crop,314);
  c.save();c.translate(g.x,g.y);c.rotate(g.angle);
  c.moveTo(-1,-11);c.lineTo(l*.74,-13);c.lineTo(l+6,0);c.lineTo(l*.74,13);
  c.lineTo(-1,11);c.closePath();c.restore();c.clip("evenodd");
 }
 if(!lite&&hinge&&abs(pull)>.2&&c.transform){
  const cut=hinge[0],floor=hinge[1];
  c.save();
  // Only the free tips of the hair, hem and wing turn with the drag.
  // Keep their attachment seam and every pixel right of the seam fixed.
  c.transform(1,pull/cut,0,1,0,-pull);
  c.drawImage(texture,xx,yy,w*(cut+.8)/314,h*floor/314,0,0,cut+.8,floor);
  c.restore();
  c.beginPath();c.rect(0,0,314,314);c.rect(0,0,cut,floor);c.clip("evenodd");
 }
 c.drawImage(texture,xx,yy,w,h,0,0,314,314);
 c.restore();
}

export function second242(sp){
 return offhand[sp.index+(sp.sheet==="follow"?16:0)];
}
export const reach242=k=>form[k][5];


// Keep a taper all the way to the glancing edge. The contour is a sweep
// about the actual wrist, not a circular decal at the player's feet.
function edge(c,id,length,arc,width,side,lite,pass){
 const hue=ink[id],frost=id===0,dual=id===1;
 c.save();c.scale(1,side);
 const r=length*1.02,filaments=lite?2:4,a0=c.globalAlpha;
 // A sharp outside edge and a softer stepped colour separation toward the wrist.
 for(let k=0;k<filaments;k++){
  const trim=k===0?1:k===1?.77:k===2?.52:.32;
  const w=k===0?width:k===1?width*.52:k===2?width*.19:2.3;
  const radius=r-(k===3?width*.37:0);
  c.globalAlpha=a0*(k===0?.41:k===1?.8:.96);
  c.beginPath();c.arc(0,0,radius,-trim*arc,0);
  for(let j=10;j>=0;j--){
   const q=j*.1,a=(q-1)*trim*arc,h=radius-w*q*(.42+sin(q*PI));
   c.lineTo(cos(a)*h,sin(a)*h);
  }
  c.closePath();c.fillStyle=k===3?(dual?"#ffcf78":hue[2]):hue[k+1];c.fill();
 }
 c.globalAlpha=a0;
 c.beginPath();c.arc(0,0,r,-arc*.48,0);c.strokeStyle=hue[3];c.lineWidth=1.6;c.stroke();
 if(!lite){
  for(let j=0;j<6;j++){
   const t=(j*.167+pass*.3)%1,angle=-arc*t,d=r+width*(.35+.65*sin(j*27))*t;
   const x=d*cos(angle),y=d*sin(angle),life=sin(PI*t);
   if(frost){
    c.save();c.translate(x,y);c.rotate(angle);
    gem(c,0,0,11*life,hue[2],.41);gem(c,-1,0,8*life,hue[3],.28);c.restore();
   }else{
    ray(c,id,x,y,angle+PI*.5,(dual?30:19)*life,dual?4:8);
    if(j%2===1)glint(c,x,y,5*life,dual?"#ffd387":hue[3]);
   }
  }
 }
 c.restore();
}
function spearWake(c,k,l,u,lite){
 const x=l*(.64+.43*u);
 ray(c,2,l,0,0,l*.83,45);
 for(let j=0;j<2;j++){
  c.beginPath();
  for(let i=0;i<=24;i++){
   const r=i/24,h=(1-r)*Math.min(x,159),t=r*TAU+j*PI-u*5;
   c.lineTo(x-h,(10+.23*h)*sin(t));
  }
  c.strokeStyle=ink[k][j+2];c.lineWidth=2.35-j*.64;c.stroke();
 }
 if(!lite){
  ring(c,x*.9,0,14,27,ink[k][2],2);
  ring(c,x*.9-8,0,16,34,"#ebffffae",1.6);
 }
}
function casting(c,id,len,u,lite){
 const cx=len*.76,r=37+17*u;
 c.save();c.translate(cx,0);c.scale(.58,1);
 ring(c,0,0,r,r,ink[id][2],2);
 if(!lite){
  ring(c,0,0,r*.87,r*.87,"#fff1cb",1);
  for(let j=0;j<3;j++){
   const a=j*TAU/3-u*PI*.6;
   c.beginPath();c.arc(0,0,r+6,a-.74,a);
   c.strokeStyle=ink[id][3];c.lineWidth=1.3;c.stroke();
   glint(c,(r+6)*cos(a),(r+6)*sin(a),7,ink[id][3]);
  }
 }
 c.rotate(u*TAU*.44);
 for(let j=0;j<6;j++){
  c.rotate(PI/3);
  line(c,0,-r,r*.866,.5*r,ink[id][3],1.5);
  gem(c,0,-r,lite?5:8,ink[id][3]);
 }
 c.restore();
 glow(c,id,cx,0,r*1.4,.6);
}

const widths=[.87,.82,.71,.85,.93,1.02];
const staffInk=[3,4,5,4,5];
const side=[-1,1,-1,1,1,1];
// Draw a single blade, far hand and inlay in the same local frame as
// the emitter. A live wardrobe/forge skin keeps its painted fittings.
export function equipped242(c,sp,p,pose,k,id,pitch,len,pull,drawn,alpha,progress,lite,style,outfit,mastered=false){
 const g=bladePose(sp.sheet||"combat",sp.index);if(!g)return;
 const width=widths[k],pair=second242(sp);
 const gain=tuning242.blade,fx=tuning242.fx;
 // Use the alpha contour baked from the weapon itself, including the
 // mirrored offhand. A true link flash always wins over the medal rim.
 const gild=mastered?gain*(lite?.14+.19*alpha:.24+.37*alpha):0;
 const link=sat(max((p?.link242||0)/.18,gild));
 // Only a star-sword skin replaces the entire blade. On the five other
 // silhouettes the inlay is laid on once, in the articulated hand frame.
 const custom=k===0&&p&&pose?.n>=0&&(p.forge217?.skins?.[0]||outfit||p.relic219||p.wake219||style?.id&&style.id!=="frost");
 if(k===1&&pair){
  const shift=pair[2]-.35*sin(progress*TAU)-.015*pull;
  blade(c,1,pair[0],pair[1],shift,len*.83,true,-.76,link);
  if(!lite&&alpha>.04){
   c.save();c.translate(pair[0],pair[1]);c.rotate(shift);c.globalAlpha*=sat(alpha*gain*.83);
   edge(c,1,len*.83,1.06,17,-(pose?.flip||1),true,progress);c.restore();
  }
 }
 c.save();c.translate(g.x,g.y);c.rotate(pitch);
 if(k===4&&drawn<1){
  // The sliding glint follows the exposed steel precisely to the guard.
  const x=len*drawn,y=-.109*len*sin(PI*drawn);
  glow(c,8,x,y,49,.74*gain);
  glint(c,x,y,13,ink[8][3],1.21);
  c.beginPath();c.rect(-6,-99,7+x,198);c.clip();
 }
 const v=sat(alpha*gain),energy=progress*progress;
 if(v>.004){
  c.save();
  c.globalAlpha*=sat(v*fx);
  if(k===2)spearWake(c,id,len,progress,lite);
  else if(k===3)casting(c,id,len,progress,lite);
  else if(k===4){
   ray(c,6,len+25,0,0,len,17);
   ray(c,8,len*.97,-9,.055,len*.78,8);
   if(!lite){
    const q=sin(PI*progress),x=len*(.61+.49*progress);
    line(c,x-len*.6,-6,x,0,"#c9f4ff",1.2);
    glint(c,x,0,12*q,"#fff4fa",1.82);
    for(let i=0;i<3;i++){
     const b=i+progress*4;
     c.save();c.translate(len*(.9-.19*i),sin(b)*24*q);c.rotate(b);
     gem(c,0,0,6*q,"#ffb9d6",.43);c.restore();
    }
   }
  }else{
   const arc=k===1?1.33:k===5?1.69:.93;
   const direction=pose?.flip||side[k];
   edge(c,id,len,arc*(.65+.69*progress),k===5?44:k===1?19:26,direction,lite,progress);
  }
  c.restore();
 }
 if(k===5&&pose?.charge>0){
  c.save();c.globalAlpha*=sat(fx*gain);
  mantle251(c,len,sat(pose.charge),lite);
  c.restore();
 }
 if(custom){
  const factor=len/g.length;
  c.save();c.scale(factor,factor);c.rotate(-g.angle);c.translate(-g.x,-g.y);
  drawHeldBlade(c,sp.sheet,sp.index,style,p,lite,outfit);
  c.restore();
 }else{
  blade(c,k,0,0,0,len,true,width,link);
  if(p?.tempering||p?.wake219||p?.forge217?.skins?.[k])paintForging(c,p,k,lite);
 }
 if(!lite&&drawn>.01){
  const tip=len*(k===3?.76:.96);
  const tx=tip*(.17+.83*progress),ty=(k===4?-.086:k===1?-.069:k===5?.018:0)*len*sin(progress*PI);
  glow(c,id,tip,0,k===3?84:48,.27*gain+.54*v);
  if(k===0&&alpha>0){
   for(let j=0;j<min(5,1+(pose?.n||0));j++){
    const x=(.19+.12*j)*len;
    glow(c,0,x,0,19,.6*v);
    gem(c,x,0,3.7,ink[0][3],.86);
   }
  }
  if(k===5&&pose?.charge>0){
   const heat=pose.charge;
   for(let j=0;j<3;j++){
    const hot=ease(heat,j*.43,j*.43+.13);
    if(hot<=0)continue;
    const x=(.23+.17*j)*len;
    glow(c,7,x,0,57,hot*.6);glint(c,x,0,9*hot,ink[7][3],1.49);
   }
  }
  if(link){
   glow(c,8,12,0,51,.64*link);
   glint(c,12,0,14*link,ink[8][3]);
  }
  c.globalAlpha*=sat(gain*(.54+.42*v));
  glint(c,tx,ty,(7+12*v)*(1-.5*energy),ink[id][3]);
 }
 c.restore();
}

export function hand242(c,image,sp,p,m,lite,style,outfit,mastered=false){
 const w=m.w;
 const id=w===3?staffInk[m.n]:baseInk[w];
 paintBody242(c,image,sp,m.pull,lite);
 const shown=w===4?windowed(m.phase,.14,.385,.72,.96):1;
 equipped242(c,sp,p,m,w,id,m.pitch,m.length,m.pull,shown,m.trail,m.glint,lite,style,outfit,mastered);
}
