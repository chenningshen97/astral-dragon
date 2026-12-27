// One minute per watch, four watches per day. Five independent weather slots
// make all 20 pairings reachable in each zone, even without using the bed.
// Sleeping moves only the sky. It must never advance a save's play time,
// enemy timers, garden timers or daily bounty state.
const phases = ["dawn", "day", "dusk", "night"];
const phaseNames = ["黎明", "白昼", "黄昏", "夜晚"];
const names = { clear: "晴", rain: "细雨", mist: "薄雾", snow: "落雪", storm: "雷雨" };
const forecasts = [
  ["clear", "rain", "storm", "mist", "snow"],
  ["mist", "clear", "rain", "snow", "storm"],
  ["snow", "mist", "clear", "storm", "rain"],
  ["clear", "storm", "rain", "mist", "snow"],
  ["mist", "rain", "clear", "storm", "clear"],
  ["snow", "clear", "snow", "snow", "mist"],
  ["mist", "clear", "clear", "mist", "clear"],
  ["clear","rain","mist","clear","storm"],
  ["mist","clear","rain","clear","mist"],
  ["clear","rain","clear","storm","mist"],
  ["snow","storm","clear","snow","snow"],
  ["clear","rain","mist","clear","rain"],
  ["storm","mist","snow","clear","storm"],
].map(zone => Array.from({ length: 20 }, (_, i) => {
  const weather = zone[i % 5], index = i % 4;
  return Object.freeze({
    phase: phases[index], phaseName: phaseNames[index],
    weather, weatherName: names[weather], night: index === 3,
  });
}));

// Round off sub-microsecond accumulation at a watch boundary. Fixed-step
// play at e.g. 120 Hz can otherwise enter a different watch than 60 Hz.
export function skyTime(s) {
  const clock = Number.isFinite(s.clock) ? s.clock : 0;
  const offset = Number.isFinite(s.cottage?.offset) ? s.cottage.offset : 0;
  return Math.max(0, clock + offset) + 1e-7;
}

export function weatherAt(s, ahead = 0) {
  return (forecasts[s.zone] || forecasts[0])[(Math.floor(skyTime(s) / 60) + ahead) % 20];
}

export function timeSkip(s, phase, weather = null) {
  const row = forecasts[s.zone] || forecasts[0];
  const t = skyTime(s), watch = Math.floor(t / 60);
  for (let n = 0; n < row.length; n++) {
    const f = row[(watch + n) % row.length];
    if ((phase == null || phase === f.phase) && (weather == null || weather === f.weather))
      return n === 0 ? 0 : (watch + n) * 60 - (t - 1e-7);
  }
  return Infinity;
}

// The sky is projected onto the background layer only. Dusk never darkens a
// wind-up telegraph or the player's silhouette. Pre-bake light and fog here
// rather than creating a gradient or a particle object in the frame loop.
const TAU = Math.PI * 2;
const lamps = [
  // Window rows, square lamps, quay lights and luminous mushrooms in the maps.
  [107,376, 154,335, 210,310, 275,232, 458,146, 608,105, 726,105, 902,90,
    608,183, 1097,284, 1261,374, 1502,357, 363,753, 537,897, 962,829],
  [117,812, 74,926, 1325,164, 1426,177, 787,157, 368,770, 1432,765, 325,260],
  [192,268, 393,163, 1062,125, 1343,274, 1424,735, 217,758, 770,138],
  [114,294, 212,204, 352,227, 428,149, 714,344, 1428,286, 767,752, 1274,716],
];
// Clear daylight keeps the original painting. Under cloud cover diffuse
// skylight replaces the warm sunrise/sunset, so only one pass colours the art.
const mood = {
  dawn: ["#fff0bc2c", "#fff1d007", "#7386a617"],
  dusk: ["#ffdb9f33", "#ffe8d709", "#34396a31"],
  night: ["#20356f85", "#141e4975", "#0f173893"],
  rain: ["#334d673e", "#36507023", "#2a476432"],
  storm: ["#202e4676", "#2739583d", "#26385246"],
  mist: ["#d3e6f83d", "#ddecf623", "#a2bace12"],
  snow: ["#bbd7f52b", "#d4e8f71f", "#cce7fc35"],
};
let sky, amber, cool, haze, shaft, breath;

