// Contact space: +X points away from the wielder. All fragments are sampled
// from one pooled impact's age, even during a freeze or a frame-rate change.
import { star } from "./bladeLight.js";

const { sin, cos, max, min, PI } = Math;
const ivory = "#fffceb", white = "#faffff";
const rose = "#d62160", honey = "#ffbd51", jade = "#19c5bd", ice = "#63dfff";
const glow = ["#93eaffbb", "#fa245add", "#68f5ffc5", "#c79bffcc", "#6086ff", "#ffb03ddd"];

export function contactDuration(form, meta) {
  const charged = meta.chargeTier || 0;
  return (form === 1 ? .175 : form === 5 ? .29 : .22)
    + (meta.finisher ? .045 : 0) + .013 * charged;
}

// A pointed stroke with an asymmetric belly and a polished leading edge.
// These are short closed fills, so no caps to pop at the end of a slash.
function cut(c, x, y, angle, length, bow, width, body, edge) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const u = length * .61;
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(u, bow - width, length, 0);
  c.quadraticCurveTo(u, bow + width, 0, 0);
  c.fill();
  c.fillStyle = edge;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(u, bow - width * .77, length, 0);
  c.quadraticCurveTo(u, bow + width * .12, 0, 0);
  c.fill();
  c.restore();
}

// Two differently lit facets and a rim, for ice shards or basalt spall.
function chip(c, x, y, angle, length, width, face, shade, rim) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const k = length * .36;
  c.fillStyle = shade;
  c.beginPath();
  c.moveTo(-length, 0);
  c.lineTo(k * .5, width);
  c.lineTo(length, -width * .28);
  c.lineTo(-k, -width);
  c.fill();
  c.fillStyle = face;
  c.beginPath();
  c.moveTo(-length, 0);
  c.lineTo(-k, -width);
  c.lineTo(length, -width * .28);
  c.lineTo(0, width * .26);
  c.fill();
  c.fillStyle = rim;
  c.beginPath();
  c.moveTo(-k, -width);
  c.lineTo(length, -width * .28);
  c.lineTo(0, -width * .12);
  c.fill();
  c.restore();
}

// A folded petal catches light edge-on as it tumbles away from the cut.
function petal(c, x, y, angle, r, phase, tint) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r * (.23 + .77 * Math.abs(cos(phase))));
  c.beginPath();
  c.moveTo(-1, 0);
  c.quadraticCurveTo(.25, -1, 1, -.24);
  c.lineTo(.74, -.02);
  c.lineTo(1, .11);
  c.quadraticCurveTo(.4, .74, -1, 0);
  c.fillStyle = tint;
  c.fill();
  c.beginPath();
  c.moveTo(-.88, -.04);
  c.quadraticCurveTo(.24, -.9, .88, -.24);
  c.quadraticCurveTo(.28, -.48, -.88, -.04);
  c.fillStyle = "#ffeacd";
  c.fill();
  c.restore();
}

function twin(c, t, q, side, strong, count, returning) {
  // The second edge passes back across the first, leaving a fold of gold.
  if (returning) {
    cut(c, 31 - q * 15, -23 * side, PI - .68 * side, 47, side * -6, 5 * (1 - t), rose, ivory);
    for (let i = 0; i < min(3, count); i++) {
      const a = side * (i * .71 - 1.15);
      petal(c, (8 - q * 27) * cos(a), (9 + q * 34) * sin(a), a + t * 3, 6 * (1 - t), t * 5 + i,
        i === 1 ? rose : honey);
    }
    return;
  }
  const k = max(0, 1 - t * 1.45), r = 68 + q * 33;
  if (k > 0) cut(c, -16, 19 * side, -.81 * side, r, side * 10, 8 * k, "#ad104b", "#ffdeab");
  const lag = max(0, 1 - Math.abs(t - .19) * 1.44);
  if (lag > 0) cut(c, -11 + q * 6, -17 * side, .77 * side, r, side * -10, 6.4 * lag,
    rose, "#fff8d1");
  if (t < .44) {
    const h = 1 - t / .44;
    star(c, 7, 0, h * 13, h * 18, ivory);
    star(c, 13 + q * 22, -side * (5 + q * 19), h * 5, h * 10, "#ffe98a");
  }
  for (let i = 0; i < count; i++) {
    const sign = i % 2 ? -side : side;
    const a = sign * (.36 + (i * .41) % 1.26 + t * .27);
    const d = 7 + q * (34 + (i * 23) % 37);
    petal(c, cos(a) * d, sin(a) * d, a + sign * (i * .4 + t * 2.3),
      (strong ? 10 : 8) * (1 - t * .55), t * 5 + i, i % 3 ? "#ff4f86" : rose);
  }
}

