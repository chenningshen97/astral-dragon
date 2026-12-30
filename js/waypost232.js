// Small roadside still lives, in chart coordinates. No route markers or
// hitboxes: the crates belong to the stall, not the collectible chest system.
import {sunGlow} from "./sunBoss220Art.js";
const {PI,sin,cos,abs}=Math;
function dot(c,x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=col;c.fill();
}
function tile(c,img,i,x,y,w){
 if(!img?.width)return;
 const a=img.width*.25,b=img.height/3;
 c.drawImage(img,a*(i%4)+2,b*Math.floor(i/4)+2,a-4,b-4,x-w*.5,y-w,w,w);
}
function plank(c,text,direction,y){
 c.save();c.translate(direction*4,y);c.rotate(-direction*.055);
 c.scale(direction,1);
 c.lineJoin="round";c.lineWidth=1;
 c.beginPath();c.moveTo(-13,-5.3);c.lineTo(10,-5.3);c.lineTo(15.5,0);
 c.lineTo(10,5.4);c.lineTo(-13,5.4);c.closePath();
 c.fillStyle="#482535";c.strokeStyle="#573138";c.fill();c.stroke();
 c.fillStyle=direction===1?"#8b4125":"#22565d";c.fillRect(-12.5,-4.6,22,9);
 c.strokeStyle="#f9be65";c.lineWidth=.58;c.stroke();
 c.beginPath();c.moveTo(9,-2.4);c.lineTo(11.6,0);c.lineTo(9,2.4);c.stroke();
 dot(c,-10.5,-2.5,.82,.75,"#ffdba0");dot(c,-10.5,2.5,.82,.75,"#db9946");
 c.scale(direction,1);c.fillStyle="#fff2be";c.textAlign="center";c.textBaseline="middle";
 c.font="bold 7.9px serif";c.fillText(text,0,.45);
 c.restore();
}
function post(c,x,y,left,right,t,night){
 c.save();c.translate(x,y);
 dot(c,0,0,10,2.4,"#3425315d");
 c.fillStyle="#553427";c.fillRect(-2.1,-36,4.2,37);
 c.fillStyle="#c7843e";c.fillRect(-1.2,-36,1.9,36);
 c.fillStyle="#ffcb7c";c.fillRect(-1.2,-36,.7,36);
 dot(c,0,-1,4,1.7,"#845039");dot(c,0,-2,4,1.1,"#e5af62");
 plank(c,left,-1,-15);plank(c,right,1,-27);
 c.save();c.translate(-17,-9);c.rotate(.23*sin(2.8*t)+.08*sin(4.1*t));
 c.fillStyle="#754125";c.fillRect(-.4,0,.8,7);
 dot(c,0,3,2,2.2,"#d63644");dot(c,-.5,2.5,.8,1,"#ffe493");dot(c,0,6,1,1,"#f9c25e");
 c.restore();
 dot(c,0,-35,3.6,3.6,"#70402c");dot(c,0,-35,2.85,2.85,"#f0ae52");
 dot(c,0,-35,1.9,1.9,"#fff9ba");if(night)sunGlow(c,0,-35,10+sin(t*3));
 c.restore();
}
function breeze(c,x,y,t){
 // A long ribbon with a stitched lower edge; the knot stays pinned in wind.
 const d=sin(3.2*t)*1.7;
 c.beginPath();c.moveTo(x,y);
 c.bezierCurveTo(x+6,y-3,x+10,y+5+d,x+16,y+d);
 c.lineTo(x+14,y+3+d);c.lineTo(x+16,y+5+d);
 c.bezierCurveTo(x+8,y+9+d,x+5,y+2,x,y+4);c.closePath();
 c.fillStyle="#9c3164";c.strokeStyle="#602c40";c.lineWidth=.6;c.fill();c.stroke();
 c.beginPath();c.moveTo(x,y+3.5);c.bezierCurveTo(x+5,y+1,x+8,y+8+d,x+14,y+4+d);
 c.strokeStyle="#ffd987";c.stroke();
}
function market(c,a,x,y,type,t,night,lite){
 const cart=type===3,w=cart?43:50;
 c.save();c.translate(x,y);
 dot(c,0,-2,w*.48,5,"#30213865");
 tile(c,cart?a.stalls21:a.sites2,type,0,0,w);
 tile(c,a.stalls21,4,cart?-19:21,2,14);
 if(cart){
  tile(c,a.stalls21,4,-10,3,10);
  if(!lite)breeze(c,15,-36,t);
 }else if(!lite){
  for(let i=0;i<4;i++){
   const u=(t*.55+.25*i)%1;
   dot(c,5+sin(5*u+t)*2,-14-u*16,.6+u*2,1+2*u,"#fff6e04d");
  }
 }
 if(night){
  sunGlow(c,cart?-14:-17,cart?-25:-21,12+sin(t*2));
  sunGlow(c,cart?17:13,cart?-25:-21,10+sin(t*2+.8));
 }
 c.restore();
}
function moth(c,a,x,y,t){
 if(!a.stalls21)return;
 const b=t*1.56;
 c.save();c.translate(x+11*cos(b),y+5*sin(2*b));c.rotate(.24*sin(b));
 c.scale(.2+.8*abs(sin(12*t)),1);tile(c,a.stalls21,10,0,0,10);c.restore();
}
export function wayposts(c,w,t){
 if(w.map)return;
 const a=w.assets,night=w.sky?.night||w.sky?.phase==="dusk";
 if(w.lite)t=.4;
 // Skip the entire cluster when the camera is north of town or out at sea.
 if(w.cx>962||w.cy>840||w.cy+w.H/w.zoom<567)return;
 if(!w.layer){
  post(c,432,811,"牧场","小屋",t,night);
  post(c,776,802,"庭院","花园",t+.5,night);
  market(c,a,519,643,1,t,night,w.lite);
  if(!w.lite)moth(c,a,752,789,t);
 }else{
  market(c,a,703,631,1,t,night,w.lite);
  market(c,a,818,626,3,t+.61,night,w.lite);
  post(c,793,684,"神社","海岸",t,night);
 }
}
