// Screen-space choreography and optically sized brush stamps for the four
// spirit unions. Build the paintings once. Rendering samples immutable canvases.
import { UNIONS } from "./pact218.js";

const {PI, sin, min, max} = Math;
function ease(t, start, end) {
 const u = max(0, min(1, (t-start)/(end-start)));
 return u*u*(3-2*u);
}

// Keep the two face silhouettes separated through the cross-cut, including
// the hit-stop. Intersect the blade and claw trails rather than the faces.
export function unionPose(id, t, quick, out) {
 const gather = ease(t,.08,.32), impact = ease(t,.39,.58), release = ease(t,.6,.89);
 const lift = gather-impact, lunge=impact-.33*release, beat = sin(t*PI);
 out.r=562+42*beat;
 out.hero=323+24*beat;
 out.hx=869+110*gather-38*impact+24*release;
 out.hy=363-169*lift-32*release;
 switch (id) {
  case 0:
   out.x=343+130*gather+31*lunge;
   out.y=286-20*lift+48*lunge;
   out.hy-=15*lunge;
   break;
  case 1:
   out.x=330+181*ease(t,.275,.506)-36*release;
   out.y=307-53*lift+17*lunge;
   out.hx=955-61*ease(t,.23,.349)+150*ease(t,.355,.55)-29*release;
   out.hy=336-124*lift+23*sin(12*t);
   break;
  case 2:
   out.x=400+98*lunge;
   out.y=372-98*lift-51*release;
   out.r=595+34*beat;
   out.hy=368-164*lift-54*release;
   break;
  case 3:
   out.x=448;
   out.y=490-201*ease(t,0,.264)+33*lunge;
   out.hx=937+15*lift;
   out.hy=328-53*lift;
   break;
 }
 if (quick) {
  out.x=457;out.y=295;out.r=546;
  out.hx=941;out.hy=308;out.hero=317;
 }
 return out;
}

const cuts=[],captions=[];
let feather,crest;
function canvas(w,h) {
 const el=document.createElement("canvas");
 el.width=w;el.height=h;return el;
}
function grad(c,x,y,stops){
 const g=c.createLinearGradient(0,0,x,y);
 for(const [u,col] of stops)g.addColorStop(u,col);
 return g;
}
function paint(c,d,color,rim,w=1) {
 const path=new Path2D(d);
 if(color){c.fillStyle=color;c.fill(path);}
 if(rim){c.strokeStyle=rim;c.lineWidth=w;c.stroke(path);}
}
function plume(){
 const l=canvas(128,256),c=l.getContext("2d");
 c.lineJoin="round";
 const gold=grad(c,0,254,[[0,"#fffad3"],[.22,"#ffbd52"],[.61,"#ed4619"],[1,"#cc154900"]]);
 paint(c,"M108 3C95 57 129 88 82 134L103 120Q96 148 60 173L75 169Q54 190 33 184L11 248L25 181Q1 157 26 107L28 135Q33 89 60 58L51 87Q74 35 108 3Z",gold,"#ffd780",2.2);
 paint(c,"M102 22Q105 87 67 123L79 121Q57 152 35 166Q83 89 102 22Z","#ffea89");
 paint(c,"M104 16C83 99 40 113 10 248C47 130 88 113 104 16Z","#fffbe0");
 paint(c,"M45 146Q41 117 55 91M64 112Q63 83 83 60M44 159Q64 151 80 128M76 96L98 66",null,"#fff5a9",3);
 return l;
}
// A breaking wave with a dark undertow, fine foam curls and a platinum lip.
function surf(){
 const l=canvas(608,288),c=l.getContext("2d");
 const deep=grad(c,0,279,[[0,"#e4fcff"],[.19,"#75d5ff"],[.53,"#4264e3"],[.81,"#383299a8"],[1,"#66378f00"]]);
 const edge=grad(c,0,254,[[0,"#fffef9"],[.72,"#aceaff"],[1,"#d6baff00"]]);
 paint(c,"M4 250C319 222 287 39 471 29Q564 26 579 118Q558 81 530 103Q496 126 540 146Q513 153 504 133Q506 183 585 183Q472 272 331 265L0 277Z",deep);
 paint(c,"M3 250C279 216 294 97 405 58C373 59 350 85 350 85Q398 17 470 34Q448 22 416 35Q500 0 553 58Q559 58 542 32Q583 53 581 124Q570 97 553 98Q554 89 535 89Q528 90 533 95Q491 103 530 142Q460 123 504 71Q483 62 455 79Q455 65 471 58C376 56 314 242 3 250Z",edge);
 paint(c,"M95 260C386 206 337 107 457 83Q409 119 434 172Q454 216 531 204C438 225 358 194 408 132Q313 242 95 260Z","#8fccffae");
 paint(c,"M176 264Q377 220 443 213Q499 234 558 196M93 247C315 213 317 105 422 76M370 251Q489 248 565 192M482 81Q422 173 537 188M400 184Q441 215 486 208",null,edge,3.4);
 for(let i=0;i<43;i++){
  const x=321+i*6.2,y=109-89*sin(i*.066)-18*sin(i*2.2);
  c.fillStyle=i%3?"#d7f6ff":"#8dd8ff";
  c.beginPath();c.arc(x,y,1.5+i%5*.75,0,2*PI);c.fill();
 }
 return l;
}

