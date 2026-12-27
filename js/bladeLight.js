// A narrow, enamelled edge sweeps over a saturated body. Only the outer
// glint is additive. Everything else keeps its colour against white snow.
const {sin,cos,PI,abs,min,max}=Math;
const tau=2*PI;
const cyan="#97faff",ivory="#fffedd",pearl="#ffe6a4";
const rose=["#64143c","#c81853","#ff7673",ivory,"#ffb9e3"];
const jade=["#083c66","#0c93a8","#4efad6",ivory,"#ffda80"];
const violet=["#321a71","#843fd2","#d2a3ff","#fff6ff","#80fdff"];
const ice=["#152777","#427ced","#8defff","#faffff","#edaaff"];
const amber=["#401536","#af2f4b","#ff9340",ivory,"#fed262"];
// VFX ID 4 is reserved for the mount, so a character form is one less
// than the light index for the last two disciplines.
const ink=[null,rose,jade,violet,null,ice,amber];
export const tintFor=[null,rose[2],jade[2],violet[2],ice[2],amber[2]];
let wing,dragon,moon,fallingStar,basalt;
const cores=[];

export function bakeLight(plate,paint,ramp){
  if(wing)return;
  for(let i=0;i<ink.length;i++){
    const p=ink[i]||ice,c=plate(92,92,46,46,1.5);
    const g=c.createRadialGradient?.(0,0,1,0,0,46);
    if(!g){cores[i]=c.canvas;continue;}
    g.addColorStop(0,p[3]);g.addColorStop(.13,p[2]+"dc");g.addColorStop(.45,p[1]+"7e");
    g.addColorStop(1,p[1]+"00");c.fillStyle=g;c.fillRect(-46,-46,92,92);
    cores[i]=c.canvas;
  }
  // One wing. Mirror at the thorax and fold with an independent phase.
  let c=plate(40,66,2,33,2);
  paint(c,"M1 5C2 -12 12 -23 35 -29Q36 -3 16 3C38 9 15 18 24 30Q6 26 1 5",
    ramp(c,1,19,17,-27,["#ffc262","#ee2260","#f75560","#ffd891"]),ivory,2);
  paint(c,"M2 5Q11 -5 31 -24Q23 -2 2 5M3 6Q20 6 14 17Z",rose[0]);
  paint(c,"M10 -3Q23 -12 23 -9Q15 0 10 -3M12 2Q16 -6 25 -4Q21 3 12 2M5 10L12 9L15 19Z",rose[4]);
  wing=c.canvas;
  // Swept whiskers, amber eye and layered jade crest. The jaw always
  // travels along the spear line, never towards the screen's right edge.
  c=plate(174,110,159,55,2);
  const water=ramp(c,-145,0,9,0,["#143f6200","#155b99","#2ce3c5","#ccfff3"]);
  c.shadowColor=cyan;c.shadowBlur=5;
  paint(c,"M-153 -35Q-89 -24 -66 -26L-92 -44Q-54 -26 -32 -25L-7 -8L7 -5L3 1L-12 3L-7 7L-36 8Q-47 17 -107 23L-67 6L-141 12L-78 -5Z",water,jade[3],1.55);
  paint(c,"M-35 -20Q-50 -32 -98 -47L-66 -31L-131 -42Q-68 -30 -40 -16L-86 -21Q-61 -12 -47 -11L-33 -13Z",pearl);
  paint(c,"M-64 -16L-25 -15L-10 -7L-28 -7L-44 -10L-33 -6L-98 -1L-51 -8Z M-46 1L-28 -4L-3 1L-21 3L-29 1L-48 6L-34 1Z",jade[0]);
  paint(c,"M-44 -17L-18 -9L-29 -8Z M-22 2L-17 8L-13 2Z M-103 2L-51 -8L-70 0Z",ivory);
  paint(c,"M-36 -14L-22 -10L-30 -9Z",pearl);
  paint(c,"M-4 -5C-80 -2 -66 58 -155 34C-61 65 -88 1 -4 -3M-1 -4C-19 -42 -62 4 -121 -22C-53 10 -22 -37 -1 -4",ivory);
  paint(c,"M-38 12Q-22 14 -7 7Q-25 28 -69 25L-39 19L-90 26Z",water);
  dragon=c.canvas;
  c=plate(106,106,53,53);
  c.shadowColor="#c894ff";c.shadowBlur=9;
  paint(c,"M-29 -38A48 48 0 1 0 43 21A47 47 0 0 1 -29 -38",ramp(c,0,-47,0,46,[cyan,"#788dec","#fff6ff"]),ivory,1.5);
  paint(c,"M-41 -19Q-53 29 14 39Q-46 39 -41 -19",cyan);
  moon=c.canvas;
  c=plate(76,256,38,220,1.5);
  paint(c,"M1 -218L9 -43L24 -8L0 33L-23 -6L-10 -39Z",
    ramp(c,0,-211,0,30,["#6743ee00","#4b66e988",cyan,"#ffc76d"]));
  paint(c,"M0 -183L4 -19L31 -5L6 1L0 31L-6 1L-32 -5L-5 -19Z",ivory);
  paint(c,"M0 -51L8 -6L0 17L-8 -6Z",ice[2]);
  paint(c,"M0 -27L4 -5L0 8L-5 -5Z",ivory);
  fallingStar=c.canvas;
  // Faceted obsidian cliffs split along the golden fault. Their shared
  // baseline keeps the roots planted as each shard rises and recedes.
  c=plate(62,119,30,112);
  c.shadowColor="#ff7629";c.shadowBlur=7;
  paint(c,"M-25 1L-19 -41L1 -103L15 -81L22 -27L15 1Z",
    ramp(c,-20,0,17,-91,["#ff842a","#a43a40","#47163f","#421745"]),amber[4],1.7);
  paint(c,"M-23 -4L-19 -41L1 -103L-6 -44L-10 -20Z M9 -44L15 -81L21 -27L17 -8Z",amber[1]);
  paint(c,"M-22 -26L-7 -47L1 -99L-2 -49L10 -37L14 -57L16 -31L5 -36L-1 -13L1 -34L-6 -42Z",amber[2]);
  paint(c,"M-21 -28L-7 -47L1 -103L-5 -46Z M-8 -17L9 -25L18 -16L8 -19Z M1 -103L16 -82L13 -61L11 -80Z",ivory);
  paint(c,"M-25 2L-15 -10L2 -19L-6 -10L19 -15L15 -7L30 -9L20 3Z",amber[4]);
  basalt=c.canvas;
}

