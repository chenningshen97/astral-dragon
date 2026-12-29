import {household220} from "./homeCalendar220.js";
import {refuge218,cookDish} from "./homeNest218.js";
import {acreState,newSeeds,stock21,noteHarvest,yield21} from "./homestead21.js";
import { nursery, farmProducts, specialties, ranchState, jobs, newPieces } from "./homeCatalog2.js";
// The cottage belongs to a story slot. Only the weather uses offset (seconds).
// Crops and the egg use real deadlines (milliseconds) so they grow offline.
// Querying their state never pays out a reward or modifies the save.
import { ensureCompanion, isCompanionUnlocked } from "./companions.js";
import { grantMaterial } from "./dragon.js";

export const PLOT_COUNT = 9;
// Price is per piece. The original two-piece harvest and three-coin
// bonus stay independent of the player's decision to sell or cook.
export const CROPS = [
  { id: "berry", name: "绯星莓", seconds: 36, price: 1 },
  { id: "wheat", name: "金铃麦", seconds: 60, price: 2 },
  { id: "mint", name: "月薄荷", seconds: 84, price: 3 },
  { id: "carrot", name: "胡萝卜", seconds: 45, price: 1 },
  { id: "pumpkin", name: "南瓜", seconds: 126, price: 6 },
  { id: "tomato", name: "番茄", seconds: 72, price: 3 },
  { id: "corn", name: "玉米", seconds: 108, price: 5 },
  { id: "eggplant", name: "茄子", seconds: 144, price: 7 },
  { id: "melon", name: "西瓜", seconds: 180, price: 9 },
];
export const RECIPES = [
  { id: "jam", name: "绯莓果酱", needs: { berry: 2 }, effect: "绯红药水 ×1", output: "potions" },
  { id: "bread", name: "铃兰花蜜糕", needs: { wheat: 2, berry: 1 }, effect: "小满喜爱的礼物 ×1", output: "honey_cake" },
  { id: "tea", name: "晨露星茶", needs: { mint: 2, berry: 1 }, effect: "青羽喜爱的礼物 ×1", output: "dew_tea" },
  { id: "soup", name: "南瓜浓汤", needs: { pumpkin: 1, corn: 1 }, effect: "绯红药水 ×1", output: "potions" },
  { id: "cake", name: "玉米胡萝卜糕", needs: { corn: 1, carrot: 2 }, effect: "铃兰花蜜糕 ×1", output: "honey_cake" },
  { id: "stew", name: "番茄烩茄子", needs: { tomato: 2, eggplant: 1 }, effect: "绯红药水 ×1", output: "potions" },
  { id: "juice", name: "西瓜薄荷饮", needs: { melon: 1, mint: 1 }, effect: "晨露星茶 ×1", output: "dew_tea" },
];
export const ALL_CROPS = CROPS.concat(nursery);
export const PRODUCTS = ALL_CROPS.concat(farmProducts);
// Keep the 2.0 catalogue stable for the original museum awards and seed hotkeys.
export const FIELD_CROPS = ALL_CROPS.concat(newSeeds);
export const MARKET_GOODS = PRODUCTS.concat(newSeeds,stock21);
export const ALL_RECIPES = RECIPES.concat(specialties);
const goods = new Map(MARKET_GOODS.map(v=>[v.id,v]));
export const FURNITURE = [
  { id: "lamp", name: "月盏灯", price: 0 },
  { id: "shelf", name: "旧时书架", price: 0 },
  { id: "chair", name: "云朵椅", price: 0 },
  { id: "desk", name: "樱木书桌", price: 36 },
  { id: "planter", name: "铃兰花盆", price: 28 },
  { id: "globe", name: "银轨星仪", price: 60 },
  { id: "harp", name: "风弦竖琴", price: 78 },
  { id: "bed", name: "星纱小床", price: 72 },
  { id: "pond", name: "镜月小池", price: 96 },
];
export const ANCHORS = [
  "后排左", "后排中", "后排右",
  "中排左", "中排中", "中排右",
  "前排左", "前排中", "前排右",
];

