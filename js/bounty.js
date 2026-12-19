// Module D: Post-game Adventure Bounty Board (6 bounty types, real objective tracking,
// one-time reward claim, and in-game clock anti-tamper protection — zero Date.now() dependency).

export const BOUNTY_REFRESH_PLAYTIME_SEC = 180;

export const BOUNTY_DEFS = Object.freeze([
  {
    id: "elite",
    kind: "elite",
    title: "精英怪讨伐",
    desc: "在萤火月林击败 3 只新变种精英怪（月影狼 / 晶甲守卫 / 星蚀法师）",
    zone: 1,
    targetId: "mob",
    goal: 3,
    timeLimit: 0,
    reward: { ore: 4, coins: 120, xp: 65, bond: 1, gear: { minRarity: 2 } },
  },
  {
    id: "explore",
    kind: "explore",
    title: "指定区域探索",
    desc: "前往萤火月林并调查「月林古泉」",
    zone: 1,
    targetId: "landmark1",
    goal: 1,
    timeLimit: 0,
    reward: { ore: 3, coins: 100, xp: 55, bond: 1, gear: { minRarity: 2 } },
  },
  {
    id: "fish",
    kind: "fish",
    title: "稀有鱼类捕获",
    desc: "在风铃海湾钓起 2 条稀有鱼（铃铛河豚 / 翡翠鲈 / 琥珀龙鱼）",
    zone: 3,
    targetId: "fish2",
    goal: 2,
    timeLimit: 0,
    reward: { ore: 4, coins: 130, xp: 60, bond: 1, gear: { minRarity: 2 } },
  },
  {
    id: "lost",
    kind: "lost",
    title: "遗失物品寻找",
    desc: "在萤火月林寻回「遗失的星钟乐谱」",
    zone: 1,
    targetId: "bounty_lost",
    goal: 1,
    timeLimit: 0,
    reward: { ore: 4, coins: 140, xp: 70, bond: 1, gear: { minRarity: 3 } },
  },
  {
    id: "gather",
    kind: "gather",
    title: "材料采集",
    desc: "采集 3 份铃光花（或收获花田 / 收集星矿）",
    zone: 0,
    targetId: "flower",
    goal: 3,
    timeLimit: 0,
    reward: { ore: 3, coins: 110, xp: 50, bond: 1, gear: { minRarity: 2 } },
  },
  {
    id: "timed",
    kind: "timed",
    title: "限时战斗挑战",
    desc: "60 秒内在萤火月林击败 4 名敌人",
    zone: 1,
    targetId: "mob",
    goal: 4,
    timeLimit: 60,
    reward: {
      ore: 6,
      coins: 180,
      xp: 95,
      bond: 1,
      gear: { minRarity: 3, forceSet: true },
    },
  },
]);

export function findBountyDef(id) {
  return BOUNTY_DEFS.find((b) => b.id === id) || null;
}

export function createBountyState() {
  return {
    epoch: 1,
    active: null,
    claimed: {},
    completedCount: 0,
    lastRefreshClock: 0,
  };
}

export function sanitizeBountyState(raw) {
  const base = createBountyState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const epoch =
    Number.isInteger(raw.epoch) && raw.epoch >= 1 && raw.epoch <= 1e7
      ? raw.epoch
      : 1;
  const completedCount =
    Number.isInteger(raw.completedCount) &&
    raw.completedCount >= 0 &&
    raw.completedCount <= 1e7
      ? raw.completedCount
      : 0;
  const lastRefreshClock =
    Number.isFinite(raw.lastRefreshClock) && raw.lastRefreshClock >= 0
      ? raw.lastRefreshClock
      : 0;
  const claimed = {};
  if (raw.claimed && typeof raw.claimed === "object" && !Array.isArray(raw.claimed)) {
    for (const [k, v] of Object.entries(raw.claimed)) {
      if (v === true && /^\d+:[a-z]+$/.test(k)) claimed[k] = true;
    }
  }
  let active = null;
  if (raw.active && typeof raw.active === "object") {
    const def = findBountyDef(raw.active.id);
    const uid = typeof raw.active.uid === "string" ? raw.active.uid : `${epoch}:${def?.id || ""}`;
    if (def && !claimed[uid]) {
      const progress = Math.max(
        0,
        Math.min(def.goal, Number.isInteger(raw.active.progress) ? raw.active.progress : 0),
      );
      const status =
        raw.active.status === "done" || progress >= def.goal
          ? "done"
          : raw.active.status === "failed"
            ? "failed"
            : "active";
      const timeLeft = def.timeLimit
        ? Math.max(
            0,
            Math.min(
              def.timeLimit,
              Number.isFinite(raw.active.timeLeft) ? raw.active.timeLeft : def.timeLimit,
            ),
          )
        : 0;
      active = {
        id: def.id,
        uid,
        progress,
        status,
        timeLeft,
        startedClock: Number.isFinite(raw.active.startedClock)
          ? raw.active.startedClock
          : 0,
      };
    }
  }
  return { epoch, active, claimed, completedCount, lastRefreshClock };
}

