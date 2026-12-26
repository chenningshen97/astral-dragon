// 风物奇遇. A missed weather window never erases an encounter. After the
// first visit its anchor remains until the player has chosen an ending.
import { weatherAt, timeSkip } from "./weather.js";

export const ECHOES = [
  {
    title: "寄给晴天的伞", place: "小镇西广场", anchor: "旧纸伞", trophy: "风铃伞",
    phase: "dawn", weather: "clear", forecast: "晴朗黎明", x: 576, y: 573, unlock: 0,
    hint: "最先被阳光照到的伞下，挂着三串没有风也会动的铃。",
    opening: "米菈的旧伞朝天撑开。伞里有一封小小的信。「下次天晴，能不能也让我出门？我从没见过太阳。」",
    begin: "替伞写一封回信", clue: "伞柄上刻着寄信的暗号。先听屋檐的雨，再等湛蓝的天，最后把花别在伞上。",
    labels: ["花", "雨", "晴"], sequence: [1, 2, 0],
    resolve: "最后一颗铃响了。伞抖落半生的雨，慢慢升到跟露弥一样高。",
    choices: ["牵它去晒太阳", "请米菈陪它出门"],
    endings: ["你们把整个广场走了三遍。临别时，伞把自己最小的影子送给了你。", "从此米菈出门总带着伞。晴天是散步的好日子，雨天也是。"],
    coins: 45, xp: 15, ingredient: "wheat", crop: "金铃麦",
  },
  {
    title: "一瓶会走的光", place: "月林南坡", anchor: "萤光瓶", trophy: "萤火瓶",
    phase: "dusk", weather: "rain", forecast: "细雨黄昏", x: 640, y: 800, unlock: 3,
    hint: "一只空瓶在湿叶上滚动，每翻一圈就多一粒光。",
    opening: "雨水淹过蘑菇的小伞。瓶里困着三只幼萤，它们隔着玻璃指给你看，溪对面是一盏等了很久的灯。",
    begin: "铺一座叶桥",
    resolve: "三只幼萤跌跌撞撞地飞上岸。大灯弯下腰，原来那是整整一树的萤火。",
    choices: ["把瓶口敞开", "收下它们送的光"],
    endings: ["今年每场雨，都会有萤火来你的小屋借宿。它们还记得你铺的桥。", "瓶里留下三点光。夜深时它们会自己排成一座小桥。"],
    coins: 75, xp: 28, ingredient: "mint", crop: "月薄荷",
  },
  {
    title: "镜中初雪", place: "王庭东南廊", anchor: "结霜星镜", trophy: "初雪镜",
    phase: "dawn", weather: "snow", forecast: "落雪黎明", x: 1000, y: 745, unlock: 9,
    hint: "星龙安睡之后，廊下有一面会留住昨日的镜子。",
    opening: "镜里的露弥还小，正踮着脚往窗外望。她想带一片雪回家，可每次摊开手，手心都只剩一滴水。",
    begin: "把雪借给小时候的我",
    resolve: "三扇银镜同时亮起。那片雪仍在她的掌心，像一颗刚醒来的小小星星。",
    choices: ["告诉她未来的事", "陪她看一场雪"],
    endings: ["「嗯，我以后会有一个家！」她用力点头。玻璃上的雾气散开，留下一枚小手印。", "谁都没提分别。大雪落满你们的头发，像一对真正的姐妹。"],
    coins: 125, xp: 55, ingredient: "wheat", crop: "金铃麦",
  },
  {
    title: "第七次归航", place: "海湾长堤东侧", anchor: "雾中幽船", trophy: "归航灯",
    phase: "night", weather: "mist", forecast: "薄雾夜晚", x: 1038, y: 430, unlock: 0,
    hint: "入夜后数到第七道浪，一艘没有水手的船会来接你。",
    opening: "露弥登上甲板。船长的日记被海水泡白，只剩最后一页。「第七年了。女儿还会把灯放在窗台上吗？」",
    begin: "翻到航海图的背面", clue: "三盏航灯只能各点一次。船尾必须最后亮，船首得等桅杆先照亮雾。灯亮后，准备迎战守灯人。",
    labels: ["船首", "桅杆", "船尾"], sequence: [1, 0, 2],
    resolve: "守灯人的影子消散了。岸边，一位白发老婆婆举着盏灯，像孩子那样用力挥手。「爸爸，这边！」",
    choices: ["把船系在老码头", "让船追着灯光去"],
    endings: ["船索在桩上绕了七圈。天亮后只剩一只纸船，里面躺着两颗挨得很近的贝壳。", "两盏光渐渐并作一盏。你回到岸上，发现掌心也亮着一颗小小的灯芯。"],
    coins: 95, xp: 40, ingredient: "berry", crop: "绯星莓",
  },
];

