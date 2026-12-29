// Hand-registered tailoring for the festival illustrations. These contours
// pick out cloth and jewellery only. The actor keeps her own head, wrists,
// boots and gesture pivots. Everything is fitted once at atlas load.
const {sin,cos,PI}=Math,TAU=PI*2;
const dresses=[],pins=[],mantles=[],badges=[],chains=[];
let source,umbrella,fan,tuft,fish,pillow,ribbon,dragon,moth;
const shades=["#ff9090","#bdacff","#75edff","#ffd972","#ff827a","#e7c6ff","#81fdff","#ff486b"];
const gowns=[
 "M197 191Q224 208 257 188L278 214Q277 259 318 272L350 335L385 369L323 345L355 398L272 370L258 381L224 348L188 382L110 407L135 361L55 394L115 312L157 282L178 222Z",
 "M190 191Q224 209 256 193L275 203L277 242L297 271L335 323L369 390L294 386L255 366L219 337L194 374L107 396L130 365L65 389L128 282L172 237L180 211Z",
 "M193 183L232 200L248 189L272 208L266 235Q293 279 336 292L369 384L327 358L311 404L250 361L217 348L192 369L125 403L147 362L64 392L109 303Q155 271 172 225Z",
 "M190 190L221 198L254 190L262 201L269 225L346 290L387 395L316 374L311 403L248 359L218 353L119 405L70 382L95 296L160 246Z",
 "M200 188L255 187L271 232L289 261L302 317L365 369L271 361L281 385L190 377L148 397L159 365L65 382L140 301L155 248L185 223Z",
 "M168 235L187 219L183 206L191 177L231 171L254 194L272 198L272 226L254 238L248 260L276 267L280 290L310 326L257 336L222 321L158 332L111 324L142 267Z",
 "M188 178L228 186L261 176L259 211Q266 277 316 299L374 390L313 376L317 400L249 370L222 326L175 371L108 396L127 357L69 386L104 310L150 269L172 212Z",
 "M190 185L222 194L257 187L260 222L281 247L321 270L384 389L331 374L280 408L240 358L217 343L172 374L147 402L78 370L58 383L106 285L167 245Z"
];
// Each headpiece snaps to a separate socket, including in side view.
const pinMask=[
 "M111 67L172 82L170 119L138 156L121 169L110 152L120 130L96 129L105 106L120 94Z",
 "M55 156L48 79L103 62Q107 34 150 17Q123 42 144 75L175 83Q176 121 145 119L112 97L111 153Z",
 "M235 42L254 36L302 66L305 96L285 105L257 90L248 86Z",
 "M117 78L157 72L178 52L208 25L216 9L229 33L246 39L263 59L308 64L332 73L297 104L271 99L250 75L227 61L204 64L159 96Z",
 "M270 59L290 45L320 33L341 64L342 138L315 146L305 109L273 92Z",
 "M129 101Q159 23 222 11Q304 -2 357 110L387 101L396 143L374 183L358 148L332 131L306 103L284 95L268 73L223 68L192 61L159 92L142 130L133 148L99 159L73 130L99 112Z",
 "M110 100L128 80L162 63L192 45L198 12L233 8L252 36L288 63L319 76L327 149L300 140L297 103L251 83L242 59L201 56L161 86L148 138L121 153Z",
 "M161 46L200 19L211 3L250 37L261 66L220 57L192 61L164 72Z"
];
const waistX=[225,228,227,221,225,213,217,217], waistY=[215,218,213,219,215,212,196,214];
const hatX=[138,140,273,218,302,219,218,215],hatY=[110,91,76,58,83,58,62,52];
const backMask=[
 "M27 231Q70 186 108 210Q141 202 157 256L142 287Q103 303 80 269Q55 254 26 255Z",
 "M8 213Q24 131 82 207L104 215Q67 281 149 296L111 397L43 368L24 389L44 327L65 307L27 291Z",
 "M22 65L92 74L116 104L136 180L112 181L79 203L96 235L60 264L41 257L24 273L43 231L64 201L32 157Z",
 "M84 93L124 107L132 131L107 127L122 144L147 159L147 167L116 157L94 169L86 195L82 173L66 173L56 192L62 161L57 150L46 159L65 128L95 117Z",
 "M68 151L140 131L178 156L172 167L141 196L146 207L137 212L76 200Z",
 "M148 211Q167 173 192 180L205 178L237 186L254 233L208 258L183 245L154 243Z",
 "M49 203Q73 152 121 182L142 227L127 239L117 227L89 274L60 297L78 260L69 258L40 293L33 289L56 260L75 233L45 235Z",
 "M12 204L32 158L94 112L125 104L123 121L106 119L126 165L111 183L89 195L73 206L51 240L42 207L26 196Z"
];

