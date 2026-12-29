import {paintSunLord,paintSunCast} from "./sunBoss220Art.js";
import {paintTideLord,paintTideCast} from "./tideBossArt219.js";
import {paintDragon218,paintCast218} from "./eclipseArt218.js";
import {paintCloudPet} from "./cloudCompanion217.js";
// Every cast uses the same shape, width, delay and clock as the collision test.
// The thin gold edge is the countdown; the middle of a hollow ring stays safe.
import {COLORS} from "./duel2Lords.js";
import {ELEMENTS,HUES} from "./duel2Echo.js";
const {PI,cos,sin,min,max,floor}=Math;
const TAU=2*PI,ivory="#fff2d2";
const fade=["#ff9abb25","#59ecff28","#accfff31","#6df3b125","#ffde7138","#ff8e6232","#c2a6ff31","#ffe4a532","#affaff34","#ff9ada34","#bc99ff3e","#ffdc9336"];
function star(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();
  c.moveTo(x,y-r);c.quadraticCurveTo(x+.1*r,y-.1*r,x+r*.73,y);
  c.quadraticCurveTo(x+.1*r,y+.1*r,x,y+r);c.quadraticCurveTo(x-.1*r,y+.1*r,x-r*.73,y);
  c.quadraticCurveTo(x-.1*r,y-.1*r,x,y-r);c.fill();
}
function orbital(c,r,hue,t,n=12){
  c.strokeStyle=hue;c.lineWidth=1.2;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  c.rotate(t);
  for(let j=0;j<n;j++){
    c.rotate(TAU/n);const k=j%3===0;
    if(k)star(c,0,-r,7,ivory);
    else{c.beginPath();c.moveTo(0,-r+2);c.lineTo(0,-r-4);c.stroke();}
  }
}
function cast(c,q,lite){
  const r=q.radius,inner=q.inner,k=q.done?1:max(0,1-q.life/q.span),a=q.done?q.flash/.28:1;
  c.save();c.translate(q.x,q.y);
  c.lineJoin="round";
  c.globalAlpha=a;
  c.strokeStyle=q.done?ivory:"#ff766f";c.lineWidth=q.done?3:2.4;
  c.fillStyle=q.done?fade[q.id]:"#d7305448";
  if(q.shape==="line"){
    c.rotate(q.angle);
    c.fillRect(-r,-q.half,r*2,q.half*2);c.strokeRect(-r,-q.half,r*2,q.half*2);
    c.strokeStyle=q.color;c.lineWidth=1.5;
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();
    const y=q.half*(1-k);
    c.strokeStyle=ivory;c.lineWidth=q.done?5:1.7;
    for(let i=-1;i<=1;i+=2){
      c.beginPath();c.moveTo(-r,y*i);c.lineTo(r,y*i);c.stroke();
    }
    if(!lite){
      for(let j=-2;j<=2;j++){
        const x=j*r*.32+sin(k*3)*18;
        star(c,x,0,4+k*4,ivory);
      }
      if(q.done)for(let j=0;j<10;j++)star(c,(j/5-1)*r,sin(87*j)*q.half*(2-a),10*a,q.color);
    }
  }else{
    c.beginPath();c.arc(0,0,r,0,TAU);
    if(inner){c.moveTo(inner,0);c.arc(0,0,inner,0,TAU,true);}
    c.fill("evenodd");c.stroke();
    c.strokeStyle=ivory;c.lineWidth=2;
    c.beginPath();c.arc(0,0,inner+(r-inner)*k,0,TAU);c.stroke();
    if(!lite){
      c.globalAlpha=a*.78;orbital(c,r+4,q.color,k*.45);
      if(inner<1)star(c,0,0,11+7*k,ivory);
      if(q.done){
        c.globalCompositeOperation="lighter";
        c.lineWidth=5;c.beginPath();c.arc(0,0,r*(1.33-.33*a),0,TAU);c.stroke();
      }
    }
  }
  c.restore();
  if(!lite&&q.done)signature(c,q);
}
// Masks use 100 x 100 local atlas coordinates. The same crop is used for
// left-facing and mirrored attacks. Tail fans, wings and veils pivot at the joint.
const shapes=[
  [[58,67,.048,"M49 42Q62 45 61 62L49 100H100V0H54Z"]],
  [[48,31,.055,"M44 5Q47 39 39 47L59 65L100 58V0H44Z"]],
  [[44,39,.054,"M37 0L40 29Q47 29 58 43L85 62L100 72V0Z"]],
  [[62,41,.02,"M39 0Q30 23 51 30L77 44L100 42V0Z"]],
  [[54,39,.043,"M50 3L44 23L59 43L100 51V0Z"]],
  [[47,37,.063,"M51 0Q41 21 47 28L74 40L100 51V0Z"]],
  [[51,45,.033,"M45 8L42 38L60 49L100 62V0Z"]],
  [[41,38,-.072,"M0 0V43L31 51L43 41L38 27L36 0Z"],[59,38,.072,"M100 0V43L69 51L57 41L62 27L64 0Z"]],
  // The wings and cloaks are cut around their painted shoulders. Keep the
  // grips and torso locked to the same local axis under direction changes.
  [[58,44,.061,"M55 0L58 32Q56 49 62 57L74 60L94 42L100 45V0Z"]],
  [[52,53,-.066,"M49 0L49 24L53 41Q63 59 75 60L99 64V0Z"]],
  [[62,37,.112,"M59 0L59 22Q58 38 68 48L78 56L100 50V0Z"],
   [40,43,-.102,"M0 0V50L14 40L30 32L39 23L40 0Z"]],
  [[56,32,.069,"M43 0Q59 16 53 27L63 32L71 43L100 42V0Z"],
   [55,60,-.057,"M59 50Q74 72 63 80L73 91L100 91V55Q82 63 59 50Z"]]
];
let masks;
function loadMasks(){
  masks=shapes.map(parts=>{
    const silhouette=new Path2D("M0 0H100V100H0Z");
    const bones=parts.map(([x,y,angle,svg])=>{
      const mask=new Path2D(svg);silhouette.addPath(mask);return {x,y,angle,mask};
    });
    return {silhouette,bones};
  });
}
function cell(c,image,id){
  if(id>=8){
    // The upper pair ends at 45% of the painting. Never bleed another character
    // into the hem, even at fractional camera scales or a mirrored transform.
    const w=image.width*.5,h=image.height,top=id<10;
    c.drawImage(image,(id%2)*w+1,(top?0:.45*h)+1,w-2,h*(top?.45:.535)-2,0,0,100,100);
    return;
  }
  const cols=4,w=image.width/cols,h=image.height/2,j=id;
  c.drawImage(image,(j%cols)*w+1,floor(j/cols)*h+1,w-2,h-2,0,0,100,100);
}
function lordBody(c,image,i,size,phase,lite){
  c.save();
  c.scale(size*.01,size*.01);c.translate(-50,-99);
  if(lite||typeof Path2D==="undefined")cell(c,image,i);
  else{
    if(!masks)loadMasks();
    const {silhouette,bones}=masks[i];
    for(const b of bones){
      c.save();c.translate(b.x,b.y);c.rotate(b.angle*phase);
      c.scale(1.022,1.022);c.translate(-b.x,-b.y);
      c.clip(b.mask);cell(c,image,i);c.restore();
    }
    c.clip(silhouette,"evenodd");cell(c,image,i);
  }
  c.restore();
}
export function drawLord(view,m,x,y,t,assets){
  const a=m.duel,c=view.c;
  if(!a)return false;
  const lite=view.vfx.lite||view.preset.id==="low";
  if(a.sun)return paintSunLord(view,m,x,y,t,assets,lite);
  if(a.tide||a.beast219)return paintTideLord(view,m,x,y,t,assets,lite);
  if(!a.boss){
    // Colour and crest are readable even when sprites overlap.
    if(!m.isElite)view.text(m.displayName,x,y-m.size-20,12,COLORS[a.id]);
    if(!lite){
      c.save();c.translate(x,y-m.size*.55);c.scale(1,.41);
      c.globalAlpha*=.68;
      orbital(c,m.size*.52,COLORS[a.id],t*.72+a.kin,9);
      c.restore();
    }
    return false;
  }
  if(a.eclipse)return paintDragon218(view,m,x,y,t,assets,lite);
  const image=a.world?assets.war21:assets.lords2;
  if(!image?.width)return false;
  const id=a.id,k=a.cast>0?1-a.cast/a.span:0;
  const float=id===1||id===6||id===7||id===8||id===10;
  const bob=sin(t*2.35+.7*id),wind=sin(k*PI),lunge=a.clap/.24;
  const lift=(float?9+6*bob:1+1.5*bob)+(lite?0:wind*9)+(a.high||0)*(lite?39:81);
  if(a.world&&!m.broken&&!(id===9&&a.echo>0)){
    // Keep the cue next to the feet under the wind-up, not on the face.
    const cue=a.expose>0?"破绽":id===11&&a.counter>0?"返刃":
      id===11&&a.foresight>0?"架势":id===10&&a.dream>0?"蝶梦":m.displayName;
    view.text(cue,x,y+24,16,a.expose>0?ivory:a.hue);
    if(id===8&&a.armour>0){
      c.save();c.strokeStyle="#402345";c.lineWidth=2;
      for(let i=0;i<a.armour;i++){
        star(c,x+(i-(a.armour-1)*.5)*19,y+40,9,"#ffe581");c.stroke();
      }
      c.restore();
    }
  }
  c.save();c.translate(x,y);
  if(!lite){
    c.save();c.translate(0,-m.size*.55);c.globalAlpha=.48;
    if(m.phase>1||k>0)orbital(c,m.size*.47+wind*10,a.hue,t*.54,18);
    c.restore();
  }
  c.translate((lunge*17-wind*7)*a.fx, -lift+(lunge*17-wind*7)*a.fy);
  c.scale(m.face,1);
  if(!lite)c.rotate(.02*bob+.052*wind-.06*lunge+(a.high||0)*.16*(a.fy||0));
  if(id===11&&a.counter>0)c.rotate(-.075*a.counter/.37);
  if(id===10&&!lite)c.scale(.98+.06*sin(4.2*t),1);
  if(a.world)c.scale(1,id<10?.90:1.07);
  lordBody(c,image,id,m.size,sin(2.9*t+id*.7)+wind*.45,lite);
  if(!lite){
    c.globalCompositeOperation="lighter";
    for(let j=0;j<7;j++){
      const z=(j*.615+t*.31)%1;
      star(c,(j%2?1:-1)*m.size*(.34+.11*sin(j*2.1+t)), -z*m.size, (4+wind*4)*sin(PI*z),a.hue);
    }
  }
  c.restore();
  return true;
}
const swings=[[4,1,10,3],[4,5,6,4],[4,2,2,3],[13,9,8,11],[4,8,10,11]];
function shadow(v,r,t,lite,p){
  const o=r.actor,c=v.c,life=min(1,(r.end-r.play)*4);
  const dist=min(3,floor(o.progress*4));
  const idx=o.dash?13:o.cut?swings[o.beat%5][dist]:o.dir+(o.walk?floor(r.play*11)%4:2);
  c.save();
  // When old and current poses coincide the halo alone identifies the echo.
  // Drawing a second face here makes two sets of eyes flicker during a stance.
  if(Math.abs(p.x-o.x)<42&&Math.abs(p.y-o.y)<50&&!o.cut&&!o.dash){
    c.translate(o.x,o.y+8);c.scale(1,.35);
    c.globalAlpha=.76*life;
    orbital(c,56,"#77ecff",t,9);c.restore();return;
  }
  c.globalAlpha=.60*life;
  v.circle(o.x,o.y,40,"#87f7fe26","#adeeff",1.2,10);
  v.sprite(o.dash||o.cut?"combat":"lumi",idx,o.x,o.y+10-o.z,129,o.face,o.dash?.1:0,1,null,!o.cut);
  if(!lite){
    c.globalCompositeOperation="lighter";
    v.glow(o.x,o.y-o.z-50,72,"#67efff80");
    if(o.cut){
      c.save();c.translate(o.x,o.y-o.z-48);c.rotate(o.angle);c.scale(1,.55);
      c.lineWidth=4;c.strokeStyle="#b7ffff";c.beginPath();c.arc(0,0,115,-1.4,1.5);c.stroke();c.restore();
    }
    for(let i=0;i<6;i++){
      const a=t*.7+i*2.4;
      star(c,o.x+48*cos(a),o.y-o.z-64+sin(2*a)*54,3+2*sin(a),ivory);
    }
  }
  v.text("旧影",o.x,o.y-o.z-116,13,"#b1ffff");
  c.restore();
}
const chordColors=["#ffb389","#98eaff","#a2ffda","#ffd9a3"];
function summons(v,g,t,assets){
  const r=g.echo2,p=g.p,c=v.c,age=1-r.combo;
  const enter=min(1,age*4),exit=min(1,r.combo*3),mass=enter*exit;
  const dx=108+53*(1-mass)-14*sin(age*PI);
  const party=r.party,hue=chordColors[party],rise=23*sin(age*PI);
  const img=assets.allies2;
  c.save();c.globalAlpha=mass;
  c.translate(p.x,p.y);
  // The linking threads pass behind both characters and converge at the feet.
  const n=r.triple?2:1;
  for(let j=0;j<n;j++){
    const side=j?-1:1;
    c.save();c.scale(side,1);
    c.fillStyle="#27113e45";c.beginPath();c.ellipse(dx,1,28,8,0,0,TAU);c.fill();
    c.strokeStyle=hue;c.lineWidth=2;
    c.beginPath();c.moveTo(dx,-54-rise);
    c.quadraticCurveTo(dx*.76,27,0,0);c.stroke();
    c.translate(dx,0);c.scale(1,.38);
    orbital(c,48,hue,age*1.8,9);c.restore();
  }
  if(img?.width){
    const w=img.width/4;
    c.save();c.translate(dx,-rise);
    c.rotate(-.14*sin(2*PI*age));
    c.drawImage(img,w*party+1,1,w-2,img.height-2,-39,-104+sin(t*7)*3,78,104);c.restore();
  }
  if(r.triple){
    const i=g.s.sky.pet,pet=assets.pets2;
    if(i>=0&&pet?.width){
      paintCloudPet(c,pet,i,-dx,-3-rise,86,t,dx>0?-1:1,t*10,.82,.5,v.vfx.lite);
    }else v.sprite("folk",1+g.s.pet,-dx,-rise,84,-1);
  }
  if(!v.vfx.lite)for(let i=0;i<12*n;i++){
    const q=(i*.618+age)%1,x=(i<12?1:-1)*(dx+39*cos(i*3.8+q));
    star(c,x,-151*q,2+4*sin(q*PI),i%2?hue:ivory);
  }
  c.restore();
}
export function drawDuel(v,g,t,assets){
  const r=g.echo2;
  if(!r)return;
  const c=v.c,lite=v.vfx.lite||v.preset.id==="low",p=g.p;
  c.save();
  for(const q of r.casts)if(q.life&&q.delay<=0){if(q.owner?.duel?.sun)paintSunCast(c,q,t,lite);else if(q.owner?.duel?.tide)paintTideCast(c,q,t,lite);else if(q.owner?.duel?.eclipse)paintCast218(c,q,t,lite);else cast(c,q,lite);}
  for(const m of g.mobs){
    const d=m.duel;
    if(d?.boss){
      if(d.world)drawWorld21(v,g,m,t,assets,lite);
      if(!d.world&&d.echo>0&&assets.lords2?.width){
        c.save();c.globalAlpha=min(.88,d.echo*3);
        for(const o of d.clones){
          c.save();c.translate(o.x,o.y);c.scale(m.face,1);lordBody(c,assets.lords2,0,m.size,0,true);c.restore();
        }
        c.restore();
      }
      if(d.id===0){
        c.save();c.translate(m.x,m.y);c.scale(1,.41);orbital(c,61,"#ffd868",t,12);c.restore();
      }
      if(d.root>0){
        c.strokeStyle="#99ff81";c.lineWidth=3;
        for(const o of g.mobs)if(o.duel?.shade&&o.hp>0){
          c.beginPath();c.moveTo(m.x,m.y-66);c.quadraticCurveTo(o.x,m.y-114,o.x,o.y-22);c.stroke();
        }
      }
      if(d.clock>0){
        c.save();c.translate(d.markX,d.markY);orbital(c,80,ivory,-t,24);c.restore();
        v.text("回溯 "+Math.ceil(d.clock),d.markX,d.markY+51,18,ivory);
      }
    }
    if(m.infusedUntil>r.age)v.text(ELEMENTS[m.infused],m.x+35,m.y-m.size+4,14,HUES[m.infused]);
  }
  if(r.actor)shadow(v,r,t,lite,p);
  if(r.combo>0)summons(v,g,t,assets);
  for(const b of r.anim){
    if(!(b.life>0))continue;
    const a=b.life/b.span,u=1-a;
    c.save();c.globalAlpha=min(1,a*2.2);
    if(!lite){
      c.save();c.translate(b.x,b.y-26);c.scale(1,.64);c.globalAlpha*=a;
      c.globalCompositeOperation="lighter";orbital(c,b.size*(.38+u),b.color,b.rot+u,9);c.restore();
    }
    if(b.text)v.text(b.text,b.x,b.size===260?b.y+59+u*9:b.y-147-u*33,17,b.color);
    c.restore();
  }
  if(!lite)for(const b of r.delayed){
    if(!(b.life>0))continue;
    const a=b.life/b.span,x=b.x+sin(a*PI)*32,y=b.y-34-141*a;
    star(c,x,y,16,HUES[b.element]);
    c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y-34);c.strokeStyle=ivory;c.lineWidth=1.4;c.stroke();
  }
  if(r.seal>0)v.text("封术 "+Math.ceil(r.seal),p.x,p.y-141,15,"#ffe2ff");
  if(p.charging&&p.charge>=1.2&&p.charge<=1.36)v.circle(p.x,p.y,65,null,"#f5d293",4,20);
  c.restore();
}


