import {drawAnimal} from "./spiritArt217.js";
const {sin,cos,min,max,PI}=Math;
const start=[456,452,450,448,448,399],spine=[253,252,251,246,237,252];
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};
const at=(t,a,b)=>ease((t-a)/(b-a));
const hands=[];
export function bakeTender(assets){
 // Forearms occlude the body but never cover a pet's eyes. The top half
 // of the other hand stays behind the lifted animal.
 for(const [i,path] of [[1,"M382 306Q438 298 462 332L447 359L394 358Z"],[3,"M269 334L312 310L345 360L403 390L385 426L315 404Z"],[4,"M245 281L267 270L288 279L294 255L318 264L305 305L273 326L239 313Z"]]){
  const el=document.createElement("canvas");el.width=el.height=512;
  const c=el.getContext("2d");
  c.clip(new Path2D(path));c.drawImage(assets.tender218,512*(i%3),i>2?512:0,512,512,0,0,512,512);
  hands[i]=el;
 }
}
export function drawCare(c,assets,id,tier,x,y,height,face,mode,time,lite,gear=0){
 if(!assets?.tender218)return;
 const t=min(3,max(time,0)),hug=mode==="hug",nap=mode==="rest",feeding=mode==="feed";
 const reach=at(t,.14,.52)*(1-at(t,2.62,2.98));
 const carry=hug?at(t,.56,1.03)*(1-at(t,2.2,2.65)):0;
 const frame=nap?5:reach<.36?0:hug?(carry>.55?4:3):feeding?2:1;
 const a=lite?0:sin(4*t),touch=feeding?0:sin(t*8)*reach;
 const w=hug?163:nap?193:feeding?201:163;
 // Display a cub for a lift. Its full-grown combat form is unchanged.
 const shape=hug?0:tier;
 const settle=lite?0:sin(PI*at(t,.14,.75))*.017-carry*.009;
 c.save();c.translate(x,y);c.scale(face*height/420,height/420);
 c.fillStyle="#150f343f";c.beginPath();c.ellipse(nap?0:-48,0,nap?213:164,24,0,0,2*PI);c.fill();
 const shift=nap?52:-89,lean=nap?.005*a:lite?0:.04*(reach-carry)+.013*touch;
 const px=nap?-118:161-(hug?129*carry:feeding?5:19)*reach;
 const heightFix=id===3?21:id===1?13:0;
 const py=nap?53:hug?8-111*carry+a*3:feeding?13+9*touch-heightFix:27+5*touch-heightFix;
 if(feeding&&!lite&&t>.52&&t<1.67){
   const progress=at(t,.52,1.67);
   c.save();c.globalAlpha*=sin(PI*progress);
   for(let k=0;k<6;k++){
     c.beginPath();c.fillStyle=k%2?"#ffdb93":"#fffada";
     c.ellipse(104+26*progress+sin(k*5)*progress*24,-192+progress*101+cos(k*5)*19,3,7,k+progress*4,0,PI*2);c.fill();
   }
   c.restore();
 }
 c.save();c.translate(shift,0);c.rotate(lean);c.scale(1+settle,1+.009*a-settle);
 c.drawImage(assets.tender218,(frame%3)*512,frame>=3?512:0,512,512,-spine[frame],-start[frame],512,512);
 c.restore();
 drawAnimal(c,id,shape,px,py,w,-1,t,lite,0,0,nap?"nap":reach>.25?"stroke":"alert",-1,!nap&&carry<.25,gear);
 if(hands[frame]){
   c.save();c.translate(shift,0);c.rotate(lean);c.scale(1+settle,1+.009*a-settle);
   c.drawImage(hands[frame],-spine[frame],-start[frame]);c.restore();
 }
 if(!lite&&!nap&&t>.6){
  c.fillStyle="#ff91af";c.strokeStyle="#fff6d6";c.lineWidth=2;
  for(let k=0;k<3;k++){
    const j=(t-.62-.33*k)/1.45;
    if(j<0||j>1)continue;
    c.save();c.translate(123+22*sin(j*5+k),-212-j*155);
    c.globalAlpha*=sin(j*PI);c.rotate(.25*cos(k+2*j));
    c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-30,-8,-5,-23,0,-10);
    c.bezierCurveTo(5,-23,30,-8,0,11);c.fill();c.stroke();c.restore();
  }
 }
 c.restore();
}
