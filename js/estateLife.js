import { cottageAction } from "./cottage.js";
import { chamber } from "./decor.js";
// Home companions use the same collision map as Lumi. Decisions and actions
// are local to this visit: no timeouts or background simulation while away.
import { walkable, route, spotsAtNest } from "./estateMap.js";
import { care } from "./cubCare.js";
import { CUB_NAMES } from "./nian.js";
import { sound } from "./audio.js";

const {abs,min,max,hypot,sin,PI}=Math;
export const wetDay=sky=>sky.weather==="rain"||sky.weather==="storm";
const nextTo=({x,y},x2,y2)=>hypot(x-x2,y-y2);

export class Fireside {
  constructor(){
    this.leave();
  }
  leave(){
    this.retreat=Math.min(.65,this.age||0);
    this.prop=null;
    this.pose="";
    this.age=this.tea=0;
    this.sipped=false;
  }
  start(e,o){
    this.leave();
    this.retreat=0;
    this.prop=o;
    this.pose=o.id==="rest:tub"?"tub":o.id==="rest:fire"?"warm":(o.id==="use:chair"||o.id.startsWith("use:suite15_"))?"sit":"sleep";
    this.x=o.x;
    this.y=o.y;
    this.flip=this.pose==="warm"||this.x<332;
    this.text=this.pose==="tub"?"热气氤氲，花瓣打着旋儿落进水中。":this.pose==="sleep"?"枕着风铃声，睡一小会儿。":
      this.pose==="sit"?"云朵椅轻轻摇起来了。":
      e.sky.weather==="snow"?"雪落在窗棂上，柴火噼啪作响。":"暖暖手，也把尾巴烘一烘。";
    e.say(this.text);
  }
  drink(){
    if(!this.prop||this.tea>0||this.pose==="sleep")return;
    this.tea=3.65;
    this.sipped=false;
    sound(1264,.19,.016,.95);
  }
  tick(e,h){
    if(!this.prop){
      if(this.retreat>0)this.retreat=max(0,this.retreat-h*1.58);
      return;
    }
    this.age+=h;
    if(!this.tea)return;
    this.tea=max(0,this.tea-h);
    if(!this.sipped && this.tea<1.98) {
      this.sipped=true;
      const cub=e.cub;
      if(cub?.state==="cuddle"&&nextTo(cub,this.x,this.y)<105){
        cub.cheer=.91;
        cub.enjoy(e,"tea");
        e.say(cub.name+"捧着小碟，和你一起喝了口温水。");
      } else e.say("茶汤暖融融的，有一丝铃兰香。");
    }
  }
  get label(){
    if(this.pose==="sleep")return "起床";
    if(this.tea>0)return "放下茶杯，起身";
    return "喝一盏花茶";
  }
}

