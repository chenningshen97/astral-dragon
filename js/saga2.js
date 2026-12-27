// The story and the seasonal festival use independent save blocks. Replaying
// the campaign must never reset a crop, a companion, a hard-earned souvenir
// or the old game's ending. No node ever stores an actor or a callback.
import {gain} from "./story.js";
import {SAGA,FATES,CITIES,POINTS} from "./saga2Story.js";
import {TALES} from "./saga2Tales.js";
import {ALLIES,friendAction,friendCard} from "./saga2Friends.js";

const number=(n,max,d=0)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:d;
const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const node=a=>SAGA[a.chapter]?.nodes[a.step];
const sideCount=a=>a.side.filter(x=>x===3).length;
const inLane=(a,i)=>i%6<2||a.side[i-2]===3;
const bit=i=>1<<i;
const capMoney=n=>Math.min(1e14,n);
const note=t=>["手记",t], hero=t=>["露弥",t];
const scene=(title,lines,choices)=>choices?{title,lines,choices}:{title,lines};
const text=(title,...msgs)=>scene(title,msgs.map(note));
const skill=(s,key)=>Object.keys(s.sky.keymap||{}).find(k=>s.sky.keymap[k]===key)?.replace(/^(Key|Digit)/,"")||key.replace(/^(Key|Digit)/,"");
const retreat=s=>"按 "+skill(s,"KeyQ")+" 继续寻路。";

export function sagaState(raw) {
  const r=raw||{}, ending=number(r.ending,FATES.length);
  const chapter=ending?SAGA.length:number(r.chapter,SAGA.length-1);
  const story=SAGA[chapter];
  const step=story?number(r.step,story.nodes.length-1):0;
  const current=story?.nodes[step];
  const side=array(TALES.length,i=>number(r.side?.[i],3));
  const bond=array(4,i=>number(r.bond?.[i],100));
  const party=number(r.party,3,-1);
  const track=number(r.track,TALES.length-1,-1);
  const mask=current?.items?number(r.mask,bit(current.items.length)-2):0;
  return {
    chapter,step,mask,ending,cycle:number(r.cycle,999)||1,
    album:number(r.album,7)|(ending?bit(ending-1):0),
    motif:current?.code?number(r.motif,current.code.length-1):0,
    visited: number(r.visited,63),
    decisions:array(SAGA.length,i=>i>chapter?-1:number(r.decisions?.[i],1,-1)),
    side, track:track>=0&&side[track]!==3&&inLane({side},track)?track:-1,
    notes:array(TALES.length,i=>side[i]===3?number(r.notes?.[i],1):0),
    work:array(TALES.length,i=>{
      const t=TALES[i].task;
      if(side[i]!==1)return 0;
      if(t.finds)return number(r.work?.[i],t.finds.length-1);
      if(t.code)return number(r.work?.[i],t.code.length-1);
      if(t.start!==undefined){
        const value=number(r.work?.[i],7,t.start);
        return value===t.target?t.start:value;
      }
      return 0;
    }),
    party:bond[party]>0?party:-1,bond,
    house:array(4,i=>bond[i]>=60&&r.house?.[i]===true),
    letters:array(4,i=>number(r.letters?.[i],Math.floor(bond[i]/20))),
    replies:array(4,i=>number(r.replies?.[i],31)&(bit(Math.floor(bond[i]/20))-1)),
    outings:array(4,i=>number(r.outings?.[i],63))
  };
}
const mainId=a=>"book"+a.chapter+"s"+a.step;
const place=(id,kind,label,x,y)=>({id,saga:id,kind,label,x,y});
const anchor=(a,n)=>n.items?n.items.findIndex((_,i)=>!(a.mask&bit(i))):-1;
const sidePoint=(i,atTarget)=>[atTarget!==!!(i%2)?918:604,i%2?616:426];
const friendPoint=[603,526];
const sideZone=i=>7+Math.floor(i/6);
const allyFor=z=>z>=8&&z<=11?z-8:-1;
function mainMark(a,n,j) {
  const id=mainId(a), item=n.items?.[j];
  const label=item?item[1]:n.label;
  return {...place(id+(item?"x"+j:""),"main",label,...POINTS[item?item[0]:n.p]),boss:n.boss};
}
function sideMark(a,i) {
  const t=TALES[i], state=a.side[i];
  const mark=state===1?t.task.finds?.[a.work[i]]?.[0]||t.site:state===2?"交还 · "+t.who:t.who;
  const point=sidePoint(i,state===1);
  const finding=state===1&&t.task.finds;
  if(finding)point[0]+=(i%2?1:-1)*a.work[i]*118;
  return place("tale"+i+"s"+state+(finding?"x"+a.work[i]:""),"side",mark,...point);
}
function primary(a) {
  const c=SAGA[a.chapter], n=node(a);
  if(!n)return {...place("terminal","main",FATES[a.ending-1].name,...POINTS[7]),zone:12,title:"尾声 · 云上铃都"};
  const v=mainMark(a,n,anchor(a,n));
  let label=v.label;
  if(n.items)label=n.label+" · "+label;
  if(n.left!==undefined)label="在主线留影石站稳 4 秒，再去"+label;
  return {...v,title:chapterTitle(a),zone:c.zone,label};
}
const chapterTitle=a=>"第"+(a.chapter+1)+"章 · "+SAGA[a.chapter].title;
export function sagaGoal(s){
  const a=s.sky.saga,i=a.track;
  if(i<0)return primary(a);
  return {...sideMark(a,i),zone:sideZone(i),title:"支线 · "+TALES[i].name};
}
export function sagaSites(s){
  const z=s.zone;
  if(z<7||z>12)return [];
  const a=s.sky.saga, list=[], n=node(a), main=SAGA[a.chapter];
  if(main?.zone===z){
    if(n.items)n.items.forEach((_,j)=>{if(!(a.mask&bit(j)))list.push(mainMark(a,n,j));});
    else list.push(mainMark(a,n));
    if(n.left!==undefined)list.push(place("plate"+mainId(a),"side","主线留影石",...POINTS[n.left]));
  }else if(!main&&z===12)list.push(primary(a));
  const start=(z-7)*6;
  for(let i=start;i<start+6;i++)if(a.side[i]!==3&&inLane(a,i)){
    list.push(sideMark(a,i));
    if(a.side[i]===1&&TALES[i].task.echo)list.push(place("plate"+i,"side","委托留影石",...sidePoint(i,false)));
  }
  const j=allyFor(z);
  const landmark=branchIn(a,z);
  if(landmark)list.push(place("after"+z,"side",landmark[0],918,526));
  if(j>=0&&a.party!==j)list.push({...place("friend"+j,"friend",ALLIES[j].name,...friendPoint),friend:j});
  return list;
}

