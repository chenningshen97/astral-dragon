import { farmFixtures } from "./homeArt2.js";
import { chamber } from "./decor.js";
import {pastime} from "./homeGuests21.js";
import { roomFinish, fillLight, drawFurniture, stageProps, paintChamber, drawNest } from "./decorArt.js";
import {parkScene} from "./homeScenery218.js";
import { paintFloor,shine } from "./estateLifeArt.js";
import { springEstate } from "./springTown.js";
import { drawProp } from "./estateAtlas.js";
import { growth } from "./homestead21.js";
import { season21 } from "./calendar21.js";
import { drawPlant } from "./harvest.js";
import { seasonWash } from "./homeAtlas21.js";
import { yard } from "./homeYard21.js";
import { drawFriend, glint } from "./actors.js";
import { stamp, prop, cottageBackdrop } from "./room.js";
import { pet, drawMeadow } from "./daylight.js";
import { prepareLife } from "./lifeArt.js";
import { terraceMailReady } from "./terrace.js";
import { paintBackdropLight, weatherAt } from "./weather.js";

const tau=Math.PI*2;

function shadow(c,x,y,w) {
  c.fillStyle="#35173f45";
  c.beginPath();c.ellipse(x,y,w,w*.19,0,0,tau);c.fill();
}

import {keepsakes232} from "./regalia232.js";
function interior(c,s,t,lite,actor,sky) {
  const a=s.cottage;
  cottageBackdrop(c,sky,t,lite);
  roomFinish(c,s,"room",t,lite,sky);
  fillLight(c,s,"room",actor?.dim??s.cottage.acre.lightsOff);
  if(s.spring?.decor!==false) springEstate(c,"room",t,lite,sky,s.spring?.fu);
  actor?.fx?.ground(c,actor);
  keepsakes232(c,s,t,lite);
  drawProp(c,"closet",226,239,90);
  drawProp(c,"tank",528,239,99);
  drawProp(c,"kitchen",815,245,118);
  drawProp(c,"arch",68,462,80);
  if(sky.night||actor?.dim){
    shine(c,453,103,231,203,.52);
    shine(c,458,258,280,67,.29);
  }
  if(actor)paintFloor(c,actor,t,lite);
  else if(s.nian?.wins)drawNest(c,s.decor?.nest,508,345,lite?0:t);
  drawProp(c,"sign",856,432,59);
  drawProp(c,"book",314,242,60);
  drawProp(c,"rest",450,586,82);
  drawProp(c,"bush",7,541,82);
  drawProp(c,"bush",898,540,86);
  if (!lite) {
    glint(c,525,173,9+5*Math.cos(t*3),.1);
    glint(c,828,206,8+4*Math.sin(t*7),t*.24);
  }
  let drawn=false;
  for(const piece of actor?.props||stageProps(s,"room")) {
    const idx=piece.fixed;
    if(!drawn && actor && actor.p.y<piece.y) {actor.drawLumi(c);drawn=true;}
    if(idx===undefined)drawFurniture(c,piece,t,lite,actor?.dim);
    else if(idx===21){
      const g=actor.visitor218,x=g.x,y=g.y;
      shadow(c,x,y,22);
      c.save();c.translate(x,y-g.bounce-(g.face===2?8+4*Math.sin(t*3.8):0));
      if(g.left)c.scale(-1,1);
      drawFriend(c,g.face,g.face?76:108,t,g);c.restore();pastime(c,g,t);
    }
    else if(idx===9) {
      if(a.guest!==-1) {
        const o=actor?.company?.visit,x=o?.x??285,y=o?.y??408;
        shadow(c,x,y,26);
        c.save();c.translate(x,y-(o?.bounce||0)-(a.guest?8+5*Math.sin(t*4):0));
        if(o?.left)c.scale(-1,1);
        drawFriend(c,a.guest+1,86,t);c.restore();pastime(c,o,t);
      }
    } else if(idx===10) {
      const level=a.dragon.level;
      shadow(c,609,433,41);
      if(!level) drawProp(c,"nest",609,435,109);
      stamp(c,12+level,609,level?435-Math.abs(Math.sin(t*1.83))*6:416,level?89+level*9:75);
      if(!lite && a.dragon.startedAt!==null) glint(c,618,377,8+Math.sin(t*3)*5,t*.15);
    } else if(idx===11) drawProp(c,"desk",299,515,94);
    else if(idx===12||idx===13){
      const fox=idx===13;
      const animal=actor?.company?.[fox?"pet:fox":"pet:cat"];
      pet(c,fox?"fox":"cat",animal?.x??(fox?561:369),piece.y-(animal?.bounce||0),
        fox?73:66,t+(fox?2:1),animal?.left??fox);
      pastime(c,animal,t);
    }else if(a.layout[idx]) prop(c,idx,a.layout[idx],t,lite,actor?.dim,.68);
  }
  if(actor&&!drawn) actor.drawLumi(c);
}