export function bakeBrushes(){
 if(feather)return;
 feather=plume();crest=surf();
 const deep=["#00789d","#3a66dc","#f73a16","#7935c8"];
 const elements=["青龙","白虎","朱雀","玄武"];
 for(const [id,f] of UNIONS.entries()){
  const edge=cuts[id]=canvas(800,238),c=edge.getContext("2d");
  const body=grad(c,780,0,[[0,f.ink+"00"],[.4,deep[id]+"92"],[.76,f.ink],[.95,"#fffdec"],[1,f.ink+"33"]]);
  const rim=grad(c,720,0,[[0,"#ffffff00"],[.6,f.ink],[.88,"#fffdec"],[1,"#ffffff"]]);
  paint(c,"M4 197Q498 321 783 7Q572 220 4 197Z",body);
  paint(c,"M4 197Q498 321 783 7Q505 307 4 197Z",rim);
  paint(c,"M149 233Q567 280 782 12M265 196Q557 193 722 66M510 213Q667 165 773 27",null,rim,1.8);
  for(let i=1;i<=30;i++){
   const t=i/31,x=210+556*t,y=212-177*t*t+sin(i*2)*14;
   c.fillStyle=rim;c.beginPath();c.ellipse(x,y,i%9+2,.9,-.56*t,0,PI*2);c.fill();
  }

  const title=captions[id]=canvas(1280,180),p=title.getContext("2d");
  p.fillStyle=grad(p,0,168,[[0,"#07051900"],[.58,"#090620a5"],[1,"#08071aea"]]);
  p.fillRect(0,0,1280,180);
  p.fillStyle=grad(p,814,0,[[0,f.night],[.39,f.night+"d1"],[1,f.night+"00"]]);
  const d="M0 70Q126 54 272 70Q584 92 938 68L826 94L950 99L655 140L821 146L0 164Z";
  paint(p,d,p.fillStyle);
  const rule=grad(p,719,0,[[0,"#d9a65a00"],[.16,"#fff0c1"],[.51,f.ink],[1,f.ink+"00"]]);
  paint(p,"M4 73Q177 48 372 81Q578 99 876 65M23 148Q539 159 701 119",null,rule,1.5);
  paint(p,"M32 106L69 69L107 106L69 143Z",deep[id]+"bc","#fcd688",2.7);
  paint(p,"M41 106L69 78L97 106L69 134Z",null,"#ffecbe",1);
  p.font="bold 27px STKaiti, KaiTi, 'Noto Serif CJK SC', serif";p.textAlign="center";
  p.fillStyle="#fff5ca";p.fillText(f.mark,69,116);
  p.textAlign="left";p.font="bold 52px STKaiti, KaiTi, 'Noto Serif CJK SC', serif";
  p.fillStyle="#060e21";p.fillText(f.name,121,130);p.fillStyle="#fff2cb";p.fillText(f.name,120,127);
  p.font="bold 21px system-ui";p.fillStyle=f.ink;
  p.fillText(elements[id]+" · 灵契共鸣",359,122);
 }
}
export function caption(c,id,t){
 if(!captions[id])return;
 c.drawImage(captions[id],0,470);
 const x=1034,y=590,len=193;
 c.fillStyle="#fff3cc44";c.fillRect(x,y,len,2);
 c.fillStyle=UNIONS[id].ink;c.fillRect(x,y,len*t,2);
 for(const cue of UNIONS[id].hits){
  c.save();c.translate(x+len*cue,y+1);c.rotate(PI/4);
  c.fillStyle=t>=cue?"#ffedb5":"#332445";
  c.fillRect(-4,-4,8,8);c.strokeStyle="#f0dfa0";c.lineWidth=1.4;c.strokeRect(-4,-4,8,8);c.restore();
 }
}
export function slash(c,id,x,y,a,r,lite=false){
 if(!cuts[id])return;
 c.save();c.translate(x,y);c.rotate(a);
 const n=id===1&&!lite?3:1;
 for(let i=0;i<n;i++){
  c.drawImage(cuts[id],-r,-r*.45,r*2,r*.596);
  c.translate(r*.043,r*.108);c.rotate(.02);c.globalAlpha*=.74;
 }
 c.restore();
}
export function fireFeather(c,size){if(feather)c.drawImage(feather,-size*.5,-size,size,size*2);}
export function wave(c){if(crest)c.drawImage(crest,0,-288);}