function halo(c,i,x,y,size){
  const img=cores[i];
  if(!img)return;
  c.drawImage(img,x-size,y-size,2*size,2*size);
}
export function star(c,x,y,r,h,col){
  c.fillStyle=col;c.beginPath();
  c.moveTo(x,y-h);c.lineTo(x+.15*r,y-.15*h);c.lineTo(x+r,y);
  c.lineTo(x+.15*r,y+.15*h);c.lineTo(x,y+h);
  c.lineTo(x-.15*r,y+.15*h);c.lineTo(x-r,y);
  c.lineTo(x-.15*r,y-.15*h);c.fill();
}
function fairy(c,x,y,r,t){
  c.save();c.translate(x,y);c.rotate(-.42+.45*sin(t));
  c.scale(r*(.66+.34*sin(t*3)),r);
  c.drawImage(wing,-2,-33,40,66);c.scale(-1,1);
  c.drawImage(wing,-2,-33,40,66);star(c,0,1,4,16,pearl);c.restore();
}

// Scratch strips are reused across all weapon effects and render passes.
// The outside edge, enamel inlay and thin gold fillet share one set of normals.
const N=42,X=new Float32Array(N+1),Y=new Float32Array(N+1),
      DX=new Float32Array(N+1),DY=new Float32Array(N+1);
function strip(c,outer,inner,col,opacity,from=0,to=N){
  c.globalAlpha=opacity;c.fillStyle=col;c.beginPath();
  for(let i=from;i<=to;i++)c.lineTo(X[i]+DX[i]*outer,Y[i]+DY[i]*outer);
  for(let i=to;i>=from;i--){
    const f=outer+(inner-outer)*min(1,(to-i)/4,(i-from)/5);
    c.lineTo(X[i]+DX[i]*f,Y[i]+DY[i]*f);
  }
  c.fill();
}

