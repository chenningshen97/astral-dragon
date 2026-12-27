import {sound} from "./audio.js";
import {care} from "./cubCare.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";

const {cos,sin,PI,min,max}=Math;
const TAU=2*PI;
const REEDS=[[.19,.872],[.865,.871],[.527,.94]];
const NEAR=.064;
const W=1672,H=941;
const notes=["山风轻了一点。第一颗星睡进水里。","第二颗落在尾巴尖，惹得它连打两个喷嚏。","第三颗藏进铃铛，今晚走哪儿都有星光。"];
export function soak(s){
  const a=s.moments;
  a.warmth=300;
  a.baths=min(99999,a.baths+1);
  if(s.nian?.wins&&s.nian.follow)care(s.nian,"tea");
}
export function findStar(m,bit,x,y){
  const mark=REEDS[bit];
  if(!mark||!(Math.hypot(mark[0]-x,(mark[1]-y)*.63)<=NEAR))return false;
  if(bit===2)m.stars=min(99999,m.stars+1);
  return true;
}
const instruction="水面落了三颗星，试着轻点发亮的涟漪。";
const markup=`<section class="onsen-stage" aria-label="月隐温泉">
 <canvas aria-label="月光温泉，点击水面掬起星光"></canvas>
 <div class="oyu-interface">
   <div class="oyu-top"><button data-spring="leave"><span>‹</span> 归途 <kbd>Esc</kbd></button>
   <button data-spring="hide">藏起界面 <kbd>空格</kbd></button></div>
   <div class="oyu-text">
     <div class="oyu-crest"><i></i>山海行纪　·　隐泉<i></i></div>
     <h1>月隐温泉</h1>
     <div class="oyu-verse" role="status"></div>
     <div class="oyu-effect">暖意　·　探索移速 +12%　持续 5 分钟</div>
     <button class="oyu-bathe" data-spring="soak"><span>临水沐足</span> <kbd>F</kbd></button>
     <div class="oyu-hint">点触水面　·　掬星 <b>0 / 3</b></div>
   </div>
 </div>
 <button data-spring="show">显示界面 <kbd>空格</kbd></button>
</section>`;
function glowTex(){
  const cv=document.createElement("canvas");cv.width=cv.height=128;
  const ctx=cv.getContext("2d"),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"#fff5d0");g.addColorStop(.27,"#f9dceb80");g.addColorStop(1,"#dbc3fc00");
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return cv;
}
function star(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.77,y);c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.77,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}

