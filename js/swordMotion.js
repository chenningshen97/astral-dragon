import {FINISH_AT} from "./forge217.js";
// Real-blade world-space trajectory, Catmull-Rom ribbon mesh, 5-layer cinematic sword qi,
// and weapon/rarity visual differentiation (v1.5.3「剑影交响」).
// Foot anchors use the same 314px cells as the guard and tip sockets.
// Poses 0–15 are art/combat.webp, 16–31 are art/follow.webp.
import { bladePose } from "./heldBlade.js";
import { strikes } from "./combat.js";
import {
  BOSS_IMPACT,
  BOSS_EXECUTE,
  airPoseTime,
  AIR_BEATS,
  AIR_DURATION,
  EXECUTE_TIME,
  RETURN_TIME,
} from "./impact.js";

const footAnchors = [
  [164, 288], [158, 288], [155, 286], [150, 288],
  [142, 294], [160, 295], [160, 294], [160, 276],
  [164, 290], [150, 290], [150, 290], [160, 288],
  [153, 294], [150, 288], [160, 290], [160, 294],
  [164, 292], [148, 292], [151, 291], [148, 286],
  [146, 289], [152, 282], [150, 292], [138, 290],
  [160, 299], [143, 278], [125, 291], [144, 289],
  [135, 294], [163, 296], [153, 255], [150, 297],
];

// Each timed exposure has an original drawing, centre of mass offset, elevation,
// bank (degrees), and squash percent. Interpolated in simulation time.
// Deliberate anticipation, explosive contact, inertia follow-through and clean sheathing.
const tracks = [
  // 0: 第一刀 · 月影拔斩 (crouch draw -> brisk horizontal slash -> clean follow-through)
  [
    [16, -6, 0, -6, 94],
    [0, -3, 1, -3, 97],
    [17, 4, 2, 1],
    [1, 7, 1, 3],
    [1, 6, 0, 4],
    [3, 4, 0, 2],
    [18, 2, 0, 1],
    [4, 0, 0, 0],
  ],
  // 1: 第二刀 · 逆月上挑 (low crouch -> rising bottom-right to top-left uppercut -> apex -> settle)
  [
    [18, -2, 0, 3],
    [4, -4, 0, 0, 93],
    [4, -2, 1, -3],
    [5, 2, 6, -5],
    [5, 4, 10, -7],
    [19, 4, 14, -4],
    [19, 3, 16, -2],
    [6, 2, 12, -4],
    [6, 1, 6, -2],
    [4, 0, 0, 0, 97],
  ],
  // 2: 第三刀 · 流星贯穿 (crouch gather -> forward lunge pierce -> inertia hold -> recover)
  [
    [20, -5, 0, -1, 95],
    [20, -7, 0, -3, 92],
    [1, -2, 0, 1],
    [2, 8, 3, 2],
    [2, 10, 4, 1],
    [21, 10, 5, 1],
    [21, 8, 4, 3],
    [2, 5, 1, 2],
    [3, 3, 0, 1],
    [4, 0, 0, 0],
  ],
  // 3: 第四刀 · 星轮双旋 (torque coil -> outward spin -> counter-spin pass -> crisp stance)
  [
    [29, -4, 0, -4, 93],
    [13, -2, 2, -3],
    [16, 0, 4, -1],
    [22, 2, 6, -5],
    [9, 5, 7, -3],
    [9, 5, 8, 0],
    [7, 1, 11, 2],
    [8, 0, 10, -2],
    [23, 1, 7, 3],
    [17, 3, 5, 2],
    [17, 4, 3, 1],
    [3, 2, 1, 2],
    [18, 1, 0, 1],
    [4, 0, 0, 0, 95],
  ],
  // 4: 第五刀 · 龙翼坠斩 (gather -> leap raise -> plunge contact at frame 8 lift=0 -> impact cushion -> graceful sheathe pose 31)
  [
    [4, -2, 0, -1, 95],
    [20, -4, 0, -3, 92],
    [6, -3, 5, -4],
    [7, -3, 15, -7],
    [8, -4, 24, -8],
    [24, -3, 32, -6],
    [24, -2, 35, 0],
    [25, 0, 24, 5],
    [10, 6, 0, 0, 95],
    [26, 7, 0, 1, 91],
    [26, 6, 0, 1, 94],
    [26, 5, 0, 1],
    [27, 3, 0, 0, 97],
    [27, 2, 0, 0],
    [18, 1, 0, 0],
    [18, 0, 0, 0],
    [31, 0, 0, 1],
    [31, 0, 0, 0],
  ],
  // 5: 蓄力重斩 (ChargeAttack)
  [
    [20, 0, 0, 0],
    [4, -3, 0, -3],
    [5, -4, 2, -4],
    [6, -4, 4, -5],
    [8, -4, 6, -7],
    [8, -5, 8, -8],
    [24, -4, 12, -7],
    [24, -4, 15, -6],
    [10, 6, 0, 1],
    [26, 7, 0, 2, 92],
    [26, 6, 0, 2, 94],
    [26, 5, 0, 1],
    [27, 3, 0, 0],
    [27, 1, 0, 0],
    [18, 0, 0, 1],
    [4, 0, 0, 0],
  ],
  // 6: 疾影闪避 (Dash)
  [
    [28, 0, 0, -5],
    [28, -2, 4, -7],
    [12, -3, 7, -6],
    [29, -2, 8, -3],
    [13, 0, 9, -1],
    [13, 1, 8, 2],
    [13, 2, 6, 1],
    [29, 2, 4, 0],
    [20, 1, 0, 0, 96],
    [4, 0, 0, 0],
  ],
  // 7: 处决与瞬身反击 (Execute / Counter)
  [
    [28, -4, 0, -5],
    [16, -4, 1, -4],
    [29, -3, 3, -3],
    [13, 2, 6, 0],
    [23, 5, 6, 3],
    [17, 6, 4, 3],
    [5, 5, 5, -3],
    [19, 4, 9, 0],
    [10, 5, 3, 3],
    [26, 5, 0, 0, 95],
    [18, 2, 0, 0],
    [31, 0, 0, 0],
  ],
  // 8: 空中追击 (Air Chase + Plunge)
  [
    [4, -3, 0, 0],
    [19, -1, 0, -4],
    [21, 4, 0, 1],
    [22, 1, 0, -6],
    [23, 3, 0, 3],
    [7, 1, 0, -6],
    [25, 3, 0, 1],
    [21, 6, 0, 3],
    [24, 1, 0, 0],
    [30, 0, 0, 3],
    [26, 4, 0, 0, 92],
    [26, 3, 0, 1],
    [27, 1, 0, 0],
    [4, 0, 0, 0],
  ],
  // 9: 落地缓冲与收剑 (Aerial / Land)
  [
    [26, 5, 0, 1, 93],
    [26, 5, 0, 1, 95],
    [26, 4, 0, 1],
    [27, 4, 0, 0],
    [27, 3, 0, 0],
    [18, 2, 0, 1],
    [18, 1, 0, 0],
    [3, 0, 0, -2],
    [31, 0, 0, -1],
    [31, 0, 0, 0],
  ],
];

