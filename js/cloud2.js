// Atelier 2.1
import {hudOptions,hudModes,hudScales} from "./desktop217.js";
import {fittingPanel,fit21,silkImage} from "./couture21.js";
import {sagaPanel,sagaAct,sagaGoal,sagaWin} from "./saga2.js";
import {ALLIES} from "./saga2Friends.js";
import {SKY_NAMES,controls,displayKey,swapKeys,suits,tones,shops,stage2,phases,traits,explored,events,worldEvent,startCross,PETS} from "./sky2.js";
import {actions,errands,jobHint,finishJob,contract,collect,buy,patrons,prices,gifts,inside,outside,companionPose,unlocked} from "./cloudPlay2.js";
import {startDuel,abandonDuel,handleDuel,duelPanel,castEcho} from "./duel2.js";
import {museumPanel,museumAction,title2} from "./museum2.js";
import {prepareOutfit} from "./wardrobe.js";
import {weatherAt} from "./weather.js";

const nav={book:"启程",saga:"故事与旅伴",dest:"云舟",duels:"武殿",silk:"衣橱",pack:"灵宠",guild:"公会",museum:"博物馆",keys:"按键与界面"};
const tile=(name,x,y,i,size=118)=>'<i class="vignette2" style="--w:'+size+'px;background-image:url(./art/'+name+'2.webp);background-size:'+x*100+'% '+y*100+'%;background-position:'+(i%x)*100/(x-1)+'% '+(y===1?0:Math.floor(i/x)*100/(y-1))+'%"></i>';
const card=(title,body,tools="",pic="")=>'<article class="cloudCard">'+pic+'<h3>'+title+'</h3><p>'+body+'</p>'+tools+'</article>';
const grid=html=>'<div class="cloudGrid">'+html+'</div>';
const cmd=(id,txt,main=false,disabled=false)=>'<button class="btn '+(main?"primary":"")+'" data-action="sky:'+id+'" '+(disabled?"disabled":"")+'>'+txt+'</button>';
const intro=(kicker,head,p,actions="")=>'<section class="prologue"><small>'+kicker+'</small><h2>'+head+'</h2><p>'+p+'</p>'+actions+'</section>';
const locationText=s=>s.isles?.inside?
 (s.snow222?.inside?"永冬雪域":s.garden221?.inside?(s.den222?.inside?"云栖小屋":"浮空家园"):"浮空群岛"):s.zone>=7?SKY_NAMES[s.zone-7]:"铃谷";
