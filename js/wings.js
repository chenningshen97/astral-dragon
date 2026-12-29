import { auroraPlumes, bakeAurora, paintAurora } from "./aurora.js";

// Wing coordinates are relative to the shoulder in world pixels. Each side has a
// humerus, a wrist and a fan of independently projected flight feathers. The
// proximal wing in the painted atlas stays in place under the new outer span.
const palettes = [
  null,
  ["#49326b", "#8860c2", "#c8a0f4", "#f8e8ff"],
  ["#4f286b", "#954ccc", "#d396ff", "#fff0cb"],
  ["#344d93", "#708cd6", "#bdf5ff", "#fbffff"],
  ["#472865", "#9b59bb", "#ffce85", "#fff4d7"],
];
const materials = [];
let starMembrane = null;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const feathers = [
  // length beyond wrist, elevation, breadth, socket along upper wing
  [79, 0.74, 23, 1],
  [74, 0.52, 24, 0.98],
  [72, 0.3, 24, 0.92],
  [66, 0.08, 23, 0.86],
  [61, -0.15, 21, 0.73],
  [52, -0.39, 18, 0.59],
  [42, -0.67, 16, 0.45],
  [56, 0.67, 18, 0.48],
  [51, 0.41, 18, 0.43],
  [48, 0.15, 17, 0.35],
  [40, -0.12, 16, 0.26],
];
const fan = [
  [86, 0.55],
  [74, 0.19],
  [62, -0.16],
  [49, -0.48],
  [30, -0.77],
];
const sizes = [0, 0.69, 0.82, 0.88, 0.94, 1];

// Pre-bake the iridescent vanes, shadow edges, quills and mineral flecks once.
// Reuse the artist's nebula colours as surface detail, never as a rigid wing pair.
function makeVane(stage, n, art) {
  const cv = document.createElement("canvas");
  cv.width = 320;
  cv.height = 120;
  const c = cv.getContext("2d");
  const [dark, mid, light, rim] = palettes[stage];
  c.scale(3, 3);
  c.translate(3, 20);
  c.beginPath();
  c.moveTo(-1, 0);
  c.bezierCurveTo(24, -19, 68, 10, 100, -6);
  c.quadraticCurveTo(86, 8, 66, 11);
  c.lineTo(71, 8);
  c.quadraticCurveTo(54, 16, 40, 15);
  c.lineTo(44, 12);
  c.quadraticCurveTo(12, 17, -1, 0);
  c.closePath();
  c.strokeStyle = dark;
  c.lineWidth = 2.3;
  c.stroke();
  c.clip();
  const dye = c.createLinearGradient(0, 9, 94, -14);
  dye.addColorStop(0, dark);
  dye.addColorStop(0.33, mid);
  dye.addColorStop(0.71, stage === 5 ? dark : light);
  dye.addColorStop(1, rim);
  c.fillStyle = dye;
  c.fillRect(-3, -20, 107, 40);
  if (art?.width) {
    c.save();
    c.globalAlpha = 0.93;
    c.translate(42, 1);
    c.rotate(0.63);
    c.drawImage(
      art,
      n % 2 ? 40 : 66,
      106 + n * 11,
      370,
      324,
      -61,
      -49,
      124,
      102,
    );
    c.restore();
  }
  const gloss = c.createLinearGradient(0, -10, 0, 16);
  gloss.addColorStop(0, rim);
  gloss.addColorStop(0.28, light + "4d");
  gloss.addColorStop(0.52, "#fffaff30");
  gloss.addColorStop(0.56, dark + "68");
  gloss.addColorStop(1, mid + "40");
  c.fillStyle = gloss;
  c.fillRect(-2, -18, 104, 38);
  c.lineWidth = 0.6;
  for (let k = 0; k < 15; k++) {
    const x = 7 + k * 5.6;
    c.strokeStyle = k % 4 ? light + "59" : rim + "8e";
    c.beginPath();
    c.moveTo(x, 3);
    c.lineTo(x + 13, 17);
    c.stroke();
    c.fillStyle = rim;
    c.beginPath();
    c.arc(
      x,
      Math.sin(37 * k + 11 * n) * 8 + 2,
      k % 3 ? 0.28 : 0.75,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.strokeStyle = rim + "ce";
  c.lineWidth = 0.86;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(28, -9, 59, 13, 100, -6);
  c.stroke();
  c.beginPath();
  c.moveTo(2, -2);
  c.bezierCurveTo(24, -18, 68, 11, 100, -6);
  c.stroke();
  return cv;
}

// The first two forms use a scalloped membrane spanning articulated finger bones.
// Affine basis: wrist, outer fingertip, adjacent fingertip.
function makeWeb(stage) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 192;
  const c = cv.getContext("2d");
  const [dark, mid, light, rim] = palettes[stage];
  c.scale(192, 192);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1, 0);
  c.quadraticCurveTo(0.36, 0.35, 0, 1);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, 0.5, 0.5);
  g.addColorStop(0, dark);
  g.addColorStop(0.38, mid);
  g.addColorStop(0.78, light);
  g.addColorStop(1, rim);
  c.fillStyle = g;
  c.fillRect(0, 0, 1, 1);
  c.fillStyle = stage === 1 ? "#ffffff23" : "#ffffff47";
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0.15, 0.83);
  c.lineTo(0.49, 0.5);
  c.fill();
  for (let i = 1; i < 58; i++) {
    c.fillStyle = i % 3 ? light : rim;
    c.beginPath();
    c.arc(
      (i * 0.382) % 1,
      (i * 0.723) % 1,
      0.005 * (1 + (i % 3)),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  return cv;
}

function makeStarMembrane() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 192;
  const c = cv.getContext("2d");
  c.scale(192, 192);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1, 0);
  c.quadraticCurveTo(0.36, 0.35, 0, 1);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, 0.72, 0.72);
  g.addColorStop(0, "rgba(186, 126, 255, 0.32)");
  g.addColorStop(0.55, "rgba(128, 92, 232, 0.16)");
  g.addColorStop(1, "rgba(255, 224, 140, 0.36)");
  c.fillStyle = g;
  c.fillRect(0, 0, 1, 1);
  for (let i = 1; i < 42; i++) {
    c.fillStyle = i % 3 === 0 ? "#ffeaa8" : "#eef2ff";
    c.beginPath();
    c.arc((i * 0.418) % 0.88, (i * 0.691) % 0.88, 0.006 + (i % 3) * 0.004, 0, Math.PI * 2);
    c.fill();
  }
  return cv;
}