// Each district keeps a visible, visitable trace of an earlier decision.
const traces=[
  [2, ["迟迟的茶铺","迟迟","她真的回来了。那天要是没坐下来喝茶，我可能就和妈妈错过了。"],
     ["迟迟的早市","迟迟","三碗豆浆、一个饭团！下次来，咱俩一起看店，我教你用算盘。"]],
  [3, ["木剑道场","璃音","剑尖再低一点。很好，你也学会摘花了。"],
     ["纸船渡口","璃音","每天放走一只纸船，总有一天，能找到海那边的那个人。"]],
  [4, ["双灯码头","洛笙","两艘船我都修好了。下次一起出海，一艘载人，一艘装鱼。"],
     ["落潮长阶","洛笙","好多年没见过孩子们赤脚跑下石阶了。第一串脚印还留在这儿。"]],
  [5, ["披风里的幼龙","霜翎","它只肯枕着你的披风睡。我给你做了件新的，把旧的留给它好不好？"],
     ["龙崽暖棚","霜翎","这孩子总是跟着我。你看，我的护腕上全是它的牙印。"]],
  [6, ["母树的钟楼","阿绒","把耳朵贴在树干上，隔这么远，也能听见铃谷的钟声。"],
     ["树上的家","阿绒","你画的那扇窗长出新叶子了。有一天，墙上也会有春天吧。"]],
  [10, ["检票长廊","迟迟","车票握在自己手里，才知道原来路上每一站都可以下车。"],
     ["七千张座椅","迟迟","刚发现第一排右边的座椅下面刻着我的小名。那是爸爸以前给我留的位置。"]]
];
function branchIn(a,z){
  const [index,...variants]=traces[z-7];
  return variants[a.decisions[index]];
}