function cut(img,i,path,x,y,w,h){
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const c=cv.getContext("2d");
  c.translate(-x,-y);c.clip(new Path2D(path));
  const edge=img.width*.25;
  c.drawImage(img,(i%4)*edge,(i>>2)*img.height/2,edge,img.height/2,0,0,444,444);
  return cv;
}
function plate(w,h,paint){
  const cv=document.createElement("canvas");cv.width=w*2;cv.height=h*2;
  const c=cv.getContext("2d");c.scale(2,2);paint(c);
  return cv;
}
function path(c,a,base,edge="#7f4764",w=1.7){
  const shape=new Path2D(a);
  if(base){c.fillStyle=base;c.fill(shape);}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(shape);}
}
function parasol(c){
  c.translate(164,80);
  const g=c.createLinearGradient(0,-64,0,36);
  g.addColorStop(0,"#ffdae3");g.addColorStop(.26,"#ff90a0");g.addColorStop(.62,"#b63256");g.addColorStop(.84,"#fc706a");g.addColorStop(1,"#ffdd93");
  path(c,"M-154 14Q-89 -46 0 -63Q103 -39 154 14Q100 3 0 4Q-110 3 -154 14Z",g);
  path(c,"M-150 12Q-118 -16 -88 -25Q-104 -7 -117 8L-150 12ZM153 13Q127 -11 89 -26L117 9Z","#8c235650",null);
  path(c,"M-150 12Q-24 -30 150 12Q43 -3 -149 12Z","#7f204594",null);
  c.strokeStyle="#ffd495";c.lineWidth=1.6;
  for(let i=-5;i<=5;i++){
    const x=i*28;
    c.beginPath();c.moveTo(0,-62);c.quadraticCurveTo(x*.6,-43,x,4+x*x*.00046);c.stroke();
  }
  path(c,"M-154 14Q0 -6 154 14M-145 4Q0 -19 145 4",null,"#fff1ac",2);
  path(c,"M-4 -61V-71L0 -77L4 -71V-61Z","#ffd98f");
  for(let i=0;i<13;i++){
    const x=-110+i*17,y=-13-18*cos(i*.81)*cos(i*.9);
    c.save();c.translate(x,y);c.rotate(i);c.fillStyle="#ffe8d2";
    for(let n=0;n<5;n++){
      c.rotate(TAU/5);c.beginPath();c.ellipse(0,-3,1.7,2.6,0,0,TAU);c.fill();
    }
    c.restore();
  }
}
function goldfish(c){
  const g=c.createLinearGradient(0,0,0,48);g.addColorStop(0,"#fffdb9");g.addColorStop(.51,"#ff9241");g.addColorStop(1,"#bc1d38");
  path(c,"M30 19Q67 17 71 1Q74 19 54 23Q72 29 71 46Q63 33 40 29Z",g);
  path(c,"M7 19C16 5 33 9 45 20Q35 30 29 31Q11 37 7 19Z",g);
  path(c,"M20 24Q29 43 36 34L25 21Z","#fff2a2");
  c.fillStyle="#661c30";c.beginPath();c.arc(15,19,2.5,0,TAU);c.fill();
}
function phantom(c){
  c.translate(5,20);
  const fur=c.createLinearGradient(0,-20,0,20);
  fur.addColorStop(0,"#ffb8cb");fur.addColorStop(.31,"#fff9f1");fur.addColorStop(.56,"#ffe9f1");fur.addColorStop(.88,"#e99eb5");fur.addColorStop(1,"#bd6580");
  path(c,"M0 0C30 -3 38 -20 58 -15C89 -9 85 -15 99 -19L91 -6L98 -8Q80 11 62 11L65 16Q43 13 35 8L37 12Q20 10 0 0Z",fur,"#a2507a",1);
  path(c,"M69 -11L82 -8L79 -11L99 -19L91 -6L98 -8Q84 9 69 10L77 4L61 5Q74 1 76 -2Z","#ff8f976e",null);
  path(c,"M30 4Q48 8 79 -3Q60 10 30 4Z","#f9abcd96",null);
  path(c,"M18 -1Q47 -14 61 -10L45 -5Q70 -6 65 -4L28 1Z","#fff8f3",null);
}
function goldWing(c){
  // Lacquer in the seams, repoussé scales above and tiny ruby clasps at
  // the two hinges. Paint at 2x before socketing on the travelling rig.
  const g=c.createLinearGradient(0,2,13,82);
  for(const [k,ink] of [[0,"#ffc588"],[.17,"#fffacc"],[.33,"#e0a14e"],[.58,"#ffdf94"],[.8,"#a35640"],[1,"#753331"]])g.addColorStop(k,ink);
  const h=c.createLinearGradient(0,15,0,85);
  h.addColorStop(0,"#661d38");h.addColorStop(.6,"#ba572d");h.addColorStop(1,"#391c3d");
  path(c,"M108 60Q93 36 76 20C51 12 16 34 5 65Q16 55 23 62L20 76Q31 58 43 64L40 79Q64 61 77 80Q90 65 108 81Z",h,"#713140",1.5);
  path(c,"M109 56Q77 8 43 15Q51 18 55 22C34 22 10 41 3 65Q23 40 41 40L28 50Q42 45 49 47Q33 51 22 72Q47 45 64 51L47 58L55 59Q45 64 42 76Q57 60 72 63Q73 71 77 79Q89 55 106 74Z",g,"#99452c",1.1);
  path(c,"M6 60C29 34 56 24 77 33Q53 36 26 68M45 73Q59 55 76 55C91 55 91 62 107 61",null,"#fff3b6",1.5);
  path(c,"M106 71L82 57L94 58Q70 50 63 16L75 22L65 5L80 16Q104 28 106 71Z",g,"#933234",1.25);
  for(let j=0;j<5;j++){
    c.save();c.translate(73+j*5,24+j*6);c.rotate(.12*j);
    path(c,"M1 17C-3 9 -5 4 -16 -2Q-5 -3 2 1L4 -6L12 5L6 10L14 13Z",g,"#ae5c2d",.9);
    path(c,"M-11 0L1 4L5 2L6 6L1 9Z","#fff6c4",null);
    c.restore();
  }
  path(c,"M71 14L76 25L86 31L77 36L76 45L65 34L58 33L65 28Z","#a93030","#ffeea1",2);
  path(c,"M70 22L74 30L68 31L64 33L67 28Z","#ff9f71",null);
}
function summerMoth(c){
  const g=c.createLinearGradient(0,0,0,32);
  g.addColorStop(0,"#c5fff8");g.addColorStop(.4,"#74f1dd");g.addColorStop(1,"#5079fc");
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(40,0);c.scale(-1,1);}
    path(c,"M20 20C19 10 10 4 2 3Q2 17 10 19Q5 20 6 29Q17 31 20 20Z",g,"#ffdd92",1.6);
    path(c,"M5 6L17 17L9 14ZM8 26L17 19L12 26Z","#ffffffc9",null);
    c.restore();
  }
}
function moonSilk(c){
  // Two loops share a knot at the spine. Use a translucent moiré lining
  // so the turn reads against both the daylight sky and a dark cottage.
  const g=c.createLinearGradient(4,22,95,51);
  g.addColorStop(0,"#eceaffaa");g.addColorStop(.18,"#a697eaed");
  g.addColorStop(.43,"#ebddffed");g.addColorStop(.72,"#8885e8");g.addColorStop(1,"#fcf9ff");
  path(c,"M103 49C93 26 61 0 33 5Q8 9 17 47Q9 22 36 24C57 22 73 57 103 49Z",g,"#fff1d6",1);
  path(c,"M98 49C66 23 31 65 19 18Q10 65 75 61Q49 61 20 75L28 65L7 67C43 45 75 62 98 49Z",g,"#fef2c5",1);
  path(c,"M23 13Q56 1 89 40 M24 42Q35 60 71 52 M15 65Q33 58 56 60",null,"#ffecc9",.81);
  path(c,"M19 25L15 53L18 59L13 62L10 57L14 53Z","#ffeac4","#c78654",.55);
  for(let i=0;i<11;i++){
    c.save();c.translate(22+i*5.3,i%2?47+Math.sin(i*.84)*3:13+i*i*.21);
    c.scale(i%3?.45:1,i%3?.45:1);
    path(c,"M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z","#fff6cf",null);
    c.restore();
  }
}
function cloudPillow(c){
  const fill=c.createRadialGradient(42,21,10,37,20,48);
  fill.addColorStop(0,"#fffefd");fill.addColorStop(.57,"#fff5fd");
  fill.addColorStop(.79,"#ebdbff");fill.addColorStop(1,"#908aca");
  path(c,"M12 41Q4 46 3 38Q4 34 8 33Q2 17 17 20Q14 13 21 10Q26 6 32 11Q42 -2 52 10Q65 3 67 21Q81 21 73 36Q82 47 68 47Q61 56 51 52Q45 60 35 53Q21 57 22 51Q11 55 12 41Z",fill,"#b497ba",1);
  path(c,"M18 25Q11 31 16 37Q25 41 25 32 M62 25Q69 31 64 37Q55 41 55 32",null,"#d49c59",3);
  path(c,"M29 28Q32 34 35 28 M45 28Q48 34 51 28 M38 37Q40 40 42 37",null,"#6f4761",1.8);
  path(c,"M40 1L42 7L49 8L44 12L45 18L40 14L35 18L36 12L31 8L38 7Z","#fff0ae","#dcaa62",.9);
  c.fillStyle="#f4acb7";
  c.beginPath();c.ellipse(29,36,3,2,0,0,TAU);c.ellipse(51,36,3,2,0,0,TAU);c.fill();
}
export function fitBrocade(img){
  if(typeof document==="undefined"||typeof Path2D==="undefined")return;
  if(!umbrella){
    umbrella=plate(328,104,parasol);fish=plate(80,48,goldfish);
    tuft=plate(108,40,phantom);ribbon=plate(106,80,moonSilk);pillow=plate(82,60,cloudPillow);
    dragon=plate(112,86,goldWing);moth=plate(40,32,summerMoth);
  }
  if(!img?.width||img===source)return;
  source=img;
  for(let i=0;i<8;i++){
    dresses[i]=cut(img,i,gowns[i],48,160,348,258);
    pins[i]=cut(img,i,pinMask[i],36,0,372,187);
    if(i===2||i===6||i===7)mantles[i]=cut(img,i,backMask[i],0,50,160,270);
    if(i!==2&&i!==5)chains[i]=plate(18,59,c=>{
      path(c,"M10 1Q4 13 9 25L8 43",null,"#956046",2.6);
      path(c,"M10 1Q4 13 9 25L8 43",null,"#fff4bb",1.2);
      path(c,"M9 32L16 44L9 56L2 44Z",shades[i],"#925042",1.6);
      path(c,"M9 32L16 44L9 56L2 44Z M9 32L7 43L9 56",null,"#ffeaac",1.4);
      path(c,"M9 36L4 44L8 43Z","#fffef1",null);
      c.fillStyle="#fff9de";c.strokeStyle="#b67d57";c.lineWidth=1;
      for(let n=0;n<2;n++){
        c.beginPath();c.arc(8+n,9+n*16,n?3.2:2.7,0,TAU);c.fill();c.stroke();
      }
    });
    badges[i]=cut(img,i,gowns[i],waistX[i]-32,waistY[i]-20,64,52);
  }
  fan=cut(img,4,backMask[4],60,120,124,94);
}
export function dressLayer(c,sp,fit,mark,sway,lift){
  const i=fit?.suit-12;
  if(!dresses[i])return;
  const seq=sp.sheet==="lumi"&&sp.index<12;
  const back=seq&&sp.index>=8,side=seq&&sp.index<4;
  if(!seq){
    if(mark?.[7]){
      c.save();c.translate(mark[7],mark[8]);c.rotate(mark[2]+sway*.08);
      c.drawImage(badges[i],-15,-10,30,24);c.restore();
    }
    return;
  }
  const x=back?162:side?mark[7]-16:162;
  const y=back?210:side?mark[8]+4:mark[8]+3;
  c.save();c.translate(x,y);
  // The waist stays planted. Each train has its own cut, drape and inertia.
  if(back){
    c.rotate(sway*.11);
    c.drawImage(badges[i],-53,0,27,21);
    c.drawImage(badges[i],24,0,27,21);
  }else{
    c.rotate((side?.16:0)+sway*.095);
    const length=(side?.29:.37)*(1+lift*.06);
    c.scale(side?.42:.49,length);
    c.drawImage(dresses[i],48-waistX[i],160-waistY[i]);
    // Originals are chibi ceremonial skirts; a travelling dress has
    // a shorter front hem so both alternating shoes remain visible.
    c.drawImage(badges[i],-33,-20);
  }
  c.restore();
}

