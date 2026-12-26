// 永夜星神 · The silhouette reads from the long, high pinion down to the
// split pearl train. Each quill has its own length, pitch, width and socket.
export const auroraPlumes = [
  [88, .783, 33, 1], [82, .51, 37, .96], [83, .26, 36, .9],
  [68, .043, 35, .83], [65, -.166, 34, .73], [54, -.415, 28, .56],
  [49, -.695, 22, .43],
  [57, .688, 21, .51], [52, .345, 23, .4], [49, -.024, 22, .35],
  [37, -.391, 17, .34],
];

// Coordinates in the painted quill's local frame, shoulder at (0,0), tip
// at (100,0). The scallops deliberately break at different distances.
const cuts = [
  'M-3 0 C26 -19 55 17 100 0 Q83 15 56 13 L61 11 Q37 17 20 12 L24 10 Q7 11 -3 0Z',
  'M-2 0 C25 -18 60 16 100 0 Q89 12 65 13 L71 10 Q55 18 34 15 L39 13 Q14 19 -2 0Z',
  'M-4 0 C28 -27 68 13 100 0 Q85 13 68 13 L73 9 Q67 16 48 17 L56 12 C32 18 10 15 -4 0Z',
  'M-3 0 Q24 -21 63 -9 Q83 -2 100 0 Q81 10 61 10 L69 7 Q45 18 28 13 L31 11 Q8 12 -3 0Z',
  'M-4 0 C15 -19 50 -10 70 -6 Q88 0 100 0 C83 8 69 11 57 10 L61 8 Q31 17 16 9 L18 8 Q6 7 -4 0Z',
  'M-3 0 C21 -24 63 2 100 0 Q78 11 57 10 L63 7 Q43 15 21 12 L26 9 Q6 9 -3 0Z',
  'M-4 0 C26 -32 60 13 100 0 Q73 18 46 13 L52 10 Q18 14 -4 0Z',
];
const spines = [
  'M0 0 C16 -11 60 22 100 0', 'M0 0 C25 -8 64 15 100 0',
  'M0 0 C32 -10 61 13 100 0', 'M0 0 C32 -8 66 8 100 0',
  'M0 0 Q48 -4 100 0', 'M0 0 C28 -6 62 9 100 0',
  'M0 0 C26 -14 52 19 100 0',
];
const inks = [
  ['#24163f','#45427f','#9478cf','#efd8fa'],
  ['#312054','#514694','#aa94eb','#f8e8ff'],
  ['#2a1d59','#5c4ca9','#aaadf1','#fff3ec'],
  ['#443177','#8570be','#d1c4fc','#fff9ef'],
  ['#392664','#8674c7','#d9d4ff','#fff6fc'],
  ['#443377','#a989d2','#f4d6fa','#fff9ed'],
  ['#3e3069','#a08bd5','#dedbff','#fffdf7'],
];