// A separate exposure sheet shares the execution sockets, not the elite timing.
// Compression, leap, held apex, acceleration through impact, recoil and release.
const dive = [
  [4, -4, 0, 3, 94], [28, -7, 0, -6], [19, -1, 1, -14],
  [5, 2, 2, -7], [6, 5, 3, -10], [24, 9, 3, -9],
  [24, 10, 4, -4], [7, 12, 3, 0], [8, 15, 3, 9],
  [25, 16, 2, 6], [30, 15, 1, 2], [10, 14, 0, 1, 88],
  [26, 11, 0, 3, 93], [27, 8, 0, 2], [18, 4, 0, 0],
  [31, 2, 0, 1], [4, 0, 0, 0],
];
// Wind-up, blade contact at cell 4 (11 in the diving tracks), then
// recovery. Keep the physical foot and hilt anchors in sampleSword.
const finalCuts250=[
 tracks[7],
 [[4,-3,0,1,95],[13,-5,1,-4],[9,0,6,-2],[5,4,9,-6],[3,12,7,8,95],[9,9,5,3],[10,4,2,6],[11,3,0,6,93],[4,0,0,1,97],[13,-3,0,-3],[4,-1,0,0],[4,0,0,0]],
 [[1,-4,0,0],[4,-8,0,-4,96],[1,-9,1,-6],[1,2,3,0],[2,16,4,4,98],[2,13,4,3],[2,11,2,3],[3,7,0,5,96],[11,3,0,3,96],[1,1,0,2],[1,0,0,0],[4,0,0,0]],
 [[14,0,0,-2],[6,-3,4,-7],[6,-4,8,-11],[14,-2,10,-2],[2,5,8,7],[3,5,7,5],[3,4,5,4],[5,1,4,-1],[14,-1,2,-3],[14,0,0,-2],[14,0,0,0],[4,0,0,0]],
 [[20,-4,0,0],[18,-6,0,3,95],[18,-7,0,4,93],[1,-2,2,2,96],[2,17,3,9,96],[2,18,2,8],[2,16,0,6],[3,11,0,3],[27,7,0,1],[18,4,0,0],[18,2,0,0],[4,0,0,0]],
 [[28,-3,0,3,95],[5,-4,4,-8],[6,-4,8,-14],[8,3,4,-4],[10,11,0,9,88],[11,9,0,9,89],[11,8,0,7,91],[11,6,0,5,94],[26,4,0,4,96],[27,2,0,1],[4,1,0,0],[4,0,0,0]]
];
const skyCuts250=[
 dive,
 [[4,-5,0,4,94],[13,-7,0,-4],[5,1,3,-6],[9,6,3,5],[3,9,4,8],[7,5,5,-8],[9,-2,7,-14],[5,-6,8,-16],[7,-2,7,-7],[9,4,5,1],[10,10,1,6],[3,14,0,9,92],[11,9,1,7,94],[13,4,3,2],[5,1,2,-4],[4,-1,0,-1],[4,0,0,0]],
 [[11,-2,0,4,93],[1,-6,0,-2],[2,0,1,-13],[5,2,2,-15],[6,4,4,-11],[7,5,6,-9],[7,5,5,-7],[8,6,4,2],[1,7,3,19],[2,9,1,32],[2,11,1,40],[2,13,0,36,92],[11,11,0,10,93],[11,8,0,6,96],[1,4,1,0],[1,1,1,-1],[4,0,0,0]],
 [[14,-1,1,0],[14,-1,3,-3],[5,1,6,-7],[6,1,9,-12],[6,0,11,-12],[14,0,12,-4],[14,0,12,-2],[14,0,11,0],[6,1,10,-7],[8,3,9,0],[10,4,8,7],[3,5,6,9,94],[3,4,5,5,97],[5,3,3,1],[14,1,1,-2],[14,0,0,0],[4,0,0,0]],
 [[20,-3,0,1,94],[18,-5,0,3],[5,-2,1,-9],[6,2,1,-11],[24,3,1,-7],[18,2,2,0],[18,1,2,3],[18,-2,1,4],[18,-5,0,5,94],[1,-1,0,8],[2,8,0,12],[2,19,0,9,95],[2,17,0,7],[3,12,0,5],[27,6,0,0],[18,3,0,-1],[4,0,0,0]],
 [[4,-4,0,2,90],[28,-8,0,-2,93],[5,-6,0,-11],[6,-4,0,-13],[6,-3,0,-15],[8,-2,0,-15],[8,-2,0,-16],[8,-1,0,-15],[8,2,0,-9],[25,5,0,2],[10,8,0,6],[11,12,0,11,86],[11,10,0,9,88],[11,9,0,8,92],[26,6,0,4,96],[27,3,0,2],[4,0,0,0]]
];
const salute = [
  [27, 1, 0, 2], [26, 2, 0, 1], [18, 1, 0, 0], [17, 0, 1, -1],
  [23, 0, 1, 0], [3, 0, 0, -2], [31, 0, 0, 0],
];
// Six seven-exposure closes end on the same planted rest frame. Blades
// cross in opposition, lance reels in, staff descends from a hover, iaido
// pauses at the saya, and the heavy blade takes two beats to settle.
const closes222 = [
  salute,
  [[10,6,0,4,94],[1,4,1,2],[17,1,2,-4],[16,-2,2,-7],[18,-2,0,1,98],[4,-1,0,0],[31,0,0,0]],
  [[2,7,0,6,97],[2,6,0,5],[1,3,0,3],[17,-1,0,-4],[17,-2,0,-5],[4,-1,0,-1],[31,0,0,0]],
  [[6,0,9,-4],[5,-1,10,-3],[5,0,9,-2],[1,2,6,1],[1,2,3,2],[4,1,0,1,96],[31,0,0,0]],
  [[2,5,0,4],[1,4,0,3],[4,1,0,1],[18,-1,0,3,95],[18,-1,0,3,95],[4,0,0,1],[31,0,0,0]],
  [[11,5,0,8,90],[11,5,0,8,91],[11,4,0,6,94],[4,2,0,4,97],[4,0,0,1],[4,-1,0,-2],[31,0,0,0]]
];
export const frameCounts = tracks.map((t) => t.length);
const contacts = [2, 3, 3, 4, 8];

