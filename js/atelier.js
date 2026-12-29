import {dressLayer,weatherProp} from "./brocade21.js";
// Atelier · sockets in the painted 314px front cel. The chest, shoulders,
// flared sleeves, fringe and temple jewellery have separate pivots. No second
// pair of arms is drawn over a resting sprite. The exposed bits of the lining
// and the hidden curls are painted once, when fitting a costume.
import {drawExpression,eyeMasks,shiftEyes,drawFeeling} from "./expression.js";

const PI=Math.PI;
const {sin,cos,exp,min,max,abs}=Math;
const unit=t=>max(0,min(1,t));
function ramp(t,a,b){
  const k=unit((t-a)/(b-a));
  return k*k*(3-2*k);
}
function envelope(t,start,rise,fall,end){
  return ramp(t,start,rise)*(1-ramp(t,fall,end));
}

const plates=new WeakMap(), ankles=new WeakMap();
// Front cels have overlapping shoes. Move the pair from the same pivot
// there, and only the near boot in profile. The knee is above the mask.
const heelAt=[
 [185,246,201,247], [157,259,176,259], [103,247,144,248], [157,261,189,262],
 [124,257,157,256], [124,258,161,257], [124,258,158,258], [124,258,160,257],
 [124,258,157,258], [124,258,155,258], [124,258,157,258], [124,258,156,258]
];
const ankleMasks=[];
function fitBoots(src){
  let soles=ankles.get(src);
  if(!soles){
    soles=document.createElement("canvas");
    soles.width=4*80;soles.height=3*72;ankles.set(src,soles);
  }
  const c=soles.getContext("2d"),w=src.width/4,h=src.height/4;
  c.clearRect(0,0,soles.width,soles.height);
  for(let i=0;i<12;i++){
    const [x,y]=heelAt[i],col=i%4,row=i>>2;
    if(!ankleMasks[i]){
      const p=new Path2D("M-160 -160H474V474H-160Z M"+x+" "+y+"h80V314h-80Z");
      ankleMasks[i]=p;
    }
    c.drawImage(src,(col+x/314)*w,(row+(y-3)/314)*h,80*w/314,(317-y)*h/314,col*80,row*72,80,317-y);
  }
}
function heel(c,src,rig,i){
  const sheet=ankles.get(src);
  if(!sheet||i>=12)return;
  const a=heelAt[i];
  // Toe roll is synchronized to distance, including during a slow turn.
  const angle=rig.acting.ankle*(i<4?1:.43)+.054*rig.turnBank;
  if(Math.abs(angle)<.003)return;
  c.save();
  hinge(c,a[2],a[3],angle);
  c.drawImage(sheet,(i%4)*80,(i>>2)*72,80,317-a[1],a[0],a[1]-3,80,317-a[1]);
  c.restore();c.clip(ankleMasks[i],"evenodd");
}