// Steps: unseen, opening, puzzle, night duel (bay only), choice, complete.
// The mirror uses three bits. Pressing a pane flips it and its neighbours.
const masks = [3, 7, 6];
const bridge = [[1, 2, 3], [1, 3, 4], [2, 3, 4]];
const bridgeGoal = 7;
export function createEchoes() {
  return { step: [0, 0, 0, 0], puzzle: [0, 0, 0, 0], won: [false, false, false, false], choice: [-1, -1, -1, -1] };
}
export function sanitizeEchoes(raw) {
  const e = createEchoes();
  for (let z = 0; z < 4; z++) {
    const step = raw?.step?.[z], puzzle = raw?.puzzle?.[z];
    if (raw?.won?.[z] === true || step === 5) {
      e.step[z] = 5;
      e.won[z] = true;
      e.choice[z] = raw?.choice?.[z] === 1 ? 1 : 0;
    } else if (Number.isInteger(step) && step > 0 && step <= 4 && (step !== 3 || z === 3)) {
      e.step[z] = step;
      if (step === 2 && Number.isInteger(puzzle) && puzzle >= 0 &&
          (z === 1 ? [0,11,12,13,22,23,24,25,26,27].includes(puzzle) : puzzle < (z === 2 ? 7 : 3)))
        e.puzzle[z] = puzzle;
    }
  }
  return e;
}

export function echoVisible(s) {
  const z = s.zone, d = ECHOES[z];
  if (!d || !s.echoes || s.stage < d.unlock || s.echoes.won[z]) return false;
  const sky = weatherAt(s);
  return s.echoes.step[z] > 0 || (sky.phase === d.phase && sky.weather === d.weather);
}

// Choose the start of the next matching watch if there isn't enough time
// left to walk to the marker or to take on the keeper. Never advance s.clock.
export function echoWait(s, minSeconds = 15) {
  const d = ECHOES[s.zone];
  const wait = timeSkip(s, d.phase, d.weather);
  if (wait > 0) return wait;
  const later = timeSkip({ ...s, clock: s.clock + minSeconds }, d.phase, d.weather);
  return later > 0 ? minSeconds + later : 0;
}

// No save text is interpolated: labels come from the authored vocabulary;
// progress values are finite integers normalised by sanitizeEchoes.
const icons = [
  '<path fill="#da758a" d="M7 31Q10 12 33 11Q50 11 57 31Q50 26 44 32Q39 26 32 32Q24 26 19 32Q13 27 7 31Z"/><path fill="#ffa7b5" d="M19 32Q21 15 33 11Q38 11 44 32Q39 26 32 32Q24 26 19 32Z"/><path d="M32 8V50Q25 59 24 48M12 30V36M50 30V39"/><path fill="#ffd47e" d="M8 40L12 35L16 40L12 44ZM46 43L50 38L54 43L50 47Z"/>',
  '<path fill="#377e89" d="M23 14H41V22C48 27 53 33 49 45Q46 55 32 55Q18 55 15 45C11 33 16 27 23 22Z"/><path fill="#93e9c0" stroke="none" d="M17 37Q26 40 36 34L47 33Q52 52 32 52Q15 52 17 37Z"/><path fill="#ce965f" d="M21 11H43V17H21ZM27 11V6H37V11"/><path d="M20 22L42 24M26 26Q16 31 19 41"/><path fill="#fff69d" d="M32 25L34 32L40 34L34 36L32 42L30 36L24 34L30 32Z"/><circle cx="40" cy="44" r="2" fill="#fff"/>',
  '<path fill="#8571d8" d="M27 39H37L35 55L32 59L29 55Z"/><path fill="#685bad" d="M32 4Q49 10 49 24Q48 40 32 44Q16 40 15 24Q15 10 32 4Z"/><ellipse cx="32" cy="24" rx="13" ry="16" fill="#a6d9fd"/><path d="M32 12V36M22 18L42 30M22 30L42 18M28 14L32 18L36 14M28 34L32 30L36 34" stroke="#fff"/><path fill="#faf4ff" d="M28 43L32 39L36 43L32 47Z"/>',
  '<circle cx="32" cy="12" r="7" fill="#523577"/><path fill="#71528a" d="M12 23L25 14H39L52 23L45 26H19ZM18 45L46 45L49 50L32 57L15 50Z"/><path fill="#eb8653" d="M17 25H47L43 45H21Z"/><path fill="#ffe9a5" d="M24 25L26 45H38L40 25Z"/><path fill="#fff8cd" d="M32 27L34 33L39 35L34 37L32 42L30 37L25 35L30 33Z"/><path d="M32 57V61M13 29L10 33M51 29L54 33"/>',
];
export function trophyIcon(zone) {
  return `<svg class="echo-icon" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#ffe6a4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[zone] || ""}</svg>`;
}

export function renderEchoes(s) {
  const e = s.echoes;
  return '<div class="echo-list">' + ECHOES.map((d, z) => {
    const won = e.won[z], step = e.step[z], locked = s.stage < d.unlock;
    const hint = won ? d.endings[e.choice[z]] : step === 3 ? "登船驱散雾里的守灯人。" :
      step ? "循着留下的光，续写这段奇遇。" : d.hint;
    const text = won ? "已珍藏" : locked ? (z === 2 ? "星龙安睡后" : "小满入队后") :
      step ? "继续寻路" : echoWait({ ...s, zone: z }) ? "等候并寻路" : "前往调查";
    return `<article class="echo-card" data-zone="${z}" data-won="${won}">${trophyIcon(z)}<div><small>${d.place} · ${d.forecast}</small><h4>${d.title}</h4><p>${hint}</p><small>纪念品 · ${d.trophy}</small></div><button data-action="echo:go:${z}"${locked || won ? " disabled" : ""}>${text}</button></article>`;
  }).join("") + '</div>';
}

