// Hand registered sockets in side, approaching and receding poses. Each
// Path2D and anatomical part is baked once at load, never during drawing.
// x/y are the attachment, rx/ry retain a rounded joint inside the parent.
// The cropped canvas travels about the attachment, including its padding.
const {PI,sin,cos,abs,max,min}=Math;
const rigs=[];
const bones=[
 // JADE DRAGON: tail plume, paws, mane, rider, fin.
 [
  ["tail",151,420,64,54,"M0 246L73 277L140 289L156 366L174 382L169 416L132 447L102 501H0Z"],
  ["hind",212,408,58,47,"M100 486L130 466L173 442L199 403L214 391L256 403L241 431L177 555H104Z"],
  ["far",508,415,56,30,"M491 420L501 395L525 401L578 388H627V451L599 457L530 434L503 439Z"],
  ["paw",436,415,55,43,"M428 383Q469 381 469 409L513 436L590 452L610 527H366V480L409 441Z"],
  ["head",453,256,77,48,"M338 69H627V377L550 335L511 280L464 280L427 271L398 276L360 257L384 226L353 204L376 162L366 148L395 102Z"],
  ["hair",237,179,68,73,"M90 21H225L236 133L266 159L267 182L250 207L216 211L218 237L201 256L157 241L122 240L88 255Z"],
  ["rider",295,226,80,40,"M215 14H374L365 151L346 202L318 218L288 230L242 209L233 133Z"],
  ["wing",242,340,60,53,"M42 256L131 238L200 247Q207 288 256 316L263 356L204 369L167 386L140 363L156 326L108 295H49Z"]
 ],
 // TIGER: independent left and right pairs under the shoulder plate.
 [
  ["tail",136,327,57,42,"M5 100H149L139 260L183 293L151 338L120 367L6 361Z"],
  ["hind",126,406,71,53,"M0 391L85 357L162 373L199 414L164 439L105 450L56 544H0Z"],
  ["back",223,432,56,37,"M92 523L124 448L165 441L182 431L210 414L272 430L207 478L162 532Z"],
  ["far",491,430,42,33,"M469 398L536 385L627 375V468L551 469L526 455L488 444Z"],
  ["paw",412,441,63,50,"M328 437L390 420L431 403L476 437L548 468L604 503V575H425L381 511Z"],
  ["head",455,310,108,74,"M367 132H627V371L527 392L471 354L420 295L366 275L355 240L392 215Z"],
  ["hair",241,192,67,86,"M126 49H221L233 130L265 169L258 221L221 241L208 262L210 291L175 298L144 276L133 247Z"],
  ["rider",297,210,83,41,"M212 23H348L363 150L351 197L317 222L263 225L226 150Z"]
 ],
 // FIREBIRD: lower plumes travel opposite the primary wing.
 [
  ["tail",292,355,90,59,"M0 234L141 276L203 329L274 326L311 350L358 376L338 463L281 604H0Z"],
  ["paw",454,372,70,30,"M380 386L420 362L502 354L607 394L597 486L377 493Z"],
  ["head",519,212,84,63,"M403 0H627V196L571 227L526 227L480 206L481 179L434 143Z"],
  ["hair",290,137,63,74,"M182 10L263 10L289 75L305 129L288 153L263 167L250 189L212 199L190 160Z"],
  ["rider",334,166,81,44,"M234 12H427L401 144L370 182L299 160L258 88Z"],
  ["wing",334,280,103,89,"M0 0H176L187 134L224 175L261 194L305 233L356 263L382 305L352 338L282 372L244 368L215 341L162 332L149 295L69 282H0Z"]
 ],
 // TORTOISE: serpent, four shoulders and head.
 [
  ["tail",75,338,55,79,"M0 104H151L173 200L143 259L100 276L81 353L44 406L0 397Z"],
  ["hind",123,429,67,40,"M0 379L68 400L144 391L195 417L127 479L108 525H0Z"],
  ["back",225,441,54,27,"M138 441L208 426L260 448L248 501H167Z"],
  ["far",527,415,58,46,"M488 351L607 365L627 447V508L515 473L478 440Z"],
  ["paw",365,419,55,41,"M253 515L313 428L357 377L398 373L422 412L403 466L350 552H277Z"],
  ["head",488,305,91,62,"M414 181L489 141H627V355L573 354L537 359L500 333L465 334L444 310Z"],
  ["hair",219,170,57,72,"M146 74L219 52L243 133L243 173L213 222L178 215L142 194Z"],
  ["rider",287,186,84,50,"M182 0H371L344 170L303 211L250 185L217 78Z"]
 ],
 // Approach, depart pairs. Both tiger gait extensions are drawn in perspective.
 [
  ["tail",172,260,32,36,"M28 150L122 174L164 213L190 244L172 283L107 346L26 305Z"],
  ["wing",204,209,50,41,"M64 110L159 120L206 166L223 222L177 242L76 178Z"],
  ["paw",306,320,46,22,"M263 316L290 296L323 302L368 352L390 388H254Z"],
  ["far",401,316,36,34,"M356 325L389 286L427 308L469 384H382Z"],
  ["rider",266,131,72,39,"M107 0H340V112L286 134L235 151L202 167L125 153Z"]
 ],
 [
  ["tail",750,235,59,44,"M695 198L776 198L862 246L900 379H733L685 342L746 292L738 266Z"],
  ["wing",689,178,38,47,"M571 119H673L715 174L670 223H557Z"],
  ["right",828,185,42,44,"M803 192L841 131H945L916 228L842 226Z"],
  ["hind",680,243,30,26,"M647 227L715 212L706 312H620Z"],
  ["rider",753,128,63,41,"M618 0H794L799 116L775 144L681 163L663 141Z"]
 ],
 [
  ["tail",189,512,46,45,"M51 399L177 411L144 487L222 501L194 554L96 566Z"],
  ["paw",265,668,53,35,"M219 669L270 634L302 650L310 692L349 735L358 768H220Z"],
  ["hind",208,623,33,23,"M142 611L205 602L230 655L228 705H131Z"],
  ["rider",278,507,83,43,"M144 384H353L339 480L305 498L285 496L243 521L180 505Z"]
 ],
 [
  ["tail",787,618,39,72,"M724 604L750 584L792 595L839 663L836 747L774 755L758 700Z"],
  ["paw",727,646,41,59,"M684 617L719 597L752 638L784 767H679Z"],
  ["far",808,624,40,38,"M792 590L829 566L861 592L819 683L805 646Z"],
  ["rider",769,512,76,45,"M648 384H832L807 504L777 514L693 546L661 508Z"]
 ],
 [
  ["tail",210,1017,71,47,"M0 969L151 982L220 966L252 1007L225 1148H0Z"],
  ["wing",240,980,70,54,"M0 768H136L152 859L187 906L228 960L280 999L240 1019L198 1007L129 967L73 978H0Z"],
  ["right",397,958,41,58,"M378 899L447 768H512V984L393 1004Z"],
  ["rider",271,885,88,49,"M156 768H355V862L303 878L253 911L185 898L149 862Z"]
 ],
 [
  ["tail",768,1005,85,54,"M594 987L731 960L836 965L946 1097L865 1151H591Z"],
  ["wing",721,963,64,58,"M512 768H661L659 850L686 890L703 915L748 956L736 999L654 1000H512Z"],
  ["right",812,953,63,55,"M810 914L862 864L868 768H1024V1003L810 980Z"],
  ["rider",752,903,92,50,"M679 768H902V901L804 919L747 905L685 926Z"]
 ],
 [
  ["paw",204,1454,47,33,"M152 1445L235 1424L260 1519L148 1536Z"],
  ["far",336,1451,50,35,"M276 1467L355 1423L392 1493L314 1536Z"],
  ["rider",245,1270,70,42,"M116 1152H310L314 1243L258 1255L201 1288L136 1283Z"],
  ["tail",354,1304,40,34,"M316 1289L291 1170H415L429 1332L367 1324Z"]
 ],
 [
  ["tail",761,1393,64,119,"M716 1436L703 1284L788 1278L773 1347L805 1424L737 1459Z"],
  ["paw",687,1456,42,41,"M642 1434L719 1430L727 1536H638Z"],
  ["far",818,1451,46,32,"M770 1439L860 1423L874 1536H765Z"],
  ["rider",745,1284,72,42,"M660 1152H833L858 1276L754 1296L669 1280Z"]
 ]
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
export function prepareRigs(assets){
 if(!assets.ride219||!assets.stride219)return;
 for(let i=0;i<12;i++){
  const side=i<4,n=i-4;
  const img=side?assets.ride219:assets.stride219;
  const w=side?627:512,h=side?627:i<6?387:i>=10?392:384;
  const u=side?0:n%2*w,v=side?0:i>=10?1144:(n>>1)*384;
  const x=side?i%2*w:u,y=side?(i>>1)*h:v;
  const cv=canvas(w,h),c=cv.getContext("2d");
  c.drawImage(img,x,y,w,h,0,0,w,h);
  if(i===6||i===7)c.clearRect(0,0,w,3);
  if(i===8||i===9)c.clearRect(0,h-8,w,8);
  if(i===11)c.clearRect(260,0,w,12);
  const rig={cv};
  for(const spec of bones[i])rig[spec[0]]=bone(cv,spec,u,v);
  if(i===1){
   // The tiger folds each wrist on the return stroke. Keep the shoulder
   // joint in the original saddle frame so neither hand leaves the reins.
   const links=[
    ["paw",481,464,27,29,"M464 471L485 433L568 463L615 501L616 563L513 564Z"],
    ["hind",74,450,27,27,"M0 426L58 431L85 451L80 480L19 540H0Z"],
    ["far",539,431,26,28,"M520 454L527 396L603 379L626 455L613 487L541 475Z"],
    ["back",171,456,24,21,"M101 463L166 437L189 462L169 510L111 539Z"]
   ];
   for(const spec of links){
    const arm=rig[spec[0]];
    arm.tip=bone(arm.cv,spec,arm.dx+arm.ox,arm.dy+arm.oy);
   }
  }
  rigs[i]=rig;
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
const sides=[525,540,554,531],approach=[382,378,377,381,374,378,378,379];
// Inputs are in full-size mount coordinates. All ornaments stay on
// their respective sockets, including on a direction change mid-canter.
export function drawRider(c,m,lite){
 const prior=!lite&&m.turn>.5;
 const facing=prior?m.oldFacing:m.facing;
 const id=m.id,vertical=facing!==0,n=vertical?4+id*2+(facing<0?1:0):id;
 const g=rigs[n];
 if(!g)return false;
 const t=m.time,pace=m.pace,u=m.phase*2*PI;
 const wing=lite?0:sin(t*(id===2?5.8:4.1)+.5*pace),sway=lite?0:sin(t*3.6);
 const stride=lite?0:sin(u)*pace,reach=lite?0:cos(u)*pace;
 const turn=lite?0:sin(m.turn*PI);
 const dir=facing<0?1:prior?m.oldFace:m.face;
 const air=id===0||id===2;
 const lift=air?16+pace*12+(id===2?wing*6:sway*3):0;
 const rock=id===1?sin(2*u-1.1)*pace*4:id===3?sin(u*2)*pace*1.7:0;
 const bob=lite?0:sway*.74+rock;
 c.save();
 if(!lite)c.imageSmoothingQuality="medium";
 c.translate(0,bob-lift-(lite?0:m.jump*43));
 c.scale(dir*(1-turn*.19),1-turn*.045);
 const pitch=lite?0:air?.028*wing+.055*m.bank:id===1?-.028*stride-.066*m.jump:.019*stride;
 c.rotate(pitch);
 const z=vertical?.434:id===1?.322:.34;
 c.scale(z,z);c.translate(vertical?-256:-313,vertical?-approach[n-4]:-sides[id]);
 if(vertical){
  const beat=id===1?.13:id===3?.076:.063;
  if(id!==2){
   part(c,g.far,-stride*beat,0,-max(0,-reach)*22,1,1+.056*stride);
   part(c,g.paw,stride*beat,0,-max(0,reach)*22,1,1-.056*stride);
   part(c,g.hind,-stride*.15);
  }
  part(c,g.tail,(id===2?.069:.046)*sway+.063*stride);
  const flap=id===2?.225:.12;
  part(c,g.wing,flap*wing,0,0,1,1+.085*wing);
  part(c,g.right,-flap*wing,0,0,1,1+.085*wing);
 }else{
  part(c,g.tail,(id===2?.094:id===1?.145:.076)*sway+.07*stride);
  part(c,g.wing,(id===2?.176:.12)*wing,0,0,1,1+.045*wing);
  if(id===1){
    // Hind feet push off while the forefeet reach. Reverse the bend in
    // the airborne recovery beat. Keep the saddle fixed above the spine.
    part(c,g.back,-.24-.29*stride,2,-12*reach,1,1+reach*.1,-.23*reach);
    part(c,g.far,.33+.34*stride,0,5*reach,1,1-.16*reach,.22*reach);
    part(c,g.hind,-.14+.24*stride,0,-max(0,reach)*10,.96,1-reach*.07,.26*reach);
    part(c,g.paw,.021-.20*stride,0,-max(0,-reach)*14,1,1+reach*.06,-.32*reach);
  }else{
    part(c,g.far,.12*stride-.06*sway,0,7*reach);
    part(c,g.back,.15*stride,0,4*reach);
    part(c,g.hind,-.16*stride,0,-9*reach);
    part(c,g.paw,-.10*stride+.036*sway,0,-6*reach);
  }
 }
 c.drawImage(g.cv,0,0);
 part(c,g.head,.012*sway+.021*stride);
 part(c,g.hair,-.042*sway-.02*stride-.054*m.bank,0,.78*rock);
 part(c,g.rider,.018*sway+.018*stride+.034*m.bank,0,rock*.6);
 if(!lite)catchLight(c,n,t);
 c.restore();return true;
}

export {bone as cutJoint219,part as paintJoint219};
