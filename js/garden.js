import { glint } from "./actors.js";

// Fixed world anchors, independent of camera, quest flags and save data.
// Two wing halves pivot in perspective, turn edge-on, then catch the light.
const flights = [
  [
    [486, 576],
    [602, 673],
    [922, 332],
    [1096, 588],
    [773, 723],
    [892, 564],
  ],
  [
    [256, 425],
    [450, 644],
    [658, 322],
    [853, 445],
    [645, 763],
    [1193, 528],
  ],
  [],
  [
    [346, 385],
    [238, 586],
    [596, 296],
  ],
];
let wing, petals;
export function bakeGarden() {
  if (wing) return;
  bakeLandmarks();
  wing = new Path2D(
    "M0 1C4-10 16-14 19-12Q19-1 11 1C21 4 12 16 7 10Q4 12 0 1Z",
  );
  petals = new Path2D("M-6 -1Q-5-3-1-3Q3-3 6-1L4 0L6 1Q3 3 0 3Q-4 3-6-1Z");
}

function butterfly(c, x, y, t, blue) {
  const s = Math.sin(t * 14.6),
    v = Math.sin(t * 1.11);
  c.save();
  c.translate(x, y - 5 * v);
  c.rotate(Math.sin(t * 0.68) * 1.53);
  c.scale(0.71, 0.71);
  c.lineWidth = 1;
  for (let side = -1; side < 2; side += 2) {
    c.save();
    const open = 0.16 + 0.83 * (1 + Math.cos(s * 1.36 + 1.03)) * 0.5;
    c.transform(side * open, -0.09 * s, 0.04 * side, 0.91, 0, 0);
    c.fillStyle = blue ? "#72fff4" : "#fde0ff";
    c.strokeStyle = blue ? "#528aff" : "#965ebe";
    c.fill(wing);
    c.stroke(wing);
    c.fillStyle = blue ? "#4470d3" : "#ca87df";
    c.beginPath();
    c.moveTo(1, 2);
    c.quadraticCurveTo(4, -6, 15, -10);
    c.quadraticCurveTo(13, -2, 1, 2);
    c.fill();
    c.fillStyle = "#fffabc";
    c.beginPath();
    c.arc(11, -5, 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.strokeStyle = "#6f4775";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(0, -3);
  c.lineTo(0, 5);
  c.stroke();
  c.restore();
}
const tau = 2 * Math.PI;
export function garden(view, z, t, climate) {
  if (!wing || view.vfx.lite || !view.preset.weather) return;
  const c = view.c;
  c.save();
  const row = climate && (climate.night || climate.weather === "rain" ||
    climate.weather === "snow" || climate.weather === "storm") ? null : flights[z];
  for (let i = 0; row && i < row.length; i++) {
    const a = t + i * 9.37;
    const x = row[i][0] + 54 * Math.sin(a * 0.79) + 17 * Math.cos(a * 1.55);
    const y = row[i][1] + 39 * Math.cos(a * 1.19) + 6 * Math.sin(a * 2.3);
    if (view.inView(x, y, 40)) butterfly(c, x, y, a, z === 1);
  }
  if (z === 0) {
    // Sunlight chases the brass seams of the plaza's eight-pointed star.
    for (let i = 0; i < 8; i++) {
      const u = (i * 0.375 + t * 0.184) % 1;
      if (u > 0.28) continue;
      const k = u / 0.28,
        a = (i * Math.PI) / 4;
      const radius = (0.18 + 0.82 * k) * (i % 2 ? 0.71 : 1);
      glint(
        c,
        758 + 213 * radius * Math.cos(a),
        470 + 166 * radius * Math.sin(a),
        15 * Math.sin(k * Math.PI),
        a,
        0.28,
      );
    }
  } else if (z === 1 || z === 2) {
    const x = z === 1 ? 790 : 766,
      y = z === 1 ? 159 : 112;
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const k = (i / 3 + 0.32 * t) % 1;
      c.globalAlpha = 0.59 * Math.sin(k * Math.PI);
      c.strokeStyle = z === 1 ? "#59eafa" : "#ffc766";
      c.lineWidth = 1.55 * (1 - k) + 0.45;
      c.beginPath();
      c.ellipse(x, y + 39, 38 + 56 * k, 8 + 14 * k, 0, 0, tau);
      c.stroke();
      glint(
        c,
        x + Math.cos(t * 1.3 + i * 2) * 57,
        y + 30 - 92 * k,
        9,
        t * 0.83,
      );
    }
  } else if (z === 3) {
    // The tide follows the sandy coves, with interrupted foam below the pier.
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.26 + i * 0.25) % 1;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.46;
      c.strokeStyle = "#e1ffff";
      c.lineWidth = 0.8 + 2 * (1 - k);
      const d = 24 * (1 - k) + 5 * Math.sin(t * 1.84 + i);
      c.beginPath();
      c.moveTo(362 + d, 974);
      c.quadraticCurveTo(490 + d, 845, 636 + d, 783);
      c.quadraticCurveTo(850 + d, 700, 844 + d, 627);
      c.moveTo(906 + d, 398);
      c.quadraticCurveTo(946 + d, 312, 1094 + d, 261);
      c.stroke();
    }
  }
  c.restore();
}
export function windPetal(c, x, y, t, i) {
  if (!petals) return;
  const a = i * 3.6 + t * 1.55;
  c.save();
  c.translate(x + 14 * Math.sin(a), y + 6 * Math.sin(0.72 * a));
  c.rotate(a * 0.8);
  c.scale(1, 0.16 + 0.84 * Math.abs(Math.cos(a * 1.24)));
  c.fillStyle = i % 2 ? "#ffbee6" : "#daa7ff";
  c.fill(petals);
  c.lineWidth = 0.75;
  c.strokeStyle = "#fff4f7";
  c.stroke(petals);
  c.restore();
}