function layer(width, height) {
  const cv = document.createElement("canvas");
  cv.width = width;
  cv.height = height;
  return cv.getContext("2d");
}
function bloom(r, a, b, end) {
  const c = layer(2*r, 2*r);
  const g = c.createRadialGradient(r,r,0,r,r,r);
  g.addColorStop(0,a);
  g.addColorStop(.26,b);
  g.addColorStop(1,end);
  c.fillStyle = g;
  c.fillRect(0,0,2*r,2*r);
  return c.canvas;
}
export function bakeWeather() {
  if (sky) return;
  sky = {};
  for (const [key, colors] of Object.entries(mood)) {
    const c = layer(48,64);
    const g = c.createLinearGradient(9,0,40,64);
    g.addColorStop(0,colors[0]);
    g.addColorStop(.53,colors[1]);
    g.addColorStop(1,colors[2]);
    c.fillStyle = g;
    c.fillRect(0,0,48,64);
    sky[key] = c.canvas;
  }
  amber = bloom(64,"#fff5bd","#ff892885","#f35d3000");
  cool = bloom(64,"#f2fffe","#2beaff82","#749bff00");
  breath = bloom(24,"#f1faffd0","#d2edff99","#abcdff00");
  const fog = layer(320,90);
  for (let i=0; i<25; i++) {
    const x = 160 + 99*Math.sin(i*2.4), y = 45 + 12*Math.cos(i*1.3);
    fog.globalAlpha = .06+.05*Math.cos(i*.9);
    fog.drawImage(breath,x-60,y-32,120,64);
  }
  haze = fog.canvas;
  const sun = layer(240,270);
  sun.scale(1.5,1);
  sun.transform(1,0,-.26,1,69,0);
  for (let i=0; i<6; ++i) {
    const x = 3+i*12+Math.sin(i*8)*5;
    const length = 165+Math.sin(i*3.7)*69;
    const g = sun.createLinearGradient(0,0,0,length);
    g.addColorStop(0, i===1 ? "#ffdfa063" : "#fff1d02e");
    g.addColorStop(1,"#fff7da00");
    sun.fillStyle = g;
    sun.beginPath();
    sun.moveTo(x,0);
    sun.lineTo(x + (i%3+1)*3,0);
    sun.lineTo(x + (i%3+1)*5,length);
    sun.lineTo(x - 5,length);
    sun.fill();
  }
  shaft = sun.canvas;
}

function lights(view, z, t, strength, stat) {
  const c = view.c, anchors = lamps[z] || lamps[2];
  const lamp = z === 1 || z === 2 ? cool : amber;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j=0; j<anchors.length; j+=2) {
    const x=anchors[j], y=anchors[j+1];
    if (!view.inView(x,y,90)) continue;
    const r = 65 + (j%3)*9;
    c.globalAlpha = strength * (stat ? .52 : .57+.08*Math.sin(2.5*t + j));
    c.drawImage(lamp, x-r,y-r,2*r,2*r);
    c.drawImage(lamp, x-13,y-17,26,34);
  }
  c.restore();
}

function shower(view, t, storm, strength, count) {
  const c = view.c, w = view.w+52, h=view.h+54;
  const breeze = (storm ? -.48 : -.2) + Math.sin(t*.9)*.06;
  const slope = storm ? -287 : -86;
  c.strokeStyle = "#dcf4ff";
  for (let j=0; j<2; j++) {
    const size = (storm ? 21 : 14) + j*8;
    c.lineWidth = .86 + j*.5;
    c.globalAlpha = strength*(.35+j*.18);
    c.beginPath();
    for (let i=0; i<count; i++) {
      const d = i+j*.51;
      const dx = (d*321.47+slope*t*(1+j*.47)-view.x*.32)%w;
      const x = view.x-26 + (dx<0 ? dx+w : dx);
      const y = view.y-27 + (d*258.16+t*(446+j*234)+(1024-view.y)*.3)%h;
      c.moveTo(x,y);
      c.lineTo(x+breeze*size,y+size);
    }
    c.stroke();
  }
  c.lineWidth = 1;
  c.strokeStyle = "#e5faff";
  for (let i=0; i<count; i+=3) {
    const age=t*1.9 + i*.67, u=age%1;
    const x=(i*631+Math.floor(age)*323)%1536;
    const y=238+(i*443+Math.floor(age)*111)%695;
    if (!view.inView(x,y,14)) continue;
    c.globalAlpha=strength*(.76-.73*u);
    c.beginPath();
    c.ellipse(x,y,1+u*11, .6+u*3,0,0,TAU);
    c.stroke();
  }
}

function snow(view,t,strength,count) {
  const c=view.c, w=view.w+60,h=view.h+20;
  c.fillStyle = "#f4fcff";
  for (let i=0; i<count; ++i) {
    const n = i%3;
    const drift = Math.sin(t*(.7+n*.22)+i*2.38);
    const x=view.x-30 + ((i*263.37+t*(9+n*5)+(1536-view.x)*.28)%w)+drift*22;
    const y=view.y-10 + ((i*217.55+t*(46+n*24)+(1024-view.y)*.32)%h);
    c.globalAlpha = strength*(.45+.15*n+.12*drift);
    c.beginPath();
    c.arc(x,y,.95+n*.81,0,TAU);
    c.fill();
    if (n===2) c.drawImage(breath,x-6,y-6,12,12);
  }
}

