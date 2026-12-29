// Cloud-isle familiars. All joint coordinates are local to 512px cells in
// pets2.webp. Parts are cut on painted contours. Only root anchors overlap.
const {sin,cos,PI,min,max,abs,hypot}=Math;
const colors=["#ffb6ca","#91f7ff","#ffcf82","#f0b4ff","#ffbadb","#92f5ec"];
const glints=[[111,308],[123,299],[153,361],[133,293],[133,295],[140,97]];
const rhythms=[11.8,8.2,8.9,13,10.2,3.8];
const heights=[8,9,15,6,11,7];
const knack=["星矿 +1","冰息","月华","星币 +5","双份采集","乘风"];
const assists=["灵焰","霜息","月愈","背刺","凝星","风涌"];
const flying=i=>i===1||i===5;
// Pivot, action (0 tail, 1 ear/wing, 2 forepaw, 3 hind paw), amplitude,
// contour. The ice dragon opens its near wing across the shoulder. The
// whale has a separate tail beat, fore fin and low propulsive fin.
const pieces=[
 [
  [311,292,0,.078,"M264 276 Q309 234 333 155 L362 80 385 76 371 18 510 13 511 399 432 391 Q372 382 349 352 Q315 298 264 288Z"],
  [120,117,1,.13,"M72 126 L57 68 62 0 163 0 166 74 148 112 Q104 141 72 126Z"],
  [93,386,2,.17,"M63 359 Q92 354 120 395 L92 467 1 468 1 381Z"],
  [354,403,3,.21,"M376 365 L425 403 437 480 371 490 324 450 312 407 Q337 383 376 365Z"]
 ],
 [
  [433,356,0,.21,"M401 362 Q396 338 393 326 L384 229 480 212 510 230 510 348 450 384 Q433 394 420 375Z"],
  [251,265,1,.14,"M227 253 Q280 217 273 183 L278 113 445 89 510 143 502 239 410 228 385 280 345 292 283 284 Q250 264 227 277Z"],
  [97,324,2,.19,"M97 294 Q119 314 105 356 L0 365 0 284 84 284Z"],
  [342,396,3,.23,"M372 390 L391 470 323 479 314 419 Q333 398 355 390Z"]
 ],
 [
  [400,268,0,.19,"M360 259 Q374 212 410 215 L477 214 487 331 433 343 Q412 277 360 259Z"],
  [246,174,1,.16,"M232 157 L290 92 325 63 510 62 510 206 375 206 367 231 332 232 312 202 249 190Z"],
  [213,395,2,.17,"M188 365 Q222 372 250 407 L205 443 129 459 120 411Z"],
  [407,397,3,.20,"M414 387 L441 384 456 451 390 455 381 400Z"]
 ],
 [
  [405,235,0,.165,"M332 211 L353 177 304 145 306 42 453 17 507 88 507 222 456 282 420 274 Q409 219 332 211Z"],
  [117,96,1,.18,"M67 98 L69 9 132 3 170 101 Q116 88 73 125Z"],
  [111,389,2,.20,"M77 357 Q128 357 143 392 L128 425 115 481 29 484 24 414Z"],
  [427,321,3,.24,"M443 277 L495 305 492 386 435 380 405 341 Q421 305 443 277Z"]
 ],
 [
  [369,232,0,.16,"M340 198 L384 132 450 144 460 255 390 280 368 262Z"],
  [226,152,1,.12,"M210 133 L250 110 297 109 299 169 263 220 209 179Z"],
  [146,372,2,.19,"M110 354 Q155 342 182 380 L135 462 108 506 41 509 72 445 91 388Z"],
  [378,369,3,.19,"M397 328 L473 486 425 500 380 450 347 367 Q355 330 397 328Z"]
 ],
 [
  [441,148,0,.15,"M410 139 L271 135 231 94 232 4 510 4 510 136 470 170 437 151Z"],
  [289,286,1,.084,"M260 279 Q293 277 303 250 Q337 176 454 188 L511 185 511 250 469 231 Q405 363 267 297Z"],
  [249,350,2,.21,"M258 337 L340 353 436 408 488 428 474 504 318 490 245 425 220 372Z"]
 ]
];
// Keep painted underlaps at the shoulders, ears and hips. These holes
// are slightly shallower than the lifted pieces, like overlapping cels.
const openings=[
 [
  "M337 284 L397 60 512 40 512 409 406 400 364 357Z",
  "M69 95 L57 68 62 0 163 0 160 76 149 90Z",
  "M56 372 L107 407 89 479 0 473 0 394Z",
  "M388 394 L445 473 368 494 331 434Z"
 ],
 [
  "M413 332 L383 246 456 205 510 233 511 347 459 365Z",
  "M290 260 L293 176 273 145 421 89 506 134 497 235 403 228 371 273 330 277Z",
  "M74 279 L74 360 0 370 0 288Z",
  "M375 403 L396 481 326 477 326 425Z"
 ],
 [
  "M375 247 L392 201 468 215 495 321 462 330 410 287Z",
  "M274 145 L315 71 510 61 511 208 378 206 365 235 333 234 309 196 282 191Z",
  "M177 387 L232 411 203 447 120 456 118 410Z",
  "M414 401 L453 403 469 462 391 460 391 413Z"
 ],
 [
  "M311 203 L297 38 457 17 511 93 511 228 460 278 429 263 392 211Z",
  "M59 87 L87 1 137 3 164 76 125 88Z",
  "M80 388 L125 411 117 495 21 488 19 417Z",
  "M458 301 L507 317 488 386 445 379 421 351Z"
 ],
 [
  "M374 192 L406 132 463 154 469 258 408 284 375 250Z",
  "M262 119 L310 108 298 170 259 195 245 170Z",
  "M99 377 L165 399 121 511 41 511 69 447Z",
  "M410 365 L483 474 426 511 388 454 363 392Z"
 ],
 [
  "M406 130 L267 130 233 93 234 4 511 3 511 116 463 130Z",
  "M464 188 L510 188 511 250 474 239 478 209Z",
  "M315 352 Q412 381 469 431 L492 510 300 509 247 399Z"
 ]
];
const masks=[];
function joints(i){
 if(masks[i])return masks[i];
 const body=new Path2D();body.rect(0,0,512,512);
 const layers=pieces[i].map(([x,y,action,amp,path],j)=>{
   const shape=new Path2D(path);body.addPath(new Path2D(openings[i][j]));
   return {x,y,action,amp,shape};
 });
 return masks[i]={body,layers};
}
if(typeof Path2D!=="undefined")for(let i=0;i<6;i++)joints(i);

