import {cubSkin} from "./spirits217.js";
import {paintCub} from "./nianArt.js";
import {stageOf} from "./nian.js";
import {PAIR_RADIUS} from "./bond.js";

// Four silk ramps. Preserve seams, specular highlights, skin and the warm
// vermilion of the Nian; masks use illustrated garment and brooch boundaries.
const ramps=[null,
  [95,18,75,222,72,127,255,192,194],[22,29,88,69,105,187,156,227,255],
  [73,6,37,194,18,43,255,110,65],[1,37,58,9,117,121,98,231,203]];
export function tintCloth(data,i,style,strength=1){
  const r=data[i],g=data[i+1],b=data[i+2],p=ramps[style];
  if(!p||data[i+3]<15||b<r-3||b<g||b<47)return;
  const y=(r+2*g+b)*.25;
  if(y<33||y>=252)return;
  const j=y>174?3:0,t=j?Math.min(1,(y-174)/60):Math.max(0,(y-38)/136);
  const k=strength*Math.min(1,(252-y)/28);
  for(let n=0;n<3;n++)data[i+n]+=(p[j+n]+(p[j+n+3]-p[j+n])*t-data[i+n])*k;
}


const {cos,sin,min,max,PI}=Math;
const TAU=2*PI;
// sx sy w h, spine X and floor Y, garment mask, brooch and wing anchors.
// Frames are optically registered rather than simply cutting the atlas at 512 px.
const together=[
 [0,0,522,478,218,446,"M230 248L280 246L295 270L265 303L341 323L253 361L172 431L37 391L133 327Z",182,150,115,258],
 [524,0,504,478,731,447,"M241 246L292 258L326 327L362 371L253 370L188 407L82 395L149 324Z",175,145,86,264],
 [1030,0,506,478,1241,444,"M222 240L251 248L289 305L368 346L237 392L142 407L60 380L145 331Z",167,149,92,259],
 [0,481,510,543,212,978,"M162 266L269 263L280 295L248 318L281 357L216 397L64 370L155 319Z",138,150,383,286],
 [511,481,510,543,736,952,"M222 284L263 297L285 381L190 440L97 417L150 357Z",148,191,348,263],
 [1024,481,512,543,1232,977,"M204 262L254 256L288 272L265 320L369 369L312 403L73 404L129 341Z",108,151,68,295]
];
const saddle=[
 [0,0,492,458,245,433,"M216 185L268 184L296 218L265 259L174 275L137 253L181 212Z",202,112,155,132],
 [494,0,536,458,770,408,"M229 180L277 174L314 209L280 252L137 275L173 216Z",209,109,177,130],
 [1030,0,506,458,1279,427,"M218 188L277 183L295 229L266 260L125 261L158 216Z",210,120,167,144],
 [0,461,505,563,252,970,"M183 174L285 174L350 265L325 303L137 308L149 244Z",182,118,328,165],
 [516,461,472,563,755,953,"M148 239L299 231L327 281L146 282Z",0,0,297,150],
 [1009,461,527,563,1242,954,"M227 193L272 200L310 218L282 281L137 337L167 268Z",189,126,152,175]
];
function shade(art,source,sheet,o){
  const cv=art||document.createElement("canvas");
  cv.width=source.width;cv.height=source.height;
  const c=cv.getContext("2d",{willReadFrequently:true});
  c.drawImage(source,0,0);
  const W=cv.width,H=cv.height;
  const raw=c.getImageData(0,0,W,H),data=raw.data;
  // Reject the faint translucent export matte without losing the dark contour.
  const low=sheet===saddle?164:35,range=sheet===saddle?67:148;
  for(let i=3;i<data.length;i+=4)data[i]=(data[i]-low)*255/range;
  if(o.dress||o.hair||o.wings){
    c.clearRect(0,0,W,H);
    for(const [x,y,,, , ,path,hx,hy,wx,wy] of sheet){
      c.save();c.translate(x,y);
      c.fillStyle="#f00";if(o.dress)c.fill(new Path2D(path));
      if(o.hair&&hx){c.fillStyle="#0f0";c.beginPath();c.ellipse(hx,hy,sheet===saddle?22:29,25,0,0,TAU);c.fill();}
      if(o.wings){
        c.fillStyle="#00f";c.beginPath();
        if(sheet===together&&x<1024&&y)c.ellipse(wx,wy,92,36,.58,0,TAU);
        else c.ellipse(wx,wy,42,18,-.2,0,TAU);
        c.fill();
      }
      c.restore();
    }
    const m=c.getImageData(0,0,W,H).data;
    for(let i=0;i<data.length;i+=4){
      if(!m[i+3])continue;
      const style=m[i]>100?o.dress:m[i+1]>100?o.hair:o.wings;
      tintCloth(data,i,style,m[i+3]/255*(m[i+2]? .72:.95));
    }
  }
  c.putImageData(raw,0,0);
  return cv;
}
export function prepareBond(assets,o){
  if(!assets.saddle?.width||!assets.together?.width)return;
  const sig=o.hair+5*o.dress+25*o.wings;
  if(assets.duetId===sig)return;
  assets.rider=shade(assets.rider,assets.saddle,saddle,o);
  assets.duet=shade(assets.duet,assets.together,together,o);
  assets.duetId=sig;
}
function sprite(c,img,row,idx,x,y,size,dir,tilt){
  const [sx,sy,w,h,cx,fy]=row[idx];
  c.save();
  c.translate(x,y);c.rotate(tilt);c.scale(size*dir/512,size/512);
  c.drawImage(img,sx,sy,w,h,sx-cx,sy-fy,w,h);
  c.restore();
}
function contact(c,x,y,w,h){
  c.fillStyle="#33163248";c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function jewel(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.76,y);
  c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.76,y);
  c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function heart(c,x,y,u){
  c.save();c.translate(x,y);c.scale(u,u);
  c.beginPath();c.moveTo(0,1);
  c.bezierCurveTo(-2,-.32,-.68,-1.45,0,-.55);
  c.bezierCurveTo(.68,-1.45,2,-.32,0,1);
  c.fillStyle="#fc6b72";c.fill();c.lineWidth=.12;c.strokeStyle="#fff1c9";c.stroke();
  c.fillStyle="#ffe8d5";jewel(c,-.48,-.37,.22);c.restore();
}
export function duoFrame(kind,t){
  if(kind==="cover")return t<.82||t>7.84?3:4;
  if(kind==="lift")return t<.48?1:t<2.02?5:2;
  return t<.58?0:t<1.42?1:t<3.57?2:1;
}
export function drawDuet(c,assets,kind,t,x,y,size,dir,lite){
  const idx=duoFrame(kind,t),u=size/512;
  const sway=lite?0:sin(t*3.6);
  // Little anticipation before the lift, a gentle settle after each
  // contact. Keep the contact point planted as the weight shifts.
  const reach=kind==="lift"?.48:kind==="cover"?.82:1.42;
  const baseTime=kind==="lift"?2.02:1.42;
  const anticipate=sin(PI*min(1,max(0,(t-reach+.32)/.32)));
  const catchUp=sin(PI*min(1,max(0,(t-baseTime)/.42)));
  const up=lite?0:idx===5?sin(min(1,(t-.48)/.6)*PI)*25:idx===2?catchUp*7:0;
  const lean=lite?0:.045*anticipate-(idx===2?.029*catchUp:0);
  contact(c,x+dir*24*u,y+2*u,164*u,22*u);
  sprite(c,assets.duet||assets.together,together,idx,x,y-u*(up+sway*2),size,dir,dir*(sway*.012+lean));
  if(lite||kind==="cover")return;
  const start=kind==="lift"?.5:.68;
  for(let j=0;j<3;j++){
    const v=(t-start-j*.37)/1.43;
    if(v<=0||v>=1)continue;
    const px=x+dir*(185+33*sin(5*v+j*4))*u,py=y-(201+182*v)*u;
    heart(c,px,py,sin(PI*v)*u*23);
  }
}
export function mountFrame(p){
  const b=p.buddy;
  if(b.alt>.18||b.ride<.36||p.ars?.skill.weapon===4&&p.ars.skill.life>.25)return 5;
  if(Math.abs(p.dir.y)>.84)return p.dir.y>0?3:4;
  if(b.pace<.1)return 0;
  return b.step<.11||b.step>=.89?2:b.step<.23||b.step>.75?0:1;
}
export function drawRide(c,assets,p,t,lite){
  const b=p.buddy,idx=mountFrame(p);
  const rush=p.ars?.skill;
  const stride=b.step*TAU,launch=Math.max(sin(min(1,b.ride/.36)*PI),
    rush?.weapon===4&&rush.life>0?sin(min(1,rush.age/.34)*PI):0);
  // A forward stride transfers weight from paw to paw. Do not mirror
  // the tail, brooch and hair every half stride.
  const straight=idx===3||idx===4;
  const dir=straight?1:p.face;
  const lift=lite?0:launch*19+b.pace*(straight?3.9*(1-cos(2*stride)):(1-cos(stride))*4.3);
  const sway=straight&&!lite?sin(stride)*b.pace:0;
  const roll=lite?0:(straight?sway*.032:sin(stride)*b.pace*.039*dir)+sin(t*2.7)*.009;
  const altitude=(b.alt||0)*(48+(lite?0:sin(4*t)*5));
  const x=p.x,y=p.y-altitude;
  contact(c,x,p.y,55-lift*.7-altitude*.32,14-lift*.24-altitude*.10);
  if(altitude>5&&!lite){
    c.save();c.globalCompositeOperation="lighter";
    for(let i=0;i<5;i++){
      const u=(i*.2+t*.98)%1;c.globalAlpha=sin(PI*u)*b.alt*.85;
      c.strokeStyle=i%2?"#ffb240":"#ffefbc";c.lineWidth=3.5-2*u;
      c.beginPath();c.moveTo(x+dir*(27-i*17),y-16);
      c.quadraticCurveTo(x-dir*65,y-18+u*37,x-dir*(87+50*u),y-21+u*21-i*6);
      c.stroke();
    }
    c.restore();
  }
  // Register the hooves to the same stride, letting the straightened
  // forelegs carry the rider into the rising half of the gallop.
  const base=idx===3||idx===4?160:idx===5?177:184;
  sprite(c,assets.rider||assets.saddle,saddle,idx,x+sway*1.2,y-lift,base,dir,roll);
  if(lite||b.pace<.22)return;
  c.save();c.globalCompositeOperation="lighter";c.fillStyle="#ffe286";
  for(let j=0;j<10;j++){
    const f=(t*1.45+j*.413)%1;
    c.globalAlpha=sin(PI*f)*b.pace*.85;
    jewel(c,x-p.dir.x*(39+f*62)+sin(j*2)*35,y-p.dir.y*(39+f*62)-f*f*28,4+3*sin(j));
  }
  c.restore();
}

