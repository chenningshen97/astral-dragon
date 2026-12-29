import {album217,reach217,drawLots217,findInterest217,resolve217,verse217,wares217,seals217,parry217} from "./wander217.js";
import {paintLots217,paintStory217,approach217} from "./wanderArt217.js";
import {day21,stamp21} from "./calendar21.js";
import {nearestStop,dist211} from "./roads211.js";

const regions=["铃谷原野","云海六境"];
const leads={
 fox:["灌木窸窣作响。一只白狐抬头看你，轻轻跺了两下前爪。","白狐停在石阶边，回头望了望你。附近传来细小的水声。"],
 meteor:["一线银光划破云幕。石头还冒着热气，蓝色的碎屑一直落到远处。"],
 rainbow:["阵雨刚停，灯笼上还挂着水珠。循着地上的彩光，也许能找到彩虹的另一端。"],
 dragon:["巨大的黑影从山径上掠过。逆风而行，找出它下一次落脚的地方。"]
};
const closeButton='<button data-action="road:tale:close" class="wClose" aria-label="关闭">×</button>';
const button=(id,html,attr="")=>'<button data-action="road:tale:'+id+'" '+attr+'>'+html+'</button>';
const keep=e=>({id:"odd",odd:e.index,x:e.x,y:e.y,layer:e.layer,name:e.name,lx:e.x,ly:e.y-34,tag:"路途奇遇",about:e.hint});
function scene(e,w,lit){
 if(e.step+1<e.steps)return [leads[e.kind][e.step],[["trace",e.kind==="fox"?"跟上白狐":"追踪线索",e.step+1+" / "+e.steps]]];
 switch(e.kind){
  case "fox":return ["石门旁的水潭里，有一把散落的金币。白狐轻轻衔住你的衣摆，等着你伸出手。",[
   ["bless","摸摸它的耳朵","星辉结晶 ×2"],["gift","捞起水底的钱袋","金币 +46"]]];
  case "meteor":return ["落星的核心一明一灭。再过片刻，星光就会凝成坚硬的矿石。",[
   ["split","敲开碎纹","星矿 +7"],["extract","留住余光","星辉结晶 ×1"]]];
  case "merchant":return ["「今日只剩这么三件。你挑一件，剩下的，我捎去下一站。」　持有 "+w.s.coins+" 金币",wares217(e).map(v=>[v.id,v.name,v.price+" 金币"])];
  case "dragon":return ["等菱形进入金色区域，按 F 挡回俯冲。连续挡下三次，苍龙便会留下月华龙鳞。",[["block","迎击","按 F"]]];
  case "rainbow":return ["彩虹的另一端钻进了锁眼。一滴雨珠落下，铜锁应声而开。",[["open","打开宝匣","稀有或史诗装备"]]];
  case "camp":return !lit?["松树下有个旧火塘。小满叼来几根松枝，眼巴巴地望着你。",[["light","拾柴生火","照亮营地"]]]:
   ["「绯星莓给我留两颗，好不好呀？」小满把尾巴拢在脚边，等水烧开。",[
    ["tea","煮松针茶","恢复全部生命"],["meal","绯星莓 ×2 熬酱","回复生命并获得药水"]]];
  case "ruin":return ["「"+verse217(e)[0]+"」　依诗中顺序，点亮石壁上的三枚古印。",seals217.map((v,j)=>["seal"+j,v,""])];
  case "rescue":return !lit?["细绳缠住了小鸭的一只脚。它挣扎着扑打水面，绳子越勒越紧。",[["free","轻轻剪断细绳","安抚小鸭"]]]:
   ["小鸭扑腾着翅膀，摇摇摆摆地跟在你身旁。远处传来野鸭群的叫声。",[
    ["save","带去牧场",w.s.cottage.acre.herd[3].owned?"小鸭好感 +10":"收养小鸭"],["water","送回鸭群","金币 +28"]]];
 }
}
export class WanderPanel217{
 constructor(w){
  this.w=w;
  this.el=w.el("w217");this.mode="";
  this.refresh();
 }
 refresh(){
  const w=this.w;
  this.all=drawLots217(w.s);
  const total=this.all.filter(e=>e.done).length;
  for(const b of w.root.querySelectorAll(".wBook"))b.textContent="奇遇 "+total+"/8　G";
  w.hudKey="";w.nextMini=0;
  if(w.sel?.id==="odd"&&!w.trip){
   const e=this.all[w.sel.odd];
   w.sel=e.done?nearestStop(w.p):keep(e);
  }
 }
 paint(c,mini){paintLots217(this.w,c,this.all,mini);}
 near(){return findInterest217(this.all,this.w.p,reach217);}
 hit(q){
  const w=this.w;
  for(const e of this.all){
   if(e.layer!==w.layer||e.done)continue;
   if(w.map?dist211(q,e)<14/w.zoom:
    (Math.abs(q.x-e.x-approach217)<24&&q.y<=e.y+1&&q.y>e.y-(e.danger?90:62))){
    if(w.map)w.pick(keep(e));else this.visit(e);
    return true;
   }
  }
  return false;
 }
 close(){
  this.mode="";this.el.hidden=true;this.el.replaceChildren();
  this.w.blur();this.w.hudKey="";this.ctx=null;
 }
 book(){
  const w=this.w;
  w.blur();this.mode="book";this.el.hidden=false;
  this.el.innerHTML='<div class="wPage wPages">'+closeButton+
   '<div class="wLine">'+stamp21(w.s)+'　·　图鉴 '+album217(w.s)+' / 8</div>'+
   '<h2>路途奇遇</h2><p>点选线索后自动寻路，抵达时按 F 调查。每天清晨出现新奇遇，追踪中的线索会保留。</p>'+
   '<div class="wList">'+this.all.map((e,i)=>
    button("seek"+i,'<canvas width="320" height="160"></canvas><span><strong><kbd>'+(i+1)+'</kbd>'+e.name+'</strong><small>'+
     regions[e.layer]+' · '+e.where+'</small></span><em>'+(e.done?"已完成":e.step?"追踪中":w.s.wander217.album&(1<<i)?"再访 ›":"寻路 ›")+'</em>',e.done?"disabled":"")).join("")+
    '</div></div>';
  this.el.querySelectorAll("canvas").forEach((cv,i)=>{
   const c=cv.getContext("2d");c.scale(.49,.49);c.translate(-156,2);
   paintStory217(c,w,this.all[i],1);
  });
 }
 visit(e){
  if(!e||e.done)return;
  const w=this.w;
  if(this.mode)this.close();
  if(w.p.layer===e.layer&&dist211(w.p,e)<=reach217){
   w.stop();if(w.map)w.view(false);
   this.event=e;this.lit=false;this.describe();
   w.env.sound("bellCall");
  }else{
   w.navigate(keep(e));
  }
 }
 describe(done=false){
  const e=this.event,w=this.w;
  this.mode=done?"done":"event";
  w.blur();this.el.hidden=false;
  this.hits=0;this.code="";this.start=w.t;
  const [line,options]=done?["",[["close","继续旅行","F"]]]:scene(e,w,this.lit);
  this.commands=options.map(a=>a[0]);
  this.block=this.commands[0]==="block";
  const meter=this.block?'<div class="wCount">截击　<span>◇　◇　◇</span></div><div class="wTrack"><i></i></div>':
    this.commands[0]==="seal0"?'<div class="wCount">古印　<span>◇　◇　◇</span></div>':"";
  this.el.innerHTML='<div class="wPage wTale">'+closeButton+
   '<canvas width="960" height="310"></canvas><div class="wEntry">'+
   '<div class="wLine">'+regions[e.layer]+'　·　'+e.where+'</div><h2>'+e.name+(done?" · 已完成":"")+
   '</h2><p>'+line+'</p>'+meter+
   '<div class="wOptions">'+options.map(([id,label,hint],i)=>button(id,
    '<strong>'+(options.length>1?'<kbd>'+(i+1)+'</kbd>':"")+label+'</strong>'+
    (hint?'<small>'+hint+'</small>':""))).join("")+'</div>'+
   '<div class="wWarn" role="status"></div></div></div>';
  this.ctx=this.el.querySelector("canvas").getContext("2d");
  this.count=this.el.querySelector(".wCount span");
  this.warn=this.el.querySelector(".wWarn");
  this.track=this.el.querySelector(".wTrack i");
  this.update();
 }
 key(k){
  if(k==="Escape"||k==="KeyG")return this.close();
  const i=k.startsWith("Digit")?Number(k.slice(5))-1:-1;
  if(this.mode==="book"){
   if(i>=0&&i<8)this.visit(this.all[i]);
   return;
  }
  if(i>=0&&this.commands[i])return this.click(this.commands[i]);
  if(this.commands.length===1&&(k==="KeyF"||k==="KeyE"||k==="Enter"||k==="Space"))this.click(this.commands[0]);
 }
 click(cmd){
  if(cmd==="close")return this.close();
  if(!this.mode){if(cmd==="book")this.book();return;}
  if(this.mode==="book"){
   if(/^seek[0-7]$/.test(cmd))this.visit(this.all[+cmd.slice(4)]);
   return;
  }
  if(!this.commands.includes(cmd))return;
  const w=this.w,e=this.event;
  if(cmd==="light"||cmd==="free"){
   this.lit=true;w.env.sound("bellPet");this.describe();return;
  }
  if(cmd==="block"){
   const hit=parry217(w.t-this.start,this.hits);
   this.start=w.t;
   if(!hit.ready){
    this.hits=0;this.warn.textContent=hit.value<.56?"早了，等它俯冲到金色区域再按。":"迟了一步，稳住再试。";
    this.count.textContent="◇　◇　◇";return;
   }
   this.hits++;this.warn.textContent="";w.env.sound("bellStep");
   if(this.hits<3){
    this.count.textContent=this.hits===1?"◆　◇　◇":"◆　◆　◇";return;
   }
   cmd="parried";
  }
  if(cmd.startsWith("seal")){
   this.warn.textContent="";
   this.code+=cmd.slice(4);w.env.sound("bellPet");
   this.count.textContent=Array.from(this.code,k=>seals217[k]).join("　")+"　◇".repeat(3-this.code.length);
   if(this.code.length<3)return;
   cmd=this.code;this.code="";this.count.textContent="◇　◇　◇";
  }
  const first=!(w.s.wander217.album&(1<<e.index));
  const result=resolve217(w.s,e,w.p,cmd);
  if(!result.ok){this.warn.textContent=result.message;return;}
  this.refresh();w.save();
  if(result.part==="trace"){
   this.visit(this.all[e.index]);
   w.toast(result.message);w.env.sound("bellStep");
  }else{
   w.sel=nearestStop(w.p);
   this.describe(true);
   this.el.querySelector("p").textContent=result.message;
   if(first)this.el.querySelector(".wLine").textContent="首次收录　·　神兽结缘进度 +25";
   w.env.sound("bellBloom");
  }
 }
 update(){
  const w=this.w;
  if(!this.mode){
   if(w.s.wander217.day!==day21(w.s)){
    const e=this.near();
    if(!w.trip&&e)w.s.wander217.lead=e.index+1;
    this.refresh();w.save();w.toast("天亮了，旅途上又有新奇遇。");
   }
   return;
  }
  if(this.mode==="book")return;
  let phase=+this.lit;
  if(this.block){
   const cue=parry217(w.t-this.start,this.hits);
   phase=cue.value;
   this.track.style.left=phase*100+"%";
   this.track.classList.toggle("ready",cue.ready);
  }
  paintStory217(this.ctx,w,this.event,phase);
 }
}
