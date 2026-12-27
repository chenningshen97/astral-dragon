// Fish keep their original discovery records. Flowers use real timestamps,
// just like the cottage plots. Reading any view never grants a reward.
import { fish, pier } from "./fishing.js";
import { GIFT_MAP } from "./companions.js";
import { CROPS } from "./cottage.js";
import { lifeIcon } from "./lifeArt.js";

export const flowers = [
  { name: "绯铃兰", seconds: 36, visitor: "蝴蝶" },
  { name: "月光百合", seconds: 54, visitor: "白兔" },
  { name: "金盏菊", seconds: 72, visitor: "小猫" },
];
const guests = [["butterfly", "蝴蝶"], ["rabbit", "白兔"], ["cat", "小猫"], ["fox", "小狐狸"]];
const fishingTips = ["浅滩外圈", "浅滩内圈或长堤外圈", "长堤内圈或深湾外圈", "深湾内圈", "任意钓点，正中金色区"];
const feedInterval = 30000;
const validTime = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e14;
const flowerType = n => Number.isInteger(n) && n >= 0 && n < flowers.length;
const seconds = (until, now) => Math.max(0, Math.ceil((until - now) / 1000));
const win = msg => ({ ok: true, msg });
const fail = msg => ({ ok: false, msg });

const letters = [
  {
    id: "welcome", from: "米菈", title: "窗台上的钥匙", gift: "berry", count: 3,
    when: () => true,
    note: "我把备用钥匙藏在窗台的花盆底下。下次回来，记得先敲两下门。要是听见里面也敲了两下，那就是龙蛋里的小家伙在等你。\n\n捎来一把绯星莓，给你留一颗，剩下的做成果酱吧。",
  },
  {
    id: "foxtail", from: "小满", title: "一半花饼", gift: "honey_cake", count: 1,
    when: s => s.stage >= 3, hint: "唤醒小满",
    note: "还记得你捧着花来找我那天吗？我睁开眼，以为春天长了两只小龙角。\n\n这次轮到我给你送花啦。花已经做成饼了，你要趁热吃！",
  },
  {
    id: "shell", from: "米菈", title: "第一声晚安", gift: "wheat", count: 3,
    when: s => s.cottage.dragon.level > 0, hint: "等雾铃破壳",
    note: "昨晚你家窗边多了一个小影子。你朝它挥挥手，它把两只翅膀都挥起来了。\n\n送你几穗软麦，晒暖了垫在窝底，小龙就能做一个有阳光的梦。",
  },
  {
    id: "tide", from: "米菈", title: "玻璃里的潮汐", gift: "mint", count: 3,
    when: s => s.life.terrace.meals >= 3, hint: "给观赏鱼投喂三次",
    note: "我去海边时听说，鱼只有七次心跳那么长的记忆。我才不信。你才走近玻璃，它们就争着游到你手边了。\n\n附上月薄荷，泡一壶茶，坐下陪它们看会儿海吧。",
  },
  {
    id: "garden", from: "米菈", title: "狐狸的回礼", gift: "star_berry", count: 1,
    when: s => s.life.terrace.album.every(Boolean), hint: "在花册里收齐三种花",
    note: "今天我把你的三枚花签夹进书里，故事就有了香气。你猜，在最后一页我发现了什么？\n\n一枚被尾巴扫得亮闪闪的果子。小狐狸也读过这本书啦。",
  },
  {
    id: "gate", from: "青羽", title: "钥匙的另一面", gift: "dew_tea", count: 1,
    when: s => s.stage >= 7, hint: "和青羽重奏星门的旋律",
    note: "你问我，那天打开星门的旋律有没有第二段。有呀。第一段是「去远方吧」，第二段是「记得回来」。\n\n星茶凉了也能喝。等你回来的路上，我唱给你听。",
  },
  {
    id: "lamp", from: "米菈", title: "码头又亮了", gift: "bell_feather", count: 1,
    when: s => s.echoes.won[3], hint: "完成海湾奇遇「第七次归航」",
    note: "以前每天清早，那位婆婆都会到码头，问今天有没有一封给她的信。今天她只托我把这片羽毛带给你。\n\n「他找得到路了。」她说。",
  },
  {
    id: "paw", from: "小满", title: "门口的小脚印", gift: "berry", count: 4,
    when: s => s.stage >= 3 && (s.life.wild?.cat?.adopted || s.life.wild?.fox?.adopted),
    hint: "小满入队后收养一只小动物",
    note: "我量过了，新来的脚印比我的小一点。所以门口的毯子分它一半，靠炉火的那边也分给它。\n\n不过，等你回家时，第一个扑过去的还得是我。",
  },
  {
    id: "wish", from: "青羽", title: "流星落在哪里", gift: "bell_feather", count: 1,
    when: s => s.stage >= 7 && s.life.wild?.wishes > 0,
    hint: "青羽入队后集齐三枚星晶、实现心愿",
    note: "那晚你闭上眼，有颗流星从你的睫毛上滑过去。我飞去追它，发现它停在了家的方向。\n\n我把一片羽毛留给你。它指向的地方，总有人在等你。",
  },
  {
    id: "twin", from: "小满", title: "尾巴上的第三只结", gift: "star_berry", count: 1,
    when: s => s.stage >= 3 && s.bonds[0] >= 5, hint: "与小满的羁绊达到五级",
    note: "系在尾巴上的丝带太长了，我打了两只结，还是一走路就踩住。想了好久，我决定把剩下的那一段系在你手上。\n\n这样走散的时候，轻轻一拉就好啦。",
  },
  {
    id: "duet", from: "青羽", title: "晨歌的空白", gift: "dew_tea", count: 2,
    when: s => s.stage >= 7 && s.bonds[1] >= 5, hint: "与青羽的羁绊达到五级",
    note: "从前我独自守夜，唱到清晨总要歇一歇。现在那一小段空白里，有你的脚步声，有小满的哈欠，还有门被推开的声音。\n\n带了两份茶。明早一起听听看吧。",
  },
];

