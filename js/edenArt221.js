// Everything luminous, and each sprite with its own animation pivot, is
// prepared once per asset bundle. Coordinates below are in master atlas pixels.
import {prepareDen,drawDen,showCub,drawEmbrace} from "./denArt222.js";
import {props,allowed} from "./garden221.js";
import {drawAnimal,portrait217} from "./spiritArt217.js";
import {pod} from "./isleArt220.js";
import {drawLife} from "./lifeArt.js";
const {abs,min,max,sin,cos,PI}=Math,T=PI*2;
let baked;
const tile=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const kitten=[
 [47,45,217,265],[289,0,292,306],[586,48,284,262],[873,0,381,306],
 [35,345,225,269],[270,312,306,293],[575,349,293,252],[871,309,383,291],
 [17,638,240,278],[263,607,284,303],[551,637,296,271],[850,601,404,310],
 [6,944,247,293],[261,942,300,280],[566,959,302,250],[874,913,380,325]
];
const parts=[
 [[289,181,345,188,373,282,326,277],[362,238]],
 [[271,437,309,432,332,522,378,528,362,588,280,577],[340,551]],
 [[251,716,384,779,408,852,263,863],[368,792]],
 [[269,1098,336,1079,342,1222,268,1210],[313,1126]]
];
const actors=[
 [21,58,377,339],[437,50,382,356],[851,0,313,411],
 [11,425,387,354],[420,422,394,356],[835,428,402,363],
 [10,798,410,431],[422,791,365,444],[810,808,436,406]
];
const guests=[
 [47,0,337,407],[430,0,391,408],[854,0,394,409],
 [0,414,429,381],[431,413,399,382],[830,430,435,364],
 [0,805,429,435],[432,805,389,435],[821,812,444,408]
];
const build=[
 [21,0,292,311],[328,0,290,311],[622,0,315,311],[946,0,293,311],
 [5,315,309,303],[316,351,303,232],[619,381,320,200],[972,313,245,308],
 [0,622,322,303],[323,621,306,304],[631,696,307,206],[949,621,291,308],
 [5,956,299,255],[315,926,306,312],[623,946,312,251],[939,935,307,291]
];
const colors=["#ffda74","#6fffea","#8accff","#ff966b","#b49aff"];
function cut(src,rect,shiny=0){
 const [x,y,w,h]=rect,c=tile(w,h),g=c.getContext("2d");
 if(shiny)g.filter=["","saturate(0.36) brightness(1.13) sepia(.28)","hue-rotate(47deg) saturate(1.35)","hue-rotate(274deg) brightness(.78)","hue-rotate(-43deg) saturate(1.32) brightness(1.13)"][shiny];
 g.drawImage(src,x,y,w,h,0,0,w,h);
 return c;
}
function part(src,id){
 const [[...edges],pivot]=parts[id],rect=kitten[id*4+1];
 const tail=tile(src.width,src.height),c=tail.getContext("2d"),body=src.getContext("2d");
 const path=new Path2D();
 for(let j=0;j<edges.length;j+=2)path.lineTo(edges[j]-rect[0],edges[j+1]-rect[1]);
 path.closePath();c.clip(path);c.drawImage(src,0,0);
 body.save();body.clip(path);body.clearRect(0,0,src.width,src.height);body.restore();
 return {canvas:tail,x:pivot[0]-rect[0],y:pivot[1]-rect[1]};
}
function halfShell(im,upper){
 const w=im.width,h=im.height,s=tile(w,h),c=s.getContext("2d");
 const edge=upper?0:h;
 c.beginPath();c.moveTo(0,edge);
 for(let j=0;j<=10;j++)c.lineTo(w*j/10,h*(.46+.055*(j%2)+.018*sin(j*71)));
 c.lineTo(w,edge);c.closePath();c.clip();c.drawImage(im,0,0);
 return s;
}
function shine(v){
 const s=tile(160,160),c=s.getContext("2d"),g=c.createRadialGradient(80,80,0,80,80,79);
 g.addColorStop(0,"#ffffea");g.addColorStop(.18,v+"b6");g.addColorStop(.54,v+"41");g.addColorStop(1,v+"00");c.fillStyle=g;c.fillRect(0,0,160,160);return s;
}
function skyMask(color,cloud,edge){
 const s=tile(720,405),c=s.getContext("2d"),g=c.createLinearGradient(0,0,0,405);
 g.addColorStop(0,color);g.addColorStop(.45,cloud);g.addColorStop(1,edge);c.fillStyle=g;c.fillRect(0,0,720,405);return s;
}
export function prepareEden(a){
 if(baked?.im===a)return baked;
 const pets=[],limbs=[],egg=[],nap=[];
 for(let j=0;j<4;j++){
  egg.push(cut(a.brood221,kitten[j*4]));
  for(let i=0;i<2;i++){
   const shade=i?j+1:0,k=j+4*i;
   nap[k]=cut(a.brood221,kitten[4*j+2],shade);
   pets[k]=[cut(a.brood221,kitten[4*j+1],shade),cut(a.spirits217,portrait217(j,1),shade),
    cut(a.spirits217,portrait217(j,2),shade),cut(a.brood221,kitten[4*j+3],shade)];
   limbs[k]=part(pets[k][0],j);
  }
 }
 const den=prepareDen(a,cut,{still,gl,animal,shadow});
 egg[4]=den.care[9];pets[8]=[den.care[8],den.care[10],den.care[11],den.care[11]];nap[8]=den.exhibits[13];
 const twinkle=colors.map(shine);
 const masks={dawn:skyMask("#ffad8d47","#ff989112","#a368702b"),day:skyMask("#fff0b50a","#ffe69900","#49496518"),
   dusk:skyMask("#643957b0","#fa782346","#4629496e"),night:skyMask("#051237e7","#17255daa","#071643c1")};
 const c=tile(90,30),ctx=c.getContext("2d");ctx.scale(1,.3333);
 const g=ctx.createRadialGradient(45,45,1,45,45,45);g.addColorStop(0,"#1519409c");g.addColorStop(1,"#0e294600");
 ctx.fillStyle=g;ctx.fillRect(0,0,90,90);
 const shells=egg.map(im=>[halfShell(im,true),halfShell(im,false)]);
 return baked={den,im:a,masks,shadow:c,twinkle,pets,nap,limbs,egg,shells,decor:build.map(r=>cut(a.villas221,r)),
   lumi:actors.map(r=>cut(a.care221,r)),pals:guests.map(r=>cut(a.pals221,r))};
}
function gl(c,x,y,r,k=0){c.drawImage(baked.twinkle[k],x-r,y-r,r*2,r*2)}
function shadow(c,x,y,d){
 c.drawImage(baked.shadow,x-d*.5,y-d*.16,d,d*.32);
}
function gleam(c,x,y,z){
 c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.21,y-z*.19);c.lineTo(x+z*.74,y);
 c.lineTo(x+z*.21,y+z*.19);c.lineTo(x,y+z);c.lineTo(x-z*.21,y+z*.19);c.lineTo(x-z*.74,y);
 c.lineTo(x-z*.21,y-z*.19);c.closePath();c.fill();
}
function still(c,im,x,y,h,r=0,flip=1){
 c.save();c.translate(x,y);c.rotate(r);const k=h/im.height;c.scale(k*flip,k);
 c.drawImage(im,-im.width*.5,-im.height);c.restore();
}
export function animal(c,p,x,y,h,t,face,run,sleep=false,pose=0,lite=false){
 const k=p.frost?8:p.id+(p.shiny?4:0),stage=p.stage,im=sleep?baked.nap[k]:baked.pets[k][stage];
 const w=im.width*h/im.height;
 if(!sleep&&!p.shiny&&!p.frost&&(stage===1||stage===2)){
  c.save();c.translate(x,y);c.rotate(pose);
  drawAnimal(c,p.id,stage,0,0,w,face,t,lite,run?.85:0,run?t*1.64:0,pose<-.07?"stroke":"",-1,true,0,0,t);
  c.restore();return;
 }
 const jump=run?abs(sin(t*9))*h*.16:0;
 shadow(c,x,y,max(h,w)*(1.09-.24*jump/h));
 c.save();
 c.translate(x,y-jump);c.scale(face,1);c.rotate((run?.085*sin(t*9):.012*sin(t*3))+pose);
 const breathe=sin(t*(sleep?2.3:3.3))*.019;
 c.scale(h/im.height*(1-breathe*.35),h/im.height*(1+breathe));
 c.translate(-im.width*.5,-im.height);
 if(!sleep&&!stage&&!p.frost){
  const u=baked.limbs[k];
  c.save();c.translate(u.x,u.y);c.rotate(sin(t*(p.id===2?10:4.2))*(p.id===1?.22:.105));
  c.drawImage(u.canvas,-u.x,-u.y);c.restore();
 }
 c.drawImage(im,0,0);c.restore();
 if((p.shiny||stage===3)&&!lite){
  c.save();c.globalCompositeOperation="lighter";
  for(let j=0;j<6;j++){
   const q=(j*.173+t*.53)%1;
   c.globalAlpha=sin(q*PI)*.88;gl(c,x+cos(27*j+t)*w*.52,y-h*q,.092*h,1+p.id);
  }
  c.restore();
 }
 if(sleep){
  c.fillStyle="#fff7ec";c.font="bold "+Math.round(.119*h)+"px serif";
  c.fillText("Z z",x+.36*w,y-h-7+sin(t*2)*6);
 }
}
export function villa(c,o,t,phase,lite){
 const [id,x,y,flip]=o,d=props[id][1],im=baked.decor[id],h=d*im.height/im.width;
 if(id!==12)shadow(c,x,y,d*1.26);
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 if(id===8||id===9||id===10)c.rotate(.018*sin(t*1.38+x));
 c.drawImage(im,-d*.5,-h,d,h);
 if(id===7){
  c.save();c.translate(0,-h*.602);c.rotate(t*.68);c.drawImage(baked.decor[15],-93,-93,186,186);c.restore();
 }
 c.restore();
}
function animateProp(c,o,t,lite){
 const [i,x,y,flip]=o;
 if(i===11||i===14||i===13||i===1){
  const ex=x+(i===11?(flip?-1:1)*23:0),ey=y-[0,69,0,0,0,0,0,0,0,0,0,78,0,73,38][i];
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=lite?.18:.34+sin(t*3)*.11;
  gl(c,ex,ey,i===14?95:76,i===13?2:0);c.restore();
  if(!lite)for(let j=0;j<8;j++){
   const q=(t*.48+j*.138)%1;
   gl(c,ex+sin(j*17+t)*(i===13?46:22),ey+28-q*105,4.6*sin(q*PI),i===13?2:0);
  }
 }
 if(lite)return;
 if(i===4){
  c.save();c.strokeStyle="#c2ffffad";c.lineWidth=1.4;
  for(let j=0;j<34;j++){
   const q=(j*.752+t*1.46)%1,u=x+((j*37%40)-20+sin(q*11)*2)*(flip?-1:1),v=y-122+q*91;
   c.beginPath();c.moveTo(u,v);c.lineTo(u-2,v+7);c.stroke();
  }
  c.restore();
 }
 if(i===5||i===4){
  c.save();c.lineWidth=1.4;
  for(let j=0;j<3;j++){
   const k=(t*.58+j*.39)%1;
   c.strokeStyle="rgba(225,255,255,.65)";c.globalAlpha=1-k;c.beginPath();
   c.ellipse(x+sin(j*32)*31,y-(i===4?20:53)+cos(j*31)*16,5+23*k,2+8*k,0,0,T);c.stroke();
  }
  c.restore();
 }
}
function night(c,w,phase){
 c.drawImage(baked.masks[phase],0,0,1536,864);
 const t=w.t;
 if(phase!=="night"){
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=phase==="day"?.19:.44;
  gl(c,phase==="dusk"?1150:407,153,260);c.restore();return;
 }
 for(let i=0;i<80;i++){
  const x=(i*407)%1536,y=(i*197)%263;
  c.fillStyle="#f7fdff";gleam(c,x,y,1.7+sin(t*2+i));
 }
 c.save();c.globalCompositeOperation="lighter";
 gl(c,1045,97,137,2);c.fillStyle="#fff9cf";c.beginPath();c.arc(1045,97,33,0,T);c.fill();
 for(let i=0;i<4;i++){
  const q=(t*.29+i*.371)%1;if(q>.28)continue;
  const x=(i*339+432)%1560-q*1100,y=q*794-10;
  c.strokeStyle="#dcf8ff";c.beginPath();c.moveTo(x,y);c.lineTo(x+52,y-32);c.stroke();gl(c,x,y,11,2);
 }
 c.restore();
}
function sign(c,x,y,text,gold){
 c.save();c.font="bold 16px system-ui";const b=c.measureText(text).width*.5+15;
 c.fillStyle=gold?"#ffeaac":"#15223ce5";c.strokeStyle="#f3d696";
 c.beginPath();c.roundRect(x-b,y-15,b*2,30,15);c.fill();c.stroke();
 c.fillStyle=gold?"#433124":"#fff5da";c.textAlign="center";c.fillText(text,x,y+6);c.restore();
}
export function motes(w,x,y,col,count=15){
 if(w.lite)return;
 for(let j=0;j<count;j++){
  const p=w.pool[w.ix++%w.pool.length],a=j*2.399;
  p.x=x;p.y=y;p.vx=cos(a)*(88+j*6);p.vy=sin(a)*(82+j*7)-67;p.age=.8;p.col=col;
 }
}
function flecks(c,w){
 if(w.lite)return;
 for(const p of w.pool)if(p.age>0){
  c.globalAlpha=min(1,p.age*3);gl(c,p.x,p.y,15,p.col);
  c.fillStyle="#fff7da";gleam(c,p.x,p.y,6*p.age);c.globalAlpha=1;
 }
 for(let j=0;j<45;j++){
  const x=(j*229+94+28*sin(w.t*.31+j))%1536,y=(j*517+1300-22*w.t%940+sin(j*7+w.t*.6)*18)%925;
  gl(c,x,y,3.7+sin(w.t+j)*2.3,0);
 }
}
function birth(c,p,q,lite){
 if(q>.65)return;
 const h=q/.65,v=lite?0:h*(2-h),light=sin(PI*h);
 c.save();c.globalAlpha=1-h*h;
 for(let j=0;j<2;j++){
  const d=j===1?1:-1;
  still(c,baked.shells[p.frost?4:p.id][j],580+d*145*v,657+23*v-(j?75:153)*light,267-v*63,.52*d*v);
 }
 c.globalCompositeOperation="lighter";
 c.globalAlpha=light*(lite?.18:.79);gl(c,580,532,257,1+p.id);
 if(!lite){
  c.lineWidth=3;c.strokeStyle="#fff5bd";c.beginPath();c.ellipse(580,642,245*v+44,v*53+18,0,0,T);c.stroke();
  c.fillStyle="#fff8c4";
  for(let j=0;j<16;j++){
   const a=j*.394+q*.8;
   gleam(c,580+cos(a)*260*v,531+sin(a)*192*v-45*h,8*light);
  }
 }
 c.restore();
}
function pup(c,w){
 const t=w.t,a=w.s.nursery221,p=a.pack[a.picked],egg=w.tab==="eggs";
 const step=w.perform,q=1-w.motion/1.85,s=sin(max(0,q)*PI);
 const shake=a.warm>0?sin(w.t*31)*a.warm/1410:0;
 if(p&&!egg&&w.perform===7&&w.motion>0)return drawEmbrace(c,w,p);
 const showing=!p||egg&&(a.incubating>=0||a.eggs[w.selectedEgg]>0||w.selectedEgg===16&&w.s.frost222?.eggs);
 if(showing){
  const id=a.incubating>=0?a.incubating:w.selectedEgg,tx=580,ty=657;
  const img=baked.egg[id>>2];
  shadow(c,tx,ty,310);
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.5;gl(c,tx,ty-128,268,id===16?2:1+(id>>2));c.restore();
  still(c,img,tx,ty,267+4*sin(t*3),shake+.032*sin(t*1.7));
  c.save();c.translate(tx,ty);c.scale(1,.28);c.rotate(t*.6);c.setLineDash(trail);
  c.lineWidth=4;c.strokeStyle="#fff9cc";c.beginPath();c.arc(0,0,196,0,T);c.stroke();c.restore();
  return;
 }
 let px=650,py=664,scale=[185,207,231,255][p.stage],r=0,pose=8;
 if(w.motion>0){
   pose=[q<.14?0:q<.28?1:q>.91?0:q>.8?1:2,3,4,6,5,7,7][step]??8;
   if(step===0){
    const v=min(1,q*3.6,(1-q)*4.6),u=v*v*(3-2*v);
    px-=164*u;py-=183*u;scale+=(114-scale)*u;
   }
   if(step===1||step===4){px-=103*s;py+=sin(s*PI)*10;r=-.13*s;}
   if(step===2){
    px-=40*s;
    c.strokeStyle="#c3fcff";c.fillStyle="#c6ffff87";c.lineWidth=2;
    for(let j=0;j<19;j++){
     const d=(q+j*.142)%1;
     c.beginPath();c.arc(px+cos(j*7+d)*112,py-254*d,3+12*sin(d*PI),0,T);c.fill();c.stroke();
    }
   }
   if(step===3){px+=100*sin(q*T);py-=abs(sin(q*PI*3))*115;}
   if(step===5){birth(c,p,q,w.lite);px-=70*(1-q);py-=sin(q*PI)*101;scale*=min(1,max(.001,(q-.074)*3.6));}
   if(step===6){
    py-=sin(q*PI)*44;gl(c,px,py-102,246*s,p.id+1);
    if(!w.lite){
     c.save();c.globalAlpha=s;c.strokeStyle=colors[p.id+1];c.lineWidth=4;c.fillStyle="#ffeda6";
     c.beginPath();c.ellipse(px,660,187*s,36*s,0,0,T);c.stroke();
     for(let i=0;i<12;i++){
      const a=T*i/12+q*4;
      gleam(c,px+cos(a)*187*s,660+36*s*sin(a)-260*((q+i*.17)%1),6+s*5);
     }
     c.restore();
    }
   }
 }
 shadow(c,365,666,339);
 still(c,baked.lumi[pose],365,661,(pose===2||pose===6||pose===7?359:308)+sin(t*3)*3,.014*sin(t*2.5));
 animal(c,p,px,py,scale,t,-1,step===3&&w.motion>0,w.resting,r,w.lite);
 if(w.motion>0&&(step===4||step===0)){
  c.fillStyle="#fc7396";c.font="bold 38px serif";c.fillText("♥",px+55,py-scale-24-s*38);
 }
}
const trail=[14,9];

