import {makeHunt,placeWyrm,stepHunt,huntPrize,vitality,ranges,names,mounts,skills} from "./wyrmBattle221.js";
import {prepareWyrm,paintHunt} from "./wyrmArt221.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {LumiRig} from "./rig.js";
import {bondRide221} from "./ride219.js";
import {rank220} from "./stars220.js";
import {grantEgg} from "./nursery221.js";
export {wyrmState} from "./wyrmBattle221.js";
const {min,round,max,ceil}=Math;
const button=(id,label,hot="")=>'<button class="'+hot+'" data-action="road:extra:'+id+'">'+label+'</button>';
const header='<canvas aria-label="噬星天龙战场"></canvas><div class="wyrmHUD"><div class="halo"><b></b><div class="bone"><i></i></div></div>'+
 '<aside><b></b><div class="bone"><i></i></div></aside><nav>'+button("pause","暂停　P")+button("exit","撤退　Esc")+'</nav>'+
 '<strong role="status"></strong><footer>WASD 移动　·　Shift 加速　·　J 连击　<span></span>　<em></em></footer></div><section class="wyrmPage"></section>';
const hazardTip={beam:"龙息　·　向两侧闪避",storm:"落雷　·　离开红圈",sweep:"横扫　·　上下闪避",shock:"震波　·　避开红环，中心安全"};
const nextTip=["","靠近左右翼的星蚀　·　J 连射","靠近龙脊上的三枚结晶　·　J 连斩","靠近胸前的星核　·　J 破防"];
const pressTip=["","锁定翼心　·　J 连射","锁定结晶　·　J 连斩","锁定星核　·　J 破防"];
const acts=["","","龙牙斩","坠星斩"];
const phase=["","壹","贰","叁"];
const secs=n=>(n/100).toFixed(2)+" 秒";
export class WyrmHunt{
 constructor(world){
  this.world=world;this.s=world.s;this.lite=world.lite;
  this.root=document.createElement("section");this.root.id="wyrm221";
  this.root.innerHTML=header;world.root.appendChild(this.root);
  const el=q=>this.root.querySelector(q);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.halo=el(".halo b");this.hp=el(".halo i");this.life=el("aside i");this.shield=el("aside b");
  this.action=el("footer span");this.dodge=el("footer em");this.info=el("strong");
  this.overlay=el(".wyrmPage");
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:world.assets,appearance:this.s.dragon?.appearance||1,lite:this.lite,drawShadow:true,face:1};
  this.acc=this.clock=this.stamp=0;
  this.ride=max(0,this.s.sea.ride);
  this.view.oncontextmenu=e=>e.preventDefault();
  prepareWyrm(world.assets);this.screen("intro");
 }
 resetInput(){this.world.keys={};this.press="";}
 blur(){
  if(this.mode==="battle")this.screen("pause");
  else this.resetInput();
 }
 screen(mode){
  const a=this.s.wyrm221;
  this.mode=mode;this.resetInput();
  this.root.dataset.page=mode;
  const e=this.overlay;
  e.hidden=mode==="battle";
  if(mode==="battle"||mode==="intro"){
   this.w=makeHunt(this.ride,this.world.env.sound,rank220(this.s,3)*.04);
   bondRide221(this.w.saddle,this.s);this.look.player=this.w.p;
   this.acc=0;this.stamp=0;this.rig.update(this.w.p,FIXED_DT,this.look.appearance);
   this.refresh();
   if(mode==="battle"){this.world.env.sound("bossPhase2");return;}
  }
  let title="",copy="",lead="",actions=button("exit","返回　Esc");
  if(mode==="intro"){
   lead="猎场　/　观星者的委托";title="噬星天龙";
   copy='<p>「星鲸绕着云海游了三圈。它在等你，替它赶走那头吞星的巨兽。」</p>'+
   '<ol><li>骑乘追上天龙，击碎双翼的星蚀。</li><li>跃上龙脊，迎着横风斩断三枚结晶。</li><li>坠落后 32 秒内破核，贴近按 R 终结。</li></ol>'+
   '<p>按住 J 连击，K 强击，空格冲刺。<br>本场使用独立护心鳞，撤退不扣生命。</p>'+
   button("mount","B　换骑　·　"+mounts[this.ride]+"　/　"+skills[this.ride],"switcher");
   actions+=button("start",a.wins?"再次出击　F":"迎战　F","challenge");
  }else if(mode==="pause"){
   lead="战斗暂停";title=names[this.w.phase];
   copy="<p>方向键或 WASD 移动，Shift 奔跑。红色区域即将受到攻击，按空格冲刺可短暂无敌。等锁定标记变为青色再按住 J 攻击。</p>";
   actions+=button("resume","继续　P","challenge");
  }else{
   const won=mode==="won";
   lead=won?(this.w.hits?"猎场　/　讨伐完成":"猎场　/　无伤破晓"):"第"+phase[this.w.phase]+"幕　/　挑战中断";
   title=won?"星鲸归航":this.w.lost;
   copy=won?"<p>一声鲸鸣穿过曙光。那头迷路的星鲸终于找到了它的同伴。</p><p>"+this.prize.replaceAll("　/　","<br>")+'</p><p>本次用时 '+this.w.elapsed.toFixed(2)+" 秒</p>":
     "<p>星鲸接住了你。"+(this.w.lost==="坠入云海"?"最后一幕要紧跟星核。破防后靠近金环按 R。":"观察红色预警，闪过龙息后再用 K 反击。")+"</p>";
   actions+=button("retry","重新挑战　F","challenge");
  }
  const record=a.wins?"胜场 "+a.wins+"　·　最佳 "+secs(a.best)+(a.clean?"　·　无伤":""):"首胜　/　太古 · 噬星龙牙　＋　天佑青龙蛋";
  e.innerHTML='<article><small>'+lead+'</small><h2>'+title+'</h2>'+copy+'<summary>'+record+'</summary><div>'+actions+'</div></article>';
 }
 key(k,repeat){
  if(repeat)return;
  if(k==="Escape")return this.click("exit");
  if(k==="KeyP")return this.click(this.mode==="pause"?"resume":"pause");
  if(this.mode==="battle"){
   this.world.keys[k]=true;
   if(k==="Space"||k==="KeyK"||k==="KeyJ"||k==="KeyR")this.press=k;
   return;
  }
  if(k==="KeyB")return this.click("mount");
  if(k==="KeyF"||k==="KeyE"||k==="Enter")this.click(this.mode==="intro"?"start":this.mode==="pause"?"resume":"retry");
 }
 click(id){
  const mode=this.mode;
  this.press="";
  if(id==="exit")return this.world.leaveExtra();
  if(mode==="intro"&&id==="mount"){this.ride=(this.ride+1)%4;this.screen("intro");return;}
  if(mode==="intro"&&id==="start"||(mode==="won"||mode==="lost")&&id==="retry")return this.screen("battle");
  if(mode==="battle"&&id==="pause")return this.screen("pause");
  if(mode==="pause"&&id==="resume"){this.mode="battle";this.root.dataset.page="battle";this.overlay.hidden=true;this.resetInput();}
 }
 refresh(){
  const w=this.w,h=w.phase;
  this.halo.textContent="噬星天龙　 /　 "+phase[h]+" · "+names[h]+(h===3?"　"+w.left.toFixed(1)+" 秒":"");
  this.halo.classList.toggle("peril",h===3&&w.left<8);
  this.hp.style.width=100*w.hp/w.max+"%";
  this.shield.textContent="护心鳞　"+w.life+" / "+vitality;
  this.life.style.width=100*w.life/vitality+"%";
  this.action.textContent="K "+(h===1?skills[w.ride]:acts[h])+"　"+(w.k?ceil(w.k*10)/10+" 秒":"就绪");
  this.dodge.textContent="空格 冲刺　"+(w.dash?ceil(w.dash*10)/10+" 秒":"就绪");
  this.info.textContent=w.finish?"归航　·　星坠终斩":w.shift?"":!w.hp?(w.distance>235?"星核已碎　·　靠近胸口终结":"现在按 R　·　星坠终斩"):
    w.hazard?hazardTip[w.hazard.kind]:w.distance<=ranges[h]?pressTip[h]:nextTip[h];
  this.info.classList.toggle("alarm",!!w.hazard);
 }
 tick(dt){
  const v=this.view,W=v.clientWidth,H=v.clientHeight;
  if(!W||!H)return;
  if(W!==this.W||H!==this.H){
   const res=min(this.lite?1:1.55,devicePixelRatio||1,2480/W);
   this.W=W;this.H=H;v.width=round(W*res);v.height=round(H*res);
  }
  const h=min(dt,MAX_FRAME_DT),w=this.w;
  if(this.mode==="battle"){
   this.acc+=h;
   while(this.acc>=FIXED_DT){
    const k=this.world.keys,press=this.press;
    if(press&&!k[press]){k[press]=true;stepHunt(w,k,FIXED_DT);delete k[press];}
    else stepHunt(w,k,FIXED_DT);
    this.press="";this.clock=w.t;
    if(w.phase>1)this.rig.update(w.p,FIXED_DT,this.look.appearance);
    this.acc-=FIXED_DT;
    if(w.state!=="battle"){
     if(w.state==="won"){
      this.prize=huntPrize(this.s,w,grantEgg);
      this.world.save();this.world.env.sound("level");
     }
     this.screen(w.state);break;
    }
   }
   if(this.clock>=this.stamp){this.stamp=this.clock+.065;this.refresh();}
  }else if(this.mode==="intro"||this.mode==="won"){
   this.clock+=h;
   if(this.mode==="intro"){w.age=this.clock;placeWyrm(w);}
   else this.w.saddle.time+=h;
  }
  paintHunt(this);
 }
}