function enamel(c,w,opacity,lite,front=false){
  const p=ink[w],a=opacity*(lite?.73:1);
  if(!front){
    strip(c,1,-1.45,p[1],a*.28);
    strip(c,.69,-.99,p[0],a*.86);
    strip(c,.54,-.63,p[1],a);
    strip(c,.52,.03,p[2],a);
    if(!lite){
      strip(c,-.17,-.55,p[2],a*.63,14,N-3);
      strip(c,-.69,-.76,p[4],a*.96,5,N-4);
      strip(c,.87,.95,p[4],a*.78,8,N-1);
    }
  }
  strip(c,.41,.09,p[3],a,front?13:0,N);
  if(!lite){
    strip(c,-1.13,-1.26,p[4],a*.88,3,N-7);
    c.globalCompositeOperation="lighter";
    strip(c,.54,-.04,p[2],a*.21,18,N);
    c.globalAlpha=a*.77;
    halo(c,w,X[32],Y[32],31);
    c.globalCompositeOperation="source-over";
    star(c,X[32],Y[32],7,13,p[3]);
  }
  c.globalAlpha=opacity;
}

// Signature curves of a crossed twin cut, a scabbard draw and a broad cleave.
function crescent(c,v,u,s,lite,front){
  const w=v.weapon,heavy=w===6,dual=w===1,echo=v.pulse===-1;
  const finish=v.beat===4,spin=dual&&v.pulse>0;
  const a=c.globalAlpha,reverse=((v.beat+Number(echo)+v.pulse*(spin?1:0))&1)?-1:1;
  const radius=(heavy?180:dual?122:168)*v.size*(.84+.17*s);
  const width=(heavy?29:dual?14:9)*(1+.035*v.rank)*(1-.54*u)*v.size;
  const end=(spin?2.7:heavy?1.83:1.32)*s-.23;
  const sweep=(spin?4.25:heavy?3.23:dual?2.65:2.21)*(.56+.44*s)*(1-u*u*.48);
  c.scale(1,reverse*(spin?.57:heavy?.89:dual?echo?.98:.78:.69));
  for(let i=0;i<=N;i++){
    const f=i/N,ang=end-sweep*(1-f),nx=cos(ang),ny=sin(ang);
    const r=radius*(.71+.29*f+.059*sin(f*PI));
    const w=width*sin(PI*f)*(.45+f);
    X[i]=nx*r;Y[i]=ny*r;DX[i]=nx*w;DY[i]=ny*w;
  }
  enamel(c,w,a*(front?.58:1),lite,front);
  if(lite||front)return;
  if(heavy){
    for(let j=0;j<13;j++){
      const i=(j*11)%30+7;
      const dx=DX[i],dy=DY[i],q=-1.5+j%5*.69+s;
      c.fillStyle=j%3?amber[2]:ivory;
      c.beginPath();c.moveTo(X[i]+dx*q,Y[i]+dy*q);
      c.lineTo(X[i]+dx*(q+.36)-dy*.24,Y[i]+dy*(q+.36)+dx*.24);
      c.lineTo(X[i]+dx*q-dy*.81,Y[i]+dy*q+dx*.81);c.fill();
    }
  }else if(dual){
    for(let j=0;j<(spin||finish?3:1);j++){
      const i=9+j*10;
      fairy(c,X[i]+sin(j+v.pulse)*36*s,Y[i]-36*u,.24+.16*sin(PI*u),j*13+u*3.7);
    }
  }else{
    c.globalAlpha=a*.85;
    strip(c,-1.8,-2.07,ice[4],a*.66,7,38);
    for(let i=5;i<=34;i+=7)star(c,X[i]-10,Y[i]-24*u,4,8,ivory);
  }
}