const physical=new WeakMap();
export function label(s,k){
 const map=s.sky.keymap;
 let reverse=physical.get(map);
 if(!reverse){
  reverse={};for(const code of Object.keys(controls))reverse[map[code]||code]=displayKey(code);
  physical.set(map,reverse);
 }
 return reverse[k]||displayKey(k);
}
let lastMap=null;
export function reflectKeys(s){
 if(document.body.dataset.cloudHud!==String(s.sky.hud))document.body.dataset.cloudHud=String(s.sky.hud);
 if(s.sky.keymap===lastMap)return;
 lastMap=s.sky.keymap;
 for(const el of document.querySelectorAll("#hud kbd:not(#spellKey),#menu [data-key]")){
  const custom=el.dataset.key!=null;
  const original=el.dataset.bellKey??=(custom?el.dataset.key:el.textContent);
  const code=Object.keys(controls).find(k=>displayKey(k)===original);
  if(!code)continue;
  if(custom)el.dataset.key=label(s,code);else el.textContent=label(s,code);
 }
}
function journal(s,key,btn,waiting){
 const a=s.sky,c=a.saga,b=a.battle,t=sagaGoal(s),i=s.zone-7;
 const aim=cmd("track","启程　"+label(s,"KeyQ"),true);
 if(key==="saga")return '<section class="story2">'+sagaPanel(s,btn)+'</section>';
 if(key==="museum")return museumPanel(s,btn);
 if(key==="book")return intro("第二卷　　 /　　 第十三声钟响",t.title,SKY_NAMES[t.zone-7]+"　·　"+t.label,aim+cmd("saga","翻阅手记"))+
 grid(card("月下花火　·　F6","万灯河畔，八重花火。读一封十年后寄来的信。",btn("hanabi","漫步长街")+btn("diary","旅行日记　F7"))+
 card("武殿 · 星塔 "+b.floor+" 层","六类兵器，十二条流派，八位守关人和四位世界首领。记录最近四秒的动作，按 "+label(s,"Digit0")+" 唤回旧影。",cmd("duels","启封武殿"))+
 card("旅伴 · "+c.side.filter(v=>v===3).length+" / 36","从云海到永冬，旅途中结识的朋友会写信，也能一起回家。",cmd("saga","拜访旅伴"))+
 card("公会 · "+a.jobs.reduce((x,y)=>x+y,0)+" 份委托",jobHint(s),cmd("guild","前往公会")))+
 '<div class="options">'+cmd("dest","云舟航线")+btn("map","世界地图")+cmd("travel:0","回到铃谷")+btn("settings","设置与存档")+'</div>';
 if(key==="dest")return '<p>云舟停靠于各地的东侧。西侧的秘径藏着风印，沿途还有只在特定天气开启的宝箱。</p>'+grid(SKY_NAMES.map((name,j)=>{
  const w=weatherAt({...s,zone:7+j});
  return '<button class="island2" data-action="sky:travel:'+(j+7)+'" style="background-image:linear-gradient(0deg,#110e29e8,transparent 80%),url(./art/realm'+j+'.webp)"><small>'+w.phaseName+" · "+w.weatherName+'</small><strong>'+name+(j===i?"　◆":"")+'</strong><span>探索 '+explored(s,j+7)*20+'%　·　'+(j===t.zone-7?"当前目标":PETS[j]+"出没")+'</span></button>';
 }).join(""))+cmd("travel:0","返回铃谷");
 if(key==="silk")return fittingPanel(s,suits,tones,unlocked,tile);
 if(key==="pack")return btn("sp:open","灵兽庭　·　四象结缘与年兽化形")+'<div class="chum2">'+tile("duets",3,3,2,165)+'<div><h2>小年兽　·　'+(s.nian.wins?phases[stage2(s)]:"尚未相遇")+'</h2><p>'+(s.nian.wins?"亲密 "+s.nian.bond+" / 90　·　相伴 "+a.care+" 次　·　每 15 秒亲密成长一次。满亲密再相伴 6 / 18 次可觉醒圣兽 / 神兽守护。":"击败铃谷年集的岁焰年兽后，在这里和它一起玩耍。")+'</p>'+
 (s.nian.wins?actions.concat("堆雪人").map((n,j)=>cmd("pose:"+j,n,false,j===9&&weatherAt(s).weather!=="snow")).join(""):"")+'</div></div><p>每一座岛都住着一只灵宠。每分钟投喂一次，三次后可以邀请它同行。</p>'+
 grid(PETS.map((p,j)=>card(p+"　"+a.tame[j]+" / 3",traits[j],a.tame[j]>=3?cmd("pet:"+j,j===a.pet?"休息":"同行",j===a.pet):cmd("travel:"+(j+7),SKY_NAMES[j]),tile("pets",3,2,j,94))).join(""));
 if(key==="guild")return intro("云上公会　　 /　　 累计 "+a.jobs.reduce((x,y)=>x+y,0)+" 次",jobHint(s),"交付每份委托可得 80 经验、160 星币、2 星墨。",a.contract>=0?cmd("jobGo","前往目标",true)+cmd("job:-1","放弃委托"):"")+
 grid(errands.map((n,j)=>card(n,["讨伐异兽，野外或武殿均可。","护送药师到指定岛屿的东南路口。","前往指定岛屿，寻找遗珍、密藏或采集当地物产。"][j],cmd("job:"+j,"接受 · 已完成 "+a.jobs[j]+" 次",false,a.contract>=0))).join(""))+
 '<p>每分钟在西南方出现一场奇遇。'+(i>=0?"当前为「"+events[worldEvent(s)]+"」。":"")+'商队用 40 星币换 3 星墨，陨星与兽潮可获得材料。</p>'+cmd("eventGo","赶往奇遇");
 if(key==="keys")return hudOptions(a,cmd)+'<p>'+(waiting?"正在调整「"+controls[waiting]+"」。按列表内任意键与它对换，Esc 取消。":"点选动作，再按列表内的另一个键即可互换。只影响场景操作，菜单内沿用默认按键。")+'</p><div class="keys2">'+Object.keys(controls).filter(k=>controls[k]!=="备用键").map(k=>cmd("key:"+k,controls[k]+" <kbd>"+label(s,k)+"</kbd>",k===waiting)).join("")+'</div>'+cmd("default","恢复默认按键");
 return "";
}
function cover(s){
 return '<div class="start2"><div><small>旅行向导　　 ✦　　 2.3.2</small><h1>远行</h1><h2>万 物 有 灵</h2><p>前往熟悉的目的地。<br>霜龙演练不发放正式讨伐奖励。</p>'+
 '<button data-action="snow:start" class="btn primary">踏入永冬雪域　　 ›</button><button data-action="den:start" class="btn">云栖小屋</button><button data-action="frost:start" class="btn">霜龙演练</button>'+cmd("resume","继续旅途　 ·　"+locationText(s))+'<footer><button data-action="wild:start" class="btn">四方秘境</button><button data-action="hamlet:start" class="btn">云麦牧场</button><button data-action="nest:start" class="btn">浮空家园</button><button data-action="isles:start" class="btn">浮空群岛</button><button data-action="hunt:start" class="btn">噬星天龙</button><button data-action="world" class="btn">世界地图 M</button><button class="btn" data-action="sp:open">灵兽庭 F8</button><button data-action="sea:start" class="btn">月光浅滩</button><button data-action="overland" class="btn">踏上原野</button><button data-action="ancient:start" class="btn">龙眠古境</button>'+cmd("track","云上铃都")+'<button data-action="hanabi" class="btn">花火长街</button>'+cmd("book","旅人手记")+cmd("slots","设置与存档")+'</footer></div></div>';
}
function frame(s,k,html){
 return '<section class="dialog cloud2" role="dialog"><header><h2>云上铃都</h2><small>'+ (title2(s)||"第十三声钟响") +'　 /　 '+s.coins+' 星币</small><button data-action="close" aria-label="关闭">×</button></header><nav>'+
 Object.entries(nav).map(([id,n])=>'<button data-action="sky:'+id+'" class="'+(k===id?"on":"")+'">'+n+'</button>').join("")+'</nav>'+html+'</section>';
}
function stage(g,v){
 const d=v.result,n=v.n,end=n===d.lines.length-1;
 const [name,line]=d.lines[n],idx=ALLIES.findIndex(a=>a.name===name),s=g.s;
 const alt=name==="剪票人"||name==="迟迟"?5:name==="旧日回声"?-1:name==="手记"?-1:name.includes("帝")?11:name.includes("将军")?10:-1;
 const art=alt>=0?tile("folk",4,3,alt,232):name==="露弥"?(s.sky.suit>=12?silkImage(s.sky.suit-12,260):tile("fashion",4,3,Math.max(0,s.sky.suit),260)):idx>=0?tile("allies",4,1,idx,270):d.boss!=null?tile("lords",4,2,d.boss,258):"";
 const choices=end&&d.choices?.length?d.choices.map((c,j)=>cmd("pick:"+j,c,j===0)).join(""):end&&d.boss!=null?cmd("begin","迎战",true)+cmd("resume","稍后再战"):cmd("next",end?"收起　◆":"继续　▸",true);
 return '<div class="speak2" style="--ground:url(./art/realm'+Math.max(0,s.zone-7)+'.webp)">'+art+'<section class="dialog" role="dialog"><small>'+d.title+'　　 '+(n+1)+' / '+d.lines.length+'</small><h2>'+name+'</h2><p>'+line+'</p><div class="options">'+choices+'</div></section></div>';
}

