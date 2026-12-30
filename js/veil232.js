import {FOUR,stageArt} from "./spirits217.js";
import {drawAnimal,spiritGlow} from "./spiritArt217.js";
import {legends,site232,invoke232,need232,awaken232} from "./covenant232.js";
import {secretNames,heirlooms,keys232} from "./hiddenState232.js";
import {Omens232} from "./omens232.js";
import {dist211} from "./roads211.js";
import {paintSeals,offset232} from "./veilArt232.js";

const btn=(action,text,css="")=>'<button type="button" data-action="road:veil:'+action+'" class="'+css+'">'+text+'</button>';
const hubs=["四灵寻迹","逐风奇遇"];
const chapters=["东陆卷","西山卷","南庭卷","北海卷"];
const reward=["转动三座水轮，渡过暗河","沿树桥呼唤三位叶精灵","点亮星灯，挑战守夜星使"];
const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
const here=(p,o)=>!!o&&p.layer===o.layer&&dist211(p,o)<31;
const entry=(v,i)=>!!(v.seals&1<<i);
const awake=(v,i)=>!!(v.evolved&1<<i);
export class Veil232{
 constructor(w){
  this.w=w;this.s=w.s;this.v=w.s.veil232;
  this.omens=new Omens232(w);
  this.root=w.el("veil232");this.mode="";this.i=Math.max(0,w.s.spirits.active);
  this.cast=null;this.vowTime=-9;this.saveLine="";this.canvas=null;
 }
 get busy(){return !!this.mode||!!this.cast;}
 near(){
  const p=this.w.p;
  if(!p.layer)for(let i=0;i<4;i++){
   const a=site232(this.s,i);
   if(here(p,a))return a;
  }
  return this.omens.near();
 }
 useLabel(a){
  if(a.id==="omen")return "倾听 · "+a.name;
  const i=a.beast;
  return !entry(this.v,i)?FOUR[i].name+" · "+legends[i].power:
   need232(this.s,i)?"进入"+secretNames[a.room]:"缔结星契 · "+a.title;
 }
 hit(q){
  const w=this.w;
  if(this.busy)return true;
  if(!w.layer)for(let i=0;i<4;i++){
   const a=site232(this.s,i);
   if(w.map?Math.hypot(a.x-q.x,a.y-8/w.zoom-q.y)<16/w.zoom:Math.hypot(a.x-q.x,a.y-q.y)<20||Math.hypot(a.x+offset232[i]-q.x,a.y-46-q.y)<40){
    this.i=i;this.show("book");return true;
   }
  }
  const o=this.omens.point();
  if(o&&w.layer===o.layer&&(w.map?Math.hypot(q.x-o.x,q.y-o.y)<16/w.zoom:Math.hypot(q.x-o.x-44,q.y-o.y+26)<33||Math.hypot(q.x-o.x,q.y-o.y)<18)){this.show("omens");return true;}
  return false;
 }
 use(a){
  if(!a||this.busy)return;
  const w=this.w;
  w.stop();
  if(a.id==="omen"){this.show("read");return;}
  this.i=a.beast;
  if(!entry(this.v,this.i))return this.show("book");
  if(!need232(this.s,this.i))return this.show("pledge");
  w.enterHidden232(this.i);
 }
 close(){
  this.root.hidden=true;this.mode="";this.canvas=null;
  this.w.blur();this.w.hudKey="";this.w.nextMini=0;
 }
 show(mode="book",line=""){
  this.w.blur();this.mode=mode;this.saveLine=line;
  const el=this.root;
  const om=mode==="omens"||mode==="read"||mode==="result",tab=om?1:0;
  const a=legends[this.i];
  el.hidden=false;
  el.style.setProperty("--land","url('../art/"+keys232[om?2:a.room]+".webp')");
  el.style.setProperty("--element",om?"#f2cb88":FOUR[this.i].color);
  el.innerHTML='<div class="folio232"><div class="binding232"><strong>山海拾遗</strong><nav>'+
   hubs.map((t,i)=>btn(i?"omens":"book",t,i===tab?"picked":"")).join("")+'</nav>'+
   btn("close","返回　Esc")+'</div>'+(om?this.ledger():this.journal())+'</div>';
  this.canvas=el.querySelector("canvas")?.getContext("2d");
  this.paintPage();
 }
 journal(){
  const i=this.i,a=legends[i],point=site232(this.s,i),at=here(this.w.p,point);
  const v=this.v,b=1<<a.room,done=awake(v,i),need=need232(this.s,i),opened=entry(v,i);
  const pet=this.s.spirits.pack[i],f=FOUR[i],line=done?a.outcomes[+(!!(v.choices&1<<i))]:
   this.mode==="pledge"?a.turn:opened?a.seek:a.voice;
  const tabs=legends.map((q,k)=>btn("select:"+k,'<small>'+chapters[k]+'</small><b>'+FOUR[k].name+'</b><span>'+
    (awake(v,k)?"星契已成":!need232(this.s,k)?"可缔约":entry(v,k)?"已开路":q.power)+'</span>',k===i?"picked":"")).join("");
  let act;
  if(this.mode==="pledge"&&!need){
   act=a.paths.map((q,k)=>btn("vow:"+k,q,k?"":"bright")).join("");
  }else{
   act=btn("go",at?(opened?"进入"+secretNames[a.room]:"施展"+a.power):"导航至"+point.name,"bright");
   if(!need)act=btn("pledge","缔结星契", "bright")+act;
   if(opened&&at)act+=btn("again","重演灵术");
  }
  return '<div class="tabs232">'+tabs+'</div><div class="leaf232"><div class="painting232">'+
   '<div class="caption232">'+secretNames[a.room]+'<small>已踏足 '+count(v.opened)+' / 3　·　藏品 '+count(v.relics)+' / 3</small></div>'+
   '<canvas width="800" height="600" aria-label="'+f.name+' · '+f.nick+'"></canvas></div>'+
   '<section><small>'+f.name+'　/　'+f.nick+'　 ·　'+(pet.owned?"灵契 "+pet.xp:"借灵同行")+'</small>'+
   '<h2>'+a.title+'</h2><p class="voice232">'+line+'</p><div class="rule232"></div>'+
   '<i class="charm232" role="img" aria-label="'+a.gift+'" title="'+a.gift+'" style="background-position:'+(i%2)*100+'% '+(i>>1)*100+'%"></i><b>'+(done?"星契 · "+a.gift:need||"旅途已尽，回应它的心愿")+'</b>'+
   '<p>'+(done?"纪念物已挂在小屋。"+a.boon+"。":opened?reward[a.room]+"。"+(v.relics&b?"已收藏":"藏品　")+heirlooms[a.room]+"。":a.hint)+'</p>'+
   '<small>'+(done?"已解锁星契外观及进阶灵技":this.mode==="pledge"?"两种选择都能获得 "+a.gift:"星契奖励　·　"+a.boon)+'</small>'+
   '<div class="act232">'+act+'</div></section></div>';
 }
 ledger(){
  const o=this.omens,p=o.point(),q=this.mode==="read"?o.prompt():null;
  const end=this.mode==="result",next=p?btn("find",o.near()?"倾听故事":"导航至"+p.where,"bright"):"";
  const title=q?.title||(end?"风中的回音":p?.name||"全篇收录");
  const body=q?.text||this.saveLine||(p?(p.fork?"故事还没结束。":"风会随时辰、天气带来新的传闻。")+
    "在"+(p.layer?"云海六境":"铃谷原野")+"的"+p.where+"等你。":"二十四段故事都已写进册中。");
  const buttons=q?q.choices.map((x,k)=>btn("choose:"+k,x.label,k?"":"bright")).join(""):next;
  return '<div class="read232"><div class="scene232">'+(p&&!end?'<canvas width="660" height="360"></canvas>':"")+
   '<section><small>'+o.summary()+'</small><h2>'+title+'</h2><p>'+body+'</p><div class="act232">'+buttons+'</div></section></div>'+
   '<div class="entries232"><small>旅途手记　·　集齐二十四篇可得龙魂核心</small>'+
   o.records().map((item,i)=>'<div class="'+(item.done?"done":"")+'"><b>'+String(1+i).padStart(2,"0")+"　"+item.title+'</b><p>'+item.text+'</p></div>').join("")+'</div></div>';
 }
 paintPage(){
  const c=this.canvas;if(!c)return;
  if(this.mode==="read"||this.mode==="omens")return this.omens.portrait(c);
  const i=this.i,t=this.w.t,v=this.s.spirits.pack[i],lite=this.w.lite;
  c.clearRect(0,0,800,600);
  spiritGlow(c,i,402,356,244);
  const done=awake(this.v,i),age=t-this.vowTime;
  drawAnimal(c,i,v.owned?stageArt(v):1,398,570,455,1,t,lite,0,0,done&&age<1.7?"vow":done?"alert":"",-1,true,v.gear,0,age,null,done);
  if(done&&!lite){
   c.save();c.globalCompositeOperation="lighter";
   const burst=age<1.7?Math.sin(Math.PI*age/1.7):0;
   for(let j=0;j<20;j++){
    const k=(t*.29+.254*j)%1,u=j*2.4+t*.37;
    const x=397+(273+burst*40)*Math.cos(u),y=574-k*453+21*Math.sin(u);
    c.globalAlpha=(.32+.48*burst)*Math.sin(k*Math.PI);
    spiritGlow(c,i,x,y,10+burst*11);
   }
   c.restore();
  }
 }
 click(key){
  if(this.cast)return;
  const [op,n]=key.split(":"),i=this.i,w=this.w;
  switch(op){
   case "close":return this.close();
   case "book":case "omens":return this.show(op);
   case "select":if(legends[n]){this.i=+n;this.show("book");}return;
   case "find":{
    const p=this.omens.point();if(!p)return;
    if(this.omens.near())return this.show("read");
    this.close();return w.navigate(p);
   }
   case "choose":
    if(this.mode==="read"&&this.omens.near())this.show("result",this.omens.choose(+n));
    return;
   case "pledge":if(!need232(this.s,i))this.show("pledge");return;
   case "vow":
    if(this.mode==="pledge"&&awaken232(this.s,i,+n)){
     this.vowTime=w.t;w.save();w.env.sound("evolve");this.show("book");
    }
    return;
   case "go":case "again":{
    const a=site232(this.s,i);
    this.close();
    if(!here(w.p,a))return w.navigate(a);
    if(w.map)w.view(false);
    w.stop();
    if(entry(this.v,i)&&op!=="again")return w.enterHidden232(i);
    w.blur();w.placed=false;w.root.dataset.cast="";this.cast={i,age:0,site:a,duration:w.lite?.46:1.65};
    w.until=0;w.el("msg211").hidden=true;w.env.sound("bellCall");w.use.hidden=true;return;
   }
  }
 }
 key(k){
  if(this.cast)return;
  if(k==="Escape"||k==="KeyH")return this.close();
  if(k==="Tab")return this.show(["omens","result","read"].includes(this.mode)?"book":"omens");
  if(this.mode==="book"&&(k==="ArrowLeft"||k==="ArrowRight"))return this.click("select:"+((this.i+(k==="ArrowRight"?1:3))%4));
  if(/^Digit[1-4]$/.test(k)){
   const n=+k.at(-1)-1;
   if(this.mode==="book")return this.click("select:"+n);
   if(n<2&&this.mode==="read")return this.click("choose:"+n);
   if(n<2&&this.mode==="pledge")return this.click("vow:"+n);
  }
  if(k==="Enter"||k==="KeyF")this.root.querySelector(".act232 button")?.click();
 }
 step(h){
  this.omens.step(h);
  const c=this.cast;if(!c)return;
  c.age+=h;
  if(c.age>=c.duration){
   this.cast=null;delete this.w.root.dataset.cast;
   const line=invoke232(this.s,c.i),a=site232(this.s,c.i);
   this.w.env.sound("bellStep");this.w.hudKey="";this.w.save();
   this.w.toast(line||legends[c.i].power);
   if(a!==c.site)this.w.navigate(a);
   this.w.placed=false;
  }
 }
 paint(c,mini){paintSeals(c,this,mini);this.omens.paint(c,mini);}
}
