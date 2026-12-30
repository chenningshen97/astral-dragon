// Each heirloom has the same silhouette on the collar and on the cottage
// keepsake rail. Its local origin is the moving chain pin, not the head.
const {sin,PI}=Math,turn=PI*2;
let jewels;
export function prepareCharms232(image){jewels=image;}
const ink=["#094f65","#413e81","#8c2e41","#282956"];
const silk=["#43e2bf","#9cd7ff","#ff8140","#a391fc"];
function jewel(c,x,y,d,b){
 c.fillStyle=b;c.beginPath();c.moveTo(x,y-d);c.lineTo(x+d*.63,y);
 c.lineTo(x,y+d);c.lineTo(x-d*.63,y);c.closePath();c.fill();
}
function disk(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
}
function charm(c,i,t){
 if(!jewels)return;
 const d=jewels.width*.5;
 c.drawImage(jewels,(i%2)*d,(i>>1)*d,d,d-4,-39,-3,78,78);
 const f=Math.max(0,sin(t*2.56+i*3))**8;
 if(f>.05){
   c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=f;
   jewel(c,-11,16,5,"#fff");jewel(c,16,35,3,"#fff");c.restore();
 }
}
export function regalia232(c,id,tier,spec,p,t,lite){
 t=lite?0:t;
 const x=spec.gem[0],y=spec.gem[1];
 c.save();c.translate(x-32,y+2);c.rotate(p.swing*.86-.12);
 c.scale(1.04,1.04);charm(c,id,t);c.restore();
 // Swept, faceted pinions on the far edge of the mantle, away from the eye.
 const box=spec.box;
 c.save();c.translate(box[0]+box[2]*.3,box[1]+box[3]*(id===2?.67:.58));
 c.rotate(p.wing*.8-.17+.07*sin(t*2.1+id));
 for(let j=0;j<3;j++){
  c.save();c.translate(4*j,13*j);c.rotate(.32-.35*j);
  const length=71+9*tier-9*j;
  c.fillStyle=ink[id];c.strokeStyle="#ffdf91";c.lineWidth=3;
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-21,11,-length+12,6,-length,-17);
  c.quadraticCurveTo(-length*.65,-9,-18,-15);c.closePath();c.fill();c.stroke();
  c.fillStyle=silk[id];c.beginPath();c.moveTo(-7,-3);c.lineTo(-length+9,-12);c.lineTo(-30,-1);c.fill();c.restore();
 }
 jewel(c,1,9,18,ink[id]);jewel(c,1,9,14,"#ffd481");jewel(c,1,9,10,silk[id]);
 if(!lite)jewel(c,-3,4,5+sin(4*t)*3,"white");
 c.restore();
}
export function keepsakes232(c,s,t,lite){
 const flags=s.veil232?.evolved;
 if(!flags)return;
 c.save();c.translate(599,118);
 c.fillStyle="#57332c";c.fillRect(-8,-4,137,7);
 c.fillStyle="#efbf72";c.fillRect(-9,-3,139,2);
 for(let i=0;i<4;i++){
  disk(c,32*i+11,0,4,"#513332");disk(c,32*i+11,-1,2.8,"#ffdb94");
  if(!(flags&1<<i))continue;
  c.save();c.translate(32*i+11,0);c.rotate(lite?0:.055*sin(t*2.3+i));
  c.scale(.63,.63);charm(c,i,lite?0:t);c.restore();
 }
 c.restore();
}