// Weapon visual profiles (4 distinct styles: frost, bell, flame, night)
export const WEAPON_VISUAL_SPECS = Object.freeze({
  frost: Object.freeze({
    id: "frost",
    core: "#ffffff",
    primary: "#6cdfff",
    secondary: "#d8fbff",
    glow: "#67efff80",
    shear: "#e5fdff",
    debrisShape: "frost",
    debrisColor: "#b8f7ff",
    widthMult: 0.96,
    coreWidth: 2.0,
    ribbonAlpha: 0.54,
  }),
  bell: Object.freeze({
    id: "bell",
    core: "#fffcff",
    primary: "#60f5cf",
    secondary: "#ffdcf1",
    glow: "#8cf6ff55",
    shear: "#fff0f8",
    debrisShape: "bell",
    debrisColor: "#ffe4f4",
    widthMult: 0.78,
    coreWidth: 1.55,
    ribbonAlpha: 0.5,
  }),
  flame: Object.freeze({
    id: "flame",
    core: "#fff7dc",
    primary: "#ffb443",
    secondary: "#a838c8",
    glow: "#ffb03ddd",
    shear: "#ffd884",
    debrisShape: "flame",
    debrisColor: "#ffaa3b",
    widthMult: 1.36,
    coreWidth: 2.55,
    ribbonAlpha: 0.62,
  }),
  night: Object.freeze({
    id: "night",
    core: "#f4f6ff",
    primary: "#3b2c9e",
    secondary: "#a8c0ff",
    glow: "#6086ff",
    shear: "#dce4ff",
    debrisShape: "night",
    debrisColor: "#d6e0ff",
    widthMult: 1.1,
    coreWidth: 2.15,
    ribbonAlpha: 0.6,
  }),
});

// 7-rarity visual progression (adds craft & layered detail rather than inflating giant stickers)
export const RARITY_VISUAL_SPECS = Object.freeze([
  Object.freeze({ rank: 0, edgeHighlight: false, trailDebris: false, dualRibbon: false, legendBurst: false, mythicDualTone: false, debrisRate: 0, coreBoost: 1.0, ribbonBoost: 0.88 }),
  Object.freeze({ rank: 1, edgeHighlight: true, trailDebris: false, dualRibbon: false, legendBurst: false, mythicDualTone: false, debrisRate: 0, coreBoost: 1.06, ribbonBoost: 0.94 }),
  Object.freeze({ rank: 2, edgeHighlight: true, trailDebris: true, dualRibbon: false, legendBurst: false, mythicDualTone: false, debrisRate: 1, coreBoost: 1.1, ribbonBoost: 1.0 }),
  Object.freeze({ rank: 3, edgeHighlight: true, trailDebris: true, dualRibbon: true, legendBurst: false, mythicDualTone: false, debrisRate: 2, coreBoost: 1.15, ribbonBoost: 1.04 }),
  Object.freeze({ rank: 4, edgeHighlight: true, trailDebris: true, dualRibbon: true, legendBurst: true, mythicDualTone: false, debrisRate: 3, coreBoost: 1.2, ribbonBoost: 1.08 }),
  Object.freeze({ rank: 5, edgeHighlight: true, trailDebris: true, dualRibbon: true, legendBurst: true, mythicDualTone: true, debrisRate: 4, coreBoost: 1.26, ribbonBoost: 1.12 }),
  Object.freeze({ rank: 6, edgeHighlight: true, trailDebris: true, dualRibbon: true, legendBurst: true, mythicDualTone: true, debrisRate: 5, coreBoost: 1.31, ribbonBoost: 1.17 }),
]);

const visualConfigs = new Map(Object.entries(WEAPON_VISUAL_SPECS).map(([id,weapon])=>[id,
  RARITY_VISUAL_SPECS.map(rarity=>Object.freeze({weapon,rarity}))]));
export function getBladeVisualConfig(styleOrId, rank = 0) {
  const id = typeof styleOrId === "string" ? styleOrId : styleOrId?.id || "frost";
  const r = Math.max(0, Math.min(6, Math.floor(Number(rank) || 0)));
  return (visualConfigs.get(id)||visualConfigs.get("frost"))[r];
}

function segment(t, start, end, a, b) {
  return a + (b - a) * Math.min(1, Math.max(0, (t - start) / (end - start)));
}

function cursor(p, k, u) {
  if (k < 5) {
    const { hit, span } = strikes[k],
      h = hit / span,
      i = contacts[k];
    if (p.hit) return segment(u, 0, h, 0, i - 0.001);
    if (k === 3) {
      const end = RETURN_TIME / span;
      if (p.returnPending || (u < end && !p.spinReturned))
        return segment(u, h, end, i, 8.99);
      return segment(u, end, 1, 9, 13);
    }
    return segment(u, h, 1, i, tracks[k].length - 1);
  }
  if (k === 5) return p.charging ? segment(p.charge, 0, 1.2, 0, 7) : 8 + 7 * u;
  if (k === 6) return u * 9;
  if (k === 7) {
    if (p.follow === "execute") {
      const t = p.followAge;
      return t < EXECUTE_TIME
        ? segment(t, 0, EXECUTE_TIME, 0, 3.99)
        : segment(t, EXECUTE_TIME, 0.42, 4, 11);
    }
    return p.hit
      ? segment(u, 0, strikes[p.combo].hit / strikes[p.combo].span, 0, 3.99)
      : segment(u, strikes[p.combo].hit / strikes[p.combo].span, 1, 4, 11);
  }
  if (k === 8) {
    const t = airPoseTime(p);
    const [a, b, c, d] = AIR_BEATS;
    return t < a
      ? segment(t, 0, a, 0, 1.99)
      : t < b
        ? segment(t, a, b, 2, 3.99)
        : t < c
          ? segment(t, b, c, 4, 6.99)
          : t < d
            ? segment(t, c, d, 7, 9.99)
            : segment(t, d, AIR_DURATION, 10, 13);
  }
  return 9 * u;
}

