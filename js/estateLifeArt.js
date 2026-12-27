import { tintCloth } from "./bondArt.js";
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
function shine(c,x,y,w,h,a){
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
  if(e.cub)drawProp(c,"nest",spotsAtNest.x,spotsAtNest.y,84);
  drawProp(c,"rest",750,291,72);
  const flicker=lite?0:.08*sin(t*9)+.07*sin(t*13.7);
  shine(c,798,249,168,67,.47+flicker);
  shine(c,803,214,76,73,.64+flicker);
  if(lite)return;
  // Flames sit in the existing brick oven. The light illuminates the rug.
  c.save();c.globalCompositeOperation="lighter";
  for(let j=0;j<5;j++){
    const x=791+j*6,y=222,h=10+sin(j+t*8)*2+cos(j*2+t*6)*3;
    c.beginPath();c.moveTo(x-3,y);
    c.quadraticCurveTo(x-4,y-6,x+sin(j*9+t*6)*4,y-h);
    c.quadraticCurveTo(x+6,y-4,x+1,y);
    c.fillStyle="#ffae3370";c.fill();
    const u=(t*.74+j*.32)%1;
    disc(c,x+sin(j+t*4)*2,y-5-u*13,.72,.95,"#ffde83a8");
  }
  c.restore();
  steam(c,816,147,t*.73,.91);
}

export function paintRest(c,e,lite){
  const q=e.lounge,sheet=e.poseArt||e.assets?.hearthPose,t=lite?0:e.t;
  const bed=q.pose==="sleep",chair=q.pose==="sit",tea=q.tea>0;
  const idx=tea?2:bed?1:chair?0:3;
  const placed=q.prop.id==="use:bed";
  const x=q.x+(placed?-3:0),y=q.y-(chair?11:placed?31:6);
  const size=placed?101:bed?110:chair?91:94;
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
  const k=stageOf(e.s.nian),x=a.x,y=a.y,size=58+4*k;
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
  if(e.assets)paintCub(c,e.assets,k,a.pose,x,y,size,a.face,t,lite,lite?0:a.hop);
  if(a.pose===2&&!lite)dream(c,x+22,y-29,t*.8);
  if(a.state==="bring")stamp(c,9,x+a.face*19,y-18-7*a.hop,16);
  if(e.lounge.tea&&a.state==="cuddle"&&a.settled>.1&&!a.path.length){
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


// Trace the four illustrated silhouettes in 300×300 reference coordinates.
// Separate masks keep the hair, skin, fine seams and wing lining isolated.
// Only the current set of dyes is retained; no readback on the render path.
const seams=[
  [
    "M136 143L157 133L161 138L178 149L188 164L171 171L193 191L212 198L228 218L212 236L188 246L155 244L159 212L151 203L132 202L121 211L111 241L83 246L72 225L100 196L130 176L128 163L118 158Z M99 267L125 256L129 267L133 257L152 260L155 295L101 294Z",
    "M65 132Q85 103 120 117L125 147L81 145L103 134Q82 123 65 138ZM202 121Q250 98 276 134Q245 120 243 153L209 144Z",
    "M172 76Q178 61 194 69L204 91L189 94L175 86Z"
  ],[
    "M85 186L104 185L120 181L141 181L157 174L185 159L211 151L241 168L248 184L222 212L209 215L187 198L174 200L158 214L144 221L121 218L105 200L87 200Z M209 209L234 207L261 214L267 238L214 240Z",
    "M156 118Q210 75 238 115Q200 100 193 150L169 154Z",
    "M116 108Q127 90 144 113L151 128L128 128Z"
  ],[
    "M100 164L117 145L135 149L144 147L163 149L181 154L190 169L179 181L207 195L218 224L230 232L198 245L157 244L164 219L157 205L134 205L121 213L109 243L82 247L72 227L93 202L119 177Z M99 266L125 256L129 267L133 257L152 260L155 295L101 294Z",
    "M65 132Q85 103 120 117L125 147L81 145L103 134Q82 123 65 138ZM202 121Q250 98 276 134Q245 120 243 153L209 144Z",
    "M172 76Q178 61 194 69L204 91L189 94L175 86Z"
  ],[
    "M77 178L112 170L132 152L148 148L176 170L185 192L210 204L230 220L238 250L213 268L174 270L162 249L166 228L155 210L137 203L115 204L96 226L86 201L73 192Z M112 255L139 251L156 248L179 264L169 288L121 287Z",
    "M49 156Q67 129 89 134L94 149L70 158L75 147L49 161ZM188 133Q221 90 271 128Q242 113 227 154L195 150Z",
    "M146 84Q159 67 176 82L178 104L162 102L146 94Z"
  ]
];
let prepared;
export function fitRestLook(sheet,outfit){
  const dress=outfit?.dress,wings=outfit?.wings,hair=outfit?.hair;
  if(!sheet?.naturalWidth||typeof Path2D==="undefined"||(!dress&&!wings&&!hair))return sheet;
  if(prepared?.source===sheet&&prepared.dress===dress&&prepared.wings===wings&&prepared.hair===hair)return prepared.image;
  const image=document.createElement("canvas");
  const w=image.width=sheet.naturalWidth,h=image.height=sheet.naturalHeight;
  const c=image.getContext("2d",{willReadFrequently:true});
  c.drawImage(sheet,0,0);
  const art=c.getImageData(0,0,w,h);
  c.clearRect(0,0,w,h);
  for(let i=0;i<4;i++){
    c.setTransform(w/600,0,0,h/600,i%2*w/2,i>1?h/2:0);
    c.fillStyle="#f00";c.fill(new Path2D(seams[i][0]));
    c.fillStyle="#0f0";c.fill(new Path2D(seams[i][1]));
    c.fillStyle="#00f";c.fill(new Path2D(seams[i][2]));
  }
  const mask=c.getImageData(0,0,w,h).data;
  for(let i=0;i<mask.length;i+=4)if(mask[i+3]){
    const wing=mask[i+1]>0;
    tintCloth(art.data,i,wing?wings:mask[i+2]?hair:dress,(mask[i+3]/255)*(wing?.68:mask[i+2]?.9:.82));
  }
  c.putImageData(art,0,0);
  prepared={source:sheet,image,dress,wings,hair};
  return image;
}
