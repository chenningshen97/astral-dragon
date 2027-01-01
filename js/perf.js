// True 120 FPS monotonic frame scheduler, cadence monitor, and hysteresis auto-degrade.
import { QUALITY_ORDER } from "./settings.js";

export const FIXED_DT = 1 / 120;
export const MAX_FRAME_DT = 0.05;
export const MAX_SUBSTEPS = 6;
const JITTER_MARGIN_MS = 1.25;
const AUTO_FPS_STEPS = [120, 90, 60, 30];

export function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[idx];
}

export class FramePacer {
  constructor(fpsMode = "auto", quality = "high") {
    this.fpsMode = fpsMode;
    this.baseQuality = quality;
    this.effectiveQuality = quality;
    this.effectiveTarget = fpsMode === "auto" ? 120 : Number(fpsMode) || 120;
    this.simAcc = 0;
    this.renderAccMs = 0;
    this.lastRafMs = null;
    this.lastDrawMs = null;
    this.rafSamples = [];
    this.drawSamples = [];
    this.longFrames = 0;
    this.overloadTimer = 0;
    this.headroomTimer = 0;
    this.degradedReason = "";
    this.stats = {
      drawFps: 0,
      rafHz: 0,
      avgMs: 0,
      p95Ms: 0,
      p99Ms: 0,
      longFrames: 0,
      targetFps: this.effectiveTarget,
      quality: this.effectiveQuality,
      cappedHint: "",
    };
  }

  configure(fpsMode, quality) {
    this.fpsMode = fpsMode;
    this.baseQuality = quality;
    this.effectiveQuality = quality;
    this.effectiveTarget = fpsMode === "auto" ? 120 : Number(fpsMode) || 120;
    this.overloadTimer = 0;
    this.headroomTimer = 0;
    this.degradedReason = "";
    this.renderAccMs = 0;
    this.stats.targetFps = this.effectiveTarget;
    this.stats.quality = this.effectiveQuality;
  }

  resetClock(nowMs = null) {
    this.lastRafMs = nowMs;
    this.lastDrawMs = nowMs;
    this.simAcc = 0;
    this.renderAccMs = 0;
  }

  // A contact can happen midway through a low-refresh frame. Pay the new
  // stop in wall seconds, then re-split the remaining time into ticks + phase.
  absorbStop(frame, completed, view, scale = 1) {
    const budget = (frame.steps - completed) * FIXED_DT + this.simAcc;
    const spent = Math.min(view.freeze, budget / scale);
    const rest = Math.max(0, budget - spent * scale);
    const ticks = Math.floor((rest + 1e-9) / FIXED_DT);
    view.freeze = Math.max(0, view.freeze - spent);
    this.simAcc = Math.max(0, rest - ticks * FIXED_DT);
    frame.steps = completed + ticks;
    frame.alpha = this.simAcc / FIXED_DT;
    return spent;
  }

