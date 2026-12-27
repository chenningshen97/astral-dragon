// Painted once in local art space. Garlands and pendants swing about their
// hanging points, so the same drawings work in the world and in photographs.
const tau=Math.PI*2;
let art;
const outline="#531e30", gold="#ffdc75", light="#fff2b4";
function tile(w,h,draw) {
  const image=document.createElement("canvas"), s=3;
  image.width=s*w; image.height=s*h;
  const c=image.getContext("2d");
  c.scale(s,s); c.translate(w/2,0);
  c.lineJoin=c.lineCap="round";
  draw(c);
  return image;
}
function path(c,d,fill,edge,width=1) {
  const p=new Path2D(d);
  if(fill) {c.fillStyle=fill;c.fill(p);}
  if(edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
}
function oval(c,x,y,w,h,fill,edge,width=1) {
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
  c.fillStyle=fill;c.fill();
  if(edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}
function tone(c,a,b,...palette) {
  const g=c.createLinearGradient(0,a,0,b);
  palette.forEach((p,i)=>g.addColorStop(i/(palette.length-1),p));
  return g;
}
function gleam(c,x,y,r,...palette) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  palette.forEach((p,i)=>g.addColorStop(i/(palette.length-1),p));
  return g;
}
function plum(c,x,y,k) {
  c.save();c.translate(x,y);c.scale(k,k);
  for(let j=0;j<5;j++){
    oval(c,0,-4,3,3.7,"#fffada","#bc4c3e",.65);
    c.rotate(tau/5);
  }
  oval(c,0,0,2,2,"#ffb533","#bb3532",.7);
  c.restore();
}
// A hand-lettered 福 on red paper; no dependency on installed CJK fonts.
function blessing(c,x,y,k) {
  c.save();
  c.translate(x,y); c.scale(k,k);
  path(c,"M0 -24L24 0L0 24L-24 0Z",tone(c,-21,18,"#ff4936","#ae102d"),outline,1);
  path(c,"M0 -22L22 0L0 22L-22 0Z",null,gold,.85);
  const ink=tone(c,-14,13,"#ffc454",light,"#ffd34a");
  path(c,"M-10 -10Q-7 -10 -6 -8T-8 -6ZM-13 -4L-5 -6L-4 -5L-8 0Q-4 -1 -4 3L-8 1L-8 9L-11 8L-10 2L-15 4L-8 -3L-12 -2Z",ink);
  path(c,"M-3 -10L7 -11L9 -9L-3 -8ZM-2 -6L8 -7V-1L-2 0ZM-3 2L10 1L10 9L-3 11Z",ink);
  path(c,"M0 -5L6 -5L6 -3L0 -3ZM-1 3H2V5H-1ZM5 3H8V5H5ZM-1 7H2V9H-1ZM5 7H8V8H5Z","#c42d31");
  c.restore();
}
function springVerse(c,verse){
  // Parallel verse runs from the right-hand scroll to the left.
  path(c,"M-10 4H10V107L0 112L-10 107Z",tone(c,4,110,"#a61a33","#dd342b","#aa1c30"),outline);
  path(c,"M-8 7H8V105L0 109L-8 105Z",null,"#feb853",.65);
  path(c,"M-12 2H12V6H-12Z",tone(c,2,6,light,"#dd8f25"),outline,.75);
  plum(c,0,11,.46);
  plum(c,0,103,.46);
  c.font='bold 14px "STKaiti", "KaiTi", "Noto Serif CJK SC", serif';
  c.textAlign="center";c.textBaseline="middle";
  c.fillStyle=light;
  for(let i=0;i<verse.length;i++) c.fillText(verse[i],0,22+i*17,15);
}
function lantern(c,bright) {
  path(c,"M0 0V15",null,outline,2.8);
  path(c,"M0 0V15",null,gold,1.1);
  oval(c,0,4,2.5,2.5,"#ea292d",outline);
  const silk=bright ? gleam(c,0,32,25,"#fffaa1","#ffac33","#f43919","#ac1232") :
    gleam(c,-8,24,34,"#ff9a45","#f43c2f","#d21d2c","#800f2c");
  oval(c,0,28,23,18,silk,outline,1.6);
  for(const x of [-26,-16,-6,6,16,26]) {
    const d=`M${x*.32} 11Q${x} 28 ${x*.32} 45`;
    path(c,d,null,"#80152f80",1.6);
    path(c,d,null,bright?"#fff1a695":"#ffbb6795",.68);
  }
  path(c,"M-19 19Q-16 15 -8 15M9 42Q17 40 20 36",null,gold,1.4);
  path(c,"M-10 8Q0 6 10 8V12Q0 15 -10 12ZM-10 43Q0 41 10 43L8 48Q0 50 -8 48Z",tone(c,8,48,light,"#9a4f21","#ffda56","#a55329"),outline,1.1);
  path(c,"M-8 9Q0 8 8 9M-8 44Q0 43 8 44",null,light,1.5);
  path(c,"M0 48V56",null,gold,2);
  path(c,"M0 53L-4 68Q0 70 4 68Z",tone(c,53,69,"#f8ba45","#ed412c","#bd192e"),outline,.95);
  path(c,"M-1 57L-2 67M1 57L2 67",null,"#fc9c42",.8);
  oval(c,0,52,3,3,"#3bb9af","#743b1b",1);
  oval(c,-1,51,1.1,1.1,light);
  plum(c,0,28,.94);
}
function pendant(c) {
  path(c,"M0 0V31 M-4 38L-5 55 M4 38L5 55",null,outline,2.5);
  path(c,"M0 0V31 M-4 38L-5 55 M4 38L5 55",null,gold,1);
  for(const side of [-1,1]) {
    c.save();c.scale(side,1);
    path(c,"M4 46Q4 53 9 67L2 66Z",tone(c,46,67,"#ffda77","#e82d27","#be1724"),outline,.85);
    oval(c,4,45,2.7,2.7,gold,outline,.95);
    c.restore();
  }
  const knots="M0 12L15 27L0 42L-15 27ZM0 12C-12 5 12 5 0 12ZM15 27C23 17 23 37 15 27ZM-15 27C-23 17 -23 37 -15 27Z";
  path(c,knots,null,outline,4.5);
  path(c,knots,null,"#f6392e",3.1);
  path(c,knots,null,"#ff9973",.74);
  path(c,"M0 18L9 27L0 36L-9 27Z","#da2734",gold,2);
  oval(c,0,27,4.6,4.6,"#4fbdac","#974333",1.4);
  oval(c,-1,26,1.8,1.8,light);
}

// Paper-cut and candied-haw stall, including the glazed roof and upturned
// eaves. Its two lamps hang on independent pivots at the outer brackets.
function booth(c) {
  const vermilion=tone(c,47,96,"#5c152e","#c22d2b","#e75a37","#8a222b");
  const bronze=tone(c,84,122,"#fff6aa","#df852f","#b35021",light);
  oval(c,1,123,74,10,"#45133145");
  oval(c,0,120,54,7,"#38162f64");
  path(c,"M-46 43H46V119H-46Z",vermilion,outline,2);
  for(let i=-3;i<=3;i++) {
    const x=12*i;
    path(c,`M${x} 47v41`,null,"#7d1a29b8",2);
    path(c,`M${x+2} 47v41`,null,"#ff95438b",1);
  }
  blessing(c,0,68,.69);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    // Braided posts.
    path(c,"M40 46H48V120H40Z","#b13631",outline,1.5);
    path(c,"M42 48V119",null,"#ffb65e",1.1);
    path(c,"M38 47H50V54H38ZM38 108H50V119H38Z",bronze,outline);
    // Tanghulu skewers.
    for(let i=0;i<3;i++) {
      c.save();c.translate(28,85);c.rotate((i-1)*.27);
      path(c,"M0 4V-29",null,outline,2.5);
      path(c,"M0 4V-29",null,gold,1.1);
      for(let k=1;k<=3;k++) {
        const y=-k*6.3-3;
        oval(c,0,y,3.75,3.85,side===1?"#ffb539":"#ec271d",outline,.8);
        oval(c,-1,y-1.7,1.3,.9,"#fff4bf");
      }
      c.restore();
    }
    path(c,"M20 76H36L33 89H23Z",tone(c,76,89,"#93dccc","#1b675e"),outline,1.5);
    path(c,"M20 78H36",null,gold,2);
    c.restore();
  }
  // Red skirt and brocade, ring pulls on lacquer drawers.
  path(c,"M-50 93H50V121H-50Z","#70202c",outline,2);
  path(c,"M-48 94H48V115Q31 114 26 117Q0 124 -26 117Q-31 114 -48 115Z",tone(c,94,119,"#920f2d","#e33d29","#af1c32"),gold,1.3);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path(c,"M7 106Q10 100 17 104C19 96 34 100 27 106Q24 109 22 105Q18 115 10 110M29 106Q30 100 36 103C37 96 47 102 41 106L32 110H43",null,"#ffba48",1.3);
    c.restore();
  }
  plum(c,0,107,.99);
  path(c,"M-54 88H54V96H-54Z",bronze,outline,1.7);
  path(c,"M-54 88L-50 82H50L54 88Z","#f4ac4c",outline,1.5);
  for(let i=-1;i<=1;i++){
    c.save();c.translate(12*i,85);
    path(c,"M-7 -6Q0 -1 7 -6L4 1H-4Z",tone(c,-6,1,light,"#e98d12"),"#96431f",1);
    oval(c,0,-4,4,2.5,gold,"#a45013",.8);
    c.restore();
  }
  // Tiled pavilion with carved gold outlines.
  path(c,"M-72 30Q0 43 72 30Q58 51 43 54Q0 50 -43 54Q-58 51 -72 30",vermilion,outline,2);
  path(c,"M-61 42Q0 52 61 42M-42 51H42",null,gold,1.7);
  const roof="M-72 28Q-44 35 -34 14H34Q44 35 72 28Q57 44 0 40Q-57 44 -72 28Z";
  path(c,roof,tone(c,13,40,"#162d46","#23626b","#529483","#204b55"),outline,2);
  for(let i=-6;i<=6;i++) {
    const x=5.4*i;
    const p=`M${x} 15Q${x*1.23} 33 ${x*1.82} ${39-i*i*.16}`;
    path(c,p,null,"#143245",2.8);
    path(c,p,null,"#8bc3a5",1.4);
  }
  path(c,"M-41 8Q-29 14 0 11Q29 14 41 8Q39 18 33 18Q0 16 -33 18Q-39 18 -41 8Z",tone(c,7,19,light,"#efa637","#ad3c11"),outline,1.25);
  path(c,"M-70 31Q-51 43 0 40Q51 43 70 31",null,outline,5);
  path(c,"M-70 30Q-51 42 0 39Q51 42 70 30",null,"#e9a636",3.7);
  path(c,"M-69 29Q-51 41 0 38Q51 41 69 29",null,light,1.3);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path(c,"M36 10Q34 3 44 1Q42 8 36 10ZM61 34C81 32 75 16 69 24Q67 29 73 28M28 41C44 30 41 14 57 29Q55 19 66 23Q63 31 42 37Z","#e4932d",outline,1.2);
    path(c,"M35 37Q47 27 52 31T65 25M68 30L72 25",null,"#fff295",1.4);
    c.restore();
  }
  // Crest.
  path(c,"M-16 38Q-6 32 -4 24L0 16L4 24Q6 32 16 38Q4 49 0 49Q-4 49 -16 38Z","#b72528","#622125",1.5);
  path(c,"M-13 38L0 22L13 38L0 47Z","#a42125",gold,1.4);
  plum(c,0,36,1.03);
}
function post(c) {
  oval(c,4,130,19,4,"#32162e51");
  path(c,"M-3 10H3V128H-3Z","#aa3333",outline,1.9);
  path(c,"M-1 10V128",null,"#ff9965",1.1);
  path(c,"M-12 129L-10 120L-6 116V107H6V116L10 120L12 129Z",tone(c,107,130,"#f9db96","#8e4831","#572d29"),outline,1.4);
  path(c,"M-5 112H5M-8 120H8",null,gold,1.5);
  path(c,"M-6 11L0 1L6 11L3 16H-3ZM-5 18H5V21H-5ZM-5 84H5V90H-5Z","#e29624",outline);
  path(c,"M-2 9L0 6M-3 19H3M-3 86H3",null,light,1.4);
}
export function bakeSpring(){
  if (art || typeof document==="undefined" || typeof Path2D==="undefined") return;
  art={
    lantern:tile(50,72,c=>lantern(c,false)),
    lit:tile(50,72,c=>lantern(c,true)),
    pendant:tile(44,70,pendant),
    booth:tile(156,136,booth),
    post:tile(42,136,post),
    fu:tile(52,52,c=>blessing(c,0,26,1)),
    left:tile(26,114,c=>springVerse(c,"铃鸣万户春")),
    right:tile(26,114,c=>springVerse(c,"龙舞千灯夜")),
    halo:tile(132,132,c=>oval(c,0,66,66,66,gleam(c,0,66,66,"#fff6afdb","#ffa33d85","#ff6b2f27","#ff6c4300"))),
  };
}

