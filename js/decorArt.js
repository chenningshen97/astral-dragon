import { herdDraw } from "./homeRanch21.js";
import { defaults, vista, resident, attractions } from "./homeArt2.js";
import { lodgings } from "./estateMap.js";
import { drawLife } from "./lifeArt.js";
import { WINGS, byPiece, chamber } from "./decor.js";
import { glint } from "./actors.js";
import { stamp, spots } from "./room.js";
import { drawProp } from "./estateAtlas.js";

let loft;
export function loftSheet(){
  if(!loft && typeof Image!=="undefined"){
    loft=new Image();
    loft.src="./art/loft.webp";
  }
  return loft;
}
const silks=[null,["#df6487df","#ffdbd0","#6e244b"],["#228285d6","#b7fff5","#244873"],["#553788dd","#eee3ff","#4b2467"]];
const lights=["","#ffa44726","#7fc9ff32","#190f53a3"];
const printCache=new WeakMap();
function panel(c,id,top,bottom){
  const image=loftSheet();
  if(!image?.naturalWidth)return;
  const x=1+((id-1)%2)*768,y=1+(id>2?512:0);
  c.drawImage(image,x,y+510*top/600,766,510*(bottom-top)/600,0,top,900,bottom-top);
}
function frame(c,room,area){
  if(!room?.frame||typeof Image==="undefined")return;
  let print=printCache.get(room);
  if(!print||print.src!==room.frame){
    print={im:new Image(),src:room.frame};
    print.im.src=room.frame;
    printCache.set(room,print);
  }
  const im=print.im;
  if(!im.naturalWidth)return;
  const ratio=im.naturalWidth/im.naturalHeight;
  const h=Math.min(area==="room"?76:86,112/ratio);
  const w=ratio*h;
  c.save();
  c.translate(area==="room"?608:201,104);
  c.fillStyle="#21142d99";c.fillRect(-w/2-8,-h/2-3,w+21,h+18);
  c.fillStyle="#602c27";c.fillRect(-w/2-10,-h/2-10,w+20,h+20);
  c.fillStyle="#f8cf78";c.fillRect(-w/2-8,-h/2-8,w+16,h+16);
  c.fillStyle="#7d4335";c.fillRect(-w/2-5,-h/2-5,w+10,h+10);
  c.fillStyle="#fff0d8";c.fillRect(-w/2-3,-h/2-3,w+6,h+6);
  c.drawImage(im,-w*.5,-h*.5,w,h);
  for(let i=0;i<4;i++)glint(c,(i%2?1:-1)*(w*.5+7),(i<2?1:-1)*(h*.5+7),7,.77);
  c.restore();
}