// The two trails are tied to the two simulated hits. No timers or FX emitters
// survive a zone change. At most 20 embers are solved analytically.
function cut(c,x,y,r,angle,color){
  c.save(); c.translate(x,y); c.rotate(angle);c.scale(1,.36);
  c.fillStyle=color;c.beginPath();
  c.moveTo(-r,0);c.bezierCurveTo(-.6*r,-1.2*r,.45*r,-1.1*r,r,0);
  c.bezierCurveTo(.4*r,-.84*r,-.52*r,-.79*r,-r,0);c.fill();
  c.restore();
}
export function paintPair(v,assets,g,lite){
  const c=v.c,q=g.p.buddy.burst,t=q.age;
  const p=g.p,x=q.x,y=q.y-25,sign=x>=q.ox?1:-1;
  const rush=min(1,t/.33),u=rush*rush*(3-2*rush);
  const back=min(1,max(0,(t-.65)/.59)),f=back*back*(3-2*back);
  const bx=q.fromX+(x-q.fromX)*u+(p.x-sign*70-x)*f;
  const by=q.fromY+(y-q.fromY)*u+(p.y+12-y)*f-57*sin(PI*u)-61*sin(PI*f);
  const tier=stageOf(g.s.nian);
  c.save();
  c.globalCompositeOperation="lighter";
  if(t<.67){
    c.globalAlpha=(lite?.45:.74)*min(1,t*7);
    if(!lite)v.glow(bx,by-29,72,"#ffb03ddd");
    c.lineWidth=2;c.strokeStyle="#ffdc84";
    c.beginPath();c.moveTo(q.ox,q.oy-42);c.quadraticCurveTo((q.ox+bx)*.5,min(q.oy,by)-90,bx,by-16);c.stroke();
    cut(c,x,y,117,-sign*.44,"#ffa332");
  }
  if(t>.27){
    const k=min(1,(t-.27)/.39),end=max(0,(t-.64)/.60);
    const r=PAIR_RADIUS*(.38+.62*k);
    c.globalAlpha=(lite?.44:.83)*(1-end);
    c.strokeStyle="#ffd480";c.lineWidth=2.4;
    c.beginPath();c.ellipse(x,y+25,r,.59*r,0,0,TAU);c.stroke();
    for(let j=0;j<8;j++){
      const a=TAU*j/8+t*2;
      c.fillStyle=j%2?"#95fff9":"#ffe0a7";
      jewel(c,x+cos(a)*r,y+25+sin(a)*r*.59,j%2?6:12);
    }
    if(!lite){
      v.glow(x,y,140,"#ffb03ddd");
      cut(c,x,y,173*k,-sign*(.8+t*.48),"#fff3ae");
      cut(c,x,y,152*k,sign*(.7+t*.31),"#91ede2");
      for(let j=0;j<20;j++){
        const a=2.4*j+t*.19,r0=22+(end+.35*k)*(35+(j*47)%95);
        c.fillStyle=j%3?"#ffd262":"#fffff0";
        jewel(c,x+cos(a)*r0,y+sin(a)*r0*.7-end*71,(1-end)*(5+j%6));
      }
    }
  }
  c.restore();
  paintCub(c,assets,tier,t<.33||back>.12?5:1,bx,by,95+tier*7,back>.1?-sign:sign,t,lite,0,cubSkin(g.s));
}
