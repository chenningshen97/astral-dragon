// Two engraved pieces for the spear, two for the staff. All outlines, colour
// ramps, and soft penumbrae are rasterised once at arsenal warm-up.
let dragon,lance,petal,comet;
const {cos,sin,PI,min,max}=Math;
const tau=2*PI;
const frost="#a1fffb",gold="#ffc663",ivory="#fff9da",ink="#081f49",peach="#ffafe9";
export function prepareRelics(plate,paint,ramp){
  if(dragon)return;
  const d=plate(204,156,191,84);
  const water=ramp(d,-180,-25,-10,1,["#175d8800","#026a8a","#22efce","#efffdd"]);
  const sea=ramp(d,-94,45,-48,-43,["#40f6ed","#00619b","#023555","#02a89d","#59ffdc"]);
  const bronze=ramp(d,0,-78,0,34,["#ffe6ae","#feab34","#fffbba","#de7434","#fff8b5"]);
  d.shadowColor="#02ffda";d.shadowBlur=12;
  // Breaking waves curl into the mane and a forked pair of antlers.
  paint(d,"M-189 -14Q-123 3 -148 -52Q-110 -18 -101 -28L-130 -61Q-98 -36 -75 -44L-47 -35L-3 -14L-35 -1L-20 30Q-59 21 -92 61Q-83 40 -79 37Q-97 43 -116 56C-98 22 -137 30 -183 53Q-159 14 -138 7Z",water);
  d.shadowBlur=0;
  paint(d,"M-180 2Q-130 0 -142 -46Q-109 -15 -89 -34L-113 -52Q-70 -34 -49 -35L-15 -17L-49 6L-23 23Q-77 15 -108 45L-99 21Q-131 17 -168 43Q-158 19 -127 9Z",sea,frost,1.7);
  paint(d,"M-53 -14C-104 -56 -118 1 -153 -42Q-140 -3 -92 -23L-117 -10L-67 -14Q-102 -11 -147 2L-83 -1Q-137 5 -170 33L-110 13Q-91 7 -109 37Q-85 14 -54 18L-80 11L-39 5Z",water);
  paint(d,"M-52 -32Q-93 -38 -116 -79Q-92 -55 -81 -57L-94 -73Q-65 -50 -42 -44L-62 -58Q-30 -44 -35 -32Z M-44 -26Q-104 -30 -141 -74L-105 -55L-128 -77Q-79 -44 -48 -41L-67 -51Q-27 -45 -29 -31Z",bronze,ink,1.5);
  paint(d,"M-42 -29Q-102 -42 -136 -70L-102 -51L-117 -65L-84 -46Z M-66 -49L-90 -68L-61 -51L-40 -42Z",ivory);
  // Profile, cheek plate, dark open mouth and the returning hook of the jaw.
  paint(d,"M-95 -45L-67 -37L-41 -42L-28 -29L-29 -35L-18 -21L-3 -20Q8 -23 3 -8L-4 -2L-27 -13Q-47 -16 -61 1L-31 17L-13 14L-28 29L-64 16L-93 34L-80 12L-119 17L-77 -4L-112 -13L-79 -19Z",ink,ivory,2);
  paint(d,"M-114 -36Q-100 -25 -61 -29L-73 -36L-44 -37L-29 -28L-18 -18L-3 -18Q6 -22 1 -10L-6 -6Q-35 -23 -58 -5L-87 9L-75 -7L-107 -1L-86 -14L-119 -13L-86 -21Z",water);
  paint(d,"M-38 -11Q-54 1 -24 16L-14 15L-27 27L-64 10L-102 31L-82 6Q-60 3 -52 -8Z",sea);
  paint(d,"M-3 -15L-10 -16L-8 -12Z M-39 -28Q-63 -35 -100 -27Q-79 -17 -69 -20L-85 -11Q-54 -9 -33 -21L-21 -19Z",ink);
  paint(d,"M-117 5L-80 -11L-110 -7L-87 -16L-80 -18L-92 -10L-62 -15L-77 -6Z M-89 23L-61 4L-42 19L-61 10Z",frost);
  paint(d,"M-41 -34Q-63 -35 -90 -48Q-76 -34 -66 -32L-91 -35Q-74 -23 -60 -28L-32 -23Z M-105 18L-65 -5L-50 -8L-71 3Z M-58 6L-30 17L-19 15L-31 22Z",bronze);
  paint(d,"M-46 -7Q-27 -16 -4 -5L-18 -1Q-31 2 -22 15L-15 15L-26 18L-51 5Z",ink);
  paint(d,"M-9 -7Q-39 -19 -50 1Q-47 -26 -9 -7M-38 8L-26 12L-17 13L-31 16Z",frost);
  paint(d,"M-6 -6L-10 3L-13 -10L-17 -6L-21 -13L-26 -10L-29 -14L-7 -8Z M-26 16L-21 9L-21 16Z M-5 -20L-25 -21L-35 -32L-18 -24Z M-46 -30L-84 -44L-71 -35Z",ivory);
  d.shadowColor="#ff841b";d.shadowBlur=11;
  paint(d,"M-71 -26Q-58 -20 -40 -22Q-56 -9 -71 -26Z",gold,"#ff8404",2);
  paint(d,"M-60 -23L-44 -22L-55 -19Z",ivory);
  d.shadowBlur=0;
  // The upper and lower whiskers leave the snout separately.
  paint(d,"M0 -16C-10 -43 -13 -72 -42 -67C-13 -75 -6 -45 1 -16M-2 -11C-4 39 -92 76 -166 49C-89 79 -1 39 0 -10",ivory,"#ffd782",1.2);
  dragon=d.canvas;

  const l=plate(187,64,180,32);
  const gleam=ramp(l,-173,0,2,0,["#1269a000","#005080","#19ffdc","#fffbdc"]);
  paint(l,"M-177 -6L-99 -11L-125 -27L-61 -13L-66 -19L2 0L-66 19L-61 13L-125 27L-99 11L-177 6L-82 0Z",gleam);
  paint(l,"M-134 -9L-86 -10L-114 -22L-47 -10L1 0L-110 20L-87 12L-157 7L-98 1L-57 0Z",ink);
  paint(l,"M-172 0L-91 -7L-55 0L-101 5Z M-40 0L-105 -19L-89 -16L-3 0L-94 15Z",gleam,frost,1.2);
  paint(l,"M-164 0L-86 -2L-104 -8L-43 0L-104 8L-86 2Z M-95 -14L2 0L-69 -8Z M0 0L-99 17L-86 12Z",ivory);
  paint(l,"M-85 0L-55 -6L-18 0L-55 6Z",gold,ivory,1);
  paint(l,"M-75 0L-55 -3L-42 0L-55 3Z",ink);
  lance=l.canvas;

  const p=plate(68,138,34,130);
  const dusk=ramp(p,0,-119,0,3,["#190956","#430b8d","#7f45e0","#280a8700"]);
  const glass=ramp(p,-25,-80,19,-26,["#fff1ff","#e1beff","#713bd3","#6428d1","#8dfbff"]);
  const opal=ramp(p,0,-115,0,-5,["#faeab9","#cf86ff","#ffd8ef","#80dcff11"]);
  paint(p,"M0 -124C-11 -84 -48 -76 -4 -19L0 3L5 -19C46 -75 10 -85 0 -124Z",dusk,opal,1.8);
  paint(p,"M0 -106Q-21 -71 -30 -76Q-10 -54 0 -22Q9 -51 30 -76Q16 -68 0 -106Z",glass);
  paint(p,"M0 -99L-9 -68L0 -26L10 -70Z",dusk,opal,1.5);
  paint(p,"M0 -123Q-3 -87 -17 -81Q-7 -83 0 -94Q7 -80 21 -80Q4 -87 0 -123M0 -84L-5 -65L0 -39L6 -65Z",opal);
  paint(p,"M0 -126L2 -109L11 -106L2 -104L0 -94L-2 -104L-11 -106L-2 -109Z M0 -75L2 -67L0 -57L-2 -67Z",ivory);
  petal=p.canvas;

  const m=plate(104,278,52,240);
  const flare=ramp(m,0,-235,0,28,["#1920cb00","#5628c744","#7d2cdd","#3b1775","#809fff"]);
  const silk=ramp(m,0,-224,0,14,["#ff9eff00","#863bf3","#ffa9ff","#fffbea"]);
  paint(m,"M0 -239L16 -106L28 -34L17 10L0 32L-30 -20L-19 -91Z",flare);
  paint(m,"M-9 -230L5 -88L12 -39L33 -16L0 32L-26 -6L-18 -47Z",silk);
  paint(m,"M-3 -192L9 -38L0 28L-15 -28Z",frost);
  paint(m,"M0 27L-22 -4L-13 -33L0 -82L12 -33L22 -4Z",flare,peach,2);
  paint(m,"M0 29L-22 -4L-7 2L0 -71L7 -20L20 -4L0 -9Z",silk);
  m.shadowColor="#f6adff";m.shadowBlur=8;
  paint(m,"M-43 -221Q-1 -178 32 -63Q38 -126 45 -157Q36 -12 -18 -8Q42 -42 -43 -221M-21 -198Q-48 -19 23 -4Q-42 -31 -21 -198M0 -222L3 -35L0 -8L-5 -52Z",silk);
  paint(m,"M-44 -27L-19 -21L-38 -59L-8 -28L0 -60L7 -28L39 -64L22 -23L46 -27L22 -12L0 32L-22 -13Z",silk);
  paint(m,"M0 -103L7 -24L29 -47L12 -19L43 -16L7 -10L0 32L-8 -11L-42 -16L-12 -19L-28 -48L-7 -24Z",ivory);
  paint(m,"M0 -38L6 -16L0 3L-7 -16Z",peach);
  paint(m,"M0 -33L3 -16L0 -6L-3 -16Z",ivory);
  comet=m.canvas;
}

