// Independent rider and familiar during a vault. The controller retains the
// real ground contact and collision point. Only their relative positions move.
import {drawAnimal,spiritGlow} from "./spiritArt217.js";
import {bladePose} from "./heldBlade.js";
import {drawLumiCell} from "./rig.js";
const {PI,cos,sin,max,min,abs,exp}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x));
const smooth=x=>x*x*(3-2*x);
const bodyWidths=[195,173,188,170];
const seat=[-98,-78,-94,-71];
const palette=["#8dffdc","#abf5ff","#ffd277","#d7c0ff"];
let art,buckle,feather;
export function ridingPose222(){
 return {last:-1,previous:-1,flakePhase:0,swap:0,step:0,gaze:0,settle:0,still:0,oldFace:1};
}
export function change222(m,id,d){
 const r=m.dawn;
 r.previous=r.last;r.oldFace=m.face;r.last=id;
 r.swap=d<9&&r.previous!==id?(id<0?-1:r.previous<0?1:2):0;
 r.step=r.gaze=r.settle=r.still=0;
}
export function travel222(m,h,d){
 const r=m.dawn;
 if(r.swap){
  r.step+=h/(r.swap===2?.38:.48);
  if(r.step>=1||m.saddle.kind||m.jump>.05){r.step=1;r.swap=0;}
 }
 r.settle*=exp(-7*h);
 r.flakePhase=(r.flakePhase+h*.42*m.saddle.speed)%1;
 if(d>.01||m.saddle.kind||m.jump||r.swap||m.id<0)r.still=0;
 else r.still+=h;
 if(m.saddle.brake>.94)r.settle=1;
 const phase=r.still%6.6;
 const look=phase>1.1&&phase<3?sin((phase-1.1)*PI/1.9)**2:0;
 r.gaze+=(look-r.gaze)*(1-exp(-h*15));
}
function tile(size){
 const c=document.createElement("canvas");c.width=c.height=size;return c;
}
// Frost mantle. Two ornate cut-glass parts are baked before the first frame.
// Each shard swings on its own gold clasp at the saddle's actual scale.
export function bakeDawn222(assets){
 art=assets;
 if(buckle)return;
 buckle=tile(144);feather=tile(144);
 for(const color of palette)sweep.push(bakeSweep(color));
 const c=buckle.getContext("2d");
 c.translate(72,72);c.lineJoin="round";
 const gem=c.createLinearGradient(-31,-46,16,56);
 gem.addColorStop(0,"#e4feff");gem.addColorStop(.35,"#6fe5ff");gem.addColorStop(.68,"#288ade");gem.addColorStop(1,"#e9ffff");
 for(let j=0;j<6;j++){
  c.rotate(PI/3);
  c.beginPath();c.moveTo(0,0);c.lineTo(-14,-35);c.lineTo(0,-63);c.lineTo(14,-35);c.closePath();
  c.fillStyle=gem;c.fill();c.strokeStyle="#184780";c.lineWidth=6;c.stroke();
  c.strokeStyle="#ffe4a3";c.lineWidth=3.1;c.stroke();
  c.beginPath();c.moveTo(0,-59);c.lineTo(0,-12);c.lineWidth=3;c.strokeStyle="#e7ffff";c.stroke();
 }
 c.beginPath();c.arc(0,0,31,0,TAU);c.fillStyle="#325b96";c.fill();c.lineWidth=5;c.strokeStyle="#ffe4a3";c.stroke();
 c.rotate(.6);c.beginPath();c.moveTo(0,-27);c.lineTo(19,0);c.lineTo(0,27);c.lineTo(-19,0);c.closePath();
 c.fillStyle=gem;c.fill();c.strokeStyle="#f3fcff";c.lineWidth=3;c.stroke();
 const a=feather.getContext("2d");a.translate(72,8);
 const frost=a.createLinearGradient(-12,2,32,140);
 frost.addColorStop(0,"#154f92");frost.addColorStop(.4,"#54cefd");frost.addColorStop(.85,"#c9faff");frost.addColorStop(1,"#ffedc3");
 a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(-61,45,0,129);a.quadraticCurveTo(42,45,0,0);
 a.fillStyle=frost;a.fill();a.lineWidth=8;a.strokeStyle="#194e75";a.stroke();a.lineWidth=4;a.strokeStyle="#f3f9ff";a.stroke();
 a.beginPath();a.moveTo(0,6);a.lineTo(-8,65);a.lineTo(0,127);a.lineTo(14,65);a.closePath();a.fillStyle="#f3fbffbc";a.fill();
}
export function iceTack222(c,m,n,lite){
 const vertical=n>=4;
 const x=vertical?256:n===0?296:n===1?275:n===2?334:287;
 const y=vertical?172:n===2?258:n===1?327:n===0?315:283;
 c.save();c.translate(x,y);
 if(vertical){c.scale(.61,.61);if(n%2)c.translate(0,76);}
 tack(c,m,lite);
 c.restore();
}
function tack(c,m,lite){
 const t=m.time,s=m.saddle;
 const beat=lite?0:sin(t*3+s.silk*.8);
 for(let i=-1;i<=1;i++){
  c.save();c.rotate(i*.61+.29+.13*beat+.46*s.speed+.06*sin(s.flutter+i));
  c.drawImage(feather,-21,12,42,i?63:88);c.restore();
 }
 if(!lite)spiritGlow(c,1,0,0,68+6*beat);
 c.rotate(beat*.095);c.drawImage(buckle,-39,-39,78,78);
}
export function frostWake222(c,m){
 const z=m.time,v=m.saddle.speed;
 for(let j=0;j<9;j++){
  const u=(z*.54+m.dawn.flakePhase+j*.41)%1;
  const x=cos(j*4.69)*96-m.saddle.lastX*v*76*u;
  const y=-138*u-7-m.saddle.lastY*v*40*u;
  c.save();c.translate(x,y);c.rotate(j+u*2);c.globalAlpha=.75*sin(PI*u);spiritGlow(c,1,0,0,13);c.drawImage(feather,-3,-7,6,14);c.restore();
 }
}
// Hand-painted ribbon in tip space. Stamp once per species, at load time.
const sweep=[];
function bakeSweep(color){
 const img=tile(256),c=img.getContext("2d");
 c.translate(102,152);
 const halo=c.createRadialGradient(0,0,55,0,0,145);
 halo.addColorStop(0,color+"01");halo.addColorStop(.56,color+"36");
 halo.addColorStop(.78,color+"af");halo.addColorStop(.84,"#faffff");
 halo.addColorStop(.86,color+"c6");halo.addColorStop(1,color+"00");
 c.fillStyle=halo;
 c.beginPath();c.arc(0,0,145,-2.2,0);
 c.lineTo(52,0);c.quadraticCurveTo(85,-158,-85,-117);c.fill();
 c.lineCap="round";
 c.lineWidth=1.21;c.strokeStyle="#fcfbffeb";
 c.beginPath();c.arc(0,0,135,-1.45,-.19);c.stroke();
 c.lineWidth=.9;c.strokeStyle=color;
 c.beginPath();c.arc(0,0,142,-1.16,-.63);c.stroke();
 c.lineWidth=2;c.strokeStyle="#fffccd";
 c.beginPath();c.arc(0,0,123,-.58,0);c.stroke();
 for(let i=0;i<11;i++){
  const a=-1.91+i*.157,r=85+((i*47)%51);
  c.fillStyle=i%2?color:"#ffffff";c.beginPath();
  c.ellipse(r*cos(a),r*sin(a),1.3,1.8+i%5,a-.21,0,TAU);c.fill();
 }
 return img;
}
function vaultGlow(c,pose,size,u,id,lite){
 const p=clamp((u-.203)/.18);
 if(!p||p===1)return;
 // Attach to the same measured tip as the held blade in every cel.
 const blade=bladePose("combat",pose);
 const x=blade.tx-157,y=blade.ty-150;
 const r=Math.hypot(x,y)*size/130;
 c.save();c.translate(0,-130*size);c.rotate(Math.atan2(y,x));
 c.scale(r,r);
 c.globalAlpha*=(lite?.52:.95)*sin(p*PI);
 c.drawImage(sweep[id],-102,-152);
 spiritGlow(c,id,130,0,lite?21:52);
 c.restore();
}
function detached(c,m,id,x,face,pace,u,lite){
 const t=m.time;
 drawAnimal(c,id,2,x,0,bodyWidths[id],face,t,lite,pace,t*1.45,"",u?.18:-1);
 if(!m.frost)return;
 c.save();
 c.translate(x-face*6,seat[id]-(lite?0:3*sin(3.2*t)));
 c.scale(face*.33,.33);
 tack(c,m,lite);
 c.restore();
}
export function separated222(c,m,scale,lite){
 if(!art?.combat)return false;
 const a=m.saddle,r=m.dawn,dive=a.kind==="dive";
 if(!r.swap&&!dive)return false;
 const id=m.id<0?r.previous:m.id;
 if(id<0||id>3)return false;
 const u=dive?a.age:r.step,face=dive?a.face:r.swap===-1?r.oldFace:m.face;
 const z=dive?clamp(u/.32):r.step,drift=smooth(z);
 const jump=dive?(u<.32?4*z*(1-z):sin(PI*clamp((u-.32)/.34))*.64):sin(z*PI);
 const pass=dive?1:r.swap===1?drift:r.swap===-1?1-drift:1;
 const x=dive?-face*73*sin(PI*u/.66):face*(pass-1)*137*(r.swap===-1?-1:1);
 const base=dive?sin(PI*u/.66):1-pass;
 const swap=r.swap===2&&!dive,cross=swap?smooth(clamp((z-.27)/.46)):1;
 c.save();c.scale(scale,scale);
 if(cross<1){
  c.save();c.globalAlpha*=1-cross;
  detached(c,m,r.previous,face*123*cross,face,.86,false,lite);
  c.restore();
 }
 if(cross>0){
  c.save();c.globalAlpha*=max(0,1-base*(dive?.24:.85))*cross;
  detached(c,m,id,x-face*99*(1-cross),face,.42+.46*m.pace,dive&&z<1,lite);
  c.restore();
 }
 // The rider winds up during the leap, extends into the landing pose at
 // exactly 320 ms and springs back onto the returning mount in recovery.
 const back=dive?smooth(clamp((u-.34)/.32)):0;
 const floor=dive?1-drift+back:pass;
 const x2=dive?(28+31*jump)*(drift-back)*face:face*20*jump;
 const y2=-68*floor-jump*(lite?46:dive?108:88);
 const pose=dive?(u<.058?4:u<.119?5:u<.169?6:u<.228?7:u<.263?9:u<.3?10:u<.414?11:u<.526?5:6):
     (r.swap===-1?z>.83?4:z>.34?5:6:z<.14?4:z<.52?5:6);
 const size=dive?(.31+.078*base):.4-.114*floor;
 c.save();c.translate(x2,y2);c.scale(face,1);c.rotate((dive?-.25+.61*drift-.39*back:-.14)*jump);
 c.save();c.scale(size,size);c.translate(-157,-280);drawLumiCell(c,art.combat,"combat",pose,false,"frost",null,lite,0,1);c.restore();
 if(dive)vaultGlow(c,pose,size,u,id,lite);
 c.restore();
 if(!lite){
  const k=dive?(u-.32)/.21:(r.step-.78)/.22;
  if(k>=0&&k<1){
   c.globalAlpha=1-k;c.strokeStyle=palette[id];c.lineWidth=3*(1-k)+.8;
   c.beginPath();c.ellipse(x2,0,23+108*k,7+26*k,0,0,TAU);c.stroke();
  }
 }
 c.restore();return true;
}