function sheet(w, h, x, y, scale = 3) {
  const cv = document.createElement("canvas");
  cv.width = w * scale;
  cv.height = h * scale;
  const c = cv.getContext("2d");
  c.scale(scale, scale);
  c.translate(x, y);
  c.lineJoin = c.lineCap = "round";
  return c;
}
function ramp(g, ...stops) {
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i+1]);
  return g;
}
function line(c, path, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(path);
}
function wash(c, path, color) {
  c.fillStyle = color;
  c.fill(path);
}
function speck(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fillStyle = color;
  c.fill();
}
function glow(c, x, y, r, center, edge) {
  const g = ramp(c.createRadialGradient(x, y, 0, x, y, r), 0, center, 1, edge);
  c.fillStyle = g;
  c.fillRect(x-r, y-r, 2*r, 2*r);
}
function gold(c, x, y, x2, y2) {
  return ramp(c.createLinearGradient(x,y,x2,y2), 0,"#885150",.16,"#eaa460",.28,"#fff2b8",
    .43,"#c88754",.59,"#ffe8a8",.73,"#fff9db",.86,"#ebad62",1,"#fff9d9");
}
function quill(index, art) {
  const c = sheet(110, 48, 6, 24);
  const short = index > 6, i = short ? index - 5 : index;
  const cut = new Path2D(cuts[i]), spine = new Path2D(spines[i]);
  const [root, mid, pearl, edge] = inks[i];
  c.save();
  c.clip(cut);
  c.fillStyle = ramp(c.createLinearGradient(4,-2,96,8), 0,root,.36,mid,.74,pearl,1,edge);
  c.fillRect(-6,-24,110,48);
  // Keep the painted Milky Way on the shaded half; the distal vanes
  // have a clear satin highlight instead of a uniform white wash.
  if (art?.width) {
    c.save();
    c.globalAlpha = short ? .52 : .72 - i * .05;
    c.drawImage(art, 528 + i * 7, 266 + (index % 4) * 26, 163, 95, -7,-22,109,44);
    c.restore();
  }
  c.fillStyle = ramp(c.createLinearGradient(15,-8,90,4),0,root+"88",.48,mid+"38",
    .75,pearl+"d5",1,edge);
  c.fillRect(-6,-24,110,48);
  const under = new Path2D(spines[i] + ' L103 24 H-5 Z');
  wash(c, under, ramp(c.createLinearGradient(6,1,93,9),0,"#1b0e4cb0",.6,"#593c9880",1,"#b48ec537"));
  // Alternating broad planes, cut barbs and fine tips. Everything above
  // the coverts is painted once, including the reflected light.
  for (let k = 0; k < 21; ++k) {
    const x = 16 + 3.8*k + Math.sin(k * 45 + i) * 1.7;
    const y = Math.sin(Math.PI * x / 100) * (i === 4 ? -2 : (x - 30) * .08);
    const side = k % 2 ? 1 : -1;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x+12, y+side*3, x+22, y+side*16);
    c.quadraticCurveTo(x+9, y+side*4, x, y);
    c.fillStyle = k % 5 === 0 ? "#502b772b" : "#fffaff3a";
    c.fill();
    if (k % 3 !== 0) {
      c.strokeStyle = "#fff9ff46";
      c.lineWidth = .3;
      c.stroke();
    }
  }
  if (i>=2) {
    c.globalCompositeOperation = "screen";
    glow(c,85,3,44,i>=4 ? "#ffefecba" : "#d1b1f975", "#b1a9ff00");
    c.globalCompositeOperation = "source-over";
  }
  line(c, spine, "#2915464a", 1.65);
  line(c, spine, ramp(c.createLinearGradient(6,0,100,0),0,"#fff1bd42",.52,"#fff4d9ab",1,"#fffdfc"),.74);
  line(c, cut, "#fff4ee91", 2.5);
  if (i === 1 || i === 2) {
    const fillet = new Path2D(i === 1 ? "M15 -3 Q65 15 93 4 Q66 13 15 -3" : "M12 0 Q58 10 74 6 Q57 12 12 0");
    wash(c,fillet,gold(c,10,1,94,0));
  }
  if (i === 0) {
    const rim = new Path2D('M-3 0 C26 -19 55 17 100 0 C69 20 36 -3 17 1 L22 -3 Q10 0 -2 8Z');
    wash(c,rim,gold(c,0,0,100,1));
    line(c,rim,"#ffe8af",.68);
    wash(c,new Path2D('M5 0 Q26 -8 56 2 Q27 -4 22 3 L23 -1Z'),"#81496c");
  }
  c.restore();
  line(c,cut,short ? "#34205ba9" : "#301b59cb", short ? 1.15 : .96);
  return c.canvas;
}

