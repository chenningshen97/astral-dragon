// Impact state lives on combatants, never in the save. Times are simulation seconds.
import { dist, move, walk } from "./world.js";
export const AIR_BEATS = [0.095, 0.215, 0.345, 0.56];
export const AIR_DURATION = 0.76;
export const EXECUTE_TIME = 0.125;
export const BOSS_IMPACT = .50;
export const BOSS_EXECUTE = .82;
export const RETURN_TIME = 0.205;
const resolve = [0, 0, 64, 135, 52, 74, 54, 0, 120, 85];
export const giant = (m) => m.type === 3 || m.type === 8;
export function brace(m, poiseOverride = null) {
  const base =
    Number.isFinite(poiseOverride) && poiseOverride >= 0
      ? Math.round(poiseOverride)
      : m.poiseLocked && Number.isFinite(m.poiseMax)
        ? m.poiseMax
        : resolve[m.type] || 0;
  m.poise = m.poiseMax = base;
  m.broken = m.resist = m.stagger = m.landing = m.launch = 0;
  m.hitJitter = m.jitterAngle = 0;
  m.breakChain = 0;
  m.breakChainDecay = 0;
  m.spinId = -1;
  m.rollAge = m.rollDuration = m.rollSide = m.slashKick = 0;
  m.executionReserved = false;
}
function sealed(m) {
  return m.coreShield || m.nightSeal || m.phaseInv > 0 || m.hp <= 0;
}
export function clearBreak(m) {
  m.poise = m.poiseMax;
  m.broken = 0;
  // Prevent infinite Boss stunlock: repeated breaks within 12s extend recovery immunity
  const chain = giant(m) ? Math.min(3, m.breakChain || 0) : 0;
  m.resist = 2.4 + chain * 0.8;
  if (giant(m)) {
    m.breakChain = chain + 1;
    m.breakChainDecay = 12;
  }
}
export function breakForce(src, meta) {
  switch (src) {
    case "parry":
      return 55;
    case "execute":
      return 0;
    case "charge":
      return 20 + 12 * meta.chargeTier;
    case "airRaid":
      return 33;
    case "pierce":
      return 24;
    case "sword":
      return (meta.counter ? 42 : meta.finisher ? 30 : 7 + 3 * meta.weight) *
        (meta.precise ? 1.25 : 1);
    case "plunge":
      return 26;
    default:
      return 0;
  }
}
export function applyPoise(g, m, blocked) {
  if (!m.poiseMax || m.resist || m.broken || sealed(m)) return;
  let n = breakForce(m.source, m.hitMeta);
  if (!n) return;
  if (blocked) n *= 0.45;
  m.poise = Math.max(0, m.poise - n);
  if (m.poise) return;
  m.executionReserved = false;
  m.broken = giant(m) ? 2.0 : 1.8;
  m.stun = Math.max(m.stun, m.broken);
  m.wind = m.rush = m.retreat = m.pounce = 0;
  m.safeZone = null;
  if (m.type === 5) {
    m.guardBroken = Math.max(m.guardBroken, m.broken);
    m.shieldUp = false;
  }
  g.emit("fx", "rupture", m);
}
export function actionable(g) {
  const p = g.p;
  if (
    p.timed ||
    (p.hit && p.attack) ||
    p.dash ||
    p.charging ||
    p.cast ||
    p.art ||
    p.flying ||
    p.dragonForm ||
    p.follow ||
    p.buff
  )
    return null;
  let chosen = null,
    best = 155;
  for (const m of g.mobs) {
    if (m.broken > 0 && !m.executionReserved && !sealed(m)) {
      const d = dist(p, m);
      if (d <= best && visible(g.s.zone, p, m)) {
        chosen = m;
        best = d;
      }
    }
  }
  if (chosen) return chosen;
  const a = p.launchTarget;
  return a &&
    a.launch > 0 &&
    a.hp > 0 &&
    dist(p, a) < 215 &&
    p.combo === 1 &&
    !p.hit &&
    visible(g.s.zone, p, a)
    ? a
    : null;
}
export function cancelFollow(p) {
  p.bossDive = false;
  p.follow = p.launchTarget = p.followTarget = null;
  p.followStep = p.followAge = p.airPeak = p.airLift = 0;
  p.returnPending = false;
}
export function startFollow(g, m) {
  const p = g.p;
  const execute = m.broken > 0;
  cancelFollow(p);
  p.bossDive = execute && giant(m);
  p.follow = execute ? "execute" : "air";
  p.followTarget = m;
  p.aim = { x: p.face || 1, y: 0 };
  p.attack = p.total = p.bossDive ? BOSS_EXECUTE : execute ? 0.42 : AIR_DURATION;
  p.chain =
    p.chargeRelease =
    p.airRaid =
    p.counterAnim =
    p.hitTimer =
    p.knockbackTimer =
      0;
  p.timed = p.hit = false;
  p.queuedArt = p.attackAimDir = null;
  p.inv = Math.max(p.inv, execute ? 0.21 : 0.14);
  p.focus = m;
  g.buf = 0;
  p.vx = p.vy = 0;
  g.stop();
  if (execute) {
    // Honour the input on the last tick of the opening, without carrying
    // vulnerability beyond a phase change or a newly raised shield.
    if (p.bossDive) {
      m.executionReserved = true;
      p.shield = 0;
    }
    m.broken = Math.max(m.broken, (p.bossDive ? BOSS_IMPACT : EXECUTE_TIME) + 0.02);
    m.stun = Math.max(m.stun, m.broken);
  } else {
    m.lift = Math.max(m.lift, 19);
    m.liftV = 245;
    m.stun = Math.max(0.63, m.stun);
    m.knock = m.wind = m.pounce = m.retreat = 0;
  }
  g.emit("fx", p.bossDive ? "ascend" : "pursue", p);
  return true;
}
export function visible(z, p, m) {
  if (!walk(z, m.x, m.y)) return false;
  const count = Math.ceil(dist(p, m) / 6);
  for (let i = 1; i < count; i++) {
    if (
      !walk(z, p.x + ((m.x - p.x) * i) / count, p.y + ((m.y - p.y) * i) / count)
    )
      return false;
  }
  return true;
}
function chase(g, m, dt) {
  const p = g.p;
  const d = dist(m, p) || 1;
  p.aim.x = (m.x - p.x) / d;
  p.aim.y = (m.y - p.y) / d;
  if (Math.abs(p.aim.x) > 0.1) p.face = Math.sign(p.aim.x);
  const step = Math.min(Math.max(d - 65, 0), dt * 1120);
  move(g.s.zone, p, p.aim.x * step, p.aim.y * step);
}
export function advanceFollow(g, dt, st, x = 0, y = 0) {
  const p = g.p;
  if (!p.follow) return;
  if (!p.attack || p.cast || p.dash || p.art || p.flying || p.dragonForm) {
    cancelFollow(p);
    return;
  }
  const execute = p.follow === "execute",
    m = p.followTarget;
  const t = (p.followAge = p.total - p.attack);
  if (p.bossDive && !p.followStep) {
    // Never carry the plunge into the next boss phase or across a lost target.
    if (sealed(m) || !m.broken || !g.mobs.includes(m) || dist(p, m) > 165 ||
        !visible(g.s.zone, p, m)) {
      p.attack = 0;
      cancelFollow(p);
      return;
    }
    p.inv = Math.max(p.inv, .045);
    const up = Math.min(1, Math.max(0, (t-.045)/.235));
    const down = Math.max(0, (t-.355)/(BOSS_IMPACT-.355));
    p.airLift = 109 * (1-(1-up)**3) * Math.max(0, 1-down*down);
  }
  if (m.hp > 0 && p.followStep === 0) chase(g, m, dt);
  if (!execute) {
    // After the initial chase, steer at most 27px before the slam.
    if (p.followStep && t < AIR_BEATS[3] && (x || y)) {
      const drift = (dt * 56) / Math.max(1, Math.hypot(x, y));
      move(g.s.zone, p, x * drift, y * drift);
    }
    // Rise on the wing beat, suspend for two crossing cuts and dive on beat four.
    p.airLift =
      64 *
      Math.min(1, Math.sin((Math.min(t / 0.23, 1) * Math.PI) / 2)) *
      (1 - Math.min(1, Math.max(0, (t - 0.39) / 0.17)) ** 2);
  }
  p.airPeak = Math.max(p.airPeak, p.airLift, m.lift || 0);
  const k = p.followStep;
  if (execute ? k > 0 || t < (p.bossDive ? BOSS_IMPACT : EXECUTE_TIME) : k >= 4 || t < AIR_BEATS[k]) return;
  if (p.bossDive) {
    p.inv = Math.max(p.inv, .115);
    p.airLift = 0;
    g.emit("fx","diveImpact",m,p.face);
  }
  const end = k === 3;
  p.followStep++;
  g.swingSerial++;
  const src = execute ? "execute" : end ? "plunge" : "aircut";
  g.emit("fx", "followCut", p, k);
  for (const o of g.mobs) {
    if (o.hp <= 0 || dist(p, o) > (end ? 164 : 136) || !visible(g.s.zone, p, o))
      continue;
    if (execute) {
      if (o !== m || !o.broken || sealed(o)) continue;
      clearBreak(o);
      o.stun = 0.3;
    } else if (!end && o !== m) continue;
    const power = execute ? 3.6 : end ? 2.05 : 0.75;
    if (end && o.lift > 0) {
      o.lift = 0;
      o.liftV = 0;
      o.landing = 0.22;
      o.rollDuration = 0;
    }
    g.damage(o, Math.round(st.atk * st.power * power), execute || end, src, 0, {
      swingSerial: g.swingSerial,
      weight: execute || end ? 4 : 1,
      finisher: execute || end,
      hitStun: end ? 0.35 : 0.18,
      knockMult: end ? 1.45 : 0.16,
      beat: k,
      height: end ? p.airPeak : 0,
    });
    if (!execute && !end && o.hp > 0) {
      o.liftV = 70;
      o.lift = Math.max(o.lift, 48);
      o.knock = 0;
    }
  }
  if (end) p.landTimer = 0.22;
}
export function updateReaction(g, m, dt) {
  m.resist = Math.max(0, m.resist - dt);
  if (m.breakChainDecay > 0) {
    m.breakChainDecay = Math.max(0, m.breakChainDecay - dt);
    if (m.breakChainDecay <= 0) m.breakChain = 0;
  }
  m.landing = Math.max(0, m.landing - dt);
  m.slashKick = (m.slashKick || 0)*Math.exp(-dt*18);
  if (m.rollDuration) {
    m.rollAge += dt;
    if (m.rollAge >= m.rollDuration || !m.lift && m.liftV <= 0) m.rollDuration = 0;
  }
  m.launch = Math.max(0, m.launch - dt);
  if (m.broken > 0 && ((m.broken -= dt) <= 0 || sealed(m))) clearBreak(m);
  if (m.lift > 0 || m.liftV > 0) {
    m.lift = Math.max(0, m.lift + (m.liftV || 0) * dt);
    m.liftV = (m.liftV || 0) - 760 * dt;
    if (!m.lift) {
      if (m.liftV < -135) {
        m.landing = 0.14;
        g.emit("fx", "touchdown", m);
      }
      m.liftV = 0;
    }
  }
  if (m.knock > 3 && m.force) {
    const k = m.knock * dt;
    const ox = m.x,
      oy = m.y;
    move(g.s.zone, m, m.force.x * k, m.force.y * k);
    if (
      m.knock > 210 &&
      Math.hypot(m.x - ox, m.y - oy) < k * 0.6 &&
      !giant(m)
    ) {
      m.knock = 0;
      m.stun = Math.max(0.32, m.stun);
      m.slashKick = -Math.sign(m.force.x || m.face)*.28;
      m.wind = m.rush = m.pounce = 0;
      m.recoil = 0.16;
      g.emit("fx", "wall", m);
      g.damage(
        m,
        Math.max(1, Math.round((m.lastImpact || 1) * 0.18)),
        false,
        "wall",
      );
    } else m.knock *= Math.exp(-10 * dt);
  }
}