function silk(c,id,t,x,y,w,h){
  const a=silks[id];
  if(!a)return;
  c.save();c.translate(x,y);c.scale(w/374,h/191);
  for(let i=0;i<2;i++){
    c.save();if(i)c.scale(-1,1);
    const drift=5*Math.sin(t*1.38+i);
    c.fillStyle=a[0];c.strokeStyle=a[2];c.lineWidth=1.6;
    c.beginPath();c.moveTo(-18,0);
    c.bezierCurveTo(-86,16,-94,90,-170,112);
    c.quadraticCurveTo(-140,152,-137+drift,191);
    c.quadraticCurveTo(-165,184,-184+drift,194);
    c.quadraticCurveTo(-202,172,-176,112);
    c.bezierCurveTo(-202,85,-177,55,-192,0);
    c.closePath();c.fill();c.stroke();
    c.strokeStyle=a[1];c.globalAlpha=.7;c.lineWidth=2;
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(-27-j*48,0);
      c.quadraticCurveTo(-84-j*41,74,-174,111);
      c.quadraticCurveTo(-137-j*18+drift,148,-141-j*13+drift,185);
      c.stroke();
    }
    c.globalAlpha=1;c.strokeStyle="#fce2a1";c.lineWidth=6;
    c.beginPath();c.moveTo(-189,109);c.lineTo(-155,113);c.stroke();
    c.fillStyle="#f2a04e";
    c.beginPath();c.arc(-169,111,9,0,Math.PI*2);c.fill();
    glint(c,-169,110,8,.2);
    c.restore();
  }
  c.restore();
}
export function roomFinish(c,s,area,t,lite,sky){
  const room=s.decor?.rooms?.[area],idx=defaults[area]??WINGS.indexOf(area);
  const wall=room?.wall||idx, floor=room?.floor||idx;
  if(wall&&wall===floor)panel(c,wall,0,600);
  else {
    if(wall)panel(c,wall,0,219);
    if(floor)panel(c,floor,216,600);
  }
  if(defaults[area])vista(c,area,room,t,lite);
  if(chamber(area)&&sky){
    if(sky.night||sky.phase==="dusk"||sky.weather==="storm"){
      c.fillStyle=sky.night?"#2214536e":sky.phase==="dusk"?"#ff582235":"#2f255f44";
      c.fillRect(0,0,900,600);
    }
    if(!lite)for(let j=0;j<11;j++){
      const u=(j*.427+t*.048)%1;
      glint(c,74+j*173%781+Math.cos(t+j)*5,533-365*u,3.4+2.8*Math.sin(4*t+j),t,.74*Math.sin(u*3.14));
    }
  }
  if(room?.curtain)silk(c,room.curtain,lite?0:t,450,0,353,209);
  frame(c,room,area);
}
export function fillLight(c,s,area,dim){
  const lamp=s.decor?.rooms?.[area]?.light;
  if(!lamp&&!dim)return;
  c.fillStyle=dim?"#160e4b79":lights[lamp];
  c.fillRect(0,0,900,600);
}
export function drawNest(c,nest,x,y,t){
  // A carved miniature canopy. The curtain ties sit behind the cushion.
  if(nest?.shade){
    c.save();c.translate(x,y);
    for(let i=-1;i<=1;i+=2){
      c.fillStyle="#66413c";c.fillRect(i*52-2,-108,4,85);
      c.fillStyle="#fcd686";c.fillRect(i*52-1.5,-108,1.3,85);
    }
    silk(c,nest.shade,t,0,-108,112,104);
    c.fillStyle=silks[nest.shade][2];c.strokeStyle="#603448";c.lineWidth=1.4;
    c.beginPath();c.moveTo(-59,-105);c.quadraticCurveTo(-23,-111,0,-125);
    c.quadraticCurveTo(21,-112,59,-105);c.lineTo(27,-101);c.lineTo(0,-106);c.lineTo(-27,-101);
    c.closePath();c.fill();c.stroke();
    c.strokeStyle="#facb81";c.lineWidth=1.25;c.beginPath();
    c.moveTo(-57,-105);c.quadraticCurveTo(-21,-110,0,-123);
    c.quadraticCurveTo(21,-110,57,-105);c.lineTo(26,-102);c.lineTo(0,-107);c.lineTo(-26,-102);c.closePath();c.stroke();
    c.fillStyle="#eca65e";c.beginPath();c.arc(0,-116,6,0,Math.PI*2);c.fill();
    glint(c,0,-116,7,.2); glint(c,-52,-104,4,.24); glint(c,52,-104,4,.24);
    c.restore();
  }
  if(nest?.mat===1)drawProp(c,"rest",x,y,100);
  else if(nest?.mat===2){
    drawProp(c,"bed",x,y,103);
    stamp(c,4,x-37,y-4,47);
    stamp(c,4,x+39,y-3,40);
  } else drawProp(c,"nest",x,y,84);
  if(nest?.charm){
    const drift=Math.sin(t*1.65)*3;
    const u=x+42+drift;
    if(nest.charm===2){
      c.strokeStyle="#fff1b6";c.beginPath();c.moveTo(x+41,y-79);c.lineTo(u,y-57);c.stroke();
      c.fillStyle="#ffa62e";c.beginPath();c.arc(u,y-55,7,0,Math.PI*2);c.fill();
      glint(c,u+1,y-58,7,.11);
    }else stamp(c,nest.charm===1?9:4,u,y-13,33);
  }
}

