import {stock21,animalAction,pollinate,result21,canBreed,stageNames,names21,growth,seasonNames,compete} from "./homestead21.js";
import {hour21,season21,stamp21} from "./calendar21.js";
import {tile21,homeIcon} from "./homeAtlas21.js";
import {cropIcon} from "./harvest.js";
import {propIcon} from "./estateAtlas.js";
import {glint} from "./actors.js";
import {FIELD_CROPS} from "./cottage.js";
import {walkable} from "./estateMap.js";
import {sound} from "./audio.js";

const seedName=id=>FIELD_CROPS.find(a=>a.id===id)?.name||"";
const origins=[[252,389],[576,386],[309,456],[543,486],[179,439]];
const sizes=[93,88,62,63,52];
const night=s=>hour21(s)<6||hour21(s)>=22;

export function animals(e){
  const list=[];
  e.s.cottage.acre.herd.forEach((pet,i)=>{
    if(!pet.owned)return;
    const [x,y]=origins[i];
    list.push({
      id:"animal:"+i,i,name:pet.name,x,y,w:sizes[i]*.92,h:sizes[i],ax:x,ay:y,turn:i%2?-1:1,
      age:i*2.17,dx:0,dy:0,dash:0,step:0,pet,rest:0,nod:0,bob:0,exclaim:0
    });
  });
  return list;
}
// Continuous speed response avoids jumping between wander, approach and rest.
// Facilities and animals live on the same floor. Don't walk through furniture.
export function herdTick(e,dt,now){
  const row=e.herd;
  if(!row)return;
  const asleep=night(e.s),lead=e.s.cottage.acre.lead;
  for(const a of row){
    a.age+=dt;
    const i=a.i,pet=a.pet,want=lead===i,nap=pet.nap>now||asleep&&!want;
    const feeding=pet.due>now+1000*stock21[i].seconds-5400;
    const stop=nap||e.target===a||feeding||a.exclaim>0||(e.reduced&&!want);
    const d=a.age*.55;
    const stopWalk=!want&&Math.cos(d*2.6+i)<-.51;
    const x=want?e.p.x:origins[i][0]+Math.cos(d)*78;
    const y=want?e.p.y:origins[i][1]+Math.sin(.8*d)*47;
    let dx=x-a.x,dy=y-a.y;
    const r=Math.hypot(dx,dy),pace=want?Math.min(185,(r-53)*4):Math.min(48,r*3);
    if(stop||stopWalk||pace<=0||r<.2)dx=dy=0;
    else {dx*=pace/r;dy*=pace/r;}
    for(const b of row)if(!stop&&a!==b){
      const range=(a.w+b.w)*.42;
      if(Math.abs(a.x-b.x)>range||Math.abs(a.y-b.y)>range)continue;
      const dist=Math.hypot(a.x-b.x,(a.y-b.y)*1.45);
      if(dist>0&&dist<range){dx+=(a.x-b.x)/dist*(range-dist)*2;dy+=(a.y-b.y)/dist*(range-dist)*2;}
    }
    const blend=1-Math.exp(-11*dt);
    a.dx+=(dx-a.dx)*blend;a.dy+=(dy-a.dy)*blend;
    const px=a.x+a.dx*dt,py=a.y+a.dy*dt;
    if(walkable("pasture",e.list,px,a.y))a.x=px;
    if(walkable("pasture",e.list,a.x,py))a.y=py;
    if(Math.abs(dx)>5)a.turn=Math.sign(dx);
    const v=Math.min(1,Math.hypot(a.dx,a.dy)/40);
    a.step+=dt*(5+v*5);
    a.bob=(i===2?10:3.4)*v*Math.abs(Math.sin(a.step*.72));
    a.rest+=(Number(nap)-a.rest)*blend*.4;
    a.nod+=((feeding?1:.03)-a.nod)*blend;
    a.exclaim=Math.max(0,a.exclaim-dt);
    a.ax=a.x;a.ay=a.y;
  }
  for(let i=1;i<row.length;i++){
    const item=row[i];let j=i;
    while(j&&row[j-1].y>item.y){row[j]=row[j-1];j--;}
    row[j]=item;
  }
}
export function herdDraw(c,e,t,now,front){
  if(!e?.herd)return;
  for(const a of e.herd){
    if((a.y>=e.p.y)!==front)continue;
    const size=a.h,y=a.y,x=a.x,age=e.reduced?0:a.age,resp=Math.sin(2.8*age);
    const drop=e.reduced?0:a.bob;
    c.save();
    c.fillStyle="#27133741";c.beginPath();c.ellipse(x,y,size*.34-drop*.43,size*.073,0,0,Math.PI*2);c.fill();
    c.translate(x,y-drop+size*.055);
    c.scale(a.turn*(1+.06*a.rest),1-.16*a.rest+.014*resp);
    c.rotate(a.nod*(.14+.19*Math.sin(age*6))-.026*drop);
    tile21(c,"ranch21",a.i,0,0,size);
    c.restore();
    c.save();
    c.fillStyle="#37203bd1";c.font="bold 11px sans-serif";c.textAlign="center";
    const done=a.pet.due&&a.pet.due<=now;
    const label=done?"可收取":a.rest>.65?"Z z z":a.pet.name;
    const w=18+c.measureText(label).width;
    const top=y-size*.88-drop-12;
    c.beginPath();c.roundRect(x-w/2,top-11,w,17,9);c.fill();
    c.fillStyle=done?"#ffd468":"#fff9e8";c.fillText(label,x,top+1);
    if(done)glint(c,x+w*.5,top-6,6+2*resp,.04);
    if(a.exclaim>0){c.fillStyle="#ff76af";c.font="bold 20px sans-serif";c.fillText("♥",x+10,top-22-(2-a.exclaim)*16);}
    c.restore();
  }
}
const btn=(act,label,opts="")=>'<button data-action="home:'+act+'" '+opts+'>'+label+'</button>';
const pressed=b=>'aria-pressed="'+!!b+'"';
const suffix=a=>a.grade?" · "+names21[a.grade]:"";
const count=(a,now)=>Math.ceil((a-now)/1000);

