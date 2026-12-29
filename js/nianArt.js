import {paintKin} from "./spiritArt217.js";
import {cubScout} from "./spiritAI217.js";
import {temperament} from "./tides21.js";
import {CubPlay, travelWarmth} from "./moments.js";
import {walk} from "./world.js";
import {stageOf,stroll} from "./nian.js";

const {sin,cos,PI,min,max,abs}=Math;
const TAU=2*PI;
// Sheet coordinates are relative to the ground contact point, including in the
// crouch frame. Keep the silhouette still during a telegraph and brace for impact.
const frames=[[7,36,687,618,646],[697,53,735,615,655],[1451,33,719,636,657]];
export function beastPose(n){
  switch(n.action){
    case "aim":case "dash":case "lock":case "open":return 1;
    case "claw":case "roar":case "bloom":case "ring":case "stomp":return 2;
    case "rest":return n.progress<.38?1:0;
    default:return 0;
  }
}
function star(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.68,y);c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.68,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
export function paintNian(c,img,n,x,y,t,lite){
  const b=n.boss, u=n.progress, pose=beastPose(n), clip=frames[pose];
  const rush=n.action==="dash", exposed=n.action==="open"||b.broken>0, lift=n.action==="seek"?abs(sin(10*t)):0;
  const crouch=n.action==="aim"?u:n.action==="lock"?1:0;
  const scale=(b.size*1.22/720)*(1+(n.phase-1)*.038);
  const brace=lite?0:(pose===2?sin(PI*u)*.08:-crouch*.09)+.016*sin(t*4);
  const dir=b.face>0?-1:1;
  c.save();
  c.translate(x,y-(lite?0:lift*8));
  c.scale(dir*scale*(1-brace*.45+(rush?.08:0)),scale*(1+brace-(exposed?.18:0)));
  c.rotate(lite?0:rush?-.08:sin(t*3)*.013);
  const left=-clip[2]*.5, top=clip[1]-clip[4];
  if(rush&&!lite){
    for(let i=3;i>0;--i){
      c.globalAlpha=(4-i)*.075;
      c.drawImage(img,clip[0],clip[1],clip[2],clip[3],left-n.dx*dir*i*130,top-n.dy*i*130,clip[2],clip[3]);
    }
    c.globalAlpha=1;
  }
  c.drawImage(img,clip[0],clip[1],clip[2],clip[3],left,top,clip[2],clip[3]);
  c.globalCompositeOperation="lighter";
  if(!lite && (n.phase>1||rush||crouch)){
    c.globalAlpha=.07*(n.phase-1)+.13*crouch+(rush?.22:0);
    c.drawImage(img,clip[0],clip[1],clip[2],clip[3],left,top,clip[2],clip[3]);
    const total=8+n.phase*9;
    for(let j=0;j<total;j++){
      const v=(t*(.74+(j%4)*.13)+.61*j)%1;
      c.globalAlpha=.84*sin(PI*v);
      c.fillStyle=j%4===1?"#ffeebb":"#ff6a15";
      const xx=-280+(j*143)%603+v*(rush?350:35)+22*sin(t*5+j);
      const yy=-180-120*cos(j*1.2)-v*438;
      c.beginPath();c.ellipse(xx,yy,3+(j%3),9, .54+sin(t+j)*.35,0,TAU);c.fill();
    }
  }
  if(exposed){
    c.fillStyle="#ffe89a";
    c.globalAlpha=.98;
    for(let j=0;j<3;j++){
      const a=(lite?0:t*3)+TAU*j/3;
      star(c,-210+100*cos(a),-470+27*sin(a),31);
    }
  }else if(!lite){
    c.fillStyle="#ffd583";c.globalAlpha=.74;
    star(c,pose===1?-255:pose===2?-114:-244,pose===1?-194:pose===2?-579:-437,18+11*sin(5*t));
  }
  c.restore();
  return true;
}

// Foot baselines and optical centres for the two six-pose atlases.
const feet=[[433,431,397,366,407,440],[443,440,431,382,419,456]];
const centres=[[268,238,254,253,257,242],[273,229,254,249,251,252]];
export function paintCub(c,assets,tier,pose,x,y,size,dir,t,lite,hop=0,skin=-1){
  if(skin===-2)tier=0;
  if(skin>=0&&skin<3&&assets.kin217)return paintKin(c,assets,skin,pose,x,y,size,dir,t,lite,hop);
  const grown=+(tier===2), sheet=grown?assets.nianGuard:assets.nianCub;
  if(!sheet)return;
  const v=lite?0:sin(t*(pose===2?2.7:4.5));
  const u=size/512;
  c.save();
  c.fillStyle="#3711254d";
  c.beginPath();c.ellipse(x,y+1,size*(.32-.04*hop),size*.067,0,0,TAU);c.fill();
  c.translate(x,y-size*.14*hop);
  c.scale(u*(dir>0?-1:1)*(1-.009*v),u*(1+.017*v));
  if(pose===1||pose===5)c.rotate(v*.038);
  const sy=pose>=3?512:0;
  const trim=grown&&pose===5?14:0;
  c.drawImage(sheet,pose%3*512,sy-trim,512,512,-centres[grown][pose],-feet[grown][pose]-trim,512,512);
  if(tier && !lite){
    c.globalCompositeOperation="lighter";c.fillStyle="#ffdf79";
    for(let i=0;i<3+tier;i++){
      const a=t*1.4+i*2.39;
      c.globalAlpha=.52+.45*cos(2*a+i);
      star(c,210*cos(a),-204+sin(a)*175,11+7*sin(t*2+i));
    }
  }
  c.restore();
}

