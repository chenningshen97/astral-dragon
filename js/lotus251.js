// 绯蝶 · 百接红莲. The six cuts live on the cast clock, the blossom on
// the confirmed hit. No render state is carried from one swing into the next.
import {TAU,gold,white,ease,windowed,glint,gem,glow,ray,ring,stroke,phantom} from "./flowInk241.js";
const {sin,cos,PI,abs}=Math;
const rose="#ff3868",silk="#ffabb5",ink="#500d3c",fire="#ff8753",ivory="#fff7ce";
const slope=[-.36,.31,-.77,.74,-.115,.106];
const pose=[5,10,6,10,2,3];

function lacquer(c,color){c.fillStyle=color;c.fill();}

// Silk and translucent folds are painted once. Even the light path uses the
// two-tone petals. Only their hinge, opening, glint and drift change per tick.
const plates=[];
export function prepareLotus251(){
 if(plates.length||!globalThis.document?.createElement)return;
 for(let i=0;i<3;i++){
  const tile=document.createElement("canvas");
  tile.width=192;tile.height=336;
  const c=tile.getContext("2d");if(!c?.createLinearGradient||!c.bezierCurveTo)return;
  c.translate(96,318);c.scale(3,3);c.lineJoin="round";
  const shadow=c.createLinearGradient(0,0,0,-100);
  shadow.addColorStop(0,"#ffb24a");shadow.addColorStop(.32,"#9d103b");
  shadow.addColorStop(.6,"#680e41");shadow.addColorStop(.88,"#d92f55");
  shadow.addColorStop(1,"#fff0ae");
  const glaze=c.createLinearGradient(5,0,-6,-98);
  glaze.addColorStop(0,"#fff3b5");glaze.addColorStop(.26,i?"#ff993d":"#fa482c");
  glaze.addColorStop(.47,i===2?"#ff5838":"#ff1745");
  glaze.addColorStop(.74,i?"#dd1046":"#9d0a46");
  glaze.addColorStop(.92,"#ff5066");glaze.addColorStop(1,"#fff7ac");
  petal(c,i,false,0,shadow,glaze);
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(-4+j*3,-11);
   c.quadraticCurveTo(30-j*4,-38,11-j*1.8,-64+j*2);
   stroke(c,"#ffefad88",.69-j*.12);
  }
  c.beginPath();c.moveTo(-15,-27);c.quadraticCurveTo(-21,-49,-2,-78);
  stroke(c,"#ffdc8590",.85);
  glint(c,4,-98,5,ivory);glint(c,12,-58,3.3,"#ffc887");
  plates.push(tile);
 }
}

// A hooked tip, a dark folded lip and a split gold vein. Coordinates are
// normalised to one 100-unit petal pointing up from its hinge at (0,0).
function petal(c,layer,lite,light,shadow,glaze){
 if(!shadow&&plates[layer]){
  c.drawImage(plates[layer],-32,-106,64,112);
  if(light>.02){
   if(!lite)glow(c,8,4,-98,17,light*.73);
   glint(c,4,-100,light*8.2,white,.47);
  }
  return;
 }
 const low=layer===0,inner=layer===2;
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-32,-21,-30,-56,4,-100);
 c.bezierCurveTo(2,-76,47,-32,0,0);c.closePath();
 lacquer(c,shadow||(low?"#861038":inner?"#d92351":"#a9114a"));
 stroke(c,ink,1.6);
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-19,-27,-7,-59,4,-100);
 c.bezierCurveTo(2,-76,47,-32,0,0);
 lacquer(c,glaze||(low?"#d92146":inner?"#ff734b":rose));
 if(!lite){
  c.beginPath();c.moveTo(-16,-30);
  c.quadraticCurveTo(-23,-62,4,-100);
  c.quadraticCurveTo(-15,-60,-16,-30);
  lacquer(c,inner?ivory:silk);
  c.beginPath();c.moveTo(5,-93);
  c.quadraticCurveTo(10,-72,17,-59);
  c.quadraticCurveTo(7,-66,5,-93);
  lacquer(c,gold);
  c.beginPath();c.moveTo(0,-3);
  c.bezierCurveTo(-8,-31,11,-41,4,-84);
  c.bezierCurveTo(16,-49,-2,-26,0,-3);
  lacquer(c,low?fire:gold);
  gem(c,-6,-48,6,ivory,.53);
 }
 c.beginPath();c.moveTo(-20,-46);
 c.quadraticCurveTo(-19,-69,4,-100);
 c.quadraticCurveTo(6,-86,16,-67);
 stroke(c,ivory,1.14);
 if(light>.02)glint(c,4,-100,light*8.2,white,.47);
}

