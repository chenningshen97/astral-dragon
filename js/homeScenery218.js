import {stageArt,FOUR} from "./spirits217.js";
import {drawAnimal} from "./spiritArt217.js";
import {glint} from "./actors.js";
import {drawProp} from "./estateAtlas.js";
import {drawLife,prepareLife} from "./lifeArt.js";
import {drawNest} from "./decorArt.js";
import {season21} from "./calendar21.js";
import {seasonWash} from "./homeAtlas21.js";
import {shine} from "./estateLifeArt.js";
import {paintBackdropLight} from "./weather.js";

const {sin,cos,PI,min}=Math;
const shelters=[{mat:0},{mat:1},
  {mat:1,shade:3,charm:2},{mat:1,shade:2,charm:2},
  {mat:1,shade:1,charm:2},{mat:1,shade:3,charm:2}];
export function drawBed218(c,b,id,t){
  c.save();c.translate(b.x,b.y);
  const rot=b.turn===1?.18:b.turn===3?-.18:0;
  c.transform((b.turn>=2?-1:1)*(rot?.89:1),rot,rot*.49,1,0,0);
  if(b.level===3)drawLife(c,"flower2",45,-4,35);
  if(b.level===2)drawLife(c,"flower1",40,-10,25);
  drawNest(c,shelters[b.level===3?2+id:b.level-1],0,0,t);
  if(b.level>=2)drawLife(c,"bow",-30,-7,18);
  else drawLife(c,"flower1",-32,-6,20);
  if(b.level===3){
    const tint=FOUR[id].color;
    c.strokeStyle="#7c4136";c.fillStyle=tint;c.lineWidth=1.2;
    c.beginPath();c.moveTo(0,-126);c.lineTo(6,-118);c.lineTo(0,-108);c.lineTo(-6,-118);c.closePath();c.fill();c.stroke();
    glint(c,0,-118,5+3*sin(t*3),.25);
  }
  c.restore();
}
function ball(c,b){
  const u=min(1,b.t/.48),p=b.pet;
  const x=b.carry?p.x+p.turn*p.w*.26:b.ox+(b.x-b.ox)*u;
  const y=b.carry?p.y-p.w*.26:b.oy+(b.y-b.oy)*u-250*u*(1-u);
  if(!b.carry){
    c.fillStyle="#32184655";c.beginPath();c.ellipse(x,b.y,9,4,0,0,2*PI);c.fill();
  }
  c.save();c.translate(x,y-8);c.rotate(b.carry?sin(b.t*7)*.27:u*6);
  c.fillStyle="#a3354e";c.strokeStyle="#702345";c.lineWidth=1.1;
  c.beginPath();c.arc(0,0,10,0,2*PI);c.fill();c.stroke();
  for(let i=0;i<6;i++){
    c.rotate(PI/3);c.fillStyle=i%2?"#ffa1b1":"#ffcd69";
    c.beginPath();c.ellipse(0,5.7,2,4.1,0,0,PI*2);c.fill();
  }
  glint(c,-1,-2,6,.32);c.restore();
}
function resident(c,o,t,lite,awakened){
  const leap=lite?0:sin(o.land*PI/.45)*12;
  const h=o.y-leap;
  drawAnimal(c,o.i,stageArt(o.v),o.x,h,o.w,o.turn,t,lite,o.pace,o.phase,
    o.nap?"nap":o.action?"stroke":o.gesture219||"",-1,!o.nap,o.v.gear,0,o.time,null,awakened);
  if(!o.nap&&!o.heart)return;
  c.save();
  if(o.nap){
    c.strokeStyle="#432b69";c.fillStyle="#fff2cb";c.lineWidth=2.4;
    for(let i=0;i<2;i++){
      const f=(t*.6+i*.5)%1;
      const x=o.x+o.turn*(26+f*11),y=h-o.w*.49-21*f;
      c.globalAlpha=Math.sin(f*PI);
      c.font=i?"bold 12px serif":"bold 17px serif";
      c.strokeText("Z",x,y);c.fillText("Z",x,y);
    }
  }else{
    c.translate(o.x,h-o.w*.95+14*o.heart);
    c.fillStyle="#fa5c86";c.strokeStyle="#fffad9";c.lineWidth=1.6;
    c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-15,-2,-6,-11,0,-5);
    c.bezierCurveTo(6,-11,15,-2,0,7);c.fill();c.stroke();
  }
  c.restore();
}
export function parkScene(c,s,t,lite,e,sky){
  const bg=e?.assets?.jadeThicket||prepareLife("jadeThicket");
  if(bg?.width)c.drawImage(bg,0,0,900,600);
  else{c.fillStyle="#97b986";c.fillRect(0,0,900,600);}
  paintBackdropLight(c,sky);
  if(sky.night||sky.phase==="dusk"){
    shine(c,425,60,77,83,.76);
    shine(c,561,61,77,83,.76);
    shine(c,493,115,234,137,.46);
    shine(c,165,513,77,90,.83);
    shine(c,782,504,77,90,.87);
  }
  if(!lite){
    glint(c,69,134+sin(t*3),6+3*cos(t*2),t*.13);
    glint(c,48,372+cos(t*4),5+4*sin(t*2),.4);
    for(let i=0;i<2;i++){
      c.save();
      c.translate(150+615*i+cos(t*.81+i*3)*55,158+124*i+sin(t*1.6)*16);
      c.scale(.63+.35*cos(t*9+i*3),1);
      drawLife(c,"butterfly",0,0,i?24:19);
      c.restore();
    }
  }
  drawProp(c,"arch",450,562,80);
  drawLife(c,"flower2",414,568,38);
  drawLife(c,"flower1",490,561,42);
  drawLife(c,"flower1",222,161,35);
  drawLife(c,"flower2",249,151,26);
  drawLife(c,"flower2",771,226,40);
  drawLife(c,"flower1",803,224,28);
  drawLife(c,"flower1",119,448,38);
  e?.fx?.ground(c,e);
  if(!e?.pack218?.length){
    drawLife(c,"rabbit",181,341-7*Math.max(0,sin(t*2.6)),52);
    drawProp(c,"basket",306,392,61);
    drawLife(c,"flower1",336,397,30);
    drawLife(c,"flower2",286,411,25);
    drawLife(c,"fox",694,316,77,true);
  }
  const guests=e?.sorted218,sites=e?.nests218;
  let a=0,b=0,lumi=e;
  while(a<guests?.length||b<sites?.length||lumi){
    const o=guests?.[a],bed=sites?.[b],ob=o?.depth??Infinity,sb=(bed?.y??Infinity)-26;
    if(lumi&&(!o&&!bed||lumi.p.y<Math.min(sb,ob))){lumi.drawLumi(c);lumi=null;}
    else if(sb<=ob){
      drawBed218(c,bed.bed,bed.i,t);
      if(sky.night)shine(c,bed.x,bed.y-26,148,97,.39);
      b++;
    }else{resident(c,o,t,lite,!!(s.veil232?.evolved&(1<<o.i)));a++;}
  }
  if(e?.ball218)ball(c,e.ball218);
  seasonWash(c,season21(s),t,lite);
  if(!lite){
    const count=sky.night?29:12;
    for(let i=0;i<count;i++){
      glint(c,59+(i*141)%794+17*sin(t*.8+i),178+(i*79)%352+9*cos(t*1.2+i),3+2*sin(t*2+i),.2,.5+.4*sin(i+t*1.6));
    }
  }
}