export function hatLayer(c,sp,fit,mark,rig,living,lite){
  const i=fit?.ornament-5;
  if(!pins[i]||!mark)return;
  const front=sp.sheet==="lumi"&&sp.index>=4&&sp.index<8;
  const facingAway=!mark[3], actor=rig.acting;
  const flow=lite?0:.06*rig.springs.hair.value+.015*sin(rig.time*3.2);
  c.save();
  if(living){
    c.translate(162,138+actor.nod);c.rotate(actor.head);c.translate(-162,-138);
  }
  if(chains[i]){
    // Swing out from the temple, never in across the eye. A second
    // shorter strand takes a slightly different arc on a turn.
    const dir=mark[0]<0?1:-1;
    for(let j=0;j<((front||facingAway)?2:1);j++){
      c.save();
      const drift=lite?0:rig.springs.ribbon.value*.24+rig.springs.charm.value*.17;
      const away=dir*(j?-1:1);
      c.translate(Math.abs(mark[0])+(j?-dir*95:0)+away*9,mark[1]+5);
      c.rotate(mark[2]-.17*away+drift);
      c.drawImage(chains[i],-6,0,12,i===4?29:39);
      if(i===1||i===6){
        c.translate(away*6,1);c.rotate(-.08*away-drift*.44);
        c.drawImage(chains[i],-4,0,8,27);
      }
      c.restore();
    }
  }
  if(i===0||i===1||i===2||i===4){
    const socketX=Math.abs(mark[0]);
    // Pair the fox ears and corsages. Show one in profile to avoid the eye.
    const dir=mark[0]<0?1:-1;
    c.translate(socketX,mark[1]);c.rotate(mark[2]);
    const repeat=front||facingAway;
    for(let j=0;j<(repeat?2:1);j++){
      c.save();
      if(j){c.translate(dir===1?-94:100,1);c.scale(-1,1);}
      const d=(i===0||i===1?-1:1)*dir;
      const k=i===0?.65:i===2?.49:i===4?.40:.47;
      c.rotate(flow*(j?1:-1));c.scale(d*k,k);
      c.drawImage(pins[i],36-hatX[i],-hatY[i]);
      c.restore();
    }
  }else{
    c.translate(front?162:facingAway?151:Math.abs(mark[0])+24,mark[1]-29);
    c.rotate(mark[2]+flow);c.scale(i===5?.50:.55,i===5?.50:.55);
    c.drawImage(pins[i],36-hatX[i],-hatY[i]);
  }
  c.restore();
}

