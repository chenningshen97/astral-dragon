// All six films run for 150 frames at 60 Hz. Damage stays on frame 140.
import { WEAPONS } from "./arsenal.js";
export const IMPACT = 140 / 60;
const END = 150 / 60;
// The first frame can include a cold fetch, blob handoff and decoder start.
// Once moving, fail over quickly instead of freezing in the middle of a swing.
const FIRST_FRAME_MS = 1500;
const STALL_MS = 450;

export class NightfallFilm {
  constructor() {
    this.video = null;
    this.active = false;
    this.sound = true;
    this.request = 0;
    this.selected = 0;
    this.loaded = 0;
    this.clips = new Map();
  }

  get audible() {
    return this.active && !this.video.muted;
  }

  preload(video, weapon = 0) {
    if (!video?.canPlayType("video/mp4")) return;
    this.video = video;
    this.loaded = -1;
    return this.prepare(weapon);
  }

  // Keep one decoder. Fetch each distinct film at most once per session,
  // as a complete file so offline playback doesn't depend on Range requests.
  prepare(weapon) {
    if (this.active) return;
    const id = Number.isInteger(weapon) && WEAPONS[weapon] ? weapon : 0;
    this.selected = id;
    const v = this.video;
    if (!v || (this.loaded === id && !v.error)) return;
    if (v.error && this.loaded === id) {
      this.clips.delete(id);
      this.loaded = -1;
    }
    if (!this.clips.has(id)) {
      const url = new URL("../art/" + WEAPONS[id].film, import.meta.url);
      const clip = fetch(url)
        .then(res => res.status === 200 ? res.blob() : null)
        .then(blob => {
          if (!blob?.size) throw new Error("Missing film");
          return blob;
        })
        .catch(() => {
          this.clips.delete(id); // Retry on the next cast after reconnecting.
          return null;
        });
      this.clips.set(id, clip);
    }
    return this.clips.get(id).then(blob => {
      // A slow response for a previous weapon must not replace the current cast.
      if (this.selected !== id || (this.loaded === id && !v.error)) return;
      if (!blob) return this.stop();
      const old = this.src;
      this.src = URL.createObjectURL(blob);
      v.src = this.src;
      this.loaded = id;
      if (old) URL.revokeObjectURL(old);
      if (this.active && !this.paused) this.play();
    });
  }

  start(weapon = 0) {
    this.stop();
    const v = this.video;
    if (!v) return;
    this.prepare(weapon);
    this.time = 0;
    this.opacity = 0;
    this.paused = false;
    this.active = true;
    this.lastProgress = performance.now();
    v.muted = !this.sound;
    if (this.loaded === this.selected && !v.error) {
      if (v.currentTime !== 0) v.currentTime = 0;
      this.play();
    }
  }

  async play() {
    const v = this.video,
      token = ++this.request;
    try {
      await v.play();
    } catch {
      if (token !== this.request) return;
      // Some mobile policies allow inline muted playback only.
      if (v.muted || v.error) return this.stop();
      v.muted = true;
      try {
        await v.play();
      } catch {
        if (token === this.request) this.stop();
      }
    }
  }

  pause() {
    if (!this.active || this.paused) return;
    this.paused = true;
    this.request++;
    this.video.pause();
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    this.request++;
    this.video.pause();
    this.video.style.opacity = "0";
  }

  update(now, paused) {
    if (!this.active) return;
    if (paused) return this.pause();
    const v = this.video;
    const waiting = this.loaded !== this.selected;
    if (this.paused) {
      this.paused = false;
      this.lastProgress = now;
      if (!waiting) this.play();
    }
    // Ignore the outgoing clip's time and ended flag on a cold switch.
    if (waiting) {
      if (now - this.lastProgress > FIRST_FRAME_MS) this.stop();
      return;
    }
    if (v.error || v.ended) return this.stop();
    const t = v.currentTime;
    if (t > this.time) this.lastProgress = now;
    // A decoder stall must never strand the player in a paid cast.
    if (now - this.lastProgress > (this.time > 0 ? STALL_MS : FIRST_FRAME_MS)) return this.stop();
    if (t <= this.time) return;
    this.time = t;
    // The final ten frames dissolve into the actual in-world impact.
    const opacity = Math.max(
      0,
      Math.min(1, t / 0.07, (END - t) / (END - IMPACT)),
    );
    if (opacity !== this.opacity) {
      v.style.opacity = opacity;
      this.opacity = opacity;
    }
  }
}
