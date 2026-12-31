// Pivots in boss240.webp pixels. Separate moving contours once, at native
// resolution. The inset at every joint keeps the painted edge under the limb.
const {sin,cos,min}=Math;
const cells=[[0,0,512],[512,0,512],[1024,0,512],[0,512,498],[498,512,513],[1011,512,525]];
const offsets=[
 // pivot X,Y, spread, translation scale, tied armour, contour
 [
  [287,197,.069,3,1,"M198 7H512V452L450 440L459 326L363 305L310 313L260 283Q306 259 222 254L211 240L285 188L293 121L245 76L199 57Z"],
  [134,190,-.033,2,0,"M17 61L254 49L298 70L230 143L193 205L142 227L108 200L70 224L19 226Z"],
  [353,365,.053,1,2,"M350 319L427 335L451 354L470 390L460 470L255 489L260 452L368 434L382 407L347 379Z"]
 ],
 [
  [775,244,.107,6,1,"M688 125L699 9L858 15L842 90L811 160L783 209L739 228L719 219L690 170Z"],
  [810,235,.09,4,1,"M772 208L814 150L837 103L974 59L1021 116V294L954 257L905 225L843 248L807 249L774 239Z"],
  [855,279,-.083,5,1,"M820 263L862 243L917 227L954 252L1018 258V444L859 464L821 414L806 348L833 304Z"]
 ],
 [
  [1137,299,.081,4,0,"M1025 208L1097 216L1146 249L1160 297L1139 364L1154 414L1095 459H1026Z"],
  [1413,272,-.057,3,1,"M1354 180L1445 177L1526 249L1533 464H1313L1343 376L1370 337L1357 266Z"],
  [1474,157,.14,1,1,"M1454 151L1491 154L1510 227L1452 245Z"]
 ],
 [
  [183,755,.064,7,0,"M7 513H439V805L302 829L235 824L214 811L170 798L112 807L113 786L32 787Z"],
  [355,929,-.031,1,1,"M264 819L326 773H492V947L435 901L376 886L289 876Z"]
 ],
 [
  [637,676,-.073,3,0,"M624 588L667 580L679 607L663 678L612 737L571 825L559 886L543 903L523 761L594 644Z"],
  [792,656,.081,4,0,"M777 628L818 566L805 517H1009V895L962 930L918 789L899 730L850 705L784 679Z"],
  [724,722,.048,2,1,"M741 735L782 778L871 847L879 1021L785 1021L705 922L652 829L725 766Z"]
 ],
 [
  [1337,690,.086,3,1,"M1250 516H1536V932L1496 901L1458 831L1414 762L1384 758L1353 741L1308 749L1314 688L1351 636L1336 582L1267 566Z"],
  [1175,704,.06,3,0,"M1035 530L1300 517L1324 625L1258 670L1202 722L1154 727L1112 701L1033 736Z"],
  [1418,871,-.07,2,2,"M1402 820L1490 810L1528 876H1536V1017H1312V956L1416 939L1446 906Z"]
 ]
];
const ranges=new WeakMap();
function plate(w){
 const node=document.createElement("canvas");node.width=w;node.height=512;return node;
}
function partOf(img,x,y,w){
 const layer=plate(w),c=layer.getContext("2d");
 c.drawImage(img,x,y,w,512,0,0,w,512);
 return layer;
}
export function poseAtlas(img,id){
 if(!img||img.width!==1536||typeof Path2D==="undefined"||!globalThis.document)return null;
 if(!ranges.has(img))ranges.set(img,[]);
 const cache=ranges.get(img);
 if(cache[id])return cache[id];
 const [x,y,w]=cells[id],base=partOf(img,x,y,w),c=base.getContext("2d");
 const parts=[];
 c.translate(-x,-y);
 for(const [px,py,turn,slide,seal,shape] of offsets[id]){
  const layer=partOf(base,0,0,w),g=layer.getContext("2d"),path=new Path2D(shape);
  g.translate(-x,-y);
  g.globalCompositeOperation="destination-in";g.fill(path);
  c.globalCompositeOperation="destination-out";c.fill(path);
  // Retain a strip of paint below the pivot. Never stretch a cut edge.
  c.save();c.globalCompositeOperation="source-over";c.lineWidth=21;c.strokeStyle=c.createPattern(img,"no-repeat");c.stroke(path);c.restore();
  parts.push({layer,x:px-x,y:py-y,turn,slide,seal});
 }
 return cache[id]={base,w,parts};
}
const eyes=[
 [57,150,73,183],[607,145,578,292],[1165,139,1253,212],[173,588,153,777],[723,618,584,600],[1086,641,1187,768]
];
export function puppet(c,q,w,offsetY){
 const a=q.artwork.rig,t=q.t;
 if(!a)return false;
 c.save();c.translate(-w/2,-w*512/a.w+offsetY);c.scale(w/a.w,w/a.w);
 c.drawImage(a.base,0,0);
 const amp=q.down?.23:q.api.lite?.37:1;
 const breathe=q.cue?1-q.timer/q.lead:0;
 for(let i=0;i<a.parts.length;i++){
  const p=a.parts[i],hurt=!q.limbs[p.seal]?.hp;
  const beat=amp*((hurt?.32:.86)*sin((q.id===4?4.46:2.61)*t+q.id+i*2.1)+.32*breathe-.71*q.clash/.35);
  c.save();c.translate(p.x,p.y+p.slide*beat);c.rotate(min(.102,p.turn*beat));
  c.drawImage(p.layer,-p.x,-p.y);c.restore();
 }
 c.restore();return true;
}
export function gleamSpot(c,q,w,draw){
 const [x,y,width]=cells[q.id],iris=eyes[q.id],r=w/width;
 const u=q.cue?1-q.timer/q.lead:.22+.16*sin(q.t*2);
 if(q.down||q.flash)return;
 draw(c,[2,3,0,2,1,3][q.id],(iris[0]-x-width/2)*r,(iris[1]-y-512)*r,21+20*u,.33+.41*u);
 draw(c,[2,3,0,2,1,3][q.id],(iris[2]-x-width/2)*r,(iris[3]-y-512)*r,42+48*u,.29+.43*u);
}
