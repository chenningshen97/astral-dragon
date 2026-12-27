// Independent save data. Only earned results and the remaining bath effect
// persist; invitations, throws and paths stop on switching maps or slots.
import { care } from "./cubCare.js";
import { bond } from "./nian.js";
import { weatherAt } from "./weather.js";
import { stats } from "./story.js";
import { walk } from "./world.js";

const {sin,cos,min,max,PI,hypot}=Math;
const TAU=PI*2;
const count=v=>Number.isSafeInteger(v)&&v>0&&v<=99999?v:0;
export function momentsState(raw){
  const a=raw||{};
  return {warmth:Number.isFinite(a.warmth)&&a.warmth>=0&&a.warmth<=300?a.warmth:0,
    baths:count(a.baths),stars:count(a.stars),ball:count(a.ball),chase:count(a.chase)};
}
export function travelWarmth(g,dt){
  const m=g.s.moments;
  if(m?.warmth>0&&!g.arena&&!g.nian&&!g.trial&&!g.evoTrial&&!g.run199&&!g.crossing&&!g.ko&&dt>0)
    m.warmth=max(0,m.warmth-dt);
}

function safe(g){
  const p=g.p;
  if(g.arena||g.ko||g.trial||g.run199||g.crossing||g.evoTrial||g.nian||g.parade||p.dash||p.mounted||
    p.attack||p.follow||p.flying||p.dragonForm||p.cast||p.charging||p.art||p.streak||
    p.buddy?.burst||p.buddy?.pose||!g.s.nian?.wins||!g.s.nian.follow)return false;
  for(let i=0;i<g.mobs?.length;i++){
    const o=g.mobs[i];
    if(o.hp>0&&(o.x-p.x)**2+(o.y-p.y)**2<275**2)return false;
  }
  return true;
}
export function playTogether(g,key){
  const game=key===8?"chase":key===9?"ball":null;
  if(!game)return false;
  if(!g.cub?.play||!safe(g)){
    g.note("让小年兽跟随，在安全的空地上一起玩");
    return false;
  }
  const play=g.cub.play;
  if(game===play.mode){
    if(game==="ball")return play.catchBall(g);
    play.begin("idle");
    g.note("稍作休息，再来追逐吧");
    return true;
  }
  g.stop();
  if(g.p.buddy)g.p.buddy.quiet=0;
  play.round=0;
  play.begin(game);
  if(game==="chase"){
    if(!play.nextMarker(g)){
      play.begin("idle");
      g.note("找一块开阔的空地再跑吧");
      return false;
    }
    g.note("追上小年兽三次！用方向键跑进光圈，再按 8 结束");
  } else {
    play.ballSide=1;
    play.ballPhase=0;
    play.ballWindow=0;
    g.note("绣球回到手边时按 9，连着接三次");
  }
  g.emit("fx","bellCall",g.p);
  return true;
}

