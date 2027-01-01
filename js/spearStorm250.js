// The spear has its own electrical ink. All coordinates are local to the
// original contact. Stop time in combat and even the fine filaments hold.
import {ease, windowed, glow, glint, stroke, ray, gold, white} from "./flowInk241.js";
const {sin,cos,abs,min,max,PI,hypot,sqrt}=Math;
const noise=new Float32Array(512);
for(let i=0,state=7919;i<noise.length;i++){
 state=(Math.imul(state,1664525)+1013904223)>>>0;
 noise[i]=state/2147483648-1;
}
const grain=i=>noise[i&511];

// Tension between two fixed ends. A broad kink carries most of the current,
// small irregularities barely move. All layers share the same centre line.
export function spearArc(c,x,y,tx,ty,seed,age,width,lite=false,bow=0,amber=false){
 const dx=tx-x,dy=ty-y,len=hypot(dx,dy);
 if(len<2||width<=0)return;
 const n=lite?6:min(38,8+(len/8|0));
 const shift=sin(age*27+seed)*.35,jag=min(10,len*.069);
 const k=seed*43|0;
 c.beginPath();c.moveTo(x,y);
 for(let i=1;i<n;i++){
  const v=i/n,p=k+11*i;
  const h=sin(PI*v)*(bow+jag*(sin(v*10+seed)*.75+grain(p)+shift*grain(p+4)));
  const t=v+grain(p+7)*.45/n;
  const px=x+dx*t-dy*h/len,py=y+dy*t+dx*h/len;
  c.lineTo(px,py);
  if(!lite&&i%11===5){
   const side=grain(p+8)<0?-1:1;
   c.lineTo(px-dy*.026*side,py+dx*.026*side);
   c.lineTo(px+dx*.022-dy*.02*side,py+dy*.022+dx*.02*side);
   c.lineTo(px+dx*.075-dy*.074*side,py+dy*.075+dx*.074*side);
   c.moveTo(px,py);
  }
 }
 c.lineTo(tx,ty);
 if(!lite){
  stroke(c,amber?"#b849283e":"#1348b03b",width*5.4);
  stroke(c,amber?"#ffad407a":"#119ce77a",width*3.2);
 }
 stroke(c,amber?"#ffd16b":"#58faff",width*1.88);
 stroke(c,white,width);
}

// Scratch for a single discharge. Lower knots are more closely spaced:
// at combat zoom most of the detail belongs in the lowest 400 world units.
const X=new Float32Array(65),Y=new Float32Array(65),W=new Float32Array(65);
function channel(seed,u,n,stride){
 const side=grain(seed)>0?1:-1,phase=grain(seed+21)*2;
 X[0]=Y[0]=0;W[0]=1.42;
 for(let i=stride;i<=n;i+=stride){
  const v=i/n,j=seed+i*19,z=1090*v*(.48+.52*v);
  const bend=sin(z*.02+phase)+.4*cos(z*.041+phase);
  const fine=grain(j)*8+grain(j+7)*sin(u*15+phase)*2.6;
  X[i]=min(1,z/96)*(bend*15+fine+side*29)+side*z*.045+fine*.3;
  Y[i]=i===n?-1090:-z+grain(j+31)*(5+v*5);
  W[i]=(1+.51*grain(j+17))*(.99-.48*v+.45*(1-ease(z,0,123)));
 }
}
// Solid shards of colour inside the soft corona. Changing width at every
// turn keeps the shaft sharp instead of making it read as a light tube.
function facet(c,n,w,tint){
 c.beginPath();c.moveTo(0,0);
 for(let i=1;i<n;i++)c.lineTo(X[i]-W[i]*w,Y[i]);
 for(let i=n-1;i>0;i--)c.lineTo(X[i]+W[i]*w,Y[i]);
 c.closePath();c.fillStyle=tint;c.fill();
}