// Chapter completion alone pays the main reward. The choices remain on the
// page until confirmed, so closing an overlay never chooses for the player.
function pay(s,xp,coins,ore){
  const levels=gain(s,xp,coins);
  s.coins=capMoney(s.coins);
  s.ore=capMoney(s.ore+ore);
  return note("经验 +"+xp+"　星币 +"+coins+"　星矿 +"+ore+(levels?"　等级 +"+levels:""));
}
function finishBeat(s,lines){
  const a=s.sky.saga, c=SAGA[a.chapter], i=allyFor(c.zone), title=chapterTitle(a);
  a.motif=0;a.mask=0;
  a.step++;
  const out=lines.slice();
  if(a.step===c.nodes.length){
    const n=++a.chapter;
    a.step=0;
    out.push(pay(s,85+25*n,100+28*n,2+Math.ceil(n/2)));
    if(i>=0){
      const bonus=Math.min(12,100-a.bond[i]);
      a.bond[i]+=bonus;
      if(bonus)out.push(note(ALLIES[i].name+"好感 +"+bonus+"。可在「旅伴」中邀请同行。"));
    }
    if(SAGA[n])out.push(note(chapterTitle(a)+"　去"+CITIES[SAGA[n].zone-7]+"，"+SAGA[n].nodes[0].label+"。"));
  }
  return scene(title,out);
}
function hasEcho(actor,point){
  return actor&&Math.hypot(point[0]-actor.x,point[1]-actor.y)<106;
}
function instructions(s,target,secondary){
  return "在「"+(secondary?"委托":"主线")+"留影石」上站稳 4 秒，走到「"+target+"」，按 "+skill(s,"Digit0")+" 让过去的你重现，立刻按 "+skill(s,"KeyF")+" 互动。";
}
function touchGate(s,target,clue,secondary=false){
  return text("时之回响 · "+target,clue,instructions(s,target,secondary),"若未赶上，等回响冷却后再试。");
}
function showLock(title,lines,buttons,code,state,key,choice,hint){
  const pos=state[key];
  const cue=lines[lines.length-1][1];
  if(Number.isInteger(choice)&&buttons[choice]!==undefined){
    if(Number(code[pos])!==choice){
      state[key]=0;
      return scene(title,[note("声音散开了，重新来过。"+hint+"　"+cue)],buttons);
    }
    state[key]++;
    if(state[key]===code.length){state[key]=0;return null;}
  }
  const j=state[key];
  if(!j)return scene(title,lines,buttons);
  const played=Array.from(code.slice(0,j),x=>buttons[Number(x)]).join(" → ");
  // Keep the next input immediately available during a run of notes.
  return scene(title,[note("已奏 "+j+" / "+code.length+"　"+played+"。　"+cue)],buttons);
}
const thirdOpen=a=>a.bond.every(x=>x>=40)&&sideCount(a)>=6;
function endingAt(s,n,choice){
  const a=s.sky.saga, special=thirdOpen(a);
  const options=FATES.slice(0,special?3:2).map(v=>v.action);
  if(!Number.isInteger(choice)||!options[choice]){
    const lines=n.lines.slice();
    if(!special)lines.push(note("还有一条路。四位朋友好感均达 40，并完成 6 条支线，可托付更多人的时间。现在离开也可以回来决定。"));
    return scene("终幕 · 第十三站台",lines,options);
  }
  a.ending=choice+1;a.album|=bit(choice);a.track=-1;
  const date=FATES[choice];
  const finish=finishBeat(s,[...date.lines,...outcomes(a)]);
  finish.title="结局 · "+date.name;
  finish.lines.push(note("本周目已落幕。保留家园与养成，在云上手记里可重温结局或另开一程。"));
  return finish;
}
function outcomes(a){
  const tail=[];
  if(a.decisions[0]===0)tail.push(["迟迟","你给我的半张票，折成的船已经漂到家了。"]);
  else tail.push(["迟迟","我攥了一路。摊开手，那个名字还在。"]);
  if(a.decisions[8]===0)tail.push(["霜翎","短剑还给你。下一次也要记得回头。"]);
  else tail.push(["霜翎","我和迟迟约好了。在下一个真正的清晨，一起看日出。"]);
  if(a.decisions[9]===1)tail.push(["米菈","桥上最后一盏灯亮了。上面写着「再见」。"]);
  else tail.push(["米菈","车站旁的早餐铺又开张了。去吧，趁米糕还热。"]);
  return tail;
}
function chapterAct(s,id,choice,actor){
  const a=s.sky.saga, n=node(a), title=chapterTitle(a);
  if(n.items){
    const j=n.items.findIndex((_,j)=>id===mainId(a)+"x"+j);
    a.mask|=bit(j);
    const [,label,read]=n.items[j];
    if(anchor(a,n)<0)return finishBeat(s,[[label,read],note(n.label+" · 全部找到。")]);
    return scene(label,[[label,read],note("接着去找"+n.items[anchor(a,n)][1]+"。")]);
  }
  if(n.final)return endingAt(s,n,choice);
  if(n.boss!==undefined)return {...scene(title,n.lines),boss:n.boss};
  if(n.left!==undefined){
    if(!hasEcho(actor,POINTS[n.left]))return touchGate(s,n.label,n.lines[0][1]);
    return finishBeat(s,[...n.lines,hero("回响还在。趁现在！"),note("两道影子碰在一起，机关应声开启。")]);
  }
  if(n.buttons){
    const playing=showLock(title,n.lines,n.buttons,n.code,a,"motif",choice,n.hint);
    return playing||finishBeat(s,[hero("正是这个顺序。"),note(n.label+" · 完成。")]);
  }
  if(n.answers){
    if(!Number.isInteger(choice)||!n.answers[choice])return scene(title,n.lines,n.answers.map(([name])=>name));
    a.decisions[a.chapter]=choice;
    const [line,msg]=n.answers[choice];
    return finishBeat(s,[hero(line),["旧日回声",msg]]);
  }
  const lines=n.lines.slice();
  if(a.chapter===0&&a.step===0&&s.ending!==null){
    lines.unshift(["米菈",s.ending===1?"别吵醒「晚安」。我们自己的歌声，已经够把你送到云上了。":"这班夜我替你守。等你回来，可要讲给我们听。"]);
  }
  if(a.chapter===2&&a.step===4&&a.decisions[2]===1)lines.push(["迟迟","开张第一天剩的米糕我替你包好了，揣兜里，别凉了。"]);
  if(a.chapter===8&&a.step===0&&a.decisions[5]===1)lines.push(["璃音","信封里有一小截红绳。是那只幼龙咬下来的吧。"]);
  return finishBeat(s,lines);
}

