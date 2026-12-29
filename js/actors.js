// Joint positions are in the unscaled source cells. Bake the cutouts once,
// including a bleed on the hidden side of each pivot so skin stays closed.
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const skull =
  "M0 0H232L219 46H238L230 138L175 166L141 153L121 146L82 154L0 148Z";
const wing =
  "M226 0H418V230L394 233L373 211L325 201L306 253L272 219L227 244L187 208L215 163L221 124L240 83L222 66Z";
const tail =
  "M253 254L289 247L302 221L377 224L418 311V418H205L192 382L278 332L251 315Z";
const facets = [
  [274, 88, "M246 93L267 35H306V94L278 135H248Z"],
  [92, 182, "M47 147L75 139L113 154L119 222L45 220Z"],
  [388, 187, "M335 188L351 147L450 163V214L371 215Z"],
];
let dragon, lords, mirror, light, townsfolk;
function layer(img, n, cell, mask, bleed = 0) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = n;
  const c = sprite.getContext("2d");
  const path = new Path2D(mask);
  if (bleed) {
    c.fillStyle = c.strokeStyle = "#180d35";
    c.lineWidth = bleed;
    c.lineJoin = "round";
    c.fill(path, "evenodd");
    c.stroke(path);
    c.globalCompositeOperation = "source-in";
  } else c.clip(path, "evenodd");
  const size = cell < 0 ? img.width : img.width / 3;
  const index = Math.max(0, cell);
  c.drawImage(
    img,
    (index % 3) * size,
    Math.floor(index / 3) * size,
    size,
    size,
    0,
    0,
    n,
    n,
  );
  return sprite;
}
// Dye only the cool scales and amethysts. Keep the painted gold settings,
// warm iris, paper-white glints and alpha fringe intact. Read a single
// atlas cell once at preload, then cut all frames on identical joints.
function bakeLords(folk) {
  const out = [dragon];
  const cell = document.createElement("canvas");
  cell.width = cell.height = 418;
  const ctx = cell.getContext("2d", {willReadFrequently:true});
  const n = folk.width / 3;
  ctx.drawImage(folk, 0, n*2, n, n, 0, 0, 418, 418);
  const src = ctx.getImageData(0, 0, 418, 418);
  const data = src.data;
  const pixels = new Uint8ClampedArray(data);
  for (let id = 1; id <= 3; id++) {
    for (let i = 0; i < data.length; i += 4) {
      if (!pixels[i + 3]) continue;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      const violet = b - g;
      if (violet <= 0 || b < r * .68) continue;
      const f = Math.min(1, (b - r * .68) / 24, violet / 14);
      // Light through a membrane picks up the mineral colour more
      // strongly than the shaded side of a scale.
      const edge = violet * (.8 + g / 520);
      if (id === 1) {
        data[i]   = r + f * (g + (r - g) * .14 - r);
        data[i+1] = g + f * edge * .89;
        data[i+2] = b - f * violet * .23;
      } else if (id === 2) {
        data[i]   = r + f * (g + (r - g) * .26 - r);
        data[i+1] = g + f * edge * .47;
        data[i+2] = b + f * violet * .19;
      } else {
        data[i]   = r + f * (b + edge * .14 - r);
        data[i+1] = g + f * edge * .05;
        data[i+2] = b - f * violet * .44;
      }
    }
    ctx.putImageData(src, 0, 0);
    out.push(dragonRig(cell, -1));
  }
  return out;
}

