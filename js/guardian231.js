import {regalia232,prepareCharms232} from "./regalia232.js";
import {pounce232} from "./living232.js";
// All coordinates are registered to the 1254px painted sheets. Separate the
// near paws before the far pair and the collar before the breast feathers.
export const sheets231=["hatch231","youth231","divine231"];
const {sin,cos,abs,min,max,PI}=Math, TAU=2*PI;
export const guardians=[
 // Azure dragon
 {box:[35,34,549,549],gem:[489,417],eyes:[[414,247,44,35,-.14],[510,205,16,31,-.5]],
  joints:[
  ["head",400,325,"M160 25H590V348L542 323Q460 359 397 329L363 290Q307 298 225 280L200 224Z"],
  ["tail",195,413,"M20 181H220L227 267L172 299Q226 360 197 396L197 476L128 525H20Z"],
  ["wing",332,394,"M222 316Q305 294 366 386L355 424Q279 413 215 416L169 354Z"],
  ["paw",411,456,"M367 475Q407 438 446 471L467 548V596H366L367 551L349 502Z"],
  ["hind",265,476,"M198 489L263 447L299 490L290 556V598H152Z"],
  ["far",478,490,"M438 504L538 465V598H427Z"],
  ["back",326,493,"M286 499L370 463L380 590H272Z"]]},
 {box:[30,24,588,568],gem:[544,351],eyes:[[530,190,34,20,-.1],[582,172,10,16,-.28]],
  joints:[
  ["head",472,242,"M289 6H634V255L565 249Q513 249 465 264L374 242L308 245Z"],
  ["tail",176,377,"M11 50H280V235L159 295Q166 353 207 349L200 441L97 441H11Z"],
  ["wing",369,336,"M172 289Q253 201 387 278L435 345L404 374Q303 320 248 367L184 344Z"],
  ["paw",431,422,"M373 456Q396 402 462 417L478 491L550 524V600H398Z"],
  ["hind",233,434,"M161 433L244 376L273 420L235 495L266 570V601H145Z"],
  ["far",500,415,"M472 431L522 375L609 392V548H519L505 489L461 471Z"],
  ["back",313,443,"M268 441Q313 413 366 430L347 495L421 542V590H296L235 493Z"]]},
 {box:[5,3,625,551],gem:[566,318],eyes:[[529,150,23,11,.23]],
  joints:[
  ["head",464,196,"M264 0H637V256L557 249L516 209L467 208L403 197L316 205L269 156Z"],
  ["tail",168,368,"M0 23H262L343 173L190 218L153 297Q179 353 219 339L157 407L96 531H0Z"],
  ["wing",362,287,"M170 307L208 180Q306 149 396 256L419 309L366 324L307 302L258 316Z"],
  ["paw",453,413,"M370 441Q424 389 473 405L499 463L548 501V571H392Z"],
  ["hind",209,415,"M113 451L214 397L255 430L178 490L233 512V570H89Z"],
  ["far",532,398,"M506 399L589 352L614 465L640 496V540H532L495 470Z"],
  ["back",322,399,"M264 423L378 381L337 460L401 489V560H224L209 485Z"]]},
 // White tiger, far leg changes from planted to raised between the cub and youth.
 {box:[687,64,535,522],gem:[1090,416],eyes:[[1052,221,47,35,-.22],[1155,186,16,34,-.44]],
  joints:[
  ["head",1041,324,"M837 48H1231V310L1175 291Q1120 342 1014 339L908 306L837 343L861 238Z"],
  ["tail",768,390,"M670 124H858L849 273L796 309L822 360L753 454H670Z"],
  ["paw",985,455,"M896 491Q944 432 1013 449L1044 522L1060 560V597H937Z"],
  ["hind",827,459,"M758 456L821 431L869 476L854 525L883 599H741Z"],
  ["far",1093,459,"M1038 469L1141 440L1151 598H1020Z"],
  ["back",900,477,"M850 496L950 469L962 592H829Z"]]},
 {box:[669,50,566,541],gem:[1131,337],eyes:[[1141,166,27,19,-.12],[1201,151,8,15,-.29]],
  joints:[
  ["head",1080,246,"M879 26H1246V254L1198 233Q1114 271 1032 256L957 222L906 225Z"],
  ["tail",772,327,"M653 51H875V243L781 296L818 323L756 397L648 352Z"],
  ["paw",1008,412,"M913 396Q959 360 1048 392L1078 493L1148 527V603H991L938 480Z"],
  ["hind",784,444,"M677 431L774 370L833 408L778 494L816 604H652Z"],
  ["far",1114,438,"M1041 411L1216 355V529H1109L1095 480L1041 473Z"],
  ["back",899,447,"M845 419L946 411L927 472L997 522V578H855L819 542Z"]]},
 {box:[642,56,607,499],gem:[1168,301],eyes:[[1145,117,21,11,.17]],
  joints:[
  ["head",1061,210,"M876 37H1250V269L1171 212L1114 247L1053 231L983 183L912 195Z"],
  ["tail",766,321,"M636 60H861V239L744 293L798 313L762 348L660 388L636 352Z"],
  ["paw",1047,404,"M950 378L984 340L1067 360L1099 462L1147 495V570H1000L954 435Z"],
  ["hind",791,422,"M690 419L798 369L842 416L791 479L835 561H682Z"],
  ["far",1145,398,"M1091 399L1181 327L1254 454V547H1146L1100 438Z"],
  ["back",898,412,"M853 395L952 387L932 455L994 486V550H857L811 474Z"]]},
 // Vermilion bird
 {box:[28,656,570,558],gem:[506,1017],eyes:[[397,861,46,39,-.14],[508,820,19,36,-.43]],
  joints:[
  ["head",391,945,"M147 633H605V941L541 933Q501 989 391 968L286 961L176 906Z"],
  ["wing",372,1015,"M185 921Q294 979 374 980L435 1009Q417 1111 248 1125L186 1065Z"],
  ["tail",238,1103,"M13 884H220L218 1035L278 1104L232 1226H18Z"],
  ["paw",388,1166,"M307 1165H441V1228H300Z"],["far",466,1165,"M432 1153H517V1219H435Z"]]},
 {box:[5,632,596,607],gem:[545,946],eyes:[[503,775,28,23,-.12],[564,755,9,17,-.2]],
  joints:[
  ["head",451,843,"M254 627H607V831L524 822L474 845L438 877L375 871L328 789L263 764Z"],
  ["wing",388,910,"M23 652L271 674Q333 835 444 898L448 952Q352 1014 240 991L94 929L32 834Z"],
  ["tail",275,1041,"M5 878L187 890L300 976L342 1030L289 1164L243 1247H3Z"],
  ["paw",381,1087,"M316 1098Q397 1034 432 1075L391 1149L507 1187V1244H314Z"],
  ["far",470,1058,"M443 1043L595 1000V1134L499 1117L434 1139Z"]]},
 {box:[4,610,617,609],gem:[553,933],eyes:[[516,710,18,11,.13]],
  joints:[
  ["head",453,786,"M235 600H608L608 762L523 760L458 807L411 826L350 775L232 724Z"],
  ["wing",384,886,"M8 598H222L302 771L378 813L427 888Q352 968 197 939L53 887L12 786Z"],
  ["tail",305,1016,"M3 867L169 900L318 976L353 1017L298 1104L297 1225H1Z"],
  ["paw",409,1059,"M349 1075L444 1033L460 1087L421 1103L487 1179V1200H318Z"],
  ["far",490,1050,"M461 1041L549 1010L610 1160H489L452 1111Z"]]},
 // Black tortoise. Turning inward tucks the head under the front shell rim.
 {box:[657,730,538,466],gem:[1074,1052],eyes:[[1007,848,51,46,-.15],[1129,804,17,39,-.45]],
  joints:[
  ["head",1014,953,"M882 709H1206V972L1155 952L1104 973L1015 980L936 958L883 916Z"],
  ["paw",937,1070,"M881 1061L999 1014L1016 1090L1028 1206H857Z"],
  ["hind",759,1097,"M674 1069L798 1090L830 1199H666Z"],
  ["far",1103,1104,"M1062 1109L1151 1036L1198 1183H1065Z"],
  ["back",854,1129,"M809 1114H883L900 1182H807Z"]]},
 {box:[631,665,613,557],gem:[1128,948],eyes:[[1141,754,32,22,-.08],[1206,727,11,20,-.36]],
  joints:[
  ["head",1109,818,"M947 651H1245V829L1188 802L1137 850L1061 824L1005 784L946 758Z"],
  ["tail",691,984,"M626 680H857V796L769 769L732 784L795 845L757 905L709 965L693 1023L627 1041Z"],
  ["paw",962,1057,"M864 1128L919 1008L994 987L1030 1047L1058 1242H870Z"],
  ["hind",731,1081,"M635 1059L751 1037L802 1076L781 1211H630Z"],
  ["far",1126,1034,"M1088 1029L1190 954L1248 1123L1178 1156L1060 1082Z"],
  ["back",845,1099,"M798 1083L888 1095L921 1173H790Z"]]},
 {box:[636,621,615,541],gem:[1142,967],eyes:[[1163,726,23,11,.06]],
  joints:[
  ["head",1096,798,"M938 617H1254V822L1180 774L1114 798L1053 840L1029 781L941 738Z"],
  ["tail",696,886,"M625 606H900V723L820 712L742 694L777 736L810 774L788 817L717 850L702 940L623 968Z"],
  ["paw",973,973,"M883 1060L941 960L1011 912L1053 968L1017 1056L1058 1122V1179H886Z"],
  ["hind",741,1003,"M636 1009L749 976L806 1032L787 1155H636Z"],
  ["far",1157,1026,"M1108 1026L1211 972L1254 1140H1096Z"],
  ["back",866,1057,"M822 1051H920L892 1131H817Z"]]}
];
export const model231=(id,tier)=>guardians[id*3+tier];
export const portrait231=(id,tier)=>model231(id,tier).box;

