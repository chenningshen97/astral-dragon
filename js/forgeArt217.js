import {awakenedEdge} from "./depthArt219.js";
import {INLAYS} from "./forge217.js";
// Hand-engraved furniture at the grip, in weapon space. All stamps are baked
// once at load. Active weapons, workshop previews and the house share them.
const fittings=[];
const {PI,sin,cos}=Math;
const horns=[
  "",
  "M0 0Q9 -21 37 -22Q18 -15 18 -7L37 -11L21 -1L8 3Z",
  "M0 0Q5 -19 1 -32Q10 -30 16 -19L15 -27L30 -20L20 -19L36 -13L16 -10L23 -5L5 2Z",
  "M-3 0Q-17 -21 1 -23Q4 -43 13 -17Q34 -25 29 -14Q28 -9 13 -7L22 0Z",
  "M-2 0L3 -24L14 -16L36 -28L24 -10L42 -9L15 -2L6 0Z",
  "M-2 0L-8 -12L6 -33L11 -12L30 -23L18 -6L31 -9L8 2Z"
];
const vein=[
  "",
  "M6 -6Q21 -21 28 -19Q13 -16 12 -7L21 -7L10 -2Z",
  "M5 -24L17 -12L10 -14L16 -5L6 -8Z",
  "M1 -7Q-12 -20 1 -21L6 -12L10 -16Q32 -25 16 -12L9 -10L6 -5Z",
  "M7 -5L5 -16L11 -12L26 -20L19 -12L12 -9L20 -8Z",
  "M0 -10L5 -25L10 -10L6 -6ZM12 -9L23 -17L15 -7Z"
];
function stamp(w,h,scale=2){
  const el=document.createElement("canvas");
  el.width=w*scale;el.height=h*scale;
  const c=el.getContext("2d");
  c.setTransform(scale,0,0,scale,w*scale/2,h*scale/2);
  c.lineJoin="round";
  return c;
}
function motif(c,path,color,edge,weight=1){
  const p=new Path2D(path);
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke(p);}
  c.fillStyle=color;c.fill(p);
}
function diamond(c,x,y,r,h,color,border){
  c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y+h);c.lineTo(x+r,y);c.lineTo(x,y-h);c.closePath();
  c.fillStyle=color;c.fill();
  if(border){c.lineWidth=1.4;c.strokeStyle=border;c.stroke();}
}
function glow(c,r,g){
  const light=c.createLinearGradient(-r,0,r,0);
  light.addColorStop(0,g+"00");light.addColorStop(.45,g+"bc");light.addColorStop(.55,"#fffde9");light.addColorStop(1,g+"00");
  return light;
}
export function bakeForge217(){
  if(fittings.length)return;
  for(let i=0;i<INLAYS.length;i++){
    const [ink,deep,hue,shine,silk]=INLAYS[i].inks||["#36214a","#ac5608","#ffcd77","#fff0cc","#fff9e2"];
    const base=stamp(104,84),facet=stamp(104,84),ray=stamp(88,56);
    const gold=base.createLinearGradient(-1,-17,13,6);
    gold.addColorStop(0,"#9f5b49");gold.addColorStop(.31,"#ffffdb");gold.addColorStop(.68,"#f6a336");gold.addColorStop(1,"#fff1be");
    for(let j=0;j<2;j++){
      base.save();facet.save();
      if(j){base.scale(1,-1);facet.scale(1,-1);}
      if(i){
        motif(base,horns[i],gold,ink,3);
        motif(base,vein[i],deep);
        motif(base,"M4 -2L9 -11L8 -6L14 -7L10 -3Z",shine);
        diamond(base,6,-14,2,4,hue,"#fff9bf");
      }
      motif(facet,"M3 -1Q9 -17 24 -19L14 -11Q26 -18 41 -11Q25 -12 24 -6L34 -7L19 -3Z",gold,ink,2.2);
      motif(facet,"M13 -6Q25 -14 33 -12L19 -7Z",deep);
      diamond(facet,24,-19,5,11,hue,ink);
      diamond(facet,24,-19,3,8,deep,shine);
      diamond(facet,24,-22,1.8,4,shine);
      facet.restore();base.restore();
    }
    diamond(base,5,0,12,10,gold,ink);
    diamond(base,5,0,9,7,deep,shine);
    diamond(base,5,0,4,5,silk);
    diamond(base,4,-2,2,3,shine);
    const light=glow(ray,43,hue);
    ray.shadowBlur=11;ray.shadowColor=hue;
    motif(ray,"M-43 -2Q0 -5 43 0Q0 7 -43 -2",light);
    motif(ray,"M-12 0Q-1 -1 0 -13Q2 -1 13 0Q2 1 0 13Q-1 1 -12 0",shine);
    fittings.push({base:base.canvas,facet:facet.canvas,ray:ray.canvas});
  }
}
export function paintForging(c,p,w,lite){
  if(w&&p?.wake219)awakenedEdge(c,p,w,lite);
  const id=p?.forge217?.skins?.[w]||0,level=p?.tempering||0;
  if(!(id||level)||!fittings[id])return;
  const f=fittings[id],hue=INLAYS[id].hue;
  const a=lite?0:p.starAngle||0;
  c.save();
  if(w===1)c.scale(.79,.79);
  if(w===3)c.scale(.8,.8);
  if(level){
    // V-shaped inlaid runes, with the taper matched to the hamon.
    const start=w===3?50:43;
    for(let j=0;j<3;j++){
      const x=start+13*j,y=w===4?-.0009*x*x:w===1?-2:0;
      diamond(c,x,y,6,4.4,"#362758","#ffe59e");
      diamond(c,x,y,3.5,2.6,hue);
    }
  }
  if(level>=2)c.drawImage(f.facet,-46,-42,104,84);
  c.drawImage(f.base,-52,-42,104,84);
  if(level===3&&!lite){
    const u=(a*.73)%1,x=11+u*(w===1?112:w===0?108:w===3?174:178);
    const y=w===4?-.00091*x*x:w===1?-x*x*.00078:0;
    c.globalCompositeOperation="lighter";
    c.globalAlpha*=.42+.37*sin(u*PI);
    c.drawImage(f.ray,x-44,y-28,88,56);
    for(let j=0;j<3;j++){
      const f=(u+j/3)%1;
      diamond(c,16+f*86,cos(a*3+j*1.7)*(15-6*f),2,4,hue);
    }
  }
  c.restore();
}
// The pillar's pooled lifetime doubles as the pulse clock; no second pool,
// timeouts, setLineDash allocation or per-frame gradient for rare loot.
export function paintRelic217(c,e,t,lite){
  if(e.rar<4)return;
  const u=Math.min(1,t*5),high=e.rar>=5;
  c.save();
  c.globalAlpha*=u;
  c.translate(0,-45-65*u-(lite?0:sin(t*PI*3)*5));
  const r=14+8*u;
  c.strokeStyle="#ffdfaf";c.lineWidth=1.2;
  for(let k=0;k<4;k++){
    const a=k*PI*.5+(lite?0:t*1.4);
    c.beginPath();c.arc(0,0,r+3,a+.1,a+1.38);c.stroke();
    diamond(c,cos(a)*(r+3),sin(a)*(r+3),2.7,4.8,"#fff6ca");
  }
  if(e.rar>=6){
    c.save();
    c.strokeStyle=e.hue;c.lineWidth=1.2;
    c.rotate(lite?0:-3*t);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.beginPath();c.moveTo(-15,-30);
      c.quadraticCurveTo(-10,-44,0,-55);c.quadraticCurveTo(10,-44,15,-30);c.stroke();
      diamond(c,0,-41,3.4,7,e.hue,"#fff6cc");
    }
    c.restore();
  }
  if(high){
    c.save();
    c.rotate(lite?.4:t*1.88);c.strokeRect(-20,-20,40,40);
    c.rotate(.785);c.strokeRect(-20,-20,40,40);
    c.restore();
  }
  diamond(c,0,0,14,21,"#45294c","#fff6cc");
  diamond(c,0,0,10,15,e.hue);
  diamond(c,-3,-5,3,7,"#fffdec");
  if(!lite)for(let i=0;i<(high?14:8);i++){
    const u=(t+i*.381)%1;
    diamond(c,cos(t*6+i*5.3)*(30+u*23),120-u*195,2*sin(PI*u),4.5*sin(PI*u),i%2?e.hue:"#fffdee");
  }
  c.restore();
}