// The dragon follows the length of the thrust. The two strands left by its
// whiskers lag behind the head on a different phase to the crest.
export function spearTip(c,v,u,s,dist,lite,halo,star){
  const big=v.pulse>0,alpha=c.globalAlpha;
  const open=sin(PI*u),awake=big||v.beat===4;
  const h=(big?1.14:1)*(.77+.23*open);
  c.save();c.translate(dist,0);
  if(!lite)halo(c,2,-54,0,70+19*open);
  if(!awake)c.drawImage(lance,-180,-32*h,187,64*h);
  if(awake){
    const z=(big?1.07:.78)*(.84+.17*s);
    c.scale(z,z*(cos(v.angle)<0?-1:1));
    c.translate(0,-3+4*sin(u*6));
    c.rotate(.08-.19*open);
    c.drawImage(dragon,-191,-84,204,156);
    if(!lite){
      const flex=17*sin(7*u);
      c.lineWidth=1.7;c.strokeStyle="#ffeda4";
      c.beginPath();c.moveTo(-4,-15);
      c.bezierCurveTo(-26,-88+flex,-124,-5-flex,-194,-47+flex);
      c.moveTo(-4,-11);
      c.bezierCurveTo(22,58,-77,74-flex,-210,44+flex);
      c.stroke();
      star(c,-54,-22,11,6+3*open,ivory);
      star(c,0,-8,16,13,gold);star(c,0,-8,14,5,ivory);
    }
  }else if(!lite){
    star(c,-55,0,11,15+10*open,gold);
    star(c,-55,0,17,8+7*open,ivory);
  }
  c.restore();
  if(lite)return;
  // Foreshortened wake passing down the shaft like a pressure wave.
  const x=dist*(.38+(awake?.29:.54)*s);
  const r=(big?45:29)*(.64+.64*s);
  c.save();c.translate(x,0);c.scale(.35,1);
  c.lineWidth=4;c.strokeStyle=frost;c.globalAlpha=.72*alpha;
  c.beginPath();c.arc(0,0,r,-1.2+3*u,2.2+3*u);c.stroke();
  c.strokeStyle=gold;c.lineWidth=2.4;
  c.beginPath();c.arc(1,0,r*1.18,1.8+3*u,4.4+3*u);c.stroke();c.restore();
}
export function gatherJade(c,t,halo,star){
  const f=min(1,t/.188),r=44*(1-f);
  const x=92+23*f;
  halo(c,2,x,0,32+41*f);
  c.save();c.translate(x,0);
  for(let i=0;i<8;i++){
    const theta=tau*i/8+f*1.6;
    const dx=(r+5)*cos(theta),dy=(r+3)*sin(theta);
    c.fillStyle=i%2?gold:frost;c.beginPath();c.moveTo(dx,dy);
    c.quadraticCurveTo(dx+dy,dy-dx,dx+64*(1-f),dy+r*cos(theta*2));
    c.lineTo(dx+.11*dy,dy-.11*dx);c.fill();
    star(c,dx,dy,4,6,ivory);
  }
  star(c,0,0,23+36*f,11+4*f,gold);star(c,0,0,11+28*f,15+6*f,ivory);
  c.restore();
}

