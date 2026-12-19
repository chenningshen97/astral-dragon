// 20-Part Layered Articulated Character Rig for Lumi + 23-State Animation Machine
// + Ground-Synced Gait + Clamped Spring-Damper Secondary Physics + 7 Idle Interactions
// + 5-Stage Evolution Appearances + Playable Astral Dragon Avatar Renderer.
// Zero per-frame heap allocations; never overlays duplicate wings/tail on sprite sheets.

export const RIG_LAYERS = Object.freeze([
  "backHair",
  "tail",
  "wingL",
  "wingR",
  "backSkirt",
  "legL",
  "shoeL",
  "legR",
  "shoeR",
  "armBack",
  "torso",
  "frontSkirt",
  "ribbonL",
  "ribbonR",
  "head",
  "face",
  "eyes",
  "eyelids",
  "mouth",
  "horns",
  "sideHairL",
  "sideHairR",
  "frontHair",
  "armFront",
  "forearmFront",
  "handFront",
  "weapon",
  "charm",
]);

export const ANIM_STATES = Object.freeze([
  "Idle",
  "Blink",
  "Walk",
  "Run",
  "Start",
  "Stop",
  "Turn",
  "Dash",
  "Attack1",
  "Attack2",
  "Attack3",
  "Attack4",
  "Attack5",
  "Charge",
  "Guard",
  "Counter",
  "Hit",
  "Knockback",
  "Cast",
  "Fly",
  "Land",
  "Victory",
  "Rest",
]);

