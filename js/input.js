// Multi-touch joystick math, floating/fixed controller, and capture-phase long-press protection.

export function computeStickVector(
  dx,
  dy,
  radius = 64,
  deadzone = 0.05,
  sensitivity = 1.0,
) {
  const r = Math.max(24, radius);
  const dz = Math.min(0.15, Math.max(0.01, deadzone));
  const sens = Math.min(1.6, Math.max(0.5, sensitivity));
  const dist = Math.hypot(dx, dy);
  if (dist <= 1e-6) return { x: 0, y: 0, mag: 0, knobX: 0, knobY: 0 };

  const ux = dx / dist;
  const uy = dy / dist;
  const norm = Math.min(1, dist / r);
  const clampedDist = Math.min(dist, r);
  const knobX = ux * clampedDist;
  const knobY = uy * clampedDist;

  if (norm <= dz) {
    return { x: 0, y: 0, mag: 0, knobX, knobY };
  }

  // Continuous linear remapping outside deadzone, shaped by sensitivity, circularly clamped to 1.
  const linear = (norm - dz) / (1 - dz);
  const mag = Math.min(1, Math.pow(linear, 1 / sens));
  return {
    x: ux * mag,
    y: uy * mag,
    mag,
    knobX,
    knobY,
  };
}

export function isEditableTarget(el) {
  if (!el || typeof el !== "object") return false;
  let cur = el;
  while (cur) {
    const tag = cur.tagName ? String(cur.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return true;
    if (
      cur.isContentEditable ||
      cur.getAttribute?.("contenteditable") === "true"
    )
      return true;
    cur = cur.parentElement || cur.parentNode || null;
  }
  return false;
}

export function isInsideDialog(el) {
  return !!el?.closest?.("#popup .dialog");
}

export function installLongPressGuard(doc = document) {
  const blockIfGame = (e) => {
    if (isEditableTarget(e.target)) return;
    if (e.cancelable) e.preventDefault();
  };
  doc.addEventListener("contextmenu", blockIfGame, true);
  doc.addEventListener("selectstart", blockIfGame, true);
  doc.addEventListener("dragstart", blockIfGame, true);

  // Safari touch callout fallback ONLY on game touch areas (never on scrollable dialogs or inputs).
  const touchGuard = (e) => {
    if (
      isEditableTarget(e.target) ||
      isInsideDialog(e.target) ||
      e.target?.closest?.("button[data-action]")
    )
      return;
    const inGameArea = !!e.target?.closest?.(
      "#scene, #stick, #stick-zone, #pad",
    );
    if (inGameArea && e.cancelable) e.preventDefault();
  };
  doc.addEventListener("touchstart", touchGuard, {
    passive: false,
    capture: false,
  });

  return () => {
    doc.removeEventListener("contextmenu", blockIfGame, true);
    doc.removeEventListener("selectstart", blockIfGame, true);
    doc.removeEventListener("dragstart", blockIfGame, true);
    doc.removeEventListener("touchstart", touchGuard, false);
  };
}

export class MultiTouchController {
  constructor(opts) {
    this.opts = opts; // { stickEl, knobEl, zoneEl, sceneEl, buttons, getSettings, isBlocked, onCommand, onPick, onAwaken }
    this.joy = { x: 0, y: 0 };
    this.holdingAttack = false;
    this.stickPointer = null;
    this.stickOrigin = { x: 0, y: 0 };
    this.stickRadius = 64;
    this.stickClaimed = false;
    this.stickDownPos = null;
    this.scenePointer = null; // { id, x, y }
    this.buttonPointers = new Map(); // pointerId -> { el, id }
    this.cachedFixed = null;
    this.bound = false;
  }

  getRadiusCssPx() {
    const cfg = this.opts.getSettings();
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;
    const base = w < 420 ? 56 : w < 720 ? 62 : 66;
    return Math.round(Math.min(75, Math.max(55, base * (cfg.stickSize || 1))));
  }

  refreshLayoutCache() {
    const { stickEl } = this.opts;
    const cfg = this.opts.getSettings();
    this.stickRadius = this.getRadiusCssPx();
    if (typeof document !== "undefined") {
      const portrait = innerWidth <= innerHeight;
      if (portrait)
        this.stickRadius = Math.min(
          this.stickRadius,
          Math.floor(innerWidth * 0.194),
        );
      const maxScale = portrait
        ? Math.min(
            (innerWidth * 0.55 - 12) / 210,
            (innerHeight * 0.52 - 86) / 250,
          )
        : Math.min((innerHeight - 105) / 250, (innerWidth - 245) / 420);
      const wanted =
        cfg.btnSize * (portrait ? 0.9 : innerHeight < 530 ? 0.84 : 1);
      document.documentElement.style.setProperty(
        "--pad-scale",
        Math.max(0.68, Math.min(wanted, maxScale)),
      );
    }
    if (!stickEl) return;
    const diameter = this.stickRadius * 2;
    stickEl.style.setProperty("--stick-d", diameter + "px");
    stickEl.style.setProperty("--stick-op", String(cfg.stickOpacity ?? 0.78));
    stickEl.classList.toggle("floating-mode", cfg.stickMode === "floating");
    if (cfg.stickMode !== "floating" || !this.stickClaimed) {
      stickEl.style.left = "";
      stickEl.style.top = "";
      stickEl.classList.remove("active");
    }
    const r = stickEl.getBoundingClientRect?.();
    if (r && r.width > 0) {
      this.cachedFixed = {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        radius: Math.max(48, Math.min(78, r.width * 0.48)),
      };
    }
  }

  applyKnob(knobX, knobY, instant = true) {
    const { knobEl } = this.opts;
    if (!knobEl) return;
    knobEl.classList.toggle("snapping", !instant);
    knobEl.style.transform =
      knobX === 0 && knobY === 0
        ? ""
        : `translate3d(${knobX.toFixed(1)}px,${knobY.toFixed(1)}px,0)`;
  }

  resetStickVisual() {
    const { stickEl } = this.opts;
    this.joy = { x: 0, y: 0 };
    this.stickPointer = null;
    this.stickClaimed = false;
    this.stickDownPos = null;
    this.applyKnob(0, 0, false);
    if (stickEl) {
      stickEl.classList.remove("active");
      if (this.opts.getSettings().stickMode === "floating") {
        stickEl.style.left = "";
        stickEl.style.top = "";
      }
    }
  }

  resetAll() {
    this.resetStickVisual();
    this.scenePointer = null;
    this.holdingAttack = false;
    let wasCharging = false;
    for (const rec of this.buttonPointers.values()) {
      rec.el?.classList?.remove("pressed", "charging");
      if (rec.charging) wasCharging = true;
    }
    this.buttonPointers.clear();
    for (const b of this.opts.buttons || []) {
      b?.classList?.remove("pressed", "charging");
    }
    if (wasCharging) this.opts.onCommand?.("chargeCancel");
  }

  // Handle pointer down on joystick base or floating zone.
  onStickDown(e, fromZone = false) {
    this.opts.onAwaken?.();
    if (this.opts.isBlocked?.()) return;
    // Never steal active stick pointer with a second finger.
    if (this.stickPointer !== null && this.stickPointer !== e.pointerId) return;
    // Ignore if this pointer is already bound to an action button.
    if (this.buttonPointers.has(e.pointerId)) return;

    const cfg = this.opts.getSettings();
    const floating = cfg.stickMode === "floating";
    const target = fromZone ? this.opts.zoneEl : this.opts.stickEl;
    target?.setPointerCapture?.(e.pointerId);

    this.stickPointer = e.pointerId;
    this.stickDownPos = { x: e.clientX, y: e.clientY };

    if (floating && fromZone) {
      // Wait for small drag threshold so tap in bottom-left still allows tap-to-walk.
      this.stickClaimed = false;
      this.stickOrigin = { x: e.clientX, y: e.clientY };
    } else {
      // Direct press on visible stick base or fixed mode: immediate control.
      this.refreshLayoutCache();
      this.stickClaimed = true;
      if (floating) {
        this.stickOrigin = { x: e.clientX, y: e.clientY };
        this.placeFloatingBase(e.clientX, e.clientY);
      } else {
        const c = this.cachedFixed || {
          cx: e.clientX,
          cy: e.clientY,
          radius: this.stickRadius,
        };
        this.stickOrigin = { x: c.cx, y: c.cy };
        this.stickRadius = c.radius;
      }
      this.opts.stickEl?.classList?.add("active");
      this.updateStick(e.clientX, e.clientY);
    }
  }

  placeFloatingBase(cx, cy) {
    const { stickEl } = this.opts;
    if (!stickEl) return;
    const r = this.stickRadius;
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;
    const h = typeof window !== "undefined" ? window.innerHeight : 768;
    const clampedX = Math.min(w - r - 8, Math.max(r + 8, cx));
    const clampedY = Math.min(h - r - 8, Math.max(r + 8, cy));
    this.stickOrigin = { x: clampedX, y: clampedY };
    stickEl.style.left = clampedX - r + "px";
    stickEl.style.top = clampedY - r + "px";
    stickEl.classList.add("active");
  }

  onStickMove(e) {
    if (this.stickPointer !== e.pointerId) return;
    if (this.opts.isBlocked?.()) {
      this.resetStickVisual();
      return;
    }
    if (!this.stickClaimed && this.stickDownPos) {
      const moved = Math.hypot(
        e.clientX - this.stickDownPos.x,
        e.clientY - this.stickDownPos.y,
      );
      if (moved < 10) return;
      this.stickClaimed = true;
      this.placeFloatingBase(this.stickDownPos.x, this.stickDownPos.y);
    }
    this.updateStick(e.clientX, e.clientY);
  }

  updateStick(clientX, clientY) {
    const cfg = this.opts.getSettings();
    const vec = computeStickVector(
      clientX - this.stickOrigin.x,
      clientY - this.stickOrigin.y,
      this.stickRadius,
      cfg.deadzone,
      cfg.sensitivity,
    );
    this.joy.x = vec.x;
    this.joy.y = vec.y;
    this.applyKnob(vec.knobX, vec.knobY, true);
  }

  onStickUp(e, allowTapPick = false) {
    if (this.stickPointer !== e.pointerId) return;
    const wasClaimed = this.stickClaimed;
    this.resetStickVisual();
    if (allowTapPick && !wasClaimed && !this.opts.isBlocked?.()) {
      this.opts.onPick?.(e);
    }
  }

  onSceneDown(e) {
    this.opts.onAwaken?.();
    if (this.opts.isBlocked?.()) return;
    if (
      e.pointerId === this.stickPointer ||
      this.buttonPointers.has(e.pointerId)
    )
      return;
    if (e.pointerType === "mouse") {
      this.opts.onPick?.(e);
      return;
    }
    if (this.scenePointer && this.scenePointer.id !== e.pointerId) return;
    this.scenePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    this.opts.sceneEl?.setPointerCapture?.(e.pointerId);
  }

  onSceneMove(e) {
    if (!this.scenePointer || this.scenePointer.id !== e.pointerId) return;
    if (this.opts.isBlocked?.()) {
      this.scenePointer = null;
      return;
    }
    const dx = e.clientX - this.scenePointer.x;
    const dy = e.clientY - this.scenePointer.y;
    if (Math.hypot(dx, dy) > 37) {
      this.scenePointer = null;
      this.opts.onCommand?.("dash", { x: dx, y: dy });
    }
  }

  onSceneUp(e) {
    if (this.scenePointer?.id === e.pointerId) {
      this.scenePointer = null;
      if (!this.opts.isBlocked?.()) this.opts.onPick?.(e);
    }
  }

  releaseButton(id) {
    let releasedCharge = false;
    for (const [pid, rec] of this.buttonPointers.entries()) {
      if (rec.id !== id) continue;
      rec.el?.classList?.remove("pressed", "charging");
      if (rec.charging) releasedCharge = true;
      this.buttonPointers.delete(pid);
    }
    if (id === "attack") this.holdingAttack = false;
    for (const b of this.opts.buttons || []) {
      if (b?.id === id) b.classList?.remove("pressed", "charging");
    }
    if (releasedCharge) this.opts.onCommand?.("chargeCancel");
  }

  onButtonDown(btn, e) {
    this.opts.onAwaken?.();
    if (this.opts.isBlocked?.()) return;
    if (btn?.hidden) return;
    if (e.pointerId === this.stickPointer) return;
    if (this.buttonPointers.has(e.pointerId)) return;
    // A second finger on the same held sword or execute button isn't a new trigger.
    if (btn.id === "attack" || btn.id === "execute") {
      for (const held of this.buttonPointers.values()) if (held.id === btn.id) return;
    }
    btn.setPointerCapture?.(e.pointerId);
    btn.classList?.add("pressed");
    this.buttonPointers.set(e.pointerId, {
      el: btn,
      id: btn.id,
      startY: e.clientY ?? 0,
      charging: false,
    });
    if (btn.id === "attack") this.holdingAttack = true;
    this.opts.onCommand?.(btn.id);
  }

  onButtonMove(btn, e) {
    const rec = this.buttonPointers.get(e.pointerId);
    if (!rec || rec.el !== btn) return;
    if (this.opts.isBlocked?.() || btn.hidden) {
      this.onButtonUp(btn, e, true);
      return;
    }
    if (rec.id !== "attack" || rec.charging) return;
    const dy = rec.startY - (e.clientY ?? rec.startY);
    if (dy >= 26 && this.opts.canCharge?.()) {
      rec.charging = true;
      this.holdingAttack = false;
      btn.classList?.add("charging");
      this.opts.onCommand?.("chargeStart");
    }
  }

  onButtonUp(btn, e, cancelled = false) {
    const rec = this.buttonPointers.get(e.pointerId);
    if (!rec || rec.el !== btn) return;
    this.buttonPointers.delete(e.pointerId);
    if (rec.charging) {
      btn.classList?.remove("charging");
      this.opts.onCommand?.(cancelled ? "chargeCancel" : "chargeRelease");
    }
    // Keep pressed state only if another finger is still holding the same button.
    let stillHeld = false;
    for (const v of this.buttonPointers.values()) {
      if (v.id === btn.id && !v.charging) stillHeld = true;
    }
    if (!stillHeld) {
      btn.classList?.remove("pressed");
      if(btn.id==="flow3")this.opts.onCommand?.(cancelled?"flowAbort":"flowRelease");
      if (btn.id === "attack") this.holdingAttack = false;
    }
  }

  bind() {
    if (this.bound) return;
    this.bound = true;
    const { stickEl, zoneEl, sceneEl, buttons } = this.opts;

    if (zoneEl) {
      zoneEl.addEventListener("pointerdown", (e) => this.onStickDown(e, true));
      zoneEl.addEventListener("pointermove", (e) => this.onStickMove(e));
      zoneEl.addEventListener("pointerup", (e) => this.onStickUp(e, true));
      zoneEl.addEventListener("pointercancel", (e) => this.onStickUp(e, false));
      zoneEl.addEventListener("lostpointercapture", (e) =>
        this.onStickUp(e, false),
      );
    }
    if (stickEl) {
      stickEl.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.onStickDown(e, false);
      });
      stickEl.addEventListener("pointermove", (e) => this.onStickMove(e));
      stickEl.addEventListener("pointerup", (e) => this.onStickUp(e, false));
      stickEl.addEventListener("pointercancel", (e) =>
        this.onStickUp(e, false),
      );
      stickEl.addEventListener("lostpointercapture", (e) =>
        this.onStickUp(e, false),
      );
    }
    if (sceneEl) {
      sceneEl.addEventListener("pointerdown", (e) => this.onSceneDown(e));
      sceneEl.addEventListener("pointermove", (e) => this.onSceneMove(e));
      sceneEl.addEventListener("pointerup", (e) => this.onSceneUp(e));
      sceneEl.addEventListener("pointercancel", () => {
        this.scenePointer = null;
      });
      sceneEl.addEventListener("lostpointercapture", () => {
        this.scenePointer = null;
      });
    }
    for (const b of buttons || []) {
      b.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.onButtonDown(b, e);
      });
      b.addEventListener("pointermove", (e) => this.onButtonMove(b, e));
      b.addEventListener("pointerup", (e) => this.onButtonUp(b, e, false));
      b.addEventListener("pointercancel", (e) => this.onButtonUp(b, e, true));
      b.addEventListener("lostpointercapture", (e) =>
        this.onButtonUp(b, e, true),
      );
    }
    if (typeof window !== "undefined") {
      const onGlobalEnd = (e) => {
        if (this.stickPointer === e.pointerId) this.onStickUp(e, false);
        if (this.scenePointer?.id === e.pointerId) this.scenePointer = null;
        const rec = this.buttonPointers.get(e.pointerId);
        if (rec) this.onButtonUp(rec.el, e, e.type === "pointercancel");
      };
      window.addEventListener("pointerup", onGlobalEnd);
      window.addEventListener("pointercancel", onGlobalEnd);
    }
    this.refreshLayoutCache();
  }
}

export const combatKeys = Object.freeze({
  KeyJ: "attack",
  KeyY: "execute",
  KeyK: "skill",
  KeyL: "chargeStart",
  Space: "dash",
  KeyH: "heal",
  KeyR: "ultimate",
  KeyU: "guard",
  KeyI: "frost",
  KeyO: "pierce",
  KeyV: "fly",
  KeyG: "breath",
  KeyX: "avatar",
  KeyN: "partnerCombo",
});
// Physical combat layout. Older scripted lessons still use the named commands.
export const weaponKeys241=Object.freeze({KeyJ:"attack",KeyK:"skill",KeyY:"execute",
  Space:"dash",KeyH:"heal",KeyV:"fly",KeyU:"flow0",KeyI:"flow1",KeyO:"flow2",KeyL:"flow3"});