export function sagaWin(s,boss){
  const a=s.sky.saga,c=SAGA[a.chapter],n=node(a);
  if(!Number.isInteger(boss)||s.zone!==c?.zone||n?.boss!==boss)return null;
  return finishBeat(s,n.after);
}


// Optional tales alternate between two signposts per district, so the six
// residents never obstruct one another or the chapter's three search spots.
function taskHint(t){
  const v=t.task;
  if(v.key)return "带上农场的"+v.crop+"，或向摊主买一份。";
  if(v.finds)return "依次寻找"+v.finds.map(x=>x[0]).join("、")+"。";
  if(v.echo)return "在委托留影石站稳 4 秒，再去"+t.site+"使用回响。";
  return v.clue;
}
function solved(a,i,line){
  const t=TALES[i];
  a.side[i]=2;a.work[i]=0;
  return scene(t.name,[hero(line),note("回到"+t.who+"身边交谈。")]);
}
const toggleMasks=[3,7,6];
function sideAct(s,i,choice,actor){
  const a=s.sky.saga,t=TALES[i],task=t.task;
  const title=t.name;
  if(a.side[i]===0){
    if(choice!==0)return scene(title,[[t.who,t.request],note(taskHint(t))],["接下委托"]);
    a.track=i;a.side[i]=1;a.work[i]=task.start??0;
    return text(title,taskHint(t),retreat(s));
  }
  if(a.side[i]===2){
    if(choice!==0&&choice!==1)return scene(title,[[t.who,t.after]],t.vows.map(v=>v[0]));
    const [line,msg]=t.vows[choice];
    a.notes[i]=choice;
    a.side[i]=3;
    if(a.track===i)a.track=-1;
    const j=allyFor(s.zone),out=[hero(line),["旧日回声",msg],note("纪念物 · "+t.souvenir),pay(s,48+3*i,76+6*i,3+i%3)];
    if(j>=0&&a.bond[j]>0&&a.bond[j]<100){
      const bonus=Math.min(8,100-a.bond[j]);a.bond[j]+=bonus;
      out.push(note(ALLIES[j].name+"好感 +"+bonus));
    }
    return scene(title,out);
  }
  a.track=i;
  if(task.echo){
    return hasEcho(actor,sidePoint(i,false))?solved(a,i,"这一次两边同时动了！"):touchGate(s,t.site,task.clue,true);
  }
  if(task.finds){
    const [key,found]=task.finds[a.work[i]++];
    if(a.work[i]===task.finds.length)return solved(a,i,found);
    return scene(title,[[key,found],note("下一件 · "+task.finds[a.work[i]][0]+"。"+retreat(s))]);
  }
  if(task.key){
    const p=s.cottage.pantry,k=task.key,qty=p[k]||0;
    if(choice===0&&qty>0){p[k]--;return solved(a,i,"用自己种的"+task.crop+"做好了"+task.recipe+"。");}
    if(choice===1&&s.coins>=task.price){s.coins-=task.price;return solved(a,i,"跟小摊借了锅，终于做成"+task.recipe+"了。");}
    const messages=[note(task.crop+" × "+qty+"　星币 "+s.coins),[t.who,t.request]];
    if(choice===0)messages.push(note("储藏室里没有"+task.crop+"，先去农场收成吧。"));
    if(choice===1)messages.push(note("星币不足。"));
    return scene(title,messages,["取用自家"+task.crop+" ×1","买一份 · "+task.price+" 星币"]);
  }
  const lines=[[t.who,task.request||t.request],note(task.clue)];
  const picked=Number.isInteger(choice)&&task.buttons[choice]!==undefined;
  if(task.code){
    const lock=showLock(title,lines,task.buttons,task.code,a.work,i,choice,"这次从「"+task.buttons[task.code[0]]+"」开始。");
    return lock||solved(a,i,"一个音也没落下。");
  }
  if(task.start!==undefined){
    if(picked)a.work[i]^=toggleMasks[choice];
    if(a.work[i]===task.target)return solved(a,i,"好了，现在每一束光都各得其所。");
    const glyph=m=>task.buttons.map((v,j)=>m&bit(j)?"●":"○").join("　");
    const board=note("现在 "+glyph(a.work[i])+"　　 目标 "+glyph(task.target)+"　　拨动一盏灯，会同时翻转它和紧邻的灯。● 亮，○ 暗。");
    return scene(title,picked?[board]:[...lines,board],task.buttons);
  }
  if(picked&&task.right===choice)return solved(a,i,"我知道了。是「"+task.buttons[choice]+"」！");
  if(picked)lines.push(note(task.hint));
  return scene(title,lines,task.buttons);
}
function resetBook(s,choice){
  const a=s.sky.saga;
  if(!a.ending)return text("再启程","先完成当前一程吧。");
  if(choice!==0)return scene("再启程 · 第 "+(a.cycle+1)+" 周目",[
    note("重置十二章主线与本次决定，回到云上铃都的第一张车票。"),
    note("保留旧大陆的剧情、已达成的结局、支线、养成、装备、家园与同伴。")],["确认重开主线"]);
  Object.assign(a,{chapter:0,step:0,ending:0,visited:0,cycle:Math.min(999,a.cycle+1),motif:0,mask:0,track:-1});
  a.decisions.fill(-1);
  return text("第 "+a.cycle+" 周目","有雨滴逆着风向上飞。回云上铃都，去找那张逆行的车票。");
}

