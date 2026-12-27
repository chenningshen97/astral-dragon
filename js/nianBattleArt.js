// Project the collision shapes into the world layer exactly once. No shadow
// filters, new gradients, offscreen surfaces or independent animation threads.
const tau=2*Math.PI;
const gold="#fff09f",ivory="#fff5df",red="#ff5e32",jade="#70ffda",ink="#65152c";
function ring(c,x,y,r,col,width,start=0,end=tau){
  if(r<=0) return;
  c.beginPath();
  c.arc(x,y,r,start,end);
  c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function bead(c,x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,tau);
  c.fillStyle=col;c.fill();
}
function diamond(c,x,y,r,color) {
  c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);
  c.closePath();c.fillStyle=color;c.fill();
}
function star(c,x,y,r){
  c.beginPath();
  c.moveTo(x,y-r);c.lineTo(x+r*.22,y-r*.22);c.lineTo(x+r*.79,y);
  c.lineTo(x+r*.22,y+r*.22);c.lineTo(x,y+r);
  c.lineTo(x-r*.22,y+r*.22);c.lineTo(x-r*.79,y);c.lineTo(x-r*.22,y-r*.22);
  c.closePath();c.fillStyle=ivory;c.fill();
}
function plum(c,x,y,r,a) {
  c.save();c.translate(x,y);c.rotate(a);
  for(let i=0;i<5;i++){
    c.rotate(tau/5);bead(c,0,r*.55,r*.44,"#ed3351");
    bead(c,0,r*.61,r*.27,"#ff976b");
  }
  bead(c,0,0,r*.2,gold);c.restore();
}

// A bundle of bound firecrackers, a diamond of red paper, and a live fuse.
// Ring color signals alignment. The lane pointer changes from outline to solid.
function fuse(c,n,t,low){
  const o=n.pole;
  const aligned=n.aligned;
  const lit=aligned?jade:gold;
  const pulse=Math.sin(t*5);
  c.save();c.translate(o.x,o.y);
  bead(c,0,0,o.r,"#54102799");
  ring(c,0,0,o.r,ink,7);
  ring(c,0,0,o.r,lit,3);
  ring(c,0,0,o.r-7,"#ffe5a6c2",1);
  if(!low) {
    ring(c,0,0,o.r+5+pulse*3,lit,1);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI*.25+t*.64;
      diamond(c,Math.cos(a)*43,Math.sin(a)*43,3,lit);
    }
  }
  c.translate(0,10+pulse*2);
  c.rotate(.045*pulse);
  c.fillStyle=ink;c.fillRect(-4,-77,8,81);
  c.fillStyle="#e24b24";c.fillRect(-2,-77,4,81);
  for(let j=0;j<4;j++){
    for(let i=-1;i<=1;i+=2){
      c.save();c.translate(0,-18*j-9);c.rotate(i*.85);
      c.fillStyle=ink;c.fillRect(-7,0,14,31);
      c.fillStyle="#e92724";c.fillRect(-5,1,10,29);
      c.fillStyle="#ff9055";c.fillRect(-4,1,2,29);
      c.fillStyle="#ffd86a";c.fillRect(-5,2,10,4);c.fillRect(-5,24,10,3);
      c.restore();
    }
  }
  diamond(c,0,-69,20,ink);diamond(c,0,-69,17,gold);diamond(c,0,-69,14,"#b91d18");
  c.textAlign="center";c.font="bold 16px serif";c.fillStyle=gold;c.fillText("福",0,-63);
  c.beginPath();c.moveTo(2,-86);c.quadraticCurveTo(6,-98,17,-97);
  c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.lineWidth=2;c.strokeStyle=gold;c.stroke();
  bead(c,17,-97,13+pulse,"#ffad2e52");bead(c,17,-97,8,"#ff7d2e");
  star(c,17,-97,11+pulse*4);
  if(aligned) {
    c.beginPath();c.moveTo(-12,7);c.lineTo(-3,16);c.lineTo(14,-3);
    c.lineWidth=7;c.strokeStyle=ink;c.stroke();
    c.lineWidth=4;c.strokeStyle=lit;c.stroke();
  }
  c.restore();
}