const front=314;
// Each plate is a crop, not a full copy of the atlas. Pivots are identical
// across the undecorated and fitted versions.
const boxes=[
  [38,109,240,184], // back hair, bodice, grounded boots
  [78,12,172,144],  // face and horns
  [137,0,54,40],    // top curl
  [173,141,31,36],  // shoulder
  [26,196,83,53],   // tail
  [178,160,49,42],  // cuff and hand
  [139,59,48,57],   // fringe between the brows
];
export function fitActor(src,hair=0){
  if(!src?.width || typeof document==="undefined" || typeof Path2D==="undefined")return;
  prepareLooseEnds();
  fitBoots(src);
  eyeMasks();
  let platesForSheet=plates.get(src);
  if(!platesForSheet){
    platesForSheet=boxes.map(box=>{
      const cv=document.createElement("canvas");
      cv.width=box[2]*2;cv.height=box[3]*2;
      return cv;
    });
    plates.set(src,platesForSheet);
  }
  let c;
  function part(i){
    const cv=platesForSheet[i];
    c=cv.getContext("2d");
    c.setTransform(2,0,0,2,-2*boxes[i][0],-2*boxes[i][1]);
    c.clearRect(0,0,front,front);
  }
  function stamp(contour){
    c.save();
    if(contour)c.clip(new Path2D(contour));
    c.drawImage(src,src.width*.75,src.height*.25,src.width*.25,src.height*.25,0,0,front,front);
    c.restore();
  }
  function stroke(path,fill,line,width=1){
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
  }
  part(0);
  const dark=["#705781","#904960","#3e5e87","#844655","#2c5a72"][hair];
  const mid=["#bba6d6","#e3a6c7","#8ac9ec","#e5b7c8","#99cddf"][hair];
  const pale=["#f4ecfc","#fbe3ef","#e7f8ff","#fcf1ef","#e1fbff"][hair];
  for(let i=0;i<2;i++){
    c.save();
    if(i===1){c.translate(320,0);c.scale(-1,1);}
    // The original sword is on the left. Use the clean outer curl from
    // the right for both sides and paint only its missing inner shadow.
    const g=c.createLinearGradient(198,151,216,209);
    g.addColorStop(0,dark);g.addColorStop(.38,mid);g.addColorStop(.72,mid);g.addColorStop(1,dark);
    stroke("M155 119L191 115Q218 125 228 157Q253 172 230 200Q226 207 207 210L166 194Z",g,dark,1.7);
    stamp("M188 121L207 120L213 133L216 139L230 147L240 151L263 154L275 179L252 209L223 214L218 202L225 192L224 178L216 175L214 169L190 157Z");
    stroke("M213 167C188 158 175 182 182 189C186 195 200 196 207 188Q201 189 200 183C197 176 205 169 213 167",mid,dark,1.3);
    stroke("M185 178Q192 165 207 169Q199 170 193 175Q198 169 185 178",pale);
    stroke("M199 179Q208 164 227 174Q206 176 205 187C205 199 219 198 223 193Q220 204 208 203Q191 200 199 179",mid,dark);
    stroke("M204 183Q206 175 217 174Q207 178 206 187L205 185Q204 182 204 183",pale);
    c.restore();
  }
  stamp("M134 137H185V156L181 163Q178 172 181 178L192 192L212 207L244 226L271 225V261H170L169 237H148L128 242V274H86L74 218L99 206L125 196L138 179L145 170L135 160Z");
  // Replace both stepping legs with the single planted illustration.
  for(let i=0;i<2;i++){
    c.save();
    if(i){c.translate(310,0);c.scale(-1,1);}
    stamp("M155 225L180 224L189 292H155Z");
    c.restore();
  }
  stamp("M130 198L184 199L180 220Q164 232 151 225Q140 224 130 222Z");
  part(1);
  stamp("M75 43L139 6V36L174 37L185 6H240L241 99L229 110L224 115L218 123L205 133L191 140Q161 151 139 140L119 134L101 127L92 109L83 86Z");
  const fringe="M154 61Q138 86 155 102L160 105L160 101Q166 105 170 104Q166 100 168 92L178 94Q165 90 162 66Z";
  stroke(fringe,pale);
  part(6);stamp(fringe);
  part(2);
  stamp("M137 0H191V39H137Z");
  part(3);
  stamp("M173 142Q187 141 190 156Q195 156 195 164Q200 164 201 169L184 176L179 167Q182 160 173 157Z");
  part(4);
  stamp("M31 205L66 201Q79 207 85 211L95 219L89 224L99 239Q102 245 100 247L52 248H32Z");
  part(5);
  stamp("M179 167Q188 162 195 164Q203 165 214 169V177Q227 181 222 190Q217 199 210 197L204 191L197 197L181 178Z");
}

function part(c,plates,i){
  const box=boxes[i];
  c.drawImage(plates[i],box[0],box[1],box[2],box[3]);
}
function hinge(c,x,y,a){
  c.translate(x,y);c.rotate(a);c.translate(-x,-y);
}

// The sleeves already include the hands. Lift the shoulder into the gesture
// before rotating the puffed cuff, without mirroring the hair clip.
function sleeve(c,p,side,arc,reach,lift,bend){
  c.save();
  if(side<0){c.translate(320,0);c.scale(-1,1);}
  c.translate(180,150-lift);c.rotate(arc);
  c.scale(reach,reach);
  c.translate(-180,-150);
  part(c,p,3);
  hinge(c,191,168,bend);
  // Grow the reach at the shoulder, keeping the fist and seam on model.
  const wrist=1-.42*(reach-1);
  c.translate(191,168);c.scale(wrist,wrist);c.translate(-191,-168);
  part(c,p,5);
  c.restore();
}