function migration(c,w,centre=false){
 const t=w.t;
 const x=centre?1104-35*(t-w.sceneStart):1770-((t*46+634)%2220);
 c.save();c.globalAlpha=centre?.93:.7;
 pod(c,x,122+sin(t*.75)*26,centre?184:135,t,-1);
 c.restore();
}
function grounded(c,w){
 const t=w.t,phase=w.watch.phase,edit=w.mode==="build",list=w.items;
 c.drawImage(w.assets.island221,0,0,1536,864);
 if(!w.lite)migration(c,w);
 for(const o of list)if(o[0]===12) villa(c,o,t,phase,w.lite);
 for(const o of list)if(o[0]!==12&&(o[2]<=w.p.y||edit))villa(c,o,t,phase,w.lite);
 if(!edit){
  w.farm.gate(c,sign,shadow);
  for(const o of w.friends){
   shadow(c,o.x,o.y,111);still(c,baked.pals[o.id+1],o.x,o.y,126+sin(t*2+o.id)*2+abs(sin(o.stride))*6,.027*sin(o.stride),o.face);
  }
  for(const o of w.cubs)showCub(c,w,o);
  w.rig.draw(c,w.p.x,w.p.y,w.look);
  for(const o of list)if(o[0]!==12&&o[2]>w.p.y){
   if(abs(w.p.x-o[1])<props[o[0]][1]*.51&&o[2]-w.p.y<props[o[0]][1])c.globalAlpha=.42;
   villa(c,o,t,phase,w.lite);c.globalAlpha=1;
  }
 }
 night(c,w,phase);
 for(const o of list)animateProp(c,o,t,w.lite);
 if(!edit&&!w.clean){
  for(const o of list)if(o[0]===0||o[0]===1||o[0]===13||o===w.near?.o){
   sign(c,o[1],o[2]-props[o[0]][1]*baked.decor[o[0]].height/baked.decor[o[0]].width-12,props[o[0]][0],o===w.near?.o);
  }
  if(w.target){c.strokeStyle="#fff9ad";c.beginPath();c.ellipse(w.target.x,w.target.y,21,9,0,0,T);c.stroke();}
 }
 if(edit){
  c.save();c.fillStyle="#fffa";for(let x=56;x<1510;x+=40)for(let y=380;y<807;y+=40)c.fillRect(x,y,2,2);
  const o=w.ghost;
  if(o){
   c.globalAlpha=.78;villa(c,o,t,phase,true);c.globalAlpha=1;
   c.strokeStyle=allowed(list,o[0],o[1],o[2],w.moving)?"#ff4a5f":"#75fff1";
   c.lineWidth=4;c.beginPath();c.ellipse(o[1],o[2],props[o[0]][1]*.52,24,0,0,T);c.stroke();
  }
  c.restore();
 }
 if(!w.lite&&phase!=="night"){
  for(let k=0;k<4;k++){
   const x=875+sin(t*.82+k*4.15)*493,y=568+cos(t*1.93+k*7)*92;
   c.save();c.translate(x,y);c.scale(.32+.65*abs(sin(t*11+k)),1);c.rotate(sin(t+k)*.68);
   drawLife(c,"butterfly",0,18,37);c.restore();
  }
 }
}
export const pearls=[[325,583],[1117,416],[774,652]];
function voyage(c,w){
 const t=w.t;
 c.drawImage(w.assets.wreck219,0,0,1536,864);
 for(let i=0;i<3;i++){
  const [x,y]=pearls[i];
  if(w.home.found&1<<i)continue;
  gl(c,x,y-24,63+sin(t*3+i)*13,2);
  c.fillStyle="#fff9cb";gleam(c,x,y-24,18);
 }
 const p=w.p;
 still(c,baked.pals[2],w.seer.x,w.seer.y,164,.045*sin(t*2),p.face>0?-1:1);
 w.rig.draw(c,p.x,p.y+sin(t*2)*5,w.look);
 c.strokeStyle="#d8fbffbb";c.lineWidth=2;
 for(let i=0;i<31;i++){
  c.beginPath();c.arc((i*421+86+sin(t+i)*21)%1536,864-(t*76+i*43)%899,2+i%8,0,T);c.stroke();
 }
}
function moment(c,w){
 const t=w.t,u=w.duo;
 c.drawImage(u.sea?w.assets.city219:w.assets.island221,0,0,1536,864);
 if(!u.sea){
  night(c,w,w.watch.phase);
  if(!w.lite)migration(c,w,true);
  if(!u.both&&!u.fire){
   const progress=min(1,(t-w.sceneStart)*.18+u.line*.14),y=352-218*progress;
   c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.67;gl(c,526,y,182);
   c.fillStyle="#ffde89";c.beginPath();c.arc(526,y,30,0,T);c.fill();c.restore();
  }
 }
 if(u.both){
  still(c,baked.pals[1],454,654,306+sin(t*2)*4,0,-1);
  still(c,baked.pals[2],1065,654,315+sin(t*2+1)*4);
  still(c,baked.lumi[8],754,681,245+sin(t*2-.6)*3);
 }else{
  shadow(c,759,654,442);
  const a=u.line===0?0:u.line===1?1:2;
  still(c,baked.pals[3+3*u.i+a],763,656,345+sin(t*2.8)*3,.013*sin(t*2.1));
 }
 if(u.fire||u.both){
  still(c,baked.decor[14],786,721,91);
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.56+.14*sin(t*7);gl(c,780,672,156,0);
  if(!w.lite)for(let i=0;i<22;i++){
   const v=(t*(.42+i*.014)+i*.133)%1;
   c.globalAlpha=.73*(1-v);
   const x=786+sin(i*7+v)*36+cos(t*3+i)*v*42;
   gl(c,x,676-205*v,10,0);
  }
  c.restore();
 }
}
export function paintEden(w){
 const {c,view:v}=w;
 w.clean=document.body.classList.contains("hudHidden217");
 c.setTransform(1,0,0,1,0,0);
 c.fillStyle="#0a2033";c.fillRect(0,0,v.width,v.height);
 c.setTransform(w.scale,0,0,w.scale,w.ox,w.oy);
 if(w.mode==="hamlet")w.farm.draw(c,baked,still,gl,shadow,sign,night,gleam);
 else if(w.mode==="interior")drawDen(c,w);
 else if(w.mode==="nest"){
  c.drawImage(w.assets.hatchery221,0,0,1536,864);pup(c,w);
 }else if(w.mode==="sea")voyage(c,w);
 else if(w.mode==="moment")moment(c,w);
 else grounded(c,w);
 flecks(c,w);
}
export function preview(c,k,n){
 const e=k==="egg"?baked.egg[n]:k==="build"?baked.decor[n]:baked.pets[n][0];
 const w=c.canvas.width,h=c.canvas.height,u=min(w/e.width,h/e.height);
 c.drawImage(e,(w-u*e.width)*.5,(h-u*e.height)*.5,u*e.width,u*e.height);
}
