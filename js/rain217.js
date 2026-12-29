// A single prepainted organza canopy. The wrist, steam, droplets and swinging
// crystal cords are articulated independently on the world's render clock.
const {PI,sin,cos,exp,min,max,abs}=Math,TAU=2*PI;
let plate;
const freeStates=new Set(["Idle","Blink","Walk","Run","Start","Turn","Stop"]);
const clamp=x=>max(0,min(1,x));
function diamond(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();
 c.moveTo(x,y-r);c.lineTo(x+r*.52,y);c.lineTo(x,y+r);c.lineTo(x-r*.52,y);c.fill();
}
function twinkle(c,x,y,r){
 c.fillStyle="#ffffee";
 c.beginPath();c.ellipse(x,y,r*.18,r,0,0,TAU);c.ellipse(x,y,r*.88,r*.13,0,0,TAU);c.fill();
}
function line(c,x,y,a,b){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
}
function flower(c,x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
 c.fillStyle="#fff7edad";
 for(let j=0;j<5;j++){
  c.rotate(TAU/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.98,-.93,-.39,-1.25,0,-1);
  c.bezierCurveTo(.45,-1.27,.82,-.86,0,0);c.fill();
 }
 diamond(c,0,0,.43,"#ffdf93");c.restore();
}
export function prepareCanopy(){
 if(plate||typeof document==="undefined")return;
 plate=document.createElement("canvas");plate.width=624;plate.height=210;
 const c=plate.getContext("2d");c.scale(3,3);c.translate(104,52);
 const silk=c.createLinearGradient(0,-40,0,11);
 silk.addColorStop(0,"#fff8ffe8");silk.addColorStop(.25,"#d9ccfff4");silk.addColorStop(.6,"#9da6e4da");
 silk.addColorStop(.78,"#74c7dad9");silk.addColorStop(1,"#b9fffabd");
 const seam=c.createLinearGradient(-84,4,80,-5);
 seam.addColorStop(0,"#987449");seam.addColorStop(.17,"#ffefa1");seam.addColorStop(.47,"#fff2c5");
 seam.addColorStop(.63,"#ffa753");seam.addColorStop(.83,"#fffbd7");seam.addColorStop(1,"#b47030");
 const edge=new Path2D("M-98 0Q-83 -18 -55 -25 Q-19 -33 0 -40 Q25 -32 55 -25 Q81 -19 98 0 Q56 20 0 15 Q-64 18 -98 0Z");
 c.lineJoin="round";c.fillStyle="#303359b0";c.strokeStyle="#37355e";c.lineWidth=2;c.fill(edge);c.stroke(edge);
 const x=[-98,-87,-66,-36,0,36,66,87,98],y=[0,5,9,13,16,13,9,5,0];
 for(let i=0;i<x.length-1;i++){
  let a=x[i],b=x[i+1],m=(a+b)/2,f=y[i],l=y[i+1],v=(f+l)/2;
  const panel=new Path2D();panel.moveTo(0,-40);
  panel.bezierCurveTo(a*.35,-29,a*.79,-29+f*.6,a,f);
  panel.quadraticCurveTo(m,v-6,b,l);
  panel.bezierCurveTo(b*.79,-29+l*.6,b*.35,-29,0,-40);
  c.fillStyle=silk;c.fill(panel);
  c.fillStyle=i%2?"#b3fbff39":"#8c59bf38";c.fill(panel);
  c.strokeStyle="#62547e";c.lineWidth=1.8;c.stroke(panel);
  c.strokeStyle=seam;c.lineWidth=.85;c.stroke(panel);
  c.save();c.clip(panel);
  c.fillStyle="#ffffff26";c.beginPath();c.moveTo(0,-40);c.lineTo(m+8,v);c.lineTo(m-5,v);c.fill();
  c.lineWidth=1.1;c.strokeStyle="#ffefc6";
  c.beginPath();c.moveTo(a-4,f-8);c.quadraticCurveTo(m,v-1,b+4,l-8);c.stroke();
  c.restore();
  if(i>=1&&i<=6){
    flower(c,m*.9,v-10,3.3+cos(i)*.5,i);
    flower(c,m*.78,v-16,1.7,i+.82);
  }
  diamond(c,a,f,2.45,"#fff1ba");diamond(c,a,f,1.4,"#7b568e");
 }
 c.strokeStyle="#84675d";c.lineWidth=1;c.fillStyle=seam;
 const tip=new Path2D("M-7 -37L-3 -41L0 -49L3 -41L7 -37Q0 -34 -7 -37Z");
 c.fill(tip);c.stroke(tip);diamond(c,0,-43,3,"#7055ab");twinkle(c,-1,-44,2.1);
 c.strokeStyle="#ffffffb8";c.lineWidth=1.3;c.beginPath();c.moveTo(-71,-16);c.quadraticCurveTo(-54,-25,-24,-30);c.stroke();
}
export class RainKit {
 constructor(){this.reset();}
 reset(){
   this.open=this.bank=this.cord=this.speed=this.frost=this.after=0;
   this.x=this.y=this.tilt=this.jolt=this.hold=0;this.side=1;this.show=false;
 }
 step(p,state,weather,dt,lite=false){
   const h=min(.05,max(0,dt)),wet=weather==="rain"||weather==="storm";
   const free=freeStates.has(state)&&!p.dash&&!p.art&&!p.cast&&!p.charging&&!p.attack&&!p.drawn&&
     !p.buddy?.pose&&!p.ars?.skill?.life&&!p.flying&&!p.mounted&&!p.dragonForm&&!p.hitTimer;
   if(!weather){this.reset();return;}
   const vx=max(-1,min(1,(p.vx||0)/266)),storm=weather==="storm";
   const still=free&&state!=="Run"&&state!=="Walk";
   this.frost=weather==="snow"&&free?min(1,this.frost+(still?h*.76:-h*1.1)):0;
   this.frost=max(0,this.frost);
   const drawn=(p.drawn||0)>0;
   if(drawn)this.after=1;
   else this.after=max(0,this.after-h*.88);
   this.hold=free&&wet?min(1,this.hold+h):0;
   this.open=free?clamp(this.open+(this.hold>.13?h*3.7:-h*6)):0;
   const face=p.face||1;
   this.side+=(face-this.side)*(1-exp(-14*h));
   this.bank+=(-vx*.12+(storm?-.06:0)-this.bank)*(1-exp(-8*h));
   this.speed+=(abs(vx)-this.speed)*(1-exp(-9*h));
   this.jolt=(this.jolt+(vx*.54+this.bank*.58-this.cord)*h*93)/(1+h*11);
   this.cord+=this.jolt*h;
   this.show=this.open>.001;
   if(lite)this.bank=this.cord=this.speed=this.jolt=0;
 }
 back(v,g,climate,t,dt,lite){
   const p=g.p,r=v.rig,sp=r.sprite,c=v.c;
   this.step(p,r.state,climate?.weather,dt,lite);
   this.lite=lite;
   r.acting.fieldShade=!!plate;
   this.x=p.x+(sp.shift||0);this.y=p.y-(sp.lift||0);
   if(!plate||!this.show)return;
   const sway=lite?0:sin(t*2.3),u=this.open;
   this.tilt=this.bank*.58+sway*.015;
   this.cx=this.x+this.side*6+this.bank*47;
   this.cy=this.y-132+this.speed*4+sway*1.7;
   this.k=.89*(.1+.9*(1-(1-u)**3)+sin(PI*u)*.11);
   const wrist=this.x+this.side*23;
   c.save();c.globalAlpha*=u;c.lineCap="round";
   c.strokeStyle="#392c54";c.lineWidth=3.7;line(c,wrist,this.y-47,this.cx,this.cy-16);
   c.strokeStyle="#ffe3a2";c.lineWidth=1.55;line(c,wrist,this.y-47,this.cx,this.cy-16);
   c.translate(this.cx,this.cy);c.rotate(this.tilt);c.scale(this.k,.91);
   c.drawImage(plate,-104,-52,208,70);
   c.restore();
 }
 front(v,p,t){
   const c=v.c;
   v.rig.acting.fieldShade=false;
   c.save();
   if(this.after>0&&this.after<1&&!this.lite&&!p.drawn&&!p.attack&&!p.cast&&!p.dash){
     // A last spark escapes the scabbard and fades into the wind.
     const q=1-this.after;
     c.globalAlpha*=sin(q*PI)*.81;
     for(let j=0;j<5;j++)twinkle(c,this.x+(p.face||1)*(23+j*1.7+q*(7+j*4)),
       this.y-36-q*(24+8*j)+sin(j*8+t*3)*5,2+j*.48);
   }
   if(this.frost>.01&&!this.lite){
     c.globalAlpha*=this.frost;
     for(let i=0;i<6;i++){
       const u=(t*.64+i*.22)%1;
       const x=this.x+(i%2?1:-1)*(37+12*i+sin(i*4+u*5)*4);
       const y=this.y-123-i*5+u*75;
       c.save();c.translate(x,y);c.rotate(1.6*u+i);
       c.globalAlpha*=sin(PI*u)*.8;c.strokeStyle="#f4ffff";c.lineWidth=1;
       for(let j=0;j<3;j++){c.rotate(PI/3);line(c,-3.3,0,3.3,0);}
       c.restore();
     }
   }
   if(!this.show||!plate){c.restore();return;}
   c.translate(this.cx,this.cy);c.rotate(this.tilt);c.globalAlpha*=this.open;
   for(let i=-1;i<=1;i+=2){
     const x=i*96*this.k;
     c.save();c.translate(x,0);c.rotate(this.cord+(this.lite?0:sin(t*2.98+i)*.079)-this.tilt);
     c.lineWidth=1.5;c.strokeStyle="#704b69";line(c,0,0,0,22);c.lineWidth=.75;c.strokeStyle="#fff2c3";c.stroke();
     diamond(c,0,2,3,"#ffffda");diamond(c,0,13,7,"#805791");
     diamond(c,0,13,5.6,"#ffecab");diamond(c,0,13,3.8,"#7797df");
     twinkle(c,-.7,12,1.7);c.rotate(this.cord*.36);
     c.strokeStyle="#6d5797";c.lineWidth=1.2;
     for(let j=-1;j<=1;j++){
       c.beginPath();c.moveTo(0,19);c.quadraticCurveTo(j*2,25,j*2.25+this.cord*4,31-abs(j)*2);c.stroke();
     }
     diamond(c,0,20,2.6,"#fff5c5");c.restore();
     if(this.lite)continue;
     for(let j=0;j<3;j++){
       const a=(t*1.61+.5+i*.4+j*.338)%1;
       const dx=(j?i*86*this.k:x)-a*6,dy=(j?4:0)+a*a*95;
       c.save();c.globalAlpha*=1-a;c.fillStyle="#dbfaff";
       c.beginPath();c.ellipse(dx,dy,1,1.7+a*6,.04,0,TAU);c.fill();c.restore();
     }
   }
   c.restore();
 }
}
// Sample water in horizontal slices. The heel remains fixed at the contact
// point while the upper part fragments into moving ripples.
export function reflectedPose(c,img,id,n,size,t=0){
 const sw=img.width/n,sh=(img.height||img.width)/n,ix=sw*(id%n),iy=sh*Math.floor(id/n);
 const a=c.globalAlpha;
 for(let i=0;i<10;i++){
   const f=i*.1;
   const dx=(1-f)*(2.9*sin(4*t+i*1.3)+1.8*cos(t*3.4-i*2.1));
   c.globalAlpha=a*(.54+.45*f);
   c.drawImage(img,ix+1,iy+f*sh,sw-2,sh*.1,dx-size*.5,(f-1)*size,size,size*.102);
 }
 c.globalAlpha=a;
}