const INCUBATION = 120000;
const WARM_INTERVAL = 20000;
const FEEDS = [0, 3, 5, 0];
const INVENTORY_CAP = 999;
const MAX_TIME = 1e14;
const MAX_COINS = 1e14; // Upper bound accepted by story.parseSave.
const cropById = (id) => FIELD_CROPS.find((crop) => crop.id === id);
const furnitureById = (id) => FURNITURE.find((item) => item.id === id);
const record = (value) => value != null && typeof value === "object" && !Array.isArray(value);
const int = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const secondsLeft = (until, now) => Math.max(0, Math.ceil((until - now) / 1000));
const win = (msg) => ({ ok: true, msg });
const fail = (msg) => ({ ok: false, msg });

function egg() {
  return { startedAt: null, readyAt: 0, warmedAt: null, level: 0, feeds: 0 };
}
export function createCottage() {
  return {
    offset: 0,
    ranch: ranchState(),
    refuge: refuge218(),
    household: household220(),
    acre: acreState(),
    plots: Array(PLOT_COUNT).fill(null),
    pantry: { berry: 2, wheat: 1, mint: 1, carrot: 0, pumpkin: 0, tomato: 0, corn: 0, eggplant: 0, melon: 0 },
    dragon: egg(),
    owned: ["lamp", "chair", "shelf"],
    layout: ["shelf", null, "lamp", "chair", null, null, null, null, null],
    guest: -1,
  };
}

export function canInvite(s, index) {
  return (index === 0 || index === 1) && isCompanionUnlocked(s, index);
}
export function hasTrophy(s) {
  return s.stage >= 9 || s.trial > 0;
}

function cleanPlot(plot) {
  const crop = cropById(plot?.crop);
  if (!crop || !int(plot.plantedAt, MAX_TIME)) return null;
  const watered = plot.watered === true;
  // Rebuild the deadline from known crop rules; malformed deadlines cannot
  // lock a bed forever or turn an unplanted bed into a ripe crop.
  const readyAt = plot.plantedAt + crop.seconds * 1000 * (watered ? 2 / 3 : 1);
  const clean={ crop: crop.id, plantedAt: plot.plantedAt, watered, readyAt };
  if(watered&&(plot.grade===1||plot.grade===2))clean.grade=plot.grade;
  return clean;
}
export function sanitizeCottage(raw, saveContext = null) {
  const c = createCottage();
  if (!record(raw)) return c;
  if (Number.isFinite(raw.offset) && raw.offset >= 0 && raw.offset <= MAX_TIME)
    c.offset = raw.offset;
  if (Array.isArray(raw.plots))
    c.plots = c.plots.map((_, i) => cleanPlot(raw.plots[i]));
  c.ranch=ranchState(raw.ranch);
  c.refuge=refuge218(raw.refuge);
  c.household=household220(raw.household);
  c.acre=acreState(raw.acre);
  if (record(raw.pantry)) {
    for (const { id } of MARKET_GOODS) {
      if(!Object.hasOwn(raw.pantry,id)&&!Object.hasOwn(c.pantry,id))continue;
      const n = raw.pantry[id];
      c.pantry[id] = int(n, Number.MAX_SAFE_INTEGER) ? Math.min(n, INVENTORY_CAP) : 0;
    }
  }
  const d = raw.dragon;
  if (record(d) && int(d.level, 3)) {
    if (d.level > 0) {
      c.dragon.level = d.level;
      if (int(d.feeds, FEEDS[d.level] - 1)) c.dragon.feeds = d.feeds;
    } else if (int(d.startedAt, MAX_TIME)) {
      c.dragon.startedAt = d.startedAt;
      const end = d.startedAt + INCUBATION;
      c.dragon.readyAt = int(d.readyAt, end) && d.readyAt >= d.startedAt ? d.readyAt : end;
      c.dragon.warmedAt = int(d.warmedAt, c.dragon.readyAt) && d.warmedAt >= d.startedAt
        ? d.warmedAt : d.startedAt;
    }
  }
  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) {
      if ((furnitureById(id)||newPieces.has(id)) && !c.owned.includes(id)) c.owned.push(id);
    }
  }
  if (Array.isArray(raw.layout)) {
    c.layout = ANCHORS.map((_, i) => {
      const id = raw.layout[i];
      return furnitureById(id) && c.owned.includes(id) && raw.layout.indexOf(id) === i ? id : null;
    });
  }
  if (saveContext && canInvite(saveContext, raw.guest)) c.guest = raw.guest;
  return c;
}