// Landmarks are painted at 3x only during preload. Local coordinates end at
// the base of each object, just like the existing town sprite anchors.
const landmarks = [];
const widths = [96, 96, 100, 192, 112];
const heights = [81, 72, 86, 129, 77];
const outline = "#3d2b50";

function path(c, d, fill, edge = outline, width = 1.65) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(p);
  }
}
function circle(c, x, y, r, fill, edge, h=r) {
  c.beginPath();
  c.ellipse(x,y,r,h,0,0,tau);
  c.fillStyle=fill;
  c.fill();
  if (edge) {
    c.lineWidth=1;
    c.strokeStyle=edge;
    c.stroke();
  }
}
function gradient(c, x1, y1, x2, y2, ...colors) {
  const g = c.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function metal(c,w) {
  return gradient(c,-w,-9,w,-5,
    "#be7e5b","#f8ce7d","#fff7c8","#e4ab64","#9e4c39","#fac56e","#fff1ad");
}
function jewel(c,x,y,w,h,fill) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  path(c,"M0 -1L1 0L0 1L-1 0Z", fill, "#ffeb9d", .19);
  path(c,"M0 -1L0 0L-1 0Z","#fff5deaa",null);
  path(c,"M1 0L0 .99L0 -.16Z","#38065d8a",null);
  c.restore();
}