export class Onsen {
  constructor(root,s,assets,lite,save,close){
    this.root=root;this.s=s;this.assets=assets;this.lite=lite;this.save=save;this.close=close;
    root.innerHTML=markup;
    this.node=root.querySelector(".onsen-stage");
    this.canvas=this.node.querySelector("canvas");
    this.canvas.width=W;this.canvas.height=H;
    this.c=this.canvas.getContext("2d");
    this.verse=this.node.querySelector(".oyu-verse");
    this.verse.textContent=s.nian.wins?"换一身藤花浴衣，挨着小家伙坐下。\n只听见它的小铜铃，一声，两声。":"石桥下，有只小年兽朝你挥挥爪子。\n先换身藤花浴衣，陪它坐一会儿吧。";
    this.rings=Array.from({length:12},()=>({age:2,x:0,y:0}));
    this.cursor=this.t=this.rewardTime=this.elapsed=this.found=this.paintAge=0;
    this.hidden=this.done=false;
    this.lamp=glowTex();
    this.node.onclick=e=>{
      const button=e.target.closest("[data-spring]");
      if(button){
        if(button.dataset.spring==="leave")this.close();
        else if(button.dataset.spring==="soak")this.start();
        else this.toggle();
        return;
      }
      const r=this.canvas.getBoundingClientRect();
      this.touch((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    };
    this.paint();
  }
  key(key){
    if(key==="Escape"){if(this.hidden)this.toggle();else this.close();}
    else if(key==="KeyF"||key==="Enter")this.start();
    else if(key==="Space")this.toggle();
  }
  toggle(){
    this.hidden=!this.hidden;
    this.node.classList.toggle("oyu-hidden",this.hidden);
  }
  start(){
    if(this.rewardTime>0||this.done)return;
    this.verse.textContent="双脚浸进暖水，肩膀慢慢放松。\n它也试探着，把小爪轻轻探了进去。";
    this.rewardTime=3.6;
    this.node.querySelector(".oyu-bathe").disabled=true;
    this.node.querySelector(".oyu-bathe span").textContent="暖意渐生";
    this.ripple(.68,.84);this.ripple(.82,.85);
    sound(712,.58,.035,.73);
  }
  ripple(x,y){
    const v=this.rings[this.cursor];
    v.x=x*W;v.y=y*H;v.age=0;
    this.cursor=(this.cursor+1)%this.rings.length;
  }
  touch(x,y){
    if(y<.78||x<0||x>1||y>1)return;
    this.ripple(x,y);
    if(findStar(this.s.moments,this.found,x,y)){
      this.verse.textContent=notes[this.found++];
      this.node.querySelector(".oyu-hint b").textContent=this.found+" / 3";
      if(this.found===3)this.save();
      sound(1020+this.found*127,.48,.035,.87);
    }else{
      sound(505,.18,.014,.47);
      if(!this.rewardTime&&!this.found)this.verse.textContent=instruction;
    }
  }
  tick(dt){
    this.elapsed+=min(dt,MAX_FRAME_DT);this.paintAge+=dt;
    while(this.elapsed>=FIXED_DT){
      this.elapsed-=FIXED_DT;
      this.t+=FIXED_DT;
      for(let j=0;j<this.rings.length;j++)this.rings[j].age+=FIXED_DT;
      if(this.rewardTime>0){
        this.rewardTime=max(0,this.rewardTime-FIXED_DT);
        if(!this.rewardTime){
          this.done=true;soak(this.s);this.save();
          this.node.querySelector(".oyu-bathe span").textContent="暖意盈身";
          this.verse.textContent=this.found===3?"三颗星随你回家，铃声叮当。\n脚步也轻快起来了。":"热腾腾的暖意漫到指尖。\n"+instruction;
          sound(942,.69,.027,.93);
        }
      }
    }
    if(this.paintAge>(this.lite?1/30:1/60)-.0001){
      this.paintAge=0;
      this.paint();
    }
  }
  paint(){
    const t=this.t,c=this.c,light=this.lamp;
    if(!this.assets.onsen?.width)return;
    c.drawImage(this.assets.onsen,0,0,W,H);
    c.save();
    c.globalCompositeOperation="lighter";
    c.fillStyle="#fff2c2";
    if(!this.lite){
      for(let j=0;j<46;j++){
        const u=(.077*t+.6823*j)%1;
        const x=38+(j*83)%657+sin(u*6+j*5)*53;
        const y=(j*227)%506-u*82+108+sin(u*14)*9;
        c.globalAlpha=sin(PI*u)*(.54+.37*sin(2*t+j));
        c.drawImage(light,x-16,y-16,32,32);
        star(c,x,y,3+sin(t*4+j));
      }
      // Warm lantern bloom, tiny gifts of light on the ripples.
      c.globalAlpha=.28+.05*sin(t*3);
      c.drawImage(light,1435,279,246,270);
      c.drawImage(light,660,115,169,184);
      for(let k=0;k<45;k++){
        const e=t*1.6+k*2.43,X=150+(k*253)%1400+sin(e)*17,Y=791+(k*79)%98;
        c.globalAlpha=max(0,cos(e))*.58;
        c.beginPath();c.ellipse(X,Y,9+6*sin(e),.8,0,0,TAU);c.fill();
      }
      for(let j=0;j<18;j++){
        const u=(.09*t+j*.27)%1;
        const x=13+j*94+cos(3.6*u+j)*78,y=831-304*u+sin(16*u)*16;
        c.globalAlpha=.084*sin(u*PI)*(this.rewardTime>0?2:1);
        c.drawImage(light,x-245,y-124,490,248);
      }
      for(let j=0;j<16;j++){
        const u=(.067*t+j*.37)%1;
        const x=32+j*100-164*u+46*cos(u*12+j);
        const y=-8+u*899;
        c.globalAlpha=.7*sin(PI*u);
        c.fillStyle=j%2?"#ffafd1":"#dbb6ff";
        c.beginPath();c.ellipse(x,y,4+1.84*sin(u*12+j),8,sin(u*14+j),0,TAU);c.fill();
      }
    }
    c.lineWidth=2;
    c.strokeStyle="#e7fffa";
    if(this.found<3){
      const loc=REEDS[this.found],x=loc[0]*W,y=loc[1]*H;
      const size=this.lite?21:21+4*sin(4*t);
      c.globalCompositeOperation="source-over";
      c.globalAlpha=.66;c.fillStyle="#0b4679";
      c.beginPath();c.ellipse(x,y+8,size*2.64,size*.83,0,0,TAU);c.fill();
      c.globalCompositeOperation="lighter";
      c.globalAlpha=1;c.fillStyle="#ffe185";
      c.drawImage(light,x-58,y-49,116,98);star(c,x,y,size);
      c.globalAlpha=.82;c.beginPath();c.ellipse(x,y+8,size*2.64,size*.83,0,0,TAU);c.stroke();
    }
    for(let i=0;i<this.rings.length;i++){
      const v=this.rings[i],age=v.age;
      if(age>=1.62)continue;
      const k=age/1.62;
      for(let j=0;j<3&&k>=.12*j;j++){
        const r=4+164*(k-.12*j);
        c.globalAlpha=(1-k)*.88;
        c.beginPath();c.ellipse(v.x,v.y,r,r*.26,0,0,TAU);c.stroke();
      }
    }
    c.restore();
  }
  destroy(){
    this.node.onclick=null;
    this.root.innerHTML="";
  }
}