export function plotStatus(plot, now = Date.now()) {
  if (!plot) return { ready: false, remaining: 0, progress: 0 };
  const remaining = secondsLeft(plot.readyAt, now);
  const elapsed = Math.max(0, now - plot.plantedAt);
  const progress = Math.min(1, elapsed / (plot.readyAt - plot.plantedAt));
  return { ready: !remaining, remaining, progress };
}
// No allocations in the farm renderer. Watering advances the same clock
// used by harvesting; no second progress field has to be saved.
export function cropStage(plot, now = Date.now()) {
  if (!plot) return -1;
  if (now >= plot.readyAt) return 3;
  const elapsed = (now - plot.plantedAt) * 3;
  const duration = plot.readyAt - plot.plantedAt;
  return elapsed < duration ? 0 : elapsed < duration * 2 ? 1 : 2;
}
export function dragonStatus(c, now = Date.now()) {
  const { startedAt, readyAt, warmedAt, level, feeds } = c.dragon;
  const started = startedAt !== null;
  const remaining = started ? secondsLeft(readyAt, now) : 0;
  const ready = started && !remaining;
  const warmIn = started && !ready ? secondsLeft(warmedAt + WARM_INTERVAL, now) : 0;
  const needed = FEEDS[level];
  const progress = level ? (needed ? feeds / needed : 1)
    : started ? Math.min(1, Math.max(0, 1 - (readyAt - now) / INCUBATION)) : 0;
  return { level, started, ready, remaining, warmIn, feeds, needed, progress };
}

// Only deliberate care and completed work warm the egg. Return the savings
// in the action message so the player can discover the link with cooking.
function warmBy(c, now, seconds) {
  const d = c.dragon;
  if (d.startedAt === null || now < d.startedAt || now >= d.readyAt) return "";
  const saved = Math.min(d.readyAt - now, seconds * 1000);
  d.readyAt -= saved;
  return d.readyAt === now ? " · 可以破壳了" : " · 孵化 −" + seconds + " 秒";
}

function tend(s, action, bed, seed, now) {
  const c = s.cottage;
  const plot = c.plots[bed];
  if (action === "plant") {
    const crop = cropById(seed);
    if (!crop) return fail("没有这种种子");
    if (plot) return fail("这块地已经播种");
    c.plots[bed] = {
      crop: seed, plantedAt: now, readyAt: now + crop.seconds * 1000, watered: false,
    };
    if(c.ranch.irrigation){
      c.plots[bed].watered=true;
      c.plots[bed].readyAt-=crop.seconds*1000/3;
    }
    return win(crop.name + (c.ranch.irrigation?"已播种 · 水车灌溉":"已播种"));
  }
  if (!plot) return fail("先在这块地播种吧");
  const crop = cropById(plot.crop);
  if (action === "water") {
    if (plot.readyAt <= now) return fail("已经成熟，可以采收了");
    if (plot.watered) return fail("这株已经浇过水了");
    plot.watered = true;
    plot.readyAt -= crop.seconds * 1000 / 3;
    return win(plot.readyAt <= now ? crop.name + "成熟了" : "已浇水 · 生长缩短 " + crop.seconds / 3 + " 秒");
  }
  if (now < plot.readyAt) return fail("再等 " + secondsLeft(plot.readyAt, now) + " 秒就能采收");
  const amount=yield21(plot);
  if ((c.pantry[crop.id]??0) + amount > INVENTORY_CAP) return fail("食材罐满了，先卖些作物或做份料理吧");
  if (s.coins + 3 > MAX_COINS) return fail("金币已满，先腾出空间再采收吧");
  c.plots[bed] = null;
  c.pantry[crop.id] = (c.pantry[crop.id]??0)+amount;
  noteHarvest(s,bed,plot);
  s.coins += 3;
  return win(crop.name + " ×"+amount+" · 金币 +3" + warmBy(c, now, 5));
}

function sell(s, id, all) {
  const crop = goods.get(id);
  if (!crop) return fail("集市不收这种物品");
  const pantry = s.cottage.pantry;
  const stock = pantry[id];
  if (!int(stock, INVENTORY_CAP) || !stock) return fail("没有可以出售的" + crop.name);
  const count = all ? stock : 1;
  const income = count * crop.price;
  if (!int(s.coins, MAX_COINS - income)) return fail("金币已满，先腾出空间再出售吧");
  pantry[id] -= count;
  s.coins += income;
  return win("已售出" + crop.name + " ×" + count + " · 金币 +" + income);
}