// Costume fans use the same shoulder, bank, foreshortening and lag as the
// dragon's wings. Each shaft carries a different cut of enamel or ice.
const cuts = [null, {
  colors:["#682146","#e94865","#ffb078","#fff4c5"],
  fan:[[85,.88,43,1],[77,.61,42,.96],[74,.28,47,.92],[63,.03,36,.81],
    [65,-.33,46,.78],[77,-.64,30,.67],[36,-.91,23,.52],
    [50,.79,27,.55],[43,.48,30,.45],[46,.05,29,.38],[36,-.47,25,.31]],
}, {
  colors:["#17265d","#265bc7","#40dedc","#dbfeff"],
  fan:[[92,.71,25,1],[74,.49,35,.97],[83,.28,28,.9],[65,.04,36,.8],
    [70,-.16,25,.74],[50,-.42,26,.64],[51,-.78,20,.48],
    [65,.65,22,.52],[54,.41,30,.43],[48,.08,20,.38],[37,-.24,21,.28]],
}, {
  colors:["#630f38","#bb122a","#ff7033","#fff08f"],
  fan:[[92,.73,29,1],[76,.53,37,.98],[83,.29,39,.92],[69,.03,34,.85],
    [55,-.19,33,.72],[68,-.45,24,.62],[62,-.83,18,.52],
    [59,.63,35,.54],[49,.39,33,.43],[47,.11,36,.35],[42,-.22,28,.29]],
}, {
  colors:["#0e3751","#0e8577","#87e8cc","#fff7c5"],
  fan:[[88,.84,28,1],[86,.57,33,.98],[78,.34,35,.93],[76,.10,31,.86],
    [61,-.15,29,.74],[56,-.43,25,.62],[43,-.76,21,.5],
    [67,.72,29,.48],[56,.43,29,.42],[53,.15,27,.4],[39,-.24,28,.32]],
}];

// Waterglass primaries, faceted at bake time. One vane per articulated rib.
cuts.push({
  colors:["#24245a","#4a60c8","#82edf5","#fff4c7"],
  fan:[[101,.83,29,1],[85,.62,31,.98],[91,.37,28,.91],[77,.13,32,.83],
    [68,-.17,31,.8],[78,-.44,23,.68],[50,-.8,19,.5],
    [66,.71,22,.49],[52,.48,26,.45],[58,.16,24,.4],[52,-.21,22,.32]],
});
function mirrorVane(c,n){
  const fill=c.createLinearGradient(0,0,97,0);
  fill.addColorStop(0,"#1f2051");fill.addColorStop(.32,"#4551a1");
  fill.addColorStop(.56,n%2?"#956be3":"#498fe7");
  fill.addColorStop(.8,"#9ae8f6");fill.addColorStop(1,"#fffddc");
  const gem=new Path2D("M0 0L24 -9L55 -15L75 -9L100 0L62 14L43 12L18 6Z");
  c.lineJoin="round";c.strokeStyle="#28224c";c.lineWidth=2.6;c.stroke(gem);c.fillStyle=fill;c.fill(gem);
  c.strokeStyle="#f6e7b2";c.lineWidth=1;c.stroke(gem);
  c.fillStyle="#5741a58c";c.fill(new Path2D("M4 0L54 2L98 0L61 13Z"));
  c.fillStyle="#f0faff88";c.fill(new Path2D("M21 0L55 -14L71 -9L55 0ZM55 1L85 0L62 13Z"));
  c.fillStyle="#92fff7ad";c.fill(new Path2D("M54 0L71 -9L99 0Z"));
  c.lineWidth=.65;c.strokeStyle="#fff8de";
  c.stroke(new Path2D("M2 0H98M31 -10L54 0L63 13M40 11L54 0L55 -14"));
  c.fillStyle="#fffed7";c.fill(new Path2D("M54 -9L56 -2L62 0L56 2L54 9L52 2L44 0L52 -2Z"));
  return c.canvas;
}

