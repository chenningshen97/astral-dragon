// 胎光 · the hilt and every swipe share one light palette. All material stamps
// are constructed in the loading pass. Rendering only reads the simulation.
import {pact230} from "./winterArt230.js";
import {drawAnimal,spiritGlow} from "./spiritArt217.js";
import {drawEdge222,bakeEdge222} from "./meleeArt222.js";
import {behind222} from "./melee222.js";
import {TINT,TEMPER} from "./depth219.js";
const {PI,sin,cos,min,max,floor}=Math,tau=PI*2;
let vignette=null,whale=null,sword=null,glint=null;
const crescents=[],waves=[];
let lance221,blade221;
function canvas(w,h){
  const el=document.createElement("canvas");
  el.width=w;el.height=h;
  return el.getContext("2d");
}
function lens(c,x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,color+"00");
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
}
function sparkle(c,x,y,k){
  c.beginPath();c.moveTo(x,y-k);c.quadraticCurveTo(x+1,y-1,x+k*.78,y);
  c.quadraticCurveTo(x+1,y+1,x,y+k);c.quadraticCurveTo(x-1,y+1,x-k*.78,y);
  c.quadraticCurveTo(x-1,y-1,x,y-k);c.fill();
}
// A glass-rich core, gold wire, and a fine outer fringe, fading at both ends.
function swipe(color){
  const c=canvas(480,208);
  c.scale(2,2);
  const edge=c.createLinearGradient(0,0,240,0);
  edge.addColorStop(0,color+"00");edge.addColorStop(.33,color+"62");edge.addColorStop(.69,color);
  edge.addColorStop(.87,"#fff9dc");edge.addColorStop(1,color+"00");
  c.fillStyle=c.strokeStyle=edge;
  c.beginPath();c.moveTo(0,87);c.bezierCurveTo(66,11,183,-7,239,33);
  c.bezierCurveTo(143,13,67,58,0,87);c.fill();
  c.lineWidth=1.5;
  c.beginPath();c.moveTo(1,76);c.bezierCurveTo(76,3,180,-9,232,27);c.stroke();
  c.beginPath();c.moveTo(21,94);c.quadraticCurveTo(139,24,217,32);c.stroke();
  c.fillStyle="#fffee6dd";
  c.beginPath();c.moveTo(26,64);c.quadraticCurveTo(144,-7,225,26);
  c.quadraticCurveTo(149,1,26,64);c.fill();
  for(let i=0;i<11;i++)sparkle(c,73+13*i,36-12*sin(i*.6)+16*sin(i*13.2),1.9+i%4);
  return c.canvas;
}
// Narrow, periodic water caustics inside the blade. No per-frame masks.
function crest(frame){
  const c=canvas(348,42),t=tau*frame/24;
  c.beginPath();c.moveTo(0,6);c.lineTo(260,6);c.lineTo(343,21);
  c.lineTo(265,36);c.lineTo(0,36);c.clip();
  for(let i=0;i<5;i++){
    c.strokeStyle=i===2?"#fff9cfaa":"#96fbff77";c.lineWidth=i===2?2:1;
    c.beginPath();
    for(let j=0;j<370;j+=3){
      const y=11+4*i+sin(t*2-j*.062+i)*5+cos(j*.04+t+i*.78)*3.4;
      if(j===0)c.moveTo(j,y);else c.lineTo(j,y);
    }
    c.stroke();
  }
  for(let i=0;i<2;i++){
    const u=(frame/24+i*.5)%1;
    c.save();c.translate(315*u,18+sin(t*2+i)*9);c.rotate(cos(t*2+i)*.2);
    c.fillStyle="#ffec9a";c.strokeStyle="#fffeee";c.lineWidth=1.05;
    c.beginPath();c.moveTo(9,0);c.quadraticCurveTo(3,-7,-6,-1);
    c.lineTo(-12,-4+sin(t*3)*2);c.lineTo(-12,4+sin(t*3)*2);
    c.lineTo(-6,1);c.quadraticCurveTo(5,6,9,0);c.fill();c.stroke();
    c.restore();
  }
  return c.canvas;
}
// Forged crystal silhouettes. Widen the shoulders of the greatblade,
// keep the lance's openwork socket narrow and its leading tip long.
function forge221(heavy){
 const c=canvas(544,184),low=heavy?"#f66b36":"#159489",tint=heavy?"#ffbf48":"#83f4cf";
 c.scale(2,2);c.translate(30,46);c.lineJoin="round";
 const crystal=c.createLinearGradient(0,-21,0,18);
 crystal.addColorStop(0,"#fff9b7");crystal.addColorStop(.26,tint);crystal.addColorStop(.49,"#fffaff");
 crystal.addColorStop(.53,low);crystal.addColorStop(.87,tint);crystal.addColorStop(1,"#fff8e2");
 function facet(path,fill,color="#fffce3",width=1.1){
  const shape=new Path2D(path);
  if(fill){c.fillStyle=fill;c.fill(shape);}
  c.lineWidth=width;c.strokeStyle=color;c.stroke(shape);
 }
 c.save();
 if(!heavy)c.scale(1,.76);
 const edge=heavy?"M-18 0L19 -22L39 -17L158 -11L239 0L158 11L39 17L19 22Z":"M-25 0L20 -12L97 -5L70 -17L190 -6L239 0L190 6L70 17L97 5L20 12Z";
 facet(edge,crystal,low,3);
 facet(edge,null);
 facet(heavy?"M19 -14L47 -9L203 0L47 9L19 14L1 0Z":"M-19 0L126 -7L203 0L126 7Z",low);
 facet(heavy?"M0 0L31 -7L223 0L31 7Z":"M-13 0L117 -4L226 0L117 4Z",crystal);
 for(let i=0;i<2;i++){
  c.scale(1,-1);
  if(heavy)facet("M18 0L-10 -41L24 -24L58 -33L41 -16L73 -13L20 -8Z",crystal);
  else facet("M125 0L70 -28L99 -13L168 -9Z",crystal);
 }
 c.translate(heavy?19:111,0);
 facet("M-22 0L0 -17L22 0L0 17Z",heavy?"#a9492d":"#036e81","#fff19e",2.6);
 facet("M-13 0L0 -10L13 0L0 10Z",crystal);
 c.fillStyle="#fffbe7";sparkle(c,0,0,12);c.restore();
 return c.canvas;
}
export function bakeDepth219(assets){
  bakeEdge222();
  if(glint)return;
  const v=canvas(512,288),c=canvas(96,96);
  lens(c,48,48,47,"#95f8ff");c.fillStyle="#fafaff";sparkle(c,48,48,46);glint=c.canvas;
  v.scale(1,288/512);
  const grad=v.createRadialGradient(256,256,161,256,256,349);
  grad.addColorStop(0,"#731b3d00");grad.addColorStop(.51,"#ba122326");grad.addColorStop(1,"#be2843ef");
  v.fillStyle=grad;v.fillRect(0,0,512,512);vignette=v.canvas;
  lance221=forge221(false);blade221=forge221(true);
  for(const hue of TINT)crescents.push(swipe(hue));
  for(let i=0;i<24;i++)waves.push(crest(i));
  if(assets.tideblade219){
    const a=canvas(768,215),b=canvas(576,264);
    a.drawImage(assets.tideblade219,0,104,1254,350,0,0,768,215);
    b.drawImage(assets.tideblade219,0,682,1254,572,0,0,576,264);
    sword=a.canvas;whale=b.canvas;
  }
}
export function dreamBlade(c,p,length,lite){
  if(!sword||!p?.relic219||p?.ars?.weapon)return false;
  c.save();c.scale(length/133,length/133);
  c.drawImage(sword,-46,-26,184,52);
  if(!lite){
    const since=p.starAngle||0,k=((since*2/tau)%1+1)%1;
    c.drawImage(waves[floor(k*24)%24],17,-6.1,113,12.2);
    c.globalCompositeOperation="lighter";c.globalAlpha*=.22+.19*sin(PI*k);
    c.drawImage(glint,15+108*k-11,-10.5,22,21);
    c.globalAlpha*=.54; c.drawImage(glint,-9,-8,18,18);
  }
  c.restore();return true;
}
export function awakenedEdge(c,p,w,lite){
  if(!p?.wake219||!glint)return;
  c.save();
  const t=lite?0:p.starAngle||0;
  const reach=w===1?98:w===0?116:w===3?136:161;
  c.strokeStyle=TINT[w];c.fillStyle="#fff9c5";c.lineWidth=1.35;
  c.globalAlpha*=.8;
  for(let i=0;i<2;i++){
    const y=i?1:-1;
    c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(-1,y*29,26,y*19);
    c.quadraticCurveTo(12,y*18,16,y*7);c.stroke();
    sparkle(c,26,y*19,4+sin(t*4));
  }
  if(!lite){
    c.globalCompositeOperation="lighter";
    for(let i=0;i<4;i++){
      const k=(t*.56+i*.25)%1,x=12+reach*k;
      const y=(i%2?1:-1)*sin(k*PI)*13-(w===4?.001*x*x:0);
      c.drawImage(glint,x-7,y-7,14,14);
    }
  }
  c.restore();
}
function wake(c,u,lite,side){
  const rise=sin(PI*u),a=c.globalAlpha,span=lite?96:160;
  c.save();c.scale(side,1);
  for(let i=0;i<(lite?1:3);i++){
    const x=span*(u-.56),y=12+i*11;
    c.globalAlpha=a*(.95-i*.24);
    c.drawImage(crescents[i===0?4:2],x-123-16*i,y-rise*(32+8*i),248-15*i,62+22*rise+6*i);
  }

  if(!lite){
    c.globalAlpha=a*.8;c.lineCap="round";
    // Water is swept into separate trailing fans at the dive and breach.
    for(let i=0;i<12;i++){
      const x=-84+13*i+u*39, y=25-24*sin((i+2)*.29);
      const d=(i<7?-1:1), h=(22+i%4*17)*rise;
      c.strokeStyle=i%3===0?"#fff6ce":"#8ceeff";c.lineWidth=.75+i%3*.55;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+d*10,y-h*.85,x+d*(18+i%3*6),y-h);c.stroke();
      c.fillStyle="#f3fffa";sparkle(c,x+d*(18+i%3*6),y-h,1+i%3);
    }
    c.fillStyle="#deffff";
    for(let i=0;i<25;i++){
      const v=(u*1.3+i*.079)%1,x=52+u*126-i*11,y=22-(28+25*(i%4))*sin(PI*v);
      const r=.6+(i%4)*.71;
      c.globalAlpha=a*.77*sin(PI*v);
      if(i%4===2)sparkle(c,x,y,r*2);
      else {c.beginPath();c.ellipse(x,y,r,r*2.5,.41,0,tau);c.fill();}
    }
  }
  c.restore();
}
function script(c,x,y,s,col,size=14){
  c.lineJoin="round";c.lineWidth=3.8;c.textAlign="center";
  c.font=size===14?"bold 14px system-ui":"bold 11px system-ui";
  c.strokeStyle="#15243cea";c.fillStyle=col;
  c.strokeText(s,x,y);c.fillText(s,x,y);
}
function marker(c,m,t,lite){
  const x=m.x,y=m.y-(m.lift||0)-6;
  let dx=x;
  if(m.isElite&&!m.isDummy&&m.type!==3&&m.type!==8&&!m.isSplitChild){
    const left=m.plates219??3;
    for(let i=0;i<left;i++){
      const xx=x-14+14*i;
      c.fillStyle="#32466a";c.lineWidth=1.4;c.strokeStyle="#ffe7a1";
      c.beginPath();c.moveTo(xx-5,y-3);c.lineTo(xx,y-5);c.lineTo(xx+5,y-3);
      c.lineTo(xx+4,y+2);c.lineTo(xx,y+6);c.lineTo(xx-4,y+2);c.closePath();c.fill();c.stroke();
      c.fillStyle="#c4dfeb";sparkle(c,xx,y,3);
    }
    if(m.world219)script(c,x,y+25,"潮痕游猎","#ffde98",11);
    dx+=32;
  }
  if(m.elementEnd219>t){
    const id=m.element219,r=11;
    c.save();c.translate(dx,y);
    c.lineWidth=1.45;c.fillStyle="#152c45d8";c.strokeStyle=TINT[id];
    c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    c.beginPath();c.arc(0,0,r,-PI/2,-PI/2+tau*min(1,(m.elementEnd219-t)/(m.elementSpan219||3.2)));c.stroke();
    script(c,0,4,TEMPER[id],TINT[id],11);c.restore();
  }
}
// Draw the whale behind actors and attack warnings. Only its spray crosses
// the foreground, so the breach never masks Lumi's hand, face or target.
export function paintDepthBack219(c,g,lite){
  const r=g.depth219,t=g.time;
  if(!whale||!r||t>=r.whale)return;
  for(const e of r.events){
    if(e.kind!=="whale"||e.end<=t)continue;
    const u=max(0,1-(e.end-t)/e.span),rise=sin(PI*u);
    const len=(lite?160:223)*(1+.24*rise);
    c.save();
    c.translate(e.x,e.y);c.scale(e.dir*e.power,e.power);
    c.translate(-80+u*195,32-113*rise);c.rotate(-.47+.72*u);
    c.globalAlpha*=(lite?.56:.84)*min(1,(1-u)*3,u*10);
    c.drawImage(whale,-.5*len,-.23*len,len,len*.46);
    c.restore();
  }
}
// Gilded edge and a translucent undercut. All arcs use the same light
// stamp baked for the original sea blade. Nothing is rasterized per frame.
function needle220(c,len,w,tint){
  c.fillStyle=tint;c.beginPath();c.moveTo(-len*.09,0);c.lineTo(len*.12,-w);c.lineTo(len,0);c.lineTo(len*.12,w);c.fill();
  c.fillStyle="#fffdf0";c.beginPath();c.moveTo(0,0);c.lineTo(len*.16,-w*.6);
  c.lineTo(len,0);c.lineTo(len*.16,w*.11);c.fill();
}
function dial220(c,px,py,angle,tint,r,full){
  c.save();c.translate(px,py);c.rotate(angle);c.strokeStyle=tint;c.fillStyle=tint;c.lineWidth=1.2;
  c.beginPath();c.arc(0,0,r*.88,0,tau);c.stroke();
  c.lineWidth=1.6;
  const n=full?16:8;
  for(let i=0;i<n;i++){
    c.rotate(tau/n);
    c.beginPath();c.moveTo(0,r*.93);c.lineTo(0,r*(i%2?1:1.06));c.stroke();
    if(i%(n/4)===0)sparkle(c,0,r*.88,r*.125);
  }
  c.strokeStyle="#fff3ce";c.lineWidth=2.1;
  for(let i=0;i<2;i++){
    c.rotate(PI);c.beginPath();c.arc(0,0,r,.2,2.17);c.stroke();
  }
  c.restore();
}
export function returnLight220(c,b,lite){
  if(!glint)return;
  c.save();c.translate(b.x,b.y-24);c.rotate(atanShot220(b));
  c.rotate(PI);needle220(c,lite?39:81,6.5,"#76dec8");
  c.drawImage(glint,-22,-22,44,44);
  if(!lite){
    c.scale(.46,1);
    dial220(c,19,0,b.life*6,"#7cf7ff",14,false);
  }
  c.restore();
}
const atanShot220=b=>Math.atan2(b.vy,b.vx);
function slash220(c,e,u,lite){
  const id=e.id,f=1-u,q=1-f*f*f,col=TINT[id],reach=e.power;
  c.save();c.rotate(e.angle);
  c.globalAlpha*=lite?.64:.86;
  if(e.kind==="step220"){
    c.translate(reach*q,0);
    c.scale(-1,1);
    for(let i=-1;i<=1;i+=2){
      c.save();c.translate(0,i*24);c.rotate(i*.12);needle220(c,76*f+29,4*f,col);c.restore();
    }
  }else if(e.kind==="link220"){
    c.rotate(u*2);dial220(c,0,0,-u*4,col,(27+28*q)*reach,!lite);
    if(!lite)c.drawImage(crescents[id],-94, -42,188,86);
  }else if(id===2){
    c.translate(18*q,0);
    const l=reach*(.4+.6*q);
    needle220(c,l,13*f+1,col);
    if(!lite){
      for(let i=1;i<=3;i++){
        c.save();c.translate(l*i*.26,0);c.scale(.34,1);
        dial220(c,0,0,f*5+i,col,27*f+i*5,false);c.restore();
      }
      c.drawImage(glint,l-36,-36,72,72);
    }
  }else if(id===3){
    const count=lite?3:5;
    for(let j=0;j<count;j++){
      c.save();c.rotate(-.78+1.56*j/(count-1));
      const r=reach*(.36+.64*q)*(j%2?.81:1);
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(0,0);
        for(let k=1;k<10;k++)c.lineTo(r*k/10,sin(k*12.25+j*33+floor(u*12))*18);
        c.lineTo(r,0);c.strokeStyle=i?"#fff7df":"#a890ffab";c.lineWidth=i?1.8:7;c.stroke();
      }
      c.drawImage(glint,r-18,-18,36,36);
      c.restore();
    }
  }else if(id===1){
    c.rotate(u*2.6);
    for(let i=0;i<2;i++){
      c.rotate(PI);c.drawImage(crescents[id],-reach,-reach*.85,reach*2,reach*.92);
      if(!lite)for(let j=0;j<4;j++){
        const a=j*.48+q*.85;
        c.fillStyle=j%2?col:"#ffdfb0";
        sparkle(c,.87*reach*sin(a),-.87*reach*cos(a),8*f);
      }
    }
  }else{
    c.rotate(-PI/2);
    c.drawImage(crescents[0],-reach,reach*.16,reach*2,reach*.91);
    const n=lite?5:9;
    for(let i=0;i<n;i++){
      c.save();c.rotate(-1.4+i*2.8/(n-1));c.translate(0,reach*(.5+.38*q));c.rotate(PI/2);
      needle220(c,13+f*(i%2?26:52),2+4*f,col);c.restore();
    }
  }
  c.restore();
}
// Bind finishing passes to the confirmed hit, never the wind-up. Each pass
// keeps a separate outline at low detail, even with bloom and shards removed.
function finish221(c,e,u,lite){
  const w=e.id,col=TINT[w],q=1-(1-u)**4,f=1-u*u;
  const size=e.power*(lite?.81:1);
  c.save();c.scale(size*e.dir,size);
  if(!lite){
    c.save();c.globalAlpha*=.57*f;c.globalCompositeOperation="lighter";
    const r=28+98*f;
    c.drawImage(glint,-r,-r,r*2,r*2);c.restore();
  }
  if(w===0){
    // Frost facets radiate through the crescent, then drift slowly down.
    c.rotate(.36*q-.62);c.drawImage(crescents[0],-140,-91,294,138);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.save();c.translate(q*54,0);
      needle220(c,(i%2?42:66)*f,8*f,col);
      if(!lite){
        for(let j=-1;j<2;j+=2){
          c.save();c.translate(7,0);c.rotate(.64*j);
          needle220(c,22*f,3*f,col);c.restore();
        }
      }
      c.restore();
    }
  }else if(w===1){
    // Blades scissor in opposite directions. Four translucent wings fan out.
    for(let j=-1;j<2;j+=2){
      c.save();c.scale(j,1);c.rotate(.61-.34*q);
      c.drawImage(crescents[j===1?1:5],-136+q*29,-84,262,128);
      c.scale(1-.27*sin(u*PI*2),1);
      for(let k=0;k<2;k++){
        c.save();if(k)c.scale(.69,-.67);c.scale(.51+.49*q,.49+.51*q);
        c.fillStyle=k?"#ff964570":"#ff5e997a";c.strokeStyle="#ffdfb4";c.lineWidth=1.6;
        c.beginPath();c.moveTo(2,2);c.bezierCurveTo(7,-50,56,-83,79,-81);
        c.bezierCurveTo(65,-35,94,-12,2,2);c.fill();c.stroke();
        c.fillStyle="#fff6d4";sparkle(c,51,-40,7+4*f);c.restore();
      }
      c.restore();
    }
  }else if(w===2){
    c.rotate(-.24);
    for(let i=0;i<(lite?1:3);i++){
      c.save();c.translate(-64+i*52+q*59,0);c.scale(.35,1);
      dial220(c,0,0,.61*i+u*2,col,(53-i*8)*q+10,false);c.restore();
    }
    c.translate(-156+q*51,0);c.drawImage(lance221,-33,-41*f,326,82*f);
    if(!lite){
      c.lineWidth=2;c.strokeStyle="#b1ffea";c.beginPath();
      for(let i=0;i<=10;i++)c.lineTo(23*i,18*sin(4*i+6*u)*f);
      c.stroke();
    }
  }else if(w===3){
    const r=70+q*33;
    c.rotate(.92*u);dial220(c,0,0,-u*2,col,r,!lite);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);c.save();c.translate(r*(1.32-.36*q),0);c.rotate(PI);
      needle220(c,r*.8*f,7*f,col);c.restore();
      c.strokeStyle="#fff4d6df";c.lineWidth=1.4;
      c.beginPath();c.moveTo(r*.86,0);c.lineTo(-r*.43,r*.745);c.stroke();
    }
    c.drawImage(glint,-37,-37,74,74);
  }else if(w===4){
    // One super-fine line splits the reflected moon. No second cut.
    c.rotate(-.34);
    for(let j=0;j<2;j++){
      c.rotate(PI);c.save();c.translate(-q*16,q*11);
      c.lineWidth=2;c.strokeStyle=col;c.fillStyle="#a0dbff57";
      c.beginPath();c.arc(0,0,64,.04,PI-.04);c.quadraticCurveTo(4,79,64,3);
      c.fill();c.stroke();c.restore();
    }
    c.scale(1,.75);
    for(let j=0;j<2;j++){c.rotate(PI);needle220(c,118+q*94,4*f,"#dfd4ff");}
    if(!lite)c.drawImage(glint,-29+154*q,-35,57,70);
  }else{
    c.save();c.translate(0,47);c.scale(1,.31);dial220(c,0,0,u,col,38+q*100,!lite);c.restore();
    c.save();c.translate(15,-144-28*(1-q));c.rotate(1.66);
    c.drawImage(blade221,-24,-44*f,218,88*f);c.restore();
    for(let i=-3;i<=3;i++){
      const x=i*31*q,y=48-(71+23*sin(i*4.1))*sin(PI*u);
      c.save();c.translate(x,y);c.rotate(-1.57+i*.24);
      needle220(c,(22+21*cos(2*i))*f,8*f,i%2?"#ff7943":col);c.restore();
    }
  }
  if(!lite){
    for(let i=0;i<13;i++){
      const a=i*2.4,r=(57+9*(i%8))*q,x=cos(a)*r,y=sin(a)*r+25*u*u;
      c.fillStyle=i%2?"#fff9de":col;
      sparkle(c,x,y,(4+3*(i%3))*f);
    }
  }
  c.restore();
}
function accent221(c,e,u,lite){
  const col=TINT[e.id],q=1-(1-u)**3;
  c.save();
  if(e.kind==="guard221"){
    c.scale(e.dir,1);c.lineWidth=3;c.strokeStyle="#ffe4a6";c.fillStyle="#ffd07c40";
    c.beginPath();c.arc(0,0,44,2.19,4.09);c.stroke();c.fill();
  }else if(e.kind==="flash221"||e.kind==="vault221"){
    c.rotate(e.angle);c.scale(1,e.kind==="flash221"?1:.73);
    c.drawImage(crescents[e.id],-144+q*52,-60,227,109);
    c.translate(-93+q*40,-4);
    needle220(c,179,5*(1-u),col);
  }else{
    const r=(16+q*44)*e.power;
    c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    for(let i=0;i<4;i++){
      c.rotate(PI/2);c.fillStyle="#fff3b5";sparkle(c,0,r,8);
    }
  }
  if(!lite&&e.kind!=="guard221")c.drawImage(glint,-32,-32,64,64);
  c.restore();
}
function familiar221(c,g,lite){
  const a=g.p.assist221;
  if(!a?.target)return;
  const t=g.time-a.start;
  if(t<0||t>=.82)return;
  const u=min(1,t/.30),q=u*u*(3-2*u),out=max(0,t-.38)/.44;
  const x=a.x+q*(a.tx-a.dir*31-a.x)+out*21*a.dir;
  const y=a.y+q*(a.ty+24-a.y)-sin(PI*u)*11+out*28;
  const size=(a.parent.stage===3?92:78)*(lite?.86:1)*(.8+.2*q);
  c.save();c.globalAlpha*=min(1,t*9,1-out*out);
  if(!lite){
    spiritGlow(c,a.id,x,y-33,size*.62);
    c.fillStyle=a.shiny?"#ffe599":"#dbffff";
    for(let i=0;i<(a.shiny?9:5);i++){
      const k=(t*2+i*.21)%1;
      sparkle(c,x-a.dir*(k*51+sin(i*1.8)*22),y-16-36*k-13*cos(i*2.5),sin(PI*k)*6);
    }
  }
  drawAnimal(c,a.id,a.parent.stage===3?2:1,x,y,size,a.dir,g.time,lite,0,0,"",t,false);
  c.restore();
}
function battleTicks220(c,g,lite){
  const p=g.p,a=p.ars,t=g.time;
  if(a?.evade220>t){
    const q=(a.evade220-t)/(a.evade220-a.evadeAt220);
    c.save();c.globalAlpha*=(lite?.35:.69)*min(1,q*3);
    c.translate(p.x,p.y-32);c.scale(1,.66);
    dial220(c,0,0,q*1.18,"#c1caff",88+24*(1-q),!lite);c.restore();
  }
  for(const m of g.mobs){
    if(m.hp<=0||!m.broken||m.executionReserved||m.phaseInv>0||m.coreShield||m.tutor||
       (m.type!==3&&m.type!==8))continue;
    const r=max(56,m.size*.46),tint="#ffda87";
    c.save();c.translate(m.x,m.y+1);c.scale(1,.34);
    c.globalAlpha*=min(.86,m.broken*2);
    c.strokeStyle=tint;c.lineWidth=5;c.beginPath();
    c.arc(0,0,r,-PI/2,-PI/2+tau*min(1,m.broken/(m.brokenMax||2)));c.stroke();
    if(!lite)dial220(c,0,0,-t*.61,tint,r+10,true);
    c.restore();
  }
}
export function paintDepthWorld(c,g,lite){
  const r=g.depth219,p=g.p,t=g.time;
  if(!r||!glint)return;
  c.save();
  battleTicks220(c,g,lite);
  familiar221(c,g,lite);
  for(const m of g.mobs)if(m.hp>0&&(m.isElite||m.elementEnd219>t))marker(c,m,t,lite);
  if(p.mirror219?.hp>0&&p.reflection219>t&&!p.mirror219.coreShield&&!p.mirror219.phaseInv&&Math.hypot(p.x-p.mirror219.x,p.y-p.mirror219.y)<=190)
    script(c,p.x,p.y-145,"Y · 镜返","#ffeba3");
  else if(p.dashSlashTimer>0&&behind222(g))script(c,p.x,p.y-145,"J · 背袭","#ffe6a1");
  else if(p.perfect>0&&!p.counterSwing&&!p.follow)script(c,p.x,p.y-145,"J · 踏影","#fff1bf");
  else if(p.follow==="air"&&!p.airDive&&!p.vault221&&p.airExtra<2&&p.energy>=15)
    script(c,p.x,p.y-129-p.airLift,"K · 踏空","#bcfff3");
  else if(p.launchTarget?.hp>0&&p.launchTarget?.launch>0&&!p.follow&&p.combo===1&&p.riseSerial219===g.swingSerial)
    script(c,p.x,p.y-145,"J · 追击","#c1f2ff");
  for(const e of r.events){
    if(e.end<=t)continue;
    const u=max(0,1-(e.end-t)/e.span),rise=sin(PI*u),power=e.power;
    c.save();c.translate(e.x,e.y);
    c.globalAlpha*=min(1,(1-u)*3,u*10);
    if(e.kind==="whale"){
      c.scale(power,power);wake(c,u,lite,e.dir);
    }else if(e.kind==="step220"||e.kind==="charge220"||e.kind==="link220"){
      slash220(c,e,u,lite);
    }else if(e.kind==="pact230"){
      c.save();c.scale(power,power);pact230(c,e.id,0,0,u,lite);c.restore();
    }else if(e.kind==="edge222"||e.kind==="prism222"){
      drawEdge222(c,e,u,lite,glint);
    }else if(e.kind==="execute221"){
      finish221(c,e,u,lite);
    }else if(e.kind==="flash221"||e.kind==="assist221"||e.kind==="guard221"||e.kind==="vault221"){
      accent221(c,e,u,lite);
    }else if(e.kind==="stroke"||e.kind==="cross"){
      c.save();c.scale(e.dir*power,power);
      c.rotate(e.dir*(e.angle-(e.dir<0?PI:0))-.97+u*.42);
      c.globalAlpha*=lite?.58:.94;
      c.drawImage(crescents[e.id],-138+u*91,-54,220,102);
      if(e.kind==="cross"){
        c.rotate(1.64);c.scale(-1,1);
        c.drawImage(crescents[5],-138+u*91,-54,220,102);
        c.drawImage(glint,-41,-42,82,84);
      }
      c.restore();
    }else if(!lite){
      const count=e.kind==="chip"?7:10;
      for(let j=0;j<count;j++){
        const a=j*2.39,x=cos(a)*u*(21+8*j),y=sin(a)*rise*(25+j*4)+u*u*24;
        c.fillStyle=j%2?TINT[e.id]:"#ffffde";
        sparkle(c,x,y,(1-u)*(j%2?8:5));
      }
    }
    if(e.label){
      if(e.kind==="execute221")script(c,48*e.dir,-135-u*15,e.label,TINT[e.id]);
      else if(e.kind==="edge222"||e.kind==="prism222")script(c,0,60+u*14,e.label,e.kind==="edge222"?TINT[e.id]:"#ffe88a");
      else if(e.kind==="assist221")script(c,0,89-u*18,e.label,TINT[e.id]);
      else script(c,0,(e.kind==="chip"?3:-40)-u*33,e.label,TINT[e.id]);
    }
    c.restore();
  }
  c.restore();
}
export function paintDanger219(c,g,lite){
  if(!g.p?.danger219||lite||!vignette||!g.depth219||g.ko||g.arena?.finished)return;
  const u=g.time-g.depth219.pulse;
  c.save();c.setTransform(1,0,0,1,0,0);
  c.globalAlpha=.14+.21*max(0,1-u*10)+.11*max(0,1-Math.abs(.15-u)*16);
  c.drawImage(vignette,0,0,c.canvas.width,c.canvas.height);
  c.restore();
}