// A miniature version of the turquoise-tiled roofs on the square. A glowing
// doorway in place of the normal window gives the player a clear entrance.
function cottage(c) {
  const gold=metal(c,29);
  const tiles=gradient(c,-24,-48,14,-19,"#729bd0","#275486","#132960","#1f6e99");
  const door=gradient(c,0,-40,0,-5,"#713952","#cc7959","#ffbd68","#ffffcc");
  const wall=gradient(c,-28,-35,11,-12,"#94624d","#fada96","#de9070");
  path(c,"M-31 -10Q-32 -14 -26 -16L22 -17Q33 -16 33 -10L31 -4Q3 2 -31 -5Z",gold);
  path(c,"M-24 -7V-31L-2 -63L24 -34L23 -8Q4 -4 -24 -7Z",wall);
  path(c,"M-20 -9V-32L0 -53L19 -31L18 -8 M-23 -20L-14 -12 M22 -20L14 -12",null,"#946046",3.2);
  path(c,"M-13 -6V-26Q-12 -34 0 -39Q13 -33 13 -26V-6Z",door,outline,3.4);
  path(c,"M-13 -8V-26Q-12 -34 0 -39Q13 -33 13 -26V-7",null,gold,1.6);
  path(c,"M0 -37V-7M-12 -20H12M-12 -25Q-3 -25 0 -33Q4 -25 12 -25",null,"#90445b",1.2);
  path(c,"M-1 -68Q-16 -43 -35 -37L-25 -29Q-10 -34 0 -52Q8 -34 24 -29L35 -37Q15 -45 -1 -68Z",tiles);
  path(c,"M-31 -37Q-10 -45 0 -65Q9 -45 32 -37",null,"#9adadc",2.1);
  path(c,"M-38 -39Q-28 -29 -1 -61Q22 -34 36 -39Q23 -22 0 -53Q-19 -24 -38 -35Z",gold);
  path(c,"M-16 -4L-15 -9L15 -9L18 -4Z",gold,"#924b4e",1);
  jewel(c,0,-49,5,7,"#8066d8");
  for (const side of [-1,1]) {
    c.save(); c.scale(side,1);
    path(c,"M24 -12Q26 -24 37 -19Q37 -12 29 -12L42 -9L28 -6L14 -9Q8 -16 19 -22Z","#469a82");
    for (let j=0; j<11; j++) {
      const x=25+Math.cos(j*2.4)*j*1.06,y=-15+Math.sin(j*2.4)*j*.54;
      circle(c,x,y,2.65,"#ad588e");
      circle(c,x-1,y-1,2.13,j%2 ? "#ffe1d3" : "#dbadff");
    }
    c.restore();
  }
  glint(c,0,-64,11,0,.6);
}

function parasol(c) {
  const gold=metal(c,39);
  const silk=gradient(c,0,-72,-9,-43,"#ffeab4","#fc979f","#dc5686","#a63167");
  const handle="M0 -74V-14Q0 -5 -8 -6Q-14 -7 -12 -13";
  path(c,handle,null,outline,6);
  path(c,handle,null,gold,3.6);
  for (const x of [-26,9,32]) {
    c.save();
    c.translate(x,x===9 ? 1 : x>0 ? -2 : -5);
    path(c,"M0 -44V-29",null,outline,2.6);
    path(c,"M0 -44V-29",null,"#ffe7a3",1.4);
    circle(c,0,-19,2.2,"#9e4579", outline);
    path(c,"M-7 -21Q-4 -23 -5 -26Q-4 -31 0 -32Q5 -32 5 -24L7 -21Q0 -17 -7 -21Z",metal(c,5),outline,1.1);
    path(c,"M-4 -24Q0 -22 5 -24",null,"#945370",1.1);
    c.restore();
  }
  path(c,"M-40 -39Q-37 -61 0 -70Q31 -62 40 -39Q0 -32 -40 -39Z","#792f55");
  const rim="M-40 -39Q-34 -66 0 -71Q34 -66 40 -39Q30 -44 22 -37Q11 -41 0 -35Q-8 -42 -21 -37Q-31 -44 -40 -39Z";
  path(c,rim,silk,outline,2);
  path(c,"M-21 -37Q-17 -62 0 -71Q-2 -58 0 -35Q-8 -42 -21 -37ZM22 -37Q16 -60 0 -71Q28 -66 40 -39Q30 -44 22 -37Z",
    gradient(c,-4,-68,3,-39,"#ffdfc9","#ffc4a5","#e97183"),"#fff7c8",1);
  path(c,"M-38 -44Q-31 -49 -20 -43Q-11 -47 0 -41Q9 -46 21 -43Q31 -49 38 -44",null,"#ffe9ad",1.2);
  path(c,"M-38 -39Q-34 -66 0 -71Q34 -66 40 -39M0 -71V-36M-21 -37Q-17 -62 0 -71Q16 -60 22 -37",null,gold,1.25);
  jewel(c,0,-72,4,6,"#ce4483");
  glint(c,-13,-53,6,.3);
}