export const hasWingTrain=fit=>!!mantles[2]&&(fit?.cape===6||fit?.cape===8||fit?.cape===9||fit?.cape===13);
export function trainLayer(c,rig,fit,lite){
  const i=fit?.cape-6;
  if(!pins[i])return;
  const sp=rig.sprite, t=lite?0:rig.time;
  const breath=sin(t*2.6), wing=rig.springs.wing.value;
  const stretch=rig.springs.tail.value, lean=rig.acting.pivot;
  const flow=rig.acting.previousX/280;
  const fighting=sp.motion>=0||sp.sheet==="combat";
  c.save();
  c.globalAlpha*=fighting?.65:1;
  c.translate(0,-39);
  if(i===0){
    for(let n=-4;n<=4;n++){
      const dir=n<0?-1:1;
      const side=sp.row==="side"||fighting;
      c.save();
      if(side){
        c.scale(-sp.face,1);
        c.rotate(.18*n-.16-.17*lean+.07*sin(t*2.1+n)+stretch*.12);
        if(fighting)c.scale(.81,.86);
      }else{
        c.rotate((n*.47-PI*.5)-.37*flow-.14*lean+.072*sin(t*2.76+n)+stretch*.16);
      }
      const len=.79+.046*Math.abs(n)+.035*sin(t*2+n);
      c.scale(len,dir*(.79+.06*cos(n+t*2)));
      c.globalAlpha*=.84;
      c.drawImage(tuft,-2,-14,91,29);c.restore();
    }
  }else if(i===4){
    for(let j=0;j<2;j++){
      const a=t*1.56+j*PI;
      c.save();c.translate(60*cos(a),12*sin(a)+7*cos(t*2.1+j));
      c.rotate(.24*sin(a*2)+.1);c.scale(sin(a)<0?-1:1,1);
      c.drawImage(fish,-15,-9,30,18);c.restore();
    }
  }else if(i===5){
    c.save();c.translate(-44-flow*7,5+breath*2);c.rotate(.18*sin(t*2)+.18*stretch);
    c.drawImage(pillow,-22,-16,41,30);c.restore();
  }else{
    for(let j=-1;j<=1;j+=2){
      c.save();c.scale(-j,1);c.rotate((lean*.13+flow*.18)*j);
      if(i===2||i===3||i===7){
        const a=sin(t*3.4)+rig.wings.glide*.5;
        c.translate(-14,-18);c.rotate(.14-.22*wing+.12*a);
        c.scale((sp.row==="side"&&j===sp.face?.57:1)*(.87+.12*a),1-.12*rig.shelter);
        if(i===3)c.drawImage(dragon,-89,-37,94,72);
        else if(i===7)c.drawImage(mantles[i],9,48,125,151,-72,-26,76,74);
        else c.drawImage(mantles[i],16,10,133,220,-68,-42,77,88);
      }else if(i===1){
        const profile=sp.row==="side"||fighting;
        if(profile){
          c.scale(-j*sp.face,j<0?.72:1);
          c.translate(6,j<0?11:-11);
          c.rotate(j<0?-.19:.05);
        }
        c.translate(-6,-1);c.rotate(.13*stretch+.14*breath);
        c.drawImage(ribbon,-86,-26,90,58);
      }else{
        c.translate(-59,-2+sin(t*2.18+j)*6);
        c.rotate(.18*breath);
        c.scale(.93+.1*breath,1-.06*breath);
        c.drawImage(mantles[i],28,116,120,136,-19,-15,33,40);
        c.lineWidth=.77;
        for(let n=0;n<3;n++){
          const wave=sin(t*3.61+n);
          c.strokeStyle=n===1?"#f6d1f6":"#b8eeffac";
          const x=-8+n*5;
          c.beginPath();c.moveTo(x,5);c.bezierCurveTo(x+9*wave,15,x-12,17,x+7*wave,28+n*3);c.stroke();
        }
      }
      c.restore();
    }
  }
  c.restore();
}

