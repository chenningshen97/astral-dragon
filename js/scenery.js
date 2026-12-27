import {REGIONS,bitFor} from "./travel.js";
import {weatherGift,SEALS} from "./expedition.js";
const {sin,cos,PI,min,max}=Math;
const TAU=2*PI;
function gem(c,x,y,w){
  c.beginPath();c.moveTo(x,y-w);c.quadraticCurveTo(x,y,x+w*.74,y);c.quadraticCurveTo(x,y,x,y+w);
  c.quadraticCurveTo(x,y,x-w*.74,y);c.quadraticCurveTo(x,y,x,y-w);c.fill();
}
// Hand-registered crops, since the three rows of the watercolor are not perfectly square.
const cuts=[[0,0,410,381],[418,0,402,382],[831,0,421,382],[7,388,402,400],[420,387,405,398],[838,388,414,400],
  [6,792,403,462],[419,792,398,462],[828,792,426,462]];
export function paintRoad(v,o,t,g,assets){
  const c=v.c,n=o.tile,w=o.size,x=o.x,y=o.y;
  const [u,r,sw,sh]=cuts[n], h=w*sh/sw;
  const lite=v.vfx.lite,phase=t*2.2+x,b=lite?0:sin(phase);
  const lit=n===6?REGIONS[g.s.zone-4].order.indexOf(+o.road.at(-1))<g.s.odyssey.rung[g.s.zone-4]:
    n===7?g.s.odyssey.flags&bitFor(g.s.zone):n<3||n===8;
  v.circle(x,y,w*.36,"#1118314b","",1,w*.10);
  if(n===5||lit)v.glow(x,y-w*.42,w*.83,n===5||n===7?"#ffdb4890":"#68f5ffc5");
  c.save();
  c.translate(x,y+(n<=2?b*4:n===5?b*3-5:0));
  c.rotate((n===5?.065:n<=2?.022:n===7?.013:0)*b);
  c.drawImage(assets.relics,u,r,sw,sh,-w*.5,-h,w,h);
  if(lit&&!lite){
    c.globalCompositeOperation="lighter";c.fillStyle="#ffefa6";
    for(let j=0;j<7;j++){
      const f=(t*.45+j*.33)%1;
      c.globalAlpha=sin(PI*f);gem(c,w*.53*cos(phase*.6+j*3.87),-f*w,4+j%3);
    }
  }
  c.restore();
}
function haze(v,t,z){
  const c=v.c,lite=v.vfx.lite;
  const count=lite?9:v.preset.id==="low"?22:56;
  c.save();c.globalCompositeOperation="lighter";
  if(z===5&&!lite){
    // Silk ribbons hang over the roof; the play field stays unobscured.
    for(let j=0;j<7;j++){
      c.globalAlpha=.045;c.lineWidth=11;c.strokeStyle=j%2?"#46eddb":"#7e7bff";
      c.beginPath();for(let i=0;i<=32;i++){
        const x=i*48,y=180+j*12+sin(t*.68+i*.25+j*.08)*56+sin(t*.75+i*.45)*19;
        if(i)c.lineTo(x,y);else c.moveTo(x,y);
      }
      c.stroke();
    }
  }
  for(let i=0;i<count;i++){
    const u=(i*.678+t*.097)%1;
    const x=790+cos(i*99.1+t*.23)*(210+(93*i)%490);
    const y=232+(i*97%584)+34*sin(i*12.1+t*.52)-u*47;
    c.globalAlpha=sin(u*PI)*.79;c.fillStyle=z===4?"#dfff52":z===6?"#bf87ff":"#83fff8";
    if(z===4){v.glow(x,y,16,"#ffc754ce");c.beginPath();c.arc(x,y,2.5,0,TAU);c.fill();}
    else gem(c,x,y,3+i%5);
  }
  c.restore();
}
export function paintTravel(v,g,t,assets){
  const z=g.s.zone,c=v.c,o=g.s.odyssey;
  const mark=o?.pins?.[z];
  c.save();
  if(mark&&!g.run199){
    v.circle(mark.x,mark.y,23,"#0b2b3677","#fff8cb",2,11);
    c.fillStyle="#ffe390";gem(c,mark.x,mark.y-18+3*sin(t*2),15);
  }
  if(g.run199)for(const m of g.mobs)if(m.hp>0&&m.seal&&(m.seal.left||m.seal.flash))sealFloor(v,m.seal);
  if(z>=4){
    if(!g.run199){
      if(weatherGift(g.s))haze(v,t,z);
    }else if(g.run199.kind==="flag"){
      const r=g.run199;
      v.circle(991,628,163,"#ffc35235","#fff2af",2);
      c.beginPath();c.arc(991,628,158,-PI*.5,TAU*r.guard/8-PI*.5);c.lineWidth=7;c.strokeStyle="#ffb829";c.stroke();
      v.text("守境　"+r.guard.toFixed(1)+" / 8",991,481,19,"#fff3ae");
    }
  }
  c.restore();
}
// A full-bleed view of each pass. The stone rings and hit zones use
// exactly the lateral and longitudinal coordinates checked by tickCross.
const glideCell={sheet:"lumi",index:10,row:"back",squashY:1,motion:-1,fx:"wings"};
export function paintTraverse(v,g,assets,dt){
  const c=v.c,a=g.crossing,t=a.age,i=a.i;
  const lite=v.vfx.lite||v.preset.id==="low";
  const H=540,W=H*v.canvas.width/v.canvas.height;
  const foot=455-296*a.t,side=a.side*1.7;
  const step=Math.floor(a.t*32)%4;
  const width=max(W,1110),height=max(H,width/2.42);
  const scroll=(height-H)*(a.t-1);
  c.save();
  c.setTransform(v.canvas.height/H,0,0,v.canvas.height/H,v.canvas.width*.5,0);
  c.drawImage(assets.paths,0,418*i+3,1254,411,-width*.5,scroll,width,height);
  if(!lite)for(let j=0;j<44;j++){
    const f=(t*.11+j*.3337+j*j*.02)%1,x=sin(j*31.7)*W*.48+sin(t+j)*13,y=f*H;
    c.globalAlpha=.8*sin(PI*f);
    c.fillStyle=i===0?"#fff6aa":i===1?"#faffff":"#ffcfed";
    if(i===1)v.circle(x,y,1+j%3,"#ffffff");
    else gem(c,x,y,2+j%5);
  }
  c.globalAlpha=1;
  for(let j=0;j<2;j++){
    const x=(j===0?-37:37)*1.7,y=455-296*(j?.72:.32);
    const hit=!!(a.hit&(1<<j)),miss=!hit&&a.t>(j?.806:.406);
    if(miss){v.circle(x,y,42,"#71103b33","#ffb2bb",2,25);continue;}
    const color=hit?"#9fffea":"#fff1a5";
    v.localGlow(x,y,77,hit?"#68f5ffc5":"#ffc754ce");
    v.circle(x,y,44,"#57254250","#603e42aa",6,25);
    v.circle(x,y,44,null,color,3,25);
    v.circle(x,y,37,null,color,1.3,21);
    c.fillStyle=color;
    for(let n=0;n<4;n++){
      const b=n*PI/2+t;
      gem(c,x+cos(b)*44,y+sin(b)*25,6);
    }
    if(!hit)gem(c,x,y,14+sin(4*t)*3);
    else{
      c.beginPath();c.moveTo(x-9,y);c.lineTo(x-2,y+7);c.lineTo(x+10,y-7);c.lineWidth=4;c.stroke();
    }
  }
  const drift=lite?0:sin(t*3.8);
  c.translate(side,foot);
  if(i===0){
    c.save();c.beginPath();c.rect(-90,-152,180,155);c.clip();
    v.sprite("lumi",8+step,0,53+3*drift,131,1,drift*.036,1,null,true);
    c.restore();
    v.circle(0,1,37,"#379a9450","#bfffff",2,7);
    for(let j=0;j<3;j++){
      const k=(t*1.3+j/3)%1;
      c.globalAlpha=1-k;
      v.circle(0,7+7*k,32+32*k,null,"#cefffe",1.6,11+11*k);
    }
  }else if(i===1){
    v.circle(2,-29,39,"#172e554f","",0,21);
    v.sprite("lumi",8+step,0,2,119,1,.062*sin(a.t*PI*16),1,null,true);
    for(let j=0;j<6;j++){
      const k=(t*2+j/6)%1;
      v.circle((j%2?1:-1)*(7+k*17),k*k*56,2.4*(1-k),"#c2e9ff");
    }
  }else{
    for(let j=-1;j<=1;j+=2){
      c.beginPath();c.moveTo(35*j,-41);
      c.quadraticCurveTo((75+drift*7)*j,15,44*j,82);
      c.strokeStyle="#fcdaff8f";c.lineWidth=2;c.stroke();
    }
    v.localGlow(0,-48,105,"#c78affaa");
    const wings=v.rig.wings,stage=g.s.dragon?.appearance||1,skin=v.outfit?.wings;
    wings.shelter=0;wings.gesture="";wings.effort=0;
    wings.update(a.flight,glideCell,"Fly",min(.08,dt),0,stage);
    c.translate(0,4*drift);c.rotate(drift*.045-wings.bank*.18);
    wings.draw(c,stage,false,lite,t,-1,skin);
    v.sprite("lumi",10,0,0,128,1,0,1,null,true);
    wings.draw(c,stage,true,lite,t,-1,skin);
  }
  c.restore();
}