function grove(c) {
  const light=gradient(c,-4,-31,4,-2,"#218db9","#cefff6","#4f77b6");
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    path(c,"M0 -4C2 -28 22 -46 31 -43Q22 -39 22 -21Q33 -30 41 -25Q39 -13 24 -9L30 -6Q15 -2 0 -4Z",
      gradient(c,8,-4,24,-36,"#113f69","#13a18c","#7deb9f"),"#1b3968");
    path(c,"M2 -7Q16 -8 27 -37M11 -10Q33 -17 39 -25",null,"#8cf5bf",1.4);
    c.restore();
  }
  for (const [x,y,s] of [[-27,-5,.58],[24,-5,.8],[32,-2,.4]]) {
    c.save(); c.translate(x,y); c.scale(s,s);
    path(c,"M-8 0Q4 -14 -4 -32H8Q6 -21 12 -6L18 1Z",light,"#5addeb");
    path(c,"M-26 -28Q-26 -53 0 -54Q24 -51 23 -28Q10 -18 -26 -28Z",
      gradient(c,-3,-55,3,-25,"#d9fffd","#33edea","#4087d6","#123289"),"#91eaff");
    circle(c,-1,-27,24,"#a9ffff","#dbfff7",4);
    c.fillStyle="#50c2ea";
    for (let k=-5; k<6; ++k) circle(c,k*4,-27,1,"#4ca9d7",null,2.4);
    circle(c,-9,-46,5,"#f8fcffb3",null,3);
    circle(c,-17,-41,2,"#efffdb");
    circle(c,14,-37,3.3,"#9cf4ff");
    c.restore();
  }
  const glass=gradient(c,0,-60,0,-4,"#abf5ef","#27628f","#088d89","#7de9ca");
  path(c,"M-10 -54H10L9 -42C35 -27 19 -2 8 -3H-8C-19 -2 -35 -27 -9 -42Z",glass);
  path(c,"M-17 -22Q-6 -26 0 -22Q8 -20 18 -28Q20 -11 6 -7H-7Q-17 -9 -17 -22Z",
    gradient(c,0,-23,2,-8,"#89e8aa","#25cecd"),"#dcffcc",1.5);
  path(c,"M-8 -38Q-21 -27 -14 -18M11 -35Q19 -30 17 -25",null,"#f5fffa",2.2);
  path(c,"M-8 -56L-9 -63L8 -64L7 -53Z","#a76b4e");
  path(c,"M-12 -57H12V-51H-12Z",metal(c,12));
  path(c,"M-9 -45L10 -48M-8 -49L12 -44",null,"#e3ad68",2.1);
  jewel(c,10,-40,3,6,"#f59567");
  glint(c,-2,-29,11,1.5,1.2);
  glint(c,9,-17,5,.3,.9);
  glint(c,-9,-15,3,.3,.8);
  for (let i=0; i<18; ++i)
    circle(c,Math.sin(i*2.4)*32, -5+Math.cos(i*2.4)*4, i%2 ? 1.3 : 2.6,
      i%3 ? "#61dde9" : "#feeca4");
}