export function cloudProc(g,combat=false,n=0){
 const u=g.visit2,i=g.s.sky.pet;
 if(!u||i<0||u.cloudLife>0)return;
 u.cloudLife=1.02;u.cloudSkill=i;
 u.cloudLabel=combat?assists[i]:i===2&&n>0?"生命 +"+n:knack[i];
}
export function paceCloud(u,p,i,dt){
 if(i<0){u.cloudId=-1;u.cloudLife=0;return;}
 const face=p.face||1,fly=flying(i);
 // The guardian occupies the player's forward shoulder. Approach from the
 // high outside lane, passing over Lumi's head during direction changes.
 const side=face;
 const x=p.x+side*(153+sin(u.time*1.73+i)*10);
 const y=p.y-(fly?110:91)-min(68,p.flyHeight||0);
 if(u.cloudId!==i){
  u.cloudId=i;u.u=x;u.v=y;u.cloudStep=0;u.cloudEnergy=0;
  u.cloudFace=side;u.cloudLife=0;
 }
 u.cloudLife=max(0,(u.cloudLife||0)-dt);
 const old=u.u,oldY=u.v;
 const pace=1-Math.exp(-dt*(fly?6:7.8));
 u.u+=(x-u.u)*pace;
 u.v+=(y-u.v)*pace;
 if(hypot(u.u-x,u.v-y)>470){u.u=x;u.v=y;}
 const speed=hypot(u.u-old,u.v-oldY)/max(.0001,dt);
 const power=min(1,max(0,(speed-24)/135));
 u.cloudEnergy+=(power-u.cloudEnergy)*(1-Math.exp(-13*dt));
 u.cloudStep+=dt*rhythms[i]*((fly?.52:.16)+u.cloudEnergy*(fly?.7:.94));
 if(abs(x-u.u)>32)u.cloudFace=x<u.u?1:-1;
 else if(speed<24)u.cloudFace=side;
 // Smooth the turn about the vertical axis; never disappear edge-on.
 u.cloudTurn=(u.cloudTurn??side)+(u.cloudFace-(u.cloudTurn??side))*(1-Math.exp(-dt*19));
}
export function cloudPose(i,t,q,power,signal,lite,out){
 const fly=flying(i),phase=q+i*.91;
 const curious=max(0,cos(t*1.23+i*3.7))**7;
 const active=max(0,min(1,signal));
 const push=sin(active*PI);
 const spring=fly?.5+.5*sin(q):max(0,sin(q));
 out.lift=heights[i]*spring*(fly?.85:power)+push*(i===2?17:9)+(i===2?6:2)*curious;
 out.roll=.026*sin(t*2.36+i)+power*.04*cos(phase)-push*.085+(i===4?.105:.045)*curious;
 out.stretch=1+.016*sin(t*3+i)+.035*power*sin(q)-.03*push;
 out.tail=sin(t*(i===5?3.4:4.3)+i)*.55+.33*power*cos(phase)+push*.37;
 out.ear=fly?sin(q*1.44+i):curious*sin(t*18)*.78+.35*cos(phase);
 out.foot=power*sin(q+.42)+.36*push+.12*curious;
 out.hind=power*cos(q+.73)-.38*push+.15*sin(t*3+i);
 if(lite){
  out.lift*=.48;out.roll*=.5;out.tail*=.45;out.ear*=.6;out.foot*=.64;out.hind*=.64;
 }
 return out;
}
const pose={};
function cell(c,img,i){
 const w=img.width/3,h=img.height/2;
 c.drawImage(img,(i%3)*w+1,Math.floor(i/3)*h+1,w-2,h-2,1,1,510,510);
}
function glint(c,x,y,r,col){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.68,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.68,y);c.quadraticCurveTo(x,y,x,y-r);
 c.fillStyle=col;c.fill();
}
export function paintCloudPet(c,img,i,x,y,h,t,face=1,q=t*4,power=0,signal=0,lite=false){
 if(!(img?.width&&img.height)||!pieces[i])return;
 const z=cloudPose(i,t,q,power,signal,lite,pose);
 c.save();
 c.translate(x,y-z.lift-h*.49);c.rotate(z.roll);
 c.scale(face*h/(512*z.stretch),z.stretch*h/512);
 c.translate(-256,-260);
 if(typeof Path2D==="undefined")cell(c,img,i);
 else{
  const r=joints(i);
  c.save();c.clip(r.body,"evenodd");cell(c,img,i);c.restore();
  for(let j=0;j<r.layers.length;j++){
   const a=r.layers[j],n=a.action;
   const swing=n===0?z.tail:n===1?z.ear:n===2?z.foot:z.hind;
   c.save();c.translate(a.x,a.y);c.rotate(a.amp*swing);
   // Root the animated limb under a few pixels of the torso.
   c.scale(1.018,n===1&&i===1?.88+.13*swing:1.015);
   c.translate(-a.x,-a.y);
   c.clip(a.shape);cell(c,img,i);c.restore();
  }
 }
 if(!lite)glint(c,glints[i][0],glints[i][1],5+14*max(0,sin(t*3+i))**4,"#fffce2");
 c.restore();
}
export function cloudEscort(v,g,img,t){
 const u=g.visit2,i=g.s.sky.pet,p=g.p;
 if(i<0||u.cloudId!==i)return;
 const lite=v.vfx?.lite||v.preset?.id==="low";
 const h=64+min(8,g.s.sky.tame[i]);
 const x=u.u,y=u.v-max(0,1-abs(x-p.x)/128)*95;
 const life=u.cloudSkill===i?u.cloudLife:0;
 const active=life>0||i===5&&p.flying;
 const shadow=flying(i)?4:6;
 const turn=u.cloudTurn;
 const face=(turn<0?-1:1)*(.6+.4*abs(turn));
 v.circle(x,y,h*.25,"#38204736","",0,shadow);
 paintCloudPet(v.c,img,i,x,y,h,t,face,u.cloudStep,u.cloudEnergy,life,lite);
 if(!active)return;
 const c=v.c,hue=colors[i],f=max(0,1-life);
 c.save();
 c.globalAlpha*=life>0?min(1,life*3):.7;
 c.translate(x,y-h*.42);
 c.strokeStyle=hue;c.lineWidth=1.6;
 c.beginPath();c.ellipse(0,0,h*.54,h*.22,-.32,t*2,t*2+4.9);c.stroke();
 if(!lite){
  for(let j=0;j<7;j++){
   const a=t*3+j*2.4,r=h*(.38+.22*abs(sin(t+j)));
   glint(c,r*cos(a),r*.68*sin(a),3+2*sin(t*7+j),j%2?hue:"#fff6d6");
  }
 }
 c.restore();
 if(life>0)v.text(u.cloudLabel,x,y-h-10-12*f,14,hue);
}