  // Decide whether this rAF callback should draw a frame, with jitter-margin compensation
  // so an 8.30ms callback at 120Hz is never skipped down to 60 FPS.
  advance(
    nowMs,
    visible = true,
    paused = false,
    freeze = 0,
    timeScale = 1,
    syncedBudget = null,
  ) {
    if (!visible) {
      this.resetClock(nowMs);
      return { shouldDraw: false, dtSec: 0, steps: 0, alpha: 0 };
    }
    if (this.lastRafMs === null) {
      this.lastRafMs = nowMs;
      this.lastDrawMs = nowMs;
      return { shouldDraw: true, dtSec: FIXED_DT, steps: paused || freeze > 0 ? 0 : 1, alpha: 0 };
    }
    const rawMs = Math.max(0, nowMs - this.lastRafMs);
    this.lastRafMs = nowMs;
    if (rawMs > 0.5 && rawMs < 250) {
      this.rafSamples.push(rawMs);
      if (this.rafSamples.length > 90) this.rafSamples.shift();
    }

    const target = this.effectiveTarget;
    const budgetMs = 1000 / target;
    let shouldDraw = true;
    if (target < 120) {
      this.renderAccMs += rawMs;
      if (this.renderAccMs + JITTER_MARGIN_MS < budgetMs) {
        shouldDraw = false;
      } else {
        // Carry over remainder cleanly to keep cadence even on non-divisible refresh rates.
        this.renderAccMs = Math.min(
          budgetMs,
          Math.max(0, this.renderAccMs - budgetMs),
        );
      }
    } else {
      // 120 FPS mode: draw every rAF callback unless display is >144Hz and we want 120 cap.
      this.renderAccMs += rawMs;
      if (this.renderAccMs + JITTER_MARGIN_MS < budgetMs && rawMs < 6.2) {
        shouldDraw = false;
      } else {
        this.renderAccMs = Math.min(
          budgetMs * 0.5,
          Math.max(0, this.renderAccMs - budgetMs),
        );
      }
    }

    if (!shouldDraw) {
      return { shouldDraw: false, dtSec: 0, steps: 0, alpha: 0 };
    }

    const drawMs =
      this.lastDrawMs === null
        ? budgetMs
        : Math.max(0.5, nowMs - this.lastDrawMs);
    this.lastDrawMs = nowMs;
    if (drawMs < 250) {
      this.drawSamples.push(drawMs);
      if (this.drawSamples.length > 90) this.drawSamples.shift();
      if (drawMs > Math.max(20, budgetMs * 1.48)) this.longFrames++;
    }

    const dtSec = Math.min(MAX_FRAME_DT, drawMs / 1000);
    const activeTime = paused ? 0 : Math.max(0, dtSec - freeze) * timeScale;
    // While an inline movie owns the clock, use its absolute remainder.
    // Still cap catch-up and run the same fixed-step loop on slow devices.
    const budget =
      !paused && syncedBudget != null ? syncedBudget : this.simAcc + activeTime;
    this.simAcc = Math.min(budget, FIXED_DT * MAX_SUBSTEPS);
    let steps = 0;
    while (this.simAcc >= FIXED_DT - 1e-7 && steps < MAX_SUBSTEPS) {
      this.simAcc = Math.max(0, this.simAcc - FIXED_DT);
      steps++;
    }
    const alpha = Math.min(1, Math.max(0, this.simAcc / FIXED_DT));

    // Percentiles require sorting. Sample at 5 Hz rather than sorting on every draw.
    this.sampleTime = (this.sampleTime || 0) + dtSec;
    if (this.sampleTime >= 0.2) {
      this.evaluateHealth(this.sampleTime);
      this.sampleTime = 0;
    }
    return { shouldDraw: true, dtSec, steps, alpha };
  }

