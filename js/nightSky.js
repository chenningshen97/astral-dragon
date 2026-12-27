import { glint } from "./actors.js";
import { drawFlight, prepareFlightArt } from "./flightArt.js";
import { lanternSky, prepareSky, drawFestivalLamp } from "./lantern.js";
import { LumiRig } from "./rig.js";
import { FIXED_DT } from "./perf.js";

// Layered scroll at three depths. Distant scenery pans only once per crossing.
// The transparent near ridge wraps seamlessly below the collision space.
const skies=["nightHarbor","nightGorge","nightTower"];
const seen=[];
let ridge;
function prepareRidge() {
  if (ridge) return;
  ridge=document.createElement("canvas");
  ridge.width=1536;ridge.height=112;
  const c=ridge.getContext("2d");
  for(let i=0;i<152;i++){
    const x=i*10.1, h=8+Math.sin(i*.11)**6*44+19*Math.sin(i*12.6)**2;
    c.fillStyle=i%2?"#132349":"#101c3e";
    c.beginPath();
    c.moveTo(x,112-h);
    for(let j=0;j<4;j++) {
      c.lineTo(x+6+j*2,112-h*(.58-j*.21));
      c.lineTo(x+2+j*2,112-h*(.64-j*.21));
    }
    c.lineTo(x+11,112);c.lineTo(x-11,112);
    for(let j=3;j>=0;j--){
      c.lineTo(x-2-j*2,112-h*(.64-j*.21));
      c.lineTo(x-6-j*2,112-h*(.58-j*.21));
    }
    c.fill();
  }
}
export class NightSky {
  constructor(s,atlas,low,reduced) {
    this.lite=low||reduced;
    this.reduced=reduced;
    this.hero=new LumiRig();
    this.p={vx:270,vy:0,gait:{speed:0,amplitude:0,phase:0},flying:true,flyHeight:0,face:1,drawn:0};
    this.opts={atlas,outfit:s.life.outfit,player:this.p,appearance:s.dragon.appearance,scale:.94,face:1,
      preview:true,drawShadow:false,lite:this.lite};
    prepareSky();
    prepareFlightArt();
    prepareRidge();
    this.step(null);
  }
  select(i) {
    if (!seen[i]) {
      const a=seen[i]=new Image();
      a.src="./art/"+skies[i]+".webp";
    }
    this.bg=seen[i];
  }
  step(f) {
    this.p.vx=f?.dashing?535:270;
    this.p.vy=(f?.vy||0)*.34;
    this.hero.update(this.p,FIXED_DT,this.opts.appearance);
  }
  paint(c,f,elapsed,arrival=0) {
    const t=this.reduced?0:elapsed;
    const u=this.reduced ? .5 : f.t/f.duration;
    const a=this.bg;
    if (a?.naturalWidth) c.drawImage(a,-98*u,-14,1378,753);
    else {c.fillStyle="#112665";c.fillRect(0,0,1280,720);}
    c.save();
    if (!this.reduced) {
      lanternSky(c,t,0,0,1280,710,this.lite,.041);
      c.fillStyle="#cee7ff";
      for(let i=0;i<(this.lite?22:79);i++){
        const x=(28800+349.82*i-t*(52+i%8*26))%1300;
        const y=80+i*182.52%560;
        c.globalAlpha=.34+.31*Math.sin(i*3.17+3*t);
        if (i%7===1) glint(c,x,y,3.3,i);
        else c.fillRect(x,y,f.dashing?16:2,1.6);
      }
      const off=(t*172)%1536;
      c.globalAlpha=.8;
      c.drawImage(ridge,-off,623);
      c.drawImage(ridge,1536-off,623);
    }
    c.restore();
    if(arrival>0) return this.arrive(c,f,t,arrival);
    drawFlight(c,f,this.lite,this.reduced);
    c.save();
    c.translate(f.x,f.y);
    const lean=this.reduced?0:f.vy*.00064+(f.dashing ? .32 : 0);
    c.rotate(lean);
    if(f.invulnerable>0 && !this.reduced) c.globalAlpha=.78+.21*Math.sin(f.t*22);
    this.hero.draw(c,0,65,this.opts);
    c.restore();
  }
  // Choreograph the reunion in world coordinates. No second clock,
  // live prize state or spawned systems are needed for the finale.
  arrive(c,f,t,age) {
    const u=Math.min(1,age/1.35);
    const mix=u*u*(3-2*u);
    const x=f.x+(555-f.x)*mix;
    const y=f.y+(338-f.y)*mix-42*Math.sin(u*Math.PI);
    c.save();
    lanternSky(c,t,0,0,1280,720,this.lite);
    if(!this.lite) {
      firework(c,295,258,age-.24,"#ffd16a");
      firework(c,968,180,age-.58,"#9cfffb");
      firework(c,875,340,age-.94,"#ffc9ec");
      firework(c,409,127,age-1.27,"#fff0aa");
    }
    c.save();
    c.translate(x,y);
    c.scale(1+mix,1+mix);
    this.hero.draw(c,0,65,this.opts);
    c.restore();
    drawFestivalLamp(c,1370-629*(1-(1-u)**3),355+32*Math.sin(age*3)-116*Math.sin(u*Math.PI),t,72+60*mix);
    c.restore();
  }
}

function firework(c,x,y,age,color) {
  if(age<=0||age>1.36) return;
  const a=age/1.36, travel=1-(1-a)**3;
  c.save();
  c.translate(x,y+a*a*77);
  c.globalCompositeOperation="lighter";
  c.lineCap="round";
  c.strokeStyle=color;
  for(let i=0;i<48;i++){
    const dir=i*2.39996;
    const len=travel*(i%2===0?113:68)*(1+.12*Math.sin(i*37));
    const dx=Math.cos(dir)*len, dy=Math.sin(dir)*len;
    const tail=.65+.34*travel;
    c.globalAlpha=(1-a*a)*(.84+.15*Math.sin(i+age*22));
    c.lineWidth=1.3+1.1*(1-a);
    c.beginPath();
    c.moveTo(dx*tail,dy*tail-7*a);
    c.lineTo(dx,dy);
    c.stroke();
    if(i%3===0) glint(c,dx,dy,5*(1-a),dir,.23);
  }
  c.restore();
}
