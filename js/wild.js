import { lifeIcon } from "./lifeArt.js";
// 星野 · Shard sites persist past dawn, and each animal moves once.
// Coordinates stay stable between refreshes so a journey survives a watch change.
import { weatherAt, timeSkip } from "./weather.js";
import { grantMaterial } from "./dragon.js";

const animals = {
  cat: {
    name: "泡芙", species: "小猫", food: "鲜鱼餐",
    intro: "沙地里留着一串梅花印。听见脚步，小猫立刻把一只贝壳藏在身后。",
    trail: "它叼起贝壳跑向长堤，又折回来等你。原来是想带你去看什么。",
    clue: "它把贝壳推到你脚边，眼睛一眨不眨地盯着贝壳里那截探出来的小钳子。",
    choices: ["收起贝壳", "送寄居蟹回浅水"], answer: 1,
    retry: "小猫用两只前爪按住了你的手。壳里还住着一位小客人呢。",
    play: "寄居蟹划着水走远了。泡芙第一次放心地在你脚边翻了个身。",
    home: "“喵。”它把捡来的第二枚空贝壳送给了你。这一次，里面只有海浪声。",
  },
  fox: {
    name: "柚灯", species: "小狐狸", food: "绯星莓",
    intro: "一条蓬松的尾巴从花丛里探出来，尾尖跟着远处的风铃，一下一下打着拍子。",
    trail: "小狐狸跑向镇东的风口，脖子上的铃铛竟然一点也不响。",
    clue: "它低头把脖子递给你。细草缠住了小小的铃舌，远处的风铃又响了一次。",
    choices: ["解开细草", "摇摇铃铛"], answer: 0,
    retry: "小狐狸缩了缩脖子。得先看看铃舌上缠着什么。",
    play: "叮！它飞快地转了两圈，接着把湿漉漉的鼻尖贴在你手上。",
    home: "柚灯跑到你前面，走三步就回一次头。从今天起，小屋会多一道铃声。",
  },
};
const wishes = [
  { title: "愿旅人平安", gift: "星辉结晶 ×2", story: "细碎的光在你掌心聚拢，变成两颗温热的星辉结晶。" },
  { title: "愿潮水带回远信", gift: "月华龙鳞 ×1", story: "海浪翻开一页银白的信纸，上面只有一枚月华龙鳞。" },
  { title: "愿炉火常明", gift: "星矿 ×5", story: "流星钻进了岩层，留下五枚带着炉火余温的星矿。" },
];
const sites = {
  cat:  [3, 391, 470, "海湾西滩"],
  cat2: [3, 574, 484, "海湾长堤入口"],
  fox:  [0, 649, 686, "小镇花田北侧"],
  fox2: [0, 1335, 446, "小镇东风口"],
  star: [0, 811, 697, "小镇南广场"],
  gem0: [0, 542, 301, "小镇西北坡"],
  gem1: [3, 269, 400, "海湾西岸"],
  gem2: [3, 693, 606, "海湾东沙洲"],
};
export const WILD_SITES = Object.fromEntries(Object.entries(sites).map(([id,[zone,x,y,place]]) => {
  const animal = animals[id.slice(0,3)], shrine = id === "star";
  return [id, Object.freeze({
    id: "wild_" + id, sprite: -10, wild: id, zone, x, y, place,
    size: animal ? 75 : shrine ? 88 : 62,
    label: animal ? animal.name : shrine ? "祈星台" : "陨落星晶",
  })];
}));
const gems = ["gem0","gem1","gem2"];
const hearts = ["♡ ♡ ♡ ♡","♥ ♡ ♡ ♡","♥ ♥ ♡ ♡","♥ ♥ ♥ ♡","♥ ♥ ♥ ♥"];
const friend = () => ({ bond: 0, played: false, scented: false, cuddled: false, fed: false, adopted: false });
const count = n => Number.isSafeInteger(n) && n >= 0 ? Math.min(999999, n) : 0;
const pop = n => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);

export function createWild() {
  return { cat: friend(), fox: friend(), wish: -1, mask: 0, wishes: 0, shards: 0, next: 0 };
}

export function sanitizeWild(raw) {
  const w = createWild();
  for (const id of ["cat", "fox"]) {
    const f = raw?.[id];
    if (!f || !count(f.bond)) continue;
    const p = w[id];
    p.played = f.played === true;
    p.scented = f.scented === true;
    p.fed = f.fed === true;
    p.cuddled = !p.scented && p.played && f.cuddled === true;
    p.bond = 1 + Number(p.played) + Number(p.scented || p.cuddled) + Number(p.fed);
    p.adopted = f.adopted === true && p.bond === 4 && p.played;
  }
  if (Number.isInteger(raw?.wish) && raw.wish >= 0 && raw.wish < wishes.length) {
    w.wish = raw.wish;
    w.mask = count(raw.mask) < 7 ? count(raw.mask) : 0;
  }
  w.wishes = Math.min(333330, count(raw?.wishes));
  w.shards = w.wishes * 3 + pop(w.mask);
  if (w.wishes && Number.isFinite(raw?.next) && raw.next > 0) w.next = raw.next;
  return w;
}