// Path control points enclose each cut. Keep only the painted patch in VRAM,
// with a small underlap on the trunk for the shoulder and neck pivots.
export function patchBounds(path,box){
 let left=Infinity,top=Infinity,right=0,bottom=0,x=0,y=0;
 for(const [,op,d] of path.matchAll(/([MLHVQ])([\d ]+)/g)){
   const values=d.trim().split(/ +/).map(Number);
   for(let k=0;k<values.length;){
     if(op!=="V")x=values[k++];
     if(op!=="H")y=values[k++];
     left=min(left,x);top=min(top,y);right=max(right,x);bottom=max(bottom,y);
   }
 }
 left=max(box[0],left-2);top=max(box[1],top-2);
 return [left,top,min(box[0]+box[2],right+2)-left,min(box[1]+box[3],bottom+2)-top];
}
const lids=[["#abdfb9","#f1f4d6","#203e48"],["#eee5f6","#fff9f1","#34283f"],["#ffdfb6","#fff6e3","#71322b"],["#858ec9","#d2d6fc","#201e4c"]];
const glints=["#a2ffed","#c0e2ff","#ffd586","#d3c3ff"];
const rigs=[],jewels=[];
let contact,twig;
function tile(w,h){
 const b=document.createElement("canvas");b.width=w;b.height=h;return b;
}
function eyelid(c,id,[x,y,w,h,angle]){
 const [fur,rim,ink]=lids[id];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w/32,h/30);
 const g=c.createRadialGradient(0,11,3,0,2,46);
 g.addColorStop(0,rim);g.addColorStop(.64,fur);g.addColorStop(.86,fur+"ed");g.addColorStop(1,fur+"00");
 c.fillStyle=g;c.fillRect(-46,-45,92,95);
 c.beginPath();c.moveTo(-33,-4);c.quadraticCurveTo(0,17,31,-5);c.quadraticCurveTo(4,26,-29,5);
 c.lineTo(-36,-1);c.lineTo(-27,1);c.closePath();c.fillStyle=ink;c.fill();
 c.beginPath();c.moveTo(-20,13);c.quadraticCurveTo(0,22,20,13);
 c.strokeStyle=rim;c.lineWidth=2.5;c.stroke();c.restore();
}
function bakeRig(spec,id,atlas,mask){
 const [x,y,w,h]=spec.box,body=tile(w,h),ctx=body.getContext("2d");
 ctx.drawImage(atlas,x,y,w,h,0,0,w,h);
 const pieces=[];
 for(const [part,px,py,d] of spec.joints){
   const [u,v,r,s]=patchBounds(d,spec.box),path=new Path2D(d);
   const pic=tile(r,s),p=pic.getContext("2d");
   p.translate(-u,-v);p.clip(path);p.drawImage(body,x,y);
   // Offset the cut on the hidden layer, so turns do not open white seams.
   const m=mask.getContext("2d");m.clearRect(0,0,r,s);m.save();m.translate(-u,-v);m.fill(path);
   m.globalCompositeOperation="destination-out";m.lineWidth=part==="head"?32:24;
   // Toes must leave the silhouette completely. Keep the extra paint
   // only at the limb's pivot, clear it along the free end.
   if(part!=="head"&&part!=="tail"&&part!=="wing"){
     m.beginPath();m.rect(u,v,r,py-v+min(46,s*.25));m.clip();
   }
   m.lineJoin="round";m.stroke(path);m.restore();
   ctx.save();ctx.globalCompositeOperation="destination-out";ctx.drawImage(mask,0,0,r,s,u-x,v-y,r,s);ctx.restore();
   let closed;
   if(part==="head"){
     closed=tile(r,s);const l=closed.getContext("2d");l.drawImage(pic,0,0);
     l.globalCompositeOperation="source-atop";l.translate(-u,-v);
     for(const eye of spec.eyes)eyelid(l,id,eye);
   }
   pieces.push({part,pic,closed,u,v,px,py});
 }
 return {body,pieces,pose:{}};
}
function token(dye){
 const pic=tile(152,144),c=pic.getContext("2d");
 c.translate(76,64);c.lineWidth=2.8;c.lineJoin="round";
 const gold=c.createLinearGradient(-28,-24,26,27);
 for(const [k,v] of [[0,"#964b2c"],[.22,"#fff9b6"],[.53,"#f9b245"],[.8,"#fff3ac"],[1,"#9c512c"]])gold.addColorStop(k,v);
 function shape(d,f,ink){
   const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p);}
   if(ink){c.strokeStyle=ink;c.stroke(p);}
 }
 if(dye==="twig"){
   // The little plum branch is painted at load time. A darker underside,
   // tiny buds and copper leaf veins stay legible even on the road map.
   c.lineWidth=1.4;
   shape("M-73 4L-53 1L-39 -16L-45 0Q-18 -2 13 0L45 -3L63 -16L56 -5L73 -9L62 -2L41 3L4 5L-50 6L-71 10Z","#73435b","#552e4f");
   shape("M-69 5L-48 2L-42 -7M-45 2Q-7 -1 14 1L47 -2L58 -9M50 -2L67 -7",null,"#f1b874");
   for(const side of [-1,1]){
     c.save();c.scale(side,1);c.translate(48,side>0?-4:3);c.rotate(side>0?-.16:.07);
     shape("M0 0Q6 1 20 16Q4 17 0 0Z","#328987","#30546d");
     shape("M1 1Q11 0 20 16Q11 8 1 1Z","#abdb98");
     shape("M3 3Q11 7 17 14",null,"#ffd790");
     shape("M-9 1Q-11 15 -2 21Q2 11 -9 1Z","#7ac792","#4f5c68");
     c.translate(8,-7);c.rotate(side*.41);
     for(let i=0;i<5;i++){
       c.rotate(TAU/5);
       shape("M0 1C-9 -7 -5 -14 0 -11C4 -15 9 -7 0 1Z","#f7a7a4","#a94d65");
       shape("M0 1C-6 -2 -5 -10 0 -9Q5 -8 0 1Z","#ffedcf");
     }
     c.fillStyle="#ee9b2f";c.beginPath();c.arc(0,0,3,0,TAU);c.fill();
     c.restore();
   }
 }else if(dye===1){
   shape("M-24 -6Q2 33 23 -6",null,gold);
   shape("M-9 17Q0 0 9 17C38 39 13 61 0 58C-20 59 -28 32 -9 17Z",gold,"#843e28");
   shape("M-19 35Q-1 40 19 32L18 38Q0 45 -19 41Z","#fffadb","#c06430");
   shape("M-4 48L0 42L4 48L1 52V58H-2V52Z","#763234");
 }else if(dye===2){
   shape("M-29 -5Q-39 23 -62 31L-53 16L-71 13L-37 -13Z","#cd254e",gold);
   shape("M-54 -23Q-21 -26 -18 -8Q10 7 23 -15L24 -3Q-7 25 -33 -3L-59 1Z","#f24558",gold);
   shape("M-39 -8L-27 -18L-18 -7L-29 3Z",gold,"#993035");
 }else if(dye===4){
   for(let k=2;k>=0;k--){
     c.save();c.translate(-k*8,12*k);
     shape("M-41 -6Q-21 -38 26 -22L39 2L20 24L-3 32L-24 17Z",k?"#364076":"#5556a4",gold);c.restore();
   }
   shape("M-25 -3L-6 -6L4 -22L10 -7L29 -5L12 4L5 22L-5 6Z","#94efff","#ffecaf");
 }else{
   const g=c.createRadialGradient(-5,-7,0,0,0,20);
   g.addColorStop(0,"white");g.addColorStop(.4,"#8afffe");g.addColorStop(.85,"#3658cc");g.addColorStop(1,"#a375fe");
   shape("M0 -34Q7 -16 25 -2L0 36L-25 -2Z","#3b356f",gold);
   c.beginPath();c.arc(0,0,17,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle=gold;c.stroke();
 }
 return pic;
}
export function prepareGuardians(assets){
 prepareCharms232(assets.charms232);
 const mask=tile(640,640);
 for(let i=0;i<guardians.length;i++)rigs[i]=bakeRig(guardians[i],Math.floor(i/3),assets[sheets231[i%3]],mask);
 mask.width=mask.height=1;
 contact=tile(160,160);const c=contact.getContext("2d"),g=c.createRadialGradient(80,80,0,80,80,80);
 g.addColorStop(0,"#181336b3");g.addColorStop(.55,"#21174b71");g.addColorStop(1,"#25184500");
 c.fillStyle=g;c.fillRect(0,0,160,160);
 for(const bit of [1,2,4,8])jewels[bit]=token(bit);
 twig=token("twig");
}