export class MeadowBook{
  constructor(e,tab){
    Object.assign(this,{e,s:e.s,room:e.room,tab:tab==="fair"?tab:"barn",selected:e.animal??2,donor:null,update:0});
    this.fair=tab==="fair";
    this.acre=e.s.cottage.acre;
    this.refresh();
  }
  refresh(){
    const e=this.e,s=this.s;
    e.host.innerHTML='<section class="dc-frame ha-fields"><header class="dc-head"><span>'+propIcon(this.fair?"basket":"nest")+
      (this.fair?" 丰收节":" 绒草牧场")+'</span><small>'+stamp21(s)+'</small><b>金币　'+s.coins+'</b>'+btn("back","回到"+(this.fair?"农场":"牧场"))+'</header>'+
      (this.fair?this.competition():this.herd())+'<div class="ha-note" role="status"></div></section>';
    if(!this.fair){
      const input=e.host.querySelector(".ha-barn-name");
      if(input){
        input.onkeydown=ev=>{
          ev.stopPropagation();
          if(ev.isComposing)return;
          if(ev.key==="Enter")this.act("name");
          if(ev.key==="Escape")input.blur();
        };
        input.onkeyup=ev=>ev.stopPropagation();
      }
    }
    this.tick(1);
  }
  herd(){
    const r=this.acre,i=this.selected,a=r.herd[i],animal=stock21[i],p=this.s.cottage.pantry;
    const now=Date.now(),sleeping=a.nap>now,ready=a.due>0&&a.due<=now;
    const entries=stock21.map((d,j)=>{
      const pet=r.herd[j];
      return btn("choosePet:"+j,homeIcon("ranch21",j)+'<strong>'+pet.name+'</strong><small>'+
        (!pet.owned?"领养 · "+d.cost+" 金":d.kind+"　♥ "+pet.love)+'</small>',pressed(j===i));
    }).join("");
    const add=btn("greet","到它身边");
    const controls=!a.owned?btn("adopt","领回家 · "+animal.cost+" 金"):
      '<div class="ha-name"><input class="ha-barn-name" type="text" maxlength="8" value="'+a.name+'" aria-label="动物昵称">'+btn("name","改名")+'</div>'+
      '<p>亲密度 '+a.love+' / 100　·　达到 30 后每餐多产一份</p><div class="ha-pair">'+
      btn("rub","抚摸")+btn("lead",r.lead===i?"自由活动":"跟着我")+btn("sleep",sleeping?"醒来":"睡一会儿")+add+
      '</div><h4>进食后 '+animal.seconds+' 秒可收取'+animal.name+'</h4>'+
      (a.due?btn("collect","收取"+animal.name,ready?"":"disabled"):
      '<div class="ha-pair">'+btn("grass","普通口粮<br>免费 · 产 1 份")+btn("feed",seedName(animal.feed)+" "+(p[animal.feed]||0)+"/1<br>产 2 份")+"</div>");
    return '<section class="ha-roll"><h3>牧场伙伴</h3><div class="ha-pens">'+entries+'</div>'+
      '<p>晚上十点到清晨六点，它们会睡在草地上。叫一只跟着你散散步吧。</p></section>'+
      '<section class="ha-details"><h3>'+animal.kind+' · '+a.name+'</h3><small class="ha-timer"></small>'+controls+
      '<p>仓库　'+animal.name+' × '+(p[animal.id]||0)+'　·　集市每份 '+animal.price+' 金</p></section>';
  }
  competition(){
    const s=this.s,r=this.acre,f=result21(s),now=Date.now(),plots=s.cottage.plots;
    const selected=this.donor;
    const cards=plots.map((p,i)=>{
      const phase=growth(p,now);
      const label=p?seedName(p.crop)+suffix(p):"待播种";
      const viable=p&&p.watered&&phase<5&&!p.grade;
      const mate=canBreed(plots,selected,i,now);
      return btn("plot:"+i,(p?cropIcon(p.crop):propIcon("bed"))+'<strong>'+label+'</strong><small>'+
        (p?stageNames[phase]+(p.watered?"":" · 待浇水"):"第 "+(i+1)+" 块")+
        "</small>",pressed(selected===i)+(viable?mate?' class="ha-match"':"":" disabled"));
    }).join("");
    const rank=["尚缺参赛作物","铜铃","银铃","金铃"][f.rank];
    const badges=seasonNames.map((name,j)=>'<span class="'+(r.ribbons&1<<j?"earned":"")+'">'+name+"</span>").join("");
    return '<section class="ha-roll"><h3>花粉驿站</h3><div class="ha-pens ha-rows">'+cards+'</div>'+
      '<p>选相邻两块不同品种、已浇水且未成熟的田。首块培育月白异色，次块培育巨型。含应季作物免花园蜜，否则需 1 份。'+
      '现有花园蜜 '+(s.cottage.pantry.honey||0)+' 份。</p></section>'+
      '<section class="ha-details"><h3>今日的丰收赛</h3><small>每日清晨 6 点换场</small><div class="ha-medals">'+badges+'</div>'+
      '<p>采收三块不同田地，取各田最高分。应季、浇水与授粉都有加分。满 155 分得银铃，225 分得当季金铃。</p>'+
      f.chosen.map(a=>'<div class="ha-prize">'+cropIcon(a.id)+seedName(a.id)+'<strong>'+a.score+' 分</strong></div>').join("")+
      '<h4>'+rank+' · '+f.score+' / 300 分</h4>'+btn("claim",f.claimed?"本场已领奖":f.rank?"领奖 · "+f.prize+" 金":"还需 "+(3-f.chosen.length)+" 块田地",f.claimed||!f.rank?"disabled":"")+
      '<p>最高 '+r.best+' 分　·　获奖 '+r.prizes+' 次<br>异色 '+r.rare+' 次　·　巨型 '+r.giants+' 次</p></section>';
  }
  say(txt){this.e.host.querySelector(".ha-note").textContent=txt;}
  act(id){
    const [verb,arg]=id.split(":"),idx=Number(arg),e=this.e,s=this.s;
    if(this.fair){
      if(verb==="plot"&&s.cottage.plots[idx]){
        if(this.donor===null||this.donor===idx){
          this.donor=this.donor===idx?null:idx;this.refresh();
          return this.say(this.donor===null?"已取消选择":"选另一块发光的田，或再点一次取消。");
        }
        const error=pollinate(s,this.donor,idx);
        this.donor=null;
        if(error){this.refresh();return this.say(error);}
        this.done("授粉成功。异色可收三份，巨型可收五份。");
      }else if(verb==="claim"){
        if(!compete(s)){this.refresh();return this.say("本场还不能领取奖励");}
        this.done("丰收的喜讯传遍了铃谷。明天再来吧！");
      }
      return;
    }
    if(verb==="choosePet"&&stock21[idx]){this.selected=idx;this.refresh();return;}
    const i=this.selected,a=this.acre.herd[i];
    if(verb==="greet"&&a.owned){
      e.back();const mate=e.herd?.find(p=>p.i===i);
      if(mate){e.greeting=mate;e.go(mate);}
      return;
    }
    const error=animalAction(s,i,verb,Date.now(),verb==="name"?e.host.querySelector(".ha-barn-name").value.trim():"");
    if(error)return this.say(error);
    const note=a.name+({adopt:"搬进了牧场。",sleep:a.nap?"窝进了草堆里。":"轻轻睁开了眼。",lead:this.acre.lead===i?"跟在你身后。":"去玩耍了。",name:"记住了自己的名字。",feed:"吃到了喜欢的食物！",grass:"吃饱了。",rub:"凑过来蹭蹭你。",collect:"的礼物已放进食材篮。"}[verb]||"");
    this.done(note);
    if(verb==="lead"||verb==="sleep"||verb==="rub"||verb==="feed"||verb==="grass"){
      e.back();e.say(note);
      const actor=e.herd?.find(b=>b.i===i);
      if(actor&&verb==="rub")actor.exclaim=2;
      e.room.rig.triggerGesture("lookPet");
    }
  }
  done(txt){this.e.commit();this.refresh();this.say(txt);sound(732,.18,.018,1.42);}
  tick(dt){
    if(this.fair)return;
    this.update-=dt;
    if(this.update>0)return;
    this.update=.25;
    const host=this.e.host,a=this.acre.herd[this.selected],now=Date.now();
    host.querySelector(".ha-timer").textContent=!a.owned?"还没入住":a.due?(a.due>now?count(a.due,now)+" 秒后收获":"可以收取了"):a.nap>now?"正在休息":"等你来喂食";
    const button=host.querySelector('[data-action="home:collect"]');
    if(button)button.disabled=a.due>now;
  }
}