export function hasShower(s) {
  const sky = weatherAt(s);
  return sky.night && sky.weather === "clear";
}
function remaining(s) {
  const left = s.life.wild.next - s.clock;
  // An invalid imported deadline must never lock the journal permanently.
  return left > 0 && left <= 240.0001 ? Math.ceil(Math.min(240, left)) : 0;
}
export function showerWait(s) {
  const wait = timeSkip(s, "night", "clear");
  if (wait) return wait;
  const next = timeSkip({ ...s, clock: s.clock + 15 }, "night", "clear");
  return next ? next + 15 : 0;
}
export function wildVisible(s, key) {
  const w = s.life?.wild;
  const site = WILD_SITES[key];
  if (!w || !site || site.zone !== s.zone) return false;
  if (key === "star") return w.wish < 0 && hasShower(s) && !remaining(s);
  const i = gems.indexOf(key);
  if (i >= 0) return w.wish >= 0 && !(w.mask & (1 << i));
  const pet = w[key.slice(0,3)];
  return !pet.adopted && !!pet.bond === (key.length === 4);
}

export function addWildSites(s, list) {
  if (!s.life?.wild) return;
  for (const key in WILD_SITES) if (wildVisible(s,key)) list.push(WILD_SITES[key]);
}

export function wildTarget(s, key) {
  const w = s.life.wild;
  if (key === "cat" || key === "fox") {
    if (!w[key].adopted) return WILD_SITES[key + (w[key].bond ? "2" : "")];
  }
  if (key === "star") {
    if (w.wish >= 0) return WILD_SITES[gems.find((_,i) => !(w.mask & (1 << i)))];
    if (!remaining(s)) return WILD_SITES.star;
  }
}

const foodCount = (s,id) => id === "cat" ? s.meals : s.cottage.pantry.berry;

// Only a marker in the current zone can be acted on. The engine separately
// checks distance, trial status and the identity of the current interaction.
export function visitWild(s, key, action) {
  if (!wildVisible(s,key)) return;
  const w = s.life.wild;
  if (key === "star") {
    if (!/^wish:[012]$/.test(action)) return;
    w.wish = Number(action.at(-1));
    return "wish";
  }
  const index = gems.indexOf(key);
  if (index >= 0) {
    if (action !== "pick") return;
    w.mask |= 1 << index;
    w.shards++;
    if (w.mask !== 7) return "gem";
    const gift = w.wish;
    if (gift === 2) s.ore += 5;
    else grantMaterial(s, gift ? "moonscale" : "starlight", gift ? 1 : 2);
    w.wishes++;
    w.next = s.clock + 240;
    w.wish = -1;
    w.mask = 0;
    return "gift" + gift;
  }
  const id = key.slice(0,3), f = w[id], animal = animals[id];
  if (!f.bond) {
    if (action !== "hello") return;
    f.scented = !!s.life.terrace?.album?.some(Boolean);
    f.bond = f.scented ? 2 : 1;
    return "hello";
  }
  if (action === "feed" && !f.fed && foodCount(s,id) > 0) {
    if (id === "cat") s.meals--;
    else s.cottage.pantry.berry--;
    f.fed = true;
    f.bond++;
    return "feed";
  }
  if (/^play:[01]$/.test(action) && !f.played) {
    if (Number(action.at(-1)) !== animal.answer) return "retry";
    f.played = true;
    f.bond++;
    return "play";
  }
  if (action === "cuddle" && !f.cuddled && !f.scented && f.played) {
    f.cuddled = true;
    f.bond++;
    return "cuddle";
  }
  if (action === "adopt" && f.bond === 4 && f.played) {
    f.adopted = true;
    return "adopt";
  }
}

const button = (key, label, disabled = false) =>
  `<button type="button" data-action="wild:${key}"${disabled ? " disabled" : ""}>${label}</button>`;
const card = (id, icon, caption, title, text, line, label, disabled = false) =>
  `<article class="echo-card" data-won="${disabled}">
    ${lifeIcon(icon)}<div><small>${caption}</small><h4>${title}</h4><p>${text}</p><small>${line}</small></div>
    ${button("go:" + id, label, disabled)}
  </article>`;