function spiral(c,v,u,s,lite,front){
  const special=v.pulse>0,dist=v.size*(193+69*s),a=c.globalAlpha;
  const coil=(special?33:20)*(1-.56*u);
  for(let i=0;i<=N;i++){
    const f=i/N;
    X[i]=28+(dist-28)*f;Y[i]=0;
    DX[i]=0;DY[i]=(special?21:13)*min(f*1.7,(1-f)*4)*(1-u*.69);
  }
  if(!front)enamel(c,2,a,lite);
  if(lite)return;
  // Handedness switches as each turn rolls behind the shaft. Only the
  // near ribbon crosses the spear and the far ribbon carries the dragon.
  for(let i=0;i<=N;i++){
    const f=i/N,theta=f*8.7-u*4.8;
    Y[i]=sin(PI*f)*coil*cos(theta)*(front?1:-1)*(front?.85:1.2);
    DY[i]=sin(PI*f)*(.64+abs(sin(theta)))*(special?2.43:1.81);
  }
  strip(c,1.7,-1.7,jade[0],a*.46);
  strip(c,1,-1,front?jade[4]:jade[2],a);
  strip(c,.44,-.07,ivory,a);
  if(!front){
    if(special||v.beat===4){
      const z=special?1:.68;
      c.drawImage(dragon,dist-153*z,-60*z,174*z,110*z);
    }
    for(let i=1;i<7;i++){
      const j=5*i+4;
      star(c,X[j],Y[j]+15*sin(i*13)*u,3+i%4,4,j%2?ivory:cyan);
    }
  }
}

function unsheathe(c,v,u,s,lite,front){
  const a=c.globalAlpha,echo=v.pulse===2;
  const dist=320*v.size*(.79+.21*s),x=dist*(.24+s*.65);
  c.scale(1,echo?-1:1);
  for(let i=0;i<=N;i++){
    const f=i/N;
    X[i]=18+f*(dist-18);
    Y[i]=sin(PI*f)*(18-24*s)-(f-.5)*(echo?41:15);
    DX[i]=0;DY[i]=(11+3*v.tier)*(1-.72*u)*sin(PI*f);
  }
  enamel(c,5,a*(front?.34:1),lite,front);
  if(front||lite)return;
  c.save();c.translate(x,0);c.rotate(-.34+.48*s);
  const r=(echo?28:43)*(1+.12*v.tier)*(.54+.46*sin(PI*u));
  c.drawImage(moon,-r,-r,2*r,2*r);
  star(c,0,0,13,r*.91,v.precise?pearl:ivory);
  c.restore();
  for(let j=0;j<12;j++){
    const rad=14+37*s,px=(j/12+.05)*dist,py=sin(j*7.1+u)*rad;
    star(c,px,py,1+j%4,3+j%5,j%2?cyan:v.precise?pearl:ice[4]);
  }
}
function orrery(c,v,u,s,lite){
  const a=c.globalAlpha,r=(v.pulse?113:44)*(.58+.42*s)*v.size;
  c.scale(1,v.pulse?.56:.92);c.rotate(s*.87);
  const n=lite?3:6;
  c.strokeStyle=violet[4];c.lineWidth=1.7;
  c.beginPath();
  for(let i=0;i<=n;i++){
    const angle=tau*i/n;
    c.lineTo(cos(angle)*r,sin(angle)*r);
  }
  c.globalAlpha=a*.46;c.stroke();c.globalAlpha=a;
  for(let i=0;i<n;i++){
    const b=tau*i/n,x=cos(b)*r,y=sin(b)*r;
    if(!lite){
      halo(c,3,x,y,22);
      if(v.pulse&&i%2===0){
        const h=(63+22*sin(v.pulse*3+i*2))*sin(PI*u);
        c.save();c.translate(x,y);c.rotate(-s*.87);c.scale(1,1/.56);
        star(c,0,-.58*h,5,h*.67,violet[1]);
        star(c,0,-.61*h,2,h*.58,violet[4]);
        star(c,0,-1.15*h,8,11,ivory);c.restore();
      }
    }
    star(c,x,y,9,13,violet[3]);star(c,x,y,4,8,violet[2]);
  }
}