export function createTerrace() {
  return {
    tank: [-1, -1, -1], fedAt: null, meals: 0,
    flowers: [null, null, null], chosenFlower: 0, album: [false, false, false],
    read: [], claimed: [], activeLetter: null,
  };
}

function makeFlower(type, plantedAt, watered = false) {
  const readyAt = plantedAt + flowers[type].seconds * (watered ? 500 : 1000);
  return { type, plantedAt, readyAt, watered };
}

export function sanitizeTerrace(raw, s) {
  const t = createTerrace();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return t;
  if (Array.isArray(raw.tank)) {
    for (let i = 0; i < t.tank.length; i++) {
      const id = raw.tank[i];
      if (Number.isInteger(id) && id >= 0 && id < fish.length && s?.fish?.[id] > 0 && !t.tank.includes(id))
        t.tank[i] = id;
    }
  }
  t.fedAt = validTime(raw.fedAt) ? raw.fedAt : null;
  if (Number.isSafeInteger(raw.meals) && raw.meals > 0) t.meals = raw.meals;
  if (flowerType(raw.chosenFlower)) t.chosenFlower = raw.chosenFlower;
  if (Array.isArray(raw.flowers)) {
    t.flowers = t.flowers.map((_, i) => {
      const plant = raw.flowers[i];
      return flowerType(plant?.type) && validTime(plant.plantedAt) ?
        makeFlower(plant.type, plant.plantedAt, plant.watered === true) : null;
    });
  }
  if (Array.isArray(raw.album)) t.album = t.album.map((_, i) => raw.album[i] === true);
  for (const { id } of letters) {
    if (Array.isArray(raw.claimed) && raw.claimed.includes(id)) t.claimed.push(id);
    if (t.claimed.includes(id) || (Array.isArray(raw.read) && raw.read.includes(id))) t.read.push(id);
  }
  if (t.read.includes(raw.activeLetter)) t.activeLetter = raw.activeLetter;
  return t;
}