// Opposite edges of the compressed pressure cone trail the spear point.
function thrust(c, t, q, strong, full) {
  const tip = 42 + q * 51, h = 1 - t;
  cut(c, -17 + 28 * q, 0, 0, tip, 0, 7 * h, "#047584", white);
  for (let j = 0; j < (full ? 2 : 1); j++) {
    const r = (j ? 6 : 15) + q * (j ? 16 : 23);
    const x = q * (j ? 65 : 33) + (j ? 19 : 2);
    c.save();
    c.translate(x, 0);
    c.scale(.39, 1);
    for (let i = 0; i < 2; i++) {
      const a = PI * i + t * 2.9 + j * .68;
      c.beginPath();
      c.arc(0, 0, r, a, a + 2.66);
      c.arc(0, 0, r - (j ? 3 : 5) * h, a + 2.66, a + .9, true);
      c.closePath();
      c.fillStyle = j ? "#ffd279" : jade;
      c.fill();
      c.beginPath();
      c.arc(0, 0, r, a + .64, a + 2.66);
      c.lineWidth = 1.9 * h;
      c.strokeStyle = ivory;
      c.stroke();
    }
    c.restore();
  }
  star(c, 1 + 33 * q, -(16 + q * 22), 14 * h, 6 * h, ivory);
  star(c, 1 + 33 * q, 16 + q * 22, 9 * h, 4 * h, ivory);
  if (full) for (let i = 0; i < (strong ? 6 : 4); i++) {
    const sign = i % 2 ? -1 : 1;
    const d = q * (i * 8 + 23);
    cut(c, 10 + d, (6 + d * .43) * sign, -sign * (.25 + t * .2),
      (42 - 3 * i) * h, 1, 3 * h, i < 2 ? jade : honey, white);
  }
}

function constellation(c, t, q, strong, full) {
  const r = 13 + q * 35, h = 1 - t;
  c.translate(15 * q, 0);
  c.rotate(.38 + q * 1.1);
  const n = strong ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const a = i * 2 * PI / n, b = a + 2 * PI / n;
    const x = r * cos(a), y = r * sin(a);
    if (full) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(r * cos(b - .7) * .36, r * sin(b - .7) * .36, r * cos(b), r * sin(b));
      c.strokeStyle = "#e1b3ff";
      c.lineWidth = 1.8 * h;
      c.stroke();
    }
    const s = (6 + 3 * sin(a + t * 10)) * h;
    star(c, x, y, s, s * 1.5, i & 1 ? "#84fcff" : "#ffd8ff");
  }
  c.rotate(-.38 - q * 1.7);
  const s = 25 * h;
  star(c, 0, 0, s, s * 1.4, "#6c2bbb");
  star(c, 0, 0, s * .73, s * 1.15, "#d981ff");
  star(c, 0, 0, s * .47, s * .94, white);
}

// A single cut snaps open. Its chipped silver edge separates a beat later.
function drawCut(c, t, q, side, strong, count) {
  const split = max(0, (t - .12) / .88), h = 1 - t;
  const length = (strong ? 124 : 93) + q * 27;
  c.rotate(side * (strong ? -.24 : -.36));
  cut(c, -22 + q * 25, 0, 0, length * (1 - split * .49), 0, 5.7 * h, "#2349ae", white);
  if (split > 0) {
    const y = side * 24 * split;
    cut(c, 1, y * .2, 0, length * .66, y * 1.4, 4.6 * h, "#559af7", ice);
    cut(c, 0, -y * .26, 0, length * .69, -y, 2.4 * h, "#8aa2ff", white);
  }
  const x = length * (.16 + .52 * q);
  star(c, x, 0, h * 9, h * 23, white);
  for (let i = 0; i < count && split > 0; i++) {
    const sign = i % 2 ? side : -side;
    const d = sin(split * 1.57) * (17 + (i * 17) % 28);
    chip(c, (6 + (i * 23) % 61) + d * .48, sign * d,
      sign * (.54 + (i % 3) * .31 + split * 1.3), 8 * h, 2.4 * h, ice, "#3778f7", white);
  }
}