function hang(c,x,y,size,t,night,knot=false) {
  const lamp=knot ? art.pendant : night ? art.lit : art.lantern;
  c.save(); c.translate(x,y);
  c.rotate(.074*Math.sin(t*1.85 + x*.025) + .039*Math.cos(t*2.81+y));
  c.scale(size,size);
  if(night && !knot) {
    c.globalAlpha*=.88+.12*Math.cos(x+t*3);
    c.drawImage(art.halo,-66,-38,132,132);
  }
  const w=knot?44:50;
  c.drawImage(lamp,-w/2,0,w,knot?70:72);
  c.restore();
}
function poles(c,x,y,k,t,night) {
  c.drawImage(art.post,x-21*k,y-130*k,42*k,136*k);
  hang(c,x,y-112*k,k,t,night);
}
// x0, y0, x1, y1, sag at midpoint, lantern count, size
const lines=[
  [21,162,274,177,44,5,.91],
  [363,135,607,85,37,5,.85],
  [664,51,955,62,43,5,.86],
  [995,127,1230,160,58,5,.88],
  [380,301,512,242,21,3,.66],
  [1120,248,1238,291,17,3,.65],
  [1285,324,1485,297,36,5,.68],
  [176,529,390,592,29,3,.89],
  [390,592,581,781,23,3,.72],
  [1118,601,1326,505,30,3,.82],
  [946,769,1118,601,80,3,.74],
];
function garland(c,x0,y0,x1,y1,sag,n,k,t,night) {
  c.save();c.beginPath();
  c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+2*sag,x1,y1);
  c.strokeStyle="#67132c";c.lineWidth=3.3*k;c.stroke();
  c.strokeStyle="#fcb14b";c.lineWidth=1.2*k;c.stroke();
  for(let i=1;i<=n;i++) {
    const u=i/(n+1);
    const x=x0+(x1-x0)*u, y=y0+(y1-y0)*u+4*sag*u*(1-u);
    hang(c,x,y,i%2 ? k : k*.81,t,night,i%2===0);
  }
  c.restore();
}
const stars=["#ffb92e","#f24245","#43e6ae"];
// Both rings share the same fixed polar samples on every draw. Precomputing
// also keeps high resolution screenshots aligned with the in-game burst.
const petals=Array.from({length:12},(_,idx)=>{
  const hue=idx%3, inner=idx%6>2, low=idx>=6;
  const n=(inner?20:31)-(low?9:0), points=new Float32Array(n*3);
  for(let j=0;j<n;j++) {
    const theta=j*tau/n + hue + (inner ? .25:0);
    const phase=.75+.20*Math.sin(j*347.7);
    points[3*j]=Math.cos(theta)*phase;
    points[3*j+1]=Math.sin(theta)*phase;
    points[3*j+2]=.23+.35*Math.cos(j)**2;
  }
  return points;
});
// The bursts use analytical trajectories, not per-frame particle objects.
// Each has a rocket, overlapping inner/outer chrysanthemums and a fading fall.
function firework(c,x,y,r,age,hue,low) {
  if(age>1.75) return;
  c.save();
  c.translate(x,y);
  c.globalCompositeOperation="lighter";
  if(age<.36){
    const a=age/.36, h=r*(1-a)*(2-a);
    c.globalAlpha*=.73*a;
    c.strokeStyle=stars[hue]; c.lineWidth=2;
    c.beginPath();c.moveTo(0,h);c.lineTo(0,h+21);c.stroke();
    c.drawImage(art.halo,-9,h-9,18,18);
  } else {
    const a=(age-.36)/1.39;
    const b=1-Math.exp(-3.6*a);
    const opacity=Math.min(1,(1-a)*1.85,a*15)*.85;
    c.globalAlpha=opacity*(1-a)*.85;
    c.drawImage(art.halo,-r*.73,-r*.73,r*1.46,r*1.46);
    for(let band=0;band<2;band++){
      const points=petals[(low?6:0)+3*band+hue],length=band?r*.55:r;
      const fall=a*a*r*.52;
      c.beginPath();
      for(let j=0;j<points.length;j+=3){
        const dx=points[j]*length, dy=points[j+1]*length;
        const tail=b*(1-(1-a)*points[j+2]);
        c.moveTo(dx*tail,dy*tail+fall*.83);
        c.quadraticCurveTo(dx*(tail+b)*.5,dy*(tail+b)*.5+fall*.8,dx*b,dy*b+fall);
      }
      c.strokeStyle=band?"#ffe492":stars[hue];
      if(!low){
        c.globalAlpha=opacity*.27;
        c.lineWidth=4.5;
        c.stroke();
      }
      c.globalAlpha=opacity;
      c.lineWidth=low?1:1.46;
      c.stroke();
      c.fillStyle="#fff9d3";
      for(let j=0;j<points.length;j+=3){
        const size=2.45+1.07*Math.cos(j*11+age*22);
        c.fillRect(points[j]*length*b-size/2,points[j+1]*length*b+fall-size/2,size,size);
      }
    }
  }
  c.restore();
}
export function springTown(view,time,sky) {
  if(!art) return;
  const c=view.c,lite=view.vfx.lite, t=lite?0:time, night=sky?.night || sky?.phase==="dusk";
  for(let i=0;i<lines.length;i++){
    const p=lines[i];
    if(!view.inView((p[0]+p[2])*.5,(p[1]+p[3])*.5,186)) continue;
    garland(c,p[0],p[1],p[2],p[3],p[4],p[5],p[6],t,night);
  }
  poles(c,390,704,1,t,night);
  poles(c,1118,726,1.12,t,night);
  poles(c,581,902,1.08,t,night);
  poles(c,946,892,1.1,t,night);
  if(sky?.night && !lite && sky.weather!=="storm"){
    const low=view.preset.id==="low";
    firework(c,view.x+view.w*.28,view.y+view.h*.22,view.h*.213,t%5,0,low);
    firework(c,view.x+view.w*.70,view.y+view.h*.21,view.h*.174,(t+2.9)%5,1,low);
    if(!low) firework(c,view.x+view.w*.80,view.y+view.h*.29,view.h*.12,(t+2.47)%5,2,low);
  }
}
export function drawFair(view,o,time,sky,p) {
  if(!art) return;
  const c=view.c,t=view.vfx.lite?0:time, night=sky?.night || sky?.phase==="dusk";
  c.save();
  // The player may walk behind the stall. Reveal them rather than covering
  // the character with the roof. Photo mode paints the character afterwards.
  if(p && p.y<o.y) {
    const fade=Math.min((131+p.y-o.y)/25,(96-Math.abs(p.x-o.x))/24,(o.y-p.y)/12);
    if(fade>0) c.globalAlpha*=1-Math.min(1,fade)*.62;
  }
  c.translate(o.x,o.y);
  if(night) c.drawImage(art.halo,-119,-152,238,238);
  c.drawImage(art.booth,-78,-124,156,136);
  hang(c,-59,-82,.61,t,night);
  hang(c,59,-82,.61,t,night);
  c.restore();
}
export function springEstate(c,area,time,lite,sky,fu) {
  if(!art) return;
  const t=lite?0:time, night=sky?.night || sky?.phase==="dusk";
  if(area==="room"){
    garland(c,29,10,351,0,33,5,.88,t,night);
    garland(c,549,0,871,10,33,5,.88,t,night);
    hang(c,303,11,1.26,t,true);
    hang(c,597,11,1.26,t,true);
    if(fu) {
      c.drawImage(art.fu,414,38,72,72);
      c.drawImage(art.left,324,22,26,114);
      c.drawImage(art.right,550,22,26,114);
    }
  } else if(area==="farm"){
    garland(c,204,20,407,47,23,5,.63,t,night);
    garland(c,490,47,729,23,22,5,.65,t,night);
    hang(c,32,44,.92,t,night);
    hang(c,856,21,1.02,t,night);
    hang(c,72,233,.7,t,night,true);
    if(fu) c.drawImage(art.fu,66,100,43,43);
    poles(c,87,535,1,t,night);
    poles(c,815,535,1,t,night);
  } else {
    garland(c,473,3,851,18,45,7,.92,t,night);
    hang(c,33,83,.97,t,night);
    hang(c,207,108,.83,t,night);
    if(fu) c.drawImage(art.fu,27,195,48,48);
    if(sky?.night && !lite && sky.weather!=="storm"){
      firework(c,330,101,88,t%5,0,false);
      firework(c,558,102,71,(t+2.7)%5,2,false);
    }
  }
}
