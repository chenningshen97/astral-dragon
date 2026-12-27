import { silk } from "./silk212.js";
import { prepareRelics, spearTip, gatherJade, castComet, lotus, orbitBolt } from "./comet212.js";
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
let wing,moon,fallingStar,basalt,plume;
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
  prepareRelics(plate,paint,ramp);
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
  // Each jet rises from a different break in the fault line.
  c=plate(100,144,50,136,1.5);
  const heat=ramp(c,0,-132,0,4,["#ac265700","#ef274378","#ff5432","#ffb426","#fff48a"]);
  c.shadowBlur=9;c.shadowColor="#ff5835";
  paint(c,"M-37 0Q-17 -15 -41 -50Q-23 -42 -18 -34C-28 -93 12 -77 -5 -133Q28 -108 8 -62Q22 -68 28 -87C39 -48 15 -50 23 -18Q33 -37 45 -35Q27 -26 39 0Z",heat);
  paint(c,"M-25 -1Q-8 -18 -19 -39L-7 -30Q-16 -50 6 -91Q-6 -41 11 -24L20 -47Q13 -10 31 0Z",
    ramp(c,0,-90,0,0,["#ff802800","#ffbf58","#fffec7"]));
  paint(c,"M-12 0L-6 -13L-4 -6L2 -44L8 -16L10 -21L18 0Z M-32 -53Q-45 -65 -34 -87Q-39 -72 -32 -53",ivory);
  plume=c.canvas;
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
  const heavy=v.weapon===6,dual=v.weapon===1,echo=v.pulse===-1;
  const spin=dual&&v.pulse>0,finish=v.beat===4;
  const a=c.globalAlpha,reverse=((v.beat+Number(echo)+(spin?v.pulse:0))&1)?-1:1;
  const radius=(heavy?180:dual?122:170)*v.size*(.88+.13*s);
  const width=(heavy?32:dual?14:13)*(1+.04*v.rank)*(1-.54*u)*v.size;
  // The first katana pose lifts the point from below the guard.
  c.scale(1,v.weapon===5?-reverse:reverse);
  for(let i=0;i<=N;i++){
    const f=i/N,h=sin(PI*f),thick=width*h*(.48+f);
    if(dual&&!spin){
      // The return blade crosses the first at the target. Mirror the full
      // diagonal instead of drawing another concentric arc.
      const z=(.68+.32*s)*f+(1-f)*u*u*.52;
      X[i]=radius*(.01+1.08*z+.43*sin(z*PI));
      Y[i]=radius*(-.67+1.39*z-.09*sin(z*PI));
      const d=cos(z*PI),nx=1.39-.28*d,ny=-1.08-1.35*d;
      const normal=thick/Math.sqrt(nx*nx+ny*ny);
      DX[i]=normal*nx;DY[i]=normal*ny;
    }else if(!dual&&!heavy){
      // Long, oblique draw with a sliver of blue ink on the trailing edge.
      const z=f*(.66+.34*s)+(1-f)*u*u*.58;
      const bow=sin(z*PI),tilt=cos(z*PI);
      X[i]=radius*(.04+.85*z+.34*bow);
      Y[i]=radius*(-.58+1.15*z+.105*bow);
      const nx=1.15+.33*tilt,ny=-.85-1.07*tilt;
      const normal=thick/Math.sqrt(nx*nx+ny*ny);
      DX[i]=normal*nx;DY[i]=normal*ny;
    }else{
      const end=(spin?2.64:1.73)*s-.12;
      const arc=(spin?4.68:3.18)*(.59+.41*s)*(1-u*u*.64);
      const ang=end-arc*(1-f),nx=cos(ang),ny=sin(ang);
      const r=radius*(.63+.37*f+(spin?.09:.11)*h);
      const spread=spin?.56:.87;
      X[i]=nx*r;Y[i]=ny*r*spread;DX[i]=nx*thick;DY[i]=ny*thick*spread;
    }
  }
  if(lite){
    enamel(c,v.weapon,a*(front?.5:1),true,front);
    return;
  }
  silk(c,dual?"rose":heavy?"ember":"moon",X,Y,DX,DY,u,a*(front?.55:1),v.rank+(finish?3:1),front);
  if(front)return;
  if(dual&&!echo){
    for(let j=0;j<(spin||finish?2:1);j++){
      const i=9+j*19;
      fairy(c,X[i]+sin(j+v.pulse)*27*s,Y[i]-42*u,.23+.17*sin(PI*u),j*13+u*3.7);
    }
  }
}

