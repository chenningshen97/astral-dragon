// Crystal lotus. The film's curved sepals are baked into four depth planes
// in the left column. The right holds the armillary, stars and comet tails.
const {sin, cos, PI, min, max} = Math;
const turn = 2 * PI;
const tips = [22,-245, -184,-237, 223,-233, -311,-165, 330,-160, -445,-85, 496,-75,
  -471,30, 407,31, -260,99, 234,122, -37,198];
const drops = [.19,.31,.44,.59];
const sat = x => max(0, min(1, x));
function smooth(x) {
  const u = sat(x);
  return u*u*(3-2*u);
}

function light(c, img, tile, x, y, w, h, opacity) {
  if (opacity < .01 || w < .1) return;
  const alpha = c.globalAlpha;
  c.globalAlpha *= opacity;
  c.drawImage(img, 1008+196*tile, 784, 196, 196, x-w, y-h, w*2, h*2);
  c.globalAlpha = alpha;
}

function wheel(c, img, x, y, r, ratio, a, opacity) {
  if (r < 1 || opacity < .01) return;
  c.save();
  c.translate(x,y);
  c.scale(1,ratio);
  c.rotate(a);
  c.globalAlpha *= opacity;
  c.drawImage(img, 1008,0,784,784, -r,-r,2*r,2*r);
  c.restore();
}

// One jewel runs along each meridian. The arcs pass behind the bud.
function orbit(c, img, t, j, radius, strength) {
  const u = (t*4.1+.80)*j, h = radius*.27;
  c.save();
  c.rotate(j*(.60-.16*t));
  c.globalAlpha *= strength;
  c.lineWidth = 1.12;
  c.strokeStyle = "#ffda8599";
  c.beginPath();
  c.ellipse(0,-6,radius,h,0,0,turn);
  c.stroke();
  c.strokeStyle = "#fff1cb";
  c.beginPath();
  c.ellipse(0,-6,radius-4,h-2,0,u-j*.69,u,j<0);
  c.stroke();
  c.globalCompositeOperation = "lighter";
  light(c,img,j>0 ? 1 : 2,cos(u)*radius,sin(u)*h-6,36,41,.94);
  c.restore();
}

// Stagger the impacts in depth. Both foreground stars land either side
// of the player, leaving a channel for the silhouette and damage readout.
function descent(c, img, t, i, lite) {
  const d = t - drops[i];
  if (d <= -.26 || d >= .31) return;
  const s = i%2 ? 1 : -1, near = i >= 2;
  const r = near ? 1 : .72;
  const px = s * (near ? 154 : 116), py = near ? 84 : -66;
  if (d < .115) {
    const a = sat(-d/.26);
    const h = 300*a*(1.35-.35*a), w = (.39+.17*(i%2))*(near ? 1 : .72);
    const size = r*(.82+.18*a);
    c.save();
    c.translate(px+h*s*w, py-h);
    c.rotate(Math.atan(s*w));
    c.globalAlpha *= (1-smooth(d/.115)) * smooth((d+.26)/.12);
    c.scale(size,size*(1-smooth(d/.115)*.65));
    c.drawImage(img,1008+392*(i%2),980,392,532,-111,-328,222,438);
    c.restore();
  }
  if (d < 0) return;
  const p = d/.31, flash = (1-p)**3, ring = 167*(1-flash)*r;
  c.save();
  c.globalAlpha *= 1-p;
  c.lineWidth = 2.3-1.9*p;
  c.strokeStyle = i%2 ? "#ffde98" : "#b0faff";
  c.beginPath();
  c.ellipse(px,py,ring,ring*.32,0,0,turn);
  c.stroke();
  if (!lite) {
    c.globalCompositeOperation = "lighter";
    light(c,img,0,px,py,ring*1.3,ring*.36,.53);
    light(c,img,1+i%2,px,py,102*r,93*r,flash*.70);
    light(c,img,1+i%2,px,py,212*r,26*r,flash);
  }
  c.restore();
}

export function paintLotus(c, art, t, front, detail, lite) {
  const img = art.lotus215;
  if (!img || t >= .97) return;
  const opening = smooth((t+.032)/.24), bloom = smooth(t/.31);
  const lift = smooth((t-.60)/.40);
  let pulse = 0;
  for (let i=0; i<4; i++) pulse += max(0, 1-Math.abs(t-drops[i])*17)**2;
  const x = .27 + opening*.413 + .055*lift - .026*pulse;
  const y = .68 + (1-opening)*.18 + .035*sin(14*t) - .16*lift;
  const base = 85 - 24*lift + 6*pulse;
  const fade = 1-smooth((t-.62)/.35);
  const fine = !lite && detail > .5;
  const nearY = y*(.65+.2*bloom);
  const twist = fine ? .09*sin(6.5*t+.6)*bloom : 0;
  const shear = front ? -twist : twist;
  c.save();
  c.globalAlpha *= fade * (lite ? .63 : 1);
  if (!front) {
    if (fine) light(c,img,3,0,-6,388,275,.91);
    const radius = 146+108*opening+33*t;
    wheel(c,img,0,-43,radius,1,-.64+t*1.82,.97-.17*bloom);
    if (fine) {
      wheel(c,img,0,61,396*x/.68,.45,-t*2,.82);
      const orbitRadius = 176+151*opening + 29*t;
      orbit(c,img,t,-1,orbitRadius,opening);
      orbit(c,img,t,1,orbitRadius,opening);
    }
    for (let i=0;i<2;i++) descent(c,img,t,i,lite);
    // The inner petals uncurl a beat after the outer whorl.
    const core = .2 + bloom*.49;
    c.save();
    c.translate(0,base);
    if (fine) c.transform(1,shear*.38,shear,1,0,0);
    c.drawImage(img,28,42,952,294, -544*x,-309*y,1088*x,336*y);
    if (fine) {
      c.rotate(-twist);
      c.drawImage(img,140,385,728,294, -416*core,-317*y,832*core,336*y);
    }
    c.restore();
  } else {
    const core = .23 + bloom*.47;
    const depth = y*.62;
    c.save();
    c.translate(0,base);
    if (fine) {
      c.save();
      c.rotate(twist);
      c.drawImage(img,168,728,672,224, -384*core,-216*depth,768*core,256*depth);
      c.restore();
    }
    if (fine) c.transform(1,shear*.38,shear,1,0,0);
    c.drawImage(img,42,1106,924,392, -528*x,-205*nearY,1056*x,448*nearY);
    c.restore();
    for (let i=2;i<4;i++) descent(c,img,t,i,lite);
  }
  if (fine) {
    c.globalCompositeOperation = "lighter";
    for (let i=front ? 14 : 0; i<(front ? 24 : 14); i+=2) {
      const glint = .3 + .7*sin(11*t + i*2.4)**6;
      const dx = tips[i]*x, dy = tips[i+1]*(front ? nearY : y);
      light(c,img,1+i%4/2,dx+shear*dy,base+dy+.38*shear*dx,28*glint,32*glint,.62);
    }
    if (front) {
      light(c,img,1,0,base,235,46,.16+.31*pulse);
      light(c,img,0,0,base+18,229,52,.24);
      const count = min(31, Math.round(25*detail));
      for (let i=0;i<count;i++) {
        const q = (i*.618034+t*(.57+.14*sin(i)))%1;
        const px = sin(i*43.21)*(162+205*q)+17*sin(q*7+i);
        const py = 120+66*cos(i*16)-352*q;
        const f = sin(PI*q)*(.38+.62*sin(14*t+i*13)**2);
        light(c,img,1+i%2,px,py,10*f,14*f,.95);
      }
    }
  }
  c.restore();
}