// Star mantle, fitted between the wrist and two moving quills. The
// highlights run across feather boundaries, as in the stage-five portrait.
function mantle(art) {
  const c = sheet(80,86,15,38,4);
  const panel = new Path2D('M-12 12 Q-9 -2 5 -7 C19 -11 35 -14 57 -34 Q53 -20 40 -10 L46 -13 Q42 -8 36 -4 Q44 -5 57 -11 Q52 -1 39 5 L44 5 Q40 9 36 10 Q45 11 50 10 Q45 17 31 19 L35 21 Q28 24 21 23 Q24 26 30 29 Q17 31 9 26 L11 30 Q-8 28 -12 12Z');
  c.save();
  c.clip(panel);
  c.fillStyle = ramp(c.createLinearGradient(32,-21,16,29),0,"#201547",.34,"#353073",.56,"#5147a1",.79,"#9866bb",1,"#f7cbe9");
  c.fillRect(-15,-38,80,86);
  if (art?.width) {
    c.save();
    c.globalAlpha = .77;
    c.drawImage(art, 520,230,215,222,-13,-37,78,73);
    c.restore();
  }
  c.fillStyle = ramp(c.createLinearGradient(5,-8,42,13),0,"#32174b80",.48,"#29225d13",1,"#d7c6ff88");
  c.fillRect(-15,-38,80,86);
  glow(c,17,16,17,"#ffc1e697","#a065ff00");
  glow(c,30,-6,11,"#97dfff85","#8ac8ff00");
  const rays = [
    'M0 3 Q34 0 57 -34 Q44 -1 0 3Z',
    'M2 7 Q32 7 57 -11 Q41 5 2 7Z',
    'M0 9 Q30 16 50 10 Q32 18 0 9Z',
    'M0 11 Q10 23 30 29 Q7 25 0 11Z',
  ];
  for (const ray of rays) wash(c,new Path2D(ray),"#e6daff7a");
  for (let k=0;k<88;k++) {
    const x=(k*11.271)%58, y=(k*7.724)%44-17;
    speck(c,x,y,k%5 ? .21 : .42,k%3 ? "#f3f1ffb5" : "#ffddaca6");
  }
  line(c,panel,"#fff6ffbd",1.26);
  c.restore();
  line(c,panel,"#3a235f8b",.58);
  line(c,new Path2D('M-6 6 Q7 6 13 -4 Q28 -6 52 -29'),gold(c,0,0,54,-28),.68);
  line(c,new Path2D('M6 11 L20 5 L29 -4 L40 -4 M20 5 L24 14 L34 12'),"#ffeccaad",.39);
  for(const [x,y] of [[6,11],[20,5],[29,-4],[40,-4],[24,14],[34,12]]) {
    speck(c,x,y,.76,"#fff3da");
  }
  return c.canvas;
}

// A small, raised champlevé clasp. Both the pendant and the wrist jewel use
// the same facets, with the brightest plane facing the top of the sprite.
function jewel(c, x, y, w, h) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  const bezel = new Path2D('M0 -1 L.84 -.17 L.68 .38 L0 1 L-.68 .38 L-.84 -.17Z');
  line(c,bezel,"#3c1b47",.52);
  line(c,bezel,gold(c,-.9,-1,.9,1),.35);
  wash(c,bezel,"#572690");
  wash(c,new Path2D('M0 -1 L-.32 .03 L-.84 -.17Z'),"#fff6ff");
  wash(c,new Path2D('M0 -1 L.84 -.17 L.21 .3Z'),"#be76ff");
  wash(c,new Path2D('M-.84 -.17 L.21 .3 L0 1 L-.68 .38Z'),"#c687fc");
  wash(c,new Path2D('M0 1 L.21 .3 L.68 .38Z'),"#ffe1ff");
  wash(c,new Path2D('M0 -.48 L.38 -.02 L0 .58 L-.37 0Z'),"#a04cea");
  speck(c,-.27,-.33,.18,"white");
  c.restore();
}
function clasp() {
  const c = sheet(56,40,16,20,5);
  const metal = gold(c,-10,12,17,-7);
  const blade = new Path2D('M-12 6 Q-6 1 -3 -11 Q-1 -7 0 -5 C8 -4 16 -12 22 -17 Q18 -9 10 -5 L14 -6 Q10 -2 6 -1 Q18 0 36 -9 Q26 -1 10 1 L18 3 Q9 2 4 6 Q2 8 1 12 Q-2 6 -6 6Z');
  line(c,blade,"#371c4f",1.86);
  wash(c,blade,metal);
  line(c,blade,"#ffefb8",.55);
  wash(c,new Path2D('M-8 5 L-1 -4 Q7 -3 17 -13 Q10 -1 2 0 L5 2 L0 7 L-3 3Z'),"#764369");
  wash(c,new Path2D('M3 3 Q17 1 29 -6 Q15 -1 8 -1Z'),"#8e5955");
  line(c,new Path2D('M-9 4 Q-4 0 -3 -8 M3 -4 Q8 -4 20 -15 M7 0 Q21 -1 34 -8'),"#fffee0",.86);
  jewel(c,0,0,4.6,5.5);
  return c.canvas;
}
function covert() {
  const c=sheet(40,32,6,16,4);
  const edge = new Path2D("M-2 0 Q4 -10 14 -5 L11 -9 Q18 -10 28 -3 L32 -4 Q30 9 8 12 L12 8 Q1 9 -2 0Z");
  line(c,edge,"#332049",1.65);
  wash(c,edge,ramp(c.createLinearGradient(3,-5,26,9),0,"#fff2ff",.28,"#b9a0eb",.7,"#6c52a2",1,"#452965"));
  for(let i=0; i<3; i++) {
    c.save();
    c.translate(1+i*6, i*.64);
    const rib = new Path2D("M0 0 Q7 5 17 -2 Q9 8 2 7 L6 3 Q3 4 0 0Z");
    wash(c,rib,"#39276685");
    line(c,rib,"#fbebff9c",.52);
    c.restore();
  }
  const vine=new Path2D("M0 2 Q7 -6 16 -3 Q22 -1 32 -3 Q25 3 17 0 L21 3 Q7 -2 0 2Z");
  line(c,vine,"#612e58",1.35);
  wash(c,vine,gold(c,6,-3,32,2));
  return c.canvas;
}
function star() {
  const c = sheet(36,36,18,18,3);
  glow(c,0,0,17,"#e593ff59","#9843ff00");
  glow(c,0,0,7,"#ffd3a4db","#fdaa8500");
  wash(c,new Path2D('M-9 0 Q0 -.6 0 -13 Q0 -.6 9 0 Q0 .6 0 13 Q0 .6 -9 0'),"#fff7dd");
  speck(c,0,0,1.35,"#fff");
  return c.canvas;
}

