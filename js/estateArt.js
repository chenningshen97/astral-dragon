import { farmFixtures } from "./homeArt2.js";
import { chamber } from "./decor.js";
import { roomFinish, fillLight, drawFurniture, stageProps, paintChamber, drawNest } from "./decorArt.js";
import { paintFloor } from "./estateLifeArt.js";
import { springEstate } from "./springTown.js";
import { drawProp } from "./estateAtlas.js";
import { cropStage } from "./cottage.js";
import { drawCrop } from "./harvest.js";
import { drawFriend, glint } from "./actors.js";
import { stamp, prop, cottageBackdrop } from "./room.js";
import { pet, drawMeadow } from "./daylight.js";
import { prepareLife } from "./lifeArt.js";
import { terraceMailReady } from "./terrace.js";

const tau=Math.PI*2;

function shadow(c,x,y,w) {
  c.fillStyle="#35173f45";
  c.beginPath();c.ellipse(x,y,w,w*.19,0,0,tau);c.fill();
}

function interior(c,s,t,lite,actor,sky) {
  const a=s.cottage;
  cottageBackdrop(c,sky,t,lite);
  roomFinish(c,s,"room",t,lite,sky);
  if(s.spring?.decor!==false) springEstate(c,"room",t,lite,sky,s.spring?.fu);
  actor?.fx?.ground(c,actor);
  drawProp(c,"closet",226,239,90);
  drawProp(c,"tank",528,239,99);
  drawProp(c,"kitchen",815,245,118);
  if(actor)paintFloor(c,actor,t,lite);
  else if(s.nian?.wins)drawNest(c,s.decor?.nest,508,345,lite?0:t);
  drawProp(c,"sign",856,432,59);
  drawProp(c,"book",314,242,60);
  drawProp(c,"rest",450,586,82);
  drawProp(c,"arch",844,515,108);
  drawProp(c,"arch",53,517,105);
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
    else if(idx===9) {
      if(a.guest!==-1) {
        shadow(c,285,408,26);
        c.save();c.translate(285,408-(a.guest?8+5*Math.sin(t*4):0));
        drawFriend(c,a.guest+1,86,t);c.restore();
      }
    } else if(idx===10) {
      const level=a.dragon.level;
      shadow(c,609,433,41);
      if(!level) drawProp(c,"nest",609,435,109);
      stamp(c,12+level,609,level?435-Math.abs(Math.sin(t*1.83))*6:416,level?89+level*9:75);
      if(!lite && a.dragon.startedAt!==null) glint(c,618,377,8+Math.sin(t*3)*5,t*.15);
    } else if(idx===11) drawProp(c,"desk",299,515,94);
    else if(a.layout[idx]) prop(c,idx,a.layout[idx],t,lite,actor?.dim,.68);
  }
  if(s.life.wild.cat.adopted) pet(c,"cat",369,553,66,t+1);
  if(s.life.wild.fox.adopted) pet(c,"fox",561,544,73,t+2,true);
  if(actor&&!drawn) actor.drawLumi(c);
  fillLight(c,s,"room",actor?.dim && (a.layout.includes("lamp")||actor.props?.some(p=>p.id==="lamp")));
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

export function paintFarm(c,s,t,lite,now,actor=null) {
  const bg=prepareLife("farm");
  if(bg?.naturalWidth) c.drawImage(bg,0,0,900,600);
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
    const stage=cropStage(plot,now);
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
      const u=x+(j%3-1)*50+(j<3?-5:5),v=y+(j<3?-7:23);
      const k=!stage && actor?.fx ? actor.fx.sprout(i,j,actor.t) : 1;
      shadow(c,u,v-1,(10+stage*2.8)*k);
      drawCrop(c,plot.crop,stage,u,v,(48+(j%2)*4)*k,t+j*1.4+i*.62,lite);
    }
    if(stage===3) {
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
  if(chamber(area))return paintChamber(c,s,area,t,lite,actor,sky,now);
  if(area==="room") return interior(c,s,t,lite,actor,sky);
  if(area==="farm") paintFarm(c,s,t,lite,now,actor);
  else {
    drawMeadow(c,s,t,lite,now,actor);
    if(actor?.letter ?? terraceMailReady(s)) glint(c,233,253,9+Math.sin(t*4)*4,t*.36);
  }
  if(sky.night || sky.phase==="dusk" || sky.weather==="storm") {
    c.fillStyle=sky.night?"#100e608c":sky.phase==="dusk"?"#ff743747":"#3f428157";
    c.fillRect(0,0,900,600);
  }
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