function spiral(c,v,u,s,lite,front){
  const big=v.pulse>0,a=c.globalAlpha;
  if(front&&lite)return;
  const dist=v.size*(189+74*s),strength=(big?1.31:1)*(1-.65*u);
  // The point springs forward on contact. Pull the tail away from Lumi
  // as the wake fades, leaving the enamelled point in focus until the end.
  const start=31+dist*u*u*.42;
  for(let i=0;i<=N;i++){
    const f=i/N;
    X[i]=start+(dist-start)*f;Y[i]=0;
    DX[i]=0;DY[i]=strength*(13+3*f)*min(f*1.7,(1-f)*4);
  }
  if(!front)enamel(c,2,a,lite);
  if(!lite){
    const phase=(v.beat&1?1:-1),coil=26*strength;
    for(let i=0;i<=N;i++){
      const f=i/N,theta=f*9.3-u*5.72,envelope=sin(PI*f);
      Y[i]=envelope*coil*cos(theta)*(front?1:-1)*phase*(front?.92:1.4);
      DY[i]=envelope*(.41+abs(sin(theta)))*strength*(front?2.45:6.9);
    }
    strip(c,1.5,-1.5,jade[0],a*.73);
    strip(c,1.07,-1.12,front?"#ffb42c":jade[1],a);
    strip(c,.92,-.2,front?ivory:jade[2],a);
    strip(c,-.53,-.82,front?jade[4]:ivory,a);
    if(!front)strip(c,1.84,1.63,jade[4],a*.91,3,N-6);
    c.globalAlpha=a;
    // Small scales race along the coil, throwing off pearl glints.
    for(let j=0;j<(front?4:8);j++){
      const f=(j*.127+u*.39+(front?.25:0))%.97;
      const i=2+Math.floor(f*(N-2));
      const x=X[i],y=Y[i]+(j%2?1:-1)*(3+19*u);
      if(!front&&big){
        c.fillStyle=j%2?jade[4]:jade[2];
        c.beginPath();c.moveTo(x-18,y-8);c.lineTo(x+4,y);c.lineTo(x-14,y+6);
        c.lineTo(x-5,y);c.fill();
      }
      star(c,x,y,3+j%4,3+j%6,j%2?ivory:cyan);
    }
  }
  if(!front)spearTip(c,v,u,s,dist,lite,halo,star);
}

