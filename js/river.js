import { strokes } from "./springArt.js";
import { sound, fxAudio } from "./audio.js";
import { FIXED_DT, MAX_FRAME_DT } from "./perf.js";

export const styles=["金丝柳","碧玉花","胭脂心","福满天"];
export const greetings=["新春如意","所愿皆成","岁岁平安","万事胜意","福满人间"];
const colors=["#ffbd56","#ffebac","#7ef9fd","#b097ff","#ff6181","#ff9244"];
const tau=Math.PI*2, W=1600, H=900;
let tiles;
function flare(color){
  const t=document.createElement("canvas");
  t.width=t.height=48;
  const c=t.getContext("2d"),g=c.createRadialGradient(24,24,0,24,24,24);
  g.addColorStop(0,"#fff");g.addColorStop(.12,"#fff8db");g.addColorStop(.25,color);
  g.addColorStop(.53,color+"4a");g.addColorStop(1,color+"00");c.fillStyle=g;c.fillRect(0,0,48,48);
  return t;
}
const heart=(a)=>16*Math.sin(a)**3;
const yHeart=(a)=>-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a);
// Keep a short, single-column name. It never goes into the save or filename.
export const signature = text => Array.from(String(text||"").replace(/[\s\p{Cc}\p{Cf}]/gu,"")).slice(0,8).join("");

