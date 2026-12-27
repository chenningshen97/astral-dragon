// Dragon dance • the articulated paper and brocade pieces are painted when
// the parade starts. The route and all visual transients share its clock.
const tau=Math.PI*2, {cos,sin}=Math;
const ink="#64142a",brass="#bc501a",cream="#fff2c2",lit="#ffdc7b";
let c, gold, silk, stone, art;
function gradient(y,h,...tones) {
  const g=c.createLinearGradient(0,y,0,h);
  tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));
  return g;
}
function glow(x,y,r,...tones) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));
  return g;
}
function plate(w,h,draw,scale=3) {
  const a=document.createElement("canvas");
  a.width=w*scale;a.height=h*scale;
  c=a.getContext("2d");
  c.scale(scale,scale);c.translate(w*.5,h*.5);
  c.lineJoin=c.lineCap="round";
  gold=gradient(-18,24,"#d5781e","#ffe68f","#fff4b0","#e9821a","#ffdb68","#fff6bf");
  silk=gradient(-26,18,"#561426","#ce0b10","#ff6622","#ed1f17","#a50715","#690524");
  stone=gradient(-6,6,"#005453","#008e62","#26dba2","#def58a");
  draw();
  return a;
}
function shape(p,col,stroke,w) {
  if(col){c.fillStyle=col;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
function path(d,col,stroke,w=1) {
  shape(new Path2D(d),col,stroke,w);
}
function oval(x,y,r,h,col,stroke,w=1) {
  const p=new Path2D();p.ellipse(x,y,r,h,0,0,tau);shape(p,col,stroke,w);
}
function jewel(x,y,k=1) {
  c.save();
  c.translate(x,y);c.scale(k,k);
  oval(0,0,6,6,gold,ink,.9);
  oval(0,0,4.5,4.5,stone,"#ac6317",.75);
  oval(-1,-2,1.7,1.3,cream);oval(2,1,1,1,cream);
  c.restore();
}
function brocade(){
  for(let i=0;i<5;i++) {
    oval(0,-3.3,2.4,3,lit,brass,.55);
    oval(0,-3.1,1.4,2,"#ff9855");
    c.rotate(tau/5);
  }
  oval(0,0,1.8,1.8,cream);
}
function scalePiece(i) {
  const flame=gradient(-32,10,"#ffde67","#ed4d16","#a0041d","#fa441f","#740523");
  path("M-16 -14 Q-21 -24 0 -27 T18 -34 Q19 -26 12 -22 Q25 -18 17 -8 L14 15 Q1 17 -13 12Z",flame,ink,1.3);
  path("M-14 -17 Q-13 -24 0 -24 T18 -33 Q16 -26 6 -25 Q-4 -20 -14 -17","#ff961a");
  path("M-10 -21 Q-5 -24 1 -24 T17 -32",null,lit,.8);
  path("M-14 -17 Q-1 -21 6 -16 L16 -9 L17 13 Q17 20 23 21 Q16 23 9 19 Q10 22 16 25 Q-6 23 -14 14 Z",gold,ink,1.1);
  path("M-15 -14 Q-2 -20 10 -10 L19 0 Q21 14 7 17 Q-1 21 -15 15Z",silk,"#8a2415",1);
  for(let n=-1;n<=1;n++) {
    c.save();c.translate(n===0?1:-3,n*10.5);c.rotate(n*.2);
    path("M-12 -6 Q2 -13 11 -4 Q16 -1 20 0 Q14 1 10 5 Q-2 11 -12 6",silk,gold,1.3);
    path("M-7 -5 Q2 -9 9 -4 Q14 0 19 0 M2 5 Q6 6 11 3",null,"#ffbf61",.7);
    if(!n && i%3===0) jewel(5,-.2,.98);
    else if(!n) {c.translate(5,0);brocade();}
    else {
      path("M-3 4 C-9 -4 2 -4 2 0 C-1 -1 -1 2 2 2 Q5 2 8 0",null,gold,.9);
      oval(-5,-3,.8,.8,lit);
    }
    c.restore();
  }
  path("M-13 15 Q-2 20 8 17 Q12 24 20 25 Q14 28 9 26 L14 30 Q4 31 -2 24 L-5 27 Q-12 23 -13 15",gradient(15,30,"#fbd688","#fff5ce","#ffd798"),"#bc401a",.9);
  path("M-12 15 Q-1 21 6 18 Q7 22 12 25 M-4 20 Q3 26 10 28",null,cream,1.1);
}
function tail(){
  // Three feathers with a longer flame in the middle.
  for (const side of [-1,1,0]) {
    c.save();c.translate(-44,0);c.scale(side?.84:1,side===-1?-1:1);
    c.rotate(side?.29:0);
    const d="M0 -6 Q22 -24 51 -18 C80 -10 87 -15 100 -27 C95 -6 87 3 70 5 Q71 8 89 8 Q69 27 17 10 Q3 9 0 -6Z";
    path(d,silk,ink,1.8);
    path("M0 -5 Q24 -18 51 -17 T99 -26 C84 -2 63 -12 50 -13 Q26 -14 0 -5",gold);
    path("M0 0 Q21 -11 44 -7 Q68 1 86 -8 Q79 0 59 1 Q63 6 81 8 Q28 15 13 1Z",gold,brass,.85);
    path("M14 -1Q36 -10 65 1 Q50 0 46 2 Q48 6 54 7 Q40 8 25 4Z",stone);
    path("M19 -1 Q27 -4 37 -2 M55 -12 Q76 -7 87 -16",null,cream,1);
    c.restore();
  }
  jewel(-23,0,1.15);
}
function pearly() {
  oval(0,0,16,16,glow(-4,-7,21,"#fffeca","#ffdc65","#fa6720","#be1325","#560e24"),cream,1);
  for(let i=0;i<5;i++) {
    path("M0 -15 Q-6 -7 -4 0 Q-4 -6 2 -9 T0 -15Z",gold,brass,.45);
    c.rotate(tau/5);
  }
  jewel(0,0,.78);
  oval(-7,-9,3,2,cream);
}
function lantern(){
  oval(0,-1,19,21,glow(-5,-8,31,"#fffec8","#ffde61","#fc8c26","#e93322","#7c1127"),ink,1.4);
  for(let i=-3;i<=3;i++){
    const d='M'+(i*2.4)+' -19 Q'+(i*9.3)+' 0 '+(i*2.4)+' 17';
    path(d,null,"#90202188",1.55);
    path(d,null,"#fff3c38c",.82);
  }
  for(let y of [-22,17]) {
    c.save();c.translate(0,y);
    path("M-11 -2 Q0 -4 11 -2 V2 Q0 5 -11 2Z",stone,brass,1.1);
    path("M-11 -2 Q0 -4 11 -2 M-11 2 Q0 5 11 2",null,lit,1);
    c.restore();
  }
  path("M-5 36 L-2 24 L2 24 L5 36 Q0 38 -5 36",silk,ink,.7);
  jewel(0,23,.54);jewel(0,-27,.62);
  oval(0,-1,11,11,"#c01421",gold,1.4);
  c.scale(1.35,1.35);brocade();
}
function blossom(){
  for(let i=0;i<5;i++){
    path("M0 0 Q-16 -12 -10 -19 Q-5 -26 0 -21 Q7 -25 10 -19 Q16 -12 0 0",gradient(-23,0,"#fff8e5","#ffbed6","#ff4772","#ac0848"),"#741e3c",1.4);
    path("M-2 -3 L-8 -15 M0 -8 L0 -14 M2 -5 L8 -17",null,"#fff6be",.85);
    oval(-6,-16,1.2,1,cream);
    c.rotate(tau/5);
  }
  jewel(0,0,1.03);
}
function corona(){
  oval(0,0,42,42,"#d5411530","#fff6cd",1.6);
  oval(0,0,40,40,null,"#dc8b33",1.2);
  for(let n=0;n<8;n++){
    path("M0 -33 L4 -41 L0 -49 L-4 -41Z",gold,brass,.8);
    path("M4 -43 Q10 -46 12 -40 T19 -42 Q25 -38 24 -34",null,"#fff7c4",1.3);
    c.rotate(tau/8);
  }
}
function plaque() {
  const d="M-160 -35 H160 Q160 -25 177 -25 V25 Q160 25 160 35 H-160 Q-160 25 -177 25 V-25 Q-160 -25 -160 -35Z";
  path(d,gradient(-30,33,"#85212b","#65132ef5","#3d1728f2"),"#592032",4);
  path(d,null,gold,2);
  for(const j of [1,-1]){
    c.save();c.scale(j,1);
    path("M77 -31 H157 Q157 -22 173 -22 V22 Q157 22 157 31 H77",null,"#de9062",1);
    path("M131 -27 H154 Q154 -19 160 -19 Q145 -13 153 -7 Q159 -4 158 -12 Q155 2 141 -3 C132 -11 149 -9 141 -17",null,"#e76849",1);
    path("M125 29 H148 Q149 22 155 19 Q135 4 131 19",null,"#e76849",1.3);
    jewel(173,0,1.1);
    c.restore();
  }
}
function spark(){
  path("M0 -9 L2 -2 L7 0 L2 2 L0 9 L-2 2 L-7 0 L-2 -2Z","#fffadd",lit,1);
}
function roundGlow() {
  oval(0,0,64,64,glow(0,0,64,"#fffb9afb","#ffd96e93","#f8642d3a","#d6291100"));
}
function arrow(){
  path("M-12 -10 Q-4 -1 -12 10 L12 0Z",gold,ink,1.5);
  path("M-4 -4 L5 0 L-4 4",null,"#b72520",1.9);
}
function sash(){
  path("M-2 0 Q-7 -6 -20 -6 Q-13 1 -17 5 L-6 6 Q-14 8 -15 16 Q-7 11 0 6 Q14 7 16 0 Q12 2 13 -4 Q6 -6 -2 0",silk,gold,.9);
  jewel(-3,2,.86);
}

const count=20;
export function prepareParade() {
  if(art || typeof document==="undefined") return art;
  art={
    segment:[0,1,2].map(i=>plate(52,70,()=>scalePiece(i))),
    tail:plate(118,96,tail),lamp:plate(48,80,lantern),
    jewel:plate(37,37,pearly),sash:plate(42,37,sash),
    flower:plate(54,54,blossom),ring:plate(104,104,corona),
    glint:plate(20,20,spark),arrow:plate(28,25,arrow),
    halo:plate(130,130,roundGlow,1),plaque:plate(374,80,plaque,2)
  };
  c=gold=silk=stone=null;
  return art;
}

function draw(g,img,x,y,w,h=w,angle=0){
  if(!angle && w>0 && h>0) {g.drawImage(img,x-w*.5,y-h*.5,w,h);return;}
  g.save();g.translate(x,y);g.rotate(angle);
  if(w<0) g.scale(-1,1);
  w=Math.abs(w);
  g.drawImage(img,-w*.5,-h*.5,w,h);g.restore();
}
function line(g,x,y,a,b,color,width){
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function shadow(g,x,y,w){
  g.beginPath();g.ellipse(x,y,w,w*.27,0,0,tau);
  g.fillStyle="#40152d55";g.fill();
}
function pole(g,x,y,x1,y1) {
  line(g,x,y,x1,y1,"#711823",4.4);
  line(g,x-.8,y,x1-.8,y1,"#efad4d",1.2);
}
const stops=[-.18,1.44,3.14,4.07,5.15,tau];
const joints=Array.from({length:count+1},()=>({x:0,y:0,bx:0,by:0,w:0}));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// Constant angular separation keeps the silk foreshortened on the sides of
// the plaza. The dorsal wave runs from the leading pole down to the last one.
function sample(b,theta,i,t,lite,moving) {
  const a=theta-i*.062, h=cos(a),z=sin(a);
  const wave=lite?0:sin(i*.39-t*4.8), side=lite?0:sin(i*.27-t*3.9);
  b.bx=755-292*z;
  b.by=517-141*h+70*h*h-(h<0?34*h*h:0);
  b.x=b.bx+19*z*wave+9*h*side;
  b.y=b.by-106-25*wave*h-5*side;
  b.w=clamp(1.05-.018*i,.65,1)+.04*z;
  b.face=h>0?1:-1;
  b.walk=lite?0:sin(i*7+t*13)*moving;
}
const lead={};
function troupe(g,assets,b,id,light,t) {
  const bx=b.bx,by=b.by,dir=b.face,y=by-3-4*Math.abs(b.walk)-(id===2?9:0),size=id===1?59:53;
  shadow(g,bx,by,21);
  // Hidden lantern-bearer poles and the rig supporting the dragon use the
  // same points. A lantern swings from the far end of a short bamboo rod.
  if(light) {
    const dx=bx-dir*25;
    pole(g,bx-dir*6,y-10,dx,y-65);
    draw(g,art.halo,dx,y-45,65);
    draw(g,art.lamp,dx,y-46,20,33,.17*sin(5*t+bx));
  } else pole(g,bx,y-18,b.x,b.y);
  const u=assets.folk.width/3;
  g.save();g.translate(bx,y);g.rotate(.085*b.walk);g.scale(dir,1);
  g.drawImage(assets.folk,u*(id%3)+2,u*Math.floor(id/3)+2,u-4,u-4,-size/2,-size,size,size);
  draw(g,art.sash,1,-10,22,19,-.16);
  g.restore();
}
function routeAngle(q) {
  if(q.finish)return tau+q.turn+.4*q.age;
  if(q.index===5) return tau+.25*Math.min(q.age,.92);
  const k=q.progress;
  // Smooth the last steps so the leader can bow while waiting for Lumi.
  return stops[q.index]+(stops[q.index+1]-stops[q.index])*k*(1.5-.5*k*k);
}
function confetti(g,t,low){
  for(let i=0;i<(low?21:66);i++) {
    const b=joints[(i*11)%count], a=(i*.4527+t*.73)%1;
    const x=b.x+sin(i*51)*a*114,y=b.y+a*a*129;
    g.save();
    g.globalAlpha*=Math.min(1,5*a,5*(1-a));
    g.translate(x,y);g.rotate(t*5+i*7);
    if(i%4===1)draw(g,art.glint,0,0,10);
    else {
      g.fillStyle=i%3===0?"#e92e21":i%3===1?"#fff5ca":"#ffd254";
      g.fillRect(-2,-3,4*Math.max(.21,Math.abs(cos(i+t*6))),6);
    }
    g.restore();
  }
}
export function procession(q,v,assets) {
  const g=v.c,lite=v.vfx.lite, low=v.preset.id==="low",t=lite?0:q.time;
  const theta=routeAngle(q),moving=q.finish||q.progress<1?1:0;
  g.save();
  // A velvet dusk keeps the lamp trails readable over sunlit paving.
  // Preserve the save's actual time, weather and farm-growth clocks.
  g.fillStyle="#281038";
  g.globalAlpha=(lite ? .14:.19+(q.finish ? .30*Math.min(1,q.age*1.6):0))*Math.min(1,q.time*2,q.finish?6.4-q.age:1);
  g.fillRect(v.x,v.y,v.w,v.h);
  g.globalAlpha=lite?1:Math.min(1,q.time*3.6,q.finish?6.4-q.age:1);
  for(let i=0;i<=count;i++)sample(joints[i],theta,i,t,lite,moving);
  for(let i=0;i<count;i+=4){
    const b=joints[i];
    if(v.inView(b.bx,b.by,210))troupe(g,assets,b,i%8?2:1,false,t);
  }
  for(let i=0;i<3;i++){
    sample(lead,theta,29+4*i,t,lite,moving);
    if(v.inView(lead.bx,lead.by,160))troupe(g,assets,lead,i===1?2:3,true,t);
  }
  sample(lead,theta,-6,t,lite,moving);
  lead.y+=19;
  troupe(g,assets,lead,3,false,t);
  draw(g,art.halo,lead.x,lead.y,84);
  draw(g,art.jewel,lead.x,lead.y,39,39,t*2);

  const tip=joints[count], root=joints[count-2];
  const rot=Math.atan2(tip.y-root.y,tip.x-root.x)+(lite?0:.16*sin(t*6));
  draw(g,art.tail,tip.x+23*cos(rot),tip.y+23*sin(rot),78,65,rot);
  for(let i=count-1;i>=0;i--){
    const b=joints[i], next=joints[i+1], prev=joints[i>0?i-1:0];
    const a=Math.atan2(next.y-prev.y,next.x-prev.x);
    const length=Math.hypot(next.x-b.x,next.y-b.y);
    draw(g,art.segment[i%3],b.x,b.y,Math.max(24,length*2.86),60*b.w,a);
    if(!lite && !low && i%3===1) {
      const r=3+13*Math.max(0,cos(t*4-i*.78));
      draw(g,art.glint,b.x,b.y-8,r,r,t+i);
    }
  }
  const h=joints[0],dir=h.face;
  // The chin always points down. Bank through each bend without ever
  // rotating the face upside down. The back of the mane overlaps two ribs.
  const facing=clamp(.48+Math.abs(cos(theta))*2.55,.48,1);
  const bow=lite||q.index===5 ? 0 : Math.sin(Math.max(0,q.progress-.85)*Math.PI/.15);
  const x=h.x-17*dir*facing,y=h.y-4+16*bow;
  if(!low)draw(g,art.halo,x,y,168);
  if(assets.paradeHead)draw(g,assets.paradeHead,x,y,dir*138*facing,138,dir*(.15*sin(t*5)-.19*sin(theta)-bow*.23));
  else draw(g,art.lamp,x,y,58,96);
  if(!lite)confetti(g,t,low);
  g.restore();
}
function text(g,msg,x,y,size,ink,max) {
  g.font=size===17?'700 17px "STKaiti", "KaiTi", "Noto Serif CJK SC", serif':
    size===14?'bold 14px system-ui,sans-serif':'600 12px system-ui,sans-serif';
  g.fillStyle=ink;g.fillText(msg,x,y,max);
}
function dial(g,o,plum,orb,t,age) {
  const x=o.x,y=o.y, z=y-40+4*sin(t*4.2);
  draw(g,art.halo,x,z,plum?84:130);
  draw(g,art.ring,x,y,plum?62:93,plum?25:35);
  if(plum){
    g.beginPath();g.arc(x,z,24,-tau*.25,tau*(.75-age));
    g.strokeStyle=cream;g.lineWidth=3.5;g.stroke();
    draw(g,art.flower,x,z,42,42,.18*sin(t*3));
  } else {
    if(orb) {
      draw(g,art.ring,x,z,71,71,t);
      draw(g,art.jewel,x,z,49,49,-t*.67);
    } else draw(g,art.lamp,x,z,47,76,.08*sin(t*4));
    draw(g,art.arrow,x,z-50+2*sin(6*t),21,18,Math.PI*.5);
  }
}
function trail(g,q,v,a,t) {
  const p=q.game.p,dx=a.x-p.x,dy=a.y-p.y;
  const d=Math.hypot(dx,dy),amount=Math.min(14,Math.floor((d-80)/24));
  if(amount<1)return;
  const angle=Math.atan2(dy,dx);
  for(let i=0;i<amount;i++){
    const u=(i+t*1.7%1)/amount, k=(61+(d-106)*u)/d;
    g.globalAlpha=Math.min(.95,(1-u)*6,u*5);
    if(!(i%4)) draw(g,art.arrow,p.x+k*dx,p.y+k*dy,17,15,angle);
    else draw(g,art.glint,p.x+k*dx,p.y+k*dy,10);
  }
  g.globalAlpha=1;
  if(a.x<v.x+31 || a.x>v.x+v.w-31 || a.y<v.y+64 || a.y>v.y+v.h-42)
    draw(g,art.arrow,p.x+88*dx/d,p.y+88*dy/d,30,25,angle);
}
const fireworks=["#fff38f","#ffadab","#a8ffef"];
function spray(g,x,y,age,r,hue,low) {
  if(age<0||age>=1.42)return;
  const a=age/1.42,fade=Math.min(1,3*(1-a));
  g.globalAlpha=fade*.84;
  draw(g,art.halo,x,y,r*(1-a));
  g.strokeStyle=fireworks[hue];g.beginPath();
  for(let i=0;i<(low?19:44);i++){
    const dir=tau*i*.618034+3.1*hue,
      radius=(1-(1-a)**3)*r*(.82+.18*cos(i*7))*(i%3?1:.54),
      dx=radius*cos(dir),dy=radius*sin(dir);
    const px=x+dx,py=y+dy+r*.5*a*a;
    g.moveTo(px,py);
    g.quadraticCurveTo(x+dx*.91,y+dy*.92+r*.34*a*a,x+dx*.81,y+dy*.81+r*.28*a*a);
    draw(g,art.glint,px,py,6+5*cos(i+a*34));
  }
  if(!low){
    g.lineWidth=4.2;
    g.globalAlpha=fade*.2;
    g.stroke();
  }
  g.globalAlpha=fade*.95;
  g.lineWidth=1.36;
  g.stroke();
  g.globalAlpha=1;
}

// The last lanterns float up at the edges so the player's view of the
// closing bow stays clear. Position and perspective are clock-derived.
function release(g,v,t,low) {
  for(let i=0;i<(low?6:18);i++){
    const age=(t-.32-(i*1.173)%2.14)/3.85;
    if(age<0||age>1)continue;
    const size=(17+13*(1+cos(i*37)))*(1-age*.52);
    const x=v.x+v.w*(.5+(i%2?1:-1)*(.34+.107*sin(i*15)))+8*sin(4*age+i);
    const y=v.y+v.h*(1-age);
    g.globalAlpha=.89*Math.min(1,5*age,5*(1-age));
    draw(g,art.halo,x,y,2.18*size);
    draw(g,art.lamp,x,y,size,size*1.64,.134*sin(t*3+i));
  }
  g.globalAlpha=1;
}

function hud(q,v,t) {
  const g=v.c, win=q.finish;
  const size=Math.min(.96,v.w/1024), x=v.x+v.w*.415,y=v.y+45*size;
  g.save();g.translate(x,y);g.scale(size,size);
  g.textAlign="center";g.textBaseline="middle";
  draw(g,art.plaque,0,0,378,82);
  draw(g,win?art.jewel:art.lamp,-153,0,27,win?27:45,.09*sin(t*4));
  draw(g,art.flower,153,0,21,21,.22*sin(t*4));
  if(!win && q.index<5) {
    line(g,-115,32,115,32,"#3e1423",2.4);
    line(g,-115,32,-115+230*q.progress,32,"#ffcb59",1.6);
    draw(g,art.glint,-115+230*q.progress,32,8);
  }
  text(g,win?(win.count===10?"十全十美　·　花龙献瑞":"五灯齐明　·　花龙献瑞"):q.score,0,-17,17,cream,260);
  text(g,q.hint,0,3,14,"#ffda7a",250);
  text(g,win?q.score:"点灯寻路　·　Enter 追灯　·　Esc 离队",0,20,12,"#ffdfca",267);
  g.restore();
}
export function foreground(q,v) {
  const g=v.c,lite=v.vfx.lite, low=v.preset.id==="low", t=lite?0:q.time;
  g.save();
  if(!q.finish){
    if(q.flower)dial(g,q.flower,true,false,t,q.progress);
    if(!q.touched) {
      trail(g,q,v,q.stage,t);
      dial(g,q.stage,false,q.index===5,t,q.age);
    }
    if(!lite){
      const a=q.mainBurst,b=q.plumBurst;
      spray(g,a.x,a.y,a.age*1.72,71,0,low);
      spray(g,b.x,b.y,b.age*1.72,53,1,low);
    }
  }else if(!lite){
    release(g,v,q.age,low);
    g.globalCompositeOperation="lighter";
    for(let k=0;k<9;k++){
      const age=q.age-.58*k;
      if(age<0 || age>=1.42)continue;
      spray(g,v.x+v.w*(.5+.312*cos(8+k*2.46)),v.y+v.h*(.276+.084*sin(k*7)),age,Math.min(v.h*.225,134),k%3,low);
    }
  }
  g.globalCompositeOperation="source-over";
  hud(q,v,t);
  g.restore();
}
