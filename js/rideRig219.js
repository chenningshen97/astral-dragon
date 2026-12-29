import {iceTack222} from "./rideDawn222.js";
import {wingBeat220} from "./rideMotion220.js";
import {spiritGlow} from "./spiritArt217.js";
// Hand registered sockets in side, approaching and receding poses. Each
// Path2D and anatomical part is baked once at load, never during drawing.
// x/y are the attachment, rx/ry retain a rounded joint inside the parent.
// The cropped canvas travels about the attachment, including its padding.
const {PI,sin,cos,abs,max,min}=Math;
const rigs=[];
const bones=[
 // JADE DRAGON: tail plume, paws, mane, rider, fin.
 [
  ["tail",151,420,65,54,"M0 280L81 287L115 308L142 313L161 341L159 390L176 380L169 416L132 453L102 501H0Z"],
  ["hind",212,408,58,47,"M100 486L130 466L173 442L199 403L214 391L256 403L226 442L194 478L167 555H104Z"],
  ["far",508,415,56,30,"M491 420L501 395L525 401L578 388H627V451L599 457L530 434L503 439Z"],
  ["paw",436,415,55,43,"M428 383Q469 381 469 409L513 436L590 452L610 527H366V480L409 441Z"],
  ["head",453,256,77,48,"M338 69H627V377L550 335L511 280L464 280L427 271L398 276L360 257L384 226L353 204L376 162L366 148L395 102Z"],
  ["hair",237,179,68,73,"M90 21H225L236 133L266 159L267 182L250 207L216 211L218 237L201 256L157 241L122 240L88 255Z"],
  ["rider",295,226,80,40,"M215 14H374L365 151L346 202L318 218L288 230L242 209L233 133Z"],
  ["wing",242,340,73,62,"M42 245L131 238L200 247Q207 288 256 316L263 356L204 369L167 386L140 363L156 326L108 295H49Z"],
  ["spine",245,398,88,58,"M121 388L204 336L256 368L266 405L232 437L136 462L121 416Z"]
 ],
 // TIGER: independent left and right pairs under the shoulder plate.
 [
  ["tail",134,326,59,47,"M5 160H146L136 253L116 278L127 296L163 313L132 356L8 353Z"],
  ["hind",124,404,67,49,"M0 364L89 349L156 375L187 411L164 438L108 451L57 539H0Z"],
  ["back",222,433,57,40,"M95 521L123 448L167 440L182 422L208 411L278 426L231 485L173 533Z"],
  ["far",491,430,42,33,"M469 398L536 385L627 375V468L551 469L526 455L488 444Z"],
  ["paw",412,441,63,50,"M328 437L390 420L431 403L476 437L548 468L604 503V575H425L381 511Z"],
  ["head",455,310,108,74,"M367 132H627V371L527 392L471 354L420 295L366 275L355 240L392 215Z"],
  ["hair",241,192,80,99,"M126 49H221L233 130L265 169L258 221L221 241L208 246L183 238L175 251L145 268L127 250Z"],
  ["rider",297,210,83,41,"M212 23H348L363 150L351 197L317 222L263 225L226 150Z"]
 ],
 // FIREBIRD: lower plumes travel opposite the primary wing.
 [
  ["tail",292,355,90,59,"M0 261L85 267L128 287L183 331L202 345L239 351L277 368L309 356L360 376L338 463L281 604H0Z"],
  ["paw",454,372,70,30,"M380 386L420 362L502 354L607 394L597 486L377 493Z"],
  ["head",519,212,84,63,"M403 0H627V196L571 227L526 227L480 206L481 179L434 143Z"],
  ["hair",290,137,63,74,"M208 10L263 10L289 75L305 129L291 162L279 193L250 177L217 147L208 123Z"],
  ["rider",334,166,98,58,"M234 12H427L401 144L370 182L299 160L258 88Z"],
  ["wing",334,280,124,101,"M0 0H199L212 150L240 175L266 194L289 211L317 244L366 262L378 293L359 338L290 355L277 361L204 347L133 331L83 303L56 283H0Z"]
 ],
 // TORTOISE: serpent, four shoulders and head.
 [
  ["tail",66,347,55,61,"M0 105H151L163 182L163 242L126 264L103 302L91 338L63 368L0 385Z"],
  ["hind",123,429,67,40,"M0 379L68 400L144 391L195 417L127 479L108 525H0Z"],
  ["back",225,441,54,27,"M138 441L208 426L260 448L248 501H167Z"],
  ["far",527,415,55,48,"M508 375L538 365L607 365L627 447V508L515 473L499 437L519 400Z"],
  ["paw",365,419,55,41,"M253 515L313 428L357 377L398 373L422 412L403 466L350 552H277Z"],
  ["head",488,305,99,71,"M414 181L489 141H627V355L573 354L537 359L500 333L465 334L444 310Z"],
  ["hair",219,170,57,72,"M146 74L219 52L243 133L243 173L213 222L178 215L142 194Z"],
  ["rider",287,186,84,50,"M182 0H371L344 170L303 211L250 185L217 78Z"]
 ],
 // Approach, depart pairs. Both tiger gait extensions are drawn in perspective.
 [
  ["tail",172,260,52,51,"M28 175L108 197L139 208L180 234L190 244L172 283L107 346L26 305Z"],
  ["wing",204,209,61,48,"M75 128L156 133L207 167L223 222L177 230L140 206L108 195L76 178Z"],
  ["paw",306,320,53,39,"M263 316L290 296L323 302L368 352L390 388H254Z"],
  ["far",401,316,42,35,"M376 340L389 286L427 308L469 384H382Z"],
  ["rider",266,131,90,55,"M107 0H340V112L286 134L235 151L202 167L125 153Z"]
 ],
 [
  ["tail",750,235,73,49,"M695 198L807 198L877 245L900 387H672L681 316L707 301L723 284L740 279L731 270L709 257Z"],
  ["wing",689,178,38,47,"M571 119H673L715 174L670 223H557Z"],
  ["right",828,185,45,50,"M803 192L826 148L863 139H945L916 228L842 226Z"],
  ["hind",680,243,47,36,"M647 227L702 214L720 281L710 329H620Z"],
  ["rider",753,128,109,47,"M618 0H794L799 116L775 144L681 163L663 141Z"]
 ],
 [
  ["tail",187,527,52,48,"M81 422L166 426L149 480L176 496L212 508L199 554L96 566Z"],
  ["paw",265,668,53,35,"M219 669L270 634L302 650L310 692L349 735L358 768H220Z"],
  ["hind",208,623,33,23,"M142 611L205 602L230 655L228 705H131Z"],
  ["rider",278,507,109,51,"M144 384H353L339 480L305 498L285 496L243 521L180 505Z"]
 ],
 [
  ["tail",787,618,87,72,"M713 610L757 584L792 595L836 670L836 759L776 760L755 692Z"],
  ["paw",730,659,62,63,"M685 640L721 619L753 635L784 768H664Z"],
  ["far",808,624,56,58,"M792 590L829 566L861 592L819 683L805 646Z"],
  ["rider",769,512,114,55,"M648 384H832L807 504L777 514L693 546L661 508Z"]
 ],
 [
  ["tail",218,1017,75,56,"M0 993L138 999L167 1017L198 1013L229 1005L254 1010L238 1148H0Z"],
  ["wing",240,980,105,72,"M0 768H142L139 879L178 924L236 962L277 995L249 1022L170 1022L71 1015H0Z"],
  ["right",397,958,48,81,"M361 899L408 768H512V997L393 1006Z"],
  ["rider",271,885,115,56,"M156 768H355V862L303 878L253 911L185 898L149 862Z"]
 ],
 [
  ["tail",768,1005,85,54,"M594 988L731 969L836 971L946 1097L865 1151H591Z"],
  ["wing",721,963,101,77,"M512 768H644L645 857L673 900L701 925L747 960L736 1017L651 1018H512Z"],
  ["right",812,953,100,77,"M810 914L862 864L868 768H1024V1003L810 980Z"],
  ["rider",752,903,113,60,"M679 768H902V901L804 919L747 905L685 926Z"]
 ],
 [
  ["paw",204,1454,47,33,"M152 1445L235 1424L260 1519L148 1536Z"],
  ["far",336,1451,50,35,"M276 1467L355 1423L392 1493L314 1536Z"],
  ["rider",245,1270,110,56,"M116 1152H310L314 1243L258 1255L201 1288L136 1283Z"],
  ["tail",354,1304,40,34,"M316 1289L291 1170H415L429 1332L367 1324Z"]
 ],
 [
  ["tail",748,1356,59,62,"M705 1366L698 1287L785 1284L779 1310L790 1339L777 1359L754 1373Z"],
  ["paw",687,1456,42,41,"M642 1434L719 1430L727 1536H638Z"],
  ["far",818,1451,46,32,"M770 1439L860 1423L874 1536H765Z"],
  ["rider",745,1284,116,60,"M660 1152H833L858 1276L754 1296L669 1280Z"]
 ]
];
// Additional links are carved out of the moving parent in local space.
// The last vertebra, plume, wrist and breeze-blown hair have their own
// pivots. The opaque seam at the root stays with its parent.
const links220=[
 [
  ["tail",91,426,62,67,"M0 280H170L161 386L104 409L90 433L89 462L112 505H0Z"],
  ["hair",200,204,33,41,"M90 121H198L207 150L202 174L221 202L210 238L169 256H90Z"]
 ],
 [
  ["tail",99,234,38,39,"M0 110H147L135 240L112 257L57 242H0Z"],
  ["hair",202,203,39,48,"M91 115H203L195 151L207 176L209 225L201 238L175 250L125 277H91Z"]
 ],
 [
  ["wing",173,187,87,144,"M0 0H195L205 134L185 163L151 202L169 236L162 294L115 321H0Z"],
  ["tail",178,407,91,100,"M0 250H126L169 327L188 377L224 427L209 535L143 592H0Z"]
 ],
 [
  ["tail",88,223,69,43,"M0 103H174V235L121 230L74 218L23 233H0Z"],
  ["hair",182,158,29,41,"M128 79H191L192 141L193 172L169 210H128Z"]
 ],
 [],[["tail",806,292,62,56,"M861 247L914 243V383H681L683 289L773 289L797 274Z"]],
 [],[],
 [
  ["wing",116,925,77,108,"M0 768H102L129 885L112 906L132 948L103 990H0Z"],
  ["right",437,923,68,92,"M412 768H512V1002H451L430 950L438 907Z"]
 ],
 [
  ["wing",637,919,62,92,"M512 768H621L629 855L636 919L616 964H512Z"],
  ["right",902,917,64,95,"M936 768H1024V987H921L908 952L890 912Z"]
 ],
 [["tail",350,1242,34,30,"M309 1171H435V1275H371L307 1251Z"]],
 [["tail",743,1331,48,31,"M697 1282H794V1319L752 1330L709 1341Z"]]
];
function canvas(w,h){
 const cv=document.createElement("canvas");
 cv.width=w;cv.height=h;return cv;
}
function bone(base,spec,x,y){
 const [key,px,py,rx,ry,d]=spec;
 const c=base.getContext("2d"),block=canvas(base.width,base.height),pic=block.getContext("2d");
 const mask=new Path2D(d),ox=px-x,oy=py-y;
 pic.save();pic.translate(-x,-y);pic.clip(mask);pic.drawImage(base,x,y);pic.restore();
 c.save();c.translate(-x,-y);c.clip(mask);c.clearRect(x,y,base.width,base.height);
 // Fill only the underlap at joints. The rest of the moving silhouette
 // cannot survive on the master image when a wing or foot rotates.
 c.beginPath();c.ellipse(px,py,rx,ry,0,0,PI*2);c.clip();c.drawImage(block,x,y);c.restore();
 const coords=d.match(/[A-Z]|\d+/g);
 let x1=base.width,y1=base.height,x2=0,y2=0,cmd;
 for(let i=0;i<coords.length;){
  if(isNaN(coords[i])){cmd=coords[i++];continue;}
  if(cmd!=="V"){const a=+coords[i++]-x;x1=min(x1,a);x2=max(x2,a);}
  if(cmd!=="H"){const b=+coords[i++]-y;y1=min(y1,b);y2=max(y2,b);}
 }
 x1=max(0,x1-2);x2=min(base.width,x2+2);y1=max(0,y1-2);y2=min(base.height,y2+2);
 const crop=canvas(x2-x1,y2-y1);
 crop.getContext("2d").drawImage(block,-x1,-y1);
 block.width=block.height=0;
 return {key,ox,oy,dx:x1-ox,dy:y1-oy,cv:crop};
}
// Only the textile on the far hip lifts behind the rider. Keep the knee,
// saddle and reins on the original body so contact remains continuous.
const robes=[
 ["hem",265,260,43,40,"M165 249L196 221L263 214L287 256L264 271L234 296L197 311L162 308Z"],
 ["hem",254,250,40,41,"M144 263L212 231L239 220L278 245L248 285L196 310L156 296Z"],
 ["hem",301,214,47,37,"M211 185L277 163L329 197L295 222L244 236L217 216Z"],
 ["hem",253,241,42,36,"M170 254L223 227L272 218L287 240L257 270L208 280L174 280Z"]
];
// Alternate palettes are prepared on the complete cel before cutting joints.
// Preserve the gold harness, rider, luminance detail and alpha boundaries.
function rareCoat(c,w,h,n){
 const side=n<4,id=side?n:(n-4)>>1;
 const data=c.getImageData(0,0,w,h),px=data.data;
 for(let j=0;j<px.length;j+=4){
  if(px[j+3]<4)continue;
  const x=j/4%w,y=(j/4/w)|0;
  const r=px[j],g=px[j+1],b=px[j+2],v=r*.25+g*.55+b*.2;
  // Smoothly protect the face and reins. In particular the phoenix's
  // primaries cross directly behind the rider, including the near wing.
  const dx=side?(x-273)/115:(x-248)/116,dy=side?(y-139)/158:(y-69)/82;
  const mask=id===0||id===2?1:min(1,max(0,(dx*dx+dy*dy-.85)*1.2));
  let a=0,R,G,B;
  if(id===0&&g>r&&g>=b-12){
   a=min(1,(g-r)/19,(g-b+12)/12);
   R=v*1.26+21;G=v*1.09+18;B=v*.75+13;
  }else if(id===1&&b>r&&b>g){
   a=mask*min(1,(b-r)/15,(b-g)/6);
   R=v*.73;G=v*1.04+15;B=v*1.26+28;
  }else if(id===2&&r-b>38&&r-g>15){
   const X=side?(x-357)/73:(x-255)/91,Y=side?(y-111)/63:(y-67)/74;
   const keep=side?min(1,max(0,((x-387)**2+(y-250)**2-1170)/795)):1;
   a=keep*min(1,(r-b-38)/22,(r-g-15)/20,max(0,X*X+Y*Y-.95),max(0,(r-g-.59*(g-b)+8)/22));
   R=v*.72+5+max(0,v-114)*.49;G=v*.64;B=v*1.18+41;
  }else if(id===3&&b>g&&b>r){
   a=mask*min(1,(b-g)/12,(b-r)/12);
   R=v*.54+7;G=v*1.17+22;B=v*1.29+29;
  }
  if(a>0){
   px[j]=r+(R-r)*a;px[j+1]=g+(G-g)*a;px[j+2]=b+(B-b)*a;
  }
 }
 c.putImageData(data,0,0);
}
export function prepareRigs(assets){
 if(!assets.ride219||!assets.stride219)return;
 for(let row=0;row<24;row++){
  const i=row%12,side=i<4,n=i-4;
  const img=side?assets.ride219:assets.stride219;
  const w=side?627:512,h=side?627:i<6?387:i>=10?392:384;
  const u=side?0:n%2*w,v=side?0:i>=10?1144:(n>>1)*384;
  const x=side?i%2*w:u,y=side?(i>>1)*h:v;
  const cv=canvas(w,h),c=cv.getContext("2d");
  c.drawImage(img,x,y,w,h,0,0,w,h);
  if(i===6||i===7)c.clearRect(0,0,w,3);
  if(i===8||i===9)c.clearRect(0,h-8,w,8);
  if(i===11)c.clearRect(260,0,w,12);
  if(row>=12)rareCoat(c,w,h,i);
  const rig={cv};
  for(const spec of bones[i])rig[spec[0]]=bone(cv,spec,u,v);
  if(side)rig.hem=bone(cv,robes[i],0,0);
  if(i===1){
   // The tiger folds each wrist on the return stroke. Keep the shoulder
   // joint in the original saddle frame so neither hand leaves the reins.
   const links=[
    ["paw",481,464,47,39,"M464 471L485 433L568 463L615 501L616 563L513 564Z"],
    ["hind",74,450,32,34,"M0 426L58 431L85 451L80 480L19 540H0Z"],
    ["far",539,431,33,36,"M520 454L527 396L603 379L626 455L613 487L541 475Z"],
    ["back",171,456,27,30,"M101 463L166 437L189 462L169 510L111 539Z"]
   ];
   for(const spec of links){
    const arm=rig[spec[0]];
    arm.tip=bone(arm.cv,spec,arm.dx+arm.ox,arm.dy+arm.oy);
   }
  }
  for(const spec of links220[i]){
   const parent=rig[spec[0]];
   parent.tip=bone(parent.cv,spec,parent.dx+parent.ox+u,parent.dy+parent.oy+v);
  }
  rigs[row]=rig;
 }
}
function part(c,b,rad=0,dx=0,dy=0,sx=1,sy=1,fold=0){
 if(!b)return;
 c.save();c.translate(b.ox+dx,b.oy+dy);c.rotate(rad);c.scale(sx,sy);
 c.drawImage(b.cv,b.dx,b.dy);
 if(b.tip){c.translate(b.dx,b.dy);part(c,b.tip,fold);}
 c.restore();
}
// Each glint is attached to the gem on the bridle or the back of the saddle.
const tack=[537,357,406,341,561,279,484,383,368,321,244,169,248,240,205,210,330,279,250,190,301,220,162,231];
function catchLight(c,n,t){
 const q=sin(2.7*t+1.43*n);
 if(q<=.42)return;
 const a=(q-.42)/.58,r=a*22;
 c.translate(tack[2*n],tack[2*n+1]);c.rotate(.39+.51*q);
 c.globalCompositeOperation="lighter";c.globalAlpha=.86*a;c.fillStyle="#fff1c7";
 c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(1,-1,r,0);c.quadraticCurveTo(1,1,0,r);
 c.quadraticCurveTo(-1,1,-r,0);c.quadraticCurveTo(-1,-1,0,-r);c.fill();
}
const sides=[525,548,554,531],approach=[382,378,377,381,374,378,378,379];
// Inputs are in full-size mount coordinates. All ornaments stay on
// their respective sockets, including on a direction change mid-canter.
// The four legs are phased separately. On a planted foot, the elbow opens
// while the wrist folds back. On the recovery stroke the paw clears the soil.
// In flight the feet extend and the back stops cycling.
function canter(c,g,m,u,pace,jump,sway){
 const a=m.saddle;
 const run=pace*(1-jump)*(1-.43*a.recovery);
 const extend=.78*jump+.59*a.thrust+.38*a.dash-.16*a.recovery;
 const gather=1-run;
 const low=sin(u),high=cos(u);
 const front=sin(u+.97),rear=sin(u+.97+PI);
 const kick=sin(u+2.29),trail=cos(u+2.29);
 const tuck=.09*sway*gather;
 part(c,g.back,-.81+.43*run+.58*run*kick+.71*extend,0,-12*max(0,trail)*run,1,1-.05*run,-.42*run*trail);
 part(c,g.far,1.08-.58*run+.53*run*rear-.92*extend,-7,3-10*max(0,high)*run,1,1-.11*run,.36*run*front+tuck);
 part(c,g.hind,-.59+.36*run-.41*run*low+.48*extend,0,-max(0,high)*run*13,1.025,1+.03*high*run+.055*gather,-.04*gather+.29*run*high);
 part(c,g.paw,.67-.4*run+.51*run*front-.65*extend,0,-4-16*max(0,-low)*run,1,.925-.015*run-.18*gather,.08*gather-.51*run*low-.25*extend);
}
function armour(c,n,t,pace){
 // Three inlaid, individually pulsing opals sit inside the shell's ribs.
 c.save();c.globalCompositeOperation="lighter";
 for(let i=0;i<3;i++){
  const q=sin(3*t-.97*i);
  c.globalAlpha=(.19+.12*pace)*(1+q);
  const x=n===3?139+i*116:n===10?207+49*i:167+84*i;
  const y=n===3?(i===0?340:i===1?336:310):n===10?174+6*(i%2):235-17*(i%2);
  const r=n===3?36:22;
  spiritGlow(c,3,x,y,r);
  c.lineWidth=1.35;c.strokeStyle="#ece2ff";
  c.beginPath();c.moveTo(x-r*.48,y+7);c.lineTo(x+1,y-r*.42);
  c.lineTo(x+r*.49,y-1);c.lineTo(x-1,y+r*.48);c.closePath();c.stroke();
 }
 c.restore();
}
function fireTips(c,n,m,wing){
 const s=m.saddle;
 const strength=.15+.54*m.wind+.46*s.dash+.43*s.dive+.21*s.charge;
 c.save();c.globalCompositeOperation="lighter";
 // Resolved in the parent transform of the three plumes rather than
 // world space, so the light follows the airborne tail through a turn.
 for(let j=0;j<3;j++){
  const q=sin(5*m.time-1.2*j);
  const x=n===2?84+j*45:n===9?140+j*120:90+45*j;
  const y=n===2?317+j*66:n===9?275+(j%2)*59:263+j*31;
  c.globalAlpha=min(.85,strength*(.85+.22*q));
  spiritGlow(c,2,x,y,52+11*q+wing*6);
  c.fillStyle="#ffd977";
  for(let i=0;i<3;i++){
   const f=(m.time*1.9+i*.31+j*.17)%1;
   c.globalAlpha=min(.9,1.23*strength)*(1-f);
   c.beginPath();c.ellipse(x-f*90+16*sin(f*5+j),y+41*f*sin(i*4+j),7-4*f,3-2*f,.3*q,0,2*PI);c.fill();
  }
 }
 c.restore();
}
export function drawRider(c,m,lite){
 const s=m.saddle,aim=s.kind!==""&&s.kind!=="dash"&&s.age<.29;
 const prior=!lite&&!aim&&m.turn>.5;
 const facing=aim?s.facing:prior?m.oldFacing:m.facing;
 const id=m.id,vertical=facing!==0,n=vertical?4+id*2+(facing<0?1:0):id;
 const g=rigs[m.variant?12+n:n];
 if(!g)return false;
 const t=m.time,pace=m.pace,u=m.phase*2*PI;
 const gain=lite?.37:1;
 const wing=gain*wingBeat220(m),sway=gain*sin(s.tailBeat);
 const stride=gain*sin(u)*pace,reach=gain*cos(u)*pace;
 const turn=lite||aim?0:sin(m.turn*PI);
 const dir=vertical?1:aim?s.face:prior?m.oldFace:m.face;
 const air=id===0||id===2;
 const lift=air?17+pace*12+(id===2?wing*6:sway*3):0;
 const jump=lite?m.jump*.48:m.jump;
 const rock=id===1?sin(2*u-1.1)*pace*5*(1-jump):id===3?sin(u*2)*pace*1.8:0;
 const push=s.thrust,charge=s.charge,impact=s.impact;
 const bob=gain*(sway*.88+rock+impact*6+2*s.brake+3*charge);
 const trail=gain*s.tail,roll=gain*s.roll;
 const dive=s.dive*gain,dash=s.dash*gain;
 const lunge=gain*(8*push+6*dash-3*charge);
 const settle=(m.dawn?.settle||0)*gain;
 const angle=.092*roll*dir+.062*m.bank-.035*s.brake-.046*settle;
 c.save();
 if(!lite)c.imageSmoothingQuality="medium";
 // Bank around the saddle instead of the contact shadow. The rider
 // follows the rein spring; the slower hair and skirt follow the turn.
 const y=bob-lift-jump*42-dive*31+3*settle;
 c.translate(vertical?roll*9:dir*lunge,y+(vertical?facing*lunge:0)-69);
 c.scale(dir*(1-turn*.31),1-turn*.03-gain*(impact*.044+.018*s.brake)-settle*.025);
 const pitch=vertical?.069*roll*dir+.018*stride:
   angle+(air?.026*wing:id===1?-.031*stride-.074*jump:.017*stride)+
   .15*dive+.048*dash+.042*push-.055*charge;
 c.rotate(pitch*gain);c.translate(0,69);
 const z=vertical?.434:id===1?.322:.34;
 c.scale(z,z);c.translate(vertical?-256:-313,vertical?-approach[n-4]:-sides[id]);
 const arc=sin(s.tailBeat-.66)*gain;
 const silk=gain*s.silk,flutter=gain*sin(s.flutter-.7),weight=gain*s.weight;
 const paddle=gain*pace*sin(u+.6);
 const fan=gain*sin(s.flightBeat-.76);
 // The inlaid torsion joint on the shell has a shorter lever than a plume.
 const torque=(id===3?.105:id===2?.15:.21)*trail*dir;
 const tail=.038*turn*s.turnKick*dir+(id===2?.092:id===1?.16:id===3?.088:.126)*sway+.049*stride+torque;
 const tip=(id===2?.062:id===1?.17:id===3?.084:.146)*arc+.64*torque;
 const flare=id===2?.14*fan-.092*dive-.082*m.wind*gain:0;
 if(vertical){
  const beat=id===1?.17:id===3?.087:.078;
  if(id!==2){
   part(c,g.far,-stride*beat-(id===3?.154*paddle:0),0,-max(0,-reach)*19,1,1+.048*stride);
   part(c,g.paw,stride*beat+(id===3?.154*paddle:0),0,-max(0,reach)*19,1,1-.048*stride);
   part(c,g.hind,-stride*.15);
  }
  part(c,g.tail,id===3?tail*.48:tail*.67,0,0,1,1,tip*.56);
  const flap=id===2?.232*wing-.085*dive-.081*dash:.125*wing;
  const fold=1-.085*dash-.115*dive;
  part(c,g.wing,flap+.036*roll,0,0,fold,1+.067*wing,flare);
  part(c,g.right,-flap+.036*roll,0,0,fold,1+.067*wing,-flare);
 }else{
  if(id===0){
   // The dorsal fin and legs share the last vertebra. Its delayed
   // bend adds to two more joints as the wave reaches the tail tuft.
   c.save();c.translate(245,398);c.rotate(.085*sin(s.tailBeat+1.3)*gain+.11*s.lag*dir);
   c.translate(-245,-398);
   part(c,g.tail,tail,0,0,1,1,tip);
   part(c,g.hind,-.14*stride+.07*arc,0,-8*reach);
   part(c,g.spine);
   part(c,g.wing,.11*wing,0,0,1,1+.039*wing);
   c.restore();
  }else{
   part(c,g.tail,tail,0,0,1,1,tip);
   if(id===2)part(c,g.wing,.264*wing-.118*dash-.128*dive,0,0,1-.09*dive+.055*fan,1+.079*wing,flare);
  }
  if(id===1)canter(c,g,m,u,pace,jump,sway);
  else if(id===3){
   // Front flippers reach, catch and recover in opposition to the hind pair.
   part(c,g.far,.23*stride,0,-6*reach,1+.078*reach,1-.046*stride);
   part(c,g.back,-.17*paddle,0,4*reach);
   part(c,g.hind,.17*paddle,0,-4*reach);
   part(c,g.paw,-.28*stride-.12*push,0,6*reach,1-.086*reach,1+.056*stride);
  }
  else{
    part(c,g.far,.076*stride-.039*sway,0,3*reach);
    part(c,g.back,.104*stride,0,4*reach);
    if(id!==0)part(c,g.hind,-.12*stride,0,-6*reach);
    part(c,g.paw,-.105*stride+.036*sway-.067*push,0,-5*reach);
  }
 }
 c.drawImage(g.cv,0,0);
 const gaze=(vertical?0:gain)*(m.dawn?.gaze||0);
 const lean=gain*(.075*s.reins+.048*s.body+.039*roll*dir+.018*push-.026*charge);
 part(c,g.hem,.099*silk+.019*flutter-.027*weight,0,1.8*weight,1+.036*silk,1+.024*flutter);
 const nod=.014*sway-.12*gaze+.06*settle+.018*stride+.036*push-.032*charge+.008*weight;
 part(c,g.head,nod,-4*gaze,0,1-.13*gaze);
 if(m.frost)iceTack222(c,m,n,lite);
 if(id===0&&!vertical&&!lite){
  // Flexible paired whiskers, following the muzzle, bend with the airflow.
  c.save();c.translate(453,256);c.rotate(nod);c.translate(139,-46);
  const bow=17*sin(s.tailBeat+.27*sin(s.flutter))+16*trail,drag=22*s.speed;
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(68,6,32,76+bow,-14,72+bow);
  c.bezierCurveTo(-56,66+bow,-65-drag,28+bow,-96-drag,52+bow);
  c.lineWidth=5;c.strokeStyle="#235760";c.stroke();c.lineWidth=2.2;c.strokeStyle="#fff3ba";c.stroke();
  c.restore();
 }
 part(c,g.hair,-.039*sway-.021*stride-.46*lean-.027*roll+.032*silk,0,.46*rock+weight*3,1+.026*pace,1,-.062*arc+.052*silk-.33*lean);
 part(c,g.rider,.016*sway+.016*stride+(vertical?.060*roll*dir:lean+.043*gaze),0,.33*rock+weight*3.7);
 if(!lite){
  if(id===3)armour(c,n,t,pace);
  if(id===2)fireTips(c,n,m,wing);
  catchLight(c,n,t);
 }
 c.restore();return true;
}

export {bone as cutJoint219,part as paintJoint219};