// A folded paper fan never coincides with the original drawn blade.
// The shading on the ribs and lacquer was baked alongside the silks.
export function weatherProp(c,a,t){
  if(a.shade>.01&&a.fieldShade){
    // The canopy shaft passes behind the hair. Only the lacquer grip
    // projects in front of the cuff, leaving the fingers and face clear.
    c.save();c.globalAlpha*=a.shade;
    c.translate(217,172);c.rotate(.12+.025*sin(t*1.9));c.lineCap="round";
    c.strokeStyle="#59415e";c.lineWidth=6.5;
    c.beginPath();c.moveTo(0,-27);c.lineTo(0,-6);
    c.moveTo(0,4);c.lineTo(0,13);c.quadraticCurveTo(0,20,6,17);c.stroke();
    c.strokeStyle="#ffdd9e";c.lineWidth=3.1;c.stroke();
    c.strokeStyle="#92e8f8";c.lineWidth=2;
    c.beginPath();c.moveTo(-2.5,-9);c.lineTo(2.5,-9);c.stroke();
    c.restore();
  }else if(a.shade>.01&&umbrella){
    c.save();
    c.globalAlpha*=a.shade;
    c.translate(217,172);c.rotate(-.035+.03*sin(t*1.9));
    c.strokeStyle="#803e49";c.lineWidth=5;
    c.beginPath();c.moveTo(0,10);c.lineTo(0,-190);c.stroke();
    c.strokeStyle="#ffcb81";c.lineWidth=2;c.stroke();
    c.translate(-47,-171);c.rotate(.07+.027*sin(t*1.7));
    c.scale(.63+.37*a.shade,1);
    c.drawImage(umbrella,-164,-98,328,104);
    for(let i=0;i<2;i++){
      const x=i?147:-146,h=(t*1.81+i*.35)%1;
      c.globalAlpha=a.shade*.64*(1-h);
      c.fillStyle="#cdfbff";c.beginPath();c.ellipse(x,-5+h*h*82,2,5+h,0,0,TAU);c.fill();
    }
    c.restore();
  }else if(a.warm>.01&&fan){
    c.save();c.translate(220,166-6*a.wave);c.rotate(-.22-.35*a.wave);
    c.globalAlpha*=a.warm;
    c.drawImage(fan,-8,-55,70,55);c.restore();
  }
}