// The same painted wrist sockets support five additional disciplines.
// Contact is cell 3 in every track, locked to the physical hit window.
// Twin blades alternate high/low arcs, the lance travels from the back
// shoulder to full extension, and the staff rises before the spell releases.
const twinHigh = [[16,-3,0,-5,97],[0,-4,2,-3],[17,1,3,2],[1,8,4,6],[3,4,2,5],[18,1,0,0,96],[4,0,0,1]];
const twinLow  = [[4,-3,0,4,93],[3,-1,2,3],[1,4,3,1],[5,7,7,-3],[6,4,10,-5],[19,0,4,-3],[5,0,0,-1,99]];
const twinSpin = [[12,-4,1,-4],[13,-5,3,-3],[0,0,5,2],[9,7,7,2],[17,8,7,3],[10,4,3,4],[11,0,0,0,94]];
const jab      = [[16,-4,0,-3,96],[0,-7,0,-6,96],[17,-1,2,-2],[2,12,3,4],[2,10,2,5],[1,4,1,3],[4,0,0,0,96]];
const skyJab   = [[18,-4,0,2,93],[4,-6,0,0,97],[3,0,1,2],[1,9,4,1],[5,8,7,-3],[6,1,5,-4],[5,0,0,-1]];
const lance    = [[13,-5,0,-7,94],[12,-9,1,-10],[0,-6,2,-4],[2,17,6,6],[2,13,5,8],[1,9,2,5],[3,1,0,2,97]];
const cast     = [[5,-1,0,-3],[6,-2,4,-6],[5,-3,7,-5],[1,3,7,4],[1,5,6,3],[3,2,2,1],[4,0,0,0,98]];
const weave    = [[4,-1,0,2,99],[3,-3,3,1],[1,-2,6,-1],[5,2,9,-3],[6,1,7,-4],[5,0,3,-2],[1,0,0,0]];
const comet    = [[6,-2,3,-3],[7,-4,6,-6],[8,-5,9,-7],[5,2,13,1],[2,7,9,6],[1,4,4,4],[3,1,0,0,96]];
// The hand starts low at the scabbard, then sweeps across the shoulder.
// Greatsword anticipates by compressing the legs and leads with the hips.
const drawLow = [[18,-5,0,6,94],[18,-6,0,4,92],[16,-1,1,-4,97],[2,14,4,6],[1,11,5,5],[5,3,2,-3],[4,0,0,-1]];
const drawReturn = [[6,1,3,-2],[5,-3,6,-4],[1,-1,6,-1],[3,10,3,7],[18,8,0,5,92],[4,3,0,3,96],[4,0,0,-1]];
const drawMoon = [[12,-5,2,-6],[13,-8,3,-5],[17,0,6,-1],[9,17,6,5],[10,12,3,7],[11,5,0,4,94],[4,1,0,2,98]];
const hammer = [[6,-4,2,-6],[7,-9,6,-10],[8,-6,10,-7],[10,14,3,9,97],[11,10,0,8,89],[11,7,0,6,92],[4,2,0,2,97],[4,0,0,0]];
const lever = [[18,-6,0,6,91],[4,-7,0,4,94],[3,-4,2,2],[5,10,7,-5],[6,8,10,-9],[7,1,6,-7],[6,-1,1,-2],[5,0,0,0]];
const cleave = [[12,-3,0,-4,96],[13,-7,4,-9],[0,-6,5,-5],[9,12,4,6],[10,9,3,9],[11,4,0,6,94],[11,2,0,3,96],[4,0,0,0]];
// Workshop finales. All six use the original 18 exposures and contact
// index 8 from tracks[4]. cursor() keeps impact pinned to the actual swing,
// including slow-motion and hit stop. No resampling of gameplay hitboxes.
const mastery217 = [
  // 摘星 · rising draw, suspended turn, falling edge
  [[18,-2,0,2,98],[4,-4,0,1,94],[5,-6,3,-4],[19,-6,9,-6],
   [6,-4,16,-9],[7,-3,20,-7],[8,-1,18,-4],[25,3,9,3],
   [10,11,0,6,94],[26,12,0,5,92],[26,10,0,4,93],[27,9,0,3,96],
   [3,7,1,1],[1,4,3,-2],[5,2,4,-3],[5,1,2,-1],[4,0,0,0,98],[4,0,0,0]],
  // 蝶返 · one knife leads low, the other sweeps out of the turn
  [[29,-3,0,2,95],[13,-5,1,-2],[12,-6,3,-7],[16,-4,6,-8],
   [22,-2,8,-3],[9,0,10,2],[7,2,9,4],[23,4,5,3],
   [17,11,3,6],[1,13,2,7],[3,10,1,6],[18,7,0,3,93],
   [4,4,0,0,96],[5,2,3,-5],[19,1,6,-6],[5,0,4,-2],[1,0,1,1],[4,0,0,0]],
  // 贯日 · retract with the rear hand and drive the point through
  [[13,-1,1,-2],[12,-3,1,-5],[0,-6,0,-6,98],[16,-9,0,-9,96],
   [16,-11,0,-8,94],[20,-10,0,-6,95],[20,-7,0,-5,97],[17,1,2,1],
   [2,17,4,5],[21,19,4,5],[21,18,3,6],[2,16,2,6],
   [2,12,1,4],[1,8,1,3],[3,5,0,3,97],[18,3,0,2,96],[4,1,0,1,98],[4,0,0,0]],
  // 星祷 · two hands lift the crystal, then buoyant recoil as the bolt leaves
  [[4,0,0,2,98],[3,-1,1,0],[1,-2,3,-1],[5,-3,6,-3],
   [6,-4,10,-5],[14,-5,14,-5],[14,-4,17,-5],[6,-3,18,-3],
   [5,2,17,2],[1,4,15,5],[1,4,13,4],[5,2,11,1],
   [6,0,8,-1],[5,-1,5,-3],[1,-1,2,0],[3,0,0,2,96],[4,0,0,1,97],[4,0,0,0]],
  // 落梅 · compress, draw past the body, hold the blade at rest
  [[4,-2,0,2],[18,-4,0,4,95],[18,-6,0,5,93],[20,-7,0,3,94],
   [16,-8,0,-2,93],[16,-9,0,-5,92],[0,-6,1,-4],[17,1,2,1],
   [1,16,3,4],[2,18,4,6],[2,15,3,5],[3,11,1,4],
   [10,7,0,5,97],[11,5,0,4,94],[27,3,0,2,97],[18,1,0,2,98],[31,0,0,1],[31,0,0,0]],
  // 破岳 · long-loaded overhead, land under the weight, lever it upright
  [[4,-3,0,3,95],[5,-5,0,-1],[6,-8,2,-4],[7,-10,5,-8],
   [24,-11,8,-11],[24,-10,10,-10],[8,-7,8,-6],[25,1,5,0],
   [10,14,0,9,92],[11,15,0,10,88],[26,14,0,9,89],[26,12,0,8,91],
   [26,10,0,6,93],[27,8,0,5,95],[11,5,0,3,97],[3,3,0,2,99],[4,1,0,1],[4,0,0,0]]
];
const formTracks = [
  null, [twinHigh,twinLow,twinHigh,twinSpin,twinLow],
  [jab,skyJab,jab,skyJab,lance], [cast,weave,cast,weave,comet],
  [drawLow,drawReturn,drawLow,drawReturn,drawMoon], [hammer,lever,cleave,lever,hammer]
];
// Skills have their own poses and contact timing, separate from J.
// In particular the second, fifth and eighth frames of the spin meet
// the three hit windows, while the lance commits at 188 ms.
const choreography = [
  null,
  [[0,-4,2,-4],[17,1,3,2],[1,6,6,4],[3,3,4,3],[18,-1,4,-2],[5,6,8,-3],
   [6,3,11,-5],[7,0,10,-5],[9,7,6,1],[10,6,4,2],[3,4,2,4],[4,1,0,0,94],[4,0,0,0]],
  [[13,-4,1,-5],[12,-6,2,-8],[0,-8,3,-7],[16,-10,4,-7,93],[17,0,1,-4],
   [2,18,7,7],[2,17,6,8],[2,13,5,7],[1,8,3,5],[3,3,1,2],[4,0,0,0,98]],
  [[4,-2,1,-1],[5,-2,3,-2],[6,0,7,-3],[7,-2,13,-5],[6,1,19,-6],[5,4,19,-3],
   [5,4,16,-1],[1,5,9,2],[1,2,4,0],[3,1,1,2],[4,0,0,0,98]],
  [[18,-3,0,3,96],[18,-6,0,5,93],[18,-7,0,6,91],[16,-3,1,1,95],[2,15,4,5],
   [2,13,5,6],[1,7,6,4],[5,3,9,-5],[6,1,7,-4],[5,0,3,-2],[4,0,0,0]],
  [[4,-1,0,3,94],[5,-3,1,-3],[6,-6,4,-7],[7,-9,8,-9],[7,-9,13,-9],[24,-6,20,-8],
   [24,-3,24,-9],[8,4,17,1],[10,16,1,10,91],[11,9,0,8,88],[11,7,0,7,91],
   [11,5,0,6,94],[4,2,1,2,97],[4,0,0,0]]
];
const moonCharge = [
  [20,0,0,0],[4,-1,0,1],[18,-2,0,2,97],[18,-3,0,3,96],
  [18,-4,0,4,95],[18,-5,0,4,94],[18,-6,0,5,93],[18,-7,0,5,92],
  [2,13,3,6],[2,10,4,5],[1,8,4,4],[5,6,5,0],
  [6,5,5,-3],[5,3,2,-2],[1,2,1,-1],[4,0,0,0]
];
const nightDescent = [
  [14,0,3,0],[14,0,5,0],[6,-1,10,-3],[7,-3,21,-5],[24,-4,31,-7],
  [24,-4,39,-7],[24,-4,43,-8],[8,-1,39,-8],[6,3,24,-4],[5,7,14,2],
  [10,13,2,7,91],[11,7,0,3,91],[11,4,0,2,94],[4,1,0,0,98],[4,0,0,0]
];
export function sampleSword(sp, p, state) {
  const strike = state.startsWith("Attack");
  let id = -1,
    u = 0;
  const finishing = p.salute > 0 && !p.attack && !p.dash && !p.cast && !p.art;
  const casting = state==="Cast" && p.ars && p.cast>0 && !p.art;
  const ultimate = casting && p.enhanced;
  const form = casting && !ultimate && p.ars.skill?.life>0 && choreography[p.ars.weapon];
  if(ultimate || form) id=4;
  else if (finishing) id = 9;
  else if (strike) {
    id =
      p.follow === "air"
        ? 8
        : p.follow === "execute" || p.counterSwing
          ? 7
          : p.combo;
    u = 1 - p.attack / p.total;
  } else if (state === "Charge" || state === "ChargeAttack") {
    id = 5;
    u = p.charging ? 0 : 1 - p.attack / p.total;
  } else if (state === "Dash" && p.dash) {
    id = 6;
    u = 1 - p.dash / 0.165;
  } else if (state === "Aerial") {
    id = 9;
    u = 1 - p.airRaid / 0.34;
  } else if (state === "Land" && p.landTimer > 0) {
    id = 9;
    u = 1 - p.landTimer / 0.28;
  }
  if (id < 0 || id >= tracks.length) {
    sp.motion = -1;
    sp.shift = 0;
    return;
  }
  const diving = id === 7 && p.bossDive;
  const mastered = id===4 && strike && p.forge217?.hits?.[p.ars?.weapon]>=FINISH_AT && mastery217[p.ars.weapon];
  const variant = !mastered && id<5 && formTracks[p.ars?.weapon]?.[id];
  const execution=id===7&&p.follow==="execute"&&(diving?skyCuts250:finalCuts250)[p.ars?.weapon];
  const t = execution || (ultimate ? nightDescent : id===5&&p.ars?.weapon===4 ? moonCharge : form || mastered || variant || (diving ? dive : finishing ? (closes222[p.ars?.weapon]||salute) : tracks[id]));
  const age = p.followAge;
  const f = ultimate ? segment(.84-p.cast,0,.84,0,t.length-1)
    : form ? segment(p.ars.skill.age,0,p.ars.weapon===1?.5:p.ars.weapon===4?.53:p.ars.weapon===5?.66:.39,0,t.length-1)
    : variant ? p.hit
    ? segment(u,0,strikes[id].hit/strikes[id].span,0,2.999)
    : segment(u,strikes[id].hit/strikes[id].span,1,3,t.length-1)
    : diving
    ? age < .28 ? segment(age, 0, .28, 0, 5)
    : age < .37 ? segment(age,.28,.37,5,7)
    : age < BOSS_IMPACT ? segment(age,.37,BOSS_IMPACT,7,10.99)
    : segment(age,BOSS_IMPACT,BOSS_EXECUTE,11,16)
    : finishing ? segment(p.salute,0,.42,0,6)
    : Math.max(0, Math.min(t.length - 1, cursor(p, id, u)));
  const i = Math.floor(f),
    a = t[i],
    b = t[Math.min(i + 1, t.length - 1)],
    r = f - i;
  const pose = a[0],
    joint = footAnchors[pose],
    face = p.face === -1 ? -1 : 1;
  sp.motion = id;
  sp.frame = i;
  sp.sheet = pose >= 16 ? "follow" : "combat";
  sp.index = pose % 16;
  sp.base = 1;
  sp.ax = joint[0];
  sp.ay = joint[1];
  sp.shift = face * (a[1] + (b[1] - a[1]) * r);
  sp.lift = a[2] + (b[2] - a[2]) * r + (id === 8 || diving ? p.airLift : 0);
  sp.tilt = (face * (a[3] + (b[3] - a[3]) * r) * Math.PI) / 180;
  sp.squashY = ((a[4] || 100) * (1 - r) + (b[4] || 100) * r) * 0.01;
  sp.row = "side";
  sp.face = sp.flip = face;
  sp.blink = false;
  // Project authored hilt & sword-tip sockets with the same transform as the sprite.
  const blade = bladePose(sp.sheet,sp.index);
  const co = (Math.cos(sp.tilt) * 128) / 314,
    si = (Math.sin(sp.tilt) * 128) / 314;
  const x = (blade.x - sp.ax) * face,
    y = (blade.y - sp.ay) * sp.squashY;
  const w=p.ars?.weapon;
  const tip = w===1 ? 134 : w===2 ? 204 : w===3 ? 200 : w===4 ? 224 : w===5 ? 221 : 0;
  const offset = w===4 ? -43 : w===1 ? -39 : 0;
  const tx = ((tip ? blade.x+tip*Math.cos(blade.angle)-offset*Math.sin(blade.angle) : blade.tx) - sp.ax) * face,
    ty = ((tip ? blade.y+tip*Math.sin(blade.angle)+offset*Math.cos(blade.angle) : blade.ty) - sp.ay) * sp.squashY;
  sp.hx = x * co - y * si;
  sp.hy = x * si + y * co;
  sp.tx = tx * co - ty * si;
  sp.ty = tx * si + ty * co;
}

