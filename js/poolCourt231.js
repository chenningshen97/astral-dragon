// The moon court uses the panel's 1000 × 800 coordinates. Draw each actor
// once. Only its transparent paint layer is sampled for the reflection.
const {sin,cos,PI,min,max}=Math,TAU=2*PI;
function tile(w,h){
 const e=document.createElement("canvas");
 e.width=w;e.height=h;
 return e.getContext("2d");
}

function feather(){
 const c=tile(64,40);
 const g=c.createLinearGradient(12,36,42,1);
 g.addColorStop(0,"#e3c0b2");g.addColorStop(.35,"#fff7de");
 g.addColorStop(.72,"#fffaff");g.addColorStop(1,"#a9d5ff");
 c.fillStyle=g;c.beginPath();c.moveTo(2,27);
 c.bezierCurveTo(17,29,36,-9,62,10);c.quadraticCurveTo(59,16,53,18);
 c.quadraticCurveTo(58,18,60,21);c.bezierCurveTo(49,42,22,38,2,27);
 c.fill();c.beginPath();c.moveTo(2,27);c.quadraticCurveTo(25,31,47,15);
 c.lineWidth=1.5;c.strokeStyle="#cbbede";c.stroke();
 return c.canvas;
}

function stamp(){
 const c=tile(432,96);
 c.scale(1,96/432);
 const g=c.createRadialGradient(216,216,0,216,216,216);
 g.addColorStop(0,"#061330ec");g.addColorStop(.36,"#081234bb");
 g.addColorStop(.74,"#0b214d60");g.addColorStop(1,"#10265800");
 c.fillStyle=g;c.fillRect(0,0,432,432);
 return c.canvas;
}

function flicker(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x+.6,y-.7,x+r*.71,y);
 c.quadraticCurveTo(x+.6,y+.7,x,y+r);
 c.quadraticCurveTo(x-.6,y+.7,x-r*.71,y);
 c.quadraticCurveTo(x-.6,y-.7,x,y-r);c.fill();
}

// Broken arcs alternate with small reflected highlights. They spread on
// the water rather than rotating around the sprite like a targeting reticle.
function ripple(c,x,y,r,power,col,t){
 const depth=.165*r;
 for(let j=0;j<4;j++){
  const a=j*PI*.5+.31+.13*sin(j+t);
  c.globalAlpha=power*(j<2?.85:.43);
  c.strokeStyle=col;c.lineWidth=2.4;c.beginPath();
  c.ellipse(x,y,r,depth,0,a,a+.9+.17*cos(t+j));c.stroke();
  c.globalAlpha*=.84;c.strokeStyle="#fffbe3";c.lineWidth=1.5;c.beginPath();
  c.ellipse(x,y+3,r,depth,0,a+.28,a+.62);c.stroke();
 }
}

function drift(c,petal,t,col){
 for(let j=0;j<11;j++){
  const p=(j*.618+t*(.08+.008*(j%4)))%1;
  const x=500+(j%2?1:-1)*(265+147*cos(j*7.3)+58*sin(9*p+j));
  const y=69+628*p;
  c.save();c.translate(x,y);c.rotate(j+sin(7*p+j)*1.22);
  c.scale(1,.65+.35*cos(p*PI*6+j));c.globalAlpha=.9*sin(p*PI);
  const r=7+.9*(j%6);
  c.drawImage(petal,-r,-.63*r,r*2,1.26*r);c.restore();
 }
 for(let j=0;j<15;j++){
  const p=(j*.77+t*.23)%1;
  c.globalAlpha=.88*sin(p*PI);
  c.fillStyle=j%3?"#ffedc0":col;
  flicker(c,500+388*sin(17*j)+19*cos(t+j),583+(j*211)%153-36*p,2+(j%6)*sin(PI*p));
 }
}

// Sample just the relevant part of the mirrored pose. The depth-dependent
// phase, displacement and opacity soften the reflected face towards the edge.
function reflect(c,image,t,water,lite){
 c.save();c.translate(0,water);c.scale(1,-1);
 const height=800-water,step=lite?32:7;
 for(let a=0;a<height;a+=step){
  const p=a/height,h=min(step,height-a);
  const dx=lite?0:(1+5*p)*(sin(t*2.6+a*.21)+.42*cos(t*4.2+a*.39));
  c.globalAlpha=(lite?.21:.43)*(1-p)*(1-p*.43);
  c.drawImage(image,0,water-(a+h)*2.4,1000,h*2.4,dx,-a-h,1000,h);
 }
 c.restore();
}

export class PoolCourt231 {
 constructor(){
  this.actor=tile(1000,800);
  this.petal=feather();this.shadow=stamp();this.touch=-5;
 }
 begin(){
  this.actor.clearRect(0,0,1000,800);
  return this.actor;
 }
 compose(c,t,x,w,lift,col,lite,care=false){
  const y=care?625:634,age=t-this.touch;
  c.save();
  if(!lite)drift(c,this.petal,t,col);
  reflect(c,this.actor.canvas,t,y,lite);
  c.globalAlpha=care?.45:.83-.28*lift;
  const r=w*(care?.565:.44+.071*lift);
  c.drawImage(this.shadow,x-r,y-r*.21,2*r,.42*r);
  if(!lite){
   const p=(t*.37)%1;
   ripple(c,x,y,w*(.22+.38*p),sin(PI*p)*.49,col,t);
  }
  if(age>=0&&age<1.32){
   const p=age/1.32;
   ripple(c,x,y,58+297*p*(2-p),sin(PI*p)*(lite?.4:1),col,t);
   if(!lite&&p>.17)ripple(c,x,y,35+251*p,.62*sin((p-.17)*PI/.83),"#d5f8ff",t+.3);
  }
  c.globalAlpha=1;c.drawImage(this.actor.canvas,0,0);
  c.restore();
 }
}