export function embroidery(c,sp,fit,t){
  const i=fit?.suit-12;
  if(!pins[i])return;
  c.save();
  const count=sp.motion>=0?7:4;
  for(let n=0;n<count;n++){
    const k=n*2.42;
    const u=(t*.57+n/count)%1;
    const a=t*1.23+k;
    const x=cos(a)*(44+u*22);
    const y=-8-u*81+sin(a*.87)*5;
    c.save();
    c.translate(x,y);c.rotate(a*.6);
    c.globalAlpha*=sin(PI*u)*.84;
    c.fillStyle=shades[i];
    if(i===2){
      c.scale(.61+.37*sin(t*18+k),.92);c.drawImage(moth,-5,-4,10,8);
    }else if(i===6){
      c.beginPath();c.arc(0,0,1.9+1.6*n/count,0,TAU);c.strokeStyle=shades[i];c.lineWidth=.75;c.stroke();
      c.fillStyle="#fff";c.fillRect(-1,-2,1,1);
    }else if(i===4){
      const bloom=(u*2)%1;
      for(let j=0;j<6;j++){
        c.rotate(PI/3);c.fillRect(-.65,5*bloom,1.3,2);
      }
    }else if(i===0||i===7){
      c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-5,-1,-2,-4);
      c.lineTo(-.2,-2.4);c.lineTo(2,-4);c.quadraticCurveTo(4,-2,0,4);c.fill();
    }else{
      c.globalCompositeOperation="lighter";
      c.beginPath();c.moveTo(0,-5);c.lineTo(1,-1);c.lineTo(3,0);c.lineTo(1,1);
      c.lineTo(0,5);c.lineTo(-1,1);c.lineTo(-3,0);c.lineTo(-1,-1);c.fill();
    }
    c.restore();
  }
  c.restore();
}