// The four gold clasps sit on the wooden posts, not over the crops.
function border(c,o,t,hover) {
  const x=o.x,y=o.y-37;
  c.save();
  if(!hover) {
    c.lineWidth=2;
    c.strokeStyle="#ffed99";
    c.beginPath();c.roundRect(x-83,y-37,166,75,10);c.stroke();
  }
  c.lineWidth=hover?1.8:2.6;
  c.lineCap="round";
  c.strokeStyle=hover?"#fff":"#fff9d9";
  c.beginPath();
  for(let i=0;i<4;i++) {
    const u=i%2?1:-1,v=i>1?1:-1;
    c.moveTo(x+u*67,y+v*37);
    c.quadraticCurveTo(x+u*83,y+v*37,x+u*83,y+v*22);
  }
  c.stroke();
  glint(c,x+76,y-34,6+Math.sin(t*4)*2,t*.7,hover?.23:.49);
  glint(c,x-76,y+34,6+Math.cos(t*4)*2,t*.7,.19);
  c.restore();
}

export function paintFarm(c,s,t,lite,now,actor=null,sky=weatherAt(s)) {
  const bg=prepareLife("farm");
  if(bg?.naturalWidth) c.drawImage(bg,0,0,900,600);
  paintBackdropLight(c,sky);
  actor?.fx?.ground(c,actor);
  let drawn=false;
  if(actor)farmFixtures(c,s,lite?1:t);
  const focus=actor?.target||actor?.near;
  if(focus?.solid===1) border(c,focus,t,false);
  if(actor?.hover && actor.hover!==focus) border(c,actor.hover,t,true);
  const plots=s.cottage.plots;
  for(let i=0;i<9;i++) {
    const row=Math.floor(i/3),y=row===0?202:row===1?306:416;
    if(actor&&!drawn&&actor.p.y<y){actor.drawLumi(c);drawn=true;}
    const plot=plots[i];
    if(!plot) continue;
    const x=(i%3===0?251:i%3===1?450:651)-(i>=3?3:0);
    const stage=growth(plot,now);
    const wet=plot.watered ? actor?.fx?.wetness(i,actor.t)??1 : 0;
    if(wet>0) {
      // A brief spreading stain follows the falling water. Fully saturated
      // soil uses just one fill, including photos and reduced-motion mode.
      c.fillStyle="#2620435b";
      c.beginPath();c.roundRect(x-79,y-31,159,63,11);
      if(wet===1) c.fill();
      else {
        c.save();c.clip();
        c.beginPath();c.ellipse(x,y,109*wet,52*wet,0,0,tau);c.fill();
        c.strokeStyle="#dffaff64";c.lineWidth=1.5;c.stroke();
        c.restore();
      }
    }
    for(let j=0;j<6;j++) {
      const large=plot.grade===2&&stage>=4;
      if(large&&j>2)break;
      const u=x+(j%3-1)*(large?55:50)+(large?0:j<3?-5:5),v=y+(large?j===1?33:20:j<3?-7:23);
      const k=stage<2&&actor?.fx ? actor.fx.sprout(i,j,actor.t) : 1;
      shadow(c,u,v-1,(8+stage*1.9)*k*(large?1.6:1));
      drawPlant(c,plot,stage,u,v,(large?j===1?81:62:48+(j%2)*4)*k,t+j*1.4+i*.62,lite);
    }
    if(stage===5) {
      glint(c,x+54,y-45,9+Math.sin(t*3+i)*3,t*.14,.85);
    } else if(wet>.6) {
      c.fillStyle="#8ad9ff";
      c.beginPath();c.moveTo(x+68,y-26);c.bezierCurveTo(x+53,y-6,x+83,y-6,x+68,y-26);c.fill();
      c.fillStyle="white";c.fillRect(x+66,y-19,2,3);
    }
  }
  if(actor&&!drawn) actor.drawLumi(c);
  if(!lite) {
    for(let i=0;i<7;i++) {
      glint(c,811+i*11,150+i*16+Math.sin(t+i)*8,3+Math.sin(i*3+t*2)*3,.05,.7);
    }
  }
}

export function landscape(c,area,s,t,lite,now,sky,actor=null) {
  if(area==="park")return parkScene(c,s,t,lite,actor,sky);
  if(area==="yard")return yard(c,s,t,lite,actor,sky);
  if(chamber(area))return paintChamber(c,s,area,t,lite,actor,sky,now);
  if(area==="room") return interior(c,s,t,lite,actor,sky);
  if(area==="farm"){
    paintFarm(c,s,t,lite,now,actor,sky);
    drawProp(c,"scarecrow",77,489,86);
  }
  else {
    drawMeadow(c,s,t,lite,now,actor,sky);
    if(actor?.letter ?? terraceMailReady(s)) glint(c,233,253,9+Math.sin(t*4)*4,t*.36);
  }
  seasonWash(c,season21(s),t,lite);
  if(s.spring?.decor!==false) springEstate(c,area,t,lite,sky,s.spring?.fu);
  if(lite) return;
  const rain=sky.weather==="rain"||sky.weather==="storm";
  const snow=sky.weather==="snow";
  if(rain) {
    c.strokeStyle="#eefaff70";c.lineWidth=1;c.beginPath();
    for(let j=0;j<130;j++){
      const y=(t*635+j*279)%637-15, x=(j*109+1080-y*.25)%939;
      c.moveTo(x,y);c.lineTo(x-3,y+13);
    }
    c.stroke();
  } else {
    c.fillStyle=snow?"#ffffffdc":sky.night?"#fdf58dbb":"#fffbd791";
    for(let j=0;j<(snow?53:15);j++){
      const y=(j*217+t*(snow?67:19))%600,x=29+j*101%832+Math.sin(j+t)*14;
      c.beginPath();c.arc(x,y,1.5+Math.sin(j*37+t*2),0,tau);c.fill();
    }
  }
}