export class River {
  constructor(canvas,low,reduced,special) {
    this.canvas=canvas;
    this.c=canvas.getContext("2d",{alpha:false});
    this.bg=new Image();
    this.bg.onload=()=>this.draw();
    this.bg.src="./art/springRiver.webp";
    this.lite=low||reduced;
    this.reduced=reduced;
    this.special=special;
    this.count=this.lite?460:1050;
    this.pool=Array.from({length:this.count},()=>({x:0,y:0,vx:0,vy:0,age:0,dur:0,tint:0,size:0,fall:0}));
    this.head=this.acc=this.elapsed=this.cd=this.cue=0;
    this.style=special?3:0;
    this.wish=0;
    this.auto=!reduced;
    this.frozen=false;
    this.next=1.1;
    tiles??=colors.map(flare);
    canvas.width=W;canvas.height=H;
    this.burst(720,295,this.style);
    if(!reduced)this.burst(1100,223,1);
    for(let i=0;i<90;i++)this.step();
    this.next=this.elapsed+.8;
    this.draw();
  }
  spark(x,y,u,v,tint,size,dur,fall){
    const p=this.pool[this.head];
    this.head=(this.head+1)%this.count;
    p.x=x;p.y=y;p.vx=u;p.vy=v;p.tint=tint;p.size=size;p.dur=dur;p.fall=fall;p.age=0;
  }
  burst(x,y,type) {
    const n=this.lite?65:155;
    if(type===3){
      for(const points of strokes){
        for(let i=1;i<points.length;i++){
          const [ax,ay]=points[i-1], [bx,by]=points[i];
          const len=Math.ceil(Math.hypot(ax-bx,ay-by)/(this.lite?8:4));
          for(let k=0;k<=len;k++){
            this.spark(x,y,(ax+(bx-ax)*k/len-100)*2.9,(ay+(by-ay)*k/len-100)*2.9-23,k%2,18,2.65,28);
          }
        }
      }
    }else for(let i=0;i<n;i++){
      const a=i*tau/n, v=Math.random(), q=v<.72?1:.57;
      let vx,vy;
      if(type===2){
        vx=17*heart(a)*q;vy=17*yHeart(a)*q;
      }else{
        const d=type===1?((.68+.32*Math.cos(5*a))*q+.05*v)*320:130+Math.sqrt(v)*220;
        vx=Math.sin(a)*d;vy=Math.cos(a)*d;
      }
      this.spark(x,y,vx,vy-32,2*type+(i%2),9+v*11,1.7+.85*v,type===0?156:42);
    }
    if(!this.reduced) this.spark(x,y,0,0,type===3?0:type*2,185,.23,0);
  }
  launch(x,y,type=this.style) {
    if(this.frozen||this.cd>0||!Number.isFinite(x+y)||!Number.isInteger(type)||type<0||type>(this.special?3:2))return;
    this.cd=.16;
    const tx=Math.max(155,Math.min(1445,x)),ty=Math.max(157,Math.min(508,y));
    this.burst(tx,ty,type);
    sound(154,.3,.032,.18,0,"triangle");fxAudio("pop");
  }
  step(){
    this.elapsed+=FIXED_DT;
    this.cd-=FIXED_DT;
    if(this.auto && this.elapsed>=this.next){
      const i=++this.cue;
      this.launch(315+(i*383%970),180+(i*139%228),i%(this.special?4:3));
      this.next=this.elapsed+(i%3?1.14:1.78);
    }
    const drag=.987;
    for(let i=0;i<this.count;i++){
      const p=this.pool[i];
      if(p.age>=p.dur)continue;
      p.age+=FIXED_DT;
      p.x+=p.vx*FIXED_DT;p.y+=p.vy*FIXED_DT;
      p.vx*=drag;p.vy=p.vy*drag+p.fall*FIXED_DT;
    }
  }
  draw(){
    const c=this.c;
    if(!this.bg.naturalWidth)return;
    c.drawImage(this.bg,0,0,W,H);
    c.save();
    c.globalCompositeOperation="lighter";
    c.lineWidth=this.lite?1.5:1;
    for(let i=0;i<this.count;i++){
      const p=this.pool[i];
      if(p.age>=p.dur)continue;
      const a=1-p.age/p.dur,r=p.size*(.42+.58*a);
      const w=.84+.16*Math.cos(i+this.elapsed*17);
      c.globalAlpha=(this.reduced?.55:.86)*Math.min(1,1.7*a)*w;
      c.drawImage(tiles[p.tint],p.x-r/2,p.y-r/2,r,r);
      if(this.lite || p.size>50)continue;
      c.globalAlpha*=.5;
      c.strokeStyle=colors[p.tint];
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-.115*p.vx,p.y-.115*p.vy);c.stroke();
      if(p.age<1.3){
        c.globalAlpha*=.42;
        c.drawImage(tiles[p.tint],p.x-.22*p.vx-3,p.y-.22*p.vy-3,7,7);
      }
    }
    c.restore();
  }
  tick(dt){
    if(this.frozen && this.bg.naturalWidth)return;
    this.acc+=Math.min(dt,MAX_FRAME_DT);
    while(this.acc>=FIXED_DT){this.step();this.acc-=FIXED_DT;}
    this.draw();
  }
  write(c,name){
    c.fillStyle="#26091bd6";c.beginPath();c.roundRect(68,332,123,387,56);c.fill();
    c.lineWidth=2;c.strokeStyle="#ffd88e";c.stroke();
    c.font='bold 64px "STKaiti","KaiTi","Songti SC",serif';
    c.textAlign="center";c.fillStyle="#ffe5aa";
    for(let i=0;i<4;i++)c.fillText(greetings[this.wish][i],129,423+74*i);
    c.fillStyle="#b82d24";c.fillRect(107,671,44,42);
    c.font='bold 28px "KaiTi",serif';c.fillStyle="#fff1ca";c.fillText("春",129,702);
    const by=signature(name);
    if(!by)return;
    const letters=Array.from(by);
    c.fillStyle="#841929ec";
    c.beginPath();c.roundRect(202,366,56,76+letters.length*36,26);c.fill();
    c.lineWidth=1.5;c.strokeStyle="#ffdaa0";c.stroke();
    c.font='bold 30px "STKaiti","KaiTi","Songti SC",serif';
    c.fillStyle="#fff2cb";
    letters.forEach((v,i)=>c.fillText(v,230,410+36*i,44));
    c.fillStyle="#ffd697";c.fillText("贺",230,420+36*letters.length);
  }
  // This layer is only regenerated on edit and export, never in tick().
  lettering(c,name){
    c.save();
    c.clearRect(0,0,320,H);
    this.write(c,name);
    c.restore();
  }
  postcard(name){
    if(!this.bg.naturalWidth)return false;
    const t=document.createElement("canvas");t.width=W;t.height=H;
    const c=t.getContext("2d");
    c.drawImage(this.canvas,0,0);
    this.write(c,name);
    const a=document.createElement("a");
    a.href=t.toDataURL("image/png");a.download="铃谷纪行 · "+greetings[this.wish]+".png";
    a.click();
    return true;
  }
}
