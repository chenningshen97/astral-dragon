import { hasShower } from "./wild.js";
import { drawLife } from "./lifeArt.js";
import { glint } from "./actors.js";

const TAU = Math.PI * 2;
const trailColors = ["#94afff", "#ffba78", "#8cf2ff"];
const haloes = ["#c79bffcc", "#ffdb4890", "#67efff80"];

// Orbit lines lie behind world objects and never cross the combat telegraphs.
// Only the head, a tapered ribbon and its lingering sparks need to be drawn.
export function drawShower(view,t,game) {
  const s = game.s;
  if (!s.life?.wild || game.trial || game.evoTrial || game.arena || !hasShower(s)) return;
  const c = view.c, lite = view.vfx.lite || !view.preset.weather;
  const n = lite ? 4 : Math.min(17, 6 + Math.floor(view.w / 130));
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i=0;i<n;i++) {
    const clock = t * (.29 + .035 * (i % 4)) + i * .618;
    const u = lite ? .65 : (clock % 1) * 2;
    if (u >= 1) continue;
    const seed = lite ? i : Math.floor(clock) * 3.241 + i;
    const depth = .68 + .17 * (i % 4);
    const x = view.x + (.19 + (seed * .318) % 1) * view.w - u * view.w * .54;
    const y = view.y + (seed * .263 % .52) * view.h + u * view.w * .30;
    const opacity = lite ? .32 : Math.sin(Math.PI * u) * .8;
    const length = depth * (lite ? 42 : 163);
    const j = i % 3;
    c.save();
    c.translate(x,y);
    c.rotate(-.507);
    c.globalAlpha = opacity * .48;
    c.fillStyle = trailColors[j];
    c.beginPath();
    c.moveTo(-4,0);
    c.lineTo(3,-3.8*depth);
    c.lineTo(length,0);
    c.lineTo(3,2.4*depth);
    c.fill();
    c.globalAlpha = opacity;
    c.fillStyle = "#fff5da";
    c.beginPath();
    c.moveTo(0,-1.26*depth);
    c.lineTo(.85*length,0);
    c.lineTo(0,1.26*depth);
    c.fill();
    glint(c,0,0,depth * 10,.54);
    if (!lite) {
      view.localGlow(0,0,19*depth,haloes[j]);
      for (let k=1;k<=4;k++) {
        const tail = (k * .227 + u * 1.12) % 1;
        c.globalAlpha = opacity * (1-tail);
        glint(c,length*tail,Math.sin(i + k*1.7)*8,depth*4,t*.25+i);
      }
    }
    c.restore();
  }
  c.restore();
}

function friend(view, o, t, game, lite) {
  const c = view.c, cat = o.wild === "cat" || o.wild === "cat2";
  const dx = game.p.x - o.x, dy = game.p.y - o.y;
  const close = dx * dx + dy * dy < 155 * 155;
  const phase = t * 2.9 + (cat ? 0 : 1.3);
  const paw = !lite && close ? Math.max(0,Math.cos(phase)) ** 6 : 0;
  const bounce = !lite && close ? Math.sin(phase*2) * .36 : 0;
  const scale = lite ? 1 : 1 + Math.sin(phase) * .016 + bounce * .05;
  const x = o.x + (lite ? 0 : Math.sin(t*1.9)*2.3);
  const y = o.y - paw*6;
  view.circle(o.x,o.y,21-paw*4,"#36194152","",0,5);
  c.save();
  c.translate(x,y);
  c.rotate(lite ? 0 : .018*Math.sin(phase) - .035*paw);
  c.scale(1/scale,scale);
  drawLife(c,cat?"cat":"fox",0,0,o.size,dx<0);
  c.restore();
  if (lite) return;
  const j = cat ? 2 : 1;
  for (let k=0;k<2;k++) {
    const u = (t*.35+k*.5)%1;
    const x0=x+(k===0?1:-1)*(33+Math.sin(u*TAU)*4), y0=y-7-52*u;
    const r=Math.sin(Math.PI*u);
    view.glow(x0,y0,11*r,haloes[j]);
    glint(c,x0,y0,5*r,t*.6);
  }
}

// A floating armillary sphere marks the wishing point. Fallen shards echo
// its palette but sit directly above the ground and have no meridian.
export function drawWild(view,o,t,game) {
  const c = view.c, lite = view.vfx.lite || !view.preset.weather;
  if (o.wild !== "star" && !o.wild.startsWith("gem"))
    return friend(view,o,t,game,lite);
  const shrine = o.wild === "star", x = o.x, y = o.y;
  const r = shrine ? 35 : 22, bob = lite ? 0 : Math.sin(t*2.6+x)*3.4;
  const centre = y-r-10+bob;
  const j = shrine ? 1 : Number(o.wild[3]);
  view.circle(x,y,r+6,"#20113873",trailColors[j],1.5,r*.29);
  view.circle(x,y,r-2,"#61377544","#fff2bc",1,r*.21);
  view.glow(x,centre,1.9*r,haloes[j]);
  c.save();
  c.translate(x,centre);
  if (shrine) {
    c.rotate(-.5);
    view.circle(0,0,r,null,"#f9c679",2.4);
    view.circle(0,0,r-4,null,"#fff6d9",1);
    view.circle(0,0,13,null,"#fff2b1",1.5,r);
    const ang = lite ? -.4 : t*.72;
    const px = r*Math.cos(ang), py = r*Math.sin(ang);
    view.circle(px,py,4.7,"#fff7eb","#c2774d",1.3);
    glint(c,px,py,10,0,.7);
    c.rotate(.5);
  }
  drawLife(c,"crystal",0,23,shrine ? 50 : 46);
  if (!lite) {
    glint(c,7,-10,6+3*Math.cos(t*3),.46,.76);
    for (let i=0;i<5;i++) {
      const u=(t*.36+i*.2)%1;
      const a=i*2.4+t*.47;
      glint(c,Math.sin(a)*(r+3),r*(.93-1.9*u),Math.sin(u*Math.PI)*6,a,.38);
    }
  }
  c.restore();
}