function puzzle(z, state) {
  const d = ECHOES[z];
  if (z === 1) {
    const row = Math.floor(state / 10), sum = state % 10;
    return {
      clue: "每排选一片叶子。三排相接，恰好七步能跨过水面。\n第二排有 1、3、4 步，末排有 2、3、4 步。",
      meter: `第 ${row + 1} / 3 排　已铺 ${sum} / ${bridgeGoal} 步`,
      labels: bridge[row].map(n => n + " 步"),
    };
  }
  if (z === 2) {
    return {
      clue: "让三面镜子同时映出初雪。每次擦拭也会翻转相邻的镜面，明暗互换。",
      meter: "从左到右，依次为晨、昼、暮。",
      labels: ["晨", "昼", "暮"].map((label, i) => label + (state & (1 << i) ? " · 明" : " · 暗")),
    };
  }
  return {
    clue: d.clue, meter: d.sequence.map((v, i) => i < state ? d.labels[v] : "◇").join("　›　"),
    labels: d.labels,
  };
}

export function echoPanel(s) {
  const z = s.zone, d = ECHOES[z], e = s.echoes, step = e.step[z];
  const state = e.puzzle[z];
  let body, caption, options;
  const button = (action, label) => `<button data-action="echo:${action}">${label}</button>`;
  if (step === 1) {
    body = d.opening;
    caption = d.forecast + " · " + d.place;
    options = button("begin:" + z, d.begin);
  } else if (step === 2) {
    const info = puzzle(z, state);
    body = info.clue;
    caption = info.meter;
    options = info.labels.map((label, i) => button(`tap:${z}:${state}:${i}`, label)).join("");
    if (z === 1 && state) options += button("reset:1", "重铺");
  } else if (step === 3) {
    body = "桅灯照见一团黑雾。守灯人说：「岸上早就没人等我了。」请替他驱散这片困了他七年的雾。";
    caption = "雾夜限定 · 闪身之后提防原地的回潮圈。天亮前未取胜可再来挑战。";
    options = button("fight:3", echoWait(s, 45) ? "等到下个雾夜再迎战" : "迎战雾影");
  } else if (step === 4) {
    body = d.resolve;
    caption = "此刻的选择，将留在小屋的奇遇手记里。";
    options = d.choices.map((label, i) => button(`choose:${z}:${i}`, label)).join("");
  } else if (step === 5) {
    body = d.endings[e.choice[z]];
    caption = `已珍藏「${d.trophy}」 · 金币 +${d.coins} · 经验 +${d.xp} · ${d.crop} ×2`;
    options = button("album", "翻阅奇遇手记") + button("back", "继续旅行");
  } else return "";
  return `<section class="echo-scene" data-zone="${z}">${trophyIcon(z)}<small>风物奇遇 · ${d.place}</small><h4>${d.title}</h4><p>${body}</p><small>${caption}</small><div class="echo-options">${options}</div></section>`;
}

// Return the semantic result so the engine alone handles navigation, XP,
// sound and combat. A stale action cannot advance a second puzzle step.
export function advanceEcho(s, action) {
  const z = s.zone, d = ECHOES[z], e = s.echoes;
  if (!d || s.stage < d.unlock || !e || e.won[z]) return null;
  const step = e.step[z], state = e.puzzle[z];
  if (step === 1 && action === "echo:begin:" + z) {
    e.step[z] = 2;
    if (z === 2) e.puzzle[z] = 2;
    return "next";
  }
  if (step === 2 && z === 1 && action === "echo:reset:1") {
    e.puzzle[z] = 0;
    return "next";
  }
  const tap = `echo:tap:${z}:${state}:`;
  if (step === 2 && action.startsWith(tap) && /^[012]$/.test(action.slice(tap.length))) {
    const i = Number(action.at(-1));
    let next, solved = false;
    if (z === 1) {
      const row = Math.floor(state / 10), sum = state % 10 + bridge[row][i];
      solved = row === 2 && sum === bridgeGoal;
      next = row === 2 ? 0 : (row + 1) * 10 + sum;
    } else if (z === 2) {
      next = state ^ masks[i];
      solved = next === 7;
    } else {
      next = d.sequence[state] === i ? state + 1 : 0;
      solved = next === d.sequence.length;
    }
    e.puzzle[z] = solved ? 0 : next;
    if (solved) e.step[z] = z === 3 ? 3 : 4;
    if (!solved && !next && z !== 2) return "retry";
    return "next";
  }
  if (step === 3 && z === 3 && action === "echo:fight:3") return "fight";
  if (step === 4 && (action === "echo:choose:" + z + ":0" || action === "echo:choose:" + z + ":1")) {
    e.choice[z] = Number(action.at(-1));
    e.step[z] = 5;
    e.won[z] = true;
    return "won";
  }
  return null;
}