export function sagaAct(s,id,choice=-1,actor=null){
  const a=s.sky.saga;
  if(id==="resetBook")return resetBook(s,choice);
  if(id==="followBook"||id==="terminal"){
    a.track=-1;
    if(a.ending)return scene("结局 · "+FATES[a.ending-1].name,FATES[a.ending-1].lines);
    const goal=primary(a);
    return text(goal.title,CITIES[goal.zone-7]+" · "+goal.label,retreat(s));
  }
  const finale=/^fate([0-2])$/.exec(id);
  if(finale&&(a.album&bit(+finale[1]))){
    const f=FATES[+finale[1]];
    return scene("回忆 · "+f.name,f.lines);
  }
  const watch=/^pursue(\d{1,2})$/.exec(id);
  if(watch){
    const i=+watch[1],t=TALES[i];
    if(t&&inLane(a,i)){
      if(a.side[i]===3)return scene(t.souvenir,[[t.who,t.after],hero(t.vows[a.notes[i]][0]),["旧日回声",t.vows[a.notes[i]][1]]]);
      a.track=i;
      return text("追踪 · "+t.name,CITIES[sideZone(i)-7]+" · "+sideMark(a,i).label,taskHint(t),retreat(s));
    }
  }
  const companion=friendAction(s,id,choice);
  if(companion)return companion;
  // Choices retain their site id. An old click cannot claim a second reward,
  // answer another prompt or skip a chapter from a different district.
  const site=sagaSites(s).find(o=>o.id===id);
  if(site){
    if(site.kind==="main")return chapterAct(s,id,choice,actor);
    if(id.startsWith("plate")){
      const target=id.startsWith("platebook")?node(a).label:TALES[Number(id.slice(5))].site;
      return touchGate(s,target,"关闭这页后再计时。",!id.startsWith("platebook"));
    }
    if(id.startsWith("after")){
      const j=s.zone-7,[title,who,words]=branchIn(a,s.zone);
      const lines=[[who,words]];
      if(!(a.visited&bit(j))){
        a.visited|=bit(j);
        s.ore=capMoney(s.ore+3);
        lines.push(note("旧地重游　·　星矿 +3"));
      }
      return scene(title,lines);
    }
    if(site.kind==="side")return sideAct(s,+id.slice(4).split("s")[0],choice,actor);
  }
  return text("手记","此处的故事已经翻页。",retreat(s));
}

