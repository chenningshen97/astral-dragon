import {cutJoint219,paintJoint219} from "./rideRig219.js";
import {spiritGlow} from "./spiritArt217.js";

const {PI,cos,sin,min,max}=Math,tau=2*PI;
const baked=new WeakMap();
// Sockets measured in master-atlas pixels, including the crown of the last
// pair of antlers above the horizontal half line. The bell is an articulated
// pendant rather than part of the leg. Cut near legs before distal hooves.
const bodies=[
 [145,59,376,497,335,542],
 [661,46,473,508,945,539],
 [1,632,575,569,344,1178],
 [612,589,640,607,963,1177]
];
const anatomy=[
 [
  ["bell",341,409,9,11,"M335 406L347 405L350 430Q371 445 365 490L335 492L311 485V436Z"]
 ],[
  ["head",994,300,79,42,"M800 25H1140V332H1042L1020 329L966 319L932 298L877 298L850 230H799Z"],
  ["tail",831,315,20,19,"M660 226H850L861 284L836 324L805 324L797 353L767 396H658Z"],
  ["bell",1034,350,15,11,"M1024 339L1042 348L1061 363L1078 397L1047 420L1000 425V389Z"],
  ["paw",1001,413,25,23,"M971 414L1008 402L1030 424L1037 466L1096 509V550H972L989 476Z"],
  ["far",1047,420,30,16,"M1019 416L1069 383L1082 386L1120 382L1127 493H1053L1045 444L1021 449Z"],
  ["hind",878,398,25,24,"M733 388L838 389L867 366L903 388L895 415L849 444L819 467L815 526H730Z"],
  ["back",883,426,28,21,"M821 428L869 405L922 414L933 442L925 465L960 543H836Z"]
 ],[
  ["head",487,811,46,36,"M286 614H581V829L518 841L470 817L455 800L418 816L391 823L320 814L274 750Z"],
  ["mane",447,805,35,36,"M221 721L404 714L441 767L457 820L423 865L390 894L291 867L242 865L243 798L221 794Z"],
  ["tail",241,911,24,19,"M0 796H235L241 810V870L258 888L240 916L204 948V977L146 1056H0Z"],
  ["bell",497,916,8,11,"M487 912L507 912L526 951L482 981L448 954Z"],
  ["paw",427,977,26,28,"M391 989L422 949L476 973L420 1043L401 1120L421 1196H332V1100L369 1028Z"],
  ["far",480,980,33,18,"M449 972L483 960L579 963V1084L463 1082L450 1052L471 1015L445 1009Z"],
  ["hind",289,954,27,32,"M150 981L222 987L264 934L298 919L325 946L299 992L261 1021L237 1033L179 1165L147 1199H95V1028Z"],
  ["back",277,984,22,22,"M198 1002L255 985L305 963L345 976L288 1047L350 1098V1141H208L204 1030Z"]
 ],[
  ["head",1120,805,59,38,"M806 579H1207V829L1161 835L1127 808L1066 767L1041 775L915 802L892 753L806 752Z"],
  ["mane",1084,813,32,35,"M909 766L1046 734L1108 784L1095 850L1056 871L981 883L1000 855L969 834L917 823Z"],
  ["tail",933,897,35,21,"M610 732H875L899 798L918 819L969 834L1000 855L963 886L942 895L901 930L855 999L801 1050L769 1118L706 1155H608Z"],
  ["bell",1168,918,10,10,"M1157 911L1178 914L1190 961L1167 974L1148 964Z"],
  ["paw",1112,966,30,24,"M1077 983L1098 939L1136 952L1148 976L1148 1041L1168 1099L1227 1142L1223 1191H1134L1079 1059L1021 1036Z"],
  ["far",1166,976,28,18,"M1144 958L1174 966L1250 950V1088H1163L1177 1020L1121 1002Z"],
  ["hind",942,948,32,21,"M742 1071L819 1037L892 987L944 911L992 937L954 981L920 1018L890 1033L847 1083L845 1132L811 1194H751Z"],
  ["back",972,987,24,24,"M867 981L949 969L987 976L979 1024L943 1025L1013 1103L999 1143H914L902 1058L893 1029Z"]
 ]
];
const eyes=[null,[1033,215,29,23,1092,193,8,11],[504,760,13,7],[1139,752,12,6]];
const jewels=[[335,102,390,222,269,183],[907,81,980,385,1040,515],[386,687,431,705,428,965],[865,735,957,737,996,746,1097,662]];
const feet=[0,98,169,178];
function plate(w,h){
 const b=document.createElement("canvas");b.width=w;b.height=h;return b;
}
function eye(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,.6,0,0,1.47);
 g.addColorStop(0,"#fff4eb");g.addColorStop(.48,"#fce7ed");g.addColorStop(1,"#ffe7e800");
 c.fillStyle=g;c.fillRect(-1.5,-1.5,3,3);
 c.beginPath();c.moveTo(-1.22,-.11);c.quadraticCurveTo(-.3,.4,.93,-.28);
 c.quadraticCurveTo(.1,.49,-.75,.22);c.lineTo(-1.02,.37);c.lineTo(-.94,.12);
 c.fillStyle="#3f2740";c.fill();c.restore();
}
// Copy the mounted Lumi costume (not the dragon) and assign the near heel
// and reins to the saddle. The transparent cutout is cached per atlas.
function rider(src){
 if(!src)return;
 const cv=plate(406,400),c=cv.getContext("2d");
 c.clip(new Path2D("M118 38H371V168L354 197L341 207L365 225L378 251L368 254L351 245L351 254L336 261L365 283L367 297L343 324L333 358L321 372L301 358L310 326L326 300L301 299L280 313L247 305L214 278L202 259L176 251L142 248L121 240Z"));
 c.drawImage(src,0,0,1254,1254);return cv;
}
export function bakeKirin(src,old){
 if(!src?.width||!globalThis.document)return null;
 if(baked.has(src))return baked.get(src);
 const rigs=bodies.map(([x,y,w,h,anchor,ground],id)=>{
  const body=plate(w,h),c=body.getContext("2d");
  c.drawImage(src,-x,-y,1254,1254);
  const pieces={};
  for(const def of anatomy[id])pieces[def[0]]=cutJoint219(body,def,x,y);
  const head=pieces.head;
  if(head){
   const cv=head.cv,closed=plate(cv.width,cv.height),g=closed.getContext("2d");
   g.drawImage(cv,0,0);g.globalCompositeOperation="source-atop";
   g.translate(-x-head.ox-head.dx,-y-head.oy-head.dy);
   const e=eyes[id];
   for(let j=0;j<e.length;j+=4)eye(g,e[j],e[j+1],e[j+2],e[j+3]);
   pieces.closed={...head,cv:closed};
  }
  return {body,pieces,ax:anchor-x,ay:ground-y,h:ground-y-13};
 });
 const result={rigs,rider:rider(old)};baked.set(src,result);return result;
}
function gem(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+.64*r,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-.64*r,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fillStyle="#fff7d1";c.fill();
}
function glitter(c,x,y,r,color){
 c.save();c.globalCompositeOperation="lighter";spiritGlow(c,color,x,y,r*2.5);gem(c,x,y,r);c.restore();
}
function saddle(c,img,stage,phase,stride,t,breath){
 if(!img)return;
 const a=stage===2?305:967,b=stage===2?892:881;
 c.save();c.translate(a,b);
 c.rotate(.029*stride+.009*breath);
 c.fillStyle="#49294c";c.strokeStyle="#efc778";c.lineWidth=6;
 c.beginPath();c.moveTo(-55,-5);c.quadraticCurveTo(-7,-13,45,-7);
 c.quadraticCurveTo(36,44,2,67);c.quadraticCurveTo(-42,57,-55,-5);
 c.closePath();c.fill();c.stroke();
 c.lineWidth=3;c.strokeStyle="#ffcc91";c.fillStyle="#a0536b";
 c.beginPath();c.moveTo(-42,2);c.lineTo(30,0);c.quadraticCurveTo(20,42,1,54);c.quadraticCurveTo(-26,38,-42,2);c.stroke();c.fill();
 c.save();c.translate(2,68);c.rotate(sin(t*3.5)*.11+stride*.29);
 c.fillStyle="#ea9861";c.beginPath();c.moveTo(-3,0);c.lineTo(-9,24);c.lineTo(8,24);c.lineTo(3,0);c.fill();
 gem(c,0,0,9);c.restore();
 c.save();c.rotate(.027*sin(phase)*stride);c.translate(-295,-306+3*breath);
 c.drawImage(img,0,0);c.restore();
 c.beginPath();c.moveTo(50,-53+3*breath);c.quadraticCurveTo(104,4,178,21);
 c.moveTo(65,-68+3*breath);c.quadraticCurveTo(137,-24,185,18);
 c.strokeStyle="#663450";c.lineWidth=7;c.stroke();c.strokeStyle="#f9d798";c.lineWidth=3;c.stroke();
 c.restore();
}
// Front/back and near/far limbs move out of phase. Airborne forms leave a ring
// beneath each landing; a tilted ear and the counter-swing of the heavy bells
// are keyed to the same head and hip impulses as their parent joints.
export function drawKirin(c,rig,x,y,height,face,id,t,lite,pace,phase,gesture,age,opt){
 if(!rig)return;
 const q=rig.rigs[id],p=q.pieces,u=tau*phase,s=height/q.h;
 const rest=gesture==="nap",feed=gesture==="lick",snug=gesture==="stroke",ride=gesture==="ride"&&id>1,leap=ride?sin(PI*(opt.jump||0)):0;
 const flick=sin(t*3.42+.38),breath=sin(t*(rest?1.64:2.95)),weight=sin(2*u-1.25)*pace;
 const kick=age<0?0:sin(PI*max(0,min(1,(age-.04)/.92))),air=height*(id===3?.03+.025*breath:0);
 const bounce=(id>1?.044:.031)*pace*(.5+.5*weight)+.065*kick;
 const blink=rest||snug&&flick>.1||feed&&flick<-.14||!lite&&(t+.3)%3.7<.16;
 const bob=-air-height*(leap*.42+bounce),dir=face<0?-1:1;
 c.save();c.translate(x,y);
 if(opt.shadow!==false){
  const w=height*(.33-leap*.09);
  c.fillStyle="#160f3e49";c.beginPath();c.ellipse(0,1,w,.2*w,0,0,tau);c.fill();
 }
 if(id===3||ride){
  c.save();c.scale(dir,1);c.globalCompositeOperation="lighter";
  for(let j=0;j<(lite?1:4);j++){
   const z=(t*1.25+j*.27)%1,xx=height*(j%2?.41:-.33)-height*pace*z;
   c.globalAlpha*=.38*(1-z);c.strokeStyle=id===3?"#ffd488":"#7bfbff";c.lineWidth=1.65;
   c.beginPath();c.ellipse(xx,0,height*(.11+z*.18),height*(.031+z*.04),0,0,tau);c.stroke();
   gem(c,xx,4-height*z*.17,(3+height*.019)*(1-z));c.globalAlpha/=.38*(1-z);
  }
  c.restore();
 }
 c.translate(0,bob);c.scale(s*dir,s*(1+.012*breath-.04*rest-.024*weight));
 c.rotate(.009*breath+pace*.019*sin(u)+.083*kick+(id===0?.037*flick:0));c.translate(-q.ax,-q.ay);
 const stride=(lite?.32:1)*pace;
 const out=cos(u)*stride*(id>1?.134:.122),up=sin(u)*stride;
 const angle=.033*breath+.026*flick+.055*up+.087*kick+(rest?.062:0);
 const chin=rest?.105:snug?.057*sin(t*7.4):feed?.081+.037*sin(t*7):0;
 const fold=(rest?.09:0)+leap*.12;
 paintJoint219(c,p.tail,angle,0,1.1*flick,1-.03*weight,1);
 paintJoint219(c,p.back,-out*.83+fold,0,-max(0,-up)*18);
 paintJoint219(c,p.far,out*.94-fold,2*kick,-max(0,up)*20);
 c.drawImage(q.body,0,0);
 paintJoint219(c,p.hind,out*.75-fold*.69,0,-max(0,up)*19);
 paintJoint219(c,p.paw,-out-fold-.2*kick,0,-max(0,-up)*20);
 paintJoint219(c,p.mane,.7*angle+.021*sin(t*5),1.5*up,2*breath);
 const [a,b]=bodies[id];
 paintJoint219(c,blink?p.closed:p.head,chin+.019*flick-.03*kick+.034*up,2*kick,breath*1.2+4*chin);
 if(ride){
  c.save();c.translate(-a,-b);saddle(c,rig.rider,id,u,up,t,breath);c.restore();
 }
 paintJoint219(c,p.bell,-.11*flick+.23*up+.09*kick);
 if(!lite){
  const points=jewels[id];
  for(let j=0;j<points.length;j+=2){
   const amount=max(0,sin(2.4*t+j*1.91));
   if(amount>.04)glitter(c,points[j]-a,points[j+1]-b,(11+4*(j===0))*amount**3,1);
  }
  if(id>1||pace>.12){
   c.save();c.globalCompositeOperation="lighter";
   for(let j=0;j<6;j++){
    const f=(.77*t+j/6)%1;
    c.globalAlpha=.86*sin(PI*f);
    gem(c,68-104*f,q.ay-feet[id]-sin(f*PI*2+j)*33-58*f,3+j%4);
   }c.restore();
  }
 }
 c.restore();
}
