import { botanicalIcon,botanicalImage } from "./homeBotany2.js";
import { nursery } from "./homeCatalog2.js";
import { glint } from "./actors.js";

// One transparent 4×4 atlas. Trim to the painted bounds rather than using
// equal cells: the two-leaf seedling sits much higher than the ears of grain.
const src = "./art/harvest.webp";
const boxes = [
  [34,41,269,247], [348,29,249,263], [653,42,259,246], [977,24,239,268],
  [29,344,272,260], [339,337,264,263], [640,337,276,264], [959,340,267,260],
  [32,647,258,255], [354,702,229,164], [649,665,262,222], [964,657,261,222],
  [43,953,226,257], [334,963,268,240], [639,958,270,252], [952,962,288,247],
];
// Sprout, leaves, blossoms or green ears, harvest. The ripening gleam
// sits on a fruit or leaf highlight and turns with that same stem.
const crops = {
  berry:    { frames:[9,10,13,0], shine:[.65,.54] },
  wheat:    { frames:[9,11,12,1], shine:[.45,.21] },
  mint:     { frames:[9,10,15,2], shine:[.47,.15] },
  carrot:   { frames:[9,10,13,3], shine:[.44,.53] },
  pumpkin:  { frames:[9,10,14,4], shine:[.64,.49] },
  tomato:   { frames:[9,10,14,5], shine:[.31,.42] },
  corn:     { frames:[9,11,12,6], shine:[.32,.22] },
  eggplant: { frames:[9,10,15,7], shine:[.24,.71] },
  melon:    { frames:[9,10,14,8], shine:[.37,.49] },
};
for (const {id,kind} of nursery) {
  const blossom=kind==="grain"?12:kind==="sun"||kind==="rose"?13:kind==="berry"||kind==="bunch"?15:14;
  crops[id]={frames:[9,kind==="grain"?11:10,blossom,-1],shine:[.68,.36]};
}
const fruitBox=[0,0,192,192];
const scale = [.4,.61,.82,1];
const bend = [.069,.053,.039,.023];
let atlas;

export function prepareHarvest() {
  if (!atlas && typeof Image !== "undefined") {
    atlas = new Image();
    atlas.src = src;
  }
  return atlas;
}

export function cropIcon(id) {
  const box = boxes[crops[id]?.frames?.[3]];
  if (!box) return botanicalIcon(id);
  return `<svg class="crop-icon" aria-hidden="true" viewBox="${box.join(" ")}"><image width="1254" height="1254" href="${src}"/></svg>`;
}

// Draw at a stationary root in scene units. Wind travels across the rows,
// with less movement for heavy fruit and more for young shoots and grain.
export function drawCrop(c,id,stage,x,footY,size,t=0,lite=false) {
  const crop = crops[id];
  const slot=crop?.frames?.[stage],im=slot===-1?botanicalImage(id):atlas;
  const box = slot===-1?fruitBox:boxes[slot];
  if (!im?.naturalWidth || !box || !(size > 0)) return;
  const k = size * scale[stage] / Math.max(box[2],box[3]);
  const w = box[2]*k, h = box[3]*k;
  if (lite) {
    c.drawImage(im,box[0],box[1],box[2],box[3],x-w/2,footY-h,w,h);
    return;
  }
  const phase = x*.012 + footY*.019;
  const wind = Math.sin(t*1.76-phase) + .24*Math.sin(t*3.65-phase*2.1);
  const stalk = id==="wheat" || id==="corn";
  c.save();
  c.translate(x,footY);
  c.rotate(wind*bend[stage]*(stalk ? 1.38 : 1));
  c.drawImage(im,box[0],box[1],box[2],box[3],-w/2,-h,w,h);
  if (stage === 3) {
    const gleam = (Math.cos(1.68*t+phase*1.4)-.84)*6.25;
    if (gleam > 0) glint(c,(crop.shine[0]-.5)*w,(crop.shine[1]-1)*h,size*.093*gleam,t*.64,.32);
  }
  c.restore();
}