// Screen gravity remains vertical even for upward and leftward attacks.
function basalt(c, t, q, a, strong, count) {
  const h = 1 - t;
  for (let i = 0; i < count; i++) {
    const angle = (i % 2 ? 1 : -1) * (.28 + (i * .53) % 1.6);
    const d = 14 + i * 1.35 + q * (28 + (i * 31) % 41);
    const fall = t * (t * 62 - 47);
    const x = d * cos(angle) + fall * sin(a), y = d * sin(angle) + fall * cos(a);
    const r = (i % 3 ? 5 : 9) * (1 - .6 * t);
    cut(c, x, y, PI + angle, d * h, 0, r * .66, "#f65616", "#ffe682");
    chip(c, x, y, angle + t * (i % 2 ? -3 : 3), r, r * .62, "#933032", "#331431", "#ffce5a");
  }
  if (h > .38) {
    const r = (strong ? 36 : 28) * (h - .38);
    cut(c, -r * .55, -r * .25, .29, 2.96 * r, .2 * r, r * .64, "#ec4922", honey);
    cut(c, -r * .28, -1.5 * r, 1.39, 2.45 * r, -.17 * r, r * .56, "#ffd048", ivory);
    star(c, 0, 0, r * .82, r * .64, white);
  }
}

function crystal(c, t, q, id, count) {
  const h = 1 - t;
  for (let i = 0; i < count; i++) {
    const sign = i % 2 ? 1 : -1;
    const a = sign * (.27 + (i * .62) % 1.39);
    const d = 12 + i * 1.5 + q * (31 + i * 4), x = d * cos(a), y = d * sin(a);
    if (!id) {
      // Starfall K has no blade attribute. Keep the celestial gold of the cast.
      star(c, x, y, h * 9, h * 14, honey);
      star(c, x, y, h * 6, h * 10, ivory);
    } else if (id === "bell") {
      petal(c, x, y, a + sign * t * 3, 9 * h, t * 4 + i, i % 2 ? jade : "#ff90bc");
    } else if (id === "flame") {
      cut(c, 0, 0, a, d, sign * 21 * q, 8 * h, i % 2 ? "#bc32c2" : "#ff642a", honey);
    } else if (id === "night") {
      c.beginPath();
      c.moveTo(x * .25, y * .25);
      c.lineTo(x * .54 - y * .105, y * .54 + x * .105);
      c.lineTo(x, y);
      c.strokeStyle = i % 2 ? white : "#98a9ff";
      c.lineWidth = h * 2;
      c.stroke();
      star(c, x, y, h * 5, h * 8, white);
    } else {
      chip(c, x, y, a + sign * .23, 12 * h, 4 * h, "#afedff", "#327cd0", white);
    }
  }
}

// The enclosing StageFX pass owns save/restore and applies lifetime fade.
export function paintContact(v, e, t, detail) {
  const c = v.c, w = e.form;
  const full = detail > .45 && !e.secondaryHit;
  const strong = e.strongHit && !e.secondaryHit;
  const count = full ? Math.round(3 + detail * 2) + (strong ? 2 : 0) : 2;
  const k = (e.secondaryHit ? .74 : detail < .45 ? .81 : 1)
    * (strong ? 1.09 + .04 * e.chargeTier : e.crit ? 1.05 : 1);
  const q = 1 - (1 - t) ** 2;
  c.rotate(e.angle);
  c.scale(k, k);
  c.globalCompositeOperation = "source-over";
  if (e.secondaryHit) c.globalAlpha *= .72;
  if (full && t < .67) {
    const alpha = c.globalAlpha;
    c.globalAlpha *= .64 - .91 * t;
    v.localGlow(6, 0, strong ? 48 : 39, w ? glow[w] : e.style?.hue || "#fffab8bb");
    c.globalAlpha = alpha;
  }
  switch (w) {
    case 1: twin(c, t, q, e.hitSide, strong, count, e.returnEdge); break;
    case 2: thrust(c, t, q, strong, full); break;
    case 3: constellation(c, t, q, strong, full); break;
    case 4: drawCut(c, t, q, e.hitSide, strong, count); break;
    case 5: basalt(c, t, q, e.angle, strong, count); break;
    default: crystal(c, t, q, e.style?.id, count);
  }
  if (!w && t < .41) {
    const s = (1 - t / .41) * (strong ? 20 : 15);
    c.rotate(.21 * e.hitSide);
    star(c, 0, 0, s * 1.41, s * 1.25, e.style?.edge || honey);
    star(c, 0, 0, s * 1.06, s, white);
  }
}