// Catmull-Rom 1D evaluator (zero allocation)
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

const MAX_SAMPLES = 24;
const STRIDE = 6; // [tipX, tipY, hiltX, hiltY, age, speed]
const SUB_STEPS = 3;
const MAX_SUB = MAX_SAMPLES * SUB_STEPS + 4;
const MOTION_LIFE = [0.105, 0.118, 0.12, 0.132, 0.14, 0.14, 0.088, 0.128, 0.118, 0.092];

// Zero-allocation world-space blade ribbon tracer with Catmull-Rom mesh & 5-layer renderer.
export class SteelTrace {
  constructor() {
    this.points = new Float32Array(MAX_SAMPLES * STRIDE);
    // Pre-allocated Catmull-Rom subdivided output mesh buffers (zero per-frame allocation)
    this.subTipX = new Float32Array(MAX_SUB);
    this.subTipY = new Float32Array(MAX_SUB);
    this.subHiltX = new Float32Array(MAX_SUB);
    this.subHiltY = new Float32Array(MAX_SUB);
    this.subAge = new Float32Array(MAX_SUB);
    this.subSpeed = new Float32Array(MAX_SUB);
    this.subCount = 0;
    this.emitAccum = 0;
    this.reset();
  }

  reset() {
    this.count = 0;
    this.head = 0;
    this.subCount = 0;
    this.last = null;
    this.face = 1;
    this.frame = 0;
    this.lastPx = NaN;
    this.lastPy = NaN;
    this.lifeSec = 0.11;
    this.emitAccum = 0;
  }

