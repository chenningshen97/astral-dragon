import {drawCare} from "./tender218.js";
import {MOODS,TRINKETS,UNIONS,wear} from "./pact218.js";
import {showUnion} from "./unionArt218.js";
import {FOUR,PATHS,careTime,tierOf,stageArt,spiritAction,pathsOpen,cubClass,cubSkin,countSpirits} from "./spirits217.js";
import {drawAnimal,spiritEffects} from "./spiritArt217.js";
import {paintCub} from "./nianArt.js";
import {stageOf} from "./nian.js";

const names=["幼灵","灵兽","神兽"], thresholds=[0,55,180], {sin,cos,PI,min,max}=Math;
const cmd=(id,label,cls="",lock=false)=>'<button class="'+cls+'" data-action="sp:'+id+'"'+(lock?" disabled":"")+'>'+label+'</button>';
const moon='<i class="spMoon">✦</i>';
const badge=(a,b)=>'<span>'+a+'</span><strong>'+b+'</strong>';
const row=(a,b)=>'<div class="spRow">'+badge(a,b)+'</div>';
const menu=["灵契","相处","灵饰","合体技"];
function page218(s,i,page,key){
 const q=s.spirits,v=q.pack[i],f=FOUR[i],m=UNIONS[i];
 const head='<h3>'+f.nick+' <span>·</span> '+menu[page]+'</h3>';
 if(page===1)return head+'<div class="spPower"><h4>'+MOODS[v.mood][0]+'<small>性格</small></h4><p>'+MOODS[v.mood][1]+'</p></div>'+
 '<div class="spBtns">'+MOODS.map(([name],j)=>cmd("mood:"+j,name,j===v.mood?"on218":"",!v.owned)).join("")+'</div>'+
 row("亲密互动",v.owned?"灵契 "+v.xp:"可先试演")+
 '<div class="spBtns">'+cmd("care:pet","摸摸头")+cmd("care:hug","抱起来")+cmd("care:feed","喂花"+(v.owned?" ×1":""),"",v.owned&&(s.flowers<=(s.stage<3?2:0)||v.xp>=300||v.food>0))+cmd("care:rest","一起睡")+'</div>'+
 '<small>'+(v.owned?'安全地带按 = 抱起同行幼兽。喂花有 15 秒间隔，摸头每 35 秒可增加一次灵契。':'先试试跟它相处吧。结缘后可选性格、投喂和佩戴灵饰。')+'</small>';
 if(page===2){
   const scales=s.sky.battle?.eclipse?.scales||0;
   return head+row("全庭共享","星矿 "+s.ore+"　月鳞 "+scales)+
    '<div class="baubles">'+TRINKETS.map(([name,note,where],j)=>{
     const on=v.gear&1<<j,label=q.gear[j]?on?"卸下":"佩戴":j>1&&scales?"月鳞 ×1":where;
     return cmd("gear:"+j,'<b>'+name+'</b><small>'+label+'</small><span>'+note+'</span>',on?"on218":"",!v.owned||!q.gear[j]&&j>1&&!scales);
    }).join("")+'</div><small>'+(v.owned?"灵饰可同时佩戴，点亮后其他神兽也能使用。":"结缘后可佩戴，先去古境寻找灵饰吧。")+'</small>';
 }
 return '<h3>'+m.name+'</h3><div class="spLead"><b>'+m.mark+'</b><span>'+f.name+' × 露弥</span></div>'+
 '<div class="spPower"><h4>合体技<small>共鸣满时按 '+key+'</small></h4><p>'+m.note+'</p></div>'+
 row("当前共鸣",q.resonance+" / 100")+'<div class="spMeter"><i style="width:'+q.resonance+'%"></i></div>'+
 '<p>实战命中、完美闪避和灵技均可积累共鸣。合体技演出期间，战场时间暂停。</p>'+
 cmd('short',q.short?'战斗演出 · 精简':'战斗演出 · 完整')+
 cmd('tour','试演　'+m.name,'spPrimary')+'<small>试演不消耗共鸣。减弱特效时自动精简。</small>';
}
function detail(s,id,tier,key){
 const q=s.spirits,v=q.pack[id],f=FOUR[id],owned=v.owned,rank=tierOf(v),withMe=q.active===id;
 const {score,need}=countSpirits(s),free=need===0;
 const next=[55,180,300][rank],target=owned?next:need,now=owned?v.xp:score;
 const full=owned&&v.xp>=300;
 const limit=s.stage<3?2:0;
 return '<h3>'+f.name+' <span>·</span> '+f.nick+'</h3>'+
  '<div class="spLead"><b>'+f.class+'</b><span>'+f.place+'</span></div>'+
  '<div class="spPower"><h4>'+f.move+'<small>'+f.cd+' 秒</small></h4><p>'+names[tier]+'　'+f.art[tier]+'</p></div>'+
  row(owned?(full?"灵契圆满":rank===2?"灵契":"灵契 · 下一阶 "+names[rank+1]):free?"初次相遇":"结缘进度",free?"任选一只":now+" / "+target)+
  '<div class="spMeter"><i style="width:'+min(100,100*now/(target||1))+'%"></i></div>'+
  '<p>'+(owned?'同行、击败梦魇和照料都能增加灵契。<br>灵技 '+key+' 手动释放，试炼与试剑中休息。':
   free?'第一次结缘无需消耗。之后可通过同行与奇遇，陆续结识另外三只。':'每点灵契计 1 点进度，每种原野奇遇首次收录额外增加 25 点。结缘不扣进度。')+'</p>'+
  (owned?'<div class="spBtns">'+cmd("pet",v.pet>0?"摸头 "+Math.ceil(v.pet)+"s":full?"摸摸头":"摸摸头　+5","",v.pet>0)+
     cmd("feed",full?"已饱足":v.food>0?"进食 "+Math.ceil(v.food)+"s":"喂花　+15","",v.food>0||s.flowers<=limit||full)+
     cmd("auto",q.auto?"灵技 · 自动":"灵技 · 手动")+cmd("skin","外观 · "+names[stageArt(v)],"",!rank)+'</div>'+
     '<small>铃光花 × '+s.flowers+'　'+(limit?"主线保留两朵":"每次喂食消耗一朵")+'</small>'+
     cmd("follow",withMe?"回庭休息":"携手同行","spPrimary"):
     cmd("pact",score>=need?"结缘同行":"还差 "+(need-score)+" 点结缘进度","spPrimary",score<need));
}
function cubPage(s,i){
 const q=s.spirits,w=s.nian.wins,a=PATHS[i],open=pathsOpen(s,i),chosen=cubClass(s)===i;
 return '<h3>'+a[0]+'</h3><div class="spLead"><b>'+a[1]+'</b><span>小年兽 · 化形</span></div>'+
 '<div class="spPower"><h4>'+["燃爪","雪佑","金嗅"][i]+'</h4><p>'+a[2]+'</p></div>'+
 row(a[3],open?"可化形":([q.prey+"/6",s.nian.bond+"/30",Math.floor(q.walk)+"/1800"][i]))+
 '<p>'+(w?"三条分支随时可换，保留原有亲密度。幼年外观不影响化形能力。":"先回铃兰小镇，在新春年集挑战年兽，赢得守岁之战。")+'</p>'+
 '<div class="spBtns">'+cmd("default","恢复本相","",!w)+cmd("baby",q.baby?"恢复成长":"保留幼态","",!w)+'</div>'+
 cmd("path",chosen&&!q.baby?"当前形态":open?"化形同行":"尚未解锁","spPrimary",!open||chosen&&!q.baby&&s.nian.follow);
}
function choices(s,id){
 return [...FOUR,{name:"小年兽",color:"#ffba75"}].map((f,i)=>{
  const v=s.spirits.pack[i];
  const label=i===4?"三种化形":s.spirits.active===i?"同行中":v.owned?names[tierOf(v)]:f.class;
  return cmd("pick:"+i,'<canvas width="160" height="152" aria-hidden="true"></canvas><span>'+f.name+'<small>'+label+'</small></span>',id===i?"sel":"");
 }).join("");
}
function shine(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+1,y-1,x+r*.67,y);
 c.quadraticCurveTo(x+1,y+1,x,y+r);c.quadraticCurveTo(x-1,y+1,x-r*.67,y);
 c.quadraticCurveTo(x-1,y-1,x,y-r);c.fill();
}
// The observatory shares the game's clock. No second animation loop, rAF,
// timer, simulation target or collision is created for the skill rehearsal.
export class SpiritPanel{
 constructor(s,assets,root,show,save,sound,lite,key,unionKey="−"){
  this.unionKey=unionKey;this.page=0;
  this.s=s;this.assets=assets;this.root=root;this.show=show;this.save=save;this.sound=sound;
  this.t=0;this.lite=lite;this.key=key;
  this.pick(max(0,s.spirits.active));
 }
 pick(i){
  this.lookCub=false;if(i===4)this.page=0;this.i=i;this.last=null;this.j=i===4?max(0,cubClass(this.s)):stageArt(this.s.spirits.pack[i]);
  this.render();
 }
 render(line=""){
  const {s,i,j}=this,f=FOUR[i],cub=i===4;
  this.fx=this.tour=this.care=null;this.reaction=0;this.dir=1;
  this.col=f?.color||["#ffa16d","#98cdff","#ffda7d"][j];
  const opts=cub?PATHS.map(v=>v[0]):names;
  const help=cub?["等我冲出去，你就跟上来！","靠近一点，风雪就吹不着啦。","这边的泥土，有星星的味道。"][j]:f.line;
  const series=opts.map((v,k)=>cmd("stage:"+k,v+(cub?"":' <small>'+thresholds[k]+'</small>'),k===j?"sel":"")).join("");
  this.show("spirits",'<section role="dialog" aria-modal="true" class="spHome" style="--jade:'+this.col+'" aria-label="灵兽庭">'+
   '<header><strong>'+moon+' 灵兽庭</strong><span>四象灵契　 /　 已结缘 '+countSpirits(s).owned+' 只</span>'+(cub?"":'<div class="spTabs">'+menu.map((v,k)=>cmd("page:"+k,v,k===this.page?"on218":"")).join("")+'</div>')+cmd('leave','返回　Esc','spExit')+'</header>'+
   '<nav aria-label="选择灵兽">'+choices(s,i)+'</nav><main><div class="spHeading">✦　'+(cub?(this.lookCub?"当前外观 · "+(s.spirits.baby?"幼年":cubClass(s)<0?"本相":PATHS[j][0]):"化形图鉴"):names[j]+(j>tierOf(s.spirits.pack[i])||!s.spirits.pack[i].owned?" · 预览":""))+'　✦</div>'+
   '<canvas id="spStage" width="1000" height="800" aria-label="轻点灵兽与它互动" data-action="sp:touch"></canvas>'+
   '<div class="spAside"><p aria-live="polite">'+(line||'「'+help+'」')+'</p>'+
   '<div class="spForms">'+series+'</div>'+cmd("demo","▷　"+(cub?"动作演示":f.move+" · 试演"),"spDemo")+'</div></main>'+
   '<aside>'+(cub?cubPage(s,j):this.page?page218(s,i,this.page,this.unionKey):detail(s,i,j,this.key))+'</aside></section>'+
   '<div class="unionTour" hidden><canvas width="1600" height="860"></canvas>'+cmd("stop","结束试演　Esc")+'</div>');
  this.overlay=this.root.querySelector(".unionTour");
  this.c=this.root.querySelector("#spStage").getContext("2d");
  this.root.querySelectorAll(".spHome nav canvas").forEach((el,k)=>{
    const c=el.getContext("2d");
    if(k===4)paintCub(c,this.assets,1,0,80,147,167,1,0,true);
    else drawAnimal(c,k,stageArt(s.spirits.pack[k]),80,143,137,1,0,true,0,0,"",-1,false);
  });
  this.strokeBtn=this.root.querySelector('[data-action="sp:pet"]');
  this.mealButton=this.root.querySelector('[data-action="sp:care:feed"]');
  this.feedBtn=this.root.querySelector('[data-action="sp:feed"]');
  this.preview={id:i,t:0,x:412,y:396,face:1,brace:0,shield:1};
  this.center={x:500,y:511};
  this.tick(0);
 }
 stopTour(){this.tour=null;this.overlay.hidden=true;}
 act(a){
  const [op,value]=a.split(":"),{i,s,j}=this;
  if(op==="stop")return this.stopTour();
  if(op==="pick")return this.pick(+value);
  if(i!==4){
    const v=s.spirits.pack[i];
    if(op==="page"){this.page=+value;return this.render();}
    if(op==="short"){s.spirits.short=!s.spirits.short;this.save();return this.render();}
    if(op==="mood"&&v.owned&&MOODS[+value]){v.mood=+value;this.save();return this.render(MOODS[v.mood][1]);}
    if(op==="gear"){const note=wear(s,i,+value);this.save();return this.render(note);}
    if(op==="tour"||op==="demo"&&this.page===3){
     this.overlay.hidden=false;this.tour={id:i,t:0,duration:3.3,quick:this.lite,dir:1,next:0};
     this.sound("union218",i,-1);return;
    }
    if(op==="care"||op==="touch"||op==="pet"||op==="feed"){
     const mode=op==="care"?value:op==="touch"?"pet":op;
     const note=v.owned?spiritAction(s,i,mode):"";
     if(note){this.j=stageArt(v);this.save();}
     this.render(note||({pet:"它把脑袋往你的手心蹭了蹭。",feed:"花香飘进了它的梦里。",rest:"嘘，陪它做一个甜甜的梦。",hug:"小小的它，刚好能被抱个满怀。"}[mode]));
     this.care={id:i,mode,t:0};this.last=this.care;this.sound("bellPet");return;
    }
  }
  if(op==="stage"){this.lookCub=false;this.j=+value;return this.render();}
  if(op==="demo"){
   this.care=null;this.fx={age:0,turn:0,x:594,y:508,dir:1,level:j,chain:[{x:643,y:441},{x:723,y:316},{x:752,y:450}].slice(0,j+1)};
   this.preview.cast=this.fx;this.sound("bellCall");return;
  }
  if(op==="touch"){
   if(i===4||!s.spirits.pack[i].owned||s.spirits.pack[i].pet>0){this.reaction=1.3;this.sound("bellPet");return;}
  }
  const result=spiritAction(s,op==="path"?j:i,op==="touch"?"pet":op);
  if(!result)return;
  if(i===4){this.lookCub=true;this.j=max(0,cubClass(s));}
  else if(op!=="auto")this.j=stageArt(s.spirits.pack[i]);
  this.save();this.render(result);
  this.reaction=1.5;this.sound(op==="pact"||op==="path"?"evolve":"bellPet");
 }
 tick(dt){
  const c=this.c,t=this.t+=min(dt,.05),id=this.i,j=this.j,fx=this.fx,col=this.col;
  const q=this.s.spirits,v=q.pack[id];
  const was=v&&(Math.ceil(v.pet)*100+Math.ceil(v.food));
  careTime(q,dt);
  if(this.mealButton&&v?.owned){
    const left=Math.ceil(v.food);
    if(this.mealButton.dataset.left!==String(left)){
      this.mealButton.dataset.left=left;
      this.mealButton.disabled=left>0||this.s.flowers<=(this.s.stage<3?2:0)||v.xp>=300;
      this.mealButton.textContent=v.xp>=300?"已饱足":left>0?"进食 "+left+" s":"喂花 ×1";
    }
  }
  if(this.strokeBtn&&was!==Math.ceil(v.pet)*100+Math.ceil(v.food)){
    this.strokeBtn.disabled=v.pet>0;
    this.strokeBtn.textContent=v.pet>0?"摸头 "+Math.ceil(v.pet)+"s":v.xp===300?"摸摸头":"摸摸头　+5";
    this.feedBtn.disabled=v.food>0||this.s.flowers<=(this.s.stage<3?2:0)||v.xp>=300;
    this.feedBtn.textContent=v.xp===300?"已饱足":v.food>0?"进食 "+Math.ceil(v.food)+"s":"喂花　+15";
  }
  if(fx&&(fx.age+=min(dt,.05))>1.04)this.fx=null;
  const age=this.fx?fx.age:-1,leap=age>0?sin(age*PI/1.04):0;
  this.reaction=max(0,this.reaction-dt);
  c.clearRect(0,0,1000,800);
  c.save();c.translate(500,626);c.scale(1,.25);
  c.fillStyle=col+"15";c.strokeStyle=col+"bd";c.lineWidth=2;
  c.beginPath();c.arc(0,0,348,0,PI*2);c.fill();c.stroke();
  c.beginPath();c.arc(0,0,310,0,PI*2);c.stroke();
  c.strokeStyle="#ffe4a7";c.lineWidth=4;
  for(let k=0;k<8;k++){
    c.rotate(PI/4);c.beginPath();c.arc(0,0,335,.07,.71);c.stroke();
    shine(c,332,0,17,col);
  }
  c.restore();
  if(!this.lite)for(let n=0;n<38;n++){
    const u=(n*.618+t*.105)%1;
    shine(c,500+cos(n*2.4+t*.23)*(287+124*sin(n)),718-u*593,2+sin(u*PI)*(5+n%4),n%2?col:"#ffe6af");
  }
  if(this.tour){
    const a=this.tour,cv=this.overlay.firstElementChild;
    a.t+=min(dt,.05);
    if(a.t>=a.duration)this.stopTour();
    else{
     if(a.t/a.duration>=UNIONS[id].hits[a.next])this.sound("union218",id,a.next++);
     const ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
     showUnion(ctx,this.assets,a,cv.width,cv.height,true,this.lite);
    }
  }
  if(this.care){
   if((this.care.t+=min(dt,.05))<3){
    drawCare(c,this.assets,id,j,502,609,480,1,this.care.mode,this.care.t,this.lite,v.gear);
    return;
   }
   this.care=null;
  }
  const pet=id===4;
  const h=pet?516:([451,492,556][j]);
  const x=500+leap*38,y=634-leap*69-(this.reaction?20*absSin(this.reaction*6):0);
  if(pet)paintCub(c,this.assets,stageOf(this.s.nian),age>0?age>.65?2:5:0,x,y,h,1,t,this.lite,0,this.lookCub?cubSkin(this.s):j);
  else drawAnimal(c,id,j,x,y,h,this.dir,t,this.lite,0,0,this.reaction?"stroke":"",age,true,v.gear);
  if(age>=0&&!pet){
    c.save();c.translate(500,500);const magnify=id===3?3.78:1.74;c.scale(magnify,magnify);c.translate(-500,id===3?-486:-500);
    this.preview.t=t;
    this.preview.brace=id===3&&age>.27?1:0;
    spiritEffects(c,this.preview,this.center,this.lite);
    c.restore();
  }
  if(this.reaction){
   c.save();c.translate(707,130+this.reaction*82);c.globalAlpha=min(1,this.reaction*3);
   c.fillStyle="#ffb0c3";c.font="60px serif";c.fillText("♥",0,0);c.restore();
  }
 }
}
function absSin(t){return Math.abs(sin(t));}