export function renderWild(s) {
  const w = s.life.wild, next = wildTarget(s, "star"), active = w.wish >= 0;
  const sky = s.zone === 0 && hasShower(s);
  let html = `<h3>流星许愿<small>已实现 ${w.wishes} 个心愿</small></h3>`;
  html += card("star", "crystal", active ? "下一个落点 · " + next.place : "铃兰小镇 · 晴夜",
    active ? wishes[w.wish].title : "流星雨",
    active ? "晨光不会带走星晶。集齐三枚，星空就会回应你。" :
    next ? "去南广场等一场流星雨，许下心愿，再去小镇和海湾寻找三枚星晶。" : "星光正在汇聚。再冒险 " + remaining(s) + " 秒，即可再次许愿。",
    active ? "星晶 " + pop(w.mask) + " / 3 · " + wishes[w.wish].gift : "累计拾取 " + w.shards + " 枚星晶",
    !next ? "等待中" : active ? "追踪星晶" : sky ? "去许愿" : "等候并寻路", !next);
  html += `<h3>林野小友<small>已收养 ${Number(w.cat.adopted) + Number(w.fox.adopted)} / 2</small></h3>`;
  for (const id of ["cat","fox"]) {
    const pet = w[id], animal = animals[id], site = wildTarget(s,id);
    html += card(id,id,pet.adopted ? "龙娘的小屋" : site.place,
      animal.species + " · " + animal.name,
      pet.adopted ? "它已经把你的小屋当作自己的家了。" :
      pet.bond ? "沿着脚印找到它，听听它的心事。" : animal.intro,
      hearts[pet.bond] + (pet.adopted ? "" : " · " + animal.food),
      pet.adopted ? "已收养" : pet.bond ? "去找它" : "去认识",pet.adopted);
  }
  return `<div class="echo-list">${html}<p>花园里登记过花卉后，初见时的花香会让小动物多一颗心。海湾钓鱼能获得鲜鱼餐，风铃农场能种绯星莓。</p></div>`;
}

const scene = (id,caption,title,body,footer,options) =>
  `<section class="echo-scene">${lifeIcon(id).replace("nest-art","echo-icon")}
    <small>${caption}</small><h4>${title}</h4><p>${body}</p>
    <small>${footer}</small><div class="echo-options">${options}</div></section>`;

export function wildPanel(game) {
  const s = game.s, w = s.life.wild, encounter = game.wildScene;
  const key = encounter?.key, result = encounter?.result || "", site = WILD_SITES[key];
  if (!site) return "";
  const press = (action, label) => button(key + ":" + action, label);
  const book = button("book", "星野手记");
  const next = button("go:star","追踪星晶");
  const close = button("back","继续旅行");
  if (result.startsWith("gift")) {
    const ending = wishes[Number(result.at(-1))];
    return scene("crystal", "星愿达成 · " + site.place, ending.title, ending.story, "已获得 " + ending.gift, book + close);
  }
  if (key === "star" && !result) {
    return scene("crystal", "祈星台 · 晴夜", "划过夜空的心愿",
      "星雨落到掌心前，闭上眼睛许个愿吧。三颗流星会带着你的愿望，悄悄落在镇上和海边。",
      "集齐三颗星晶，就能收到心愿的回礼。",
      wishes.map((wish,i)=>press("wish:" + i, wish.title + " · " + wish.gift)).join(""));
  }
  if (key === "star" || key.startsWith("gem")) {
    const wish = wishes[w.wish];
    const found = pop(w.mask);
    const line = result === "wish" ? "三道光线在空中分开。有一颗飞向镇西北，其余两颗落在了海湾。" :
      result === "gem" ? "星晶在你手心转了一圈，朝" + wildTarget(s,"star").place + "闪了一下。" :
      "石缝里藏着一枚仍带着夜色的星晶，靠近时，能听见自己许愿的声音。";
    return scene("crystal", "流星雨 · " + site.place, wish.title, line,
      "星晶 " + found + " / 3 · " + wish.gift, (result ? next : press("pick", "拾取星晶")) + close);
  }

  const id = key.slice(0,3), a = animals[id], pet = w[id];
  let line = a.intro, options = press("hello", "蹲下打招呼");
  if (pet.adopted) {
    line = a.home;
    options = button("book","回家看看") + close;
  } else if (result === "hello") {
    line = (pet.scented ? "它闻到了你袖口的花香，悄悄靠近了一步。\n" : "") + a.trail;
    options = button("go:" + id,"跟上它") + close;
  } else if (pet.bond) {
    const canFeed = !pet.fed && foodCount(s,id) > 0;
    line = result === "retry" ? a.retry + "\n" + a.clue :
      result === "feed" ? a.name + "小口小口地吃完了" + a.food + "。" + (pet.played ? "" : "\n" + a.clue) :
      result === "cuddle" ? "它闭上眼睛，轻轻往你的手心里蹭了蹭。" : pet.played ? a.play : a.clue;
    options = "";
    if (!pet.played) {
      options = a.choices.map((choice,i) => press("play:" + i, choice)).join("");
    } else if (!pet.cuddled && !pet.scented) options += press("cuddle","轻轻摸头");
    if (canFeed) options += press("feed","喂" + a.food + " ×1");
    if (!pet.fed && !canFeed) {
      line += id === "cat" ? "\n它的肚子咕噜叫了一声。去浅滩钓一条鱼，带一份鲜鱼餐回来吧。" :
        "\n它在找绯星莓。去风铃农场种一些再回来吧。";
      options += id === "cat" ? button("fish","去浅滩钓鱼") : button("book","星野手记");
    }
    if (pet.bond === 4) {
      line += "\n你向前走了几步，它也跟了几步。要一起回家吗？";
      options += press("adopt", "带它回家") + close;
    }
  }
  return scene(id, site.place, a.species + " · " + a.name, line, "信任　" + hearts[pet.bond], options);
}