// The underfoot emblem at 100 is a shallow rosette, leaving the player's
// silhouette clear. Its curved divisions echo the open petals of the coda.
export function lotusCourt251(c,t,life,lite){
 c.save();c.globalAlpha*=ease(life,0,.5)*(lite?.5:.69);
 c.save();c.scale(1,.34);c.rotate(.51*t);
 glow(c,1,0,0,146,.36);
 ring(c,0,0,110,110,ink,3.6);
 ring(c,0,0,110,110,gold,1.2);
 for(let i=0;i<8;i++){
  c.rotate(TAU/8);
  const r=120+6*sin(3.4*t+i*PI/2);
  c.beginPath();c.moveTo(-24,-52);c.quadraticCurveTo(-25,-88,0,-r);
  c.quadraticCurveTo(25,-75,9,-42);c.quadraticCurveTo(12,-85,0,-r+6);
  c.quadraticCurveTo(-16,-91,-24,-52);
  lacquer(c,i%2?rose:"#bf1d55");stroke(c,i%2?silk:gold,1.4);
  gem(c,0,-r+17,9,gold,.5);
  if(!lite)glint(c,0,-r,9,ivory,1.12);
 }
 c.restore();
 if(!lite)for(let i=0;i<8;i++){
  const v=(.61*t+i*.618)%1,a=.51*t+i*TAU/8;
  const x=114*cos(a)+sin(v*6)*9,y=37*sin(a)-v*61;
  const s=sin(PI*v);
  glow(c,1,x,y,s*25,.61);gem(c,x,y,6*s,i%2?gold:silk);
 }
 c.restore();
}

// Sharpen the nearer edge of each cut. A fixed, fine scar stays behind
// until all six strands draw together on the final beat.
function incision(c,r,w,lit){
 c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-w*1.6,r,0);
 c.quadraticCurveTo(r*.31,w,-r,0);
 lacquer(c,ink);
 c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-w*1.37,r,0);
 c.quadraticCurveTo(r*.09,w*.35,-r,0);
 lacquer(c,lit?gold:rose);
 c.beginPath();c.moveTo(-r*.78,0);c.quadraticCurveTo(0,-w*.94,r,0);
 c.quadraticCurveTo(r*.11,w*.1,-r*.78,0);lacquer(c,ivory);
}

export function lotusDance251(c,s,p,front,lite,scale){
 const beats=s.beats,last=beats.length-1,end=beats[last],release=ease(p,end,end+.11);
 if(release>=1)return;
 const side=s.dx<0?-1:1;
 c.save();c.translate(s.tx,s.ty);c.scale(scale*side,scale);c.translate(0,-43);
 c.globalAlpha*=1-release;
 const tension=ease(p,end-.12,end);
 for(let i=0;i<last&&i<6;i++){
  const age=p-beats[i];
  if(age<-.095)continue;
  const hand=i%2?-1:1,angle=slope[i];
  const run=ease(age,-.09,.096),through=run*2-1;
  const live=windowed(age,-.095,-.032,.014,.106);
  c.save();c.rotate(angle);c.scale(hand,1);
  if(!front&&live>.001){
   const x=through*149,y=-11*(1-through*through);
   c.globalAlpha*=live;
   // A short ochre core follows the blade; the trailing body stays
   // behind the live fighter and crosses the target on its own hit beat.
   ray(c,1,x,y,0,144,31);
   if(!lite)phantom(c,pose[i],x-82,y+23,1,89,-hand*angle*.48,.19);
   phantom(c,pose[i],x-41,y+26,1,99,-hand*angle*.48,lite?.29:.56);
  }else if(front&&age>-.046){
   const r=149+15*cos(2*i)-38*tension+release*87;
   const open=ease(age,-.046,.034);
   c.globalAlpha*=open*(.23+.47*live+.28*tension);
   c.translate(0,(i-2.5)*6*(1-tension));
   incision(c,r,2+6*live+3*tension,i%2);
   if(!lite&&live>.001){
    const x=through*r;
    ray(c,i%2?8:1,x,0,0,146,18);
    glow(c,1,x,0,44,.78);glint(c,x,0,13*live,ivory,.49);
   }
  }
  c.restore();
 }
 c.restore();
}