function dragonRig(folk, cell) {
  // One contiguous outline for the torso, avoiding overlapping mask holes.
  const body =
    "M0 148L82 154L121 146L141 153L175 166L230 138L187 208L227 244L272 219L289 247L253 254L251 315L278 332L192 382H0Z";
  const rig = [
    layer(folk, 418, cell, wing, 7),
    layer(folk, 418, cell, tail, 12),
    layer(folk, 418, cell, body, 9),
    layer(folk, 418, cell, skull, 2),
  ];
  // Pre-bake a fractured point and a split collar. Keep the sockets
  // unchanged so the surviving pieces still articulate during a roar.
  rig[4] = layer(rig[3],418,-1,"M0 0H418V418H0Z");
  const head = rig[4].getContext("2d");
  head.globalCompositeOperation = "destination-out";
  rig.hornMask=new Path2D("M163 0H242V30L194 34L187 23L182 27L180 17L175 21L169 12Z");
  head.fill(rig.hornMask);
  head.globalCompositeOperation = "source-atop";
  head.strokeStyle = "#ffbaea";
  head.lineWidth = 3;
  head.stroke(new Path2D("M170 14L175 22L180 18L182 29L187 24L194 35"));
  rig[5] = layer(rig[2],418,-1,"M0 0H418V418H0Z");
  const plate = rig[5].getContext("2d");
  plate.globalCompositeOperation = "source-atop";
  const crack = new Path2D("M57 221L70 240L81 238L74 253L86 269L83 285 M81 238L104 230L107 219 M74 253L54 253");
  rig[6]=layer(rig[0],418,-1,"M0 0H418V418H0Z");
  const torn=rig[6].getContext("2d");
  torn.globalCompositeOperation="destination-out";
  rig.wingMask=new Path2D("M324 0H418V112L374 116L360 103L350 109L354 94L330 104L342 64L327 67L338 44L323 45Z");
  torn.fill(rig.wingMask);
  torn.globalCompositeOperation="source-atop";
  torn.lineWidth=3;torn.strokeStyle="#ffb6dc";
  torn.stroke(new Path2D("M375 116L360 103L350 109L354 94L330 104L342 64L327 67L338 44L323 45M330 104L306 110L315 119L289 144"));
  plate.lineJoin = "bevel";
  plate.strokeStyle = "#200e40";
  plate.lineWidth = 8;
  plate.stroke(crack);
  plate.strokeStyle = "#ff9fe0";
  plate.lineWidth = 2.5;
  plate.stroke(crack);
  return rig;
}

export function prepareActors(assets) {
  const folk = assets.folk,
    shade = assets.boss_mirror;
  townsfolk = prepareFriends(folk);
  dragon = dragonRig(folk, 6);
  lords = bakeLords(folk);
  mirror = shade
    ? [
        layer(
          shade,
          480,
          -1,
          "M0 0H480V480H0Z " + facets.map((f) => f[2]).join(" "),
        ),
        ...facets.map((f) => layer(shade, 480, -1, f[2])),
      ]
    : null;
  light = document.createElement("canvas");
  light.width = light.height = 96;
  const c = light.getContext("2d"),
    g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, "#fff6dc");
  g.addColorStop(0.11, "#ffa788db");
  g.addColorStop(0.37, "#ff58747a");
  g.addColorStop(1, "#ff226600");
  c.fillStyle = g;
  c.fillRect(0, 0, 96, 96);
}

export function glint(c, x, y, r, angle = 0, heat = 0) {
  if (r <= 0.001) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalCompositeOperation = "lighter";
  if (heat && light) {
    c.save();
    c.globalAlpha *= heat;
    c.drawImage(light, -1.9 * r, -1.9 * r, 3.8 * r, 3.8 * r);
    c.restore();
  }
  c.beginPath();
  c.moveTo(-r, 0);
  c.quadraticCurveTo(0, -r * 0.06, 0, -r * 0.55);
  c.quadraticCurveTo(0, -r * 0.06, r, 0);
  c.quadraticCurveTo(0, r * 0.06, 0, r * 0.55);
  c.quadraticCurveTo(0, r * 0.06, -r, 0);
  c.fillStyle = "#fff0bd";
  c.fill();
  c.restore();
}