export class Acting {
  constructor(){this.reset();}
  reset(){
    this.kind="";
    this.right=this.left=this.head=this.nod=this.gaze=this.blink=0;
    this.bendL=this.bendR=this.effort=this.chest=this.brake=this.pivot=this.fatigue=0;
    this.reveal=this.turn=this.previousSpeed=this.previousX=0;
    this.swordPhase=this.recoil=0;
    this.shade=this.warm=this.chill=this.wave=this.restTime=this.notice=this.curious=0;
    this.wasArmed=this.fieldShade=false;
    this.exhale=0;
    this.sun=false;
    this.bangs=this.bangsRate=this.hairWind=this.hairRate=0;
    this.ankle=0;
    this.focus=false;
    this.appearance=-1;
    this.variant=0;this.wind=false;
    this.kindTimer=0;this.lookTime=this.aimX=this.aimY=this.eyeX=this.eyeY=0;
    this.trackX=this.trackY=this.recover=this.feel=this.rise=0;
    this.emotion=this.request=this.weather="";
    this.sit=0;
  }
  lookAt(dx,dy){
    if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
    const dist=Math.hypot(dx,dy);
    const range=1-ramp(dist,130,290);
    if(dist<=78&&!this.focus&&this.notice<=0)this.notice=3.8;
    this.focus=dist<=78;
    this.lookTime=range>0?2.5:0;
    this.aimX=range*max(-1,min(1,dx/81));
    this.aimY=range*max(-1,min(1,dy/80));
  }
  // A glance leads the head turn. Relax after the pointer leaves the character.
  emotions(p,h,quiet,t,sp){
    const sign=p.face<0?-1:1;
    this.lookTime=max(0,this.lookTime-h);
    this.notice=max(0,this.notice-h);
    const watching=quiet&&this.lookTime>0&&this.kind!=="rubEyes";
    this.curious=watching&&this.focus?envelope(3.8-this.notice,.1,.37,1.02,1.48):0;
    this.eyeX+=((watching?this.aimX*sign:0)-this.eyeX)*(1-exp(-h*23));
    this.eyeY+=((watching?this.aimY:0)-this.eyeY)*(1-exp(-h*23));
    this.trackX+=(this.eyeX-this.trackX)*(1-exp(-h*7));
    this.trackY+=(this.eyeY-this.trackY)*(1-exp(-h*7));
    if(p.hitTimer>0||p.knockbackTimer>0)this.recover=2.35;
    else this.recover=max(0,this.recover-h);
    const emotion=this.fatigue>.5?"sad":this.recover>0?"angry":this.request||
      (this.curious>.05?"shy":this.kind==="catchDrop"?"surprise":this.kind==="dress"?"shy":this.kind==="stretch"?"happy":"");
    if(emotion!==this.emotion&&this.feel<.03)this.emotion=emotion;
    this.feel+=((emotion&&this.emotion===emotion&&quiet?1:0)-this.feel)*(1-exp(-h*15));
    if(!quiet)return;
    this.head+=this.trackX*.106-.069*this.curious;
    this.nod+=.85*sin(2*PI*this.curious);
    this.nod+=this.trackY*4.7;
    this.gaze+=this.eyeX;
    if(this.emotion==="shy"){
      this.head+=.13*this.feel;
      this.nod+=3.7*this.feel;
      this.blink=max(this.blink,this.feel*ramp(this.feel,.51,.92));
    }
    if(this.emotion==="happy")this.nod-=2.3*this.feel;
    if(this.emotion==="surprise")this.nod-=4.6*this.feel;
    if(this.emotion==="angry")this.head-=.079*this.feel;
    // A wounded character lets the wrist settle before drawing the sword back.
    if(this.swordPhase>0){
      this.nod+=this.recoil*(2+6*this.fatigue);
      this.head+=this.recoil*(.082+.078*this.fatigue);
      sp.tilt+=sign*.037*this.recoil*this.fatigue;
    }

  }
  setOutfit(o,fit){
    if(!o)return;
    const key=(o.dress||0)*25+(o.hair||0)*5+(o.wings||0)+
      ((fit?.suit??-1)+1)*125+(fit?.ornament||0)*3000+(fit?.cape||0)*45000;
    if(this.appearance!==-1&&key!==this.appearance)this.reveal=1.46;
    this.appearance=key;
  }
  update(p,sp,dt,t,st,quiet,gesture,ap){
    this.reveal=max(0,this.reveal-dt);
    this.fatigue+=((this.wind?1:0)-this.fatigue)*(1-exp(-dt*4));
    const speed=p.gait?.speed||0;
    const vx=p.vx||0;
    const roll=sp.fx==="run"?sin((p.gait?.phase||0)*PI+.47)*.18*min(speed,1.1):0;
    this.ankle+=(roll-this.ankle)*(1-exp(-dt*32));
    const directed=(p.dir?.x||0);
    const sign=abs(vx)>6?Math.sign(vx):Math.sign(directed);
    if(st==="Turn"||st==="Stop"||quiet || sp.fx==="run"){
      const change=abs(this.previousX-vx)/300;
      if(change>.44 && this.previousX*vx<0)this.turn=.22;
      this.brake=unit(this.brake*exp(-dt*15)+max(0,this.previousSpeed-speed));
      this.pivot=this.pivot*exp(-dt*13)+(this.previousX-vx)/330;
      this.pivot=min(1,max(-1,this.pivot));
    }else this.pivot=this.brake=0;
    this.turn=max(0,this.turn-dt);
    this.previousX=vx;this.previousSpeed=speed;
    const dress=this.reveal>0?1-this.reveal/1.46:0;
    const show=quiet?envelope(dress,.01,.41,.59,.98):0;
    const stop=this.brake;
    const headLean=sin(t*1.87)*.018;
    this.chest=sin(t*6.54-.39*cos(t*6.54));
    this.nod=0;this.head=headLean;
    this.left=.025*cos(t*2.4);
    this.right=.027*sin(t*2.6);
    this.bendL=this.bendR=this.effort=this.blink=this.gaze=0;
    this.kind="";
    this.sit=0;
    this.rise=0;
    if(quiet&&show){
      this.kind="dress";
      this.right-=.86*show;
      this.left-=.69*show;
      this.bendR=.24*show*sin(dress*PI*2);
      this.bendL=-.18*show*sin(dress*PI*2);
      this.head+=.15*sin(2*PI*dress)*show;
      this.blink=envelope(dress,.1,.2,.28,.44);
    }else if(quiet && gesture){
      this.kind=gesture;
      if(gesture==="fixHair" || gesture==="touchHorn"){
        const horn=gesture==="touchHorn";
        const arc=envelope(ap,.04,.41,.69,.98);
        const brush=sin((ap-.37)*PI*6)*envelope(ap,.32,.45,.66,.82);
        this.effort=(horn?1:.28)*arc;
        this.head+=(horn?.38:.126)*arc+.026*brush;
        this.nod=arc*(horn?10:2.6);
        this.right+=arc*(horn?-1.82:-1.48)+.068*brush;
        this.bendR=.17*brush-.26*sin(PI*arc);
        this.left-=.19*arc;
        this.gaze=arc;
        this.blink=envelope(ap,.4,.47,.56,.65);
      }
      if(gesture==="stretch" || gesture==="yawn"){
        const arms=envelope(ap,.08,.39,.60,.92);
        const reach=gesture==="stretch";
        this.head+=.106*arms*sin(ap*PI*2);
        this.nod=1.8*envelope(ap,.02,.13,.19,.3)-4*arms;
        this.left-=(reach?1.91:.34)*arms;
        this.right-=(reach?1.86:.43)*arms;
        this.effort=.5*arms;
        this.bendL=reach?-.28*sin(PI*arms):-.45*arms;
        this.bendR=reach?-.24*sin(PI*arms):-.52*arms;
        this.blink=envelope(ap,.11,.36,.56,.80);
      }
      if(gesture==="lookPet")this.nod=3*sin(PI*ap);
      if(gesture==="rubEyes"){
        const reach=envelope(ap,.03,.34,.75,.97);
        const rub=sin(ap*PI*13)*envelope(ap,.31,.42,.65,.78);
        this.right-=(2.10+.10*rub)*reach;
        this.effort=-1.08*reach;
        this.bendR=-.18*reach+.09*rub;
        this.head+=.18*reach+.033*rub;
        this.blink=envelope(ap,.20,.30,.77,.86);
        this.nod=7.8*reach;
        this.left+=.05*reach;
      }
      if(gesture==="chaseStar"){
        const reach=envelope(ap,.11,.41,.67,.94);
        const wave=sin(ap*PI*5)*reach;
        this.right-=1.12*reach+.09*wave;
        this.bendR=-.23*reach+.1*wave;
        this.head+=.19*reach-.072*wave;
        this.nod=reach*(-5-3*sin(ap*PI*2));
        this.gaze=.88*reach;
        this.left-=.17*reach;
        this.blink=envelope(ap,.62,.67,.71,.78);
      }
      if(gesture==="catchDrop"){
        const reach=envelope(ap,.03,.41,.68,.94);
        this.right-=1.12*reach;
        this.bendR=-.21*reach;
        this.rise=reach;
        this.nod=-5*reach+2.6*sin(ap*PI*2)*reach;
        this.head+=.124*reach;
        this.gaze=.9*reach;
        this.blink=envelope(ap,.61,.68,.72,.78);
      }
      if(gesture==="sit"){
        this.sit=envelope(ap,.025,.146,.855,.982);
        this.nod=6*this.sit;
        this.head-=.082*this.sit;
        this.left-=.1*this.sit;
        this.right-=.14*this.sit;
        sp.squashY*=1-.076*this.sit;
      }
    }
    if(quiet&&this.fatigue>.01){
      const f=this.fatigue;
      this.nod+=f*(3.3-2.3*this.chest);
      this.head+=f*(.082+.024*this.chest);
      this.left+=.21*f;this.right+=.18*f;
    }
    if(quiet || sp.fx==="run" || st==="Stop" || st==="Turn"){
      sp.tilt+=this.pivot*.048+sign*stop*.008-sign*.038*sin(PI*this.turn/.22);
      sp.squashY*=1-.055*stop;
    }
    if(quiet){
      sp.squashY*=1+show*.032+.016*this.fatigue*this.chest;
      sp.tilt+=sin(2*PI*dress)*show*.072;
    }
    // Follow the exact game timer. Keep the tip still for attacks and
    // never alter the 220 ms sheathe, the hitbox or the input window.
    this.swordPhase=quiet && p.drawn>0 ? ramp(p.peace||0,2.68,3.22) : 0;
    this.recoil=sin(PI*this.swordPhase);
    sp.tilt+=this.recoil*.055*sp.face;
    sp.squashY*=1-.024*this.recoil;
    // A release breath after the grip relaxes. Read the existing sheathing
    // clock so a new attack, a gesture or movement takes priority immediately.
    if(p.drawn>.8)this.wasArmed=true;
    if(p.peace>4.3||!quiet&&!p.drawn)this.wasArmed=false;
    this.exhale=this.wasArmed&&quiet&&!gesture&&p.drawn===0&&p.peace>3.2?
      envelope(p.peace,3.22,3.5,3.66,4.26):0;
    if(this.exhale){
      this.right+=.19*this.exhale;
      this.left+=.1*this.exhale;
      this.head+=.06*this.exhale;
      this.nod+=3.7*this.exhale;
      this.blink=max(this.blink,envelope(p.peace,3.32,3.42,3.5,3.64));
      sp.squashY*=1-.016*this.exhale;
    }
    // Props are tied to a free hand. Travel, drawing the blade and a
    // manual gesture immediately release the hand back to the main rig.
    const free=quiet&&sp.row==="front"&&sp.index===7&&p.drawn===0&&!gesture&&!show&&this.fatigue<.3;
    this.restTime=free?this.restTime+dt:0;
    const ease=free?ramp(this.restTime,.38,.85):0;
    const now=this.restTime%6;
    const wet=this.weather==="rain"||this.weather==="storm";
    this.shade=wet?ease:0;
    this.chill=this.weather==="snow"?ease*envelope(now,.1,.85,2.46,3.0):0;
    this.warm=this.sun?ease*envelope(now,.25,1.05,3.76,4.33):0;
    this.wave=sin(t*11)*this.warm;
    if(this.chill){
      const rub=sin(t*23)*this.chill;
      this.left+=1.144*this.chill+.06*rub;
      this.right+=1.17*this.chill-.04*rub;
      this.effort+=1.4*this.chill;
      this.bendL=.13*rub;this.bendR=-.12*rub;
      this.nod+=3.4*this.chill;
      this.head+=.02*rub;this.gaze=-.2*this.chill;
    }
    if(this.shade||this.warm){
      this.right-=.36*this.shade+.47*this.warm+.14*this.wave;
      this.bendR+=.28*this.shade-.11*this.wave;
      this.head+=.057*this.shade-.025*this.wave;
      this.nod-=1.26*this.shade+.86*this.wave;
    }
    this.emotions(p,dt,quiet,t,sp);
    // Forelock and long hair have different moments of inertia. Substeps
    // keep both damped pivots stable after a long frame or focus change.
    const jet=max(-1,min(1,(p.vx||0)/260));
    const wind=.045*sin(t*2.6)+.017*cos(t*5.1)-.18*jet+.077*this.pivot;
    const force=.012*sin(t*3.9)+.018*this.trackX-.37*this.head-.027*this.wave;
    const count=Math.ceil(dt*120);
    for(let n=0;n<count;n++){
      const h=dt/count;
      this.hairRate+=((wind-this.hairWind)*110-14*this.hairRate)*h;
      this.hairWind+=this.hairRate*h;
      this.bangsRate+=((force-this.bangs)*220-18*this.bangsRate)*h;
      this.bangs=max(-.102,min(.102,this.bangs+this.bangsRate*h));
    }
  }
}