export function bakeAurora(art) {
  const crystal = sheet(14,20,7,9,5);
  jewel(crystal,0,0,3.35,5.45);
  return {
    quills: auroraPlumes.map((_, i) => quill(i,art)),
    sky: mantle(art), shoulder: covert(), clasp: clasp(), star: star(), drop: crystal.canvas,
  };
}

function flash(c, tex, x, y, size) {
  c.drawImage(tex,x-size,y-size,size*2,size*2);
}

// Sample the actual necklace curve. Its Bézier control point is not on it.
export function quadratic(a, b, end, u) {
  const v = 1 - u;
  return v*v*a + 2*u*v*b + u*u*end;
}
function necklace(c, w, set, facing, lite, t) {
  const q = w.joints;
  const ax = q[20] * .14 + q[22] * .86, ay = q[21] * .14 + q[23] * .86;
  const bx = q[25] * .42 + q[27] * .58, by = q[26] * .42 + q[28] * .58;
  const span = Math.min(1,Math.abs(ax-bx) / 23);
  const wind = lite ? 0 : w.swing;
  const x = (ax+bx)*.5 + 6 * wind;
  const y = Math.max(ay,by) + 8 + span*11;
  c.save();
  c.globalAlpha *= Math.min(1,Math.max(0,(w.depth+.76)*2));
  c.beginPath();
  c.moveTo(ax,ay);
  c.quadraticCurveTo(x,y,bx,by);
  c.lineWidth = 1.55;
  c.strokeStyle = "#472252bb";
  c.stroke();
  c.lineWidth = .78;
  c.strokeStyle = "#ffe296";
  c.stroke();
  for(let i=0;i<=4;i++) {
    const u=i*.25, px=quadratic(ax,x,bx,u), py=quadratic(ay,y,by,u);
    const r=i%2 ? .79 : 1.36;
    speck(c,px,py,r+.4,"#834465");
    speck(c,px,py,r,"#ffe8a2");
    speck(c,px-.26,py-.42,r*.52,"#fffcf3");
  }
  c.save();
  c.translate(quadratic(ax,x,bx,.5),quadratic(ay,y,by,.5));
  c.rotate(-wind);
  c.fillStyle = "#ffdf8b";
  c.fillRect(-.48,0,.96,4);
  c.drawImage(set.drop,-7,0,14,20);
  if (!lite) flash(c,set.star,-.85,7,3+2*Math.sin(t*3+facing));
  c.restore();
  c.restore();
}
export function paintAurora(c, w, set, lite, t, rank) {
  const q=w.joints;
  const wristX=q[0], wristY=q[1];
  const reach=wristX-w.rootX;
  const facing=reach<0 ? -1 : 1;
  const width=Math.min(1,Math.abs(reach)*.067);
  c.save();
  c.globalAlpha *= w.light;
  c.imageSmoothingQuality = "medium";
  // Paint the trailing edge first, so primaries throw a shadow over the
  // pearl skirt. Project the material at the same angle as its own quill.
  for (let i=6;i>=0;i--) paintVane(c,q,i,set);
  // Map the sky between the second and sixth pinions. The plane turns
  // edge-on with the fan and cannot detach from the wrist on a bank.
  const ux=(q[7]-wristX)*.87, uy=(q[8]-wristY)*.87;
  const vx=(q[27]-wristX)*1.27, vy=(q[28]-wristY)*1.27;
  const xx=(ux+vx)/102, xy=(uy+vy)/102;
  const yx=(vx-ux)/84, yy=(vy-uy)/84;
  c.save();
  c.transform(xx,xy,yx,yy,wristX,wristY);
  c.drawImage(set.sky,-15,-38,80,86);
  if (!lite) {
    c.globalCompositeOperation="lighter";
    flash(c,set.star,20,5,9+2*Math.sin(2.8*t+w.sign));
    flash(c,set.star,29,-4,5+2*Math.cos(3.1*t));
    flash(c,set.star,24,14,4+Math.sin(t*2));
  }
  c.restore();
  for(let i=10;i>=7;i--) paintVane(c,q,i,set);

  // Follow the line of the humerus with overlapping coverts; the wing
  // root turns behind the shoulder instead of drawing a bar over the hair.
  const rise = wristY-w.rootY;
  c.save();
  c.translate(w.rootX,w.rootY);
  c.rotate(Math.atan2(rise,reach));
  c.scale(Math.hypot(rise,reach)/30, facing*width);
  c.drawImage(set.shoulder,-6,-16,40,32);
  c.restore();
  c.globalAlpha *= width;
  if (width > .02) {
    c.save();
    c.translate(wristX,wristY);
    c.rotate(Math.atan2(q[8]-wristY,q[7]-wristX)+facing*.23);
    c.scale(1,facing);
    c.drawImage(set.clasp,-16,-20,56,40);
    c.restore();
    if (w.depth > -.76) necklace(c,w,set,facing,lite,t);
  }
  if (!lite) {
    c.globalCompositeOperation="lighter";
    const alpha=c.globalAlpha;
    const active=rank>=4;
    const u=(t*(active ? .96 : .32)+.07*w.sign+1)%1;
    // Follow the curved gold rim, not a chord crossing empty space.
    const dx=q[2]-wristX, dy=q[3]-wristY;
    const bend=q[4]*facing/(40*Math.max(1,Math.hypot(dx,dy)));
    const bow=3*u*(1-u)*(36*u-19)*bend;
    const along=u*(u*u+3*(1-u)*(.26+.29*u));
    const plumeX=wristX+dx*along-dy*bow;
    const plumeY=wristY+dy*along+dx*bow;
    if (active) {
      c.globalAlpha=alpha*(.50+.18*Math.sin(5.2*t));
      c.lineCap="round";
      c.beginPath();
      c.moveTo(w.rootX,w.rootY);
      c.lineTo(wristX,wristY);
      c.bezierCurveTo(wristX+.26*dx+dy*19*bend,wristY+.26*dy-dx*19*bend,
        wristX+.55*dx-dy*17*bend,wristY+.55*dy+dx*17*bend,q[2],q[3]);
      c.strokeStyle="#ae5ab4";
      c.lineWidth=4;
      c.stroke();
      c.strokeStyle="#ffd897";
      c.lineWidth=1.35;
      c.stroke();
    }
    c.globalAlpha=alpha*Math.sin(u*Math.PI);
    flash(c,set.star,plumeX,plumeY,active ? 18 : 9);
    c.globalAlpha=alpha;
    flash(c,set.star,wristX-1,wristY-2,5+2.6*Math.sin(t*3+w.sign));
    for (let i=0;i<(active ? 6 : 3);i++) {
      const k=(i*2%7)*5;
      const a=(i*.381+t*.41+.09*w.sign+1)%1;
      c.globalAlpha=alpha*.76*Math.sin(a*Math.PI);
      flash(c,set.star,q[k+2]+(4+7*a)*facing,q[k+3]-a*14,(i%3+2)*1.6);
    }
  }
  c.restore();
}
function paintVane(c,q,i,set) {
  const k=i*5, dx=q[k+2]-q[k], dy=q[k+3]-q[k+1];
  const len=Math.hypot(dx,dy);
  if(len<1) return;
  const h=q[k+4]*Math.max(-1,Math.min(1,dx/18))/(len*40);
  c.save();
  c.transform(dx/100,dy/100,-dy*h,dx*h,q[k],q[k+1]);
  c.drawImage(set.quills[i],-6,-24,110,48);
  c.restore();
}