// A kill is a single pooled timeline: the silhouette drops out, then the
// weapon's afterimage travels through it. No auxiliary particle allocations.
const ink242=["#81e7ff","#ef285d","#27d8c5","#8b72fe","#ffa3cd","#ff8b3e"];
const magic242=["#ff8b27","#83dcff","#ca78ff","#9cbaff"];
const tau242=2*PI;
function filament242(c,x,y,r,angle,col,thick=1){
 c.save();c.translate(x,y);c.rotate(angle);
 cut(c,-r,0,0,r*2,-.04*r,8*thick,col,white);
 cut(c,-r*1.13,1,0,r*2.2,.02*r,1.4*thick,col,white);
 c.restore();
}
function crackle242(c,r,t,ink){
 c.lineJoin="round";
 for(let i=0;i<3;i++){
  c.rotate(tau242/3);
  c.beginPath();c.moveTo(-4,r*.1);
  for(let j=1;j<8;j++)c.lineTo(sin(j*4+i*1.4+Math.floor(t*19))*(4+j),r*j/7);
  c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
  c.strokeStyle=white;c.lineWidth=1.2;c.stroke();
 }
}
export function flourish242(c,e,t,lite=false){
 const w=e.form;
 const v=w===4?max(0,(t-.18)/.82):t;
 const u=1-(1-v)**3,q=1-v,first=min(1,q*2.2);
 const r=max(46,min(164,e.size*.67))*(e.grand242?1.24:1),tone=w===3?magic242[e.element242]||ink242[3]:ink242[w];
 const n=lite?4:e.grand242?18:10;
 c.save();
 c.globalAlpha*=first;
 const a=e.angle||0;
 if(w===0){
  // Faceted ice crown opens like a snowflake before fracturing outwards.
  c.rotate(a+u*.42);
  for(let i=0;i<6;i++){
   c.rotate(PI/3);
   const length=r*(.28+.24*u)*q;
   chip(c,r*(u*.73+.05),0,0,length,length*.24,"#8ef3ff","#4a76dd",white);
   if(!lite&&t<.62){
    cut(c,r*.43*u,0,.57,r*.52*q,3,3*q,tone,white);
    cut(c,r*.43*u,0,-.57,r*.52*q,-3,3*q,tone,white);
   }
  }
 }else if(w===1){
  const k=1+u*.49;
  c.rotate(.18*cos(a));
  filament242(c,0,0,r*k,-.63,rose,1.8*q);
  if(t>=.06)filament242(c,0,0,r*k,.63,"#ff6185",1.6*q);
  for(let j=-1;j<=1;j+=2){
   cut(c,-r*q,j*r*.44*u,-.09*j,1.94*r*q,j*r*1.44*u,9*q,rose,"#ffcece");
   star(c,r*u*j,r*.58*u,8*q,13*q,ivory);
  }
 }else if(w===2){
  c.rotate(a);
  const d=r*(1.75*u-.53);
  for(let i=-1;i<=1;i+=2)cut(c,d-r*1.58,0,i*.035,r*1.97,38*q*i,7*q,jade,white);
  for(let j=0;j<3;j++){
   c.beginPath();c.ellipse(d-r*j*.46,0,r*.18*(1+u),r*(.22+.58*u-j*.09),0,0,tau242);
   c.strokeStyle=j===0?white:"#2ed5ba";c.lineWidth=(j===0?2.7:1.7)*q;c.stroke();
  }
  chip(c,d,0,0,r*.54*q,r*.12*q,"#88ffde","#0a9984",white);
 }else if(w===3){
  const k=e.element242;
  c.rotate(t*.65);
  if(k===2||k===3)crackle242(c,r*(.58+u*.62),t,tone);
  for(let i=0;i<6;i++){
   c.rotate(PI/3);
   if(k===0){
    cut(c,r*.17*u,0,.16,r*(.8+.27*cos(3*i))*u,42*q,24*q,"#ed4626","#ffcf4a");
   }else if(k===1){
    chip(c,r*u*.72,0,.09,r*.58*q,r*.15*q,"#a5f5ff","#376fde",white);
   }else if(!lite){
    cut(c,r*.6*u,0,PI*.77,r*.78*u,-4,3.1*q,i%2?tone:"#eba6ff",white);
   }
  }
 }else if(w===4){
  // Hold the line until the blade seats. Only then do the petals catch up.
  const size=r*(.92+.75*min(1,t*10));
  filament242(c,0,0,size,cos(a)>0?-.26:.26,tone,v?1.25*q:.21);
  if(!v){c.restore();return;}
  for(let j=0;j<3;j++){
   const x=r*(j-1)*.3;
   cut(c,x,-r*u,1.71,1.75*r*u,39*q,3*q,tone,white);
  }
 }else {
  c.translate(0,r*.5);
  c.beginPath();c.ellipse(0,0,r*(.42+u*1.1),r*(.13+u*.38),0,0,tau242);
  c.strokeStyle="#ffb22c";c.lineWidth=7*q;c.stroke();
  c.strokeStyle=ivory;c.lineWidth=2.1*q;c.stroke();
  for(let i=0;i<7;i++){
   const b=i*.897+.3,length=r*(.91+sin(i*3)*.36)*u;
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=4;j++){
    const ang=b+.19*sin(j*4+i);
    c.lineTo(length*cos(ang)*j*.31,length*sin(ang)*j*.125);
   }
   c.strokeStyle="#622f48";c.lineWidth=6*q;c.stroke();
   c.strokeStyle="#ffc24f";c.lineWidth=2.4*q;c.stroke();
  }
 }
 // Parabolic fragments, with a soft fall and edge-on flutter for petals.
 for(let i=0;i<n;i++){
  const a=i*2.4+.74,k=.56+.48*cos(i*4.7)**2,d=r*(.18+1.39*u)*k;
  const x=cos(a)*d,y=sin(a)*d*(w===5?.62:.87);
  if(w===5){
   const h=r*(1.3+cos(i)*.45);
   chip(c,x,h*(v*v-v*1.35)*2+y*.48,a+v*6,r*.17*k*q,r*.094*q,
    i%3?"#975144":"#fa7a22","#37223d","#ffce7b");
  }else if(w===4||w===1){
   petal(c,x+sin(i+4*v)*14,y+r*(v*v-.45*u),a+v*4,r*.148*k*q,v*9+i,i%2?tone:"#ffd2dd");
  }else if(w===0||w===3&&e.element242===1){
   chip(c,x,y+r*v*v*.75,a+v*3.6,r*.13*k*q,r*.051*q,tone,"#696ee4",white);
  }else star(c,x,y,4*k*q,10*k*q,i%2?tone:white);
 }
 star(c,0,0,r*.43*q**4,r*.68*q**3,white);
 c.restore();
}
export function linkSpark242(c,t){
 c.save();c.rotate(-.31);
 const q=1-t,d=23+37*(1-q*q);
 for(let j=0;j<4;j++){
  c.rotate(PI/2);
  cut(c,d*.49,0,0,34*q,0,6*q,"#f5972f",ivory);
  cut(c,d,0,PI*.75,1.41*d,15*q,2.1*q,"#dd7840",ivory);
 }
 star(c,0,0,49*q*q,19*q,"#ffc448");
 star(c,0,0,40*q*q,12*q,white);
 c.restore();
}
// These marks follow the victim, even when an enemy is lifted or sliding.
export function reaction242(c,m,x,y,time,lite){
 const electric=m.volt242-time,ember=m.heat242-time,plate=m.armor242-time;
 const stamp=m.seal242-time,weak=m.weak242-time;
 if(!(electric>0||ember>0||plate>0||stamp>0||weak>0))return;
 const r=min(86,(m.size||100)*.43);
 c.save();c.translate(x,y);
 if(stamp>0)filament242(c,0,0,r*1.32,cos(m.angle)>0?-.26:.26,"#ffb7dc",.24);
 if(ember>0){
  const t=1-ember/.38;
  for(let j=0;j<(lite?3:7);j++){
   const dx=cos(j*2.4)*r*.84,dy=r*(.55-t*(.69+sin(j)**2));
   cut(c,dx,dy,-1.45,r*.56*(1-t),12*sin(j+t*3),r*.16*(1-t),"#e64019","#ffde69");
  }
 }
 if(plate>0){
  for(let i=0;i<6;i++){
   const a=i*PI/3,d=(1.72-plate*2)*r;
   chip(c,d*cos(a),d*sin(a),a+plate*6,r*plate*.54,7*plate,"#c1b6d9","#544774","#ffdf86");
  }
 }
 if(weak>0)linkSpark242(c,1-weak/.26);
 if(electric>0){
  c.globalAlpha*=min(1,electric*7)*(lite?.5:.87);
  crackle242(c,r*1.35,1-electric/.26,"#966fff");
 }
 c.restore();
}