function unsheathe(c,v,u,s,lite,front){
  const a=c.globalAlpha,echo=v.pulse===2;
  const dist=320*v.size*(.87+.13*s);
  c.scale(1,echo?-1:1);
  for(let i=0;i<=N;i++){
    const f=i/N,z=f+(1-f)*u*u*.68;
    X[i]=14+z*(dist-14);
    Y[i]=sin(PI*z)*(13-22*s)-(z-.5)*(echo?59:42);
    DX[i]=0;DY[i]=(19+4*v.tier)*(1-.79*u)*sin(PI*f)*(.53+f);
  }
  if(lite){enamel(c,5,a*(front?.34:1),true,front);return;}
  silk(c,"moon",X,Y,DX,DY,u,a*(front?.44:1),2+v.tier,front);
  if(front)return;
  const cursor=16+19*s,j=cursor|0;
  const r=(echo?23:44)*(1+.12*v.tier)*(.66+.39*sin(PI*u));
  const x=X[j]+(X[j+1]-X[j])*(cursor-j),y=Y[j]+(Y[j+1]-Y[j])*(cursor-j);
  c.save();c.translate(x,y);c.rotate(-1.45+1.22*s);
  c.drawImage(moon,-r,-r,2*r,2*r);
  c.restore();
  c.globalCompositeOperation="lighter";
  c.globalAlpha=a*.65;
  halo(c,5,x,y,1.42*r);
  star(c,x,y,9,r*1.42,v.precise?pearl:ivory);
  star(c,x,y,1.59*r,7,cyan);
  c.globalCompositeOperation="source-over";
  if(v.precise)strip(c,-.86,-1.06,pearl,a*.95,3,N-2);
  // The fracture opens at the point of passage and drifts apart.
  for(let i=0;i<9;i++){
    const k=6+4*i,side=i%2?1:-1;
    const fx=X[k]-s*(12+4*(i%4)),fy=Y[k]+side*(12+s*(16+27*sin(1.8*i)**2));
    c.save();c.translate(fx,fy);c.rotate(.28*i+u*2.6);
    star(c,0,0,3,5+i%4,v.precise?pearl:i%2?cyan:ice[4]);c.restore();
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
    lotus(c,v,u,s,lite,halo,star);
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
  const charged=v.tier>0,second=v.pulse===2;
  const count=charged?7:second?11:8;
  const a=c.globalAlpha,advance=1-(1-u)**4;
  const start=charged?v.angle-1.66:v.angle+v.pulse*1.43;
  const arc=charged?3.32:tau;
  c.save();
  // Split the pressure front into interlocking sectors. Keep its center
  // open so the shock and the subsequent outer hit read separately.
  const radius=v.size*(84+134*advance);
  c.scale(1,.62);
  const parts=charged?3:5;
  for(let j=0;j<parts;j++){
    for(let i=0;i<=N;i++){
      const t=i/N,q=start+arc*(j+t)/parts;
      const k=cos(q),h=sin(q);
      const r=radius*(1+.068*sin(5*q+u*3)+.082*(t-.5));
      const width=sin(t*PI)*(17+6*cos(3*q))*(1-u)*v.size;
      X[i]=r*k;Y[i]=r*h;DX[i]=k*width;DY[i]=h*width;
    }
    strip(c,1,-1.7,amber[1],a*.72);
    strip(c,.68,-.93,amber[2],a);
    strip(c,.54,-.25,amber[4],a);
    strip(c,.46,.11,ivory,a);
    strip(c,1.82,1.96,pearl,a*.89,7,N-4);
  }
  c.restore();
  for(let i=0;i<count;i++){
    const q=start+arc*(i+.4+.21*sin(i*6.74))/count;
    const phase=sin(i*9.09+v.pulse*2.7);
    const t=min(1,max(0,(u-.063*(1+phase))*1.14));
    if(!t||t>=1)continue;
    const r=(159+32*cos(i*2.4))*v.size;
    const x=r*cos(q),y=r*sin(q)*.59;
    const k=sin(PI*t)**.74*(.68+.27*cos(i*1.33))*(charged?1.14:1);
    const flare=sin(PI*min(1,t*(1.46+.26*phase)))**.62;
    c.save();c.translate(x,y);
    const lean=.52*cos(q);
    c.rotate(lean);
    c.globalAlpha=a*.85;
    halo(c,6,0,-6,73*flare);
    const height=(89+34*phase+23*cos(i*4.86+t*4))*flare*v.size;
    const width=(31-11*phase+5*sin(i*3+t*5))*flare;
    c.save();
    c.rotate(.21*sin(t*6+4.37*i));
    c.scale(i%2?1:-1,1);
    c.drawImage(plume,-width,-height,2*width,height+3);
    if(i%3!==0){
      c.rotate(.46*phase);
      c.globalAlpha=a*.61;
      c.drawImage(plume,-width*.16,-height*.62,width*1.46,height*.62+1);
    }
    c.restore();
    if(i%3!==1){
      c.rotate(-.31*lean);
      c.globalAlpha=a;
      c.drawImage(basalt,-24*k,-93*k,50*k,99*k);
    }
    c.globalAlpha=a*min(1,k*3);
    for(let z=0;z<3;z++){
      const px=31*sin(3*i+2.82*z+1.1*t);
      const py=-t*(108+24*z)-k*(12+23*z);
      star(c,px,py,3.4*k,(12+9*cos(i+z))*k,z===1?ivory:amber[4]);
    }
    c.restore();
  }
}

export function castLight(c,b,lite){
  if(lite)return;
  const t=b.age;
  c.save();c.translate(b.x,b.y-47);
  if(b.weapon===3){
    castComet(c,b,halo,star);
  }else if(b.weapon===2&&b.index===0){
    c.rotate(Math.atan2(b.dy,b.dx));
    gatherJade(c,t,halo,star);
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
  const keep=b.life>0?1:min(1,b.tail/.091);
  const last=b.samples-1;
  c.save();
  for(let k=0;k<=last;k++){
    const i=(b.head+11-last+k)%12*2;
    const f=k/last,theta=f*6.8-b.age*27;
    const radius=(2+11*f)*keep,curve=sin(theta)*(1-f)*7;
    X[k]=b.trail[i]+curve*b.dy;Y[k]=b.trail[i+1]-curve*b.dx;
    DX[k]=b.dy*radius;DY[k]=-b.dx*radius;
  }
  // Taper both ends of the glass ribbon, keeping every sample anchored
  // to the moving bolt's actual trajectory, including a homing turn.
  strip(c,1.18,-1.18,violet[0],keep*.72,0,last);
  strip(c,.91,-.94,violet[1],keep*.9,0,last);
  strip(c,.8,-.21,violet[2],keep,0,last);
  strip(c,.47,-.09,ivory,keep,0,last);
  strip(c,-.55,-.74,cyan,keep,0,last);
  c.globalAlpha=keep;
  halo(c,3,X[last],Y[last],37);
  if(b.life>0)orbitBolt(c,b,X[last],Y[last],star);
  for(let k=1;k<=last;k+=3){
    const d=sin(k*7+b.age*29)*1.74;
    star(c,X[k]+DX[k]*d,Y[k]+DY[k]*d,4,5+k%5,k%2?ivory:violet[4]);
  }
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