export class EstateCub {
  constructor(e){
    const a=e.s.nian;
    this.name=CUB_NAMES[a.name];
    this.x=e.p.x;this.y=e.p.y;
    this.state="arrive";
    this.perch=0;
    this.seatX=this.seatY=0;
    this.curl=false;this.landing=0;
    this.time=this.stride=this.hop=this.cool=this.pose=this.cheer=0;
    this.rest=this.rethink=0;
    this.turn=e.p.x<450?1:-1;
    this.face=-this.turn;
    this.path=[];
    this.fx=this.fy=0;
    this.rewarded=e.careRewards;
    this.settled=0;
    this.nuzzle=0;this.afterChase=false;
    this.gx=this.x;
    this.gy=this.y;
    this.side(e,62);
    this.x=this.gx;this.y=this.gy;
    if(e.area==="room"&&!e.reduced&&a.follow){
      this.x=spotsAtNest.x;this.y=spotsAtNest.y-22;
    }
    if(e.area==="room"&&!a.follow) {
      this.x=spotsAtNest.x;this.y=spotsAtNest.y-22;
      this.state="nap";
    }
  }
  enjoy(e,kind){
    if(this.rewarded[kind])return;
    this.rewarded[kind]=true;
    care(e.s.nian,kind);
    e.commit();
  }
  change(state){
    if(this.state===state)return;
    this.state=state;
    this.time=this.rethink=this.settled=0;
    this.path.length=0;
  }
  // Resolve short offsets to steer clear of solid plots and doors.
  side(e,gap,x=e.p.x,y=e.p.y,dy=4){
    const sign=x>726?-1:x<154?1:this.turn;
    for(let j=0;j<6;j++){
      const s=j%2?-sign:sign,tx=x+gap*s,ty=y+dy+(j<2?0:j<4?30:-35);
      if(walkable(e.area,e.list,tx,ty)){
        this.gx=tx;this.gy=ty;return;
      }
    }
    this.gx=e.p.x;this.gy=e.p.y;
  }
  seek(e,x,y,h,pace){
    if(!this.path.length&&nextTo(this,x,y)<=9)return;
    // Avoid repeated grid searches when both characters stand still. Path
    // construction is event-driven, with a bounded repath rate on the move.
    if(this.rethink<=0&&(nextTo(this,x,y)>9||this.path.length)){
      this.path=route(e.area,e.list,this,x,y);
      this.rethink=.52;
    }
    const point=this.path.at(-1);
    if(!point)return;
    const dx=point.x-this.x,dy=point.y-this.y,d=hypot(dx,dy);
    const step=min(d,pace*h);
    if(d>0){
      this.x+=step*dx/d;this.y+=step*dy/d;
      if(abs(dx)>1.7)this.face=dx<0?-1:1;
      this.stride=(this.stride+step/53)%1;
      this.pose=this.stride<.48?3:4;
      this.hop=sin(this.stride*PI);
    }
    if(d<=step+.001)this.path.pop();
  }
  rouse(e){
    if(nextTo(this,spotsAtNest.x,spotsAtNest.y-22)>40){
      this.change("home");
      e.say("拍了拍小窝，"+this.name+"正往这边跑。");
      return;
    }
    this.change("wake");
    this.cheer=1.18;
    sound(872,.27,.025,1.31);
    e.say(this.name+"把鼻尖埋进了你的手心。");
    e.room.rig.triggerGesture("lookPet");
    this.enjoy(e,"play");
  }
  forage(e,o){
    const a=e.s.nian;
    if(!a.follow||e.area!=="farm")return;
    // Only a successful harvest ever calls this. Ignore planting, failed
    // harvests, timers, repeat visits and attempts to water mature crops.
    a.harvestStep=((a.harvestStep??2)+1)%3;
    if(a.harvestStep||this.state==="forage"||this.state==="bring"||e.s.cottage.pantry.berry>=999)return;
    this.fx=o.x+(e.p.x<o.x?52:-52);this.fy=o.y+18;
    this.change("forage");
  }
  tend(e,h){
    // Jobs are chosen only while Lumi is at rest. Never race her queue or
    // transfer an old watering request to a new seed planted in the same bed.
    if(this.state!=="watering"){
      if(this.rest<.56||this.searchAt>e.t)return false;
      this.searchAt=e.t+.65;
      let best=Infinity;
      const now=Date.now();
      for(let i=0;i<9;i++){
        const seed=e.s.cottage.plots[i];
        if(!seed||seed.watered||seed.readyAt<=now)continue;
        const o=e.list.find(a=>a.id==="plot:"+i);
        if(!o)continue;
        const d=nextTo(this,o.ax,o.ay);
        if(d<best){this.index=i;this.site=o;this.seed=seed;best=d;}
      }
      if(!isFinite(best))return false;
      this.change("watering");
    }
    if(this.settled<0){
      this.settled+=h;
      this.pose=1;
      if(this.settled>=0)this.change("follow");
      return true;
    }
    const i=this.index,o=this.site,plot=e.s.cottage.plots[i];
    if(plot!==this.seed||plot.watered||this.time>9)return false;
    this.seek(e,o.ax+36,o.ay+4,h,192);
    if(nextTo(this,o.ax+36,o.ay+4)<14){
      this.face=-1;
      this.settled+=h;
      this.pose=1;
      if(this.settled>.26){
        if(cottageAction(e.s,"water:"+i).ok){
          this.cheer=.76;
          e.fx.work(e,o,"water",i,plot.crop,this);
          e.commit();e.updateInfo();
        }
        this.settled=-.73;
      }
    }
    return true;
  }
  tick(e,h) {
    const p=e.p, lounge=e.lounge, inside=e.area==="room"||chamber(e.area)&&lounge.prop;
    this.pose=this.hop=0;
    this.time+=h;
    this.rethink-=h;this.cool-=h;
    this.cheer=max(0,this.cheer-h);
    this.landing=max(0,this.landing-h);
    const bed=lounge?.pose==="sleep",chair=lounge?.pose==="sit";
    const rest=bed||chair;
    // Keep the ground anchor walkable when the cub hops onto the seat.
    // If Lumi stands early it can reverse the arc without snapping to a tile.
    if(this.perch>0&&(!rest||lounge.tea)){
      this.perch=max(0,this.perch-h/.39);
      this.landing=0;
    }
    const idle=abs(p.vx)+abs(p.vy)<.01;
    this.rest=idle?this.rest+h:0;
    // A short cheek rub between chases, or after waking from a nap.
    // It yields instantly to movement, watering, furniture and commands.
    if(!idle||lounge?.prop||e.orders?.length||e.intent||!e.s.nian.follow){
      this.nuzzle=0;
      if(this.state==="nuzzle")this.change("follow");
    }else if(!e.reduced&&this.state==="nuzzle"){
      this.seek(e,this.gx,this.gy,h,208);
      if(nextTo(this,this.gx,this.gy)<12){
       this.settled+=h;
       this.face=this.x<p.x?1:-1;
       this.nuzzle=sin(min(1,this.settled/2.1)*PI);
       this.pose=1;
       if(this.settled<.07&&this.settled<=h){
        this.cheer=1.4;
        e.room?.rig?.triggerGesture("lookPet");
       }
      }
      if(this.time<4&&this.settled<2.1)return;
      this.nuzzle=0;this.cool=4.4;this.change("follow");
    }else if(!e.reduced&&this.rest>5&&(this.cool<-.56||this.afterChase&&this.cool<=0)&&
      (inside&&this.state==="nap"||!inside&&this.state==="follow"&&
        !(e.area==="farm"&&e.s.cottage.ranch.helper))){
       this.afterChase=false;this.side(e,42,p.x,p.y,7);this.change("nuzzle");return;
    }
    if(inside){
      if(lounge.prop){
        this.change("cuddle");
        this.turn=lounge.flip?1:-1;
        this.side(e,72,lounge.x,lounge.y,10);
        // Take the free side of the chair before settling down.
        this.seek(e,this.gx,this.gy,h,lounge.tea?259:201);
        if(nextTo(this,this.gx,this.gy)<10){
          this.settled+=h;
          this.face=this.x<lounge.x?1:-1;
          if(rest&&!lounge.tea&&this.settled>.34){
            const side=this.x<lounge.x?-1:1;
            this.seatX=lounge.x+side*(bed?30:14);
            const canopy=lounge.prop.id==="rest:canopy";
            this.seatY=lounge.y-(bed?(canopy?48:lounge.prop.id==="rest:mat"?6:25):23);
            this.curl=bed;
            if(this.perch<1){
              this.perch=min(1,this.perch+h/.47);
              if(this.perch===1)this.landing=.86;
            }
          }
          if(lounge.pose==="sleep"&&this.settled>.65){
            this.pose=2;
            if(this.settled>2.4)this.enjoy(e,"sleep");
          }
          if(lounge.pose==="warm"&&this.settled>1.1)this.pose=this.settled%5>4?1:0;
        }
      } else if(this.state==="arrive"&&this.time<=1&&!e.reduced){
        this.side(e,54);
        this.seek(e,this.gx,this.gy,h,232);
        if(nextTo(this,this.gx,this.gy)<12){
          this.face=this.x<p.x?1:-1;
          this.cheer=.7;
        }
      } else if(this.state==="wake"&&this.time<2.8) {
        this.face=this.x<p.x?1:-1;
      } else if(this.state!=="nap"&&(this.state!=="arrive"||this.time>1)){
        this.change("home");
        this.seek(e,spotsAtNest.x,spotsAtNest.y-22,h,148);
        if(nextTo(this,spotsAtNest.x,spotsAtNest.y-22)<9)this.change("nap");
      }
      if(this.state==="nap"){
        this.face=-1;
        this.x+=(spotsAtNest.x-this.x)*.08;
        this.y+=(spotsAtNest.y-22-this.y)*.08;
        this.pose=this.time>.7?2:1;
        if(this.time>3.8)this.enjoy(e,"sleep");
      }
    } else if(this.state==="forage"){
      this.seek(e,this.fx,this.fy,h,218);
      if(nextTo(this,this.fx,this.fy)<12){
        this.change("bring");
        this.cheer=.38;
      }
    } else if(this.state==="bring"){
      this.seek(e,p.x,p.y,h,265);
      if(nextTo(this,p.x,p.y)<69){
        this.change("follow");
        if(e.s.cottage.pantry.berry<999){
          e.s.cottage.pantry.berry++;
          this.cheer=.82;
          care(e.s.nian,"find");
          e.commit();
          e.seedBar();
          e.say(this.name+"从叶子下面捡回了一颗绯星莓。");
          sound(916,.16,.021,1.31);
        }
      }
    } else if(e.area==="farm"&&e.s.cottage.ranch?.helper&&e.s.nian.follow&&
      !e.orders.length&&!e.intent&&this.tend(e,h)){
      return;
    } else if(this.state==="chase"&&this.time<2.9&&this.rest>0){
      this.seek(e,this.fx,this.fy,h,151);
      if(nextTo(this,this.fx,this.fy)<20){
        this.face=this.x<this.fx?1:-1;
        // Crouch, spring and settle twice. The flight uses a parabola,
        // so the paws slow at the apex and meet the ground at speed.
        const beat=this.time%.94,air=min(1,max(0,(beat-.23)/.56));
        this.hop=6.4*air*(1-air);
        this.pose=air>0&&air<1?5:beat>.8?1:0;
        if(this.time>1.7)this.enjoy(e,"play");
      }
    } else {
      if(this.state==="chase"){this.cool=5.6;this.afterChase=true;}
      this.change("follow");
      const wet=wetDay(e.sky);
      this.side(e,wet?41:63);
      this.seek(e,this.gx,this.gy,h,228);
      if(!this.path.length)this.face=this.x<p.x?1:-1;
      if(!wet&&(!chamber(e.area)||e.area==="orchard")&&this.rest>1.25&&this.cool<=0&&!e.orders.length && e.picker.hidden){
        this.turn*=-1;
        this.side(e,113);
        this.fx=this.gx;this.fy=this.gy;
        if(nextTo(p,this.fx,this.fy)>78)this.change("chase");
      }
    }
    if(this.cheer>0&&this.pose!==3&&this.pose!==4)this.pose=1;
  }
}