function cook(s, id, now) {
  const recipe = ALL_RECIPES.find((r) => r.id === id);
  if (!recipe) return fail("找不到这张食谱");
  const c = s.cottage;
  const ingredients = Object.entries(recipe.needs);
  for (const [crop, count] of ingredients) {
    const available = c.pantry[crop] ?? 0;
    if (available < count)
      return fail("还缺 " + (count - available) + " 份" + goods.get(crop).name);
  }
  const inventory = recipe.output === "potions" ? s : ensureCompanion(s).gifts;
  if (inventory[recipe.output] >= INVENTORY_CAP) return fail("背包里已经装满了");
  for (const [crop, count] of ingredients) c.pantry[crop] -= count;
  inventory[recipe.output]++;
  return win(recipe.name + " · " + recipe.effect + warmBy(c, now, 8));
}

function tendDragon(s, action, id, now) {
  const c = s.cottage;
  const d = c.dragon;
  if (action === "warm") {
    if (d.level) return fail("雾铃已经破壳了");
    if (d.startedAt === null) {
      d.startedAt = d.warmedAt = now;
      d.readyAt = now + INCUBATION;
      return win("蛋壳传来微弱的心跳 · 采收与料理也能加快孵化");
    }
    const state = dragonStatus(c, now);
    if (state.ready) return fail("可以破壳了");
    if (state.warmIn) return fail("再等 " + state.warmIn + " 秒就能温蛋");
    d.warmedAt = now;
    return win("龙蛋轻轻晃了晃" + warmBy(c, now, 12));
  }
  if (action === "hatch") {
    if (d.level) return fail("雾铃已经破壳了");
    if (d.startedAt === null) return fail("先温暖这枚龙蛋吧");
    if (now < d.readyAt) return fail("蛋壳里传来轻轻的啄击声");
    c.dragon = { ...egg(), level: 1 };
    return win("雾铃破壳了！它把你的手心当成了窝");
  }
  const crop = cropById(id);
  if (!crop) return fail("雾铃不吃这种食物");
  if (!d.level) return fail("等雾铃破壳后再喂食吧");
  if (d.level === 3) return fail("雾铃已经长大啦");
  if (!c.pantry[id]) return fail("先去田里收些" + crop.name + "吧");
  c.pantry[id]--;
  if (++d.feeds < FEEDS[d.level]) return win("雾铃吃掉了一份" + crop.name);
  d.feeds = 0;
  d.level++;
  if (d.level === 2) {
    s.coins += 30;
    return win("雾铃第一次拍动翅膀 · 金币 +30");
  }
  grantMaterial(s, "starlight");
  return win("雾铃衔回了礼物 · 星辉结晶 ×1");
}

function furnish(s, action, id, slot) {
  const c = s.cottage;
  const item = furnitureById(id);
  if (!item) return fail("找不到这件家具");
  if (action === "buy") {
    if (c.owned.includes(id)) return fail("已经拥有" + item.name);
    if (s.coins < item.price) return fail("金币不足");
    s.coins -= item.price;
    c.owned.push(id);
    return win("已购入" + item.name + " · 选一个位置摆放吧");
  }
  if (!c.owned.includes(id)) return fail("还没有这件家具");
  const old = c.layout.indexOf(id);
  if (action === "store") {
    if (old === -1) return fail("这件家具已经收起");
    c.layout[old] = null;
    return win("已收起" + item.name);
  }
  if (old === slot) return fail("已经摆在这里");
  // Moving between occupied tiles swaps; placing from storage sends the
  // displaced item to storage. Neither case creates or destroys furniture.
  const other = c.layout[slot];
  if (old !== -1) c.layout[old] = other;
  c.layout[slot] = id;
  if (other) return win(old === -1 ? furnitureById(other).name + "已收起" : "两件家具交换了位置");
  return win(item.name + "已摆在" + ANCHORS[slot]);
}

