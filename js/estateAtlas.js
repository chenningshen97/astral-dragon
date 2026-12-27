import { prepareLife } from "./lifeArt.js";
const props={
  closet:[34,8,254,304], tank:[318,25,306,270], kitchen:[650,6,267,300], mail:[966,4,268,309],
  arch:[4,317,303,298], bed:[316,382,306,185], can:[626,366,307,209], basket:[943,331,311,270],
  bush:[10,640,295,272], sign:[341,619,259,307], desk:[631,620,300,306], nest:[941,670,311,240],
  book:[14,962,267,281], rest:[312,991,315,228], scope:[651,941,262,313], scarecrow:[945,937,302,317]
};
export function drawProp(c,id,x,foot,w) {
  const im=prepareLife("estate"),b=props[id];
  if (!im?.naturalWidth || !b) return;
  const h=w*b[3]/b[2];
  c.drawImage(im,b[0],b[1],b[2],b[3],x-w/2,foot-h,w,h);
}
export function propIcon(id) {
  return `<svg class="crop-icon" viewBox="${props[id].join(" ")}" aria-hidden="true"><image width="1254" height="1254" href="./art/estate.webp"/></svg>`;
}
