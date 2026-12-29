import {WEAPONS} from "./arsenal.js";
import {masteryAffinity} from "./mastery230.js";
import {mayHunt,pacts230,pactHints230,selectSnowWeapon} from "./winterCombat230.js";
import {stepStory} from "./winter222.js";
import {makeFrost,placeFrost,stepFrost,swapFrost,frostPrize,stages,spirits,gifts,difficulties} from "./frostBattle222.js";
import {prepareFrost,paintFrost} from "./frostArt222.js";
import {FIXED_DT,MAX_FRAME_DT} from "./perf.js";
import {LumiRig} from "./rig.js";
import {bindFrostLook,toggleFrostLook} from "./wardrobe.js";
import {bondRide221} from "./ride219.js";
const {min,round,max,ceil}=Math;
const button=(id,label,hot="")=>'<button class="'+hot+'" data-action="road:extra:'+id+'">'+label+'</button>';
const header='<canvas aria-label="极寒霜龙猎场"></canvas><div class="iceHUD"><div class="halo"><b></b><div class="bone"><i></i></div></div>'+
 '<aside><b></b><div class="bone"><i></i></div></aside><nav>'+button("pause","暂停　P")+button("exit","撤退　Esc")+'</nav>'+
 '<strong role="status"></strong><footer>WASD 移动　·　Shift 疾行　·　J 连击　<span></span>　<em></em></footer></div><section class="icePage"></section>';
