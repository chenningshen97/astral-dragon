import {weatherAt} from "./weather.js";
import {snap211,dist211} from "./roads211.js";
import {grantMaterial} from "./dragon.js";
import {omensTales} from "./omensTales232.js";
import {paintOmen,paintPortrait,paintFarewell} from "./omensArt232.js";

// The paintings are in chart space. Keep the anchors on the walkable route so
// all 24 stories (including cloud routes) can be followed without a mount.
function site(name,x,y,bg,layer=0){
 const q=snap211(layer,x,y);
 return {name,x:q.x,y:q.y,layer,bg};
}
export const omenPlaces={
 fir:site("北坡松径",619,273,"frostVale"),valley:site("风车山口",613,394,"jadeThicket"),
 orchard:site("果树篱",508,396,"grove"),mill:site("磨坊石道",460,490,"village"),
 ramp:site("驿站南坡",1009,502,"palace"),bath:site("温泉上游",1207,639,"jadeThicket"),
 dock:site("花火渡",1139,733,"bay"),bridge:site("庭院藤桥",719,743,"grove"),
 west:site("牧场北径",367,751,"grove"),rose:site("玫瑰溪",944,765,"jadeThicket"),
 river:site("牧场河岸",440,842,"bay"),east:site("长街河堤",1258,844,"village"),
 meadow:site("花园西坡",830,852,"grove"),lane:site("橡树小径",631,911,"village"),
 ridge:site("雪原天桥",532,242,"realm3",1),spire:site("帝国云道",1080,272,"realm5",1),
 bell:site("圣林钟台",817,300,"realm4",1),surf:site("镜月崖",1389,394,"realm2",1),
 trunk:site("神树云梯",708,431,"realm4",1),willow:site("樱岛栈道",145,436,"realm1",1),
 birch:site("铃都北桥",690,512,"realm0",1),bend:site("鸟居弯",165,521,"realm1",1)
};
const gifts={
 gold:["金币 +68","coins",68],ore:["星矿 +5","ore",5],blooms:["铃光花 +6","flowers",6],
 stars:["星辉结晶 ×2","starlight",2],scale:["月华龙鳞 ×1","moonscale",1]
};
export const omenReach=30;
const inBook=new Map(omensTales.map(t=>[t.key,t]));
export function omensState(raw){
 const book={};
 for(const tale of omensTales){
  const n=raw?.book?.[tale.key],max=tale.choices[0].to?4:2;
  if(Number.isInteger(n)&&n>0&&n<=max)book[tale.key]=n;
 }
 const q=raw?.active,t=inBook.get(q?.key);
 let active=null;
 if(t&&!book[t.key]&&t.places.includes(q.site)){
  const fork=(q.fork===1||q.fork===2)&&t.choices[q.fork-1].to?q.fork:0;
  active={key:t.key,site:q.site,fork};
 }
 return {book,active};
}