// 1 butterfly, 2 rabbit, 4 cat and 8 fox. Returning an integer avoids an
// allocation in the renderer. Three distinct flowers call the shy fox.
export function terraceVisitors(s, now = Date.now()) {
  const t = s.life?.terrace;
  if (!t) return 0;
  let mask = 0;
  for (const plant of t.flowers) if (plant && plant.readyAt <= now) mask |= 1 << plant.type;
  if (mask === 7) return 15;
  // Adopted friends roam here even before the matching flowers open.
  if (s.life.wild?.cat?.adopted) mask |= 4;
  if (s.life.wild?.fox?.adopted) mask |= 8;
  return mask;
}
export function terraceFlowerReady(s, now = Date.now()) {
  const t = s.life?.terrace;
  return !!t && t.flowers.some(f => f && f.readyAt <= now && !t.album[f.type]);
}
export function terraceMailReady(s) {
  const t = s.life?.terrace;
  return !!t && letters.some(m => !t.claimed.includes(m.id) && m.when(s));
}
export function terraceReady(s, now = Date.now()) {
  return terraceMailReady(s) || terraceFlowerReady(s, now);
}
export function terraceDeadline(s, now = Date.now()) {
  const t = s.life?.terrace;
  if (!t) return Infinity;
  let due = t.fedAt !== null && t.fedAt + feedInterval > now ? t.fedAt + feedInterval : Infinity;
  for (const plant of t.flowers) if (plant && plant.readyAt > now) due = Math.min(due, plant.readyAt);
  return due;
}

function aquarium(s, t, cmd, now) {
  if (cmd === "feed") {
    if (!t.tank.some(n => n !== -1)) return fail("先从图鉴里选一条鱼吧");
    if (t.fedAt !== null && now < t.fedAt + feedInterval) return fail("鱼儿还没吃完呢");
    t.fedAt = now;
    t.meals++;
    return win(t.meals === 3 ? "水花溅到了窗台上，信箱里传来一声轻响。" : "鱼儿围在你的指尖，吐出一串小气泡。");
  }
  const id = Number(cmd.at(-1));
  if (cmd.startsWith("take:")) {
    const slot = t.tank.indexOf(id);
    if (slot < 0) return fail("这条鱼已经回到图鉴啦");
    t.tank[slot] = -1;
    return win(fish[id] + "已收回图鉴");
  }
  if (!s.fish[id]) return fail("先去风铃海湾钓到这条鱼吧");
  if (t.tank.includes(id)) return fail("鱼缸里已经有它了");
  const slot = t.tank.indexOf(-1);
  if (slot < 0) return fail("鱼缸满了，先收回一条鱼吧");
  t.tank[slot] = id;
  return win(fish[id] + "游进了新家");
}

function tend(t, cmd, now) {
  const [verb, index, seed] = cmd.split(":");
  const i = Number(index);
  if (verb === "seed") {
    t.chosenFlower = i;
    return win("选好" + flowers[i].name + "了，点花圃播种吧");
  }
  const f = t.flowers[i];
  if (verb === "plant" || verb === "replace") {
    const type = Number(seed);
    if (type !== t.chosenFlower) return fail("请重新选择花种");
    if (verb === "replace") {
      if (!f || now < f.readyAt || !t.album[f.type] || f.type === type)
        return fail("开花后制成花签，才能改种别的花");
    } else if (f) return fail("这块花圃已经有花了");
    t.flowers[i] = makeFlower(type, now);
    return win(flowers[type].name + "已播种");
  }
  if (!f) return fail("这里还没有花");
  if (verb === "water") {
    if (f.watered || now >= f.readyAt || now < f.plantedAt) return fail("暂时不需要浇水");
    t.flowers[i] = makeFlower(f.type, f.plantedAt, true);
    return win(t.flowers[i].readyAt <= now ? flowers[f.type].name + "开花啦" : "浇过水啦 · 生长时间减半");
  }
  if (now < f.readyAt) return fail("等一等，花苞还没打开");
  if (t.album[f.type]) return fail("花册里已经有这朵花了");
  t.album[f.type] = true;
  return win("制成" + flowers[f.type].name + "花签 · 花朵留在园中");
}