// Wind-bent streamers. The outside edge stays glassy while the inside
// frays into fine leaders. The tips taper off along the direction of travel.
const branchX=new Float32Array(19),branchY=new Float32Array(19);
function streamers(c,seed,u,big,pulse,lite){
 const dx=branchX,dy=branchY;
 const a=c.globalAlpha,reach=.55+.45*ease(u,0,.2);
 for(let j=0;j<(lite?2:big?6:3);j++){
  const k=seed+29*j,i=9+j*5+(grain(k+3)*3|0);
  const dir=((j+seed)&1)?1:-1;
  const r=reach*(big?158:98)*(.76+.32*grain(k));
  const fall=min(-Y[i]-10,r*(1.17+.45*grain(k+11)));
  const x=X[i],y=Y[i],warm=j%3===1;
  const swing=.26+.61*grain(k+15),warp=.28*grain(k+71)+.06*sin(u*11+j);
  const weight=(big?2.33:1.46)*(.74+.26*pulse);
  c.globalAlpha=a*(.65+.35*pulse);
  c.beginPath();c.moveTo(x,y);
  for(let b=0;b<=18;b+=lite?3:1){
   const v=b/18,m=k+37*b,fan=v*(1-v);
   const h=fan*(warp*sin(8*v)+grain(m)*.239);
   dx[b]=x+dir*r*(v+fan*swing+h);
   dy[b]=y+fall*(v-fan*swing-h+fan*grain(m+5)*.33);
   c.lineTo(dx[b],dy[b]);
   if(b===6||b===12){
    const d=dir*r*(b===6?1:-1);
    c.lineTo(dx[b]+.09*d,dy[b]+5);
    c.lineTo(dx[b]+.16*d,dy[b]+2);
    c.lineTo(dx[b]+.27*d,dy[b]+fall*.23);c.moveTo(dx[b],dy[b]);
   }
  }
  if(lite){
   stroke(c,warm?"#cd775394":"#0062d997",weight*2.2);
   stroke(c,warm?"#ffe494":"#89ffff",weight*1.21);
   stroke(c,white,.75);
   continue;
  }
  stroke(c,"#203ce44a",weight*2.62);
  stroke(c,warm?"#ffe58e":"#7dfdff",.81);
  for(let layer=0;layer<2;layer++){
   c.beginPath();c.moveTo(x,y);
   const w=weight*(layer?.5:1);
   for(let b=1;b<=18;b++)c.lineTo(dx[b]+dir*w*(1-b/18),dy[b]-w*(1-b/18));
   for(let b=17;b>0;b--){
    const width=w*(1-b/18)*(1.3+.72*grain(k+b));
    c.lineTo(dx[b]-dir*width,dy[b]+width);
   }
   c.closePath();c.fillStyle=layer?white:warm?"#ffbd4f":"#25cffd";c.fill();
  }
  if(big){
   // A thin sweep following the branch, like the gold trim on the spear.
   c.beginPath();c.moveTo(x,y);
   const cx=x+r*dir*(.49+swing*.3),cy=y+fall*(.42-swing*.54);
   c.quadraticCurveTo(cx,cy-5,dx[15],dy[15]);
   c.quadraticCurveTo(cx-6*dir,cy+3,x,y);
   c.fillStyle=warm?"#ffdc7ce0":"#70fbffac";c.fill();
   glow(c,warm?8:4,dx[10],dy[10],r*.31,.62);
   glint(c,dx[15],dy[15],(4+grain(k)*2)*pulse,white);
  }
 }
 c.globalAlpha=a;
}

// Tiny charged splinters peel away from the core. Each one starts at an
// actual knot, which makes the light feel connected even on a long pause.
function splinters(c,seed,u,pulse){
 const a=c.globalAlpha;
 for(let i=0;i<32;i++){
  const j=seed+17*i,b=4+i;
  const t=(u*1.41+.5+.5*grain(j))%1,side=i%2?1:-1;
  const x=X[b]+side*(13+76*t*(.65+.52*grain(j+6)));
  const y=Y[b]+t*(41+94*grain(j+5));
  c.globalAlpha=a*windowed(t,.02,.2,.51,1);
  const w=1.51+1.56*grain(j+10)**2;
  c.beginPath();c.moveTo(x,y);
  c.lineTo(x+side*w,y-w);c.lineTo(x+side*6,y-w*(3+4*pulse));c.closePath();
  c.fillStyle=i%3===0?gold:white;c.fill();
  if(i%5===1)glint(c,x,y,5,white);
 }
 c.globalAlpha=a;
}

function sky(c,seed,u,big,lite,pulse,crowded){
 // Anchor every quality level to the same knots. Resampling noise on a
 // shorter grid made a live bolt jump sideways when a new contact landed.
 const n=64,a=c.globalAlpha,stride=crowded?4:1;
 channel(seed,u,n,stride);
 const live=1-ease(u,big?.32:.17,big?.74:.46);
 const power=live*(.52+.48*pulse);
 const w=(big?6.35:3.41)*(.53+.47*pulse)*(.6+.4*live);
 c.globalAlpha=a*power;
 if(!crowded){
  streamers(c,seed,u,big,pulse,lite);
  if(big&&!lite)splinters(c,seed,u,pulse);
  for(let i=3;i<36;i+=lite?15:5)glow(c,i%2?4:2,X[i],Y[i],w*(big?14:16),.49,1.58);
 }
 c.beginPath();c.moveTo(0,0);
 for(let i=stride;i<=n;i+=stride)c.lineTo(X[i],Y[i]);
 if(!lite){
  stroke(c,"#0037db22",w*5.5);
  stroke(c,"#0871f64a",w*3.5);
  facet(c,n,w*2.04,"#038cff77");
  facet(c,n,w*1.48,"#0ed6e3cc");
  facet(c,n,w*1.04,"#2cefff");
  facet(c,n,w*.58,"#f4ffff");
  if(big){
   // A narrow return glints along one edge of the main channel.
   c.beginPath();
   for(let i=1;i<37;i++){
    const z=X[i]+(7+7*grain(seed+i))*sin(i*.31+u*13);
    if(i%9===1)c.moveTo(z,Y[i]);else c.lineTo(z,Y[i]);
   }
   stroke(c,"#ffea95",1.25);
  }
 }else{
  if(!crowded)stroke(c,"#167cf049",w*5.2);
  stroke(c,"#0d5599bc",w*2.87);stroke(c,"#38ecfd",w*2.09);stroke(c,white,w*.99);
 }
 c.globalAlpha=a;
}