function clearWay(z,x,y,m,n){
  const steps=Math.ceil(hypot(m-x,n-y)/12);
  for(let j=1;j<=steps;j++)
    if(!walk(z,x+(m-x)*j/steps,y+(n-y)*j/steps))return false;
  return true;
}
const labels={hello:"欢迎回来",worried:"别怕，有我！",scared:"轰隆……",visit:"一起玩吧",invite:"8 追逐  ·  9 绣球",treasure:"这边！",happy:"再来一次？"};
const catchLabels=["接住！ 9","好球！ 9","最后一下！ 9"];
const chaseLabels=["追上我！ 1 / 3","这边！ 2 / 3","最后一次 3 / 3"];
// Every cub has one behaviour controller. It steers the normal follower,
// keeping feet, shadows, collision checks and movement credit in one place.
export class CubPlay {
  constructor(g){
    this.age=this.rest=this.round=this.rethink=this.time=0;
    this.cool=this.treasureCd=this.visitCd=this.healthCd=0;
    this.lastLabel="";this.labelWidth=0;
    this.tx=this.ty=0;
    this.mode="idle";
    this.label="";
    this.maxHp=1;
    this.lastHp=-1;
    this.target=null;
    if(g?.s.moments&&safe(g)&&!g.metCub){
      g.metCub=true;
      this.begin("hello");
    }
  }
  begin(mode){
    this.age=0;this.mode=mode;
    this.label=labels[mode]||"";
    this.target=null;
  }
  nextMarker(g){
    const c=g.cub,p=g.p,z=g.s.zone;
    const angle=this.round*2.42+this.time*.32;
    for(let i=0;i<18;i++){
      const direction=angle+(i%9)*TAU/9;
      const d=i<9?186:128;
      const x=p.x+cos(direction)*d,y=p.y+sin(direction)*d;
      if(!clearWay(z,p.x,p.y,x,y)||!clearWay(z,c.x,c.y,x,y))continue;
      this.tx=x;this.ty=y;
      this.label=chaseLabels[this.round];
      this.age=0;
      return true;
    }
    return false;
  }
  win(g){
    const s=g.s,m=s.moments,kind=this.mode;
    m[kind]=min(99999,m[kind]+1);
    const xp=bond(s.nian,kind==="ball"?7:5);
    care(s.nian,"play");
    this.begin("happy");
    this.cool=28;
    this.rest=0;
    g.note((kind==="chase"?"追上啦！":"接住三次！")+(xp?"　亲密 +"+xp:"　小年兽开心地蹦了起来"));
    g.emit("fx","bellPet",g.p);
    g.emit("save");
  }
  catchBall(g){
    if(!this.ballWindow){
      if(this.age>.36)g.note("等金圈亮起再按 9");
      return false;
    }
    this.ballWindow=0;
    this.ballPhase=0;
    if(++this.round===3)this.win(g);
    else {
      this.ballSide*=-1;
      this.label="";
      g.emit("fx","bellStep",g.p);
    }
    return true;
  }
  notice(g,c){
    if(!g.objects)return;
    // Treasure curiosity stays local. Never reveal unopened region content
    // or cut across a lake to reach the other shore.
    let best=256,where=null;
    for(const o of g.objects){
      const prize=o.sprite===7||o.sky==="chest";
      if(prize?this.treasureCd>0:this.visitCd>0||!(o.id==="fox"||o.id==="blue"||o.wild?.startsWith("cat")||o.wild?.startsWith("fox")))continue;
      const d=hypot(o.x-g.p.x,o.y-g.p.y);
      if(d>best||d<72||!clearWay(g.s.zone,c.x,c.y,o.x,o.y))continue;
      best=d;where=o;
    }
    if(where){
      this.begin(where.sprite===7||where.sky==="chest"?"treasure":"visit");
      this.target=where;
      if(this.mode==="visit")this.visitCd=26;
      else this.treasureCd=42;
    }
  }
  update(g,c,dt){
    this.time+=dt;this.age+=dt;
    this.cool-=dt;this.visitCd-=dt;this.treasureCd-=dt;this.healthCd-=dt;
    c.moodGesture="";
    const p=g.p,s=g.s,a=s.nian;
    if(this.lastHp!==s.hp){
      this.lastHp=s.hp;
      this.maxHp=stats(s).max;
    }
    if(!safe(g)){
      this.rest=0;
      if(this.mode!=="idle")this.begin("idle");
      return false;
    }
    const still=!p.run&&!(g.path?.length);
    this.rest=still?this.rest+dt:0;
    if((this.mode==="chase"||this.mode==="ball")&&p.buddy)p.buddy.quiet=0;
    // No autonomous action can replace a game in progress.
    if(this.mode==="ball"){
      this.ballPhase+=dt;
      if(this.ballPhase>=1.24&&this.ballPhase<2.07){
        if(!this.ballWindow)g.emit("fx","bellPet",p);
        this.ballWindow=1;
        this.label=catchLabels[this.round];
      }else if(this.ballPhase>=2.07){
        this.begin("idle");
        g.note("绣球滚远了，按 9 再来一次");
        return false;
      }
      c.moodGesture=this.ballWindow?"surprise":"happy";
      const gap=this.ballSide*128;
      this.tx=p.x+(walk(s.zone,p.x+gap,p.y+8)?gap:-gap);
      this.ty=p.y+8;
      if(((c.x-p.x)*(this.tx-p.x)<0||Math.abs(c.x-p.x)<42)&&walk(s.zone,p.x,p.y+73)){
        this.tx=p.x+Math.sign(this.tx-p.x)*48;
        this.ty=p.y+73;
      }
      if(!walk(s.zone,this.tx,this.ty)){this.tx=c.x;this.ty=c.y;}
      return true;
    }
    if(this.mode==="chase"){
      if(this.age>14){this.begin("idle");g.note("小年兽跑累了，按 8 再玩一次吧");return false;}
      if(hypot(p.x-this.tx,p.y-this.ty)<47&&hypot(c.x-this.tx,c.y-this.ty)<42){
        if(++this.round===3){this.win(g);return false;}
        g.emit("fx","bellStep",p);
        if(!this.nextMarker(g)){this.begin("idle");return false;}
      }
      return true;
    }
    if(this.mode==="idle"){
      if(s.hp>0&&s.hp/this.maxHp<.25&&this.healthCd<=0){
        this.begin("worried");this.healthCd=26;
      }else if(this.rest>.55&&weatherAt(s).weather==="storm"&&this.cool<=0){
        this.begin("scared");this.cool=16;
      }else if(this.rest>(a.trait===1?9.8:12)&&this.cool<=0){
        this.begin("invite");this.cool=28;this.rest=0;
      }else if(this.rest>5.3&&this.rest<6.2&&this.cool<=0){
        this.begin("nuzzle");
      }else if(this.rethink<=0){
        this.rethink=.75;
        this.notice(g,c);
      }
      this.rethink-=dt;
    }
    const mode=this.mode;
    if(mode==="idle")return false;
    const u=this.age;
    const limit=mode==="invite"?4.5:mode==="treasure"||mode==="visit"?3.55:mode==="worried"?2.9:mode==="nuzzle"?2.25:1.76;
    if(u>limit||!still&&(mode==="scared"||mode==="nuzzle"||mode==="invite"||mode==="hello")){
      this.begin("idle");
      return false;
    }
    const f=c.side;
    if(this.target){
      // Map refresh can replace chest sprites while preserving their IDs.
      for(let j=0;j<g.objects.length;j++){
        if(g.objects[j].id===this.target.id){this.target=g.objects[j];break;}
      }
      const x=this.target.x,y=this.target.y;
      const d=hypot(x-p.x,y-p.y);
      if(d>280||d<64||!g.objects.includes(this.target)){this.begin("idle");return false;}
      const r=mode==="visit"?54:27;
      this.tx=x-(x-p.x)/d*r;this.ty=y-(y-p.y)/d*r;
      c.moodGesture=mode==="visit"?"happy":"surprise";
    }else if(mode==="worried"){
      this.tx=p.x+67*cos(u*TAU*.8);
      this.ty=p.y+45*sin(u*TAU*.8);
      c.moodGesture="sad";
    }else if(mode==="scared"){
      this.tx=p.x-f*(26+3*sin(u*26));
      this.ty=p.y-21;
      c.moodGesture="surprise";
    }else if(mode==="nuzzle"||mode==="hello"){
      this.tx=p.x+f*(38+sin(6*u)*4);
      this.ty=p.y+19;
      c.moodGesture="shy";
    }else {
      this.tx=p.x+f*(74+13*sin(4*u));
      this.ty=p.y+14;
      c.moodGesture="happy";
    }
    if(!walk(s.zone,this.tx,this.ty)){this.begin("idle");return false;}
    return true;
  }
  animate(c,p,guided){
    if(!guided)return;
    const a=this.mode;
    if(a==="ball"&&this.ballPhase>.45&&this.ballPhase<.93){
      c.hop=sin(PI*(this.ballPhase-.45)/.48)*1.1;c.pose=5;
    }else if(a==="invite"||a==="happy"||a==="hello"&&this.age>.42){
      c.hop=max(0,sin((this.age-.4)*7.5));
      c.pose=c.hop>.2?5:1;
    }else if(a==="scared"){
      c.pose=2;c.hop=.12*sin(this.age*31);
    }else if(a==="nuzzle"||a==="visit"){
      if(hypot(c.x-this.tx,c.y-this.ty)<16)c.pose=1;
    }
    if(a==="nuzzle"||a==="invite"||a==="ball"||a==="hello"||a==="happy")c.face=p.x>c.x?1:-1;
    if(a==="visit"&&this.target)c.face=this.target.x>c.x?1:-1;
  }
  paint(c,o,p,lite){
    if(this.mode==="idle")return;
    c.save();
    if(this.mode==="ball"){
      const t=min(1,this.ballPhase/1.34),f=1-Math.abs(2*t-1);
      const bx=p.x+(o.x-p.x)*f;
      const by=p.y-49+(o.y-p.y)*f-67*4*f*(1-f)-f*8;
      if(this.ballWindow){
        c.strokeStyle="#ffe78e";c.lineWidth=2;
        c.beginPath();c.arc(p.x,p.y-49,22-8*(this.ballPhase-1.24),0,TAU);c.stroke();
      }
      silkBall(c,bx,by,lite?0:t*9);
    }
    if(this.mode==="chase"){
      c.lineWidth=2.2;c.strokeStyle="#ffec89";c.fillStyle="#ffd5544a";
      c.beginPath();c.ellipse(this.tx,this.ty,46,29,0,0,TAU);c.fill();c.stroke();
      const f=lite?0:sin(this.age*6);
      c.beginPath();c.ellipse(this.tx,this.ty,42+f*4,25+f*3,0,0,TAU);c.stroke();
    }
    if(this.label){
      c.font="bold 13px 'Microsoft Yahei',sans-serif";
      c.textAlign="center";c.textBaseline="middle";
      if(this.lastLabel!==this.label){
        this.lastLabel=this.label;
        this.labelWidth=c.measureText(this.label).width*.5+7;
      }
      // Keep the greeting and the invitation clear of Lumi's face even
      // while the cub is brushing against her feet.
      const w=this.labelWidth,x=o.x;
      const crowd=max(0,min(1,(w+91-Math.abs(x-p.x))/43));
      const y=o.y-86-min(132,max(0,o.y-p.y+65))*crowd;
      c.fillStyle="#28172be8";
      c.strokeStyle="#ffd995";c.lineWidth=1;
      c.beginPath();c.moveTo(x-w,y-12);c.lineTo(x+w,y-12);c.arc(x+w,y,12,-PI/2,PI/2);
      c.lineTo(x+5,y+12);c.lineTo(x,y+17);c.lineTo(x-5,y+12);c.lineTo(x-w,y+12);c.arc(x-w,y,12,PI/2,PI*1.5);
      c.fill();c.stroke();c.fillStyle="#fff3d6";c.fillText(this.label,x,y);
    }
    c.restore();
  }
}
function silkBall(c,x,y,t){
  c.save();
  c.translate(x,y);
  c.beginPath();c.moveTo(0,7);c.quadraticCurveTo(0,15,6*sin(t),23);
  c.strokeStyle="#de4f39";c.lineWidth=4;c.stroke();
  c.rotate(t);
  c.fillStyle="#95142c";c.strokeStyle="#ffe7a3";c.lineWidth=1.25;
  c.beginPath();c.arc(0,0,11,0,TAU);c.fill();c.stroke();
  for(let j=0;j<6;j++){
    c.rotate(PI/3);
    c.fillStyle=j%2?"#ff9150":"#f93d52";
    c.beginPath();c.ellipse(5.5,0,4.6,2.4,0,0,TAU);c.fill();c.stroke();
  }
  c.fillStyle="#fffaaf";c.beginPath();c.arc(0,0,3,0,TAU);c.fill();
  c.restore();
}
