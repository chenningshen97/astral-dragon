// Bellvale's quay. Project the actual painted boats and pavilion into the
// water in broken bands. Positions and hull heights are in map units.
import {shore218} from "./field218.js";
import {reflectedPose} from "./rain217.js";
const {sin,cos,PI,abs,min,max,hypot}=Math;
const hulls=[
  [1274,598,190,128],[983,865,159,83],[1426,790,137,94],
  [1342,905,150,87],[1431,451,149,140],[800,525,165,93]
];
const shore=[773,796,772,668,565,482,421,346,346];
export function harbor220(v,img,t,sky){
  if(!img||!sky||v.preset.id==="low"||v.vfx.lite)return;
  const c=v.c,rx=img.width/1536,ry=img.height/1024,storm=sky.weather==="storm";
  const amp=storm?1.7:1,medium=v.preset.id==="medium";
  c.save();
  const count=medium?5:10;
  for(let i=0;i<hulls.length;i++){
    const h=hulls[i],x=h[0],y=h[1],w=h[2],height=h[3];
    if(!v.inView(x,y,w*.6))continue;
    const dh=height/count;
    for(let j=0;j<count;j++){
      const f=j/count,u=(1-f*.4),d=w*u/2;
      const sway=amp*(3+f*5)*sin(t*3.1+i+f*13.5)*sin(1.4*t-f*9);
      c.globalAlpha=.36*(1-f);
      c.drawImage(img,(x-d)*rx,(y-(j+1)*dh)*ry,d*2*rx,dh*ry,
        x-d+sway,y+2+dh*j*.49,d*2,dh*.49+.45);
    }
    c.save();
    c.globalCompositeOperation="lighter";
    c.globalAlpha=sky.night?.21:.075;
    c.translate(x,y+7);c.scale(.67,.23);
    v.localGlow(0,0,w*.87,sky.night?"#ffec9f":"#71f5dc");c.restore();
    c.strokeStyle=sky.night?"#ffda8f":"#d5ffff";
    for(let j=0;j<3;j++){
      const q=(t*.6+i*.61+j/3)%1;
      c.globalAlpha=(1-q)*.7;
      c.beginPath();c.ellipse(x,y-14,w*(.4+q*.2),15+q*20,0,.3,2.92);c.stroke();
    }
  }
  // Tide line below the breakwater. No camera-coordinate swimming.
  if(v.y+v.h>521){
    c.lineCap="round";
    for(let row=0;row<3;row++){
      c.lineWidth=row===0?5.6:1.8;
      c.strokeStyle="#dbffff";c.globalAlpha=.2+row*.079;
      c.beginPath();
      for(let i=0;i<=70;i++){
        const y=525+i*7,k=Math.floor(i/10),f=(i%10)*.1;
        const x=shore[k]*(1-f)+shore[k+1]*f+amp*(8*sin(t*2+i*.21)+3*sin(t*2.1-i*.85))+row*7;
        if(!i||row&&sin(i*.52+t*2)<-.37)c.moveTo(x,y);
        else c.lineTo(x,y);
      }
      c.stroke();
    }
  }
  c.restore();
}
// A warm low sun at dawn and dusk, blue bounce light near water. Draw the
// penumbra separately from the rig contact shadow so feet remain planted.
export function groundLight220(v,g,o,img,sky,t){
  const c=v.c,p=g.p,z=g.s.zone,player=p===o;
  if(!sky||!v.preset.shadows||v.preset.id==="low"||v.vfx.lite)return;
  if(!player&&!(o.sprite>=0&&o.sprite<9&&o.size>0))return;
  const wet=shore218(z,o.x,o.y),k=player?119:o.size;
  c.save();
  const rain=sky.weather==="rain"||sky.weather==="storm";
  if((wet||rain)&&!player&&img&&v.preset.id!=="medium"&&!o.duel){
    c.save();c.translate(o.x,o.y+1+(o.lift||0)*.44);
    c.scale(o.face||1,wet?-.44:-.26);c.globalAlpha=wet?.215:.105;
    reflectedPose(c,img,o.sprite,3,k,t+o.x*.016);
    c.restore();
  }
  const slant=sky.phase==="dawn"?1:sky.phase==="dusk"?-1:.28;
  const height=player?p.flyHeight||p.airLift||0:o.lift||0;
  c.translate(o.x,o.y);
  if(!wet&&sky.weather!=="storm"&&!sky.night){
    c.save();c.rotate(-.40*slant);
    c.globalAlpha=max(0,1-height/122)*(sky.weather==="clear"?.79:.33);
    for(let j=0;j<3;j++){
      c.fillStyle="#211f4421";
      c.beginPath();c.ellipse(k*(.2+j*.016)*slant,-k*.009,k*(.18+.19*abs(slant)+j*.034),k*(.066+j*.022),0,0,2*PI);c.fill();
    }
    c.restore();
  }
  if(player){
    c.globalCompositeOperation="lighter";
    c.globalAlpha=(wet?.19:sky.night?.13:.086)+.018*cos(1.97*t);
    v.localGlow(-k*.16*slant,-k*.64-height,k*.71,wet?"#71f5dc":sky.night?"#b7bbff":"#ffec9f");
  }
  c.restore();
}
// Finite, time-based follow-through rather than extra random screen shake.
// Pan is bounded by both target distance and a hard map-space limit.
export function lens220(fx,p,low){
  const rem=fx.focus220;
  fx.panX220=fx.panY220=0;
  if(!rem||low||fx.lite||fx.bossFinishCam||fx.shakeScale<=0)return 0;
  const strong=fx.final220,q=max(0,1-rem/(strong?.42:.205));
  const weight=sin(q*PI)**2*min(1,fx.shakeScale);
  const dx=fx.aimX220-p.x,dy=fx.aimY220-(p.y-46);
  const factor=weight*min(strong?.143:.093,(strong?16:8)/max(1,hypot(dx,dy)));
  fx.panX220=dx*factor;fx.panY220=dy*factor;
  return weight*(strong?.035:.009);
}