  _pushRaw(tx, ty, hx, hy, speed) {
    this.head = (this.head + 1) % MAX_SAMPLES;
    const i = this.head * STRIDE;
    const a = this.points;
    a[i] = tx;
    a[i + 1] = ty;
    a[i + 2] = hx;
    a[i + 3] = hy;
    a[i + 4] = 0;
    a[i + 5] = speed;
    if (this.count < MAX_SAMPLES) this.count++;
  }

  record(sp, p, dt) {
    if (!(sp.motion >= 0) || sp.motion === 6 || sp.motion === 9 || p.charging) {
      if (this.count) this.reset();
      return;
    }
    const px = Number.isFinite(p.x) ? p.x : 0;
    const py = Number.isFinite(p.y) ? p.y : 0;
    const teleported =
      Number.isFinite(this.lastPx) &&
      Math.hypot(px - this.lastPx, py - this.lastPy) > 85;

    if (
      this.last !== sp.motion ||
      this.face !== p.face ||
      this.frame > sp.frame ||
      teleported
    ) {
      this.reset();
    }

    this.face = p.face;
    this.last = sp.motion;
    this.frame = sp.frame;
    this.lastPx = px;
    this.lastPy = py;
    this.lifeSec = MOTION_LIFE[sp.motion] || 0.11;

    // Age existing samples and prune expired tail
    const a = this.points;
    let alive = 0;
    for (let j = 0; j < this.count; j++) {
      const idx = ((this.head - j + MAX_SAMPLES) % MAX_SAMPLES) * STRIDE;
      a[idx + 4] += dt;
      if (a[idx + 4] <= this.lifeSec) alive = j + 1;
    }
    this.count = alive;

    // Project hilt & tip into world coordinates, applying vertical/diagonal aim pitch when p.aim exists
    const pivotX = px + (sp.shift || 0);
    const pivotY = py - (sp.lift || 0);
    let rtx = sp.tx * 1.08;
    let rty = sp.ty * 1.08;
    let rhx = sp.hx * 1.08;
    let rhy = sp.hy * 1.08;

    // Support vertical and diagonal attack directions smoothly around the shoulder pivot
    if (p.aim && (p.aim.x || p.aim.y)) {
      const baseFace = p.face === -1 ? -1 : 1;
      let aimAng = Math.atan2(p.aim.y, p.aim.x);
      let rel = baseFace < 0 ? Math.atan2(p.aim.y, -p.aim.x) : aimAng;
      // Rotate gently around shoulder (-54px) so up/down/diagonal slashes aim cleanly along p.aim
      const pitch = Math.max(-1.05, Math.min(1.05, rel * 0.72)) * baseFace;
      if (Math.abs(pitch) > 0.04) {
        const co = Math.cos(pitch),
          si = Math.sin(pitch);
        const sy = -54;
        const dtx = rtx,
          dty = rty - sy;
        rtx = dtx * co - dty * si;
        rty = sy + dtx * si + dty * co;
        const dhx = rhx,
          dhy = rhy - sy;
        rhx = dhx * co - dhy * si;
        rhy = sy + dhx * si + dhy * co;
      }
    }