// Expanding back and middle corollas have different inertia. The front
// lip opens toward the camera below the target's feet, never over its face.
function tier(c,layer,u,lite){
 const outer=layer===0,lip=layer===2;
 const count=lip?2:outer?3:2;
 for(let j=-count;j<=count;j++){
  // Keep 12 of 17 petals in lite, with all three opening beats intact.
  if(lite&&(outer?abs(j)===2:lip?abs(j)===1:j===0))continue;
  const k=abs(j)/count,delay=layer*.046+k*.024;
  const growth=ease(u,delay,.186+delay);
  if(growth<.001)continue;
  const open=ease(u,delay,.29+delay),drift=ease(u,.49,1);
  const flex=.1*windowed(u,delay+.14,delay+.29,delay+.29,delay+.48);
  const span=lip?1.62:outer?1.44:1.15;
  const a=k*(.48+span*.68*open+flex+.19*drift)
   +.058*sin(11*u-1.4*j-layer)*open;
  const h=outer?1.77-.21*k:lip?.83+.48*k:1.26-.14*k;
  const size=h*(.27+.73*growth+.055*open-.14*drift);
  const peel=ease(u,.47+.043*(1-k),1);
  c.save();c.globalAlpha*=growth*(outer?.83:lip?.77:.93)*(1-ease(u,.61+.15*k,.99));
  c.translate(j*(4+21*peel),(lip?6:-4)-peel*(44+23*cos(j*3+layer)));
  c.scale(j<0?-1:1,lip?-.47:1);
  c.rotate(a);c.scale(size*(.51+.49*open),size);
  petal(c,layer,lite,windowed(u,delay+.045,delay+.19,delay+.23,delay+.47));
  if(!lite){
   const gleam=ease(u,.31+.07*k,.73+.07*k);
   if(gleam>0&&gleam<1){
    const y=-32-60*gleam;
    const x=10-13*gleam;
    glint(c,x,y,sin(PI*gleam)*5,ivory);
   }
  }
  c.restore();
 }
}

function shower(c,u,seed,lite,front){
 const n=lite?6:front?13:21;
 for(let i=0;i<n;i++){
  const v=(u-.12-(i%4)*.063)*1.33;
  if(v<0||v>1)continue;
  const a=seed*.53+2.4*i,hand=i%2?1:-1;
  const s=sin(v*PI),t=1-(1-v)**3;
  const x=hand*(21+t*(136+81*cos(a))+18*sin(6*v+a));
  const y=-14-(front?74:156)*t-(55+85*sin(a))*s+112*v*v;
  const size=s*(front?8:11);
  c.save();c.translate(x,y);c.rotate(a+hand*v*4);
  if(i%3===1){
   glint(c,0,0,size,ivory,.44);
  }else{
   c.scale(size,.26*size+.74*size*abs(sin(a+7*v)));
   c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.73,-.88,.31,-.35,1,0);
   c.quadraticCurveTo(-.65,.95,-1,0);lacquer(c,i%3?fire:rose);
   c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.44,-.42,1,0);
   c.quadraticCurveTo(-.69,.18,-1,0);lacquer(c,i%3?ivory:silk);
  }
  c.restore();
 }
}

export function lotusBloom251(c,e,u,lite,front){
 c.save();c.lineJoin="round";
 const strike=1-ease(u,.035,.25),rise=ease(u,0,.235);
 if(!front){
  const r=94+159*rise+39*u;
  glow(c,1,0,-55,208,.45+.34*strike,.86);
  c.save();c.globalAlpha*=1-ease(u,.07,.55);
  ring(c,0,0,r,.31*r,rose,4-3*rise);
  ring(c,0,0,r+5,.31*r+2,gold,1.54);
  c.restore();
  glow(c,1,0,-71,202,.5);
  tier(c,0,u,lite);
  tier(c,1,u,lite);
  glow(c,8,0,-26,139,.62,.67);
  if(!lite)for(let i=-4;i<=4;i++){
   const t=ease(u,.06,.34),h=t*(94+18*cos(2*i));
   const x=i*h*.21,y=-h*(1-.13*abs(i));
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.28,y*.8,x,y);
   stroke(c,gold,1.35);glint(c,x,y,6*t,ivory,.54);
  }
 }else{
  if(strike>.001){
   c.save();c.translate(0,-43);c.globalAlpha*=strike;
   const r=120+127*ease(u,0,.19);
   for(let i=0;i<6;i+=lite?3:1){
    c.save();c.rotate(slope[i]);
    incision(c,r-21*(i%3),strike*(i<2?11:4),i%2);
    if(!lite)glint(c,(i%2?1:-1)*(r-21*(i%3)),0,13,ivory,.36);
    c.restore();
   }
   glow(c,8,0,0,106,.91,.77);glint(c,0,0,51*strike,white,.58);
   c.restore();
  }
  tier(c,2,u,lite);
  if(!lite)glow(c,1,0,2,128,.53,.25);
 }
 shower(c,u,e.seed||0,lite,front);c.restore();
}
