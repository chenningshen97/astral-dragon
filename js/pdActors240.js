import {drawAnimal,guardians} from "./guardian231.js";
import {stageArt} from "./spirits217.js";
import {spiritGlow} from "./spiritArt217.js";
import {resetTravel,stepTravel} from "./motion.js";
import {LumiRig} from "./rig.js";
import {mount219,stepRide219,drawRide219} from "./ride219.js";
import {cutJoint219,paintJoint219} from "./rideRig219.js";
import {bakeKirin,drawKirin} from "./pdKirin240.js";

const {cos,sin,PI,min,max,abs}=Math;
const tau=2*PI;
const none=Object.freeze({});
export const PACK_ART=["qilin240","camp240","care221","lumi","combat","follow","hearthPose","ride219","tender218","cottage_lumi"];
export const hue=["#73edce","#addfff","#ffb476","#c6beff","#ffe29b"];
export const clamp=v=>max(0,min(1,v));
export function ramp(x,a,b){
 const f=clamp((x-a)/(b-a));return f*f*(3-2*f);
}
export function oval(c,x,y,w,h,ink,rotation=0){
 c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,rotation,0,tau);c.fill();
}
export function gleam(c,x,y,r,ink){
 c.beginPath();
 c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.72,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-r*.72,y);c.quadraticCurveTo(x,y,x,y-r);
 c.fillStyle=ink;c.fill();
}
const canopies=new WeakMap();
// The lacquer pattern, beads and tassels have their own pivot above the hand.
function canopy(src){
 if(!src||!globalThis.document)return;
 if(canopies.has(src))return canopies.get(src);
 const plate=document.createElement("canvas");plate.width=600;plate.height=260;
 const c=plate.getContext("2d");c.translate(300,42);
 const gold="#ffe1ae",dark="#492448";
 const g=c.createLinearGradient(0,0,0,150);
 g.addColorStop(0,"#ffdfb4");g.addColorStop(.35,"#fca6a0");g.addColorStop(.77,"#e55f83");g.addColorStop(1,"#972e67");
 for(let k=0;k<10;k++){
  const a=PI*k/10,b=PI*(k+1)/10;
  const x=280*cos(a),y=122+29*sin(a),u=280*cos(b),v=122+29*sin(b);
  c.fillStyle=k%2?g:"#a83967";c.lineWidth=3;c.strokeStyle=dark;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.65,17,x,y);
  c.quadraticCurveTo((x+u)/2,109+.5*(y+v)-122,u,v);
  c.quadraticCurveTo(u*.65,17,0,0);c.fill();c.stroke();
  c.lineWidth=2;c.strokeStyle=gold;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.65,17,x,y);c.stroke();
  if(k>1&&k<8){
   const xx=(x+u)*.385;
   for(let i=0;i<5;i++)oval(c,xx+sin(i*1.257)*8,88+cos(i*1.257)*7,4,6,"#ffe6d7",-.1-i*1.257);
   oval(c,xx,88,3,3,gold);
  }
 }
 oval(c,0,0,43,11,dark);oval(c,0,-3,38,9,gold);oval(c,0,-11,13,17,dark);oval(c,0,-13,9,14,gold);
 for(const n of [-1,1]){
  c.fillStyle=gold;c.fillRect(n*276-2,122,4,53);
  oval(c,n*276,148,7,7,gold);oval(c,n*276,164,8,11,"#e0466d");oval(c,n*276,179,6,6,gold);
 }
 canopies.set(src,plate);return plate;
}
const waves=new WeakMap();
function waveCel(img){
 if(!img?.width||!globalThis.document)return;
 if(waves.has(img))return waves.get(img);
 const body=document.createElement("canvas");body.width=365;body.height=444;
 body.getContext("2d").drawImage(img,422,791,365,444,0,0,365,444);
 const hand=cutJoint219(body,["hand",315,178,10,14,"M307 173L309 152L335 109L364 116V170L323 185L316 192Z"],0,0);
 const pose={body,hand};waves.set(img,pose);return pose;
}
function photo(c,atlas,id,x,y,h,face,t){
 const sleep=id===4,book=id===3,wave=id===1,wide=id===2||sleep;
 const img=wide?atlas.hearthPose:book?atlas.cottage_lumi:atlas.care221;
 if(!img)return false;
 const j=sleep?1:0,n=wide?2:3;
 const k=wide?1.09:1.05;
 c.save();c.translate(x,y);c.scale(face,1);
 oval(c,0,1,h*.38,h*.074,"#21143346");
 c.rotate(.013*cos(t*2.13));c.scale(1,1+.008*sin(t*3));
 if(wave&&atlas.greeting){
  c.scale(h/410,h/410);c.translate(-183,-433);
  c.drawImage(atlas.greeting.body,0,0);
  paintJoint219(c,atlas.greeting.hand,.2*sin(t*8.3)-.08);
 }else c.drawImage(img,(j%n)*img.width/n,Math.floor(j/n)*img.height/n,img.width/n,img.height/n,-k*h*.5,-k*h*(sleep?.81:.96),h*k,h*k);
 c.restore();return true;
}
// Both the album and overworld share the drawing machinery. State is owned by
// this visit; no presentation state leaks into a different slot or the hunt.
export function makeActors(api){
 const atlas={};
 for(const id of PACK_ART)atlas[id]=api.img(id);
 atlas.greeting=waveCel(atlas.care221);
 const kirin=bakeKirin(atlas.qilin240,atlas.ride219),shade=canopy(atlas.lumi);
 const mount=mount219(),p={x:0,y:0,face:1,drawn:0,ars:{weapon:0,skill:{life:0}},attack:0,cast:0,dash:0,hitTimer:0,combo:0,buff:0};
 resetTravel(p);
 const rig=new LumiRig(),climate={weather:"clear",phase:"day"};
 const look={player:p,atlas,drawShadow:true,scale:1,face:1,lite:!!api.lite,outfit:api.s?.life?.outfit,appearance:api.s?.dragon?.appearance||1};
 let prev=-1;
 function pet(c,i,x,y,h,face=1,motion="idle",u=0,opt=none){
  if(!(h>0)||!Number.isInteger(i)||i<0||i>4)return;
  const time=api.t||0,lite=!!api.lite;
  const member=api.s?.spirits?.pack?.[i],stage=i===4?api.d.hatched:member?.owned?stageArt(member):2;
  const tier=max(0,min(i===4?3:2,(opt.tier??stage)|0));
  const gesture=opt.gesture||(motion==="sleep"?"nap":motion==="hurt"?"retreat":motion==="pet"?"stroke":motion==="feed"?"lick":"");
  const running=motion==="walk"||motion==="run";
  const pace=clamp(opt.pace??(running?1:0)),age=motion==="attack"||motion==="cast"?clamp(u):-1;
  if(i===4){
   drawKirin(c,kirin,x,y,h,face,tier,time,lite,pace,u,gesture,age,opt);return;
  }
  const spec=guardians[3*i+tier].box;
  drawAnimal(c,i,tier,x,y,h*spec[2]/spec[3],face,time,lite,pace,u,gesture,age,opt.shadow!==false,
    member?.gear||0,opt.turn||0,opt.elapsed??time,null,!!(api.s?.veil232?.evolved&1<<i));
 }
 function hero(c,x,y,h,face=1,motion="idle",u=0,opt=none){
  if(!(h>0))return;
  const t=api.t||0,lite=!!api.lite;
  const dt=prev<0||t<prev?1/60:min(.05,t-prev);prev=t;
  const attacking=motion==="attack",walk=motion==="walk"||motion==="run";
  const pace=attacking?.78:walk?max(.04,min(1.22,opt.pace??(motion==="run"?1.15:.78))):0;
  const vx=attacking?face:opt.dx??face,vy=attacking?0:opt.dy||0;
  const unit=pace*248*dt/max(.01,Math.hypot(vx,vy));
  const jump=clamp(opt.jump??(motion==="jump"?u:0)),air=sin(jump*PI);
  const m=opt.mount;
  if(m>=0&&m<4&&!opt.pose){
   p.x=x;p.y=y;p.face=face;
   stepRide219(mount,p,dt,m,pace>.85);mount.jump=air;
   if(drawRide219(c,mount,x,y,h/132,lite))return;
  }else mount.id=-1;
  if(m===4&&api.d.hatched>=2&&!opt.pose){
   drawKirin(c,kirin,x,y,h*1.16,face,api.d.hatched,t,lite,pace,u,"ride",-1,opt);return;
  }
  const pose=motion==="sleep"?4:opt.pose||0;
  if(pose&&pose<=4&&photo(c,atlas,pose,x,y,h,face,t))return;
  p.face=face;p.x=x;p.y=y;
  if(dt>0)stepTravel(p,vx*unit,vy*unit,dt,248,h/110);
  if(walk&&Number.isFinite(u))p.gait.phase=u*2;
  if(attacking){
   p.dir.x=face;p.dir.y=0;p.gait.phase=.14+.49*ramp(u,.12,.4);
   p.gait.speed=.82;p.gait.turn=0;p.brake=0;
  }
  // Primary attacks in the rail arena use the same cel exposure,
  // hand projection and weapon choreography as free exploration.
  const slash=attacking&&opt.slash242;
  rig.hasFollowAtlas=!!((slash||opt.sky250)&&atlas.follow&&atlas.combat);
  p.attack=0;p.ars.weapon=0;p.follow=null;p.bossDive=false;
  if(rig.hasFollowAtlas&&opt.sky250){
   p.follow="execute";p.bossDive=true;p.airLift=0;p.ars.weapon=opt.flow241.weapon;
   // Rail impact is at .37 s, map it onto the same contact cel as the world.
   p.followAge=u<.4625?u*.50/.4625:.50+(u-.4625)*.32/.5375;
   p.total=.82;p.attack=Math.max(.00001,p.total-p.followAge);
  }else if(rig.hasFollowAtlas){
   p.total=slash.duration;p.attack=Math.max(.00001,slash.duration-slash.age);
   p.at242=slash.k===5?.51:.32;p.hit=!slash.hit;
   p.combo=slash.chain===0?4:slash.chain-1;p.ars.weapon=slash.k;
  }
  p.link242=opt.link242||0;
  p.cast=motion==="cast"||pose===5?.42:0;
  p.hitTimer=motion==="hurt"?.18:0;
  climate.weather=opt.rain?"rain":opt.cold?"snow":"clear";climate.lite=lite;
  look.drawShadow=opt.shadow!==false&&!air;look.face=face;look.scale=h/109;look.lite=lite;
  rig.update(p,dt,look.appearance,true,-1,false,climate);
  const sp=rig.sprite;
  if(attacking&&!rig.hasFollowAtlas){
   const pull=ramp(u,0,.18)-ramp(u,.18,.35),thrust=ramp(u,.14,.35)-ramp(u,.4,1);
   sp.tilt+=face*(-.135*pull+.075*thrust);sp.squashY-=.059*pull;
  }
  if(air){
   if(opt.shadow!==false)oval(c,x,y,h*(.32-air*.11),h*.06,"#21174442");
   y-=air*.39*h;sp.tilt+=face*.09*sin(jump*tau);sp.squashY+=.037*sin(tau*jump);
  }
  if(shade&&opt.rain&&!attacking&&!pose){
   c.save();c.translate(x+face*h*.18,y-h*.51);c.scale(-face*h/360,h/360);
   c.rotate(.085+.042*sin(t*2.8));
   c.fillStyle="#60283e";c.fillRect(-5,-271,10,280);
   c.fillStyle="#ffcf77";c.fillRect(-3,-271,4,276);
   c.drawImage(shade,-300,-320);c.restore();
  }
  look.flow241=opt.flow241;
  rig.draw(c,x,y,look);
  if(opt.cold&&!lite){
   const v=t*.68%1;
   c.save();c.globalAlpha*=.43*sin(v*PI);
   for(let j=0;j<3;j++)
    oval(c,x+face*h*(.12+.21*v+.03*j),y-h*(.63+.13*v+.023*j),h*(.012+.04*v),h*(.018+.032*v),"#eefbff77");
   c.restore();
  }
  if(pose===5&&!lite){
   for(let j=0;j<10;j++){
    const a=t+j*tau*.1;
    const xx=x+cos(a)*h*.65,yy=y-h*(.57+.15*sin(a)+.11*cos(3*a));
    spiritGlow(c,j%4,xx,yy,h*.12);gleam(c,xx,yy,h*.031,"#fffada");
   }
  }
 }
 return {hero,pet};
}