// Only the two narrow foreground strokes and sparks cross the characters.
// Area spells share the cast anchor with the simulation.
export function weaponTrail(c,v,u,lite,front){
  const s=1-(1-u)**3,w=v.weapon;
  c.save();
  c.translate(v.x,v.y-(v.kind===3&&v.pulse?0:53));
  c.globalAlpha=(1-u*u)*(lite?.79:.96);
  if(v.kind===3){
    if(!v.pulse){
      c.rotate(v.angle);c.translate(62,0);
    }
    c.save();orrery(c,v,u,s,lite);c.restore();
    if(v.pulse&&!lite){
      const r=204-69*u;
      c.translate(0,-27);c.rotate(.38*cos((v.pulse-1)*1.94));
      c.globalAlpha*=1-u;
      c.drawImage(fallingStar,-21,-r,42,r+33);
      halo(c,3,0,-13,68);
    }
  }else{
    c.rotate(v.angle);
    if(w===2)spiral(c,v,u,s,lite,front);
    else if(v.kind===10)unsheathe(c,v,u,s,lite,front);
    else crescent(c,v,u,s,lite,front);
  }
  c.restore();
}
export function raiseFault(c,v,u,lite){
  if(lite||!basalt)return;
  const charged=v.tier>0;
  const count=charged?7:v.pulse===2?10:6;
  const surge=sin(PI*min(1,u*1.18));
  for(let i=0;i<count;i++){
    const a=charged?v.angle+1.39*(i/3-1):i*tau/count+v.pulse*1.1;
    const t=min(1,max(0,(u-.026*(i%3))*1.24));
    if(!t||t>=1)continue;
    const r=(154+26*cos(i*2.4))*v.size,x=r*cos(a),y=r*sin(a)*.59;
    const k=sin(PI*t)**.73*(.67+.29*cos(i*1.33))*(charged?1.2:1);
    c.save();c.translate(x,y);
    halo(c,6,0,-6,48*surge);
    c.rotate(.51*cos(a));
    c.drawImage(basalt,-18*k,-92*k,38*k,98*k);
    star(c,0,-95*k,4,11,v.precise?ivory:amber[4]);c.restore();
  }
}

export function castLight(c,b,lite){
  if(lite)return;
  const t=b.age;
  c.save();c.translate(b.x,b.y-47);
  if(b.weapon===3){
    // Each star traces a curved descent ending exactly on its damage beat.
    const f=(t-.43*b.index)/.16;
    if(f>=0&&f<1&&b.index<4){
      const x=cos(b.index*1.94)*115*(1-f),y=-234*(1-f*f)+35;
      c.translate(x,y);c.rotate(.38*cos(b.index*1.94));
      halo(c,3,0,0,44);c.drawImage(fallingStar,-26,-164,52,186);
    }
  }else if(b.weapon===2&&b.index===0){
    c.rotate(Math.atan2(b.dy,b.dx));
    const f=min(1,t/.188);
    halo(c,2,95,0,24+20*f);
    for(let j=0;j<6;j++){
      const x=111+j*20*(1-f),y=sin(j*1.68)*(1-f)*38;
      star(c,x,y,9,4,j%2?jade[4]:ivory);
    }
  }else if(b.weapon===1){
    for(let j=0;j<3;j++){
      const f=j*tau/3+t*7.4;
      fairy(c,125*cos(f),68*sin(f),.44,t*8+j);
    }
  }else if(b.weapon===5&&!b.index){
    c.rotate(Math.atan2(b.dy,b.dx));
    const f=min(1,t/.205);
    c.drawImage(moon,36+18*f,-36,72,72);
    star(c,75,0,9+33*f,9+5*f,b.counter?pearl:ivory);
  }else if(b.weapon===6&&!b.index){
    const f=min(1,t/.419);
    for(let j=0;j<10;j++){
      const a=t*2+j*tau/10;
      const x=cos(a)*(100+60*f),y=sin(a)*64+36-f*55;
      halo(c,6,x,y,17);star(c,x,y,4,6+12*f,amber[4]);
    }
  }
  c.restore();
}