function giftName(letter) {
  return (GIFT_MAP[letter.gift]?.name || CROPS.find(c => c.id === letter.gift).name) + " ×" + letter.count;
}
function mailbox(s, t, cmd) {
  if (cmd === "back") {
    t.activeLetter = null;
    return win("已收好来信");
  }
  const [action, id] = cmd.split(":");
  const letter = letters.find(m => m.id === id);
  if (!letter || !letter.when(s)) return fail("这封信还在路上");
  if (action === "open") {
    t.activeLetter = id;
    if (!t.read.includes(id)) t.read.push(id);
    return win("拆开了" + letter.from + "的来信");
  }
  if (t.activeLetter !== id || !t.read.includes(id)) return fail("先拆开这封信吧");
  if (t.claimed.includes(id)) return fail("这份礼物已经收下了");
  const bag = GIFT_MAP[letter.gift] ? s.companion.gifts : s.cottage.pantry;
  if (bag[letter.gift] + letter.count > 999) return fail("礼物先留在信里，腾出空间再来吧");
  bag[letter.gift] += letter.count;
  t.claimed.push(id);
  return win("收到了" + letter.from + "的" + giftName(letter));
}

export function terraceAction(s, cmd, now = Date.now()) {
  const t = s.life?.terrace;
  if (!t || typeof cmd !== "string" || cmd.length > 32 || !validTime(now))
    return fail("无法完成这次操作");
  if (cmd === "feed" || /^(stock|take):[0-4]$/.test(cmd)) return aquarium(s, t, cmd, now);
  if (/^(seed|water|press):[0-2]$/.test(cmd) || /^(plant|replace):[0-2]:[0-2]$/.test(cmd))
    return tend(t, cmd, now);
  if (cmd === "back" || /^(open|claim):[a-z]+$/.test(cmd)) return mailbox(s, t, cmd);
  return fail("找不到这个选项");
}

function btn(action, label, disabled = false, cls = "", aria = "") {
  return `<button type="button" class="${cls}" data-action="terrace:${action}"${aria ? ` aria-label="${aria}"` : ""}${disabled ? " disabled" : ""}>${label}</button>`;
}
function tankPage(s, t, now) {
  const occupied = t.tank.filter(n => n >= 0).length;
  const until = t.fedAt === null ? 0 : t.fedAt + feedInterval;
  const feedText = until <= now ? "投喂" : `<span data-until="${until}">${seconds(until, now)} 秒</span>`;
  const rows = fish.map((name, i) => {
    const owned = s.fish[i] > 0, resident = t.tank.includes(i);
    const hint = owned ? "钓获 " + s.fish[i] + " 次" : fishingTips[i];
    const action = resident ? "收回" : owned ? occupied === 3 ? "已满" : "放养" : "待钓";
    return `<div class="terrace-row${owned ? "" : " undiscovered"}">
      ${lifeIcon("fish" + i)}<div><b>${name}</b><small>${hint}</small></div>
      ${btn((resident ? "take:" : "stock:") + i, action, !owned || (!resident && occupied === 3),
        resident ? "current" : owned ? "honey" : "", action + name)}
    </div>`;
  }).join("");
  const intro = occupied ? "点「收回」能腾出空位。放养和收回都保留图鉴记录与鲜鱼餐。" :
    s.fish.some(Boolean) ? "从图鉴挑选三种鱼，点「放养」就能看它们游进新家。" :
    "先到海湾钓鱼，回来点「放养」。在金色区正中收线，就能钓到龙鱼。";
  return `<section class="terrace">
    <h3>潮汐水族箱<small>放养 ${occupied} / 3</small></h3><p>${intro}</p>
    <div class="home-toggles pier-links">${pier.map((n, i) => `<button type="button" data-action="pier${i}">去${n}</button>`).join("")}</div>
    ${occupied ? `<div class="terrace-feed"><div><b>给鱼喂食</b><small>每 30 秒可投喂一次 · 累计 ${t.meals} 次</small></div>
      ${btn("feed", feedText, now < until, "honey")}</div>` : ""}
    ${rows}
  </section>`;
}
// The seed pouch is a field guide only. Care actions require standing
// next to a bed and are dispatched in the walking scene.
function flowersPage(s,t,now) {
  const visitors=terraceVisitors(s,now);
  const list=guests.map(([id,name],i)=>
    `<div class="${visitors & (1<<i) ? "" : "undiscovered"}">${lifeIcon(id)}<small>${name}</small></div>`).join("");
  const beds=t.flowers.map((f,i)=>{
    if(!f) return `<small>花圃 ${i+1}　空</small>`;
    const status=f.readyAt>now ? `<span data-until="${f.readyAt}">${seconds(f.readyAt,now)} 秒</span>` :
      t.album[f.type] ? "盛开" : "可制花签";
    return `<small>${i+1}　${flowers[f.type].name} · ${status}</small>`;
  }).join("");
  return `<section class="terrace"><p>花签 ${t.album.filter(Boolean).length} / 3　·　花间访客</p>
    <div class="garden-guests">${list}</div>${beds}</section>`;
}

