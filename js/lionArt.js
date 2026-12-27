// Hand-drawn southern lion. Joint-local art is baked once, including the
// painted metal, silk and felt. Only joints and pooled sparks move at runtime.
const TAU=Math.PI*2;
const ink="#581322", lacquer="#bb2026", ivory="#fff4d6", jade="#34ccbd";
let c,red,silk,gold,fur,black,glass;
function tone(x,y,w,h,...colors) {
  const g=c.createLinearGradient(x,y,w,h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g;
}
function stamp(x,y,paint,z=2) {
  const canvas=document.createElement("canvas");
  canvas.width=2*z*x;
  canvas.height=2*z*y;
  c=canvas.getContext("2d");
  c.scale(z,z);
  c.translate(x,y);
  c.lineJoin="round";
  c.lineCap="round";
  red=tone(0,-60,0,68,"#ff6831","#ed2425","#a41222","#640f24");
  silk=tone(0,-90,0,55,"#ff9963","#fe5030","#cb0e24");
  gold=tone(-18,-26,11,36,"#ffb336","#fff4b1","#ffe05c","#de6c1c","#fff799");
  fur=tone(0,-32,6,42,"#fffff2","#fff6d4","#f7b47f");
  black=tone(0,-33,0,31,"#471934","#120f22","#460c1d");
  glass=tone(0,-20,0,22,"#0d3851","#149a85","#84fbd6");
  paint();
  return {canvas,x,y};
}
function fill(p,color,stroke,w=2) {
  if(color){c.fillStyle=color;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
function path(d,...args) {fill(new Path2D(d),...args);}
function oval(x,y,r,h,...args) {
  const p=new Path2D();
  p.ellipse(x,y,r,h,0,0,TAU);
  fill(p,...args);
}
function mirror(fn) {
  c.save();
  fn();
  c.scale(-1,1);
  fn();
  c.restore();
}
function crest() {
  path("M0-18 Q-6-4-14 0 Q-5 7 0 18 Q5 7 14 0 Q6-4 0-18",gold,ink,1.5);
  path("M-8 0 L0-12 L8 0 L0 12Z",glass);
  oval(-2,-3,2.5,3,ivory);
}
function head() {
  // Brocade shell and soft scalloped cheek mane.
  mirror(()=>{
    path("M0-71 Q84-83 99-17 Q115 2 96 20 Q113 32 92 47 Q80 66 48 54 L0 44",fur,ink,5);
    path("M0-77 Q52-86 74-48 Q104-39 92-9 Q103 13 89 19 Q94 37 71 46 L21 47 L0 12",red,ink,3);
    path("M76 35 Q97 32 91 16 Q104 14 92-13",null,gold,4);
    oval(41,-9,50,52,black,ink,4);
    oval(41,-9,47,48,gold);
    oval(41,-9,42,44,red);
  });
  path("M-46-51 Q0-106 46-51 L31-8 Q0-21-32-7Z",red);
  mirror(()=>{
    path("M3-15 Q6-36 20-45 Q42-57 27-68 Q15-74 17-62 Q25-51 25-63",null,gold,4);
    path("M7-2 Q12-22 25-24",null,ivory,2);
    path("M19-40 Q23-52 37-56 Q23-89 3-84",null,"#ffda6e",2.5);
    path("M15 22 Q15 12 37 21 C64 35 94 11 91 3 C91 34 117 12 104-5 Q128 14 110 29 Q114 46 97 44 Q93 56 76 50 Q57 74 27 58Z",fur,ink,2.6);
    path("M42 35 Q53 24 65 31 Q81 38 91 22 Q98 45 80 43 Q63 56 58 44 Q54 40 61 38 Q68 39 63 42",null,"#ec9a60",2);
    oval(79,23,5,5,"#ef6035",gold,2);
    oval(90,13,2.4,2.5,"#ef6035",gold,1.5);
    path("M72 28 Q91 33 97 12 Q97 29 88 31 Q99 32 105 27",null,"#fff6db",2.1);
  });
  oval(0,-51,25,25,gold,ink,3);
  oval(0,-51,20,20,black,"#bc5023");
  oval(0,-51,16,16,glass,gold,2);
  c.save();c.translate(0,-51);c.scale(.73,.75);crest();c.restore();
  oval(-8,-60,4,3,"#ffffffcd");
  mirror(()=>{
    path("M27-64 Q50-98 83-71 Q113-75 102-52 Q114-40 102-30 Q80-47 64-40 Q43-32 29-42 Q39-52 27-64Z",fur,ink,3);
    path("M36-62 Q46-74 59-67 Q71-92 82-63 Q97-63 96-49 Q78-60 68-53 Q43-41 36-62Z",silk,"#eb9559",1.5);
    path("M42-61 Q47-53 60-58 C79-61 68-79 64-66 C60-56 79-71 90-58",null,gold,3.2);
    oval(88,-43,5,5,glass,ink,2);
  });
}
function eye() {
  oval(0,0,38,38,ivory,ink,2.6);
  oval(0,0,33,33,gold);
  oval(0,0,30,30,black,ink);
  oval(0,0,25,25,glass);
  oval(0,-3,23,24,black);
  oval(-9,-14,9,9,"#fffdeb");
  oval(4,-9,3.7,3.7,ivory);
  oval(17,11,5,4,"#ffe18f");
  path("M-20 2 Q-16 12-13 9 Q-17 18-19 16 Q-21 11-20 2", "#fff8f233");
  path("M-17 17 Q0 32 13 19 Q-2 37-17 17",ivory);
}
function muzzle(){
  oval(0,15,45,18,"#381321",ink,5);
  path("M-36 2 Q-21-7 0-1 Q21-7 36 2 L31 23 Q26 21 25 14 Q17 22 1 17 Q-19 22-24 14 Q-28 22-32 23Z",fur,ink);
  path("M0 0V16 M12 3V14 M-12 3V14",null,"#d18048",1.2);
  path("M0-24 C19-36 22-10 36-16 C68-33 73 18 46 16 C25 13 14 1 0 10 C-17 1-25 13-46 16 C-73 18-68-33-36-16 Q-19-34 0-24",silk,ink,3.5);
  mirror(()=>{
    path("M9 0 Q20-15 38 1 C53 12 65-6 52-10 Q42-13 45-3",null,gold,3.5);
    oval(53,-1,4.2,4.3,black);
    oval(32,-11,3,3,ivory);
    oval(27,-9,1.5,1.5,ivory);
  });
  path("M0 0 C-7-12-24-4-21-18 C-18-31-9-24 0-29 C9-24 18-31 21-18 C24-4 7-12 0 0",black,gold,3.5);
  oval(-6,-19,8,3,"#fff3ddcc");
  mirror(()=>{
    path("M38 10 Q51 14 66 5 M39 13 Q55 19 65 13",null,ivory,1.6);
  });
}
function jaw(){
  path("M-42-14 Q-44 7-29 36 L-24 29 Q-14 43-11 40 L-8 35 L-1 47 L11 35 L17 40 L24 31 L30 34 L43-14",fur,ink,3);
  mirror(()=>{
    path("M14 7 L10 29 M25 3 L24 22 M31 4 L31 18 M0 8 L0 39",null,"#dc9b68",2);
  });
  path("M-48-7 Q-46-26-17-20 Q0-31 17-20 Q46-26 48-7 C56 18-55 18-48-7",red,ink,3);
  path("M-34-13 Q0-1 34-13 Q32 5 0 1 Q-32 5-34-13",ivory,ink,2);
  path("M-43-4 Q0 15 43-4",null,gold,3.5);
}
function ear(){
  path("M-26 5 C-51-54 24-33 29-40 C41-17 37 23 11 19 Q-11 33-26 5",fur,ink,3);
  path("M-18 3 C-29-35 12-18 25-32 C33-18 22 22 2 12 Q-13 22-18 3",silk,ink,2.5);
  path("M-14 2 Q-15-13-3-10 C4-7 4 3-2-1 Q0-11 18-20 Q17 18-4 5",null,gold,3);
}
function paw(){
  oval(0,-14,22,14,fur,ink,3);
  oval(0,0,24,15,red,ink,3);
  for(let i=-1;i<=1;i++) oval(i*13,5-Math.abs(i)*3,10,10,silk,ink,1.7);
  path("M-26 7 Q0 14 26 7 L24 13 Q0 18-24 13Z",gold,ink,2);
}
function chest(){
  oval(0,0,69,65,red,ink,4);
  for(let i=0;i<3;i++) {
    c.save();c.translate(0,17-i*17);
    path("M-67-19 Q-22 5 0-3 Q22 5 67-19 C67 6 53 12 43 12 Q39 27 26 20 Q4 33 0 28 Q-4 33-26 20 Q-39 27-43 12 Q-75 3-67-19",i===2?gold:fur,ink,2.5);
    path("M-69-34 Q0 0 69-34 Q70-2 46-3 Q35 14 23 9 Q0 29-23 9 Q-35 14-46-3 Q-66-4-69-34",red,gold);
    c.restore();
  }
  c.translate(0,28);crest();
}
function pom(){
  oval(0,6,16,18,black,gold,3);
  path("M-18-9 L-23-17 L-13-19 L-13-29 L-5-25 L0-34 L8-25 L17-30 L13-20 L26-16 L18-10 L25-1 L13 0 L14 10 L0 7 L-8 12 L-14 1 L-22 1Z",silk,ink,3);
  oval(0,-12,10,10,gold,ink);
  oval(0,-12,6,6,glass);
}
function tassel(){
  path("M0-8 Q-3 23 1 49",null,ink,6);
  path("M0-8 Q-3 23 1 49",null,gold,3);
  path("M1 28 Q17 43 13 60 L6 55 L8 62 L-2 62 L-4 56 L-6 60 L-12 58 Q-8 36 1 28",silk,ink,1.8);
  path("M2 33 L8 56 M0 33 L0 58 M-2 34 L-6 53",null,"#ff9851",1.8);
  oval(0,26,9,9,glass,gold,2.2);
  oval(0,35,7,3,gold,ink,1.5);
  oval(0,10,4,4,gold,ink,1.5);
}
function scroll(text){
  path("M-27-108H27V108H-27Z",tone(-26,0,26,0,"#95112b","#e21c25","#a01024"),gold,2);
  path("M-23-102H23V102H-23Z",null,"#fbdc79",1);
  for(const i of [-1,1]) {
    const y=i*108;
    oval(-33,y,6,6,gold,ink,1);
    oval(33,y,6,6,gold,ink,1);
    c.fillStyle=gold;c.fillRect(-33,y-4,66,8);
    c.fillStyle="#fff8b3";c.fillRect(-33,y-2,66,2);
    c.save();c.translate(0,i*92);c.scale(.42,.42);crest();c.restore();
  }
  for(let i=0;i<4;i++) label(c,0,-48+40*i,"#ffeb99",text[i],31);
}
function platform(){
  // Embossed drum dais
  const shade=c.createRadialGradient(0,0,0,0,0,158);
  shade.addColorStop(0,"#19041bdf");shade.addColorStop(.66,"#19041b99");shade.addColorStop(1,"#19041b00");
  c.save();c.translate(0,35);c.scale(1,.18);
  oval(0,0,158,158,shade);c.restore();
  path("M-121-6 L-117 22 C-111 57 111 57 117 22 L121-6Z",red,ink,3);
  path("M-117 14 C-111 51 111 51 117 14 M-117 21 C-111 58 111 58 117 21",null,gold,3.5);
  oval(0,-6,121,26,tone(0,-26,0,14,"#ffb54d","#fff5ac"),ink,4);
  oval(0,-6,108,19,null,"#ad592a",2);
  for(let i=0;i<=12;i++) {
    const x=Math.PI*i/12;
    oval(Math.cos(x)*118,Math.sin(x)*25+1,3,3,gold,ink,1.6);
  }
}
function halo(){
  const g=c.createRadialGradient(0,0,0,0,0,100);
  g.addColorStop(0,"#ffd128db");g.addColorStop(.53,"#fc74033d");g.addColorStop(1,"#f83b0200");
  oval(0,0,100,100,g);
}
function marker(i) {
  oval(0,0,33,33,i?"#133338":"#512222",ink,3);
  oval(0,0,31,31,gold);
  oval(0,0,27,27,i?glass:silk,ink,2);
  oval(0,0,23,23,null,"#fff8caaa",1.5);
  c.font="bold 33px Georgia,serif";c.textAlign="center";
  c.strokeStyle=ink;c.lineWidth=3;c.strokeText(i?"J":"F",0,11);
  c.fillStyle=ivory;c.fillText(i?"J":"F",0,11);
}
function bake(){
  const parts={
    head:stamp(124,98,head),eyes:stamp(40,40,eye),
    muzzle:stamp(72,38,muzzle),jaw:stamp(58,51,jaw),
    pom:stamp(33,38,pom),paw:stamp(31,34,paw),
    chest:stamp(80,75,chest),ear:stamp(42,45,ear),
    ribbon:stamp(17,65,tassel),platform:stamp(164,67,platform),
    scrolls:["瑞狮献福","万事胜意","岁岁平安"].map(s=>stamp(42,116,()=>scroll(s))),halo:stamp(100,100,halo,1),
    notes:[stamp(38,38,()=>marker(0)),stamp(38,38,()=>marker(1))],
  };
  c=red=silk=gold=fur=black=glass=null;
  return parts;
}


function draw(c,p,x=0,y=0,sx=1,sy=sx,angle=0) {
  c.save();c.translate(x,y);
  if(angle) c.rotate(angle);
  c.scale(sx,sy);
  c.drawImage(p.canvas,-p.x,-p.y,2*p.x,2*p.y);
  c.restore();
}
function ring(c,x,y,r,col,w) {
  c.beginPath();c.arc(x,y,r,0,TAU);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function label(c,x,y,col,str,fontSize) {
  c.textAlign="center";
  c.font=fontSize+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
  c.lineWidth=6;c.strokeStyle="#431424";c.lineJoin="round";c.strokeText(str,x,y);
  c.fillStyle=col;c.fillText(str,x,y);
}

let kit;
const stripY=475, markX=275;

export class LionStage {
  constructor(canvas,low,reduced) {
    // Keep the joint stamps sharp on QHD displays, with a ceiling for the 120Hz loop.
    const width=Math.min(window.innerWidth,window.innerHeight*16/9)*window.devicePixelRatio;
    const scale=low?1:width>=1800?1.5:width>=1500?1.25:1;
    canvas.width=1280*scale;
    canvas.height=720*scale;
    this.c=canvas.getContext("2d");
    this.c.scale(scale,scale);
    this.p=kit??=bake();
    this.low=low;
    this.reduced=reduced;
    this.motes=Array.from({length:low?18:72},()=>({life:0}));
    this.last=[-200,-200];
    this.cursor=0;
    this.reset();
  }
  reset(){
    this.tick=0;
    this.result="";
    this.hitTick=this.cueTick=this.last[0]=this.last[1]=-200;
    this.side=0;
    this.success=false;
    for(const m of this.motes) m.life=0;
  }
  cue(side,verdict,chain=0) {
    this.cueTick=this.tick;
    this.success=!verdict||verdict==="合拍"||verdict==="绝妙";
    this.result=verdict;
    if(verdict!=="漏拍") this.last[side]=this.tick;
    if(!this.success) return;
    this.hitTick=this.tick;
    this.side=side?1:-1;
    if(this.reduced) return;
    this.burst(this.side,0,this.low?8:18);
    if(chain && chain%8===0) {
      this.burst(-1,1,this.low?5:24);
      this.burst(1,1,this.low?5:24);
    }
  }
  burst(side,kind,count) {
    for(let i=0;i<count;i++) {
      const m=this.motes[this.cursor];
      this.cursor=(this.cursor+1)%this.motes.length;
      const a=Math.random()*TAU, v=Math.random()*2.8+1;
      m.x=Math.cos(a)*21;
      m.y=Math.sin(a)*21;
      m.vx=Math.cos(a)*v;
      m.vy=Math.sin(a)*v-1.8;
      m.side=side;
      m.kind=kind;
      m.life=38+Math.floor(Math.random()*40);
      m.color=i%2===0?"#ffe686":side>0?"#8afff5":"#ff7550";
    }
  }
  step(){
    this.tick++;
    if(this.reduced) return;
    for(const m of this.motes) {
      if(m.life<=0) continue;
      m.life--;m.x+=m.vx;m.y+=m.vy;m.vy+=.073;m.vx*=.984;
    }
  }
  // The head, brows, eyes, jaw, ears, pom-pom, bib and paws have independent pivots.
  lion(c,x,y,s,t,pulse,win){
    const p=this.p,h=this.tick-this.hitTick;
    const speed=this.reduced ? .23 : 1;
    const hop=Math.max(0,1-Math.abs(h-23)/23);
    const lift=hop*(2-hop)*37*speed;
    const rock=Math.sin(t*3.4), bob=Math.cos(t*3.6);
    const lean=speed*(rock*.055+this.side*hop*.21);
    const stretch=speed*(hop*.07+Math.sin(t*3.7)*.016);
    const headTilt=lean+.044*speed*Math.sin(t*2.5);
    c.save();c.translate(x,y);c.scale(s,s);
    draw(c,p.halo,0,-119,2.8);
    draw(c,p.platform);
    c.save();c.globalAlpha=.21;
    c.translate(0,-1);c.scale(1,.116);
    c.beginPath();c.arc(0,0,93-lift*.5,0,TAU);c.fillStyle=ink;c.fill();c.restore();
    c.save();c.translate(0,-18-lift);c.rotate(lean);
    draw(c,p.chest,0,-45,1-stretch,1+stretch);
    for(let i=-1;i<=1;i+=2) draw(c,p.paw,i*55,1+(i===this.side?-lift*.55:0),i,1,i*lean);
    c.translate(0,-113+speed*(4*bob+pulse*7));
    c.rotate(headTilt);
    for(let i=-1;i<=1;i+=2) draw(c,p.ear,i*93,-56,i,1,i*speed*(.2*rock+hop*.62));
    draw(c,p.pom,0,-88,1,1,lean*2+speed*rock*.25);
    for(let i=-1;i<=1;i+=2) draw(c,p.ribbon,i*91,26,i,1,.18*i+speed*(.31*rock+.48*Math.sin(h*.18)*hop));
    draw(c,p.head);
    const blink=this.tick%380;
    const tall=blink<354||this.reduced?1:Math.max(.05,Math.abs(blink-367)/13);
    for(let i=-1;i<=1;i+=2) draw(c,p.eyes,i*46+speed*rock*2,-4,1,tall,lean);
    draw(c,p.jaw,0,55+speed*(3*rock+hop*13),1,1+stretch,lean*.37);
    if(win!==undefined){
      const appear=this.reduced?1:Math.min(1,(this.tick+1)/86);
      const height=1-(1-appear)**3;
      const sway=Math.sin(t*2.5)*.09*speed;
      c.save();c.translate(0,45);c.rotate(sway-headTilt-lean);
      // Unroll the scroll from the lion's mouth. Reveal the painted writing
      // without stretching the characters or the lower wooden dowel.
      const scroll=p.scrolls[win],img=scroll.canvas;
      const visible=Math.round(img.height*height);
      c.drawImage(img,0,img.height-visible,img.width,visible,-scroll.x,-8,scroll.x*2,visible*.5);
      c.restore();

    }
    draw(c,p.muzzle,0,26);
    c.restore();
    c.restore();
  }
  lane(c,r){
    const age=this.tick-this.cueTick;
    c.save();
    c.translate(0,stripY);
    c.fillStyle="#250e21ed";
    c.fillRect(0,-54,1280,108);
    c.fillStyle="#602534";
    c.fillRect(0,-48,1280,5);c.fillRect(0,43,1280,5);
    c.fillStyle="#f8d683";c.fillRect(0,-52,1280,2);c.fillRect(0,50,1280,2);
    c.fillStyle="#8e5339";c.fillRect(0,-1,1280,2);
    c.fillStyle="#421320";
    c.fillRect(0,-48,markX,96);
    c.save();
    c.translate(markX,0);
    if(this.success&&age<35&&!this.reduced){
      c.globalAlpha=1-age/35;
      draw(c,this.p.halo,0,0,1.75);
      ring(c,0,0,44+age,"#ffef9f",2);
      c.globalAlpha=1;
    }
    c.fillStyle="#d8892266";
    c.beginPath();c.arc(0,0,44,0,TAU);c.fill();
    ring(c,0,0,49,"#541c1d",14);
    ring(c,0,0,53,"#ffca72",2);
    ring(c,0,0,44,"#fff3a3",6);
    for(let i=0;i<2;i++){
      c.beginPath();c.moveTo(-13,-68);c.lineTo(13,-68);c.lineTo(0,-49);
      c.fillStyle="#ffedab";c.fill();c.rotate(Math.PI);
    }
    c.restore();
    if(this.result&&age<59) {
      c.globalAlpha=Math.min(1,(59-age)/20);
      label(c,129,10,this.success?"#ffe790":"#ff9889",this.result,36);
    } else label(c,129,8,"#ffc57d","入圈敲鼓",23);
    c.globalAlpha=1;
    const notes=r.chart.notes,v=r.level?4.4:3.52;
    for(let i=r.index;i<notes.length;i++) {
      const note=notes[i],x=markX+v*(note.at-r.t);
      if(x>1328) break;
      draw(c,this.p.notes[note.side],x,0);
    }
    c.restore();
    if(r.t<r.chart.notes[0].at){
      const count=Math.ceil((r.chart.notes[0].at-r.t)/75);
      const msg=count===4?"预备":count===3?"三":count===2?"二":"一";
      label(c,markX,366,"#ffef98",msg,46);
    }
  }
  draw(round,rank) {
    const c=this.c, t=this.tick/120;
    c.clearRect(0,0,1280,720);
    if(!this.reduced) {
      c.save();
      for(let i=0;i<(this.low?18:47);i++){
        const x=(i*131+26*Math.sin(t*.98+i)+1280)%1280,y=(720+i*197-(t%36)*20)%720;
        c.globalAlpha=.45+.44*Math.sin(i+t*2);
        draw(c,this.p.halo,x,y,.12);
        c.fillStyle=ivory;c.fillRect(x-1,y-1,3,3);
      }
      c.restore();
    }
    if(rank) {
      const win=rank==="C"?undefined:"SAB".indexOf(rank);
      if(win!==undefined && !this.reduced && this.tick%68===1)
        this.burst(this.tick%136===1?-1:1,2,this.low?10:24);
      this.lion(c,954,388,1.24,t,0,win);
    } else if(round) {
      const phase=(round.t-round.chart.notes[0].at)/round.chart.beat;
      this.lion(c,640,355,.99,t,Math.cos(phase*TAU)*.57);
      this.lane(c,round);
    } else this.lion(c,936,409,1.23,t,0);
    if(!this.reduced){
      c.save();
      for(const m of this.motes) {
        if(m.life<=0) continue;
        c.save();if(m.kind===1) c.translate(640+m.side*290+m.x,235+m.y);
        else if(m.kind===2) c.translate(954+m.side*174+m.x,226+m.y);
        else c.translate((round?640:936)+m.side*85+m.x,(round?619:608)+m.y);
        c.rotate((m.life%90)*.15);
        c.globalAlpha=Math.min(1,m.life/26);
        c.fillStyle=m.color;c.fillRect(-2,-5,4,10);c.restore();
      }
      c.restore();
    }
  }
}
