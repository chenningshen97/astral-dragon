import {cubSkin} from "./spirits217.js";
import {tub} from "./homeBath21.js";
import { drawNest } from "./decorArt.js";
import { paintCub } from "./nianArt.js";
import { stageOf } from "./nian.js";
import { drawLife } from "./lifeArt.js";
import { drawProp } from "./estateAtlas.js";
import { stamp } from "./room.js";
import { glint } from "./actors.js";
import { spotsAtNest } from "./estateMap.js";

const {sin,cos,PI,min,max,abs}=Math;
const tau=2*PI;
let embers;
export function bakeHearth(){
  if(embers || typeof document==="undefined")return;
  const image=document.createElement("canvas");
  image.width=image.height=192;
  const c=image.getContext("2d"),g=c.createRadialGradient(96,96,0,96,96,96);
  g.addColorStop(0,"#ffdc908c");
  g.addColorStop(.22,"#ff963d63");
  g.addColorStop(.55,"#fc62133f");
  g.addColorStop(1,"#9f452300");
  c.fillStyle=g;c.fillRect(0,0,192,192);
  embers=image;
}
function disc(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill();
}
export function shine(c,x,y,w,h,a){
  if(!embers)return;
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=a;
  c.drawImage(embers,x-w*.5,y-h*.5,w,h);c.restore();
}
function steam(c,x,y,t,scale){
  c.save();
  c.translate(x,y);c.scale(scale,scale);
  c.strokeStyle="#fff9d7";c.lineCap="round";
  for(let j=0;j<3;j++){
    const u=(.63*t+j*.33)%1,x0=sin(5*u+j)*3.6,y0=-24*u;
    c.globalAlpha=.78*sin(PI*u);c.lineWidth=.78+u*.72;
    c.beginPath();c.moveTo(x0,y0);
    c.bezierCurveTo(x0-6,y0-4,x0+8,y0-5,x0+2,y0-10);
    c.stroke();
  }
  c.restore();
}

export function paintFloor(c,e,t,lite){
  if(e.futon)drawProp(c,"rest",e.futon.x,e.futon.y,121);
  if(e.cub)drawNest(c,e.s.decor?.nest,spotsAtNest.x,spotsAtNest.y,lite?0:t);
  drawProp(c,"rest",750,291,72);
  const flicker=lite?0:.08*sin(t*9)+.07*sin(t*13.7);
  shine(c,768,277,249,97,.33+flicker);
  shine(c,798,249,168,67,.47+flicker);
  shine(c,803,214,76,73,.64+flicker);
  if(lite)return;
  // Flames sit in the existing brick oven. The light illuminates the rug.
  c.save();c.globalCompositeOperation="lighter";
  for(let j=0;j<5;j++){
    const x=791+j*6,y=222,h=13+sin(j+t*8)*3+cos(j*2+t*6)*3;
    c.beginPath();c.moveTo(x-3,y);
    c.quadraticCurveTo(x-4,y-6,x+sin(j*9+t*6)*4,y-h);
    c.quadraticCurveTo(x+6,y-4,x+1,y);
    c.fillStyle="#ffae3370";c.fill();
    const u=(t*.74+j*.32)%1;
    disc(c,x+sin(j+t*4)*2,y-5-u*24,.81,1.22,"#ffde83a8");
  }
  c.restore();
  steam(c,816,147,t*.73,.91);
}

export function paintRest(c,e,lite){
  const q=e.lounge,sheet=e.poseArt||e.assets?.hearthPose,t=lite?0:e.t;
  const soak=q.pose==="tub",bed=q.pose==="sleep",chair=soak||q.pose==="sit",tea=q.tea>0;
  const idx=tea?2:bed?1:chair?0:3;
  const canopy=q.prop.id==="rest:canopy";
  const placed=q.prop.id==="use:bed"||q.prop.id.startsWith("use:suite5_")||canopy;
  const x=q.x+(placed?-3:0),y=q.y-(soak?24:chair?11:canopy?57:placed?31:6);
  const size=canopy?125:placed?101:bed?110:chair?91:94;
  const breath=sin(t*(bed?2.2:3.2))*(lite?0:.012);
  const sip=tea&&!lite?sin(PI*q.tea/3.65)**4:0;
  const arrive=lite?0:max(0,1-q.age/.38);
  const approach=arrive*arrive*(3-2*arrive);
  const settle=lite?0:.026*sin(15*q.age)*Math.exp(-5*q.age);
  const bob=lite||bed?0:sin(t*2.55)*(chair?.6:.24);
  c.save();
  c.translate(x+(e.p.x-x)*approach,y+(e.p.y-y)*approach-10*sin(PI*approach)+bob);
  c.scale((q.flip?-1:1)*(1-settle*.56),1+breath+settle);
  if(!bed)c.rotate(.012*sin(t*1.8)+sip*.043-approach*.054);
  disc(c,0,bed?-size*.2:-1,size*.3,size*.046,"#4b164b54");
  if(sheet?.width){
    const w=sheet.width/2,h=sheet.height/2;
    c.drawImage(sheet,idx%2*w,idx>1?h:0,w,h,-size*.5,-size,size,size);
  } else stamp(c,[16,18,20,17][idx],0,0,size*.85);
  if(tea&&!lite)steam(c,-3,-51,t,.72);
  c.restore();
  if(soak&&approach<.31)tub(c,q.x,q.y,t,true);
  if(q.pose==="warm")shine(c,x+22,y-16,74,63,.22+(lite?0:.04*sin(t*7)));
  if(bed&&!lite&&q.age>.65)dream(c,x+(q.flip?-45:45),y-41,t);
}