// Sample directly from combat time. A paused hit or replay cannot drift
// out of phase with the corresponding anticipation / break telegraph.
export function sampleBossBones(out, o, t) {
  const load = o.wind > 0 ? clamp(1 - o.wind / (o.duration || 1)) : 0;
  const rush = o.rush > 0 || o.pounce > 0 ? 1 : 0;
  const broken = clamp((o.broken || 0) * 5);
  const breath = Math.sin(t * 2.35);
  const rage = o.finalPhase ? 1 : 0;
  const beat = Math.sin(t * 2.35 + 1.12);
  out.wing = 0.055 * beat + load * 0.22 + broken * 0.28 - rush * 0.17;
  out.fold = 1 + beat * 0.035 - 0.17 * load - 0.23 * broken + 0.08 * rush;
  out.head = breath * 0.035 + load * 0.105 - 0.19 * broken - 0.075 * rush;
  out.tail = 0.075 * Math.sin(t * 2.35 - 1.56) - 0.08 * load + 0.09 * rush;
  out.heat =
    (1 - broken) *
    (0.17 + 0.14 * breath + 0.46 * load + 0.19 * rage + 0.23 * rush);
  out.lift = breath * 2.8 + load * 5 - broken * 6;
  return out;
}
const pose = {};
function at(c, x, y, angle, scale) {
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, 1);
  c.translate(-x, -y);
}
// Detach the exact painted fragments removed by the break masks above.
function shed222(c,art,mask,x,y,age,side){
  if(!(age>=0&&age<.61))return;
  const u=age/.61;
  c.save();
  c.translate(x+side*154*u,y-126*Math.sin(Math.PI*u)+274*u*u);
  c.rotate(side*u*3.72);c.translate(-x,-y);
  c.globalAlpha*=1-u*u;
  c.clip(mask);c.drawImage(art,0,0);c.restore();
}
function drawDragon(c, o, t, now) {
  const a = sampleBossBones(pose, o, t);
  const rig = o.lord>=1 && o.lord<=3 ? lords[o.lord] || dragon : dragon;
  c.save();
  at(c, 247, 284, a.tail, 1);
  c.drawImage(rig[1], 0, 0);
  c.restore();
  c.save();
  const torn=o.wing221===0;
  at(c,207,205,a.wing+(torn?.21:0),a.fold*(torn?.86:1));
  c.drawImage(rig[torn?6:0],0,0);
  if(torn)shed222(c,rig[0],rig.wingMask,354,58,now-o.shedWing222,1);
  glint(c, 272, 78, a.heat * 26, -0.8, 0.38);
  c.restore();
  c.drawImage(rig[o.parts?.mail===0 ? 5 : 2], 0, 0);
  if(now>=o.shedMail222&&now-o.shedMail222<.61)glint(c,78,248,(1-(now-o.shedMail222)/.61)*86,-.65,.82);
  glint(c, 83, 242, 4 + 12 * a.heat, 1.82, 0.4);
  c.save();
  c.translate(0, -a.lift);
  at(c, 123, 148, a.head, 1);
  c.drawImage(rig[o.parts?.horn===0 ? 4 : 3], 0, 0);
  if(o.parts?.horn===0)shed222(c,rig[3],rig.hornMask,190,24,now-o.shedHorn222,-1);
  glint(c, 95, 109, a.heat * 38, -0.28, 0.92);
  glint(c, 92, 43, a.heat * 19, 1.33, 0.22);
  c.restore();
}
function drawMirror(c, o, t) {
  const wind =
    o.wind > 0 ? Math.sin(Math.PI * clamp(o.wind / (o.duration || 1))) : 0;
  c.drawImage(mirror[0], 0, 0);
  for (let i = 0; i < 3; i++) {
    if (i===0 && o.parts?.horn===0 || i===1 && o.parts?.mail===0) continue;
    const x = facets[i][0],
      y = facets[i][1],
      a = t * 1.9 + (TAU * i) / 3;
    c.save();
    c.translate(
      x + Math.cos(a) * 6 + (x - 240) * wind * 0.085,
      y + Math.sin(a) * 9 - 12 * wind,
    );
    c.rotate(Math.sin(a + 0.45) * 0.18 + wind * 0.28);
    c.scale(0.85 + 0.15 * Math.cos(a), 1);
    c.drawImage(mirror[i + 1], -x, -y);
    glint(c, 0, 0, 5 + wind * 23 + 4 * Math.cos(a), a * 0.6, 0.48);
    c.restore();
  }
}