    const x = pivotX + rtx;
    const y = pivotY + rty;
    const hx = pivotX + rhx;
    const hy = pivotY + rhy;

    // Guard against degenerate zero-length sockets (e.g. pose 15 victory)
    if (Math.hypot(x - hx, y - hy) < 6) return;

    if (this.count > 0) {
      const l = this.head * STRIDE;
      const px0 = a[l],
        py0 = a[l + 1],
        phx0 = a[l + 2],
        phy0 = a[l + 3];
      const stepDist = Math.hypot(x - px0, y - py0);
      if (stepDist < 1.2) return;

      // Guard discrete pose-to-pose jumps so the ribbon never stretches an ugly giant triangle across Lumi's torso!
      const shX = pivotX;
      const shY = pivotY - 54;
      const a0 = Math.atan2(py0 - shY, px0 - shX);
      const a1 = Math.atan2(y - shY, x - shX);
      let dAng = a1 - a0;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;

      const rawSpeed = stepDist / Math.max(dt, 1 / 120);

      if (Math.abs(dAng) > 2.2 || stepDist > 165) {
        // Discontinuity too large (e.g., spin reset): cleanly restart ribbon to prevent cross-body tear
        this.count = 0;
        this._pushRaw(x, y, hx, hy, rawSpeed);
        return;
      }

      if (Math.abs(dAng) > 0.52 && stepDist > 34) {
        // Synthesize smooth circular arc samples around shoulder so discrete animation frames carve a silky crescent!
        const steps = Math.min(3, Math.ceil(Math.abs(dAng) / 0.45));
        const rT0 = Math.hypot(px0 - shX, py0 - shY);
        const rT1 = Math.hypot(x - shX, y - shY);
        const rH0 = Math.hypot(phx0 - shX, phy0 - shY);
        const rH1 = Math.hypot(hx - shX, hy - shY);
        const ah0 = Math.atan2(phy0 - shY, phx0 - shX);
        const ah1 = Math.atan2(hy - shY, hx - shX);
        let dAh = ah1 - ah0;
        while (dAh > Math.PI) dAh -= Math.PI * 2;
        while (dAh < -Math.PI) dAh += Math.PI * 2;
        for (let s = 1; s < steps; s++) {
          const frac = s / steps;
          const at = a0 + dAng * frac;
          const rt = rT0 + (rT1 - rT0) * frac;
          const ah = ah0 + dAh * frac;
          const rh = rH0 + (rH1 - rH0) * frac;
          this._pushRaw(
            shX + Math.cos(at) * rt,
            shY + Math.sin(at) * rt,
            shX + Math.cos(ah) * rh,
            shY + Math.sin(ah) * rh,
            rawSpeed,
          );
          a[this.head * STRIDE + 4] = dt * (1 - frac);
        }
      }
      this._pushRaw(x, y, hx, hy, rawSpeed);
    } else {
      this._pushRaw(x, y, hx, hy, 0);
    }
  }

  // Evaluate smooth Catmull-Rom blade mesh into preallocated TypedArrays (zero GC pressure).
  buildMesh(widthMult = 1.0) {
    const n = this.count;
    if (n < 2) {
      this.subCount = 0;
      return 0;
    }
    const a = this.points;
    const life = this.lifeSec || 0.11;
    const idxAt = (j) => {
      const cj = j < 0 ? 0 : j >= n ? n - 1 : j;
      return ((this.head - cj + MAX_SAMPLES) % MAX_SAMPLES) * STRIDE;
    };

    let out = 0;
    for (let j = 0; j < n - 1 && out < MAX_SUB - SUB_STEPS; j++) {
      const i0 = idxAt(j - 1);
      const i1 = idxAt(j);
      const i2 = idxAt(j + 1);
      const i3 = idxAt(j + 2);
      const segSteps = j === n - 2 ? SUB_STEPS : SUB_STEPS - 1;
      for (let s = 0; s <= segSteps && out < MAX_SUB; s++) {
        const u = s / SUB_STEPS;
        const tx = catmullRom(a[i0], a[i1], a[i2], a[i3], u);
        const ty = catmullRom(a[i0 + 1], a[i1 + 1], a[i2 + 1], a[i3 + 1], u);
        const rawHx = catmullRom(a[i0 + 2], a[i1 + 2], a[i2 + 2], a[i3 + 2], u);
        const rawHy = catmullRom(a[i0 + 3], a[i1 + 3], a[i2 + 3], a[i3 + 3], u);
        const age = a[i1 + 4] + (a[i2 + 4] - a[i1 + 4]) * u;
        const speed = a[i1 + 5] + (a[i2 + 5] - a[i1 + 5]) * u;

        const lifeK = Math.max(0, Math.min(1, 1 - age / life));
        // Width scales dynamically with real tip speed and tapers naturally to a sharp point at the tail
        const spdScale = Math.max(0.68, Math.min(1.42, 0.72 + speed / 1550));
        const taper = Math.pow(lifeK, 1.32);
        const bladeFrac = Math.min(1.05, 0.38 * widthMult * spdScale * taper);

        this.subTipX[out] = tx;
        this.subTipY[out] = ty;
        this.subHiltX[out] = tx + (rawHx - tx) * bladeFrac;
        this.subHiltY[out] = ty + (rawHy - ty) * bladeFrac;
        this.subAge[out] = lifeK;
        this.subSpeed[out] = speed;
        out++;
      }
    }
    this.subCount = out;
    return out;
  }

