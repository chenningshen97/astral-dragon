// Impact state lives on combatants, never in the save. Times are simulation seconds.
import { pressure242 } from "./tempo242.js";
import { dist, move, walk } from "./world.js";
export const AIR_BEATS = [0.095, 0.215, 0.345, 0.56];
export const AIR_DURATION = 0.76;
export const AIR_INTERVAL = 0.12;
export const AIR_LIMIT = 2;
const DESCENT = 0.39;

// A new press queues one extra beat. Held inputs go through advanceFollow only.
export function extendAir(p) {
  if (p.follow !== "air" || p.airExtra >= AIR_LIMIT || p.airDive ||
      !(p.followTarget?.hp > 0) ||
      p.followAge >= DESCENT + AIR_INTERVAL * p.airExtra) return false;
  p.airExtra++;
  p.total += AIR_INTERVAL;
  p.attack += AIR_INTERVAL;
  return true;
}

// Replay the crossing sword track for each extra cut, then rejoin the dive.
export function airPoseTime(p) {
  const age = p.followAge, extra = p.airExtra || 0;
  if (!extra || age < AIR_BEATS[2]) return age;
  const offset = age - AIR_BEATS[2];
  if (offset >= extra * AIR_INTERVAL) return age - extra * AIR_INTERVAL;
  const u = (offset % AIR_INTERVAL) / AIR_INTERVAL;
  return AIR_BEATS[1] + u * (AIR_BEATS[2] - AIR_BEATS[1]);
}

