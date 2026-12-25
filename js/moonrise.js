import { glint } from "./actors.js";
import { BOSS_IMPACT } from "./impact.js";
export const unit = (n) => Math.min(1, Math.max(0, n));
export function ease(n) {
  const t = unit(n);
  return t * t * (3 - 2 * t);
}

// All highlights track the original 1672x941 illustration, including
// during reframing to a very narrow phone. Never stretch the drawing.
export function portrait(c, image, w, h, t, close = false, still = false) {
  const k = close ? Math.max(w / 1250, h / 390) : Math.max(w / 1672, h / 941);
  const s = k * (still ? 1 : 1 + (close ? 0.14 : 0.12) * (1 - ease(t)));
  const left = Math.max(
    w - 1672 * s,
    Math.min(0, w * 0.5 - (741 + 24 * t) * s),
  );
  const top = Math.max(h - 941 * s, Math.min(0, h * 0.5 - 502 * s));
  c.save();
  c.translate(left, top);
  c.scale(s, s);
  c.drawImage(image, 0, 0, 1672, 941);
  if (!still) {
    const star = Math.sin(Math.PI * unit(t));
    glint(c, 644, 505, 12 + star * 32, t * 0.37 - 0.15, 0.53);
    glint(c, 871, 502, 10 + star * 20, t * 0.37 - 0.15, 0.46);
    glint(c, 1080, 482, 20 + 25 * Math.sin(t * 4.1), 0.21, 0.2);
    if (!close) {
      const x = 582 + 1066 * ease(t);
      glint(c, x, 891 - 0.182 * (x - 582), star * 76, -0.18, 0.35);
      glint(c, 583, 806, 13 + star * 34, t * 0.59, 0.27);
      glint(c, 1488, 135, star * 31, t * 0.51, 0.16);
    }
  }
  c.restore();
}

export function cutInPhase(p, low, reduced, nightfall) {
  if (
    low ||
    reduced ||
    nightfall ||
    !p.bossDive ||
    p.follow !== "execute" ||
    !(p.attack > 0)
  )
    return -1;
  const t = p.followAge;
  return t > 0 && t < BOSS_IMPACT - 0.07 ? t / (BOSS_IMPACT - 0.07) : -1;
}
function framePath(c, end, notch, lift) {
  c.beginPath();
  c.moveTo(-end + notch, -lift);
  c.lineTo(end, -lift);
  c.lineTo(end - notch, lift);
  c.lineTo(-end, lift);
  c.closePath();
}
export function drawCutIn(c, image, w, h, t, face, dpr = 1) {
  if (!image || !(t > 0 && t < 1)) return;
  const reveal = ease(t / 0.19) * (1 - ease((t - 0.72) / 0.28));
  const vertical = w < h;
  const compact = vertical && h / dpr < 700;
  const width = Math.min(
    w * (compact ? 0.58 : vertical ? 0.7 : 0.41),
    h * 0.96,
  );
  const height = Math.min(width * 0.202, h * 0.158);
  const lift = height * 0.42 * reveal;
  const end = width * 0.5;
  const notch = width * 0.07;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.translate(
    w * 0.5 +
      (face || 1) *
        width *
        0.19 *
        (ease(t / 0.19) + ease((t - 0.72) / 0.28) - 1),
    h * (compact ? 0.609 : vertical ? 0.635 : 0.722),
  );
  if (face < 0) c.scale(-1, 1);
  c.rotate(-0.041);
  framePath(c, end, notch, lift);
  c.save();
  c.clip();
  c.translate(-end, -height * 0.5);
  portrait(c, image, width, height, t, true);
  c.restore();
  // The path is not part of the canvas save stack. Rebuild after eye glints.
  framePath(c, end, notch, lift);
  c.strokeStyle = "#7c53bb";
  c.lineWidth = height * 0.042;
  c.stroke();
  c.strokeStyle = "#fff1c9";
  c.lineWidth = Math.max(1, height * 0.011);
  c.stroke();
  glint(c, width * (ease(t) - 0.5), -lift, Math.min(lift, 35), 0, 0.28);
  glint(c, width * (0.5 - ease(t)), lift, Math.min(lift, 30), 0, 0.35);
  c.restore();
}