// A split in the clouds, with two flaring, torn edges. Only the first
// impact opens it. The second discharge travels down the same channel.
function breach(c,seed,u,pulse){
 const a=c.globalAlpha,open=.38+.62*ease(u,0,.23);
 c.save();c.translate(X[23],Y[23]);c.rotate(.13*grain(seed+1));
 c.globalAlpha=a*(1-ease(u,.21,.61));
 glow(c,0,0,0,179*open,.68,.38);
 for(let d=-1;d<=1;d+=2){
  c.save();c.scale(d,1);
  const len=(143+48*grain(seed+d))*open;
  const dy=-23+29*grain(seed+d+19);
  // Broken whiskers on either side of the incision, with a foil edge.
  spearArc(c,0,0,len,dy,seed+d,u,1.3,false,13);
  c.beginPath();c.moveTo(0,-5);
  c.quadraticCurveTo(len*.57,16,len*1.13,dy-18);
  c.quadraticCurveTo(len*.53,21,0,4);
  c.fillStyle="#5cfff6aa";c.fill();
  ray(c,4,0,0,PI-.067,len*1.21,12);
  ray(c,8,0,0,PI+.012,len*.57,4);
  glow(c,4,len*.55,dy*.6,len*.54,.45,.26);
  glint(c,len*.74,dy*.45,5*pulse,gold);
  c.restore();
 }
 glow(c,4,0,0,73,.61+pulse*.36);
 glint(c,0,0,11+12*pulse,white,2.11);
 c.restore();
}

// Ballistic gold spindles, burnt blue at the root. They drift for the
// full 340ms, outlasting the return stroke without allocating particles.
function spray(c,seed,u,big){
 const a=c.globalAlpha;
 for(let i=0;i<(big?21:8);i++){
  const k=seed+37*i;
  const t=u-.14*abs(grain(k));
  if(t<=0)continue;
  const vx=(i%2?1:-1)*(big?226:109)*(.67+.62*grain(k+5));
  const vy=(big?233:135)*(.81+.57*grain(k+11)),gravity=vy*.85;
  const x=vx*t,y=-12+t*(gravity*t-vy);
  const len=(.038+.096*(1-u))*(.8+grain(k+2)*.49);
  c.globalAlpha=a*windowed(t,0,.07,.36,.87);
  c.beginPath();c.moveTo(x,y);
  c.lineTo(x-vx*len,y-(2*gravity*t-vy)*len);
  stroke(c,i%3?"#f18d4291":"#2157df91",3.38);
  stroke(c,i%3?gold:"#84ffff",1.57);
  if(i%4===1)glint(c,x,y,6.5-4*u,white,.48);
 }
 c.globalAlpha=a;
}

function ground(c,seed,u,big,lite,pulse){
 const a=c.globalAlpha,r=(big?136:74)*(.11+.89*sqrt(u));
 const fade=1-ease(u,.27,.82);
 glow(c,4,0,-9,r+48,fade*.65,.46);
 if(!lite){
  spray(c,seed,u,big);
  c.globalAlpha=a*fade;
  // Discontinuous currents race outwards on the ground plane.
  for(let j=0;j<(big?6:3);j++){
   const theta=j*2.4+seed,len=r*(1.38+.31*grain(j+seed));
   const x=cos(theta)*len,y=sin(theta)*len*.31;
   spearArc(c,x*.11,y*.11,x,y,seed+j,u,1.12,true,6*grain(seed+j),j%3===1);
   glint(c,x,y,3+5*pulse,white);
  }
 }
 c.globalAlpha=a*fade;
 const w=(big?128:63)*(.43+.57*pulse);
 glow(c,2,0,-9,w,.74,.58);
 if(!lite){
  glint(c,0,-9,11*pulse+5,white,w/(11*pulse+5));
  glint(c,0,-9,4,gold,w*.29);
 }
 glint(c,0,-11,w*.28,white,1.53);
 c.globalAlpha=a;
}

export function spearStrike(c,e,u,lite,crowded=false){
 const big=e.n===1,seed=e.seed*31;
 // Peak at the delayed 42ms lightning hit. The dimmer echo has no
 // second damage event. Rapid O stabs get only one pulse per strike.
 const pulse=windowed(u,0,.124,.161,.36)+(big&&!lite?.63*windowed(u,.28,.38,.4,.56):0);
 if(u<(big?.74:.46)){
  sky(c,seed,u,big,lite,pulse,crowded);
  if(big&&!lite&&u<.61)breach(c,seed,u,pulse);
 }
 ground(c,seed,u,big,lite,pulse);
}