function sealFloor(v,a){
  const c=v.c,d=SEALS[a.i],live=a.left>0,u=live?1-a.left/d.wind:1;
  const ink=REGIONS[a.i].tone;
  c.save();c.translate(a.x,a.y);c.rotate(a.angle);
  c.lineWidth=2.5;c.strokeStyle=live?"#fff3a7":ink;
  c.fillStyle=live?"#c8314f":ink;
  const opacity=live?.21+.26*u:.6*a.flash/.29;
  if(a.i===1){
    c.beginPath();c.arc(0,0,d.outer,0,TAU);c.moveTo(d.inner,0);c.arc(0,0,d.inner,0,TAU,true);
    c.globalAlpha=opacity;c.fill("evenodd");c.globalAlpha=live?1:opacity;c.stroke();
    c.strokeStyle=ink;c.lineWidth=live?2:6;
    c.beginPath();c.arc(0,0,d.outer-(d.outer-d.inner)*u,0,TAU);c.stroke();
    c.fillStyle=ink;
    for(let i=0;i<16;i++){
      c.rotate(TAU/16);gem(c,0,-d.inner-10,8);
    }
  }else{
    const n=a.i===0?3:2,w=d.half,h=d.length;
    for(let i=0;i<n;i++){
      c.save();
      if(a.i===0)c.translate((i-1)*d.spacing,0);
      else c.rotate(i*PI*.5);
      c.globalAlpha=opacity;c.fillRect(-w,-h,w*2,h*2);
      c.globalAlpha=live?1:opacity;c.strokeRect(-w,-h,w*2,h*2);
      c.fillStyle=ink;c.globalAlpha=opacity*.75;c.fillRect(-w*u,-h,w*2*u,h*2);
      c.globalAlpha=live?.9:opacity;
      for(let j=-4;j<=4;j++)gem(c,0,j*84,4+u*7);
      c.restore();
    }
  }
  c.restore();
}