// Roll without replacement. Weather is a bias, never a lock. A lead remains
// through travel, watch changes and reloads, including its branch destination.
function roll(s,d,p,random){
 const sky=weatherAt(s),last=weatherAt(s,19).weather;
 const shower=(last==="rain"||last==="storm")&&sky.weather!=="rain"&&sky.weather!=="storm";
 let total=0,pick=null;
 for(const t of omensTales){
  if(d.book[t.key])continue;
  let weight=1+(t.sky.includes(sky.phase)?2:0)+(t.sky.includes(sky.weather)?3:0);
  if(t.key==="rainbow"&&shower)weight+=18;
  for(const name of t.places){
   const site=omenPlaces[name],local=site.layer===p.layer,range=dist211(p,site);
   if(local&&range<omenReach*2+4)continue;
   const chance=weight*(local?range<340?5:2:.5)/t.places.length;
   total+=chance;
   if(random()*total<chance)pick={key:t.key,site:name,fork:0};
  }
 }
 return pick;
}
function memory(t,n){
 if(!t.choices[0].to)return t.choices[n-1];
 return t.choices[Math.floor((n-1)/2)].choices[(n-1)%2];
}
function grant(s,reward){
 const [text,id,n]=gifts[reward];
 if(id==="starlight"||id==="moonscale")grantMaterial(s,id,n);
 else s[id]=Math.min(1e14,(s[id]||0)+n);
 return text;
}
function destination(q){
 const t=inBook.get(q.key),branch=q.fork?t.choices[q.fork-1]:null;
 const place=omenPlaces[branch?.to||q.site],{x,y,layer,bg}=place;
 const hint=(branch?"续篇 · ":"")+place.name+"　靠近后按 F 调查";
 return {id:"omen",key:t.key,name:t.name+(branch?" · 续":""),x,y,layer,bg,lx:x,ly:y-34,
  where:place.name,tag:"逐风奇遇",about:hint,hint,fork:q.fork};
}
export class Omens232{
 constructor(w,random=Math.random){
  this.w=w;this.random=random;
  const v=w.s.veil232??={};
  this.data=v.omens=omensState(v.omens);
  this.fade=0;this.proximity=0;
  this.refresh();
 }
 refresh(){
  const d=this.data;
  if(!d.active)d.active=roll(this.w.s,d,this.w.p,this.random);
  this.pin=d.active?destination(d.active):null;
  this.w.nextMini=0;
 }
 step(dt){
  this.fade=Math.max(0,this.fade-dt);
  this.proximity+=((this.near()?1:0)-this.proximity)*(1-Math.exp(-8*dt));
 }
 point(){return this.pin;}
 near(){
  const p=this.w.p,o=this.pin;
  return o&&o.layer===p.layer&&dist211(p,o)<=omenReach?o:null;
 }
 prompt(){
  const o=this.near();
  if(!o)return null;
  const tale=inBook.get(o.key),page=o.fork?tale.choices[o.fork-1]:tale;
  return {title:o.name,where:o.where,text:page.text,choices:page.choices.map(q=>({
   label:q.label+"　·　"+(q.to?"前往"+omenPlaces[q.to].name:gifts[q.reward][0])
  }))};
 }
 choose(index){
  const o=this.near(),d=this.data,q=d.active;
  if(!o||!q||q.key!==o.key||q.fork!==o.fork||d.book[o.key]||this.w.s.veil232.omens!==d)return "先到路旁找找那道星光。";
  if(index!==0&&index!==1)return "请选择一条路。";
  const t=inBook.get(q.key),page=q.fork?t.choices[q.fork-1]:t;
  const next=page.choices[index];
  let text;
  if(next.to){
   q.fork=index+1;
   text=next.label+"。下一站 · "+omenPlaces[next.to].name;
  }else{
   d.book[t.key]=1+index+(q.fork===2?2:0);
   d.active=null;
   text=next.text+"　"+grant(this.w.s,next.reward);
   if(Object.keys(d.book).length===omensTales.length){
    grantMaterial(this.w.s,"soulcore",1);text+="　全篇收录 · 龙魂核心 ×1";
   }
  }
  this.previous=o;this.fade=.85;this.proximity=0;
  this.refresh();this.w.save?.();
  return text;
 }
 summary(){return "逐风奇遇 "+Object.keys(this.data.book).length+"/"+omensTales.length;}
 records(){
  return omensTales.map(t=>{
   const n=this.data.book[t.key],pin=this.pin;
   let text;
   if(n){
    const result=memory(t,n);
    text=(t.choices[0].to?t.choices[Math.floor((n-1)/2)].label+" · ":"")+result.label+"。"+result.text;
   }else if(pin?.key===t.key){
    text=(pin.fork?t.choices[pin.fork-1].label+" · 续篇":"寻访中")+" · "+pin.where;
   }else text="尚未遇见 · "+omenPlaces[t.places[0]].name+"等地";
   return {title:t.name,text,done:!!n};
  });
 }
 paint(c,mini){
  const w=this.w;
  if(this.pin?.layer===w.layer)paintOmen(c,w,this.pin,mini,this.proximity);
  if(!mini&&!w.map&&!w.lite&&this.fade>0&&this.previous.layer===w.layer)
   paintFarewell(c,this.previous,1-this.fade/.85);
 }
 portrait(c){if(this.pin)paintPortrait(c,this.w,this.pin);}
}