const saturate=x=>min(1,max(0,x));
function rise(x,a,b){const u=saturate((x-a)/(b-a));return u*u*(3-2*u);}
// One scratch pose per rig. Distance drives paws, time drives resting motions.
// Loading, recoil and recovery share the hit timeline with the combat actor.
export function pose231(out,id,t,lite,pace,cycle,gesture,age,turn,elapsed){
 const bird=id===2,heavy=id===3,sleep=gesture==="nap",pet=gesture==="stroke"||gesture==="shoulder";
 const awake=gesture==="alert"||gesture==="find",perch=gesture==="perch"||gesture==="preen";
 const a=lite?0:saturate(pace),u=cycle*TAU,n=lite?0:1;
 const ease=n*rise(elapsed,0,.28);
 const shy=gesture==="retreat"?ease:gesture==="peek"?n*(1-rise(elapsed,0,.39)):0;
 const watch=gesture==="peek"?n*sin(PI*rise(elapsed,.2,1.6)):0;
 const nestle=gesture==="stroke"?ease*sin(5.7*elapsed):0;
 const shoulder=bird&&gesture==="shoulder"?ease:0;
 const bound=id===1&&gesture==="chase"?n*pounce232(elapsed):0;
 const crouch=id===1&&gesture==="chase"?n*(rise(elapsed%1.85,.09,.33)-rise(elapsed%1.85,.33,.47)):0;
 const dip=id===0&&gesture==="splash"?ease*cos(elapsed*6.84):0;
 const brace=gesture==="defend"?ease:0;
 const wet=gesture==="shelter"?ease:0;
 const retry=id===1&&gesture==="reprise"?n*(rise(age,.55,.69)-rise(age,.69,.94)):0;
 const lick=gesture==="lick"?ease*(.72+.28*sin(t*8)):0;
 const preen=gesture==="preen"?ease*(.67+.33*cos(t*5)):0;
 const stretch=gesture==="stretch"?ease*(.59+.41*sin(t*2.6)):0;
 const prep=n*(rise(age,0,.11)-rise(age,.11,.24)),snap=n*(rise(age,.12,.31)-rise(age,.43,.89));
 const beat=bird?sin(t*(7-id)+u):sin(t*3.05+.75);
 const breath=n*sin(t*(sleep?1.96:heavy?2.35:3.07)+id*.47);
 const float=(pet||sleep||perch)?0:id===0?.036:bird?.045:0;
 out.lift=float*(1+.36*breath)+a*(heavy?.008:bird?.048:.022)*(.5-.5*cos(2*u))+snap*(heavy?.013:.046);
 out.sx=1+.035*stretch-.14*n*sin(PI*saturate(turn));
 out.sy=1+.012*breath-.048*prep-.061*sleep-.043*stretch-.045*shy;
 out.roll=.017*prep-(heavy?.017:.053)*snap+.008*a*sin(u);
 out.head=breath*.013+(.028*sin(t*7)*pet-.036*awake)*n+.037*sleep+.041*prep-.042*snap+.035*stretch+.05*lick+.065*preen;
 out.hx=-10*shy+3*snap+3*lick;out.hy=-breath*1.5+7*shy+4*lick+4*sleep+3*preen;
 out.blink=sleep||lick>.62||preen>.63||shy>.81||!lite&&!awake&&age<0&&(pet?sin(t*7)>.12:(t+1.12+id*.79)%(4.41+.21*id)<.123);
 out.tail=n*(heavy?.019:.038)*sin(t*(bird?3.9:2.8)+.8)+.028*a*sin(u-.9)+.024*stretch-.04*snap;
 out.wing=n*beat*(bird?.038:.022)+(bird?.065:.025)*a*sin(u)+.038*snap-.026*preen;
 out.reach=a*cos(u)*(heavy?.084:bird?.065:.126);out.step=a*sin(u);
 out.extend=(heavy?.32:1)*snap+.36*stretch;out.lick=lick;out.shy=shy;
 out.swing=n*.059*sin(t*4)+.17*a*sin(u-.5)+.12*snap;
 // Each physical accent moves a different group of joints. The painted
 // shoulder, neck seam and feet remain connected in all twelve cels.
 out.head+=.063*nestle+.048*watch+.041*shoulder-.039*bound+.042*dip-.053*brace+.037*wet;
 out.hx+=3*nestle-6*shy+3*bound+2*brace;
 out.hy+=3*shy+2*nestle+3*dip+3*wet-3*watch;
 out.roll+=.032*nestle+.034*shoulder+.036*crouch-.044*bound+.043*dip-.022*brace+.047*retry;
 out.sy+=.025*bound-.05*crouch-.021*brace-.023*wet-.015*shy;
 out.sx+=.021*crouch+.024*bound;
 out.extend+=.83*bound+.22*brace+.86*retry;
 out.step*=1-bound;
 out.tail+=.032*nestle-.042*bound-.026*dip+.024*brace;
 out.wing=out.wing*(1-.73*shoulder)+.048*dip+.045*wet+.048*brace;
 out.swing+=.081*nestle+.058*dip+.078*retry;
 // Bond ritual: crest salute, forepaw promise, fan of fire, and shell bow.
 if(gesture==="vow"&&!lite){
   const salute=sin(PI*rise(elapsed,0,1.65));
   if(id===0){out.head-=.126*salute;out.lift+=.039*salute;out.tail+=.079*salute;}
   if(id===1){out.extend+=1.12*salute;out.roll-=.032*salute;out.head+=.054*salute;}
   if(id===2){out.wing+=.13*salute;out.lift+=.064*salute;out.tail-=.081*salute;}
   if(id===3){out.head+=.081*salute;out.hy+=12*salute;out.blink=salute>.61;}
   out.swing+=.11*salute;
 }
 return out;
}
function part(c,j,d){
 const name=j.part;
 let x=0,y=0,angle=0;
 if(name==="head"){angle=d.head;x=d.hx;y=d.hy;}
 else if(name==="tail")angle=d.tail;
 else if(name==="wing")angle=d.wing;
 else{
   const front=name==="paw"||name==="far",near=name==="paw"||name==="hind";
   const step=near===front?1:-1;
   angle=step*d.reach+(front?-.089:.078)*d.extend-(name==="paw"?.092:0)*d.lick;
   y=-max(0,step*d.step)*10-d.shy*8-(name==="paw"?7:0)*d.lick;
 }
 c.save();c.translate(j.px+x,j.py+y);c.rotate(angle);
 if(d.shy&&name==="head")c.scale(1-.12*d.shy,1-.15*d.shy);
 c.drawImage(d.blink&&j.closed?j.closed:j.pic,j.u-j.px,j.v-j.py);c.restore();
}
function ornament(c,s,p,gear,id,t,lite){
 const x=s.gem[0],y=s.gem[1];
 if(gear&4)c.drawImage(jewels[4],x-225,y-51,134,127);
 c.save();c.translate(x,y);c.rotate(p.swing);
 if(gear&2)c.drawImage(jewels[2],-76,-64);
 if(gear&1)c.drawImage(jewels[1],-66,-54,132,125);
 if(gear&8)c.drawImage(jewels[8],-171,-2+(lite?0:sin(3*t)*9),123,117);
 c.restore();
 if(!lite){
   const f=max(0,sin(t*2.29+id))**7;
   if(f>.025){
     c.save();c.translate(x,y);c.rotate(.39);c.globalAlpha*=.74*f;
     c.fillStyle=glints[id];c.globalCompositeOperation="lighter";
     c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(0,-1,0,-27);c.quadraticCurveTo(1,0,22,0);
     c.quadraticCurveTo(0,1,0,27);c.quadraticCurveTo(-1,0,-22,0);c.fill();c.restore();
   }
 }
}
// Transform the mouth through both the head joint and the entire body.
// Rehearsal and combat share the same anchor even in a retained cub skin.
const mouth=[[515,279],[593,225],[582,194]];
export function projectMouth(out,tier,p,x,y,width,dir){
 const spec=guardians[tier],box=spec.box,point=mouth[tier],head=spec.joints[0];
 const u=point[0]-head[1],v=point[1]-head[2];
 const a=head[1]+p.hx+u*cos(p.head)-v*sin(p.head)-box[0]-box[2]*.5;
 const b=head[2]+p.hy+u*sin(p.head)+v*cos(p.head)+5-box[1]-box[3];
 out.mouthX=x+dir*width/box[2]*p.sx*(a*cos(p.roll)-b*sin(p.roll));
 out.mouthY=y-width*p.lift+width/box[2]*p.sy*(a*sin(p.roll)+b*cos(p.roll));
}
export function drawAnimal(c,id,tier,x,y,width,dir,t,lite,pace=0,cycle=0,gesture="",age=-1,shadow=true,gear=0,turn=0,elapsed=0,anchor=null,awakened=false){
 const index=id*3+tier,f=rigs[index];
 if(!f)return;
 const spec=guardians[index],box=spec.box,k=width/box[2];
 const p=pose231(f.pose,id,t,lite,pace,cycle,gesture,age,turn,elapsed);
 if(anchor&&id===0)projectMouth(anchor,tier,p,x,y,width,dir||1);
 c.save();c.translate(x,y);
 if(!lite&&width<260)c.imageSmoothingQuality="high";
 if(gesture==="perch"||gesture==="preen"){
   c.save();
   if(!lite&&gesture==="perch")c.globalAlpha*=rise(elapsed,.23,.61);
   c.drawImage(twig,-width*.51,-width*(tier===2?.515:.486),width*1.02,width*.97);
   c.restore();
 }
 else if(shadow&&gesture!=="shoulder"){
   const r=width*(.43-p.lift);
   c.drawImage(contact,-r,-.2*r,2*r,.4*r);
 }
 c.translate(0,-p.lift*width);c.scale((dir||1)*k*p.sx,k*p.sy);c.rotate(p.roll);
 c.translate(-box[0]-box[2]*.5,5-box[1]-box[3]);
 // The far legs, tail, forelegs, wings and chin are ordered at registration.
 c.drawImage(f.body,box[0],box[1]);
 for(let i=f.pieces.length-1;i>=0;i--)part(c,f.pieces[i],p);
 ornament(c,spec,p,gear,id,t,lite);
 if(awakened)regalia232(c,id,tier,spec,p,t,lite);
 c.restore();
}