export function chargeLight(c,p,t,lite){
  const w=p.ars.weapon>=4?p.ars.weapon+1:6;
  const f=min(1,p.charge/1.2),ready=p.charge>=1.2&&p.charge<=1.36;
  const tone=ready?pearl:ink[w][2];
  c.save();c.translate(p.x,p.y-42);
  if(!lite)for(let j=0;j<8;j++){
    const t0=t*(w===5?1.7:1.1)+j*tau/8;
    const radius=57+31*f+sin(j*13)*13;
    const x=radius*cos(t0),y=31*sin(t0)-f*(30+24*cos(j*13))+24;
    c.globalAlpha=.52+.29*sin(t*9+j);
    halo(c,w,x,y,20);
    star(c,x,y,3.8,5+7*f,tone);
  }
  c.globalAlpha=.9;
  const span=35+17*f;
  for(let j=0;j<3;j++){
    const x=(j-1)*15;
    star(c,x,67,j<p.chargeTier?6:3,j<p.chargeTier?9:4,j<p.chargeTier?tone:"#e0e9ecaf");
  }
  if(ready){
    c.globalAlpha=lite?.49:.9;
    star(c,0,67,span+9,3,ivory);
    if(!lite)halo(c,6,0,67,22);
  }
  c.restore();
}

export function paintTail(c,b){
  if(b.samples<2)return;
  const keep=b.life>0?1:b.tail/.091;
  c.save();c.lineJoin=c.lineCap="round";
  for(let j=0;j<3;j++){
    c.beginPath();
    for(let k=b.samples-1;k>=0;k--){
      const i=(b.head+11-k)%12*2,br=k*.6;
      c.lineTo(b.trail[i]+b.dy*br*(j-1),b.trail[i+1]-b.dx*br*(j-1));
    }
    c.strokeStyle=j===0?"#692ca5":j===1?ivory:cyan;
    c.lineWidth=j===0?6:j===1?2:1.15;
    c.globalAlpha=(j?.77:.49)*keep;c.stroke();
  }
  const k=(b.head+12-min(6,b.samples))%12*2;
  star(c,b.trail[k],b.trail[k+1],4,7,violet[4]);
  c.restore();
}

export function strikeAccent(c,i,t,r){
  const w=i>=4?i+1:i,p=ink[w];
  if(!p)return;
  c.save();
  c.globalCompositeOperation="source-over";
  const h=r*.57;
  if(w===1){
    c.rotate(.72);
    star(c,0,0,h,h*.1,p[4]);star(c,0,0,h*.1,h,p[2]);
    star(c,0,0,h*.62,h*.17,p[3]);star(c,0,0,h*.17,h*.7,p[3]);
  }else if(w===2||w===5){
    c.rotate(w===5?-.2:.08);
    star(c,0,0,h*1.5,h*.21,p[2]);star(c,0,0,h*.1,h*.51,p[4]);
    star(c,0,0,h*1.25,h*.07,p[3]);
  }else {
    c.rotate(.45+t);
    star(c,0,0,h,h,p[1]);star(c,0,0,h*.62,h*.62,p[3]);
    c.rotate(-.44);star(c,0,0,h*.21,h*.89,p[2]);star(c,0,0,h*.61,h*.12,p[3]);
  }
  c.restore();
}

export function starfall(c,t,q,size,lite){
  if(!fallingStar)return;
  const n=lite?3:7;
  for(let j=0;j<n;j++){
    const a=(j*.618+.13)*tau;
    const dist=(j%2===0?.34:.46)*size;
    const fall=min(1,max(0,(t-(j%4)*.05)*4.9));
    if(!fall)continue;
    const x=dist*cos(a),y=dist*sin(a)*.54;
    c.save();c.translate(x,y+47);
    c.globalAlpha=(1-t*t)*(lite?.42:.85);
    if(fall<1){
      c.rotate(.29);c.translate(0,-(1-fall)*211);
      c.drawImage(fallingStar,-18,-141,36,168);
    }else{
      const r=19+27*q;
      halo(c,0,0,0,r);star(c,0,0,r*.6,r*.81,ivory);
      if(!lite){
        c.strokeStyle=cyan;c.lineWidth=1.5;c.beginPath();
        c.ellipse(0,0,r,r*.31,0,0,tau);c.stroke();
      }
    }
    c.restore();
  }
}