export function counterMark(g) {
  const p = g.p;
  if (!p.buff) return null;
  const preferred = p.counterTarget;
  let target = null, range = 250;
  for (const m of g.mobs) {
    if (m.hp <= 0 || m.phaseInv > 0 || m.type === 7) continue;
    const d = dist(p, m);
    if (d > 250 || (m !== preferred && d > range) || !visible(g.s.zone, p, m)) continue;
    if (m === preferred) return m;
    target = m;
    range = d;
  }
  return target;
}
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
  m.broken = m.brokenMax = m.breakFlash = m.resist = m.stagger = m.landing = m.launch = 0;
  m.hitJitter = m.jitterAngle = m.rebound = 0;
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
  m.brokenMax = 0;
  m.executionReserved = false;
  // Prevent infinite Boss stunlock: repeated breaks within 12s extend recovery immunity
  const chain = giant(m) ? Math.min(3, m.breakChain || 0) : 0;
  m.resist = 2.4 + chain * 0.8;
  if (giant(m)) {
    m.breakChain = chain + 1;
    m.breakChainDecay = 12;
  }
}
export function breakForce(src, meta) {
  if(meta?.break241)return meta.break241;
  if(meta?.form===5&&src==="spell")return 33;
  if(meta?.form===5&&src==="sword")return meta.finisher?43:25;
  if(meta?.form===5&&src==="charge")return 31+16*(meta.chargeTier||0);
  if(src==="pet")return meta?.spiritForce||0;
  switch (src) {
    case "duet":
      return meta?.beat===2 ? 35 : 8;
    case "parry":
      return 55;
    case "execute":
      return 0;
    case "charge":
      return 20 + 12 * (meta?.chargeTier||0);
    case "airRaid":
      return 33;
    case "pierce":
      return 24;
    case "sword":
      return (meta?.counter ? 42 : meta?.finisher ? 30 : 7 + 3 * (meta?.weight||1)) *
        (meta?.precise ? 1.25 : 1);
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
  if(!blocked&&m.hitMeta?.direct242){
    const h=m.hitMeta;
    if(giant(m))n*=pressure242(h.form,m.source,h,dist(g.p,m),g.flow241?.exposed(m));
    else if(h.linked242&&!h.precise)n*=1.2;
  }
  if (blocked) n *= 0.45;
  else if(m.hitMeta?.edgeCue===3)n+=11;
  else if(m.hitMeta?.crestBreak)n+=12;
  // The severing hit itself transfers a single sharp impulse to the stance.
  if(!blocked&&m.parts&&Number.isFinite(g.time)&&m.shaken222!==g.time&&
     (g.time===m.shedHorn222||g.time===m.shedWing222||g.time===m.shedMail222)){
    m.shaken222=g.time;n+=18;
  }
  m.poise = Math.max(0, m.poise - n);
  if (m.poise) return;
  m.executionReserved = false;
  m.broken = m.brokenMax = giant(m) ? 2.0 : 1.8;
  m.breakFlash = giant(m) ? 0.45 : 0.24;
  if (giant(m)) m.weak242 = g.time + .26;
  m.stun = Math.max(m.stun, m.broken);
  m.wind = m.rush = m.retreat = m.pounce = 0;
  m.safeZone = null;
  if (m.type === 5) {
    m.guardBroken = Math.max(m.guardBroken, m.broken);
    m.shieldUp = false;
  }
  g.emit("fx", "rupture", m);
}
// Dedicated execution target selector: never coupled to normal attack / aerial chase.
// Prefers the currently locked valid target (p.focus), then the nearest valid broken target.
export function executable(g) {
  const p = g.p;
  if (
    (p.hit && p.attack) ||
    p.dash ||
    p.charging ||
    p.cast ||
    p.art ||
    p.flying ||
    p.dragonForm ||
    p.follow
  )
    return null;
  let chosen = null,
    best = 155;
  const preferred = p.focus;
  const rebuttal=p.mirror219;
  if(rebuttal&&p.reflection219>g.time&&g.mobs.includes(rebuttal)&&
    !rebuttal.executionReserved&&!sealed(rebuttal)&&dist(p,rebuttal)<=190&&visible(g.s.zone,p,rebuttal))return rebuttal;
  for (const m of g.mobs) {
    if (m.broken > 0 && !m.executionReserved && !sealed(m)) {
      const d = dist(p, m);
      if (d <= 155 && visible(g.s.zone, p, m)) {
        if (m === preferred) return m;
        if (d <= best) {
          chosen = m;
          best = d;
        }
      }
    }
  }
  return chosen;
}

// Aerial launcher pursuit target selector (strictly separate from poise-break execution).
export function pursueTarget(g) {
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

// Legacy alias kept strictly for aerial pursuit so normal attack never triggers execution.
export function actionable(g) {
  return pursueTarget(g);
}
export function cancelFollow(p) {
  p.vault221=false;
  p.airExtra = p.airHold = 0;
  p.airDive = false;
  p.bossDive = false;
  if(p.riposte219&&p.followTarget)p.followTarget.executionReserved=false;
  p.riposte219=false;
  p.follow = p.launchTarget = p.followTarget = null;
  p.followStep = p.followAge = p.airPeak = p.airLift = 0;
  p.returnPending = false;
}
export function startFollow(g, m, forceExecute = null) {
  const p = g.p;
  if (!m) return false;
  const execute = forceExecute !== null ? !!forceExecute : m.broken > 0;
  const riposte=execute&&m===p.mirror219&&p.reflection219>g.time;
  if (execute) {
    if (
      (!riposte&&!(m.broken > 0)) ||
      m.executionReserved ||
      sealed(m) ||
      !g.mobs.includes(m) ||
      dist(p, m) > (riposte?190:155) ||
      !visible(g.s.zone, p, m)
    )
      return false;
  } else if (!(m.hp > 0) || !(m.launch > 0)) {
    return false;
  }
  cancelFollow(p);
  p.riposte219=riposte;
  if(riposte){p.mirror219=null;p.reflection219=0;p.ars.guard=0;}
  p.bossDive = execute && giant(m) && !riposte;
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
    m.executionReserved = true;
    if (p.bossDive) {
      p.shield = 0;
    }
    if(!riposte){
      m.broken = Math.max(m.broken, (p.bossDive ? BOSS_IMPACT : EXECUTE_TIME) + 0.02);
      m.brokenMax = Math.max(m.brokenMax || 0, m.broken);
      m.stun = Math.max(m.stun, m.broken);
    }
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
export function advanceFollow(g, dt, st, x = 0, y = 0, held = false) {
  const p = g.p;
  if (!p.follow) return;
  if (!p.attack || p.cast || p.dash || p.art || p.flying || p.dragonForm) {
    cancelFollow(p);
    return;
  }
  const execute = p.follow === "execute",
    m = p.followTarget;
  let t = (p.followAge = p.total - p.attack);
  const delay = AIR_INTERVAL * p.airExtra;
  if (!execute) {
    if (!p.airDive && (!g.mobs.includes(m) || m.hp <= 0)) {
      p.attack = 0;
      cancelFollow(p);
      return;
    }
    p.airHold = held ? p.airHold + dt : 0;
    // Commit to a downward strike once. Jump only over unscheduled hang time.
    if (!p.airDive && p.airHold >= .21 && t < DESCENT + delay) {
      p.followStep = 3 + p.airExtra;
      t = p.followAge = DESCENT + delay;
      p.attack = p.total - t;
    }
    if (t >= DESCENT + delay) p.airDive = true;
  }
  if (execute && !p.followStep) {
    // Never carry any execution into a phase change, shield, dead or escaped target.
    if (
      sealed(m) ||
      (!m.broken&&!p.riposte219) ||
      !g.mobs.includes(m) ||
      dist(p, m) > (p.riposte219?210:165) ||
      !visible(g.s.zone, p, m)
    ) {
      if (m) m.executionReserved = false;
      p.attack = 0;
      cancelFollow(p);
      return;
    }
    if (p.bossDive) {
      p.inv = Math.max(p.inv, 0.045);
      const up = Math.min(1, Math.max(0, (t - 0.045) / 0.235));
      const down = Math.max(0, (t - 0.355) / (BOSS_IMPACT - 0.355));
      p.airLift = 109 * (1 - (1 - up) ** 3) * Math.max(0, 1 - down * down);
    }
  }
  if (m.hp > 0 && (p.followStep === 0 || (p.vault221&&!p.airDive))) chase(g, m, dt);
  if (!execute) {
    // Keep displacement bounded even at the maximum hang time.
    if (p.followStep && t < AIR_BEATS[3] + delay && (x || y)) {
      const drift = (dt * 56 * .465 / (.465 + delay)) / Math.max(1, Math.hypot(x, y));
      move(g.s.zone, p, x * drift, y * drift);
    }
    // Rise on the wing beat, suspend for two crossing cuts and dive on beat four.
    p.airLift =
      (p.vault221 ? 64 + 13*Math.min(1,(t-p.vaultAt221)/.11) : 64) *
      Math.min(1, Math.sin((Math.min(t / 0.23, 1) * Math.PI) / 2)) *
      (1 - Math.min(1, Math.max(0, (t - DESCENT - delay) / 0.17)) ** 2);
  }
  p.airPeak = Math.max(p.airPeak, p.airLift, m.lift || 0);
  const k = p.followStep;
  const end = !execute && k === 3 + p.airExtra;
  if (execute) {
    if (k > 0 || t < (p.bossDive ? BOSS_IMPACT : EXECUTE_TIME)) return;
  } else {
    if (k > 3 + p.airExtra) return;
    const at = end ? AIR_BEATS[3] + delay
      : k < 3 ? AIR_BEATS[k] : AIR_BEATS[2] + (k - 2) * AIR_INTERVAL;
    if (t + 1e-9 < at) return;
  }
  if (p.bossDive) {
    p.inv = Math.max(p.inv, .115);
    p.airLift = 0;
    g.emit("fx","diveImpact",m,p.face);
  }
  const beat = end ? 3 : k < 3 ? k : 1 + (k - 3);
  p.followStep++;
  g.swingSerial++;
  const src = execute ? "execute" : end ? "plunge" : "aircut";
  g.emit("fx", "followCut", p, beat);
  for (const o of g.mobs) {
    if (o.hp <= 0 || dist(p, o) > (p.riposte219?210:end ? 164 : 136) || !visible(g.s.zone, p, o))
      continue;
    if (execute) {
      if (o !== m || (!o.broken&&!p.riposte219) || sealed(o)) continue;
      if(p.riposte219)o.executionReserved=false;
      else {clearBreak(o);o.stun=0.3;}
    } else if (!end && o !== m) continue;
    if(execute)g.flow241?.ascend?.execute(g.flow241,o,!!p.bossDive);
    const power = p.riposte219?2.85:execute ? 3.6 : end ? p.vault221 ? 2.36 : 2.05 : 0.75;
    if (end && o.lift > 0) {
      o.lift = 0;
      o.liftV = 0;
      o.landing = 0.22;
      if (o.type === 0) o.rebound = .32;
      o.rollDuration = 0;
    }
    g.damage(o, Math.round(st.atk * st.power * power), execute || end, src, 0, {
      swingSerial: g.swingSerial,
      weight: execute || end ? 4 : 1,
      finisher: execute || end,
      hitStun: end ? 0.35 : 0.18,
      knockMult: end ? 1.45 : 0.16,
      beat,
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
  m.rebound = Math.max(0, (m.rebound || 0) - dt);
  m.landing = Math.max(0, m.landing - dt);
  m.slashKick = (m.slashKick || 0)*Math.exp(-dt*18);
  if (m.rollDuration) {
    m.rollAge += dt;
    if (m.rollAge >= m.rollDuration || !m.lift && m.liftV <= 0) m.rollDuration = 0;
  }
  m.launch = Math.max(0, m.launch - dt);
  if (m.breakFlash > 0) m.breakFlash = Math.max(0, m.breakFlash - dt);
  if (m.broken > 0 && ((m.broken -= dt) <= 0 || sealed(m))) clearBreak(m);
  if (m.lift > 0 || m.liftV > 0) {
    m.lift = Math.max(0, m.lift + (m.liftV || 0) * dt);
    m.liftV = (m.liftV || 0) - 760 * dt;
    if (!m.lift) {
      if (m.liftV < -135) {
        m.landing = 0.14;
        if (m.type === 0) m.rebound = .32;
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
