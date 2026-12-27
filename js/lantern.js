// A single cached illustration shared by the garden, festival and world.
// A wish changes the motes around the lamp without changing the underlying item.
let lamp;
export function prepareLantern() {
  if (!lamp && typeof Image !== "undefined") {
    lamp=new Image();
    lamp.src="./art/foxLight.webp";
  }
  return lamp;
}
export function drawFestivalLamp(c,x,y,t,size=84,wish=0) {
  const a=prepareLantern();
  if (!a?.naturalWidth) return;
  const sway=Math.sin(t*2.5+x*.001);
  c.save();
  c.translate(x,y-size*(.5+.039*Math.sin(t*3)));
  c.scale(size/100,size/100);
  c.rotate(.067*sway);
  if(wish) {
    c.fillStyle=wish===1?"#ffb8d9":"#84f4ff";
    for(let i=0;i<6;i++){
      const u=(.56*t+i/6)%1;
      c.save();
      c.globalAlpha*=Math.sin(u*Math.PI);
      c.translate((i%2===0?1:-1)*(51+18*Math.sin(i*2+t)),-55+123*(wish===1?u:1-u));
      c.rotate(t*1.3+i);
      if(wish===1) {c.beginPath();c.ellipse(0,0,4.5,9,0,0,6.29);c.fill();}
      else {c.fillRect(-3,-9,6,18);c.fillRect(-8,-2,16,4);}
      c.restore();
    }
  }
  c.drawImage(a,-50,-50,100,100);
  c.restore();
}
// Flickering paper lanterns are far behind the actors in the flight scene.
// No gradient allocation or live shadow filter in the render path.
let paper;
export function prepareSky() {
  if (paper || typeof document==="undefined") return;
  paper=document.createElement("canvas");
  paper.width=paper.height=160;
  const c=paper.getContext("2d");
  c.translate(80,80);
  const halo=c.createRadialGradient(0,0,6,0,0,79);
  halo.addColorStop(0,"#ffc873");halo.addColorStop(.32,"#ff742b70");halo.addColorStop(1,"#ff823000");
  c.fillStyle=halo;c.fillRect(-80,-80,160,160);
  const silk=c.createLinearGradient(0,-27,0,26);
  silk.addColorStop(0,"#ff7750");silk.addColorStop(.6,"#ffb632");silk.addColorStop(1,"#ffffbf");
  c.fillStyle=silk;c.beginPath();c.moveTo(-19,-21);c.quadraticCurveTo(0,-31,19,-21);
  c.lineTo(12,21);c.quadraticCurveTo(0,28,-12,21);c.closePath();c.fill();
  c.strokeStyle="#e77337";c.lineWidth=2;c.beginPath();
  c.moveTo(-9,-24);c.lineTo(-5,21);c.moveTo(9,-24);c.lineTo(5,21);c.stroke();
  c.fillStyle="#fff";c.beginPath();c.ellipse(0,21,11,3,0,0,6.29);c.fill();
}
export function lanternSky(c,t,x,y,w,h,low=false,speed=0) {
  if (!paper) return;
  c.save();
  for(let i=0;i<(low?7:22);i++){
    const d=(i%5+1)/5, u=(i*.273+t*(.011+.009*d))%1;
    const px=x+w*((i*.618+.08*Math.sin(t*.35+i)-t*speed*d+10000)%1);
    const py=y+h*(1.03-1.1*u);
    const z=18+48*d;
    c.save();
    c.translate(px,py);
    c.rotate(.21*Math.sin(i*1.17+t*.65));
    c.globalAlpha=(.43+.24*d)*Math.min(1,u*6,(1-u)*6);
    c.drawImage(paper,-z/2,-z/2,z,z);
    c.restore();
  }
  c.restore();
}