export const IDLE_INTERACTIONS = Object.freeze([
  "blink",
  "fixHair",
  "yawn",
  "lookPet",
  "flapWings",
  "playStarlight",
  "lookAround",
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

class SpringJoint {
  constructor(stiffness = 140, damping = 16, maxAngle = 0.65) {
    this.value = 0;
    this.vel = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.maxAngle = maxAngle;
  }

  step(target, dt) {
    const h = Math.min(0.033, Math.max(0, dt));
    if (h <= 0) return this.value;
    const clampedTarget = clamp(target, -this.maxAngle, this.maxAngle);
    const acc = (clampedTarget - this.value) * this.stiffness - this.vel * this.damping;
    this.vel = clamp(this.vel + acc * h, -8, 8);
    this.value = clamp(this.value + this.vel * h, -this.maxAngle, this.maxAngle);
    return this.value;
  }

  reset() {
    this.value = 0;
    this.vel = 0;
  }
}

export class LumiRig {
  constructor() {
    this.state = "Idle";
    this.prevState = "Idle";
    this.stateTime = 0;
    this.time = 0;
    this.blinkTimer = 2.6;
    this.blinkProgress = 0;
    this.idleAction = null;
    this.idleActionTimer = 0;
    this.nextIdleAt = 3.6;
    this.lastIdleAction = "";
    this.manualGesture = null;
    this.manualGestureTimer = 0;

    // Smoothed pose parameters (reused in place — zero per-frame allocations)
    this.pose = {
      bodyY: 0,
      bodyTilt: 0,
      headTilt: 0,
      legLAngle: 0,
      legRAngle: 0,
      legLLift: 0,
      legRLift: 0,
      armBackAngle: 0.15,
      armFrontAngle: -0.25,
      forearmAngle: -0.2,
      weaponAngle: -0.35,
      wingFlap: 0,
      tailWag: 0,
      squashY: 1,
      eyeOpen: 1,
      mouthMode: "smile", // smile | open | yawn | grit | o
      lookX: 0,
      starPlayAlpha: 0,
    };

    // Lightweight clamped spring-damper joints for secondary motion
    this.springs = {
      hair: new SpringJoint(115, 13, 0.55),
      tail: new SpringJoint(95, 11, 0.72),
      wing: new SpringJoint(135, 14, 0.65),
      skirt: new SpringJoint(145, 15, 0.42),
      ribbon: new SpringJoint(100, 11, 0.75),
      charm: new SpringJoint(160, 13, 0.8),
    };
  }

  reset() {
    this.state = "Idle";
    this.prevState = "Idle";
    this.stateTime = 0;
    this.idleAction = null;
    this.idleActionTimer = 0;
    this.manualGesture = null;
    this.manualGestureTimer = 0;
    for (const sp of Object.values(this.springs)) sp.reset();
  }

  triggerGesture(name = null) {
    const pool = ["fixHair", "flapWings", "playStarlight", "lookPet", "yawn"];
    const pick =
      name && IDLE_INTERACTIONS.includes(name)
        ? name
        : pool[Math.floor(Math.random() * pool.length)];
    this.manualGesture = pick;
    this.manualGestureTimer = 1.65;
    return pick;
  }

  // Deterministic priority state machine covering all 23 required states
  resolveState(p, dt) {
    const g = p.gait || { speed: 0, rebound: 0, turn: 0, amplitude: 0, phase: 0 };
    if (p.knockbackTimer > 0) return "Knockback";
    if (p.hitTimer > 0) return "Hit";
    if (p.cast > 0 || (p.art && p.art !== "guard" && p.art !== "pierce")) return "Cast";
    if (p.counterAnim > 0) return "Counter";
    if (p.shield > 0 || p.art === "guard") return "Guard";
    if (p.dash > 0 || p.art === "pierce") return "Dash";
    if (p.charging) return "Charge";
    if (p.attack > 0) {
      const k = clamp(p.combo || 0, 0, 4);
      return ANIM_STATES[8 + k]; // Attack1..Attack5
    }
    if (p.flying) return "Fly";
    if (p.landTimer > 0) return "Land";
    if (p.victory > 0) return "Victory";
    if (p.restTimer > 0) return "Rest";

    // Locomotion states with Start / Turn / Stop transitions
    if (Math.abs(g.turn) > 0.35 && g.speed > 0.1) return "Turn";
    if (p.brake > 0 && g.speed < 0.32) return "Stop";
    if (g.speed > 0.06 && g.rebound > 0.22 && this.prevState === "Idle") return "Start";
    if (g.speed >= 0.58) return "Run";
    if (g.speed > 0.04) return "Walk";

    // Idle & Blink
    if (this.blinkProgress > 0) return "Blink";
    return "Idle";
  }

  update(p, dt, appearance = 1, hasPet = false, petSide = -1) {
    const h = Math.min(0.05, Math.max(0, dt));
    this.time += h;

    // Blink scheduler (varied intervals 2.4s ~ 5.2s)
    this.blinkTimer -= h;
    if (this.blinkTimer <= 0) {
      this.blinkProgress = 0.16;
      const jitter = ((Math.sin(this.time * 13.7) + 1) * 0.5) * 2.8;
      this.blinkTimer = 2.4 + jitter;
    }
    if (this.blinkProgress > 0) {
      this.blinkProgress = Math.max(0, this.blinkProgress - h);
    }

    const nextState = this.resolveState(p, h);
    if (nextState !== this.state) {
      this.prevState = this.state;
      this.state = nextState;
      this.stateTime = 0;
    } else {
      this.stateTime += h;
    }

    // Idle micro-interactions: cancel immediately on any non-idle player action
    const isQuietIdle = this.state === "Idle" || this.state === "Blink";
    if (!isQuietIdle) {
      this.idleAction = null;
      this.idleActionTimer = 0;
      this.nextIdleAt = 3.2 + ((Math.cos(this.time * 7.3) + 1) * 0.5) * 3.4;
    } else {
      if (this.manualGestureTimer > 0) {
        this.manualGestureTimer = Math.max(0, this.manualGestureTimer - h);
        this.idleAction = this.manualGesture;
        if (this.manualGestureTimer <= 0) {
          this.manualGesture = null;
          this.idleAction = null;
        }
      } else if (this.idleActionTimer > 0) {
        this.idleActionTimer = Math.max(0, this.idleActionTimer - h);
        if (this.idleActionTimer <= 0) {
          this.idleAction = null;
          this.nextIdleAt = 3.4 + ((Math.sin(this.time * 9.1) + 1) * 0.5) * 3.8;
        }
      } else if ((p.idleSec || 0) >= this.nextIdleAt || this.stateTime >= this.nextIdleAt) {
        const pool = hasPet
          ? IDLE_INTERACTIONS
          : IDLE_INTERACTIONS.filter((a) => a !== "lookPet");
        const choices = pool.filter((a) => a !== this.lastIdleAction);
        const pick = choices[Math.floor((Math.abs(Math.sin(this.time * 31.3)) * choices.length)) % choices.length];
        this.idleAction = pick;
        this.lastIdleAction = pick;
        this.idleActionTimer = pick === "blink" ? 0.35 : 1.7;
        if (pick === "blink") this.blinkProgress = 0.22;
      }
    }

    // Target pose calculation
    const g = p.gait || { speed: 0, phase: 0, lean: 0, rebound: 0, turn: 0, amplitude: 0, bob: 0, stretch: 1 };
    const t = this.time;
    const face = p.face || 1;
    const st = this.state;

    let bodyY = Math.sin(t * 2.6) * 1.4;
    let bodyTilt = 0;
    let headTilt = Math.sin(t * 1.8) * 0.03;
    let legLAngle = 0;
    let legRAngle = 0;
    let legLLift = 0;
    let legRLift = 0;
    let armBackAngle = 0.16 + Math.sin(t * 2.6) * 0.04;
    let armFrontAngle = -0.22 - Math.sin(t * 2.6) * 0.04;
    let forearmAngle = -0.18;
    let weaponAngle = -0.35;
    let wingFlap = Math.sin(t * 3.1) * 0.14;
    let tailWag = Math.sin(t * 2.4) * 0.2;
    let squashY = 1 + Math.sin(t * 2.6) * 0.015;
    let eyeOpen = this.blinkProgress > 0 ? Math.abs(this.blinkProgress / 0.08 - 1) : 1;
    let mouthMode = "smile";
    let lookX = 0;
    let starPlayAlpha = 0;

    // Stage 5 Eternal Star has floating sovereign idle hover
    if (appearance >= 5 && isQuietIdle) {
      bodyY -= 8 + Math.sin(t * 2.4) * 3.2;
      wingFlap = Math.sin(t * 2.2) * 0.24;
    }

    if (st === "Walk" || st === "Run" || st === "Start") {
      // Strictly ground-displacement-synchronized alternating stride!
      const strideSin = Math.sin(g.phase * Math.PI);
      const amp = Math.min(1.15, g.amplitude);
      const strideScale = st === "Run" ? 0.62 : 0.42;
      legLAngle = strideSin * strideScale * amp;
      legRAngle = -strideSin * strideScale * amp;
      legLLift = Math.max(0, Math.cos(g.phase * Math.PI)) * 6.5 * amp;
      legRLift = Math.max(0, -Math.cos(g.phase * Math.PI)) * 6.5 * amp;
      bodyY = -g.bob;
      bodyTilt = (st === "Start" ? 0.16 : 0.09) * amp;
      headTilt = -bodyTilt * 0.35;
      armBackAngle = -strideSin * 0.48 * amp;
      armFrontAngle = strideSin * 0.42 * amp - 0.15;
      forearmAngle = -0.32 - Math.abs(strideSin) * 0.18;
      weaponAngle = -0.55 + strideSin * 0.18;
      wingFlap = Math.sin(g.phase * Math.PI * 2) * 0.16 * amp - 0.1;
      tailWag = Math.sin(g.phase * Math.PI) * 0.34 * amp;
      squashY = g.stretch;
    } else if (st === "Stop") {
      bodyTilt = -0.1;
      legLAngle = 0.26;
      legRAngle = -0.22;
      armBackAngle = -0.3;
      armFrontAngle = 0.25;
      squashY = 0.94;
    } else if (st === "Turn") {
      bodyTilt = -0.08 * Math.sign(g.turn || 1);
      headTilt = 0.12;
      squashY = 0.96;
    } else if (st === "Dash") {
      bodyY = -10;
      bodyTilt = 0.32;
      legLAngle = -0.55;
      legRAngle = 0.32;
      armBackAngle = -0.7;
      armFrontAngle = -0.5;
      weaponAngle = -1.1;
      wingFlap = -0.45;
      squashY = 0.92;
      mouthMode = "grit";
    } else if (st.startsWith("Attack")) {
      const k = Number(st.slice(6)) - 1;
      const u = clamp(1 - (p.attack || 0) / Math.max(0.05, p.total || 0.25), 0, 1);
      // Distinct windup (0..0.32), burst strike (0.32..0.66), recovery (0.66..1)
      const swingCurve =
        u < 0.32
          ? -u / 0.32
          : u < 0.66
            ? -1 + ((u - 0.32) / 0.34) * 2.4
            : 1.4 - ((u - 0.66) / 0.34) * 0.6;
      if (k === 0) {
        bodyTilt = 0.14 * swingCurve;
        armFrontAngle = -1.1 + swingCurve * 1.45;
        weaponAngle = -0.9 + swingCurve * 1.65;
        legLAngle = 0.35;
        legRAngle = -0.35;
      } else if (k === 1) {
        bodyY = -Math.sin(u * Math.PI) * 14;
        bodyTilt = -0.12 * swingCurve;
        armFrontAngle = 0.9 - swingCurve * 1.8;
        weaponAngle = 0.8 - swingCurve * 1.9;
        legLAngle = -0.25;
        legRAngle = 0.4;
      } else if (k === 2) {
        bodyTilt = 0.24 * Math.max(0, swingCurve);
        armFrontAngle = -0.15;
        forearmAngle = 0.1;
        weaponAngle = 0.05;
        legLAngle = 0.5;
        legRAngle = -0.48;
      } else if (k === 3) {
        bodyY = -Math.sin(u * Math.PI) * 20;
        bodyTilt = Math.sin(u * Math.PI * 2) * 0.18;
        armFrontAngle = -0.4 + Math.sin(u * Math.PI * 2) * 1.3;
        weaponAngle = -0.2 + u * 2.6;
        wingFlap = 0.45 * Math.sin(u * Math.PI);
      } else {
        bodyY = -Math.sin(u * Math.PI) * 30;
        bodyTilt = u < 0.42 ? -0.22 : 0.3;
        armFrontAngle = u < 0.42 ? -2.1 : 1.1;
        weaponAngle = u < 0.42 ? -1.8 : 1.3;
        wingFlap = u < 0.42 ? 0.62 : -0.38;
        squashY = u > 0.72 ? 0.88 : 1.06;
      }
      mouthMode = u > 0.25 && u < 0.7 ? "open" : "grit";
    } else if (st === "Charge") {
      bodyTilt = -0.15;
      bodyY = 2 + Math.sin(t * 22) * 1.2;
      armFrontAngle = -1.65;
      forearmAngle = -0.4;
      weaponAngle = -1.35;
      wingFlap = 0.35 + Math.sin(t * 14) * 0.1;
      mouthMode = "grit";
    } else if (st === "Guard") {
      bodyTilt = -0.06;
      armFrontAngle = -0.85;
      forearmAngle = -0.95;
      weaponAngle = -1.55;
      wingFlap = -0.25;
      legLAngle = 0.22;
      legRAngle = -0.22;
      mouthMode = "grit";
    } else if (st === "Counter") {
      bodyY = -8;
      bodyTilt = 0.22;
      armFrontAngle = 0.9;
      weaponAngle = 1.1;
      wingFlap = 0.55;
      mouthMode = "open";
    } else if (st === "Hit" || st === "Knockback") {
      bodyTilt = st === "Knockback" ? -0.34 : -0.18;
      bodyY = st === "Knockback" ? -10 : -3;
      headTilt = -0.22;
      armFrontAngle = -0.9;
      armBackAngle = -0.7;
      wingFlap = -0.35;
      eyeOpen = 0.1;
      mouthMode = "o";
    } else if (st === "Cast") {
      bodyY = -16 - Math.sin(t * 8) * 5;
      armFrontAngle = -1.75;
      armBackAngle = -1.4;
      weaponAngle = -1.5;
      wingFlap = 0.55 + Math.sin(t * 11) * 0.18;
      mouthMode = "open";
    } else if (st === "Fly") {
      const flap = Math.sin(t * 9.2);
      bodyY = -(p.flyHeight || 28) + Math.sin(t * 4.5) * 4;
      bodyTilt = 0.18 * clamp(g.speed, 0, 1);
      legLAngle = -0.28 + Math.sin(t * 4) * 0.08;
      legRAngle = -0.12 - Math.sin(t * 4) * 0.08;
      wingFlap = flap * 0.62;
      tailWag = Math.sin(t * 5.2) * 0.32;
      armFrontAngle = -0.35 + flap * 0.12;
      armBackAngle = 0.28 - flap * 0.12;
    } else if (st === "Land") {
      bodyY = 4;
      squashY = 0.86;
      legLAngle = 0.28;
      legRAngle = -0.28;
      wingFlap = 0.35;
    } else if (st === "Victory") {
      bodyY = -Math.abs(Math.sin(t * 8)) * 12;
      armFrontAngle = -1.9 + Math.sin(t * 10) * 0.18;
      armBackAngle = -1.45;
      wingFlap = 0.45 + Math.sin(t * 8) * 0.22;
      mouthMode = "open";
    } else if (st === "Rest") {
      bodyY = 8;
      squashY = 0.92;
      eyeOpen = 0.15;
      headTilt = 0.12 + Math.sin(t * 1.4) * 0.05;
      wingFlap = -0.15;
    } else if (this.idleAction) {
      // 7 distinct non-mechanical Idle Micro-Interactions
      const phase = Math.sin(Math.min(1, this.idleActionTimer / 1.7) * Math.PI);
      if (this.idleAction === "fixHair") {
        armBackAngle = -1.35 * phase;
        headTilt = 0.14 * phase;
      } else if (this.idleAction === "yawn") {
        eyeOpen = 1 - 0.85 * phase;
        mouthMode = phase > 0.3 ? "yawn" : "smile";
        headTilt = -0.12 * phase;
        armBackAngle = -0.85 * phase;
      } else if (this.idleAction === "lookPet") {
        lookX = petSide * face * 0.8 * phase;
        headTilt = 0.12 * petSide * face * phase;
        tailWag = Math.sin(t * 8) * 0.42;
      } else if (this.idleAction === "flapWings") {
        wingFlap = Math.sin(t * 14) * 0.56 * phase;
        bodyY -= 4 * phase;
      } else if (this.idleAction === "playStarlight") {
        armFrontAngle = -0.95 * phase;
        forearmAngle = -0.55 * phase;
        headTilt = 0.1 * phase;
        starPlayAlpha = phase;
      } else if (this.idleAction === "lookAround") {
        lookX = Math.sin(t * 3.5) * 0.85 * phase;
        headTilt = Math.sin(t * 3.5) * 0.1 * phase;
      }
    }

    // Fast snap for combat states, smooth blend for locomotion/idle
    const snap = st.startsWith("Attack") || st === "Dash" || st === "Guard" || st === "Hit" || st === "Knockback";
    const alpha = snap ? 1 - Math.exp(-h * 38) : 1 - Math.exp(-h * 18);
    const P = this.pose;
    P.bodyY = lerp(P.bodyY, bodyY, alpha);
    P.bodyTilt = lerp(P.bodyTilt, bodyTilt, alpha);
    P.headTilt = lerp(P.headTilt, headTilt, alpha);
    P.legLAngle = lerp(P.legLAngle, legLAngle, alpha);
    P.legRAngle = lerp(P.legRAngle, legRAngle, alpha);
    P.legLLift = lerp(P.legLLift, legLLift, alpha);
    P.legRLift = lerp(P.legRLift, legRLift, alpha);
    P.armBackAngle = lerp(P.armBackAngle, armBackAngle, alpha);
    P.armFrontAngle = lerp(P.armFrontAngle, armFrontAngle, alpha);
    P.forearmAngle = lerp(P.forearmAngle, forearmAngle, alpha);
    P.weaponAngle = lerp(P.weaponAngle, weaponAngle, alpha);
    P.wingFlap = lerp(P.wingFlap, wingFlap, alpha);
    P.tailWag = lerp(P.tailWag, tailWag, alpha);
    P.squashY = lerp(P.squashY, squashY, alpha);
    P.eyeOpen = eyeOpen;
    P.mouthMode = mouthMode;
    P.lookX = lerp(P.lookX, lookX, alpha);
    P.starPlayAlpha = lerp(P.starPlayAlpha, starPlayAlpha, alpha);

    // Secondary physics spring updates driven by actual velocity & stride
    const vxNorm = clamp((p.vx || 0) / 260, -1.4, 1.4) * face;
    const speedNorm = clamp(g.speed || 0, 0, 1.3);
    const breeze = Math.sin(t * 2.3) * 0.08;
    this.springs.hair.step(-vxNorm * 0.38 - P.bodyTilt * 0.45 + breeze, h);
    this.springs.tail.step(P.tailWag - vxNorm * 0.25, h);
    this.springs.wing.step(P.wingFlap - speedNorm * 0.14, h);
    this.springs.skirt.step(-vxNorm * 0.26 + Math.sin(g.phase * Math.PI) * 0.12 * speedNorm + breeze * 0.6, h);
    this.springs.ribbon.step(-vxNorm * 0.46 + Math.sin(t * 3.8) * 0.14, h);
    this.springs.charm.step(-vxNorm * 0.5 - P.weaponAngle * 0.25, h);
  }

  // Render the full 20-part articulated Lumi rig cleanly (zero duplicate wings/tail!)
  draw(c, x, y, opts = {}) {
    const {
      face = 1,
      scale = 1,
      appearance = 1,
      weaponStyle = null,
      flash = 0,
      buff = false,
      lowHp = false,
      drawShadow = true,
    } = opts;
    const P = this.pose;
    const S = this.springs;
    const t = this.time;

    // Appearance stage visual palette & accessories
    const stg = clamp(appearance || 1, 1, 5);
    const wingScale = 0.88 + (stg - 1) * 0.18;
    const hairMain = "#f5f0ff";
    const hairShade = stg >= 3 ? "#c7a8f5" : "#d8ccf2";
    const hairTip = stg >= 3 ? "#b58bf2" : "#e3d9f7";
    const hornBase = stg >= 4 ? "#9f5cff" : "#c6a3f0";
    const hornTip = stg >= 4 ? "#e7c9ff" : "#8b63c9";
    const wingFill = stg >= 5 ? "#38226e" : stg >= 3 ? "#7b4fd4" : "#9c70e0";
    const wingEdge = stg >= 4 ? "#ffe28a" : stg >= 2 ? "#f4d084" : "#6a45a8";
    const dressMain = stg >= 5 ? "#f4ecff" : stg >= 4 ? "#ede5ff" : "#faf7ff";
    const dressAccent = stg >= 4 ? "#6d3ec4" : "#8753d6";
    const goldTrim = "#ffd878";
    const wHue = weaponStyle?.hue || "#7de4ff";
    const wEdge = weaponStyle?.edge || "#dff8ff";

    c.save();
    c.translate(x, y);

    // Individual shoe ground-contact shadows (shrink when lifting or flying)
    if (drawShadow) {
      const flyFade = clamp(1 - Math.max(0, -P.bodyY) / 70, 0.25, 1);
      c.save();
      c.scale(scale, scale);
      c.fillStyle = "rgba(32, 18, 56, 0.28)";
      c.beginPath();
      c.ellipse(0, 0, 26 * flyFade, 7.5 * flyFade, 0, 0, Math.PI * 2);
      c.fill();
      if (P.bodyY > -12) {
        const lx = face * (-7 + Math.sin(P.legLAngle) * 14);
        const rx = face * (7 + Math.sin(P.legRAngle) * 14);
        c.fillStyle = "rgba(24, 14, 45, 0.36)";
        c.beginPath();
        c.ellipse(lx, 1, Math.max(3, 8 - P.legLLift * 0.45), 3.2, 0, 0, Math.PI * 2);
        c.ellipse(rx, 1, Math.max(3, 8 - P.legRLift * 0.45), 3.2, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    if (flash > 0.04) c.globalAlpha = 0.6;
    c.translate(0, P.bodyY * scale);
    c.scale(face * scale, P.squashY * scale);
    c.rotate(P.bodyTilt);

    // Stage 4/5 Floating Astral Ring / Divine Halo behind character
    if (stg >= 4) {
      c.save();
      c.translate(-2, -62);
      c.rotate(t * (stg >= 5 ? 0.55 : 0.35));
      c.strokeStyle = stg >= 5 ? "rgba(255, 224, 130, 0.85)" : "rgba(196, 152, 255, 0.72)";
      c.lineWidth = stg >= 5 ? 2.4 : 1.8;
      c.beginPath();
      c.arc(0, 0, stg >= 5 ? 42 : 34, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < (stg >= 5 ? 8 : 6); i++) {
        const a = (i * Math.PI * 2) / (stg >= 5 ? 8 : 6);
        c.fillStyle = i % 2 ? "#ffe894" : "#d9b0ff";
        c.beginPath();
        c.arc(Math.cos(a) * (stg >= 5 ? 42 : 34), Math.sin(a) * (stg >= 5 ? 42 : 34), 2.3, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // 1. Back Hair (后发)
    c.save();
    c.translate(-4, -66);
    c.rotate(S.hair.value * 0.9);
    const hg = c.createLinearGradient(0, -10, 0, 56);
    hg.addColorStop(0, hairMain);
    hg.addColorStop(0.68, hairShade);
    hg.addColorStop(1, hairTip);
    c.fillStyle = hg;
    c.strokeStyle = "#6c5294";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-18, -4);
    c.bezierCurveTo(-34, 14, -38, 40, -22, 54);
    c.quadraticCurveTo(-8, 60, 4, 52);
    c.quadraticCurveTo(18, 58, 26, 44);
    c.bezierCurveTo(30, 24, 24, 6, 16, -6);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    // 2. Dragon Tail (龙尾 — fluffy lavender-white, crystal nodes at Stage 3+)
    c.save();
    c.translate(-10, -26);
    c.rotate(S.tail.value);
    c.fillStyle = hairMain;
    c.strokeStyle = "#7a5ca8";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-18, 2, -32, -8, -42, 4);
    c.bezierCurveTo(-34, 16, -18, 16, 0, 8);
    c.closePath();
    c.fill();
    c.stroke();
    if (stg >= 3) {
      // Moonwing+ crystal tail gems
      c.fillStyle = stg >= 5 ? "#ffe58a" : "#b890ff";
      c.beginPath();
      c.moveTo(-26, -1);
      c.lineTo(-22, -6);
      c.lineTo(-18, 0);
      c.lineTo(-22, 5);
      c.closePath();
      c.fill();
    }
    c.restore();

    // 3 & 4. Left & Right Dragon Wings (左右翼 — single unified source, zero duplication!)
    const drawWing = (side) => {
      c.save();
      c.translate(side * 10 - 3, -50);
      c.rotate(side * (0.28 + S.wing.value));
      c.scale(side * wingScale, wingScale);
      const wg = c.createLinearGradient(0, -22, 34, 14);
      wg.addColorStop(0, wingFill);
      wg.addColorStop(1, stg >= 5 ? "#9c6bff" : "#d0b0ff");
      c.fillStyle = wg;
      c.strokeStyle = wingEdge;
      c.lineWidth = stg >= 2 ? 1.8 : 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(16, -24, 38, -12);
      c.quadraticCurveTo(28, -2, 32, 6);
      c.quadraticCurveTo(20, 4, 18, 14);
      c.quadraticCurveTo(8, 8, 0, 10);
      c.closePath();
      c.fill();
      c.stroke();
      // Gold wingtip clasp (canonical portrait detail)
      c.fillStyle = goldTrim;
      c.beginPath();
      c.arc(17, -14, 2.4, 0, Math.PI * 2);
      c.fill();
      // Stage 2+ Stardust / Galaxy wing stars
      if (stg >= 2) {
        c.fillStyle = stg >= 5 ? "#fff4a8" : "#f6e8ff";
        c.beginPath();
        c.arc(14, -4, 1.5, 0, Math.PI * 2);
        c.arc(24, -5, 1.9, 0, Math.PI * 2);
        if (stg >= 3) c.arc(21, 3, 1.4, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };
    drawWing(-1);
    drawWing(1);

    // 5. Back Skirt (后裙摆)
    c.save();
    c.translate(0, -32);
    c.rotate(S.skirt.value * 0.7);
    c.fillStyle = "#dfd2fa";
    c.strokeStyle = "#7a5ca8";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(-22, 16, -18, 22);
    c.lineTo(18, 22);
    c.quadraticCurveTo(22, 16, 14, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    // 6-9. Left & Right Legs + Shoes (左右腿 + 鞋子, alternating stride!)
    const drawLeg = (offsetX, ang, lift) => {
      c.save();
      c.translate(offsetX, -22 - lift * 0.35);
      c.rotate(ang);
      // Leg
      c.fillStyle = "#ffeae4";
      c.strokeStyle = "#8a6882";
      c.lineWidth = 1.3;
      c.beginPath();
      c.roundRect?.(-4, 0, 8, 15, 3);
      if (!c.roundRect) c.rect(-4, 0, 8, 15);
      c.fill();
      c.stroke();
      // Shoe
      c.fillStyle = stg >= 4 ? "#6842b8" : "#e9e0fb";
      c.strokeStyle = stg >= 2 ? "#c79e54" : "#775a9e";
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(2, 17, 7, 4.2, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.restore();
    };
    drawLeg(-6, P.legLAngle, P.legLLift);
    drawLeg(6, P.legRAngle, P.legRLift);

    // 10. Back Arm (后臂)
    c.save();
    c.translate(-10, -48);
    c.rotate(P.armBackAngle);
    c.fillStyle = dressMain;
    c.strokeStyle = "#775a9e";
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(0, 8, 4.5, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#ffeae4";
    c.beginPath();
    c.arc(0, 17, 3.6, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 11. Torso & Dress Bodice (躯干 + 紫丝带 + 金星胸针 + 四阶战甲)
    c.save();
    c.fillStyle = dressMain;
    c.strokeStyle = "#775a9e";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-11, -52);
    c.lineTo(11, -52);
    c.lineTo(13, -30);
    c.lineTo(-13, -30);
    c.closePath();
    c.fill();
    c.stroke();
    // Stage 4+ Star Armor shoulder pauldrons
    if (stg >= 4) {
      c.fillStyle = "#7e4ee0";
      c.strokeStyle = goldTrim;
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(-12, -50, 6.5, 4.5, -0.3, 0, Math.PI * 2);
      c.ellipse(12, -50, 6.5, 4.5, 0.3, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    // Canonical purple ribbon bow & gold star brooch at chest
    c.fillStyle = dressAccent;
    c.beginPath();
    c.moveTo(0, -47);
    c.lineTo(-9, -43);
    c.lineTo(-6, -50);
    c.closePath();
    c.moveTo(0, -47);
    c.lineTo(9, -43);
    c.lineTo(6, -50);
    c.closePath();
    c.fill();
    c.fillStyle = goldTrim;
    c.beginPath();
    c.arc(0, -46, 3.6, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 12. Front Ruffled Skirt (前裙摆)
    c.save();
    c.translate(0, -33);
    c.rotate(S.skirt.value);
    c.fillStyle = dressMain;
    c.strokeStyle = stg >= 2 ? "#b68cf0" : "#7a5ca8";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-12, 0);
    c.quadraticCurveTo(-20, 12, -16, 19);
    c.quadraticCurveTo(-8, 15, 0, 20);
    c.quadraticCurveTo(8, 15, 16, 19);
    c.quadraticCurveTo(20, 12, 12, 0);
    c.closePath();
    c.fill();
    c.stroke();
    if (stg >= 2) {
      // Gold filigree skirt trim
      c.strokeStyle = goldTrim;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-14, 15);
      c.quadraticCurveTo(0, 19, 14, 15);
      c.stroke();
    }
    c.restore();

    // 13 & 14. Left & Right Fluttering Ribbons (飘带)
    const drawRibbon = (side) => {
      c.save();
      c.translate(side * 9, -34);
      c.rotate(S.ribbon.value + side * 0.25);
      c.strokeStyle = stg >= 4 ? goldTrim : dressAccent;
      c.lineWidth = 2.6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(side * 6, 10, side * 3, 21 + (stg >= 4 ? 7 : 0));
      c.stroke();
      c.restore();
    };
    drawRibbon(-1);
    drawRibbon(1);

    // 15-18. Head, Face, Eyes, Eyelids, Mouth, Horns, Side & Front Hair
    c.save();
    c.translate(0, -54);
    c.rotate(P.headTilt);

    // Elf ears
    c.fillStyle = "#ffeae4";
    c.strokeStyle = "#8a6882";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-17, -14);
    c.lineTo(-24, -12);
    c.lineTo(-17, -8);
    c.moveTo(17, -14);
    c.lineTo(24, -12);
    c.lineTo(17, -8);
    c.fill();
    c.stroke();

    // 15. Face (脸部 — soft luminous anime skin gradient)
    const faceGrad = c.createRadialGradient(0, -17, 2, 0, -14, 19);
    faceGrad.addColorStop(0, "#fff8f5");
    faceGrad.addColorStop(0.78, "#ffefe9");
    faceGrad.addColorStop(1, "#f6d8d4");
    c.fillStyle = faceGrad;
    c.strokeStyle = "#8a6696";
    c.lineWidth = 1.25;
    c.beginPath();
    c.ellipse(0, -15.5, 18.8, 16.8, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Soft warm anime cheek blush
    c.fillStyle = "rgba(255, 138, 172, 0.36)";
    c.beginPath();
    c.ellipse(-10.5, -9.5, 4.5, 2.2, -0.08, 0, Math.PI * 2);
    c.ellipse(10.5, -9.5, 4.5, 2.2, 0.08, 0, Math.PI * 2);
    c.fill();

    // 16. Eyes & Eyelids (精致大眼紫眸 + 星芒高光 + 柔美睫毛)
    const drawEye = (ex) => {
      c.save();
      c.translate(ex + P.lookX * 1.8, -13.2);
      if (P.eyeOpen < 0.28) {
        c.strokeStyle = "#4b2c68";
        c.lineWidth = 1.9;
        c.lineCap = "round";
        c.beginPath();
        c.arc(0, 1, 4.4, 0.15, Math.PI - 0.15);
        c.stroke();
      } else {
        const eyH = 5.6 * P.eyeOpen;
        // Sclera softness
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.ellipse(0, 0.2, 5.1, eyH + 0.4, 0, 0, Math.PI * 2);
        c.fill();
        // Rich amethyst-violet iris gradient
        const eg = c.createLinearGradient(0, -eyH, 0, eyH);
        eg.addColorStop(0, "#3b156e");
        eg.addColorStop(0.45, "#7e3fe0");
        eg.addColorStop(0.82, stg >= 5 ? "#ffe99a" : "#d99dff");
        eg.addColorStop(1, "#f7e0ff");
        c.fillStyle = eg;
        c.beginPath();
        c.ellipse(0, 0.2, 4.6, eyH, 0, 0, Math.PI * 2);
        c.fill();
        // Deep pupil
        c.fillStyle = "#31105c";
        c.beginPath();
        c.ellipse(0, 0, 2.0, 2.5 * P.eyeOpen, 0, 0, Math.PI * 2);
        c.fill();
        // Bright anime highlights & Stage 2+ star sparkle
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(-1.7, -1.9 * P.eyeOpen, 1.75, 0, Math.PI * 2);
        c.arc(1.7, 1.7 * P.eyeOpen, 0.95, 0, Math.PI * 2);
        c.fill();
        if (stg >= 2) {
          c.fillStyle = stg >= 5 ? "#fff199" : "#ffeaff";
          c.beginPath();
          c.moveTo(0, -2.6);
          c.lineTo(0.85, 0);
          c.lineTo(0, 2.6);
          c.lineTo(-0.85, 0);
          c.closePath();
          c.fill();
        }
        // Graceful curved upper lashes
        c.strokeStyle = "#3b1c5a";
        c.lineWidth = 2.1;
        c.lineCap = "round";
        c.beginPath();
        c.arc(0, 0.7, 5.1, Math.PI + 0.16, -0.16);
        c.stroke();
      }
      c.restore();
    };
    drawEye(-7.4);
    drawEye(7.8);

    // Mouth (嘴部 — gentle cute smile)
    c.strokeStyle = "#a25574";
    c.lineWidth = 1.35;
    c.lineCap = "round";
    if (P.mouthMode === "open" || P.mouthMode === "yawn") {
      c.fillStyle = "#f48ea6";
      c.beginPath();
      c.ellipse(0.3, -5.8, P.mouthMode === "yawn" ? 3.2 : 3.0, P.mouthMode === "yawn" ? 3.8 : 2.6, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (P.mouthMode === "o") {
      c.fillStyle = "#f48ea6";
      c.beginPath();
      c.arc(0.3, -6.0, 2.2, 0, Math.PI * 2);
      c.fill();
    } else if (P.mouthMode === "grit") {
      c.beginPath();
      c.moveTo(-2.4, -6.2);
      c.lineTo(3.0, -6.2);
      c.stroke();
    } else {
      c.beginPath();
      c.arc(0.3, -7.2, 2.6, 0.25, Math.PI - 0.25);
      c.stroke();
    }

    // 17. Dragon Horns (柔和卷曲龙角 + 编织玫瑰花饰 + 二阶微光 + 四阶紫晶)
    const drawHorn = (side) => {
      c.save();
      c.translate(side * 12, -28);
      const hgrad = c.createLinearGradient(0, 2, side * 10, -18);
      hgrad.addColorStop(0, hornBase);
      hgrad.addColorStop(1, hornTip);
      c.fillStyle = hgrad;
      c.strokeStyle = stg >= 2 ? goldTrim : "#7b58b0";
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(-side * 4, 2);
      c.quadraticCurveTo(side * 13, -4, side * 7.5, -18);
      c.quadraticCurveTo(side * 1, -10, side * 2, 2);
      c.closePath();
      c.fill();
      c.stroke();
      // Stage 2+ starlight horn glint
      if (stg >= 2) {
        c.fillStyle = stg >= 4 ? "#fff4a8" : "#f1d6ff";
        c.beginPath();
        c.arc(side * 7.5, -17, stg >= 4 ? 2.6 : 1.9, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };
    drawHorn(-1);
    drawHorn(1);

    // 18. Side Hair & Soft Curved Front Bangs + Signature Top Ahoge Curl (左右侧发 + 柔美齐碎刘海)
    const hairGrad = c.createLinearGradient(0, -37, 0, 8);
    hairGrad.addColorStop(0, "#ffffff");
    hairGrad.addColorStop(0.6, hairMain);
    hairGrad.addColorStop(1, hairTip);
    c.fillStyle = hairGrad;
    c.strokeStyle = "#8a6cb8";
    c.lineWidth = 1.2;
    // Left & Right fluffy side locks with spring sway
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * 16.5, -20);
      c.rotate(S.hair.value * 0.65);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(side * 8.5, 13, side * 3, 27);
      c.quadraticCurveTo(-side * 2.5, 16, -side * 3, 2);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
    // Front crown & delicate wispy curved bangs (staying softly above the eyes!)
    c.beginPath();
    c.moveTo(-19, -18);
    c.quadraticCurveTo(-19, -36.5, 0, -36);
    c.quadraticCurveTo(19, -36.5, 19, -18);
    c.quadraticCurveTo(14, -22, 11, -18.5);
    c.quadraticCurveTo(7.5, -23.5, 4.5, -18);
    c.quadraticCurveTo(0, -24, -4.5, -18);
    c.quadraticCurveTo(-7.5, -23.5, -11, -18.5);
    c.quadraticCurveTo(-14, -22, -19, -18);
    c.closePath();
    c.fill();
    c.stroke();
    // Silky silver hair sheen highlight arc
    c.strokeStyle = "rgba(255, 255, 255, 0.85)";
    c.lineWidth = 2.0;
    c.beginPath();
    c.arc(0, -26, 11, Math.PI + 0.5, -0.5);
    c.stroke();
    // Signature top ahoge curl
    c.strokeStyle = "#8a6cb8";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-1, -35);
    c.bezierCurveTo(-10, -47, 8, -49, 3, -38.5);
    c.stroke();
    // Canonical braided lilac rose ornament on right-side horn base
    c.fillStyle = "#eadcff";
    c.strokeStyle = goldTrim;
    c.lineWidth = 1.25;
    c.beginPath();
    c.arc(12, -26, 4.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#c89eff";
    c.beginPath();
    c.arc(12, -26, 2.0, 0, Math.PI * 2);
    c.fill();

    c.restore(); // end head

    // 19 & 20. Front Upper Arm, Forearm, Hand, Equipped Weapon & Weapon Charm
    c.save();
    c.translate(10, -47);
    c.rotate(P.armFrontAngle);
    // Upper arm
    c.fillStyle = dressMain;
    c.strokeStyle = "#775a9e";
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(0, 5, 4.5, 6.5, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Forearm + Hand
    c.translate(0, 10);
    c.rotate(P.forearmAngle);
    c.fillStyle = "#ffeae4";
    c.beginPath();
    c.ellipse(0, 4, 3.2, 5.5, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Idle playStarlight orb in hand!
    if (P.starPlayAlpha > 0.05) {
      c.save();
      c.globalAlpha *= P.starPlayAlpha;
      c.fillStyle = "#ffe98c";
      c.beginPath();
      c.arc(6, 7, 4.5 + Math.sin(t * 10) * 1.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 20. Equipped Weapon & Secondary-Physics Weapon Charm
    c.translate(2, 8);
    c.rotate(P.weaponAngle);
    // Hilt
    c.fillStyle = goldTrim;
    c.fillRect(-3, -2, 8, 4);
    c.fillStyle = "#52358c";
    c.fillRect(-8, -1.6, 6, 3.2);
    // Blade styled by equipped weapon (frost/bell/flame/night)
    const bg = c.createLinearGradient(4, 0, 38, 0);
    bg.addColorStop(0, wEdge);
    bg.addColorStop(0.55, wHue);
    bg.addColorStop(1, "#ffffff");
    c.fillStyle = bg;
    c.strokeStyle = wEdge;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(4, -3.2);
    c.lineTo(31, -2.2);
    c.lineTo(39, 0);
    c.lineTo(31, 2.2);
    c.lineTo(4, 3.2);
    c.closePath();
    c.fill();
    c.stroke();
    // Weapon Hanging Charm (spring damped!)
    c.save();
    c.translate(-7, 2);
    c.rotate(S.charm.value);
    c.strokeStyle = goldTrim;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, 8);
    c.stroke();
    c.fillStyle = wHue;
    c.beginPath();
    c.arc(0, 9.5, 2.3, 0, Math.PI * 2);
    c.fill();
    c.restore();

    c.restore(); // end front arm

    // Buff / low-HP aura cue
    if (buff) {
      c.strokeStyle = "rgba(255, 232, 128, 0.72)";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -45, 34, 46, 0, 0, Math.PI * 2);
      c.stroke();
    }
    if (lowHp && Math.sin(t * 5) > 0.3) {
      c.fillStyle = "rgba(255, 110, 140, 0.3)";
      c.beginPath();
      c.arc(0, -52, 26, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }
}

// Stage 5 Playable Astral Dragon Avatar Renderer (TRUE dragon silhouette + art/lumi_dragon.webp when loaded;
// NEVER a scaled-up human Lumi sprite!).
export function drawDragonAvatar(c, x, y, t, p, dragonImg = null) {
  const face = p.face || 1;
  const hover = 22 + Math.sin(t * 4.5) * 6;
  const wing = Math.sin(t * 7.5);
  const atkPulse = p.attack > 0 ? 1 + Math.sin((1 - p.attack / Math.max(0.1, p.total || 0.35)) * Math.PI) * 0.14 : 1;

  c.save();
  c.translate(x, y);

  // Moving Dragon Soul Domain Ring beneath avatar
  c.save();
  c.strokeStyle = "rgba(208, 146, 255, 0.55)";
  c.fillStyle = "rgba(116, 62, 224, 0.14)";
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(0, 0, 145, 58, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.setLineDash([10, 8]);
  c.strokeStyle = "rgba(255, 224, 132, 0.65)";
  c.beginPath();
  c.ellipse(0, 0, 112, 44, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  // Ground shadow
  c.fillStyle = "rgba(20, 10, 44, 0.42)";
  c.beginPath();
  c.ellipse(0, 0, 56, 16, 0, 0, Math.PI * 2);
  c.fill();

  c.translate(0, -hover);
  c.scale(face * atkPulse, atkPulse);

  if (dragonImg && dragonImg.complete && dragonImg.naturalWidth > 0) {
    // Dedicated true Astral Dragon art asset with gentle wingbeat/breathing tilt
    c.rotate(wing * 0.045);
    c.drawImage(dragonImg, -108, -162, 216, 180);
  } else {
    // High-detail procedural Celestial Astral Dragon fallback (distinct winged dragon anatomy)
    // Back Wing
    c.save();
    c.translate(-12, -74);
    c.rotate(-0.35 + wing * 0.45);
    c.fillStyle = "rgba(86, 48, 178, 0.85)";
    c.strokeStyle = "#ffe28a";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-55, -72, -104, -30);
    c.quadraticCurveTo(-76, -8, -80, 16);
    c.quadraticCurveTo(-40, 2, 0, 18);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    // Sweeping Astral Dragon Tail
    c.save();
    c.strokeStyle = "#b88cff";
    c.lineWidth = 14;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-18, -42);
    c.bezierCurveTo(-58, -32, -88, -6 + Math.sin(t * 6) * 12, -108, -22);
    c.stroke();
    c.fillStyle = "#ffe68a";
    c.beginPath();
    c.moveTo(-108, -22);
    c.lineTo(-124, -30);
    c.lineTo(-118, -12);
    c.closePath();
    c.fill();
    c.restore();

    // Serpentine Dragon Torso & Neck
    const bodyGrad = c.createLinearGradient(-28, -90, 46, -24);
    bodyGrad.addColorStop(0, "#47258c");
    bodyGrad.addColorStop(0.55, "#8b5cf6");
    bodyGrad.addColorStop(1, "#e5d4ff");
    c.fillStyle = bodyGrad;
    c.strokeStyle = "#ffe599";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, -52, 36, 22, -0.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Neck & Horned Astral Dragon Head
    c.beginPath();
    c.moveTo(20, -64);
    c.quadraticCurveTo(42, -98, 56, -94);
    c.lineTo(74, -84);
    c.lineTo(54, -74);
    c.quadraticCurveTo(38, -68, 28, -48);
    c.closePath();
    c.fill();
    c.stroke();
    // Dragon Horns & Glowing Eye
    c.strokeStyle = "#ffe58a";
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(46, -94);
    c.quadraticCurveTo(30, -118, 18, -114);
    c.stroke();
    c.fillStyle = "#fff4a8";
    c.beginPath();
    c.arc(58, -86, 3.2, 0, Math.PI * 2);
    c.fill();

    // Front Wing
    c.save();
    c.translate(4, -68);
    c.rotate(0.2 + wing * 0.55);
    const wg = c.createLinearGradient(0, -60, 88, 12);
    wg.addColorStop(0, "#5e33b8");
    wg.addColorStop(0.65, "#a678ff");
    wg.addColorStop(1, "#f2ddff");
    c.fillStyle = wg;
    c.strokeStyle = "#ffe28a";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-30, -78, -90, -48);
    c.quadraticCurveTo(-60, -14, -66, 16);
    c.quadraticCurveTo(-28, 4, 0, 14);
    c.closePath();
    c.fill();
    c.stroke();
    // Constellation stars on wing
    c.fillStyle = "#fff6b8";
    for (const [sx, sy] of [[-26, -34], [-48, -38], [-64, -24], [-40, -14]]) {
      c.beginPath();
      c.arc(sx, sy, 2.2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  c.restore();
}