// Broad, recurved phoenix plumes and narrow crane feathers. Each primary
// carries gilt barbs; the inner coverts use a scalloped lacquer finish.
function festivalVane(c,skin,n) {
  const [dark,mid,light,rim]=cuts[skin].colors;
  const crane=skin===4;
  const outer=n>=7 ? "M0 0Q43 -20 69 -8Q85 0 99 -6Q89 7 70 9L73 6Q52 17 0 0Z":
    crane ? "M0 0Q19 -13 54 -12L48 -8Q63 -12 76 -14L70 -11Q90 -13 100 -11C82 -8 84 6 59 10L67 4Q43 15 0 0Z":
    n===0 ? "M0 0C26 -18 43 2 65 -6Q81 -8 86 -16L85 -11L99 -15Q81 10 48 7L53 3Q27 9 0 0Z":
    n===6 ? "M0 0C35 -16 44 -6 69 -6Q88 -5 99 0Q87 7 77 6Q44 4 0 0Z":
      "M0 0Q25 -15 43 -10L39 -7Q60 -11 73 -9L60 -5Q84 -6 100 -13C86 -4 78 14 46 11L55 7Q33 13 0 0Z";
  const vane=new Path2D(outer);
  c.lineJoin="round";
  const silk=c.createLinearGradient(12,-12,90,5);
  silk.addColorStop(0,dark);silk.addColorStop(.32,mid);
  silk.addColorStop(.57,crane?"#4cbaa9":"#e52320");
  silk.addColorStop(.74,light);
  silk.addColorStop(1,crane?"#fffff6":"#ffc841");
  c.fillStyle=silk;
  c.fill(vane);
  c.strokeStyle=dark;c.lineWidth=1.9;c.stroke(vane);
  c.clip(vane);
  c.strokeStyle="#ffdc75";c.lineWidth=1.7;c.stroke(vane);
  c.fillStyle=dark+"6a";
  c.fill(new Path2D("M0 1C39 -6 57 0 98 -8Q66 2 47 3L58 2L46 12Q16 7 0 1Z"));
  c.fillStyle=rim;
  c.fill(new Path2D("M2 1Q54 -2 99 -7Q64 1 37 0Q53 2 61 8Q40 0 2 1Z"));
  c.strokeStyle=rim;c.lineWidth=.72;
  c.stroke(new Path2D("M20 0Q32 -3 36 -10M23 0Q41 -5 44 -10M48 -2Q60 -3 68 -10M54 0Q58 4 71 6M71 -3Q79 -2 83 -5"));
  for(let i=0;i<29;i++) {
    c.beginPath();
    c.arc(16+i*2.6, Math.sin(i*2+n*3)*9, i%5? .47:1,0,Math.PI*2);
    c.fill();
  }
  if(n===2||n===5||n===8) {
    c.translate(n>=7?61:68,-1);
    c.fillStyle=dark;
    c.fill(new Path2D("M-28 0Q-7 -9 2 -4Q7 -2 14 -5C4 11 -10 0 -28 0Z"));
    c.fillStyle=crane?"#63fadd":"#ffd76a";
    c.fill(new Path2D("M-16 0Q-10 -6 -1 -3Q4 -1 8 -2Q2 4 -6 1Z"));
    c.fillStyle="white";
    c.fill(new Path2D("M-9 0L-4 -1L-3 -5L-2 -1L4 0L-2 1L-3 5L-4 1Z"));
  }
  return c.canvas;
}

// Broken crescent primaries. Each vane uses the same star-map enamel as the
// abyss boss and still follows the existing eleven bones on each shoulder.
cuts.push({
 colors:["#241441","#46338d","#c099ff","#ffdc91"],
 fan:[[114,.84,29,1],[90,.68,36,.98],[101,.41,35,.91],[92,.12,36,.84],
      [68,-.13,29,.78],[82,-.40,27,.67],[51,-.67,18,.52],
      [62,.68,24,.53],[66,.44,29,.46],[61,.12,24,.4],[44,-.23,19,.32]]
});
function eclipseVane(c,n){
 const edge=new Path2D(n>6?"M0 0Q23 -10 48 -15L44 -10Q64 -18 100 -4Q82 11 48 14L54 10Q21 12 0 0Z":
   "M0 0Q34 -13 71 -15Q63 -8 72 -8Q91 -10 100 -18C95 -2 80 12 55 14Q62 8 49 11Q21 13 0 0Z");
 const enamel=c.createLinearGradient(4,8,85,-9);
 enamel.addColorStop(0,"#29183f");enamel.addColorStop(.28,"#503087");
 enamel.addColorStop(.61,n%2?"#211747":"#351e67");enamel.addColorStop(.82,"#6b499f");enamel.addColorStop(1,"#d792fd");
 c.fillStyle=enamel;c.strokeStyle="#21112e";c.lineJoin="round";c.lineWidth=2.7;
 c.stroke(edge);c.fill(edge);c.lineWidth=1;c.strokeStyle="#ffd891";c.stroke(edge);c.clip(edge);
 c.fillStyle="#eda5ff7b";c.fill(new Path2D("M19 4L74 -10L63 -3L96 -9L51 5Z"));
 c.fillStyle="#f3b856";c.fill(new Path2D("M0 0Q72 4 100 -17Q85 0 40 1L16 5Z"));
 c.fillStyle="#fff3bf";c.fill(new Path2D("M92 -14 Q84 6 67 11L100 9V-20Z"));
 c.fillStyle="#fff4c6";c.strokeStyle="#ffe3b1";c.lineWidth=.54;
 c.beginPath();
 for(let j=0;j<5;j++){
   const x=21+j*11,y=Math.sin(j*2.4+n*3.1)*6;
   c.lineTo(x,y);c.fillRect(x-.79,y-.8,1.5,1.5);
 }
 c.stroke();c.fill(new Path2D("M35 -6Q35 2 44 1Q35 2 35 8Q35 2 27 1Q35 1 35 -6"));
 return c.canvas;
}