const silkColors=["#efdbff","#ffb5c3","#84ddff","#ffc56f","#8bfff2"];
export function dressFlourish(c,a,scale,dress=0){
  const colour=silkColors[dress];
  const u=1-a.reveal/1.46;
  if(u<=0||u>=1)return;
  const k=Math.sin(PI*u);
  c.save();
  c.scale(scale,scale);
  c.globalAlpha*=k;
  c.globalCompositeOperation="lighter";
  c.lineWidth=1.25;c.strokeStyle=colour;c.fillStyle=colour;
  for(let j=0;j<3;j++){
    const theta=u*PI*1.52+j*PI*2/3;
    const y=-6-u*113;
    const r=38+k*21;
    c.beginPath();c.ellipse(0,y,r,11,0,theta,theta+1.2*k);
    c.stroke();
    const x=r*cos(theta);
    c.save();c.translate(x,y+11*sin(theta));c.rotate(theta*.33);
    if(dress===1||dress===3){
      // Spring cherry and jinxiu plum blossoms.
      for(let n=0;n<5;n++){
        c.beginPath();c.ellipse(0,-4,1.94,3,0,0,2*PI);c.fill();c.rotate(PI*.4);
      }
    }else if(dress===2){
      c.beginPath();c.arc(0,0,5,0,2*PI);c.stroke();
      c.beginPath();c.arc(-1.4,-1.7,1.64,0,2*PI);c.fill();
    }else{
      c.beginPath();c.moveTo(0,-7);c.quadraticCurveTo(1,-1,4,0);c.quadraticCurveTo(1,1,0,7);
      c.quadraticCurveTo(-1,1,-4,0);c.quadraticCurveTo(-1,-1,0,-7);c.fill();
      if(dress===4){
        c.rotate(.79);c.strokeRect(-4,-4,8,8);
      }
    }
    c.restore();
  }
  c.restore();
}