export function sagaPanel(s,btn){
  const a=s.sky.saga, goal=primary(a), action=(id,label)=>btn("saga2:"+id,label);
  const line=(title,txt,button="")=>'<div class="sagaLine2"><div><b>'+title+'</b><small>'+txt+'</small></div>'+button+'</div>';
  const journal=SAGA.map((c,i)=>'<span style="display:inline-block;margin:3px 14px 3px 0;color:'+
    (a.chapter>i?"#8edbc6":a.chapter===i?"#ffdaa4":"#a6a8cb")+'">'+(i+1)+"　"+(i<=a.chapter?c.title:"未抵达")+'</span>').join("");
  const starts=SAGA.slice(0,a.chapter).reduce((n,c)=>n+c.nodes.length,0)+a.step;
  const total=SAGA.reduce((n,c)=>n+c.nodes.length,0);
  const pages=line(goal.title,CITIES[goal.zone-7]+" · "+goal.label+"　　旅程 "+starts+" / "+total,action("followBook",a.ending?"回顾结局":"追踪主线"))+
    '<details style="padding:8px 0"><summary>十二章　·　第 '+a.cycle+' 周目</summary>'+journal+'</details>';
  const endings='<div class="options">'+FATES.map((f,i)=>a.album&bit(i)?action("fate"+i,f.name):"").join("")+(a.ending?action("resetBook","再启程"):"")+'</div>';
  const tales=CITIES.map((town,j)=>{
    const offset=6*j;
    const done=a.side.slice(offset,offset+6).filter(n=>n===3).length;
    const rows=TALES.slice(offset,offset+6).map((t,k)=>{
      const i=k+offset,status=a.side[i],label=a.track===i?"◆ ":"";
      if(!inLane(a,i))return line("未拆的委托","先完成「"+TALES[i-2].name+"」");
      if(status===3)return line("✓ "+t.name,"藏品 · "+t.souvenir,action("pursue"+i,"读后记"));
      return line(label+t.name,["去找"+t.who,taskHint(t),"把发现告诉"+t.who][status],action("pursue"+i,label?"追踪中":"追踪"));
    }).join("");
    return '<details style="padding:9px 0" '+(j===s.zone-7||j===Math.floor(a.track/6)?"open":"")+'><summary>'+town+'　 ·　'+done+' / 6</summary>'+rows+'</details>';
  }).join("");
  return '<div class="sagaJournal2"><div class="sagaBanner2" style="background-image:var(--tint),url(./art/realm'+(goal.zone-7)+'.webp)">'+
    pages+'<div class="sagaMeter2"><i style="width:'+starts*100/total+'%"></i></div>'+endings+'</div>'+
    '<h3>旅伴</h3><p>默契 60 按 '+skill(s,"KeyN")+' 合击。好感 40 后，攒满默契可与小满或青羽联手施放三人终结技。好感 60 开放入住，80 解锁服装。</p>'+
    '<div class="threadGrid2">'+ALLIES.map((_,i)=>friendCard(s,i,action)).join("")+'</div>'+
    '<h3>沿途委托　'+sideCount(a)+' / 36</h3><p>达成六件委托，且四位旅伴好感均达 40，可在终章作出第三种选择。</p><div class="sagaTales2">'+tales+'</div></div>';
}