// Eleven individually projected ice blades. Bake their bevels, metal
// sockets and star inlay once, then let the existing shoulder rig bank them.
cuts.push({
  colors:["#183468","#489ad7","#a5ffff","#fff0bf"],
  fan:[[110,.90,22,1],[91,.63,37,.99],[102,.41,34,.94],[82,.11,32,.87],
    [80,-.12,24,.8],[74,-.37,30,.72],[66,-.79,19,.54],
    [65,.68,24,.52],[62,.4,30,.41],[54,.03,33,.35],[48,-.31,21,.28]],
});
function frostVane(c,n){
  const path=new Path2D("M0 0L37 -7L61 -12L58 -7L100 -17L76 1L51 11L47 8L22 12Z");
  const g=c.createLinearGradient(0,4,96,-17);
  g.addColorStop(0,"#284486");g.addColorStop(.34,n%2?"#668dd9":"#427ccb");
  g.addColorStop(.65,"#83e4ff");g.addColorStop(1,"#fffcf7");
  c.lineJoin="round";c.strokeStyle="#122d60";c.lineWidth=3.1;c.stroke(path);c.fillStyle=g;c.fill(path);
  c.strokeStyle="#c6faff";c.lineWidth=1.2;c.stroke(path);
  c.fillStyle="#e4ffff";c.fill(new Path2D("M38 1L100 -17L70 -5L56 0L55 -3Z"));
  c.fillStyle="#306ec573";c.fill(new Path2D("M16 8L68 -4L76 1L36 9Z"));
  c.fillStyle="#effaff";c.fill(new Path2D("M0 0L35 -5L61 -12L48 -5L27 0L37 4L22 12Z"));
  c.strokeStyle="#f5c982";c.lineWidth=1.2;
  c.stroke(new Path2D("M2 1Q23 -9 32 -3Q43 3 57 -3M8 6Q36 6 61 1"));
  c.fillStyle="#fffbe6";
  c.fill(new Path2D("M39 -7L41 -2L46 -1L41 0L39 7L37 0L32 -1L37 -2Z"));
  c.fillStyle="#4a70b3";c.fill(new Path2D("M12 1L23 -3L19 4L11 4Z"));
  return c.canvas;
}

function costumeVane(skin, n) {
  const cv=document.createElement("canvas");
  cv.width=320;
  cv.height=120;
  const c=cv.getContext("2d");
  c.setTransform(3,0,0,3,9,60);
  const [dark,mid,light,rim]=cuts[skin].colors;
  if(skin===7)return frostVane(c,n);
  if(skin===6)return eclipseVane(c,n);
  if(skin===5)return mirrorVane(c,n);
  if(skin>=3) return festivalVane(c,skin,n);
  const butterfly=skin===1;
  const outer=butterfly?
    n===5 ? "M-1 0 Q22 -13 66 -6 Q97 -3 100 10 Q89 17 73 7 Q30 10 -1 0Z":
    "M-1 0 C13 -13 55 -19 87 -16 Q104 -14 99 0 Q95 13 77 13 Q62 19 0 2Z":
    n%2 ? "M0 0L29 -13L81 -10L100 0L65 13L36 11L29 17Z":
    "M0 0L33 -13L43 -7L71 -10L100 -5L54 13L31 9Z";
  const outline=new Path2D(outer);
  const g=c.createLinearGradient(2,8,100,-11);
  g.addColorStop(0,dark);
  g.addColorStop(.29,mid);
  g.addColorStop(.62,light);
  g.addColorStop(.83,rim);
  g.addColorStop(1,butterfly?"#ff7d99":"#7098fd");
  c.fillStyle=g;
  c.fill(outline);
  c.strokeStyle=dark;
  c.lineWidth=2.4;
  c.stroke(outline);
  c.clip(outline);
  c.strokeStyle="#ffdc91";
  c.lineWidth=1;
  c.stroke(outline);
  if (butterfly) {
    c.fillStyle="#901d5a9c";
    c.fill(new Path2D("M0 0Q46 -13 104 -7Q71 -10 60 1Q70 7 96 9Q68 15 0 0Z"));
    c.fillStyle="#ffd390";
    c.fill(new Path2D("M-1 0Q51 -12 93 -4Q45 -9 3 1Q46 -2 70 5Z"));
    c.fillStyle="#fff4d2ab";
    c.fill(new Path2D("M8 1Q61 2 72 13Q35 12 8 1Z"));
    if (n===0 || n===4 || n===5 || n===8) {
      const y=n===5?5:-2;
      c.translate(81,y);
      c.fillStyle=dark;
      c.fill(new Path2D("M-16 0 Q-1 -20 13 0 Q5 15 -16 0Z"));
      c.fillStyle="#ffc15c";
      c.fill(new Path2D("M-12 0 Q-1 -15 10 0 Q5 11 -12 0Z"));
      c.fillStyle="#cf205a";
      c.fill(new Path2D("M-9 0L0 -5L6 0L0 5Z"));
      c.fillStyle=rim;
      c.fill(new Path2D("M-6 0L-1 -2L0 -6L2 -1L7 0L1 1L0 5L-1 1Z"));
      c.translate(-81,-y);
    }
  } else {
    c.fillStyle="#1729859a";
    c.fill(new Path2D("M-1 0L43 -2L100 -5L44 13L25 9ZM7 0L30 -12L42 -1L16 -4Z"));
    c.fillStyle="#ccffffcf";
    c.fill(new Path2D("M0 0L97 -5L65 1L56 -1ZM34 -13L46 -2L72 -9L48 -7ZM33 18L47 4L63 2Z"));
    c.fillStyle="#ffffffba";
    c.fill(new Path2D("M80 -8L43 -2L69 4ZM14 -3L34 -15L30 -1Z"));
    c.fillStyle=light;
    c.fill(new Path2D("M52 -1L77 -6L68 3L47 13Z"));
    c.fillStyle="white";
    c.fill(new Path2D("M75 -4L97 -5L66 6Z"));
  }
  c.fillStyle=rim;
  for (let i=0;i<15;i++) {
    c.beginPath();
    c.arc(21+i*5, Math.sin(i*3+n)*10, i%4? .75:1.48,0,Math.PI*2);
    c.fill();
  }
  return cv;
}


