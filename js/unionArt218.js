// Two cameras: the stage is independent of the scrolling playfield, the
// final strike projects back onto the locked enemy's world coordinates.
import {UNIONS} from "./pact218.js";
const {sin,cos,min,max,sqrt,PI,abs,pow}=Math, TAU=PI*2;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const step=(x,a,b)=>ease((x-a)/(b-a));
const background=[],halo=[],bodies=[],arm=[];
function layer(w,h){const b=document.createElement("canvas");b.width=w;b.height=h;return b;}
function stroke(c,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
function lozenge(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.63,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.63,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function glow(c,id,x,y,size,a=1){
 if(!halo[id]||a<=0)return;
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=min(1,a);
 c.drawImage(halo[id],x-size,y-size,2*size,2*size);c.restore();
}
function chart(c,id,x,y,w,h,a,time,ns=10){
 const f=UNIONS[id];
 c.save();c.translate(x,y);c.scale(1,h/w);c.rotate(time);c.globalAlpha*=min(1,max(0,a));
 c.fillStyle="#ffe3a3";
 for(let k=0;k<3;k++){
  c.beginPath();c.arc(0,0,w*(1-k*.072),0,TAU);stroke(c,k===1?f.ink:"#ffe9b9",k===1?2.1:1.3);
 }
 for(let i=0;i<ns;i++){
  c.rotate(TAU/ns);c.beginPath();c.moveTo(0,-w*.87);c.lineTo(-w*.079,-w*.934);
  c.lineTo(0,-w*1.05);c.lineTo(w*.079,-w*.934);c.closePath();stroke(c,f.ink,1.7);
  lozenge(c,0,-w*.953,w*.056);
  c.beginPath();c.moveTo(w*.1,-w*.925);c.lineTo(w*.18,-w*.847);c.lineTo(w*.28,-w*.849);stroke(c,"#ffefc3",1.4);
 }
 c.restore();
}
function poly(c,x,y,r,n,a){
 c.beginPath();for(let k=0;k<n;k++)c.lineTo(x+r*cos(a+k*TAU/n),y+r*sin(a+k*TAU/n));c.closePath();
}
const parts=[
 [434,366,"M357 360Q418 389 506 392L625 456V589H367L307 525L307 434Z"],
 [324,386,"M203 358Q302 383 368 357L465 412L591 499V625H317L312 542L193 455Z"],
 [254,226,"M0 0H257L252 75L300 212Q238 270 175 262L0 169Z"],
 [288,157,"M167 150Q176 17 286 6H532V122L433 122L300 105L247 146L296 172Z"]
];
export function bakeUnions(assets){
 for(let i=0;i<4;i++){
  const f=UNIONS[i],b=background[i]=layer(1440,810),h=halo[i]=layer(160,160);
  let c=h.getContext("2d"),g=c.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,"#fffbe6");g.addColorStop(.22,f.ink+"b4");g.addColorStop(.59,f.ink+"39");g.addColorStop(1,f.ink+"00");
  c.fillStyle=g;c.fillRect(0,0,160,160);
  c=b.getContext("2d");c.fillStyle=f.night;c.fillRect(0,0,1440,810);c.globalAlpha=.29;
  c.drawImage([assets.crystal218,assets.skyway218,assets.grove218,assets.sanctum218][i],0,0,1440,810);c.globalAlpha=1;
  g=c.createRadialGradient(697,383,34,697,383,841);g.addColorStop(0,f.ink+"55");g.addColorStop(.66,f.night+"a7");g.addColorStop(1,"#070818");
  c.fillStyle=g;c.fillRect(0,0,1440,810);c.fillStyle="#fffde4";
  for(let j=0;j<220;j++){c.globalAlpha=.28+.65*abs(sin(j));lozenge(c,(j*191.37)%1440,(j*37.63)%810,1+(j%9===0?5:2)*abs(sin(j*19)));}
  const src=assets.ascend218,bod=bodies[i]=layer(627,627),fore=arm[i]=layer(627,627);
  c=bod.getContext("2d");c.drawImage(src,i%2*627,(i>>1)*627,627,627,0,0,627,627);
  const mask=new Path2D(parts[i][2]),p=fore.getContext("2d");
  p.clip(mask);p.drawImage(bod,0,0);
  c.save();c.clip(mask);c.clearRect(0,0,627,627);
  c.lineWidth=55;c.stroke(mask);c.globalCompositeOperation="source-in";c.drawImage(fore,0,0);c.restore();
 }
}
function summon(c,id,x,y,h,t,beat,lite){
 const joint=parts[id],pull=lite?0:sin(t*TAU*1.4);
 c.save();c.translate(x,y);c.scale(h/627,h/627);c.translate(-313,-313);
 c.drawImage(bodies[id],0,0);
 c.translate(joint[0],joint[1]);c.rotate((id===2?.095:id===3?.049:.032)*pull);
 if(id===1)c.translate(beat*10,beat*8);
 if(id===2)c.scale(1,1-.085*beat);
 c.drawImage(arm[id],-joint[0],-joint[1]);c.restore();
}
function lightning(c,id,x,y,tx,ty,seed,scale){
 c.save();c.lineJoin="round";c.lineCap="round";c.beginPath();c.moveTo(x,y);
 const k=seed*.74;
 for(let j=1;j<22;j++){
  const u=j/22,w=sin(PI*u)*scale;
  const bx=x+(tx-x)*u+(sin(k+j*7.09)*1.52+sin(4.21*j+k*.46))*w;
  const by=y+(ty-y)*u+cos(k+j*6.71)*w*.37;
  c.lineTo(bx,by);
  if(scale>8&&(j===7||j===14)){
    const sign=j===7?-1:1;
    // Fork the trail twice before the lower strike.
    const dx=sign*w;
    c.lineTo(bx+dx*.74,by+29);c.lineTo(bx+dx*.43,by+27);c.lineTo(bx+dx*1.6,by+65);
    c.moveTo(bx,by);
  }
 }
 c.lineTo(tx,ty);stroke(c,"#3193fe36",29);stroke(c,"#46e3ff64",13);
 stroke(c,UNIONS[id].ink,6);stroke(c,"#faffff",2.55);
 glow(c,id,tx,ty,90);c.restore();
}
function blade(c,id,x,y,turn,r,f){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(r/390,r/390);c.globalAlpha*=sin(PI*f);
 const edge=-1.63+f*3.32;
 c.rotate(edge);c.beginPath();c.moveTo(-350,135);c.bezierCurveTo(170,167,328,48,402,-213);
 c.bezierCurveTo(328,80,195,221,-350,135);c.fillStyle=UNIONS[id].ink;c.fill();stroke(c,"#fffde6",3.8);
 glow(c,id,381,-162,78);c.beginPath();c.moveTo(-248,166);c.quadraticCurveTo(249,252,412,-175);stroke(c,"#ffe292",2);c.restore();
}
function surge(c,id,x,y,r,t,lite){
 const f=UNIONS[id],wave=sin(t*PI);
 c.save();c.translate(x,y);c.globalAlpha*=1-t;
 c.lineJoin="round";glow(c,id,0,0,r*.74,wave);
 c.fillStyle=f.ink;
 for(let k=0;k<(lite?9:26);k++){
  const a=k*2.4,s=r*(.46+.5*abs(cos(k*5)))*sqrt(t);
  c.save();c.translate(s*cos(a),s*sin(a)*.54-r*.18*wave);c.rotate(a+PI/2);
  lozenge(c,0,0,(.026+k%4*.014)*r*wave);c.restore();
 }
 for(let k=0;k<2;k++){
  c.beginPath();c.ellipse(0,0,r*sqrt(t)*(1-.22*k),r*.27*sqrt(t)*(1-.21*k),0,0,TAU);stroke(c,k?f.ink:"#fff5db",k?7:2);
 }
 c.restore();
}
function inferno(c,x,y,size,b,lite){
 for(let k=0;k<(lite?8:23);k++){
  const f=(b*1.8+k*.618)%1;
  c.save();c.globalAlpha*=sin(PI*f);c.translate(x+size*.98*sin(k*93+f),y+size*.28*cos(k*56)-size*1.61*f);
  c.rotate(.32+.51*cos(k*2.4+f*4));c.scale(size/300,size/300);
  c.beginPath();c.moveTo(0,17);c.bezierCurveTo(21,1,-2,-13,6,-54);c.bezierCurveTo(-9,-14,-18,-2,0,17);
  c.fillStyle="#ff7137";c.fill();c.fillStyle="#ffe790";lozenge(c,0,-1,17);
  if(!lite)glow(c,2,0,-11,37,.62);c.restore();
 }
}
function tide(c,x,y,r,t,lite){
 const h=sin(PI*t);
 if(!lite){
   c.save();const opacity=c.globalAlpha;c.fillStyle="#bdf9ff";
   for(let i=0;i<29;i++){
     const f=(t*1.82+i*.618)%1,b=sin(PI*f);
     c.globalAlpha=opacity*h*b*.82;
     const dx=r*(.42+.64*f)*sin(i*43.1),dy=-r*(.08+.44*b)*(.4+.6*abs(sin(i*6.18)));
     c.beginPath();c.arc(x+dx,y+dy,r*(.003+.006*b),0,TAU);c.fill();
   }
   c.restore();
 }
 for(let k=0;k<(lite?1:3);k++){
   c.save();c.translate(x,y);c.globalAlpha*=h*(1-k*.23);c.scale(r/550,r/550);
   for(let d=-1;d<=1;d+=2){
    c.save();c.scale(d,1);c.translate(56*k+t*135,k*30);
    c.beginPath();c.moveTo(-95,0);
    c.bezierCurveTo(344,17,355,-384*h,535,-231*h);c.quadraticCurveTo(398,-291*h,402,-87*h);
    c.bezierCurveTo(369,30,112,49,-95,0);c.fillStyle=k?"#6baaff66":"#4537bea0";c.fill();stroke(c,"#a9f1fe",3);
    c.restore();
   }c.restore();
 }
}
// Impact remains on the real battlefield after the illustrated camera lifts.
export function fusionWorld(c,g,lite){
 const a=g.fusion218,p=g.p;
 if(g.guard218>0&&g.shield218>0){
   chart(c,3,p.x,p.y-5,69,22,.82,g.time*.33,6);
   c.save();c.globalAlpha=min(.65,g.guard218);
   poly(c,p.x,p.y-53,75,6,PI/2);stroke(c,"#d2d5ff",2);c.restore();
 }
 if(!a)return;
 const f=a.t/a.duration,id=a.id,move=UNIONS[id],x=a.x,y=a.y;
 chart(c,id,x,y,move.radius*.85,move.radius*.34,sin(f*PI),f*1.4,8);
 if(f<.38)return;
 for(const cue of move.hits)if(f>=cue)surge(c,id,x,y,move.radius,step(f,cue,cue+.28),lite);
 if(id===0)lightning(c,0,x+48,y-520,x,y-28,Math.floor(f*32),lite?5:19);
 if(id===1){blade(c,1,x,y-62,.71,250,step(f,.46,.92));blade(c,1,x,y-62,-1,258,step(f,.54,.99));}
 if(id===2)inferno(c,x,y,183,f,lite);
 if(id===3)tide(c,x,y,275,step(f,.42,1),lite);
}
// Each path uses its own take-off, silhouette and follow-through.
const frames=[
 [14,5,6,7,8,10,11,4,0],
 [0,1,2,13,9,2,3,4,0],
 [4,5,6,15,12,10,11,4,0],
 [0,14,14,14,15,15,14,14,0]
];
function bladeHero(c,assets,id,x,y,r,t,lite){
 const index=t<.16?0:t<.245?1:t<.345?2:t<.441?3:t<.505?4:t<.56?5:t<.685?6:t<.83?7:8;
 const cel=frames[id][index],a=assets.combat,sz=a.width/4;
 const backhand=id===1&&index>=2&&index<5;
 const angle=id===3?0:id===2?.16*sin(7*t)+.43*sin(PI*step(t,.422,.61)):.14*sin(t*PI*2);
 c.save();c.translate(x,y);c.rotate(lite?0:angle);c.scale((backhand?-r:r)/sz,r/sz);
 c.drawImage(a,(cel%4)*sz,(cel>>2)*sz,sz,sz,-sz/2,-sz/2,sz,sz);c.restore();
}
export function showUnion(c,assets,a,width,height,preview=false,lite=false){
 if(!a||!background[a.id])return;
 const t=min(1,a.t/a.duration),id=a.id,m=UNIONS[id],quick=lite||a.quick;
 const fade=step(t,0,.075)*(1-step(t,preview?.87:quick?.53:.615,preview?.998:quick?.72:.81));
 if(!fade)return;
 const launch=step(t,.25,.533),slam=step(t,.445,.622),fore=sin(PI*step(t,.23,.72)),pulse=sin(PI*step(t,.391,.52));
 const size=min(width/1280,height/650);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=fade;c.textAlign="left";c.textBaseline="alphabetic";c.globalCompositeOperation="source-over";
 c.fillStyle="#070917";c.fillRect(0,0,width,height);
 c.translate(width/2,height/2);c.scale(size,size);c.translate(-640,-325);
 c.beginPath();c.rect(0,0,1280,650);c.clip();
 const direction=a.dir||1;
 c.save();if(direction<0){c.translate(1280,0);c.scale(-1,1);}
 const pan=quick?0:sin(t*PI),haze=quick?0:sin(t*PI*3);
 c.drawImage(background[id],-50-pan*90,-70+haze*14);
 chart(c,id,583,334,330,330,.41,t*1.46,12);
 if(!quick){
  c.fillStyle=m.ink;
  for(let k=0;k<57;k++){
   const f=(k*.618+t*.93)%1,x=(k*31.21+100*f)%1280,y=705-734*f;
   lozenge(c,x,y,(2+k%9)*sin(f*PI));
  }
 }
 // Different spatial trajectories: a coil out of the heavens, cross-dash,
 // takeoff & dive, and a shell surfacing through the moon pool.
 let x=555,y=285,r=529;
 if(id===0){x=422+210*launch;y=242+150*slam-16*fore;r=565+83*pan;}
 if(id===1){x=353+575*step(t,.29,.56);y=365-101*fore+78*slam;r=578+85*pan;}
 if(id===2){x=467+148*launch;y=418-162*step(t,.02,.31)+134*slam;r=667;}
 if(id===3){x=540;y=560-247*step(t,0,.29)+79*slam;r=626;}
 if(quick){x=591;y=310;r=526;}
 glow(c,id,x+77,y+45,396,.44);
 c.save();c.globalAlpha*=1-.63*step(t,.59,.81);
 summon(c,id,x,y,r,t,fore,quick);c.restore();
 const aim=direction===1?972:930;
 if(id===0)for(let k=0;k<3;k++){
   const f=step(t,.285+.101*k,.542+.127*k);if(f<=0||f>=1)continue;
   c.save();c.globalAlpha*=sin(f*PI);lightning(c,id,x+211,y+126,aim-60+k*67,546,Math.floor(35*t)+k,quick?7:31);c.restore();
 }
 if(id===1){
   blade(c,1,774,329,-1.07,605,step(t,.292,.613));
   blade(c,1,748,333,1.26,651,step(t,.407,.769));
 }
 if(id===2)inferno(c,731,570,458,t,quick);
 if(id===3){
   tide(c,680,535,670,step(t,.16,.84),quick);
   for(let k=0;k<7;k++){
    poly(c,788+130*cos(k*PI/3),332+129*sin(k*PI/3),70,6,t*.54);
    stroke(c,"#ddb7ffad",2);
   }
 }
 // Keep both faces legible until the strike. The rider crosses the
 // guardian only during the fast beat, then clears its head again.
 const hx=quick?996:id===1?1060-783*step(t,.316,.448)+700*step(t,.45,.611):
   id===3?979+22*fore:id===2?857+169*launch-139*slam:832+207*launch-105*slam;
 const hy=quick?352:id===1?386-103*fore+63*slam:id===3?355-56*fore+25*slam:
   id===2?431-199*step(t,.073,.335)+225*step(t,.426,.587):439-202*step(t,.11,.4)+210*slam;
 const heroSize=quick?318:331+69*fore;
 if(!quick&&id===1&&t>.335&&t<.624){
   c.save();
   for(let j=3;j>0;j--){
     const u=t-j*.012;
     c.globalAlpha=fade*(4-j)*.075;
     bladeHero(c,assets,id,1060-783*step(u,.316,.448)+700*step(u,.45,.611),hy,heroSize,u,false);
   }
   c.restore();
 }
 glow(c,id,hx,hy,189,.34);
 bladeHero(c,assets,id,hx,hy,heroSize,t,quick);
 if(id===0||id===2)blade(c,id,hx,hy,id===0?-.53:-1.11,383,step(t,.388,.689));
 if(id===3&&!quick){
   const radius=178*step(t,.11,.47),a=step(t,.15,.39);
   c.save();c.globalAlpha*=a;
   for(let j=0;j<6;j++){
    const k=j*PI/3+t*1.6,px=hx+radius*cos(k),py=hy+radius*sin(k);
    poly(c,px,py,24,6,k);c.fillStyle="#533baa69";c.fill();stroke(c,"#c4daff",2.5);
    glow(c,3,px,py,58,.58);c.fillStyle="#fff9cd";lozenge(c,px,py,14);
   }
   c.restore();
 }
 if(id===3)chart(c,3,hx,hy,214,214,.79,t*.82,6);
 for(const cue of m.hits)if(t>=cue)surge(c,id,aim,533,494,step(t,cue,cue+.25),quick);
 if(!quick)glow(c,id,aim,445,246,pulse*.48);
 c.restore();
 c.fillStyle="#1017338f";c.fillRect(0,523,1280,127);
 c.strokeStyle=m.ink;c.lineWidth=1.6;c.beginPath();c.moveTo(0,529);c.lineTo(1280,529);c.stroke();
 c.font="bold 54px STKaiti, KaiTi, 'Noto Serif CJK SC', serif";c.fillStyle="#fff4d9";
 c.fillText(m.name,80,600);
 c.fillStyle=m.ink;c.font="bold 21px system-ui";c.fillText("灵  契  共  鸣",334,597);
 c.fillRect(1055,582,151,1.5);lozenge(c,1056+t*151,582,13);
 c.restore();
}