const dangers={beam:"龙息 · 横移闪避",ice:"落冰 · 离开红圈或用朱雀融冰",tail:"摆尾 · 贴近中心，避开红环",meteor:"冰陨 · 红圈即将坠落",gale:"龙卷 · 穿过间隙或用青龙御风"};
const powers=["青龙可越过风暴，提升飞行射程","白虎瞬身扑向弱点，重创封印","朱雀清除冻伤，抵挡落冰并回血","玄武架起通往弱点的冰桥，抵挡寒潮"];
const names=["","壹","贰","叁"];
const cd=n=>n?(ceil(n*10)/10)+" 秒":"就绪";
function hint(w){
 if(w.finish||w.shift)return "";
 if(!w.hp)return w.distance>254?"龙心已碎，贴近终结":"R　·　霜月终斩";
 if(w.aid>1.52)return "伊芙琳 · 雪光庇护";
 if(w.hazard)return dangers[w.hazard.kind];
 if(w.outside&&!w.burn)return "失温 · 回到光圈内或用玄武架桥";
 if(w.counter>0)return '完美闪避 · 按 J 反击';
 if(w.pact>0)return pacts230[w.special]+' · '+pactHints230[w.special];
 if(w.mastered>0)return '精通进阶 · 返程按 G 选招';
 if(w.freeze)return "霜冻减速 · 朱雀可解";
 if(w.phase===3&&w.age<3.2)return "光圈正在缩小 · 留在圈内，击破龙心";
 if(w.phase===2&&w.age<3.2)return "骑乘追击 · 按住 J 连射，B 切换神兽";
 return w.distance>w.range?"靠近"+w.aim.name+" · 金色标记变为青色时攻击":"锁定"+w.aim.name+" · 按住 J "+(w.phase===2?"连射":"连斩");
}
export class FrostHunt{
 constructor(world,practice=false){
  this.world=world;this.s=world.s;this.lite=world.lite;
  this.practice=practice||!mayHunt(this.s);this.difficulty=this.s.frost222.difficulty;
  bindFrostLook(this.s);
  this.root=document.createElement("section");this.root.id="frost222";
  this.root.innerHTML=header;world.root.appendChild(this.root);
  const el=q=>this.root.querySelector(q);
  this.view=el("canvas");this.c=this.view.getContext("2d",{alpha:false});
  this.halo=el(".halo b");this.hp=el(".halo i");this.life=el("aside i");this.shield=el("aside b");
  this.action=el("footer span");this.dodge=el("footer em");this.info=el("strong");
  this.overlay=el(".icePage");
  this.rig=new LumiRig();this.rig.hasFollowAtlas=true;
  this.look={outfit:this.s.life.outfit,atlas:world.assets,appearance:this.s.dragon?.appearance||1,lite:this.lite,drawShadow:true,face:1};
  this.acc=this.clock=this.stamp=0;
  this.ride=max(0,this.s.sea.ride);
  this.view.oncontextmenu=e=>e.preventDefault();
  this.art=prepareFrost(world.assets);
  this.screen("intro");
 }
 resetInput(){this.world.keys={};this.press="";}
 blur(){
  if(this.mode==="battle")this.screen("pause");
  else this.resetInput();
 }
 screen(mode){
  const a=this.s.frost222,d=this.difficulty;
  this.mode=mode;this.resetInput();
  this.root.dataset.page=mode;
  const e=this.overlay;
  e.hidden=mode==="battle";
  if(mode==="battle"||mode==="intro"){
   this.w=makeFrost(this.ride,d,this.world.env.sound,this.s,this.practice);
   if(this.practiceForm!=null)this.w.p.ars.weapon=this.practiceForm;
   this.look.player=this.w.p;
   this.acc=0;this.stamp=0;this.rig.update(this.w.p,FIXED_DT,this.look.appearance);
   this.refresh();
   if(mode==="battle"){this.world.env.sound("bossPhase2");return;}
  }
  let title="",copy="",lead="",actions=button("exit","返回雪域　Esc");
  if(mode==="intro"){
   lead=this.practice?'霜月之庭　 /　 无奖励练习':'世界首领　 /　 霜月之庭';title='极寒霜龙';
   copy=(this.practice?'<p>练习不计首胜。跟随雪域主线前往永冬神殿，可正式讨伐。</p>':'<p>它把最后的春天，封进了自己心里。</p>')+
   '<ol><li>贴近斩碎冰冠、双翼与尾刃，削弱龙息和落冰。</li><li>骑乘追击，避开冰陨和龙卷。</li><li>守住收缩的暖光，击破龙心后按 R 终结。</li></ol>'+
   '<div>'+difficulties.map((n,i)=>button("d"+i,(i+1)+"　"+n,i===d?"pick":"")).join("")+'</div>'+
   '<p class="power">'+button("mount","B　"+spirits[this.ride]+" · "+gifts[this.ride],"switcher")+"　"+powers[this.ride]+'</p>';
   const f=this.w.p.ars.weapon;
   copy+='<p>'+button("weapon","换武 · "+WEAPONS[f].name,"switcher")+"　攻击 "+this.w.kit.attack+"　生命 "+this.w.life+" / "+this.w.kit.max+(masteryAffinity(this.s,f,this.ride)>=0?"　✧ 共鸣":"")+'</p>';
   actions+=button("start",this.practice?"练习　F":a.wins?"再战　F":"迎战　F","challenge");
  }else if(mode==="pause"){
   lead=difficulties[d]+"　 /　 暂停";title=stages[this.w.phase];
   copy="<p>WASD 或方向键移动，Shift 疾行，空格冲刺可短暂无敌。锁定标记变为青色时按住 J，按 B 切换神兽，K 释放各自的绝技。四灵共用冷却。</p><ol>"+powers.map(v=>"<li>"+v+"</li>").join("")+"</ol><p>空格在命中前 0.18 秒闪避，按 J 反击。连击攒满 100% 时 K 发动合技。生命与装备继承当前角色，战后保留原有生命。</p>";
   actions+=button("resume","继续　P","challenge");
  }else{
   const won=mode==="won";
   lead=won?difficulties[d]+"　 /　 "+(this.w.hits?"讨伐完成":"无伤破晓"):"第"+names[this.w.phase]+"幕　 /　 挑战中断";
   title=won?"冰消雪霁":this.w.lost;
   copy=won?"<p>霜龙垂下了头。湖面上，那枚沉睡的蛋轻轻摇晃了一下。</p><p>"+this.prize.replaceAll("　/　","<br>")+'</p><p>本次用时 '+this.w.elapsed.toFixed(2)+" 秒</p>":
    "<p>"+(this.w.phase===3?"靠近暖光中心，玄武冰桥可减轻寒潮。击碎龙心后贴近按 R 终结。":"空格可闪过龙息。按 B 切换朱雀，再按 K 融冰并回复护心鳞。")+"</p>";
   if(won&&this.practice){
    lead="演练完成　 /　 "+difficulties[d];title="冰镜回声";
    copy="<p>"+this.prize+"</p><p>用时 "+this.w.elapsed.toFixed(2)+" 秒</p>";
   }
   copy+="<p>精准反击 "+this.w.counters+" 次　·　受击 "+this.w.hits+" 次</p>";
   actions+=button("retry","重新挑战　F","challenge");
  }
  const trial=this.s.mastery230;
  const record=this.practice?"练习通关 "+(trial?.trials||0)+" 次　·　"+difficulties[d]+(trial?.best?.[d]?"最佳 "+(trial.best[d]/100).toFixed(2)+" 秒":"尚未通关"):a.wins?"胜场 "+a.wins+"　·　"+difficulties[d]+(a.best[d]?"最佳 "+(a.best[d]/100).toFixed(2)+" 秒":"尚未通关"):"首胜　/　太古 · 霜月神裁、月冰龙蛋、冰晶龙翼、霜龙鞍饰";
  if(!this.practice&&a.wins&&(mode==="intro"||mode==="won"))copy+='<div>'+button("wings","冰晶龙翼 · "+(a.wings?"已穿戴":"穿戴"),a.wings?"pick":"")+button("saddle","霜龙鞍饰 · "+(a.saddle?"已穿戴":"穿戴"),a.saddle?"pick":"")+'</div>';
  e.innerHTML='<article><small>'+lead+'</small><h2>'+title+'</h2>'+copy+'<summary>'+record+'</summary><div>'+actions+'</div></article>';
 }
 key(k,repeat){
  if(repeat)return;
  if(k==="Escape")return this.click("exit");
  if(k==="KeyP")return this.click(this.mode==="pause"?"resume":"pause");
  if(k==="KeyB")return this.click("mount");
  if(this.mode==="battle"){
   this.world.keys[k]=true;
   if(k==="Space"||k==="KeyK"||k==="KeyJ"||k==="KeyR")this.press=k;
   return;
  }
  if(/^Digit[123]$/.test(k))return this.click("d"+(Number(k[5])-1));
  if(k==="KeyF"||k==="KeyE"||k==="Enter")this.click(this.mode==="intro"?"start":this.mode==="pause"?"resume":"retry");
 }
 click(id){
  const mode=this.mode,a=this.s.frost222;
  this.press="";
  if(id==="exit")return this.world.leaveExtra();
  if(mode==="intro"&&/^d[012]$/.test(id)){
   this.difficulty=Number(id[1]);
   if(!this.practice){a.difficulty=this.difficulty;this.world.save();}
   return this.screen(mode);
  }
  if(mode==="intro"&&id==="weapon"){
   const i=(this.w.p.ars.weapon+1)%6;
   if(!this.practice){
    selectSnowWeapon(this.world,this.world.winter.p,i);this.world.save();
   }else this.practiceForm=i;
   return this.screen(mode);
  }
  if(!this.practice&&a.wins&&(mode==="intro"||mode==="won")&&(id==="wings"||id==="saddle")){
   toggleFrostLook(this.s,id);bondRide221(this.w.saddle,this.s);this.world.save();return this.screen(mode);
  }
  if(id==="mount"){
   if(mode==="battle"){if(swapFrost(this.w))this.ride=this.w.ride;}
   else if(mode==="intro"){this.ride=(this.ride+1)%4;this.screen("intro");}
   return;
  }
  if(mode==="intro"&&id==="start"||(mode==="won"||mode==="lost")&&id==="retry")return this.screen("battle");
  if(mode==="battle"&&id==="pause")return this.screen("pause");
  if(mode==="pause"&&id==="resume"){this.mode="battle";this.root.dataset.page="battle";this.overlay.hidden=true;this.resetInput();}
 }
 refresh(){
  const w=this.w,h=w.phase;
  this.halo.textContent=(this.practice?"练习　/　":"极寒霜龙　/　")+names[h]+" · "+stages[h]+(w.rage?"　"+(13-w.rage).toFixed(1)+" 秒":"　"+difficulties[w.difficulty]);
  this.halo.classList.toggle("peril",!!w.rage);
  this.hp.style.width=100*w.hp/w.max+"%";
  this.shield.textContent=WEAPONS[w.p.ars.weapon].name+"　"+w.life+" / "+w.kit.max;
  this.life.style.width=100*w.life/w.kit.max+"%";
  this.action.textContent="B "+spirits[w.ride]+"　K "+(w.link>=100?pacts230[w.ride]:gifts[w.ride])+" "+cd(w.k)+"　合技 "+w.link+"%";
  this.dodge.textContent="空格 闪避 "+cd(w.dash);
  this.info.textContent=hint(w);this.info.classList.toggle("alarm",!!(w.hazard||w.outside));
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
    if(press&&!k[press]){k[press]=true;stepFrost(w,k,FIXED_DT);delete k[press];}
    else stepFrost(w,k,FIXED_DT);
    this.press="";this.clock=w.t;
    this.rig.update(w.p,FIXED_DT,this.look.appearance);
    this.acc-=FIXED_DT;
    if(w.state!=="battle"){
     if(w.state==="won"){
      this.prize=frostPrize(this.s,w);bondRide221(w.saddle,this.s);
      if(!w.practice&&w.resolved&&this.s.snow222.step===8&&this.world.winter){
       this.world.winter.springVictory=stepStory(this.s,"door");
      }
      this.world.save();this.world.env.sound("level");
     }
     this.screen(w.state);break;
    }
   }
   if(this.clock>=this.stamp){this.stamp=this.clock+.065;this.refresh();}
  }else if(this.mode==="intro"||this.mode==="won"){
   this.clock+=h;
   if(this.mode==="intro"){w.age=this.clock;placeFrost(w);}
   else this.w.saddle.time+=h;
  }
  paintFrost(this);
 }
}