export function bakeWings(assets) {
  for (let i=1;i<cuts.length;i++) {
    if (!cuts[i].textures) cuts[i].textures=cuts[i].fan.map((_,n)=>costumeVane(i,n));
  }
  if (!starMembrane && typeof document !== "undefined") {
    starMembrane = makeStarMembrane();
  }
  for (let i = 1; i <= 4; i++) {
    if (materials[i]) continue;
    const art = assets["lumi_aura_stage" + i];
    materials[i] =
      i < 3 ? makeWeb(i) : feathers.map((_, n) => makeVane(i, n, art));
  }
  if (!materials[5]) materials[5] = bakeAurora(assets.lumi_aura_stage5);
}

function sideRig(sign) {
  return {
    sign,
    front: false,
    rootX: 0,
    rootY: 0,
    depth: 0,
    light: 1,
    swing: 0,
    swingVelocity: 0,
    // Start and end of each shaft in screen space, followed by projected width.
    joints: new Float32Array(5 * feathers.length),
  };
}
export class WingRig {
  constructor() {
    this.left = sideRig(-1);
    this.right = sideRig(1);
    this.reset();
  }
  reset() {
    this.costume = 0;
    this.calm = this.cruise = this.glide = this.shelter = this.effort = 0;
    this.gesture = "";
    this.yaw = this.back = this.fold = this.bank = this.phase = this.speed = 0;
    this.shoulder = this.wrist = this.tip = this.air = 0;
    this.left.swing = this.right.swing = 0;
    this.left.swingVelocity = this.right.swingVelocity = 0;
  }
  update(p, sp, state, dt, spring, stage) {
    const velocity = Math.hypot(p.vx || 0, p.vy || 0);
    const moving = sp.fx === "run" || state === "Fly";
    const sidePose =
      (!moving && sp.row === "side") ||
      (sp.sheet === "combat" && sp.index < 14);
    const dx = moving && velocity > 6 ? p.vx / velocity : 0;
    const spread = p.bossDive && p.airLift > 25;
    const side = spread ? 0 : moving
      ? sp.row === "side"
        ? sp.face
        : dx * 0.68
      : sidePose
        ? sp.face
        : 0;
    const turn = 1 - Math.exp(-dt * 20);
    const flex = 1 - Math.exp(-dt * 11);
    this.yaw += (side - this.yaw) * turn;
    this.back += ((sp.row === "back" ? 1 : 0) - this.back) * turn;
    this.speed += (Math.min(velocity / 258, 1) - this.speed) * flex;
    this.bank += (clamp(side - this.yaw, -1, 1) - this.bank) * flex;
    this.air += ((p.flying || p.airLift>10 ? 1 : 0) - this.air) * flex;
    const tucked =
      state === "Dash" ||
      state === "Death" ||
      state === "Aerial" ||
      state === "Rest";
    // Fold toward the shoulders after a calm pause, unfurl before striking,
    // and alternate a short powered stroke with a quiet glide in level flight.
    const calm = !p.drawn && !this.gesture && !moving &&
      (state === "Idle" || state === "Blink") && sp.fx !== "wings";
    this.calm += ((calm ? 1 : 0) - this.calm) * (1-Math.exp(-dt*(calm ? 1.4 : 9)));
    const level = !!p.flying && this.speed > .46 && Math.abs(this.bank) < .21;
    this.cruise = level ? this.cruise + dt : 0;
    const beatTime = this.cruise % 3.4;
    const coast = level && beatTime > 1.82 && beatTime < 3.06;
    this.glide += ((coast ? 1 : 0) - this.glide) * (1-Math.exp(-dt*(coast ? 5.2 : 8)));
    const stretch = this.gesture === "stretch" ? this.effort * 2 : 0;
    const battle = p.drawn && p.peace < 2.7 && !p.flying ? -.11 : 0;
    const posture = this.calm*.24 - this.glide*.17 - this.shelter*.27 - stretch*.21 + battle;
    const fold = spread ? -.38 : sp.motion===2 || sp.motion===6 ? .84 :
      sp.motion===3 ? (sp.frame < 4 || (sp.frame >= 6 && sp.frame <= 8) ? .76 : .08) :
      sp.motion===4 ? (sp.frame < 3 ? .78 : sp.frame < 8 ? -.08 : .18) :
      sp.motion===8 && sp.frame>=8 && sp.frame<10 ? .94 : tucked
      ? 0.85
      : state === "Guard"
        ? 0.58
        : state === "Land"
          ? 0.38
          : posture;
    this.fold += (fold - this.fold) * turn;
    this.phase +=
      dt *
      (2.6 + this.speed * 2.3 + this.air * 6.3 + (sp.fx === "wings" ? 9 : 0)) * (1-.65*this.glide);
    const amplitude = 0.095 + 0.32 * this.air + (sp.fx === "wings" ? 0.32 : 0);
    const strike = spread ? -.23 : sp.motion===4 ? (sp.frame < 3 ? -.18 : sp.frame < 8 ? .46 : -.48*Math.max(0,1-(sp.frame-8)/6))
      : sp.motion===8 ? -.38*Math.cos(sp.frame*1.68)
      : sp.motion===3 ? (sp.frame < 4 ? -.22 : sp.frame < 9 ? .38 : .32*Math.sin(sp.frame*.8)) : 0;
    const beat = (Math.sin(this.phase) * amplitude + spring * 0.48) *
      (1-.85*this.glide) + .095*this.glide + stretch*.18 + strike;
    // Distal joints lag the power stroke, then extend on the recovery stroke.
    this.shoulder += (beat - this.shoulder) * turn;
    this.wrist += (this.shoulder - this.wrist) * (1 - Math.exp(-dt * 17));
    this.tip += (this.wrist - this.tip) * flex;
    if (stage===5 || this.costume>=3) {
      this.swingDrop(this.left, dt);
      this.swingDrop(this.right, dt);
    }
    this.sprite = sp;
    this.project(this.left, sp, stage);
    this.project(this.right, sp, stage);
  }
  // A crystal lags the wrist on a bank, streams aft at speed, then settles.
  // Use an implicit damped spring so even a long frame cannot fling the drop.
  swingDrop(wing, dt) {
    const target = -this.yaw * this.speed * .46 - this.bank * .72 +
      wing.sign * ((this.shoulder - this.tip) * .92 + .055 * Math.sin(this.phase - .8));
    const damping = 8.5, stiffness = 123;
    wing.swingVelocity = (wing.swingVelocity + dt * stiffness * (target - wing.swing)) /
      (1 + dt * (damping + dt * stiffness));
    wing.swing = clamp(wing.swing + dt * wing.swingVelocity, -.87, .87);
  }
  project(wing, sp, stage) {
    const sign = wing.sign,
      q = wing.joints;
    const yaw = this.yaw,
      side = Math.abs(yaw);
    const near = -sign * yaw;
    const skin=cuts[this.costume];
    const scale = (skin ? .79+.045*(stage-1) : sizes[stage]) * (1 + 0.11 * this.air);
    const bank = sign * this.bank * 0.23;
    const fall = this.back * 0.25 - this.speed * 0.05;
    const open = 1 - 0.49 * this.fold;
    const base = 0.48 + this.shoulder + bank - fall;
    const wrist = 0.72 + this.wrist + bank - fall - this.fold * 0.85;
    // Orthographic camera pitched down. Turning foreshortens lateral reach
    // and reveals the backward sweep. Far wing travels above the near one.
    const lateral = Math.pow(Math.max(0, 1 - yaw * yaw), 0.65);
    const sweep = (0.85 + 0.16 * this.speed + 0.13 * this.fold) * side * side;
    const rootX = sign * 10 * lateral - yaw * 9;
    const rootY = -63 * sp.squashY + (sp.fx === "attack" ? 5 : 0) + 3 * near;
    const elbowX = Math.cos(base) * 16;
    const elbowY = Math.sin(base) * 16;
    const foreX = Math.cos(wrist) * 17;
    const foreY = Math.sin(wrist) * 17;
    wing.rootX = rootX;
    wing.rootY = rootY;
    wing.front = this.back > 0.54 || near > 0.76;
    wing.depth = near;
    wing.light = 1 - 0.26 * Math.max(0, -near);
    const web = !skin && stage < 3;
    const aurora = !!skin || stage === 5;
    const vanes = skin ? skin.fan : web ? fan : aurora ? auroraPlumes : feathers;
    const count = vanes.length;
    // The leading quill drives the fan. Shorter coverts trail the primaries
    // through the upstroke and gather closer during the recovery.
    const shear = aurora ? clamp(this.wrist - this.tip, -.25, .25) : 0;
    for (let i = 0; i < count; i++) {
      const spec = vanes[i];
      const mount = web ? 0.83 : spec[3];
      const z = web ? i / 4 : (i % 7) / 6;
      const shaft = spec[0] * open * (web ? 0.72 : 1);
      const flex = aurora ? shear * (.56 - z * .97) - z * bank * .46
        + this.air * .037 * Math.sin(this.phase - i * .67 - 1) : 0;
      const a =
        flex + spec[1] * (1 - 0.42 * this.fold + 0.14 * this.air) +
        this.tip * (1 - 0.34 * z) +
        bank -
        fall -
        this.fold * 0.73 +
        0.095 * side -
        0.24 * near +
        Math.sin(this.phase - i * 0.3) * (0.022 + 0.09 * this.air);
      const u = (elbowX + foreX * mount) * mount;
      const v = (elbowY + foreY * mount) * mount;
      const x = u + Math.cos(a) * shaft;
      const y = v + Math.sin(a) * shaft;
      // Keep the far wing shorter in profile. A high tip fans upward
      // instead of growing longer when the body turns sideways.
      const depth = (u + shaft * (0.9 - 0.25 * z)) * sweep *
        (aurora ? 1 - .17 * Math.max(0, -near) - .10 * this.air * side : 1);
      const k = i * 5;
      q[k] = rootX + scale * (sign * u * lateral - yaw * u * sweep);
      q[k + 1] = rootY - scale * (v + side * u * 0.16 - near * u * 0.28);
      q[k + 2] = rootX + scale * (sign * x * lateral - yaw * depth);
      q[k + 3] =
        rootY - scale * (y + side * depth * 0.06 - near * depth * 0.115);
      q[k + 4] =
        (web ? 1 : spec[2]) *
        scale *
        (0.92 + 0.13 * Math.cos(a + this.wrist) - 0.22 * this.fold);
    }
  }
  draw(c, stage, front, lite, time, styleRank = -1, costume = 0) {
    const skin = cuts[costume];
    if (this.sprite && this.costume !== costume) {
      this.costume = costume;
      // The original web uses fewer bones than either of the costume fans.
      if (!skin && stage < 3) {
        this.left.joints.fill(0);
        this.right.joints.fill(0);
      }
      this.project(this.left, this.sprite, stage);
      this.project(this.right, this.sprite, stage);
    }
    const set = skin ? skin.textures : materials[stage];
    const model = skin ? 3 : stage;
    if (!set) return;
    const first = this.left.depth < this.right.depth ? this.left : this.right;
    const last = first === this.left ? this.right : this.left;
    if (first.front === front) paint(c, first, set, model, lite, time, styleRank, skin);
    if (last.front === front) paint(c, last, set, model, lite, time, styleRank, skin);
  }
}
export function wingsReady(stage) {
  return !!materials[stage];
}

