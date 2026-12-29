import {FOUR,spiritAction,countSpirits,stageArt,tierOf} from "./spirits217.js";
import {bedCosts,bedNames,dishes218,mealBonus,feedDish,upgradeBed} from "./homeNest218.js";
import {drawCare} from "./tender218.js";
import {drawAnimal} from "./spiritArt217.js";
import {drawBed218} from "./homeScenery218.js";
import {lifeIcon} from "./lifeArt.js";
import {propIcon} from "./estateAtlas.js";
import {paintBackdropLight} from "./weather.js";
import {glint} from "./actors.js";
import {sound} from "./audio.js";

const button=(key,label,flags="")=>'<button data-action="home:care:'+key+'" '+flags+'>'+label+'</button>';
const stages=["幼年","成长","觉醒"];
const props=["nest","nest","rest","rest"];
const tray={x:239,y:362,level:1,turn:0};
export class PetLodge{
  constructor(e){
    this.e=e;this.room=e.room;this.tab="parkCare";
    this.mode="";this.age=0;this.clock=0;
    this.select(e.careId);
  }
  select(i){
    if(!Number.isInteger(i)||!FOUR[i])return;
    this.e.careId=i;
    this.mode=this.e.sky.night&&this.e.s.spirits.pack[i].owned?"rest":"";
    this.age=0;
    this.refresh();
  }
  refresh(){
    const e=this.e,s=e.s,i=e.careId,v=s.spirits.pack[i],a=FOUR[i],q=s.cottage.refuge;
    const b=q.beds[i],cost=bedCosts[b.level],{score,need}=countSpirits(s);
    const panels=FOUR.map((item,n)=>button("pick:"+n,item.nick+'<small>'+item.name+'</small>','aria-pressed="'+(i===n)+'"')).join("");
    const meal=dishes218.map((dish,j)=>button("meal:"+j,
      lifeIcon("fish"+j)+'<span>'+dish.name+' ×'+q.dishes[j]+'<small>'+(j===i?"最爱 · ":"")+'灵契 +'+mealBonus(s,i,j)+'</small></span>',
      !q.dishes[j]||v.xp>=300?'disabled':'')).join("");
    const upgrade=cost===undefined?'<b>已满级</b>':button("bed",(b.level?"升级":"安放")+' · '+cost+' 金',cost>s.coins?"disabled":"");
    const home='<div class="lodgeBed">'+propIcon(props[b.level])+'<span>'+bedNames[b.level]+'<small>'+
      (b.level?'每次喂食额外 +'+(3*b.level)+' 灵契':'安放小窝，让它安心入眠')+'</small></span>'+upgrade+'</div>';
    const bond=v.xp>=300?"灵契圆满":v.xp>=180?"已觉醒":"再积累 "+((v.xp<55?55:180)-v.xp)+" 灵契"+(v.xp<55?"长大":"觉醒");
    const pact=need<=score;
    e.host.innerHTML=`<section class="lodge218">
      <figure><canvas width="960" height="900" aria-label="${a.name}与露弥"></canvas>
        <figcaption><small>灵 兽 乐 园　·　竹 亭</small><strong>${a.nick}</strong><p>${a.place}　/　${a.class}</p></figcaption>
        <div class="lodgeTip" role="status">${a.line}</div>
      </figure>
      <div class="lodgeBook">
        <header><strong>灵兽小筑</strong><span>${s.coins} 金</span><button data-action="home:back" aria-label="回到乐园">×</button></header>
        <nav>${panels}</nav>
        ${v.owned?`
          <div class="lodgeBond"><span>${stages[tierOf(v)]} · ${bond}</span><b>${v.xp} / 300</b></div>
          <div class="lodgeMeter"><i style="width:${v.xp/3}%"></i></div>
          <div class="lodgeGestures">${button("pet","摸摸")}${button("hug","抱一抱")}${button("rest","依偎")}${button("follow",s.spirits.active===i?"回巢":"随行")}</div>
          ${home}
          <div class="lodgeBond">随身食盒 <small>选择一道料理喂食</small></div>
          <div class="lodgeMeals">${meal}</div>
          <p>小屋厨房可烹饪鱼肉料理。在乐园拖动小窝，按 R 转向。按 Q 抛花球。</p>
        `:`
          <section class="lodgePact">
            <strong>${a.name} · ${a.move}</strong>
            <p>${a.art[0]}。结缘后会随你冒险，休息时会回到这里。</p>
            <p>${!need?"第一份灵契无需消耗材料。":"结缘进度　"+score+" / "+need+"<br>培养其他伙伴、收集足迹就能结识新伙伴。"}</p>
            ${button("pact","与"+a.nick+"结缘",pact?'':'disabled')}
          </section>
        `}
      </div>
    </section>`;
    this.tip=e.host.querySelector(".lodgeTip");
    this.c=e.host.querySelector("canvas").getContext("2d");
    this.tick(0);
  }
  say(line){this.tip.textContent=line;}
  key(k){
    if(k==="ArrowLeft"||k==="ArrowRight")this.select((this.e.careId+(k==="ArrowLeft"?3:1))%4);
  }
  act(id){
    const [prefix,key,n]=id.split(":");
    if(prefix!=="care")return;
    const e=this.e,s=e.s,i=e.careId,v=s.spirits.pack[i];
    if(key==="pick")return this.select(Number(n));
    if(!v.owned&&key!=="pact")return;
    let note,mode="",persist=true;
    if(key==="bed")note=upgradeBed(s,i);
    else if(key==="meal"){
      note=feedDish(s,i,Number(n));
      mode="feed";
      if(note)note+="　"+dishes218[n].flavour;
    }else if(key==="hug"||key==="rest"){
      mode=key;persist=false;
      note=key==="hug"?"它用脑袋蹭了蹭你的脸。":"嘘，听见绵长的呼吸声了吗？";
    }else if(key==="follow"||key==="pet"||key==="pact"){
      note=spiritAction(s,i,key);
      mode=key==="pact"?"hug":key==="pet"?"pet":"";
      if(key==="pet"&&!note){note="还想再摸一会儿。";persist=false;}
    }
    if(!note)return;
    if(persist)e.commit();
    this.mode=mode;this.age=0;
    sound(530+i*76,.15,.024,1.32);
    this.refresh();
    this.say(note);
  }
  tick(dt){
    const e=this.e,c=this.c,i=e.careId,v=e.s.spirits.pack[i],b=e.s.cottage.refuge.beds[i];
    this.clock+=dt;this.age+=dt;
    const lite=e.reduced||e.low,t=e.reduced?1:this.clock;
    const bg=e.assets?.jadeThicket;
    c.setTransform(2,0,0,2,0,0);
    if(bg?.width)c.drawImage(bg,-365,-13,1082,680);
    else {c.fillStyle="#356963";c.fillRect(0,0,480,450);}
    paintBackdropLight(c,e.sky,480,450);
    if(this.mode&&(this.age<3||this.mode==="rest")&&e.assets?.tender218){
      const age=this.mode==="rest"?t%3:this.age;
      drawCare(c,e.assets,i,stageArt(v),239,343,244,1,this.mode,age,lite,v.gear);
    }else{
      if(b.level){tray.level=Math.min(b.level,2);drawBed218(c,tray,i,t);}
      drawAnimal(c,i,stageArt(v),240,352,277,1,t,lite,0,0,"",-1,true,v.gear);
    }
    if(!lite)for(let j=0;j<13;j++)
      glint(c,42+(j*73)%397+9*Math.sin(j+t),347-(j*57+t*22)%300,3+2*Math.cos(t*4+j),.25,.67);
  }
}