function dream(c,x,y,t){
  c.save();c.strokeStyle="#604275";c.fillStyle="#ffefb9";c.lineJoin="round";
  for(let k=0;k<2;k++){
    const u=(t*.47+k*.5)%1;
    c.save();c.globalAlpha=.86*sin(PI*u);
    c.translate(x+4*sin(u*5)+u*9,y-26*u);c.scale(.4+u*.6,.4+u*.6);
    c.rotate(.25*cos(6*u));
    c.beginPath();c.moveTo(-4,-5);c.lineTo(4,-5);c.lineTo(-4,5);c.lineTo(4,5);
    c.lineWidth=4;c.stroke();
    c.strokeStyle="#fff3c0";c.lineWidth=2;c.stroke();c.restore();
  }
  c.restore();
}

export function paintFriend(c,e,lite){
  const a=e.cub,t=lite?0:e.t;
  const k=stageOf(e.s.nian);
  const u=lite?Number(a.perch===1):a.perch||0;
  const settle=u*u*(3-2*u),air=4*u*(1-u);
  const nudge=lite?0:a.nuzzle||0;
  const x=a.x+(a.seatX-a.x)*settle+a.face*nudge*(8+2*sin(t*9));
  const y=a.y+(a.seatY-a.y)*settle-3*nudge*(1+sin(t*9));
  const pulse=lite?0:Math.sin(a.landing*19)*a.landing**4;
  const size=(58+4*k)*(1-(a.curl?.23:.34)*settle+.052*pulse);
  const pose=air>0?5:u&&a.curl?2:u&&a.landing>.34?1:a.pose;
  if(a.state==="forage"){
    stamp(c,9,a.fx,a.fy,20);
    glint(c,a.fx+9,a.fy-12,7+sin(t*4)*2,0);
  }
  if(a.state==="chase"){
    const u=a.time,flight=lite?1:min(1,u/.43)*min(1,(2.9-u)/.46);
    c.save();
    c.translate(a.fx+cos(t*4)*13,a.fy-47+sin(t*4.6)*9);
    c.rotate(sin(t*4)*.32);
    // The cub chases butterflies, fireflies or the first snow of the day.
    if(e.sky.weather==="snow"||e.sky.night){
      c.scale(flight,flight);
      shine(c,0,0,41,41,.9);
      if(e.sky.weather==="snow"){
        c.strokeStyle="#eefbff";c.lineWidth=1.7;
        for(let j=0;j<6;j++){
          c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,9);
          c.moveTo(-2,6);c.lineTo(0,4);c.lineTo(2,6);c.stroke();
        }
      }else glint(c,0,0,9+sin(6*t)*3,0);
    }else{
      c.scale((lite?1:.47+.53*abs(cos(t*10)))*flight,flight);
      drawLife(c,"butterfly",0,11,27);
    }
    c.restore();
  }
  if(e.assets)paintCub(c,e.assets,k,pose,x,y,size,a.face,t,lite,lite?0:air?air*4:a.hop,cubSkin(e.s));
  if(pose===2&&!lite)dream(c,x-a.face*22,y-29,t*.8);
  if(a.landing>0&&!lite){
    const heart=1-a.landing/.86;
    c.save();c.globalAlpha=Math.sin(heart*PI);
    c.translate(x-a.face*18,y-31-18*heart);
    const r=.7+.4*Math.sin(heart*PI);
    c.scale(r,r);c.fillStyle="#f15f78";c.strokeStyle="#fff4d7";c.lineWidth=1.6;
    c.beginPath();c.moveTo(0,5);c.bezierCurveTo(-12,-3,-4,-9,0,-4);
    c.bezierCurveTo(4,-9,12,-3,0,5);c.fill();c.stroke();c.restore();
  }
  if(a.state==="watering"&&a.settled>=0)drawProp(c,"can",x+a.face*19,y-7-7*a.hop,29);
  if(a.state==="bring")stamp(c,9,x+a.face*19,y-18-7*a.hop,16);
  if(!u&&e.lounge.tea&&a.state==="cuddle"&&a.settled>.1&&!a.path.length){
    stamp(c,24,x+a.face*19,y+2,19);
    if(!lite)steam(c,x+a.face*19,y-10,t,.42);
  }
  if(a.cheer>0&&!lite){
    const u=1-min(1,a.cheer);
    c.save();c.translate(x+12+sin(u*7)*5,y-51-u*17);
    c.globalAlpha=min(1,(1-u)*3);c.beginPath();c.moveTo(0,3);
    c.bezierCurveTo(-15,-6,-4,-12,0,-6);c.bezierCurveTo(4,-12,15,-6,0,3);
    c.strokeStyle="#fff6bc";c.lineWidth=1.6;c.stroke();c.fillStyle="#fe5175";c.fill();c.restore();
  }
}

export { fitRestLook } from "./restLook.js";
