// Hand-trimmed rectangles in the transparent 1254 px source atlas.
// World and home sprites share one decoded texture and a bottom-centre anchor.
export const LIFE_BOUNDS = {
  fish0:[12,48,299,219], fish1:[325,36,293,261], fish2:[626,50,295,224], fish3:[939,50,305,212],
  fish4:[0,341,318,251], flower0:[318,319,300,292], flower1:[627,316,309,295], flower2:[953,318,290,291],
  cat:[21,612,288,307], fox:[319,614,298,301], rabbit:[652,616,273,303], butterfly:[935,652,316,241],
  letter:[13,960,300,254], crystal:[326,932,290,293], camera:[630,941,294,265], bow:[940,940,308,284],
};
export const fishIds = ["fish0","fish1","fish2","fish3","fish4"];
export const flowerIds = ["flower0","flower1","flower2"];
const pictures = {};
export function prepareLife(name="life") {
  if (!pictures[name] && typeof Image !== "undefined") {
    const image = new Image();
    image.src = "./art/"+name+".webp";
    pictures[name] = image;
  }
  return pictures[name];
}
export function lifeIcon(id) {
  const box = LIFE_BOUNDS[id];
  return `<svg class="nest-art life-art" aria-hidden="true" viewBox="${box.join(" ")}"><image width="1254" height="1254" href="./art/life.webp"/></svg>`;
}
export function drawLife(c,id,x,y,size,flip=false) {
  const im=pictures.life, b=LIFE_BOUNDS[id];
  if (!im?.naturalWidth || !b) return;
  const ratio=size/Math.max(b[2],b[3]), w=b[2]*ratio, h=b[3]*ratio;
  if (flip) {
    c.save();
    c.translate(x,y);
    c.scale(-1,1);
    c.drawImage(im,b[0],b[1],b[2],b[3],-w/2,-h,w,h);
    c.restore();
  } else c.drawImage(im,b[0],b[1],b[2],b[3],x-w/2,y-h,w,h);
}
