import { dist, move } from "./world.js";
import { brace, visible } from "./impact.js";

export const lessons = Object.freeze([
  {
    id: "wind",
    name: "风起",
    title: "踏风者",
    type: 0,
    coins: 40,
    ore: 1,
    goal: "挑空追击 3 次",
    tip: "按住普攻打出第二剑，看到「追击」后松手再点。空中连点可加两刀，按住提前落地。",
  },
  {
    id: "mirror",
    name: "镜闪",
    title: "照夜者",
    type: 4,
    coins: 60,
    ore: 2,
    goal: "瞬反命中 3 次 · 星反 2 次",
    tip: "红圈收紧，变金时向敌人闪避，随即普攻打出瞬反。本场借用太刀，来招前 0.32 秒内按 I 触发星反。",
  },
  {
    id: "star",
    name: "断星",
    title: "断星剑士",
    type: 3,
    coins: 80,
    ore: 3,
    goal: "破韧 · 腾空处决 · 达到 S",
    tip: "打空龙影的金色韧条，点击「星穹斩」或按 Y 完成处决。穿插星反、精准剑和技能维持 S 评价。",
  },
]);

export function trialRecord(raw) {
  return {
    wind: raw?.wind === true,
    mirror: raw?.mirror === true,
    star: raw?.star === true,
  };
}

// Progress is scoped to a single instance of the practice arena. Only three
// first-clear flags ever leave it. Use real enemies so stun, invulnerability,
// range, line of sight, launch and break obey ordinary combat rules.
export function setupLesson(g, def) {
  const a = g.arena;
  a.lesson = {
    id: def.id,
    timer: 90,
    settle: 0,
    launches: 0,
    counters: 0,
    parries: 0,
    broken: false,
    executed: false,
    grade: false,
    last: -1,
    rewarded: false,
  };
  g.mobs.length = 0;
  const m = g.spawn(def.type, g.p.x + 92, g.p.y, {
    mode: "arena",
    noMutate: true,
  });
  m.tutor = true;
  m.cool = 1.1;
  m.radius = 186;
  m.face = -1;
  m.dmg = Math.max(5, Math.round(g.s.hp * 0.095));
  m.displayName = ["练习幻灵", "镜影蝠", "星龙幻影"][lessons.indexOf(def)];
  brace(m, def.id === "star" ? 65 : 0);
}

export function recordLessonHit(g, m) {
  const q = g.arena?.lesson,
    meta = m.hitMeta,
    p = g.p;
  if (!q || !m.tutor || meta.blocked || g.arena.finished) return;
  if (q.id === "star") {
    if (m.broken > 0) q.broken = true;
    if (
      q.broken &&
      m.source === "execute" &&
      p.bossDive &&
      p.followTarget === m
    )
      q.executed = true;
  }
  if (meta.swingSerial === q.last) return;
  if (
    q.id === "wind" &&
    m.source === "aircut" &&
    meta.beat === 0 &&
    p.followTarget === m &&
    p.follow === "air"
  ) {
    q.launches = Math.min(3, q.launches + 1);
  } else if (
    q.id === "mirror" &&
    m.source === "sword" &&
    meta.counter &&
    p.counterSwing &&
    p.buff > 0
  ) {
    q.counters = Math.min(3, q.counters + 1);
  } else if (q.id === "mirror" && m.source === "parry" && p.starGuard > 0) {
    q.parries = Math.min(2, q.parries + 1);
  } else return;
  q.last = meta.swingSerial;
}
export function passed(q) {
  if (q.id === "wind") return q.launches >= 3;
  if (q.id === "mirror") return q.counters >= 3 && q.parries >= 2;
  return q.id === "star" && q.broken && q.executed && q.grade;
}
export function awardLesson(s, a) {
  const q = a?.lesson,
    def = lessons.find((item) => item.id === q?.id);
  if (!def || !a.finished || !a.won || !passed(q) || a.claimed) return false;
  a.claimed = true;
  s.swordTrials ??= trialRecord();
  if (s.swordTrials[q.id]) return false;
  s.swordTrials[q.id] = true;
  s.coins += def.coins;
  s.ore += def.ore;
  q.rewarded = true;
  return true;
}
export function lessonProgress(q) {
  if (q.id === "wind") return "追击 " + q.launches + "/3";
  if (q.id === "mirror")
    return "瞬反 " + q.counters + "/3 · 星反 " + q.parries + "/2";
  return (
    (q.broken ? "✓" : "○") +
    "破韧 " +
    (q.executed ? "✓" : "○") +
    "处决 " +
    (q.grade ? "✓" : "○") +
    "S"
  );
}
export function lessonHint(q, p, m) {
  if (p.follow === "air") return p.airDive ? "下劈落地" : "点按加斩 · 按住下劈";
  if (p.buff) return "立即普攻 · 瞬反";
  if (q.id === "wind") return "第二刀后松开再点";
  if (m?.broken) return "点击星穹斩 / 按 Y 处决";
  if (q.id === "star") return q.executed ? "交替技能冲击 S" : "击破金色韧条";
  if (m?.wind > 0 && m.wind < 0.16) return "闪避或按 I 星反！";
  return q.counters < 3 ? "金圈时闪避再普攻" : "金圈时按 I 星反";
}
export function tickLesson(g, dt) {
  const q = g.arena.lesson;
  if (g.p.rating.best >= 3) q.grade = true;
  if (passed(q)) {
    // Let the last hit finish animating before opening the reward panel.
    if (!g.p.follow && !g.p.attack) g.finishArena(true);
    else if ((q.settle += dt) > 0.99) g.finishArena(true);
  } else {
    q.timer = Math.max(0, q.timer - dt);
    if (!q.timer || !g.mobs.length) g.finishArena(false);
  }
  return g.arena.finished;
}
export function tutorTurn(g, m, dt) {
  const q = g.arena.lesson,
    p = g.p;
  if (!q || passed(q) || m.broken || m.lift > 0) return;
  const d = dist(p, m);
  if (m.wind > 0) {
    m.wind = Math.max(0, m.wind - dt);
    if (!m.wind) {
      m.cool = 1.42;
      g.emit("fx", "strike", m);
      if (d <= m.radius && visible(g.s.zone, m, p)) g.hurt(m.dmg, m);
    }
    return;
  }
  if (d > 1) m.face = p.x < m.x ? -1 : 1;
  if (d > 97) {
    const k = Math.min(d - 95, 155 * dt) / d;
    move(g.s.zone, m, (p.x - m.x) * k, (p.y - m.y) * k);
  } else if (q.id !== "wind" && !m.cool) {
    m.wind = m.duration = 0.86;
    m.mode = "lesson";
  }
}