// Rotate the footprint in room space, retaining an upright painted elevation.
export function drawFurniture(c,p,t,lite,dim=false){
  const def=byPiece[p.id],size=def.ink;
  c.save();
  c.translate(p.x,p.y);
  const x=p.turn===1?.29:p.turn===3?-.29:0;
  c.fillStyle="#32162f44";c.beginPath();
  c.ellipse(0,-4,size*.39,size*.075,x,0,Math.PI*2);c.fill();
  c.transform((p.turn>=2?-1:1)*(x?.87:1),x*.49,x*.38,1,0,0);
  const idx=def.index;
  if(def.base){
    const b=def.base;
    if(typeof b==="number")stamp(c,b,0,0,size);
    else drawProp(c,b,0,0,size*.9);
    // Small still-life arrangements on the sill, tucked beside the frame,
    // or strung from the arch. Only the ribbon and letter catch the breeze.
    const nook=b==="arch"||b==="sign"||b==="mail";
    const x0=(nook?-.28:b==="desk"||b==="kitchen"?-.18:.23)*size;
    const y0=(nook?-.54:b==="desk"||b==="kitchen"?-.44:b==="nest"?-.14:-.01)*size;
    const h=size*(def.theme===4?.53:.42);
    if(typeof def.accent==="number")stamp(c,def.accent,x0,y0,h);
    else {
      const sway=!lite&&(def.theme===1||def.theme===5)?Math.sin(t*2)*.018:0;
      c.save();c.translate(x0,y0);c.rotate(sway);drawLife(c,def.accent,0,0,h);c.restore();
    }
    if(!lite&&!dim&&def.theme===3)glint(c,x0,y0-h*.55,8+3*Math.cos(t*3),t*.6);
  }else stamp(c,idx,0,0,size);
  if(!lite&&!dim&&(idx===0||idx===5||idx===8))glint(c,size*.08,-size*(idx===8?.3:.58),8+4*Math.cos(t*4),t*.16,.86);
  c.restore();
}

export function stageProps(s,area){
  const rows=[];
  if(area==="room"){
    for(let i=0;i<spots.length;i++)if(s.cottage.layout[i])rows.push({fixed:i,y:spots[i][1]});
    rows.push({fixed:9,y:408},{fixed:10,y:435},{fixed:11,y:515});
    if(s.life?.wild?.cat?.adopted)rows.push({fixed:12,y:553});
    if(s.life?.wild?.fox?.adopted)rows.push({fixed:13,y:544});
  }
  const guest=lodgings.indexOf(area);
  if(guest>=0&&s.sky?.saga?.house?.[guest])rows.push({guest,y:442});
  for(const p of s.decor?.placed||[])if(p.area===area&&s.cottage.owned.includes(p.id)&&!s.cottage.layout.includes(p.id))rows.push(p);
  return rows.sort((a,b)=>a.y-b.y);
}

export function paintChamber(c,s,area,t,lite,actor,sky,now){
  roomFinish(c,s,area,t,lite,sky);
  drawProp(c,"rest",450,584,107);
  drawProp(c,"arch",823,474,95);
  if(area==="bedroom"){
    stamp(c,7,244,343,204);
    stamp(c,0,105,302,124);
    stamp(c,4,355,285,66);
    drawProp(c,"closet",737,300,108);
  } else if(area==="pantry"){
    drawProp(c,"kitchen",734,294,128);
    drawProp(c,"rest",600,282,71);
    drawProp(c,"basket",146,288,99);
    stamp(c,11,215,285,53);
    stamp(c,10,103,303,51);
  } else if(area==="study"){
    stamp(c,1,158,313,149);
    stamp(c,3,697,333,135);
    stamp(c,5,790,274,93);
    stamp(c,4,250,308,66);
  } else if(area==="orchard"){
    drawProp(c,"arch",73,486,98);
    drawProp(c,"scope",155,295,121);
    drawProp(c,"mail",728,297,114);
    drawProp(c,"bush",808,278,87);
    drawProp(c,"bush",88,271,90);
  }else attractions(c,area,actor,lite?1:t,s,now);
  actor?.fx?.ground(c,actor);
  if(area==="pasture"){
    drawProp(c,"arch",71,482,90);drawProp(c,"book",649,495,82);
    herdDraw(c,actor,t,now,false);
  }
  let drawn=false;
  for(const p of actor?.props||stageProps(s,area)){
    if(actor&&!drawn&&actor.p.y<p.y){actor.drawLumi(c);drawn=true;}
    if(p.guest!==undefined)resident(c,actor,p.guest,lite?1:t);
    else drawFurniture(c,p,t,lite,actor?.dim);
  }
  if(actor&&!drawn)actor.drawLumi(c);
  if(area==="pasture")herdDraw(c,actor,t,now,true);
  fillLight(c,s,area,actor?.dim??s.cottage.acre.lightsOff);
}