  // 5-Layer Cinematic Sword Qi Renderer:
  // L1 Blade Core (1~3px sharp white spine)
  // L2 Elemental Ribbon (translucent weapon palette + rarity detail layers)
  // L3 Soft Pre-baked Glow (moderate additive highlight at leading tip)
  // L4 High-Speed Air Shear Lines (velocity-gated crisp speed streaks)
  // L5 Elemental Tip Debris (emitted directly from live world-space blade tip into VFX pool)
  draw(c, w, lite = false, tier = null, view = null, vfx = null, detail = 1.0, dt = 0, styleRank = -1) {
    if (!w || this.count < 2) return;
    const rank = tier?.rank || 0;
    const { weapon, rarity } = getBladeVisualConfig(w.id, rank);
    const count = this.buildMesh(weapon.widthMult * rarity.ribbonBoost);
    if (count < 2) return;

    const tx = this.subTipX,
      ty = this.subTipY,
      hx = this.subHiltX,
      hy = this.subHiltY,
      lk = this.subAge,
      sp = this.subSpeed;

    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";

    // --- Layer 2: Elemental Translucent Sword Qi Ribbon ---
    const baseAlpha = weapon.ribbonAlpha * (lite ? 0.52 : 1.0);
    for (let i = 0; i < count - 1; i++) {
      const k = lk[i + 1];
      if (k <= 0.02) break;
      c.globalAlpha = baseAlpha * k * k;
      c.fillStyle = weapon.primary;
      c.beginPath();
      c.moveTo(tx[i], ty[i]);
      c.lineTo(tx[i + 1], ty[i + 1]);
      c.lineTo(hx[i + 1], hy[i + 1]);
      c.lineTo(hx[i], hy[i]);
      c.closePath();
      c.fill();

      // Rarity 3+ Dual-layer refined inner ribbon & Rarity 5 dual-tone contrast
      if (!lite && rarity.dualRibbon) {
        const innerMix = rarity.mythicDualTone ? 0.44 : 0.34;
        const ix0 = tx[i] + (hx[i] - tx[i]) * innerMix;
        const iy0 = ty[i] + (hy[i] - ty[i]) * innerMix;
        const ix1 = tx[i + 1] + (hx[i + 1] - tx[i + 1]) * innerMix;
        const iy1 = ty[i + 1] + (hy[i + 1] - ty[i + 1]) * innerMix;
        c.globalAlpha = baseAlpha * (rarity.mythicDualTone ? 0.72 : 0.5) * k;
        c.fillStyle = weapon.secondary;
        c.beginPath();
        c.moveTo(tx[i], ty[i]);
        c.lineTo(tx[i + 1], ty[i + 1]);
        c.lineTo(ix1, iy1);
        c.lineTo(ix0, iy0);
        c.closePath();
        c.fill();
      }
    }

    // Rarity 1+ crisp trailing secondary rim on hilt border
    if (!lite && rarity.edgeHighlight) {
      c.strokeStyle = weapon.secondary;
      for (let i = 0; i < count - 1; i++) {
        const k = lk[i + 1];
        if (k <= 0.08) break;
        c.globalAlpha = 0.42 * k;
        c.lineWidth = Math.max(0.6, 1.35 * k);
        c.beginPath();
        c.moveTo(hx[i], hy[i]);
        c.lineTo(hx[i + 1], hy[i + 1]);
        c.stroke();
      }
    }

    // --- Layer 3: Soft Pre-baked Glow (moderate additive highlight, zero gradient alloc) ---
    if (!lite && view?.localGlow && detail >= 0.45) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.48;
      const tipR = (14 + rank * 2.2) * weapon.widthMult;
      view.localGlow(tx[0], ty[0], tipR, weapon.glow);
      if (count > 4) {
        c.globalAlpha = 0.28;
        view.localGlow(tx[3], ty[3], tipR * 0.85, weapon.glow);
      }
      c.restore();
    }

    // --- Layer 4: High-Speed Air Shear Lines (velocity-gated only on fast swings) ---
    if (!lite && detail >= 0.45) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = weapon.shear;
      for (let i = 0; i < count - 2; i += 2) {
        const vel = sp[i];
        const k = lk[i + 1];
        if (vel < 420 || k < 0.22) continue;
        const dx = tx[i] - tx[i + 1];
        const dy = ty[i] - ty[i + 1];
        const len = Math.hypot(dx, dy);
        if (len < 3) continue;
        const nx = -dy / len,
          ny = dx / len;
        const off = 5 + (i % 3) * 3.5;
        c.globalAlpha = Math.min(0.65, ((vel - 420) / 900) * k * 0.65);
        c.lineWidth = 1.05 * k;
        c.beginPath();
        c.moveTo(tx[i] + nx * off, ty[i] + ny * off);
        c.lineTo(tx[i + 1] + nx * off - dx * 0.45, ty[i + 1] + ny * off - dy * 0.45);
        c.stroke();
      }
      c.restore();
    }

    // --- Layer 1: Razor-Sharp Blade Core (1~3 logical px, always clear even in reduced FX) ---
    c.save();
    c.globalCompositeOperation = lite ? "source-over" : "lighter";
    const coreW = Math.min(3.0, Math.max(1.0, weapon.coreWidth * rarity.coreBoost));
    for (let i = 0; i < count - 1; i++) {
      const k = lk[i + 1];
      if (k <= 0.04) break;
      c.strokeStyle = i < 3 ? weapon.core : weapon.secondary;
      c.globalAlpha = (lite ? 0.62 : 0.92) * k;
      c.lineWidth = Math.max(0.6, coreW * k);
      c.beginPath();
      c.moveTo(tx[i], ty[i]);
      c.lineTo(tx[i + 1], ty[i + 1]);
      c.stroke();
    }
    c.restore();

    // --- Layer 5: Elemental Micro-Debris emitted directly from real world-space blade tip ---
    if (!lite && vfx?.scatter && detail >= 0.48 && dt > 0 && sp[0] > 260) {
      this.emitAccum += dt;
      const interval = rarity.trailDebris ? Math.max(0.016, 0.042 - rarity.debrisRate * 0.006) : 0.055;
      if (this.emitAccum >= interval) {
        this.emitAccum = 0;
        const dirAng = Math.atan2(ty[0] - ty[1], tx[0] - tx[1]);
        const nDebris = rarity.trailDebris ? 1 + (rarity.debrisRate >= 3 ? 1 : 0) : 1;
        vfx.scatter(
          tx[0],
          ty[0],
          nDebris,
          weapon.debrisColor,
          dirAng,
          165 + Math.min(180, sp[0] * 0.16),
          weapon.debrisShape,
        );
        // S-rank+: fine golden stardust trailing off the blade tip
        if (styleRank >= 3 && count > 2) {
          vfx.scatter(
            tx[Math.min(2, count - 1)],
            ty[Math.min(2, count - 1)],
            1,
            "#ffe696",
            dirAng + Math.PI,
            120,
            "night",
          );
        }
      }
    }

    c.restore();
  }
}