// Apply immediately after the background and before props, lamps and actors.
// The yard editor has no forecast. All scene sizes share the baked gradients.
export function paintBackdropLight(c,forecast,w=900,h=600,strength=1,x=0,y=0) {
  if (!sky || !forecast) return;
  const { phase, weather } = forecast;
  const light = sky[phase === "night" || weather === "clear" ? phase : weather];
  if (!light) return;
  const previous = c.globalAlpha;
  c.globalAlpha = strength * (phase === "day" ? .78 : 1);
  c.drawImage(light,x,y,w,h);
  c.globalAlpha = previous;
}

function drawWatch(view,z,t,f,alpha) {
  const c = view.c;
  const { phase, weather } = f;
  const stat = view.vfx.lite || !view.preset.weather;
  const x=view.x-26, y=view.y-26, w=view.w+52, h=view.h+52;
  const quiet = z===1 || z===2;
  paintBackdropLight(c,f,w,h,alpha * (quiet ? .75 : 1),x,y);
  if (phase === "night" || phase === "dusk" || weather === "storm")
    lights(view,z,t,alpha*(phase==="night" ? 1 : .57),stat);
  if (stat) return;
  const count = view.preset.ambientCount;
  if (weather === "clear" && (phase === "dawn" || phase === "dusk")) {
    c.globalAlpha = alpha * .67;
    c.drawImage(shaft,x+.03*w + Math.cos(t*.31)*14,y,.75*w,.88*h);
  }
  if (weather === "snow") snow(view,t,alpha,count*2);
  if (weather === "storm" || weather === "rain") {
    if (weather === "storm") {
      // Soft distant sheet lightning in the top of the scene. No full-screen
      // white flash or hard strobing, even when two layers crossfade.
      const pulse = Math.max(0,1-Math.abs(t%8-3)*1.8);
      if (pulse>0) {
        c.globalAlpha = alpha*pulse*pulse*.35;
        c.drawImage(cool,view.x-.4*w,view.y-.54*h,1.5*w,h);
      }
    }
    shower(view,t,weather==="storm",alpha,weather==="storm" ? count*2 : count);
  }
  if (weather === "mist" || weather === "storm") {
    for (let i=0; i<5; i++) {
      c.globalAlpha = alpha*(weather==="mist" ? .79 : .23);
      const rx=((i*.63+t*.028)%2 - 1)*w;
      c.drawImage(haze,x+rx, y+h*(.08+.16*i)+Math.sin(t*.7+i)*9, w, h*.28);
    }
  }
}

export function paintWeather(view,s,t) {
  if (!sky) return;
  const now=skyTime(s), k=Math.floor(now/60), z=s.zone;
  const row=forecasts[z];
  // The last five seconds of each watch gradually hand the sky to the next.
  const progress = Math.max(0, (now%60-55)/5);
  const fade=progress*progress*(3-2*progress);
  view.c.save();
  drawWatch(view,z,t,row[k%20],1-fade);
  if (fade>0) drawWatch(view,z,t,row[(k+1)%20],fade);
  view.c.restore();
}

// Only whole, unmodified atlas poses are drawn. The steam follows the face,
// not the player's shadow. Do not cover the sword or a combat telegraph.
export function weatherReaction(view,player,rig,condition) {
  if (!sky || !condition || rig.sprite.row === "back") return;
  const c=view.c, t=rig.time;
  c.save();
  c.translate(player.x + (rig.sprite.shift || 0),player.y - rig.sprite.lift);
  if (condition.weather === "snow") {
    const dir=player.face===-1 ? -1 : 1;
    const side=rig.sprite.row === "side";
    for (let i=0;i<3;i++) {
      const u=(t*.49+i*.065)%1;
      if (u>.54) continue;
      const f=u/.54;
      const w=(5+f*12)*(1+i*.12);
      c.globalAlpha=.49*Math.sin(f*Math.PI);
      c.drawImage(breath,dir*((side ? 21 : 4)+f*25)-w,-64-16*f-i*1.5-w*.75,w*2,w*1.5);
    }
  } else if (condition.weather === "rain" || condition.weather === "storm") {
    // Droplets roll off the outermost quill as the wings lift to keep dry.
    c.strokeStyle="#ddfaff";
    c.lineWidth=1.3;
    c.rotate(rig.sprite.tilt);
    for (let i=0; i<2; i++) {
      const q=(i===0?rig.wings.left:rig.wings.right).joints;
      const u=(t*1.68+i*.52)%1;
      const x=1.08*q[2]-u*7,y=1.08*q[3]+u*u*45;
      c.globalAlpha=.9*(1-u);
      c.beginPath();c.moveTo(x,y);c.lineTo(x-.2,y+u*7);c.stroke();
    }
  }
  c.restore();
}