// The eight signatures share the same hit instant but different mass and
// trajectories. No gradients, sprite allocation or simulation live in this pass.
function signature(c,q){
  const id=q.id,a=q.flash/.28,u=1-a,r=q.radius,beam=q.shape==="line";
  c.save();c.translate(q.x,q.y);
  if(beam)c.rotate(q.angle);
  c.globalAlpha=a;
  c.lineJoin="round";c.lineCap="round";
  const h=q.half;
  c.strokeStyle=q.color;c.fillStyle=q.color;
  if(id>=8){
    festivalCut(c,q,u,a,r,beam,h);
  }else if(id===0){
    // Drag disperses petals away from the initial blast; they tumble as they fall.
    const k=1-a*a;
    for(let j=0;j<16;j++){
      const angle=j*2.39996;
      const x=beam?r*cos(angle):(q.inner+(r-q.inner)*k)*cos(angle);
      const y=(beam?h*k:(q.inner+(r-q.inner)*k))*sin(angle)-34*sin(u*PI);
      c.save();c.translate(x,y);c.rotate(angle+u*5);c.scale(.66+.32*cos(3*angle+6*u),1);
      c.fillStyle=j%3===1?"#fff1d9":"#ffb5d4";
      c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(-8,-14,-9,4,0,10);
      c.bezierCurveTo(9,4,8,-14,0,-6);c.fill();c.restore();
    }
  }else if(id===1){
    // Sea foam: curling waves and two trailing ripples.
    for(let j=0;j<3;j++){
      c.strokeStyle=j===0?ivory:q.color;
      c.lineWidth=1+5*a/(1+j);c.beginPath();
      if(beam){
        for(let k=-24;k<=24;k++){
          const x=k*r/24,y=h*(u*1.4-j*.4-.15)+sin(k*.76-5*u)*9;
          if(k===-24)c.moveTo(x,y);else c.lineTo(x,y);
        }
      }else c.arc(0,0,q.inner+(r-q.inner)*(.6+.4*u-.1*j),0,TAU);
      c.stroke();
    }
  }else if(id===2){
    // A trail of breaking ice lances, each echoing the contact plane.
    for(let j=-7;j<=7;j++){
      const x=(beam?r:r*.85)*j/7,y=sin(j*34)*(beam?h:r)*.59;
      const size=(.62+.38*cos(14*j))*sin((.18+.79*u)*PI);
      c.save();c.translate(x,y);if(beam)c.rotate(-q.angle);
      c.rotate(sin(37*j)*.42);c.scale(size,size);
      c.fillStyle="#99e8ff";c.beginPath();
      c.moveTo(0,-101);c.lineTo(-16,-23);c.lineTo(1,0);c.lineTo(11,-20);c.closePath();c.fill();
      c.fillStyle="#ecffff";c.beginPath();
      c.moveTo(0,-101);c.lineTo(-16,-23);c.lineTo(-4,-28);c.closePath();c.fill();
      c.restore();
    }
  }else if(id===3){
    for(let i=0;i<11;i++){
      const angle=i*TAU/11,k=.91+.09*cos(6*i);
      c.save();
      if(beam)c.translate((i-5)*r/5,0);else c.rotate(angle);
      const base=beam?0:q.inner,l=beam?h*1.48:(r-base)*k;
      c.translate(0,-base);c.scale(1,.22+.78*(1-a*a*a));
      c.beginPath();c.moveTo(-7,0);c.bezierCurveTo(14,-l*.51,-22,-l*.69,6,-l);
      c.quadraticCurveTo(-10,-l*.53,7,0);c.fill();
      star(c,5,-l,8,"#f3ffda");c.restore();
    }
  }else if(id===4){
    c.globalCompositeOperation="lighter";
    c.beginPath();c.moveTo(-r,0);
    for(let i=1;i<=29;i++){
      const x=r*(2*i/30-1),y=(beam?h:45)*.7*sin(i*17+floor(u*9));
      c.lineTo(x,y);if(i%7===0){c.lineTo(x+39,y+47);c.moveTo(x,y);}
    }
    c.lineTo(r,0);c.lineWidth=9*a;c.stroke();
    c.lineWidth=2;c.strokeStyle=ivory;c.stroke();
  }else if(id===5){
    for(let i=-1;i<=1;i++){
      c.save();if(!beam)c.rotate(i*.42+u*.2);
      const y=(beam?h:50)*i*.58;
      c.beginPath();c.moveTo(-r,y);c.quadraticCurveTo(-r*.4,y-24*a,r,y);
      c.quadraticCurveTo(-r*.2,y+9*a,-r,y);c.fill();
      c.lineWidth=1.5;c.strokeStyle="#ffc595";c.stroke();c.restore();
    }
  }else if(id===6){
    // Violet chains close across the silencing ward, leaving any inner gap clear.
    const n=beam?20:24;
    for(let i=0;i<n;i++){
      c.save();
      if(beam)c.translate((i*2/n-1)*r,sin(3*u+i*.6)*h*.6);
      else {c.rotate(i*TAU/n+u*.4);c.translate(0,-r*(.93+.07*a));}
      c.lineWidth=2.8;
      c.beginPath();c.ellipse(0,0,beam?r/n+6:r*.135,i%2?7:3,0,0,TAU);c.stroke();
      c.restore();
    }
  }else{
    if(beam)c.rotate(-q.angle);
    const size=beam?72:r;
    orbital(c,size,q.color,-u*.49,24);
    if(!q.inner){
      c.lineWidth=4;c.strokeStyle=ivory;c.beginPath();
      c.moveTo(-size*.45,0);c.lineTo(0,0);c.lineTo(0,-size*.8);c.stroke();
      star(c,0,0,17,ivory);
    }
  }
  c.restore();
}

