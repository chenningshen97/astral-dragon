// Two layers share the same anchor so the existing seated character and
// drinking pose settle into the scented water without an extra sprite.
const {cos,sin,PI}=Math;
const wood=["#9d5b44","#a96849","#c07c54","#ca925b","#ce9157","#d5935a","#cd8253","#b66f49","#95523e","#834535"];
function oval(c,x,y,w,h,col){
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=col;c.fill();
}
function halfRing(c,r,b,y,color,width) {
  c.beginPath();c.ellipse(0,y,r,b,0,0,PI);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function petal(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(a);c.scale(1,.61);
  for(let i=0;i<5;i++){
    c.rotate(PI*.4);
    oval(c,0,-3,2.5,3.1,"#f6a2ba");oval(c,-.5,-4.8,1.7,1,"#ffe5e0");
  }
  oval(c,0,0,2,2,"#ffdc7b");c.restore();
}
export function tub(c,x,y,t,front){
  c.save();c.translate(x,y-53);
  if(!front){
    oval(c,1,48,78,18,"#1b1b2c58");
    oval(c,0,2,69,26,"#572c38");
    oval(c,0,0,68,26,"#da9c69");
    oval(c,0,-2,68,26,"#ffdb99");
    oval(c,0,-2,61,21,"#82503e");
    oval(c,0,1,61,19,"#206876");
    oval(c,0,3,60,17,"#58c1bb");
    oval(c,0,6,55,14,"#88d8c9");
    for(let j=0;j<8;j++){
      const a=j*5.35+t*.25;
      oval(c,cos(a)*(43+j),sin(a)*13+4,4,1,"#fffde696");
    }
    petal(c,-41+sin(t*.6)*4,1,-.24);
    petal(c,36,-6+sin(t)*2,.18);
  }else{
    oval(c,0,12,54,7,"#bbf9df79");
    halfRing(c,53,13,4,"#edfff6ae",1.5);
    for(let i=0;i<10;i++){
      const a=PI*i*.1,b=PI*(i+1)*.1;
      const x0=cos(a),x1=cos(b),y0=sin(a),y1=sin(b);
      c.beginPath();c.moveTo(x0*68,25*y0);c.lineTo(x1*68,25*y1);
      c.lineTo(x1*62,37+y1*23);c.lineTo(x0*62,37+y0*23);
      c.closePath();c.lineWidth=1;c.strokeStyle="#6f3931";c.fillStyle=wood[i];c.fill();c.stroke();
      c.beginPath();c.moveTo(x1*68+1,25*y1+1);c.lineTo(x1*62+1,36+y1*23);
      c.strokeStyle="#f6be827d";c.stroke();
    }
    for(let j=0;j<2;j++){
      const y0=9+j*21,r=67-j*3;
      halfRing(c,r,24,y0,"#724032",6);halfRing(c,r,24,y0-1,"#b47940",4);
      halfRing(c,r,24,y0-2,"#f8d393",1.45);
      for(let k=0;k<4;k++)oval(c,r*cos((k+.5)*PI*.25),y0-1+24*sin((k+.5)*PI*.25),1.38,1.38,"#ffdf9c");
    }
    halfRing(c,65,24,-1,"#a65d44",8);halfRing(c,65,23,-3,"#f7c17f",7);
    halfRing(c,65,23,-4,"#ffe5ab",2);
    petal(c,15+5*cos(t*.8),14,.16);petal(c,-24+sin(t*.7),12,-.16);
    c.lineCap="round";c.strokeStyle="#fff8d5";
    for(let i=0;i<7;i++){
      const u=(.36*t+i*.23)%1,dx=(i%2?1:-1)*(34+i*4)+sin(u*7)*5,dy=10-u*60;
      c.globalAlpha=.56*sin(u*PI);c.lineWidth=1.3+3*u;
      c.beginPath();c.moveTo(dx,dy);c.bezierCurveTo(dx-10,dy-16,dx+6,dy-13,dx,dy-26);c.stroke();
    }
  }
  c.restore();
}