// One transient, non-targetable actor. Follow behind the last footfall, stop
// before hitting the player's feet, and snap on map transitions only.
export class CubTrail{
  constructor(p,z,g){
    this.side=p.face===-1?-1:1;
    if(!walk(z,p.x+this.side*79,p.y+16))this.side*=-1;
    this.x=p.x+this.side*79;this.y=p.y+16;this.px=p.x;this.py=p.y;this.zone=z;
    this.play=g?.s.moments&&g.objects?new CubPlay(g):null;this.moodGesture="";
    this.idle=this.stride=0;this.face=-this.side;this.pose=0;this.hop=0;
  }
  tick(p,a,dt,partner=false,g){
    const dx=p.x-this.px,dy=p.y-this.py,d=Math.hypot(dx,dy);
    this.px=p.x;this.py=p.y;
    // Settle beside the boots after a turn. When a combat familiar is
    // present it already follows just behind the hero, so leave it a lane.
    if(partner)this.side=p.face<0?-1:1;
    else if(abs(dx)>.4*d)this.side=dx>0?-1:1;
    const mood=g?.s?.summer?.traits?temperament(g.s.summer):-1;
    const gap=mood===0?66:mood===2?90:79;
    let tx=p.x+this.side*gap,ty=p.y+16;
    if(!walk(this.zone,tx,ty)){
      if(walk(this.zone,tx,p.y-18))ty=p.y-18;
      else tx=p.x-this.side*gap;
    }
    // Trace a shallow arc on a reversal rather than crossing Lumi's torso.
    if((this.x-p.x)*(tx-p.x)<0 || abs(this.x-p.x)<44){
      if(walk(this.zone,p.x,p.y+73))ty=p.y+73;
    }
    const guided=this.play&&g&&this.play.update(g,this,dt);
    if(guided){tx=this.play.tx;ty=this.play.ty;}
    else if(g&&g.s?.spirits){
      if(!(this.scoutTime>0)){this.scout=cubScout(g,this);this.scoutTime=.32;}
      this.scoutTime-=dt;
      if(this.scout){tx=this.scout.x;ty=this.scout.y;}
    }
    const diffX=tx-this.x,diffY=ty-this.y;
    const len=Math.hypot(diffX,diffY);
    if(len>1.6){
      const step=min(len,dt*min(510,38+len*(mood===3?8.6:mood===4?5.3:6.8)));
      const nx=this.x+step*diffX/len,ny=this.y+step*diffY/len;
      if(!guided||walk(this.zone,nx,ny)){this.x=nx;this.y=ny;}
      if(abs(diffX)>4)this.face=diffX>0?1:-1;
      this.idle=0;
      this.stride=(this.stride+step/73)%1;
      this.pose=this.stride<.46?3:4;
      this.hop=sin(this.stride*PI);
    }
    this.idle+=dt;
    if(this.idle>.07){
      this.hop=0;
      if(this.idle>.3)this.face=p.x>this.x?1:-1;
      this.pose=this.idle>(mood===4?5:10)?2:this.idle>2&&this.idle<3.45?1:0;
    }
    this.play?.animate(this,p,guided);
    return stroll(a,d);
  }
}
export function followCub(g,dt){
  travelWarmth(g,dt);
  if(g.arena||g.nian||g.p.mounted||g.p.buddy?.pose||g.p.buddy?.burst||!g.s.nian?.follow||!g.s.nian.wins){
    g.cub=null;
    return;
  }
  if(!g.cub||g.cub.zone!==g.s.zone||Math.hypot(g.cub.x-g.p.x,g.cub.y-g.p.y)>480)
    g.cub=new CubTrail(g.p,g.s.zone,g);
  const a=g.s.nian,prev=stageOf(a);
  if(g.cub.tick(g.p,a,dt,g.s.stage>=3,g) && stageOf(a)>prev){
    g.emit("note",stageOf(a)===2?"小年兽披上了守岁金甲！":"小年兽学会了追逐星光！");
    g.emit("fx","evolve",g.p);
    g.emit("save");
  }
}

// The gold threads unwind from the collar and meet over the cub's head.
// Fixed paths share the den's existing canvas and disappear after one flourish.
export function collarBloom(c,t){
  const f=t/1.65;
  if(f<=0||f>=1)return;
  const swell=1-(1-f)**3;
  c.save();c.translate(310,298);c.globalCompositeOperation="lighter";
  c.lineWidth=1.9;c.strokeStyle="#ffcb69";c.fillStyle="#ffeda8";
  const alpha=sin(PI*f);
  for(let side=-1;side<=1;side+=2){
    c.save();c.scale(side,1);
    c.globalAlpha=.81*alpha;
    const a=PI*.5-PI*1.05*swell;
    c.beginPath();
    c.ellipse(0,0,238,221,0,a,PI*.5,false);c.stroke();
    for(let j=0;j<9;j++){
      const b=a+j*.27;
      if(b>PI*.5)break;
      c.globalAlpha=alpha*(1-j/10);
      star(c,238*cos(b),221*sin(b),21-j*1.8);
    }
    c.restore();
  }
  c.restore();
}