// Each descending comet starts 160 ms before impact. The tip of the last
// visible frame coincides with the centre of the bloom on the next frame.
export function castComet(c,b,halo,star){
  const f=(b.age-.43*b.index)/.16;
  if(f<0||f>=1||b.index>=4)return;
  const aim=cos(b.index*1.94);
  const x=aim*115*(1-f),y=47-234*(1-f*f);
  c.translate(x,y);c.rotate(Math.atan2(115*aim,468*max(.33,f)));
  const z=(b.index===3?1.17:1)*(.71+.29*f);
  c.scale(z,z);
  c.globalAlpha=min(1,.5+f*3.7);
  halo(c,3,0,-43,95);
  c.drawImage(comet,-52,-272,104,278);
  for(let j=0;j<7;j++){
    const k=(f*.77+j/7)%1;
    const dx=(j%2?-1:1)*(20+25*sin(k*PI)),dy=-33-165*k;
    star(c,dx,dy,4,11,j%3?peach:frost);
  }
}

// Offset the second ring of petals by half a sector so the petal tips
// and the original target seal remain readable even on a bright floor.
export function lotus(c,v,u,s,lite,halo,star){
  const large=v.pulse>0,finish=v.pulse===4||(!large&&v.beat===4);
  const alpha=c.globalAlpha,n=lite?4:6;
  const twirl=.54*s+.33*(large?v.pulse:v.beat);
  const r=(large?114:62)*(.51+.49*s)*v.size;
  const open=sin(PI*u),z=r/124;
  if(!large)c.translate(20,0);
  c.save();c.scale(1,large?.53:.83);c.rotate(twirl);
  if(!lite)halo(c,3,0,0,r*1.31);
  c.scale(z,z);
  for(let j=0;j<n;j++){
    c.globalAlpha=alpha*(large?.72:.83);
    c.drawImage(petal,-34,-130,68,138);
    if(!lite){
      c.save();c.rotate(PI/n);
      c.globalAlpha=alpha*.9;
      const k=finish?1.12:.93;
      const h=80+26*open;
      c.drawImage(petal,-19,-h*k,38,(h+4)*k);
      const y=-110-23*open;
      star(c,0,y,8,15,frost);star(c,0,y,6,10,ivory);c.restore();
    }
    c.rotate(tau/n);
  }
  c.restore();
  const len=(large?50:19)*(.42+.58*open);
  star(c,0,0,len,len*.86,"#d0a9ff");
  star(c,0,0,len*.85,len*.58,ivory);
  if(lite)return;
  // A delayed set of shards traces a ballistic arc back down to the seal.
  const count=large?finish?12:8:5;
  for(let j=0;j<count;j++){
    const phase=twirl+tau*j/count;
    const h=(large?65:17)*(1+.35*sin(j*7.1))*(finish?1.24:1);
    const dx=r*cos(phase),dy=r*sin(phase)*(large?.5:.75)-h*open;
    const a=(j%3?5:9)*(large?1:.62);
    if(large){
      const y=r*sin(phase)*.5;
      // A falling diamond releases a strand of light just above the petal.
      c.fillStyle=j%2?"#e0c2ff9c":"#92eeff91";c.beginPath();
      c.moveTo(dx,y);c.quadraticCurveTo(dx+4,y-h*open*.26,dx-3,dy);
      c.lineTo(dx+2,dy);c.quadraticCurveTo(dx+8,y-h*open*.26,dx,y);c.fill();
      if(j%2===0){
        c.save();c.translate(dx,dy);c.rotate(.42*cos(phase)*open);
        c.drawImage(petal,-8,-17,16,34);c.restore();
      }
    }
    star(c,dx,dy,a+2,a*(1+1.7*open),"#6334b9");
    star(c,dx,dy,a,a*(1+1.34*open),j%2?peach:frost);
    star(c,dx,dy,a*.73,a*.89,ivory);
  }
  if(large){
    c.save();
    // Align the contracting train to the final tangent of castComet.
    c.rotate(Math.atan2(115*cos((v.pulse-1)*1.94),468));
    const h=213*(1-u)**2+43;
    c.globalAlpha=alpha*(1-u);
    const w=finish?132:103;
    c.drawImage(comet,-w/2,-h,w,h*1.02);
    halo(c,3,0,-19,81+27*open);
    star(c,0,-23,len*1.14,len*1.61,peach);
    star(c,0,-23,len*1.28,len*1.21,ivory);
    c.restore();
  }
}

// The crescent guard travels with the head, even if the trail has begun to
// bend. It drops away on contact so the hit spark owns the point of impact.
export function orbitBolt(c,b,x,y,star){
  c.save();c.translate(x,y);c.rotate(Math.atan2(b.dy,b.dx));
  const lift=sin(b.age*26)*.17;
  for(let j=-1;j<=1;j+=2){
    c.save();c.scale(1,j);c.rotate(-1.22+lift*j);
    c.drawImage(petal,-8,-48,16,49);
    c.restore();
  }
  c.scale(.78,1);
  c.strokeStyle="#fee39f";c.lineWidth=1.6;
  c.beginPath();c.arc(18,0,26,-2.34+lift,2.34+lift);c.stroke();
  star(c,25,25,5,7,ivory);star(c,25,-25,5,7,ivory);c.restore();
}
