// Painted at prewarm and then re-used in world coordinates. The glow and
// the blade edge are separate passes; only the small hot rim adds light.
const {PI,sin,cos,min,max,abs}=Math,turn=PI*2;
const tint=["#6adfff","#ff8268","#33ffe9","#bb9cff","#6da4ff","#ffb855"];
const gem=[],ray=[];
const slow=[2.26,3.7,2.63,1.8,2.17,1.56];
const guard=[.095,-.12,-.17,.052,-.26,.16];
const swing=[.12,.23,.1,.16,.08,.076];
const close=[-.32,.54,-.43,.52,-.6,.38];
const lean=[-.048,.058,.074,-.042,.082,.053];
const recoil=[.074,.064,.12,-.08,-.1,.145];
const crush=[.048,.033,.046,.02,.038,.11];
const sat=x=>min(1,max(0,x));
// Movement is measured in hand space, so long blades pivot at the actual
// grip instead of drifting independently from the wrist. Keep travel poses intact.
export function grip222(p,w,sheet,index,lite=false){
 if(!p||lite||p.run||p.drawn<=0||p.charging||p.cast||p.dash||p.follow||p.art)return 0;
 if(p.attack>0||sheet!=="lumi"||index<4||index>7)return 0;
 // The orbit phase wraps at 2π, so use integer harmonics for a seamless idle.
 const clock=p.starAngle||0,phase=clock+(w===1?.28:.12)*sin(2*clock+w);
 const rest=guard[w]+swing[w]*sin(phase+.56*w);
 const returnArm=sin(PI*sat(((p.peace||0)-2.62)/.57));
 const twirl=w===1?sin(phase*2)*.1:w===3?.055*cos(phase*2):0;
 return rest+twirl+returnArm*close[w];
}
export function stance222(p,sp,t,quiet,lite){
 const w=p.ars?.weapon;
 if(lite||!p.drawn||!(w>=0&&w<6)||p.follow||p.run||p.charging||p.dash||p.cast||p.art)return;
 const dir=sp.face||1;
 if(quiet&&sp.sheet==="lumi"&&sp.row==="front"){
  const k=sin(PI*sat(((p.peace||0)-2.62)/.57));
  const a=t*slow[w]+.24*w;
  const b=sin(a);
  sp.tilt+=dir*(lean[w]*(.55+.45*b)+k*close[w]*.125);
  sp.squashY*=1-(.006+.005*cos(a))*abs(lean[w])*11-.031*k;
  if(w===3)sp.lift+=2+2*b;
 }else if(p.attack>0&&p.total>0){
  const u=sat(1-p.attack/p.total),release=sin(PI*sat((u-.43)/.57));
  const wind=sin(PI*sat(u/.33)),arc=sin(PI*sat((u-.12)/.5));
  sp.tilt+=dir*recoil[w]*(-.64*wind+arc-.75*release);
  sp.squashY*=1-crush[w]*(.57*wind+.76*release);
  if(w===3)sp.lift+=4*arc;
 }
}
export function bakeEdge222(){
 if(gem.length)return;
 for(let i=0;i<6;i++){
  const tile=document.createElement("canvas");
  tile.width=76;tile.height=118;
  const c=tile.getContext("2d");
  c.lineJoin="round";c.translate(38,59);
  const glass=c.createLinearGradient(-26,15,33,-18);
  glass.addColorStop(0,"#153c7c");glass.addColorStop(.38,tint[i]);
  glass.addColorStop(.61,"#fffbed");glass.addColorStop(1,tint[i]);
  c.beginPath();c.moveTo(0,-55);c.lineTo(33,-4);c.lineTo(0,55);c.lineTo(-33,-4);c.closePath();
  c.lineWidth=7;c.strokeStyle="#261845";c.stroke();c.lineWidth=4;c.strokeStyle="#ffedaa";c.stroke();
  c.fillStyle=glass;c.fill();
  c.fillStyle="#22407898";c.beginPath();c.moveTo(0,3);c.lineTo(31,-4);c.lineTo(0,53);c.fill();
  c.fillStyle="#fffde7";c.beginPath();c.moveTo(0,-52);c.lineTo(-12,1);c.lineTo(-25,-5);c.fill();
  c.fillStyle="#ffffff";c.beginPath();c.moveTo(0,-30);c.lineTo(13,-1);c.lineTo(0,20);c.lineTo(-8,0);c.fill();
  gem.push(tile);
  const blade=document.createElement("canvas");
  blade.width=432;blade.height=56;
  const b=blade.getContext("2d");
  const plume=b.createLinearGradient(0,0,0,56);
  plume.addColorStop(0,tint[i]+"00");plume.addColorStop(.46,tint[i]+"ba");
  plume.addColorStop(.5,"#fffef4");plume.addColorStop(.54,tint[i]+"c4");
  plume.addColorStop(1,tint[i]+"00");
  b.beginPath();b.moveTo(0,28);b.quadraticCurveTo(292,-24,431,28);
  b.quadraticCurveTo(323,83,0,28);b.fillStyle=plume;b.fill();
  b.fillStyle="#fffde6";b.beginPath();b.moveTo(12,28);b.lineTo(328,25);b.lineTo(426,28);b.lineTo(304,31);b.fill();
  ray.push(blade);
 }
}
function sigil(c,w,a,r,half=false){
 c.save();c.rotate(a);
 c.strokeStyle=tint[w];c.lineWidth=1.3;
 c.beginPath();c.arc(0,0,r,0,half?PI*1.6:turn);c.stroke();
 c.strokeStyle="#fff8da";c.lineWidth=.77;
 c.beginPath();c.arc(0,0,r+3,.05,PI*1.41);c.stroke();
 c.restore();
}
function thorn(c,id,x,y,sz,rot){
 c.save();c.translate(x,y);c.rotate(rot);c.drawImage(gem[id],-sz*.3,-sz*.5,sz*.6,sz);c.restore();
}
function cut(c,w,a,len,thick,x=0,y=0){
 c.save();c.translate(x,y);c.rotate(a);c.drawImage(ray[w],-len*.61,-thick*.5,len,thick);c.restore();
}
function wings(c,a,side,w){
 c.save();c.rotate(side*(.63-1.7*a));c.scale(1,side);
 c.beginPath();c.moveTo(-72,55);
 c.bezierCurveTo(-10,-29,53,-38,90,13);
 c.bezierCurveTo(48,-22,-18,-2,-72,55);
 c.fillStyle=side>0?"#ff6c67ca":"#ffcc60d7";c.fill();c.strokeStyle="#fffbdc";c.lineWidth=1.2;c.stroke();
 c.beginPath();c.moveTo(-45,12);c.quadraticCurveTo(20,-46,77,-7);c.strokeStyle=tint[w];c.stroke();
 c.restore();
}
export function drawEdge222(c,e,u,lite,glint){
 const w=e.id,r=1-(1-u)**3,a=sin(PI*u),vanish=1-u*u;
 if(!ray[w])return;
 c.save();
 if(e.kind==="prism222"){
  if(!lite)for(let j=0;j<11;j++){
   const x=cos(j*2.4)*r*(35+5*j),y=sin(j*2.4)*r*54-35*a+101*u*u;
   thorn(c,j%2?w:5,x,y,(14+j)*vanish,j*2.3+u*7);
  }
  c.scale(1,.67);sigil(c,5,r,34+46*r,true);c.restore();return;
 }
 c.scale(e.power,e.power);c.rotate(e.angle);
 c.globalAlpha*=lite?.48:vanish*.92;
 if(lite){cut(c,w,w===3?-1.3:-.34,156,24);c.restore();return;}
 if(w===0){
  for(let i=0;i<5;i++){
   const k=i*turn/5+.75+.4*r,d=20+44*r;
   thorn(c,w,d*cos(k),d*sin(k),31*vanish,k+PI*.5);
  }
  cut(c,w,-.74,240*r,44);cut(c,w,.92,138*r,25);
 }else if(w===1){
  wings(c,r,1,w);if(u>.135)wings(c,sat((u-.135)*1.38),-1,w);
 }else if(w===2){
  cut(c,w,0,318,53,110*r-30);
  for(let j=0;j<3;j++){
   c.save();c.translate(126*r-49-j*34,0);c.scale(.23,1);
   sigil(c,w,-r*3+j*2,(51-j*9)*vanish,true);c.restore();
  }
 }else if(w===3){
  c.rotate(-e.angle);c.save();c.scale(1,.61);
  sigil(c,w,r*3,65*r);
  for(let j=0;j<6;j++){
   c.rotate(PI/3);
   c.beginPath();c.moveTo(65*r,0);c.lineTo(-33*r,56*r);
   c.strokeStyle="#fff5d9";c.lineWidth=1.2;c.stroke();
   thorn(c,w,65*r,0,16+8*a,r);
  }
  c.restore();
  cut(c,w,1.3,197,49,3,-95*(1-r));
 }else if(w===4){
  c.save();c.rotate(-.27);c.scale(1,.34+.51*r);
  c.beginPath();c.arc(0,0,59,-.45,PI*1.27);c.bezierCurveTo(-60,-16,37,55,53,-26);
  c.fillStyle="#80caff91";c.fill();c.strokeStyle="#fff";c.lineWidth=1.4;c.stroke();c.restore();
  cut(c,w,-.19,318,21,(r-.46)*101,-2);
  if(u>.21)cut(c,w,-.19,208,10,22,8);
 }else{
  c.rotate(-e.angle);c.translate(0,36);
  c.save();c.scale(1,.32);sigil(c,w,r,108*r);c.restore();
  for(let j=0;j<7;j++){
   const x=cos(j*2.4)*r*(84+7*j),y=sin(j*2.4)*34*r;
   c.beginPath();c.moveTo(x,y);c.lineTo(.52*x+8,.45*y+6);c.lineTo(0,0);
   c.strokeStyle="#62303f";c.lineWidth=5;c.stroke();c.lineWidth=2.2;c.strokeStyle="#ffe697";c.stroke();
   thorn(c,w,x,y-a*(35+8*j),12+14*a,j+r*1.6);
  }
  cut(c,w,-1.12,159,66,3,-41);
 }
 c.globalCompositeOperation="lighter";c.globalAlpha*=.53;
 if(glint)c.drawImage(glint,-34,-34,68,68);c.restore();
}
export function impactPose222(c,m,t,lite,giant){
 if(lite||m.contact222==null)return;
 const u=(t-m.contact222)/.29;
 if(u<0||u>1)return;
 const a=sin(turn*u)*(1-u)**2*(giant?.35:1);
 const dx=m.pushX||0,dy=m.pushY||0;
 // Attack from below compresses the silhouette toward the horizon; a jab
 // from above tips the head forward. Feet never leave their collision point.
 c.transform(1,0,-dx*.23*a,1+dy*.18*a,0,0);
}
export function plate222(c,m,x,y,t,lite){
 if(!m.crest222||!gem[5])return;
 c.save();c.translate(x,y-m.size*.44);
 const k=min(1.1,m.size/92)*(lite?1:1+.05*sin(t*4));c.scale(k,k);
 c.strokeStyle="#8a632d";c.lineWidth=4;c.beginPath();c.arc(0,0,12,.22,turn-.22);c.stroke();
 c.strokeStyle="#fff4cb";c.lineWidth=1.6;c.stroke();
 for(let i=0;i<m.crest222;i++){
  const r=i===0?0:i===1?-1:1;
  thorn(c,i?0:5,r*15,0,i?17:33,r*.43);
 }
 c.restore();
}