function drawWorld21(v,g,m,t,assets,lite){
  const d=m.duel,c=v.c;
  if(d.id===8&&d.glide>0){
    c.save();
    c.translate(m.x,m.y);c.scale(1,.4);
    c.globalAlpha=.71;
    orbital(c,84,"#4160ad",lite?0:t*1.7);
    c.restore();
    if(!lite){
      c.save();
      c.globalAlpha=.51*d.high;
      c.strokeStyle="#9bdeff";c.lineWidth=1.8;
      c.beginPath();
      for(let i=0;i<3;i++){
        c.moveTo(m.x+46*i-46,m.y-m.size*.3-d.high*80);
        c.lineTo(m.x+46*i-46-46*d.fx,m.y-m.size*.28-69*d.fy);
      }
      c.stroke();c.restore();
    }
  }else if(d.id===9&&d.echo>0){
    if(assets.war21?.width){
      c.save();c.globalAlpha=min(.81,d.echo*3);
      for(const o of d.clones){
        c.save();c.translate(o.x,o.y);c.scale(m.face,.9);
        lordBody(c,assets.war21,9,m.size,lite?0:sin(2.9*t+6.3),lite);
        c.restore();
      }
      c.restore();
    }
    // A crescent at the real fox's feet always remains visible on low.
    c.save();c.translate(m.x,m.y+7);
    c.fillStyle="#ffeaa5";c.strokeStyle="#763562";c.lineWidth=2;
    c.beginPath();c.moveTo(-62,-15);c.bezierCurveTo(-37,12,37,12,62,-15);
    c.bezierCurveTo(47,28,-47,28,-62,-15);c.fill();c.stroke();
    star(c,0,4,10,ivory);
    c.restore();
    if(d.charm>0)v.text("惑心 · 逆向移动",g.p.x,g.p.y-132,15,"#ffd4e5");
  }else if(d.id===10&&d.dream>0){
    c.save();c.translate(d.eyeX,d.eyeY);
    c.fillStyle="#4cb8ff68";c.beginPath();c.arc(0,0,52,0,TAU);c.fill();
    orbital(c,52,"#9affff",lite?0:t*-1.6);
    star(c,0,0,16,"#ebffff");
    c.restore();
    v.text("入圈破梦",d.eyeX,d.eyeY+29,14,"#edffff");
  }else if(d.id===11&&d.foresight>0){
    c.save();c.translate(m.x,m.y-57);c.rotate(Math.atan2(d.fy,d.fx));
    c.lineCap="round";c.strokeStyle="#78524d";c.lineWidth=6;
    c.beginPath();c.arc(0,0,79,-1.15,1.15);c.stroke();
    c.strokeStyle=ivory;c.lineWidth=3;c.stroke();
    star(c,79,0,11,ivory);
    c.restore();
  }
}