export function jobStatus(c,id,now) {
  const job=Object.hasOwn(jobs,id)?jobs[id]:null;
  if(!job)return null;
  const at=c.ranch.schedule[id],ready=!!at&&now>=at;
  const text=!at?job.verb:ready?job.collect:"成长中";
  const detail=!at?(job.need?goods.get(job.need).name+" × "+job.cost:"每次采摘后重新结果"):
    ready?goods.get(job.item).name+" × "+job.amount:secondsLeft(at,now)+" 秒后可"+job.collect;
  return [text,at&&!ready?null:id,detail];
}
function husbandry(c,id,now) {
  const job=Object.hasOwn(jobs,id)?jobs[id]:null;
  if(!job)return fail("找不到生产设施");
  const schedule=c.ranch.schedule,stock=c.pantry,at=schedule[id];
  if(!at){
    if(job.need){
      if(!(stock[job.need]>=job.cost))return fail("还需要"+goods.get(job.need).name+" × "+job.cost);
      stock[job.need]-=job.cost;
    }
    schedule[id]=now+job.seconds*1000;
    return win(job.verb+" · "+job.seconds+" 秒后可"+job.collect);
  }
  if(now<at)return fail("再等 "+secondsLeft(at,now)+" 秒");
  const n=(stock[job.item]??0)+job.amount;
  if(n>INVENTORY_CAP)return fail("先在厨房或集市腾出一些空间");
  stock[job.item]=n;
  if(job.tree)schedule[id]=now+job.seconds*1000;
  else delete schedule[id];
  return win(goods.get(job.item).name+" ×"+job.amount+" · 已放入食材篮");
}

// Commands originate from delegated button clicks. Reject unknown IDs,
// extra arguments and malformed indices before touching the story slot.
export function cottageAction(s, id, now = Date.now()) {
  if (typeof id !== "string" || id.length > 40 || !int(now, MAX_TIME))
    return fail("无法执行这次操作");
  const args = id.split(":");
  const [action, a, b] = args;
  if (id==="wheel" || id==="helper"){
    const c=s.cottage,helper=id==="helper",flag=helper?"helper":"irrigation";
    if(helper&&!(s.nian?.wins&&s.nian.follow))return fail("先邀请小年兽同行");
    const on=c.ranch[flag]=!c.ranch[flag];
    if(on&&helper)c.ranch.irrigation=false;
    if(on&&!helper){
      c.ranch.helper=false;
      for(const p of c.plots)if(p&&!p.watered&&p.readyAt>now){
        p.watered=true;
        p.readyAt-=cropById(p.crop).seconds*1000/3;
      }
    }
    return win(helper?(on?"小年兽会寻找干燥的田地，帮忙浇水":"让小年兽歇一会儿"):(on?"水车开始转动，新种子也会自动浇水":"已切换到手工浇水"));
  }
  if (action==="ranch" && args.length===2)return husbandry(s.cottage,a,now);
  if (args.some((arg) => !arg)) return fail("参数不完整");
  if (args.length === (action === "plant" ? 3 : 2) && /^[0-8]$/.test(a)
    && (action === "plant" || action === "water" || action === "harvest"))
    return tend(s, action, Number(a), b, now);
  if (args.length === 2 && (action === "sell" || action === "sellall")) return sell(s, a, action === "sellall");
  if(/^feast:[0-3]$/.test(id)){
    const out=cookDish(s,+id.at(-1));
    if(out.ok)out.msg+=warmBy(s.cottage,now,8);
    return out;
  }
  if (args.length === 2 && action === "cook") return cook(s, a, now);
  if (id === "warm" || id === "hatch" || (args.length === 2 && action === "feed"))
    return tendDragon(s, action, a, now);
  if (args.length === 2 && action === "invite" && /^(?:-1|0|1)$/.test(a)) {
    const index = Number(a);
    if (index !== -1 && !canInvite(s, index))
      return fail(index ? "请先重奏星门的旋律" : "请先唤醒小满");
    if (s.cottage.guest === index) return fail("客厅里已经安排好啦");
    s.cottage.guest = index;
    return win(index === -1 ? "伙伴先回去休息了" : (index ? "青羽" : "小满") + "来小屋作客了");
  }
  if (args.length === 2 && (action === "buy" || action === "store"))
    return furnish(s, action, a);
  if (args.length === 3 && action === "place" && /^[0-8]$/.test(b))
    return furnish(s, action, a, Number(b));
  return fail("无法执行这次操作");
}