// Only use the clean, weapon-free plate for planted gestures. Leave sword
// timings, moving feet and every authored battle frame under the main rig.
export function drawAtelier(c,image,rig,sp,drops,style,t,fit,socket){
  const p=plates.get(image);
  if(!p)return false;
  const a=rig.acting;
  const tail=.045+.24*rig.springs.tail.value+.08*sin(t*2.4);
  c.save();hinge(c,97,224,tail);
  part(c,p,4);c.restore();
  part(c,p,0);
  dressLayer(c,sp,fit,socket,rig.springs.skirt.value,rig.springs.tail.value);
  const up=a.effort*6;
  c.save();
  c.translate(0,a.nod);
  hinge(c,162,138,a.head);
  part(c,p,1);
  c.save();hinge(c,156,67,a.bangs);part(c,p,6);c.restore();
  c.save();
  hinge(c,152,37,.052*sin(t*3.6)+rig.springs.hair.value*.4);
  part(c,p,2);c.restore();
  drops(c,sp,style,rig.springs.charm.value,rig.springs.ribbon.value,false);
  shiftEyes(c,image,a.eyeX,a.eyeY);
  const mouth=max(a.kind==="yawn"?sin(PI*rig._sampleOpts.actionProgress):0,a.emotion==="surprise"?a.feel:0,
    a.fatigue*(.65+.33*a.chest));
  drawExpression(c,7,max(a.blink,rig.blinkAmount),t,max(rig.smile*(1-a.fatigue),.9*a.blink),mouth,rig.pose.lookX+a.gaze);
  drawFeeling(c,a,t);
  c.restore();
  sleeve(c,p,-1,a.left,a.kind==="stretch"?1+.24*a.effort:1,up,a.bendL);
  sleeve(c,p,1,a.right,1+.30*a.effort,up,a.bendR);
  weatherProp(c,a,t);
  if(a.kind==="chaseStar"){
    const u=rig._sampleOpts.actionProgress;
    c.save();c.globalCompositeOperation="lighter";
    const alpha=c.globalAlpha;
    for(let j=4;j>=0;j--){
      const q=max(0,u-j*.024),orbit=envelope(q,0,.34,.64,1);
      const x=230+43*(1-orbit)+17*sin(PI*q*3),y=59+55*orbit-11*cos(PI*q*5);
      c.globalAlpha=alpha*envelope(q,.01,.17,.79,.97)*(1-j*.18);
      c.fillStyle=j?"#ffed95":"#fffaac";const r=j?3:9+1.65*sin(PI*q*11);
      c.beginPath();c.ellipse(x,y,r,r*.3,-.23,0,2*PI);c.ellipse(x,y,r*.33,r,-.23,0,2*PI);c.fill();
    }
    c.restore();
  }
  if(a.rise>.66){
    const u=rig._sampleOpts.actionProgress;
    c.save();c.translate(231,125-62*max(0,1-u/.59));
    c.globalAlpha*=envelope(u,.22,.38,.69,.78);
    c.lineWidth=1.9;c.strokeStyle="#c8f7ff";c.fillStyle="#86c9ffc9";
    if(a.weather==="snow"){
      c.rotate(u*1.4);
      for(let i=0;i<6;i++){
        c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,9);
        c.moveTo(-3,5);c.lineTo(0,3);c.lineTo(3,5);c.stroke();
      }
    }else{
      c.beginPath();c.moveTo(0,-10);
      c.bezierCurveTo(1,-6,5,-4,5,0);c.arc(0,0,5,0,PI);
      c.quadraticCurveTo(-5,-4,0,-10);c.fill();c.stroke();
    }
    c.restore();
  }
  return true;
}
// Travel cels have three moving edges. The overlap stays hidden under the
// fixed part of the illustration at each pivot. No frame-time path building.
const drape=[];
function region(outer,ix,iy){
  return {path:new Path2D(outer),x:ix,y:iy};
}
function prepareLooseEnds(){
  if(drape.length)return;
  // Include the original weapon's overhang at the edge of the cel.
  const cel="M-128 -128H442V442H-128Z ";
  // Right profile (mirrored for left). The first loose strand hugs the
  // contour of the old wing so that no remnant of its web shows through.
  drape.push({
    mask:new Path2D(cel+"M0 81H76L84 191L90 249H0Z M107 227L127 229L127 244H107Z"),
    hair:region("M0 90H110L130 172L77 196L51 190L0 194Z",81,169),
    tail:region("M8 212Q54 174 94 212L110 220L99 248H8Z",86,221),
    hem:region("M98 217H138V244H98Z",119,225)
  });
  drape.push({
    mask:new Path2D(cel+"M16 203L64 203L74 252H16Z M237 140H311V212L241 205Z M209 231L248 225V264H215Z"),
    hair:region("M216 146L237 140L297 147L278 219L227 210Z",238,175),
    tail:region("M22 204L78 203L89 241L71 250H22Z",67,226),
    hem:region("M196 218L245 218L248 263H200Z",211,234)
  });
  // From behind the fluffy tail curls in front of the skirt; retain a
  // narrower moving window to protect the alternating heel silhouettes.
  drape.push({
    mask:new Path2D(cel+"M8 145L87 140L85 190L48 205H8Z M203 226L242 218V257H210Z M104 210Q127 182 156 205L146 219L148 243Q118 254 104 230Z"),
    hair:region("M32 145L100 141L101 186L78 199L44 199Z",85,174),
    tail:region("M94 206L128 182L172 197L153 217L157 244L127 253L96 239Z",143,199),
    hem:region("M191 212L243 213L244 258H201Z",205,226)
  });
}
function drapePart(c,src,layer,i,angle){
  const w=src.width/4,h=src.height/4;
  c.save();
  hinge(c,layer.x,layer.y,angle);
  c.clip(layer.path);
  c.drawImage(src,(i%4)*w,(i>>2)*h,w,h,0,0,front,front);
  c.restore();
}