export function bountyUid(s, id) {
  const b = (s.bounties ||= createBountyState());
  return `${b.epoch}:${id}`;
}

export function isBountyClaimed(s, id) {
  const b = s.bounties;
  if (!b) return false;
  return !!b.claimed[bountyUid(s, id)];
}

export function acceptBounty(s, id) {
  if (s.stage < 11) return { ok: false, reason: "locked" };
  const def = findBountyDef(id);
  if (!def) return { ok: false, reason: "unknown" };
  const b = (s.bounties ||= createBountyState());
  const uid = bountyUid(s, id);
  if (b.claimed[uid]) return { ok: false, reason: "claimed" };
  if (b.active && b.active.id === id && b.active.status !== "failed") {
    return { ok: false, reason: "already_active" };
  }
  b.active = {
    id: def.id,
    uid,
    progress: 0,
    status: "active",
    timeLeft: def.timeLimit || 0,
    startedClock: s.clock || 0,
  };
  return { ok: true, active: b.active, def };
}

export function cancelBounty(s) {
  const b = s.bounties;
  if (!b || !b.active) return false;
  b.active = null;
  return true;
}

export function recordBountyProgress(s, kind, amount = 1) {
  const b = s.bounties;
  if (!b || !b.active || b.active.status !== "active") return false;
  const def = findBountyDef(b.active.id);
  if (!def || def.kind !== kind) return false;
  b.active.progress = Math.min(def.goal, b.active.progress + Math.max(1, amount));
  if (b.active.progress >= def.goal) {
    b.active.status = "done";
  }
  return true;
}

export function tickBountyTimer(s, dt) {
  const b = s.bounties;
  if (!b || !b.active || b.active.status !== "active") return false;
  const def = findBountyDef(b.active.id);
  if (!def || !def.timeLimit) return false;
  b.active.timeLeft = Math.max(0, b.active.timeLeft - dt);
  if (b.active.timeLeft <= 0 && b.active.progress < def.goal) {
    b.active.status = "failed";
    return true;
  }
  return false;
}

export function claimBounty(s, id) {
  if (s.stage < 11) return null;
  const b = s.bounties;
  if (!b || !b.active) return null;
  const targetId = id || b.active.id;
  if (b.active.id !== targetId || b.active.status !== "done") return null;
  const uid = b.active.uid;
  // Strictly one-time reward claim per bounty instance (immune to Date.now() changes)
  if (b.claimed[uid]) return null;
  const def = findBountyDef(targetId);
  if (!def) return null;
  b.claimed[uid] = true;
  b.completedCount++;
  b.active = null;
  return { def, reward: def.reward, uid };
}

export function canRefreshBounties(s) {
  if (s.stage < 11) return { ok: false, waitSec: 0 };
  const b = (s.bounties ||= createBountyState());
  if (b.active) return { ok: false, waitSec: 0, reason: "active" };
  const allClaimed = BOUNTY_DEFS.every((d) => !!b.claimed[`${b.epoch}:${d.id}`]);
  if (allClaimed) return { ok: true, waitSec: 0 };
  // Strictly based on in-game active playtime (s.clock), never OS wall-clock Date.now()
  const elapsed = Math.max(0, (s.clock || 0) - (b.lastRefreshClock || 0));
  if (elapsed >= BOUNTY_REFRESH_PLAYTIME_SEC) return { ok: true, waitSec: 0 };
  return {
    ok: false,
    waitSec: Math.ceil(BOUNTY_REFRESH_PLAYTIME_SEC - elapsed),
  };
}

export function refreshBounties(s) {
  const check = canRefreshBounties(s);
  if (!check.ok) return false;
  const b = (s.bounties ||= createBountyState());
  b.epoch++;
  b.active = null;
  b.lastRefreshClock = s.clock || 0;
  return true;
}