function mirror(c) {
  const gold=metal(c,20);
  path(c,"M-12 -23L-23 -14L-38 -37L-22 -33L-26 -52L-12 -46L0 -71L16 -39L28 -52L24 -32L38 -36L22 -12Z",
    gradient(c,-39,-47,10,-6,"#c7ceff","#653b9d","#a387d1"),outline);
  path(c,"M-36 -35L-19 -17L-17 -28M36 -35L19 -17L17 -23M-24 -48L-17 -29M26 -48L16 -26",null,"#f2c2fd",1);
  const oval="M0 -77Q36 -48 0 -12Q-36 -48 0 -77Z";
  path(c,oval,null,outline,7);
  path(c,oval,gradient(c,-8,-67,12,-26,"#27075a","#aa90ed","#4b278f","#99e5ff"),gold,4.4);
  path(c,oval,null,"#fff7d3",.8);
  path(c,"M0 -71C-21 -48 18 -40 0 -21C24 -45 -16 -44 0 -71Z","#b7e9ffa0",null);
  path(c,"M-18 -52Q-23 -39 -9 -25M-17 -42L-12 -49M18 -50Q21 -42 10 -23",null,"#fae3b9",2);
  jewel(c,0,-44,7.5,12,"#813dcb");
  jewel(c,0,-11,5,8,"#ddafff");
  glint(c,0,-68,8,.5);
}

function ship(c) {
  const gold=gradient(c,-80,-28,72,-13,"#88ffff","#fcf8c2","#9bdbfb","#ffde97","#aaffff");
  const hull=gradient(c,0,-34,0,-4,"#513066","#183568","#3275a1","#33cbce");
  const hullStroke="#a4fcff";
  const sail=gradient(c,-10,-89,10,-38,"#cdfaff","#55adaa","#376db0","#7257a0");
  const cloth=gradient(c,-24,0,26,19,"#194c7a","#4799af","#8dcad7","#3277a5","#314984","#6f4f9e");
  // Stays, three masts, two pennants and a torn flying jib.
  path(c,"M-66 -28L-45 -82L-5 -109L41 -77L68 -32M-45 -82L-12 -44L-5 -109L32 -43L41 -77L77 -34",null,"#bcf6f7b8",.8);
  path(c,"M-5 -24V-114M-45 -23V-85M41 -26V-80",null,"#192957",3.2);
  path(c,"M-4 -24V-114M-44 -23V-85M42 -26V-80",null,gold,1.6);
  path(c,"M-5 -112Q-21 -124 -43 -111L-36 -110L-45 -103Q-25 -112 -5 -103Z","#558dec",gold,.8);
  path(c,"M41 -78Q55 -85 72 -76L65 -75L70 -71L42 -72Z","#5e72c9",gold,.9);
  path(c,"M46 -69Q59 -43 76 -36L58 -38L57 -33L44 -39Z",sail,hullStroke,1);
  // Four overlapping, billowed cloth panels.
  for (const [x,y,s] of [[-45,-79,.59],[35,-73,.57],[-7,-70,1],[-6,-100,.72]]) {
    c.save();
    c.translate(x,y); c.scale(s,s);
    path(c,"M-27 -1Q-2 4 28 -1Q38 16 22 36L8 31L6 35L4 31L0 31L-3 33L-11 31L-23 36Q-12 16 -27 -1Z",cloth,hullStroke,1.45);
    path(c,"M-23 1Q-7 14 -19 33L-9 29Q-2 12 -15 3Z","#cfffff58",null);
    path(c,"M24 1Q35 16 21 33M-23 4Q-12 17 -21 32",null,"#e2ffffa3",.9);
    path(c,"M-34 -2Q-3 2 34 -2",null,"#344370",4);
    path(c,"M-34 -2Q-3 2 34 -2",null,gold,2);
    glint(c,7,16,12,Math.PI*.5);
    c.restore();
  }
  // Lantern-lit forecastle with a curving gold figurehead.
  path(c,"M-60 -33V-45L-50 -57L-39 -46V-29Z",hull,hullStroke,1);
  for (let j=0; j<3; j++) circle(c,-56+j*6,-38,1.7,"#fff6ba",null,3.7);
  path(c,"M-74 -39L-50 -33L-42 -27L21 -24L38 -30L58 -31Q58 -40 71 -45L83 -40L74 -36L67 -20L39 -6Q-3 2 -47 -8Q-72 -14 -74 -39Z",hull,hullStroke,1.8);
  path(c,"M-73 -35Q-12 -6 67 -33M-66 -21Q0 -4 63 -23",null,gold,1.4);
  for (let j=0; j<12; j++) {
    const x=j*9-51;
    circle(c,x,-18-.0022*x*x,2.55,"#3c3472",gold);
    circle(c,x,-18-.0022*x*x,1.45,j%2?"#ffda75":"#fffce2");
  }
  path(c,"M36 -23L56 -29L50 -18L45 -18L47 -22L39 -19L26 -9M-68 -17L-47 -9L22 -7L51 -13",null,"#abfffc",1.25);
  glint(c,71,-41,7,.6,.3);
}