let sequence=null,waiting="",page="";
export function cloudEvent(env,name,o){
 const {g,show,note,save,panel}=env;
 const s=g.s,a=s.sky;
 const open=id=>cloudAction(env,"sky:"+id);
 if(name==="win"){
  finishJob(g,"win");
  const result=o.kind==="boss"?sagaWin(s,o.index):null;
  const line=["战果",o.name+" · "+o.seconds+" 秒　　经验 +"+o.xp+"　星币 +"+o.gold+"　星墨 +"+o.ink];
  return scene(env,"win",result?{...result,lines:[line,...result.lines]}:{title:"凯旋",lines:[line]});
 }
 if(o.saga)return talk(env,o.saga);
 switch(o.sky){
  case "shop":
   if(!inside(g,o.sub))note("等战斗结束再进屋吧");
   else note(shops[o.sub]+" · 靠近柜台按 "+label(s,"KeyF")+"，Esc 离开");break;
  case "leave":outside(g);break;
  case "counter":open("store");break;
  case "port":open("dest");break;
  case "cross":if(!startCross(g))note("先脱离战斗、下骑并落地");break;
  case "fish":panel("fish2");break;
  case "tame":case "event":
   if(o.sky==="tame"&&a.tame[o.sub]<3||o.sky==="event"&&worldEvent(s)===2)return open("offer:"+o.sky);
   // fall through
  default:{const text=collect(g,o.sky);if(text)note(text);}
 }
}
function scene(env,id,result){
 const {g,save,show}=env;
 g.refresh();save();
 if(!result?.lines?.length)return;
 sequence={id,result,n:0};
 show("scene2",stage(g,sequence));
}
function talk(env,id,choice=-1){
 const {g}=env;
 scene(env,id,sagaAct(g.s,id,choice,g.echo2?.actor));
}
export function cloudAction(env,id){
 const {g,show,close,note,save,panel,assets,btn,active}=env,s=g.s,a=s.sky;
 const [prefix,k,value]=id.split(":"),j=Number(value);
 const open=id=>cloudAction(env,"sky:"+id);
 function render(k){
  page=k;g.stop();show("sky",frame(s,k,journal(s,k,btn,waiting)));
 }
 function warp(z){
  if(!Number.isInteger(z)||z!==0&&(z<7||z>12))return false;
  if(g.journeyBlocked()||g.parade||g.inCombat()){note("先脱离战斗再乘船吧");return false;}
  outside(g);g.stop();if(s.zone!==z)g.change(z);
  close();return s.zone===z;
 }
 if(prefix==="saga2")return talk(env,id.slice(6));
 if(prefix==="duel2"){if(handleDuel(g,id))close();else show("duel2",duelPanel(g));return;}
 if(k!=="key")waiting="";
 if(k==="titleScreen"){show("opening2",cover(s));return;}
 if(k==="resume"){close();return;}
 if(k==="slots"){panel("settings");return;}
 if(k==="echo"){if(!active&&!g.traverse2)castEcho(g);return;}
 if(k==="exit"){outside(g);return;}
 if(k==="quit"){if(abandonDuel(g))close();return;}
 if(k==="next"||k==="pick"||k==="begin"){
  if(active!=="scene2"||!sequence)return;
  const v=sequence,d=v.result;
  if(k==="pick"&&d.choices?.[j]!=null)return talk(env,v.id,j);
  if(v.n<d.lines.length-1){v.n++;return show("scene2",stage(g,v));}
  if(d.choices?.length)return;
  if(d.boss!=null&&!startDuel(g,"boss",d.boss))return note("先结束眼前的挑战");
  sequence=null;close();return;
 }
 if(g.duel){
  return show("skyConfirm",'<section class="dialog"><h2>'+g.duel.name+'</h2><p>撤退不会领取本次挑战的奖励。</p>'+cmd("resume","继续战斗",true)+cmd("quit","撤退")+'</section>');
 }
 if(g.traverse2||g.nian||g.ko||g.arena||g.trial||g.evoTrial||g.run199||g.crossing||g.parade)return note("请先完成当前挑战");
 if(k==="store"&&g.room2){
  const i=g.room2.i;
  return show("sky",frame(s,"",intro("街巷 · "+shops[i],gifts[i],patrons[i],cmd("pay",["恢复生命","购买药水 ×2","星矿 ×6","坐下听听"][i]+(i===3?"":" · "+prices[i]+" 星币"),true)+cmd("resume","离开柜台"))+(i===2?cmd("duels","前往武殿锻造"):"")));
 }
 if(k==="pay"){const txt=buy(g,g.room2?.i);open("store");if(txt)note(txt);return;}
 if(k==="offer"){
  const pet=value==="tame";
  return show("skyConfirm",'<section class="dialog"><h2>'+(pet?PETS[s.zone-7]:"宝藏商队")+'</h2><p>'+(pet?"每分钟可投喂一次。三次之后它就会跟你走。":"三枚星墨，用来研习武学。")+'</p>'+cmd("accept:"+value,pet?"投喂 · 10 星币":"购入 · 40 星币",true)+cmd("resume","稍后")+'</section>');
 }
 if(k==="accept"){close();const msg=collect(g,value);if(msg)note(msg);return;}
 if(k==="duels"){
  if(s.zone<7&&!warp(7))return;
  outside(g);g.stop();show("duel2",duelPanel(g));return;
 }
 if(k==="travel")return warp(j);
 if(k==="track"){
  if(active==="opening2"&&g.journeyBlocked()){close();note("先完成当前挑战再出发吧");return;}
  const t=sagaGoal(s);
  if(s.zone!==t.zone&&!warp(t.zone))return;
  if(g.room2)outside(g);
  close();g.refresh();
  const o=g.objects.find(o=>o.saga===t.id);
  if(o)g.go(o);else render("saga");
  return;
 }
 if(k==="hud"&&Number.isInteger(j)&&j>=0&&j<hudModes.length){a.hud=j;save();return render("keys");}
 if(k==="scale"&&hudScales.includes(j)){a.hudScale=j;save();return render("keys");}
 if(k==="key"){waiting=value;render("keys");return;}
 if(k==="default"){a.keymap={};save();return render("keys");}
 if(k==="job"){contract(s,j);g.refresh();save();return render("guild");}
 if(k==="eventGo"||k==="jobGo"){
  if(k==="jobGo"&&finishJob(g,"job"))return render("guild");
  if(k==="jobGo"&&a.contract===0){
   if(!warp(Math.max(7,s.zone)))return;
   return startDuel(g,"hunt",s.zone-7);
  }
  const event=k==="eventGo";
  if(!warp(event?Math.max(7,s.zone):7+a.destination))return;
  g.refresh();const o=g.objects.find(o=>event?o.sky==="event":a.contract===1?o.sky==="escort":o.sky==="chest"||o.sky==="gather"||o.sky==="secret"&&o.label==="密藏");
  if(o)g.go(o);else note("下一分钟这里会有新的发现");
  return;
 }
 if(k==="suit"||k==="piece"||k==="prev"||k==="remember"||k==="recall"){
  const result=fit21(s,k,value,unlocked);
  if(!result)return;
  const offset=globalThis.document?.querySelector?.(".catalog21")?.scrollTop||0;
  if(k!=="remember")prepareOutfit(assets,s.life.outfit,a);
  save();render("silk");
  const rack=globalThis.document?.querySelector?.(".catalog21");
  if(rack)rack.scrollTop=offset;
  if(result!=="changed")note(result);
  return;
 }
 if(k==="pose"){if(companionPose(g,j))close();else note("请站稳、落地后再试");return;}
 if(k==="pet"&&a.tame[j]>=3){a.pet=a.pet===j?-1:j;g.refresh();save();return render("pack");}
 if(k==="museum"||k==="award"||k==="title"){
  const message=id==="sky:museum"?"":museumAction(s,id);save();render("museum");if(message)note(message);return;
 }
 if(nav[k])render(k);
}
export function cloudKey(env,k,e){
 const {active,g,close,save,note}=env;
 const run=k=>cloudAction(env,"sky:"+k);
 if(active==="sky"&&waiting){
  if(k==="Escape"||swapKeys(g.s.sky,waiting,k)){waiting="";save();run("keys");}
  else note("请选择快捷键列表中已有的按键");
  return true;
 }
 if(active==="opening2"&&["Enter","Space"].includes(k)){run("track");return true;}
 if(active==="scene2"&&["Enter","Space","KeyF"].includes(k)){
  if(!sequence?.result.choices?.length||sequence.n<sequence.result.lines.length-1)run("next");
  else if(e.target.matches?.("button:focus-visible"))e.target.click();
  return true;
 }
 if(k==="Tab"&&active==="sky"){close();return true;}
 if(active)return false;
 if(g.traverse2){
  if(k==="Escape")g.traverse2=null;
  else if(k==="Space")g.traverse2.boost=.46;
  return !["KeyW","KeyA","KeyS","KeyD"].includes(k)&&!k.startsWith("Arrow");
 }
 if(k==="Escape"&&(g.room2||g.duel)){run(g.duel?"book":"exit");return true;}
 if(k==="Tab"||k==="Digit0"){run(k==="Tab"?"book":"echo");return true;}
 return false;
}
export function storyHUD(g,text){
 const s=g.s,goal=sagaGoal(s),room=g.room2,duel=g.duel,r=g.traverse2;
 text("chapter",room?shops[room.i]:duel?duel.name:r?"穿越秘径 · "+r.collected+" / 3":goal.title);
 text("objective",room?"柜台互动　·　Esc 出门":duel?"按 Esc 可撤退":r?"方向键穿环 · 空格加速":SKY_NAMES[goal.zone-7]+" · "+goal.label);
}