function butterfly21(c,n,phase,color){
  const flap=.58+.39*sin(phase);
  c.save();c.scale(flap*n,n);
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(0,0);c.bezierCurveTo(-18,-23,-18,2,-6,1);
  c.bezierCurveTo(-15,12,-5,11,0,1);
  c.bezierCurveTo(15,18,16,0,6,1);
  c.bezierCurveTo(22,1,17,-22,0,0);c.fill();
  c.strokeStyle="#eeedff";c.lineWidth=1.4;c.stroke();
  c.restore();
}
function festivalCut(c,q,u,a,r,beam,h){
  const k=1-a*a;
  if(q.id===8){
    if(beam){
      c.beginPath();c.moveTo(-r,0);
      for(let j=1;j<26;j++){
        const x=r*(j/13-1),y=sin(j*43+floor(u*5))*h*.73;
        c.lineTo(x,y);
        if(j%5===0){c.lineTo(x-58,y+21);c.moveTo(x,y);}
      }
      c.lineTo(r,0);
    }else{
      c.beginPath();c.moveTo(-67,-248);
      for(let j=0;j<14;j++)c.lineTo(34*sin(j*31+floor(u*4))*(1-j/14),-16*(13-j));
    }
    c.strokeStyle="#3b76f9";c.lineWidth=10*a;c.stroke();
    c.globalCompositeOperation="lighter";
    c.strokeStyle=ivory;c.lineWidth=3*a;c.stroke();
    star(c,0,0,42*a,ivory);
  }else if(q.id===9){
    for(let i=0;i<11;i++){
      const angle=i*TAU/11+.43*k;
      c.save();
      c.translate((beam?(i/5-1):cos(angle)*k)*r,sin(angle)*(beam?h:r*k)-32*k);
      c.rotate(angle);c.fillStyle=i%2?"#ffcaea":"#ffc065";
      c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(1,2,16,2,0,14);
      c.bezierCurveTo(-22,6,1,-24,0,-26);c.fill();
      star(c,0,4,7,ivory);c.restore();
    }
  }else if(q.id===10){
    const count=r>200?23:9;
    for(let j=0;j<count;j++){
      const theta=j*TAU/count+k*.5;
      const rad=q.inner+(r-q.inner)*(k*.7+.13*sin(3*j)+.15);
      c.save();c.translate(cos(theta)*rad,sin(theta)*rad-35*u);
      c.rotate(theta+PI*.4);
      butterfly21(c,1.18+.44*sin(31*j),u*13+j,j%2?"#82e5ff":"#9e7dfd");c.restore();
    }
  }else{
    if(!beam)c.rotate(-.59);
    const d=beam?h:r*.4;
    for(let j=0;j<3;j++){
      const y=d*(j-1)*(.63-.37*u);
      c.fillStyle=j===1?"#61334f":"#f69964";
      c.beginPath();c.moveTo(-r,y-14);
      c.quadraticCurveTo(-.3*r,y+23*a,r,y-19);
      c.quadraticCurveTo(.35*r,y-26*a,-r,y-14);c.fill();
      c.strokeStyle=ivory;c.lineWidth=2;c.stroke();
      star(c,r*(2*k-1),y-6,17*a,ivory);
    }
  }
}