function bakeLandmarks() {
  const painters=[parasol, grove, mirror, ship, cottage];
  for (let i=0; i<painters.length; ++i) {
    const cv=document.createElement("canvas");
    cv.width=widths[i]*3;
    cv.height=heights[i]*3;
    const c=cv.getContext("2d");
    c.scale(3,3);
    c.translate(widths[i]*.5, heights[i]);
    c.lineCap=c.lineJoin="round";
    painters[i](c);
    landmarks.push(cv);
  }
}

export const SHIP_LIFT = 83;

export function drawLandmark(view, o, time, climate) {
  const k=o.sprite===-8 ? 4 : o.id.charCodeAt(4)-48;
  const sprite=landmarks[k];
  if (!sprite) return;
  const c=view.c, w=widths[k], h=heights[k];
  const t=view.vfx.lite || !view.preset.weather ? 0 : time;
  const anchor=k===4 || k===1;
  const bob=anchor ? 0 : 3*Math.sin(t*2.8+k);
  c.save();
  c.translate(o.x,o.y);
  view.circle(0,-3,k===3 ? 19 : .31*w,"#3218474a","",0,7);
  if (k===3) {
    // The quay holds the point of interaction, the keel floats beside it.
    view.localGlow(0,-14,36,"#67efff80");
    view.circle(0,-3,17,"#215e7c99","#7ff6ff",1.5,6);
    c.save();
    c.translate(0,-19+bob);
    c.rotate(Math.PI*.25);
    c.fillStyle="#15719a";
    c.strokeStyle="#ffefab";
    c.lineWidth=1.7;
    c.fillRect(-7,-7,14,14);
    c.strokeRect(-7,-7,14,14);
    c.restore();
    glint(c,0,-19+bob,7,Math.PI*.5,.4);
    for(let i=1;i<4;i++) glint(c,Math.sin(t+i)*5,-22-i*14,3.5,t*.4,.35);
    c.translate(0,-SHIP_LIFT);
    for (let i=0;i<3;i++) {
      const u=(t*.38+i/3)%1;
      view.circle(0,0,37+45*u,null,"#94fffd9a",(1-u)*2.3,5+u*14);
    }
  }
  c.translate(0,bob);
  if (k===0) c.rotate(Math.sin(t*2.8)*.09);
  if (k===3) c.rotate(Math.sin(t*1.73)*.023);
  view.localGlow(0,-h*.44,h*.88,k===4 || k===0 ? "#ffea8ea8" : "#67efff80");
  c.drawImage(sprite,-w/2,-h,w,h);
  if (k===4 && climate?.night) view.localGlow(0,-18,32,"#ffdb4890");
  if (t) {
    if (k===4) {
      glint(c,0,-48,4+Math.sin(t*2)*2,t*.41,.6);
    } else {
      c.globalCompositeOperation="lighter";
      for (let j=0; j<8; j++) {
        const u=(j*.372+t*.32)%1;
        const x=.41*w*Math.sin(t*.58+j*2.55),y=-h*u;
        c.globalAlpha=Math.sin(u*Math.PI)*.82;
        if (j%3) view.circle(x,y,1.5,k===0?"#ffe4be":"#b9faff");
        else glint(c,x,y,5.5,t*.5+j,.2);
      }
    }
  }
  c.restore();
}
