// 星龙·断夜 · 150 frames at 60 Hz. The dragon hits on frame 140 (zero-based).
// Keep decoding on the native compositor. The main rAF samples the media clock.
export const IMPACT = 140 / 60;
const END = 150 / 60;

export class NightfallFilm {
  constructor() {
    this.video = null;
    this.active = false;
    this.sound = true;
    this.request = 0;
  }

  get audible() {
    return this.active && !this.video.muted;
  }

  async preload(video) {
    if (!video?.canPlayType("video/mp4")) return;
    try {
      // A single complete request works offline, including on Safari which
      // otherwise expects Range responses from the cache. Reuse for all casts.
      const res = await fetch(new URL("../art/duanye.mp4", import.meta.url));
      if (!res.ok) return;
      const blob = await res.blob();
      if (!blob.size) return;
      video.src = URL.createObjectURL(blob);
      this.video = video;
      await new Promise((resolve) => {
        video.onloadeddata = video.onerror = resolve;
        video.load();
      });
      video.onloadeddata = video.onerror = null;
    } catch {
      // The illustrated cut-in remains available even if the MP4 is missing.
      this.video = null;
    }
  }

  start() {
    this.stop();
    const v = this.video;
    if (!v || v.error) return;
    this.time = 0;
    this.opacity = 0;
    this.paused = false;
    this.active = true;
    v.muted = !this.sound;
    if (v.currentTime !== 0) v.currentTime = 0;
    this.play();
  }

  async play() {
    const v = this.video,
      token = ++this.request;
    this.lastProgress = performance.now();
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
    if (v.error || v.ended) return this.stop();
    if (this.paused) {
      this.paused = false;
      this.play();
    }
    const t = v.currentTime;
    if (t > this.time) this.lastProgress = now;
    // A decoder stall must never strand the player in a paid cast.
    if (now - this.lastProgress > 450) return this.stop();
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