function lane(c,n,t,low){
  const lock=n.action!=="aim",d=n.len,w=n.half;
  c.save();c.translate(n.x,n.y);c.rotate(n.angle);
  c.beginPath();
  c.arc(0,0,w,Math.PI*.5,Math.PI*1.5);
  c.arc(d,0,w,-Math.PI*.5,Math.PI*.5);
  c.closePath();
  c.fillStyle=lock?"#f11e27a1":"#e31c3057";c.fill();
  c.lineWidth=6;c.strokeStyle="#731431ae";c.stroke();
  c.lineWidth=2.8;c.strokeStyle=lock?gold:"#ff916b";c.stroke();
  if(n.action==="lock"){
    c.fillStyle="#ffbb6347";c.fillRect(0,-w,d*n.progress,w*2);
  }
  c.beginPath();c.moveTo(0,0);c.lineTo(d,0);
  c.strokeStyle=lock?ivory:"#ffce80";c.lineWidth=lock?2.3:1.4;c.stroke();
  for(let x=(t*140)%72;x<d;x+=72) {
    c.beginPath();c.moveTo(x-14,-21);c.lineTo(x+6,0);c.lineTo(x-14,21);
    c.lineWidth=4;c.strokeStyle=lock?ivory:gold;c.stroke();
  }
  c.restore();
  fuse(c,n,t,low);
}
function warning(c,x,y,r,f,t,low,inner=0,angle=0,arc=Math.PI){
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();
  c.arc(0,0,r,-arc,arc);
  if(arc<Math.PI) c.lineTo(0,0);
  c.closePath();
  if(inner) {c.moveTo(inner,0);c.arc(0,0,inner,0,tau);c.closePath();}
  c.fillStyle=f>.82?"#ff2b2196":"#d80d2a75";c.fill("evenodd");
  c.lineWidth=6;c.strokeStyle="#6c1726cc";c.stroke();
  c.lineWidth=2.5;c.strokeStyle=f>.82?ivory:"#ff9759";c.stroke();
  const fill=inner+(r-inner)*f;
  c.beginPath();c.arc(0,0,fill,-arc,arc);
  if(arc<Math.PI)c.lineTo(0,0);
  c.closePath();
  if(inner) {c.moveTo(inner,0);c.arc(0,0,inner,0,tau);c.closePath();}
  c.fillStyle="#ffae402d";c.fill("evenodd");
  ring(c,0,0,fill,gold,2.3,-arc,arc);
  if(!low) {
    ring(c,0,0,r-7,"#ffeba274",1,-arc,arc);
    const count=Math.floor(r*arc/24);
    for(let i=0;i<count;i++){
      const a=arc===Math.PI?i*tau/count+t*.22:-arc+2*arc*(i+.5)/count;
      diamond(c,(r-7)*Math.cos(a),(r-7)*Math.sin(a),3,gold);
    }
  }
  if(inner) {
    bead(c,0,0,inner,"#08bf911a");
    ring(c,0,0,inner,jade,4);
    ring(c,0,0,inner-6,"#86ffee8c",1.4);
  }
  c.restore();
}
function sparks(c,x,y,r,k,count){
  const ease=1-(1-k)**2;
  for(let i=0;i<count;i++){
    const a=i*2.4,d=r*(.67+.33*Math.sin(i*5.85))*ease;
    const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d-k*78+k*k*55;
    c.beginPath();c.moveTo(px,py);
    c.lineTo(px-Math.cos(a)*r*.12*(1-k),py-Math.sin(a)*r*.13*(1-k));
    c.strokeStyle=i%3===1?gold:i%3===2?"#ff4352":"#ff9b31";
    c.lineWidth=i%2?3:5;c.stroke();
    if(i%4===0)star(c,px,py,5.5);
  }
}

function impact(c,n,low,reduced){
  const a=n.impact;
  const k=a.age/(a.kind==="pop" ? .7 : .42);
  if(k>=1)return;
  c.save();
  c.globalAlpha=(1-k)*(reduced ? .44 : 1);
  if(a.kind==="claw"){
    const rad=a.r*(.74+.34*k);
    for(let i=0;i<3;i++) {
      ring(c,a.x,a.y,rad-i*29,red,12,a.angle-a.arc,a.angle+a.arc);
      ring(c,a.x,a.y,rad-i*29-2,gold,4,a.angle-a.arc,a.angle+a.arc);
    }
  } else if(a.kind==="bloom") {
    for(const f of n.petals) {
      ring(c,f.x,f.y,f.r*(.7+.42*k),gold,5);
      if(!reduced) sparks(c,f.x,f.y,f.r*1.16,k,low?5:14);
    }
  } else {
    const r=a.kind==="pop"?174:a.r;
    ring(c,a.x,a.y,r*(.3+.74*k),gold,5);
    ring(c,a.x,a.y,r*(.58+.44*k),red,9);
    if(!reduced) sparks(c,a.x,a.y,r,k,low?18:46);
  }
  c.restore();
}
export function drawNianBattle(c,game,low=false,reduced=false) {
  const n=game.nian;
  if(!n || n.finished) return;
  const t=reduced?0:n.elapsed, f=n.progress,b=n.boss;
  c.save();
  c.lineJoin="round";c.lineCap="round";
  if(n.action==="aim" || n.action==="lock" || n.action==="dash") {
    lane(c,n,t,low||reduced);
  } else if(n.action==="claw"){
    warning(c,n.x,n.y,n.r,f,t,low,0,n.angle,n.arc);
  } else if(n.action==="bloom"){
    for(const a of n.petals) {
      warning(c,a.x,a.y,a.r,f,t,low||reduced);
      plum(c,a.x,a.y,17+6*f,t*.76);
    }
  } else if(n.action==="ring" || n.action==="stomp"){
    warning(c,n.x,n.y,n.r,f,t,low,n.inner);
  } else if(n.action==="roar"){
    const r=85+24*f;
    ring(c,b.x,b.y,r,gold,3);
    for(let i=0;i<8;i++){
      const a=t+i*Math.PI/4;
      diamond(c,b.x+r*Math.cos(a),b.y+r*Math.sin(a),8,gold);
    }
  } else if(n.action==="open" && b.broken>0){
    ring(c,b.x,b.y,81,"#64ffe0",3,-Math.PI/2,1.5*Math.PI-tau*f);
  }
  impact(c,n,low,reduced);
  c.restore();
}