// The caller owns the mask save/restore and applies the same baked wing
// silhouette for the hair. Preserve the crossing blade in the front view.
export function drawLooseEnds(c,image,rig,sp,silhouette){
  if(sp.sheet!=="lumi" || (sp.fx!=="run"&&sp.fx!=="turn"&&sp.fx!=="brake"))return false;
  const i=sp.index,d=drape[i>>2];
  if(!d||!silhouette)return false;
  const s=rig.springs, a=rig.acting;
  const side=i<4;
  const drag=a.pivot*sp.face+.46*a.brake;
  const wind=sin(rig.time*6.6)*.018;
  c.save();
  c.clip(silhouette,"evenodd");
  drapePart(c,image,d.hair,i,-.17*s.hair.value+.042*drag+wind-.16*a.hairWind*sp.face);
  c.restore();
  const wag=-.20*s.tail.value+.047*drag-.6*wind;
  drapePart(c,image,d.tail,i,i>=8?.56*wag:wag);
  drapePart(c,image,d.hem,i,(side?-.14:.12)*s.skirt.value+.03*drag);
  c.save();
  c.clip(d.mask,"evenodd");
  if(sp.fx==="run")heel(c,image,rig,i);
  return true;
}

// Returning embers follow the retreating edge, then converge on the guard.
// This function is only reached while the blade is still partially present.
export function returnLight(c,b,reach,f){
  const glow=sin(PI*f);
  c.save();c.translate(b.x,b.y);c.rotate(b.angle);
  c.globalCompositeOperation="lighter";
  c.globalAlpha*=.68*glow;
  c.strokeStyle="#c8eefe";c.lineWidth=1.2;
  for(let i=0;i<6;i++){
    const t=f*4+i*PI/3;
    const x=reach+cos(t)*17*glow, y=sin(t)*21*glow;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+4,y+2,x+10*glow,y+cos(t)*4*glow);c.stroke();
    c.fillStyle=i%2===0?"#fff4a7":"#eee3ff";
    c.beginPath();c.ellipse(x,y,3,1.55,t,0,2*PI);c.fill();
  }
  c.restore();
}

export function breath(c,a,t){
  const u=t*6.54/(PI*2)%1;
  if(u<.32||a.fatigue<.02)return;
  const phase=(u-.32)/.68;
  c.save();
  c.globalAlpha*=.35*a.fatigue*sin(PI*phase);
  c.fillStyle="#fff1ff";
  c.translate(162+23*phase,139-17*phase);
  for(let i=0;i<3;i++){
    c.beginPath();
    c.ellipse(5*i,-3*i,3+8*phase,3+6*phase,0,0,2*PI);
    c.fill();
  }
  c.restore();
}
