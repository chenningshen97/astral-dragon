import { nursery, pantryArt } from "./homeCatalog2.js";

// These miniature botanical illustrations are also used on the seed packets.
// Rasterize once per species. Fruit, rim light and ink share one transform.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const at=(x,y,a,f,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${f}</g>`;
const ellipse=(x,y,w,h,fill="url(#skin)")=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}"/>`;
const leaf=`<path fill="url(#leaf)" stroke="#34572a" d="M0 0Q-3-25 33-23Q30 3 0 0Z"/><path fill="none" stroke="#e6f5a4" d="M0 0Q16-16 28-18"/>`;
const leaves=(x,y,k)=>at(x,y,0,repeat(7,i=>at(0,0,11-i*32,leaf,1-.12*(i%3))),k);
const glint='<path fill="#fffefd" stroke="none" d="M-5 0Q0 0 0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Z"/>';
const stem='<path stroke-width="4" stroke="#649139" fill="none" d="M48 88Q53 70 46 24"/>';
const shine='<path stroke="#fff7cc" fill="none" stroke-width="2.8" stroke-linecap="round" d="M-14-4Q-13-11-6-12"/>';
const bunch=(n,big)=>repeat(n,i=>{
  const y=i>4?22:i>2?11:0,x=i>4?0:i>2?(i-3.5)*19:(i-1)*19;
  return at(x,y,0,ellipse(0,0,big?14:11,big?14:11)+ellipse(-4,-5,3,2,"#fffc")+
    (big?'<path fill="#393575" d="M-3 3L0 1L3 3L1 4L2 7L-1 6L-4 7Z"/>':""));
});
function illustration({kind,id,dark}) {
  switch(kind) {
    case "root":return leaves(49,43,1.21)+'<path d="M47 88C51 74 22 89 20 56C18 29 76 30 76 55C76 74 57 78 47 88Z"/>'+at(47,59,0,shine)+at(62,47,0,glint);
    case "spud":return leaves(51,56,1.3)+repeat(3,i=>at([68,22,46][i],[55,62,74][i],i%2?-25:21,
        ellipse(0,0,21,15)+ellipse(4,2,1,1,dark)+ellipse(-5,6,1,1,dark)+shine));
    case "head":return ellipse(48,46,31,31)+repeat(11,i=>at(48,57,i*43,'<path d="M0 0C-38-23-21-54-9-33C-6-50 12-46 13-34C30-45 24-10 0 0Z"/><path stroke="#fffac2" d="M0 0L1-24"/>',1-i*.049))+at(49,54,0,glint);
    case "grain":return repeat(5,i=>at(48,85,i*19-38,
        '<path d="M0 0L0-40" stroke="#a05a0c" stroke-width="3"/>'+repeat(9,j=>at(0,-29-j*5,j===8?0:j%2===1?-36:36,ellipse(0,-6,4.5,8))),i===2?1:.81))+leaves(48,90,.9);
    case "bunch":return leaves(48,37,1.05)+at(50,44,2,bunch(6,false),1.15)+at(45,55,12,glint);
    case "berry":return leaves(48,48,1.3)+at(45,48,-8,bunch(6,true))+at(59,53,12,glint);
    case "pepper":
    case "pod":
    case "pea": {
      const curve=kind==="pepper"?"M0 0C29-3 0 52-17 55C-2 29-19 0 0 0Z":
       "M0 0C27 0 6 58-10 55C-21 51-10 42-8 24Q-12 1 0 0Z";
      return leaves(48,53,1.2)+repeat(3,i=>at(22+i*23,17+(i===1?12:0),i===0?-9:i===1?9:-13,
        `<path d="${curve}"/><path fill="#739233" d="M-7 1L0-9L8 3L2 2L1 7Z"/><path fill="none" stroke="#fff9bd" d="M-5 9Q-5 24-6 29"/>`+
        (kind==="pea"?repeat(4,j=>ellipse(2-j*j*.85,11+j*10,5,5)):"")));
    }
    case "rose":
    case "sun":return stem+leaves(48,87,.96)+at(46,36,0,
      repeat(18,i=>at(0,0,i*40+(i>8?20:0),ellipse(0,-18,kind==="rose"?13:7,15),i>8?.85:1))+
      (kind==="sun"?ellipse(0,0,16,16,"#9c4d27")+repeat(16,i=>ellipse(11*Math.cos(i*1.8),11*Math.sin(i*1.8),2,2,"#f6c341")):
      repeat(6,i=>at(0,0,i*68,ellipse(0,-7,11,8),1-i*.1)))+glint);
    case "egg":return leaves(45,81,1.15)+repeat(3,i=>at(24+i*22,i===1?40:55,i*23-23,ellipse(0,0,20,28)+shine));
    case "honey":return leaves(47,81,1.16)+'<path d="M28 24H68C65 38 83 34 77 77Q49 94 19 77C12 34 31 42 28 24Z"/>'+ellipse(48,56,11,14,"#fff0a1")+'<path d="M18 42L24 16H72L80 41L64 36L49 44L28 37Z" fill="#fd8e5c"/>'+ellipse(48,16,24,7,"#ffe5a0")+at(59,60,0,glint);
    default: {
      const pear=kind==="pear",citrus=kind==="lemon";
      const path=pear?"M0-25C14-25 7-11 19 1C31 31-31 31-19 1C-6-11-12-25 0-25Z":
          citrus?"M-23 1C-12-21 10-25 23-3C15 23-14 20-23 1Z":
          kind==="peach"?"M0-19C-17-24-37 5 0 23C35 5 24-25 0-19Z":
          kind==="apple"?"M0-15C23-33 31 17 6 19H-6C-26 18-27-32 0-15Z":"M0-19A20 20 0 1 0 .1-19Z";
      return leaves(48,49,1.2)+repeat(3,i=>at([25,69,48][i],[46,45,68][i],i===1?19:-16,
       `<path fill="none" stroke="#764728" stroke-width="3" d="M0-13Q2-19-4-25"/><path d="${path}"/>`+shine+at(0,-18,9,leaf,.49)+
       (kind==="peach"?'<path fill="none" stroke="#ea6d63" d="M1-19Q-8 2 0 19"/>':"")));
    }
  }
}
const artwork=new Map();
function url(a){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="192" height="192">
  <defs><radialGradient id="skin" cx="33%" cy="21%" r="78%"><stop stop-color="#fff6b5"/><stop offset=".29" stop-color="${a.bright}"/><stop offset=".82" stop-color="${a.dark}"/><stop offset="1" stop-color="${a.bright}"/></radialGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff997"/><stop offset=".4" stop-color="#92c241"/><stop offset="1" stop-color="#1a6b4e"/></linearGradient></defs>
  <g fill="url(#skin)" stroke="#713739" stroke-width="1.4" stroke-linejoin="round">${illustration(a)}</g></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
export function prepareBotany(){
  if(typeof Image==="undefined"||artwork.size)return;
  for(const seed of nursery){
    const im=new Image();
    im.src=url(seed);
    artwork.set(seed.id,im);
  }
}
export function botanicalIcon(id) {
  const seed=Object.hasOwn(pantryArt,id)&&pantryArt[id];
  if(!seed)return "";
  return `<svg class="crop-icon" aria-hidden="true" viewBox="0 0 96 96"><image width="96" height="96" href="${artwork.get(id)?.src||url(seed)}"/></svg>`;
}
export const botanicalImage=id=>artwork.get(id);