// Caller supplies the same footprint, facing and recoil as the atlas fallback.
export function drawBoss(c, o, x, y, size, t, angle = 0, now=NaN) {
  const isMirror = o.type === 8;
  if (!(isMirror ? mirror : dragon)) return false;
  const n = isMirror ? 480 : 418;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(((o.face || 1) * size) / n, size / n);
  c.translate(-n * 0.5, -n);
  if (isMirror) drawMirror(c, o, t);
  else drawDragon(c, o, t, now);
  c.restore();
  return true;
}

// Small cutouts from the actual transparent art. Keep the hat and face,
// both paws and the bird's crown intact when secondary pieces move.
function prepareFriends(img) {
  const frame = "M0 0H418V418H0Z ";
  const tassel = "M49 89H91V166H49Z";
  const braid = "M58 247L103 260L130 255L153 281L104 382H37V303Z";
  const fox =
    "M271 85L250 190L267 209L257 234L238 260L244 285L243 312Q291 344 251 392H418V80Z";
  const up = "M266 312Q275 239 360 227V110H267L247 184L260 228L232 268Z";
  const down = "M260 316Q281 222 361 226L388 190H418V400H249Q289 333 260 316Z";
  const left = "M18 78H94L118 172Q99 207 122 226L101 256L109 297H18Z";
  const right = "M222 236Q298 201 309 117H412V307L243 288Z";
  return [
    [
      layer(img, 418, 0, frame + tassel + " " + braid, 3),
      layer(img, 418, 0, tassel),
      layer(img, 418, 0, braid, 7),
    ],
    [
      layer(img, 418, 1, frame + fox, 5),
      layer(img, 418, 1, up, 10),
      layer(img, 418, 1, down, 6),
    ],
    [
      layer(img, 418, 2, frame + left + " " + right, 6),
      layer(img, 418, 2, left, 9),
      layer(img, 418, 2, right, 6),
    ],
  ];
}
function hinge(c, part, x, y, angle, stretch = 1) {
  c.save();
  at(c, x, y, angle, stretch);
  c.drawImage(part, 0, 0);
  c.restore();
}
export function drawFriend(c, id, size, t, gait) {
  if (!townsfolk || !townsfolk[id]) return false;
  const set = townsfolk[id];
  const rest = gait?.settle || 0;
  const swing = gait?.speed ? gait.speed * Math.sin(gait.phase * Math.PI - .65) : 0;
  c.save();
  c.translate(-size / 2, -size);
  c.scale(size / 418, size / 418);
  if (id === 0) {
    hinge(c, set[2], 118, 264, 0.062 * Math.sin(t * 2.6 - 0.9) - swing * .12);
    c.drawImage(set[0], 0, 0);
    c.save();
    at(c, 69, 89, 0.19 * Math.sin(t * 3.7) + 0.05 * Math.sin(t * 6) + swing * .16, 1);
    c.drawImage(set[1], 0, 0);
    glint(c, 70, 134, 13 * Math.max(0, Math.sin(t * 2.6)) ** 5, 0.35);
    c.restore();
    glint(c, 256, 222, 4 + 4 * Math.cos(t * 3), 0.43);
  } else if (id === 1) {
    const twitch = (1 - rest * .83) * Math.sin(t * 3.4) + swing * .85;
    hinge(c, set[1], 257, 304, -0.05 + 0.091 * twitch);
    hinge(c, set[2], 259, 344, 0.013 + 0.118 * Math.sin(t * 3.4 - 0.94) * (1 - rest * .78) + swing * .052);
    c.drawImage(set[0], 0, 0);
    glint(c, 190, 282, 5 + Math.pow(Math.max(0, twitch), 6) * 21, 0.15);
  } else {
    const flap = (Math.sin(t * 9.2) + 0.19 * Math.sin(t * 18.4 - 0.55)) * (1 - rest * .94) - rest * .67;
    const spread = 0.955 + 0.059 * Math.cos(t * 9.2) * (1 - rest) - rest * .15;
    hinge(c, set[1], 117, 239, flap * 0.245, spread);
    hinge(c, set[2], 237, 249, -flap * 0.218, spread);
    c.drawImage(set[0], 0, 0);
    glint(c, 248, 110, 16 * Math.max(0, Math.sin(t * 3.1)) ** 4, 0.55);
  }
  c.restore();
  return true;
}