function correspondent(name) {
  const icon = name === "米菈" ? "mira-stamp" : name === "小满" ? "friend-0" : "friend-1";
  return `<i class="home-friend ${icon}" aria-hidden="true"></i>`;
}
function mailPage(s, t) {
  const received = letters.filter(m => m.when(s));
  const letter = received.find(m => m.id === t.activeLetter);
  if (letter) {
    const owned = t.claimed.includes(letter.id);
    return `<section class="terrace">
      <header>${btn("back", "‹ 信箱", false, "mail-back")}<small>${owned ? "已收藏" : "有一份随信礼物"}</small></header>
      <article class="folded-paper">
        <h3>${letter.title}</h3>
        <p>露弥，</p><p>${letter.note.replaceAll("\n", "<br>")}</p>
        <footer>${letter.from}${correspondent(letter.from)}</footer>
      </article>
      <div class="mail-gift">${lifeIcon("letter")}
        <div><small>${GIFT_MAP[letter.gift] ? "伙伴礼物" : "田园食材"}</small><b>${giftName(letter)}</b></div>
        ${btn("claim:" + letter.id, owned ? "已收下" : "收下", owned, "honey")}
      </div>
    </section>`;
  }
  const incoming = letters.find(m => !received.includes(m));
  const rank = m => t.claimed.includes(m.id) ? 2 : t.read.includes(m.id) ? 1 : 0;
  const inbox = received.sort((a, b) => rank(a) - rank(b)).map(m => {
    const status = rank(m);
    const text = ["拆信", "待收礼", "重读"][status];
    return btn("open:" + m.id, correspondent(m.from) +
      `<span><small>${m.from} · ${["未读", "已读", "已收藏"][status]}</small><b>${m.title}</b></span><em>${text} ›</em>`,
      false, "envelope" + (status === 0 ? " sealed" : ""));
  }).join("");
  return `<section class="terrace">
    <h3>风铃信箱<small>来信 ${received.length} / ${letters.length}</small></h3>
    <p>一路上的经历会带来新信件。拆信后别忘了收下礼物。</p>
    ${inbox}
    <div class="postscript">${lifeIcon("letter")}<div><b>${incoming ? "等一封回信" : "信匣已满"} </b>
    <small>${incoming ? incoming.hint + "，就有新信了。" : "你收齐了所有来信，随时可以重读。"}</small></div></div>
  </section>`;
}

export function terracePage(s, tab, now = Date.now()) {
  const t = s.life?.terrace;
  if (!t) return "";
  if (tab === "tank") return tankPage(s, t, now);
  if (tab === "flowers") return flowersPage(s, t, now);
  if (tab === "mail") return mailPage(s, t);
  return "";
}

// Run on the existing low-frequency HUD tick. The parent replaces a page at
// terraceDeadline; a running countdown never steals focus or any scroll gesture.
export function tickTerrace(page, now = Date.now()) {
  for (const label of page.querySelectorAll(".terrace [data-until]")) {
    const text = seconds(Number(label.dataset.until), now) + " 秒";
    if (label.textContent !== text) label.textContent = text;
  }
}