function paint(c, w, set, stage, lite, t, styleRank = -1, skin) {
  if (stage === 5) return paintAurora(c, w, set, lite, t, styleRank);
  const q = w.joints;
  const [dark, , light, rim] = skin ? skin.colors : palettes[stage];
  c.save();
  c.globalAlpha *= w.light;
  c.imageSmoothingQuality = "medium";
  if (stage < 3) {
    // Stretch a final web from the pinky to the shoulder along the upper arm.
    c.save();
    c.transform(
      q[22] - q[0],
      q[23] - q[1],
      w.rootX - q[0],
      w.rootY + 9 - q[1],
      q[0],
      q[1],
    );
    c.drawImage(set, 0, 0, 1, 1);
    c.restore();
    c.beginPath();
    c.moveTo(w.rootX, w.rootY + 9);
    c.lineTo(w.rootX, w.rootY);
    c.lineTo(q[0], q[1]);
    c.fillStyle = palettes[stage][1];
    c.fill();
    for (let k = 0; k < 20; k += 5) {
      c.save();
      c.transform(
        q[k + 2] - q[0],
        q[k + 3] - q[1],
        q[k + 7] - q[0],
        q[k + 8] - q[1],
        q[0],
        q[1],
      );
      c.drawImage(set, 0, 0, 1, 1);
      if (styleRank >= 4 && !lite && starMembrane) {
        c.globalCompositeOperation = "lighter";
        c.globalAlpha *= 0.42 + 0.16 * Math.sin(t * 3.1 + k);
        c.drawImage(starMembrane, 0, 0, 1, 1);
      }
      c.restore();
    }
    for (let k = 0; k < 25; k += 5) {
      c.beginPath();
      c.moveTo(q[0], q[1]);
      c.lineTo(q[k + 2], q[k + 3]);
      if (k < 20)
        c.quadraticCurveTo(
          q[0] * 0.29 + q[k + 2] * 0.36 + q[k + 7] * 0.35,
          q[1] * 0.29 + q[k + 3] * 0.36 + q[k + 8] * 0.35,
          q[k + 7],
          q[k + 8],
        );
      c.lineWidth = k === 0 ? 2.1 : 1.2;
      c.strokeStyle = dark;
      c.stroke();
      c.lineWidth = 0.56;
      c.strokeStyle = light;
      c.stroke();
    }
  } else {
    for (let i = 0; i < feathers.length; i++) {
      if (lite && i >= 8) break;
      const k = i * 5,
        dx = q[k + 2] - q[k],
        dy = q[k + 3] - q[k + 1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const h = (q[k + 4] * clamp(dx / 18, -1, 1)) / len;
      c.save();
      c.transform(dx, dy, -dy * h, dx * h, q[k], q[k + 1]);
      c.drawImage(set[i], -0.03, -0.5, 320 / 300, 1);
      c.restore();
    }
  }
  // Raised leading bone and the reflective cut at the wrist.
  c.beginPath();
  c.moveTo(w.rootX, w.rootY);
  c.quadraticCurveTo((w.rootX + q[0]) / 2, w.rootY - 3, q[0], q[1]);
  c.lineCap = "round";
  c.lineWidth = stage < 3 ? 3.6 : 5;
  c.strokeStyle = dark;
  c.stroke();
  c.lineWidth = stage < 3 ? 2.6 : 4;
  c.strokeStyle = light;
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = rim;
  c.stroke();
  // SS-rank (Astral Vault Awakening): purple-gold flowing light along live wing bones
  // & subtle twinkling starry nebula shimmer inside the live projected wing span.
  if (styleRank >= 4 && !lite) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const flowPulse = 0.56 + 0.24 * Math.sin(t * 5.2);
    // Flowing violet-gold aura along humerus -> wrist -> primary tip
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w.rootX, w.rootY);
    c.quadraticCurveTo((w.rootX + q[0]) / 2, w.rootY - 3, q[0], q[1]);
    c.lineTo(q[2], q[3]);
    c.strokeStyle = "rgba(214, 152, 255, " + (0.64 * flowPulse).toFixed(2) + ")";
    c.lineWidth = stage < 3 ? 3.2 : 4.2;
    c.stroke();
    c.strokeStyle = "rgba(255, 228, 148, " + (0.78 * flowPulse).toFixed(2) + ")";
    c.lineWidth = 1.4;
    c.stroke();
    // Moving golden star-bead gliding along the leading bone
    const u = (t * 0.9 + (w.sign > 0 ? 0.5 : 0)) % 1;
    const bx = u < 0.35 ? w.rootX + (q[0] - w.rootX) * (u / 0.35) : q[0] + (q[2] - q[0]) * ((u - 0.35) / 0.65);
    const by = u < 0.35 ? w.rootY + (q[1] - w.rootY) * (u / 0.35) : q[1] + (q[3] - q[1]) * ((u - 0.35) / 0.65);
    c.fillStyle = "#fff4c6";
    c.globalAlpha = Math.sin(u * Math.PI) * 0.92;
    c.beginPath();
    c.arc(bx, by, 2.8, 0, Math.PI * 2);
    c.fill();
    // Subtle twinkling nebula stars inside projected primary feathers (stage >= 3)
    if (stage >= 3) {
      for (let i = 0; i < 6; i++) {
        const k = i * 5;
        const frac = 0.35 + ((i * 0.29 + t * 0.14) % 0.52);
        const sx = q[k] + (q[k + 2] - q[k]) * frac;
        const sy = q[k + 1] + (q[k + 3] - q[k + 1]) * frac;
        const tw = 0.5 + 0.5 * Math.sin(t * 4.4 + i * 2.1);
        c.globalAlpha = tw * 0.72;
        c.fillStyle = i % 2 ? "#ffe89e" : "#e2c8ff";
        c.beginPath();
        c.arc(sx, sy, 1.3 + tw * 1.1, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }
  if (stage >= 3) {
    // Overlapping coverts sheath the wrist so the joint stays attached on a bank.
    const reach = q[0] - w.rootX,
      rise = q[1] - w.rootY;
    const mirror = reach > 0 ? 1 : -1;
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(w.rootX, w.rootY);
      c.rotate(Math.atan2(rise, reach) + mirror * (0.83 - j * 0.37));
      c.scale(1, mirror);
      c.drawImage(set[8 + j], -2, -9, 27 + j * 4, 19);
      c.restore();
    }
  }
  if (skin===cuts[3] || skin===cuts[4]) {
    // A bead suspended from each lowest feather follows the existing spring.
    c.save();
    c.translate(q[30]+.67*(q[32]-q[30]),q[31]+.67*(q[33]-q[31]));
    c.scale(.84,.84);
    c.rotate(w.swing);
    c.strokeStyle="#ffdc7d";c.lineWidth=1.15;
    c.beginPath();c.moveTo(0,0);c.lineTo(0,14);c.stroke();
    c.beginPath();c.arc(0,8,2,0,Math.PI*2);c.fillStyle=rim;c.fill();
    c.beginPath();c.moveTo(0,11);c.quadraticCurveTo(-8,21,0,23);c.quadraticCurveTo(8,21,0,11);
    c.fillStyle=skin.colors[1];c.fill();c.stroke();
    c.beginPath();c.arc(-.6,19,1.8,0,Math.PI*2);c.fillStyle=light;c.fill();
    c.restore();
  }
  c.translate(q[0], q[1]);
  c.rotate(Math.atan2(q[3] - q[1], q[2] - q[0]));
  c.fillStyle = dark;
  c.strokeStyle = rim;
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(-6, 0);
  c.lineTo(0, -3);
  c.lineTo(8, 0);
  c.lineTo(0, 3);
  c.closePath();
  c.fill();
  c.stroke();
  if (!lite) {
    const k = (t * 0.46) % 1;
    c.translate(k * Math.hypot(q[2] - q[0], q[3] - q[1]), 0);
    c.rotate(0.55);
    c.globalAlpha *= Math.sin(k * Math.PI);
    c.fillStyle = "#fffef1";
    c.beginPath();
    c.moveTo(-3, 0);
    c.lineTo(-0.6, -0.65);
    c.lineTo(0, -5);
    c.lineTo(0.6, -0.65);
    c.lineTo(3, 0);
    c.lineTo(0.6, 0.65);
    c.lineTo(0, 5);
    c.lineTo(-0.6, 0.65);
    c.fill();
  }
  c.restore();
}
