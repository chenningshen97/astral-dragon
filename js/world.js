export const W = 1536,
  H = 1024;
export const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const unit = (x, y) => {
  const d = Math.hypot(x, y) || 1;
  return { x: x / d, y: y / d };
};
export const toward = (a, b) => unit(b.x - a.x, b.y - a.y);
export const pos = (x, y) => ({ x, y });
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export const spawns = [
  pos(746, 560),
  pos(204, 533),
  pos(768, 715),
  pos(300, 481),
];
const paths = [
  [
    [32, 487],
    [310, 451],
    [366, 361],
    [585, 265],
    [734, 212],
    [909, 217],
    [1185, 403],
    [1270, 437],
    [1506, 397],
    [1506, 447],
    [1260, 520],
    [1148, 601],
    [1032, 698],
    [867, 783],
    [819, 964],
    [672, 964],
    [648, 799],
    [495, 661],
    [371, 550],
    [32, 535],
  ],
  [
    [45, 435],
    [290, 310],
    [535, 265],
    [807, 214],
    [1108, 300],
    [1250, 439],
    [1496, 476],
    [1496, 510],
    [1290, 568],
    [1196, 730],
    [897, 868],
    [645, 828],
    [384, 870],
    [235, 675],
    [46, 470],
  ],
  [
    [105, 464],
    [234, 341],
    [511, 235],
    [986, 228],
    [1250, 288],
    [1424, 459],
    [1344, 682],
    [1152, 830],
    [877, 902],
    [555, 891],
    [261, 759],
    [108, 602],
  ],
  [
    [70, 405],
    [294, 376],
    [513, 280],
    [753, 188],
    [993, 219],
    [876, 368],
    [648, 417],
    [621, 472],
    [1300, 369],
    [1440, 414],
    [1390, 441],
    [1282, 414],
    [653, 506],
    [611, 489],
    [588, 550],
    [732, 592],
    [665, 690],
    [430, 781],
    [335, 671],
    [326, 559],
    [112, 492],
  ],
];
export function walk(z, x, y) {
  const a = paths[z];
  let ok = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [xi, yi] = a[i],
      [xj, yj] = a[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      ok = !ok;
  }
  return ok;
}
export function move(z, p, dx, dy) {
  if (walk(z, p.x + dx, p.y + dy)) {
    p.x += dx;
    p.y += dy;
    return true;
  }
  if (dx && walk(z, p.x + dx, p.y)) {
    p.x += dx;
    return true;
  }
  if (dy && walk(z, p.x, p.y + dy)) {
    p.y += dy;
    return true;
  }
  return false;
}
function straight(z, a, b) {
  const n = Math.ceil(dist(a, b) / 10);
  for (let i = 1; i <= n; i++)
    if (!walk(z, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  return true;
}
export function route(z, a, b) {
  if (straight(z, a, b)) return [b];
  const q = [{ x: a.x, y: a.y }],
    seen = new Set();
  let best = q[0];
  for (let k = 0; k < q.length; k++) {
    const t = q[k];
    if (dist(t, b) < dist(best, b)) best = t;
    if (dist(t, b) < 32 && straight(z, t, b)) {
      best = { x: b.x, y: b.y, prev: t };
      break;
    }
    for (const [i, j] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = t.x + i * 23,
        y = t.y + j * 23,
        key = y * 2000 + x;
      if (!seen.has(key) && walk(z, x, y)) {
        seen.add(key);
        q.push({ x, y, prev: t });
      }
    }
  }
  const r = [];
  while (best.prev) {
    r.unshift(pos(best.x, best.y));
    best = best.prev;
  }
  while (r.length > 1 && straight(z, a, r[1])) r.shift();
  return r;
}
export function places(s, now = Date.now()) {
  const z = s.zone,
    list = [];
  function add(id, x, y, label, sprite, size = 72) {
    list.push({ id, x, y, label, sprite, size });
  }
  if (z === 0) {
    add("bay", 102, 508, "风铃海湾", -1);
    add("mira", 579, 415, "米菈", 0, 108);
    if (s.stage < 3) add("fox", 1150, 492, "小满", 1, 76);
    add("forest", 1438, 430, "萤火月林", -1);
    add("bed", 803, 267, "旅店", -1);
    add(
      "garden",
      705,
      828,
      !s.garden ? "铃花田" : s.garden > now ? "生长中" : "可收获",
      -2,
    );
  } else if (z === 1) {
    add("town", 120, 466, "铃兰小镇", -1);
    add(
      "gate",
      795,
      279,
      s.stage < 7 ? "月之门" : "沉星王庭",
      s.stage < 7 ? 2 : -1,
      80,
    );
  } else if (z === 3) {
    add("town", 131, 450, "铃兰小镇", -1);
    add("fish0", 600, 677, "浅滩", -3);
    add("fish1", 861, 461, "长堤", -3);
    add("fish2", 1287, 390, "深湾", -3);
  } else {
    add("back", 763, 870, "萤火月林", -1);
    if (s.stage !== 8)
      add("dragon", 751, 455, s.stage === 9 ? "晚安" : "星龙试炼", 6, 155);
  }
  if (z < 3 && !s.pages[z]) {
    const [x, y] = [
      [250, 493],
      [1134, 697],
      [385, 689],
    ][z];
    add("chest", x, y, "", 7, 67);
  }
  const nodes = [
    [
      [971, 335],
      [489, 633],
      [921, 698],
      [366, 495],
    ],
    [
      [465, 327],
      [936, 762],
      [292, 612],
      [1182, 465],
    ],
    [
      [1162, 382],
      [465, 365],
    ],
    [
      [483, 386],
      [401, 598],
      [792, 276],
    ],
  ][z];
  nodes.forEach(([x, y], i) => {
    const id = "flower" + z + i;
    if (!(s.harvest[id] > now)) add(id, x, y, "", 8, 59);
  });
  return list;
}