  evaluateHealth(dtSec) {
    if (this.drawSamples.length < 15) return;
    const sorted = this.drawSamples.slice().sort((a, b) => a - b);
    const avgMs =
      this.drawSamples.reduce((a, b) => a + b, 0) / this.drawSamples.length;
    const p95Ms = percentile(sorted, 95);
    const p99Ms = percentile(sorted, 99);
    const drawFps = avgMs > 0 ? 1000 / avgMs : 0;

    const rafAvg = this.rafSamples.length
      ? this.rafSamples.reduce((a, b) => a + b, 0) / this.rafSamples.length
      : avgMs;
    const rafHz = rafAvg > 0 ? 1000 / rafAvg : drawFps;

    const desiredFps =
      this.fpsMode === "auto" ? 120 : Number(this.fpsMode) || 120;
    const capped =
      this.rafSamples.length >= 30 &&
      desiredFps >= 90 &&
      rafHz < desiredFps - 14 &&
      p95Ms > 1000 / desiredFps + 2.2;

    const cappedHint = capped
      ? `目标 ${desiredFps}｜当前约 ${Math.round(drawFps)}（可能受设备刷新率、浏览器策略或省电模式限制）`
      : "";

    // Hysteresis auto-degrade: quality first, then FPS (only in auto mode for FPS).
    const budgetMs = 1000 / this.effectiveTarget;
    // A stable display cap is distinct from sustained rendering stalls.
    const browserCappedCleanly =
      (Math.abs(rafHz - 60) < 4 && p95Ms < 19.2 && this.effectiveTarget > 60) ||
      (Math.abs(rafHz - 90) < 2 && p95Ms < 12 && this.effectiveTarget > 90);

    // A 165 Hz panel can present 124 draws/s as alternating 6 and 12 ms
    // intervals. Waiting for that second refresh is not a rendering stall.
    // Only excuse the extra interval when throughput and the tail agree.
    const onCadence =
      drawFps >= this.effectiveTarget * .965 &&
      p95Ms <= budgetMs * 1.12 + (rafHz > this.effectiveTarget * 1.15 ? rafAvg : 0) &&
      p99Ms <= budgetMs * 2.1;
    if (!browserCappedCleanly && !onCadence && p95Ms > budgetMs * 1.32) {
      this.overloadTimer += dtSec;
      this.headroomTimer = 0;
      if (this.overloadTimer >= 2.5) {
        this.overloadTimer = 0;
        const qIdx = QUALITY_ORDER.indexOf(this.effectiveQuality);
        if (qIdx > 0) {
          this.effectiveQuality = QUALITY_ORDER[qIdx - 1];
          this.degradedReason = "负载偏高，已自动降低画质";
        } else if (this.fpsMode === "auto") {
          const fIdx = AUTO_FPS_STEPS.indexOf(this.effectiveTarget);
          if (fIdx >= 0 && fIdx < AUTO_FPS_STEPS.length - 1) {
            this.effectiveTarget = AUTO_FPS_STEPS[fIdx + 1];
            this.degradedReason = `负载持续偏高，已回退至 ${this.effectiveTarget} FPS`;
          }
        }
      }
    } else if (onCadence || browserCappedCleanly) {
      // At native refresh even a perfect frame takes a whole interval.
      // Requiring 80% of it made a temporary downgrade permanent.
      this.overloadTimer = Math.max(0, this.overloadTimer - dtSec * 0.5);
      this.headroomTimer += dtSec;
      if (this.headroomTimer >= 6.0) {
        this.headroomTimer = 0;
        const baseIdx = QUALITY_ORDER.indexOf(this.baseQuality);
        const curIdx = QUALITY_ORDER.indexOf(this.effectiveQuality);
        const fIdx = AUTO_FPS_STEPS.indexOf(this.effectiveTarget);
        if (this.fpsMode === "auto" && fIdx > 0 && rafHz >= AUTO_FPS_STEPS[fIdx - 1] - 10) {
          this.effectiveTarget = AUTO_FPS_STEPS[fIdx - 1];
          this.degradedReason = curIdx < baseIdx ? "负载偏高，已自动降低画质" : "";
        } else if (curIdx < baseIdx) {
          this.effectiveQuality = QUALITY_ORDER[curIdx + 1];
          if (curIdx + 1 === baseIdx) this.degradedReason = "";
        }
      }
    } else {
      this.overloadTimer = Math.max(0, this.overloadTimer - dtSec * 0.25);
      this.headroomTimer = 0;
    }

    this.stats = {
      drawFps: Math.round(drawFps),
      rafHz: Math.round(rafHz),
      avgMs: Number(avgMs.toFixed(2)),
      p95Ms: Number(p95Ms.toFixed(2)),
      p99Ms: Number(p99Ms.toFixed(2)),
      longFrames: this.longFrames,
      targetFps: this.effectiveTarget,
      quality: this.effectiveQuality,
      cappedHint,
      degradedReason: this.degradedReason,
    };
  }

  statusLabel() {
    const desired = this.fpsMode === "auto" ? 120 : Number(this.fpsMode) || 120;
    const cur = this.stats.drawFps || 0;
    if (desired >= 90 && cur > 0 && cur < desired - 14) {
      return `目标 ${desired}｜当前约 ${cur}`;
    }
    return `${cur} FPS`;
  }
}
